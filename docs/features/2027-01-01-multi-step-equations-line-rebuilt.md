# Multi-Step Equations on the Double Number Line (rebuilt 2027-01-01)

Older tools, phase 4 (`docs/older-tools-audit.md`), at the **same address** and with the **same name** (Jeff, 1 Jan 2027): `interactive-tools/stage-4/algebra/multi-step-double-numberline/`. MA4-EQU-C-01 (`two-steps`, `verify`), MA5-EQU-C-01 (`three-steps`, `one-fraction`) on tab 4, and MA5-ALG-C-01 (`distributive`). Its partner is *One-Step Equations* (`2027-01-01-one-step-equations-line-rebuilt.md`).

## What was wrong with the old one
Two tabs held nine kinds of equation, chosen from a menu, and each one played itself line by line. The line was there, but the jumps that make 3x + 4 weren’t, so why the + 4 goes first was told and not seen. With x on both sides there was no picture of what the two sides have in common.

## One idea
**Each side of an equation is a set of jumps from 0, and both sides end at the same place. Undo the last jump first, and make every move above the line and below it.**

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Two steps | 3x + 4 = 19: three jumps of x, then 4. Could you share first? | 4x − 3 = 17, x ÷ 2 + 3 = 8: the next line | 2x + 5 = 12, 3x + 10 = 4: parts, and below 0. Make the answer 0 | 10 − 3x = 4: jumps to the left. Go the other way: 4 + 3x = 10 |
| 2 Brackets and fractions | 3(x + 2) = 15: three groups, each one x and then 2. Then the same jumps in another order: 3x + 6 | (x + 3) ÷ 2 = 4, and is x ÷ 2 + 3 = 4 the same? | 4(x − 3) = 10 in two ways | 2x + 6, 2(x + 6), x ÷ 2 + 6 and (x + 6) ÷ 2, all equal to 16: in which is x biggest? |
| 3 x on both sides | 5x = 3x + 8: two ways to one place. What do both have? | x + 12 = 4x: more of it on the right | 4x = 2x + 7, 3x + 12 = x: a move at a time | x + 4 = x + 7, 2(x + 3) = 2x + 6, 3x = x + 4: no number, every number, or one |
| 4 More steps (MA5-EQU-C-01) | 4x + 2 = 2x + 10 | 5x − 3 = 2x + 9: say the next line | 7 − 2x = 3x − 8: why does + 2x help? | 3(x + 2) = x + 14, (x + 7) ÷ 2 = x + 2: did the place move? |

- **The class decides first** on every step. The wrong lines are the ones students write: added in place of taken away, one side left as it was, only the x multiplied.
- **Same ground, same jumps.** With x on both sides, the jumps that are in both turn grey and go, and the rest slide back to 0.
- **Every tab ends in Explore**: change the numbers, slide x, and bring the two ends together. Challenges ask for an equation that no number makes true, and one that every number does.
- **Your own**: one letter, up to five moves, with a bracket or a fraction on a side. Two brackets or two fractions on one side are sent to *Keep It True*.
- **Settings**: as in One-Step Equations.

## Not carried over
Two brackets with a minus (5(x + 2) − 2(x − 1) = x + 20) and two fractions (x/2 + 1 = x/3 + 3) were in the old tool. They are more than the line can show clearly, and *Keep It True* (Stage 5) does both. The quiz *Fractions and Harder Ones* and the worksheet creator still have them.

## Built from
- Source `tools/tool-shell/src/multi-step-double-numberline.html` (new: the old page had none), store `mmt.multiStepLine.v1`, hook `window.__MSE__`.
- `tools/relate/route.js`, new with One-Step Equations.
- Nothing is cut from this page: the five quizzes and the worksheet creator have their own engines and are as they were.

## Checked
As for One-Step Equations: every question four ways and 300 typed ones worked out again from the words on the page (for each "next line" question, the right line is true for the answer and the wrong ones aren’t), nine screen sizes, mouse and touch, 2,240 presses at random, every challenge. Not yet tried on a real iPad or with a class.
