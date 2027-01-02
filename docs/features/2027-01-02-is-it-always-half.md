# Is It Always Half? Area of a Triangle (rebuilt 2027-01-02)

Older tools, phase 6 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/measurement-space/area-of-a-triangle/`. It was *Area of a Triangle — Half the Rectangle* (July 2026, rebuilt once in October). The old name stays in the search words. MA4-ARE-C-01 (`rectangles-triangles-parallelograms`), and MA3-2DS-03.

## What was wrong with the old one
Its three reasons were right, and all three are kept, in the same order. But they played by themselves, and the class was told at the start that it is half.

## One idea
**However the triangle looks, two of it make the rectangle.** The class says how much of the rectangle it is before anything is cut, and then tests it.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 In a rectangle | One cut from corner to corner: turn the piece round | The top isn't at a corner: two rectangles, each cut in half | Three triangles: which is the biggest? | **The top is past the end of the base**: a big one take away a small one |
| 2 Two of them | Turn a copy, slide a copy or flip a copy? | Any of its three sides | The top past the end, and then a rectangle | 24 cm² and a base of 8 cm: how high? |
| 3 Slide the top | Slide the top along: does the area change? | Longer sides, so more area? | Where would you slide it, to make it easy? | Share it into equal parts from the top |

- **Drag the piece or the copy**, or choose. A wrong way is shown on the board, with its gap.
- Comparing and choosing the height stay with *Which Height Goes with It?* (Jeff, 2 Jan 2027).
- **Explore**: slide the top and the end of the base. Turn the corners in, turn a copy against any side and see what shape it makes, or cut it from the top. Challenges on every part.
- **Your own**: base, height and where the top is, including past the end. When two of them make a rectangle, the words say rectangle.

## Built from
- Source `tools/tool-shell/src/area-of-a-triangle.html` (the old page had no source), store `mmt.alwaysHalf.v1`, hook `window.__HALF__`. Kit file `tools/relate/pieces.js`.
- The quiz and the worksheet creator have their own engines and are as they were, except that the worksheet creator names the tool.

## Checked
Every question, and about 430 typed ones, worked out again from the words on the page. Every step at nine screen sizes; the handles and the pieces dragged with a mouse and with touch at four sizes; 1,080 presses at random; every challenge can be met (one could not, and was changed); the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
