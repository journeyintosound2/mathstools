# COMPLETE THE SQUARE — THREE STUDENT QUIZZES AND THE WORKSHEET CREATOR REBUILT. The family is complete

> Dated 2026-12-12. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Project doc `claude/complete-the-square-quiz-worksheet.md`.

The tool's Practise menu now lists the Worksheet Creator and the three quizzes. Outcomes (checked in `contentStatements.js`):
**MA5-ALG-P-02 `special-products`** (completed square form), **MA5-EQU-P-01 `monic-quadratic`** (solve), **MA5-EQU-P-02
`quadratic-methods`** (mixed, the proof). The old worksheet's code line said MA5-ALG-P-01; it now reads
"Stage 5 · MA5-ALG-P-02 · MA5-EQU-P-01 · MA5-EQU-P-02". toolLinks: a worksheet row and the Completed Square Form quiz after the tool's
`?tab=1` row (ALG-P-02); the Solve quiz after the worksheet under EQU-P-01, Mixed under EQU-P-02; all three existing worksheet rows got
the new note. `MMT_TOOL_FAMILIES`: the tool (worksheet, form, solve, mixed), `?tab=1` (worksheet, form, mixed), `?tab=2` (worksheet,
solve, mixed), `?tab=3` (worksheet, mixed). `MMT_MENU_TEXT` for the three quizzes and the worksheet. Homepage: three quiz mini cards
after Special Products: Mixed. Registry `complete-the-square-{completed-square-form,solve,mixed}-quiz` → tool
`complete-the-square-<slug>-student-quiz`, masteryTopic `complete-the-square-<slug>` (the `?v=` chain bumped right through with
`Claude outputs/sp-wire/bump.py`). Wiring script: `Claude outputs/cts-wire/wire.py` (checks the md5 of every file it edits first).

## Quizzes
`online-quizzes/stage-5/algebra/complete-the-square/{completed-square-form,solve,mixed}.html` + `ctq/quiz.js` + `ctq/quiz.css`, BUILT by
`python3 tools/complete-the-square-quiz/build.py` from `quiz-src.js` + `base.css` (the Special Products quizzes') + `quiz-extra.css` +
`shell.html`. **build.py cuts the tool's engine out of `tools/tool-shell/src/complete-the-square.html`** by its section comments
(`TYPE.` → `STATE`, `NAMES used in` → `THE WORKING, line by line`, `LENGTHS.` → `THE STATEMENT AND ITS CHIPS`), renames the tool's
`layout()` to `toolLayout()` (the quiz lays its own board out: `modelLayout`), asserts the functions it needs and refuses tool-page pieces.
**Change the tool's maths, steps or board → re-run it.** The tool needs no hiding hooks: the quiz stops the tool's own step list
before the step that would show the answer (`limitStep`) and plays on once the question is checked.
* Shells set `window.CTQ = {scope: form|solve|mix, tool, title, short, mastery}`. 10 questions a level. Hook `window.__CTQ__`.
* **The ladder (what the student keeps):** Sweet = positive areas, even b, the model beside the question, answers in boxes in the line of
  maths · Mild = halves (x² + 5x), solving from `= 0`, spot the mistake, the smallest value · Medium = negative x terms (the model's
  Take away / Negative pieces switch, `#negSeg`, beside Vary x), too few ones, typed completed square form, exact surds, how many solutions
  · Spicy = a ≠ 1, a rectangle and a number puzzle, the turning point, always positive, work backwards; Mixed Spicy adds the proof of the
  quadratic formula (fill the steps) and the discriminant. At Medium and Spicy the model is behind a "Show me the model" gate, recorded
  as `model:n/total`; Sweet and Mild record `model:beside`.
* **Where the model stops** (until checked): half → `pieces`; corner, identity, add to both sides → `L`; completed form → `corner`
  (Sweet) / `L` (Mild); the square equation → `corner`; the root step → `add`; solve → `read` (Sweet) / `add` (Mild) / `corner`;
  min/vertex → `corner` with the min step; always positive → `read`; the proof → `halve` / `one`; expand, missing c, work backwards,
  move, divide and the divide mistake → no picture until checked (`after:true`).
* **Marking:** readers for fractions, decimals and mixed numbers (`readQ`), surd roots with √ or sqrt (`readRoot`; a surd not in
  simplest form is a free nudge), polynomials (`parsePoly`, `csfShape` = is it in completed square form?, `ahq` reads a, h and q).
  `markFrame` marks box by box and moves a typed sign onto the ± button; `markRoots` takes the answers in any order; `markExpr` names
  slips (b not halved, the corner not taken away again or added, the sign in the bracket, 2(x + 3)² − 36 for a ≠ 1, one answer, one
  side). Only the first check scores; nudges are free; Next on an unanswered question = wrong. The √ key and the hint draw the radical
  with the tool's `RADSVG`. types[] object shape `cts-half|corner|identity|form|check|back|min|step|solve|roots|mistake|lead|context|proof`
  + `level:x`, `scope:x`, `model:…`. No typed answer saved.
* `paintModel` re-runs `fitBoard()` when the board head's height changes (a long step name or the negative switch wrapped it and the
  page scrolled 34 px at 1366 and 1024).

## Worksheet
`worksheet-creators/stage-5/algebra/complete-the-square.html` on the worksheet kit, REWRITTEN: `tools/worksheet-frame/src/complete-the-square.html`
+ `src/_cts_core.js` (MAP `'complete-the-square'` → core `cts`); edit them, then `python3 tools/worksheet-frame/rebuild.py . complete-the-square`.
**`_cts_core.js` copies the tool's engine** (from the TYPE bar to just before `makeForm`: exact fractions, derive/sols/classify, the written
forms): change the tool's maths → re-copy that block.
* Levels Sweet / Mild / Medium / Spicy (tick-chips, quick sets). Options: **Negative examples** (off by default, as the tool; on = from
  Medium, negative x terms drawn as the strips taken away inside the square, too few ones, a negative square), **a ≠ 1 at Spicy** (on),
  **language** EN / AR+EN / FA+EN (`mmt-cts-ws-lang`; maths stays Western and LTR), **answer space** steps that fade (printed at Sweet and
  Mild) / working lines / answer only, **pictures** fade / all / none.
* Sections: A The area model (the tool's picture, corner marked ?, half of b and the corner, then complete the square; 2 a row) ·
  B Perfect squares (x² + 10x + ___ = (x + ___)²; no b twice on a paper, A and B share the set) · C Fill the corner from the ones
  (x² + 6x + 11 with its ones as tiles; positive areas only) · D Completed square form · E Solve (Sweet: the two equal squares drawn,
  the corner and the side to find, "Add ___ to both sides", ±, both answers; then working lines; surds exact; none or one with negatives
  on) · F Smallest value and turning point (given / find / the parabola's turning point / always positive) · G Spot the mistake (b not
  halved, the corner not taken away or added, the sign, one answer, one side only, a not divided out, the corner not multiplied by a) ·
  H In context (rectangle, number puzzle, exact surd width; with negatives on, a rectangle from its perimeter and area) · I The proof of
  the quadratic formula (Spicy only, off by default; the gaps are ruled lines, the last fraction a real fraction with a gap below its
  bar) · J Fluency (off).
* Worked example on page 1: x² + 6x + 11 on the area model with its 11 ones (halve, corner, (x + 3)² + 2, solving x² + 6x = 16), plus a
  negative line when negatives are on. "Your turn" prompts in three languages. Gaps are ruled lines, never boxes. Pictures are SVG in mm
  (`modelSVG`, `eqSVG`); on a student page the corner and the side are ? or a gap, the key prints them in green.
* Every key card carries hidden `.eqn.chk` spans (`data-chk` JSON: an identity, roots by substitution, or a value) for the automated check.
* Verified (Playwright): 42 random papers (levels × negatives × a ≠ 1 × answer space × pictures × spacing × colour × language) = 450
  pages, 1,266 questions, 1,584 key checks re-evaluated (identities at four x values, roots substituted back, values), every card but the
  proof carries a check; nothing past a page or card, no answer or key colour on a student page, key mirrors the paper, no NaN or
  undefined, no b repeated in B, PDF pages = preview at four configurations, 390 and 1024 with no sideways scroll.
* Quizzes verified: 1,440 items / 17,450 model frames (each item's own answer accepted, its slips refused, no answer on the board before
  checking bar coincidences such as a root equal to the corner), all 12 page × level plays scored 8/10 exactly as scripted (one wrong,
  one skipped) with the payload checked, 1,800 cards at 1366×768, 1024×768, 1920×1080, 1280×720 and 390 with no scroll problems.
