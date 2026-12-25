# 25 Dec 2026 · Logarithms: four student quizzes, two worksheet creators, and 9 new types in the Revision Generator

MA5-LOG-P-01 (Path). Phase 3, the last of the LOGARITHMS series, built on its two teaching tools: What Power? and Add the Steps. Project doc: `claude/logarithms-family-quiz-worksheet.md`. Plan: `claude/logarithms-series-plan.md`. With it the outcome is complete: all 10 of NESA's dot points are taught and practised.

## Where things are
- **Quizzes:** `online-quizzes/stage-5/algebra/logarithms/{what-power,laws,graphs-equations-and-scales,mixed}.html`, with `lgq/quiz-<scope>.js` (scopes `wp`, `lw`, `ge`, `mix`) and `lgq/quiz.css`. Registry ids `logarithms-<slug>-quiz`. `s5-logarithms-quiz` is the whole-topic quiz (`logarithms.html`, next to the folder).
- **Worksheets:** `worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html` and `logarithms-laws-and-equations.html` (MAP `lmg`, `lle`).
- **Build:** `python3 tools/logarithms-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . logarithms-meaning-graphs-and-scales logarithms-laws-and-equations` from the repo root, then `build-links --page` on the two worksheets. Never edit a built page or `_lmg_core.js` / `_lle_core.js`. `LGQ_ONLY=ge` builds one quiz, `LGQ_NOWS=1` leaves the worksheets out.
  - `engines.py` cuts the engines of the two tools and wraps the grapher's `1-maths.js` with `GR.logs(true)`. The card, the marking and the model are the linear family's parts, changed only where `PATCH` in `build.py` says so.
  - Our own parts: `p0_head`, `p1_base`, `p2_answers` (the new kinds of answer), `q_wp` (17 kinds of question), `q_lw` (14), `q_ge` (17), `q_mx` (7, only in Mixed), `z_plans`, `z_names`; `ws/lcom.js`, `ws/lmg.js`, `ws/lle.js`, `ws/paper.css`, `ws/page.py`; `extra.css`.
  - **After a change to `tools/grapher/src/1-maths.js`, `tools/relate/logs.js`, `slide.js` or `lawbook.js`, run this build as well.**
- **Revision Generator:** `question-banks/stage-5/logarithms/index.js` has 9 new types (22 in all): `log-has-a-value`, `log-between-integers`, `exponential-log-points`, `log-results` (Basic), `log-base-below-one`, `log-increasing-decreasing`, `log-base-from-graph`, `log-scales`, `log-equation-with-laws` (Expected). Before this it had nothing on dot points 5 and 10, on estimating, on when a logarithm has no value, or on logₐ aˣ and a to the logₐ x. The whole-topic quiz (`s5-map.js`, `s5.js`) and the whole-topic worksheet (`stage5.py`, rebuilt) have them too. `tools/stage5.mjs` works every answer out again from the words and the graph (`checkLog`).
- **One new mark in the Revision Generator:** `[[sub:0.5]]` prints a base below the line, for a base Unicode can't write. In `renderers/question-renderer.js` and `utils/solution-formatters.js`; `multiple-choice.js` lets it through. `question-renderer.js` has a NUL character in it, so `grep` calls it a binary file and says nothing: use `grep -a`.

## New kinds of answer (`parts/p2_answers.js`)
- **lexp**, a logarithm typed the way the grapher reads it (`log_2(12)`; `loga(x)` for a base of a; letters and p and q). Marked by what it is worth, then by its form. Right but not finished ("that is worth the same, but make it one logarithm") is a free nudge and doesn't count.
- **slot**, numbers tapped into log□ □ = □ or □ to the □ = □.
- **pin**, a mark dragged along a ruler where every step multiplies (also with the arrow keys).

## Design decisions
- Jeff (25 Dec): four quizzes; a paper slide rule to cut out, off until ticked; the Revision Generator's gaps filled.
- **Dot point 7, "a variety of logarithmic results", is Claude's own list**, because NESA's examples haven't been seen: logₐ 1 = 0, logₐ a = 1, logₐ aˣ = x, a to the logₐ x is x, logₐ (1/x) = −logₐ x, logₐ √x = ½ logₐ x. To change it: `RESB` in `parts/q_lw.js`, `logResultsQuestion` in the bank, and the tool.
- The ladder is what has to be noticed, not bigger numbers. Sweet: one idea and its picture. Mild: numbers below 1. Medium: part of a step (log₈ 4), and a law to choose. Spicy: a base below 1, letters, two ideas at once.
- The model beside a question uses other numbers, or stops before the answer: free at Sweet and Mild, on request at Medium, only after checking at Spicy.
- Earthquakes: each 1 in magnitude is 10 times the height of the waves **at the same distance**. The quizzes and worksheets never say "10 times as strong".
- The calculator is there only for questions that need one.
- Left out: natural logarithms, the change of base rule by name, moved logarithm graphs, equations that turn into quadratics.
- **The paper slide rule:** 1 to 10 is exactly 100 mm on both rulers (measured in the printed PDF), the top runs to 10 and the bottom to 50. Students multiply, divide, then measure from 1 to 2, 3, 4 … in mm and find that the distances are 100 log₁₀ of the numbers.

## Found on the way
- The shared marking (`markNum`) expects an answer already rounded when `dp` is set. Four kinds of question stored the exact value, so a correct rounded answer was marked wrong. The click-through test found it; the maths check didn't, because the maths was right.
- A shared list of makers that isn't shuffled quietly drops the last one: Mixed never asked "Halving again and again" until the list was shuffled.
- In `80 × 0.75ᵗ`, day 8 is 8.009 g: "≈ 8.00, so 9 days" looked wrong. The bank now leaves out answers that close.

## Checks
- About 2,300 quiz answers and 2,084 equations in the explanations, worked out again from the words on the card: all right.
- The answer keys of both worksheets worked out again: 19,827 checks, all right.
- Six screen sizes, each question open, wrong and right: nothing off the page, cut off or on top of something else.
- Answered through the page with a mouse, with real touch events and with the keys. What is saved was read back: right scores, the kinds of question, no typed answers.
- Each worksheet section at every level and spacing with 30 asked for (3,674 cards): no repeats, nothing past the foot of a page. Black and white looked at.
- 22 bank types, 60 questions each, every time the harness runs.
- Not tried on a real iPad, phone or interactive whiteboard, with a class, or cut out of real paper.
