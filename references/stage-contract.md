# Stage Runtime Contract (`window.__beatdeck` v1.0)

Every Beatdeck presentation implements a lightweight contract so headless linting, script export, PDF generation, single-file bundling, and deterministic video recording work across any visual design.

**Most decks should not implement this by hand.** [`runtime/beatdeck-stage.js`](../runtime/beatdeck-stage.js) implements the whole contract, plus the persistent-cast engine, in one file. Copy it next to the deck and call `Beatdeck.stage({ meta, beats })`. Section 8 documents its beat schema. Sections 1–7 describe what any engine must provide, so a custom runtime keeps working with the CLI tools.

---

## 1. Logical Stage (`#stage`)

- Place all presentation visuals inside an element with `id="stage"` sized to **`1920px × 1080px`** logical coordinates.
- Center `#stage` inside the viewport and aspect-fit scale it (`transform: scale(...)`) so the layout stays identical on any screen size while preserving `1920×1080` internal geometry.
- Elements from inactive beats must be hidden cleanly (`display: none`, `visibility: hidden`, or `opacity: 0`) so automated geometry checks only inspect the active beat.

---

## 2. Query Parameters

Parse `new URLSearchParams(location.search)` on startup:

| Parameter | Effect |
| :--- | :--- |
| `?p=N` | Start at 1-based beat `N` (clamped to `1..beats.length`). |
| `?still` | Add class `still` on `document.body`. Disable all CSS transitions and animations (`transition: none !important; animation: none !important;`) so any beat renders immediately in its settled final state. Hide interactive controls, speaker notes, camera safe-zone, and `#subtitle`. |
| `?video` | Add class `video` on `document.body`. Hide interactive controls, speaker notes, and camera safe-zone while keeping `#stage` and optional `#subtitle` visible. |
| `?bare` | Add class `bare` on `document.body`. Hide interactive controls, speaker notes, camera safe-zone, **and** `#subtitle` (stage-only capture, e.g., `?still&bare` for storyboard cards). |

---

## 3. Ready Signal

1. Await `document.fonts.ready` raced against a bounded timeout (for example, `1500ms`) so offline or sandboxed browsers never hang indefinitely.
2. Render the initial beat (from `?p=N` or beat `0`).
3. Set `document.body.dataset.ready = "1"`.

All Beatdeck CLI scripts wait for `document.body.dataset.ready === "1"` before reading `window.__beatdeck` or capturing frames.

---

## 4. Global API (`window.__beatdeck`)

Expose `window.__beatdeck` before setting `dataset.ready = "1"`:

```ts
interface BeatdeckAPI {
  version: "1.0";
  meta: {
    title: string;
    subtitle?: string;
    lang?: string;
    width: 1920;
    height: 1080;
    speechRate?: number; // default: 3.6 chars/s (CJK), 2.5 words/s (Latin)
  };
  list(): Array<{
    index: number;      // 0-based
    id?: string;
    chapter?: string;
    speaker?: string;
    say: string;
    duration?: number;  // explicit seconds override
    note?: string;
    pdfSkip?: boolean;
  }>;
  current(): number;                // active 0-based beat index
  goTo(index: number): void;        // jump to 0-based beat (clamped; instant in ?still)
  setSubtitle(text: string): void;  // set or clear #subtitle text
}
```

### Subtitle Behavior (`#subtitle`)

- `setSubtitle(text)` sets the `#subtitle` overlay text and reveals it when `text` is non-empty.
- When `text` is empty/falsy, or when `?still` or `?bare` is active, `#subtitle` remains hidden.

---

## 5. Interactive Controls (Live Mode)

Enabled when neither `?still`, `?video`, nor `?bare` is active (always ignore keystrokes inside inputs if any exist):

- **Next beat**: `ArrowRight`, `Space`, `PageDown`, or clicking the right `75%` of the viewport (outside HUD buttons/drawer).
- **Previous beat**: `ArrowLeft`, `PageUp`, `Backspace`, or clicking the left `25%` of the viewport.
- **Jump**: `Home` (first beat), `End` (last beat).
- **`F`**: Toggle browser fullscreen.
- **`N`**: Toggle the speaker-notes drawer/overlay displaying current beat progress (`i / total`), chapter, `say`, `note`, and estimated duration.
- **`C`**: Toggle the **`400×300` bottom-right camera safe-zone overlay** in stage coordinates so a presenter recording webcam picture-in-picture can verify no visual content sits under their camera box.
- **Robustness**: Ignore auto-repeat from held keys, and ignore the first click after the window regains focus. This stops accidental double-advances during a live talk. (Optional for custom engines; the bundled runtime does both and adds `B` for a blank screen.)

---

## 6. Linting Hooks (`scripts/lint.mjs`)

To let headless Chromium verify layout integrity on every beat:

- **Line-wrap assertions**: Add `data-expected-lines="K"` on elements whose visual line count must not exceed `K`. Elements inside `#stage` containing `<br>` are also automatically checked (`expected = brCount + 1` unless `data-expected-lines` overrides it), and `data-lint-lines="K"` may also be used.
- **Text containment**: Visible text nodes inside `#stage` must remain inside the `1920×1080` stage bounds (within `±1px` normalized tolerance).
- **Image integrity**: Every visible `<img>` inside `#stage` must satisfy `img.complete && img.naturalWidth > 0`.

---

## 7. Custom-Engine Skeleton (only if you are not using the bundled runtime)

A custom engine must still keep a persistent cast. `renderBeat` should **update the state of elements that stay on stage**: their transform, opacity, class, and size, tweened by CSS transitions. It should not toggle one whole scene per beat. Compute each beat's state by folding over all earlier beats, so jumping, going back, and `?still` produce identical frames.

```html
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
  #viewport { position: relative; width: 100%; height: 100%; display: grid; place-items: center; }
  #stage {
    position: relative; width: 1920px; height: 1080px;
    transform-origin: center center; overflow: hidden;
  }
  body.still *, body.still *::before, body.still *::after {
    transition: none !important;
    animation: none !important;
  }
  body.still #hud, body.still #notes, body.still #cam-safe, body.still #subtitle,
  body.video #hud, body.video #notes, body.video #cam-safe,
  body.bare #hud, body.bare #notes, body.bare #cam-safe, body.bare #subtitle {
    display: none !important;
  }
</style>
```

```js
const params = new URLSearchParams(location.search);
const isStill = params.has("still");
const isVideo = params.has("video");
const isBare = params.has("bare");
if (isStill) document.body.classList.add("still");
if (isVideo) document.body.classList.add("video");
if (isBare) document.body.classList.add("bare");

function fitStage() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  stageEl.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);
fitStage();

// Intra-beat timer scheduler: compatible with ?still and record-video.mjs virtual clock.
// record-video.mjs scales setTimeout, setInterval, requestAnimationFrame, Date.now(), and performance.now().
let beatTimers = [];
let beatRafIds = [];

function clearBeatTimeline() {
  beatTimers.forEach((id) => clearTimeout(id));
  beatRafIds.forEach((id) => cancelAnimationFrame(id));
  beatTimers = [];
  beatRafIds = [];
}

function at(ms, fn, { liveOnly = false } = {}) {
  if (isStill) {
    if (!liveOnly) fn(); // Settle final frame synchronously for ?still / lint / PDF
    return;
  }
  if (ms <= 0) {
    fn();
    return;
  }
  beatTimers.push(setTimeout(fn, ms));
}

function animateValue(durationMs, onFrame, { liveOnly = false } = {}) {
  if (isStill) {
    if (!liveOnly) onFrame(1);
    return;
  }
  const start = performance.now();
  function tick() {
    // Use performance.now(), not the rAF timestamp: record-video.mjs slows CSS via CDP
    // Animation.setPlaybackRate, which also skews rAF timestamps relative to timers.
    const t = Math.min(1, (performance.now() - start) / durationMs);
    onFrame(1 - Math.pow(1 - t, 3));
    if (t < 1) beatRafIds.push(requestAnimationFrame(tick));
  }
  beatRafIds.push(requestAnimationFrame(tick));
}

function renderBeat(index) {
  clearBeatTimeline();
  activeIndex = Math.max(0, Math.min(BEATS.length - 1, index));
  const beat = BEATS[activeIndex];
  // 1. Fold actor states for beats 0..activeIndex and apply them to the persistent cast (CSS transitions do the tween)
  // 2. Update the #world camera transform and the keyed text layer
  // 3. Only for genuine in-beat moments: schedule at(ms, fn, { liveOnly }) / animateValue(...)
  beat.enter?.({ at, animateValue, isStill });
}

window.__beatdeck = {
  version: "1.0",
  meta: { title: "Deck Title", width: 1920, height: 1080, speechRate: 3.6 },
  list: () => BEATS.map((b, index) => ({
    index, id: b.id, chapter: b.chapter, speaker: b.speaker,
    say: b.say, duration: b.duration, note: b.note, pdfSkip: Boolean(b.pdfSkip)
  })),
  current: () => activeIndex,
  goTo: (index) => renderBeat(index),
  setSubtitle: (text) => { /* update #subtitle text & visibility */ }
};

const initial = Math.max(1, Math.min(BEATS.length, parseInt(params.get("p") || "1", 10) || 1)) - 1;
await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
window.__beatdeck.goTo(initial);
document.body.dataset.ready = "1";
```

---

## 8. Bundled Runtime: Beat Schema (`runtime/beatdeck-stage.js`)

```html
<div id="stage"><div id="world">
  <div data-cast="hero" data-x="980" data-y="600"></div>   <!-- actor id "hero", initial center -->
  <div data-group="people"></div>                          <!-- members become "people.0", "people.1", … -->
</div></div>
<script src="beatdeck-stage.js"></script>
<script>
  Beatdeck.spawn('[data-group="people"]', 43, 'p');       // create members before stage()
  Beatdeck.stage({ meta: { title, lang, speechRate }, beats: [ /* … */ ] });
</script>
```

| Beat field | Meaning |
| :--- | :--- |
| `id`, `chapter`, `speaker`, `say`, `note`, `duration`, `pdfSkip` | Contract metadata returned by `list()`. |
| `cast: { id: state }` | State for named actors. |
| `groups: { name: (i, n) => state \| null \| undefined }` | State for each group member. Return `null` to make that member exit. Return `undefined` to leave it unmentioned this beat: it exits in place, or holds its state with `keep` or `data-stay`. |
| `keep: true \| ['id' \| 'group']` | Hold unmentioned actors exactly as they were, instead of letting them exit in place. |
| `cam: [x, y, zoom]` | Camera over `#world`. Defaults to `[960, 540, 1]`. |
| `text: [{ k, at, html, cls, d }]` | Keyed caption layer. `at` is inline CSS for position and width. If the same `k` has the same `html`, the element stays untouched. If the same `k` has new `html`, it swaps in place and its numbers roll on. A new `k` enters; a missing `k` exits. |
| `cut: true` | Chapter break: a quick veil, then the cast snaps to its new state. |
| `enter({ at, animateValue, isStill, actor, index, beat, stage })` | A rare in-beat timeline. It is cleared on every beat change and settles synchronously in `?still`. |

**Actor state** is `{ x, y, s, r, o, cls, w, h, d, vars }`. `x` and `y` are the center in stage pixels, `r` is in degrees, `d` is the transition delay in milliseconds, and `vars` is an object of CSS custom properties set on the actor (the engine's own `--x`, `--y`, `--s`, `--r`, `--o` and `--d` are reserved and rejected with a `console.error`). If you leave a field out:

- `x`, `y`, `w`, `h` and `vars` carry over from the previous beat. Pass `w: null` or `h: null` to return to the size set in your CSS. Inside `vars`, a key set to `null` removes that property; keys you don't mention keep their value.
- `s`, `r`, `o`, `cls` and `d` reset to `1`, `0`, `1`, `''` and `0`.

An actor not mentioned in a beat fades out where it stands, unless the beat lists it in `keep` or the element (or its group container) has the `data-stay` attribute; then it holds its last state. Setting an actor to `null`, or returning `null` from a group function, always makes it exit, even with `keep` or `data-stay`. Group members may be written by hand as children of the `data-group` container instead of using `spawn()`. Actors start hidden at their `data-x`/`data-y` (default `960, 540`) and appear the first time a beat mentions them. Actors nested inside another actor use that actor's local coordinates; this is the way to put screenshots inside a phone or window frame. Classes in `cls` are added and removed by the engine without touching the element's own classes. CSS changes caused by a class are tweened for `width`, `height`, `border-radius`, colors, `box-shadow`, `filter` and `clip-path`. `background-image` and child content are not; stack two layers and fade them with `o`. Never override `transition` or `transition-property` on an actor; the engine's list pairs durations by position. To give one actor its own speed, set `vars: { '--bd-move': '.6s' }`. Custom properties tween only if registered with CSS `@property`. `?video` hides the progress bar along with the presenter chrome.

**Text keys**: when a beat keeps a key and only the numbers inside `Beatdeck.count()` change, the block stays put and each number rolls on from its value. Any other change swaps the block in place with a short fade. Duplicate keys in one beat use the first entry and report a `console.error`.

`list()` also returns `cut` for each beat, so tools can label chapter breaks.

**Helpers**:

- `Beatdeck.lines(['line 1', 'line 2'], delayMs, stepMs)`: masked line reveal.
- `Beatdeck.count(n, { dec, from, plain })`: a number that rolls from its previous on-screen value.
- `Beatdeck.spawn(container, n, className)`: creates group members.

**Timing variables** (CSS):

| Variable | Default | Controls |
| :--- | :--- | :--- |
| `--bd-move` | `1.4s` | Actor moves |
| `--bd-fade` | `.9s` | Fades |
| `--bd-cam` | `1.6s` | Camera |
| `--bd-ease` | `cubic-bezier(.16,1,.3,1)` | Easing curve |

**Theme variables** (CSS): `--bd-paper`, `--bd-ink`, `--bd-accent`, and `--bd-viewport` (the letterbox color).

Unknown actor or group names in a beat are reported with `console.error`, so `lint.mjs` fails on them.
