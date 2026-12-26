# How Many Fit? Multiplying and Dividing Fractions and Decimals (26 Dec 2026)

Stage 4 teaching tool, Phase 2 of the **Fractions, Decimals and Percentages series** (MA4-FRC-C-01: content statement `multiply-divide`; NESA dot points 26 to 31 and 33 in the plan's list). Plan: project doc `claude/fractions-decimals-percentages-plan.md`. Design: `claude/how-many-fit-design.md`.

**One idea: compare the number with 1.** Multiplying asks for so much *of* something, dividing asks how many *fit*. When the number is less than 1, multiplying makes it smaller and dividing makes it bigger.

- Page `interactive-tools/stage-4/number/how-many-fit/`, source `tools/tool-shell/src/how-many-fit.html` (edit it, then `python3 build.py src/how-many-fit.html ../../interactive-tools/stage-4/number/how-many-fit/index.html` from `tools/tool-shell/`). Store `mmt.howManyFit.v1`, test hook `window.__HMF__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- Built on `tools/relate/parts.js`. Seven small helpers moved there from Which Is Bigger? (`LINE`, `liveD`, `liveAt`, `capS`, `wholeS`, `chalB`, `N_`), so **Which Is Bigger? was rebuilt too**. It looks and works as before.

## The five tabs
1. **Bigger or smaller?** Decide before working anything out, then watch: 20 × 3/4 is a bar that shrinks, 6 ÷ 1/2 is a bar that is cut into pieces and counted. Five in a row (× 2, × 1 1/2, × 1, × 1/2, × 1/4) show that 1 is where nothing changes. Is ÷ 1/2 the same as halving? Medium: which of 24 ÷ 0.75, 24 × 0.98 and 24 ÷ 1.4 is more than 24, with no working out. Spicy: × and ÷ by a negative, where the sign decides which side of zero and the size decides how far.
2. **Rectangle.** The sides are the two numbers and the area is the answer. 0.3 × 0.4 is 3 rows of 4 in a square of 100. Mixed numbers such as 1 1/2 × 2 1/3 are cut at the whole numbers into four pieces, after deciding that the answer is between 2 and 6. Then the same small parts everywhere: 3 rows of 7 sixths is 21/6. (The Multiplying Fractions tool is as it was: it stays with two fractions less than 1.)
3. **How many fit?** Cut both into the same parts, then count: 2 ÷ 3/4 is 8 quarters ÷ 3 quarters. What is left over is a fraction of a *piece* (2/3), not of 1. Decimals are the same: 1.2 ÷ 0.3 is 12 tenths ÷ 3 tenths, which is why both numbers can be made 10 times bigger.
4. **Turn it over.** 3/4 of a tank is 6 L: ÷ 3 for one quarter, × 4 for all of it, so 6 ÷ 3/4 is 6 × 4/3. Or how many 3/4s fit in 1 (4/3), and so in 5. "Multiply by the reciprocal" is written only after the picture has shown it.
5. **About how much?** Word problems on a line with two scales: which calculation, about how much, work it out, does it make sense? Some need a whole number (7 1/3 shelves is 7 shelves). Or a calculator answer: would you trust it, and what was probably pressed? Explore is quick estimates with a score.

## Things to know
- **Estimates have to be easy.** `near` picks a friendly number, `estOf` keeps a pair only when the estimate ends neatly and is close to the answer. Where that wasn't good enough the numbers are written by hand (the fifth entry in `PB`).
- A wrong choice is left out when it is worth the same as the right one: 1 1/2 + 3 is not offered beside 1 1/2 × 3, because both are 4 1/2.
- Tempting mistakes (Settings, off): multiply the whole numbers and the fractions but nothing across; call the left over part a fraction of 1; turn over the wrong number.
- Contexts and names are made up, and so are the prices.
- Raw pictures with the same key only fade; they don't change shape. Pictures drawn at a new scale need a new key (`tag` in `fitS`).

## Checked
About 373,000 answers, reasons and lines of working worked out again in Python with exact fractions, from 48,000 questions: 0 faults. 15,000 screens, every step of questions from each tab and level at seven sizes: 0 faults. 13,400 random button presses in Explore, some while things were moving: 0 faults. The pointer and the corner of the rectangle dragged with a mouse and with touch. 72 typed questions at three sizes, and the ones it can't draw are refused with a reason.
