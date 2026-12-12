# REAL NUMBERS: RATIONAL OR IRRATIONAL? — teaching tool, Indices series tool 3 (Stage 5 Path + a Stage 4 version). Tool only

> Dated 2026-12-12. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Project doc `claude/real-numbers-design.md`.

`interactive-tools/stage-5/number/real-numbers/` (tool-shell: edit `tools/tool-shell/src/real-numbers.html`, then from
`tools/tool-shell/`: `python3 build.py src/real-numbers.html ../../interactive-tools/stage-5/number/real-numbers/index.html`).
No Firebase. localStorage `mmt.realNumbers.v1`; `?stage=4` keeps its own `mmt.realNumbers.v1.s4`. `?tab=1|2|3` for one visit.
Hook `window.__RN__`. MA5-IND-P-02 describe-surds; `?stage=4` = MA4-FRC-C-01 (terminating-recurring, irrational, fdp-conversions).
* **THE IDEA: rational = its decimal stops or loops; irrational = a point on the line whose digits never stop or loop.**
* **Tab 1 Fraction → decimal:** short division (carries in purple) beside a dial of remainders 0 … q−1. 0 = it stops; a
  remainder that comes back = it loops (ringed, the loop orange), then dot or bar notation. Why it stops: the bottom's prime
  tiles topped up to 2 × 5 pairs (16 × 625 = 10 000). Why it loops: only q − 1 remainders aren't 0, the unused ones dashed, and a
  prime that isn't 2 or 5. Optional percentage (on in Stage 4) and tempting mistake (calculator rounding / p.q).
* **Tab 2 Decimal → fraction:** stops (place-value chart → 375/1000 → prime tiles, pairs are 1 → 3/8 → divide back). Recurring
  (Path): call it x, the block, move a non-repeating part in front of the point (10x), shift a whole block (100x, 1000x), line up
  the tails, subtract (the tails take away to 0), divide, simplify, divide back. Kind "nine": 0.9̇ = 1, 0.39̇ = 0.4 with an "Is there
  a gap?" step. On a narrow board the fraction and tiles step aside for the check/gap/mistake and come back for the answer.
* **Tab 3 Where is √2?:** √2, √5, √10, √13, √17 built as the tilted square of area a² + b² inside an (a + b) square, its side
  swung down with a compass (an exact point), then ×10 zooms with the squares either side (1.414² = 1.999396, 1.415² = 2.002225);
  other roots start between two whole numbers; Path adds "why √2 can't be a fraction" (2s in a² even, in 2b² odd). π: a circle 1
  across rolls one turn; 22/7 and 3.14 pinned beside it. Sort: six flip cards onto one line, rational above, irrational below.
* Stage 4 version: tab 2 decimals that stop only (Your own refuses a recurring one with a reason), no proof step, title "Real
  Numbers (Stage 4)".
* Steps are keyframe scenes (`TL[step]`, `blend`, `frameSprites`), Back plays in reverse; `HIDE()` hooks are in for a later quiz.
  Phones get a portrait board (`.boardWrap` height 128vw) so the division sits above its dial.
* Verified (Playwright): 4,000 questions re-derived in Node; 600 questions walked step by step with no NaN/undefined anywhere;
  a frame audit of 28 configurations × every step at 1366, 1024, 1920, 1280 and 390 (nothing off the board at rest, no overlapping
  labels, no sideways scroll); 44 behaviour checks (keys, Back mid-flight, Your own, settings, persistence, Stage 4, `?tab=`).
* Listed: toolLinks rows under MA4-FRC-C-01 (`?stage=4`) and MA5-IND-P-02; `MMT_TOOL_FAMILIES` empty line; `MMT_SERIES.indices`
  third; related Fraction to Percentage, Fraction Bar + Number Line, Circumference, Decimal Zoom Rounding, ×10; `MMT_MENU_TEXT` for
  `?stage=4`; homepage Interactive card after The Powers Ladder; `toolLinks.js?v=` / `toolFamilies.js?v=` bumped.
