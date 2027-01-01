# One-Step Equations – Double Number Line (rebuilt 2027-01-01)

Older tools, phase 4 (`docs/older-tools-audit.md`), at the **same address** and with the **same name** (Jeff, 1 Jan 2027): `interactive-tools/stage-4/algebra/double-numberline/`. MA4-EQU-C-01 (`two-steps`, `verify`). Its partner is *Multi-Step Equations on the Double Number Line* (`2027-01-01-multi-step-equations-line-rebuilt.md`).

## What was wrong with the old one
The model was right, and it is kept: one line, with the expression above and the number below. But the class only watched it being built. Nobody decided where x + 5 goes, or whether 4x is one jump or four, and the mistakes that matter (jump back 4 to undo 4x; x = 3 ÷ 4 for x ÷ 4 = 3) never came up. There was nothing to slide.

## One idea
**An equation is one place on the line with two names. Get back to x, and move both names together.** x + 5 is one jump from x. 4x is four equal jumps, all from 0. x ÷ 3 is the first of three equal jumps to x. (*Keep It Level* does the same with scales. This tool uses only the line: Jeff, 1 Jan 2027.)

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Add or subtract | x + 5 = 12: where is x + 5, which place is 12, and what if the 12 changes? | x − 4 = 9: is x to the right of 9, or to the left? | x + 9 = 4, x + 2.5 = 7: below 0, and parts | x is −3: make the equations, and find the one that doesn’t belong |
| 2 Multiply | 4x = 12: four jumps from 0, not one jump of 4 | 6x = 24: a student jumps back 6. Where do they land? | 4x = 10 and 3x = −12 | −3x = 12: what is −x, and where is x? |
| 3 Divide | x ÷ 3 = 4: the first of three jumps | x ÷ 4 = 3: a student writes 3 ÷ 4 | x ÷ 5 = −3, x ÷ 4 = 1.5 | a third of x is 4: what is a sixth of x? |
| 4 Jump or share? | x + 3 = 12 and 3x = 12, one line above the other | Which equation does the line show? | Four equations with 4 and 12: put x in order without working it out | x + 2 and 2x: always, sometimes or never the same? |

- **The class decides first** on every step, with a reply to every choice. Fourteen wrong choices have a picture of their own, so the class can see why they don’t work.
- **Every tab ends in Explore**: slide x, change the number, and challenges. On tab 4 both places move at once.
- **Your own**: any one-step equation, either way round, with any letter. Longer ones are sent to Multi-Step Equations. What is typed stays on the page.
- **Settings**: written another way (5 + x = 12, 12 = x + 5), other letters, the working with the move on both sides or only the new equation, x/4 or x ÷ 4, and 2.5, 5/2 or 2 1/2.
- Negative and non-whole answers start at Medium (Jeff, 1 Jan 2027).

## Built from
- Source `tools/tool-shell/src/double-numberline.html` (new: the old page had none), store `mmt.oneStepLine.v1`, hook `window.__DNL__`.
- **New kit file** `tools/relate/route.js` (after `equ.js` and `solve.js`): the line, its places and its jumps. The contract is at the top of the file.
- Nothing is cut from this page: the three quizzes and the worksheet creator have their own engines and are as they were.
- **The lesson plan beside it** (`lesson-plan.html`) now describes the new tool. Its photo of a clothesline was never on the site (a broken picture), so there is a drawing in its place.

## Checked
Every question four ways (the settings above), and 300 typed equations: answers, lines of working, every place and jump on the line, the choices, and the sums in the replies, all worked out again from the words on the page. Every step at nine screen sizes; the letter dragged with a mouse and with touch at six sizes; 2,240 presses at random; every challenge can be met; the largest text, the calculator open, full screen, the opening cards on short screens. Not yet tried on a real iPad or with a class.
