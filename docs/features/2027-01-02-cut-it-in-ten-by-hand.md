# Cut It in Ten, worked by hand (2027-01-02)

Phase 4 of the rewritten plan for Stage 3 Represents Numbers (`claude/represents-numbers-stage-3-plan.md`). Jeff, 2 Jan: "3. Yes - go for it". **One strip is 1. Cut it into ten, cut a part into ten, and again. What is each part called, and what else can we call the number?** MA3-RN-02 (`beyond-hundredths`); `?stage=2` for MA2-RN-02 (`tenths-hundredths`, `fractions-decimals`).

| | Address (all as they were) |
|---|---|
| Tool | `interactive-tools/stage-3/number/cut-it-in-ten/` (`?stage=2`, `?board=cut` or `name`, `?level=`, `?n=0.375`, `?solo=1`). Older links still work: `?part=make`, `name` and `check` open the questions; `?part=own&n=…` opens Name it with that number |
| Practice | `online-quizzes/stage-3/number/…` and `online-quizzes/stage-2/number/cut-it-in-ten.html` (same ids, same saved tool names) |
| Worksheet creator | `worksheet-creators/stage-3/number/cut-it-in-ten.html` (`?stage=2`, `?level=`, `?set=`, `?board=…`) |
| Hands-on lesson | same address; the parts on the screen rewritten for the boards |

## Cut it
One long strip, called 1. **✂ cuts it into ten. Cut one of those, and it opens out into a strip of its own underneath**, always to scale, and once more for thousandths. Each strip has a purple handle at the end of the coloured part, − and + beside it, and a part can be pressed to colour up to it. The count beside each strip (3 tenths, 7 hundredths) is a ? while the number is covered.

**When ten of one part make one of the next, all ten are seen first**; then the strip moves on. 0.29 and one more is ten hundredths, and then 3 tenths.

## Name it
On top, the strip that is 1. Under it, only the coloured part, longer. **A purple line stands between two sizes of part. Drag it:** 0.43 is 4 tenths and 3 hundredths, then 3 tenths and 13 hundredths, then 43 hundredths. The length never changes. With thousandths there are two lines, and one pushes the other. The names found are kept under the board, with the fraction when there is only one size of part (43/100).

Both boards start with the name and the number covered.

## Goals
Four at each level on each board, both stages (64). Cut it: colour it, from a decimal or from words; count on over 0.3; the largest number with no tenths; put someone's strip right; take 1 thousandth from 0.4; a number between 0.6 and 0.61; 2 tenths and 14 hundredths; the smallest number with the digits 0, 2 and 5. Name it: make it say this; how many hundredths altogether; three, four or five names; make it say 250/1000; exactly 18 parts; Tom, who says 0.35 is 35 tenths.

## Practice
6 questions at Sweet and Mild, 8 at Medium and Spicy; on a board: 5 of the 6 at Sweet and at Mild, 2 of the 8 at Medium, 5 of the 8 at Spicy (boards from the earlier phases among them). The last two questions go back to Between Which Two?, and to Same Number, New Name or Build a Million. Any right way is marked right. Results use the shared skills (`pv-make`, `pv-write`, `pv-rename`, `pv-count`).

## Worksheet creator
Nine kinds of task, 0 to 6 of each: shade it (or cut a 10 cm strip with a ruler), read it, other names, write it (millimetres as thousandths of a metre; centimetres at Stage 2), count, fill the gaps, put it right, explain it, from before. One page, More help, Further, Homework. *Print this board* puts the strip first.

## In the other tools too
- **Build a Million's handle** moved whatever size was used last, so a pull to the left could put in another row of 100 000 (Jeff, 7:04 pm). It now moves the paper it sits on: see its own note. It starts covered as well.
- **A, B, C** on the choices in *Questions*, in all six Stage 3 tools, as in the Stage 4 and 5 tools (`docs/features/2027-01-02-letters-on-every-question.md`). Not in the practices. A wrong choice in *Questions* already left the right one unmarked.
- **On a phone, a tap could press a second button**: if the page moved when the board heard the tap, the browser's own click landed on whatever had come under the finger (the Cover button, once). Clicks like that are dropped now, on every board.
- **Worksheet creators** said "Number 1 is the board you were using" when an address held a number they couldn't use.

## Found and put right on the way
- On a phone the third strip was under the Cover button.
- On a phone the handle covers half of the part each side of it, so pressing the last part did nothing. A press there now counts for the part under the finger.
- "That is 3 ten-thousandths" was a reply to Stage 3 students, who don't have that word yet. It now says "0.0003 has no hundredths."
- "1 millimetres is 0.001 m."
- On *Name it*, two names could be on top of each other (17 hundredths and 5 thousandths). Each label's real width is measured now, where it was guessed.
- On an upright tablet the Cover button was over *thousandths*, and on a large phone held sideways the third strip ran off the board.
- Pressing *Larger* text while a board was open didn't fit the question to its card again, on any board. Turning a tablet didn't either.

## For whoever edits it
- Boards: `tools/primary/boards/cut.js` (`CB`), `recut.js` (`RB`). Goals and board questions: `src/cut-ten/boards.js` (`CTB`). Worksheet tasks: `src/cut-ten/sheet.js`.
- Sizes are whole numbers of ten-thousandths (0.375 is 3750). A tenth on the top strip that is still being filled counts ten hundredths, not 1 tenth, until the strip has moved on (`pin`, `shown`).
- The practice's page needs all the boards of the phases before, for its last two questions (`CQ` in `build.py`).

## Checked
Counts are the ones the runs printed, in Chromium on a local server.
- Every goal (64) worked to a right answer, and wrong boards refused: 20 426 boards marked, 3382 replies worked out, 261 checks, 0 failed.
- Practice and Questions worked out again from the words on the screen: 1440 questions (264 on a board), 2844 choices, 6006 statements in replies, 125 314 boards marked, 0 wrong.
- The boards by mouse at 1366 × 768 and by finger at 1180 × 750, 820 × 1180 and 390 × 780: 160 checks, 0 failed. What is covered at the start, and when it changes, here and in Build a Million: 463 checks, 0 failed.
- **Every name on Name it, at every place the lines can go**, at ten window sizes: 12 960 layouts, none touching and none off the board.
- Practice played to the end at each level, and what it saves: 689 checks, 0 failed. Set and done through the Teacher and Student Platforms, all twelve Stage 2 and 3 practices: 181 checks, 0 failed.
- Worksheet creator: 4628 pages, 25 454 tasks, 107 657 things worked out, 0 wrong.
- Controls, menus, a student's own board, Print this board: 141 checks, 0 failed.
- 13 window sizes, with and without Larger text: 18 120 screens; what was left is under Not done.
- A, B, C in six tools at three sizes: 1242 questions, 0 failed.
- The three earlier tools again, as they share the boards. Build a Million: boards 1526, handle 896, practice 245, controls 121, worksheet 27 555 checks, 0 failed. Same Number, New Name: boards 33 868, goals 388, controls 136, 0 failed, and the practice. Between Which Two?: boards 154, covers 191, controls 127, 0 failed, and the practice.

## Not done
- No class has used it, and nobody has listened to the reading aloud.
- On a phone the board scrolls. On an older upright iPad (768 wide) up to about 60 px is below the fold, 160 with Larger text (Jeff, 2 Jan: his classes don't use them).
- On a large phone held sideways the Cover button touches the word *thousandths*.
- The Stage 3 teaching order for MA3-RN-02 is written after Phase 6.
