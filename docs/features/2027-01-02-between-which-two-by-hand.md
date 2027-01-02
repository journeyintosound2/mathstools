# Between Which Two?, worked by hand (2027-01-02)

Phase 3 of the rewritten plan for Stage 3 Represents Numbers (`claude/represents-numbers-stage-3-plan.md`). Jeff, 2 Jan: "go phase 3 - between which two". **Every number sits between two round numbers, and rounding is moving to the nearer one.** MA3-RN-01 (`millions`); `?stage=2` for MA2-RN-01 (`read-order-thousands`, `order-thousands`).

| | Address (all as they were) |
|---|---|
| Tool | `interactive-tools/stage-3/number/between-which-two/` (`?stage=2`, `?board=order` or `round`, `?level=`, `?n=3456000`, `&k=6`, `?solo=1`). Older links still work: `?part=order`, `round` and `check` open the questions; `?part=own&n=…` opens Round it with that number |
| Practice | `online-quizzes/stage-3/number/…` and `online-quizzes/stage-2/number/between-which-two.html` (same ids, same saved tool names) |
| Worksheet creator | `worksheet-creators/stage-3/number/between-which-two.html` (`?stage=2`, `?level=`, `?set=`, `?board=…`) |
| Hands-on lesson | same address; the parts on the screen rewritten for the boards |

## Order it
Number cards wait under a line. **Hang each one where you think it goes**: drag it, or tap the card and then the line, or use the arrow keys. Nothing is marked. *Show their places* slides every card home and leaves a small mark where the class had it, so the distance can be talked about; *Back to our places* puts them back. Blank cards say what they are when they hang: a number between 3300 and 3800, of which there are many. Three to five cards; a teacher can type two to five numbers of their own, and the line that fits them is chosen (`lineFor`).

## Round it
Two lines. The lower one is opened out of one step of the upper one. **Slide the flag**: the two numbers it is between light up, and the nearer one turns green. *Look closer* opens one step into ten; *Step back* goes the other way, so the same number is between two hundreds, two thousands, two millions. *Leave a mark* keeps up to six numbers on the line: everything that rounds to 5000 can be marked, each side.

**The words "five or more" are nowhere.** Halfway is a place on the line; going up from it is something people agreed, and the goal at Mild says so.

Both boards start with the answer covered (*Which two?*, *In order*), like Same Number, New Name. Teacher has the switch.

## Goals
Four at each level on each board, both stages (64). Order: in order, close to its place, a blank card between, put someone's cards right; then the same distance from both, cards written in words, 1 million on a line to 1 billion, move only one card. Round: put the flag on, round it, exactly halfway, a mark each side; then 2 960 000 to the nearest hundred thousand, one number that rounds to two things, count on past 4 000 000, Ben who rounds twice, the smallest number that rounds to 5 000 000, within 100 of halfway and still down.

## Practice
6 questions at Sweet and Mild, 8 at Medium and Spicy; on a board: 5 of the 6 at Sweet, all 6 at Mild, 2 of the 8 at Medium, 6 of the 8 at Spicy (boards from the two earlier phases among them). The last two questions go back to Build a Million and Same Number, New Name. **Any right way is marked right.** "Nearly there" (the flag is a hair off the round number) is not counted as a go. Results use the shared skills, with two new ones: `pv-line` Read a number line, `pv-round` Round a number.

## Worksheet creator
Nine kinds of task, 0 to 6 of each: read a line, draw an arrow, in order, which two, round it, work backwards, put it right, explain it, from before. One page, More help, Further, Homework. *Print this board* puts the line first.

## Found and put right on the way
- Cards at 6 million could be given a line from 0 to 1 billion, where they sat on top of one another. `lineFor` now takes the shortest tidy line that holds them (tried on about 60 000 random sets for each stage).
- The flag stood beside the line after *Look closer* when the heading went on to two lines.
- On the worksheet two arrows less than two steps apart had boxes that touched; Mia said "97.7" in a Stage 2 mistake.
- On an upright tablet *Show their places* lay over the first waiting card.
- Turning on Larger text left the boards measured for the smaller text until something moved. All six boards measure again now.

## For whoever edits it
- Boards: `tools/primary/boards/flag.js` (`GB`), `hang.js` (`HB`). Goals, sets of cards and board questions: `src/between/boards.js` (`BWB`). Worksheet tasks: `src/between/sheet.js`.
- "Close enough" on the line is under half a step of ten (`near`), a quarter of a step on the line to 1 billion (`fine`).
- `BD.page`: `covered`, `keep:"p"` (always covered at the start), `cards:"w"` (no number card), `eye:[…]` (what the button on the board says).

## Checked
Counts are the ones the runs printed, in Chromium on a stubbed or local server.
- Every goal (64) worked to a right answer, and wrong boards refused: 30 304 boards marked, 320 checks, 0 failed.
- Practice and Questions worked out again from the words on the screen: 976 questions (208 on a board), 2016 choices, 40 051 boards marked, 160 questions with more than one right board, 0 wrong.
- The boards by mouse at five window sizes: 154 checks, 0 failed. What is covered at the start, and when it changes: 191 checks, 0 failed.
- Practice played to the end at each level, by mouse, and what it saves: 703 checks, 0 failed. Set and done through the Teacher and Student Platforms (all twelve Stage 2 and 3 practices): 181 checks, 0 failed.
- Worksheet creator: 5368 pages, 29 616 tasks, 218 377 things worked out, 0 wrong.
- Controls, menus, a student's own board, Print this board: 127 checks, 0 failed.
- 13 window sizes, with and without Larger text: 18 324 screens. What was left is under Not done.
- The two earlier tools again, as they share the board. Same Number, New Name: goals 388, boards 34 312, practice 631, controls 136, worksheet 11 806 checks, 0 failed. Build a Million: boards 1549, practice 245, controls 121, worksheet 6875 checks, 0 failed.

## Not done
- No class has used it.
- On a phone the board scrolls. On an older upright iPad (768 wide) up to about 150 px is below the fold, 225 with Larger text. On a phone held sideways with Larger text, the flag's label can touch a number on the upper line.
- With Larger text, the longest goals scroll a little inside their card on a small laptop or an iPad in Safari (a few of the 64).
- The Stage 3 teaching order for MA3-RN-01 is written after Phase 7.
