# Squares on the Sides: Pythagoras' Theorem — Stage 4 teaching tool (2026-12-18)

Phase 11 of the trigonometry series (Tool 7). Filed under **MA4-PYT-C-01** (content statements `define`, `problems`), and
cross-listed under **MA5-TRG-P-01** `three-dimensional` through `?p=box` (Pythagoras twice in a box). Tool only: the
quizzes and worksheet creator are Phase 12. Project docs: `claude/squares-on-the-sides-design.md`,
`claude/trigonometry-series-plan.md`.

Jeff's decisions (18 Dec 2026):
1. The proof is the **squares on the sides cut and moved** (Perigal's dissection, 1873), not a static picture.
2. The tool covers **the converse and Pythagorean triads** (its own tab).
3. Same day: the Unit Circle worksheet creator's "Two answers in a triangle" section (printed J) is **on by default**.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/squares-on-the-sides.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/squares-on-the-sides.html ../../interactive-tools/stage-4/measurement-space/squares-on-the-sides/index.html` |
| `interactive-tools/stage-4/measurement-space/squares-on-the-sides/index.html` | The built page (never edit it) |

localStorage `mmt.squaresOnSides.v1` (settings only). URL `?tab=1..6` opens a tab for one visit; `?p=box` opens tab 6 on
the box (12 × 4 × 3 → 13) and shows the outcome tag MA5-TRG-P-01. Test hook `window.__SQS__`.

## The six tabs

Colours throughout: side **a** blue, side **b** orange, the hypotenuse **c** purple, the unknown pink, the answer green.

1. **The hypotenuse.** A right triangle; the side opposite the right angle is named; it is the longest side (dimension
   lines); why (90° is the biggest angle). Drag the corners (↑ ↓): it stays the longest. Your turn: triangles turned and
   flipped, some with no right angle (a "No hypotenuse" chip), click the hypotenuse, Check, Another.
2. **Squares on the sides.** A right triangle on a grid of unit squares; a square built on each side; count the two
   smaller squares; the tilted square counted as the square around it less four triangles; compare; predict "does it
   always work?"; drag the corners; then **open or close the angle**: more than 90°, the square on the longest side is
   more; less than 90°, it is less; only a right angle makes them equal (the converse, seen). The rule.
3. **Cut and move** (the proof). The bigger of the two smaller squares is cut through its centre, parallel to the
   hypotenuse and at right angles to it: four equal pieces. They slide, **without turning**, into the corners of the
   square on the hypotenuse; the other small square slides into the gap in the middle. Nothing left over: c² = a² + b².
   Any right triangle: drag the corners, the slider plays the pieces back and forth, "Watch it again". Setting: a second
   proof (four copies of the triangle in a square of side a + b, rearranged). Last step: the theorem in words, and a
   short history (Pythagoras c. 500 BCE; Plimpton 322, c. 1800 BCE; Perigal 1873).
4. **Find a side.** The triangle; is x the hypotenuse or a shorter side (choose, setting); estimate first on the scale
   drawing (drag the pink bar or ↑ ↓, setting); square the sides we know; add, or take away; undo the square (exact
   √41, and to 1 or 2 decimal places); every keystroke on the MMT-100AU calculator (C docks it; "Press them" plays them);
   the answer with a check (longer than / shorter than, and against the estimate). Optional tempting mistake (adding
   when x is a shorter side). Contexts: a ladder, a ramp, a kite, a TV screen, a gate brace (all made up). Triangles can
   be turned and flipped (setting).
5. **Right-angled?** (the converse). Build the triangle from three lengths with a compass; join it; the longest side;
   predict the angle opposite it; square each side; compare (bars); measure the angle; the verdict; is it a
   **Pythagorean triad** (whole numbers that fit), with its family (3, 4, 5 × 2, × 3, …). Contexts: a builder checking a
   corner, a garden bed frame, a shade sail.
6. **Problems** (draw a diagram first). A park's diagonal (how much shorter), a tent's height, distance on a map grid,
   will it fit (diagonal of a box bottom), fencing a triangular bed, and **Pythagoras twice in a box** (the floor's
   diagonal kept exact as √n, then the triangle standing up).

Settings (each shows only on its tab): number family (tab 2), side to find, answers (right or not, tab 5), problem kind,
numbers (triads / whole / one decimal place / mixed), contexts, exact and decimal, decimal places, turn and flip, no right
angle in Your turn, predict, estimate, tempting mistake (off), the second proof (off).

## Engine notes

- Keyed sprite scenes per step, blended (Back plays every motion in reverse); `declutter()` places labels by priority with
  alternatives and drops low-priority ones (grid ticks, a repeated side length) when they would collide.
- `perigal(a, b)` builds the dissection: pieces by `clipHalf`, each moved by a pure translation `T`; `fourTri(a, b)` the
  second proof.
- Squares are exact: `sqv` and the sums round to 6 decimal places (`rx`), so 1.95² is 3.8025, not 3.8.
- Side labels: with the squares drawn, a side's length sits just inside its own square when there is room, else inside
  the triangle, else past the square (`inSideLab`, `outLab`, `outPos`).
- `HIDE(k, s)` is the identity hook a later quiz will mask answers through (as in the other tools).

## Verified (Playwright)

- Maths: 3,240 generated questions over every setting (c² = a² + b², x re-derived, side and number rules, contexts,
  tab 5 comparison and angle (obtuse when c² is more), triad families, tab 6 answers incl. the box diagonal and "will it
  fit"); the dissection's four pieces + the small square have the area of the square on the hypotenuse and every moved
  vertex lies inside it. 6,881 scenes with no NaN, no "undefined", no hyphen used as a minus.
- The calculator: 56 non-exact questions played on the real MMT-100AU page; every display matches the board.
- Layout: 1,679 frames (every step of 7 questions a tab) at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844: no
  label outside the board, no overlapping labels (one turned-triangle case on a phone), no sideways scroll.
- Interaction: real-mouse drags on tabs 1, 2 (sides and the angle), 3 (and the slider), the estimate keys, Your turn
  (click, Check, Another), own questions and their refusals, Back mid-animation, Show all, every tab played forward and
  back with the animation on, Watch it again.

## Next

Phase 12: the Pythagoras family (student quizzes and a worksheet creator built from this tool's engine).
