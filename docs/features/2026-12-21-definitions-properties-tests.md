# Definitions, Properties and Tests: Triangles and Quadrilaterals (2026-12-21)

Stage 5 teaching tool, Tool 5 of the Properties of Geometrical Figures series (Phase 7, the last tool of the series).
`interactive-tools/stage-5/measurement-space/definitions-properties-tests/`, source `tools/tool-shell/src/definitions-properties-tests.html`
(build from `tools/tool-shell/`: `python3 build.py src/definitions-properties-tests.html ../../interactive-tools/stage-5/measurement-space/definitions-properties-tests/index.html`).
MA5-GEO-P-02 (Path), content statement `proofs` ("Prove properties of isosceles and equilateral triangles and special quadrilaterals"). No Firebase.
localStorage `mmt.definitionsPropertiesTests.v1`; hook `window.__DPT__`. URL: `?tab=1..4` (one visit), `?write=bank|click`.

## Jeff's decisions (20 Dec 2026)
1. Reuse Prove It's proof builder (bank of lines / clicking the figure) and its checker for every congruence proof in this tool. Settings › "Your turn: write the congruence proof by" Choosing lines from a bank / Clicking the figure.
2. "Try to break a false test": every test is a shape held to the test's conditions that the class drags. A true test never breaks; a false one does, and the drag that breaks it is the counterexample.
3. The C family (Phase 8) gets FOUR student quizzes, not three (recorded in `claude/geometrical-figures-series-plan.md`).

NESA congruence tests only (SSS, SAS, AAS, RHS); SAS lines in order (side, angle between, side), as in Prove It. NSW reason wording.

Definitions used (the series plan's, researched 19 Dec 2026: the AMSI TIMES Years 9–10 modules, with the trapezium made inclusive to match Stage 4; so a square IS a rectangle and a rhombus, and a parallelogram IS a trapezium):
isosceles triangle two sides equal · equilateral all three sides equal · trapezium at least one pair of opposite sides parallel · parallelogram both pairs of opposite sides parallel · rectangle all angles right angles · rhombus all sides equal · square both a rectangle and a rhombus · kite two pairs of adjacent sides equal.

## Tabs
1. **What is a definition?** (8 shapes, in order or go to one): everything we know about the shape, marked → [which is the definition? the least we need to say] → the definition made LIVE: drag a corner, the shape stays itself and every property on the list stays ✓ → [is less enough?] → a weaker condition, live: drag it and it stops being the shape (the name and the family tree follow the drag: "This one is a trapezium") → can we say less? (a condition that IS enough: that is a test, proved in tab 3) → where it sits in the family tree.
2. **Prove a property** (9, in order): the base angles of an isosceles triangle are equal · each angle of an equilateral triangle is 60° · opposite sides and opposite angles of a parallelogram are equal · the diagonals of a parallelogram bisect each other · a rectangle is a parallelogram · the diagonals of a rectangle are equal · a rhombus is a parallelogram · the diagonals of a rhombus are perpendicular and bisect its angles · the diagonal between the equal sides of a kite bisects the angles at its ends. Steps: the question → what we know (and a construction, drawn in purple, where one is needed) → [Your turn: write the congruence proof] → the two triangles lifted out and matched → each line → the conclusion → the chain to the property, a reason at a time ([which reason?] votes) with each proved part marked in green → "Proved: … From now on we can use it as a reason".
3. **Prove a test** (16: 10 true, 6 false; in order, true only, ones that break, or go to one): the test as an if/then sentence → the shape held to the IF conditions → [will it always be …?] → **break it**: drag any corner. A false test breaks (the counterexample is named: one pair equal and the other parallel can be an isosceles trapezium; equal diagonals can be an isosceles trapezium; equal angles a rectangle; two pairs of adjacent sides a kite; perpendicular diagonals a kite; equal sides a rhombus) → the fix (the condition that makes it true). A true test holds however it is dragged → the proof (the same builder and chain as tab 2) → proved.
   True tests: both pairs of opposite sides equal → parallelogram; one pair equal and parallel → parallelogram; diagonals bisect each other → parallelogram; three right angles → rectangle; parallelogram with one right angle → rectangle; parallelogram with equal diagonals → rectangle; parallelogram with two adjacent sides equal → rhombus; parallelogram with perpendicular diagonals → rhombus; rhombus with one right angle → square; two angles of a triangle equal → isosceles.
4. **Use what's proven** (mixed, find the angle or length, or name the shape): numbers problems on figures (parallelogram angles, parallelogram diagonals, rectangle diagonals, rhombus, kite, isosceles, trapezium, a square and an equilateral triangle together) with a reason for every step; naming problems ("the diagonals bisect each other at right angles": parallelogram, then rhombus) climbing the family tree a reason at a time.

Steps in brackets appear when Settings › "Class tries first" is on (default).

## The maths (DOM-free)
- `dmaths.js` section: shapes as corner arrays plus conditions (`["eq","AB","CD"]`, `["par","AB","DC"]`, `["ra","DAB"]`, `["perp","AC","BD"]`, `["mid","AC","BD"]`, `["eqA","ABC","ACB"]`); M = where the diagonals cross.
- `dragShape(pts, i, T, cons)`: the dragged corner goes to the pointer and the others move as little as they can while every condition holds (Levenberg–Marquardt least squares, then a polish pass); `shapeOK` refuses a drag that would make the shape cross itself, go concave, flatten an angle under 14° or leave the board.
- `classify(pts)` (lengths within 1.2%, angles within 0.9°): the most special name (square > rectangle > rhombus > parallelogram > kite > trapezium > quadrilateral; triangles equilateral > isosceles), `ancestors` for the tree.
- `consMarks` draws the conditions as marks (ticks, chevrons, right angles, arcs); `autoMarks` marks everything true of a shape.
- Property and test proofs (`propProof`, `testProof`) carry a Prove It congruence problem (`congProblem` → `finish`) and a chain of reasoned lines; `UGEN` and `WGEN` make the problems in tab 4 (every labelled angle is re-measured off the drawing in the tests).
- Prove It's maths (`pmaths.js`: `checkProof`, `bankFor`, `RSN`) is reused unchanged apart from new reasons (properties and tests) in `RSN`.

## The board
Shape scenes (tabs 1 and 3, naming in tab 4): the live shape, its condition marks, the live name chip (`#bStat`: "✓ Still a parallelogram" / "✗ Not a rhombus: it's a kite") and the family tree (down the right; along the bottom on a board under 560 px, stepping aside while choices are up). Proof scenes reuse Prove It's figure, lifting and matching. Every frame is a pure function of (step, progress, the shape as dragged); Back plays every move in reverse. On a phone the board grows by the height of the choices so the figure does not shrink.

## Verified (Playwright, session scratch `/tmp/dpt`)
- Engine: every shape's definition instance is that shape and has every property; every weak instance meets its weak condition and is NOT the shape; 960 random drags keep every condition, the class and every property; every true test's hypothesis gives the conclusion and every false test's counterexample meets the hypothesis and is not the conclusion; every property and true-test congruence proof passes `checkProof`; 400 tab-4 problems with every labelled angle re-measured.
- Real-mouse drags on all 8 shapes (definition, weak, less); all 16 tests dragged: no true test broke in 40 drags, all 6 false tests broke; bank proofs for all 9 properties and 10 true tests accepted and a wrong last line refused; every congruence proof written by CLICKING the figure.
- Every step of all four tabs at 1366×768, 1280×720, 1024×768, 1920×1080 and 390×844: no label off the board or under the tree, status or choices, no overlaps, no panel or page overflow, no undefined/NaN. Every step walked forward and back with real animations (and Back mid-move) lands exactly where a direct jump does.
