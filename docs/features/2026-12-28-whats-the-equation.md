# What’s the Equation? Stories and Formulas (2026-12-28)

Stage 4 teaching tool, Phase 3 of the **Stage 4 Equations series** (MA4-EQU-C-01: `two-steps`, `verify`; word problems and formulas). Plan: project doc `claude/equations-stage-4-plan.md`. Design: `claude/whats-the-equation-design.md`

**One idea: a story says one amount in two ways. Write both ways and put = between them. Then make sure the answer fits the story, not only the equation.**

- Page `interactive-tools/stage-4/algebra/whats-the-equation/`. Source `tools/tool-shell/src/whats-the-equation.html` (edit it, then `python3 build.py src/whats-the-equation.html ../../interactive-tools/stage-4/algebra/whats-the-equation/index.html` from `tools/tool-shell/`).
- Store `mmt.whatsTheEquation.v1`, test hook `window.__WTE__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/sbar.js`: bar models for a story and its equation (after `solve.js`).
- No quiz or worksheet of its own until Phase 5.

## Jeff's decisions (28 Dec)
- **The picture for a story is a bar model.** The class chooses the bar that fits at Sweet and Mild, and builds it from Medium. A setting changes it (by level, choose, build, shown).
- **Solving is in written working only.** A button beside the working opens the same equation in *Keep It Level* (`?eq=`).
- **Formulas:** perimeter, area, speed, angle sums, and made-up costs such as C = 3d + 5.

## The four tabs
The story stays across the top of the board. Its parts light up in the colours of the boxes: x purple, the other number blue, the whole amount grey.
1. **Which equation fits?** Two stories with the same numbers: 3x + 6 = 48 or 3(x + 6) = 48. Once or every time, added or taken off, before or after sharing, 5 more or 5 times. What changed, and which x is bigger? At Spicy the equation is given and the class chooses the sentence that is missing from the story.
2. **Write it and solve it.** Let x be … (a number, not a thing), the bar, the equation, what 3x means, each move, the answer to the question that was asked (it isn't always x), and the check in the story.
3. **Into a formula.** Which letters do you know? Put them in. Is the letter you want by itself? Then work it out. If not, there is an equation to solve. At Spicy the class chooses the formula too.
4. **Does it fit?** The equation is solved and right every time. 4.5 buses means 5, 6.5 notebooks means 6, 2.5 hours is fine, −7 °C is fine, −4 m can't happen. And an answer that passes the check in the equation can still be wrong, because the equation was.

## Also
- **Explore** on every tab, with challenges: change the numbers, or once to every time, and watch the story, the bar and the equation change together.
- **Your own** on every tab: your own story and equation (the bar is drawn from the equation), your own numbers, or a formula with one letter left empty. Nothing typed is saved.
- **Tempting mistakes** (off to start with): "the story adds, so add" (34 + 6 when the 6 is already in the 34), adding a cost that should be taken away, and stopping at "it works in the equation".

## Keep It Level
- `?eq=3x + 6 = 24` opens that equation. Anything it can't show is ignored. Nothing else changed.

## Checked
See `claude/whats-the-equation-design.md`. Not tried on a real iPad or with a class.
