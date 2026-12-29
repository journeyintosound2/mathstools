# Letters, words and laws: two quizzes and two worksheet creators (2026-12-29)

Phase 6, first half, of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/algebraic-techniques-family-quiz-worksheet.md`. The second half (brackets, factorising, Mixed, the Revision Generator, the whole-topic pages and a teaching order) is still to do.

## Two student quizzes
`online-quizzes/stage-4/algebra/letters-and-terms/`, built by `python3 tools/algebra-quiz/build.py`.

| Quiz | Page | From | Scope |
|---|---|---|---|
| **Pronumerals, Words and Patterns** | `pronumerals-words-and-patterns.html` | What Can n Be?, How Would You Say It? | `pn` |
| **Multiplying, Dividing and Mixed Operations** | `multiplying-dividing-and-mixed-operations.html` | Does the Order Matter? | `md` |

Ten questions a level, one mark each, first check scores. The teaching tool's own picture is beside the question and stops before the answer: free at Sweet and Mild, on request at Medium, after checking at Spicy.

- **Jeff, 29 Dec:** answers are *chosen* at Sweet and Mild and *typed in the maths box* from Medium; the students and teachers problem (S = 6T, not 6S = T) is at Spicy only.
- **Any right expression is right.** `rdX` reads what is typed, and it is compared by value: 5 + 3n and n × 3 + 5 are both 3n + 5. A longer one (3 × n, n3, 1n, 6/8, n × n) gets a nudge, not a cross (`longX`). In 6x ÷ 2x the 2x is one number.
- Numbers come before the letter: a number to try is beside every expression at Sweet and Mild, and wrong answers are answered with a number that shows why.
- Nothing typed is saved. `types[]` carries a result for each kind of question (`pn-…`, `md-…`), with `level:x`, `scope:x` and `model:n/total`.

## Two worksheet creators
`tools/algebra-quiz/ws/` (`page.py`, `acom.js` shared, `lws.js`, `mds.js`, `paper.css`). After `build.py`, from the repo root: `python3 tools/worksheet-frame/rebuild.py . letters-words-and-patterns laws-multiplying-and-dividing`, then `node tools/build-links.mjs --page <page>` for each.

- **Letters, Words and Patterns** (`lwp`): A what the letter stands for · B one number, every number or none · C write it short · D put the signs back · E name the parts · F a number first, then the letter · G two orders · H say it back · I stories · J make a pattern · K is it one of the numbers? · L spot the mistake · M make one · N quick ones (off) · **O cards to cut out and match: a sentence, its expression, and what it is worth when n is 5** (off until ticked; Jeff, 29 Dec).
- **Laws, Multiplying and Dividing** (`lmd`): A turn a rectangle · B can you swap? · C an easier order · D does the grouping matter? · E rows of a term · F cut it into tiles with a ruler · G multiply terms · H × beside + · I share it, or see how many fit (rings round the same blocks) · J pairs that are 1 (factor tiles) · K what comes first? · L what is missing? · M test it with a number · N spot the mistake · O make one · P quick ones (off).
- Dividing stops at one or two matching pairs: a³ ÷ a is Stage 5. Mixed operations have letters from Medium, and whole-number answers until Spicy. The words "cancel" and "lots of" are not used.
- `window.__WSQ = []` before making a paper collects the quizzes' questions, so a test can check the key.

## Checked
Quizzes: about 20 000 questions worked out again from their words by a separate reader, wrong answers planted in it, about 150 odd typed entries, papers answered right and wrong through the page on a laptop, a small laptop and a phone, more than 3 000 screens at nine sizes, 13 970 random presses. Worksheets: about 25 000 questions and keys worked out again from the words on the paper, planted mistakes, every section at three spacings in three layouts, the longest papers, PDF, large print, black and white. Not tried on a real iPad, on paper or with a class.
