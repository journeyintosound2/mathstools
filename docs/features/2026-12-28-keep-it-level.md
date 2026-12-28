# Keep It Level: Solving on the Scales (2026-12-28)

Stage 4 teaching tool, Phase 2 of the **Stage 4 Equations series** (MA4-EQU-C-01: `two-steps`, `verify`). Plan: project doc `claude/equations-stage-4-plan.md`. Design: `claude/keep-it-level-design.md`

**One idea: do the same to both pans and the scales stay level. Each line of the working says what is on the pans now.**

- Page `interactive-tools/stage-4/algebra/keep-it-level/`. Source `tools/tool-shell/src/keep-it-level.html` (edit it, then `python3 build.py src/keep-it-level.html ../../interactive-tools/stage-4/algebra/keep-it-level/index.html` from `tools/tool-shell/`).
- Store `mmt.keepItLevel.v1`, test hook `window.__KIL__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit parts in `tools/relate/`: `solve.js` (an equation as lines, a move at a time, with the choices and their reasons) and `eqline.js` (an equation as one place on a double number line). `scales.js` learned −1 tiles, part-full bags and zero pairs (`const SC_NEG = true` in the tool; Is It True? doesn't set it and draws as before).
- No quiz or worksheet of its own until Phase 5.

## Jeff's decisions (28 Dec)
- **Zero pairs:** the class drags each 1 onto a −1 at Sweet and Mild; from Medium it is done for them. A setting changes it (by level, always, never).
- **A move that is allowed but doesn't help can be made.** The scales stay level, the working says so, and the class can carry on from there or go back and choose again.
- **The tile colours** are in Settings here, and in *What Is the Minus Doing?* and *Why Is It Positive?* too: one choice for this computer, shared by every tool with tiles.
- The scales compare **totals**, not weights in kilograms, so −1 and −x can be on a pan.
- x on both sides stops at **two steps** at Stage 4.

## The four tabs
1. **One step**: x + 3 = 7, x − 3 = 5, 3x = 12, x/3 = 4.
2. **Two steps**: 3x + 5 = 20, x/3 + 4 = 6, 2(x + 3) = 14, (x + 3)/2 = 5.
3. **x on both sides**: 5x = 2x + 12, 4x + 3 = 3x + 8. Take the same bags off both pans.
4. **Scales or line?**: the same moves on the scales and on a double number line. The scales show two amounts that are the same; the line shows two names for one place.

## What fades
- **Sweet**: every block drawn. **Mild**: −1 tiles, part-full bags, and weights with numbers. **Medium**: the class writes the next line before the scales do it; answers such as 2.5 and −3. **Spicy**: working only, on a page, with a move beside each line; then the scales come back as the check (10 − x = 4, 8 − x = 3x, 4x = −10).

## The questions on the way
- Choose the move: closer (green), allowed but no closer (blue), one pan only (the scales tip).
- After the answer: put it in both sides. Extra questions (a setting, on): which other equation has the same answer, why this move, share first?, is one bag left over, what does the bracket mean.
- **Tempting mistakes** (off to start with): "take it across the beam and it changes sign", and 3x = 12 so x = 9.
- **Explore**: + − × ÷ by any number on both pans, ± x, or take things off a pan by hand and see it tip. Challenges to try. **Your own equation** on every tab: one letter, up to four moves, x on both sides, brackets and fractions.

## The two integer tools
- `what-is-the-minus-doing` and `why-is-it-positive` have *Colour of a 1* and *Colour of a −1* in Settings. In blue and orange they draw as they did, except that the chip of a negative number in *What Is the Minus Doing?* is now orange (it was blue).
- `tools/integers-quiz/engines.py` cuts the setting out, so the integers quizzes and worksheets stay blue and orange. They did not change.

## Checked
See `claude/keep-it-level-design.md`. Not tried on a real iPad or with a class.
