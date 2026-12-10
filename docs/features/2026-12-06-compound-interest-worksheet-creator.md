# COMPOUND INTEREST — WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): COMPOUND INTEREST — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/compound-interest.html`, on the
worksheet frame: source `tools/worksheet-frame/src/compound-interest.html` + `_ci_core.js` (MAP line `'compound-interest': (…, 'ci')` in
`rebuild.py`; rebuild with `python3 tools/worksheet-frame/rebuild.py . compound-interest`). Project doc `claude/compound-interest-worksheet.md`.
* Sections: A Year by year (the tool's table) · B The multiplier · C Compound interest (amount, interest, A = P(1 + R)ⁿ) · D Other
  compounding periods · E Depreciation · F Compound and simple, side by side (table + difference) · G The curve (plot the table; simple
  interest line dashed; depreciation on Spicy) · H Work backwards (÷ the multiplier; time and rate by trial) · I Spot the mistake ·
  J Offers, population, inflation, decay (extra, off) · K Fluency (off). Every maker handles all four levels.
* **Rounding rule:** a year-by-year table rounds to the cent every year (`yby()`), as a student does; a formula answer is rounded once.
  Sweet/Mild tables use numbers that never need rounding (`tidy`). `nums()` returns `.bad` when fixed numbers cannot fit (half a cent):
  the caller picks again.
* The helpers down to "parts" in `_ci_core.js` are the Simple Interest core's, copied unchanged (tableHTML, graphSVG, P$/PN/PR/PT).
  `q.tblTop` puts a wide table of values across the card above the graph. Worked example draws the tool's bars (`barsSVG`).
* Verified (Playwright): 2,640 generated questions, 7,446 key equations re-evaluated (powers, %, ≈ to the printed decimal place), every
  part's value traced to its own working; 180 layout checks over 30 configurations (nothing past a page or card, no answers on student
  pages, key mirrors the paper); PDF pages = preview; no sideways scroll at 390.
