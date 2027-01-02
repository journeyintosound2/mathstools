# How Wide Is It, on Average? Area of a Trapezium (rebuilt 2027-01-02)

Older tools, phase 6 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/measurement-space/area-of-a-trapezium/`. It was *Area of a Trapezium* (Nov 2026). The old name stays in the search words. MA4-ARE-C-01 (`trapeziums-rhombuses-kites`).

## What was wrong with the old one
Its three ways were right, and **all three are kept** (Jeff, 2 Jan 2027). But they were three films, one after the other, and nothing asked how they are the same.

## One idea
**A trapezium has a middle width. Every way of finding its area halves once**: the width, or the answer, or the height.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Middle width | More than the small rectangle, less than the big one; then turn the corners up | 14 − 6 isn't the middle width | One top corner is past the end | 42 cm² and 6 cm high: how long is the top? |
| 2 Two of them | Turn a copy, slide it or flip it? | (4 + 7) × 6 is too much | Then a rectangle, and when to halve | The bottom is missing |
| 3 Halve the height | Cut it halfway up, and turn the top half | Are the two halves the same? | It leans | Does it work on a triangle? |
| 4 Which way? (new) | Three pictures and three sums: match them | **Four students, and one of them is wrong** | Three trapeziums: which way keeps the numbers easy? | One rule for a trapezium, a parallelogram and a triangle |

- **The three ways are compared on part 4.** Each picture is made first, and then the class matches the sum to it. "Count the halves" finds the student who halved twice.
- **Drag the corners, the copy or the top half**, or choose. A wrong way is shown on the board.
- **Explore**: slide three corners (the top can be 0, or longer than the bottom), and try each way on the same shape. Challenges on every part.
- **Your own**: top, bottom, height and where the top starts.

## Built from
- Source `tools/tool-shell/src/area-of-a-trapezium.html` (the old page had no source), store `mmt.howWide.v1`, hook `window.__WIDE__`. Kit file `tools/relate/pieces.js`.
- The quiz and the worksheet creator have their own engines and are as they were, except that the worksheet creator names the tool.

## Checked
Every question, and about 380 typed ones, worked out again from the words on the page. Every step at nine screen sizes; the handles and the pieces dragged with a mouse and with touch at four sizes; 1,440 presses at random; every challenge can be met; the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
