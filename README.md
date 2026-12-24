# Beatdeck

**Presentations that direct themselves.**  
An open-source Agent Skill and headless Chromium toolkit for crafting film-like, beat-driven HTML presentations—with card-free visual worlds, bespoke hero craft, and a single source of truth from live talk to 60fps MP4.

---

## Why Beatdeck Is Different

| | Traditional Slides (PPT / Deck Builders) | Video Frameworks (Remotion) | Beatdeck |
| :--- | :--- | :--- | :--- |
| **Visual Model** | Disconnected card rectangles & bullet templates | React timeline components & build steps | One continuous `1920×1080` visual world with card-free compositions |
| **Authoring Unit** | Static pages | Frame-accurate JSX animations | Narrative **beats** (`BEATS` array) with `at()` intra-beat choreography |
| **Direction & Craft** | Fixed themes & canned transitions | Manual component wiring | **One direction worked out from the subject itself** + **Hero Asset Craft Pass** + a motion register with 2–3 signature moments |
| **Single Source of Truth** | Separate speaker doc & slides drift quickly | Video-only output; no live talk mode | One HTML drives Live Talk, Notes, Script, PDF, Share HTML & MP4 |
| **Dependencies** | Office / browser SaaS | Node + bundler + React ecosystem | Plain HTML/CSS/JS + Playwright Chromium (`ffmpeg` optional for MP4) |

### What's New in v2.3: Reports That Recommend Something

- **One more kind of professional deck.** A stock report, an industry or commodity report, a marketing plan, a case competition: decks somebody decides on. Right after the cover, one page says what is recommended, with its number and its reasons; then a page for each reason, the candidates in the same rows, how the number was made, three cases, and the risks. The guide is `references/deep-decks.md` §6, and `new-deck.mjs` knows these pages and starts each with what belongs on it.
- **Five more forms in the chart kit.** `table` for comparisons and accounts, with the chosen column and the estimated years marked; `rating`, a scale from against to in favour; `stack` for columns made of parts; `forecast` with its range; `lanes` for the schedules of several companies on one time axis. What has not happened yet is always dashed or hollow.
- **An example on real figures:** `examples/foundry-report/deck.html`, an outlook on chip foundries for 2027 (in Traditional Chinese), eleven pages and two of appendix, with a page where the growth rates can be changed.
- **Wording for reports** (`references/ai-tells.md` §3 and §4): next to a number stands what happened, verbs are everyday ones, and of the method only the sentence that changes the answer stays on the page.
- **Two fixes in lint.** It reports text that ends up under a table that has grown, and Chinese titles that only begin like an order (「先進製程」, 「請假天數」) are no longer taken for sentences.

### What's New in v2.2: Quicker, Deeper, and Pages People Can Operate

- **Quick and whole.** A click is answered at once. Actors move in 0.6 s (1.4 s before), text and numbers stand in their place, what leaves is gone in 0.15 s, and what belongs together arrives together. One thing after another is kept for the page where the order is the point; lint `motion-one-by-one` reports a deck that makes people wait for it again and again. A deck carries its own copy of the runtime, so decks you already have do not change.
- **Decks with depth.** `new-deck.mjs --format deep` for research, lectures and operating reviews, `--format read` for reports people read on their own, with a guide of their own (`references/deep-decks.md`), a chart kit whose axes stay put while series are added (`runtime/beatdeck-figures.js`), appendix pages, and one printed sheet per page.
- **Pages people can operate.** A beat can hold `values`. A slider or a row of answers changes them, and the finding, the chart and the data points follow. Lint sets every control to both ends and reports what breaks there.
- **Pictures drawn from numbers.** `Beatdeck.figure` draws a picture from a few numbers; each beat gives new ones and the picture moves there.
- **Titles name the page, the finding stands in it.** Lint `sentence-title`, `no-claim`, `same-build` and `number-crowd` replace `headline-length`. How much a page holds is decided for each deck, from how its audience meets it.
- **One message to the deck maker instead of several rounds,** and only about facts and decisions. The look is worked out from the subject: two or three things that mean something, drawn from the real records.
- **For the day itself:** `P` opens a speaker window with notes and a clock, a swipe turns the page on a phone, `fonts.mjs` fetches any Google Fonts family by name, and the share file carries a picture of every page for previews that run no scripts.
- **Scene decks:** the stock beat changes no longer leave the old page standing in the new one.
- **`evals/`** holds a standing blind comparison, decks made with the skill against decks made without it, with every result written down, losses included.

### What's New in v2.1: Optional Protagonist, Questions Before the Direction, Smoother Default Motion

- **A protagonist is optional.** Some decks (a report, a method, an argument) have none, and the claim carries them. A deck that has one shows it only in the beats where it has a part to play; it no longer has to arrive early, appear in a third of the beats or stay on stage. Lint `protagonist` warns only when the spine names a protagonist that nothing marks, or a marked one never shows.
- **The direction is aligned in two rounds.** First single-topic questions with options (ground, colour, what carries the picture, how it moves, density, copy voice), so a "no" points at one thing. Then one overall direction built from the answers, with two or three variants inside it to pick from, instead of two or three whole bundled worlds.
- **Default motion is smooth and crisp**, like one camera that keeps travelling: one decelerating curve, text that arrives as a block and holds still, old content leaving as new content arrives (a chapter `cut` is the one exception), no bounce, no letter-by-letter entrances, no decorative idle loops. The deck maker can ask for calmer or livelier.

### What's New in v2.0: One Stage, Actors That Stay

A comparison with the hand-built decks this method came from showed what every 1.x deck lacked: the originals kept one stage and one cast of actors on it for the whole talk, and every click only moved them. Forty-three dots went gray as a funnel drained, forty-seven product tiles converged on three, a water line rose. A deck that swaps its picture on each click reads as slides, however well each change is designed. v2.0 makes the cast the default:

- **Cast runtime** (`runtime/beatdeck-stage.js`, `new-deck.mjs --engine cast`, now the default):
  - Actors live in `#world`, one stage for the whole talk. Each beat declares their states (`{ x, y, s, r, o, cls, w, h, d, vars }`) and the runtime tweens them there, about 1.4 s with an ease-out curve.
  - Captions sit on a keyed text layer: unchanged lines stay put, numbers roll on from their previous value.
  - `data-stay` lets an actor hold its place through beats that do not mention it (a character and the props it collects, for as long as they have a part).
  - States are computed by folding every earlier beat, so going back, jumping, `?still` and PDFs always match.
  - It implements the full `window.__beatdeck` v1.0 contract, so every tool, lint check and export works unchanged.
- **Real counts become actors.** 43 sign-ups are 43 dots; drop-off is dots going gray. See craft-and-direction §2.9, with recipes from real decks (a character collecting props, a flashlight beam revealing a game, real screenshots wiping inside a persistent phone).
- **The scene skeleton stays** (`--engine scenes`) for talks whose chapters are genuinely different places, with v1.8–v1.12's designed bridges.
- **New example:** `examples/cast-intro/deck.html`, 22 beats on the cast runtime.

### What's New in v1.12: Beat Changes You Could Not Get From a Menu

A club deck reviewed at real speed showed what stills hid: fades between pages, a ribbon that did not match the logo, pages that sat half-empty before their content arrived, headlines that drifted a few pixels, and long AI-style sentence headlines. v1.12 turns each into a rule and a check:

- **No menu transitions.** A fade, dissolve, push, wipe, zoom or blur between pages is what PowerPoint and Canva give anyone; the skeleton's default is now an invisible `cut`. Each story relation (new chapter, next page, a closer look) gets one change built from the subject, declared in `MOTION.relations`. The runtime ships a **kit** of three mechanisms that held up at real speed (`{ kit: "brush" | "card" | "dive" }`), plus `data-persist` UI that stays still through every change. Lint: `transition-fade`, `transition-monotone` (under half the changes designed), `transition-relation` (a chapter change used inside a chapter).
- **Real-speed review.** `realtime.mjs` records every beat change at normal speed (forward and back), writes one contact sheet per change with a frame every 100 ms, and flags `empty-frame`, `flat-frame` and `late-settle`. It replaces the slow-motion filmstrip as the gate before delivery.
- **Short headlines, steady edges.** Lint `headline-length` (over ~14 CJK characters or 10 words; dropped in v2.2), `edge-drift` (left edges a few pixels apart), `anchor-jump` (a protagonist that hops between beats). The slogan check now only fires on full-stop couplets, so short noun phrases pass.
- **Brands are translated, not pasted.** An existing brand is the first direction offered, sampled from its real files; `META.brand` lets its own gradients or glass through lint.
- **A motion sample gate** before rollout, and after two rejected rounds the skill asks for a reference instead of guessing again. `META.targetMinutes` makes the script export warn when the talk misses its slot.

### What's New in v1.11: Questions Come With Answers

Every time the skill asks the deck maker something (who is in the room, what the deck is for, a missing number, the spine, the direction, the outline, a vague revision request), it now offers two to four concrete options worked out from what it has already read, marks one as recommended with the evidence, and leaves room for "or tell me yours". Missing facts are offered as candidates found in the material, with their source, or as ways to handle the gap; an invented value is never an option. Questions go out in one numbered message the deck maker can answer in one line (`1A 2C`), and under the async rule Claude starts on the recommended options right away. See *Asking the Deck Maker* in [`SKILL.md`](SKILL.md).

### What's New in v1.10: Confirm the Spine Before the Look

The outline check (v1.8) showed the deck maker a list of beats, which is the wrong altitude for the question that matters most: is this the right argument, in the right order? A sound structure survives any visual world; a wrong one cannot be saved by beats or motion. v1.10 makes the structure its own step:

- **Workflow step 2: confirm the spine** (craft-and-direction §0.3). Before any look, Claude shows the deck maker one short block: the promise and the protagonist, the audience **from → to** (what they believe walking in, what they should think or do walking out), the shape (situation → complication → resolution, question → answer, task → done…), and three to six sections, each with one claim, what the protagonist does there, a share of the time, and **why it follows the previous section** as a named relation (*but*, *so*, *because*, *for example*, *compared with*, *then*). "And also" is not a relation; it is how a feature tour reads. Claude asks whether it starts where the audience is, whether this is the order the deck maker would argue it in, and what is missing or skippable.
- **The spine drives what follows.** The visual directions (now step 3) are different places for the same argument; the relations at section boundaries pick the designed beat changes (*but* → a hard cut, *because* → a closer look, *so* → the protagonist acts); the turn and the proof get the signature moments. The beat outline (step 4) is grouped by section, and a beat that fits no section is a question or a cut.
- **`META.spine`** records the agreed structure in the deck. `script-export.mjs` prints it above the script with each section's beats, time and share, so the speaker rehearses the argument and sees where the time goes.
- **Lint `spine`** (6+ beats): warns when the spine is missing, has no promise or *to*, a section has no claim or *why*, a *why* is only "and also" / 「另外」, or the beats use a chapter the spine lacks, skip a section, or come back to an earlier one.

### What's New in v1.9: Heart First, Changes That Mean Something, a Physical Stage

A second look at a v1.8 deck showed three gaps that were ideas missing from the skill, not rules:

- **The heart comes first** (craft-and-direction §0). Before any look, the deck reads how the subject describes itself, writes its promise in one sentence and names its **protagonist**: the character, mechanism, artifact or finding the promise depends on. The world, the signature moments and the beat changes are built around it, and a cover test checks the deck is not a feature tour. Lint `protagonist` asked for it to be marked (`data-protagonist`), met within three beats and seen in a third of them (relaxed since; see the unreleased notes above).
- **Beat changes follow the story** (§2.7). Each change says how two beats relate (same object, closer look, before/after, time passes, the protagonist acts, new chapter). A deck builds two to four designed changes for the relations it has instead of one effect everywhere. Lint `transition-repeat` catches one designed change used back to back or on most changes.
- **The stage is physical** (§2.8). Objects keep their layers, enter phones and pages through their openings, and never pass through a bezel or each other. Lint now samples mid-motion and flags `frame-crossing`: something drawn across a container's frame (`data-frame`, or any element with a 6px+ bezel) while not inside it.

### What's New in v1.8: Designed Beat Changes and a Clearer Flow

- **Bridges.** A deck that only fades between beats looks like it never chose. Each deck now designs one bridge, a beat change grown from its own visual signature (a timetable's now-line sweeping across, a dossier page turning, a route drawing on), coded once in `MOTION.bridges` and used where each chapter starts. See [`references/craft-and-direction.md`](references/craft-and-direction.md) §2.7.
- **Lint `transition-monotone`** warns when every visible beat change is a fade. It does not ask for variety: one bridge, a `match` or a `camera` move clears it. Bridges do not count as showy for `transition-variety`.
- **Outline check (new workflow step 3):** the beat list, with draft narration and where the signatures and bridges go, is shown before anything is built.
- **Gather asks in plain words** what the deck is for (present live, send, print, record), and asks for every missing fact in one message.
- **Revise step:** after delivery, edit the deck, re-run only what the change touches, and refresh every export handed over before.
- **Phones held upright** get a small hint to turn sideways.

### What's New in v1.7: Fixes From a Cold Test

A new deck built from scratch with only these docs (a course-planner pitch with real captures) turned up ten rough edges. v1.7 fixes them:

- **`fonts.mjs` embeds the deck's fonts.** It subsets each face to the characters the deck uses and links `fonts/fonts.css`, so lint, snapshots, the share HTML and a phone all render the same typeface. Lint adds a `font-fallback` note (never fatal) when text renders in a font the deck does not ship.
- **One signature budget everywhere:** two or three moments where the content itself moves. The leftover "Motion Intensity Tier" wording is gone.
- **`carry(..., { size: true })`** eases width and height so text reflows; `scale` still exists for shrinking into a summary, and the docs say when each fits.
- **Lint:** an unfilled `[missing: …]` on stage is a `placeholder` warning (fails `--strict`); `text-density` skips `aria-hidden` decoration; `small-capture` reads `data-capture-dpr` for an exact check on 2x captures.
- **Docs:** Route A allows a faithful DOM rebuild of the one product component a signature moment moves; the direction step says what to do when the user is away.
- **`filmstrip.mjs --frames`** saves full-size PNGs of single moments; the HUD hides on touch screens.

### What's New in v1.6: Motion That Fits the Content

- **Restraint is the default.** v1.5 made many effects available and decks started using all of them, which looks cheap. Motion now starts from the **register** of the presentation (pitch, research, product demo, story, teaching, game launch), keeps most beats quiet, and spends accents on one or two signature moments. See [`references/craft-and-direction.md`](references/craft-and-direction.md) §2.
- **Quiet helpers**: `rise` (short lift and fade on a long deceleration), `unveil` (text rises out of its own mask), `focus` (everything else recedes). These are what most beats should use.
- **Signature moments that only code can do**: `carry()` turns several beats into one living object (a schedule re-planning, a table re-sorting, earlier details flying into a summary), and §2.5 of the craft guide lists the patterns: living object, the rule performed, time as a driver, the subject's own physics, history collapsing into a summary, state change in place.
- **`dip` beat change**: fades out, then in through the background, so two busy layouts never overlap mid-change.
- **Premium defaults**: 720 ms `dip` between beats, `ease.out` = `cubic-bezier(0.16, 1, 0.3, 1)`, critically damped default spring (no bounce), calmer `stamp` and `shake`.
- **Lint now catches excess**: `motion-accent-overuse`, `motion-busy`, `motion-bounce`, `motion-travel`, `transition-variety`, plus `motion-no-signature` for a long deck with nothing that stands out. The v1.5 warnings that pushed for more variety (`motion-flat`, `motion-repeat`, `motion-one-ease`, `transition-monotony`) are gone.
- **`upgrade-runtime.mjs`**: moves an existing deck onto the current runtime without touching its design.

### What's New in v1.5: Motion With a Point of View

- **Beat changes beyond the cross-fade**: the skeleton ships 11 changes (`cut`, `fade`, `push-*`, `cover-*`, `reveal-*`, `wipe-*`, `iris`, `zoom`, `blur`, `match`, `camera`), set per beat with `transition`, reversed automatically when going back, with the leaving beat holding its final frame.
- **New helpers**: `spring` (real damped springs), `stagger` (from start, end, center, edges, seeded random), `splitText`, `wipe`, `iris`, `stamp` + `shake`, `strike`, `followPath`, `morph`, `cursor`, `ambient`, plus `data-depth` parallax and `data-match` shared elements. All settle instantly under `?still`.
- **Motion personality in every direction proposal**: how this world moves, from its material (paper wipes and stamps, machines snap on stiff springs, film racks focus and cuts), 2–3 change types and one signature move per deck. See [`references/craft-and-direction.md`](references/craft-and-direction.md) §2.
- **See the motion**: `filmstrip.mjs` lays out each beat as frames over time, so review finally looks at the animation and not only the last frame.
- **Motion lint**: `motion-flat`, `motion-repeat`, `motion-one-ease`, `transition-monotony`, plus a motion section in `ai-tells.md`.
- **New example**: [`examples/motion-gallery/deck.html`](examples/motion-gallery/deck.html), 12 beats, one change and one helper each, with when to use it.
- **Fix**: rAF-driven helpers (`draw`, `countUp`, `typewriter`) ran far too slowly in `record-video.mjs` output because the slow-motion clock was applied twice.

### What's New in v1.4: AI-Tell Guard

- **A researched catalog of what makes decks look and sound machine-made**: [`references/ai-tells.md`](references/ai-tells.md) covers visual defaults (purple-blue gradients, frosted glass, emoji icons, text walls, Agenda/Thank-you slides), structure (unsourced stats, generic personas, narration that reads the slide), English stock phrasing and "not X, but Y" framing, and Traditional Chinese 套話 (賦能、助力、打造極致體驗…), 「不是…而是…」, plus Taiwan localization (簡體字, 大陸用語, 全形標點). Every entry pairs the tell with what to do instead.
- **Lint enforces it**: 15 new warning types check visible stage text *and* every `say` line. The demo deck itself was cleaned up to pass `--strict`.
- **Copy voice is part of the direction**: proposals now name who is speaking and which words they would never use, and review ends with a five-question human checklist (swap, source, speaker, glance, claim) for what no lint can judge.

### What's New in v1.3

- **See what you ship**: `snapshot.mjs` renders every beat to PNG plus a labelled `contact-sheet.png`, and `--raw` renders a standalone hero-asset page, so the Hero Gate and the Audience review are real visual checks instead of assumptions.
- **Craft-aware lint**: `lint.mjs` now warns on the card shell (bordered-box density), card-inside-card, emoji icons, **overlapping text**, repeated layouts across consecutive beats, and leftover skeleton scenes. `--strict` makes warnings fatal, `--json` gives agents machine-readable results, and `data-lint-allow="<type>"` marks deliberate exceptions.
- **Contract-only skeleton**: `new-deck.mjs` scaffolds a style-free deck with the full `window.__beatdeck` v1.0 runtime wired (camera, notes, PiP, keys, and `?still`-safe `at`/`animate`/`draw`/`countUp`/`typewriter` helpers), so the effort goes into the visual world rather than re-implementing the contract.
- **Sturdier CLI**: Chromium resolves via `BEATDECK_CHROMIUM`, then Playwright's bundled browser, then another revision in the same Playwright cache, with clear errors instead of a hard failure on version drift.
- **Leaner `SKILL.md`**: Principles + gated workflow up front, details in `references/`, and broader trigger phrases (incl. 簡報 / 投影片).

### v1.2

- **Card-Free Structural Archetypes**: Explicitly bans the repetitive "AI slide-card shell" (dot-kicker + header rule + corner crop marks + bordered grid boxes) in favor of **5 card-free composition archetypes**—clean hero canvases, full-bleed cross-sections, real product windows with hairline callouts, raw print spreads, and asymmetric typographic stages.
- **Mandatory Hero Asset Craft Pass (Before Assembly)**: Separates asset craft from deck coding so visuals never degrade into crude boxes. Includes two explicit paths:
  - **Route A (Real Products, Games & Hardware)**: Gather genuine high-res captures/renders first and stage them at `65–85%` of `#stage` with hairline leader lines.
  - **Route B (Zero-Screenshot Proposals & Concept Talks)**: Choose from 4 high-craft visual routes (architectural cross-sections, multi-gradient characters, tactile printed artifacts, or stage-wide editorial data visuals) verified against a **3-Layer Fidelity Bar** at `1920×1080` before assembling `BEATS`.
- **Includes v1.1 Choreography & Alignment**: Pre-build **2–3 distinct visual world proposals**, **3 Motion Intensity Tiers** (`Measured` / `Choreographed` / `Kinetic`), and deterministic `at(ms, fn, { liveOnly })` timelines that settle cleanly for `?still` snapshots and scale smoothly under `record-video.mjs`.

---

## Showcase

Each link opens the live deck: click the stage once, then use the arrow keys.

**Made with Beatdeck**

| Deck | What stays on stage |
| :--- | :--- |
| [Beatdeck, introduced in 60 seconds](https://claude.ai/artifact/7ihb5pWd7B5vUdq5aVGXUN) | Large type that acts out each sentence; two example decks appear only where the sentences name them |
| [NCCU FinTech Innovation Lab, a student club introduction](https://claude.ai/artifact/3PVPyhcDqQB24CWDDYWrhA) | A student who collects a notebook, a prototype and a project across sixteen weeks |
| [Kaidan Rescue, a folk-horror game introduction](https://claude.ai/artifact/UdKgKK4GYyHgAjLg3HMn3X) | A flashlight beam; the real 3D game shows only where it points |

**The hand-built decks the method was extracted from**

| Deck | What stays on stage |
| :--- | :--- |
| [Relwise, a startup pitch](https://claude.ai/artifact/N1wimumXcUE94PiDfzT891) | 43 dots, one per real sign-up, going gray as the funnel drains |
| [Earwise, a product introduction](https://claude.ai/artifact/RBaZQWzZMsakeZMtSTpW3Z) | 47 product tiles that converge on three |
| [AI is powerful, just a little clueless (a talk for AI beginners)](https://claude.ai/artifact/Y8j8LitmuicZZVeHDy7gqk) | One character that gains a prop for each idea it learns |

---

## Quick Install

Clone `beatdeck`, install Playwright Chromium for the CLI tools on the target machine, and symlink the skill folder into your coding agent:

```bash
git clone https://github.com/Hunter20041004/beatdeck.git
cd beatdeck
npm install
npx playwright install chromium
```

> **Note:** Always run `npm install && npx playwright install chromium` in the installed skill directory on each machine—do not copy `node_modules/` across machines or skip `npm install`, or CLI scripts will fail to launch Chromium. If a sandbox ships its own Chromium, point the tools at it with `BEATDECK_CHROMIUM=/path/to/chrome`.

### Agent Skill Paths

- **Antigravity**:
  ```bash
  mkdir -p ~/.gemini/config/skills
  ln -s "$(pwd)" ~/.gemini/config/skills/beatdeck
  ```
- **Claude Code**:
  ```bash
  mkdir -p ~/.claude/skills
  ln -s "$(pwd)" ~/.claude/skills/beatdeck
  ```
- **Codex / Shared Agent Skills**:
  ```bash
  mkdir -p ~/.agents/skills ~/.codex/skills
  ln -s "$(pwd)" ~/.agents/skills/beatdeck
  ln -s "$(pwd)" ~/.codex/skills/beatdeck
  ```
- **Cursor**:
  ```bash
  # Global
  mkdir -p ~/.cursor/skills
  ln -s "$(pwd)" ~/.cursor/skills/beatdeck

  # Or per-workspace (run inside your project root)
  mkdir -p .cursor/skills
  ln -s /path/to/beatdeck .cursor/skills/beatdeck
  ```

> Once installed, ask your agent to build a presentation, pitch deck, talk, or walkthrough—it will follow `SKILL.md` to align on a card-free visual world, craft and inspect hero assets first, author `BEATS`, verify layout in headless Chromium, and export your deliverables.

---

## Preview the Demo

Open an included deck directly in any modern browser, or run the CLI pipeline against it:

```bash
# A talk of 22 beats, a deep deck of 10 pages on public data, and an industry report (macOS)
open examples/cast-intro/deck.html
open examples/evidence/deck.html
open examples/foundry-report/deck.html

# Or serve locally
npx serve .
# then open http://localhost:3000/examples/cast-intro/deck.html
```

### Live Presenter Controls

- `ArrowRight` / `Space` / `PageDown` / click right 75%: Next beat
- `ArrowLeft` / `PageUp` / `Backspace` / click left 25%: Previous beat
- `Home` / `End`: First / last beat
- On a phone: swipe left or right (cast decks, the default)
- `P`: Open the speaker window (notes, next beat and a clock) and keep the projector clean (cast decks)
- `N`: Toggle speaker-notes drawer (`chapter`, `say`, estimated duration)
- `B`: Blank the screen, and again to come back (cast decks)
- `C`: Toggle `400×300` bottom-right presenter webcam PiP safe-zone guide
- `F`: Toggle fullscreen

### URL Modes

- `?p=N` — Jump directly to 1-based beat `N`
- `?still` — Disable transitions/animations and hide chrome for instant settled snapshots
- `?video` — Hide presenter chrome while keeping `#stage` and `#subtitle` visible
- `?bare` — Stage-only mode (also hides `#subtitle`; combine as `?still&bare` for clean storyboard frames)

---

## CLI Command Reference

Invoke tools from any workspace using `<skill-dir>` (the directory containing `SKILL.md`, with Node.js >= 20):

```bash
# 0. Scaffold a style-free deck with the full runtime contract wired
node <skill-dir>/scripts/new-deck.mjs <path/to/deck.html> [--format talk|deep|read] [--engine cast|scenes] [--title "Deck Title"] [--lang en] [--beats 6 | --ids a,b,c] [--force]

# 0b. Embed subset web fonts (re-run after editing copy)
node <skill-dir>/scripts/fonts.mjs <path/to/deck.html> --font "Noto Serif TC:900" [--font "Family:weight=/path/font.ttf"] [--out dir]

# 1. Verify runtime contract, console errors, broken images, overflow, line wraps + craft warnings
node <skill-dir>/scripts/lint.mjs <path/to/deck.html> [--strict] [--json] [--motion=false]

# 1b. Render beat PNGs + contact sheet (or a standalone hero asset page with --raw)
node <skill-dir>/scripts/snapshot.mjs <path/to/deck.html> [--beats 1,3-5] [--cols 4] [--bare] [--out dir]
node <skill-dir>/scripts/snapshot.mjs <path/to/hero.html> --raw [--out dir]

# 1c. Real-speed beat changes: one contact sheet per change, forward and back
node <skill-dir>/scripts/realtime.mjs <path/to/deck.html> [--beats 2-5] [--back] [--width 844] [--hold 2000] [--strict] [--out dir]

# 1c'. Slow-motion filmstrip: frames over time for each beat
node <skill-dir>/scripts/filmstrip.mjs <path/to/deck.html> [--beats 2-4] [--times 0,120,280,500,900,1500,2600] [--slow 4] [--frames] [--out dir]

# 1d. Upgrade an older deck to the current runtime (keeps its design)
node <skill-dir>/scripts/upgrade-runtime.mjs <path/to/deck.html> [--out new.html]

# 2. Export timestamped speaker script Markdown from BEATS (prints to stdout if --out omitted)
node <skill-dir>/scripts/script-export.mjs <path/to/deck.html> [--out script.md] [--rate 3.6]

# 3. Export 1920x1080 slides or multi-column storyboard PDF (defaults: ./deck.pdf or ./storyboard.pdf)
node <skill-dir>/scripts/pdf-export.mjs <path/to/deck.html> [--mode slides|storyboard] [--out deck.pdf] [--cols 2]

# 4. Bundle CSS, JS, fonts, and images into one offline-ready HTML file (default: <deckDir>/<name>-share.html)
node <skill-dir>/scripts/bundle-share.mjs <path/to/deck.html> [--out deck-share.html] [--pictures=false]

# 5. Record deterministic 60fps MP4 via virtual-clock slow-motion capture (requires ffmpeg unless --frames-only)
node <skill-dir>/scripts/record-video.mjs <path/to/deck.html> [--out deck.mp4] [--plan plan.json] [--fps 60] [--slow 3] [--audio track.wav] [--frames-only]
```

Try them from the cloned `beatdeck` directory on the demo deck:

```bash
node ./scripts/lint.mjs examples/cast-intro/deck.html --strict
node ./scripts/snapshot.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-snaps
node ./scripts/realtime.mjs examples/cast-intro/deck.html --beats 2-5 --out /tmp/beatdeck-motion
node ./scripts/new-deck.mjs /tmp/my-talk/deck.html --title "My Talk" --ids opening,shift,proof
node ./scripts/new-deck.mjs /tmp/my-report/deck.html --format read --title "My Report"
node ./scripts/script-export.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-script.md
node ./scripts/pdf-export.mjs examples/cast-intro/deck.html --mode storyboard --cols 2 --out /tmp/beatdeck-storyboard.pdf
node ./scripts/bundle-share.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-share.html
```

---

## Security

A deck is a web page: opening, linting or exporting one runs its HTML and JavaScript, so treat a deck from someone you do not know like any other file from them. The tools add one boundary of their own. They read local files only from the deck's own folder, so a deck cannot pull other files from your machine into a screenshot, PDF, video or share file. If your own deck keeps assets in a parent folder, move them next to it or run the tool with `BEATDECK_ALLOW_OUTSIDE_FILES=1`. To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Repository Layout

- `SKILL.md` — Core Agent Skill instructions and ordered workflow
- `references/craft-and-direction.md` — Card-free composition archetypes, hero asset craft pass, beat storytelling, typography & review gate
- `references/deep-decks.md` — Guide for decks with depth, reports that recommend something, and reports people read on their own
- `references/ai-tells.md` — Visual and wording AI tells (English + 繁體中文), rewrite recipes, human checklist
- `references/stage-contract.md` — Exact `window.__beatdeck` v1.0 runtime specification
- `references/export-and-recording.md` — CLI documentation and custom `--plan` schema
- `scripts/` — Skeleton scaffolder, headless Chromium linter, snapshot/contact-sheet renderer, real-speed recorder, motion filmstrip, font embedder, script exporter, PDF exporter, share bundler, and 60fps recorder
- `runtime/beatdeck-stage.js` — Cast runtime (persistent actors), the default for `new-deck.mjs`
- `runtime/beatdeck-figures.js` — Chart kit: plots, stacked columns, forecasts, schedules, rankings, bridges, tables and ratings
- `templates/cast.html` — Cast deck scaffold used by `new-deck.mjs --engine cast`
- `templates/evidence.html` — Scaffold for `--format deep` and `--format read`
- `templates/skeleton.html` — Style-free scene skeleton used by `new-deck.mjs --engine scenes`
- `examples/cast-intro/deck.html` — 22-beat showcase on the cast runtime
- `examples/evidence/deck.html` — Deep deck of ten pages on public data, two of them to operate
- `examples/foundry-report/deck.html` — Industry report that recommends something, eleven pages and two of appendix
- `examples/beatdeck-intro/deck.html` — An early deck, kept because the tests run on it
- `examples/motion-gallery/deck.html` — Motion catalog: one beat change and one helper per beat, built on the skeleton
- `tests/e2e.test.mjs` — End-to-end verification suite (`npm test`)
- `evals/` — Blind comparison of decks made with and without the skill, and every result so far

---

## License

[MIT](LICENSE) — Copyright (c) 2026 Hunter Tseng
