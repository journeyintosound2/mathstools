# Is the Corner Right? The Converse, and Triads (2026-12-29)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Pythagoras series** (MA4-PYT-C-01 `problems`: use the converse, and Pythagorean triads). Plan: project doc `claude/pythagoras-stage-4-plan.md`. Design: `claude/is-the-corner-right-design.md`

**One idea: three lengths can tell you about a corner. Compare the areas first, then see the angle.**

- Page `interactive-tools/stage-4/measurement-space/is-the-corner-right/`. Source `tools/tool-shell/src/is-the-corner-right.html` (edit it, then `python3 build.py src/is-the-corner-right.html ../../interactive-tools/stage-4/measurement-space/is-the-corner-right/index.html` from `tools/tool-shell/`).
- Test hook `window.__ITCR__`, `?tab=1..4` with `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/corner.js` (after `parts.js`, `sqline.js`, `dots.js`, `sides.js` and `missing.js`). Those files didn't change.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly; the triangles are in `LV`, the cards in `DECK`, and every answer and chart is worked out from them). Hook `window.__PAGES__`.

## What moved
`squares-on-the-sides/find-a-side.html` had two tabs left. **Right-angled? is replaced by this tool.** Only Problems stays there, until Phase 5, under the title "Pythagoras' Theorem: Problems".

- Old links go to the right place: `find-a-side.html?tab=5` and `squares-on-the-sides/?tab=5` open this tool. `?tab=6` and `?p=box` still open Problems.
- Only the page around the engine changed in the frozen source. `python3 tools/pythagoras-quiz/build.py` was run again, and the four quizzes and the worksheet came out exactly the same.

## Words
- Say **right angle**. Never "is it square?": in this series a square is an area.
- Two smaller squares, together, against the biggest: **too big** (the corner is narrower than a right angle), **too small** (wider), **just right**.
- "Yes, a right angle" comes from the converse. "No" comes from the theorem: if the corner were right, the areas would match. Spicy asks for that reason.
- A measured length is only right to the nearest millimetre, so measured sides say "as near as a ruler can tell" (Medium) or "could be a right angle" (Spicy).

## The four tabs
1. **Too big, too small?** Look at the corner and say what you think. Then square, join, compare, and only then see the angle. Sweet shows the squares; Mild has near misses (4, 7, 8 is 89.0°; 8, 9, 12 is 89.6°); Medium gives the triangle in words, and measured lengths; Spicy asks what the third side could be.
2. **Triads.** Sweet pairs square number cards. Mild tests three whole numbers. Medium finds the one that is missing, and meets right-angled triangles that aren't triads (which multiple would be?). Spicy: a border of small squares makes a triad, and can all three be odd?
3. **Make it bigger.** Every side twice, three or ten times as long, and what happens to the areas. Mild also works back to the smaller triad. Medium finds a side without squaring anything. Spicy makes a near miss bigger (it still misses), and adds 1 to every side.
4. **Theorem or converse?** Is the right angle known, or wanted? Sweet and Mild sort questions from life. Medium: an area that needs a right angle first, four-sided figures that need both, and working with one wrong line. Spicy: why the converse is true, and statements that aren't true backwards.

**Explore** on every tab (three sides and a corner; a map of triads that keeps what the class has found; one triangle to make bigger; a pile of questions to sort), and **your own three lengths**.

## Paper: Square Up
Four levels, six pages each: how to run it, with answers · six triangles at actual size, one of them a near miss that fools the eye · a sheet to test them on · the outdoor sheet · 24 square number cards that make eight triads, using every card · an exit slip, two to a page.

Outside: mark a 3 m and 4 m corner by eye, measure from end to end, read from the chart how many degrees out it is, and move it until it is right. Medium marks out a rectangle from a triad and checks both diagonals. Spicy marks one out with no triad in it, and tests a corner that is bigger than the tape. It needs a tape of 5 m or longer. On a wet day, masking tape on the floor, with every metre read as 10 cm.

## Checked
Every question's answers, wrong answers, working and picture worked out again from its numbers by a separate script; mouse and touch, with every Explore challenge done; phone, tablet and big-board sizes, the largest text, and the calculator open; your own lengths, sensible and not; the old links; and the print pages at all four levels, with every triangle measured, every chart worked out again, and the cards solved. Not yet checked with a class, or on a real phone or board. Labels are a little over 10 px at 1024 wide with the largest text.
