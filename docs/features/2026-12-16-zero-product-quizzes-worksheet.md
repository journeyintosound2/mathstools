# ZERO PRODUCT — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR

> Dated 2026-12-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Read first: `2026-12-16-zero-product.md` (the teaching tool, Equations series Tool 3).
> Project docs `claude/zero-product-quiz-worksheet.md`, `claude/zero-product-design.md`, `claude/equations-series-plan.md`.

**MA5-EQU-P-01** `monic-quadratic` (Zero Product and Monic, Mixed, the worksheet) and **MA5-EQU-P-02**
`quadratic-methods` (Non-monic, Choose a Method, Mixed, and two worksheet presets). The family is complete: tool,
four quizzes, one worksheet creator. **This was the last build of the Equations series.**

## The quizzes: four pages, one engine, BUILT from the tool
`online-quizzes/stage-5/algebra/zero-product/{zero-product-and-monic,non-monic,choose-a-method,mixed}.html` +
`zpq/quiz.js` + `zpq/quiz.css`, written by **`python3 tools/zero-product-quiz/build.py`** from `parts/` (z1_head,
z2_read, z3_questions, z3b_nm, z3c_cm, z3e_plans, z4_model, z5_marking, z6_card, z7_end), `shell.html`, `base.css` +
`kit-extra.css` (the Keep It True quiz's) + `quiz-extra.css`.

* **The cut.** build.py cuts the tool's engine out of `tools/tool-shell/src/zero-product.html` from the section bar
  `MATHS (` to `THE WORDS, THE CARD, MOTION` (maths, stories and formulas, the steps, the typesetter, the plane, the
  area model, the working), plus the tool CSS between the `@QUIZ-CSS` markers and the "or rows" CSS, and asserts the
  names it uses (makeQ, derive, factorOf, splitOf, formulaAns, bestDoor, STORIES, FORMS, drawArea, renderWork, …) and
  that no quiz name clashes with an engine name. **Change the tool's engine → re-run build.py** (it also rewrites the
  worksheet's core `_zp_core.js`).
* Registry `zero-product-<tid>-quiz` → tool `zero-product-<tid>-student-quiz`, masteryTopic `zero-product-<tid>`;
  tids monic, non-monic, choose-a-method, mixed (the first page's file is `zero-product-and-monic.html`).
  `window.ZPQ.scope` = zp | nm | cm | mix. Mixed takes questions 1–10 from the three plans in turn
  (zp, nm, cm, zp, nm, cm, zp, nm, cm, zp).
* **Levels** (10 questions; the ladder is the model fading AND what the student brings):
  - Zero Product and Monic: **Sweet** solve a product = 0 (two factors, x(x − 7), (x + 1)²), is this x a solution,
    two numbers that multiply and add (the area model's middle pieces), read the answers off a graph, factorise then
    solve · **Mild** factorise (typed, with a live "reads as" preview), the first move, make one side 0, a square
    minus a square, x² = 5x (don't divide by x), the tempting mistake as a choice · **Medium** = a number that isn't 0
    (expand, make one side 0), word problems that check the answer fits (a rectangle, two numbers in a row) ·
    **Spicy** from the answers to the equation, the c that gives one answer, 3x(x − 5) = 0.
  - Non-monic: **Sweet** (2x − 1)(x + 3) = 0 (fraction answers), divide every term first, a × c · **Mild** factorise,
    split the middle, × (−1) for a negative x², a mistake · **Medium** factorise fully (2(x + 3)(x − 1)), make one
    side 0 · **Spicy** working backwards to a non-monic equation.
  - Choose a Method: **Sweet** b² − 4ac and how many answers, which method suits, the formula with whole answers ·
    **Mild** a, b and c from a rearranged equation, the formula and completing the square with exact surds, 2 decimal
    places, no answer · **Medium** non-monic with the formula, a ball thrown up, a path round a lawn,
    x⁴ − 13x² + 36 = 0 · **Spicy** the k that gives one answer, spot the mistake in the formula (forgot −b, divided only the
    root by 2a, 2 instead of 2a).
* **The model** is the tool's own board for THIS question, beside it at Sweet and Mild, behind "Show the model" at
  Medium (recorded `model:n/total`), none at Spicy, with the tool's three views: the area model (when the question has
  one), the graph and the working. It stops before the answer (`stop` "answer" | "before:split|sides" | …): a
  factorising question stops before the middle pieces or the sides, and the graph stays locked when it would show the
  answer. A wrong first answer plays it to the end. ANSK = b1, ans, none, root, fit are never shown before checking.
* **Answers.** Every answer in one box with an or / ± / √ / "No answer" keypad (any order; `3 or −5`, `1 ± √11`,
  `2/5`); a factorised form (`fx`) or an equation = 0 (`eqf`) with a live preview (`readPoly`: equal but not
  factorised, not fully factorised, or left with fractions is a free nudge); two numbers that multiply and add (`pr`);
  a, b and c (`abc`, accepts all three negated); yes/no; choices. Exact where asked, 2 decimal places where asked.
  Slips with their own message: a bracket set equal to the number that isn't 0, a sign slip, forgetting to divide by
  the number in front of x, only one answer, dividing by x, the sign of −b, dividing only part of the top by 2a.
* Payload: types[] object shape (zp-*, nm-*, cm-* categories) + `level:`, `scope:`, `model:` facets. No typed answer
  is saved. Test hook `window.__ZPQ__`.

## The worksheet creator
`worksheet-creators/stage-5/algebra/zero-product.html`, on the worksheet frame: `tools/worksheet-frame/src/zero-product.html`
+ `src/_zp_core.js` (MAP `'zero-product'`, core `zp`). **`_zp_core.js` is GENERATED by the quiz build.py**: a small
head, the tool's engine (from `MATHS (` to `MATHS ON THE BOARD`) and `tools/zero-product-quiz/ws_paper.js` (the
makers, the key's working `kWork`, the grid in mm `gridW`). Rebuild: `python3 tools/zero-product-quiz/build.py &&
python3 tools/worksheet-frame/rebuild.py . zero-product`.

* Sections: **A** the area model's grid (find the middle pieces and the sides; non-monic from Medium) · **B** a product
  is 0 · **C** factorise, then solve (Spicy: every other one factorise fully) · **D** make one side 0 (Medium and Spicy
  also = a number that isn't 0) · **E** non-monic · **F** the quick test b² − 4ac (circle two / one / no answer) ·
  **G** the formula and completing the square (exact, 2 d.p.) · **H** word problems · **I** spot the mistake ·
  **J** work backwards · **K** reducible to a quadratic (off) · **L** fluency (off).
* Answer space faded by level (frames at Sweet and Mild: "Divide every term by □", "Multiply to …, add to …: □ and □",
  the formula frame, (x □)² = □; lines at Medium and Spicy), or always frames, or lines only. Worked example on
  page 1: x² + 2x − 15 = 0 on the grid. The key fills the grid, sets out the tool's working and checks each answer.
* Presets: `?types=A,E&levels=medium,spicy` (non-monic, folds into the tool's `?tab=3`) and
  `?types=F,G,K&levels=mild,medium,spicy` (choose a method, `?tab=4`). Test hook `window.__WS__`.

## Fixed in the teaching tool on the way (tool, quiz and worksheet all share these)
* **A trap question could let the tempting mistake land on a right answer**: for (x − 2)(x − 4) = 3, x − 2 = 3 gives
  x = 5 and 3 × 1 = 3, so "not 3 ✗" was false. `zpQ("trap")` now refuses any equation where a + k or b + k is a root
  (3,000 generated, none).
* Negatives printed with a hyphen in several step texts ("goes in one corner and -30", "add to -13: -4 and -9",
  "b² − 4ac = -35", "? × ? = -12", "not -9", "√-4"). A module-level `mH` (a real minus) is used throughout; the
  consecutive-numbers story printed "-7 and -6 Or: 6 and 7", now "−7 and −6, or 6 and 7".

## Verified (Playwright and node)
* Quizzes: 4,800 generated items per run (30 papers × 4 levels × 4 pages): text clean (no undefined/NaN, no hyphen as
  a minus), one right MC option and distinct options, the right answer accepted and a wrong one refused, no model step
  showing the answer before checking, no area view without an area model. Every level of every page played right
  through (160 items, 10/10, payload whitelisted, model tag) and with a wrong first answer; ~3,200 slip checks refused
  with their message; no card or page overflow at 1366×768, 1024×768, 1280×720, 1920×1080; no sideways scroll at 390.
* Tool: 540 questions over every tab × kind × method scanned for broken text and hyphen minus signs.
* Worksheet: 10,560 generated questions with every answer substituted back into its equation and the right number of
  answers (b² − 4ac); 90 layouts (levels × spacing × answer space × colour × section sets) with nothing past a page
  footer or card, key mirrors the paper, no answers on student pages; PDF pages = preview; 390 with no sideways scroll.
