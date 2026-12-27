# How Many Times as Much? Comparing with Ratios (2026-12-27)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01: content statement `simplify-ratios`, dot points 1 to 3). Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/how-many-times-as-much-design.md`.

**One idea: a ratio says how many times as much, not how many more.** The picture is a stacked bar of equal boxes. The number of boxes says the ratio. The size of a box doesn't change it.

- Page `interactive-tools/stage-4/ratios-rates/how-many-times-as-much/`, source `tools/tool-shell/src/how-many-times-as-much.html` (edit it, then `python3 build.py src/how-many-times-as-much.html ../../interactive-tools/stage-4/ratios-rates/how-many-times-as-much/index.html` from `tools/tool-shell/`). Store `mmt.howManyTimesAsMuch.v1`, test hook `window.__HMT__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/stack.js` (after `pct.js`): boxes that are cut, joined, counted against another bar and laid end to end; a strip of shades with a pointer for each mix; and `askR`, a question whose choices are ratios.

## Jeff's decisions (27 Dec)
- **Stacked bars for every ratio; a double number line for rates** (from Phase 3).
- **Phase 2** rebuilds the Stacked Bar Model at its own address, with its three types, its quiz and its past results. Ratio Splitter comes off the Stage 4 list after that; its link still opens.
- **No cross-multiplying and no speed triangle** anywhere in the series.

## The four tabs
1. **Two ways to compare.** 4 and 6 are 2 apart. So are 14 and 16. Is it the same comparison? How many more, then lay the blue bar along the red one: 1½ times. Then the ratio, in the order of the words. Medium: 50 cm to 2 m, where the boxes don't match until the units do, and three amounts. Spicy: a puppy and an old dog both gain 2 kg. Which one grew more? (It depends how you compare.)
2. **Same mix?** Green paint or cordial. Cut every box, join boxes, or make a bigger batch. A pointer on a strip of shades says whether the mix has changed. **Simplest form is the biggest box that fits every bar.** Medium: 1.5 : 2, and three parts. Spicy: ½ : ¾, and bigger numbers.
3. **A part of what?** The two bars slide together into one. Blue is 2/3 of the red and 2/5 of the whole, and both are right if you say of what. Medium: from 3/8 of the whole back to the ratio 3 : 5. Spicy: two fractions and the rest; from *2/3 as many* to a fraction of the whole.
4. **Is it always?** Always, sometimes or never: eleven statements, each tested with two examples. Which drink is stronger: make the water the same, then compare the cordial. Make a ratio to fit: blue is 3/8 of the whole.

Explore on every tab, with challenges: drag two bars, match a mix, move the join, compare two mixes. *Your own*: two or three amounts with units, a ratio (whole numbers, decimals or fractions), a ratio or a fraction, two drinks.

## Things to know
- Tempting mistakes are off until they are switched on in Settings: *6 is 2 times 4, because it is 2 more*; 50 cm : 2 m = 25 : 1; add 1 to each; 2/3 of the whole for 2 : 3; just the top numbers of ½ : ¾; more cordial, so stronger.
- The strip never relies on colour alone: every pointer has its ratio on it, and the ends are named.
- Bars are drawn to scale. When a box is too small to see (1 cm in 2 m) the board says so.
- "Box" on the board and in the questions. "Part" is kept for the working in Phase 2.
- Until Phase 5, its Practise menu offers the whole-topic quiz and worksheet.

## Fixed at the same time
- **Revision Generator, Ratios and Rates** (`assessment/exam-builder/question-banks/ratios-rates/index.js`; 21 types, as before): *Spot the error* said a right answer was wrong about 1 time in 10; it now has nine kinds of mistake, each with its own wrong choices. *Part as a fraction of the whole* never uses equal parts, and its answer is in simplest form. *Convert rates* asks km/h and m/s, both ways, two times in three, and L/min to mL/s. *Real-life ratio problems* and *Real-life rate problems* have eight stories each. *Simplify ratios* never ends in 1 : 1. A cyclist no longer rides at 90 km/h. New test: `node assessment/exam-builder/tools/stage4-ratios.mjs`.
- **Stacked Bar Model:** with *reduce motion* switched on in the computer's settings, the top bar kept changing size, sometimes to two rows. It stays still now.

## Checked
- 9,600 questions were answered again from the words on the page only, in another language, with every sum in the reasons: 0 wrong. About 230 typed ones too. 2,500 wrong answers were planted in that check. It found all of the ones that are worked out with numbers; the questions with fixed wording were read instead.
- About 7,800 screens at seven sizes, in full screen, with the side panel off, on a phone held sideways and with large text: no words on top of each other and nothing cut off.
- 5,000 cards after presses and drags at random, at four sizes, two of them with touch: what each says was worked out again, 0 wrong.
- Nothing jumps between the end of one step and the start of the next (547 joins).
- Revision Generator: about 75,000 questions, 0 wrong.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 2, *What Is One Box Worth?*: the Stacked Bar Model rebuilt at its own address.
