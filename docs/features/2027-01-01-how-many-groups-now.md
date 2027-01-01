# How Many Groups Now? Collecting Like Terms (rebuilt 2027-01-01)

Older tools, phase 3 (`docs/older-tools-audit.md`). It was *Collecting Like Terms – Number Groups* (November 2026), at the **same address**: `interactive-tools/stage-4/algebra/number-groups/`. MA4-ALG-C-01 (`laws-properties`).

## What was wrong with the old one
The idea and the picture were right, and both are kept: a term is a number of equal groups, and the groups stack into one pile. But the class only watched. Six steps played themselves, no one decided anything, and the two mistakes that matter (10 × 21 for 3 × 7 + 2 × 7 + 5 × 7, and 5x² for 3x + 2x) never came up. There was no going below zero with pairs, and nothing about two sizes.

## One idea
**Each bar is one group, and its length is the size of the group. Bars of the same length go into one pile, so you count them.** With a number or with x, the count is the same. (*Are They the Same Kind?* is the next tool: two letters, joined by hand. *Groups of What?* is the distributive law, and *Does the Order Matter?* is mixed operations.)

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Count the groups (numbers) | 3 × 7 + 2 × 7 + 5 × 7: how many groups of 7? Then every 7 turns into a 12 | 4 × 6 + 6: the 6 on its own is one group | 6 × 47 + ▢ × 47 = 470: how many more groups? | 3 × 14 + 2 × 7: cut each 14 into two 7s, then join the 7s into 14s |
| 2 Any size (a letter) | 3x + 2x: you can count the bars without knowing how long they are | 4x + x + 3x: x on its own is 1 | 4x + ▢ = 9x: 5x, not 5 | 3x + 4x + x = 40: how long is x? |
| 3 Take some away | 7x − 2x = 5x, not 5 | 5x − x, 5x − x − x, 5x − 5x | 3x − 5x: pairs that make 0, then below zero | 4x − 6x + 3x: the − goes with its own term |
| 4 Same size? | 3 × 7 + 2 × 5, then 3x + 2: two sizes, so two terms | is 3x + 4 = 7x always, sometimes or never true? | 3x² + 2x, then 4x² + x² + 3x | 3 × 2x + 2x: change the groups |

- **The class decides first** on every step, with a reply to every choice.
- **The picture shows why.** On tab 4 the bars stack in one pile, and dashed parts show what 7x would need that 3x + 4 hasn't got. At x = 1 the dashed parts go.
- **Every tab ends in Explore**: the number of groups in up to three terms, the size on a line to slide, pairs to make, and 19 challenges.
- **Your own**: up to 5 terms, groups of a number or one letter with plain numbers and x². Two letters are sent to *Are They the Same Kind?* What is typed stays on the page.
- **Settings**: a group of a number written 3 × 7, 3(7) or 3 groups of 7 (this was the switch above the old board), and the class's tile colours for positive and negative bars.

## Built from
- Source `tools/tool-shell/src/number-groups.html` (new: the old page had none), store `mmt.howManyGroups.v1`, hook `window.__HMG__`.
- **New kit files** `tools/relate/collect.js` (terms that count groups: read, join, write, work out) and `tools/relate/pile.js` (the bars: columns, piles, pairs, cutting and joining). Each contract is at the top of its file.
- `tools/relate/letters.js`: a line with a knob can show its number in the knob (`num:1`).
- Nothing is cut from this page: the quiz and the worksheet creator have their own engines. The lesson plan beside it now describes the new tool.

## Checked
Every question, and 60 typed at random: answers, lines of working, sums in the replies and the number of bars, all worked out again from the terms. Every step at nine screen sizes; the knob with a mouse and with touch at five sizes; every challenge can be met; the largest text, the calculator open, full screen, typed questions at seven sizes. Not yet tried on a real iPad or with a class.
