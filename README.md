# Beatdeck

**Stop switching slides. Move the stage.**
Beatdeck is an open-source Agent Skill, stage runtime and headless Chromium toolkit for HTML presentations that feel like motion-graphics films the speaker advances by hand. One HTML file is the single source of truth for the live talk, the notes, the script, the PDF, a share file and a 60fps MP4.

---

## The Idea

Slides throw the picture away on every click. A Beatdeck talk keeps **one stage and one cast of actors** on it for the whole talk. Every click only says where each actor stands next, and the actors travel there. Your audience watches *what changed*:

- 43 sign-ups drain to 37, then 14, then one pair that actually met.
- Twelve products narrow to three.
- A water line rises.
- A gray dot grows into the logo.

| | Slide tools | Video frameworks (Remotion) | Beatdeck |
| :--- | :--- | :--- | :--- |
| **What a click does** | Replaces the whole picture | (no clicks: playback only) | Moves the same actors to new positions |
| **Authoring unit** | Pages | Frame-accurate components | `BEATS`: one click, one change, written as actor states |
| **Data** | Numbers in text boxes | Hand-animated | Real counts become actors (43 users = 43 dots) |
| **Outputs** | Separate speaker doc drifts | Video only | Live talk, notes, script, PDF, share HTML, MP4 from one file |
| **Dependencies** | Office or SaaS | Node, a bundler and React | Plain HTML/CSS/JS, plus Playwright Chromium (and `ffmpeg` for MP4) |

### What's New in v2.0

- **A persistent-cast stage runtime** (`runtime/beatdeck-stage.js`). Mark actors with `data-cast` or `data-group`, and write each beat as actor states (`{ x, y, s, o, cls, w, h }`). The engine tweens them and keeps captions on a separate keyed layer, where unchanged lines stay put and numbers roll on. Each beat's state is calculated from the first beat, so going back, jumping, `?still` and PDFs always match. It implements the full `window.__beatdeck` v1.0 contract.
- **A transition filmstrip** (`scripts/filmstrip.mjs`). It shows frames 0–2.2s after each click, so you can check by eye that something carries over and moves.
- **Method rewritten around the cast.** The 1.x decks rebuilt a whole scene per beat, so every deck *switched* the same way. v2 makes the cast the first decision, and changes the whole picture only at chapter breaks. Composition archetypes are picked per deck rather than per beat, and craft effort goes into the actors that persist.
- **A new 22-beat demo**, built on the runtime.

## Quick Install

Clone `beatdeck`, install Playwright Chromium for the CLI tools on the target machine, and symlink the skill folder into your coding agent:

```bash
git clone https://github.com/Hunter20041004/beatdeck.git
cd beatdeck
npm install
npx playwright install chromium
```

> **Note:** Always run `npm install && npx playwright install chromium` in the installed skill directory on each machine—do not copy `node_modules/` across machines or skip `npm install`, or CLI scripts will fail to launch Chromium.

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

> Once installed, ask your agent to build a presentation, pitch deck, talk, or walkthrough. It will follow `SKILL.md`: agree on a cast and visual direction with you, build the actors first, write `BEATS` as actor states, check layout and transitions in headless Chromium, and export your deliverables.

---

## Preview the Demo

Open the included 22-beat showcase directly in any modern browser, or run the CLI pipeline against it:

```bash
# Open in your default browser (macOS)
open examples/beatdeck-intro/deck.html

# Or serve locally
npx serve .
# then open http://localhost:3000/examples/beatdeck-intro/deck.html
```

### Live Presenter Controls

- `ArrowRight` / `Space` / `PageDown` / click right 75%: Next beat
- `ArrowLeft` / `PageUp` / `Backspace` / click left 25%: Previous beat
- `Home` / `End`: First / last beat
- `N`: Toggle speaker-notes drawer (`chapter`, `say`, estimated duration)
- `C`: Toggle `400×300` bottom-right presenter webcam PiP safe-zone guide
- `F`: Toggle fullscreen
- `B`: Blank the screen (press again to return)

### URL Modes

- `?p=N` — Jump directly to 1-based beat `N`
- `?still` — Disable transitions/animations and hide chrome for instant settled snapshots
- `?video` — Hide presenter chrome while keeping `#stage` and `#subtitle` visible
- `?bare` — Stage-only mode (also hides `#subtitle`; combine as `?still&bare` for clean storyboard frames)

---

## CLI Command Reference

Invoke tools from any workspace using `<skill-dir>` (the directory containing `SKILL.md`, with Node.js >= 20):

```bash
# 1. Verify runtime contract, console errors, broken images, overflow, and line wraps
node <skill-dir>/scripts/lint.mjs <path/to/deck.html>

# 2a. Contact sheet of every beat's final frame
node <skill-dir>/scripts/stills.mjs <path/to/deck.html> [--cols 4] [--out stills.png]

# 2b. Watch what happens after each click (contact sheet of frames 0–2.2s after selected clicks)
node <skill-dir>/scripts/filmstrip.mjs <path/to/deck.html> [--beats 3,7,12 | --all] [--out strip.png]

# 3. Export timestamped speaker script Markdown from BEATS (prints to stdout if --out omitted)
node <skill-dir>/scripts/script-export.mjs <path/to/deck.html> [--out script.md] [--rate 3.6]

# 4. Export 1920x1080 slides or multi-column storyboard PDF (defaults: ./deck.pdf or ./storyboard.pdf)
node <skill-dir>/scripts/pdf-export.mjs <path/to/deck.html> [--mode slides|storyboard] [--out deck.pdf] [--cols 2]

# 5. Bundle CSS, JS, fonts, and images into one offline-ready HTML file (default: <deckDir>/<name>-share.html)
node <skill-dir>/scripts/bundle-share.mjs <path/to/deck.html> [--out deck-share.html]

# 6. Record deterministic 60fps MP4 via virtual-clock slow-motion capture (requires ffmpeg unless --frames-only)
node <skill-dir>/scripts/record-video.mjs <path/to/deck.html> [--out deck.mp4] [--plan plan.json] [--fps 60] [--slow 3] [--audio track.wav] [--frames-only]
```

Try them from the cloned `beatdeck` directory on the demo deck:

```bash
node ./scripts/lint.mjs examples/beatdeck-intro/deck.html
node ./scripts/filmstrip.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-filmstrip.png
node ./scripts/script-export.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-script.md
node ./scripts/pdf-export.mjs examples/beatdeck-intro/deck.html --mode storyboard --cols 2 --out /tmp/beatdeck-storyboard.pdf
node ./scripts/bundle-share.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-share.html
```

---

## Repository Layout

- `SKILL.md`: the core Agent Skill instructions and workflow
- `runtime/beatdeck-stage.js`: the persistent-cast stage runtime, implementing the `window.__beatdeck` v1.0 contract
- `references/craft-and-direction.md`: choosing a cast, direction proposals, motion tiers, beat grammar, the cast craft pass and the review gate
- `references/stage-contract.md`: the `window.__beatdeck` v1.0 specification and the runtime's beat schema
- `references/export-and-recording.md`: CLI documentation and the custom `--plan` schema
- `scripts/`: headless Chromium linter, beat contact sheet, transition filmstrip, script exporter, PDF exporter, share bundler and 60fps recorder
- `examples/beatdeck-intro/`: the 22-beat showcase built on the runtime (`deck.html` plus a copy of `beatdeck-stage.js`)
- `tests/e2e.test.mjs`: end-to-end verification suite (`npm test`)

---

## License

[MIT](LICENSE) — Copyright (c) 2026 Hunter Tseng
