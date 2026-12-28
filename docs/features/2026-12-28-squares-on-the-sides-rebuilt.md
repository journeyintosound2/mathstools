# Squares on the Sides, rebuilt (2026-12-28)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Pythagoras series** (MA4-PYT-C-01 `define`). Plan: project doc `claude/pythagoras-stage-4-plan.md`. Design: `claude/squares-on-the-sides-rebuilt-design.md`

**One idea: Pythagoras' theorem is about areas. In a right-angled triangle, the two smaller squares can be cut up to fill the biggest one, and in no other triangle.**

- Page `interactive-tools/stage-4/measurement-space/squares-on-the-sides/` (the same address as before). Source `tools/tool-shell/src/squares-on-the-sides.html` (edit it, then `python3 build.py src/squares-on-the-sides.html ../../interactive-tools/stage-4/measurement-space/squares-on-the-sides/index.html` from `tools/tool-shell/`).
- Store `mmt.squaresOnSides.v2`, test hook `window.__SOS__`, `?tab=1..4` with `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/sides.js` (after `parts.js`, `sqline.js` and `dots.js`).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly; the questions are in `LV`).

## Where the old tool went
The old tool had six tabs. Tabs 1 to 3 are replaced by this tool. Tabs 4 to 6 (Find a side, Right-angled?, Problems) are at **`find-a-side.html`** beside it, unchanged, until Phases 3 to 5 replace them.

- Its source is **frozen**: `tools/tool-shell/src/squares-on-the-sides-find-a-side.html`. The four Pythagoras quizzes and the worksheet creator are cut from it by `python3 tools/pythagoras-quiz/build.py`. Rebuilt after the move, every quiz and worksheet file came out exactly the same, so results and links carry on.
- **Later the same day (Phase 3):** Find a side moved to The Missing Square (`docs/features/2026-12-28-the-missing-square.md`). `find-a-side.html` keeps Right-angled? and Problems, and `?tab=4` now opens The Missing Square.
- Old links go to the right place: `?tab=5`, `?tab=6`, `?p=box`, and `?tab=4` without a `level` open `find-a-side.html`.

## Hands first
The class cuts and fills on paper before the screen shows it. Every question that has pieces says so on its card and links to the pages.

**Cut It, Fill It** (`pages.html`, four levels): how to run it, with answers · eight squares, 3 to 13 cm, to cut out and join in threes · a record sheet · two squares to cut up and fill a third with, true to size (cut lines printed at Sweet and Mild, drawn by the class at Medium, a triangle of their own at Spicy) · four triangles in a frame (Mild up) · the theorem in strips to put in order, with letters from Medium.

Of the 56 ways to choose three of the eight squares, 3 leave a right angle (3, 4, 5; 6, 8, 10; 5, 12, 13), 23 are too small together, 5 are too big, and 25 make no triangle. The page works this out itself.

## The four tabs
1. **Three squares.** Join three squares at their corners. The gap is a triangle. Do the two smaller ones match the biggest? Hold the corner of a page in it. Then a corner that opens and closes like a door, and the side with the biggest square, which gets the name hypotenuse because of what it faces. Medium starts from areas (5, 8 and 13), and names sides by their corners. Spicy is in words: how big, and how small, can the third square get?
2. **Fill it.** Drag the pieces: two equal squares cut along a diagonal, the cut through the centre, or four triangles in a frame. The pieces only slide. Then say how big the biggest square is, and stretch the triangle: the cut moves with it, and the pieces still fit. Medium: one square is missing. Spicy: no picture, or three squares into one.
3. **Always?** Sweet: no right angle, so there is a gap, or some left over. Make it fit. Mild: any right-angled triangle, with no numbers. Does trying a hundred prove it? Medium: a reason, with four triangles in a frame. Spicy: always, sometimes or never true.
4. **Say it.** Sweet: build the sentence from pieces, each one lighting up its square, then shorten it a part at a time to c² = a² + b². Mild: other letters. Medium: letters at the corners, and what went wrong? Spicy: take one square away, and one side that belongs to two triangles.

**Explore** on every tab, with challenges on the first three.

## Rules kept from Phase 1
A length is on an edge in cm, an area is inside in cm². The hypotenuse never gets a length before its square has an area. Words before letters. The first side is blue, the second orange, the third purple.

## Checked
Every question's answer, distractors and picture worked out again from its numbers by a separate script; every cut filled with random points to look for gaps and overlaps; mouse and touch; five window sizes, from a phone to a big board; Your own; the print pages at all four levels. Not yet checked with a class, or on a real phone or board.
