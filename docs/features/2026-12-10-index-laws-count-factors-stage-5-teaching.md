# INDEX LAWS: COUNT THE FACTORS — Stage 5 teaching tool, the first of the Indices series

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-10. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-10, newest): INDEX LAWS: COUNT THE FACTORS — Stage 5 teaching tool, the first of the Indices series** at
`interactive-tools/stage-5/number/index-laws/` (tool-shell: edit `tools/tool-shell/src/index-laws.html`, then from `tools/tool-shell/`:
`python3 build.py src/index-laws.html ../../interactive-tools/stage-5/number/index-laws/index.html`). Series plan: project doc
`claude/indices-series-plan.md` (four tools: Index Laws · Powers Ladder · Real Numbers · Surds); this tool's doc `claude/index-laws-design.md`.
MA5-IND-C-01 (ideas variables-zero, products-quotients), MA5-IND-P-01 at `?tab=4` (negative-algebraic), MA4-IND-C-01 at `?stage=4`
(prime-factors, index-laws): three toolLinks rows (`?v=` bumped in resources, teacher portal, Day Book); homepage Interactive card after
Factorising; SAF and Factorising Tools menus link it. No Firebase. localStorage `mmt.indexLaws.v1`; hook `window.__IDX__`.
* **THE IDEA: a power counts factors.** Built on the SAF engine (factor tiles, keyed keyframe scenes, `blend`, Back reverses). A term is
  `{co, nb, b}` (number in front split into prime tiles; `nb` = a number written as a power, one tile per factor; `b` = letters, index
  may be 0 or negative). Never says "cancel" (a pair is 1); a negative index is NEVER drawn in the pink "negative" style (x⁻¹ is not −x):
  it is a dashed chip `x⁻²` that crosses the line and becomes tiles.
* **Tabs:** 1 Multiply (join the rows, like factors together, braces count each kind; also prime factors in index form) · 2 Divide
  (as a fraction, pairs, each pair is 1, what's left; a pronumeral that pairs away completely → step **"Two ways, one answer"**: the
  pairs leave 1 and the law says x⁰, so x⁰ = 1; 5a⁰b² has a dashed "1" slot) · 3 Powers (copies → each copy a row → an array, blocks
  "rows × columns"; (5x)⁰ = zero copies = 1; "all together" (2a²)³ × 3a ÷ 6a⁴) · 4 Below the line (Path: x² ÷ x⁵ → two ways, x⁻³ = 1/x³;
  positive/negative index form; × ÷ with negative indices; (a/b)⁻ⁿ turns over).
* **The Law Book** (button, key L): the 8 laws, shared on this computer by every Indices tool in `mmt.lawBook.v1` = `{v, laws:{key:
  {at, ex}}}` (`ex` = plain text of the question that showed it, escaped on display). Each question ends on a "The law" step (Settings,
  on) that adds it with a toast; Print; "Start a new Law Book" needs two clicks. **The later Indices tools must read and write the
  same key** (law keys prod, quot, zero, pow, prodpow, quotpow, neg, negfrac; add new keys for fractional indices and surds).
* `?stage=4` = numbers only, tab 4 hidden, tag MA4-IND-C-01, not saved over the teacher's settings; `?tab=1..4` for one visit.
* HIDE hooks (`tip:`, `t:`, `w:`, `pAns`) are in for the quiz. Verified (Playwright): 3,240 generated questions (answer equals the question
  at three sets of values, no zero index or wrong-sign index left), ~13,700 frames over every tab × kind at 1366, 1024, 1920, 1280, 390
  (no NaN, nothing off the board, no overlaps at rest), 51 behaviour checks, all 16 stories played forward and back in real time.
