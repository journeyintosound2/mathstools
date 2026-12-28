# Three quizzes, the worksheet creator Roots and Index Laws, and a teaching order (2026-12-29)

Phase 5, the last, of the **Stage 4 Indices series** (MA4-IND-C-01, now complete). Plan: project doc `claude/indices-stage-4-plan.md`. Family: `claude/indices-family-quiz-worksheet.md`. The first half is in `2026-12-29-indices-numbers-powers-primes.md`.

## 1. Three student quizzes
`online-quizzes/stage-4/number/powers-and-roots/`, built by `python3 tools/indices-quiz/build.py` from the engines of How Long Is the Edge?, Index Laws with Numbers and The Powers Ladder with Numbers. Ten questions a level, one mark each, first check scores.

- **Square Roots and Cube Roots** (`square-roots-and-cube-roots.html`). Jeff (29 Dec): students **mark √20 on the times table chart** at Sweet and Mild, and type one decimal place from Medium. The chart (`parts/p5_chart.js`) has a ring on its diagonal that can be dragged, tapped, moved with − and + or with the arrow keys. A mark is right if it is between the right two whole numbers (Sweet), or close to the true place as well (Mild). After the check the true square is drawn in purple.
- **Index Laws with Numbers** (`index-laws-with-numbers.html`). No letters. An answer that is worth the same but isn't in the form asked for (4³ for 2⁶) gets a nudge, not a cross.
- **Indices: Mixed** (`indices-mixed.html`). Jeff: three on powers, two on prime factors, three on roots and two on the index laws, at every level (`MIXPAT` in `parts/z_plans.js`).

## 2. Worksheet creator: Roots and Index Laws
`worksheet-creators/stage-4/number/roots-and-index-laws.html` (`tools/indices-quiz/ws/ril.js`, frame key `ril`): 21 sections, A to H roots, I to Q index laws, R mistakes, S make one, T quick questions (off), U cards to cut out and match (off). After `build.py`, from the repo root: `python3 tools/worksheet-frame/rebuild.py . roots-and-index-laws powers-and-prime-factors`. What the two worksheets share is in `ws/icom.js`.

## 3. Teaching order
`interactive-tools/stage-4/number/what-is-the-little-number-doing/teaching-order.html`: ten steps in four parts on one A4 page, edited directly, in the same form as the Equations one. **It must stay one page**: check with a PDF after any change. It is in the whole topic banner (`MMT_WHOLE_TOPIC_ORDERS`) and under Teach it in five tools. The order follows what the quizzes ask, so each quiz comes after its tools are finished. About 55 links: a tool, tab, quiz or worksheet section that is renamed or moved needs this page checked.

## 4. The Revision Generator and the whole-topic pages
- Bank `indices`: six new types in `roots-and-words.js` (27 in all): the words base, index and exponent; the square of a product; the root of a product; a root to one decimal place; exact or approximate; which powers can be joined. `root-order-operations` now has a bar over a sum.
- Whole-topic quiz and worksheet: five new kinds of question to match.

## 5. Listings
The older **Index Laws** quiz (Mixed) and worksheet bring in letters after the first few questions, so they are listed under Stage 5 only now (Jeff, 29 Dec). Their pages are as they were.

## 6. Faults put right
- **The shared maths box** (`tools/quiz-frame/mathbox/`): the top of an index was cut off once an answer had been checked, and an answer it showed could end in a stray bracket. The five Stage 4 equations quizzes use the same box, so they were built again.
- **Powers and Prime Factors worksheet:** four sections (B, D, E, K) had no answer lines at Medium and Spicy.
- **Powers and Index Notation quiz:** a long product ran past the edge of the card on a phone.

## Checked
Quizzes: about 3 400 questions worked out again another way, with wrong answers planted in the checker; every question answered right and wrong on a laptop and a phone; over 3 000 screens at nine sizes; 20 000 random presses; the largest text, and the calculator open. Worksheet: about 3 000 questions and keys worked out again, 5 800 cards at every spacing, each section alone with 30 questions, PDF, black and white. Bank: 31 000 multiple-choice questions, no two choices worth the same. Not tried on a real iPad, on paper or with a class.
