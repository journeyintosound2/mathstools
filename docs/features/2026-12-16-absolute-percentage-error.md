# Absolute and Percentage Error (2026-12-16)

Stage 5 teaching tool, the third of three for **Numbers of any magnitude (MA5-MAG-C-01)**, content statement
*find absolute and percentage error* (`error`). Plan: project doc `claude/numbers-of-any-magnitude-plan.md`;
design: `claude/absolute-percentage-error-design.md`.

- Page `interactive-tools/stage-5/measurement-space/absolute-percentage-error/`. Source
  `tools/tool-shell/src/absolute-percentage-error.html`; build from `tools/tool-shell/`:
  `python3 build.py src/absolute-percentage-error.html ../../interactive-tools/stage-5/measurement-space/absolute-percentage-error/index.html`.
- localStorage `mmt.measureError.v1` (settings only); `?tab=1|2|3` for one visit; test hook `window.__MERR__`. No Firebase.

## The one idea: a reading is a range, and the instrument decides how wide
Every measurement is read off a scale. The marks are as close as the instrument can tell apart (the
**precision**, the smallest division); any true value nearer to the reading's mark than to the next one
reads the same, so the true value is within **half a division** either side (the **absolute error**). The
**percentage error** is that half-division as a part of the measurement, read off a double number line
where the measurement is 100%.

## Instruments (16, drawn on the board)
Rulers (millimetres; every half centimetre; a metre rule in cm) · thermometers (every degree; every 2
degrees; a medical one every half degree) · measuring cylinders (every 2 mL; every 10 mL) and a jug
(every 50 mL) · kitchen scales (every 20 g; every 5 g) and bathroom scales (every half kg) · digital
displays (a scale to 0.01 kg, a stopwatch to 0.01 s, a thermometer to 0.1 °C, a kitchen scale to 1 g).
Rulers, thermometers and scales lie along the board, cylinders stand up; the camera zooms in the
instrument's own units. A question card never names the precision (it is what tab 1 finds).

## Three tabs (keys 1 to 3)
1. **Precision.** The scale (what the numbers go up in) → zoom in between two numbered marks → [count the
   spaces] → the precision (one space bracketed: lab ÷ spaces) → read it (the nearest mark, in green) →
   [the tempting mistake: the gap between the numbers]. A digital display: the display → the last digit
   ringed (its place is the precision).
2. **Absolute error.** The reading → where could the true value be? (shaded from halfway down to halfway
   up) → [try it: the liquid, pointer or object moves about inside the shaded part and the reading stays the
   same] → absolute error = ½ × precision (dimension lines either side) → [between: the two limits] →
   [the tempting mistake: a whole division]. Digital displays use a number line under the display.
3. **Percentage error.** *From an instrument* or *to the nearest… (given)*: r ± a → the whole measurement is
   100% (a double number line, units above, % below) → zoom in to the absolute error (?%) → percentage
   error = a ÷ r × 100% (2 decimal places, or 2 significant figures when that would show 0) → [the tempting
   mistake: dividing the other way]. *Which is more accurate?*: two measurements (the same instrument on a
   small and a large thing, or two instruments on one thing) → both on the same percentage scale → the
   smaller percentage error wins, in green. Temperatures are left out of this tab on purpose (0 °C is not
   "no temperature", so a percentage of a Celsius reading means nothing); Your own refuses °C here.

Your own (pencil, or Y): tabs 1 and 2 choose an instrument and type a reading on one of its marks (or a
digital reading with its number of decimal places); tab 3 takes "4.2 m to the nearest 0.1 m" or
"3.2 cm and 142.6 cm to the nearest 0.1 cm".

Settings: kind per tab · count the spaces (tab 1) · try other true values, show the limits (tab 2) (all
on) · the tempting mistake (off) · text size.

## Maths
Tool 2's exact decimals (`{s, d, e}`), plus `pctOf(a, r)` (exact quotient, shown to 2 dp or 2 s.f., with
≈ when it is not exact) and `errOf(r, p, u)`. Questions are made on the marks (`onGrid`), and a tab 1/2
question keeps a hidden true value within ±0.38 of a division of the reading, which the board draws.

## Verified (Playwright, 16 Dec 2026)
3,840 generated questions checked against Python `Decimal`: precision = labelled gap ÷ spaces (or
10^−dp), the reading on a mark and on the scale, the hidden true value within half a division, absolute
error = ½ precision, the limits, the two labelled marks either side, every percentage error to 2 dp /
2 s.f. with the ≈ flag right, comparisons never tied and the verdict the smaller percentage; no
"undefined" or NaN in any step. Every tab × kind × step at three progress values at 1366×768, 1024×768,
1920×1080, 1280×720 and 390×844 (nothing off the board, no overlaps); 43 interaction checks (start, Back
mid-move, tab keys, Your own on every tab and its refusals, settings rework, rows per tab, tab remembered,
`?tab=`, kind select, the working enlarged, Enter).

Listed: toolLinks row under MA5-MAG-C-01 (after Rounding); homepage Interactive card; series `magnitude`
(3 of 3); related: Unit Conversion, Fraction to Percentage, Protractor. No quiz or worksheet of its own
yet: the three families come next.
