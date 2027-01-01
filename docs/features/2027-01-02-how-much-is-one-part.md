# How Much Is One Part? Fraction of an Amount (rebuilt 2027-01-02)

Older tools, phase 5 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-3/number/fraction-of-amount-division/`. It was *Fraction of an Amount — Divide, Then Multiply* (Nov 2026). The old name stays in the search words. MA3-RQF-02 (`fraction-of-quantity`, and now `build-whole`), and it is listed under MA3-RQF-01, MA3-MR-02 and MA4-FRC-C-01 too.

## What was wrong with the old one
The bar and the five ways to write it were right, and both are kept. But a switch did the thinking: the class watched the numbers fly. It only went one way, from the whole to the part.

## One idea
**The bar is the whole amount. Cut it into equal parts, and ask how much one part is.** Everything else follows: take some parts, find all of it from some of it, or compare parts of different wholes.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Find it | 1/4 of 20: how many parts, and how much is one? | 2/5 of 20: more or less than half, one part, two parts, the rest | 3/4 of 1 hour, 3/10 of 1 metre: a smaller unit first | **3/4 of a number is 18**: more or less than 18, where does the 18 go, one part, all of it |
| 2 Write it | Where are 20 ÷ 5 and 2 × (20 ÷ 5) on the bar? | Which one is the odd one out? (20 ÷ 2) × 5 is | (2 × 20) ÷ 5: why is it the same? | 10 × 2/5 and 2/5 of 10: always, sometimes or never the same? |
| 3 Which is more? | 1/2 of 12 and 1/2 of 20 | 1/2 of 16 or 1/4 of 40: a smaller fraction can give more | 3/4 of 20 is what fraction of 30? | 3/4 of one number and 2/5 of another are both 12. Which number is bigger? |

- **Backwards at Spicy** (Jeff, 2 Jan 2027). It is the syllabus point “Build up to the whole from a given fractional part”, so the tool is listed there as well.
- **The five ways**: 2/5 of 20 · 2 × 1/5 of 20 · 2 × (20 ÷ 5) · (20 ÷ 5) × 2 · 20/5 × 2. In Explore on part 2 the class chooses one and changes the bar.
- **Halves, quarters, fifths and tenths** to start with, as in the syllabus. Settings adds thirds, sixths and eighths.
- **The ones**: a setting, and a button in Explore, shows the amount as dots inside the bar.
- **Every part ends in Explore**: slide the shading or the end of the bar, and challenges.
- **Your own**: a fraction and an amount; or leave the amount empty and type the part, to find the whole; or two of them to compare.
- “Groups of”, never “lots of”.

## Built from
- Source `tools/tool-shell/src/fraction-of-amount-division.html`, store `mmt.oneParts.v1`, hook `window.__ONEP__`.
- **New kit file** `tools/relate/pbar.js` (after `equ.js`, `solve.js` and `route.js`). The contract is at the top of the file.
- The quiz and the worksheet creator have their own engines and are as they were, except that the worksheet creator names the tool.

## Checked
Every question (with thirds, sixths and eighths), and about 560 typed ones, worked out again from the words on the page. Every step at nine screen sizes; the handles dragged with a mouse and with touch at five sizes; 1,080 presses at random; every challenge can be met; the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
