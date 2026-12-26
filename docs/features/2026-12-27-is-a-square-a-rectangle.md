# Is a Square a Rectangle? Quadrilaterals and Their Properties (2026-12-27)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Properties of Geometrical Figures series** (MA4-GEO-C-01: content statement `classify-quadrilaterals`), with a paper lesson, **Fold It, Turn It**. Plan: project doc `claude/geometrical-figures-stage-4-plan.md`. Design: `claude/is-a-square-a-rectangle-design.md`.

**One idea: a shape has every name whose facts it has.** Students find the facts first, by folding, turning and measuring. Then a square is a rectangle because it has the one thing a rectangle needs, not because someone says so.

- Page `interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/`, source `tools/tool-shell/src/is-a-square-a-rectangle.html` (edit it, then `python3 build.py src/is-a-square-a-rectangle.html ../../interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/index.html` from `tools/tool-shell/`). Store `mmt.isASquareARectangle.v1`, test hook `window.__SQR__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/four.js`: quadrilaterals, their names and facts, their marks and diagonals, folds and half turns, and a pull that keeps chosen facts true. The Phase 4 quizzes and worksheets will use it.
- Paper lesson `…/is-a-square-a-rectangle/lesson-plan.html`: one page for the teacher, one page of six shapes to cut out with a table to fill in. No devices until the last ten minutes.

## The four tabs
1. **Go round it.** Name a quadrilateral in order round its corners; opposite and adjacent; its two diagonals. Push a corner in: when it passes a diagonal, the diagonal is outside and the shape is non-convex. Medium: which of these can't be its name (letters out of order). Spicy: how many quadrilaterals do four dots make? One, or three if a dot is inside the other three.
2. **Fold, turn, measure.** Predict what else is true of *every* parallelogram (kite, rhombus …). A half turn shows opposite sides, opposite angles and diagonals that bisect each other; a fold along a diagonal shows equal pairs, a bisected angle and 90° at the crossing; a fold down the middle shows equal diagonals. Then pull it: what stays is true of every one. Medium: from words to marks, and one fact against all six shapes. Spicy: start from two sticks (the diagonals) and say what shape they make.
3. **Clues.** Three clues, one at a time. After each: what **must** it be, what **could** it be, what **can't** it be? Name from the marks, not the looks. Medium: two clues that sound like a square and aren't enough. Spicy: which one more clue settles it, why another one doesn't, and which one says nothing new.
4. **More than one name.** Is a square a rectangle? What the name needs, check it, then the other way round, then the family (up a line is still true; each line down adds a fact). Medium: always, sometimes or never. Spicy: two names at once, and every name a shape has.

Explore on every tab has corners to pull and a challenge. *Your own*: four letters, a shape from its measurements, two clues, two names.

## Things to know
- **Six shapes, inclusive definitions** (Jeff, 27 Dec; NESA's and the site's): a square is a rectangle and a rhombus; a rhombus is a kite; a parallelogram is a trapezium (**at least one** pair of parallel sides). For a class whose textbook says *exactly one*, there is a note in Settings, on every opening card with a trapezium, and in the lesson plan.
- With these definitions a clue that says yes never rules a name out, so names have three states: certain ✓, possible ?, ruled out ✗.
- The marks and the name under a shape are true at every moment, also part-way through a movement. The name fades while the shape is moving.
- The reasons are folds and turns. The proofs with congruent triangles are Stage 5 (Definitions, Properties and Tests).
- Mixed opens on Mild.
- Tempting mistakes (Settings, off): a diagonal cuts it in half, so it is a fold line; it looks equal, so no mark is needed; a shape has only one name.

## Where Can C Go? is now listed for Stage 3 too (Jeff, 27 Dec)
`where-can-c-go/?tab=2&level=sweet&stage=3` under MA3-2DS-01 (`classify-shapes`): naming triangles by their sides. With `?stage=3` the tag says MA3-2DS-01 on those questions only; every other tab and level is still Stage 4. It is the By its sides tab because the first tab uses Stage 4 notation (△ABC, side *c* opposite ∠C) and the third the names acute-angled and obtuse-angled. Its general outcome was checked against the Department's Stage 3 unit; the 2022 syllabus' own dot points could not be opened from here.

## Checked
- 1,720 questions, about 303,000 checks, worked out again outside the page: every mark, length, angle and name is true of the shape it sits on, also part-way through a movement; every choice has a reason; no two choices are the same: 0 wrong. Every line of the clue table and the fact table was tried on 3,000 random shapes of each kind (2,800 table checks), and every "could be" has an example that keeps the clues: 0 wrong. All the words of the 120 named questions were read through.
- *Your own*: all 66 pairs of clues, all 30 pairs of names, 33 shapes and 8 sets of letters, good and bad: 0 errors.
- About 20,000 screens at seven sizes, and again with large text, in full screen, with the side panel off and on a phone held sideways: 0 labels on top of each other, 0 off the board. On a phone held sideways the opening card is taller than the screen and scrolls, as in the other tools.
- 8,536 random drags and presses in the last runs, with the names, facts, clues and test results worked out again after each one (about 40,000 checks): 0 wrong. Before that they found a folded half that went off the board, and a pair of sticks that looked parallel and wasn't named; both put right. Left as it is: on a phone, two letters can touch when a nearly flat shape is turned (4 times in 4,824 presses).
- Drags with a mouse and with real touches at three sizes; all 793 steps of 120 questions, there and back, with the arrow keys.
- The lesson plan: two pages when printed, and on a phone, a tablet and a laptop screen. The answers table was checked against the printed shapes.
- Not tested on a real iPad or interactive whiteboard, or with a class. The paper shapes haven't been cut out and folded.

## Next
Phase 3, *Must It Be?* (angle sums and reasons; the Stage 4 listing of All the Way Round goes then). Phase 4, the quizzes and worksheets.
