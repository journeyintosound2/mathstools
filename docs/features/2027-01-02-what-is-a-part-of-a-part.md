# What Is a Part of a Part? Multiplying Fractions (rebuilt 2027-01-02)

Older tools, phase 5 (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/number/multiplying-fractions-area-model/`. It was *Multiplying Fractions — Area Model* (Aug 2026). The old name stays in the search words. MA4-FRC-C-01 (`multiply-divide`).

## What was wrong with the old one
Five clicks showed the whole answer, and the class chose nothing. The question that matters (what part of the **whole square** is green?) was answered for them. There was one kind of question, and no mixed numbers.

## One idea
**1/2 × 1/3 is a half of a third. Take it from one whole square, then cut the rest of the square the same way to name it.** One square is always one whole. Blue is the second number, across; green is the first number of it, down.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 A part of a part | 1/2 of 1/3: smaller, and a sixth of the whole (not a fifth) | 2/3 of 4/5: count all the pieces, then the green ones | 1/2 of 2 1/3: about how big, name one piece, move the pieces together | 1 1/2 × 2 1/3: a student does 1 × 2 and 1/2 × 1/3. There are **four** pieces |
| 2 Bigger parts | 2/6: join the pieces in twos | 6/12: 3/6 isn’t finished. Which group is biggest? | 3/4 × 2/3 = 2/4 × 3/3: swap the tops, and one of them is 1 | What times 2/3 makes 1/2? |
| 3 Tenths | 0.3 × 0.4: one small square is a hundredth | A student says 0.2 × 0.3 is 0.6 | 0.6 × 1.4: about how big, two parts, then the digits of 6 × 14 | 1.4 × 2.3: four pieces again |

- **Mixed numbers are at Medium and Spicy** (Jeff, 2 Jan 2027). The four pieces are the picture that comes back with brackets, and the extra question asks where else the class has seen them (12 × 23).
- **Simplest form is “bigger parts”**: the same green, with fewer and bigger parts. Nothing is ever “cancelled”. Swapping the tops shows why you can look before you multiply, and a tempting mistake tests it with +.
- **Every part ends in Explore**: drag the corner of the green rectangle, over more than one square in parts 1 and 3, join the pieces in part 2, and challenges.
- **Your own**: two fractions or mixed numbers less than 3 with bottom numbers up to 12, or two numbers with one decimal place.
- The number line that could be switched on in the old tool isn’t here. *How Many Fit?* has the number line for multiplying, and a part that is like part 1 of this tool: two ways in to the same idea (Jeff, 31 Dec 2026: keep extra options).

## Built from
- Source `tools/tool-shell/src/multiplying-fractions-area-model.html`, store `mmt.partOfPart.v1`, hook `window.__PART__`.
- **New kit file** `tools/relate/square.js` (after `equ.js`, `solve.js` and `route.js`). The contract is at the top of the file.
- The quiz used to cut three functions from this tool’s source (`blockSplit`, `targetCell`, `sourceCell`). They are in `tools/multiplying-fractions-quiz/parts/groups.js` now, and the quiz is exactly as it was. So is the worksheet creator, except that it names the tool.

## Checked
Every question, and about 340 typed ones, worked out again from the words on the page. Every step at nine screen sizes; the corner dragged with a mouse and with touch at five sizes; 1,080 presses at random; every challenge can be met; the largest text, the calculator open, full screen, and the opening cards on short screens. Not yet tried on a real iPad or with a class.
