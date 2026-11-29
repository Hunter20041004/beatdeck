---
name: beatdeck
description: Methodology, a persistent-cast stage runtime, and headless Chromium CLI tooling for film-like, beat-driven HTML presentations on a 1920x1080 stage, where one cast of actors stays on stage and every click moves them, with a single source of truth for live talks, speaker notes, script Markdown, storyboard PDFs, self-contained share bundles, and deterministic 60fps MP4 videos. Use when asked to create a presentation, pitch deck, talk, demo walkthrough, storyboard, or convert notes, code, or documents into a visual deck.
---

# Beatdeck

A Beatdeck talk feels like a short motion-graphics film the speaker advances by hand. It is not a slide deck with entrance animations. The difference is structural:

- **Slides** throw the picture away on every click. Even with a camera pan or a crossfade, the audience starts over each time.
- **Beatdeck** keeps one stage and one cast of actors on it for the whole talk. Every click only says where each actor stands next, and the actors travel there over about 1.4 seconds. The audience watches *what changed*: 43 dots become 37, twelve products narrow to three, a water line rises, a gray dot grows into the logo.

Everything below serves that one idea. The tooling (`window.__beatdeck` v1.0 contract, lint, PDF, share bundle, MP4) stays the same for any visual world.

## What good looks like

Judge a deck by watching three or four transitions, not by its still frames:

1. **Something carries over and moves.** After a click you can point at the same object, now somewhere else, bigger, grayer, or a different shape. If every frame after the click is a new picture, the deck has failed, however good each picture is.
2. **One click, one change.** Each beat has one idea and one visible change. Most motion is actors moving. Members of a group may stagger, but keep the whole spread within about 600ms. A click is not a trigger for a six-step timeline.
3. **Data is actors.** When a number counts real things, show those things: 43 sign-ups are 43 dots, 47 products are 47 tiles, a flood is a water line on a real scale. Drop-off is dots going gray; a recommendation is tiles converging. A number on its own is the fallback.
4. **The actor comes from the topic.** Pick what your subject is actually made of: users, products, a phone, a water level, a character who gains props as it learns. A talk with nothing to count still needs a protagonist that changes state. For example, a figure that moves through a cross-section, or one artifact that gets annotated, stamped, or folded beat by beat. Do not default to "dots in a grid" with text on the left; that is the next sameness.
5. **Moves take their time.** Use about 0.9–1.8s (the default is 1.4s) with an ease-out curve such as `cubic-bezier(.16,1,.3,1)`. Moves under 0.5s read as cuts.
6. **Text sits on its own layer.** Captions don't move with the camera. A line that hasn't changed stays where it is, and numbers roll on from their previous value.
7. **Bookend.** Return to the opening person or scene at the end, changed by what the talk showed.

Use a chapter break (`cut: true`: a quick fade to the paper color, then the cast is rearranged out of sight) only between chapters.

## The stage runtime

Use [runtime/beatdeck-stage.js](runtime/beatdeck-stage.js) unless the user's project needs a custom engine. Copy it next to the deck (`<script src="beatdeck-stage.js">`); `bundle-share.mjs` inlines it for sharing. It implements the whole `window.__beatdeck` v1.0 contract (stage scaling, `?p`/`?still`/`?video`/`?bare`, the ready signal, keys, `N` notes, `C` camera box, `B` blank) plus the cast engine:

```html
<div id="stage"><div id="world">
  <div data-cast="hero" data-x="980" data-y="600"></div>   <!-- one actor -->
  <div data-group="people"></div>                          <!-- a group of actors -->
</div></div>
<script src="beatdeck-stage.js"></script>
<script>
Beatdeck.spawn('[data-group="people"]', 43, 'p');
Beatdeck.stage({ meta: { title: 'Talk' }, beats: [
  { say: 'Forty-three students signed up.',
    groups: { people: (i) => ({ x: 1380 + (i % 9 - 4) * 64, y: 560 + (Math.floor(i / 9) - 2) * 64, d: i * 14 }) },
    text: [{ k: 'stat', at: 'left:140px;top:230px', html: `<div class="num">${Beatdeck.count(43)}</div>` }] },
  { say: 'Thirty-seven finished a profile.',
    groups: { people: (i) => ({ x: 1380 + (i % 9 - 4) * 64, y: 560 + (Math.floor(i / 9) - 2) * 64, cls: i < 37 ? '' : 'gray' }) },
    text: [{ k: 'stat', at: 'left:140px;top:230px', html: `<div class="num">${Beatdeck.count(37)}</div>` }] },
]});
</script>
```

The engine works on these rules:

- **Actor states.** A beat sets an actor's state as `{ x, y, s, r, o, cls, w, h, d, vars }`. `x` and `y` are its center in stage pixels.
  - `x`, `y`, `w`, `h` and `vars` carry over from the previous beat when you leave them out.
  - `vars` sets CSS custom properties on the actor, for example `{ '--beam': '420px', '--bd-move': '.6s' }`, and lets an actor drive its own CSS. Use it for a moving mask, a per-actor speed, or a gauge level. Register a property with `@property` if it should tween. `null` removes one.
  - `s`, `r`, `o`, `cls` and `d` reset to `1`, `0`, `1`, `''` and `0ms` when you leave them out.
  - Pass `w: null` or `h: null` to return to the size set in CSS.
  - Actors start hidden at their `data-x` and `data-y` position, and appear the first time a beat mentions them.
- **Leaving an actor out.** An actor that a beat doesn't mention fades out where it stands, and comes back from there later.
  - Mark protagonists and collected props with `data-stay` (on the actor or on a group's container). They hold their last state whenever a beat doesn't mention them, so a character's props accumulate without being rewritten every beat.
  - For a single beat, `keep: true` or `keep: ['name']` holds actors the same way.
  - Setting an actor to `null`, or returning `null` from a group function, always makes it exit, even with `data-stay` or `keep`.
- **States are calculated from the first beat.** Each beat's state is worked out by stepping through every beat before it. Going back, jumping, `?still` and PDFs therefore always show the same frame.
- **Other beat fields.**
  - `cam: [x, y, zoom]` moves the camera over `#world`.
  - `text` items are keyed by `k`. Text that must travel with an actor (a name tag, a label) goes inside the actor's element instead.
  - `Beatdeck.lines([...])` adds a masked line reveal.
  - `Beatdeck.count(n)` adds a rolling number. When the next beat keeps the same text key and only the numbers change, the block stays still and each number rolls on.
  - `enter({ at, animateValue, isStill })` is for rare in-beat moments such as typing a command.
- **Classes morph too.** Changes to border-radius, colors, width, height and clip-path are tweened, so `cls: 'phone'` can turn a dot into a phone, and a `cls` that changes clip-path wipes a screenshot.
  - `background-image` and child content don't tween. Stack two layers and fade them with `o` instead.
  - Tune timing with `--bd-move`, `--bd-fade`, `--bd-cam` and `--bd-ease`, globally or per actor through `vars`. Don't override `transition` on an actor; it breaks the engine's tween list.

The worked example is [examples/beatdeck-intro/deck.html](examples/beatdeck-intro/deck.html), 22 beats. In it, twelve slides shrink into a cast of dots and later become product tiles, 43 sign-ups drain to one, and the same hero dot becomes a phone and then a water line.

## Workflow

The order matters where noted.

1. **Gather real material and delivery targets.** Find out the audience, the outputs needed (live talk, webcam picture-in-picture, share HTML, PDF, MP4), and the real numbers, quotes, screenshots and photos. Mark missing facts instead of inventing them.
2. **Align before building (required).** Propose 2–3 distinct directions. Each one names:
   - the **cast**: which topic-native objects are the actors, and which one is the protagonist;
   - the **spatial metaphor**;
   - the **surface and palette**: one ground, one ink, and at most one or two accents;
   - the **typography voice**, with offline fallbacks;
   - the **motion tier**.

   Ask the user once to pick or adjust. Skip asking only if told to decide, or in a headless run; then state the choice. See [references/craft-and-direction.md](references/craft-and-direction.md).
3. **Make the cast before the deck (required).** Build the actors and their key states on a bare stage first: write the cast plus three or four beats that show its key states, then check them with `scripts/stills.mjs` at 1920×1080. Real products get real screenshots or photos (Route A). Concept talks with nothing to screenshot get one crafted protagonist (Route B). Polish goes where the actor needs it, not into decorating each beat.
4. **Write `BEATS` as actor states.** One click, one change. Write `say` as one or two spoken sentences, about 10–30 English words or 20–60 CJK characters. Put `pdfSkip: true` on in-between beats.
5. **Run lint, watch transitions, review.**
   - Run `node <skill-dir>/scripts/lint.mjs deck.html` until it exits 0.
   - Run `node <skill-dir>/scripts/stills.mjs deck.html` for a contact sheet of every beat's final frame.
   - Run `node <skill-dir>/scripts/filmstrip.mjs deck.html`. In each row, point to the same object moving. Rows where everything is new are the bug to fix, unless the beat is a chapter `cut` (the row label says so). A row where the only change is a small prop is weak too: make the change big enough to see from the back of the room.
   - Then review as the audience (`?still&p=N` cold), as the speaker (read `say` aloud; press `C` for the camera box), and against the facts.
6. **Export.** Use the CLI below. See [references/export-and-recording.md](references/export-and-recording.md).

## Motion tiers

Tiers set tempo and density, not whether things persist:

- **Measured.** A few large moves per chapter, a 1.4–1.8s glide, the camera rarely moves. For essays and board briefings.
- **Choreographed.** Groups stagger, actors morph shape, numbers roll, the camera pushes in on detail. For product demos, research and pitches.
- **Kinetic.** Denser staggers, a cursor or typing inside a product window, short accents with `enter()`. For launches and game reels. The cast still carries every transition.

## Visual guardrails

- Never use the default AI slide shell: a dot-kicker bar, a full-width header rule, corner crop marks, and bordered cards in grids.
- Avoid purple-blue AI glow, dark SaaS neon, card-inside-card nesting, three-column icon grids and emoji icons.
- Prefer a quiet ground and a single accent. The motion and the real material carry the deck.
- Make the protagonist big: roughly a third to half of the stage height. Make props that carry a beat's change at least about 150px. A 100px prop moving into a hand reads as nothing from the audience. Avoid leaving the middle of the stage empty for many beats.
- Never redraw a real product screen as a wireframe.
- Lock line breaks with `<br>` and `data-expected-lines="K"`. Keep text clear of the bottom-right `400×300` camera box when the talk will be recorded with a webcam.

## CLI tooling

Resolve `<skill-dir>` (the folder containing this file). Make sure `<skill-dir>/node_modules/` exists; if not, run `npm install && npx playwright install chromium`. Requirements: Node 20 or later, Playwright's Chromium, and `ffmpeg` for MP4.

| Deliverable | Command |
| :--- | :--- |
| Layout, line-wrap and contract check | `node <skill-dir>/scripts/lint.mjs <deck.html>` |
| Contact sheet of every beat's final frame | `node <skill-dir>/scripts/stills.mjs <deck.html> [--cols 4] [--out stills.png]` |
| Transition filmstrip (frames after each click) | `node <skill-dir>/scripts/filmstrip.mjs <deck.html> [--beats 3,7,12 \| --all] [--out strip.png]` |
| Timestamped speaker script | `node <skill-dir>/scripts/script-export.mjs <deck.html> [--out script.md] [--rate 3.6]` |
| Slides or storyboard PDF | `node <skill-dir>/scripts/pdf-export.mjs <deck.html> [--mode slides\|storyboard] [--out deck.pdf]` |
| Offline single-file share HTML | `node <skill-dir>/scripts/bundle-share.mjs <deck.html> [--out deck-share.html]` |
| Deterministic 60fps MP4 | `node <skill-dir>/scripts/record-video.mjs <deck.html> [--out deck.mp4] [--plan plan.json] [--slow 3] [--audio track.wav]` |

## References

- [references/craft-and-direction.md](references/craft-and-direction.md) covers choosing a cast, direction proposals, motion tiers, data as actors, the cast craft pass, storytelling, and the review gate.
- [references/stage-contract.md](references/stage-contract.md) covers the `window.__beatdeck` v1.0 contract, the runtime's beat schema, and what a custom engine must do.
- [references/export-and-recording.md](references/export-and-recording.md) covers the CLI tools in detail.
