# Can You Make It a Rectangle? Area of a Parallelogram (rebuilt 2027-01-02)

Older tools, phase 6 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/`. It was *Area of a Parallelogram & Rhombus* (Nov 2026). The old name stays in the search words. MA4-ARE-C-01 (`rectangles-triangles-parallelograms`), and it is listed under MA3-2DS-02 and MA3-2DS-03 too.

## What was wrong with the old one
The cuts and the strips were right, and they are kept. But the class watched the pieces move. It never chose where to cut, and nothing went wrong if the cut was a poor one.

## One idea
**Cut it, move a piece, and there is still the same amount of paper.** If you can make it a rectangle, you can count rows of squares.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Rows of squares | How many in a row, and how many rows? | Most of the squares have rubbed off | 5.5 by 4: what about the halves? | 45 cm² and 6 cm long: how high? |
| 2 Cut and slide | **Three cuts to choose from, and each one is tried**; then where does the piece go? | The sloping side isn't a side of the rectangle | It leans past its base: how wide should each strip be? | One shape, two rectangles: the long side with the short height |
| 3 A rhombus | Four pieces from its diagonals: how do they make a rectangle? | Is its area p × q? | Two rectangles: which diagonal do you halve? | A rhombus is a parallelogram: two ways, one area |

- **Drag the piece**, or choose where it goes. Where it is put down is the class's answer.
- **Wrong choices are tried on the board**: cut across the middle and both halves still lean; turn the piece round and it lands on top.
- **Choosing the height** stays with *Which Height Goes with It?* (Jeff, 2 Jan 2027): this tool is one shape, cut and moved.
- **Explore**: slide the top, the end of the base and the cut; the shape is cut into as many pieces as it needs. Challenges on every part.
- **Your own**: base, height and how far it leans; or two diagonals.
- **Squares**: on at Sweet and Mild, off at Medium and Spicy; a setting changes it.

## Built from
- Source `tools/tool-shell/src/area-of-a-parallelogram.html` (the old page had no source), store `mmt.makeRect.v1`, hook `window.__RECT__`.
- **New kit file** `tools/relate/pieces.js`, shared by the three area tools: a shape cut into pieces, and the pieces moved.
- The quiz and the worksheet creator have their own engines and are as they were, except that the worksheet creator names the tool.

## Checked
Every question, and about 250 typed ones, worked out again from the words on the page. Every step at nine screen sizes; the handles and the pieces dragged with a mouse and with touch at four sizes; 1,080 presses at random; every challenge can be met; the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
