# SIMPLE INTEREST — TEACHING TOOL

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): SIMPLE INTEREST — TEACHING TOOL.** `interactive-tools/stage-5/number/simple-interest/`, source
`tools/tool-shell/src/simple-interest.html` (edit src, run build.py, never edit the built page). Under **MA5-FIN-C-01** idea
`simple-interest` (toolLinks row, homepage Interactive card). Project doc `claude/simple-interest-design.md`. localStorage
`mmt.simpleInterest.v1`; test hook `window.__SI__`. Tools menu: Worksheet Creator and Student Quiz (both live).
* **TWO PROPORTIONAL RELATIONSHIPS, ONE AFTER THE OTHER (Jeff's design; see the relationships, not a formula).**
  Scene 1 "A percentage of the principal": dollars over percent, 100% ↔ P, to R% = the interest for ONE rate period; graph
  D = (P/100)p. Hand-over: that green amount leaves and lands on a fresh pair of lines as "1 year ↔ $240" ("every year"); the
  graphs cross-fade. Scene 2 "Interest over time": Earning Money's strategies (×10, ×t, halve, ±) out to the time; graph I = 240n.
  **I = PRN is the LAST step only** (Settings › formula step, on), written as both relationships in one line.
* **Engine = Earning Money's, generalised to scenes.** `SC[0]`, `SC[1]` (type pct | time, own points, camera, graph); every step
  carries `sc`; `cur()` = the scene on the board; hand-over step `S.hIdx`. Drawing is still a pure function of (step, progress,
  probe), so Back reverses every motion. Money in cents. Question `q = {name, ctx inv|loan, P, R, per, T, tUnit, find}`,
  find = I | A | R | T | P; `derive(q)` adds N, I1, I, A.
* **Percentage step (Settings › Benchmark percentages, on):** `pctPlan(R)` goes 100% → 10% first, then 5% (half), 1% (÷10)
  and adds or subtracts (6% = 5% + 1%, 9% = 10% − 1%, 4.5% = 4% + half of 1%). Off = ÷100 then × R.
* **Third line:** a yearly rate with time in months or quarters puts months under the years (half, quarter or third of a year
  by one division, else ÷12 to 1 month); a monthly or quarterly rate with time in years puts years under the periods (×12 or ×4).
* **Total (find A, or Settings › Show the total on the graph):** A = P + I as a second line on the time graph, a "+P" bracket at
  the sum step. **Working backwards tab:** find T = "how many lots of $240 make $1,200?"; find R or P start on the TIME lines
  (share the interest over the years), then move to the percent lines.
* Colours: dollars blue, percent amber, time teal, move purple, answer green, total magenta. Your own question (validated),
  friendly numbers, question kinds (years / part years / other rate periods), graph probe: as Earning Money.
* Verified (Playwright): 1,800 generated questions over every kind and setting (arithmetic re-checked, every step drawn at six
  progress values, nothing off the board), every benchmark plan 0.5%–30%, 36 behaviour checks (mid-move reversal, no early
  answer, camera smoothness, probes, keys, settings, persistence, own-question refusals, 1920×1080 to 390 wide).
