# Craft and Direction

Beatdeck treats a presentation as a short motion-graphics film the speaker advances by hand. One stage and one cast of actors persist for the whole talk; every beat is a new arrangement of that cast. Picture design decisions flow from the subject. They never come from a reusable slide shell.

---

## 1. Why the cast comes first

The decks this method was extracted from shared one mechanism, not one look:

| Deck | Cast | What a click does |
| :--- | :--- | :--- |
| Social app pitch | 43 dots (one per real sign-up), a hero dot, event posters, a phone | Dots go gray as the funnel drains (43 → 37 → 32 → 16 → 14). The hero dot grows into the logo. The phone wipes to the next real screen. |
| Shopping assistant | 47 product tiles, 36 survey dots, one browser window | Tiles scatter, then line up, then 30 → 28 → 3 converge and enlarge. The window zooms to the part of the screenshot being discussed. |
| AI explainer for beginners | One character, a memory card, a chip | The character stays on stage. Each new concept becomes a prop that attaches to it, so its capabilities accumulate visibly. |
| Flood-risk pitch | A café cross-section on a real metric scale, a street, a water level | The water rises and falls between beats. The camera pushes from the street to the counter. |

Layouts that swap a whole scene per beat lose this even when each scene is beautiful, and even with a camera pan between scenes. Before choosing palettes or fonts, decide who is on stage.

### Choosing the cast

- **Protagonist**: the one thing the audience follows (a person-dot, a phone, a character, a water line). It should be on stage in most beats.
- **Ensemble**: countable real things (users, products, respondents, stores, years). Use real counts. Show attrition by graying or dropping members, ranking by reordering them, and selection by converging and enlarging them.
- **Props**: objects that attach to, enter, or transform the protagonist (a card on a character, a screenshot inside a phone, a gate in front of a shop).
- **Topic-native over generic**: dots are right when the topic is people. Products should look like tiles or real product photos. Risk can be a level, and time can be a spine. A non-countable talk (an essay or concept) still needs a protagonist that changes state: a figure that moves through a cross-section, or a single artifact that gets annotated, folded, or stamped.

---

## 2. Direction Proposals & Alignment (required)

Before crafting assets or writing beats, propose **2–3 genuinely different directions**. Each one specifies:

1. **Cast**: the protagonist, the ensemble and the props, and what their key state changes mean.
2. **Spatial Metaphor**: what the `1920×1080` stage is, for example a light-table, a street elevation, a phone on a desk, or a ledger.
3. **Surface & Palette**: one ground, one high-contrast ink, and at most one or two accents taken from the topic's real artifacts.
4. **Typography Voice**: a display face plus a body face, with offline CJK and Latin fallbacks.
5. **Motion Tier**: `Measured`, `Choreographed`, or `Kinetic` (section 3).

Recommend one direction and ask the user **once** to pick, combine, or adjust. Skip asking only when told to decide or in a non-interactive run; in that case state the chosen direction first.

---

## 3. Motion Tiers

Tiers set tempo and density. All three keep the cast on stage.

| Tier | Motion grammar | Suits |
| :--- | :--- | :--- |
| **`Measured`** | Few, large actor moves. Glides of 1.4–1.8s. Rare camera moves. Text swaps quietly. | Essays, board briefings, archival or editorial talks |
| **`Choreographed`** | Group staggers, with the whole spread kept within about 600ms (per-member gap about `min(60, 600 / n)` ms). Shape morphs through `cls`. Rolling numbers. Camera push-ins on detail. | Product demos, research, pitches, keynotes |
| **`Kinetic`** | Denser staggers and short `enter()` accents (cursor, typing, stamp) on top of cast moves. Ambient loops only with `liveOnly`. | Launches, game reels, trailers |

Timing defaults: actor moves `1.4s`, fades `0.9s`, and camera `1.6s`, all with `cubic-bezier(.16,1,.3,1)` (expo-out). Under about `0.5s`, motion reads as a cut.

---

## 4. Beat Grammar

A **beat** is one click: one idea and one visible change to the cast.

- **One change per beat.** "43 signed up", "37 finished a profile" and "14 got a match" are three clicks, not one beat with three timed steps.
- **Staggers are fine and timelines are rare.** Members of a group may start a few tens of milliseconds apart, with the whole group spread over 600ms or less. Text may enter 200–900ms after the move. Use `enter({ at })` only for moments that genuinely happen inside a beat, such as typing a query or a cursor clicking. A beat that needs four or more `at()` steps is probably several beats.
- **Whole-picture changes only at chapter breaks** (`cut: true`: a quick fade to the paper color, the cast is rearranged out of sight, then the fade lifts). Inside a chapter, nothing should disappear and reappear as a whole picture.
- **Text layer rules.**
  - Captions live outside `#world`, so they don't move with the camera.
  - Keep a running label, such as the chapter or a stat, on the same key `k` so it stays put while the cast moves.
  - Numbers roll on from their previous value.
  - Spoken-length subtitles belong in `say` and the `#subtitle` track, not on the canvas.
- **Bookend.** Open on a concrete person, moment, or friction. Close by returning to that same scene, changed by what the talk showed.
- **Audience vocabulary.** Leave out internal repository names, file paths and implementation jargon unless the audience cares about them.

---

## 5. Card-Free Composition & Anti-Patterns

### Ban the Default AI Slide-Card Shell

> **Forbidden Default Shell**: a top dot-kicker bar, a full-width horizontal header rule, four corner crop marks, and bordered card boxes arranged in grids or two-column splits.

Let the cast and the type sit directly on the ground.

### Composition archetypes: one per deck or chapter, never per beat

Pick the archetype that frames the cast, and keep it while the cast moves. Changing archetype every beat breaks persistence.

1. **Clean canvas + protagonist**: open ground, oversized type on one side, the protagonist and its ensemble on the other. This is one option among five, not the default. Text-left, cast-right in every deck is its own sameness.
2. **Full-bleed scene or cross-section**: a cutaway or streetscape the camera pans through. The cast lives inside the scene (water, people, shops).
3. **Real product window + hairline callouts**: one window or phone stays put. Its screenshot zooms or wipes to the next real screen, and thin leader lines point at details.
4. **Physical artifact**: one ledger, ticket, or broadsheet that gets annotated, stamped, or folded beat by beat.
5. **Typographic stage**: oversized numbers or statements, with the counted ensemble beside them.

### Anti-Patterns to Reject

- Rebuilding the whole picture every beat. A camera pan between separate panels counts as rebuilding.
- Stuffing several timed reveals into one click.
- Replacing a real product, website, or game screen with a crude CSS or SVG wireframe.
- Purple-blue "AI glow" gradients, neon glassmorphism, or dark SaaS boilerplate.
- Card-inside-card nesting, three-column icon grids, and emoji used as UI icons.
- "Dots in a grid" for a topic that isn't about counting people.

---

## 6. Cast Craft Pass (required before deck assembly)

Build the actors and their key states on a bare `1920×1080` stage before writing the full `BEATS` array. Check each state by eye.

### Route A: real products, games, or hardware

- Capture real high-resolution screenshots, renders, or photos first. Put them inside a persistent frame (a phone or window actor) and swap or zoom the screenshot between beats instead of swapping the frame.
- **Full-screen products**, such as first-person games or kiosk UIs, have no natural frame. Keep a different persistent actor instead (a flashlight beam, a HUD element, a crosshair, the player's hand) and let the real image change underneath it. That is persistence; a bare full-screen swap with nothing carried over is not.
- Recipe: make each screenshot a nested actor inside the frame actor, and give the frame `overflow: hidden`. Nested actors use the frame's own coordinates. Zoom a screenshot with `s` and `x`/`y`. Wipe from one screen to the next with a `cls` that changes `clip-path`, for example `inset(0 0 0 100%)` to `inset(0)`. The runtime tweens `clip-path`.
- Never substitute a wireframe when a real screen exists.

### Route B: proposals, coursework, and concept talks with nothing to screenshot

Craft one protagonist with care, using one of these:

1. **Cross-section or elevation** of the real setting, with domain-accurate proportions, a section fill, and a few context props. Moving parts such as water, people, or vehicles are separate actors.
2. **Character or mascot** with a small set of expression states and props that attach to it.
3. **Tactile artifact** (ledger, ticket, dossier) with real print rules, which beats annotate or stamp.
4. **Full-stage data visualization**, where the marks themselves are the actors and move between encodings.

### Fidelity bar for the protagonist

1. **Silhouette**: recognizable, domain-accurate proportions, not generic rectangles and circles.
2. **Material**: shading, texture, or depth wherever it helps the actor read at a distance.
3. **Context details**: a few props or scale cues that anchor it in the real world.

Polish goes into the actors that persist. Ensemble members can be simple; their meaning comes from movement and count.

### Recipes from real decks

- **A character that collects props**:
  - Give the character and every prop `data-stay`, so a prop, once received, stays put until a beat moves it.
  - Keep props as world-level siblings, not nested inside the character, so they can fly from where they're found to the character's hand. Compute their positions from the character's position, e.g. `{ x: hero.x + 120, y: hero.y - 40 }`.
  - Repeat the character's expression class (`cls`) in each beat where you set its state, because `cls` resets when written.
- **A light or lens that reveals**:
  - One beam actor is a hole in a dark layer, for example `box-shadow: 0 0 0 3200px rgba(0,0,0,.94)` on a round element.
  - Its `w`/`h` set the radius (0 means off) and `x`/`y` aim it.
  - The real image sits underneath as a separate actor that can change between beats.
- **Sizes**: the protagonist should fill about a third to half of the stage height. Props that carry a beat's change should be at least about 150px. Check the filmstrip from a distance: if a row's change is only visible zoomed in, scale it up.

---

## 7. Single Source of Truth

Keep narration and actor states together in one `BEATS` array. Every tool reads it:

```js
{
  id: 'profiles', chapter: '02 · Data becomes actors', speaker: 'Host',
  say: 'Thirty-seven finished a profile. Six of them quietly drop out of the picture.',
  note: 'Pause until the six dots settle.',
  duration: 5.5,     // optional seconds override
  pdfSkip: true,     // in-between state; skipped in PDFs
  groups: { people: (i) => ({ ...grid(i), cls: i < 37 ? '' : 'gray' }) },
  text: [{ k: 'stat', at: 'left:140px;top:230px', html: `<div class="num">${Beatdeck.count(37)}</div>` }],
}
```

It feeds the live talk and the `N` notes drawer, the timestamped `script.md`, the slides and storyboard PDFs, and the timed MP4 with subtitles. Never keep a separate script document that can drift from the deck.

---

## 8. Multi-Mode Delivery

- **Live**: arrow keys, `Space`, and click zones (left 25% back, right 75% forward); `F` fullscreen; `N` notes; `B` blank screen. Held keys don't repeat-advance, and the first click after switching back to the window is ignored.
- **Presenter picture-in-picture**: `C` shows the `400×300` bottom-right camera box. Keep essential content outside it when recording with a webcam.
- **Still and PDF**: `?still` settles every beat to its final state. Because actor states are calculated from the first beat, any beat renders the same regardless of navigation. `?still&bare` hides the subtitle.
- **Share HTML**: `bundle-share.mjs` inlines the runtime, styles, fonts, and images.
- **MP4**: `?video` keeps the stage and subtitle. CSS transitions and timers run under the recorder's virtual clock, so tweens never drop frames.

---

## 9. Typography Discipline

- Break lines by meaning with `<br>` or `Beatdeck.lines([...])`. Add `data-expected-lines="K"` to headlines so `lint.mjs` fails on unexpected wraps.
- Leave room for the cast: text and actors should not collide in any beat, including mid-move. Check the filmstrip.
- Race `document.fonts.ready` against a short timeout (the runtime does this), and declare system fallbacks for offline renders.

---

## 10. Review Gate Before Delivery

1. **Lint**: `node scripts/lint.mjs deck.html` must report zero runtime errors, broken images, overflow, or unexpected wraps.
2. **Transition check**: `node scripts/filmstrip.mjs deck.html` (or `--all`). In each row, point to the same object moving or changing. Fix any row where everything after the click is new, unless it is a deliberate chapter `cut`.
3. **Audience lens**: step through `?still&p=1..N` cold. Each beat should say one thing, and no jargon or default card shell should appear.
4. **Speaker and fact lens**: read the exported script aloud (about 3.6 CJK characters or 2.5 Latin words per second), check every number against the sources, and press `C` if the talk will be recorded with a webcam.
