# Deep Decks: Research, Lectures, Reviews and Reports to Read

Read this when the material is data, a mechanism or a set of metrics, when the talk runs past about eight minutes, or when people will read the deck on their own. Where it differs from the other files, this one wins.

Set `META.format`: `"deep"` when someone presents the deck, `"read"` when nobody does. Scaffold with `new-deck.mjs --format deep|read`. `examples/evidence/deck.html` shows the whole approach in seven pages. Besides SKILL.md you need craft-and-direction §0, §1 and §2.9, stage-contract §8, and ai-tells §2 to §6; the rest is about scene decks and drawn characters.

A deep deck is as deep as the work behind it. Most of its quality is decided before the first page is drawn.

## 1. Work the material first

Do this before the spine, with a script kept next to the deck. Never read a number off by eye or from memory.

1. **Know what each number is:** its unit, period, who or what is counted, how it was measured, what is missing, and whether the definition changed on the way. A series that changes its definition halfway is two series.
2. **Draw the chart anyone would draw first, then try to break it.** Split it by group. Compare only what existed in both periods. Use a rate instead of a total. Drop the odd month. Take a longer window. Keep what survives, and keep what flips: that is often the best page in the deck.
3. **Take the change apart.** When a total moved, find the parts that add up to it and how much each one is.
4. **Look for the case that does not fit,** and for the popular explanation the data does not support.
5. **Write down what cannot be concluded,** and why.

Finish with a list of findings, strongest first, each with its number, its evidence and its weak spot. The spine is built from this list. What would change nothing for this audience goes to the appendix or out. Keep the results in one place (`N` in the template) and let every page read its numbers from there.

## 2. The evidence page

One finding per page, with as much evidence as it needs. The parts stand in the same place on every page:

- **Headline:** the finding as a sentence, with its number or direction.
- **Line under it:** what the exhibit shows: measure, unit, period.
- **Exhibit:** a chart, diagram or table filling 60 to 75% of the page. One to three panels; panels meant to be compared share a scale.
- **Reading it:** one to three remarks on the marks themselves, at the point that proves the headline, and beside the exhibit a few sentences on why it happens or what follows.
- **Last line:** source, period, n, and what was left out.

Names stand at the ends of the lines, not in a legend. One strong colour for what the headline is about; the rest recedes. Draw in what the reader should compare with: last year, the target, the average, the usual range. Bars start at zero; if another axis does not, or is logarithmic, say so on the page.

Choose the form from the question, and change it when the question changes. A deck that uses one form throughout has looked at its material from one side.

| The question | Forms |
| :--- | :--- |
| How did it change? | line · two-point slope · heat strip for many years |
| What moved the total? | bridge |
| Who is highest, who is the exception? | sorted bars · heat table for many units and many measures |
| How is it spread, how sure are we? | dots, histogram, ridgelines · band or interval |
| Do two things go together? | scatter with one fit per group |
| Is it the same everywhere? | small multiples on one scale · map |
| How does it work? | one diagram built up step by step · cross-section · timeline drawn to scale |

`beatdeck-figures.js` draws the common ones (`plot`, `ranking`, `bridge`) with readable labels; write the rest as SVG or canvas.

## 3. The same thing stays the same thing

- A thing keeps its colour, its name and its order through the whole deck.
- **Keep the axes and add one thing per click.** Pages that share a `plot` share its scales: give the axes and each series its own text key, and only the new series moves.
- **Data points can be actors.** Up to about 500 of them travel from chart to chart, so the audience sees that the bars on this page are the dots of the last one. Draw larger data to a canvas inside one actor.
- When a process happens in time (a wave, a queue, a season), let it run on the page to scale, with a clock.

## 4. Climb

Each main claim takes several pages, and each page answers the question the last one raised: what happened → how do we know → what drives it → where does it not hold → what follows. After every page of the outline, write down what a sceptical expert would say next. If that question has no page, the deck stops too early.

In the outline, give every page: the finding, the exhibit's form and the columns it is drawn from, the remark on it, the source, and the question it leaves.

## 5. Four kinds

**Research talk or report.** Question and why it matters → data and method on one page (sample, measure, what was left out) → the main figure, built up → what is inside it (groups, places, periods) → what else could explain it, tested → how sure, and what it does not show → what it changes. One page per finding, about one per minute.

**Lecture.** Open on a question the students would get wrong. Carry one example with real numbers from start to end, on one diagram that gains one part per step. Before a surprising step, stop on a page that makes them predict. Put the formula next to the picture it describes, with the example's numbers in it. Show what breaks when a step is left out, and where the explanation stops being true. End on the whole diagram and one problem they can now solve.

**Operating review.** Page 2 is the whole quarter at a glance: every measure with actual, target, last year and status. Then what moved the result (bridge), where it comes from (every unit against every measure), what looks good or bad for the wrong reason (new units, mix, changed definitions, one-off events), and the decisions: options with their effect in money, cost, risk, owner and date. People will check your numbers against theirs, so say how each one is defined.

**Report to read.** Nobody is there to explain, so the page does: headline, exhibit, and three to five sentences that walk through it. The whole answer comes right after the cover, then a contents page (`id: 'contents'` fills itself from the spine; `data-goto="<id>"` makes any text a link). Explain a term where it first appears. Close with the method, the sources and what is still unknown. `say` stays empty; export a PDF as well.

## 6. Check it

- **Every number again.** Recompute what stands on the pages from the raw files with fresh code, and compare one by one.
- **Cover the headline and read the exhibit.** Would you write the same headline? If not, one of them is wrong.
- **The three hardest questions** this audience will ask each have a page, a line on a page, or an honest "we do not know".
- **From the back of the room, or at half size:** can the labels be read, and does the eye land on the mark that proves the point?
