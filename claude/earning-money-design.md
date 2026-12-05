# Earning Money — Wages and Salaries (Stage 5 teaching tool)

`interactive-tools/stage-5/number/earning-money/index.html`, built on the tool-shell kit from
`tools/tool-shell/src/earning-money.html` (edit the source, then from `tools/tool-shell/`:
`python3 build.py src/earning-money.html ../../interactive-tools/stage-5/number/earning-money/index.html`).
Filed under **MA5-FIN-C-01**, idea `earning`. localStorage `mmt.earningMoney.v2` (settings) and
`mmt.earningMoney.v2.shell` (panel, font size). Test hook `window.__EM__`. No Firebase, no registry entry.

**Rebuilt 2026-12-05 (Jeff's feedback on the first draft); penalty rates and timesheets added 2026-12-06.** WAGES ONLY for now: the Overtime and Salary tabs
are shown but disabled ("coming soon") until they are rebuilt on the double number line. The first draft
(hour blocks, a stacked-steps side panel) is in git history.

## Wages: the design
- **The question card.** Every new question opens on its own large card over a dulled, blurred page (veil
  below the topbar so Settings stays reachable). Start (or →) morphs the SAME words into their place on the
  board; ← morphs them back. The card measures where its lines break (each token's top) and the board and the
  flying copy use exactly those breaks (`<br>`, `white-space:nowrap`) at a font size of at most width/24.2,
  so the morph is a pure move + scale and nothing re-wraps on the way. The flying copy also tracks the
  card through its pop-in (scale measured from the slot), so it never lags the card.
- **The double number line.** Pay on the top line, hours on the bottom, both from 0. At the start only 0 and
  1 h ↔ the rate are marked; the hours asked for wait as "?" (or "38 h ▸" off the right edge). Faint shared
  subdivisions on BOTH lines show the lines are in proportion. The camera shows hours 0..cam and zooms
  geometrically (log space) between steps; each step's cam = the bigger end of its move × 1.18.
- **Use strategies for multiplying** (Settings, ON by default). Every move starts from a pair already known
  and does the SAME thing to both lines: ×10 (1 → 10), ×k (10 → 10k), ÷2 (10 → 5), or ± d hours with the pay
  those hours earn (d × rate, or "half of 10 hours" for +5). Rules (`strategy(H)`): 2,3,4,6,7 → ×H;
  5 → ×10 ÷2; 8 → ×10 −2; 9 → ×10 −1; 10+ → ×10, ×t, then +d (d ≤ 4), +5 as half of 10, or back up to 4 hours
  from the next ten (38 = ×10, ×4, −2). Then a "Check it" step: the single ×H arc from 1 to H, same answer.
  OFF: one step, ×H straight from 1 hour. Every pair is checked to equal h × rate (360 questions).
- **Colour = role:** pay blue, hours teal, the move purple (arcs + pills on both lines), the answer green,
  the graph probe ink (white text on dark pills). Labels compete for room by priority (probe > this step's pair > answer > target >
  1 h > older > 0) and fade out of each other's way smoothly.
- **The record** under the line: chips "1 h → $38.50", "10 h → $385" … (a ratio table written as we go).
- **The side panel is ONLY the linear relationship** — half the screen when on (`.layout` 1fr 1fr), and full
  screen keeps BOTH halves (P works in full screen too; panel button stays visible). Graph: pay against hours,
  P = rate·h with "gradient $x per hour"; the line draws in with step 1 (the rate); each pair found is a dot;
  the answer gets green read-off guides. **Click or drag** (whole hours) sets a probe: across to the
  hours, up to the line, across to the pay — and the double number line shows that pair and zooms to it.
  Esc or "× Clear" removes it and the camera returns to the step's view.

## Motion rules (apply to every morph in this tool)
- Everything on screen is a pure function of (step, progress, probe), so Back plays every motion in reverse.
- Progress is linear in time; each sub-phase eases itself (`seg`), so a move can be reversed mid-flight:
  Back during a forward move turns it round from exactly where it is; Next during a Back turns it round
  again. A second press in the same direction finishes the move.
- Statements and hints cross-fade (old out by 0.42, new in with its pair from 0.64), never blank.
- The probe camera rides a critically damped spring in log space (ω = 5.5) both ways — eases in and out.
- Verified: camera ratio per frame < 1.12 through a full animated walk forward and back; the 1-hour mark
  never jumps; every Back lands byte-identical to drawing that step directly.

## Penalty rates and timesheets (2026-12-06, Jeff chose A + B + D)
- **Questions** (Settings): a mix (default, ≈ 35% weekday / 39% one penalty shift / 26% timesheet), or one
  kind only. `DAYS` = weekday ×1, Saturday ×1½ "time-and-a-half" (orange), Sunday ×2 "double time" (red),
  public holiday ×2½ "double time and a half" (magenta). Friendly numbers keep paid hours whole.
- **A — paid hours on a TRIPLE number line.** A penalty shift adds a third line, hours worked, which slides
  in at the "pen" step: 1 hour worked ↔ 1½ paid hours ↔ the rate × 1½. The worked hours are turned into paid
  hours first (`line:"hrs"` moves, arcs below), then the pay is found from paid hours with the ordinary
  strategies (`line:"pay"`). Half paid hours finish with "+½ hour" (half the rate). Every point keeps its own
  appearance step on each line (sP / sH / sW).
- **B — a timesheet.** Up to 5 days (2–3 weekdays, a Saturday ~75%, a Sunday ~50%, the first weekday a public
  holiday ~30%, always at least one penalty day). Steps: the sheet, weekday paid hours, one step per penalty
  day (its column glows in the day's colour), the total, then the pay on the double number line in PAID hours.
  The sheet morphs from the card with the words. From the rate step the question words fold away
  (`foldWords`) so the number lines get the room; the sheet stays.
- **D — a line for every day on the graph** ("Show a line for every day", on by default). Weekday solid blue,
  the question's day bold in its colour, the others dashed. The probe puts a dot and a pay pill on every line.
  At the answer a penalty shift is linked across to the weekday line: "6 hours on a Saturday = 9 ordinary
  hours". Line names step left out of each other's way where the steep lines leave the top together.
- **Your own** takes a day (weekday / Saturday / Sunday / public holiday). Timesheets come from New question.

## Gotchas
- **The step text reserves the height of the question's longest step** (`fitHint`). It wraps to 2–4 lines;
  left free it took ~20 px off the board mid-step and the lines jolted.
- Stacked (≤ 980 px) the board is sized by width (`clamp(230px, 64vw, 380px)`), or a gap opens above the lines;
  ≤ 640 px the step text takes its own row above the buttons.
- Smoothness is tested by sampling progress 1/400 at a time (drawing is a pure function of it). Timing a real
  animation with a second rAF loop gives false jolts when the machine is busy.
- `.qVeil.pop` animations use `fill-mode: backwards` and the class is removed on `animationend`, or the
  animation's opacity overrides the morph's inline opacity.
- The Write tool turns `▸` in template literals into the real ▸ character — match that when editing.
- The shell's `.nextBtn.busy` blocks clicks, so the board passes `busy:false` (mid-move reversal needs clicks).

## Verified (Playwright, session scratch t3.mjs): 168 checks
Chains for 60 weekday, 96 penalty and 60 timesheet questions × strategies on/off (every move from a known
pair, paid = worked × multiplier, pay = paid × rate, ends on the answer); the mix deals every kind; the answer,
each timesheet cell and the worked line never appear before their step (36 random questions, every step);
continuity of the camera and lines through every step, exact Back landings and no page errors for all five
kinds; Back mid-move; the card fits under the topbar and its words and timesheet land on the board copies at
1366×768, 1024×768, 1920×1080; the Saturday probe as a triple and on every line; the link to ordinary hours
only at the answer; the family toggle; words folding; timesheet probe in paid hours; your own with a day and
its refusal; Questions setting; no sideways scroll, labels inside the board, buttons inside the card and
Next on screen at four sizes.

## Next
Overtime and Salary on the double number line; worksheet creator and student quiz.
