# 25 Dec 2026 · Polynomials: five student quizzes, two worksheet creators, and 14 new types in the Revision Generator

MA5-POL-P-01 (Path). Phase 4, the last of the POLYNOMIALS series, built on its three teaching tools: Any Number for Ten, What's Left Over? and Cross, Touch, Bend. Project doc: `claude/polynomials-family-quiz-worksheet.md`. Plan: `claude/polynomials-series-plan.md`. With it the outcome is complete: all 18 of NESA's dot points are taught and practised.

## Where things are
- **Quizzes:** `online-quizzes/stage-5/algebra/polynomials/{parts-and-operations,division,factors-and-zeroes,polynomial-graphs,mixed}.html`, with `plq/quiz-<scope>.js` (scopes `po`, `dv`, `fz`, `gr`, `mix`) and `plq/quiz.css`. Registry ids `polynomials-<slug>-quiz`; the graphs one is `polynomials-graphs-quiz`. `s5-polynomials-quiz` is the whole-topic quiz (`polynomials.html`, next to the folder).
- **Worksheets:** `worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html` and `polynomials-factors-and-graphs.html` (MAP `pod`, `pfg`).
- **Build:** `python3 tools/polynomials-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . polynomials-operations-and-division polynomials-factors-and-graphs` from the repo root. Never edit a built page or `_pod_core.js` / `_pfg_core.js`. `PLQ_ONLY=gr` builds one quiz, `PLQ_NOWS=1` leaves the worksheets out.
  - `engines.py` cuts the engines of the three tools. The card, the marking and the model are the linear family's parts, changed only where `PATCH` in `build.py` says so.
  - Our own parts: `p0_head`, `p1_base`, `p2_answers` (the new kinds of answer), `q_po`, `q_dv`, `q_fz`, `q_gr`, `q_mx` (questions), `z_plans`, `z_names`; `ws/pcom.js`, `ws/pod.js`, `ws/pfg.js`, `ws/paper.css`, `ws/page.py`; `extra.css`.
  - **After a change to `tools/grapher/src/1-maths.js` or `tools/relate/polygraph.js`, run this build as well.**
- **Revision Generator:** `question-banks/stage-5/polynomials/index.js` has 14 new types (27 in all): `is-it-a-polynomial`, `parts-of-a-division`, `number-of-zeroes`, `zeroes-and-roots`, `root-multiplicity`, `end-behaviour`, `zeroes-after-change`, `which-changed-polynomial` (Basic), `divide-by-ax-b`, `factorise-quartic`, `solve-quartic`, `polynomial-from-touching-graph`, `sketch-by-factorising`, `sketch-changed-polynomial` (Expected). Before this it had nothing on dot points 1, 6, 12, 15 and 18, no quartics, no triple roots and no divisor like 2x − 1. The whole-topic quiz has them (`s5-map.js`, `s5.js`; the sketch of a changed graph is for paper only) and so does the whole-topic worksheet (`stage5.py`, rebuilt). `tools/stage5.mjs` works every answer out again from the words and the graphs of the question (`checkPoly`); nine faults put in on purpose were all caught.

## New kinds of answer (`parts/p2_answers.js`)
- **sk**, a sketch: choose the zeroes on the axis, what the graph does at each one (crosses, touches, bends) and the two ends, and the graph is drawn from the choices. Three marks, one for each feature. If no graph can do all of it (it starts below, crosses twice and ends above), it says so and why, and it isn't marked yet.
- **strip**, + or − for each factor in each part between the zeroes.
- **grid**, the division grid, filled in a cell at a time; from Medium a switch changes it to long division.
- **poly**, a polynomial typed in any order, or in any right factored form where the question asks for factors.
- **list**, zeroes or solutions typed in any order, exact answers with a √ key.
- A quiz can be worth more than ten marks, so the score, the certificate and Finish early all count marks (`earlySubmit.js` takes `unit:"mark"`).

## Design decisions
- Jeff (25 Dec): a sketch is marked feature by feature; the grid at Sweet and Mild, then the student chooses; the open box from A4 is a worksheet page, off until ticked.
- "Zeroes" for P(x), "roots" for the equation P(x) = 0 (dot point 15), "factored form", never "zeros". No synthetic division anywhere.
- The model beside a question uses another polynomial, or stops before the answer: free at Sweet and Mild, on request at Medium, only after checking at Spicy. After a wrong answer it goes to the step that has the answer (`landM`), not to the end.
- A triple zero crosses too: "crosses" at a triple zero is wrong with its own message ("It does cross, but …").
- Mixed joins in area, volume, powers of 11 with (x + 1)³, where two graphs meet, and the discriminant.
- The open box: V = x(21 − 2x)(29.7 − 2x). Groups cut different sizes from 1 to 8 cm, measure, share and plot. The best cut is about 4.0 cm, about 1,130 cm³.

## Found on the way
- **Every whole-topic quiz drew some graphs 2 to 4 times too small.** `topic-quiz/engine.js` fits a picture with `getBBox()`, which ignores the clip, and a steep curve runs far past the plane. The worksheet frame already leaves clipped shapes out; the quiz engine now does the same. 19 question types in 9 Stage 5 quizzes had it (parabolas, exponentials, hyperbolas, cubics, logs, trig graphs).
- **In a Revision Generator bank a fraction with x in it must be `[[algfrac:a:b]]`.** `[[frac:x²:3]]` prints nothing at all. `checkPoly` looks for it in this bank.
- Factored forms in the bank now start with x: x(x − 3)(x + 2), not (x − 3)x(x + 2).
- `polygraph.js`: the name of the second of two close zeroes goes above the axis; Cross, Touch, Bend was built again with it.

## Checks
- Every kind of question in 15 to 20 papers a level: none missing, none broken. 3,917 questions worked out again from the words on the card, in fractions: all right. The answer keys of both worksheets worked out again too: 2,560, all right.
- Six screen sizes, each question open, wrong and right: nothing off the page, cut off or on top of something else after the fixes.
- Answered through the page itself with a mouse, with touch and with the keys: right marked right, wrong marked wrong, then put right.
- Each worksheet section at every level, spacing and scaffold, with 30 asked for: no repeats, nothing past the foot of a page. Black and white looked at.
- 27 bank types, 60 questions each, every time the harness runs; 80 of each new type answered in the whole-topic quiz.
- Not tried on a real iPad, phone or interactive whiteboard, or with a class.
