# Export, Linting, and Recording CLI

All CLI tools run in Node.js (`>= 20`) using Playwright's bundled headless Chromium (`scripts/lib/browser.mjs`). No system Chrome installation or Python dependencies are required.

Resolve `<skill-dir>` (the directory containing `SKILL.md`). If `<skill-dir>/node_modules/` is missing, run the one-time setup inside `<skill-dir>`:

```bash
cd <skill-dir> && npm install && npx playwright install chromium
```

Invoke tools from the user's workspace using `node <skill-dir>/scripts/<tool>.mjs <path/to/deck.html> ...`, passing explicit `--out` paths when saving into the workspace.

`record-video.mjs` additionally requires `ffmpeg` on `PATH` unless run with `--frames-only` (`ffprobe` is used only by `npm test` to verify encoded video streams).

### Chromium Resolution

Every tool launches Chromium through `scripts/lib/browser.mjs` in this order:

1. `BEATDECK_CHROMIUM=/path/to/chrome` (explicit override; errors if the file is missing).
2. Playwright's bundled Chromium for the installed `playwright` version.
3. Another Chromium revision already present in the same Playwright browsers cache (e.g. a sandbox with a pre-installed browser one revision behind). A one-line warning names both paths.

It never silently falls back to a system Google Chrome install. If nothing is found, the error tells you to run `npx playwright install chromium` or set `BEATDECK_CHROMIUM`.

---

## 0. Skeleton Scaffold (`scripts/new-deck.mjs`)

```bash
node <skill-dir>/scripts/new-deck.mjs <out/deck.html> [--format talk|deep|read] [--engine cast|scenes] [--title "Deck Title"] [--lang en] [--beats 6 | --ids opening,shift,proof] [--force]
```

`--engine cast` (the default) writes a persistent-cast deck from `templates/cast.html` and copies `runtime/beatdeck-stage.js` next to it, unless a copy is already there (`--force` replaces it). The deck comes with a sample `data-protagonist` actor (`#hero`), a group, keyed text helpers and a `META.spine` to fill; for a deck with no protagonist, delete `#hero` and its `cast` entries and leave `spine.protagonist` empty. `--engine scenes` writes the scene skeleton described below.

`--format deep` and `--format read` write `templates/evidence.html` instead, with evidence pages (finding, exhibit, source line, page number) and `beatdeck-figures.js` next to it; in a report, a beat with the id `contents` fills itself from `META.spine`. See [deep-decks.md](deep-decks.md).

With `--engine scenes`, writes `templates/skeleton.html` with the requested beats: a contract-complete, **style-free** deck that already passes lint errors. Each beat gets a `BEATS` entry (`TODO` chapter/say, `cam: { x, y, scale }` for the `#world` camera) and a placeholder `<section class="scene" data-beat="<id>" data-beatdeck-skeleton>`. `CHOREO[id](sceneEl, { at, animate, draw, countUp, typewriter, isStill, isVideo })` holds per-beat choreography; every helper settles to its final state under `?still`. Refuses to overwrite an existing file unless `--force`. The title is HTML- and JS-escaped safely.

Lint keeps warning (`skeleton`) until every placeholder scene is replaced, so a skeleton can never ship as a finished deck under `--strict`.

---

## 0b. Embedded Fonts (`scripts/fonts.mjs`)

```bash
node <skill-dir>/scripts/fonts.mjs <deck.html> --font "Noto Serif TC:900" --font "Barlow:600" \
     [--font "House Sans:400 900=/path/HouseSans[wght].ttf"] [--out <deck-dir>/fonts] [--extra "chars"] [--link=false]
```

A deck that names fonts it does not ship renders in whatever the machine has: the headless Chromium behind lint and snapshots, the presenter's laptop and a viewer's phone can each pick a different face, with different widths and line breaks. `fonts.mjs` collects every character the deck can show (stage markup and the `BEATS` strings, plus printable ASCII and common CJK punctuation), subsets each `--font` source to them with HarfBuzz, writes `<Family>-<weight>.woff2` and a `fonts.css` of `@font-face` rules, and links `fonts.css` from the deck's `<head>` unless `--link=false`. It remembers the faces in `fonts/subset.json`: after editing copy run `fonts.mjs <deck.html>` alone. Lint warns (`font-stale`) when a page shows a character the faces were not cut for, and `bundle-share.mjs` cuts them again by itself. A CJK face usually lands at 60–150 KB. `--font "Family:weight"` takes any Google Fonts family by name, from its npm package (`@expo-google-fonts/<family>`, open licences; the download is kept in the temp folder). `--font "Family:weight=path"` takes a file: weight is one value (`400`) or a variable range (`400 900`), sources are `.ttf`, `.otf`, `.woff` or `.woff2` (extract one face from a `.ttc` first). Re-run it after editing copy; `bundle-share.mjs` inlines the result.

Lint reports what is left as a `font-fallback` **note**: characters no named family provides on this machine, and named families that render only because they are installed locally. Notes print as `NOTE` and appear under `notes` in `--json`; they never fail lint, because the answer depends on the machine, so read them on the machine you will present from.

---

## 1. Layout, Contract & Craft Linter (`scripts/lint.mjs`)

```bash
node <skill-dir>/scripts/lint.mjs <deck.html> [--strict] [--json]
```

Loads `<deck.html>?still&p=1` at `1920×1080`, verifies `#stage` intrinsic dimensions (`1920×1080`) and `window.__beatdeck` with at least one beat, and steps through every beat (`goTo(i)`):

- **Runtime errors**: Fails on any `pageerror` or console `error`.
- **Broken images**: Checks every visible `<img>` inside `#stage` has `complete && naturalWidth > 0`.
- **Stage containment**: Verifies visible text rectangles inside `#stage` remain within `1920×1080` logical bounds (`±1px` tolerance).
- **Line-wrap guard**: Checks every visible element inside `#stage` that defines `data-expected-lines`, `data-lint-lines`, or contains `<br>` tags. Visual lines are clustered via `Range.getClientRects()` by vertical overlap so mixed CJK characters and large inline numbers are counted accurately. Fails if `actualLines > expectedLines`.
- **Stage fit & controls**: Reopens the deck live at 1000×515, 1280×1000 and 420×800 (host panes like the Claude artifact viewer are rarely 16:9). Fails (`stage-fit`) if `#stage` leaves the viewport or is off-centre, and (`controls`) if ArrowRight or a click on the right of the viewport no longer advances a beat.

Craft **warnings** (printed as `WARN`, fatal only with `--strict`):

| Type | Fires when |
| :--- | :--- |
| `card-shell` | ≥ 4 visible text-bearing boxes with a full border (or shadow + radius + fill), each 1.5–60% of the stage, on one beat. |
| `nested-card` | A boxed element sits inside another boxed element. |
| `emoji` | Visible text contains an emoji pictograph (draw an SVG or typographic mark instead). |
| `text-collision` | The letters of two different text nodes overlap by more than 2px each way, or text lies under a control. Line boxes that only cross in their empty space do not count. |
| `layout-repeat` | More than three beats in a row (eight in a `deep` or `read` deck) hold one composition (content and empty space sit in the same places), or two consecutive beats share the same boxed layout. |
| `no-claim` | More than a quarter of the beats after the cover have no sentence besides the title (≥ 30px, at least 8 CJK characters or 5 words) that says what the page shows (deck-level). |
| `sentence-title` | Three titles or more, and at least a third of them, are sentences, verdicts, questions or colon pairs instead of naming what the page holds (deck-level). The title is the element marked `data-title`, or else the largest line in the top third. |
| `same-build` | `deep` and `read` decks of eight pages or more: over 70% of the pages after the cover, appendix aside, have the title in one place (deck-level). Work the builds out from the subject (deep-decks §4). |
| `no-source` | Deep decks and reports: more than a third of the pages with four or more numbers have no line saying where they come from. |
| `skeleton` | A `[data-beatdeck-skeleton]` placeholder from `new-deck.mjs` is still visible. |
| `ai-gradient` / `gradient-text` | A CSS gradient with ≥ 2 saturated stops in the blue–violet–pink range (hue spread ≥ 25°), or gradient-filled text. |
| `small-capture` | A raster `<img>` ≥ 600px wide shown below 40% of its pixel size. With `data-capture-dpr="N"` (the capture's deviceScaleFactor) it checks the UI's CSS scale exactly instead: below 110%, a 16px label lands under ~18px on stage. Crop tighter or enlarge. |
| `glassmorphism` | ≥ 2 `backdrop-filter: blur()` panels on one beat. |
| `small-text` | On a deck with `META.format: "deep"` or `META.density: "dense"`, more than a third of the pages carry most of their text under 30px. Appendix pages, the source line and the page number do not count. |
| `text-density` | > 80 word-equivalents on stage, 150 with `META.format: "deep"` or `META.density: "dense"`, 260 with `"read"` (Latin words + CJK chars ÷ 2; ignores SVG art, tables in a deep or read deck, `aria-hidden="true"` decoration such as a deck-wide axis or spine, and text under 14px). |
| `bullet-stack` | ≥ 6 visible `<li>` on one beat. |
| `broken-value` | Error: a page shows "undefined", "NaN" or "[object Object]", at rest or at one end of a control. |
| `number-crowd` | Talk format: more than a third of the pages after the cover show over ten numbers each (deck-level). Keep those that prove the finding; the rest go into the notes or a sheet of answers. If this audience has to compare or check them, set `META.density: "dense"`. |
| `label-headline` | The largest text on the beat is a topic label (Agenda, Overview, Thank you, Q&A, 議程, 謝謝聆聽…). |
| `ai-phrase` | Stock LLM phrasing in stage text or `say` (English and Chinese lists in `scripts/lib/copy-rules.mjs`). |
| `placeholder` | TODO, TBD, XX%, `[Company]`, lorem ipsum, John Doe, Acme, 某某, 〇〇, and an unfilled `[missing: …]` mark (keep open questions in `note` instead, which is exempt). |
| `internal-process` | Process bookkeeping: iteration/revision counts, review rounds, resubmission notes, sub-agents, bug-fix tallies, commit hashes, source file paths (「調整了 N 次」「第二版修正」「補交」「修了 N 處」). `note` is not checked. |
| `read-aloud` | ≥ 70% of a beat's `say` 4-grams are printed on stage. |
| `metaphor-frame` | 「X 是一場／一種 Y」「就像一場…」 / "X is a gamble/journey/dance" in stage text or `say`. |
| `slogan-cadence` | 4+ headlines (and ≥ 40% of them) are two- or three-beat clipped slogans: 「短句，短句。」 or "Three lenses. Zero broken frames." (deck-level; headline = largest text on the beat). |
| `contrast-frame` | "Not X, but Y" / 「不是…而是…」 framing on 2+ beats (deck-level). |
| `em-dash` / `exclamation` | More than one em dash per four beats, or one exclamation run per six beats (deck-level). |
| `zh-punct` | Half-width `,.;:!?` between CJK characters (any `zh*` lang). |
| `zh-variant` / `zh-term` | Simplified-only characters or Mainland vocabulary when `lang` is `zh-Hant`/`zh-TW`/`zh-HK`/`zh-MO`. |

Wording checks run on every visible stage text node *and* on each beat's `say`. Warnings in narration are labelled `beat N (id) say`; deck-level ones are labelled `deck`. The rationale and the human checklist behind these rules are in [ai-tells.md](ai-tells.md).

Exempt a deliberate case with `data-lint-allow="<type> [<type>…]"` on the smallest enclosing element, or for narration deck-wide with `meta.lintAllow: ["<type>"]`.

- `--json` prints `{ pass, beats, strict, errors: [{beat,type,message}], warnings: [...] }` to stdout (or `{ pass: false, fatal }` when the deck cannot load). Parse this instead of scraping text.
- Exits `0` when every beat passes (warnings allowed unless `--strict`); exits `1` with per-beat diagnostics otherwise.

---

## 1b. Visual Snapshots & Contact Sheet (`scripts/snapshot.mjs`)

```bash
node <skill-dir>/scripts/snapshot.mjs <deck.html> [--out dir] [--beats 1,3-5] [--cols 4] [--bare] [--sheet=false]
node <skill-dir>/scripts/snapshot.mjs <hero.html> --raw [--out dir] [--wait 300]
```

Default `--out`: `<deckDir>/<name>-snapshots/`.

- **Deck mode:** captures each selected beat at `?still&p=N` (add `--bare` for stage-only `?still&bare`) as `beat-NN.png` (`1920×1080`), then composes `contact-sheet.png`, a `--cols`-wide grid labelled with beat number, id, chapter, and `pdfSkip`. Prints every written path so you can open them directly. Use it for the Audience lens and after every significant visual change.
- **`--raw` mode:** for the Hero Asset Standalone Gate. Loads any HTML page (no contract required) at `1920×1080`, waits for `load`, fonts, and `--wait` ms, and writes `<name>.png`.

---

## 2. Speaker Script Exporter (`scripts/script-export.mjs`)

```bash
node <skill-dir>/scripts/script-export.mjs <deck.html> [--out script.md] [--rate 3.6]
```

Reads `window.__beatdeck.meta` and `window.__beatdeck.list()`. When `--out` is omitted, writes Markdown directly to **`stdout`** (there is no default output file). Output contains:

- Deck title and total estimated duration (`mm:ss`).
- Per-speaker duration and beat breakdown.
- Timestamped table: `| Beat | Start | Sec | Chapter | Speaker | Line |` — when `beat.note` is non-empty, `*(Note: ...)*` is appended inside the `Line` cell.

### Duration Calculation

For each beat:
1. If `beat.duration` is explicitly set, that value (in seconds) is used.
2. Otherwise, duration is estimated from `beat.say`:
   - CJK characters (`\u3400-\u4dbf`, `\u4e00-\u9fff`, `\u3040-\u30ff`) divided by `--rate` (falls back to `meta.speechRate`, then `3.6` chars/s).
   - Latin words divided by `2.5` words/s.
   - Minimum `1.5s` when `say` is empty.

---

## 3. PDF Exporter (`scripts/pdf-export.mjs`)

```bash
node <skill-dir>/scripts/pdf-export.mjs <deck.html> [--mode slides|storyboard] [--out deck.pdf] [--cols 2]
```

Exports printable `1920×1080` landscape PDFs while skipping any beat with `pdfSkip: true` (preserving original 1-based beat numbers):

- **`--mode slides`** (default; default `--out`: `./deck.pdf` in current working directory): Captures each non-skipped beat at `?still&p=N` and compiles one full-bleed `1920×1080` page per beat.
- **`--mode storyboard`** (default `--out`: `./storyboard.pdf` in current working directory): Captures each non-skipped beat at `?still&bare&p=N` (hiding subtitles and chrome) and lays out `--cols` (`2` or `3`) frame cards per page with beat number, chapter title, and `say` caption underneath.

Temporary frame images are cleaned up automatically after PDF rendering.

---

## 4. Self-Contained Share Bundler (`scripts/bundle-share.mjs`)

```bash
node <skill-dir>/scripts/bundle-share.mjs <deck.html> [--out deck-share.html] [--pictures=false]
```

Default `--out` when omitted: `<deckDir>/<name>-share.html` alongside the source deck.

Produces a single portable HTML file that works offline or via email/file-share. This is what the user gets by default (SKILL.md step 9): on a phone it pages with a swipe, and the browser's own Print puts every page on a sheet of A4.

- Bundles only files inside the deck's own folder. A reference that resolves outside it (`../`, an absolute path, a symlink pointing out) stops the run with `BUNDLE FAIL: Refusing to bundle …` and writes nothing, because a share file is made to be passed on and must not carry other files from this machine. The headless tools (lint, snapshots, PDF, video) block the same references and print `BLOCKED local file outside the deck folder`. For a deck you wrote that keeps assets in a parent folder, move them next to the deck or run with `BEATDECK_ALLOW_OUTSIDE_FILES=1`.

- Resolves relative `<link rel="stylesheet" href="...">`, `<script src="...">`, `<img src="...">`, `<video poster="...">`, SVG `<image href/xlink:href>`, `srcset`, and CSS `@import` / `url(...)` references (leaving `http://`, `https://`, `data:`, and `#` untouched).
- Inlines local stylesheets and scripts and base64-encodes binary assets (`png`, `jpg`, `webp`, `svg`, `woff2`, `mp3`, etc.).
- Verifies no unresolved local asset paths remain and errors clearly if a referenced file is missing.
- Adds a picture of every page inside `<noscript>`. A browser never shows them; a chat app or a phone's file preview that runs no scripts shows them one under another instead of an empty page. They add about 100 KB a page; `--pictures=false` leaves them out.

---

## 5. Deterministic 60fps Video Recorder (`scripts/record-video.mjs`)

```bash
node <skill-dir>/scripts/record-video.mjs <deck.html> [--out deck.mp4] [--plan plan.json] [--fps 60] [--slow 3] [--audio track.wav] [--frames-only]
```

Default `--out` when omitted: `./<name>.mp4` in the current working directory, or `<dir>/<name>-frames/` when `--frames-only` is passed (if `--out` ends in `.mp4`/`.mov`/`.webm` with `--frames-only`, it normalizes to `<stem>-frames`).

Captures CSS animations, camera pans, and beat transitions without dropped frames by running Chromium under a deterministic virtual clock:

1. **Schedule generation**: If `--plan` is omitted, reads `window.__beatdeck.list()` and computes sequential start times using `beat.duration` or estimated `say` duration.
2. **Slow-motion virtual clock**: Injects an init script scaling `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, and `performance.now()` by `--slow` (default `3`), sets CDP `Animation.enable` + `Animation.setPlaybackRate({ playbackRate: 1 / slow })` before page navigation, and opens `?video&p=1`.
3. **Frame capture & resampling**: Records frames via CDP `Page.startScreencast` (`1920×1080` JPEG) while firing `goTo()` and `setSubtitle()` on schedule, then resamples frames monotonically into `Math.round(total * fps)` numbered frames (`s%06d.jpg`) and prints a frame-drop report separating static holds from active-motion intervals.
4. **Encoding**: Encodes `yuv420p` H.264 MP4 (`libx264`, `-preset medium`, `-crf 16`, `-movflags +faststart`), muxing `--audio` if supplied. Pass `--frames-only` to retain the resampled `fps` frames (`s%06d.jpg`) in the output directory and skip `ffmpeg`.

### Custom `--plan plan.json` Schema

Use `--plan` when syncing beats to a pre-recorded voiceover or customizing subtitle cues. Note that `beat` / `index` inside `--plan` are **0-based** (whereas `?p=N` and the `p` field are 1-based):

```json
{
  "total": 24.0,
  "events": [
    { "at": 0.0, "beat": 0, "subtitle": "First spoken line." },
    { "at": 4.8, "beat": 1, "subtitle": "Second beat arrives on cue." },
    { "at": 9.5, "subtitle": "Mid-beat subtitle update without advancing." }
  ]
}
```

- **Supported aliases**: Top-level may be an array or `{ events | beats | cues, total | totalDuration }`; each item accepts `{ at | start, beat | index | p (1-based), subtitle | say, duration }`.
- **Subtitle-only cues**: Omit `beat`/`index`/`p` to update `#subtitle` mid-beat without calling `goTo()`.
