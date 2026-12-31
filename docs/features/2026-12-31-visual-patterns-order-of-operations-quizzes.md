# Visual Patterns and Order of Operations: two student quizzes (2026-12-31)

The last missing piece of two older families. Both tools had a worksheet creator (October 2026); neither had a student quiz.

| Quiz | Page | From | Outcomes | Results |
|---|---|---|---|---|
| **Visual Patterns** | `online-quizzes/stage-4/algebra/visual-patterns.html` | Visual Patterns | MA4-LIN-C-01 | `visual-patterns` |
| **Order of Operations: Say What You See** | `online-quizzes/stage-4/number/order-of-operations-in-words.html` | Order of Operations: Say What You See | MA3-MR-02, MA4-INT-C-01 | `order-of-operations-in-words` |

Built by `python3 tools/see-it-quiz/build.py` (`SIQ_ONLY=vp` or `oo` builds one), then `node tools/build-links.mjs --page <page>`. Each page loads its own `<slug>-quiz/quiz.js` and `quiz.css`.

## Where things come from
- **Nothing is copied by hand.** The build takes the whole of `visual-patterns/patterns.js`, and cuts the engine (`var OO`) and the question makers (`const GEN`) out of the Order of Operations page. A fix in a tool arrives the next time the build runs. If a part has moved, the build stops and says which.
- The card, the marking and the page are the linear and equations families' (`PATCH2` in `build.py` lists the lines that change). The keypad is the integers family's.
- `parts/e_vp.js` and `parts/e_oo.js` draw the model. A step is a scene, and between two scenes every piece or tile slides from where it was.
- `parts/p3_ways.js` says each way of seeing a pattern in numbers: `[groups, size, words, what is asked about it]`. **If you add a pattern or a way of seeing to `patterns.js`, add it here too**, or the quiz only uses its count.

## Decisions kept from the tools
- **Visual Patterns** is about seeing: build it, find what is new, say what a far figure looks like, match a sum with the colours. Tables and equations of a pattern stay in *Patterns and Rules*. Expressions for figure n start at Medium, and every form that fits is right.
- **Order of Operations** has no acronym and no list of rules. 3 × 5 is "3 groups of 5" and 10 ÷ 2 is "half of 10", each one amount. A run of the same kind of sign is shown with the brackets that the convention puts in, as in the tool (19 Oct 2026); one question shows it without them and asks what it means. Red tiles are taken away and faded tiles aren't counted. + − × at Sweet, ÷ and brackets from Mild, three amounts at Medium, positive and negative numbers at Spicy only.

## Answers that are made (`parts/p4_make.js`)
- **A figure on a grid:** squares, dots or matchsticks. Click, drag across, or arrow keys and the space bar. It is compared as a shape, so it can be anywhere on the grid. Turned round or flipped gets a free nudge.
- **Pieces to click:** the new pieces of a figure. Any choice that leaves the figure before is right.
- **A number sentence to write:** compared by what it says. 5 × 3 for "3 groups of 5" gets a free nudge, once.

## The model
Where the model of the question itself would give the answer, the panel shows **another one of the same kind**, all the way through, and this question's own comes once it is checked (`mq2`, `view2`). Beside the question at Sweet and Mild, on request at Medium (recorded), only after checking at Spicy. No calculator on either quiz: the numbers are chosen so that one isn't needed.

## Listed
Registry `visual-patterns-quiz` and `order-of-operations-in-words-quiz`; `toolLinks.js` (three rows: Order of Operations is under both of its outcomes), `toolFamilies.js`, labels in `toolMenus.js`, two homepage cards, and step 3 of the linear relationships and step 10 of the integers teaching order.

## The Times Table Chart is finished
Jeff, 31 Dec 2026: it doesn't need anything more. `MMT_FINISHED` in `resources/toolMenus.js` lists what a tool goes without on purpose, and `node tools/build-links.mjs --check --gaps` leaves it out.
