# Build a Million, worked by hand (2027-01-02)

Phase 1 of the rewritten plan for Stage 3 Represents Numbers (`claude/represents-numbers-stage-3-plan.md`). Jeff, 2 Jan: "the new version has lost the interactive nature of the original tool and is now more like a quiz that teachers talk kids through … rewrite the whole phase process with this development in mind … think of the best ways that a teacher can interactively work with the ideas as well as incorporate the student quiz and worksheet creator elements". Build a Million is first, and is the pattern for the other five; they wait until Jeff has looked at it.

| | Address |
|---|---|
| Tool | `interactive-tools/stage-3/number/build-a-million/` (`?stage=2`, `?board=build` or `say`, `?level=`, `?solo=1` for a student's own screen; `?part=…` still opens the questions) |
| Practice | `online-quizzes/stage-3/number/build-a-million.html`; Stage 2: `online-quizzes/stage-2/number/build-ten-thousand.html` (same ids, same saved tool names) |
| Worksheet creator | `worksheet-creators/stage-3/number/build-a-million.html` (`?stage=2`, `?level=sweet,mild`, `?set=one`, `more`, `on` or `home`, `?board=…` from the tool) |
| Hands-on lesson | same address; parts 3 and 4 rewritten for the boards |

## Build it
Paper on a mat, to scale. **Pull the purple handle** and the paper grows; drag a piece on or off; −/+ beside each size; scissors cut one into ten; "Ten: join them" makes ten into one. When the mat is full, step back to one a hundred times as large, with a person beside it for size. The words and the digits follow the paper as it moves.

## Say it
**Drag digit cards into the houses** and the number is read out below. An empty place inside the number asks for a 0. Tap a digit to see what it is worth, or to go up and down by one of it.

## On both
- **Cover** the words, the digits or the picture, and the class works it out. Undo, Clear, New number, or the teacher's own number (Teacher button).
- **Goals**, four for each level: make one, make one with exactly so many pieces, between two numbers, the largest with these cards, put someone's mistake right, count over a bridge. On Build it, 25 of the 32 can be met in more than one way; on Say it most ask for one number. A count covers itself before each step.
- **Student devices** (QR code) and **Print this board** in the Teacher sheet. The older questions are the third tab.

## Practice
6 questions at Sweet and Mild, 8 at Medium and Spicy. Three of the six at Sweet and Mild, and three or four of the eight at Medium and Spicy, are made on the board and then checked. An empty board is never a wrong go; two wrong goes show the answer. The first go counts.

## Results by skill (Jeff: yes, 2 Jan)
Every question is about one of eight things: make, say, write, compare, order, count, other names, and 10, 100 or 1000 times as large (`PK.SKILLS`, ids `pv-…`). The plan had seven; the eighth is for the ten-times questions, which fitted none of them. **Results, Skills** in the Teacher Platform has a card, *Place value, Stages 2 and 3*, that adds the same skill together across every one of these quizzes and lists the students under 50% (from at least two questions). It shows once a class has done one. Only Build a Million and Build Ten Thousand save the new ids so far; the other tools' practices change in their own phases.

## Worksheet creator
Seven kinds of task (make it, say it, write it, count, other names, put it right, explain it), 0 to 6 of each, a sheet for each level, and how much of each picture is drawn: all, some, none, or by level. **One page** is where it starts; **More help**, **Further** and **Homework** are one press. Changing how many of one kind leaves the other questions as they are. With answers.

## Multiply and Divide by 10 is back (Jeff: yes, 2 Jan)
At its old address, `interactive-tools/stage-3/number/multiply-divide-by-ten/`, from its source before 2 January. Ten Times as Large has its own, `…/ten-times-as-large/`, and links to it at the old address go on (`stage`, `part`, `level`, `n`, and the lesson page). Both are listed under MA3-MR-01 `powers-of-10`, MA3-RN-02 `compare-decimals` and MA2-RN-01 `times-as-large`. Its quiz, worksheet and cards are its own again. Small changes: the code shown is MA3-MR-01, the column names and values are larger, and a phone shows HTh, TTh, Th, H, T, O, t, h, th, tth.

## For whoever edits it
- Rules for boards, skills and the worksheet creator: `tools/primary/README.md`. Boards: `tools/primary/boards/`; goals and board questions: `src/build-a-million/boards.js`; worksheet tasks: `src/build-a-million/sheet.js`.
- **A kit change means building every page** (`python3 tools/primary/build.py`).
- After a touch drag Chrome may give no `click` for about 400 ms, so the board's buttons are heard when the finger lifts (`BD.press`). The pieces stop `touchstart`, or the page would scroll instead.
- "How many fill the whole?" had drawn a wrong choice larger than the whole right off its card. It now stays as it was and says "That is too many."

## Checked
- **Boards** (1526 checks): every goal at both stages can be met, found by trying the possible pieces or cards; counts stop at each step; pieces stay on the mat, don't overlap and are to scale; worked by mouse, finger and keys.
- **Questions** (1728, of which 264 on a board): each answer worked out again from its words by a separate program, every wrong choice wrong, every reply that states a fact true.
- **Practice** (245): both pages at all four levels, played with wrong first goes; the score, the skills and the saved record; nothing typed or chosen in it; finish early; a set task keeps to its level; no answer on the screen first.
- **Worksheets** (2024 tasks on 736 pages): every task worked out again from what is printed; nothing runs off a page or is filled in for the student; the answer page has the same questions in the same order (that one was wrong at first and is now tested); the PDF has the pages that are shown.
- **Screens** (16 224, twelve sizes, two text sizes): nothing off its card, no overlaps, no scrolling sideways. At 1366 × 768, 1366 × 650 and 1180 × 750 nothing has to be scrolled at the usual text size; with Larger text a few boards do.
- **The other five tools' own play tests** run again after the kit changed. Multiply and Divide by 10 tried at six sizes, and the links that go on.
- The Results card with made-up results only: nobody has saved a real one yet.

## Not done
- No class has used it. Whether pulling paper is clearer than pressing + is a guess until one does.
- The other five tools still open on their questions, and their worksheets are still one page with no choices (Phases 2 to 6).
- On an upright older iPad the Undo row is below the fold, and on a phone the board scrolls.
- There are no Stage 3 teaching orders to change yet. Each is written when its outcome is finished: MA3-RN-02 after Phase 6, MA3-RN-01 after Phase 7, MA3-RN-03 after Phase 9.
