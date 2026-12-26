# One calculator: the MMT-100AU in every quiz · 27 December 2026

Jeff, 26 and 27 December: *use the MMT scientific calculator for all calculator tools from now on*, and change the older quizzes too. **25 quiz pages had a small calculator of their own; none has now.**

| Quizzes | Pages |
|---|---|
| Stage 5 financial: Earning Money, Commission, Leave Loading, Income Tax, Paying Over Time, Simple Interest, Compound Interest | 7 |
| Data Analysis A, B and C | 11 |
| Numbers of Any Magnitude | 4 |
| Algebraic Fractions, and Binomial Numerators | 2 |
| Circumference and Sectors | 1 |

## What changed
- The calculator is docked by one shared part, `tools/quiz-frame/calc/` (README there). The questions, the marking, the levels and what is saved are as they were, and so are the C key, the switch in the top bar, *Put in answer*, and `?calc=0` on a task link.
- **It shows a fraction first,** as a real one does: 125.5 × 8.1 is 20331/20 until S⇔D is pressed. *Put in answer* always puts the decimal.
- **Data Analysis:** the old Statistics tab is now the calculator's own Statistics mode (MODE, then 2; a line under the calculator says so). Tap a result to put it in the answer. It lists n, Σx, Σx², x̄, σx and sx. The median, quartiles, range and IQR that the calculator can also show are left out here, because the quizzes ask for them.
- **Magnitude:** a result put into a scientific notation box goes in as front × 10ⁿ.
- With a keyboard, what is typed goes straight to the calculator when it opens; Escape closes it.

## In the calculator itself (`calculator/index.html`, two lines)
- Choosing Statistics by typing 2 also typed a 2 as the first value. Fixed.
- E on a keyboard is ×10ˣ (the Magnitude quizzes' old calculator had this).

## Checks
- All 25 pages opened at two levels: C opens it, typing works, *Put in answer*, Escape, `?calc=0`; no errors.
- Real questions answered with it at Mild, Medium and Spicy and marked: right answers right; an answer that still needs rounding gets the free nudge, as before.
- 200 screens at eight sizes, from a phone held sideways (844 × 390) to 1920 × 1080: the calculator is always whole and on the screen.
- Each quiz was built from its sources before the change and came out identical to the page on the site, so nothing else moved.

## Found, not changed
- On a 1366-wide laptop the title of 12 of these quizzes runs under the first button in the top bar once a level is chosen. The same happened before. The code that fits the bar (`FIT_JS` in `tools/build-links.mjs`) runs when the page opens, before the level's name appears; it needs to run again when the buttons change.
- The quiz families from Pythagoras on have an earlier copy of the dock. On a phone held sideways its top, with the close button, is off the screen.

**Both put right the same day** (see `2026-12-27-where-can-c-go.md`): the calculator now fits a phone held sideways in every quiz that has its own copy of `size()`, and the title is measured again when a top-bar button changes size.
