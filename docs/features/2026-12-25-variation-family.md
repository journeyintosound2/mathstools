# Direct and Inverse Variation: a teaching tool's tab, two student quizzes and a worksheet creator (2026-12-25)

**MA5-RAT-P-01** (Variation and Rates of Change A, Path), all three ideas: `variation-problems`, `variation-graphs`, `solve-variation`.
Project doc: `claude/variation-family-quiz-worksheet.md`. Teaching tool: `docs/features/2026-12-24-same-graph-different-story.md`.

## The idea

**What stays the same?** y ÷ x stays the same: direct. x × y stays the same: inverse. Neither does: neither. That one question tests a table, a graph and a
story, and the number that stays the same, k, solves the problem. Three things students often believe, and what the pages do about each:

| What they think | What the pages do |
|---|---|
| One goes up and the other goes down, so it is inverse | A candle burning down and a tank draining are on every level from Mild. x × y changes from pair to pair |
| One goes up and the other goes up, so it is direct | A taxi with a start fee, two ages. Double one, and the other doesn't double |
| One pair is enough to decide | Any pair fits both y = kx and y = k ÷ x. At Spicy the first two pairs fit and the third doesn't |

## Why the tool's own tab, and not a second tool

*Same Graph, Different Story* already had the right model: rectangles with the same area sliding along y = k ÷ x. A second tool would show the same thing under
another name. The tab was thin on two of the three ideas, so it was built up instead (now called **Variation**, `?tab=4`):

- **Share it**: as before.
- **Direct, inverse or neither?** (new, `?tab=4&kind=test`): ten stories with four pairs each.
- **Find k, then use it**: twelve stories, up from four.

It is listed under MA5-RAT-P-01 as *Direct and Inverse Variation (Same Graph, Different Story)*, so a teacher who looks for “variation” finds it.

## Where it lives

| File | What it is |
|---|---|
| `tools/variation-quiz/build.py` | Builds both quizzes, the worksheet's bank AND its page source. It runs the first half of `tools/nonlinear-path-quiz/build.py`, so the card, the marking and the moving grid are that family's |
| `tools/variation-quiz/engines.py` | Cuts the stories, the numbers and the board out of `tools/tool-shell/src/same-graph-different-story.html` |
| `tools/variation-quiz/parts/` | `p1` tables and graphs with their own scales · `p2` an equation typed any way round · `p3` the stories' words, and jobs that change part way · `q_kd`, `q_fk` the questions · `z_plans`, `z_names` the papers and the words |
| `tools/variation-quiz/ws/` | `div.js` the worksheet's sections · `page.py`, `paper.css` |
| `online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/` | Built: `direct-inverse-or-neither.html`, `find-k-then-use-it.html` + `vrq/` |
| `worksheet-creators/stage-5/ratios-rates/direct-and-inverse-variation.html` | Built: the worksheet creator |

**A change to the tool, to `tools/nonlinear-path-quiz/` or to a kit it uses means**: `python3 tools/variation-quiz/build.py`, then
`python3 tools/worksheet-frame/rebuild.py . direct-and-inverse-variation`, from the repo root, then `node tools/build-links.mjs --page` for the pages.
`VRQ_NOWS=1` skips the worksheet; `VRQ_ONLY=kd` or `fk` builds one quiz.

Registry ids `variation-{direct-inverse-or-neither,find-k-then-use-it}-quiz`; saved names `…-student-quiz`; masteryTopic the same without `-quiz`. Hooks
`window.__VRQ__`, `window.__WS__`.

## The quizzes

Ten questions a level; the first check scores. The tool's own board for THIS question is beside it at Sweet and Mild, its steps are on request at Medium (recorded
as `model:n/total`), and come only after checking at Spicy. It stops before the answer. No typed answer is saved.

- **Direct, Inverse or Neither?** Double one (or × 3, ÷ 4, + half); test every pair in a table; sort three stories; which graph shows it; is this graph a variation;
  what is k, and what does it mean; words, ∝ and equations; the value that doesn't fit; true or false; spot the mistake. Sweet has only the two kinds; “neither” starts at Mild.
- **Find k, Then Use It**: find k; use it; finish a table; write the equation; k from a graph; two graphs compared; work backwards; no numbers for k, only “x is multiplied
  by 3”; choose a line or a curve and drag it into place; a law given in words (spring, shadow, circuit, syringe, guitar string, radio wave, beam) from Medium; a job that
  changes part way through at Spicy; spot the mistake.

An equation can be typed any way round: y = 24 ÷ x, y = 24/x, xy = 24, x = 24/y.

## The worksheet creator

Sweet to Spicy, with an answer key that draws the graphs and gives the reason. Sections: A change one · B test a table · C direct, inverse or neither, and why ·
D the same relationship four ways (words, ∝, equation, graph; one graph is left over) · E find k, then use it · F a table and its graph (at Spicy, two graphs that cross) ·
G k from a graph · H work backwards · K spot the mistake. Off until ticked: I by what factor, J with a square (an extension), L fluency. Stories that can only have whole numbers
(painters, taps) are drawn as dots, with a dotted line to show the pattern.

## Checked

Each number below was printed by a run of that check on the last version of the part it tests.

- Every answer worked out again in Python from the words on the page, not from the page's own numbers: 7,230 answers in 3,200 questions of the first quiz and 4,960 in
  3,200 of the second, 0 different; 1,974 worksheet questions, 0 wrong. The spot-the-mistake questions were read by eye.
- Every question played at every level, right, wrong, then right, and skipped: 895 checks, 0 failures.
- The graphs to drag: 120 with a mouse, 120 with a finger, 0 faults.
- 1,440 question screens at 1366 × 768, 1024 × 768 and 390 wide: nothing cut off or overlapping.
- Worksheets: 126 papers, 4,231 questions on 3,872 pages. Nothing past the foot of a page or the side of a card, the key in step with the paper, no answers on student
  pages, printed pages the same number as the preview, no sideways scroll at 390 wide, and readable in black and white.

## Changed on Resources by Stage

A tool listed with a setting in its link (`…/?tab=4`) can have a family of its own in `toolFamilies.js`. The page folded that family away, but its dropdown showed the
family of the tool itself, so 37 resources could be reached only with the search or a Show button. `famUrls` in `resources/index.html` is now the one rule for both. Checked on every
content statement: each resource is a row, or in the dropdown of a row beside it; 0 out of reach.

## Not in it

- Joint and combined variation (y ∝ x²z): not in the content statements.
- The dot points under the three content statements could not be read from NESA's site when this was built, so the pages follow the statements and the site's own
  Stage 5 syllabus reference (`assessment/exam-builder/docs/stage-5-syllabus-reference.md`), which also names y ∝ x² and y ∝ 1/x². Worth a check against the syllabus page.
- A square (y = kx², y = k ÷ x²) is kept small: one question at Spicy, and one worksheet section that is off until ticked.
- English only.

## NESA's words, and what is an extension (Phase 1 of Variation and Rates of Change, 25 Dec 2026)

The pages were checked against NESA's **dot points**, not only the three content statements. Plan: `claude/variation-rates-plan.md`.

- **The language.** *varies directly as*, *is directly proportional to*, *is proportional to*; *varies inversely as*, *is inversely proportional to*, *is proportional to the
  reciprocal of*; and *the constant of variation, k*. One list, `SAYW` in `parts/p1_base.js`, says them everywhere in the quizzes and the worksheet, so a question can come in any
  of the three ways. “Indirect” is given as the other name for inverse in the tool and once in the quiz's true or false questions.
- **The tool** (Find k, then use it) has a new step, *Three ways to say it*, in the story's own words: *The time varies inversely as the number of painters. Which one says the same
  thing?* The wrong answers are the other kind, and “when one goes up, the other goes down”, which is true and doesn't say enough. At Getting started it shows the three sentences
  without a question. `sn` on a story gives the two names a sentence uses.
- **The quizzes** gained *Say it in words* (`kd-say`): one sentence to choose at Sweet; five true or false from Mild; at Spicy also the other way round, because *the number of painters
  varies inversely as the time* is just as true. *From words to an equation* has a “Neither” at Spicy. *A rule given in words* (`fk-rule`) and *A job that changes part way*
  (`fk-left`) replaced the two questions with a square.
- **The worksheet's section D** uses all three sentences for each kind; at Spicy it gives one pair of values and asks for k and the equation.
- **Extensions.** y = kx² and y = k ÷ x², average rates and converting rates are not in the dot points. They are out of every student quiz, and stay on worksheets as sections that are
  off until ticked. In a Revision Generator bank a type marked `extension: true` is not ticked when a teacher adds the topic; in `tools/whole-topic-worksheets/stage5.py` a `~` before a
  type does the same for the whole-topic worksheet, and it has no row in `online-quizzes/stage-5/topic-quiz/s5-map.js`.
