# Is the skill still better than no skill?

A rule earns its place only if decks made with it beat decks made without the skill at all. Run this before merging a change to `SKILL.md`, `references/`, `templates/` or the lint. Nothing in this folder is loaded by the skill.

1. Take `books.md`, `cups.md` and at least one brief of your own that the change was not written for. For the `deep` and `read` formats a page of notes is not enough: give both sides the same folder of real data with a `brief.md` and notes on what is missing or was measured differently, and keep an answer key out of their sight. First search the skill for each brief's subject and numbers: if an example in the docs covers the same ground, the skill's deck has been handed the answer, and a win proves nothing.
2. For each brief, make two decks in two fresh sessions with the same request and the same list of what they may use, one with the skill and one without. Ask for the whole deck in one go ("you decide, don't ask me"), so nobody's answers steer it.
3. Show both to people who have seen neither (agents help to find faults, but their votes do not settle it), in random order, without saying which is which. Ask which is easier to follow, which looks better and which one they would pick; for a deep deck also which goes deeper, and have somebody recompute the figures on the pages of both.
4. Keep the change only if the skill's deck wins on "easier to follow" and overall. If it loses, find the rule that caused it and change or delete that rule. Do not add another one on top.
5. Write the result down below, losses included.

## Results

### 2026-12-22 · claims on the page, comparisons together, a cover, changing framings

Four briefs (a course report, a club introduction, a pitch, a how-to talk), one deck per arm, three fresh agents judging the page images blind for each brief. **Not passed:** the skill's deck won two briefs and lost two (7 of 12 picks, 6 of 12 on "easier to follow"), and both wins were on briefs whose subject the docs used as an example, so they prove nothing.

- What lost: pages that only set up the next one, a metaphor that had to be explained, and comparisons spread over several pages.
- What changed: the fixed 30–60 characters of narration per beat and the "one spatial metaphor" rule, which had caused them, were replaced. The book-exchange example is gone from the docs. The sign-up funnel is still there, so do not use a funnel as a brief.
- Not compared again yet.

### 2026-12-22 · first version of the deep and read formats

Four folders of data (a century of daily temperatures for a research talk, the records of one earthquake for a lecture, an invented chain of shops for an operating review, prices and trade data for a report to read), one deck per side, three fresh agents judging each pair blind: somebody from the audience, a specialist with the answer key, an information designer. **Narrowly ahead, not good enough:** 7 of 12 picks (research 3 of 3, review 2 of 3, lecture 1 of 3, report 1 of 3). The skill's deck was called deeper by all twelve and easier to follow by none; better looking by four.

- What lost: small type (54px headlines, most text under 30px) and system fonts, both straight from the template; a column of short paragraphs beside every chart, straight from the guide; seventeen pages for twelve minutes; one question spread over five pages; no page where a class does anything; decisions without one figure each that adds up.
- What won: every observation on the page, one change taken apart into two named parts that keep their colours, the rival explanation tested, a table that separates "missed", "met, but look closer" and "met".
- Numbers: 605 and 701 statements recomputed for two pairs. The skill's side had somewhat more mistakes (5 wrong and 15 misleading, against 2 and 13), mostly "together" told as "because", and one quantity with two definitions.
- Unfair to the skill: its builders were not told they could install packages, and the docs did not say where typefaces come from. The other side was told.
- The invented review data and the guide were written by the same author, so that topic is the weakest evidence of the four.
- What changed: the guide was rewritten around "depth is the work behind a page", the template has larger type and makes the typeface a decision, notes stand on the chart, the rest goes to an appendix.

### 2026-12-22 · second version of the deep and read formats

The same four folders. New decks from fresh builders with the skill, who had the same list of what they may use as the other side this time, against the no-skill decks of the first round. Twelve fresh judges, a check against the criteria for each kind of deck, and every figure on the skill's pages recomputed from the raw files. **Passed by agents, not by people.** The agents gave it 10 of 12 picks (research 2 of 3, lecture 2 of 3, review 3 of 3, report 3 of 3), 9 of 12 on "easier to follow", 12 of 12 on "better looking".

- What it cost: "goes deeper" fell from twelve votes to six. All three judges called the research talk and the report less deep than the decks without the skill, mostly because the doubts about the answer had moved to the appendix.
- What still loses: the lecture was harder to follow for all three. Its central mechanism arrived on one page, with two new terms, three traces and a map at once; the other side gave it two plain pages first.
- Criteria, out of 20: research 17 against 16, lecture 15 against 15, review 16 against 12, report 17 against 18.
- Numbers: 1,336 statements checked, 7 wrong and 35 misleading. The decks without the skill had 5 and 27 in 1,231, which is about the same rate. Most of the misleading ones are sentences that say more than their page does: a close that claims "more than half" after a page whose middle value is a half, a total that rests on an assumption named only in the appendix, a rule tested up to one distance and used beyond it.
- All four decks took the same rounded typeface, on four different subjects. The guide now says which face suits what. Not compared again yet.
- The builders found four faults in the engine and worked around them; they are fixed since.

- **The people it was made for called the two sides about the same.** They paged through the same decks on a blind page, so by step 4 this version has not passed. Agents who study page images page by page see differences that a person clicking through does not.
- Why they look alike: both sides come from the same model and the same prepared folder of data, and both are a headline over a still chart. In the four decks made with the skill, about ten of 77 pages move on their own. In all eight decks there is nothing the audience can operate, and the skill never mentions that a page could be.

The guide has now been written looking at these four topics. A win on them shows that the faults are gone, not that it holds on a new one.

### 2026-12-23 · a deck its maker called superb, next to the version made before it

Not a blind test: one deck, two versions, made for the same room from the same data, photographs and brand, both on this runtime. The first was made with an earlier version of this skill; its maker asked for the look to be thought out again from scratch. The second had read this skill too and used its runtime and tools, but found its look in a way the skill did not describe; its maker called it superb. It also had much more time, several rounds of its maker's remarks and fresh reviewers, so the way of working is not the only cause.

- Per page, first against second: 166 characters against 78, 16 numbers against 6, smallest type 16px against 28px.
- **Lint had it backwards.** The first version passed without a warning, the second had one error and four warnings, most of them false. The error and the headline-edge warning are fixed, and `number-crowd` now reports the first version (11 of 16 pages) and not the second.
- What the second did that the skill did not ask for: it opened the originals and the maker's earlier remarks before drawing, asked no question about the look, named three things and what each stands for, drew them from the real records, and tested the order of the story on fresh readers. It did that last one late and had to move seven pages.
- What changed: craft-and-direction §1 starts with finding those things, the asking is down to one message, how much a page holds is decided for each deck from how its audience meets it, `say` is taken from a recording of the speaker. The amounts measured above belong to that one deck; for an hour the guide gave them as a rule for every talk, which would have pressed every other deck into its shape. The guide describes how the pictures were found and not what they look like, so that decks do not start to resemble that one.
- Not compared with the no-skill side since.

### 2026-12-23 · a dense deck with the new way of finding pictures

A trial, not a comparison with the no-skill side: the operating review once more, one fresh builder, next to the deck an earlier version of the skill made from the same folder. 37 minutes, 15 pages and 7 of appendix.

- **The amount on a page followed the room.** 297 characters and 27 numbers a page for people who came to compare, against 78 and 6 in the deck the new rules were learned from. Its things, colours and typefaces have nothing in common with that deck either.
- It chose one thing, an order slip (its length is what was sold, the black tail what is left), and used it for one order, one shop and the whole company. It carries five of the fifteen pages; the others are ordinary charts.
- 126 figures recomputed from the raw files, the two price sliders included: none differs. The projections for the coming year were not checked.
- Three pages can be operated. The builder itself called the third the weakest and said that the rule had pushed it there.
- **What still looks alike is the page itself.** Put next to decks on three other subjects, every page has the same skeleton: a small question at the top left, the headline under it, a grey line, one chart, a source line and a page number, with a full-colour page now and then. That comes from templates/evidence.html and the list in deep-decks §3, not from the subjects. Not changed yet.
- Fixed since: "undefined" on a page is an error everywhere and not only behind a control, the appendix is counted by itself, and the guides say what to do with a fact nobody can supply.

### 2026-12-23 · the same review again, with titles that name the page and no given layout

The deck maker asked for two things: titles that say what a page holds instead of one-sentence verdicts, and pages that do not all share one frame. Same folder and same request as the trial above, one fresh builder, not told what was being looked at. 38 minutes, 15 pages and 6 of appendix.

- **Titles.** All 15 are headings (「每天外送單數與尖峰等候時間」). In the two earlier decks on this folder 21 and 16 of 22 were sentences or verdicts. The findings stand beside the pictures. The builder noted that keeping the two apart made each page easier to write.
- **Layout.** In both earlier decks all 14 pages after the cover had the title in one place; here it stands on the left, on the right, at the top or under the picture, depending on the page. The builder wrote that without the rule it would have put them all at the top left.
- 86 figures and the daypart and member shares recomputed from the raw files: none differs. The four live pages were operated in the handed-over file. The projections for the coming quarters were not checked.
- Weak spots: the page on two orders leaves its lower third empty, the small red line on the yellow cover is hard to read, and the shop picker looks much like the earlier one.
- One run on one subject. Whether people like it better is for them to say.

### 2026-12-24 · a fifth kind, the report that recommends something

Not compared with anything yet. The deck maker found the professional decks not professional enough, and pointed to report decks that students had presented: a stock, an industry, a raw material, an investment contest.

- What those decks have and the guide did not ask for: the recommendation and its number right after the cover, two or three pieces of evidence for one conclusion on a page, the candidates in one table, the calculation shown, three cases, risks with a figure to watch, estimated years marked in every table.
- What was not taken over: small and crowded type, charts pasted in as pictures, a coloured band of section names on every page, bold and red wherever something matters.
- What changed: deep-decks §6 has the new kind, the chart kit has tables, ratings, stacked columns, forecasts and schedules, and `examples/foundry-report/` was made with them. Its figures were worked out twice, with separate code. They come from search results about published reports, not from the original files.
- That example covers chip foundries, so do not use them as a brief.
