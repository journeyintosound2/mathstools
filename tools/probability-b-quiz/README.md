# Venn Diagrams, Tables and Claims: five quizzes and two worksheet creators (Stage 5 Path, MA5-PRO-P-01)

    python3 tools/probability-b-quiz/build.py                      the quizzes, and the worksheets' banks
    python3 tools/worksheet-frame/rebuild.py . venn-diagrams-and-two-way-tables conditions-and-claims      from the repo root
    node tools/build-links.mjs --page <page>                       after either, or its menu stays empty

`PBQ_ONLY=vn,tw` builds only those quizzes. `PBQ_NOWS=1` leaves the worksheets out.

| Page | Bank | What it asks |
| --- | --- | --- |
| Venn Diagrams and Sets | `parts/q_vn.js` | place it, find the rule, read and fill regions, the picture that is always true, sets, fewest and most, three circles |
| Two-way Tables | `parts/q_tw.js` | read, fill, table to Venn and back, percentages, what can't be right, the clue worth having |
| And, Or, Not | `parts/q_ao.js` | who goes up, tickets with two rules, mutually exclusive, complementary, at least and at most |
| Given That | `parts/q_gv.js` | who is still in, turned round, does the clue change the chance, false alarms, trees, claims |
| Mixed | `parts/q_mx.js` | all four, which picture to use, and algebra in a diagram or a table |
| Venn Diagrams and Two-way Tables (paper) | `ws/vtt.js` | sections A to Q (P, ask your own class, and Q, fluency, are off until ticked) |
| Conditions and Claims (paper) | `ws/cac.js` | sections A to P (O, a claim of your own, and P, fluency, are off until ticked) |

**Where things come from.** The model beside a question is the teaching tool's own board: `engines.py` cuts Venn Diagrams: Guess My Rules, Same
People, Two Pictures, This, That or Both?, Who Is It? and Says Who? out of `tools/tool-shell/src/`, so a fix in a tool, in `tools/chance` or in
`tools/relate` reaches the quizzes the next time `build.py` runs. The card, the marking and the fraction boxes are `tools/probability-a-quiz`'s.
`build.py` checks every patch it makes and stops when a source has changed. `parts/p4_people.js` draws the Venn diagrams and two-way tables to read,
tap and type on; `ws/pbb.js` prints them (`vnP`, `tbP`: `{ bx:value }` is a box, and is filled in the key).

**The levels.** Sweet: people to count. Mild: gaps to fill, and the same words turned round. Medium: percentages, three circles or columns, no model
until asked. Spicy: work backwards, make one, and judge a claim.

**Words.** "Same people, new picture", "who is left?", "given: only these count now", "counted twice". People differ by hats, balloons, bags and what
they like or did, never by skin colour, gender or faith.

**Claims** come from `tools/chance/claimdeck.js`. A claim goes in only if its verdict can't be argued, and every claim is made up.

**On paper** no words name a colour (`BWW` changes them): the left circle, the inner circle, the shaded box. Reasons are written in sentences, with
starters at Sweet and Mild; `MEND` in `ws/cac.js` holds the model answers for mending a claim. `paper.css` keeps the circles light in black and white.

Test hooks: `window.__PBQ__` (quizzes) and `window.__WS__` (worksheets).
