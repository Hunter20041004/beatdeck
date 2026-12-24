# Stage Runtime Contract (`window.__beatdeck` v1.0)

Every Beatdeck presentation implements a lightweight contract so headless linting, script export, PDF generation, single-file bundling, and deterministic video recording work across any visual design.

---

## 1. Logical Stage (`#stage`)

- Place all presentation visuals inside an element with `id="stage"` sized to **`1920px × 1080px`** logical coordinates.
- Fit and centre `#stage` explicitly: `#viewport` is `position: fixed; inset: 0`, `#stage` is `position: absolute; left: 0; top: 0; transform-origin: 0 0`, and `fitStage()` sets `translate(offsetX, offsetY) scale(s)` from the viewport's own `clientWidth`/`clientHeight`, on load, on `resize`, and from a `ResizeObserver` on `#viewport`. This keeps the `1920×1080` geometry identical at any size.
- Do **not** centre with grid/flex plus `transform-origin: center` and a bare `scale()`. That only lines up at exactly 1920×1080; in any other window, and inside host panes such as the Claude artifact viewer or an iframe, the stage drifts right and down out of view, so the deck opens skewed and its content can't be reached. `lint.mjs` checks the fit at 1000×515, 1280×1000 and 420×800 (`stage-fit`) and that ArrowRight and a click still advance beats (`controls`).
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
    lintAllow?: string[];
    spine?: {           // the confirmed structure (craft-and-direction §0.3); read by lint and script-export
      promise: string; protagonist?: string; shape?: string; from?: string; to: string;
      sections: Array<{ chapter: string; claim: string; why: string }>; // each beat's chapter is one of these
    };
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
  bridges?: string[];               // names of the deck's own beat changes (MOTION.bridges); lint treats them as designed, not stock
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
- **`P`** (cast runtime): Open the speaker window: the same notes plus a clock (`META.targetMinutes`), on the presenter's own screen; keys work in both windows. Falls back to the drawer when pop-ups are blocked.
- **`data-goto="<beat id>"`** (cast runtime): text with this attribute jumps to that beat when clicked. An unknown id fails lint.
- **`N`**: Toggle the speaker-notes drawer/overlay displaying current beat progress (`i / total`), chapter, `say`, `note`, and estimated duration.
- **`C`**: Toggle the **`400×300` bottom-right camera safe-zone overlay** in stage coordinates so a presenter recording webcam picture-in-picture can verify no visual content sits under their camera box.
- **Touch screens** (`hover: none` and `pointer: coarse`): the skeleton hides the HUD, since the tap zones already page and the HUD would only cover the stage.
- **Phones held upright** (`orientation: portrait` and `pointer: coarse`): the skeleton shows a small hint to turn the phone sideways (in the deck's language). It never shows under `?still`, `?video` or `?bare`.

---

## 5b. Beat Changes and Motion Helpers (skeleton runtime)

These are not required by the v1.0 contract (CLI tools only need the API above), but `templates/skeleton.html` implements them and the craft guide assumes them.

- **`MOTION` (DESIGN block)**: the deck's motion register: default `transition`, named `ease` curves, default `spring`, `bridges` and `relations`. The skeleton default change is an invisible `cut` (one take inside a scene); the fade family below exists for prototyping, and lint flags it as a beat change (`transition-fade`).
- **`MOTION.bridges`**: named beat changes the deck designs. A function `(ctx) => Animation | Promise` with `ctx = { from, to, layer, ms, ease, reverse, dir, origin, run, W, H }` (draw in `layer`, a temporary element above the scenes), or a kit entry `{ kit: "brush" | "card" | "dive", …options }`: `brush` reveals the next page through feathered strokes while the old one recedes (`strokes`, `soft`, `color`, `ms`); `card` moves the page like a card being swapped (`dir`, `scale`, `radius`, `ms`); `dive` flies the camera into the leaving scene's `[data-dive]` element and out on the next page (`depth`, `ms`), and back out when going backward.
- **`MOTION.relations`**: `{ bridgeName: "the story relation it carries" }` ("new chapter", "next page in the same chapter", "a closer look"). Lint expects a chapter bridge exactly where `BEATS`' chapter changes (`transition-relation`), and lets a declared bridge repeat.
- **`data-persist`**: UI outside the scenes (a logo, page counter, ribbon) that holds still through every change; kit bridges leave it untouched.
- **`beat.transition`**: optional per-beat override of the change *into* that beat. A string (`"cut"`, `"fade"`, `"dip"` (fade out, then in, through the background), `"push-left"`, `"cover-up"`, `"reveal-right"`, `"wipe-down"`, `"iris"`, `"zoom"`, `"blur"`, `"match"`, `"camera"`) or an object `{ type, dir, ms, ease, origin }`. `origin` (`"#selector"` in the entering scene, or `{ x, y }` stage px) sets where `iris` and `zoom` open from. Going backward replays the leaving beat's transition in reverse. The leaving scene keeps its final frame (`.is-leaving`) until the change ends; pressing next mid-change finishes it immediately. `?still` never animates a change.
- **`match`**: elements carrying the same `data-match="key"` in the leaving and entering scenes fly from the old box to the new one (FLIP on `translate` + `scale`); the rest of the entering scene fades in around them. Best between beats that share a `cam`.
- **`camera`**: no fade; both scenes stay visible while `#world` glides to the new `cam` (scenes positioned at different world coordinates, e.g. `style="left:1920px"`).
- **`data-depth="d"`**: parallax for `#world` camera moves. The element drifts at `d` × the camera's motion (`0.3` far, `1` normal, `1.4` near) through the CSS `translate` property, and sits where it was authored when the camera is at its own scene's `cam`.
- **Helpers** passed to `CHOREO[id](scene, helpers)`: `at`, `animate`, `tween`, `spring`, `stagger`, `splitText`, `rise`, `unveil`, `focus`, `carry`, `wipe`, `iris`, `stamp`, `shake`, `strike`, `draw`, `followPath`, `morph`, `cursor`, `ambient`, `countUp`, `typewriter`, plus `isStill`/`isVideo`. Web-Animations helpers are tracked per scene: finished when the beat is left, cancelled when it is entered again, and jumped to their end under `?still`. Signatures and use cases: [craft-and-direction.md §5](craft-and-direction.md). To move an older deck onto the current runtime (new helpers, today's pace, lint hooks) without touching its design: `node scripts/upgrade-runtime.mjs <deck.html>`.
- **Clock**: helpers only use `setTimeout`, `requestAnimationFrame`, `performance.now()` and Web Animations, so `record-video.mjs` and `filmstrip.mjs` can slow them down exactly. `realtime.mjs` records beat changes at normal speed instead (CDP screencast), which is what the audience sees.

---

## 6. Linting Hooks (`scripts/lint.mjs`)

To let headless Chromium verify layout integrity on every beat:

- **Line-wrap assertions**: Add `data-expected-lines="K"` on elements whose visual line count must not exceed `K`. Elements inside `#stage` containing `<br>` are also automatically checked (`expected = brCount + 1` unless `data-expected-lines` overrides it), and `data-lint-lines="K"` may also be used.
- **Text containment**: Visible text nodes inside `#stage` must remain inside the `1920×1080` stage bounds (within `±1px` normalized tolerance).
- **Image integrity**: Every visible `<img>` inside `#stage` must satisfy `img.complete && img.naturalWidth > 0`.
- **Craft warnings**: `lint.mjs` also warns (and fails under `--strict`) on bordered/shadowed card density, card-inside-card nesting, emoji in visible text, overlapping text from different nodes, the same boxed layout on consecutive beats, and visible `[data-beatdeck-skeleton]` placeholders.
- **Motion warnings**: lint also plays every beat live (10× fast-forward) and records what moves and which helpers each beat called. It warns on waiting: `motion-one-by-one` (on more than about one beat in ten, three or more neighbours start one after another over 0.25 s or longer, or a text is typed out). It warns on excess, the thing that makes motion look cheap: `motion-accent-overuse` (stamp, shake, iris, cursor, typewriter or split type in more than about one beat in six, minimum two), `motion-busy` (one beat with 3+ non-quiet effects or 2+ accents), `motion-bounce` (overshooting curves in more than about one beat in eight), `motion-travel` (entrances moving more than 160 px in two or more beats) and `transition-variety` (more than two showy beat-change types, or more than a quarter of changes being showy; `fade`, `dip`, `cut`, `match` and `camera` count as quiet). It also warns on `motion-no-signature` (6+ beats and no moment that stands out). Deck-wide exceptions go in `META.lintAllow` (e.g. `["motion-bounce"]` for a playful game launch). Skip the pass with `--motion=false`.
- **Intentional exceptions**: `data-lint-allow="card-shell emoji text-collision"` (space- or comma-separated warning types) on an element exempts its subtree, e.g. a deliberate storyboard strip or an ink stamp layered over artwork.

---

## 7. Minimal Reference Skeleton (with `at()` Intra-Beat Choreography)

> **Prefer the generated skeleton.** `node <skill-dir>/scripts/new-deck.mjs <deck.html> --engine scenes --title "…" --ids a,b,c` writes [`templates/skeleton.html`](../templates/skeleton.html) with the whole contract wired: scaling, query modes, ready signal, `#world` camera (`beat.cam`), notes drawer, PiP zone, HUD, keys/clicks, and `?still`-safe helpers `at`, `animate`, `draw`, `countUp`, `typewriter` passed to `CHOREO[beatId](sceneEl, helpers)` along with the motion helpers in §5b. It carries no visual style: replace every `DESIGN` block and `data-beatdeck-skeleton` scene. The fragments below explain the moving parts.

```html
<style>
  html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
  #viewport { position: fixed; inset: 0; overflow: hidden; }
  #stage {
    position: absolute; left: 0; top: 0; width: 1920px; height: 1080px;
    transform-origin: 0 0; overflow: hidden;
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

// Centre explicitly from the top-left; never rely on transform-origin: center (see §1).
function fitStage() {
  const vp = document.getElementById("viewport");
  const vw = vp.clientWidth || window.innerWidth || 1920;
  const vh = vp.clientHeight || window.innerHeight || 1080;
  const s = Math.min(vw / 1920, vh / 1080);
  stageEl.style.transform = `translate(${(vw - 1920 * s) / 2}px, ${(vh - 1080 * s) / 2}px) scale(${s})`;
}
window.addEventListener("resize", fitStage);
if (window.ResizeObserver) new ResizeObserver(fitStage).observe(document.getElementById("viewport"));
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
  function tick(now) {
    const t = Math.min(1, (now - start) / durationMs);
    onFrame(1 - Math.pow(1 - t, 3));
    if (t < 1) beatRafIds.push(requestAnimationFrame(tick));
  }
  beatRafIds.push(requestAnimationFrame(tick));
}

function renderBeat(index) {
  clearBeatTimeline();
  activeIndex = Math.max(0, Math.min(BEATS.length - 1, index));
  const beat = BEATS[activeIndex];
  // 1. Reset transient states & update persistent protagonist / #world camera transform
  // 2. Schedule intra-beat choreography with at(ms, fn, { liveOnly }) and animateValue(...)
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

## 8. Cast Runtime: Beat Schema (`runtime/beatdeck-stage.js`)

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
| `values: { name: start }` | What people can change on this page, with the setting it opens on (numbers, strings or booleans). Every visit starts from it, and so do `?still`, print and snapshots. See "Pages people can operate" below. |
| `cast: { id: state }` | State for named actors. On a page with `values` it may be a function of them. |
| `groups: { name: (i, n, values) => state \| null \| undefined }` | State for each group member. Return `null` to make that member exit. Return `undefined` to leave it unmentioned this beat: it exits in place, or holds its state with `keep` or `data-stay`. |
| `keep: true \| ['id' \| 'group']` | Hold unmentioned actors exactly as they were, instead of letting them exit in place. |
| `cam: [x, y, zoom]` | Camera over `#world`. Defaults to `[960, 540, 1]`. |
| `text: [{ k, at, html, cls, d }]` | Keyed caption layer. `at` is inline CSS for position and width. `html` may be a function of the beat's `values`. If the same `k` has the same `html`, the element stays untouched. If the same `k` has new `html`, it swaps in place and its numbers roll on. A new `k` enters; a missing `k` exits. |
| `cut: true` | Chapter break: a quick veil, then the cast snaps to its new state. |
| `ground: 'field'` | Names the ground this beat stands on (default `paper`). Set the colours of each in CSS under `[data-ground=paper]` and `[data-ground=field]`; text that is leaving keeps the old ones. |
| `enter({ at, animateValue, isStill, actor, index, beat, stage })` | A rare in-beat timeline. It is cleared on every beat change and settles synchronously in `?still`. |

**Actor state** is `{ x, y, s, r, o, cls, w, h, d, vars }`, plus `draw`, `from` and `over` for a figure (below). `x` and `y` are the center in stage pixels, `r` is in degrees, `d` is the transition delay in milliseconds, and `vars` is an object of CSS custom properties set on the actor (the engine's own `--bd-x`, `--bd-y`, `--bd-s`, `--bd-r`, `--bd-o` and `--bd-d` are reserved and rejected with a `console.error`). The engine writes an actor's inline `width` and `height`, so give a size in a class or in `w` and `h`. If you leave a field out:

- `x`, `y`, `w`, `h` and `vars` carry over from the previous beat. Pass `w: null` or `h: null` to return to the size set in your CSS. Inside `vars`, a key set to `null` removes that property; keys you don't mention keep their value.
- `s`, `r`, `o`, `cls` and `d` reset to `1`, `0`, `1`, `''` and `0`.

An actor not mentioned in a beat fades out where it stands, in about 0.15 s, unless the beat lists it in `keep` or the element (or its group container) has the `data-stay` attribute; then it holds its last state. Setting an actor to `null`, or returning `null` from a group function, always makes it exit, even with `keep` or `data-stay`. To have something leave by going somewhere (a dot dropping off the page), give it the new place with `o: 0`: it then fades over the whole move, so the room sees where it went. Group members may be written by hand as children of the `data-group` container instead of using `spawn()`. An actor that was hidden fades in where the beat puts it. Give it `data-x`/`data-y` to have it travel in from there the first time it appears. Actors nested inside another actor use that actor's local coordinates; this is the way to put screenshots inside a phone or window frame. Classes in `cls` are added and removed by the engine without touching the element's own classes. CSS changes caused by a class are tweened for `width`, `height`, `border-radius`, colors, `box-shadow`, `filter` and `clip-path`. `background-image` and child content are not; stack two layers and fade them with `o`. Never override `transition` or `transition-property` on an actor; the engine's list pairs durations by position. To give one actor its own speed, set `vars: { '--bd-move': '.6s' }`. Custom properties tween only if registered with CSS `@property`. `?video` hides the progress bar along with the presenter chrome.

**A picture drawn from numbers.** `Beatdeck.figure('tank', (s, el) => markup)`, called before `stage()`, turns the actor `tank` into a figure. A beat gives it numbers, `cast: { tank: { x, y, draw: { level: 40, t: 8 } } }`, and the runtime moves them there from wherever they were, redrawing on every frame: a circle grows, a cursor runs along the time axis, a curve bends (arrays of equal length move point by point), a scale widens. Numbers a beat leaves out keep their value. Two more fields work when the talk steps forward: `from: { t: 0 }` is where the numbers start, and `over: 25` lets them run for 25 seconds at an even pace, for a process shown to scale; going back lands on the end state, and so does `?still`. In a run with `from`, only the numbers it names run and the rest are set at once. Everywhere else every number glides, constants too, so pass one that decides when something appears (the year a line ends in) as a string. Keep what does not change (a map, axes, long traces) in an actor of its own underneath, so that each frame redraws only what moves.

**Pages people can operate.** A beat with `values` lets people change them, and everything written as a function of the values follows: `html: (v) => …` in the text layer is written anew where it stands, `draw: (v) => ({ … })` moves a figure to its new numbers (at once while a slider is dragged, gliding after a pick), `cast` and `groups` move actors. The figure function also gets the values as its third argument, for names and choices: `figure('lines', (n, el, v) => …)`.

- `data-set="name=value"` on any element, also on SVG marks inside a figure, sets a value when it is clicked; `data-set="town=12;rule=new"` sets two. The engine keeps `aria-pressed` and the class `is-on` on whichever ones match.
- `data-bind="name"` on an `<input>` or `<select>` ties it to a value. Put these in the text layer or in an actor of their own, never in a figure's markup, which is replaced while it is being dragged.
- `data-out="name"` shows a value, with `data-dec` decimals and `data-unit`.
- `data-run` plays a figure's timed run again, `data-run="4"` at four times the speed. A change of values also starts it again.
- `Beatdeck.slider({ name, label, min, max, step, unit, low, high })` and `Beatdeck.choices({ name, options: [[value, 'words'], …], label })` return ready-made controls. They take their colours from the ink around them and `--bd-accent`. A slider over years prints 2005, not 2,005; for other numbers without a separator pass `plain: true`.

A click or swipe on a control, or a near miss beside one, does not turn the page; put `data-no-advance` on a picture that is touched all over (a map), so that a miss there does not either. After a mouse or a finger lets go, the arrow keys turn pages again; with the keyboard, Tab reaches a control and Esc leaves it. `window.__beatdeck.values()`, `.set({ … })` and `.reach()` (every setting the controls can reach) are there for tools: lint uses them to try each control at both ends.

The text layer lies above every actor. When data points are actors, make the axes an actor too, or the gridlines run across the points.

**Text keys**: when a beat keeps a key and only the numbers inside `Beatdeck.count()` change, the block stays put and each number rolls on from its value. Any other change removes the old block at once and fades the new one in where it stands. Give each headline its own key. Duplicate keys in one beat use the first entry and report a `console.error`.

`list()` also returns `cut` and `runs` (seconds a figure keeps running) for each beat.

**Helpers**:

- `Beatdeck.lines(['line 1', 'line 2'], delayMs, stepMs)`: a text set in these lines. They stand there together; with a delay or a step they rise out of masks instead, for a signature moment.
- `Beatdeck.count(n, { dec, from, plain })`: a number. New on the page, it stands there; if this text showed another value just before, it rolls on from that one. `from` makes it roll in from a value you choose.
- `Beatdeck.spawn(container, n, className)`: creates group members.

**Figures** (`runtime/beatdeck-figures.js`, loaded after the stage script). Each call returns an SVG string for a text item's `html` or an actor's `innerHTML`; labels are 30px unless you pass `size`.

- `Beatdeck.plot({ w, h, x: { domain | bands, ticks, format, label }, y: { domain, ticks, format, unit, label }, pad })` fixes size and scales and returns `X(v)`, `Y(v)` (pixels inside the figure, for placing actors on it) and the parts: `axes()`, `line(points, { color, width, dash, draw })`, `band([[x, low, high]])`, `area(points)`, `bars(rows, { color, value, shift, of })`, `dots(rows, { r, color })`, `level({ x | y, label })` for a target, average or date, `zone({ from, to, label })` for the stretch the headline is about, `gap({ x, y1, y2, label })` for the difference measured on the chart, `note(x, y, 'words', { dx, dy })` for a remark tied to a point, `names([{ y, label, color }])` at the line ends, and `svg(...parts)` to wrap them.
  - Each of the `bands` needs a name of its own (`25Q3`, `26Q3`); `x.format` writes the label, with `\n` for a second line. On an axis of years, `x.spans: [[2026, 2027, '2026'], …]` names each stretch instead of a point, and `axes({ above: true })` puts the axis on top.
  - `stack(rows, { colors, names, value })`: columns made of parts, rows `[x, [v1, v2, …]]` from the base upward.
  - `forecast(last, [[x, low, middle, high], …], { words: ['worse', 'likely', 'better'] })`: dashes from the last known point inside a range that opens up, with a hollow end.
  - `lanes(rows, { top, row, joins })`: one lane a company or a project on the plot's own x axis, rows `{ label, color, items }`. An item is a date `{ at, label }`, a stretch `{ from, to, label }` or a date that moved `{ was, at, label }`; `plan: true` draws it hollow. `joins: [{ at: [2025, 2026, null], label }]` ties the same step together across the lanes, one x a lane. Leave `y` out of a plot that only holds lanes.
- `Beatdeck.ranking({ w, rows: [{ label, value, color, note }], mark: { value, label } })`: sorted bars. `Beatdeck.bridge({ w, h, rows: [{ label, total } | { label, value }] })`: how a total got from one value to another.
- `Beatdeck.table({ w, cols, rows, names, size, align, pick, pickRow, from })` returns an HTML table for the text layer. `cols` are strings or `{ label, note, w }`, rows are arrays or `{ cells, strong: true }` for a total, a cell is a number or HTML. `pick` marks the column that is chosen, `pickRow` the row, and from the column `from` on the figures are estimates. Leave the first head empty and the page's title can stand in that corner. A table grows with its words, so keep room under it; lint reports text that ends up on top of it.
- `Beatdeck.rating(v, { w, labels })`: where something stands from -1 (against) to 1 (in favour), small enough for a cell. In a table the ends are named once, in the head of the column: `rating(null, { labels: ['against', 'neutral', 'in favour'], w })`. `rating([{ at, label, color }, { at, label, color }])` puts two candidates on one scale.

**Timing variables** (CSS):

| Variable | Default | Controls |
| :--- | :--- | :--- |
| `--bd-move` | `.6s` | Actor moves, numbers rolling on, figures moving to new numbers |
| `--bd-fade` | `.15s` | Text and actors appearing, colours |
| `--bd-cam` | `.7s` | Camera |
| `--bd-ease` | `cubic-bezier(.16,1,.3,1)` | Easing curve |

**Theme variables** (CSS): `--bd-paper`, `--bd-ink`, `--bd-accent`, and `--bd-viewport` (the letterbox color).

Unknown actor or group names in a beat are reported with `console.error`, so `lint.mjs` fails on them.
