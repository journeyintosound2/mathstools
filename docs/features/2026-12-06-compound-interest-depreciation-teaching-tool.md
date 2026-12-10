# COMPOUND INTEREST AND DEPRECIATION — TEACHING TOOL

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): COMPOUND INTEREST AND DEPRECIATION — TEACHING TOOL.** `interactive-tools/stage-5/number/compound-interest/`,
source `tools/tool-shell/src/compound-interest.html` (edit it, then `python3 build.py src/compound-interest.html
../../interactive-tools/stage-5/number/compound-interest/index.html` from `tools/tool-shell/`). Under **MA5-FIN-C-02** idea
`compound-depreciation` (toolLinks row, homepage Interactive card; the Simple Interest tool's Tools menu links to it and it links
back). No Firebase. localStorage `mmt.compoundInterest.v1`; test hook `window.__CI__`. Project doc `claude/compound-interest-design.md`.
* **NOT a double number line (Jeff): the relationship is not linear.** One bar per period on a time axis, drawn as ONE SVG string
  per frame, a pure function of (step, progress), so Back plays every step in reverse. A table in the side panel grows a row at a
  time with the bars (Year | Start | Interest | End | End ÷ Start). Colour = role: amounts blue, the percentage amber, time teal,
  the move (× 1.1) purple, the answer green, interest on interest pink.
* **The story (Compound interest tab), steps are data (`buildFwd`, indices in `IX`):** the question card → the principal →
  [rate each period] → 10% of the principal (benchmark tip, year 1 only) → add it → **predict year 2 as simple interest would**
  (ghost bar) → "What is 100% now?" → the prediction is short by exactly the interest on last year's interest → year 3 →
  **add 10% is × 1.1** (percent ruler beside the bar, arcs between bars, the End ÷ Start column fills with the same number) →
  the rest of the years → one power (× 1.1⁵) → [the interest] → the tops make a curve → **where the interest came from**
  (three colours + the dashed simple interest line; the table swaps to Compound | Simple | Extra) → leave it for longer (zoom
  out) → [A = P(1 + R)ⁿ] → [What if…? sliders for rate and time, ghost of the original curve, doubling / half marker].
* **Depreciation** tab = the same picture with a multiplier under 1 (the slice comes off the top; the straight line hits $0, the
  curve never does). **Working backwards** tab: find the time (grow year by year until the target line is passed; whole periods)
  or find the principal (÷ the multiplier back down the bars). The rate is not found backwards (needs roots).
* Compounding yearly, half-yearly, quarterly, monthly (`per`; a "rate for each period" step and a second axis row in years).
* **Money is in cents and carried EXACTLY; only the display rounds**, so the table always agrees with the formula. Friendly
  numbers (setting, on) re-roll until the first three amounts are whole cents. **`truthful()` evaluates every maths line as
  PRINTED when the steps are built**: if the shown numbers land a cent away from the shown answer it reads "≈" and drops
  "(nearest cent)". Rates and multipliers are rounded to 1e-12 only (monthly rates need the digits).
* After the power step, click a bar or a table row to mark that year on both (`S.probe`).
* Settings: prediction step, benchmark tip, formula step, What if step, compounding (mixed / yearly / other), ask for (amount /
  interest), working backwards (time / principal), friendly numbers, text size. Your own question (validated, with messages).
  Keys: → ← step, Space start again, Enter new, 1–3 tabs, P panel, F full screen.
* The What if card sits in the side panel; with the panel hidden it is a strip along the top of the graph and the camera leaves
  headroom for it. Table row classes are `rCur / rProbe / rAns` (shell.css owns `.cur` and `.ans`).
* Verified (Playwright, harness in session scratch `cit/`): 384 generated questions, 14,716 frames at 7 progress values (every
  label inside the board, answer never drawn early, same frame from either direction), 2,917 maths lines re-evaluated as printed,
  slider sweep; 78 behaviour checks (steps both ways with real animation, tabs, own-question refusals, probe, settings, panel,
  full screen, layouts 1366×768, 1280×720, 1024×768, 1920×1080, 390 wide with no sideways scroll).
* Tools menu: Simple Interest, Worksheet Creator, Student Quiz (all live). `bornBack` lives in the drawing section so the quiz's engine cut is self-contained.
