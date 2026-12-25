# Which Is Bigger? Comparing and Ordering Fractions, Decimals and Percentages (26 Dec 2026)

Stage 4 teaching tool, Phase 1 of the **Fractions, Decimals and Percentages series** (MA4-FRC-C-01: content statements `equivalence`, `order-fdp`, and part of `fdp-conversions`; NESA dot points 1 to 5, 16, 21 and 22 in the plan's list). Plan: project doc `claude/fractions-decimals-percentages-plan.md`. Design: `claude/which-is-bigger-design.md`.

**One idea: you can only count parts that are the same size.** Cutting or joining the parts changes the numbers and never the amount, so any two numbers can be put in the same parts and counted.

- Page `interactive-tools/stage-4/number/which-is-bigger/`, source `tools/tool-shell/src/which-is-bigger.html` (edit it, then `python3 build.py src/which-is-bigger.html ../../interactive-tools/stage-4/number/which-is-bigger/index.html` from `tools/tool-shell/`). Store `mmt.whichIsBigger.v1`, test hook `window.__WIB__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part in `tools/relate/`: **`parts.js` + `parts.css`**, for the whole series: numbers kept exactly as they are written (3/4, 1 1/2, 0.35, 45%, recurring), reading one that was typed, their names (twenty-firsts), bars that are cut or joined, rods laid along a length, a number line that zooms. A recurring decimal's dot is drawn, never typed, so it looks the same in every font.

## The four tabs
1. **What fits both?** (highest common factor) Two ropes cut into equal pieces with nothing left over. The class tries lengths and sees the bit left over. Then all the lengths that work, the longest, and what it is for: count both ropes in pieces and 12/18 is 2/3. Medium and Spicy: a piece that fits both must fit the *difference*, so only try its factors. Spicy also has pairs that only 1 fits.
2. **Same amount.** One bar. Cut every part (× top and bottom), join the parts (÷ both; the group has to fit both numbers, which is tab 1), find a missing number, and go past one whole (11/4, 2 3/4, 2.75). 3/3 is 1, so multiplying by it changes nothing. In steps of 2 then 3, or 6 at once: the same end. Spicy: 6/8 = □/20, where 8 doesn't go into 20, so join first.
3. **Which is bigger?** Decide first. Is there a quick way (same bottoms, same tops, a half, how far from 1)? If not, make the parts the same size. Decimals are the same question: 0.6 is 60 hundredths. Spicy: is there a fraction between 3/7 and 4/7? Always.
4. **Put them in order.** Drag cards (fractions, mixed numbers, decimals, percentages, below zero) onto one number line, check, write them all the same way, then see them go to their places. Below zero, further from zero is smaller. Spicy: 1/3, 0.33 and 34% look like one point until the line zooms in; some pairs are the same number written two ways.

## Things to know
- **A quick way is offered as wrong only when it is wrong for these two numbers.** `QW` tests all four; when two would work, the other one is left out of the choices.
- `parts` accepts the product of the two bottoms as well as the lowest common denominator, and says so.
- Tempting mistakes (Settings, off): add the same to the top and the bottom; more parts means bigger; both one part short so they are equal; the longer decimal is bigger; tenths beat hundredths. Each appears only when it gives the wrong answer for that question.
- Hundredths are not drawn when they would be narrower than about 3 pixels (a phone, or numbers past 1). The words still count them.
- Tab 4 keeps where the class put its cards, so Next shows how close they were.
- Series "Fractions, decimals and percentages" now has 6 tools. No quiz or worksheet yet: they are Phase 4, after How Many Fit? (Phase 2) and the new tabs on two older tools (Phase 3).

## Checked
34,809 answers, reasons and lines of working worked out again in Python with exact fractions, from 8,000 questions: 0 faults. Every step of 336 questions at seven screen sizes (3,083 screens): 0 faults. 9,100 random button presses in Explore, some while things were moving: 0 faults. Cards and the pointer dragged with a mouse and with touch. 71 typed questions.

## Found on the way (not fixed here)
On a tablet held upright and on a phone, the **Settings menu hangs off the left side of the screen in most tools** (about 90 of them at 820 wide, all of them at 390). It is one rule in `tools/tool-shell/shell.css`, and this tool has the fix in its own styles; putting it in the shell means rebuilding every tool, so that is a job of its own.
