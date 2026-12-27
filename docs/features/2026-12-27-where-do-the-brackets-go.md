# Where Do the Brackets Go? Four Operations with Integers (2026-12-27)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Computation with Integers series** (MA4-INT-C-01: content statement `four-operations`). With it, all 12 dot points of the outcome have a tool. Plan: project doc `claude/integers-stage-4-plan.md`. Design: `claude/where-do-the-brackets-go-design.md`.

**One idea: brackets say which part to do first.** The same numbers, with the same signs in the same order, land in a different place when the brackets move.

- Page `interactive-tools/stage-4/number/where-do-the-brackets-go/`, source `tools/tool-shell/src/where-do-the-brackets-go.html` (edit it, then `python3 build.py src/where-do-the-brackets-go.html ../../interactive-tools/stage-4/number/where-do-the-brackets-go/index.html` from `tools/tool-shell/`). Store `mmt.whereDoTheBracketsGo.v1`, test hook `window.__WDB__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/brk.js` (after `zpairs.js`): a row of integers with its brackets as data, its exact value, every way to put brackets in, whether a pair is needed, a typed row read, and the row on the board with a join under each part as it is done.

## Jeff's decisions (27 Dec)
- **Make a number** takes every bracket placement that works, then asks which brackets weren't needed.
- **The fraction bar:** students write the one line themselves from Medium, and choose it at Sweet and Mild.
- **Calculator:** the class says the sign and the rough size before the MMT-100AU opens.

## The four tabs
1. **Move brackets.** What do we do first in 2 + 3 × (−4), and what is it worth? Put brackets round 2 + 3: what changed? Mild: brackets that aren't needed. Medium and Spicy: put brackets into −3 + 5 × (−2) − 4 to make −8, by dragging from one number to another on the board, or with the buttons on the card. Then: which pair isn't needed?
2. **Hidden brackets.** A fraction bar holds the top together, and the bottom together. Work it out, then write it on one line, then take the brackets off. Medium: a number in front of the fraction. Spicy: one line back into a fraction, where only the brackets decide what goes on the top.
3. **Stories.** Once, or every time? It is 5°C and falls 3 degrees every hour: 5 + 4 × (−3). Mia earns $10 and spends $16 every week: (10 − 16) × 5. A box for each time shows what the brackets hold. Medium: both at once, and the mean of integers. Spicy: which story does (8 − 12) × 3 tell, and which row tells the other one?
4. **Calculator.** Sign first, then easier numbers, then which keys, then ▶ Press them on the MMT-100AU, and does it agree? With the fraction key there are no brackets to press. Spicy: someone's calculator says −396; can it be right, what did they press, and how do we fix it?

Explore on every tab: how many different numbers can you make; change a fraction and take its brackets off; change a story and play it; leave a bracket or a (−) out and see what the calculator says. Challenges on each. *Your own*: a row (with "= −8" on the end it becomes a number to make), a fraction typed on one line, a story, or a calculation (the tool finds the easier numbers).

## Things to know
- **There is no acronym for order of operations anywhere**, only: brackets, then a part that is one amount (× and ÷), then left to right.
- *Your own* says no, with the reason, when a question couldn't be marked fairly: when a wrong row would make the right answer, when brackets can't make the number asked for (it says which numbers they can make), or when the bottom of a fraction is 0 or 1.
- A value that is past the end of the number line gets an arrow (597 →), not a dot.
- Pressing − straight after an answer takes away from the last answer ("Ans −"). That is a tempting mistake, off until it is switched on in Settings.
- One small change in `tools/relate/stage.js`: on a phone, a card that is on its way out keeps its height, so the picture under it doesn't jump. Tools that are already built don't have it until they are rebuilt; nothing is wrong with them.
- Until Phase 5, its Practise menu offers the worksheet creator of Order of Operations — Say What You See, and the whole-topic quiz and worksheet.

## Checked
- About 9,900 questions from the bank and 1,200 typed ones were answered again from the words on the page only, in another language, with 1,200 first guesses that are judged later: 0 wrong. 1,491 wrong answers were planted in that check: it caught all of them.
- 1,680 rows typed in the *Write it on one line* box, half of them nearly right: none marked wrongly. 374 rows of keys were played on the real MMT-100AU, and it always said what the tool says it will.
- About 10,000 screens at seven sizes, in full screen, with the side panel off, on a phone held sideways and with large text: no words on top of each other and nothing cut off.
- 5,000 cards after presses at random, with what each says worked out again: 0 wrong. 280 pairs of brackets put in by dragging or tapping, at four sizes, three of them with real touches: 0 wrong. About 480 challenges: every one can be done, and none is done already when it is given.
- Found and fixed on the way: the picture behind the first card showed the answer for a moment when it opened; a value past the end of the line was drawn with a dot in the wrong place; the keypad put a bracket in at the end, not where the cursor was.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 5, the family: five student quizzes, two worksheet creators and the Revision Generator's gaps.
