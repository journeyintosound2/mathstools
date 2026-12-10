# ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZ

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-08. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-08, latest): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZ** at
`online-quizzes/stage-5/algebra/algebraic-fractions.html` (+ `algebraic-fractions-quiz/quiz.js`, `quiz.css`). Source
`tools/algebraic-fractions-quiz/` (`shell.html`, `quiz-src.js`, `base.css`, `quiz-extra.css`): `python3 tools/algebraic-fractions-quiz/build.py`
cuts the teaching tool's engine out of `tools/tool-shell/src/algebraic-fractions.html` by its section comments, so fix the engine in
the tool, rebuild the tool AND re-run this build.py. Project doc `claude/algebraic-fractions-quiz.md`.
* The model on the right is the teaching tool's own engine. Everything that would give the answer goes through `HIDE(kind, s)` in
  the engine (`tip:`/`t:` step text, `w:` working lines, `cnt`, `term`, `ans`, `val`, `ruler`); in the tool HIDE is the identity,
  in the quiz it reads "?" until the question is checked. build.py STOPS if a hook is missing — keep them when editing the tool.
  Show me stops a step before the answer (or at the rename step for rename/LCD questions). A wrong first answer plays the whole model.
* Sweet to Spicy, 10 a level; answers typed as a fraction (top box takes 7x, −x, 3x + 2y; "7x/12" in the top box is split). Equal but
  not simplest, the sign on the bottom, or a missing letter = free nudge; the usual slips get their own message. `find()` never
  picks a question where a slip lands on the right answer (3x/4 − 2x/3: tops-not-renamed gives x/12).
* Registry `algebraic-fractions-quiz` (achievementToolName `algebraic-fractions-student-quiz`, types[] object shape, `af-*` +
  `level:` and `calc:` tags), full ?v= chain bumped; toolLinks "Student quiz" row after the tool row; toolFamilies line; homepage
  quiz mini card (family `068cd0` with the tool); the tool's Tools menu now links it (the whole-topic quiz stays, renamed "Whole-topic Quiz").
* Verified: 2,400 papers re-derived independently; masking checked at every reachable step (board, working, hint, caption) on 48
  papers; 17,759 marking checks; every level played to 10/10 and a mixed run; calculator + Put in answer + `?calc=0`; layouts
  1280×720 to 1920×1080, 1024×768, 768×1024 and 390 wide (no sideways scroll; the multiple-choice Check button stays on screen).
