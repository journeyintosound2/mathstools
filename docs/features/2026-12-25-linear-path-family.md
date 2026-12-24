# Linear Path: five student quizzes and three worksheet creators (2026-12-25)

Phase 13 of the **Linear and Non-linear Relationships** series, and the end of its Path part: four teaching tools (*One Triangle, Three Questions* tab 4,
*Any Point, Any Form*, *Is It Really?*, *Slide, Flip, Turn*), five quizzes and three worksheet creators cover **MA5-LIN-P-01** (Linear Relationships C, Path):
`midpoint-gradient-formulas`, `distance-formula`, `forms-of-a-line`, `coordinate-problems`, `symmetry`, `transformations`.
Project docs: `claude/linear-path-family-quiz-worksheet.md`, `claude/linear-path-plan.md`.

Jeff's decisions (25 Dec 2026):

1. **Moves and Symmetry**: students drag the whole shape to where it lands at Sweet and Mild, and give only the coordinates of P′ from Medium.
2. **Any Form**: any equation of the right line is accepted, with a free nudge if it isn't in the form asked for.
3. The squares opening of *Slide, Flip, Turn* (`?tab=1&stage=3`) is also listed for Stage 2 (**MA2-2DS-02** `transform`). A listing only.

## Where it lives

| File | What it is |
|---|---|
| `tools/linear-path-quiz/build.py` | Builds the five quizzes, the three worksheets' banks AND their page sources |
| `tools/linear-path-quiz/engines.py` | Cuts the four tools' engines out of `tools/tool-shell/src/` and `tools/relate/` (`ENG.ot`, `ENG.af`, `ENG.ir`, `ENG.sf`) |
| `tools/linear-path-quiz/parts/` | `p0` the head · `p1` points, formulas and pictures · `p2` the new kinds of answer · `q_fp q_fm q_sp q_ms q_mx` the questions · `z_plans`, `z_names` the papers and the words |
| `tools/linear-path-quiz/ws/` | `pcom.js` grids in mm, tables, boxes, rings · `eol.js`, `sop.js`, `mas.js` the sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/algebra/linear-path/` | Built: five pages + `lpq/` |
| `worksheet-creators/stage-5/algebra/{equations-of-lines,shapes-on-the-plane,moves-and-symmetry}.html` | Built: the worksheet creators |

The card, the marking and the paper kit are the linear family's (`tools/linear-quiz/`); a choice and its reason is the non-linear family's; the grid with
something to move on it is the functions family's. `build.py` changes the few lines in `PATCH`, each checked.

**A change to one of the four tools, to `tools/relate/` or to those kits means**: `python3 tools/linear-path-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . equations-of-lines`, `. shapes-on-the-plane` and `. moves-and-symmetry`, from the repo root, then
`node tools/build-links.mjs --page` for the pages. `LPQ_ONLY=fp,ms` builds only those quizzes, `LPQ_ONLY=none` only the worksheet banks.

Registry ids `linear-path-{formulas,any-form,shapes-and-proofs,moves-and-symmetry,mixed}-quiz`; saved names `…-student-quiz`; masteryTopic the same
without `-quiz`. Hooks `window.__LPQ__`, `window.__WS__`.

## The quizzes

Ten questions a level; the first check scores. The teaching tool's own board for THIS question is beside it at Sweet and Mild, its steps are on request at
Medium (recorded as `model:n/total`), and come only after checking at Spicy. No typed answer is saved.

- **Formulas on the Plane**: which formula, put the numbers in, use it (exact lengths with √), where each formula comes from, the other end, find an unknown.
- **Equations of Lines: Any Form**: one photo and no start (a candle, a taxi), point–gradient form, through two points, read a form, change the form, both
  intercepts, draw the line from any form (drag or click), the same line in other coats, stories.
- **Shapes and Proofs on the Plane**: parallel, perpendicular or neither and why, a line through a point, what is it really, a reason for every line, the fewest
  checks that prove it (any set that does is right), the fourth corner, points in line, the perpendicular bisector, find k.
- **Moves and Symmetry**: drag the flag, P′, the rule, name the move, where did it start, two moves in one, does the order matter, drag a mirror until the shape
  folds, the order of rotational symmetry, symmetry of graphs, why perpendicular gradients multiply to −1.
- **Mixed**: all four, and questions that need two ideas: which idea settles it, a line that is moved, a circle on its diameter, an area from exact lengths, find
  the mirror.

Answers are read, not matched as text: a line in any form (`y − 3 = 2(x + 1)`, `2x − y + 5 = 0`, `y = 2x + 5`), `4√5` or `√80`, `5/3`, `(−2, 1.5)`.
A pad can be dragged with a finger; the page doesn't scroll while something is being dragged.

## The worksheet creators

Sweet to Spicy, with an answer key that draws the answer and gives the reason. A section never prints the same question twice.

- **Equations of Lines** A–M: one photo, from any point, through two points, read it, one line in three forms, where does it cross, draw it from any form, the same
  line or not, parallel, perpendicular or neither, through a point, find k, spot the mistake, fluency.
- **Shapes on the Plane** A–M: three questions, where the formulas come from, what sort of triangle, is it really, finish the proof, plan a proof, is it enough,
  the missing corner, in line or not, equally far, join the midpoints, spot the mistake, fluency.
- **Moves and Symmetry** A–N: slide it, flip it, turn it, one point and every rule, which move was it, where did it start, two moves and one move, fold it and turn it,
  which moves leave it the same, finish the graph, does the order matter, **a flag on an arm** (hands-on: cut out, printed at the grid's own scale), spot the mistake,
  fluency.

## The whole-topic quiz and worksheet

The Revision Generator's Linear Relationships C bank gained five types, so the whole-topic quiz and worksheet ask what they didn't: `graph-any-form`,
`both-intercepts` (Basic and Expected), `compare-lines-any-form`, `line-from-a-line` (Expected), `graph-symmetry` (Basic and Expected). They are mapped in
`tools/whole-topic-worksheets/stage5.py` and `online-quizzes/stage-5/topic-quiz/s5-map.js`; `s5.js` has the wording for the two that aren't typed.
`stage5.py` needs the path to the site: `python3 stage5.py <repo root>`.

## Fixed on the way

- **Is It Really?** said "It looks like a rectangle" of shapes whose corners were up to 56° out: a multiplier was chosen twice, once for each coordinate, so
  the sides weren't square to begin with. Near misses are now near (`nearQ` in the tool's source): corners within 12° of a right angle, opposite angles of a
  parallelogram within 14° of each other, a kite's pairs of sides within 22%. The quizzes and the worksheet take their shapes from the same maker.

## Not in it

- A proof is chosen or written on paper line by line; nobody marks a written proof on screen.
- Reflections in a line other than an axis appear only as an extra: the result of two moves (worksheet section G, Spicy) and the mirror in the Mixed quiz.
- English only.
