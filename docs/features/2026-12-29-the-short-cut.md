# The Short Cut: Problems with Pythagoras' Theorem (2026-12-29)

Stage 4 teaching tool, Phase 5 of the **Stage 4 Pythagoras series** (MA4-PYT-C-01 `problems`: solve practical problems, with a diagram). Plan: project doc `claude/pythagoras-stage-4-plan.md`. Design: `claude/the-short-cut-design.md`

**One idea: every problem is the same three moves. Find the right angle, find the missing SQUARE, then its side. Then check that it makes sense.**

- Page `interactive-tools/stage-4/measurement-space/the-short-cut/`. Source `tools/tool-shell/src/the-short-cut.html` (edit it, then `python3 build.py src/the-short-cut.html ../../interactive-tools/stage-4/measurement-space/the-short-cut/index.html` from `tools/tool-shell/`).
- Test hook `window.__ITCR__` (the name came with the shell from Is the Corner Right?), `?tab=1..4` with `?level=sweet|mild|med|spicy|mix`. `?p=box` opens the rod in a box.
- New kit part `tools/relate/short.js` (after `parts.js`, `sqline.js`, `dots.js`, `sides.js`, `missing.js` and `corner.js`). Those files didn't change. `scF` in it fits any length to the board: `sdF` in `sides.js` never draws below 1 px a unit, so long lengths ran off it.
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly). Every answer and chart is worked out from the numbers in it. Hook `window.__PAGES__`.

## What moved
**This tool replaces Pythagoras' Theorem: Problems.** `squares-on-the-sides/find-a-side.html` is now only a small redirect page:

| Old address | Opens |
|---|---|
| `find-a-side.html`, `?tab=6`, `squares-on-the-sides/?tab=6` | The Short Cut, Find the triangle |
| `?p=box` (either page) | The Short Cut, the rod in a box |
| `?tab=4` | The Missing Square |
| `?tab=5` | Is the Corner Right? |

**Its source, `tools/tool-shell/src/squares-on-the-sides-find-a-side.html`, stays**, because the four Pythagoras quizzes and the worksheet are cut from it (`tools/pythagoras-quiz/build.py`). Never build it back over the redirect. The quizzes and the worksheet didn't change; only their menus did.

## The four tabs
1. **Around or across?** A park, a field or a court. Guess how much shorter it is to cut across, before any working. The way across comes from its square, and two people walk to check. Sweet has whole numbers and Mild has decimals (a hockey field). Medium gives the way across and one side, and asks how much longer it is to walk round. Spicy: is it always shorter to cut across, and of all the rectangles that are 100 m round two sides, which one saves the most?
2. **Find the triangle.** Twenty-two short stories, such as a slide, a flagpole wire, a kite, a boat, a ladder, a gate, a TV, two posts. Where is the right angle, which side faces it, which square is missing? From Medium the picture is hidden: draw it first, then choose the sketch that matches. Some stories have a number that isn't needed, or units that don't match. Spicy: a ladder that slips, a snapped tree, two riders.
3. **Make a triangle.** There is no right-angled triangle yet, so make one. Sweet: between two points on a map grid. Mild: down the middle of an isosceles triangle, between two posts, or from the diagonals of a rhombus. Medium has two triangles that share a side, and a triangle that is really two. Spicy goes inside a box, and over two faces of it with an ant (both MA5-TRG-P-01, and marked so on the board).
4. **Not only squares.** *Goes further than the dot points, and says so.* Half-squares (Sweet), semicircles (Mild), then equilateral triangles, and strips of the same width, which don't work (Medium). One big pizza, or two smaller ones? Spicy: two crescents whose area has no π in it, and why any shape works when it is the same shape on every side.

**Explore** on every tab, each with challenges, and **your own problem** on every tab.

## Words
- The first two lines of working are areas: "144 + 25 = 169, so the square on it is 169". The length comes from the area.
- Sweet and Mild write areas in full. x² starts at Medium.
- Every problem ends with "How can you tell that this makes sense?" (longer than each side, shorter than both together; or shorter than the hypotenuse).
- Round only at the end. "About" goes with every rounded answer.

## Paper: Corner to Corner
Four levels, five pages each: how to run it with answers and a quick-check table · predict from corner to corner, then measure (door, desk, whiteboard, window: things a 5 m tape can reach) · step it out, and a basketball court that is too long for the tape · 24 cards that match a story, its sketch and its missing square, in pairs with the same two numbers · exit slips, two to a page.

Predict first, on paper, and only then measure. Within 2 cm is a match. If it doesn't match, is it the measuring, or isn't the corner a right angle?

## Checked
Every question's answers, wrong answers, working and picture worked out again from its numbers by a separate script; mouse and touch, with every Explore challenge done; phone, tablet and big-board sizes, the largest text, and the calculator open; your own problems, sensible and not; the old links; and the print pages at all four levels. Not yet checked with a class, or on a real phone or board. Labels are a little over 10 px at 1024 wide with the largest text and the calculator open.
