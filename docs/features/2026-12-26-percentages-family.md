# Percentages: four student quizzes and a worksheet creator (Phase 6) · 26 December 2026

MA4-FRC-C-01. Phase 6, the last of the FRACTIONS, DECIMALS AND PERCENTAGES series, built on 100% of What?. **MA4-FRC-C-01 is now complete**, dot point by dot point. Project doc: `claude/percentages-family-quiz-worksheet.md`. Plan: `claude/fractions-decimals-percentages-plan.md`. NESA dot points 32 and 34 to 40 (Mixed: the whole outcome).

## Where things are
- **Quizzes:** `online-quizzes/stage-4/number/percentages/{parts-and-percentages,up-down-and-back-to-the-start,gst-profit-and-loss,mixed}.html`, with `pcq/quiz-<scope>.js` (scopes `pp`, `ud`, `gp`, `mix`) and `pcq/quiz.css`. Registry ids `percentages-{parts-and-percentages,up-down-and-back,gst-profit-and-loss,mixed}-quiz`.
- **Worksheet:** `worksheet-creators/stage-4/number/working-with-percentages.html` (MAP `wwp`), 19 sections, A to S.
- **Build:** `python3 tools/percentages-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . working-with-percentages` from the repo root, then `build-links --page` on the worksheet. Never edit a built page or `_wwp_core.js`. `PCQ_ONLY=pp` builds one quiz, `PCQ_NOWS=1` leaves the worksheet out.
  - `build.py` reads the parts, the patches and the engines of `tools/fractions-quiz/` and adds its own on top (`MORE`; it stops if a line it changes is not there). `engines.py` adds one engine, `ENG.pw` (100% of What?). Mixed also has the fractions family's question makers and its four engines, so it is about three times the size of the others.
  - Our own parts: `p0_head`, `p3_pct` (bars with a percentage ruler, receipts, the answer that is dragged), `q_pp`, `q_ud`, `q_gp`, `q_px` (only in Mixed), `z_plans`, `z_names`; `ws/{wwp.js,paper.css,page.py}`; `extra.css`.
  - **After a change to `tools/fractions-quiz/`, `tools/relate/{pct,util,bits,stage,steps}.js` or 100% of What?, run this build as well.**

## The calculator (Jeff, 26 December: a rule for the whole site)
**Every quiz or tool that offers a calculator offers the MMT scientific calculator, the MMT‑100AU, and no other.** It is in CLAUDE.md under "Rules that every page keeps".
- Here it is there from Medium, on the questions that need it. At Sweet and Mild there is none, and the C key does nothing.
- **New: "Press 0.38 × 193.5 ="**, a button once a calculator question has been checked. The calculator opens and presses the keys, one at a time. If the answer comes out as a fraction, it presses S⇔D to turn it into a decimal. An item gives its keys as a string: `keys:"0.38*193.5="`.
- *Put in answer* copies the result. If the question asked for rounding, the unrounded number gets a free nudge, not a wrong mark.
- Older quizzes that still have a small calculator of their own, to change when they are next worked on: the seven Stage 5 financial quizzes, Data Analysis A, B and C, Numbers of Any Magnitude, Algebraic Fractions, and Circumference.

## New ways to answer
- **end:** drag the end of a bar to where it should be (`ENDQ` in `p3_pct.js`): 30% of it, the new price after 40% off, where 100% is. Snaps to parts of 10% at Sweet; close is good enough at Mild. Mouse, finger or arrow keys. The message says what theirs shows ("That shows only the 40%. What is left after it comes off?").
- **Cards with words on them** (30% of 80, ¾ of 60) can be put in order.
- "Make one" questions (a percentage and an amount that make $24; up by one percentage and down by another, back to the start; a sale price; a cost and a selling price) test the claim, so any right answer is right. Very close gets a nudge.

## Decisions
- Jeff (26 Dec): the three quizzes and Mixed for the whole outcome; the calculator as above; the missing question types added to the Revision Generator.
- From Phase 5: find the change and add it or take it off first, then × 1.2 as the quicker way; ÷ 11 for GST only once the picture shows that the price is 110%; fractions and decimals of an amount sit beside percentages of an amount.
- The levels change HOW YOU KNOW. Sweet: see it on a bar. Mild: build it from 10%, 5% and 1%. Medium: say what 100% is first, or choose the calculation, then a calculator. Spicy: make one, explain one, or two changes at once.
- "Which amount is 100%?" comes back in every quiz. It is the one idea behind part and whole, percentage change, working back, GST, and cost against selling price.
- Every choice has a reason beside it for being wrong, and a wrong choice is wrong for these numbers.
- Worksheet sections that are off until ticked: **The percentage fan** (a fan of lines from 0% to 100%, and four strips of money to cut out; slide a strip up the fan until it fits, and read its percentages), Make one, and Quick questions. A calculator is asked for only at Medium and Spicy.
- Left out: simple and compound interest (Stage 5), ratios, and turning recurring decimals into fractions with algebra.

## The Revision Generator and the whole-topic pages
- Bank `fdp` (`extra-types.js`): two new types, **Profit and loss out of the selling price** (`profit-on-selling-price`: the percentage, the cost from the selling price, and the cost when the percentage is of the cost) and **Two percentage changes in a row** (`successive-changes`: the final price, the one discount that does the same, the overall change). 31 types now.
- `gst-tax` already asked for the GST in a total, but its working divided by 1.1 and took away. It now shows the 11 parts and ÷ 11. New there: the total when only the GST is known.
- The whole-topic quiz `fractions-decimals-percentages.html` asks all three new things, inside *Percentage increase/decrease* and *Financial percentages*, in English, Farsi and Arabic. **The Farsi and Arabic for the three new sentences are Claude's drafts and need a speaker's check.**
- The whole-topic worksheet has the two new types (built again with `assemble.py . fdp`).

## Found on the way
- "28 ÷ 146 × 100 ≈ 19.2%" is not true as written: the calculation gives 19.2, and *that* is the percentage. It now says "≈ 19.2, which is about 19.2%".
- A picture on the card can give away an amount that the form asks for. The pictures take a list of what to hide (`q`, `hc`, `hidK`).
- The calculator shows 0.17 × 274 as 2329/50. Right, but not what a student needs next to $46.58, so S⇔D is pressed as well.

## Checks
- About 20,000 quiz questions worked out again in Python from their words, with exact fractions: 24,500 written calculations, 24,300 answers and 2,800 "p% of A" statements, 0 wrong. Choices, orders, sorts and drags checked by value as well; 1,578 answers to the "make one" questions, right and wrong.
- Every kind of question answered through the page, right and wrong, by mouse, by touch and with the keys (more than 1,400 answers). What is saved was read back.
- 3,840 screens at eight sizes (1920×1080 to 360×740), each question open, wrong and right: nothing cut off, no sideways scroll. Random presses with no error.
- The calculator: Put in answer, the Press button on 20 kinds of question, none at Sweet and Mild.
- The worksheet's key: 1,000 calculations, 924 table cells and quick answers, 384 receipts. 3,144 cards at four levels and three spacings: nothing runs off a card or a page. A printed PDF looked at.
- The new Revision Generator types: 2,400 questions worked out again in cents (`tools/stage4-gapfill.mjs`); the whole-topic quiz with `tools/quiz-scan/older-five/g_fdp.py` and `t_fdp.py`; the worksheet with `test.py fdp`.
- Not tried on a real iPad, phone or interactive whiteboard, or with a class.
