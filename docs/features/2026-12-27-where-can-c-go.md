# Where Can C Go? Types of Triangles (2026-12-27)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Properties of Geometrical Figures series** (MA4-GEO-C-01: content statement `classify-triangles`: label triangles with text and symbols; classify and describe acute-, right- and obtuse-angled, equilateral, isosceles and scalene triangles). Plan: project doc `claude/geometrical-figures-stage-4-plan.md`. Design: `claude/where-can-c-go-design.md`.

**One idea: a shape is its facts, not its looks.** A and B stay still and C can go anywhere. Hold one fact true and find every place C can go: the places make a line, a circle or a region, and that is what the kind of triangle *is*.

- Page `interactive-tools/stage-4/measurement-space/where-can-c-go/`, source `tools/tool-shell/src/where-can-c-go.html` (edit it, then `python3 build.py src/where-can-c-go.html ../../interactive-tools/stage-4/measurement-space/where-can-c-go/index.html` from `tools/tool-shell/`). Store `mmt.whereCanCGo.v1`, test hook `window.__WCG__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/tri.js`: names, marks, whole-degree angles that add to 180, `locOf` (every place for a corner that keeps a fact true), `snapC` (a dragged corner lands exactly on one when it is close), and the drawing. The Phase 4 quizzes and worksheets will use it.

## The four tabs
1. **Read the marks.** △ABC, side *c* opposite ∠C, equal marks, the right-angle box, and which angles are equal (fold it in half). Then a triangle that looks isosceles with no marks: *do we know?* Pull a corner; nothing had to stay. Mark it, pull again, and C stays on a line. Medium: which picture says PQ = PR and ∠P = 90°? Spicy: only one thing is marked; which of these three **must** be true, and which only looked true?
2. **By its sides.** Drag C until two sides are equal, mark the place, find another. What would every place make? One line and two circles. Where all three cross, all three sides are equal, on the isosceles line: so **an equilateral triangle is isosceles too**. Medium: AB is 6 cm, AC is 4 cm and it is isosceles; how long is BC? (With 2 cm there is only one answer.) Spicy: C has to be on a line 4 cm above AB; how many places? 5, then 3, then 1 as the line goes up.
3. **By its angles.** Paint the board by the largest angle. Right-angled is only the edges: a line at A, a line at B, and the circle that the corner of a sheet of paper makes as its edges slide on A and B. Move C a tiny bit off an edge and it is 88°, so it is acute. Medium: can a triangle have two right angles? The two sides never meet. Spicy: every right-angled place on a line, and the kinds in between.
4. **Two names.** Fill a 3 × 3 table, sides by angles. Put the two maps together: 7 of the 9 boxes can be made. Medium: can a triangle be right-angled and equilateral? Spicy: every place that makes a right-angled isosceles triangle (6), or two lengths and a right angle (2 different triangles).

Explore on every tab has corners to drag and a challenge. *Your own*: letters and marks, three lengths, two angles. Lengths that can't make a triangle say why.

## Things to know
- **Isosceles is at least two equal sides** (Jeff, 19 Dec). The class sees why before it is said.
- The picture never says more than the marks. In tab 1 nothing is measured until *Measure* is pressed in Explore, and Explore keeps *for certain* apart from *just now*.
- Mild opens on the map story; New question then mixes it with single triangles, turned round. Shapes are turned from Mild up.
- A corner that is let go close to a special place lands on it exactly, so "equal" and "90°" are true, not nearly true. Angles are written in whole degrees that add to 180.
- The circle with AB as its diameter is *found* here, not proved. The proof is Stage 5 (Circle geometry).
- "The two sides never meet" (two angles that add to 180° or more) is the reason used for *at least two acute angles*. The 180° proof is Phase 3.
- Tempting mistakes (Settings, off): the equal angles are always at the bottom; it leans over, so it isn't isosceles; two acute angles make it acute-angled; a right-angled triangle can't be isosceles.
- A paper version of the circle: two pins and the corner of a sheet of paper.

## Two small faults put right the same day (Jeff, 27 Dec)
- **The docked calculator on a phone held sideways.** Its top, with the close button, was off the screen in the quiz families from Pythagoras on. `size()` now never makes it taller than the screen, and hides its title and note when the screen is short. Changed in the 19 sources (`tools/*-quiz/parts/*_end.js`) and the 108 built scripts, and the pages' `?v=` with them. A family built again from its sources comes out the same.
- **A quiz title under the first top-bar button on a 1366-wide laptop.** `FIT_JS` in `tools/build-links.mjs` measured the bar before the level's name was in it. It now measures again when a button changes size. The change reaches each page when the full `build-links` runs in the site build.

## Checked
- 8,000 questions, about 620,000 checks: every answer worked out again outside the page (triangles from their corners, places on a line counted by stepping along it, third sides from the triangle inequality), every choice has a reason, and no two choices are the same: 0 wrong. Reading the words found one fault that the check couldn't: *at least one* acute angle is true of every triangle, so it can't be a wrong choice. That question now asks for the fewest.
- About 10,000 screens at ten sizes, in large text, in full screen, with the extra questions off and the tempting mistakes on: 0 labels on top of each other, 0 off the board.
- 5,700 random drags and presses, with the name, the lengths, the angles and the marks on the card worked out again after each one: 0 faults in the last runs. Before that it found a corner that opened outside the board, and two lengths written the same that weren't equal; both put right. Left as it is: in a very small triangle a tick mark can touch an angle's number (3 times in 3,320 presses).
- Drags with a mouse and with real touches at three sizes; all 352 steps of 50 questions, there and back, with the arrow keys.
- Quiz titles: 1,089 screens at 1366, 1180 and 1024 wide, 0 under a button (36 before). The pages get it from the next full `build-links`.
- The calculator: 125 quiz pages at four sizes, always whole and on the screen. Three families built again from their sources came out identical.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 2, *Is a Square a Rectangle?* (quadrilaterals), with a one-page paper lesson of shapes to fold and turn. Then Phase 3, *Must It Be?* (angle sums and reasons; the Stage 4 listing of All the Way Round goes then), and Phase 4, the quizzes and worksheets.
