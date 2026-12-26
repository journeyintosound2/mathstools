# Fractions and Decimals: four student quizzes and two worksheet creators (Phase 4) · 26 December 2026

MA4-FRC-C-01. Phase 4 of the FRACTIONS, DECIMALS AND PERCENTAGES series, built on Which Is Bigger?, How Many Fit?, and the new tabs of Adding and Subtracting Fractions (Mixed numbers, From a whole) and Decimal Zoom Rounding (Exact or about?). Project doc: `claude/fractions-decimals-family-quiz-worksheet.md`. Plan: `claude/fractions-decimals-percentages-plan.md`. NESA dot points 1 to 5, 8, 16, 21 to 31 and 33.

## Where things are
- **Quizzes:** `online-quizzes/stage-4/number/fractions-and-decimals/{compare-and-order,mixed-numbers-and-from-a-whole,multiply-and-divide,mixed}.html`, with `frq/quiz-<scope>.js` (scopes `cm`, `mn`, `md`, `mix`) and `frq/quiz.css`. Registry ids `fractions-and-decimals-{compare-and-order,mixed-numbers,multiply-and-divide,mixed}-quiz`. `adding-subtracting-fractions.html` and `fractions-decimals-percentages.html` are older quizzes and are unchanged.
- **Worksheets:** `worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html` and `operating-with-fractions-and-decimals.html` (MAP `cfd`, `ofd`).
- **Build:** `python3 tools/fractions-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . comparing-fractions-and-decimals operating-with-fractions-and-decimals` from the repo root, then `build-links --page` on the two worksheets. Never edit a built page or `_cfd_core.js` / `_ofd_core.js`. `FRQ_ONLY=cm` builds one quiz, `FRQ_NOWS=1` leaves the worksheets out.
  - `engines.py` cuts the engines of the four tools (`ENG.wb`, `ENG.hm`, `ENG.mx`, `ENG.eo`). The last two are new tabs on an older tool (`tools/relate/twin.js`), so only the script with the new tabs is read. The card, the marking and the model are the linear family's parts, changed only where `PATCH` in `build.py` says so; the form (a number or a choice, then its reason) is the non-linear family's.
  - Our own parts: `p0_head`, `p1_base` (exact arithmetic, bars, lines, rectangles), `p2_answers` (a fraction in its own boxes, answers that are made), `q_cm`, `q_mn`, `q_md`, `q_mx` (only in Mixed), `z_plans`, `z_names`; `ws/{frc,cfd,ofd}.js`, `ws/paper.css`, `ws/page.py`; `extra.css`.
  - **After a change to `tools/relate/{util,bits,stage,steps,parts,twin}.js` or one of the four tools, run this build as well.**

## New ways to answer (`parts/p2_answers.js`)
- **A fraction in its own boxes:** whole number, top, bottom. Space, / and the arrow keys move between them; `2 3/4` or `2.75` can go in the first box. The same amount written another way is right. If the question says how to write it (as a mixed number, in twelfths, simplest form), the right amount in another form is a free nudge.
- **bd, an answer that is made:** shade a bar (`bar`), mark a line (`line`), put cards in order (`ord`), drag a rectangle (`rect`). With a mouse, a finger or the keys. What is made is tested, never compared with ours.
- **MAKEQ:** two numbers that fit a rule. They are tested together, so any right pair is right.

## Decisions
- Jeff (26 Dec): Compare and Order · Mixed Numbers and From a Whole · Multiply and Divide · Mixed. Exact or about? goes in Mixed. The older Adding and Subtracting Fractions quiz stays as it is. A calculator from Medium up, none at Sweet and Mild.
- **Our refinement, for Jeff to check:** at Medium and Spicy the calculator is only live on questions where it can't do the whole job (estimates, best buys, means, decimals in a rectangle). On the others the button is dimmed and says why. A modern calculator adds mixed numbers in one press.
- The levels change HOW YOU KNOW. Sweet: see it. Mild: count it. Medium: say why first. Spicy: make one, or explain one.
- Every choice has a reason beside it for being wrong, and a wrong choice is wrong for these numbers.
- Mixed also puts the numbers inside other topics: equations, probability, averages, perimeter and area.
- Worksheet sections that are off until ticked: Fraction strips and Pieces to cut out (pages to do), two puzzles, and both sets of quick questions. Only one section asks for a calculator (Estimate, then calculate), at Medium and Spicy.
- On paper a reason is chosen at Sweet and Mild, and written from Medium.

## Unit Circle Applications
Jeff's yes (26 Dec) was for one thing: the small rule that keeps the Settings menu on the screen. It is the same rule as in the other 132 pages (dated 2026-12-26 in its styles). Nothing else on that page changed. Looked at at nine widths from 1366 to 360.

## Found on the way
- **"Make one" was marking only our own answer as right.** The base marks a number before it looks for a test, so the family's test was never reached. The page test found it, by answering with a right pair that wasn't ours. `PATCH["c8_marking.js"]` puts the test first now.
- **The model gave an answer away.** "Which is bigger? Make the parts the same size first" had no such step in the tool when a quick way exists, so the model jumped to its end and showed the sign. That question now only uses pairs with no quick way, and `start` and `stop` are checked for every question.
- A key that shows a "make one" example has to show it as written: 3 8/10, not 3 4/5 (`show` on the field).
- The linear family's paper has a function called `FRB` (a slope in boxes). So does this family's quiz (a fraction with a box). `ws/page.py` renames the paper's one.

## Checks
- About 57,000 checks on 8,800 quiz questions, worked out again in Python with exact fractions: every sum in every explanation, every answer, and that each wrong choice is wrong for its numbers. Statements (always, sometimes, never), claims and stories were read by hand.
- Every kind of question answered through the page, right and wrong, by typing, clicking, dragging and with the keys, with a mouse (964 answers) and with real touch events (488). What is saved was read back: right scores, the kinds of question, `calc:off` at Sweet and Mild, no typed answers.
- 3,360 screens at seven sizes (1920×1080 to 360×740), each question open, wrong and right: nothing cut off, no sideways scroll. 8,320 random presses with no error.
- The board beside an open question never shows its answer (checked on every kind that has one).
- The answer keys of both worksheets worked out again: 15,000 checks. Every section at every level, at three spacings (2,300 cards): nothing runs off a card or a page. Black and white, large print and a printed PDF looked at.
- Not tried on a real iPad, phone or interactive whiteboard, or with a class.
