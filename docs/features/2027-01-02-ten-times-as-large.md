# Ten Times as Large (2027-01-02)

**Later the same day this tool moved to its own address, and Multiply and Divide by 10 came back to the old one** (`2027-01-02-build-a-million-by-hand.md`).

Stage 3, Represents Numbers, Phase 6 of 10 (`claude/represents-numbers-stage-3-plan.md`). It was first put in the place of *Place Value: Multiply and Divide by 10*; both are now listed. MA3-RN-02 `compare-decimals`; also MA3-MR-01 `powers-of-10`; Stage 2 with `?stage=2` (MA2-RN-01 `times-as-large`, whole numbers). In the simple look: rules and files in `tools/primary/README.md`.

| | Address |
|---|---|
| Tool | `interactive-tools/stage-3/number/ten-times-as-large/` (`?stage=2`, `?level=`, `?part=make`, `times`, `own` or `check`, `&n=3.5` with `own`) |
| Hands-on lesson | `…/ten-times-as-large/lesson-plan.html` (the lesson, number cards, place cards; `?stage=2` for the Stage 2 cards) |
| One-page worksheet | `worksheet-creators/stage-3/number/ten-times-as-large.html` (`?stage=2`, `?level=sweet,mild`) |
| Practice | `online-quizzes/stage-3/number/ten-times-as-large.html`; Stage 2: `online-quizzes/stage-2/number/ten-times-as-large.html` |
| Kept as they were | the older quiz, worksheet creator, class flash cards, student practice and the Divide by 10 flip cards: these are for the calculations. Saved results are not touched |

## One idea
**Ten of each part is one of the next size up, so every digit moves one place.** Ten lots of 5 tenths make 5 ones. The point stays where it is.

- **Ten times, one tenth** (Stage 2: **Make it larger**): ten strips end to end, or one strip cut into ten, over a ruler; then move the digits along a chart, and say what 10 or 100 times (Stage 2: 1000 times) a number is, and one tenth or one hundredth of it. Also: ten times and ten times again is 100 times, not 20; going back to the number you started with; stories.
- **How many times?**: what a digit is worth before and after; the same digit in two places (in 4.4 the first 4 is worth ten times as much); how many 0.3s make 3; write any number where the 4 is worth 100 times as much.
- **Your own number** (Teacher button): type a number, say where each digit will go, then press. As often as you like, with Undo. From ten-thousandths to hundred thousands.
- **Where do we start?**: five questions for mini-whiteboards, then a table with a button to the place to start.

Jeff's decisions of 18 September stay: the point never moves. **A zero is a digit, and it travels**: a 0 that is needed after a move came from a place you could already see, where it was pale. × 100 plays as two hops.

Mistakes planned for: put a 0 at the end (3.50); only the whole number part grows (30.5); the 0 inside is lost (70.8 to 7.8); one place too many or too few; 10 more instead of ten times; one tenth less instead of one tenth of. "The point moves" is in the lesson's *Listen for*, not in a question.

Practice: 6 questions at Sweet and Mild, 8 at Medium and Spicy. First go counts. Registry `ten-times-as-large-quiz`, `ten-times-as-large-stage-2-quiz`; kinds `tt-ten`, `tt-tenth` (Stage 3), `tt-worth`, `tt-how`, `tt-ideas`.

## New in the kit
`pics/places.js` (`PL`: the chart) and `pics/copies.js` (`CO`: the strips). Both are described in the README. `pics.css` and `sheet.css` changed, so the five earlier Stage 3 tools were built again and their own tests run again.

## Listings
The six older pages were listed under MA3-RN-01 `partition-billion` (whole numbers to a billion, partitioned and renamed). That was the wrong statement. The tool is now under MA3-RN-02 `compare-decimals` and MA3-MR-01 `powers-of-10`, and the older quiz, worksheet and cards under `powers-of-10`. At Stage 2 the whole-number pages took the place of the decimal ones. The older worksheet now prints MA3-MR-01.

## Checked
Every question worked out again from its words with exact fractions, and every chart and strip read back from the page, by a separate program: 5440 questions, 13 080 choices, every wrong choice wrong, every reply that states a fact true, nothing wrong at the end. Worksheets worked out again (480, both stages), one page each, nothing filled in on a student page. Screens at ten sizes and two text sizes (6664): nothing off its card, no labels touching. Played by mouse, touch and keyboard. The digits watched while they move: the same digits in the same order, and the point never moves. No answer in a picture, or read out from one, before it is given. Nothing typed in the saved record. The five earlier Stage 3 tools' own tests run again.

**A short window, in all six Stage 3 tools.** The sizes tested had been whole screens. On a 1366 × 768 laptop, the browser's tabs and bars leave about 650 pixels, and there 245 of 898 screens had to be scrolled, by up to 73 pixels, often to reach Next. The kit's smaller layout now starts at 690 pixels high instead of 640, and the picture gives way first (`kit.css`, two rules). Now 1 of 898 does, by 3 pixels (a few more after a wrong answer, and on a teacher's page, by up to 19; with the larger text, by up to 61). Words are still 18 pixels or more. Test new tools at 1366 × 650 and 1180 × 750 (an iPad in Safari) as well.

## Not done
- No class has used it, and nobody has been a digit yet.
- On a phone the chart with six places has small names, and the chart with ten places (your own number) has its names on their side.
- The suggested teaching orders don't cover Stage 3 yet (Phase 10), so there was none to change.
- Percentages are next (Phase 7).
