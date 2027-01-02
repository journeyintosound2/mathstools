# The algebraic techniques boards (2 January 2027)

Phase 3 of `claude/explore-and-questions-plan.md`. Jeff, 2 January: the opening page of every interactive has to be **a genuine interactive for the teacher to explore with the class**, and the multiple-choice sequence stays under Questions.

MA4-ALG-C-01 is the second outcome where every tool opens on a board. Substitution, How Many Groups Now? and Are They the Same Kind? had theirs already. These five are new:

| Tool | Tabs |
|---|---|
| What Can n Be? | Drop a number · Prices · Write it short · Move the terms |
| How Would You Say It? | Say it · Then what? · Make a pattern |
| Does the Order Matter? | Swap them · Group them · Multiply · Divide |
| Groups of What? | Pull apart · Sort it · Join them |
| What Goes Into Every Term? | Split it · Equal rows · Take it out |

## What each one does
- **What Can n Be?** Drop a number on one n and every n takes it. n and m can be the same number. In *Prices* there's a basket and a slider for what an apple costs: the 3 in 3a counts apples, and a is a price. In *Write it short* tiles are multiplied together, or put under a line to divide. In *Move the terms* a term is carried along and its sign goes with it, and a handle changes its coefficient down through 1, 0 and −1.
- **How Would You Say It?** Word cards and two things to put in them: "5 less than n" is written underneath as n − 5, and the strip shows both. Swap the cards, and slide n to see when the two are the same. *Then what?* puts steps on a line, in order, and the brackets come and go. *Make a pattern* is a row of towers: pull the last one for how much it goes up by, and the bottom for where it starts.
- **Does the Order Matter?** Pick up a card and put it where the other one is. An array turns; an arrow on a line goes the other way. The loop in *Group them* slides along to choose which two go first. 3a × 2b is stretched as tiles, and a and b can be stretched as well. 12x is dealt into rows of 4x ("how many fit?") or into 4 rows ("share it"), with what's left over in a colour of its own.
- **Groups of What?** Rows of x + c. The number end can be pulled back past x, and then c is taken off every row. The two parts pull away from each other to show 3x and 12. In *Sort it* every piece goes into the x's or the numbers, and a 3 won't go in with the x's. In *Join them* two rectangles join only if a side is the same **for every x**: if they only match because x is 5 today, it says so and doesn't join them. 5x and 12 never join like that.
- **What Goes Into Every Term?** 12x is always in two trays, 2 × 6x or 4 × 3x, and there are always 12 tiles in the rectangle below. One handle deals 12x + 18 into rows, with what won't go round underneath. In *Take it out* a tile goes to the front only if every term has one, and a dotted outline stays where each came from. Nothing says it's finished until the class asks: "Are we finished?"

## For whoever changes these next
- New in the kit: `tools/board/pick.js` (`PICK({items, put, key, over, …})`), for cards and tiles that are picked up, pressed, or moved with the arrow keys. Every new tab here but five uses it.
- `page.json`: `"letters":"abm"` adds letters that are put in italics.
- `board.js`: a fault is fixed. Every string has a `.sub` of its own in JavaScript, so a board whose tiles had no small words under them still kept a line for them. **All boards have about 27 px more height now**, and were built again.
- The stepped tools are the `questions.html` beside each board. Their sources are `tools/tool-shell/src/<name>-questions.html`, and `tools/algebra-quiz/engines.py` cuts the quizzes and worksheets from those now. What it cuts was compared with before: identical, so nothing needed building again.
- The teaching order (`what-can-n-be/teaching-order.html`) opens the board first in every step but one. *All together* (6x ÷ 2 is one piece) is only in the Questions.
- Kept from 29 December: "groups of", never "lots of"; dividing stops at one or two matching pairs; taking out a negative waits for Stage 5; 2(6x + 9) is right, but not finished.

## Checked
Every thing to try was done by dragging, with a mouse and with touch, at four sizes. Then each tool was used at random at nine sizes, and the picture was measured again and compared with its own sentence. Largest text as well. The tests are `wcb`, `hwb`, `dob`, `gob` and `wgb` in `tools/board/tests/`.

Not tried on a real iPad or with a class.
