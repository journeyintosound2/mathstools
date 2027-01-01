# Between Which Two? Ordering and rounding big numbers (2027-01-01)

Stage 3, Represents Numbers, Phase 3 of 10 (`claude/represents-numbers-stage-3-plan.md`). MA3-RN-01 `millions`; Stage 2 with `?stage=2` (MA2-RN-01 `read-order-thousands`, `order-thousands`). In the simple look: rules and files in `tools/primary/README.md`.

| | Address |
|---|---|
| Tool | `interactive-tools/stage-3/number/between-which-two/` (`?stage=2`, `?level=`, `?part=order`, `round`, `own` or `check`, `&n=3456789` with `own`) |
| Hands-on lesson | `…/between-which-two/lesson-plan.html` (one page, and two pages of number cards; `?stage=2` for the Stage 2 cards) |
| One-page worksheet | `worksheet-creators/stage-3/number/between-which-two.html` (`?stage=2`, `?level=sweet,mild`) |
| Practice | `online-quizzes/stage-3/number/between-which-two.html`; Stage 2: `online-quizzes/stage-2/number/between-which-two.html` |
| Kept as it was | the quiz Rounding Whole Numbers (`whole-number-zoom.html`), now in this tool's family and Practise menu |

## One idea
**Every number sits between two round numbers. Which two? Which is nearer?** Ordering and rounding are the same look at a number line.

- **In order**: what is one step worth, which flag is the number, which is the largest, then press numbers in order. Each number pressed puts its own flag on the line, so the class sees the order as distance. Medium has every digit used and no line until asked; any number that goes between is accepted when typed.
- **Round it**: which two is it between (the piece of line opens out into a second line), what is halfway, which is nearer, then "round to". **No "five or more" rhyme.** Halfway is a place on the line; going up from it is something people agreed, and the tool says so.
- **Where does 1 million go between 0 and 1 billion?** is the Spicy question and the start of the lesson.
- **Your own number** (Teacher button): any number to 1 billion (100 000 at Stage 2), rounded to any place, with the nearer one hidden until asked.
- **Where do we start?**: five questions for mini-whiteboards, then a table with a button to the place to start.

Mistakes planned for: 1 million in the middle of a line to 1 billion; 987 000 larger than 1 020 000 because 9 is larger than 1; each step counted as 1; rounding twice (3 456 000 to 3 500 000 to 4 million); 9 hundred thousands rounding up into a new million; the smallest number that rounds to 5 million.

Lesson: a 10 metre rope from 0 to 1 billion. 100 million is 1 metre, 10 million 10 centimetres, 1 million 1 centimetre from 0. Then the ends become 3 and 4 million, cards are pegged in order, and everyone walks to the nearer end.

Practice: 6 questions at Sweet and Mild, 8 at Medium and Spicy. First go counts. Registry `between-which-two-quiz`, `between-which-two-stage-2-quiz`; kinds `bw-line`, `bw-order`, `bw-between`, `bw-round`, `bw-ideas`.

## New in the kit
`pics/line.js` (a number line with flags: real text, flags that would touch go up a row, nothing leaves the card; two lines with a piece opened out). Choices pressed in order (`seq`, `hint`). A typed answer that can be one of many (`pad.ok`). `line:true` keeps room for a line. The fitting runs again once the fonts are in. Build a Million and Same Number, New Name were built again with it and tested again.

## Checked
Every question worked out again from its words and the line's description by a separate program; every wrong choice wrong, every reply that states a fact true. Worksheets worked out again, including where each arrow points; one page each; nothing filled in on a student page. Screens at nine sizes and two text sizes. Played by mouse, touch and keyboard. Nothing typed in the saved record.

## Not done
- No class has used it, and nobody has pegged the cards on a rope yet.
- On a phone, three numbers that are close together stand one above another on the line, so the order is read from the flags' stems and the sentence under it.
- The suggested teaching orders don't cover Stage 3 yet (Phase 10).
