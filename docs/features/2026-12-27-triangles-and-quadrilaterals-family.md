# Triangles and Quadrilaterals: four student quizzes and two worksheet creators (27 December 2026)

Phase 4, and the last, of the Stage 4 **Properties of Geometrical Figures** series (MA4-GEO-C-01). The three teaching tools show why; these pages put it to work.

## The pages
- **Student quizzes** `online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/`: `triangles.html`, `quadrilaterals.html`, `find-it-and-say-why.html`, `mixed.html` (the whole outcome, with perimeter, the number plane, ratio, averages and chance), + `tqq/`. Registry `triangles-and-quadrilaterals-<triangles | quadrilaterals | find-it-and-say-why | mixed>-quiz`.
- **Worksheet creators** `worksheet-creators/stage-4/measurement-space/`: `triangles-and-quadrilaterals.html` (17 sections; P is six shapes to cut out, fold and turn) and `angles-and-sides-with-reasons.html` (15 sections).
- **Revision Generator** `geometrical-figures` (18 types to 22): which names fit after two clues, always/sometimes/never, add the marks to a figure (the key draws them), a proof or only an example. The whole-topic quiz has reading the marks, two clues, always/sometimes/never and the proof; the whole-topic worksheet has those and adding the marks.

## Jeff's decisions (27 December)
1. In Find It and Say Why a question is right only when **the size and the reason** are both right. Each part is marked and explained by itself (“Size: … Reason: …”).
2. Reasons are **chosen from a list at every level**, never typed. On paper they are in a bank at Sweet and Mild, and written from Medium.
3. **Isosceles means at least two equal sides**, on every page. A trapezium has at least one pair of parallel sides, and a square is a rectangle and a rhombus. A question that wants one name asks for the most specific one (“the name that says the most”).
4. The MMT-100AU is the only calculator: from Medium, only on questions with something to work out.

## How it is built
`python3 tools/figures-quiz/build.py` from the engines of all three tools (`ENG.wc` Where Can C Go?, `ENG.sq` Is a Square a Rectangle?, `ENG.mb` Must It Be?; `engines.py` cuts them from the tool-shell sources and gives each one `tools/relate/figs.js`), on top of the linear family's parts, with the non-linear family's form. Then `python3 tools/worksheet-frame/rebuild.py . triangles-and-quadrilaterals angles-and-sides-with-reasons` (MAP `taq`, `asr`), then `node tools/build-links.mjs`. `TQQ_ONLY=tr,qu,fd,mix` and `TQQ_NOWS=1` build less.
- `parts/p1_base.js`: figures for a card (`triFig`, `quaFig`, `figP`, `figO`), and exact tests on whole-number dots (`kind3G`, `kind4G`).
- `parts/p2_answers.js`, new kinds of answer: **say** (a box and a reason for every line, one bank), **tap** (click sides, angles or corners), **mark** (put equal, parallel, right-angle and equal-angle marks on a figure; what the marks *say* is tested, so one stroke or two makes no difference), **pull** (pull a corner on dots) and **dots** (choose every place that works). Every place that fits is right, not only one.
- `parts/q_tr.js`, `q_qu.js`, `q_fd.js`, `q_mx.js`: the questions. `z_plans.js`: which ones at each level.
- `ws/gcom.js` sets the new answers out on paper; `ws/taq.js` and `ws/asr.js` are the sections.
- Hook `window.__TQQ__` when `window.__TQQ_DEBUG__` is set.

**Change one of the three tools and re-run this build.** It stops if a part it needs has moved.

## Checked
- The four quizzes: every maker at every level at seven screen sizes, open, wrong and right; played through with a mouse, a finger and the keys; 10 000 random presses; one record saved each, with no typed answers in it.
- Find It and Say Why: over 1 000 angles measured on the drawn figures against their labels, and every written sum worked out again.
- What must be, could be and can't be: every pair and set of clues against quadrilaterals solved by other code, and the Revision Generator's pairs against all 523 072 convex quadrilaterals on a 7 × 7 grid.
- The worksheets: 12 to 14 questions in every section at every level, normal, large print and black and white, with nothing past the edge of a card and no question twice.
- `node assessment/exam-builder/tools/stage4-geometry.mjs`; `tools/whole-topic-worksheets/test.py geometrical-figures`; `tools/quiz-scan` own, bad, same, mc and dom.
