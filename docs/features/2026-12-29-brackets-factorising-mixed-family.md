# Brackets, factorising and Mixed: three quizzes, a worksheet creator and a teaching order (2026-12-29)

Phase 6, second half, the last of the **Stage 4 Algebraic Techniques series** (MA4-ALG-C-01, now complete). Plan: project doc `claude/algebraic-techniques-stage-4-plan.md`. Design: `claude/algebraic-techniques-family-quiz-worksheet.md`. First half: `2026-12-29-letters-words-laws-family.md`.

## Three student quizzes
`online-quizzes/stage-4/algebra/letters-and-terms/`, built by `python3 tools/algebra-quiz/build.py` (`ATQ_ONLY=br,fz` builds only those).

| Quiz | Page | From | Scope |
|---|---|---|---|
| **Brackets and Expanding** | `brackets-and-expanding.html` | Groups of What? | `br` |
| **Factorising** | `factorising.html` (results: `factorising-common-factors`) | What Goes Into Every Term? | `fz` |
| **Algebraic Techniques: Mixed** | `algebraic-techniques-mixed.html` | all five tools | `mix` |

- **Jeff, 29 Dec:** 2(6x + 9) for 12x + 18 is *right, but not finished*: a nudge and another try, not a cross. A negative number in front of the brackets, such as −2(x + 3), is at Spicy only. Mixed is two questions from each of the four quizzes, one on like terms and one on substitution.
- Answers are chosen at Sweet and Mild and typed in the maths box from Medium. `chkX` (expanding) and `chkF` (factorising) in `parts/p4_brac.js` read what is typed: any right expression is right; brackets still there, like terms not collected, or a common factor still inside get a nudge.
- A negative common factor waits for Stage 5.
- `parts/x_sayok.js` (all five quizzes): when the reason carries on from the answer ("so …", "it is …"), the model line now says the answer first.
- Kinds of question in the reports: `br-…`, `fz-…`, `mx-like`, `mx-sub`.

## Worksheet creator: Brackets and Factorising (`bfz`)
`worksheet-creators/stage-4/algebra/brackets-and-factorising.html`; questions in `tools/algebra-quiz/ws/bfs.js` (shared parts in `acom.js`). After `build.py`, from the repo root: `python3 tools/worksheet-frame/rebuild.py . letters-words-and-patterns laws-multiplying-and-dividing brackets-and-factorising`, then `node tools/build-links.mjs --page <page>` for each.

A rows of a group · B which one is always the same? · C the area in parts · D expand · E expand, then collect · F quick in your head · G what is it made of? · H is it a factor? · I equal rows · J take out a number · K take out a letter · L is it right? is it finished? · M both ways · N one law, many places · O spot the mistake · P make one to fit · Q quick ones (off) · R bars to cut out and deal into rows (off) · S cards to match: with brackets, without, and what it is worth when x is 5 (off).

## Whole-topic pages and the Revision Generator
- **Revision Generator** bank `algebraic-techniques`: seven new types (`letters-laws-factors.js`): one number, every number or none; swap and group; what the brackets mean; from an expression to words; factors of a term; factorise with a pronumeral; check a factorised answer. 28 types now. Test: `node assessment/exam-builder/tools/stage4-algebra.mjs`.
- **Whole-topic quiz** `online-quizzes/stage-4/algebra/algebraic-techniques.html`: two new kinds, `every_value` (Basic) and `term_factors` (Expected).
- **Whole-topic worksheet**: six new kinds (`tools/whole-topic-worksheets/pages/algebraic-techniques.js`).
- **Their Farsi and Arabic lines were drafted by Claude and need a speaker to check them.** The Adventure game's own copy of the quiz was not changed.

## Teaching order
`interactive-tools/stage-4/algebra/what-can-n-be/teaching-order.html`: twelve steps on one A4 page. **It must stay one page.** Listed under MA4-ALG-C-01, in the whole-topic banner (`MMT_WHOLE_TOPIC_ORDERS`) and in eight tools' menus.

## Listings taken out on purpose
The Stage 5 *Factorising: Common Factor* quiz and *Factorising* worksheet creator are off the MA4-ALG-C-01 list, because the Stage 4 ones replace them. They stay under Stage 5. The Expanding Brackets tool, its One Bracket quiz and its worksheet stay on the Stage 4 list.

## Checked
Quizzes: about 5 500 questions worked out again from their words by a separate reader, wrong answers planted in it, odd typed entries, 320 papers answered right or wrong through the page, more than 4 000 screens at up to nine sizes, 6 050 random presses. Worksheet: about 9 700 questions and keys worked out again from the words on the paper, planted mistakes, every section at three spacings in three layouts, the longest papers, PDF, large print, black and white. Bank: 42 000 questions. Whole-topic quiz: 2 520 questions. Teaching order: every link opened, one page. Not tried on a real iPad, on paper or with a class.
