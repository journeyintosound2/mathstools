# Analysing Data: four student quizzes and two worksheet creators (24 December 2026)

Stage 4, MA4-DAT-C-02 (`measures-of-centre`, `effect-of-points`, `analyse`). The family of the three data analysis tools: What's Typical?, What Moves?, What Can We Conclude?. It completes the Stage 4 data analysis plan (project doc `claude/data-analysis-stage-4-plan.md`; design `claude/analysing-data-quiz-worksheet.md`), and with it Stage 4 data.

## Jeff's decisions (24 December 2026)
1. Sweet and Mild use **small numbers and no calculator**. The MMT-100AU docks beside the question from Medium.
2. Two new kinds of answer: **drag dots to build data that fit clues**, and choose **up, down or the same** for each measure.
3. The second worksheet ends with **the school of 120 as a printed class activity**: every student takes a random sample of 10, then the class puts all the means on one dot plot.

Kept from the first data family: a choice with its reason, or true / false / can't tell with its evidence, needs BOTH for the mark.

## What was built
| Page | What it asks |
|---|---|
| `online-quizzes/stage-4/statistics-probability/analysing-data/whats-typical.html` | mean (towers, lists, tables), median, mode or modes and the word for them, range, all four; drag the balance point; build data that fit clues; a missing value; what a measure tells us; find the mistake; a calculator's or a spreadsheet's results |
| `…/what-moves.html` | tap an outlier, a cluster or the biggest gap; is there one?; why, and keep it, fix it or take it out; up, down or the same; drag the new balance point; the new measure; which one moves most; what to add; which measure to use and why; work back |
| `…/what-can-we-conclude.html` | shape and how you know, and why; compare centre and spread, then choose one and say why; census or sample and why; the population; estimate for a school; which sample is fair; what different samples do; true / false / can't tell with evidence; the decision |
| `…/mixed.html` | from all three |
| `worksheet-creators/stage-4/statistics-probability/mean-median-mode-and-range.html` | A to K |
| `worksheet-creators/stage-4/statistics-probability/outliers-shape-and-conclusions.html` | A to J, and K, the class sampling activity (two pages, on when the page opens) |

## Build
```
python3 tools/data-analysis-quiz/build.py
python3 tools/worksheet-frame/rebuild.py . mean-median-mode-and-range outliers-shape-and-conclusions     (from the repo root)
node tools/build-links.mjs --page <each page>
```
`build.py` cuts THREE engines from `tools/tool-shell/src/` (`ENG.wt`, `ENG.wm`, `ENG.wc`) and stops if a tool has lost a function or a patched line. **Change one of these tools → rebuild the tool AND re-run this.** The Mixed quiz carries all three.

- `parts/c5_pics.js` draws what a student works on: `bd` (build data), `bal` (the triangle on a ruler), `tw` (a missing tower). The same pictures are printed.
- Build data: **any set that fits the clues is right.** Each clue is marked on its own, and the message works out the student's own data. The engine measures all 3003 possible lists once (`ST5` in `build.py`), because doing it for every question froze a long worksheet.
- `parts/c4_items.js`: a question in parts (`gp`), several things to tap (`multi`), and the slips each wrong answer comes from.
- No mode means that every value turns up once. A list where several values share the top count without that being a clear two or more modes is not used.
- `ws/common.js` `freshQ`: a new context each time, then the one used least, never the same data twice. It stops after a few tries, so thirty questions in a section take about half a second.
- Section K: the ten random numbers in each row are picked by the page without repeats, so no dice are needed. Page 2 shares page 1's school. The key has all thirty means, the census mean and the mean of the shaded group.
- Printing in black and white: Chrome's grey filter turns see-through shading solid in a PDF, which hid the dots under the outline of a shape. `ws/paper.css` takes the shading out.

## With it
What Can We Conclude? said "start a art club". Fixed in the tool ("an art club").

## What is saved
Object `types[]` by kind of question, plus `dx-choice` and `dx-ev` for the two-part questions, and the tags `level`, `scope`, `evidence:n/m`, `model`, `calc`. Never a drawing or anything typed.

## Checks
- 6,400 questions from the makers, 63,247 separate checks (the measures worked out again in Python from the data on the card, one right answer each, every wrong one marked wrong): no faults. A shorter run on the final build: none.
- Every quiz played with a real mouse at 1366×768, 1024×768 and 390×844 (1,320 checks), some questions answered wrongly on purpose; scores, `evidence` and what is saved checked.
- 2,000 worksheet cards at three spacings with keys: nothing outside its card or past the foot. PDF pages match. 300 schools: every sample has ten different students, and all 9,000 means, the census means and the shaded groups' means are right.
- After a wrong answer, a two-part question can scroll a little on a 768-high screen; the Next bar stays in view.
- Not checked: a real iPad or phone (touch was simulated), an interactive whiteboard, a printer.
