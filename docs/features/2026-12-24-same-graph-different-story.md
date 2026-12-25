# Same Graph, Different Story — Stage 5 teaching tool, and cards for other faculties (2026-12-24)

Phase 9, the last Core phase, of the **Linear and Non-linear Relationships** series, on the shared kit (`tools/relate/`), which gained `kinds.js` and an optional `onDraw()` hook in `stage.js`.
Project docs: `claude/same-graph-different-story-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-NLI-C-02** `distinguish` (the tool, and the cards), **MA5-LIN-C-02** `gradient-intercept` (`?tab=1&kind=start`), **MA5-NLI-C-01** `connections` (`?tab=2`) and **MA5-RAT-P-01** `variation-problems`, `variation-graphs`, `solve-variation` (`?tab=4`, Path).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/same-graph-different-story.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/same-graph-different-story.html ../../interactive-tools/stage-5/algebra/same-graph-different-story/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/kinds.js` | New in the kit: the five kinds of relationship and the 55 story cards. **Add a story here** and it is in the card sort and on the wall |
| `tools/relate/stage.js` | One line added: it calls `onDraw()` at the end of a draw if the tool has one. The other tools don’t, so their built pages did not change |
| `interactive-tools/stage-5/algebra/same-graph-different-story/index.html` | The built page (never edit it) |
| `…/same-graph-different-story/subject-cards.html` | **Five Relationships**: one A4 page for Science, one for Geography, one blank for any faculty. One file, edited directly; each subject is a block in `SUBJECTS` |

localStorage `mmt.sameGraph.v1` (settings only). `?tab=1..5`, `&kind=`, `&lvl=a|b|c` and `&view=mine` hold for one visit. Test hook `window.__SGD__`. No Firebase.

## The idea

A relationship is named by **what stays the same**:

| Name on screen | What stays the same | Equation |
|---|---|---|
| For every | y ÷ x | y = mx |
| A start and a step | the step | y = c + mx |
| Growing steps | the change in the step | y = kx² |
| Multiply | the multiplier | y = c × aˣ |
| Share (Path) | x × y | y = k ÷ x |

The same five turn up in every subject. The graph is the same; the words and the units are not.

## The tabs (keys 1 to 5)

1. **Same graph.** One graph, no labels. *What could it be about?* The class’s own stories go on the board first. Then three from different subjects (a taxi, a seedling, a novel), and the graph never moves. Read one point. What does the step mean here, with its unit? Only the dots, or join them? Which new story does **not** have this graph? Explore: change the start or the step, and all three stories change together.
2. **Same story.** One story, two or three graphs: a candle, a falling ball, a garden bed with a fixed fence, a cube that grows. The class picks each shape before it is drawn. What people see (the picture) and what is measured are different things.
3. **Sort them.** Story cards go to the group where the same thing stays the same: drag, click or keyboard. The first numbers and a small graph are there when they are needed. A wrong group gets the check worked with the card’s own numbers. “For every” dropped in “the step” is **true, and there is more**. Your own card: type a story and four numbers, and the tool works out its kind.
4. **Variation** (Path; it was called Share until 25 Dec). Three kinds of question. *Share it*: rectangles with the same area along the curve. What is the same? Double one: what happens to the other? Does it ever touch the axis? The equation and its name. *Direct, inverse or neither?* (new, `?tab=4&kind=test`): ten stories with four pairs each. Double one, then test every pair with y ÷ x and x × y; a candle burning down goes down and is neither. *Find k, then use it*: twelve stories (`T4W`), up from four. The quizzes and the worksheet for this tab are in `docs/features/2026-12-25-variation-family.md`.
5. **The wall.** 35 stories, 7 subjects by 5 kinds, or 20 of the tools on this site. Cover the headings to use it as a quiz. Links to the pages to print.

**Three levels**, on the question card and in Settings. **Getting started**: three groups (the step, growing steps, multiply), the numbers on every card, straight-line graphs. **Core**: four groups, numbers when asked for, curves too, the odd one out. **Going further**: all five groups, which quantity goes along the bottom, the cube, direct or inverse.

## Wrong answers, and what each one means

The point read the wrong way round · how much has gone, not how much is left · the start left out · the total for the rate · a slope drawn the way the thing looks (a fence that gets longer) · steady for speeding up · the biggest area at the end · x + y or x − y for x × y · twice as much for half as much · the curve reaches 0 in the end · y = kx for y = k ÷ x · y = k − x.

## The cards for other faculties

Each row: what the subject says, what Maths writes, the graph, and one thing to watch for. *Three questions for both classrooms*: What stays the same? Double one: what happens to the other? What does the number mean, with its unit? *One formula, two relationships*: in V = IR, keep the resistor and it is a For every; keep the battery and it is a Share. The Share row says that it is Path, so not every class has done it.
Only Science and Geography have a page so far, because there are published NSW documents to check them against. The blank page is for asking the others.

## Facts used

- **Science 7–10 (2023)**: NESA’s Advice on numeracy uses Ohm’s law as its Stage 5 Energy example, calls it directly proportional, and reads resistance from the slope of the line (https://curriculum.nsw.edu.au/file/8fd4897c-63e5-4898-b3dd-1ef667d3d31a/science-7-10-2023-advice-on-numeracy.docx). The Data Book has V = IR, λ = v ÷ f and acceleration. Half-life is in Reactions; iodine-131’s is about 8 days (ANSTO).
- **Geography 7–10 (2024)**, taught from 2027: the Department has Stage 5 resources on scale, mapping area and distance, contours and gradient, and population density (Changing places).
- The air is on average about 6.5 °C colder for each kilometre up (Penn State METEO 3); the story uses about 6. An octave doubles the vibrations (A is 110, 220, 440). A ball falls about 5t² metres. Every other number is made up.

## Checked

Playwright, 24 Dec 2026, on the final version. 81 questions at six screen sizes, normal and large text, every step with every answer pressed and four moments in each movement: 54,300 frames, nothing off the board, no two options the same, no card off the board. Five labels touch for a moment on a phone while a picture moves (a falling ball, a train). The last step pushed around at random (25,272 frames, the same sizes): two faults found and fixed, a *Halve it* that ran off the graph and dots below 0.
Every card’s kind and equation worked again in Python from its numbers, and 630 questions made at random: 5,251 checks. Sorting: 201 cards placed, right and wrong, at seven sizes and both text sizes. 241 checks with a real mouse and keyboard: dragging cards and markers, keys, Back in the middle of a move, links, the wall, Settings kept, the grapher, your own graph, garden bed and card with good and bad input.
The subject cards: each prints on one A4 page, every point is on its graph and every row is the kind it says (58 checks). Not tried: a real iPad, a real whiteboard, a real class, or a Science or Geography teacher’s eye.

## Not in it

Cards for PDHPE, Technology, Commerce, Creative Arts, English and History (the stories are in the tool; a page to print waits for each faculty). A quiz or a worksheet: *Which Relationship?* and the variation quiz (MA5-RAT-P-01) already ask for this. Inverse square, and direct variation with x² or √x.
