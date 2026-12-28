# The Missing Square: Finding a Side (2026-12-28)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Pythagoras series** (MA4-PYT-C-01 `problems`, finding an unknown side, exact or as a decimal). Plan: project doc `claude/pythagoras-stage-4-plan.md`. Design: `claude/the-missing-square-design.md`

**One idea: don't look for a side. Look for a square. Find the missing area, then go back to its side.**

- Page `interactive-tools/stage-4/measurement-space/the-missing-square/`. Source `tools/tool-shell/src/the-missing-square.html` (edit it, then `python3 build.py src/the-missing-square.html ../../interactive-tools/stage-4/measurement-space/the-missing-square/index.html` from `tools/tool-shell/`).
- Store `mmt.missingSquare.v1`, test hook `window.__TMSQ__`, `?tab=1..4` with `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/missing.js` (after `parts.js`, `sqline.js`, `dots.js` and `sides.js`). `sides.js` also changed: side labels sit fully outside their squares, a label that doesn't fit inside a square stays on the board, two handles, and lengths beside a triangle that has no squares yet.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly; the questions are in `LV`, and every answer is worked out from them).

## What moved
`squares-on-the-sides/find-a-side.html` had three tabs. **Find a side is replaced by this tool.** Right-angled? and Problems stay there until Phases 4 and 5, under the title "Right-Angled? Testing a Triangle, and Problems".

- Old links go to the right place: `find-a-side.html?tab=4`, and `squares-on-the-sides/?tab=4` without a `level`, open this tool on Side to side. `?tab=5`, `?tab=6` and `?p=box` still open `find-a-side.html`.
- Only the page around the engine changed in the frozen source. `python3 tools/pythagoras-quiz/build.py` was run again, and the four quizzes and the worksheet came out exactly the same.

## The four tabs
1. **Areas only.** Two squares are known, one is missing. No side lengths. Is the missing one the biggest (join two areas), or one of the smaller two (take one away)? Students drag a strip of area. Mild turns the triangle round. Medium says it in words and letters. Spicy shares one area into two equal squares.
2. **Side to side.** Sweet and Mild write the areas in full: 16 cm² + 25 cm² = 41 cm², so the side is √41 cm. Medium writes x² = 4² + 5², with other letters. Spicy: two equal sides, a hypotenuse twice as long, sides that are roots. Medium and Spicy start without a picture, and one press brings it.
3. **Exact or about?** Sweet: draw it, measure it, then swing the hypotenuse down onto the ruler. Mild: which two tenths is it between? Medium: exact, then a decimal, with every key on the MMT-100AU. Spicy: two triangles, where rounding too early goes wrong, and drawing a line exactly √13 cm long.
4. **What went wrong?** Sweet: how long could it be at all? Mild and Medium: someone's working, line by line (sides added, 5² as 10, joined when it should be taken away, stopped at the area). Spicy: a question with two answers, and a triangle with no right angle.

**Explore** on every tab, and **your own triangle**.

## Paper: Draw It, Measure It, Work It Out
Four levels, five pages each: how to run it, with answers · 24 cards to match in chains of four (triangle, squares you know, missing square, missing side) · a page to draw on, full size (one side drawn at Sweet, a grid at Mild, blank at Medium) · a record sheet (what is it between? measure, then work it out; within 2 mm) · an exit slip, two to a page.

At Spicy, students draw lines a ruler can't mark. In Phase 1 they found that squares of 3, 6, 7, 11, 12, 14, 15 and 19 cm² can't be made on dots. A right angle and a whole-number hypotenuse give the sides of six of those in one step (7 = 16 − 9). 6 and 14 need two steps.

## Checked
Every question's answers, wrong answers, working and picture worked out again from its numbers by a separate script; mouse and touch; phone, tablet and big-board sizes, and the largest text; your own triangles; the old links; and the print pages at all four levels, with every sum and every drawn triangle checked. Not yet checked with a class, or on a real phone or board.
