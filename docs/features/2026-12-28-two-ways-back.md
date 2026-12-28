# Two Ways Back: Solving x² = c (2026-12-28)

Stage 4 teaching tool, Phase 4 of the **Stage 4 Equations series** (MA4-EQU-C-01 `quadratic`). Plan: project doc `claude/equations-stage-4-plan.md`. Design: `claude/two-ways-back-design.md`

**One idea: x² is the area of the square that stands on the number line between 0 and x. The square can stand on either side of 0, so there are two ways back from its area to x.**

- Page `interactive-tools/stage-4/algebra/two-ways-back/`. Source `tools/tool-shell/src/two-ways-back.html` (edit it, then `python3 build.py src/two-ways-back.html ../../interactive-tools/stage-4/algebra/two-ways-back/index.html` from `tools/tool-shell/`).
- Store `mmt.twoWaysBack.v1`, test hook `window.__TWB__`, `?tab=1..4`, `?level=sweet|mild|med|spicy|mix`.
- New kit part `tools/relate/sqline.js`: a square on the number line, closing in on a root, equal squares, and the areas stood up as a graph.
- No quiz or worksheet of its own until Phase 5.

## Why this picture
A square with a given area usually shows only one answer, because a side is a length. Here x is a **place on the line**, not a length. The side of the square is how far x is from 0, so x = −3 has a square with an area of 9 as well. That gives both answers, and it still says why x² = −4 has none. In a formula the letter **is** a length, and then only one of the two answers fits.

## Jeff's decisions (28 Dec)
- **√10 is found by closing in on the number line at Sweet and Mild.** From Medium the MMT-100AU finds it, after an estimate.
- **The areas can stand up into a graph** (a setting, off to start with; tabs 1 and 3).
- **Formulas:** A = s², S = 6s², A = πr², c² = a² + b². More can be added later (`FO` and `ST4` in the source).

## The four tabs
1. **Why two?** The square at 4, then at −4. Slide x by hand and find **every** place where the area is 9, then say "That's all of them". Why there are two, one or none. √9 is one number, but x² = 9 has two answers. At Spicy it works backwards from one answer.
2. **Exact or about?** Which whole numbers is it between? Slide along the tenths, then the hundredths. Which end is it nearer to? √10 and −√10 are the names of the exact answers, and 3.16 is about as big. At Spicy: which is bigger, √50 or 7.1, without a calculator, and then −√50 or −7.1.
3. **Share first.** 3x² is three squares, not one square with a side of 3x. Share first, then go two ways back, then check 3 × 4². How is (3x)² different? Also x²/2, decimals, a minus in front, 0, and no answer.
4. **Into a formula.** Put the numbers in, get the square by itself, find both answers of the equation, and then ask which of them fit the story. A side can't be −6 m, but "I think of a number" keeps both. At Spicy the class chooses the formula, and sometimes the story can't be true (a 6 m wire from the top of a 10 m pole).

## Also
- **Explore** on every tab, with challenges.
- **Your own** on every tab: your own area, your own a and c, or your own numbers in a formula. It says why a number can't be used. Nothing typed is saved.
- **Tempting mistakes** (off to start with): halving, forgetting the other side of 0, taking the root before sharing, and c = a + b.
- Every calculator key line has ▶ Press, which plays on the MMT-100AU beside the board.

## Checked
See `claude/two-ways-back-design.md`. Not tried on a real iPad or with a class.
