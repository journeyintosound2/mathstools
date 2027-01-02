# Six more boards: like terms, substitution, equations on a line, parallel lines (2 January 2027)

*How Many Groups Now?*, *Are They the Same Kind?* and *What Comes Out?* (MA4-ALG-C-01), *One-Step Equations* and *Multi-Step Equations* on the double number line (MA4-EQU-C-01, and MA5-ALG-C-01 and MA5-EQU-C-01 for the second), and *Slide It or Turn It?* (MA4-ANG-C-01). Same addresses, same names. Kit: `tools/board/`, with two new files, `groups.js` and `eqline.js`.

Why: Jeff, 2 January 2027, about the protractor board: "this is good, can you do this to the other rebuilt tools". These are the last six of the fourteen. See `2027-01-02-area-and-circle-boards.md` for the kit, and `2027-01-02-fraction-boards.md` for the three before these.

| Tool | Tab | Pick up | What the sentence says |
|---|---|---|---|
| How Many Groups Now? | Push together | a pile of bars; the size of every bar at once | 3 groups of 7 and 2 groups of 7 make 5 groups of 7 |
| | Same size? | two sizes, one for each pile; cut the bars | 3 groups of 7 and 2 groups of 5 make … groups of …, until the sizes match |
| | Take away | a card of bars to take away, slid across | 7x take away 2x is 5x, and below zero too |
| Are They the Same Kind? | Same kind? · With signs · Powers | any term: on to another, or to the bin | It was 2x − 5y + 3 − 6x + 7y. Now it's −4x + 2y + 3 |
| What Comes Out? | Slide x | how big x is, along a line | When x is 4, 3x + 2 is 14 |
| | What first? | the boxes of a number machine; x | When x is 4, 3(x + 2) is 18 |
| | Two letters | x and y | x is 4, y is 5, so 2x + 3y is 23 |
| | Negatives | x, on either side of zero | When x is −3, 5 − x is 8 |
| One-Step Equations | One jump · Equal jumps · Equal parts · Which move? | how long x is; the number on the right, on One jump | When x is 4 the left is 9 and the right is 12 |
| Multi-Step Equations | Two steps · Brackets · Both sides · More steps | how long x is | as above |
| Slide It or Turn It? | Slide it · Turn it · Beside it | a tracing of the angle; the crossing line; the lower line | The top one is 110°. The same corner below is 110° |
| | All eight | the same two lines; press an angle to see it | You can see 3 of the 8. There are 2 different sizes |

## Ideas that are new here
- **An equation is one line.** The left side is jumped out above it and the right side below it, and x is a length that is dragged. The two sides meet at one value of x. That's what a solution is, before anybody solves anything.
- **A move that doesn't help is still on offer.** Take 4 from both sides of 4x = 20: it's still true, x still lands in the same place, and x isn't on its own. Both ends slide together, so nothing has been broken. Press Undo.
- **The working writes itself**, one line for each move, with the move beside it (`keep.auto`). The class can write the next line first.
- **Thirds stay exact.** 3x = 10 gives x = 10/3, and 3x − 8 = x shared into 3 is x − 8/3 = x/3, with × 3 offered next. Where there's no room for a fraction the number has ≈ in front of it. Nothing on the page is rounded without saying so.
- **New equation** is a different one each time, at the level that's chosen: whole answers, then answers below zero, then answers that aren't whole. Every one can be solved with the moves on offer (about 1,300 of them were solved by a program, to check).
- **The line makes room.** When a number on the right is let go, or a move makes a side longer, the line is drawn again to fit. It never changes while something is held.
- **Any size of bar can be cut.** 2 groups of 10 are 4 groups of 5, so 3 groups of 5 and 2 groups of 10 *can* be counted together once the tens are cut. That is a common factor, seen.
- **Pieces in a term.** 5x is drawn as 5 pieces, and −5y as 5 pieces with a minus on them. Press Pieces to hide them; they're hidden at Spicy. Kept from the old bubbles tool.
- **Split a term, or throw one away.** Both are ways to ask for a result and not a step: "throw one away so that what's left makes exactly 0".
- **Tilt a line until it works.** The angles that were equal are not, and making them equal again makes the lines parallel. That's the converse, met by hand.

## The questions
What was at each address is its `questions.html`. Sources: `tools/tool-shell/src/{number-groups,like-terms,substitution,one-step,multi-step,parallel-lines}-questions.html`.

## The lesson plans
Three of them named tabs and steps that aren't there any more (*How Many Groups Now?*, *Are They the Same Kind?*, *One-Step Equations*). They now describe the boards. Still 7 pages each. The substitution plan didn't name any.

## Checked
Every thing to try done by dragging, with a mouse and with touch, at four sizes; random use at nine sizes, with the picture measured again from the page; the largest text. Not tried on a real iPad or with a class.
