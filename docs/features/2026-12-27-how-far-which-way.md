# How Far, Which Way? Size and Order of Integers (2026-12-27)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Computation with Integers series** (MA4-INT-C-01: content statement `compare-order`). Tabs 1 and 3 are also listed for Stage 3 (MA3-RN-01, `integers`) at `?tab=1&level=sweet&stage=3`. Plan: project doc `claude/integers-stage-4-plan.md`. Design: `claude/how-far-which-way-design.md`.

**One idea: an integer says two things, which way from zero and how far.** Zero is the hinge. A minus sign says the other way. Everything in the later tools (adding, subtracting, multiplying, dividing) is built on this.

- Page `interactive-tools/stage-4/number/how-far-which-way/`, source `tools/tool-shell/src/how-far-which-way.html` (edit it, then `python3 build.py src/how-far-which-way.html ../../interactive-tools/stage-4/number/how-far-which-way/index.html` from `tools/tool-shell/`). Store `mmt.howFarWhichWay.v1`, test hook `window.__HFW__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`, `?stage=3`.
- New kit part `tools/relate/ints.js`: the number line that stands up, lies flat, or turns from one to the other; arrows from zero; numbers on cards; a number going over zero to its opposite; and the six situations with their words. Every later tool in the series is to use it.

## Jeff's decisions (27 Dec)
- **The number line is the main picture in every new integer tool.** Tiles only as an optional second view.
- The fourth tool, Where Do the Brackets Go?, will be built (Phase 4).
- Four whole-number question types in the Revision Generator bank (division with remainders, rounding, estimating, place value) may start unticked (`extension: true`); that is done in Phase 5.
- "Two negatives make a positive" is never said.

## The four tabs
1. **How far, which way?** Sweet: a diver, a gull, a thermometer, a lift. Which way? How far? Write one number for both; the line turns on its side; the opposite. Mild: a sentence (money owed, golf, a rocket launch) becomes one integer, then what would the opposite mean? Zero, which is neither positive nor negative. Medium: what is each mark worth; which integers are exactly 6 from zero; how far from one to another. Spicy: two opposites 14 apart (can they be 13 apart?); halfway between.
2. **Which is greater?** Two questions about every pair: which is *further from zero*, and which is *greater*? Then the sign, then take opposites and the order turns round. Medium: who owes more, and whose balance is greater. Spicy: three at once (−12 < −5 < 3); p < q with letters.
3. **In order.** Drag each card to where it goes, the hard pair first, then least to greatest. Spicy: a list in order of size, not of value.
4. **What could it be?** Clues: find every integer that fits, then one more clue that leaves only one. Always, sometimes or never true: 12 statements to try with your own integers.

Explore on every tab: drag, take the opposite, stand the line up or lay it flat, change what a mark is worth, make your own clues; challenges. *Your own*: an integer, a pair, 3 to 7 cards (−1000 to 1000), or up to three clues.

## Things to know
- **Size means distance from zero** (also called the magnitude). So ordering words are *least* and *greatest*, never smallest and biggest: −9 has the biggest size in −9, −5, −2, and it is the least.
- When two numbers are too close to tell apart on the whole line (−47 and −48), the line closes in on them at *Greater?*.
- The line starts upright for the sea, a thermometer, a lift and money, then turns. Settings: *Upright, then flat*, *Always upright*, *Always flat*.
- Mixed opens each tab on Sweet or Mild. Tempting mistakes (Settings, off): "−7 m below sea level" says it twice; −8 is greater than −3 because 8 is bigger; −8 fits "greater than −6".
- The three older integer tools are as they were. Until Phase 5, this tool's Practise menu offers the quiz and worksheet of Number Line: Missing Value.

## Checked
- About 4,400 questions the tool asks were answered again from the words on the page only, in another language: every right answer, every wrong choice, every list and every count agrees: 0 wrong. The same for about 820 first guesses that are judged later. The words of all 30 named kinds of question were read through.
- About 8,100 screens at seven sizes, with the line upright, flat and turning, in full screen, with the side panel off and with large text: 0 faults. On a phone held sideways the opening card of the first tab is taller than the screen and scrolls, as in the other tools.
- About 4,100 random drags and presses in the last run, with what the card says worked out again after each one: 0 wrong. Before that they found two cards that could land on top of each other and an opposite's name that covered a mark; both put right.
- 5,200 challenges: every one can be done. *Your own*: 21 entries, the wrong ones refused with a message that says what to change.
- 83 drags and taps to a named number at four sizes, three of them with real touches; all 194 steps of 30 questions, there and back, with the arrow keys; where one step ends the next one starts.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 2, What Is the Minus Doing? (adding and subtracting: the minus as an operation, a direction and "the opposite of").
