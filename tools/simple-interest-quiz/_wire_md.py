#!/usr/bin/env python3
"""Add the Simple Interest quiz + worksheet blocks to CLAUDE.md.  python3 wire_md.py <repo root>"""
import sys, os
p = os.path.join(sys.argv[1], "CLAUDE.md"); s = open(p, encoding="utf-8").read()
if "SIMPLE INTEREST — STUDENT QUIZ" in s: print("already there"); sys.exit()
old = "Tools menu: Worksheet Creator and Student Quiz greyed (not built)."
assert s.count(old) == 1; s = s.replace(old, "Tools menu: Worksheet Creator and Student Quiz (both live).")
anchor = "> **NEW (2026-12-06): SIMPLE INTEREST — TEACHING TOOL.**"
assert s.count(anchor) == 1
new = '''> **NEW (2026-12-06): SIMPLE INTEREST — STUDENT QUIZ.** `online-quizzes/stage-5/number/simple-interest.html` + `simple-interest-quiz/`
> (registry `simple-interest-quiz`, tool `simple-interest-student-quiz`, masteryTopic `simple-interest`, MA5-FIN-C-01 idea
> `simple-interest`). **Built by `python3 tools/simple-interest-quiz/build.py`** — the teaching tool's two-scene engine is cut from
> `tools/tool-shell/src/simple-interest.html` by its section comments and gets asserted hooks (`MASK` answer tokens in every drawn
> string, `PH` hides marker rows, `hideAll`), then `quiz-src.js` is joined on. **Change the tool's engine → re-run build.py** (it
> stamps `?v=` in the shell). Same pattern as the Earning Money quiz; project doc `claude/simple-interest-quiz.md`.
> * Levels (10 questions): Sweet = a percentage of the principal, whole years, the total, friendly numbers. Mild = half-percent
>   rates, months and part years, monthly rates, find the time, find the rate, a mistake. Medium = any numbers, quarterly rates,
>   monthly repayments, find the principal, a mistake. Spicy = rate/time from the total, doubling time, fortnightly and weekly
>   repayments, rate from a repayment, yearly vs monthly rate, a mistake (incl. compound). Mistakes: one year only, 6% as ×6,
>   months as years, monthly rate as yearly, interest given as the total, interest on interest.
> * Model panel = the tool's lines for THIS question (percentage scene, then time scene), stepped with Show me; the answer is
>   masked until settled; a percentage-only question stops at the hand-over. Marking as Earning Money (first check scores, known
>   slips get their own message, "100 times too big" and decimal-for-a-percentage are free nudges).
> * **Calculator** = a switch in the top bar (`mmt.simpleInterestQuiz.calc`, `?calc=0` hides it), with a % key and Put in answer.
>   types[] object shape `si-percent, si-interest, si-part, si-period, si-total, si-repay, si-rate, si-time, si-principal,
>   si-compare, si-mistake` + `level:x` + `calc:used|unused|off`. No typed answer saved. Test hook `window.__SIQ__`.
> * A question whose interest is exactly half a cent is re-rolled (the interest and the total could round different ways).
> * Verified (Playwright): 1,600 questions / 302k model frames (arithmetic re-derived, own answer accepted, slips refused, every
>   reason equation true, answer never drawn early), 100 behaviour checks, no card scroll at 1366×768, 1280×720, 1024×768.
>
> **NEW (2026-12-06): SIMPLE INTEREST — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/simple-interest.html`, on the
> worksheet kit: `tools/worksheet-frame/src/simple-interest.html` (page, types, cards) + `src/_si_core.js` (the bank, number lines,
> graphs, tables) — edit them, then `python3 tools/worksheet-frame/rebuild.py . simple-interest`. MA5-FIN-C-01 idea `simple-interest`.
> Sections A a percentage of the principal · B the tool's two pairs of number lines to fill in · C interest over years · D months,
> days, monthly and quarterly rates · E the total · F repayments (monthly, fortnightly, weekly) · G tables to complete (incl.
> working backwards) · H linear graphs (read, table → plot → gradient, two rates, the total with its intercept) · I working
> backwards (time, rate, principal, from the total, doubling, from a repayment) · J spot the mistake; K compare offers, L buying
> on terms (deposit, balance, interest, repayments, extra paid), M fluency off by default. Options: percentages by benchmarks or
> as a decimal (`pcSel`, re-rolls), working lines. **Every key reason is `.eqn` spans and the test re-evaluates every one**
> (6,240 questions, 22.7k equations, 12k part values traced). Graphs for "draw it" use one square = one year's interest, so every
> point sits on a grid line. C and I use `span:q => q.full ? 9 : 1` so a full-width card never leaves a half-empty row.
> Project doc `claude/simple-interest-worksheet.md`.
>
'''
s = s.replace(anchor, new + anchor)
open(p, "w", encoding="utf-8").write(s); print("CLAUDE.md updated")
