# Deep Decks: Research, Lectures, Reviews and Reports to Read

Read this when the material is data, a mechanism or a set of metrics, when the talk runs past about eight minutes, or when people will read the deck on their own. Where it differs from the other files, this one wins.

Set `META.format`: `"deep"` when someone presents the deck, `"read"` when nobody does. Scaffold with `new-deck.mjs --format deep|read`. `examples/evidence/deck.html` shows the approach in eight pages; copy its method, not its look. Besides SKILL.md you need craft-and-direction §0, §1 and §2.9, stage-contract §8, and ai-tells §2 to §6; the rest is about scene decks and drawn characters. Skip workflow step 5 and the motion sample gate: the exhibits are the assets.

A deep deck is as deep as the work behind it, and a reader can check it, or argue with it, without asking anyone. Most of its quality is decided before the first page is drawn. Its world is its evidence: the craft goes into the exhibits, not into props around them. The deck still gets a look of its own from the subject: a ground, a typeface, and one colour for each thing it compares.

## 1. Work the material first

Do this before the spine, with a script kept next to the deck. Never read a number off by eye or from memory.

1. **Know what each number is:** its unit, period, who or what is counted, how it was measured, what is missing, and whether the definition changed on the way. A series that changes its definition halfway is two series.
2. **Draw the chart anyone would draw first, then try to break it.** Split it by group, then split the groups. Compare only what existed in both periods. Use a rate instead of a total. Try a second definition and a longer window. Keep what survives, and keep what flips: that is often the best page in the deck.
3. **Take the change apart** until the parts add up to the whole, and put it in things people can count: not "96.5% of buses ran" but "430 of 12,500 buses a day did not come".
4. **Find the strongest rival explanation,** the comparison that would tell the two apart, and what it shows. Look for a case where the effect should be absent, and check that it is. Where a second source or method exists, get the main result again with it.
5. **Separate a change from noise:** the usual range, the interval, the number of cases.
6. **Write down what cannot be concluded,** and why.

Finish with a list of findings, strongest first, each with its number, its evidence and its weak spot. The spine is built from this list. What would change nothing for this audience goes to the appendix or out. Keep the results in one place (`N` in the template) and let every page read its numbers from there, so a quantity has one value in the whole deck.

## 2. The evidence page

One finding per page, with as much evidence as it needs. The parts stand in the same place on every page:

- **Headline:** a sentence someone could prove wrong, with its number or direction, in one or two lines (about 18 to 30 Chinese characters). The exhibit must show that direction, that size and that certainty: "has", "may" and "is estimated to" are three different claims.
- **Line under it:** what the exhibit shows: measure, unit, period, and the base it is compared with.
- **Exhibit:** a chart, diagram or table filling 60 to 75% of the page. One to three panels; panels meant to be compared share a scale.
- **On the exhibit:** names at the ends of the lines instead of a legend, and at the point that proves the headline, or where a line turns, the reason in a few words. "The rule changed here" is a reason too.
- **Beside it:** one to three short remarks on why it happens or what follows. Leave out what the picture already says.
- **Last line:** source, period, n, and what was left out.

**Show the observations, not only their average.** The main figure draws all of them, dozens to a thousand points, under one strong summary line. **Draw how sure you are:** a band, an interval, scenario lines, dashes for an estimate, hollow marks for provisional figures, and say on the page which of these it is. One strong colour for what the headline is about; the rest recedes. Draw in what the reader should compare with: last year, the target, the average, the usual range. Bars start at zero; if another axis does not, or is logarithmic, say so on the page.

Outside the exhibit a presented page carries 40 to 120 Chinese characters (25 to 70 English words), an operating review up to twice that, a page people read alone 190 to 260 (100 to 140 words). At about a page a minute, `say` runs to 180 to 220 Chinese characters (110 to 140 words).

Choose the form from the question, and change it when the question changes. A deck that uses one form throughout has looked at its material from one side.

| The question | Forms |
| :--- | :--- |
| How did it change? | line · two-point slope · heat strip for many years |
| Is that more than the usual wobble? | the series against its average and normal range |
| What moved the total? | bridge |
| Who is highest, who is the exception? | sorted bars · heat table for many units and many measures |
| Which of many measures need attention? | one table: value, target, direction, small trend line |
| How is it spread, how sure are we? | dots, histogram, ridgelines · band or interval |
| Do two things go together? | scatter with one fit per group |
| Could it be something else? What does a setting cost? | the same panel two or three times with one thing changed |
| Is it the same everywhere? | small multiples on one scale · map |
| How does it work? | one diagram built up step by step · cross-section · timeline drawn to scale |

`beatdeck-figures.js` draws the common ones (`plot`, `ranking`, `bridge`) with readable labels; write the rest as SVG or canvas.

## 3. The same thing stays the same thing

- A thing keeps its colour, its name, its unit and its order through the whole deck.
- **Keep the axes and add one thing per click.** Pages that share a `plot` share its scales: give the axes and each series its own text key, and only the new series moves. One exhibit may hold the page for up to eight clicks while it grows.
- **Data points can be actors.** Up to about 500 of them travel from chart to chart, so the audience sees that the bars on this page are the dots of the last one. Draw larger data to a canvas inside one actor. The cover can already be the material: every observation in one picture, next to the title.
- When a process happens in time, let it run on the page to scale, with a clock.

## 4. Climb

Each main claim takes several pages, and each page answers the question the last one raised: what happened → how do we know → what drives it → where does it not hold → what follows. After every page of the outline, write down what a sceptical expert would say next. If that question has no page, the deck stops too early.

Write all the headlines first and read them in a row: they make the argument on their own, each following the last with *so*, *but*, *because* or *except*. In the outline, give every page: the finding, the exhibit's form and the columns it is drawn from, the remark on it, the source, and the question it leaves.

## 5. Four kinds

**Research talk or report.** Question and why it matters → data and method on one page (sample, measure, what was left out) → the main figure, built up, with every observation on it → what is inside it (groups, places, periods) → the strongest rival explanation: what each side predicts, and the comparison that decides, on shared axes → the main result again from a second source or method → how sure, and what it does not show → what it changes.

**Lecture.**
- Open on a puzzle with real numbers in it that the students would get wrong. The last pages answer it with numbers worked out on the way.
- Then the whole mechanism in one diagram of three to six numbered steps. Later pages say which step they are on, and the diagram comes back at the end with the real values filled in.
- Carry one example, with the same numbers, from the first step to the last. Let one picture grow over four to eight pages in a row: place, scale and colours stay, each click adds one part, the new part is strong and the rest recedes. Its arithmetic stands beside it, so a student with a calculator can follow.
- After a step on the diagram, show the same step in real records. A "because" needs a measured quantity next to the result.
- Each page teaches something on its own and may end on the question the next one answers. Stop once on a question that the last picture can answer.
- Draw the cases where it fails on the same chart, with how many and by how much, and say which step is to blame. Mark a simplification on the page that makes it.

**Operating review.**
- First the verdict: how many measures met their target, how many missed, by what rule, and the worst one with its number.
- Then one table of every measure: actual, target, met or missed and, in a column of its own, better or worse than last year, with a small trend line. A measure can meet its target and still be sliding.
- Detail pages only for what missed, what is sliding and what looks good for the wrong reason, in the order of the table and with one skeleton: actual against target, the trend with its target line, the gap taken apart into causes that add up to it (in money or counts, one-off events on their own), what to do about it.
- After an average, its spread: every unit ranked, the ones to act on named.
- Compare like with like: the same units, days, season and definition. Where a definition changed, break the line.
- Last the decisions: options with their effect in money, cost, risk, owner, date, and the number to check next time.

People will check your numbers against theirs, so say how each one is defined.

**Report to read.** Nobody is there to explain, so the page does.
- Right after the cover, the whole answer on one page that could be forwarded alone: four to eight findings in full sentences, each with a number and a link to its page. Then a contents page (`id: 'contents'` fills itself from the spine; `data-goto="<id>"` makes any text a link).
- Before the first finding, where the data come from, what is missing (in numbers), and what therefore cannot be concluded.
- On every page three to five sentences say what the picture cannot: the definition, the cause, the exception. Explain a measure where it first appears: what it counts and what it does not.
- Close with what is still unknown, two or three predictions a reader can check later, the method and the sources.
- `say` stays empty; export a PDF as well.

## 6. Check it

- **Every number again.** Recompute what stands on the pages from the raw files with fresh code, and compare one by one. The same quantity has the same value on every page, and parts add up to their total.
- **Cover the headline and read the exhibit.** Would you write the same headline, as strongly? If not, one of them is wrong.
- **The three hardest questions** this audience will ask each have a page, a line on a page, or an honest "we do not know".
- **From the back of the room, or at half size:** can the labels be read, and does the eye land on the mark that proves the point?
- **Motion:** record the whole deck once with `realtime.mjs`; open the sheets it warns about and the changes where data travels.
