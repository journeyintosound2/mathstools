# A, B, C on every class question (2 January 2027)

Jeff, 2 January 2027: the Questions are great for class discussion, and the choices need A, B, C so that students can hold them up on mini-whiteboards. A wrong choice should not show the right one. This is Phase 1 of `claude/explore-and-questions-plan.md` in the project.

## What changed
On the 140 tool pages that ask the class a question (105 on the shared stage in `tools/relate/`, 35 older ones that draw their own):

- **A letter on every choice.** 1, 2, 3 when the question or a choice names something with a letter already (∠A, AB, Bag A), and all through a tool whose pictures have points called A, B and C. No letter when the choice is a letter or a name already (copy A, angle B, x, sin), or when there is only one button (Show me).
- **A wrong choice doesn't show the right one.** It is marked with a ✗, it gets its reply, and the others can still be pressed, so the teacher can take each letter the class held up. The picture and the working wait as well. **Show the answer** comes up after a wrong choice, while there are two or more left. Next still moves on without an answer.
- Where a tool has a picture for each choice, a wrong choice still shows what that choice looks like (the scales tip), and never the right picture.
- **Predictions** (“What do you think?”) are as before: the choice is kept, and nothing is judged until later.
- **47 replies** that gave the answer away were written again, and a reply that ends by working the question out has its last number covered (4 × 10 = ?) until the answer is out.
- **The right answer is spread evenly.** It was 2nd in 56% of three-choice questions and 1st in 12%: the shuffle multiplied past what a JavaScript number can hold. `Math.imul` put it right. Two older data tools had four set orders, which also put it 2nd half the time; now there are six.
- **Explore | Questions**: one switch, in the top bar, on both pages of the 15 tools that have both. It takes the place of the Questions tab on the boards and “← The board” on the questions.
- The **Explore more** menu is called **More** when there isn't room for both words, so that it isn't taken for Explore.

## Where it is
- `tools/relate/stage.js`: `abcOf` (the letters), `judgedQ`, `missedOf`, `vote`, `replyTo` (covers a worked answer), `showAnswer`, `nowPic` (the picture for what was pressed). A question can have `may:[values]`: fair moves that don't finish the job (Keep It Level), which the class can carry on from.
- A tool whose pictures have points A, B, C sets `const PTSON = true;`.
- `S.votes[id]` is only set once the right choice is pressed or asked for (or for a prediction). What was pressed on the way is in `missedOf(id)`; `pressedOn(id)` is the latest of either.
- The switch: `tools/relate/mode-explore.html` and `mode-questions.html`, included in both kinds of page.
- The 35 older tools: a CSS counter on `.ovChip[data-act="vote"]`, in each tool's own source. `nl` means no letter.

## The tests
`tools/relate/tests/press.py` presses a wrong choice on every kind of question, then asks for the answer, and checks the letters, the marks, the reply and the room. `balance.py` counts where the right answer is.

On 2 January: about 6000 questions at 1366 × 768, and about 3700 each at 820 × 1180, 1180 × 750 and 390 × 780, with no faults. In 30 615 three-choice questions the right answer was 1st, 2nd and 3rd in 33%, 34% and 33%. Not tried yet on a real iPad or with a class.

The student quizzes and the worksheets are not changed.
