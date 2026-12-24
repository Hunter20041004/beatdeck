# Deep Decks: Research, Lectures, Reviews, Recommendations and Reports to Read

Read this when the material is data, a mechanism or a set of metrics, when the talk runs past about eight minutes, or when people will read the deck on their own. Where it differs from the other files, this one wins.

Set `META.format`: `"deep"` when someone presents the deck, `"read"` when nobody does. Scaffold with `new-deck.mjs --format deep|read`. `examples/evidence/deck.html` shows the approach in ten pages, two of which can be operated, and `examples/foundry-report/deck.html` a report that recommends something (§6); copy their method, not their look. Read this file, ai-tells §3 to §6 (wording, and the checklist for the end) and, before drawing, "A picture drawn from numbers" and "Pages people can operate" in stage-contract §8; the spine is in craft-and-direction §0.3. In SKILL.md, what is said about heroes, props and scenes is for talks. Of workflow step 5, build the one or two hardest exhibits first and leave the rest; run every check of steps 7 and 8.

**Depth is the work behind a page, not the amount on it.** Small print, seventeen pages in twelve minutes and five pages of figures where one picture would do make a deck deep and hard to follow. Do the work in §1 in full, then show the shortest chain that convinces this audience, large.

**And a page can answer back.** People who paged through finished decks, some made with an earlier version of this guide and some without any, called them about the same: a sentence over a still chart is what every assistant makes. What none of them had was a page the audience could operate. That is also how a page stays simple and goes deep: it opens on the finding, and the rest is one touch away (§5).

## 1. Work the material first

Do this before the spine, with a script kept next to the deck. Never read a number off by eye or from memory.

1. **Know what each number is:** its unit, period, who or what is counted, how it was measured, what is missing, and whether the definition changed on the way. A series that changes its definition halfway is two series.
2. **Draw the chart anyone would draw first, then try to break it.** Split it by group, then split the groups. Compare only what existed in both periods. Use a rate instead of a total. Try a second definition and a longer window. Keep what survives, and keep what flips: that is often the best page in the deck.
3. **Take the change apart** until the parts add up to the whole, and put it in things people can count: not "96.5% of buses ran" but "430 of 12,500 buses a day did not come".
4. **Find the strongest rival explanation,** the comparison that would tell the two apart, and what it shows. Look for a case where the effect should be absent, and check that it is. Where a second source or method exists, get the main result again with it.
5. **Separate a change from noise:** the usual range, the interval, the number of cases.
6. **Write down what cannot be concluded,** and why. Things that moved together are "together" until a comparison rules the other reasons out; an expert will catch a "because" that is not earned.

Finish with a list of findings, strongest first, each with its number, its evidence and its weak spot. Keep the results in one place (`N` in the template) and let every page read its numbers from there.

## 2. Choose what they take away

- **Write the three sentences** this audience should be able to repeat an hour later. They are the spine; a finding that serves none of them goes to the appendix.
- **Count the pages before drawing.** At most one a minute, with the pauses counted: 10 to 13 pages for 12 minutes, 12 to 15 for 15. A report to read runs as long as asked.
- **One question, one page.** The page answers it at a glance, and the check that makes an expert believe it stands on the same exhibit, in the notes, or in the appendix. Then ask what a sceptic would say next: that is the next page, or a line you can answer from the appendix. A second page on the same question needs a reason.
- **Say it in something they have felt or do every day.** Find the everyday size of each main number: not "12 minutes more" but "you now miss the first scene". Raw units an outsider has no feeling for stay in the appendix.
- **A number costs attention.** Outside the axes, a presented page brings in only those its finding needs. Each quantity has one value and one definition through the whole deck, never 12% on one page and 14% on another; where a second one is unavoidable, the page itself says why.
- **The close says no more than your own checks.** If the other methods put the middle at a third, the close says "about a third", also when your main method says half. What changes the wording of the answer is said in the talk, not only in the appendix.
- **The appendix holds the depth** that no page can open by itself. After the close, pages with `appendix: true` and no `chapter`: the full table, the accounts, the other definitions, what changes if an assumption does, how the data were cleaned. Link to each from the page it supports with `data-goto="<id>"`, and back.

## 3. The page

- **Title:** names what the page holds, like a heading in a good report: 「平日與週末的到館人數」, "Bill length and depth by species". No sentence, no verdict, no question (ai-tells §2, Titles).
- **Finding:** the sentence someone could prove wrong, with its number or direction, in the second-largest words, beside the marks that show it. The exhibit must show that direction, that size and that certainty: "has", "may" and "is estimated to" are three different claims.
- **What is measured** (unit, period, the base it is compared with) stands on the exhibit: at the axis, or with its name.
- **Exhibit:** one, sometimes two or three on a shared scale, filling the stage from edge to edge.
- **The explanation stands on the exhibit,** large, beside the mark it explains: the name at the end of the line, the size of the difference (`gap`), the stretch that matters (`zone`), the reason where the line turns. "The rule changed here" is a reason too. A chart with a column of small paragraphs next to it is a page from a report; in a talk, say those sentences instead.
- **Last line, small:** source, period, n, and what was left out. Open it with 「資料：」 or "Source:"; lint looks for the word.

Show the observations and not only their average: in research and reviews, every one of them under one strong summary line; in a lecture, the three to five cases that make the point. Draw how sure you are (a band, an interval, dashes for an estimate, hollow marks for provisional figures) and say which of these it is. Draw in what to compare with: last year, the target, the usual range. Every axis has its scale; bars start at zero, and an axis that does not says so. Where lines cross, one or two are strong and the others grey, each named at its end. Round to what the data can bear.

Choose the form from the question, and change it when the question changes:

| The question | Forms |
| :--- | :--- |
| How did it change? Is that more than the usual wobble? | line · slope · heat strip for many years · the series against its normal range |
| What moved the total? | bridge |
| Who is highest, who is the exception? | sorted bars · heat table for many units and measures |
| How is it spread, how sure are we? | dots, histogram, ridgelines · band or interval |
| Do two things go together? | scatter with a fit per group |
| Could it be something else? What does a setting cost? | the same panel two or three times with one thing changed |
| Is it the same everywhere? | small multiples on one scale · map |
| How does it work? | one diagram built up step by step · cross-section · timeline drawn to scale |
| What is the total made of, and how did that change? | stacked columns, the part the page is about at the base |
| Which one do we choose? | every candidate in the same rows, the choice marked |
| Which way does it push, and how hard? | each factor on one scale from against to in favour, two candidates on the same scale |
| Who gets there first? | one lane each on one time axis, the same step tied together |
| What will it be, and how far off could we be? | what is known, then dashes inside a range that opens up |
| Where does that number come from? | the calculation, term by term, beside a second way to get near it |
| What if it goes better or worse? | the cases side by side, with what must happen in each |

`beatdeck-figures.js` draws the common ones with readable labels (`plot` with `stack`, `forecast` and `lanes`, `ranking`, `bridge`, `table`, `rating`; stage-contract §8); write the rest as SVG or canvas.

## 4. The look

Quiet does not mean pale, small or the same on every page. Decide these before the first page:

- **Two typefaces that sound like the subject,** embedded: `fonts.mjs deck.html --font "Family:weight"` fetches any Google Fonts family by name. Four decks on four subjects made with this guide all took the rounded face, so start from the subject:

  | Traditional Chinese face | Sounds like |
  | :--- | :--- |
  | Noto Sans TC 900 | news, science, public service: plain and strong |
  | Noto Serif TC 900 | history, law, money, books: weight and care |
  | Chiron GoRound TC 900 | food, children, health: round and warm |
  | WDXL Lubrifont TC 400 | a poster, a shop sign, machines: tall and narrow, for the cover and a few large words |
  | LXGW WenKai TC 700 | teaching, letters, culture: brush strokes |
  | LXGW Marker Gothic 400 | a market, a match, a hand-painted sign |
  | Huninn 400, Iansui 400 | a soft voice; a note in pencil (small doses) |

  The text face stays plain (Noto Sans TC 500 and 700). A Latin face with good figures (Barlow, Archivo, IBM Plex Sans) in front of it carries the numbers.
- **The subject's own colour at full strength.** `field: true` fills the stage with it for the few pages that carry the talk: the cover, the question, a task for the audience, the decision, the close. Evidence pages stay on white or near white, with saturated marks for what the finding is about. One colour means one thing through the whole deck.
- **Large enough for where it is read.** Starting points; a face that runs small, a table that has to be scanned or a smaller room moves them.

  | On the 1920 stage | Presented | Read alone |
  | :--- | :--- | :--- |
  | title | 52 to 66 px | 44 to 56 |
  | finding | 42 to 56 | 34 to 42 |
  | the number that proves the point | 64 to 120 | 48 to 72 |
  | remarks | 34 to 44 | 29 to 32 |
  | chart labels | 28 to 34 | 25 to 28 |
  | source | 23 | 22 |

  Remarks are in ink or a strong colour at a medium or bold weight; muted grey is for the axes and the source line.
- **Rhythm.** After three or four evidence pages comes one that lets people breathe.
- **The cover is the material:** every observation in one picture, large, with the name of the talk.

### The build of the pages

The template hands you the parts of a page (title, finding, source, page number, exhibits) and no place for any of them. A small line, a large title, a grey line, one chart, a source at the bottom: that frame, page after page, is what every assistant makes, and a new chart in a new colour does not hide it. Work the builds out before the first page.

1. **List what people do on each page:** compare all the units, follow one thing through its steps, see one moment large, try a setting, decide. Each kind gets a build of its own; most decks need three to five.
2. **Take the builds from the subject's own sheets and places.** What does the work happen on: a form, a map, a timetable, a shelf, a score, a cross-section? Where are its edge, its columns, its heading, its empty corner? There the title, the evidence and the words stand: in the margin of a field notebook, on the tab of a folder, at the foot of a poster, in the empty corner of a cloud of points. An exhibit may fill the stage, run off it or stand as a column.
3. **Draw them all as grey boxes on one sheet** and look from a distance. Can you tell the comparing page from the deciding page with the words covered? If the sheet looks like the frame above, like an example or like an earlier deck, draw it again.
4. **Then keep to them.** Pages that do the same job share a build to the pixel, and an exhibit that grows keeps its place. A build changes because the job changes, never for variety. In every one the title is found at once, and the eye goes from title to picture to finding.

Write one function per build. The source and the page number stand where this subject would put them; a deck that will be discussed needs numbers people can call out.

## 5. Pages that answer back

Every deck has at least one page people can operate, at the point where this audience would ask:

- **"And for me?"** Their town, income, shop, way to work. They pick it, on the exhibit itself or from a short row of answers, and the whole page turns to their case.
- **"What if?"** The assumption the answer hangs on is a slider: the price and the customers it costs, the rate, the share. In a meeting this is the page that gets used.
- **"What happened there?"** Touch a bar, a row or a dot, and its own record opens beside it. This is where the detail goes that would have crowded the page.

Two or three in a talk, one for each main question in a report. Build the most important one first, before the pages around it.

```js
figure('curve', (n) => p.svg(p.axes(), p.dots([[n.lost, n.gain]], { r: 20 })));       // drawn from numbers, so it glides
beats.push({ id: 'price', chapter: 'What can we do?', say: '…', values: { price: 25, lost: 10 },  // the setting it opens on
  cast: { curve: { x: 1340, y: 620, draw: (v) => ({ lost: v.lost, gain: gain(v) }) } },
  text: [title('Surcharge and lost orders', at(…)),                                      // the title stays
    finding((v) => `At ${v.price}%, losing ${v.lost}% of orders, we ${money(gain(v))}`, at(…)),  // the finding follows
    { k: 'price', at: at(…), html: slider({ name: 'price', label: 'Surcharge', min: 15, max: 35, unit: '%', low: 'today' }) },
    { k: 'lost', at: at(…), html: slider({ name: 'lost', label: 'Orders lost', min: 0, max: 30, unit: '%' }) }] });
```

`choices({ name, options: [[value, 'words'], …] })` puts two to five answers in a row. Any mark becomes a control with `data-set="shop=North"` (in a figure's markup, with a transparent hit area of 56px or more). Data points follow too: `groups: { dots: (i, n, v) => … }`. A figure that runs for a while (`from`, `over`) starts again when a value changes; `<button data-run>` plays it once more, `data-run="4"` four times as fast. Everything else is in stage-contract §8.

What makes it a page and not a toy:

- **It opens on the finding.** Printed, or in the hands of a speaker who never touches it, it works like every other page. Start with the case the finding needs.
- **The finding follows,** and says in a sentence what this setting means; the title stays, because it still names the page. A number that changes under a fixed sentence is half a page.
- **The model is the one from your analysis, and its range ends where the data end.** Name the assumption on the page. If nobody knows how many customers a price rise costs, say so: that is why it is a slider.
- **One or two controls,** large, beside the exhibit and clear of its marks, named in words. Where a picture can be touched, say so on it ("touch your town").
- **`say` tells the speaker what to do with it:** "Give me a number. Fifteen? Here."
- Every control changes the answer to something people would ask. No quizzes, no switches that only recolour, no filters because the data has a column.

Lint sets every control to both ends of its range and reports what breaks there; `snapshot.mjs` photographs those settings. Look at them: that is where sentences overflow and lines leave the chart.

**Movement.** Let the main exhibit live through several pages instead of cutting to a new chart each time: its numbers change and the figure glides (`draw`), an axis widens, one series is added per click, the dots of one page gather into the bars of the next (up to about 500 as actors; text lies above actors, so their axes are an actor too). A process can run to scale with its clock: `from: { t: 0 }, over: 25`. Keep the still parts (a map, the axes) in another actor underneath.

## 6. Five kinds

**Research talk or report.** The question → what changed, in the audience's terms, with every observation on the page → what was measured, where and when, and what was wrong with it, on one page → what is inside the change (groups, places, periods) → the strongest rival explanation and the comparison that decides → how sure, and what it does not show → the questions again, each with its one-line answer. Appendix: the other definitions side by side, the second method, the cleaning.

**Lecture.**
- Open on a puzzle with real numbers in it that the students would get wrong, and ask them. The last page answers it.
- **The mechanism gets the most pages, not the fewest.** Each new term first appears alone, named on the thing itself; then one page puts them together. Say what it is not. One diagram, built up; one example with the same numbers from start to end; the arithmetic in large type next to the picture it describes. An everyday comparison that holds is what they will repeat to a friend.
- After a step in the diagram, the same step in real records: three to five of them, chosen, labelled large.
- **The students do something,** at least once: a full-colour page with only the task and what they need for it, in round numbers (work out your own case, predict what comes next, tell your neighbour). The next page has the answers for all of them, and is the page to operate: they call out their case, you touch it.
- Say where the explanation stops being true, on the page and not only in the small print: how often it fails, by how much, what is still disputed.
- One page per question the students are meant to answer afterwards; the rest of what you found is for the notes and the appendix.

**Operating review.**
- First the verdict, as a picture: how many targets were met and missed, the worst one with its number, and what looks good for the wrong reason. The full table of measures goes to the appendix.
- Then what moved the result (a bridge that adds up), which units it comes from (every unit ranked, named), and what in those units is different.
- Compare like with like: the same units, days, season and definition. Where a definition changed, break the line.
- **The measure the deck opens on is the one it closes on.** If page 2 says which target was missed, the last page says when it will be met.
- **The decisions, in money.** Each one gets a page or a clear part of one, and then all stand in one table: its effect on the result as a single figure, negative ones included, so that the column adds up, for next quarter and, where the money comes later, for the quarter in which it does; the date it is checked, the number that would make you reverse it, who owns it. Give a low, middle and high case next to "if we do nothing", and put the assumption that carries most of the money beside the figure it carries; the one people will argue about is a slider. Say what fixing the problem is worth, not only what the fix costs, and keep a unit out as a comparison where you can.
- Appendix: every unit, the accounts, the sensitivity table, how each measure is defined.

**Recommendation report:** a stock, an industry or a raw material, a marketing plan, a business case, a competition. Somebody decides after it and will question every number. `examples/foundry-report/deck.html` is one, in eleven pages and two of appendix. Scaffold it with `--ids cover,recommendation,<one for each reason>,compare,calculation,cases,risks,close,a-accounts,a-sources`.
- Right after the cover, **the recommendation on one page:** what you recommend, with its number and its date, in the largest words; last year, this year and the forecast in a small table; two to four reasons, each with a number and a link to its page. Somebody who reads only this page knows what you think and why.
- **A page for each reason: one conclusion, two or three pieces of evidence lined up.** The share of each product over seven quarters, and beside it the accounts of the first and the last one. One chart alone leaves out why; five leave the reader to find the point.
- **Cause and effect have a number at both ends:** "orders for AI chips went from 57% to 68% of revenue, and the two newest processes from 23% to 41%". An arrow between two boxes is not a reason.
- **All candidates in the same rows,** the weak sides of your choice included, then one sentence: we choose X because …
- **Show how the number was made.** Say of every term whether it was reported, forecast by somebody else or assumed by you, and put a second way to get near it beside the result. The term people will argue about is a slider that opens on the deck's own setting (§5).
- **Three cases in one table,** with what must happen in each and the one you count on marked. A range that no event belongs to is not a case.
- **A risk is something people can watch:** how it stands today, the figure or the date to look at, what it does to the number. "Competition may get stronger" is none.
- **Estimates never look like facts,** on any page: dashes and hollow marks (`forecast`, `plan: true`), a column set apart (`table` with `from`), 「估」 or "E" after the year.
- The names of the sections stand on one small line at the foot, the present one marked (`SECTIONS` in the template), not in a coloured band across every page.
- Close on the recommendation, with the date it is looked at again. Appendix: the full accounts, reported and estimated columns told apart, and where each number comes from, with its date.
- **The verdict is the deck maker's.** Work out the evidence and the range, propose one and say why; a rating, a target price or a budget that nobody gave or agreed to stays `[missing: …]`.

**Report to read.** Nobody is there to explain, so the page does.
- Right after the cover, the whole answer on one page that could be forwarded alone: four to eight findings in full sentences, each with a number and a link to its page. A contents page (`id: 'contents'` fills itself from the spine) only when the report is long enough to need one.
- On every page three to five sentences say what the picture cannot: the definition, the cause, the exception. Each paragraph opens with its own conclusion in bold, so that skimming the bold words tells the story; a tall column of plain text is skipped. Vary where the text stands, and explain a measure where it first appears.
- **Give readers their own case:** they pick the thing they buy, earn or use, under the names they know, and the page works it out.
- Before the end, what may happen next and what it would mean for the reader, what is still unknown and when it will be known. The method, what is missing in the data and the sources come last; only a gap that changes an answer stands on the page of that answer.
- `say` stays empty. Hand over the one HTML file; add a PDF only for readers who will print it or file it.

## 7. Check it

- **Every number again.** Recompute what stands on the pages from the raw files with fresh code, and compare one by one. The same quantity has the same value everywhere, and parts add up to their total.
- **Every sentence against the data,** not only the figures in it: one unit and one period per page, "highest since" with its year, "all" only when it is all. A number check passes sentences that are wrong.
- **Cover the finding and read the exhibit.** Would you write the same sentence, as strongly? If not, one of them is wrong.
- **Look at the contact sheet as someone in the back row,** three seconds a page. What is the point? Which number will be gone in a minute? Take it out. Do most pages have one frame? Go back to the builds (§4).
- **The three hardest questions** this audience will ask each have a page, a line on a page, an appendix page, or an honest "we do not know".
- **Motion:** record the whole deck once with `realtime.mjs`; open the sheets it warns about and the changes where data travels.
