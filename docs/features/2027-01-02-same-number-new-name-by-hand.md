# Same Number, New Name, worked by hand (2027-01-02)

Phase 2 of the rewritten plan for Stage 3 Represents Numbers (`claude/represents-numbers-stage-3-plan.md`). Jeff, 2 Jan: "Phase 2 - go", after "I like the feel" of Build a Million. **The number stays the same; only its name changes.** MA3-RN-01 (`partition-billion`, `millions`), MA3-AR-01 (`mental-written`); `?stage=2` for MA2-RN-01.

| | Address (all as they were) |
|---|---|
| Tool | `interactive-tools/stage-3/number/same-number-new-name/` (`?stage=2`, `?board=trade` or `fold`, `?level=`, `?n=3456000`, `?solo=1`). Older links still work: `?part=trade`, `fold` and `check` open the questions; `?part=own&n=…` opens Fold it with that number |
| Practice | `online-quizzes/stage-3/number/…` and `online-quizzes/stage-2/number/same-number-new-name.html` (same ids, same saved tool names) |
| Worksheet creator | `worksheet-creators/stage-3/number/same-number-new-name.html` (`?stage=2`, `?level=`, `?set=`, `?board=…`) |
| Hands-on lesson | same address; parts 3 and 4 rewritten for the boards |
| Partition Splitter | its own tool, now three digits to **nine** (to 1 billion) |

## Trade it
Pieces in two or three columns. **Carry a piece over the line**: ten go left and close up into one; one goes right and comes apart into ten. Or press *10 for 1* and *1 for 10*. **Ways so far** is a table under the columns (3 | 4 | 2, then 2 | 14 | 2), so one less here and ten more there can be seen. It starts again when the number changes. − and + change the number; a goal about one number hides them.

Ten pieces never join by themselves: someone has to do it (Jeff, 2 Jan: "as now is fine").

## Fold it
The digits are on a strip. **Push two together** and the name between them folds away; pull them apart and it opens. Or tap the handle, or use the arrow keys. **Names so far** is the list. **Press a part and count in it**: 3 000 000 has no ten thousands to take, until it is folded to 300 ten thousands; then one less is 299. That is what a new name is for.

## The boards start covered
Jeff, 2 Jan, 4:52 pm: the boards (everything that is not in *Questions*) have the cover on from the start. The name and the number are covered on both boards, and they stay covered as the board changes, until someone presses *Name* or *Number*. So the class says it first. In *Names so far* the name on the board is a ? until then (the earlier ones can be read); *Ways so far* is how many pieces there are, which the class can see already. A goal covers only what it asks for, as before. Teacher, *Name and number, at the start* changes it to Showing, and the computer remembers. The practice and the Questions are as they were.

## Goals
Four at each level on each board, both stages (64). Make it with only hundreds; with exactly 13 pieces; with the fewest; find all four ways; find five names; no millions in the name; count back past a place with none left; put Mia's 31 400 000 right; show Ben how many thousands 3 000 000 has.

## Practice
6 questions at Sweet and Mild, 8 at Medium and Spicy. Made by hand and then checked: 4 of the 6, 3 of the 8 at Medium, 2 of the 8 at Spicy. One of them is Partition Splitter's splitter. **Any right way is marked right.** Results use the shared skills (`pv-name`, `pv-write`, `pv-compare`, `pv-count`, `pv-rename`), so they add to Build a Million's in Results, Skills. Before today this quiz saved `nn-…` ids; old results keep their own labels and are not added in.

## Worksheet creator
Eight kinds of task, 0 to 6 of each: make it (draw the splitter, ring tens, trade and draw), name it, write it, compare and order, count, other names, put it right, explain it. One page, More help, Further, Homework. *Print this board* puts the board's pieces or strip first.

## The older quizzes' level buttons (Jeff: yes, 2 Jan)
The last four Stage 3 quizzes with another set of pictures now have the same icons and colours as the rest: Constant Difference, Addition by Compensation, Multiply and Divide by 10, Division by Grouping.

## Found and put right on the way
- **The board grew when the side panel got longer** (the list of names, or a long goal). It now keeps its size; a long goal is written a little smaller. Build a Million has the same fix.
- On the compare task the answer page had the statements in another order from the student's page.
- A name too long for its place is turned on its side (phones, and nine digits on a small laptop).
- Pressing the middle of a folded part could open it by mistake. It now chooses the part.
- "Ten ten thousands make another hundred thousand" was hard to read: now "10 ten thousands make 1 more hundred thousand". A question with dollars in it is now about photos (money waits for the discounts phase).
- On an upright iPad the board's buttons are in one row, so nearly everything is in sight.

## For whoever edits it
- Boards: `tools/primary/boards/trade.js` (`TB`), `fold.js` (`FB`). Goals, board questions and labels: `src/new-name/boards.js` (`NWB`). Worksheet tasks: `src/new-name/sheet.js`; **anything random is chosen before `h`, never inside it**, because `h` is drawn twice (student page, answer page).
- `BD.page` can list names: `key(b)`, `item(b)`, `lab.n`. The room for the list is always there.
- Partition Splitter: `tools/tool-shell/src/partition-splitter.html`; `places(n)` sets how many columns there are.

## Checked
Counts are the ones the runs printed, in Chromium on a stubbed or local server.
- Every goal (64) worked to a right answer, and wrong boards refused: 388 checks, 0 failed.
- The boards by hand (drag, press, keys, undo; the number is the same after every trade and fold; no piece on another): 33 898 checks, 0 failed.
- Practice questions worked out again from the words on the screen: 10 rounds, 1380 questions (260 on a board), 14 165 boards marked, 200 questions with more than one right board, 0 wrong.
- Practice played to the end at each level, and what it saves: 631 checks, 0 failed. Set and done through the Teacher and Student Platforms: 181 checks, 0 failed.
- Worksheet creator: 2470 pages, 6986 tasks, 70 745 checks, 0 failed.
- Controls, menus and the Teacher panel: 136 checks, 0 failed. Partition Splitter, 3 to 9 digits at seven sizes: 1764 checks, 0 failed.
- 13 window sizes, with and without Larger text. What was left is under Not done.
- Build a Million again, as it shares the board: boards 1542, practice 245, controls 121, worksheet 27 537 checks, 0 failed; 16 224 screens, 0 problems.

## Not done
- No class has used it.
- On a phone the board scrolls. On an older upright iPad (768 wide) about 200 px is below the fold.
- With Larger text on a small laptop, the longest goals scroll inside their card.
- The block pictures in Partition Splitter stop at hundred thousands; above that there are digits only.
- The Stage 3 teaching order for MA3-RN-01 is written after Phase 7.
