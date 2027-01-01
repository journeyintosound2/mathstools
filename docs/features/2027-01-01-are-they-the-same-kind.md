# Are They the Same Kind? Collecting Like Terms (rebuilt 2027-01-01)

Older tools, phase 3 (`docs/older-tools-audit.md`). It was *Collecting Like Terms – Bubbles* (November 2026), at the **same address**: `interactive-tools/stage-4/algebra/collecting-like-terms/`. MA4-ALG-C-01 (`laws-properties`).

## What was kept, and what was missing
Kept: each term is a bubble of pieces, the class joins them by hand, unlike bubbles won't join, and every move writes an equal line. Missing: a question before the dragging. The old tool opened on a full board, never asked *why* 3x and 2y don't join, never tested 5x + 3y = 8xy, and had no mistake to find.

## One idea
**Two terms can join when their pieces are the same kind: the same letters multiplied, with the same powers. The sign in front of a term goes wherever the term goes.** It comes after *How Many Groups Now?* (one letter, groups you can count).

| Tab | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Same kind? | 3x, 2x, 4y and 5: which can join? Could x and y be equal? | 3ab + 2ba: the same rectangle, turned | 4x²y + 3xy²: the same letters, two sizes | the odd one out of 3a²b, ba², 5ab², 2a²b |
| 2 Join them | 3x + 2y + 4x | 2x + 3y + x + 5y + 4 | 3a + ▢ + 2b = 7a + 2b, then two boxes | a wall: each brick is the two below it, and the middle brick counts twice |
| 3 Signs travel | 5x + 3y − 2x: who owns the minus? | 4x − 3y + 2x + 5y | 3x + 2y − 5x − 6y: below zero | 6a − 2b − 6a + 5b, then what to add to make 0 |
| 4 Is it right? | is 5x + 3y = 8xy always, sometimes or never true? (1 and 1 works) | find the mistake in a student's two lines | which of these are equal to 6x + 2y? | 5x + 2y + ▢ + ▢ = 3x − y |

- **The class decides first**, and then does it: five of the questions have a step where the board is theirs ("Join them yourself"), and the record gets a line for each move.
- **After the joining, the question is about a mistake or the finish** ("Someone wrote 6x + 8y. What went wrong?", "Can you make 7x + 2y any shorter?"). The answer is already on the board by then, so the tool doesn’t ask for it.
- **Moves**: drag a bubble onto a like one (they join, or make pairs that come to 0), onto a different kind (it goes back, and the card says why), or between two others (its sign goes too). Everything a drag does can be done by tapping: tap one and then another, or use the buttons for the chosen bubble. It can also be split.
- **Explore** on every tab: new boards, undo, "Show me one", a value that never changes as terms are joined, 13 kinds of challenge, and on tab 4 a board to build on.
- **Your own**: up to 7 terms and three letters, with ab, x² and x³. Groups of a number are sent to *How Many Groups Now?* What is typed stays on the page.
- **Colours**: each kind has its own colour and shape. When a question has terms below zero, the pieces take the class's tile colours for positive and negative instead, and keep their shapes.

## Built from
- Source `tools/tool-shell/src/collecting-like-terms.html` (new: the old page had none), store `mmt.sameKind.v1`, hook `window.__ATK__`.
- **New kit file `tools/relate/bubs.js`** (after `collect.js`): bubbles, the moves, what is under a finger, a wall of bricks and lines of someone's working. Its contract is at the top of the file.
- A card that belongs to a step with a board must say which step it is for (`side:() => bubCard("do")`): on a phone the kit measures every card before its step is open.
- Nothing is cut from this page: the quiz and the worksheet creator have their own engines. The lesson plan beside it now describes the new tool.

## Checked
Every question, and 60 typed at random: answers, lines of working, sums in the replies and the pieces on the board, all worked out again from the terms. In a mistake question, the numbers to test must give different answers for the question and the student's line (one pair didn't, and was changed). Every step at nine screen sizes; eight kinds of drag, tap and undo with a mouse and with touch at six sizes; 1,800 random presses, in which joining never changed the value; every challenge can be met; the largest text, the calculator open, full screen. Not yet tried on a real iPad or with a class.
