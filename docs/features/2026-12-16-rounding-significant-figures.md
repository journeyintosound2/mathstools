# Rounding and Significant Figures (2026-12-16)

Stage 5 teaching tool, the second of three for **Numbers of any magnitude (MA5-MAG-C-01)**, content statement
*estimate and round numbers to a specified degree of accuracy* (`rounding`). Plan: project doc
`claude/numbers-of-any-magnitude-plan.md`; design: `claude/rounding-significant-figures-design.md`.

- Page `interactive-tools/stage-5/measurement-space/rounding-significant-figures/`. Source
  `tools/tool-shell/src/rounding-significant-figures.html`; build from `tools/tool-shell/`:
  `python3 build.py src/rounding-significant-figures.html ../../interactive-tools/stage-5/measurement-space/rounding-significant-figures/index.html`.
- localStorage `mmt.roundingSF.v1` (settings only); `?tab=1|2|3` for one visit; test hook `window.__RSF__`. No Firebase.

## The one idea: rounding is finding the nearer mark
A number line whose camera zooms in to the level of accuracy (the width shrinks at a steady rate while the
number keeps its place on the screen), so the two marks either side are the only possible answers. Ticks
are drawn at every power-of-ten step that is far enough apart to see and fade in as the camera zooms, with
exact labels. NESA's three words are used throughout: **rounding** (moving to the nearer mark),
**approximate** (≈, "approximately equal to") and **level of accuracy** (the marks' spacing).

## Three tabs (keys 1 to 3)
1. **Round it.** The number at the top (kept digits blue, dropped grey) → on the number line (marks one
   level apart) → zoom in to the two marks → [predict first] → [halfway, dashed] → [how far to each mark,
   the nearer in green] → round (a green point and ≈, with the 0 kept when it carries: 9.97 ≈ 10.0) →
   [the digit rule: the next digit, orange, 5 or more rounds up] → [the tempting mistake: rounding in
   stages, 3.447 ≈ 3.45 ≈ 3.5]. Kinds: nearest 10 / 100 / 1000 / 10 000, decimal places, the nearest whole
   number, exactly halfway (rounds up), it carries, real measurements (a crowd, Kosciuszko, the Moon...).
2. **Significant figures.** Digit tiles. *Count them*: every digit → zeros in front (only show where the
   point is) → zeros in between (significant) → zeros at the end after the point (significant: how
   precisely it was measured) → zeros at the end of a whole number (you can't tell; scientific notation
   decides) → the count. *Round*: count from the first digit that isn't 0 → the nth significant figure and
   its place (so 2 s.f. of 0.004 762 is the nearest ten-thousandth) → then Tab 1's zoom, halfway, nearer,
   round, digit rule; the answer keeps its significant figures (0.0996 ≈ 0.10) and is also given in
   scientific notation when very big or small. *Three units*: 0.0045 km = 4.5 m = 4500 mm with the tiles
   lined up on the significant figures, which stay while the zeros and the point move.
3. **Now or at the end?** *Round during, or at the end?*: five worked problems (carpet, a petrol bill,
   the equator with π ≈ 3.14, a sprinter's speed, a pool in litres) plus generated a × b × c, worked keeping
   every digit and again rounding the first result early; the three values on the line and how far off
   rounding early is. *Truncate or round?*: truncating always lands on the mark below; rounding is never
   more than half a mark away.

Your own (pencil, or Y): "3476 to the nearest 100", "2.3456 to 2 dp", "0.004762 to 2 sf", a number on its
own (count its significant figures as typed, so 0.0500 keeps its zeros), "0.0045 km", "12.4876 to 1 dp".

Settings: kind per tab · predict first · halfway mark · how far to each mark · the digit rule (all on) ·
the tempting mistake (off) · text size.

## Maths
Tool 1's exact decimals plus `addD`, `subD`, `cutAt` (whole lots of 10^k and the remainder), `truncAt`,
`roundAt` (halves up), `isHalf`, `fixStr` (a fixed number of decimal places, so 10.0 keeps its 0),
`sfInfo` (each written digit: lead / sig / in / trailD / trailW).

## Verified (Playwright, 16 Dec 2026)
4,000 generated questions checked against Python `Decimal` (ROUND_HALF_UP and ROUND_DOWN): every rounding,
truncation, significant-figure count, unit conversion and both answers of every worked problem, the
answers written to the right number of decimal places or significant figures, no question already on a
mark; every tab × kind × step at three progress values at 1366×768, 1024×768, 1920×1080, 1280×720 and
390×844 (no NaN or hyphen minus, nothing off the board); 35 interaction checks (start, Show me, Back
mid-move, tab keys, Your own on every tab and its refusals, settings rework, tab remembered, `?tab=`, the
working enlarged, Enter).

Listed: toolLinks row under MA5-MAG-C-01 (after Scientific Notation); homepage Interactive card; series
`magnitude` (2 of 2 for now); related: Decimal Zoom Rounding, Real Numbers, Unit Conversion, Multiply and
Divide by 10. No quiz or worksheet of its own yet (the families come after Tool 3).
