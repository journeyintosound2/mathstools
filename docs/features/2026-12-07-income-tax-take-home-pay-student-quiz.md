# INCOME TAX AND TAKE-HOME PAY — STUDENT QUIZ AND WORKSHEET CREATOR. The family is complete

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-07. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-07, last): INCOME TAX AND TAKE-HOME PAY — STUDENT QUIZ AND WORKSHEET CREATOR. The family is complete.**
MA5-FIN-C-01 idea `earning`: toolLinks "Student quiz" + "Worksheet maker" rows, a `MMT_TOOL_FAMILIES` line folding both into
the tool's row, homepage quiz and worksheet mini cards, the tool's Tools menu (both rows live). Registry `income-tax-quiz` →
tool `income-tax-student-quiz`, masteryTopic `income-tax` (registry `?v=` chain bumped). Project doc `claude/income-tax-quiz-worksheet.md`.
* **Quiz** `online-quizzes/stage-5/number/income-tax.html` + `income-tax-quiz/`. **Built by `python3 tools/income-tax-quiz/build.py`**:
  the tool's engine (rates, PAYG, people and receipts, question maker, graph and zoom) is cut from `tools/tool-shell/src/income-tax.html`
  by section comments with asserted hooks, `quiz-src.js` joined on, `?v=` stamped. **Change the tool's engine → re-run it.**
  The quiz year is THIS financial year (`QY`, with a PAYG table). 10 questions a level; the tool's graph for THIS question beside
  each card (zoomed, the answer masked until settled; the model only runs up to the answer step until then). Sweet: friendly
  numbers, the tax-free threshold, levy, a week's pay and the table. Mild: any row, average rate, sorting receipts, a fortnight,
  a pay rise, a mistake. Medium: any dollars, backwards, the standard deduction, what a deduction saves, a month, refund or bill.
  Spicy: backwards to the cent, a rise across a threshold, one donation for two people, estimating PAYG, the tax cut between
  years, the bracket myth. First check scores; free nudges; calculator switch (`?calc=0` hides it). types[] object shape
  `it-rates|avg|back|rise|deduct|saved|payg|net|medicare|return|mistake` + `level:x` + `calc:x`. No typed answer saved.
* **Worksheet** `worksheet-creators/stage-5/number/income-tax.html` on the worksheet kit: `tools/worksheet-frame/src/income-tax.html`
  + `src/_it_core.js` (MAP `it` in `rebuild.py`); edit them, then `python3 tools/worksheet-frame/rebuild.py . income-tax`.
  A **Tax rates for** select (2025–26 / 2026–27 / 2027–28, opens on this financial year: `CURRENT_YEAR`) re-rolls the paper; page 1
  ALWAYS carries that year's resident rates table (`readOpts` forces the frame's example on; the worked-example switch chooses
  between a worked example on $62,000 and a two-line "how to read the table"). **G PAYG and H The payslip are `na` for a year
  with no weekly tax table** (letters stay fixed, so a 2027–28 paper runs A–F, I–L). Sections: A tax from the rates (Sweet
  step by step) · B the tax line in mm (estimate, gradients, the average-rate line, the bracket myth's jump) · C average and
  marginal rates (Medium: twice the income; Spicy: the income with an average rate of 10–25%, or the lowest-rate cut between
  two years) · D deductions (receipts with Claim / Can't claim tick boxes, the $1,000 standard deduction, bank interest) ·
  E what a deduction saves · F pay rises (Spicy: the friend's myth, or a 3–5% rise across a threshold) · G PAYG from a weekly
  tax table extract (weekly, halve and double, × 3 ÷ 13 and × 13 ÷ 3; Spicy: the table against an estimate) · H the payslip
  (dated today in that tax year, super 12%, year-to-date) · I the Medicare levy and refund or bill · J work backwards (Spicy:
  the weekly pays a table row could come from) · K spot the mistake (12 kinds) · L fluency (off). Key: the receipts ticked
  with the reason, the payslip filled, the table row highlighted, every reason as checkable `.eqn` equations (≈ where a cent rounds).
* **Fixed in `tools/build-home.mjs`:** a toolLinks note containing "$1,000" was inserted with a STRING replacement, so `$1`
  was read as a back-reference and broke the card tag ("card count changed … nothing written"). It now uses a function.
* Verified (Playwright): quiz 4,800 items re-derived and 84 play checks; worksheet 8,160 questions over all three years and
  levels (22,322 printed equations checked true; taxes, refunds, deductions from the receipts, savings, rises and backwards
  answers re-derived with an independent calculator), 54 papers with nothing past a page or card, key mirrors the paper,
  no answers on student pages, PDF pages = preview, 390 with no sideways scroll.
