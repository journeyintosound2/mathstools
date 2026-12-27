# Why Is It Positive? Multiplying and Dividing Integers (2026-12-27)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Computation with Integers series** (MA4-INT-C-01: content statement `multiply-divide`). Plan: project doc `claude/integers-stage-4-plan.md`. Design: `claude/why-is-it-positive-design.md`.

**One idea: a negative number of groups says the opposite of that many groups.** (−3) × (−4) is the opposite of 3 groups of −4, so it is 12.

- Page `interactive-tools/stage-4/number/why-is-it-positive/`, source `tools/tool-shell/src/why-is-it-positive.html` (edit it, then `python3 build.py src/why-is-it-positive.html ../../interactive-tools/stage-4/number/why-is-it-positive/index.html` from `tools/tool-shell/`). Store `mmt.whyIsItPositive.v1`, test hook `window.__WIP__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`, `?pictures=both|arr|til`.
- New kit part `tools/relate/groups.js` (after `zpairs.js`): equal groups as arrows end to end and as tiles in trays, groups taken out of zero pairs, and a train of arrows that turns round at zero.

## Jeff's decisions (27 Dec)
- (−3) × (−4) uses the two pictures of the last tool: take 3 groups of −4 out of zero pairs, **and** turn the arrows for 3 × (−4) round.
- It is **read** "negative 3 times negative 4", and **explained** as "the opposite of 3 groups of −4".
- One label in Integer Add/Subtract — Vectors (below).

## The four tabs
1. **Put groups in.** 4 × (−3): will it be positive or negative? What does it say? Put in 4 groups of −3, one at a time. (−3) × 4 has the same answer. Mild: an array of −1s, turned a quarter of the way round (3 × (−4) is 4 × (−3)), and stories (it falls 4 degrees every hour, 3 hours from now). Spicy: 5 × ? = −30.
2. **Take groups out.** (−3) × (−4): say it, do 3 groups of −4, then the opposite; then see it again as 12 zero pairs with 3 groups of −4 taken out. Mild: 3 hours **ago**. Medium: the pattern 3, 2, 1, 0, −1, −2, −3 groups. Spicy: 3 × (−4) + (−3) × (−4) has to be 0 × (−4), so there is no choice; ? × (−5) = 15.
3. **Undo it.** What does −12 ÷ 3 ask? Share it into 3 groups. −12 ÷ (−4) counts groups. 12 ÷ (−3) can't do either, so it asks what times −3 is 12, which always works. Check it by multiplying; one multiplication gives two divisions. Spicy: a missing number.
4. **Sign first.** Longer chains, such as (−2) × 3 × (−5): count the negative numbers, turn once for each, then do the size. Medium: four sentences with two minus signs each (−3 − 4, (−3) × (−4), −3 + (−4), 3 − (−4)): which are positive? Spicy: always, sometimes or never.

Explore on every tab: drag the ends or change the groups, play it again, all four sentences of a family, change how fast a story goes and look before now, make a chain, try your own numbers; challenges. *Your own*: a multiplication, a division, or a chain of up to five numbers.

The switch at the bottom left of the board (Both, Arrows, Tiles; key Z; also in Settings) can be used in the middle of a question. It stays at the step that does the same work.

## A label in Integer Add/Subtract — Vectors
In its last step 5 − (−3) showed the arrow that had turned round with the label (−3). It now says − (−3), the opposite of −3. Adding is as it was. Its quiz was not changed.

## Things to know
- "Two negatives make a positive" is said once, by someone who is wrong about (−2) × (−3) × 4 × (−1) (a tempting mistake, off until it is switched on in Settings).
- "Size" is the distance from zero, as in the two tools before this one.
- With tiles only, the number line in tab 2 shows one side of zero, so that the tiles are big enough to read. It isn't there while the class is deciding on the sign, because it would give the answer away.
- Above 12 the tiles join into bars.
- Until Phase 5, its Practise menu offers the flip cards Integer Multiplication and the whole-topic quiz and worksheet.

## Checked
- About 8,100 questions from the bank and 4,000 typed ones were answered again from the words on the page only, in another language, with about 2,100 first guesses that are judged later: 0 wrong. 1,212 wrong answers were planted in that check: it caught all of them.
- About 14,000 screens at seven sizes, with arrows only and tiles only, in full screen, with the side panel off and with large text: no words on top of each other and nothing cut off. On a phone held sideways one opening card (the array) is a little taller than the screen and scrolls.
- 2,520 explore cards after presses at random, with what the card says worked out again each time: 0 wrong. (It first found story labels on top of each other when an hour is worth only 1 or 2; they now move apart.) 607 drags to a named number at four sizes, three of them with real touches: 0 wrong.
- 320 challenges: every one can be done, and none is done already when it is given. 28 entries in *Your own* at two sizes, the wrong ones refused with a message that says what to change.
- The picture switch, pressed at every step of 36 kinds of question (1,002 presses): it stays at the step that does the same work.
- Not tested on a real iPad or interactive whiteboard, or with a class.

## Next
Phase 4, Where Do the Brackets Go? (four operations and grouping symbols).
