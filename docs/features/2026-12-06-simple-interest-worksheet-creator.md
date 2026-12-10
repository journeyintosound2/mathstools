# SIMPLE INTEREST — WORKSHEET CREATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): SIMPLE INTEREST — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/simple-interest.html`, on the
worksheet kit: `tools/worksheet-frame/src/simple-interest.html` (page, types, cards) + `src/_si_core.js` (the bank, number lines,
graphs, tables) — edit them, then `python3 tools/worksheet-frame/rebuild.py . simple-interest`. MA5-FIN-C-01 idea `simple-interest`.
Sections A a percentage of the principal · B the tool's two pairs of number lines to fill in · C interest over years · D months,
days, monthly and quarterly rates · E the total · F repayments (monthly, fortnightly, weekly) · G tables to complete (incl.
working backwards) · H linear graphs (read, table → plot → gradient, two rates, the total with its intercept) · I working
backwards (time, rate, principal, from the total, doubling, from a repayment) · J spot the mistake; K compare offers, L buying
on terms (deposit, balance, interest, repayments, extra paid), M fluency off by default. Options: percentages by benchmarks or
as a decimal (`pcSel`, re-rolls), working lines. **Every key reason is `.eqn` spans and the test re-evaluates every one**
(6,240 questions, 22.7k equations, 12k part values traced). Graphs for "draw it" use one square = one year's interest, so every
point sits on a grid line. C and I use `span:q => q.full ? 9 : 1` so a full-width card never leaves a half-empty row.
Project doc `claude/simple-interest-worksheet.md`.
