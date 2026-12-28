# How Big Is the Square? Squares, Areas and Sides (2026-12-28)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Pythagoras series** (MA4-PYT-C-01 `define`, MA4-IND-C-01 `roots`). Plan: project doc `claude/pythagoras-stage-4-plan.md`. Design: `claude/how-big-is-the-square-design.md`

**One idea: a square number is the area of a square, and a square root is its side. You can know how big a square is before you know how long its side is.**

- Page `interactive-tools/stage-4/measurement-space/how-big-is-the-square/`. Source `tools/tool-shell/src/how-big-is-the-square.html` (edit it, then `python3 build.py src/how-big-is-the-square.html ../../interactive-tools/stage-4/measurement-space/how-big-is-the-square/index.html` from `tools/tool-shell/`).
- Store `mmt.howBigSquare.v1`, test hook `window.__HBS__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/dots.js` (after `parts.js` and `sqline.js`).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly; the questions are in `LV`). No quiz or worksheet creator until Phase 6.

## Rules for the whole series
1. A length is written on an edge, in cm. An area is written inside the shape, in cm².
2. The longest side of a right-angled triangle never gets its length before the area of its square.
3. Words before letters. a² + b² = c² first appears in Phase 2.
4. The class builds, cuts, fills and measures.
5. The squares fade as the levels go up, and one press brings them back.

**This tool and its pages never say Pythagoras or hypotenuse.** The class finds "square how far across, square how far up, add them" for itself. The last step asks if a pattern that has worked every time can be trusted, and says that the next tool shows why.

Colours, kept for the next phases: across is blue, up is orange, the square is purple, the corner triangles are red.

## The four tabs
1. **Side to area.** Count the squares, then 5² beside 5 × 2 (a strip, never "5 doubled" in words alone). Mild: 2.5 cm in four parts, and what 4 + 0.25 leaves out. Medium: sides twice as long cover 4 times as much, or the x² key. Spicy: from 30² to 31² and 29², two strips and a corner.
2. **Area to side.** Pull the corner until the area is 49. Mild: whole centimetres jump past 20, but as the square grows it passes 20 on the way, so its side is √20 cm. Medium: exactly, and as a decimal. Spicy: cut two squares from corner to corner and make one, or 4 times the area.
3. **Tilted squares.** On 1 cm dots, 2 across and 1 up. The slanted side can't be counted, so find the area first: the square around it less four corners. Then the side. Then the corners swing in, and the square in the middle gives the same area. Spicy: in words only, or four triangles round a square.
4. **Which can you make?** Sweet: make 5 cm². Mild: hunt for every area from 1 to 10 or 11 to 20, look down the columns, and say why 7 can't be made. Medium: use the pattern both ways. Spicy: can you make 45? Which areas can be made in two ways?

## Also
- **Explore** on every tab, with challenges: the square and the strip, any area up to 150, any leaning square with its corners around it or cut up inside, and a chart of the areas from 1 to 20.
- **Your own** on every tab. Nothing typed is saved.
- Settings: what if questions, checking another way, the small squares, and the area shown while the class pulls or drags (off makes them work it out).

## The dot paper lesson (`pages.html`)
How to run it with the answers, 1 cm dot paper, a hunt sheet, squares that lean (the upright square and its corners are drawn at Sweet, the upright square at Mild, only the leaning square at Medium, only one side at Spicy), and two squares to cut out and make into one. Everything is true to size at 100%.
