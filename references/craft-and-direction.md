# Craft and Direction

Beatdeck treats a presentation as a short directed film on a fixed `1920x1080` canvas rather than a stack of formatted text boxes. Design decisions flow from the subject and the speaker's story—never from a reusable slide shell or theme.

---

## 0. The Heart: Promise, Protagonist and Spine

Before any visual decision, find what the subject *is* (§0.1–0.2) and how the talk will argue it (§0.3). A deck that tours features in order is a manual; a deck built around its heart, on a spine the deck maker agreed to, is a story.

### 0.1 Find it in the subject's own words
- **Read how the subject describes itself:** the README's first lines, the product or design spec's purpose, the pitch, the brand guide, the about page, the paper's abstract. Do not start from the feature list.
- **Write the promise** in one sentence, as close to the subject's own words as possible: what someone gets, through what.
- **Name the protagonist, if there is one**: the one thing that promise depends on. Some subjects have none (a report, a method, an argument); then the claim carries the deck and `spine.protagonist` stays empty. When there is one, it is usually one of:

| Kind | Examples |
| :--- | :--- |
| A character | a product's mascot or assistant that does the work; a game's hero; the person the service is for |
| A mechanism | the engine that decides, the machine that re-plans, the rule that protects |
| An artifact | the map, the device, the document the subject really runs on |
| A finding | the one result a study stands on |

- If the subject has a named character, mascot or assistant, it is almost always the protagonist. Features are its supporting cast. If you have to make something up to play the part, there is none.

### 0.2 Let it own the deck
This section is for a deck that has a protagonist. With none, the section claims own the deck, and the signature moments are the claim's own subject at work (§2.5).
- **It appears where it has a part to play.** Mark it with `data-protagonist` wherever it appears. It does not have to arrive in the first beats or stand in every beat; kept in a beat only so that it stays visible, it reads as forced. Lint `protagonist` checks only that a protagonist the spine names is marked, and that a marked one shows on stage.
- **It is hero asset number one.** Build it at full fidelity from the subject's own assets (SVG, colours, proportions, expressions). A character must look and behave like itself, not like a chat panel or a logo.
- **It drives the signatures.** At least one signature moment (§2.5) is the protagonist doing what the promise says, and where a beat change is its doing, the change is its gesture (§2.7).
- **The world serves it.** The visual direction is the place the protagonist lives in, not a theme next to it.
- **Hide-it test:** hide the protagonist in the beats where it appears. If they still make sense, it is decoration on a feature tour; give it a real part, or drop it and let the claims carry the deck.

### 0.3 The spine: confirm the logic before the look
The promise and the protagonist say what the deck is about. The **spine** says how the talk gets this audience from where they are to that promise: which sections, in what order, and why each one follows the last. It is the deck maker's argument, so it is confirmed with them before any direction, asset or beat. Beats, visuals and motion can polish a sound spine; none of them can fix a wrong one, and after authoring a wrong order costs a rebuild.

**Write it in five parts.**
1. **From → to.** What this audience believes, knows or feels walking in, in their words, and what they should think or do walking out. The talk is the distance between the two. If *to* is "know our features", there is no talk yet: ask what the audience should decide.
2. **Shape.** Choose the arc from what the talk must do, then adapt it:

| The talk must… | Shape | Sections run |
| :--- | :--- | :--- |
| get a yes (pitch, proposal, funding, adoption) | situation → complication → resolution | a person's real situation → what breaks for them → the protagonist resolving it → proof → the ask |
| report a finding (research, thesis, review) | question → answer | the question and why it matters → how we looked → the finding → what it changes |
| show a product working (demo) | task → done | someone's task → the protagonist doing it → what changed for them → how to start |
| teach a skill (lecture, workshop) | can't → can | what you will be able to do → steps that each build on the last → try it |
| tell a story (brand, documentary, game) | world → turn → new world | the world → what disrupts it → the struggle → the turn → the world after |
| introduce a group, a place or a course | their questions → answers | the question they walk in with → one section per question, the most worrying first → how to join |
| settle a decision (internal) | decision → recommendation | the decision needed → the options → what decides it → the recommendation and its cost |

3. **Sections.** Three to six, each with a `chapter` name in the audience's words (never one that only makes sense inside your picture), **one claim** (a full sentence the audience would agree with after the section; read in order, the claims alone make the argument), what the protagonist does in it when it has a part there, and **why it follows the previous section**, named as a relation:

| Relation | It means | The beat change into it (§2.7) |
| :--- | :--- | :--- |
| **but** | a turn: the complication, the obstacle, the surprise | a hard `cut`, or before/after |
| **so** | a consequence: what follows from the last section | the protagonist acts; the same object, next state |
| **because** | a reason: why the last section is true | a closer look (`camera`, `zoom`) |
| **for example** | proof: the last claim, shown on a real case | a closer look, or the world's material |
| **compared with** | a contrast: another option, the old way | `match` the shared part |
| **then** | time moves (stories and demos only) | the world's clock |

   The first section's *why* is why the audience starts there (it is where they are now). A section that follows only because of "and also", "next" or 「另外」「接著」 is a list item: merge it, cut it, or find its real relation.
4. **Time.** A rough share per section. The turn and the proof get the most; what the audience already knows gets the least.
5. **Gaps.** The facts each section needs that the material does not give. They go into the same message.

**Check it before you show it.**
- **Claim test:** the section claims alone, read in order, make the argument.
- **Why test:** every *why* names a relation from the table; nothing joins with "and also".
- **Start test:** after the cover, the first section starts where the audience is: their situation, a human scene, a question they have. Not the team, the history or the agenda.
- **End test:** the last section lands the promise kept, or the one thing to do next. Not a recap, not "thank you".
- **Protagonist test** (a deck with one): the sections where the idea turns and is proved say what the protagonist does. Sections without it are normal; if it has no real part in any section, it is not the protagonist, and the deck may have none.
- **Need-to-know test:** no section about how it was made, unless the audience is grading the making.

**Broken spines and what to do.**

| Spine | Why it fails | Instead |
| :--- | :--- | :--- |
| Feature tour: feature 1, feature 2, feature 3 | Every *why* is "and also"; nothing builds | Order the features by the task they serve, as the protagonist doing it |
| Making-of: how we started, what we tried, what we built | Process is the makers' story, not the audience's | Start from the audience's situation; process goes in `note` |
| Answer first: the solution before anyone feels the problem | The resolution has no complication to resolve | Let the audience feel what breaks before the protagonist arrives |
| Three pillars in any order | No reason for the order; the audience cannot predict or remember it | Find the relation; if there is none, it is one section |
| Data dump: chart after chart | No question, so no finding | Open on the question the data answers |
| Ends on a recap or Q&A | The last thing heard is a repeat | End on the promise kept, or the ask |

**Confirm it with the deck maker.** Show the spine as one short block, for example:

> **Promise:** a freshman builds a clash-free timetable in five minutes, because the planner re-plans for them.
> **Protagonist:** the planner that re-plans the week. **Shape:** situation → complication → resolution.
> **From → to:** "course selection is a lottery I lose" → "I'll try it this semester."
> 1. **01 · Friday night** (starts where they are, ~15%): course selection week costs freshmen a whole night.
> 2. **02 · The clash** (*but*, ~20%): one full section breaks the whole plan, and nobody shows the alternatives.
> 3. **03 · It re-plans** (*so*, ~35%): the planner moves the week around the full section and keeps the rest.
> 4. **04 · Real week** (*for example*, ~20%): last semester's actual timetable, rebuilt in four minutes.
> 5. **05 · Try it** (*so*, ~10%): open the link before Monday's selection round.

Then ask what only the deck maker can answer, each question with options worked out from the material and one recommended (SKILL.md, *Asking the Deck Maker*):

> **1. Where to start?** **A · Friday night of course selection** (recommended: the README opens on it) · B · The clash itself, cold open · or yours.
> **2. Order?** **A · As above** (recommended) · B · Proof before the re-plan, for a sceptical room: shows the real week first, then how · or yours.
> **3. Cut or add?** A · Nothing · **B · Merge 04 into 03, for a 3-minute slot** (recommended if the slot is short) · C · Add a section on privacy, if the judges asked about it last time.
> Reply like `1A 2A 3B`; I'll go ahead with the recommended ones meanwhile.

Fold the answer in, then record the spine in `META.spine` (§6) so it travels with the deck: `script-export.mjs` prints it above the script with each section's time, and lint `spine` checks that the beats follow it.

### 0.4 A frame inside each section

The spine orders the sections; it does not say what goes inside them. Without a frame, a section fills up with whatever the material happens to contain (every partner logo, every event), and the deck turns back into "here is everything we have".

- **Pick a frame the subject itself uses**, for the whole deck and for each section: the stages of a training programme, the faces of an ability, the steps of a process, the dimensions of a comparison. Look for it in the subject's own words (a README heading, a course outline, the organisation's own diagram) and confirm it with the deck maker as options, like the spine.
- **Every beat fills one cell of the frame.** Note it in the outline ("section 2 · ability 1: industry insight"). Material that fits no cell is cut, however good it is.
- **Never invent order or causality.** A list in the source (a code comment, a menu, a sitemap) is not a process. Do not add "first … then … finally" or "so" to material that does not say it; ask, or present it as a set.

**The spine drives what comes after.** The relations at section boundaries pick the designed beat changes (the table above, §2.7). The turn (*but*) and the proof (*for example*) are where the signature moments go (§2.5). The visual direction (§1) is a place for this spine; its variants never change the argument.

---

## 1. Visual Direction

The direction is yours to decide, from the subject and from what this deck maker liked and turned down before (SKILL.md step 3).

### What the deck is drawn with

Two versions of one deck were made on this runtime for the same room, from the same data, photographs and brand. The first set figures over small labels, page after page, with the brand's shapes as decoration behind them; its maker asked for the look to be thought out again from scratch. In the second every mark stood for something; its maker called it superb. What the second did first:

1. **It named two or three things and what each stands for,** by asking the subject: What is counted here, and what does one of them look like? Where does it happen, seen from above or cut open? What do people there hold, hand over, fill or empty? What form do money, time or distance have there? Take what is really there, or a direct count of it, and nothing the speaker would have to explain.
2. **It tied them to the records.** One object for each person, order or day, placed from the real rows: who came with whom, at what hour, how many were left. The same objects then answer page after page by lining up, pairing, going dark or being spent, so a page turn shows where the next fact comes from.
3. **It drew the hardest pictures first,** with the real data and on pages of their own, and only then the rest.
4. **It gave the one large change of look to the one large turn of the argument** (what happened, then what comes next) and used it nowhere else.

**Then check that the vocabulary belongs to this subject alone.** Write it as one line, for a blood bank perhaps "a bag is one donor, a shelf is what one day needs". If the line fits another deck once a noun is changed, or if it brings back the things, the layout, the colours, the typefaces or the amount on a page of an example in this skill or of an earlier deck, look again; that holds most of all for an earlier deck the maker loved. What carries over from a good deck is how its pictures were found, never what they look like or how full they are. Where the subject offers no such things, the vocabulary may be photographs, type or one chart that grows.

### One direction
Put it together into **one** overall direction, the place this spine (and its protagonist, when there is one) lives in, and make it concrete:
1. **Place**: Where does the `1920x1080` stage stand? Look first at where the story really happens and at what the audience has held in their hands (a kitchen counter, a bus stop, a game's own corridor). Use a metaphor only if it reads at once: if the speaker would have to say what the red thing is, choose again.
2. **Surface & Palette**: Exact paper/ground tone, primary ink contrast, and 1–2 purposeful accents derived from the topic's real artifacts.
3. **How much a page holds**: Decide it from this room, not from habit. Far from the screen, a speaker talking, seconds a page: little, and large. Around a table or on their own laptops, comparing or deciding: the whole comparison, tables included, set so that it can be scanned. Alone and at their own pace: full sentences, notes and sources. Within one deck it may change, a full page after two quiet ones. When a talk's audience needs dense pages, set `META.density: "dense"`; lint then allows more words and numbers and checks that they are large enough to read.
4. **Typography Voice**: Display/serif/sans/mono pairing tuned to the subject (with realistic CJK/Latin system fallbacks for offline headless rendering).
5. **Visual Signature**: What the two or three things above do here that they would do in no other deck.
6. **Primary Card-Free Archetype**: Which structural composition archetype(s) from Section 3 anchor the deck without falling back on boxed cards.
7. **Motion Register**: How this deck moves (§2): the default entrance and beat change, the deck's small vocabulary of designed beat changes (§2.7: which story relation each one carries), and the two or three signature moments (which beats, which gesture, why there; §2.5).
8. **Copy Voice**: Who is speaking, in what register (plain-spoken engineer, editorial narrator, founder pitching), and a short list of words this speaker would never say. Draw that list from [ai-tells.md](ai-tells.md) plus anything the user's industry overuses.

Say it to the deck maker in two or three sentences and start. If they want to choose, ask one topic at a time (light or dark ground, what carries the picture, how it moves), so that a "no" points at one thing, and show two or three variants of this one direction at real size, never whole alternative worlds or colour swaps of one layout.

---

## 2. Motion: Fit First, Restraint Always

Motion is where decks most often look cheap. The cause is almost never too little motion; it is effects used as decoration: a stamp on every claim, letters bouncing in, a different flashy transition at every click, things flying across the stage. Audiences read that as a template showing off, and it pulls their eyes away from the speaker. Premium motion is mostly invisible: quick, soft, consistent, and it spends its one loud gesture on the moment the story turns. The other way to lose a room is to make it wait: a deck whose bars, points and lines queue up to appear feels slow however short each step is.

Decide motion in three steps, in this order: **register** (from what the talk is for), **beat intent** (from what each beat does), **signature** (two or three moments where the content itself moves, §2.5). Then apply the craft defaults in §2.4.

### 2.1 Register: what is this presentation for?

The register sets the deck's whole motion budget. The table is where your recommendation starts; the deck maker's answer to the motion question (§1) overrides it: calmer slows and thins the row that applies, livelier opens overshoot and split type on signature beats. Name the result in the direction and in the `MOTION` comment.

| Presentation | Register | Default beat change | Default entrance | Signature moments (§2.5) | Avoid |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Investor / business pitch** | Confident, calm | one designed change per relation (§2.7); `cut` + `carry` where an object is handed on | `rise`, `unveil` on the headline | 2: the problem landing, the key number | stamps, shakes, typed text, bounce |
| **Research / thesis / academic** | Precise, explanatory | `match` between chart states; a dive into the figure for a closer look | `rise`; the data stands complete | 2: the method at work, the finding (a `morph` or `draw`) | anything that moves without meaning |
| **Product / software demo** | Clear, functional | `match` between UI states; the product's own surface (a window, a card) for the next page | panels `rise`; real UI state changes | 2–3: each moment the product does the thing (`cursor` once) | fake typing, zooms |
| **Story / documentary / brand** | Cinematic, paced | the world's material (a torch, ink, a page), one hard `cut` | `unveil`, `rise`, then long holds | 2–3: the reveal, the turn | restless cutting, bounce |
| **Teaching / class / training** | Patient, stepwise | the diagram itself carries on (`cut` + `carry`), a dive into each part | the whole step at once; `focus` the part being explained | 2: the setup, the "aha" step | anything decorative |
| **Game / consumer launch / event** | Lively, playful | the game's own mechanics (a level door, a card flip) | springs; a little overshoot once the deck maker picks livelier | 2–3 | still no effect on every beat |

If the deck's world has a material (a dossier, a map, a factory floor), let it flavour the *signature* only: a paper world may stamp once at the verdict, a map world draws its route, a machine world lets one gauge snap. The material never licenses an effect on every beat.

### 2.2 Beat intent: what does this beat do?

Choose each beat's motion from its job, not from the helper list. The quiet column is the default; the accent column is only for a beat you have chosen as a signature moment.

| The beat… | Quiet (default) | Accent (signature beats only) |
| :--- | :--- | :--- |
| states a headline or thesis | `unveil` the headline, `rise` the support | none by default; `splitText` by word only in a deck whose maker chose livelier |
| lists points or options | `rise`, all of them together | none; a point that needs a moment of its own gets its own beat |
| compares before / after, A vs B | `match` the shared element; `focus` the winner | `wipe` the old state away, `strike` the replaced claim |
| lands a key number | it stands there; `countUp` (about 0.6 s, with `from`) only when it changes from one the room has just seen | a single `draw` underline or ring |
| shows change over time / data | the chart stands complete; `morph` between states | `draw` the line, or `followPath` a marker along it, where its course is the point |
| goes deeper into a detail | dive into a real point of the page (`{ kit: "dive" }`, `data-dive`) | none |
| turns the story, delivers a verdict | a hard `cut`, then stillness | `stamp` (only if something is literally approved or stamped) |
| demonstrates a product | real state change with `match` | `cursor` with one meaningful click |
| breathes, recaps, closes | a hard `cut` to stillness, long hold, almost nothing moves | none |

### 2.3 Budget and rhythm

- **Most beats are quiet inside.** About three quarters of the beats use only `rise`, `unveil`, `focus` or `morph`. Quiet inside does not mean a fade between pages: the change into each beat is designed (§2.7).
- **The protagonist moves most.** When something on stage has a character, the signature moments are it acting, not effects around it.
- **Accents are rare** (about one beat in six): stamp, shake, iris, cursor, typewriter, and split type in livelier decks only. Lint: `motion-accent-overuse`. This is a different thing from the two or three signature moments in §2.5, which make the content itself move.
- **Together, not one by one.** What belongs together arrives together: the points of a list, the bars of a chart, the members of a group, the words in a search box. A sequence is earned where the order is what the page says (people drop out step by step, a route is walked, one thing sets off the next), on about one page in ten, and the whole run is over within about 0.6 s. Lint: `motion-one-by-one`.
- **One gesture per beat.** If a beat needs three effects to be interesting, the composition is the problem. Lint: `motion-busy`.
- **At most two showy stock beat-change types per deck** (push, wipe, iris, zoom, blur…), each tied to a story turn. Lint: `transition-variety`. The deck's own designed changes (§2.7) do not count against this.
- **No fades between pages.** A fade, dip or blur is what any slide tool does when nobody designed the change; more than one is flagged (`transition-fade`), and fewer than half designed changes is flagged too (`transition-monotone`).
- **Content arrives with the change.** When a change lands, the new page is already there; one that is still assembling reads as slow. Leave entrance delays out on beats entered by a designed change (realtime.mjs: `late-settle`, `empty-frame`).
- **Bounce is the deck maker's choice, not a default.** The default spring is critically damped and `ease.out` does not overshoot; overshoot waits for a livelier answer to the motion question (§1). Lint: `motion-bounce`.
- **Small travel.** Entrances move 8–20 px; large travel belongs to the camera. Lint: `motion-travel`.
- **Still is a move.** After the signature moment, hold. A beat where nothing moves for two seconds after one reveal reads as confidence.
- **Not nothing at all.** Quiet is the baseline, not the goal. A deck with no signature moment looks like a slide tool made it (§2.5). Lint: `motion-no-signature`.

### 2.4 Craft defaults (what "premium" means in numbers)

**The default feel is quick, smooth and whole.** The deck maker can ask for calmer or livelier (§1); without that, an expert eye checks four things:
- **One curve, one start.** What moves uses `out` (a quick start, a soft landing) and sets off together. `inOut` is for camera moves; `snap` and loose springs wait for a livelier deck.
- **Text stands there whole.** It fades in where it belongs in about 0.15 s. It does not slide across the page, type itself, or come letter by letter, word by word or line by line.
- **The old is out of the way at once, and the stage never stops.** What leaves is gone in about 0.15 s, or it ghosts over the new page; what stays keeps moving through the change, so it never reads as stop, gap, restart. The one exception is a chapter `cut`, the quick dip to the paper colour between chapters.
- **Nothing idles for decoration, and no move ends abruptly.** A hold after a soft landing is stillness; a linear move that stops dead is a glitch.

| Property | Premium range | Cheap tell |
| :--- | :--- | :--- |
| Entrance duration | 350–600 ms; text about 150 ms | anything the room has to wait for |
| Beat change | 600–900 ms for a designed change (§2.7), with the new page complete as it ends; a true `cut` only where an object is carried across | fades and dips; a slide at every click; a page still assembling when the change ends |
| Easing | `MOTION.ease.out` = `cubic-bezier(0.16, 1, 0.3, 1)`; `inOut` for camera | overshoot (`snap`, loose springs) everywhere |
| Distance | 8–20 px lift; masks instead of travel | elements flying in from off-stage |
| Stagger | none; where the order is the point, the whole run within 600 ms | bars, points or lines that queue up to appear |
| Blur | ≤ 6 px on entrances; heavier only under a moving mask or a dive, where it hides the seam | blur used as a crossfade |
| Scale | 0.98–1.02 on entrance | zoom pops, scale 1.5 → 1 |
| Rotation | none (a stamp may tilt 2–3°) | spinning anything |
| Simultaneity | one gesture: what belongs together moves at once, the rest is still | several effects, each on its own clock |

Write the chosen register, transition and easings into the deck's `MOTION` block. The skeleton's defaults already follow this table.

### 2.5 Signature moments: make the content move

Restraint keeps a deck from looking cheap; it does not make it memorable. A deck where every beat only fades and rises looks like any slide tool made it. The signature moments are where the deck earns its place, and the test is strict: **if a slide tool's animation pane could produce it, it is not a signature.** A signature moment makes the subject itself move, the way only code can, so the motion *is* the explanation.

Patterns that pass the test:

| Pattern | What moves | Example |
| :--- | :--- | :--- |
| **Living object** | One object (a schedule, a table, a map, a UI) persists across several beats; the beat change is an invisible `cut` and only what the story changes moves, with `carry()`. | A production board re-plans itself: the stopped job slides to another machine, the rush order drops in and pushes the next job later. |
| **The rule, performed** | A decision procedure runs on screen: rows re-sort as each criterion applies, an option is struck out and sinks to an "excluded" tray, a tie is bracketed, a threshold rolls and the order changes. | A policy table that picks P-C, then re-picks P-B when the threshold rolls from 5 to 0. |
| **Time as a driver** | A clock, a now-line, a countdown, a calendar runs, and the scene changes because time passed. | The clock runs to 10:08 and from that line on, the machine is hatched out. |
| **The subject's own physics** | The material of the topic sets the verb: a flashlight searches the dark, sound ripples before sight, an almanac tears off its pages, ink bleeds into a new verdict. | A horror game deck where every reveal is found by a torch, as in the game. |
| **History collapses into a summary** | Elements from earlier beats fly back from where they appeared and shrink into a recap, record or timeline (`carry(beatId, { scale: true })`). | A decision log whose nodes are the stop mark, the 40 minutes and the pick, flown in from their beats. |
| **State change in place** | Two states of the same image or diagram; only the difference transforms (a masked ghost of the old state dissolves, a path `morph`s, a number rolls). | Night 2 starts as an exact copy of night 1, then only the almanac card changes. |

Rules for them: give each deck **two or three** such moments, each tied to the beat where the idea lives; build them from the deck's own objects, never from stock effects; keep their craft premium (soft curves, real timing, one gesture at a time); and make sure `?still` lands on the explained end state.

### 2.6 Watch it, don't imagine it

`snapshot.mjs` only sees the final frame, and `filmstrip.mjs` samples a beat in slow motion. Neither shows what the audience sees. Every flaw that reached a real deck maker in testing (a brush edge slicing letters in half, a blank 300 ms between pages, a zoom that filled the screen with one blue cell, a nav bar hanging in mid-air while the pages slid under it, a page still assembling a second after it arrived) was invisible in stills and obvious at real speed.

- Run `realtime.mjs <deck.html> --back` after any change to motion. It plays every beat change at normal speed, forward and back, records the screen, and writes one sheet per change with a frame every 100 ms; the outlined frame is the moment the change ends. It also flags `empty-frame`, `flat-frame` and `late-settle`.
- Read every sheet, and look hardest at the outlined frame: is the new page already complete and still? Is anything sliced, doubled, hanging or empty?
- Check once at phone size (`--width 844`) if the deck will be opened on a phone.
- Then ask the old questions: does the motion help the audience read the beat in the right order? Would the beat be worse with no motion at all? Does the signature moment land, and is it the only one that shouts?

### 2.7 Beat changes are part of the story

A beat change says how two beats relate. It is also where a deck shows, at every click, whether anyone designed it. A deck maker who asks for "no fades" means more than that: camera pans, push, wipe, iris and zoom are in every slide tool's transition menu, so they read as "Canva could do this" however well they are timed. **The test for every change: could a slide tool's transition menu produce it? Then it is not a design.**

**Step 1 · List the relations the deck actually has**, from the spine and the outline (usually three or four):

| How the two beats relate | What the change does |
| :--- | :--- |
| **New chapter** | the world's own material sweeps the next chapter in (the logo's brush, a page turning, a route drawing on) |
| **Next page, same chapter** | the page behaves like the subject's own surface (a card, a window, a ticket) and the next one takes its place |
| **Closer look** (a detail of what we just saw) | the camera flies into a real point of the page (a gap, a cell, a word) and comes out on the detail |
| **Same object, next state** (the plan changes, the table re-sorts) | nothing seems to change but the object: invisible `cut` + `carry()` |
| **Before / after, A vs B** | the shared part stays, the difference swaps (`match`) |
| **Time passes** | the world's own clock moves the scene on (a now-line, a calendar page, daylight) |
| **The protagonist acts** (with no protagonist: the thing the claim is about) | it performs the change: walks, points, pulls the next scene in |

**Step 2 · Find the verbs in the subject.** List what moves in the subject's world: a flashlight searches, ink bleeds, a calendar tears, a brush paints, a conveyor carries, a glass card slides. Each change is built from one of these, never from the menu. The horror game's torch worked because searching the dark *is* the game.

**Step 3 · Map one change to each relation and declare it**, so the system is visible in code and the audience learns what each change means:

```js
bridges: {
  chapter: { kit: "brush", strokes: [/* the logo's own stroke paths */] },
  next:    { kit: "card", radius: 48 },
  detail:  { kit: "dive" },
},
relations: { chapter: "new chapter", next: "next page in the same chapter", detail: "a closer look" },
```

A declared bridge may repeat: one relation, one change, is a system, not a pattern. Lint checks that it lands on its relation (`transition-relation`: a chapter bridge exactly where `BEATS`' chapter changes), and that fades stay out (`transition-fade`, `transition-monotone`). Undeclared bridges still may not repeat back to back (`transition-repeat`).

**The kit.** The skeleton's runtime ships three mechanisms that held up at real speed. They are mechanisms, not looks: skin each one with the subject.

| Kit | Mechanism | What it already handles | Skin it with |
| :--- | :--- | :--- | :--- |
| `brush` | the next beat is painted in by broad strokes (an animated SVG mask) | a feathered mask edge, and the old page receding (blur, slight scale) under it, so no letter is sliced in half | the strokes' paths and widths from the brand's own mark |
| `card` | this page shrinks into a card and slides away; the next card slides in and opens to full stage; reversed when going back | an opaque card surface, and `[data-persist]` UI shrinking away with the cards instead of hanging in mid-air | radius, shadow, edge and background from the brand's surface |
| `dive` | the camera flies into the old page's `[data-dive]` point and comes out on the next page | the two pages crossing over mid-flight (never one blown-up flat colour), and going back from a moderate zoom (never a blank stretch) | where `data-dive` sits: a gap between words, one cell, the number you are explaining |

**One-take mode (一鏡到底).** When the deck maker wants one continuous shot, plan the deck as one space and allow only five joins between beats: a continuous camera move along the space; an **object hand-off** (something from this beat becomes the container or the protagonist of the next); **entering an object** (a dive into a cell, a word, a gap in the logo); **foreground occlusion** (a brand object sweeps past the lens and hides the cut); **scale continuity** (macro to micro). Every beat shares at least one object or a spatial relation with the previous one; "the old page disappears, the new page appears" is not a join. Sample it first (step 3 below): one-take decks fail on continuity flaws that only show at real speed.

**Step 4 · Sample before rolling out.** Build the change system on two or three beats, run `realtime.mjs --beats …`, and show the deck maker the sheets or a recording before applying it to the whole deck. If the deck maker rejects a motion direction twice, stop inventing: ask for a reference (a video, a site, a deck they liked), or offer two or three three-second samples and let them pick.

Rules:
- **Same craft bar as everything else**: 600–900 ms for a designed change, one curve shared by the whole system, physically correct (§2.8), readable in reverse (going back plays it with `reverse: true`).
- **Persistent UI.** Anything that stays on stage across several beats (a chapter nav, a progress strip, the protagonist's badge) lives outside the scenes with `[data-persist]`, and every change moves it with the pages or hides it; it never hangs still while the pages move under it.
- **Shared things hold still.** An element that appears on consecutive beats (the protagonist, a `data-match` pair) sits in exactly the same place on both, or travels on purpose (`match`, `carry`). A 20–40 px hop reads as a glitch (`anchor-jump`). The same goes for margins: titles of one build share one left edge (`edge-drift`).
- **Brand elements are drawn from the source.** A ribbon, a brush or a card taken from the brand is checked against the original logo or component (width, folds, light and shade) before it moves; a lookalike reads worse than none.
- Check every change in `realtime.mjs`, forward and back, and fix what the sheets show before showing anyone.

### 2.8 A physical stage: layers, containers, occlusion

The audience reads the stage as a real space. When an object passes *through* a phone's bezel, a page's edge or another object, the illusion breaks, and it breaks during motion, where snapshots never look.

- **Every object has a layer and a home.** Decide what is in front of what (background world, scene objects, the protagonist, overlays) and keep that order through motion.
- **Containers have an opening and a frame.** A phone has a screen inside a bezel; a page has its margins; a tray has a lip. Something that moves *into* a container enters through its opening: put the destination inside the container with `overflow: hidden`, so it is clipped by the screen as it arrives, or move it *under* the frame (a lower layer), or let the container arrive *around* it after it lands. It never flies across the frame.
- **Objects do not pass through each other.** Two moving things either avoid each other (stagger, different paths), or one goes behind the other on purpose.
- **Shared elements keep their material.** A card that becomes a smaller card is still a card; it does not stretch (`carry({ size: true })`) or blink through another object.
- Lint samples mid-motion: an element drawn across a container's frame (anything marked `data-frame`, or any element with a bezel of 6px or more) while not being inside it is `frame-crossing`. Mark a genuinely intentional crossing with `data-lint-allow="frame-crossing"`.

---

### 2.9 The cast runtime: one stage, one cast

The scene skeleton changes pages; the cast runtime (`runtime/beatdeck-stage.js`, `new-deck.mjs --engine cast`) never does. It is the default, because a click that moves the same objects reads as one continuous film, while a click that swaps a picture reads as a slide, however well the change is designed. Use scenes when chapters are genuinely different places; inside a chapter, keep the cast.

The decks this method was extracted from shared one mechanism, not one look:

| Deck | Cast | What a click does |
| :--- | :--- | :--- |
| Social app pitch | 43 dots (one per real sign-up), a hero dot, event posters, a phone | Dots go gray as the funnel drains (43 → 37 → 32 → 16 → 14), then the page says what it means: one pair met. The phone wipes to the next real screen. |
| Shopping assistant | 47 product tiles, 36 survey dots, one browser window | Tiles scatter, then line up, then 30 → 28 → 3 converge and enlarge. The window zooms to the part of the screenshot being discussed. |
| AI explainer for beginners | One character, a memory card, a chip | Each new concept becomes a prop that attaches to the character, which shrinks to a corner when a chat window or a side-by-side needs the room. |
| Flood-risk pitch | A café cross-section on a real metric scale, a street, a water level | The water rises and falls between beats. The camera pushes from the street to the counter. |

Layouts that swap a whole scene per beat lose this, even with a camera pan between them. Keeping the cast does not mean keeping the picture, though: the same machine in the same corner for ten clicks reads as one slide with a changing caption. Before choosing palettes or fonts, decide who is on stage, in which beats each one has a part, and how the framing moves with it.

#### Choosing the cast

- **Protagonist** (when the deck has one): the one thing the audience follows (a person-dot, a phone, a character, a water line). See §0.2 for when it is on stage.
- **Ensemble**: countable real things (users, products, respondents, stores, years). Use real counts, and put a number only beside a group with that many members. Show attrition by graying or dropping members, ranking by reordering them, and selection by converging and enlarging them.
- **Props**: objects that attach to, enter, or transform the protagonist (a card on a character, a screenshot inside a phone, a gate in front of a shop).
- **Topic-native over generic**: dots are right when the topic is people. Products should look like tiles or real product photos. Risk can be a level, and time can be a spine. A non-countable talk (an essay or concept) still needs something on stage that changes state: a figure that moves through a cross-section, or a single artifact that gets annotated, folded, or stamped.

---

#### Beat grammar on the cast runtime

A **beat** is one click: one point, stated on the page, and the change to the cast that shows it.

- **One point per beat.** 43 signed up, 37 finished a profile, 14 got a match: that is one point, a funnel. Let the dots drain click by click if the room should watch it happen, but give each click its own claim against the whole ("Six of 43 never finished a profile"), and end on the page that says it: "Of 43 sign-ups, one pair met."
- **Everyone moves at once.** Actors and text start together, so leave `d` out. Give the members of a group a delay (`d: i * 40`, the whole group within about 600 ms) only where the order is what the page says. A line drawn through actors that are still travelling may wait until they have nearly landed (`d: 200`). Use `enter({ at })` only for moments that genuinely happen inside a beat, such as a cursor clicking. A beat that needs four or more `at()` steps is probably several beats.
- **Whole-picture changes only at chapter breaks** (`cut: true`: a quick fade to the paper color, the cast is rearranged out of sight, then the fade lifts). Inside a chapter, nothing should disappear and reappear as a whole picture.
- **Text layer rules.**
  - Captions live outside `#world`, so they don't move with the camera.
  - Keep a running label, such as the chapter or a stat, on the same key `k` so it stays put while the cast moves.
  - Numbers roll on from their previous value.
  - The title names the page and one sentence beside the picture says what it shows. Spoken-length subtitles belong in `say` and the `#subtitle` track, not on the canvas.
- **Bookend.** After the cover, open on a concrete person, moment, or friction. Close by returning to that same scene, changed by what the talk showed, with the request in the largest words.

---

#### Real products on the cast runtime (Route A)

- Capture real high-resolution screenshots, renders, or photos first. Put them inside a persistent frame (a phone or window actor) and swap or zoom the screenshot between beats instead of swapping the frame.
- **Full-screen products**, such as first-person games or kiosk UIs, have no natural frame. Keep a different persistent actor instead (a flashlight beam, a HUD element, a crosshair, the player's hand) and let the real image change underneath it. That is persistence; a bare full-screen swap with nothing carried over is not.
- Recipe: make each screenshot a nested actor inside the frame actor, and give the frame `overflow: hidden`. Nested actors use the frame's own coordinates. Zoom a screenshot with `s` and `x`/`y`. Wipe from one screen to the next with a `cls` that changes `clip-path`, for example `inset(0 0 0 100%)` to `inset(0)`. The runtime tweens `clip-path`.
- Never substitute a wireframe when a real screen exists.

#### Recipes from real decks

- **A character that collects props**:
  - Give the character and every prop `data-stay` for this sequence, so a prop, once received, stays put until a beat moves it; set an actor to `null` when its part ends.
  - Keep props as world-level siblings, not nested inside the character, so they can fly from where they're found to the character's hand. Compute their positions from the character's position, e.g. `{ x: hero.x + 120, y: hero.y - 40 }`.
  - Repeat the character's expression class (`cls`) in each beat where you set its state, because `cls` resets when written.
- **A light or lens that reveals**:
  - One beam actor is a hole in a dark layer, for example `box-shadow: 0 0 0 3200px rgba(0,0,0,.94)` on a round element.
  - Its `w`/`h` set the radius (0 means off) and `x`/`y` aim it.
  - The real image sits underneath as a separate actor that can change between beats.
- **Framing and sizes**: a character that carries a beat fills about a third to half of the stage height, and shrinks to a corner on the beats where a screenshot, a table or a comparison needs the room. Put the title and the sentence where the picture leaves room. No framing holds for more than three beats (`layout-repeat`). Props that carry a beat's change should be at least about 150px. Check the `realtime.mjs` sheets from a distance: if a change is only visible zoomed in, scale it up.

---

#### Lint and review on the cast runtime

- `META.spine`, `lintAllow` and the other `META` fields go in `Beatdeck.stage({ meta })`; lint reads them from `window.__beatdeck.meta` like any deck. Mark a protagonist actor, if the deck has one, `data-protagonist`.
- The `transition-*` checks read the scene skeleton's `MOTION` and stay quiet on cast decks, and `anchor-jump` skips cast actors, whose moves are tweens by construction.
- Check continuity by eye with `realtime.mjs --back`: in every sheet you can point at the same actors moving. A sheet where everything after the click is new is the bug to fix, unless the beat is a chapter `cut`.

---

## 3. Card-Free Stage Architecture & Anti-Patterns

### An existing brand: translate it, do not paste it

When the subject already has a brand or a design system (a website, a style guide), the deck uses it: its colours and type are givens. The brand is the **colours, typefaces, logo and materials** (glass, gradient type, a ribbon). The **layout is not**: a website's header, card grid and 26 px body text are made for a 1280 px page someone scrolls and reads; projected, they look like a screenshot of a website.

- Keep the materials, rebuild every layout by stage rules: one big thing per beat, display-size type (body 30 px and up), one hero image or diagram, and no more than one card group per beat.
- Set `META.brand` (for example `{ name: "Glass V6", source: "the club website" }`). Lint then accepts the brand's own materials (frosted glass, gradient type, its gradients) but still checks composition: card shells, nested cards, repeated layouts, empty halves and small text.
- Draw brand elements from the source files (the logo SVG, the real component), and compare them side by side before they move (§2.7).

- **Use a `#world` camera inside `#stage`**:
  - Keep `#stage` at `1920x1080` as the viewport frame, and optionally translate/scale an inner `#world` canvas across beats so the camera glides from wide context to fine detail and pulls back out for synthesis.
  - When `?still` is active, disable transitions so the camera snaps directly to each beat's settled transform for crisp screenshots and PDFs.
- **Pick palette and typography with intent**:
  - Choose one dominant ground (warm paper, slate, deep charcoal, linen, newsprint), one crisp ink with high contrast, and at most one or two purposeful accents.
  - Pair a display or editorial serif/sans for headlines with a clean body sans and monospace only where technical tokens genuinely belong. A novelty face (pixel, brush, stencil) suits a few big digits, never words people have to read.
  - Include system font fallbacks (`'Noto Serif TC'`, `'Noto Sans TC'`, `system-ui`, `sans-serif`, `serif`) so offline or sandboxed renders retain balanced proportions.

### Ban the Default AI Slide-Card Shell
Even with distinct color palettes, writing a deck in one pass tends to collapse into the exact same **default AI slide-card shell**:
> **Forbidden Default Shell**: `top dot-kicker bar + full-width horizontal header rule + 4 corner crop marks + bordered card boxes arranged in grids or 2-column splits`.

Reject this shell outright. Let content breathe directly on the canvas and vary structural skeletons across beats using the **5 Card-Free Composition Archetypes**:

1. **Clean Canvas + Single Character/Hero**
   - Open, uncluttered ground with oversized display typography on one side and a single layered character, mascot, or focal physical artifact on the other—zero enclosing borders, zero header chrome, zero corner brackets.
2. **Full-Bleed Scene / Architectural Cross-Section**
   - Edge-to-edge cutaway, streetscape, or environmental panorama occupying `65–85%` of `#stage` (or panning across `#world`), anchored by one short title or marginal callout.
3. **Real Product Window + Hairline Callouts**
   - An actual high-res application, website, or game frame occupying most of the stage, annotated directly via thin SVG hairline leader lines (`stroke-dashoffset`) pointing to exact UI details.
4. **Raw Physical Artifact / Print Spread**
   - A tactile broadsheet newspaper spread, 35mm film contact sheet, archival dossier page, or printed ledger rendered with real print rules and paper grain—never web-app rounded-corner cards with drop shadows.
5. **Asymmetric Typographic Stage**
   - Oversized kinetic numbers, bold editorial statements, or typographic redactions set directly onto open canvas space with zero enclosing boxes.

### Visual Anti-Patterns to Reject

- Recycling the `dot-kicker + header rule + corner marks + bordered cards` shell across topics.
- Replacing a real product, website, or game screen with crude CSS/SVG geometric wireframe boxes.
- Purple-blue "AI glow" gradients, neon glassmorphism, or dark SaaS boilerplate.
- Card-inside-card nesting (borders around blocks that already sit inside bordered panels).
- Three-column icon grids with generic bullet summaries.
- Emoji characters used as UI icons or badges—draw crisp inline SVGs or typographic markers instead.
- Repeating the same split layout on consecutive beats.
- Frosted-glass panels, gradient-filled headline text, "Agenda" and "Thank you / Q&A" slides, and text walls. The full visual and wording catalog, including Traditional Chinese 套話 and Taiwan localization, is in [ai-tells.md](ai-tells.md).

---

## 4. Hero Asset Craft & Fidelity Pass

This is step 5 of the workflow, between the outline and authoring. **Never** draw hero visuals hastily inline while writing 2,500 lines of deck code—otherwise focal illustrations degrade into 10-line rectangles and circles.

### Choose Your Asset Route

#### Route A — Real Product, Game, or Physical Assets
*(Use for software products, websites, games, developer tools, or hardware.)*
- Gather or capture genuine high-resolution screenshots, renders, or photographs **before** writing HTML/CSS.
- Stage real captures large (`65–85%` of `#stage`) with crisp framing and hairline SVG callouts pointing to concrete UI or hardware details.
- Crop to the part of the screen the beat is about. A full-window capture shrunk to a corner shows "a screenshot" but nothing the audience can read; UI text should land at ≥ 18px on stage (lint: `small-capture`).
- **Never** substitute a crude CSS/SVG wireframe mockup when a real product screen or photograph can be captured or provided.
- **Exception for signature moments:** when the idea is the product's own UI changing (a timetable re-planning, rows re-sorting, a rule firing), a still capture cannot move. Rebuild that one component in the DOM from the product's real data, colours and type, and keep a real capture of the same state on the same or the next beat as proof. Mark 2x captures with `data-capture-dpr="2"` so the `small-capture` check measures their UI text exactly.

#### Route B — Zero-Screenshot Proposals, Coursework & Concept Talks
*(Use when no finished product exists yet, e.g., concept pitches, cultural proposals, coursework, or systems essays.)*
Pick one of **4 zero-screenshot high-craft visual routes**:
1. **Architectural / Physical Cross-Section Illustration**: Rich multi-bay cutaway or elevation built with reusable SVG `<pattern>` halftone dots or diagonal section hatching, layered architectural depths, and contextual micro-props.
2. **Expressive Multi-Gradient Animated Character / Mascot**: A custom layered SVG figure or emblem with multi-stop gradients, subtle expressive posing or secondary motion, staged on a pure uncluttered canvas.
3. **Tactile Conceptual Artifact**: A realistic printed dossier, ledger, boarding ticket, broadsheet, or physical instrument featuring paper grain, hairline print rules, stamps, and crisp micro-typography.
4. **Editorial Full-Stage Data Visualization**: Bespoke charts, timelines, or spatial maps that drive the entire `1920x1080` stage directly—never shrunk or trapped inside dashboard cards.

### The 3-Layer Fidelity Bar
Every bespoke SVG or crafted visual asset must satisfy **all three layers** before full deck assembly:
1. **Accurate Silhouette & Structure**: Domain-authentic proportions and recognizable contours (e.g., curved arcade arches, roof-tile profiles, realistic window mullions, anatomical or mechanical joints—never generic rectangles + circles).
2. **Materiality & Shading Layer**: Depth and tactile surface via reusable SVG `<pattern>` halftone dots or hatching, multi-stop linear/radial gradients, fine paper grain, warm atmospheric glow, or cast shadows.
3. **Secondary Micro-Details**: Environmental context props, architectural dimension ticks, scale markers, rivets/annotations, browser favicons/tabs, or foreground/background depth cues.

### Standalone Visual Gate
Render and visually inspect the hero asset(s) on a `1920x1080` canvas **before** scripting `BEATS` and writing deck choreography:

1. Put the asset alone in a scratch page (e.g. `hero.html`, `<body style="margin:0">` plus the SVG at `1920x1080`).
2. Run `node <skill-dir>/scripts/snapshot.mjs hero.html --raw --out <dir>` and **open the PNG**.
3. Check it against the 3-layer bar: does the silhouette read as the real thing at a glance, is there material/shading depth, are there secondary micro-details? Is there open breathing room for type?

Iterate on the asset alone until it passes. Only then assemble the full deck around it.

---

## 5. Intra-Beat Choreographic Vocabulary & Rules

Instead of treating a beat as one instantaneous state swap, direct what happens **inside** the beat using a scheduled timeline (`at(ms, fn, { liveOnly })`) and persistent visual elements.

### Core Rules
1. **Always cancel pending timers on `goTo()`**: Stepping backward or clicking quickly must clear every scheduled `at()` timer from the previous beat before starting the new beat's timeline.
2. **Deterministic `?still` convergence**: When `?still` is active, every non-`liveOnly` `at()` callback must execute **synchronously** during `goTo()` (with final CSS values applied and transitions disabled), so `lint.mjs`, `pdf-export.mjs`, and `?still&p=N` snapshots capture the exact completed state of the beat.
3. **Never block `?still` with infinite loops**: Any continuous breathing, cursor blink, shimmer, or ambient loop **must** pass `{ liveOnly: true }` so `?still` skips it cleanly.
4. **Virtual-clock compatibility**: Use standard `setTimeout`, `requestAnimationFrame`, `performance.now()`, and CSS transitions/animations (never unscaled external wall clocks) so `scripts/record-video.mjs` (`--slow`) scales every choreographed beat accurately without dropped frames.
5. **Carry things across beats**: Whenever possible, carry a central artifact (a continuous streetscape, timeline spine, browser frame, map path, or focal figure) across adjacent beats and pan, zoom, or morph its state instead of fading out an entire layout and fading in a brand-new box.

### Motion Vocabulary

All helpers arrive in `CHOREO[id](scene, helpers)`. Every one is `?still`-safe (it lands on its final frame instantly), cancels cleanly when the presenter moves on, and runs under `record-video.mjs` slow motion. `ease` accepts a `MOTION.ease` name (`out`, `in`, `inOut`, `snap`, `linear`), any CSS easing, or a spring `{ stiffness, damping, mass }`.

| Helper | What it does | Good for |
| :--- | :--- | :--- |
| `at(ms, fn, { liveOnly })` | Schedule a step inside the beat. | Sequencing; `liveOnly` loops. |
| `tween(el, keyframes, { ms, delay, ease })` | Web Animations keyframes, held at both ends. One tween per property per element per beat; chain with keyframe offsets. | Any custom move. |
| `spring(el, keyframes, { stiffness, damping, mass, delay })` | Real damped-spring settle. The default is critically damped (no bounce); lower `damping` only when the deck maker chose a livelier feel. | Physical arrivals, snaps. |
| `rise(els, { y, ms, each, delay, blur })` | **Quiet default.** A short lift with a fade, all of `els` together. `each` brings them in one after another, for the rare page where the order is the point. | Most content on most beats. |
| `unveil(el, { from, ms, delay })` | **Quiet.** Text rises out of its own baseline mask. | Headlines, key statements (one per beat). |
| `focus(keep, { dim, within })` | **Quiet emphasis.** Everything marked `data-focus` (or `within`) recedes except `keep`. | Pointing at one item without effects. |
| `carry(fromBeat, { select, ms, delay, each, size, scale })` | **Living objects.** Elements sharing `data-match` with another beat (default: the previous one) start where they were there and travel here. Pair with `transition: "cut"`. `size: true` also eases width and height, so text reflows (a block that halves to make room); `scale: true` eases a transform scale, so text scales with it (shrinking into a summary). Never use `scale` when only one side changes: the text stretches. | Schedules re-planning, rows re-sorting, earlier details flying into a summary (§2.5). |
| `stagger(els, (el, delay, i) => …, { each, from, delay, seed })` | Offsets a group; `from`: `start`, `end`, `center`, `edges`, `random` (seeded), or an index. | Crowds, grids, letters. |
| `splitText(el, { by: "char" \| "word" })` | **Accent, livelier decks only.** Wraps text in inline-block spans (keeps `<br>`), returns them. Use `char` for CJK. | Kinetic type with `stagger`; never the default entrance, where text arrives as a block. |
| `wipe(el, { from })` / `iris(el, { x, y })` | Hard-edged clip reveal / circular aperture (**accent**). | Replacing statements, revealing photos. |
| `stamp(el, { rotate, impact })` / `shake(el, { amp })` | **Accent.** Ink-stamp hit, optional jolt of another element. | Something literally stamped or approved, once per deck. |
| `strike(el, { color, thickness })` | Draws a rule through text. | Corrections, before/after. |
| `draw(path, ms, { delay, ease })` | Stroke drawing. | Routes, signatures, chart lines. |
| `followPath(svgEl, path, { rotate })` | Moves an SVG element along a path. | Journeys, flows, a marker riding a chart. |
| `morph(path, toD, { fromD })` | Interpolates two `d` strings with the same command structure. | Chart state changes, shapes that transform. |
| `cursor(pointer, steps)` | **Accent.** Moves a pointer through `[x, y]` / `{ x, y, click, onClick, hold }` steps and presses. | Product walkthroughs. |
| `countUp(el, to, ms, { from })` / `typewriter(el, text, ms)` | A number that rolls from one value to the next / typed text. Start a number from what the room has just seen, never from 0 for show. | A total that changes; someone typing, where that is the scene. |
| `ambient(el, keyframes, { ms })` | Infinite loop, live only. | Something that is live in the subject: a blinking caret, a recording light. Never decoration. |
| `data-depth="0.4"` (markup) | Parallax: drifts at that fraction of a `cam` move. | Depth during `camera` changes. |
| `data-match="key"` (markup) | Pairs elements across beats for the `match` change. | Objects that persist across beats. |

`examples/motion-gallery/deck.html` shows each beat change and helper once, with when to use it. It is a catalogue, deliberately denser than any real deck should be; size a real deck's motion with §2.

---

## 6. Beat-Driven Storytelling (`BEATS`)

A **beat** is a page worth stopping on: **one point, said on the page and shown by the picture**.

- **Beats live inside the spine** (§0.3). Each beat's `chapter` is one of `META.spine.sections`, chapters run in spine order and never come back, and each beat moves its section's claim one step. A beat that fits no section is either a missing section to confirm with the deck maker or a beat to cut.
- **Cover, then a human scene**: Beat 1 names the subject: the title and one line on what this is, on the deck's own stage. In a talk, beat 2 opens on a recognizable person, moment, friction, or physical stake, before any KPIs, benchmarks, or architecture diagrams. A deep deck follows deep-decks §6.
- **The page stands alone**: Hide the narration and read the page. If the point is gone, it was only in `say`; write it on the page beside what shows it. Put numbers that explain each other side by side.
- **Speakable `say` lines**: Write `say` as natural spoken prose—never copy-pasted slide bullets. A beat takes as long as its point needs, usually ~15–60 English words or ~30–120 CJK characters. The points decide how many pages there are, not the clock.
- **Use `pdfSkip: true` thoughtfully**: If two rapid beats exist purely for live-talk pacing or progressive reveal (e.g., step 1 highlight -> step 2 highlight on the same diagram), mark the intermediate state `pdfSkip: true` so static slide and storyboard PDFs stay uncluttered.

Record the confirmed spine next to the beats, in `META`:

```js
const META = {
  // …title, lang, speechRate…
  spine: {
    promise: "A freshman builds a clash-free timetable in five minutes, because the planner re-plans for them.",
    protagonist: "the planner that re-plans the week",
    shape: "situation → complication → resolution",
    from: "Course selection is a lottery I lose.",
    to: "I'll try it this semester.",
    sections: [
      { chapter: "01 · Friday night", claim: "Course selection week costs freshmen a whole night.", why: "starts where they are" },
      { chapter: "02 · The clash", claim: "One full section breaks the whole plan.", why: "but" },
      { chapter: "03 · It re-plans", claim: "The planner moves the week around it and keeps the rest.", why: "so" },
      // …
    ],
  },
};
```

`why` is the relation to the previous section (§0.3), optionally followed by a few words (`"but: the plan breaks on one class"`). Lint `spine` (decks of 6+ beats) warns when the spine is missing or has no `promise` or `to`, when a section lacks a claim or a `why`, when a `why` is only "and also" / 「另外」, and when beats use a chapter the spine does not have, skip a section, or come back to an earlier one.

---

## 7. Single Source of Truth

Keep narrative, timing, and metadata in a single `BEATS` array inside the deck:

```js
const BEATS = [
  {
    id: "opening",
    chapter: "01 · Friction",
    speaker: "Host",
    say: "At 11:40 PM, nobody needs forty more bullet slides—they need to see why the system broke.",
    note: "Pause 1s after the clock visual settles.",
    duration: 5.5,
    pdfSkip: false,
    // Deck-specific visual cues: camera coordinates, active layer, highlighted node, etc.
  }
];
```

One `BEATS` array automatically powers:
1. **Live Talk**: Current chapter HUD and `N` speaker-notes drawer.
2. **Speaker Script (`講稿` / `script.md`)**: The story spine with each section's time (from `META.spine`), then a timestamped Markdown table with per-speaker totals via `scripts/script-export.mjs`.
3. **PDF Handouts**: Clean `1920x1080` slides or `2`/`3`-column storyboard sheets with captions via `scripts/pdf-export.mjs`.
4. **Timed Video**: Auto-computed beat transitions and `#subtitle` updates via `scripts/record-video.mjs`.

Never maintain a separate script document that can drift from the deck. Edit `BEATS` and re-export.

---

## 8. Multi-Mode Delivery Design

Design the stage once so all five delivery modes work without forks:

- **Live Presentation**: Keyboard (`ArrowRight`/`Space`, `ArrowLeft`), click zones (left 25% / right 75%), `F` fullscreen, and `N` speaker-notes drawer.
- **Presenter PiP Recording (`C` Safe Zone)**: Pressing `C` displays a `400x300` safe-zone frame in the bottom-right corner of `#stage` (`x: 1520..1920, y: 780..1080` minus padding). If the talk will be recorded with a webcam overlay, keep essential headlines, labels, and focal graphics outside that corner.
- **Static Slides & Storyboard PDF**: `?still` disables all animations/transitions, settles non-`liveOnly` `at()` choreography, and hides interactive chrome; `?still&bare` also hides `#subtitle` for clean storyboard thumbnails.
- **Self-Contained Share HTML**: `scripts/bundle-share.mjs` inlines local stylesheets, scripts, fonts, and images into one portable HTML file.
- **Deterministic 60fps MP4**: `?video` hides interactive chrome while preserving `#stage` and optional `#subtitle`, allowing virtual-clock screencast capture at slow playback rate for zero dropped frames.

---

## 9. Typography Discipline & CJK / Latin Line Locking

Uncontrolled line wrapping destroys visual balance—especially when mixing CJK headlines with Latin words or large inline numbers, or when font metrics shift slightly across machines.

- **Lock intended line breaks explicitly**:
  - Put `<br>` where lines should break cleanly by meaning, not arbitrary box width.
  - Add `data-expected-lines="K"` on critical headlines, callouts, and subtitles so `scripts/lint.mjs` fails immediately if any text wraps onto `K + 1` lines.
  - Any element containing `<br>` inside `#stage` is also automatically checked by `lint.mjs` (defaulting expected visual lines to `brCount + 1` unless overridden by `data-expected-lines`).
- **Keep inactive beats truly hidden**:
  - Elements belonging to inactive beats must use `display: none`, `visibility: hidden`, or `opacity: 0` so the linter inspects only the active beat's visible geometry and text bounds.
- **Never block indefinitely on web fonts**:
  - Race `document.fonts.ready` against a short timeout (e.g., `1500ms`) before setting `document.body.dataset.ready = "1"`, and declare realistic system fallbacks so headless renders stay crisp even offline.

---

## 10. Three-Lens Verification Gate Before Delivery

Run SKILL.md steps 7 and 8: lint until clean, then the audience, motion, speaker and fact lenses. An intentional lint exception gets `data-lint-allow="<type>"` on the smallest enclosing element, never on `#stage`.
