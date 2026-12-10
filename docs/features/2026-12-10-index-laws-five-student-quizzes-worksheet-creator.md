# INDEX LAWS — FIVE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, last): INDEX LAWS — FIVE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
Project doc `claude/index-laws-quiz-worksheet.md`. The tool's Tools menu opens with the Worksheet Creator and the five quizzes.
* **Quizzes** `online-quizzes/stage-5/number/index-laws/{multiply,divide,powers,negative-indices,mixed}.html` + `ilq/quiz.js` + `ilq/quiz.css`,
  **built by `python3 tools/index-laws-quiz/build.py`** from `quiz-src.js` (+ `base.css` = the SAF quiz's, `quiz-extra.css`, `shell.html`):
  it cuts the TOOL's MATHS, THE LAWS and THE BOARD sections out of `tools/tool-shell/src/index-laws.html` and asserts the `HIDE("tip:"` /
  `HIDE("t:"` hooks. **Change the tool's engine → re-run build.py.** `window.ILQ.scope` = mul | div | pow | neg | mix (Mixed = 3 + 3 + 4 of
  the Core three). Registry `index-laws-<slug>-quiz` → tool `index-laws-<slug>-student-quiz`, masteryTopic `index-laws-<slug>` (registry
  `?v=` chain bumped). The factor tiles beside the question at Sweet and Mild, on request at Medium (`model:n/total`), **none at Spicy**
  (Jeff 2026-12-10: `startLevel` clears `it.mq`, tag `model:none`); before
  checking they stop before the count (rows → together, fractions → the pairs, powers → the copies), after checking the whole story plays.
  Answers: boxes for the number in front and each index at Sweet/Mild (`frameOf`, a slip in a box gets its message via `impliedA`), typed
  from Medium in **the maths box** (Jeff 2026-12-10: "like Google Docs' equation editor"): `makeBox` in quiz-src.js (section THE
  MATHS BOX). A transparent `<input class="meIn">` over `.cell.me` takes the keys (and a phone's keyboard, via `beforeinput`); the box
  draws the maths and a caret. ^ or ↑ goes up into the index (a dashed box while it is empty), → or ↓ comes back down, ← walks back
  into an index, Backspace at the start of an index comes down without deleting, Ctrl/Cmd+A selects all, a click places the caret; a
  letter or × typed in an index comes down by itself, so the old habit 3a^2b still works. Keypad: the question's letters, x², x³, the
  index key, ×, −, ← →. Stored in `s.vals` as text with each index bracketed (`3a^(2)b`), which `readTerm` reads. Parser messages for
  it are `EDIT_MSG` (x2 typed without ^ is a free nudge saying press ^). The "Reads as" preview is gone (the box is the maths). Free nudges: repeated factors, a zero index left in, index form
  not used, numbers not worked out, a negative index where positive ones are asked (and the reverse on "toneg"), a sign on the bottom.
  Kinds (`types[]` objects `il-*`): mult, div, zero, pow, neg, write (power / prime factors), idx (missing index), working (one box per
  part, never the answer line), value (check with numbers), back, context, mistake (which is equal / what went wrong), extra (changing
  the base, Spicy). Test hook `window.__ILQ__`.
* **Worksheet** `worksheet-creators/stage-5/number/index-laws.html` on the worksheet frame: `tools/worksheet-frame/src/index-laws.html` +
  `src/_il_core.js` (MAP `'index-laws'`, core `il`). **The core is ASSEMBLED**: the tool's MATHS section verbatim + fH/idxOf/arith/
  allNumbers from its steps + the quiz's ALGEBRA section verbatim + the worksheet's own bank (`tilesSVG` in mm: row / fraction / array /
  toneg, the key joins and strikes every pair). Keep the copies in step. Laws switches Multiplying / Dividing / Powers (on) / Negative
  (off, Path tag). Sections A factor tiles · B write as a power or as factors (prime factors in index form) · C multiplying · D dividing
  and the zero index · E powers · F missing index · G fill the working · H check with numbers (Spicy: a wrong answer that works at one
  value) · I work backwards · J worded · K spot the mistake · L negative indices (Path) · M changing the base (off) · N fluency (off).
  Answer space faded (boxes for each index at Sweet/Mild, then lines); tiles faded (printed, empty tiles, a line). URL `?levels=&laws=&types=&key=1`.
* Listings: toolLinks rows under MA5-IND-C-01 (worksheet + Multiplying/Dividing/Powers/Mixed), MA5-IND-P-01 (Negative Indices quiz +
  worksheet `?laws=neg`), MA4-IND-C-01 (worksheet `?levels=sweet`, Mixed quiz "for Stage 4: Sweet"); toolFamilies for the tool, `?tab=4`
  and `?stage=4`; homepage worksheet + five quiz mini cards.
* Verified: quizzes 4,000 generated items (right answers accepted, slips refused, MC one right and distinct), 2,355 printed lines
  re-evaluated, every page × level played to 10/10 and wrong-first (77 checks, payload whitelisted, no answer early, 1366/1024/1920/390);
  worksheet 2,272 generator questions, 1,719 key equations true, 72 layouts with nothing past a page or card, key mirrors the paper, no
  answers on student pages, PDF pages = preview, 390 with no sideways scroll.
