# SPECIAL PRODUCTS — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, very last): SPECIAL PRODUCTS — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
Project doc `claude/special-products-quiz-worksheet.md`. The tool's Tools menu now links the Worksheet Creator and the three quizzes
(no greyed rows left). MA5-ALG-P-02 idea `special-products`: toolLinks rows after the tool's, a `MMT_TOOL_FAMILIES` entry folding all
four into the tool's row, homepage mini cards (worksheet after Factorising's, quizzes after Factorising: Mixed). Registry
`special-products-{perfect-squares,difference-of-two-squares,mixed}-quiz` → tool `special-products-<slug>-student-quiz`, masteryTopic
`special-products-<slug>` (the `?v=` chain was bumped right through: registry → resultUtils → quizInsights → analytics/reports →
day-book cloud.js → plan.js; toolLinks/toolFamilies in resources, teacher portal, Day Book).
* **Quizzes** `online-quizzes/stage-5/algebra/special-products/{perfect-squares,difference-of-two-squares,mixed}.html` + `spq/quiz.js` +
  `spq/quiz.css`, all three BUILT by `python3 tools/special-products-quiz/build.py` from `quiz-src.js` + `base.css` + `quiz-extra.css` +
  `shell.html`. **build.py cuts the teaching tool's engine out of `tools/tool-shell/src/special-products.html`** (the TYPE, STEPS,
  LENGTHS and SPRITES sections) and asserts two hooks in the tool: `HIDE("t:"…)` / `HIDE("tip:"…)` in `stepText` and the `LAB` labels in
  `buildTL` (a no-op in the tool; in the quiz they mask the answer until the question is settled). **Change the tool's engine → re-run it.**
  Shells set `window.SPQ = {scope: ps|dos|mix, tool, title, short, mastery}`. 10 questions a level.
  - **What the student keeps:** Sweet = the tool's picture beside the question (proof steps to the point before the answer) and the
    pattern to fill (`(□ + □)² = □ + □ + □` boxes); Mild = the picture, a and b typed with a ± button; Medium/Spicy = typed expressions,
    the picture on request (recorded as `model:n/m`). Ladder per page: Sweet (x + 3)², 103², 49 × 51, find a and b, test the tempting
    x² + 9 with a number · Mild (2x + 3)², (7 − x)², 98², 61² − 39², the working with gaps, spot the mistake, the missing term · Medium two
    pronumerals, 1003², which pattern, a common factor first, a square garden or rug · Spicy (x² + 3)², x⁴ − 16 fully, (x + 1)² − 9,
    2026² − 2024², working backwards, the identities with numbers (a² + b² and ab → (a + b)²).
  - **Marking:** typed algebra is PARSED and compared as polynomials; equal but not expanded / not collected / not a product / not FULLY
    factorised is a FREE nudge, as is a sign typed into a box whose sign is printed. Named slips get their own message (a² + b², the
    middle term halved or doubled, −b², a² − b² for a perfect square, the sign of the middle term…). Only the first check scores; Next on
    an unanswered question = wrong. **No pronumeral side may be 1** where the picture is shown (a cell would equal a side and give the
    answer away): `G_.kx(id, khi, bhi, blo)` takes a lower bound for b.
  - types[] object shape `sp-expand|factor|ab|working|number|value|which|mistake|missing|back|apply|cf|context|extra` + `level:x`,
    `scope:x`, `model:n/m`. No typed answer saved. Hook `window.__SPQ__`; `window.__SPQ_DEBUG__ = 1` logs a generator that throws.
* **Worksheet** `worksheet-creators/stage-5/algebra/special-products.html` on the worksheet kit: `tools/worksheet-frame/src/special-products.html`
  + `src/_sp_core.js` (MAP `'special-products'` → core `sp` in `rebuild.py`); edit them, then
  `python3 tools/worksheet-frame/rebuild.py . special-products`. **`_sp_core.js` COPIES the tool's engine** (nfmt, SUP, TERMS, the three
  special products, `classify` / `spotFromP`): change the tool's → re-copy. Sections A The area model (labelled at Sweet/Mild, the student
  labels it at Medium, the proof with a and b at Spicy) · B Expand · C In your head (the same picture with numbers) · D Factorise ·
  E Which is it? (special products and near misses, one per row, no repeated numbers) · F Fill the working · G True for every value
  ((x + 4)² = x² + 16 only at x = 0) · H Missing terms (Spicy: both values of k, completing the square) · I Spot the mistake ·
  J Using the identities · K A common factor first · L In context (lawn, card, tile, Spicy frame) · M Powers, two brackets, two
  pronumerals (off) · N Fluency (off). Patterns to tick (PP, PM, DOS; one always on), letters, answer space faded/frame/a-and-b/lines/
  answer only, pictures faded/all, the patterns strip and a both-ways worked example on page 1 (ONE `.p1` wrapper: the frame measures
  the example's first element only). Gaps are ruled lines, never boxes. Maths in a flex row is wrapped in `M()` (`white-space:pre`),
  or the spaces round + and − are lost. Spicy power pairs are coprime (no hidden common factor). Hook `window.__WS__`.
* Verified (Playwright): quizzes 3,600 + 2,400 generated items (every answer accepted by its own marker, every named slip refused, no
  pronumeral side of 1 under a picture in 1,800 papers), every page × level played right through and with wrong first answers (24 runs, payload
  checked, no answer on screen before marking), 1024×768 and 390. Worksheet 11,500+ printed equations re-evaluated true, 4,264 cards,
  480 spot-the-pattern items re-classified, 30 layouts (5 level sets × 3 densities × key) with nothing past a page or card, PDF pages =
  preview, 390 with no sideways scroll.
