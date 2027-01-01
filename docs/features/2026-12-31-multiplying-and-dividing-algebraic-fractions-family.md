# Multiplying and Dividing Algebraic Fractions: three student quizzes and a worksheet creator (31 Dec 2026)

The rest of the family of **Where Did the x Go?** (Stage 5, MA5-ALG-C-01, `fractions-numerical`). Jeff's yes, 31 Dec: three quizzes and one worksheet creator, and dividing stays in the tool's order (how many fit, then turn it over).

- Quizzes `online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/`: **Multiplying Algebraic Fractions** (`ml`), **Dividing Algebraic Fractions** (`dv`), **Algebraic Fractions: All Four Operations** (`all`). Saved as `<page name>-student-quiz`, masteryTopic `<page name>`, topic `algebra`.
- Worksheet creator `worksheet-creators/stage-5/algebra/multiplying-and-dividing-algebraic-fractions.html` (18 sections, `?types=A,C`, `?levels=sweet,mild`).
- **Built:** `python3 tools/algebraic-fractions-md-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . multiplying-and-dividing-algebraic-fractions` FROM THE REPO ROOT (MAP `mda`), then `node tools/build-links.mjs --page` on the four pages. `WXQ_ONLY=ml,dv` builds only those quizzes; `WXQ_NOWS=1` leaves the worksheet out.
- `engines.py` cuts the teaching tool's own pictures and steps out of `tools/tool-shell/src/where-did-the-x-go.html`: change the tool → build this again. The card is the algebra family's (`PATCH3` in `build.py`: after a change in `tools/algebra-quiz/`, build this again). `ws/page.py` starts from `tools/algebra-quiz/ws/page.py`.
- Hooks `window.__WXQ__`, `window.__WS__`.

## Decisions
- **What will be on top?** comes back in every quiz: only a number, an x or an x² (x y at Mild), before anything is worked out. It is section L of the worksheet and a column of the table in K.
- The model beside a question is the tool's own, stops before the answer, and **the end of x can be dragged** there too (`parts/x_drag.js`). Free at Sweet and Mild, on request at Medium, only after checking at Spicy. The counts of the parts are hidden where they would be the answer (`NOCT` in `q_dv.js`).
- Sweet and Mild are chosen. From Medium most answers are typed in the maths box, as one fraction: any equal form is read, and one that isn't in simplest form yet is a free nudge when the question asks for it. `5/3x` stays underneath in a divisor's reciprocal (`low`, below).
- Dividing: *how many fit* first; the bit left over is a fraction of a **piece**, not of x; then sharing and finding the whole; then turn it over.
- On paper, every picture is a strip or a square that is x long, to be cut up and shaded: cut for the student at Sweet, by ruler from the marks at Mild, all their own from Medium. O (*Test it with a number*) asks whether one number is enough to be sure. K has a column of values at one x, where ÷ has the same number in both columns.
- “1/2 of x/2 is x/4” is never offered as an “added the bottoms” mistake: it is right.

## Shared files changed (small, additive)
- `tools/quiz-frame/mathbox/mathbox.js`: a box can be given `low:true`, and then a letter typed after a number underneath stays underneath (2/3x is 2 over 3x). Everywhere else 2/3x is still (2/3)x. README there.
- `tools/algebra-quiz/parts/p3_terms.js`: `axText` also cleans `^(2)` inside a numerator. The algebra family's quizzes were scanned with it and without it: no question changes, so its built pages are as they were.

## Suggested Teaching Order (standing rule)
MA5-ALG-C-01, steps 9 to 11: each now has its quiz and its worksheet sections (A, C to E · F to I · K to M). Step 11 used to borrow the whole-topic quiz and worksheet, which are still under *To finish*. *Support* says to keep the paper strips. Four short names in `fixed.json` keep the page on its sheet.

## Checked
- **The maths, worked out again in Python (sympy) from the printed words, not from the page's own answers.** Quizzes: 7,200 questions, none wrong at the end. It had found two that were: “1/2 of x/2 is x/4” offered as a mistake, and “for every x” in a statement that is only sometimes true. Worksheet: 2,760 questions with the answers in the key, the shading, the rings and the cards: none wrong at the end. Before that, the key for section O divided only by the top of the second fraction; found by eye, then covered by the check.
- Not worked out by a program: a few “which calculation?” choices, the wording of some always, sometimes or never statements, and the “what went wrong?” choices. Read by eye.
- Real clicks and typing through whole papers, right and wrong, all levels: 688 checks for each run at 1366 × 768, 912 with touch at 820 × 1180 and at 390 × 844, 0 fails. Score, result name and what is saved were read each time: nothing typed is saved.
- The model never shows the answer before checking: 1,432 pictures read. Two kinds of question had; both fixed. What is left is two small counts that happen to equal an answer.
- About 600 questions at 390 and 360 wide: nothing sticks out. 1024 × 768 looked at, before and after checking.
- Worksheet layout: 84 papers, 3,875 questions, 2,817 pages, three spacings, colour and black and white: nothing past a page or a card, no answers on student pages, the key in the same order. PDF pages the same as the preview. 390 wide: no sideways scroll.
- `build-links --check` 0 problems, 15 gaps (this family is no longer one of them). Teaching orders: 0 differ, and the page fits its sheet with 5 mm to spare; its links open the right tabs and tick the right sections.
- Not tried on a real iPad or whiteboard, and not on paper from a real printer.
