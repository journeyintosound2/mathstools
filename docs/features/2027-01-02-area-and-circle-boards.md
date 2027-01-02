# Five tools made again as boards: area and circles (2 January 2027)

*Can You Make It a Rectangle?*, *Is It Always Half?*, *How Wide Is It, on Average?* (MA4-ARE-C-01), *How Big Is the Bit?* (MA4-LEN-C-01) and *Can You Straighten a Circle?* (MA4-ARE-C-01). Same addresses, same names.

## Why
Jeff, 2 January 2027, about the protractor: the rebuilt tools "feel more like a quiz", and "we just go through a next sequence". After the protractor was made again as a board: "this is good, can you do this to the other rebuilt tools and the two circle tools".

So these five open on something that can be picked up. There is no Next. The kit is `tools/board/` (its README has the rules).

## What can be held, and what changes

| Tool | Tab | Pick up | What the sentence says |
|---|---|---|---|
| Can You Make It a Rectangle? | Cut and slide | both ends of the cut, either piece | It leans 3 across. Base 6 × height 4 is 24 |
| | Lean it | the top, a corner, the end of the base | Base × height, and the slanted side beside it |
| | A rhombus | the four corners of its box, both diagonals, where they cross | Box 8 × 6 is 48. The rhombus is half: 24 |
| Is It Always Half? | In a rectangle | the white corners, the top, the base | Rectangle 8 × 5 is 40. The triangle is half: 20 |
| | Two of them | the copy, round any of the three sides | Two of them: 6 × 4 is 24. One is half: 12 |
| | Slide the top | the top, its line, the base | Half of 8 × 5 is 20 |
| How Wide Is It, on Average? | Middle width | a line up the shape, the corners, the top | Halfway between 4 and 10 is 7, × height 5 is 35 |
| | Two of them | the copy, round either side | (4 + 10) × 5 is 70. One is half: 35 |
| | Half the height | the top half | (4 + 10) × half of 5 is 35 |
| | All three | the corners: three pictures change at once | the three sums, side by side |
| How Big Is the Bit? | Roll it | the circle, its size | 10 cm across. It has rolled 31.4 cm. That's 3.14 widths |
| | Pull the string | the end of the string, then the same end 10, 100 and 1000 times as close | A string 3.14 widths long is 0.0016 widths too short |
| | Use it | the circle, or the end of its string | Width 10 × π is 31.4 |
| | Lift it | the string, off the edge | 1 cm off all the way round needs 6.3 cm more |
| Can You Straighten a Circle? | Slices | pull them open, push the rows together | Half the edge 12.6 × radius 4 is 50.3 |
| | Rings | pull the cut open, pick out a ring | Half of 25.1 × radius 4 is 50.3 |
| | Radius squares | the paint, the radius | You've used 3.14 of them |

## Ideas that are new here
- **Any cut will do.** Cut a parallelogram at any slant and slide the piece: it's another parallelogram with the same base and height, and it leans as much as the cut did. Straight up is the one that makes a rectangle. One that leans past its base takes two cuts.
- **A piece swings about a pin.** Corners, copies and the top half of a trapezium are all turned by hand, either way round.
- **How wide is it at any height?** The line slides, so halfway isn't a rule to remember: it's a place to look.
- **The string and the microscope.** 3.14 looks exact until you look ten times as close.

## The questions
What was at each address this morning is its `questions.html`, unchanged apart from its name and a link back to the board (sources `tools/tool-shell/src/{parallelogram,triangle,trapezium,circumference,circle-area}-questions.html`). Rows of squares (MA3-2DS-02) is there, as *Parallelogram Questions*.

## The protractor quiz
*Reading a Protractor* still told a student to "count up from the 0 on that arm" and that a number was "on the other scale". It now says each arm is on a number and the size is the difference. An answer that is only the number on one arm is told what the other arm is on in that row: "130° is only the number on one arm. In that row the other arm is on 180, and from 130 to 180 is 50°." Marking, levels and results are as they were.

## Checked
`tools/board/tests/`: every thing to try done by dragging, with a mouse and with touch, at four sizes; then each tool used at random at nine sizes, down to 1280 × 600 and 360 wide, with the pieces measured again from the page and compared with the sentence. Not tried on a real iPad or with a class.
