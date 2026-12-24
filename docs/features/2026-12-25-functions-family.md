# 25 Dec 2026 · Functions: four student quizzes, two worksheet creators, and moving graphs in the Revision Generator

MA5-FNC-P-01 (Path). Phase 4, the last of the FUNCTIONS series, built on its three teaching tools: One In, One Out, Move the Graph and Which Side? Project doc: `claude/functions-family-quiz-worksheet.md`. Plan: `claude/functions-series-plan.md`. With it the outcome is complete: all 11 of NESA's dot points are taught and practised.

## Where things are
- **Quizzes:** `online-quizzes/stage-5/algebra/functions/{one-in-one-out,moving-graphs,regions,mixed}.html`, with `fnq/quiz-<scope>.js` (scopes `io`, `mg`, `rs`, `mix`) and `fnq/quiz.css`. Registry ids `functions-<slug>-quiz`; saved as `functions-<slug>-student-quiz`.
- **Worksheets:** `worksheet-creators/stage-5/algebra/functions-domain-and-range.html` and `moving-graphs-and-regions.html` (MAP `fdr`, `mgr`).
- **Build:** `python3 tools/functions-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . functions-domain-and-range moving-graphs-and-regions` from the repo root. Never edit a built page or `_fdr_core.js` / `_mgr_core.js`.
  - `engines.py` cuts the engines of the three tools (`ENG.io`, `ENG.mg`, `ENG.wd`); the grapher's maths goes in once, as `GRM`.
  - The card, the marking and the model are the linear family's parts (`tools/linear-quiz/parts/`), changed only where `PATCH` in `build.py` says so; the form (a choice and its reason) is the non-linear family's.
  - Our own parts: `g0_head`, `g1_base` (graphs and regions on a grid), `g2_answers` (the new kinds of answer), `q_io`, `q_mg`, `q_rs`, `q_mx` (questions), `z_plans`, `z_names`; `ws/fcom.js`, `ws/fdr.js`, `ws/mgr.js`, `ws/paper.css`, `ws/page.py`.
- **Revision Generator:** `question-banks/stage-5/functions-graphs/index.js` has 7 new types, all under `domain-range`: `move-a-point`, `describe-transformation`, `which-moved-graph` (Basic), `rule-from-moved-graph`, `sketch-moved-graph`, `equation-after-move`, `domain-range-after-move` (Expected). Before this none of its 12 types was about dot point 10. The whole-topic quiz has them (`s5-map.js`, `s5.js`; the sketch is for paper only) and so does the whole-topic worksheet (`stage5.py`, rebuilt). `assessment/exam-builder/tools/stage5.mjs` works each answer out again from the words of the question.

## New kinds of answer (`parts/g2_answers.js`)
- **pad**, something to move on a grid: a graph dragged to its new place (`slideQ`), the ends of a domain or a range with in, out or goes on (`setQ`), a region drawn from two points, solid or dashed, and a side to shade (`regionQ`), a vertical line for the vertical line test (`vlineQ`). Drag, tap or arrow keys; "Start again" puts it back.
- **arr**, arrows from one set to another: drag, or click one then the other. Any right set of arrows is taken when there are many.
- **eqn**, a rule or an inequality typed any way round: marked by what it means (`y > x + 1` and `x − y < −1` are the same region).

## Two faults found on the way
- **A handle that is dragged by a finger must not be drawn again while it moves.** If the thing under the finger is taken off the page, the browser drops the drag after the first step (`pointercancel`), and only on touch. In `g2_answers.js` the drawing and the handles are two layers: the handles only get a new `transform`. `touchstart` on something that moves is also cancelled, so the page doesn't scroll. **The non-linear quizzes have this fault** (`tools/nonlinear-quiz/parts/f2_answers.js`, the "make a graph" questions): the graph can't be dragged on an iPad.
- **The grapher could not read `2|x|`** ("I can't read that part"), only `2 × |x|`. Fixed in `tools/grapher/src/1-maths.js` (a bar after a number opens a new pair, unless one is open already); the grapher and the three functions tools were built again, and the test has the case.

## Design decisions
- Two inequalities at once is not in NESA's dot point: it is not in the quizzes, and it is a section of the worksheet that is off until ticked and marked "further".
- Regions is drawn by the student from Sweet: at Sweet the edge is there already, so only solid or dashed and the side are left. From Mild the student makes the edge.
- Domain and range are inequalities or "all real x", never interval notation.
- The model beside a question shows other numbers, or stops before the answer: free at Sweet and Mild, on request at Medium, only after checking at Spicy. One exception, on purpose: at Sweet, "what is the biggest number of drinks?" is read off the grid of tested points.
- The first graph is printed, dashed, on every "draw it" question of the worksheet, so students draw the new one over it.
- Two hands-on pages, both off until ticked: Guess my rule (a game for two with one chance to cheat) and Slide a tracing (tracing paper: which rules can paper do, and which can't it?).

## Checks
- 5,760 views in six sizes (1,920 questions, each open, wrong and right): nothing off the page, cut off or on top of something else.
- Every kind answered through the page itself with a mouse, with touch and with the keys: right marked right, wrong marked wrong, then put right.
- About 2,200 questions worked out again in Python from the words on the card; the worksheets' domains, ranges, values and rules worked out again too (that found one wrong range, now fixed).
- Each worksheet section at every level, spacing and scaffold, with 30 asked for: no repeats, nothing past the foot of a page. Black and white keeps the grid under the shading.
- Not tried on a real iPad, phone or interactive whiteboard.
