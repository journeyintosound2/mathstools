# How Far from the Middle? The Parts of a Circle (2026-12-30)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Length series** (MA4-LEN-C-01 `circles`). Plan: project doc `claude/length-stage-4-plan.md`. Design: `claude/how-far-from-the-middle-design.md`

**One idea: a circle is every place that is the same distance from one point.** Radii are equal because of that, and nearly every other fact about chords, triangles and sectors follows from it.

- Page `interactive-tools/stage-4/measurement-space/how-far-from-the-middle/`. Source `tools/tool-shell/src/how-far-from-the-middle.html` (edit it, then `python3 build.py src/how-far-from-the-middle.html ../../interactive-tools/stage-4/measurement-space/how-far-from-the-middle/index.html` from `tools/tool-shell/`).
- Test hook `window.__HF__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.howFarFromTheMiddle.v1`.
- New kit part `tools/relate/disc.js` (a circle and its parts; pieces cut from it, and their edges).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- In the series `perimeter` in `resources/toolMenus.js`, before Circumference of a Circle. **That tool and Find the Centre stay exactly as they are** (Jeff, 29 Dec 2026): only their menus change.

## NESA dot point
*Describe the relationships between the features of circles.* Find the Centre (tab 1) already names the parts and finds a centre. This tool is about how the parts depend on each other, saying so in words, and what is on the edge of a piece, which the circumference and sector work needs later.

## The four tabs
1. **How far?** Sweet: everyone stands 5 m from a post. Mild: a goat on a rope, a tap, a lamp (the circle, and everywhere inside it). Sweet to Medium: tins that just fit in a box. Medium: two posts at once, so places that are on both circles, none, one or two of them. Spicy: three circles that touch and the triangle between their centres, forwards and backwards. **Explore**: walk about with one or two posts and leave flags, with challenges. **Treasure hunt**: dig at a dot and be told how far, but not which way.
2. **Is it always?** Twenty statements, four to six at each level. Say always, sometimes or never; test it by dragging, one at random or a hundred at random; decide; then find the reason (Settings can leave the reason out). “I tried 100” is one of the wrong reasons. **Make it**: twenty-eight things to make, and eight of them can’t be made.
3. **What is on its edge?** Cut a piece out, run a finger round it, and lay its edge on a line, where the curve uncurls and keeps its length. How much of it is straight? Mild and Medium: which piece has this edge? Medium: part of a ring, and a semicircle with a bite. Spicy: two shapes joined, and what the join hides. **Which piece?**: quick ones.
4. **Say it, draw it.** Follow two to five lines of instructions, or choose the words that give exactly this picture. Count the radii and the chords. **Back to back**: some describe, the rest draw, and then check it line by line.

One or two teams, and **Your own** on every tab. With the calculator open on an iPad, the record steps aside until it is closed, so that the picture keeps its size.

## Words
*Middle* and *same distance* come first, then centre, radius, diameter, chord, arc, sector, segment, semicircle, quadrant. “Straight part” and “curved part” before perimeter. Arc lengths are only ever compared here, or shown to one decimal place in Explore: finding them is for Phases 3 to 5.

## Paper: Fold a Circle
Four levels, eight A4 pages each: how to run it · the answers, with what to do next for three kinds of exit slip · circles to fold (nobody has marked the centre) · a record sheet · eight always, sometimes or never cards · four back to back cards · a sheet about the edges of six pieces · exit slips (two to a page).

## Checked
- **The maths, by a second program** that reads the words and numbers off the questions: 4,000 questions, 8,020 tests of the twenty statements, and a search for each of the 28 “Make it” tasks (eight can’t be made). 0 wrong. Ten mistakes were planted first: it caught eight, and the other two never reached the screen, because the tool drops an answer that is there twice.
- **The layout**, on the finished version: 19,392 screens at 1366, 1024 and 1920 wide, on an iPad and a phone, with the largest text, with teams, in full screen and with the calculator open. No faults. Earlier runs, 4,133 screens from “Your own” among them, found letters of two points on top of each other, words off the left of the board and a number on a line too short for it; all fixed.
- **Hands**: 157 checks with a mouse at 1366 × 768 and 157 with touch at 390 × 844, 0 wrong.
- **Your own**: 334 entries, 149 taken, the rest refused with a reason. 0 wrong.
- **The lesson pages**: 300 checks, 0 wrong; four planted mistakes, four caught. Eight pages at each level, nothing past an edge, and all eight print buttons start a print.

## A fault found on the way, in every tool on this kit
For about half a second after **Next**, an answer card can be seen and pressed while the picture is still arriving, and **that press did nothing**. A teacher who answers quickly had to press twice. `tools/relate/stage.js` now finishes the movement first and then acts on the press, and this tool has it. The other 79 pages have their own copy of that code. `Claude outputs/lane1/press-early.py` puts the same line into them; it waits for Jeff's yes, and can go in with the next site build. Tried on a copy of the site: 79 pages, 673 early presses, none lost, no script errors.

## Small changes in the kit
`edge.js`: `brkE` takes `lo` (its words never start to the left of it). `stage.js`: the line above. Nothing else changed, and nothing changes for a tool until it is next built.

## Not checked
With a class, on a real phone or a classroom board, or with printed circles and real folding.
