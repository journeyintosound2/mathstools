# How Long Is the Edge? Square Roots and Cube Roots (2026-12-29)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Indices series** (MA4-IND-C-01 `roots`). Plan: project doc `claude/indices-stage-4-plan.md`. Design: `claude/how-long-is-the-edge-design.md`

**One idea: a root is an edge. √ asks for the edge of a square, and ∛ asks for the edge of a cube.**

- Page `interactive-tools/stage-4/number/how-long-is-the-edge/`. Source `tools/tool-shell/src/how-long-is-the-edge.html` (edit it, then `python3 build.py src/how-long-is-the-edge.html ../../interactive-tools/stage-4/number/how-long-is-the-edge/index.html` from `tools/tool-shell/`).
- Pages to print: `chart.html` in the same folder, edited directly. **Four** A4 pages: a times table chart, squares to cut out (areas 20, 30 and 50, a mystery square, and a strip marked in tenths), a page for students, a page for the teacher. One cell of the chart is 14 mm, and so is 1 on the squares and the strip, so print the first two pages together.
- Store `mmt.howLongEdge.v1`, test hook `window.__HLE__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/roots.js`: roots written in words and on the board, tiles and small cubes, the times table chart with a square on it, a cube with any edge, a square cut into blocks, two squares in one, and a row with roots worked out a step at a time.
- No quiz or worksheet of its own until Phase 5.

## The four tabs
1. **Find the edge.** 36 tiles make a square with an edge of 6, so √36 = 6. 27 small cubes make a cube with an edge of 3: the little 3 says three equal numbers are multiplied. From Mild some are left over, so the edge is between two whole numbers. At Medium, one number with tiles and with cubes. At Spicy, √900 by thinking in hundreds, and why √90 isn't 3.
2. **How far along?** Jeff's idea (28 Dec). Every number on a times table chart is the area of a rectangle, and the squares are on the diagonal. The class marks where the corner of a square of area 20 will land, then the square slides in: past 4 × 4, inside 5 × 5. The numbers then move from the columns to the lines, because column 5 goes from 4 to 5. Sweet stops at "between 4 and 5, nearer to 4". Mild tests halfway (4.5 × 4.5 = 20.25). Medium counts tiles: 4 of the 9 that make 25, so about 4.4, then tests 4.4 and 4.5 and checks with the calculator. Spicy: a cube root, and which whole numbers have a root between 6 and 7.
3. **Cut the square.** (2 × 3)² is 4 blocks of 9 tiles, so the index belongs to both numbers. √(4 × 25) is 2 blocks along, each 5 long. √324 = √4 × √81. √9 + √16 is two edges, end to end, and √(9 + 16) is one square: two rectangles are missing. √2 × √8 is a whole number.
4. **Where does it stop?** √(9 + 16) and √9 + 16: the bar works like brackets. Rows with roots, powers and brackets are worked out a step at a time, and at Spicy the class says how far the bar must go to make 70.

Explore with challenges on every tab: the corner of the square is dragged on tab 2, and the end of the bar on tab 4. Your own on every tab; on tab 4 a row can be typed, with buttons for √, ∛, ² and ³. **Tempting mistakes** are off to start with. Nothing typed is saved.

## With it
- **What Is It Made Of?** had one wrong question (Break it down, Spicy, with Tempting mistakes on): when the two numbers under the ring were 2 and 2, "Priya puts 4 in the ringed place. What went wrong?" had nothing wrong in it, because 2 + 2 and 2 × 2 are both 4. She puts 2 there now. It was found by reading every word of the tool again; the word list had been skipping the later steps.

## Checked
Every sum, choice, reason and picture label worked out again another way, for every question the lists can make (650) and several hundred random ones; 21 mistakes planted in the tool: 20 found once three gaps in the checker were closed, and the last (where a picture starts to move from) looked at by eye. All steps at nine screen sizes with no overlaps or cut-off labels; random moves in Explore; every challenge can be met; the drags tested with a mouse and with touch; 150 typed entries (they found a missing choice, "neither of them"); every ▶ Press row pressed and its answer read off the calculator. The four pages printed to a PDF and measured. Not tried on a real iPad, on paper or with a class.
