# SURDS — FIVE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Dated 2026-12-13. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Project docs `claude/surds-quiz-worksheet.md` (this family) and `claude/surds-design.md` (the tool). The tool's notes:
> `2026-12-12-surds-the-square-indices-tool-4.md`, `2026-12-13-surds-the-square-phase-2-multiply-divide-expand.md`.

Indices series, tool 4: **MA5-IND-P-02** (Path), content statements `describe-surds` and `surd-problems`. One picture
runs through the tool, the quizzes and the paper: **√x is the side of a square of area x** (simplify = cut the square
into equal squares; add = lengths end to end; multiply = lengths make an area; rationalise = a pair of √b is a square of
area b; expand = the area model).

## Quizzes
`online-quizzes/stage-5/number/surds/{roots-and-simplify,add-and-subtract,multiply-and-divide,expand,mixed}.html`
+ `suq/quiz.js` + `suq/quiz.css`, **built by `python3 tools/surds-quiz/build.py`** from `tools/surds-quiz/parts/q1…q7`
(+ `base.css` = the Real Numbers quiz's, `quiz-extra.css`, `shell.html`).
* build.py cuts the TOOL's MATHS, "maths as HTML", the step texts (TABS 4 AND 5 … `workFit`) and THE BOARD out of
  `tools/tool-shell/src/surds.html` and asserts the `HIDE("tip:"` / `HIDE("t:"` hooks and the functions it calls.
  **Change the tool's engine → re-run build.py** (then `node tools/build-pwa.mjs`). It keeps an existing generated
  `mmt-links:quiz` menu when it rewrites a page.
* `window.SUQ.scope` = roots | add | mul | exp | mix (Mixed = 2 + 2 + 3 + 3, `MIXP`). Registry `surds-<slug>-quiz` →
  tool `surds-<slug>-student-quiz`, masteryTopic `surds-<slug>`.
* **Exact values** (`parts/q2_values.js`): a value is (Σ c·√m) / d with m square-free, kept in lowest terms, so √8 and
  2√2 are the same value and nothing is ever compared as a decimal. The worksheet copies this block.
* **The model:** the tool's board for THIS question (tab 1 the square, tab 2 cut the square, tab 3 lengths end to end,
  tab 4 lengths make an area / a pair is 1 / on the drawing, tab 5 the area model). Beside the question at Sweet and
  Mild, on request at Medium (gate "Show the model", recorded `model:n/total`), **none at Spicy**. It stops at a limit
  step (`it.stop`) until the question is settled, chosen from a board dump of every kind so the answer is never on the
  board or in the hint early; a wrong first answer plays it to the end. Sweet expansions stop at "Fill each cell" only
  when there is still collecting to do (with nothing to collect, the cells ARE the answer, so it stops at the cut).
* **Answers:** typed in a **maths box** (`makeBox`): `r` (or the √ key, s, \) starts a root, only digits go under it,
  → comes back out; a key row √ + − ← →. A fraction answer has top and bottom boxes (the bottom empty when it isn't a
  fraction). Whole-number answers (√36, between which numbers) are plain boxes. Free nudges: equal but not simplified
  (√12), a whole-number root left (√9), not rationalised, a product not multiplied out, like terms not collected, a
  fraction not in simplest form, the − on the bottom, 3√5 when one root was asked for. Named slips (added under the
  root, multiplied only the top, the middle cells missing, …). First check scores; Next on an unanswered question =
  wrong. Kinds `types[]` `su-*` (root, between, surd, square, exact, simp, entire, compare, add, mul, div, rat, exp,
  psq, dos, mistake, back) + `level:`, `scope:`, `model:`. No typed answer is saved. Test hook `window.__SUQ__`.
* **The ladder (10 a page, `PLANS`):** Roots — Sweet √36, between, surd or not, (√7)², √12, a tilted square ·
  Mild simplify bigger roots, one root (3√5 = √45), finish a simplification, compare, spot the mistake · Medium √98,
  3√5 between, exact lengths, work backwards · Spicy √288, order three, k√5 = √125, how many roots between 7 and 8.
  Add — like surds, simplify first, unlike (√2 + √3 isn't √5) → three terms, some like and some not → whole numbers in
  the mix, perimeters, a negative answer, the missing surd → three or four terms. Multiply — √a × √b, 2√3 × 4√5,
  dividing, rationalising → 1/√2 = √2/2, areas → squares, three roots → a√b/(c√d), work backwards, a triangle. Expand —
  one bracket, two brackets, perfect squares, the difference of two squares → areas, work backwards → two surds in
  each bracket, three terms, find k.

## Worksheet
`worksheet-creators/stage-5/number/surds.html` on the worksheet frame: `tools/worksheet-frame/src/surds.html` +
`src/_su_core.js` (MAP `'surds'`, core `su`; rebuild with `python3 rebuild.py ../.. surds` from `tools/worksheet-frame`).
The core starts with the quizzes' exact values copied verbatim (keep in step), then maths on paper, **radicals drawn in
SVG** (`sv()`: text, a drawn tick and a vinculum, widths from the maths font's digit width — no foreignObject), the
pictures in mm and one maker per section.
* Work switches Roots and simplify / Add and subtract / Multiply, divide and rationalise / Expand (one stays on);
  pictures and boxes faded by level (printed at Sweet and Mild, lines at Medium and Spicy) / always / lines.
* Sections: A square roots (a table: value or between, surd yes/no; the squares printed) · B simplify (the square cut
  k by k; Sweet marks a piece, Mild leaves it to the student; one in three from Mild back to one root) · C add and
  subtract (lengths end to end on a number line, pieces marked at Sweet, a − term hatched and taken from the end) ·
  D multiply (a rectangle to scale, cells for coefficients) · E divide: the missing side · F rationalise (× √b/√b
  printed at Sweet, boxes at Mild) · G expand (the area model, sides labelled) · H perfect squares and the difference of
  two squares (circle the pattern at Sweet/Mild; the key crosses out the cancelling cells) · I spot the mistake (from the
  work ticked) · J exact lengths (Pythagoras, a square of area 50, a rectangle √12 by √27, a (√7 + 2) by (√7 − 2)
  rectangle, which triangles are right-angled) · K fluency (off). Worked example follows the first part ticked.
  URL `?levels=&work=roots,add,mul,exp&types=&key=1`. Test hook `window.__WS__`.

## Also fixed (all eight families built on this quiz frame)
A wrong first answer at **Medium** (model on request) left the model on step 1 instead of playing it to the end: the
next paint saw an item it had never "seen" and restarted it. `settle()` now marks the item seen. Fixed in the sources of
Index Laws, Real Numbers, Special Products, Factorising, Expanding Brackets, Simplifying Algebraic Fractions and Complete
the Square, and their quizzes rebuilt (one line each; the rebuilds were otherwise identical).

## Listings
toolLinks MA5-IND-P-02: the worksheet and the five quizzes after the tool's tab rows. toolFamilies: the six under the
tool, so its Practise menu is its own family (the Indices C stand-ins removed from toolMenus). MMT_MENU_TEXT words for
the six pages. Registry entries (stage 5, topics number); the `?v=` chain bumped registry → resultUtils → quizInsights →
analytics / reports → day-book cloud.js → plan.js (65 pages). Homepage worksheet + five quiz mini cards.

## Verified
Quizzes: 60 papers per scope × level generated and marked (≈ 9,000 items: canonical answer accepted, slips refused, MC
distinct, text against the engine's own `derive`); every page × level played through the UI with real keystrokes in the
maths box to 10/10 and with a wrong first answer every third question (815 checks; 7/10, the model at its end after a
wrong answer); 900 items stepped to the model's limit with the answer never on the board or in the hint; the save payload
(no typed answers); screens at 1366×768, 1024×768, 1920×1080 and 390. The Medium fix checked in all eight families (the old
Real Numbers quiz 0 of 8 models to the end, fixed 8 of 8). Worksheet: 39,600 generated questions checked numerically
(every value against its question, squares, brackets positive, right angles); 64 configurations (every level set ×
spacing × scaffold, work subsets, black and white): nothing past a page footer or wider than a card, key mirrors the
paper, no answers on student pages; PDF pages = preview; 390 with no sideways scroll.
