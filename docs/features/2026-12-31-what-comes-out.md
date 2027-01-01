# What Comes Out? Substitution in Algebra (rebuilt 2026-12-31)

Older tools, phase 2 (`docs/older-tools-audit.md`). It was *Substitution in Algebra* (June 2026), at the **same address**: `interactive-tools/stage-4/algebra/substitution/`. MA4-ALG-C-01 (`expressions-substitution`). The tabs hold the same ideas in the same order, so `?tab=1` to `?tab=4` still open the right one.

## What was wrong with the old one
It opened on an empty board, played the machine and gave the answer. 3x with x = 5 being 35, a common slip, never came up. Labels landed on top of each other on an iPad.

## One idea
**A letter stands for a number. The number goes in, and the boxes work on it in the order the expression says.** The machine shows the order, squares or a number line show what it is worth, and the side panel is the written working. (*What Can n Be?* asks what a letter may stand for; *How Would You Say It?* turns words into boxes; this one puts numbers in.)

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Put it in | 4x with x = 5: the × comes back (not 45) | x + 3, 3x and x/3: which is biggest, and with 0? | a hidden box: one pair isn't enough | is 3x always more than x + 8? |
| 2 What first? | 3x + 2: which box is first? | 2(x + 3) and 2x + 3: where does the extra 3 come from? | 3x² and (3x)²: three small squares or one big one | three boxes, any order: the biggest and the smallest |
| 3 Two letters | ab, a + b, and swapping the numbers | x(x + 2): the same letter is the same number | six formulas, with units | equal for one number: are they always equal? |
| 4 Negatives | x + 6 and x − 3 from below zero | 3 × (−2) + 10: why the brackets | x² and −x² | is −x always negative? 10 − (−4) |

- **The class decides first** on every step, with a reply to every choice.
- **Every tab ends in Explore**: a knob on a line for each letter, boxes to change or swap, and 19 challenges.
- **Your own**: any expression with up to three letters, brackets, squares, cubes and fraction bars, and numbers from −100 to 100. The machine is drawn when the letter is there once; the working is written a line at a time, and ≈ is used when an answer is rounded. What is typed stays on the page.

## Built from
- Source `tools/tool-shell/src/substitution.html` (`python3 build.py …` from `tools/tool-shell/`), store `mmt.whatComesOut.v1`, hook `window.__WCO__`.
- **New kit file `tools/relate/machine.js`** (after `letters.js`). Its contract is at the top of the file.
- `tools/relate/letters.js`: a negative number at the start of a bracket no longer gets brackets of its own (3 × (−2 + 5), not 3 × ((−2) + 5)), and 12/(x + 1) can be typed. The five other tools that use it pick this up when they are next rebuilt.
- Nothing is cut from this source: the quiz and the worksheet creator have their own engines. The lesson plan beside it (Polypad's function machines) is unchanged.

## Checked
Every answer and every line of working worked out again from the expression as it is written: 263 questions, made at random as well as the fixed ones, and 60 or more typed ones. Every step at nine screen sizes; knobs with a mouse and with touch at five sizes; every challenge can be met; the largest text, the calculator open, full screen. Not yet tried on a real iPad or with a class.
