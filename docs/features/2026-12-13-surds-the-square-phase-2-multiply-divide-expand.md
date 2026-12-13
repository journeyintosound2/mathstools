# SURDS: THE SQUARE — phase 2: Multiply and divide (rationalising) and Expand tabs (Stage 5 Path). Tool only

> Dated 2026-12-13. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Extends `2026-12-12-surds-the-square-indices-tool-4.md`.
> Project doc `claude/surds-design.md`.

`interactive-tools/stage-5/number/surds/` now has FIVE tabs (keys 1–5, `?tab=1…5` for one visit). Source assembled by the
session's `assemble.py` from parts plus verbatim chunks of the Real Numbers source; the built source is
`tools/tool-shell/src/surds.html` (edit it, then `python3 build.py src/surds.html ../../interactive-tools/stage-5/number/surds/index.html`).
MA5-IND-P-02 surd-problems: √(xy) = √x × √y and √(x/y) = √x/√y, the four operations, expand and simplify, rationalise a√b/(c√d).

* **THE IDEA STAYS: lengths make areas.** A surd is a length; two lengths multiply into the area of a rectangle; brackets are
  the sides of a rectangle cut into cells.
* **Tab 4 Multiply and divide** (kinds mul, coef, div, rat, half; mix by default):
  * *mul* √6 × √3: the rectangle √6 by √3 (a unit grid inside it), "area ?". Square the area: the squares on the two sides
    have areas 6 and 3, so (√6 × √3)² = 6 × 3 = 18, the area is √18, then simplify √18 = 3√2 (the Simplify tab). √a × √a is a
    square of area a.
  * *coef* 2√3 × 4√5: the sides are 2 pieces of √3 and 4 of √5, so the rectangle is 2 × 4 = 8 cells, each √3 by √5 = √15:
    8√15. Whole numbers multiply, and so do the numbers under the roots. A surd times a whole number is drawn the same way.
  * *div* 6√10 ÷ 2√5: a rectangle of area 6√10 with one side 2√5. 6 cells of √10 in 2 columns makes 3 a column; one cell is √5
    wide with area √10, so its height is √2 (√5 × √2 = √10); the other side is 3√2. Optional "check" multiplies back.
  * *rat* 5/√2, 3/(2√3), 2√3/√6: tiles on a fraction bar. √2/√2 = 1 (the same on top and below), multiply top and bottom by √b,
    the pair of √b on the bottom is a square of area b, then the top multiplies and the fraction simplifies.
  * *half* 1/√2 = √2/2 two ways on one unit square: join the middles (a tilted square of area ½, so its side is √½ = 1/√2),
    and the same side is half the diagonal (√2 ÷ 2).
* **Tab 5 Expand** (one, two, psq, dos): the bracket with two terms runs along the top, the other down the side, drawn to
  scale; cut into cells; each cell is its top times its side (a whole number amber, a surd in its surd colour, a pair of the
  same surd outlined green as a square, a taken-away cell dashed red); simplify any cell (√18 = 3√2); then collect like terms
  (whole numbers together, each surd together). Perfect squares (√5 + 2)² and the difference of two squares (√7 − 2)(√7 + 2),
  where the two surd cells cancel and are crossed out. Every generated bracket has a positive value (a length).
* Tempting mistakes (Settings, off): √2 × √3 = √5, 2√3 × 4√5 = 6√15, 6√10 ÷ 2√5 = 3√5, multiplying only the top, multiplying
  only the first term of a bracket, first and last cells only, and adding the last cell of (a − b)(a + b).
* Your own: tab 4 takes ×, ÷ or / and fractions (√6 × √3, 6√10 ÷ 2√5, 5/√2, 3/(2√3)); tab 5 takes a term and a bracket or two
  brackets and ² ((2 + √3)(1 + √3), (√5+2)^2), and refuses square numbers under a root, unsimplified surds and anything too big.
* Settings: "Why it works" changes wording per tab and shows on tabs 2, 4 and 5; "Square it back" hides on tabs 3 and 5.
* Five tabs fit: the tabs' small lines go first (`tightS`), then short tab names (Roots, Simplify, Add, Multiply, Expand) on
  narrow boards (`tightC`); the step text's height is fitted BEFORE a new question is drawn so the board is measured at its real size.
* Typesetter: new `{frt:[topTokens, bottomTokens]}` token (a fraction of token lists) and a `vbrace` sprite.
* **Also fixed (Surds and the whole Real Numbers family): a radicand sat 8–14 px higher than the number before it** (the
  inline-flex radical's first item is an svg with no baseline). `.rad .rx{ align-self:baseline }` in the Surds and Real
  Numbers tools, the Real Numbers quiz css (`tools/real-numbers-quiz/quiz-extra.css`, rebuilt) and the Real Numbers worksheet
  source (rebuilt).
* Verified (Playwright + Node): 800 questions per kind for tabs 4 and 5 re-derived (values, simplest form, kinds, signs); every
  kind of all five tabs walked step by step at 1366, 1024, 1920, 1280 and 390 (no NaN, nothing off the board, no overlapping
  text at rest); 43 behaviour checks for tabs 4–5 (keys, `?tab=`, Your own and its refusals, the answer never in the working
  before its step, real Next/Back animation, settings persist, five tabs fit at 1024 and 390) and the 23 for tabs 1–3.
* Listed: toolLinks rows for `?tab=4` and `?tab=5`, the main row's note and tags; related tools now Expanding Brackets, Special
  Products, Number Groups, Factor Circles, Complete the Square; homepage card text and search words.
* Next: the Powers Ladder's tab 4, Between the rungs (whiteboard build 7, done the same day), then the Surds quiz and worksheet family.
