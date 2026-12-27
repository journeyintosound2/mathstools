# Venn Diagrams, Tables and Claims: five quizzes, two worksheet creators, and twelve new question types (28 Dec 2026)

Phase 12, the last phase, of the **Probability series** (MA5-PRO-P-01, Path: `venn-two-way`, `conditional-language`, `mutually-exclusive`). **Probability B is complete, and so is
the series.** Plan: project doc `claude/probability-series-plan.md`. Family: `claude/probability-b-family-quiz-worksheet.md`. How it is built, and what each file is:
`tools/probability-b-quiz/README.md`.

| Page | From | Asks |
|---|---|---|
| `online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/venn-diagrams-and-sets.html` | Venn Diagrams: Guess My Rules | place it, find the rule, read and fill regions, the picture that is always true, ∩ ∪ ′, fewest and most, three circles |
| `…/two-way-tables.html` | Same People, Two Pictures | read, fill, change into a Venn diagram, percentages, what can't be right, the clue worth having |
| `…/and-or-not.html` | This, That or Both? | who goes up, tickets with two rules, mutually exclusive, complementary, at least, at most, exactly |
| `…/given-that.html` | Who Is It? and Says Who? | who is still in, the other way round, does the clue change the chance, false alarms, trees, claims |
| `…/mixed.html` | all five | which picture to use, and algebra in a diagram or a table |
| `worksheet-creators/stage-5/statistics-probability/venn-diagrams-and-two-way-tables.html` | the first three tools | sections A to Q (P, ask your own class, and Q, fluency, are off until ticked) |
| `…/conditions-and-claims.html` | Who Is It? and Says Who? | sections A to P (O, a claim of your own, and P, fluency, are off until ticked) |

Registry ids `venn-diagrams-and-sets-quiz`, `two-way-tables-quiz`, `and-or-not-quiz`, `given-that-quiz`, `venn-diagrams-tables-and-claims-mixed-quiz`; saved names end in
`-student-quiz`; masteryTopic is the same name without it. Hooks `window.__PBQ__`, `window.__WS__`.

## To rebuild

    python3 tools/probability-b-quiz/build.py
    python3 tools/worksheet-frame/rebuild.py . venn-diagrams-and-two-way-tables conditions-and-claims
    node tools/build-links.mjs --page <each page>

Run all three after a change to one of the five tools' sources, `tools/chance/`, `tools/relate/`, `tools/probability-a-quiz/` or a kit they use.

## What to keep

- **The levels.** Sweet: people to count. Mild: gaps to fill, and the same words turned round. Medium: percentages, three circles or columns. Spicy: work backwards, make one, judge a claim.
- **The board** beside a question is the tool's own, for that question: there at Sweet and Mild, on request at Medium (`model:n/total`), after checking at Spicy. It stops before the answer.
- **Claims.** A claim goes in only if its verdict (valid, not valid, can't tell) can't be argued. Every claim is made up, and the pages say so.
- **Written reasons** (Jeff, 28 Dec): *Conditions and Claims* asks for them in sentences, with sentence starters at Sweet, shorter ones at Mild, lines at Medium and Spicy, and model answers in the key.
- Paper never names a colour: the left circle, the inner circle, the shaded box.

## The Probability B bank (Revision Generator, whole-topic quiz, whole-topic worksheet)

Twelve new types, 23 in all. Basic and Expected: **sort-venn, list-set, say-another-way, turned-round, percent-of-percent, complementary, or-words** (or both, but not both, at least, at most, exactly),
**or-from-list**. Expected: **fewest-most, show-not-valid, knowing-changes, small-share**. Mapped in `online-quizzes/stage-5/topic-quiz/s5-map.js` and `tools/whole-topic-worksheets/stage5.py`;
five of them have a `spec` in `s5.js`, because paper and screen ask in different ways. `assessment/exam-builder/tools/stage5.mjs` works the new types out again from their words.

- The playing-card item is gone, and so are the two that named year levels.
- `Complete the Venn diagram`, `Shade the region` and `Two-way tables and Venn diagrams` now have the finished picture in the answer key.
- Working says "Only the 14 who … count now", as the tools do. Eight pairs of groups instead of four.
- `probability-engine.js`: longer names of a Venn diagram's circles go along the top edge, clear of the circles.

## Checked

- Quizzes: 10,000 made questions; 2,530 answers worked out again in Python from the printed words, tables and Venn diagrams, with none wrong (planted mistakes were caught); 240 questions played on the page
  at 1920 × 1080, 1024 × 768 and 390 × 844 with touch, right and wrong. After the last rebuild: 4,000 made, 1,024 worked out again, 40 played. The saved record has no typed answer.
- Worksheets: 4,732 answers in the keys worked out again the same way, none wrong; 4,995 cards at every level, working space and spacing, none cut off; PDF pages match the preview.
- Bank: 35,700 questions across the 41 Stage 5 topics pass; the quiz marker accepts its own answers and refuses near ones; the whole-topic worksheet test passes.
- **Not checked:** a real printer, and the pages on a real tablet.
