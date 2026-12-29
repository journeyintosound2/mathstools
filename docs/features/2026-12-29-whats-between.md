# What's Between? Points on the Plane (2026-12-29)

Stage 4 teaching tool, Phase 1 of the **Stage 4 Linear relationships series** (MA4-LIN-C-01 `plot-points`: plot, label, identify and record points, including those that aren't on whole numbers). Plan: project doc `claude/linear-relationships-stage-4-plan.md`. Design: `claude/whats-between-design.md`

**One idea: there are numbers between the lines too, and you can zoom in to find them.** Stage 3 (MA3-GM-01) already covers whole-number points in all four quadrants, so this doesn't teach them again.

- Page `interactive-tools/stage-4/algebra/whats-between/`. Source `tools/tool-shell/src/whats-between.html` (edit it, then `python3 build.py src/whats-between.html ../../interactive-tools/stage-4/algebra/whats-between/index.html` from `tools/tool-shell/`).
- Test hook `window.__WB__`, `?tab=1..4` with `?level=sweet|mild|med|spicy`. localStorage `mmt.whatsBetween.v1`.
- New kit part `tools/relate/between.js` (after `stage.js`): a plane that zooms into one square. `plane.js` didn't change. The `nums` sprite in `stage.js` now takes a colour (additive; no other tool sets one).
- Pages to print: `pages.html` beside the tool, a hand-made page (edit it directly).
- **Visual Patterns, Counting Strategies and its two quizzes didn't change (Jeff, 29 Dec).** Only their menus did: the series now starts here.

## The four tabs
1. **Where is it?** Read a point. Which two whole numbers is it between? Then the square opens out into halves (Sweet, Mild), tenths or quarters (Medium), and thirds, or tenths and then hundredths (Spicy). Across first, then up. Spicy also has axes where one square is worth 0.2, 5, 20 and so on. Every question ends back at the whole plane, from zero.
2. **Put it there.** Place a point, then check it. Are (2, 5) and (5, 2) the same place? When would swapping make no difference? The fourth corner of a rectangle (Medium up). Spicy: choose what one square is worth so that three points fit.
3. **The hidden point.** Guess; the board says "further left, higher up". Colour and arrows show what is still possible. One player, or two teams (Settings). It needs −1.5 to be to the left of −1.2, which is where negative decimals go wrong. Then: which first guess rules out the most?
4. **What do they share?** A rule in words ("y is 2 more than x"), and the points that fit it. They are all on one straight line. Nobody is told why yet. Is there one at x = 3.6? Is (7.5, 5.5) one of them? Spicy: five points, find the rule. The class can put its own points on, and open them on the grapher.

**Explore** on every tab with challenges, and **your own point** on every tab (on tab 3 it is typed hidden, and isn't kept).

## Words
- "Across", "up", "down", "to the left". *x-coordinate* and *y-coordinate* go with them from the first question.
- Decimals are read from the whole number closer to zero: −2.3 is 3 tenths past −2, going left.
- "It can always be done in 7 guesses" is for halving what is left each time: floor(log2 of the number of places on one axis) + 1.
- x is teal, y is purple, the class's point is pink, right is green.

## Paper: The Floor Is a Plane
Four levels, six pages each: how to run it with answers · numbers for the axes · 24 point cards in partners that are easy to mix up · the hidden-point game for two · read and plot · exit slips. Two ropes and masking tape. Everyone stands on a point: who swapped, who is on an axis, who is between the lines?

## Checked
Every answer, wrong answer and reason worked out again from the question's own words by a separate script; mouse and touch, with every Explore challenge done; phone, tablet and big-board sizes, the largest text, the calculator open; your own points, sensible and not; and the print pages at all four levels. Not yet checked with a class, or on a real phone or board.
