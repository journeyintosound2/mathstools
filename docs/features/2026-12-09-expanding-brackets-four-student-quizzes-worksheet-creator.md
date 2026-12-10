# EXPANDING BRACKETS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-09. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-09): EXPANDING BRACKETS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR.** Project doc
`claude/expanding-brackets-quiz-worksheet.md`. MA5-ALG-C-01 idea `distributive` (One bracket quiz and the worksheet also under MA4-ALG-C-01).
* **Quizzes** `online-quizzes/stage-5/algebra/expanding-brackets/{one-bracket,expand-and-simplify,two-brackets,mixed}.html` + `ebq/quiz.js`,
  `ebq/quiz.css`, BUILT by `python3 tools/expanding-brackets-quiz/build.py` from `quiz-src.js` (+ `base.css` = the Algebraic Fractions quiz's,
  `quiz-extra.css`, `shell.html`). **build.py cuts the teaching tool's maths, steps and board out of `tools/tool-shell/src/expanding-brackets.html`**
  by section comments and asserts the `HIDE(kind, s)` hooks (identity in the tool; masks in the quiz): change the tool's engine → re-run it.
  Registry `expanding-brackets-{one-bracket,simplify,two-brackets,mixed}-quiz` → tool `expanding-brackets-<slug>-student-quiz`, masteryTopic
  `expanding-brackets-<slug>`. One engine, `window.EBQ.scope` = one | simplify | two | mix (Mixed = 3 + 3 + 4 of the others at the chosen level).
  * **Only the area model is revealed** (no "working" panel): the tool's board for THIS question, signed pieces, Show me ▸ / ◀, Vary.
    Before checking it stops at the cut and every piece reads "?"; after checking the whole story unlocks (a wrong first answer plays it to the end).
    **Beside the question at Sweet and Mild; on request at Medium and Spicy** ("Show the area model", recorded as `model:n/total` in types[]).
  * Answers: **term boxes at Sweet and Mild** (a coefficient box before each printed pronumeral; ± buttons between terms at Mild, a typed sign
    moves onto its button), **typed from Medium** (`parseEx`, any order; brackets left in, like terms not collected, x2 for x² = free nudges).
  * Kinds (`types[]` object shape): eb-expand, eb-model (fill the grid), **eb-working (fill missing values in a worked solution; never the answer
    line, never both factors of one product)**, eb-value (true for every x), eb-context, eb-back (missing number in a bracket), eb-mistake
    (which is right / what went wrong), eb-extra (Spicy: squares, two pronumerals, three-term brackets, two products subtracted; no model).
    Slips with their own message (`slipsOf`). First check scores; no typed answer saved. Test hook `window.__EBQ__`.
  * A long worked solution puts the question on its own line (`.wSol.split`); a line of maths shrinks to 60% before it may wrap (`fitEqs`).
* **Worksheet** `worksheet-creators/stage-5/algebra/expanding-brackets.html` on the worksheet frame: `tools/worksheet-frame/src/expanding-brackets.html`
  + `src/_eb_core.js` (MAP `'expanding-brackets'`, core `eb`). The core COPIES the quizzes' algebra (`keyOf` … `slipsOf`, `parseEx`, `workLines`)
  and templates: keep them in step. Settings: levels, **The expansions** (one bracket / expand and simplify / binomial products switches; one
  stays on; every mixed section deals the ticked kinds in turn), pronumerals, **answer space** (faded: Sweet an area model to fill, Mild term
  boxes with a circle for each sign, Medium/Spicy lines · area model every level · boxes · lines · answer only), **area model sides** (faded:
  both printed Sweet/Mild, the top to write Medium, both Spicy · always printed). Sections A area model · B one bracket · C expand and simplify ·
  D binomial products · E fill the working · F true for every value (Spicy: a wrong expansion that works for one value) · G work backwards ·
  H spot the mistake · I in context (figures: garden bed, cut-out corner, lawn, deck, path round a pool) · J squares (off) · K two pronumerals
  and three-term brackets (off) · L fluency (off). Grids are SVG in mm (`gridSVG`); the key shades them as the tool does (negative pieces
  hatched). Two grids side by side or a long worked solution span two columns (`spanOf`). Every key chain is an `.eqn`. Test hook `window.__WS__`.
* Verified (Playwright): quizzes 2,400 generated questions (expansion re-derived by evaluating the question, right answers accepted, wrong ones
  and every slip refused with a message, MC one right and distinct), all four pages × four levels played to 10/10 and with a wrong first answer
  at 1366×768, 1024×768 and 390 (no answer on screen before checking, payload keys whitelisted, model tag); worksheet 50 configurations
  (every level set × kinds × answer space × spacing × colour): nothing past a page or card, key mirrors the paper, no answers on student pages,
  3,000+ key equations true (worked solutions, filled boxes and substitutions included), every "mistake" really wrong, PDF pages = preview, 390 wide.
