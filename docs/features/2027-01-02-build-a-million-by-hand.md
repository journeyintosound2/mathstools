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
- **Student devices** (QR code) and **Print this board**, in Tools. The older questions are the third tab.

## Tools (Jeff, 2 Jan, 11:59 am: "include a Tools where there is a worksheet creator and a student quiz")
The quiz and the worksheet were at the bottom of the Teacher panel, a screen and a half down. Now **all six Stage 3 tools** have a **Tools** button beside Teacher:
- **Student quiz** and **Worksheet creator** first, in large cards. Both open in a new tab, so the board stays. The quiz is the one for the stage on the screen; the worksheet opens at the board's stage and level.
- **Code to scan** for the quiz, large enough for a class, with its address and Copy the link. It is always the live address (`SITE` in `kit.js`), wherever the page was opened from. Leave the level to students, or show a code for one level, so that groups can have different ones.
- **Set as task** (the first button) and Add to lesson on the cards, for a signed-in teacher; a teacher who isn't signed in has a button to do it there. A task set here is the same as one set from the Teacher Platform, and the same as any Stage 4 or 5 task (Jeff, 2 Jan).
- Then more practice (the other stage's quiz, The Nasty Game), this board (on student devices, print), and the hands-on lesson, Explore more and the calculator.

**Teacher** now holds settings only. A student's own board has neither button. On a phone the two buttons show their pictures only. The lessons say *Press Tools* for the work on their own.

The other five tools' worksheets are still one page for each level, with new numbers and answers; each becomes a full creator, like Build a Million's, in its own phase.

## The four levels (Jeff, 2 Jan, 1:52 pm: "use the colour scheme and little icons that we have for sweet through the spicy")
- 🍬 Sweet green, 🍃 Mild amber, 🌶️ Medium orange, 🔥 Spicy red: the icons and the exact colours of the other quizzes (`online-quizzes/shared/qframe.css`). The layout of the first page is as it was.
- The chosen level is filled with its colour, with the icon on a white circle. The name in the line above has the colour too.
- The same everywhere a level is chosen in the six Stage 3 tools: the twelve practices, the *Questions* page and Teacher in each tool, the code to scan, the six worksheet pages, and the next level at the end of a practice. One file, `tools/primary/levels.css`.
- Where the four are narrow (a phone, a small laptop) the icon goes above the word, so they stay in one row.
- White words on the amber and the green need to be large to be read easily, so on a phone, where the words are smaller, the colours are one step deeper.
- On an upright tablet the picture on the first page now takes the room that is left; before, Build a Million ran 40 px past the bottom.
- No teaching order names the Stage 3 tools yet, so none needed a change.

## Practice
6 questions at Sweet and Mild, 8 at Medium and Spicy. Three of the six at Sweet and Mild, and three or four of the eight at Medium and Spicy, are made on the board and then checked. An empty board is never a wrong go; two wrong goes show the answer. The first go counts.

## Results by skill (Jeff: yes, 2 Jan)
Every question is about one of eight things: make, say, write, compare, order, count, other names, and 10, 100 or 1000 times as large (`PK.SKILLS`, ids `pv-…`). The plan had seven; the eighth is for the ten-times questions, which fitted none of them. **Results, Skills** in the Teacher Platform has a card, *Place value, Stages 2 and 3*, that adds the same skill together across every one of these quizzes and lists the students under 50% (from at least two questions). It shows once a class has done one. Only Build a Million and Build Ten Thousand save the new ids so far; the other tools' practices change in their own phases.

## Worksheet creator
Seven kinds of task (make it, say it, write it, count, other names, put it right, explain it), 0 to 6 of each, a sheet for each level, and how much of each picture is drawn: all, some, none, or by level. **One page** is where it starts; **More help**, **Further** and **Homework** are one press. Changing how many of one kind leaves the other questions as they are. With answers.

## Multiply and Divide by 10 is back (Jeff: yes, 2 Jan)
At its old address, `interactive-tools/stage-3/number/multiply-divide-by-ten/`, from its source before 2 January. Ten Times as Large has its own, `…/ten-times-as-large/`, and links to it at the old address go on (`stage`, `part`, `level`, `n`, and the lesson page). Both are listed under MA3-MR-01 `powers-of-10`, MA3-RN-02 `compare-decimals` and MA2-RN-01 `times-as-large`. Its quiz, worksheet and cards are its own again. Small changes: the code shown is MA3-MR-01, the column names and values are larger, and a phone shows HTh, TTh, Th, H, T, O, t, h, th, tth.

## Changed later on 2 January
- **The purple handle.** Jeff, 7:04 pm: "When I drag the slider to the left, it seems to add another row below (100 000)." The handle moved paper in the size used last (100 000), wherever it was sitting, and read the finger's height as rows, so a pull to the left along a row of 10 000s put in another 100 000. Now **it moves the paper it is sitting on**, one piece for each piece's length the finger has gone. Another row, which is ten more, needs a clear move up or down. The way back is the way it was: bring the handle back to where it started and every piece is as it was. The purple outline in the tray is now always on the size the handle will move (in his picture it was on 100 000 while the handle was on the 10 000s). 896 checks, by mouse, finger and keys at four window sizes, 0 failed; the version before failed 154 of the first 268. It is the same board in the practice, so it is right there too.
- **Starts covered** (Jeff, 6:32 pm: yes). On *Build it* the words and the digits; on *Say it* the words, because the digits are on the cards. Teacher has the switch.
- **A, B, C** on the choices in *Questions*, for mini-whiteboards.

## For whoever edits it
- Rules for boards, skills and the worksheet creator: `tools/primary/README.md`. Boards: `tools/primary/boards/`; goals and board questions: `src/build-a-million/boards.js`; worksheet tasks: `src/build-a-million/sheet.js`.
- **A kit change means building every page** (`python3 tools/primary/build.py`).
- After a touch drag Chrome may give no `click` for about 400 ms, so the board's buttons are heard when the finger lifts (`BD.press`). The pieces stop `touchstart`, or the page would scroll instead.
- "How many fill the whole?" had drawn a wrong choice larger than the whole right off its card. It now stays as it was and says "That is too many."

## Checked
- **Boards** (1526 checks): every goal at both stages can be met, found by trying the possible pieces or cards; counts stop at each step; pieces stay on the mat, don't overlap and are to scale; worked by mouse, finger and keys.
- **Questions** (1728, of which 264 on a board): each answer worked out again from its words by a separate program, every wrong choice wrong, every reply that states a fact true.
- **Tools** (3850 checks, all six tools, both stages, twelve sizes and two text sizes): every row opens the page it names; the quiz and the worksheet match the stage and level on the board; all 62 codes were photographed and read back as the address printed under them; nothing cut off or under 44 px high on the two main cards; keys and Esc; as a signed-in teacher; a student's own board has neither button.
- **As online tasks** (181, `tools/rollover-tests/test_primary_tasks.py`): all twelve practices and two Stage 4 and 5 quizzes, with the real server functions and a stand-in database that applies the live rule for saving: set by a teacher, opened from the student's dashboard already signed in, saved, *best so far* on the dashboard, counted in Manage Tasks, and reported by kind of question. The fields of a task and of a result are the same as for Stage 4 and 5.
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
