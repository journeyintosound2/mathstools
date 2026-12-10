# SIMPLE INTEREST — STUDENT QUIZ

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): SIMPLE INTEREST — STUDENT QUIZ.** `online-quizzes/stage-5/number/simple-interest.html` + `simple-interest-quiz/`
(registry `simple-interest-quiz`, tool `simple-interest-student-quiz`, masteryTopic `simple-interest`, MA5-FIN-C-01 idea
`simple-interest`). **Built by `python3 tools/simple-interest-quiz/build.py`** — the teaching tool's two-scene engine is cut from
`tools/tool-shell/src/simple-interest.html` by its section comments and gets asserted hooks (`MASK` answer tokens in every drawn
string, `PH` hides marker rows, `hideAll`), then `quiz-src.js` is joined on. **Change the tool's engine → re-run build.py** (it
stamps `?v=` in the shell). Same pattern as the Earning Money quiz; project doc `claude/simple-interest-quiz.md`.
* Levels (10 questions): Sweet = a percentage of the principal, whole years, the total, friendly numbers. Mild = half-percent
  rates, months and part years, monthly rates, find the time, find the rate, a mistake. Medium = any numbers, quarterly rates,
  monthly repayments, find the principal, a mistake. Spicy = rate/time from the total, doubling time, fortnightly and weekly
  repayments, rate from a repayment, yearly vs monthly rate, a mistake (incl. compound). Mistakes: one year only, 6% as ×6,
  months as years, monthly rate as yearly, interest given as the total, interest on interest.
* Model panel = the tool's lines for THIS question (percentage scene, then time scene), stepped with Show me; the answer is
  masked until settled; a percentage-only question stops at the hand-over. Marking as Earning Money (first check scores, known
  slips get their own message, "100 times too big" and decimal-for-a-percentage are free nudges).
* **Calculator** = a switch in the top bar (`mmt.simpleInterestQuiz.calc`, `?calc=0` hides it), with a % key and Put in answer.
  types[] object shape `si-percent, si-interest, si-part, si-period, si-total, si-repay, si-rate, si-time, si-principal,
  si-compare, si-mistake` + `level:x` + `calc:used|unused|off`. No typed answer saved. Test hook `window.__SIQ__`.
* A question whose interest is exactly half a cent is re-rolled (the interest and the total could round different ways).
* Verified (Playwright): 1,600 questions / 302k model frames (arithmetic re-derived, own answer accepted, slips refused, every
  reason equation true, answer never drawn early), 100 behaviour checks, no card scroll at 1366×768, 1280×720, 1024×768.
