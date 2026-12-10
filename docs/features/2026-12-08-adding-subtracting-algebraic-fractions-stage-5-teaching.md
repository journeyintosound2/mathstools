# ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — Stage 5 teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-08. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-08): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — Stage 5 teaching tool** at
`interactive-tools/stage-5/algebra/algebraic-fractions/` (tool-shell: edit `tools/tool-shell/src/algebraic-fractions.html`, then
`python3 build.py src/algebraic-fractions.html ../../interactive-tools/stage-5/algebra/algebraic-fractions/index.html` from
`tools/tool-shell/`). MA5-ALG-C-01 idea `fractions-numerical` (toolLinks row after the Algebraic Techniques A quiz and worksheet,
`toolLinks.js?v=` bumped in resources, teacher portal and Day Book; homepage Interactive card after Complete the Square). No Firebase.
localStorage `mmt.algebraicFractions.v1`; hook `window.__ALGF__`. Project doc `claude/algebraic-fractions-design.md`.
Jeff: Stage 5 (the Stage 4 dot point is multiplication and division: a separate area-model tool later); the bar model, never
algebra tiles; THE FOCUS IS THAT A PRONUMERAL VARIES.
* Adding Fractions with a whole of x: rows of x-bars (handles on the ends; drag, or Vary x / key V, and every piece stretches;
  x starts at a new length every question and "breathes" on its own at step 1 and at the answer), join on a line marked 0, x, 2x,
  rename in D-ths of x (cuts sweep), count on/back, simplify (rings), the answer as one green bar. Two pronumerals: independent
  lengths, "same denominator, not like terms", the answer keeps two colours. The working builds beside the board (×k/×k pills).
* Panel "Test it with numbers": the table substitutes at once, the answer column waits for the answer step, the mistake column
  (setting) never matches; a row puts a number on the board (ruler under the line, `vmax` = max(12, 2D)).
* Verified: 32,023 checks (every kind × add/sub × both rename settings × negatives × mistake; question = answer exactly for
  many x, y), Back lands exactly (65), real-mouse drag/panel/your own/Vary, 1366, 1024, 1920, 390, Large font.
