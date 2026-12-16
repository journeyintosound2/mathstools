# Scientific Notation: The Size Line (2026-12-16)

Stage 5 teaching tool, the first of three for **Numbers of any magnitude (MA5-MAG-C-01)**. It covers two of
the four content statements: *identify and describe very small and very large measurements* (`small-large`)
and *express numbers in scientific notation* (`scientific-notation`). Tool 2 (Rounding and significant
figures) and Tool 3 (Absolute and percentage error) follow; then the quizzes and worksheets. Plan:
project doc `claude/numbers-of-any-magnitude-plan.md`; design: `claude/scientific-notation-design.md`.

- Page `interactive-tools/stage-5/measurement-space/scientific-notation/` (the syllabus files the focus
  area under Measurement and space). Source `tools/tool-shell/src/scientific-notation.html`; build from
  `tools/tool-shell/`: `python3 build.py src/scientific-notation.html ../../interactive-tools/stage-5/measurement-space/scientific-notation/index.html`.
- localStorage `mmt.sciNotation.v1` (settings only); `?tab=1|2|3|4` opens a tab for one visit; test hook
  `window.__SN__`. No Firebase.

## The one picture: the size line
Every step to the right is × 10, every step to the left ÷ 10; a tick per power of ten, the steps 2 to 9
between them when there is room, and the prefixes (nm, µm, mm, cm, m, km, Mm, Gm, Tm) under their powers
(cm for lengths only; no prefixes for long times). The camera is a sprite, so the line zooms and pans
smoothly and Back plays every move in reverse.

## Four tabs (keys 1 to 4)
1. **Very big, very small.** *Where does it go?*: a real thing (17 lengths, 11 masses, 10 times, with
   sources in a comment above `OBJ`) placed beside a reference (a person, an apple, a heartbeat), estimate
   first by dragging it onto the line (Settings: Estimate first), then the value, the prefix (the biggest
   one at or below its first digit, never centi) and scientific notation. *How many times?*: two things,
   count the × 10 steps between them, then divide the front numbers. *Change the prefix*: 5 km in mm as
   steps between the two units; the amount never moves, only the unit we count in.
2. **Write it.** A place value tape with the point fixed between the ones and the tenths ("the point
   stays"); the digits travel (`hop` is a live step), and the power keeps it true. Big numbers, small
   numbers (÷ 10ⁿ = × 10⁻ⁿ), back to a decimal (zeros hold the places), a calculator display (E means
   × 10 to the power), and a measurement with a prefix (120 nm = 120 × 10⁻⁹ m = 1.2 × 10⁻⁷ m, adding the
   indices). Place headings as powers, words or both (Settings). Optional: on the size line, the tempting
   mistake (counting zeros; a negative power for a number between 0 and 1).
3. **Order.** Write any decimals in scientific notation, then **power first** (chips in lanes by power),
   **then the front number** where powers are shared, then each at its exact place on the line, then the
   order with < signs. Chips never overlap (each takes the lowest free level).
4. **Calculate.** (a × 10ᵐ) × or ÷ (b × 10ⁿ): group front numbers and powers, a marker starts at the first
   number, the powers are steps (a live step, "add the indices" / "subtract the indices"), the front
   numbers slide it along (or back), tidy up if it passed a rung, then the calculator agrees. *Estimate*:
   round each front number to 1 significant figure first (marked under the line), answer to 3 significant
   figures. Five contexts (sunlight to Earth, a line of red blood cells, the Earth's mass ÷ the Moon's,
   computer ticks in a day, viruses across 1 mm).

Your own (pencil, or Y): tab 1 a thing from the list (and a second to compare) or "5 km in mm"; tab 2 any
number, 3.2 × 10^5, 3.2E5 or "120 nm"; tab 3 two to six numbers with commas; tab 4 two numbers with × or ÷.
Refusals say why (a front number of 32, kiloseconds, zero, more than 14 places on the tape...).

## Maths
Numbers are exact decimals `{s, d, e}` (digits as a string, so 1.42 × 10¹⁷ is never a float); `mulD`,
`divD` (exact or to n figures), `roundSig`, `pow10`; display groups digits in threes with a narrow
no-break space. Negatives print with a real minus everywhere.

## Verified (Playwright, 16 Dec 2026)
3,000 generated questions re-derived with floats (prefix changes, comparisons, scientific notation with a
front number from 1 to 10, order, products and quotients, estimates within a factor of about 2); every
tab × kind × step at three progress values at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 (no
NaN / undefined / hyphen minus, no board text off the board); 40 interaction checks (real-mouse drag of
the estimate, "Show me" label, Back mid-move, tab keys, Your own on every tab and its refusals, settings
rework, tab remembered, `?tab=` not saved, the working enlarged, Enter for a new question).

Listed: toolLinks row first under MA5-MAG-C-01; homepage Interactive card; toolMenus series
`magnitude` ("Numbers of any magnitude", one tool for now), related tools (Powers Ladder, Multiply and
Divide by 10, Unit Conversion, Index Laws, Decimal Zoom Rounding). No quiz or worksheet of its own yet
(the whole-topic quiz and worksheet show in its Explore more menu).
