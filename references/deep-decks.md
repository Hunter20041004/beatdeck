# Deep Decks: Research, Lectures, Reviews and Reports to Read

Read this when the material is data, a mechanism or a set of metrics, when the talk runs past about eight minutes, or when people will read the deck on their own. Where it differs from the other files, this one wins.

Set `META.format`: `"deep"` when someone presents the deck, `"read"` when nobody does. Scaffold with `new-deck.mjs --format deep|read`. `examples/evidence/deck.html` shows the approach in eight pages; copy its method, not its look. SKILL.md, this file and ai-tells §3 to §6 (wording, and the checklist for the end) are all you need to read; look things up in stage-contract §8 (engine) and craft-and-direction §0.3 (spine) when a question comes up. Skip workflow step 5 and the motion sample gate.

**Depth is the work behind a page, not the amount on it.** In blind comparisons, judges found every deck made with an earlier version of this guide deeper than its rival and every one harder to follow: small print, seventeen pages in twelve minutes, five pages of figures where one picture would do. So do the work in §1 in full, then show the shortest chain that convinces this audience, large, and keep the rest one click or one question away.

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
- **A number costs attention.** Outside the axes, a presented page brings in three new ones at most. Each quantity has one value and one definition through the whole deck, never 12% on one page and 14% on another; where a second one is unavoidable, the page itself says why.
- **The appendix holds the depth.** After the close, pages with `appendix: true` and no `chapter`: the full table, the accounts, the other definitions, what changes if an assumption does, how the data were cleaned. Link to each from the page it supports with `data-goto="<id>"`, and back.

## 3. The page

- **Headline:** a sentence someone could prove wrong, with its number or direction, in one or two lines (18 to 30 Chinese characters). The exhibit must show that direction, that size and that certainty: "has", "may" and "is estimated to" are three different claims.
- **Line under it:** what the exhibit shows: measure, unit, period, and the base it is compared with.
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

`beatdeck-figures.js` draws the common ones with readable labels (`plot`, `ranking`, `bridge`); write the rest as SVG or canvas.

## 4. The look

Quiet does not mean pale, small or the same on every page. Decide these before the first page:

- **Two typefaces that sound like the subject,** embedded: `fonts.mjs deck.html --font "Family:weight"` fetches any Google Fonts family by name. Four decks on four subjects made with this guide all took the rounded face, so start from the subject:

  | Traditional Chinese face | Sounds like |
  | :--- | :--- |
  | Noto Sans TC 900 | news, science, public service: plain and strong |
  | Noto Serif TC 900 | history, law, money, books: weight and care |
  | Chiron GoRound TC 900 | food, children, health: round and warm |
  | WDXL Lubrifont TC 400 | a poster, a shop sign, machines: tall and narrow, for headlines only |
  | LXGW WenKai TC 700 | teaching, letters, culture: brush strokes |
  | LXGW Marker Gothic 400 | a market, a match, a hand-painted sign |
  | Huninn 400, Iansui 400 | a soft voice; a note in pencil (small doses) |

  The text face stays plain (Noto Sans TC 500 and 700). A Latin face with good figures (Barlow, Archivo, IBM Plex Sans) in front of it carries the numbers.
- **The subject's own colour at full strength.** `field: true` fills the stage with it for the few pages that carry the talk: the cover, the question, a task for the audience, the decision, the close. Evidence pages stay on white or near white, with saturated marks for what the headline is about. One colour means one thing through the whole deck.
- **Large.**

  | On the 1920 stage | Presented | Read alone |
  | :--- | :--- | :--- |
  | headline | 60 to 66 px | 52 to 56 |
  | the number that proves the point | 64 to 120 | 48 to 72 |
  | remarks | 34 to 44 | 29 to 32 |
  | chart labels | 28 to 34 | 25 to 28 |
  | source | 23 | 22 |

  Remarks are in ink or a strong colour at a medium or bold weight; muted grey is for the axes and the source line.
- **Change the build of the page.** Full-width exhibit, picture bleeding off one side with words on the other, two panels, one number with its working, a table, a full-colour question. No more than two in a row share a build, unless one exhibit is growing. After three or four evidence pages comes one that lets people breathe.
- **Say where we are in words.** The template puts the section's question above the headline. A row of numbered dots has to be remembered.
- **The cover is the material:** every observation in one picture, large, with the title.

## 5. Movement that explains

This is what a live deck can do and a printed one cannot. Use it where it carries the meaning, in two or three places, and build and record the most important one before the pages around it:

- **Keep the axes and add one thing per click.** Give the axes and each series its own text key, and only the new series moves. One exhibit may hold the page for up to eight clicks while it grows.
- **Data points travel.** Up to about 500 of them can be actors, so the audience sees that the bars on this page are the dots of the last one. Text lies above actors, so the axes under travelling points are an actor too. Draw larger data to a canvas inside one actor.
- **A picture drawn from numbers.** `Beatdeck.figure('tank', (s) => svg)` turns an actor into a figure, and each beat gives it numbers: `cast: { tank: { x, y, draw: { level: 40, t: 8 } } }`. The runtime moves them there: a circle grows, a curve bends, an axis widens, a cursor runs along the time axis. With `from: { t: 0 }, over: 25` the process runs to scale for 25 seconds, with its clock. Keep the still parts (a map, the axes) in another actor underneath.

## 6. Four kinds

**Research talk or report.** The question → what changed, in the audience's terms, with every observation on the page → what was measured, where and when, and what was wrong with it, on one page → what is inside the change (groups, places, periods) → the strongest rival explanation and the comparison that decides → how sure, and what it does not show → the questions again, each with its one-line answer. Appendix: the other definitions side by side, the second method, the cleaning.

**Lecture.**
- Open on a puzzle with real numbers in it that the students would get wrong, and ask them. The last page answers it.
- One mechanism, one diagram, built up; one example with the same numbers from start to end; the arithmetic in large type next to the picture it describes. An everyday comparison that holds is what they will repeat to a friend.
- After a step in the diagram, the same step in real records: three to five of them, chosen, labelled large.
- **The students do something,** at least once: a full-colour page with only the task and what they need for it, in round numbers (work out your own case, predict what comes next, tell your neighbour). The next page has the answers for all of them.
- Say where the explanation stops being true, on the page and not only in the small print: how often it fails, by how much, what is still disputed.
- One page per question the students are meant to answer afterwards; the rest of what you found is for the notes and the appendix.

**Operating review.**
- First the verdict, as a picture: how many targets were met and missed, the worst one with its number, and what looks good for the wrong reason. The full table of measures goes to the appendix.
- Then what moved the result (a bridge that adds up), which units it comes from (every unit ranked, named), and what in those units is different.
- Compare like with like: the same units, days, season and definition. Where a definition changed, break the line.
- **The decisions, in money.** Each one gets a page or a clear part of one, and then all stand in one table: its effect on next quarter's result as a single figure, negative ones included, so that the column adds up; the date it is checked, the number that would make you reverse it, who owns it. Give a low, middle and high case with their assumptions, next to "if we do nothing". Say what fixing the problem is worth, not only what the fix costs, and keep a unit out as a comparison where you can.
- Appendix: every unit, the accounts, the sensitivity table, how each measure is defined.

**Report to read.** Nobody is there to explain, so the page does.
- Right after the cover, the whole answer on one page that could be forwarded alone: four to eight findings in full sentences, each with a number and a link to its page. A contents page (`id: 'contents'` fills itself from the spine) only when the report is long enough to need one.
- On every page three to five sentences say what the picture cannot: the definition, the cause, the exception. Each paragraph opens with its own conclusion in bold, so that skimming the bold words tells the story; a tall column of plain text is skipped. Vary where the text stands, and explain a measure where it first appears.
- **Give readers their own case:** a table or a rule in which they find the thing they buy, earn or use, and the names they know.
- Before the end, what may happen next and what it would mean for the reader, what is still unknown and when it will be known. The method, what is missing in the data and the sources come last; only a gap that changes an answer stands on the page of that answer.
- `say` stays empty. Hand over the one HTML file; add a PDF only for readers who will print it or file it.

## 7. Check it

- **Every number again.** Recompute what stands on the pages from the raw files with fresh code, and compare one by one. The same quantity has the same value everywhere, and parts add up to their total.
- **Every sentence against the data,** not only the figures in it: one unit and one period per page, "highest since" with its year, "all" only when it is all. A number check passes sentences that are wrong.
- **Cover the headline and read the exhibit.** Would you write the same headline, as strongly? If not, one of them is wrong.
- **Look at the contact sheet as someone in the back row,** three seconds a page. What is the point? Which number will be gone in a minute? Take it out. Do three pages in a row look the same? Rebuild one.
- **The three hardest questions** this audience will ask each have a page, a line on a page, an appendix page, or an honest "we do not know".
- **Motion:** record the whole deck once with `realtime.mjs`; open the sheets it warns about and the changes where data travels.
