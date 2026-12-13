# SURDS: THE SQUARE — teaching tool, Indices series tool 4, phase 1 (Stage 5 Path). Tool only

> Dated 2026-12-12. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Project doc `claude/surds-design.md`.

`interactive-tools/stage-5/number/surds/` (tool-shell: edit `tools/tool-shell/src/surds.html`, then from `tools/tool-shell/`:
`python3 build.py src/surds.html ../../interactive-tools/stage-5/number/surds/index.html`).
No Firebase. localStorage `mmt.surds.v1`; `?tab=1|2|3` for one visit. Hook `window.__SU__`.
MA5-IND-P-02 describe-surds (tab 1) and surd-problems (tabs 2–3).
* **THE IDEA: √x is the side of a square of area x.** Every tab keeps that picture; nothing on the board says "rule".
* **Tab 1 Square roots** (kinds sq, between, exact, undo, edge): a square of area n on a unit grid. A square number counts
  along the side. Not a square: the dashed k × k square inside and the (k + 1) × (k + 1) square outside, so k < √n < k + 1, then
  "a surd: an exact length", optional square it back and a calculator decimal. Exact: √5, √10, √13, √17… drawn as the tilted
  square inside an (a + b) square (cut off four corners), its side is the diagonal of an a by b rectangle. Undo: (√7)² = 7 is the
  area of the square on √7, and √(7²) = 7 the other way. Edge: √9 means the positive root (3² and (−3)² are both 9), √0 = 0, and
  a square of area −9 can't exist, so √(−9) is undefined.
* **Tab 2 Simplify** (simp, steps, entire, none): the square of area n is cut into equal squares. √72: square numbers that go in
  (4, 9, 36), cut 6 by 6, each piece has area 2 and side √2, so the big side is 6 sides of √2: √72 = 6√2. Optional "Why it works"
  step √(36 × 2) = √36 × √2 (the rows and columns), square it back, a decimal. Steps: a first cut that isn't the biggest
  (√72 = 2√18, finished?) and then cut again. Entire: 3√5 = √45 (9 squares of area 5 close up). None: √30 (no cut gives
  whole-number pieces).
* **Tab 3 Add and subtract** (like, simp, part, unlike): surds as rods laid end to end on a number line drawn to scale. Like surds
  are counted like like terms (2√2 + 3√2: 5 pieces of √2, "just like 2x + 3x = 5x"); taking away crosses pieces out. Simplify
  first: √8 + √18 splits into 2 + 3 pieces of √2. Some like: the pieces are grouped like with like and counted per kind. Unlike:
  √2 + √3 against a √5 rod below the line, then the right-angled triangle (legs √2, √3, hypotenuse √5): going straight is
  shorter than going round two sides.
* Optional tempting mistake (off), one per kind: √20 = 10 (halving), (√7)² = 49, √72 = 36√2 (pieces, not the side), 2√18 left
  unfinished, 3√5 written as √15, √30 = √2 × √15 (true but not simpler), 2√2 + 3√2 = 5√4, √8 + √18 = √26.
* Board text: maths tokens as the other tools, plus a `{w:"text"}` word token (upright UI font) for words beside maths; both are
  MEASURED with a canvas (`strW`, `wordW`, cache cleared on `fonts.ready`) so words never run into the maths.
* Steps are keyframe scenes (`TL[step]`, `blend`, `frameSprites`), Back plays in reverse; `HIDE()` hooks are in for a later quiz.
* Verified (Playwright + Node): 500 questions per tab and kind re-derived (sqPart/sqFactors 1–400, values of every add/subtract
  question against the collected answer); every kind walked step by step at 1366, 1024, 1920, 1280 and 390 (no NaN, nothing off the
  board, no overlapping text at rest, no sideways scroll); 23 behaviour checks (real Next/Back animation, keys 1–3, Your own on all
  three tabs and its refusals, settings persist, `?tab=` one visit, the answer never on the board before its step).
* Listed: toolLinks rows under MA5-IND-P-02 (the tool + one row per tab); `MMT_TOOL_FAMILIES` empty line; `MMT_SERIES.indices`
  fourth; related Number Groups, Expanding Brackets, Factor Circles, Complete the Square, the Unit Circle; Practise points at the
  Indices C whole-topic quiz and worksheet until its own family is built; homepage Interactive card after Real Numbers;
  `toolLinks.js?v=` / `toolFamilies.js?v=` bumped.
* Next: phase 2 (whiteboard build 6) adds Multiply and divide (rationalise) and Expand tabs; then the quiz and worksheet family.
