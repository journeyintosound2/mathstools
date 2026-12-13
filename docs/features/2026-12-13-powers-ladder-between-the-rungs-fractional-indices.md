# THE POWERS LADDER — tab 4 "Between the rungs": fractional indices (Stage 5 Path, MA5-IND-P-02). Tool only

> Dated 2026-12-13. Where this disagrees with CLAUDE.md, CLAUDE.md wins. Extends `2026-12-10-powers-ladder-stage-5-teaching-tool-indices.md`.
> Project docs `claude/powers-ladder-design.md`, `claude/indices-series-plan.md` (build 7, the finale of the Indices series).

`interactive-tools/stage-5/number/powers-ladder/` now has FOUR tabs (keys 1–4, `?tab=1…4` for one visit). Edit
`tools/tool-shell/src/powers-ladder.html`, then from `tools/tool-shell/`:
`python3 build.py src/powers-ladder.html ../../interactive-tools/stage-5/number/powers-ladder/index.html`, then `node tools/build-pwa.mjs`
(the build wipes the generated menus until build-links runs). `?stage=4` hides tab 4 and key 4 does nothing there.
NESA MA5-IND-P-02 fractional-indices: a^(1/n) = ⁿ√a and a^(m/n) = ⁿ√(aᵐ) = (ⁿ√a)ᵐ, surd form ↔ index form, evaluate (with a calculator).

* **THE IDEA: the rungs in between.** Every big rung of the ladder of 8 is × 8. Cut it into three EQUAL small steps: each small step is
  the number that, done three times, makes × 8, so 8^(1/3) = ∛8 = 2. A second ladder (the ladder of 2) lines up with the small rungs,
  which is the many-ladders picture of tab 2 run backwards. The index counts small steps, so 8^(2/3) is two small steps: (∛8)² = 2² = 4;
  the other way, climb 2 big rungs (8² = 64) and split the climb into 3: ∛64 = 4. **Two ways, one answer**, and the law is "keep the law
  working": 8^(1/3) × 8^(1/3) × 8^(1/3) = 8¹.
* **Kinds (Settings › What to ask, mix by default):**
  * *root* 9^(1/2), 8^(1/3), 32^(1/5): ladder → split the rung → keep the law working → find the small step.
  * *mn* 8^(2/3), 27^(4/3), 16^(3/4): ladder → split → find → climb m small steps → (the other way, when it fits on the ladder).
  * *neg* 16^(−3/4), 4^(−3/2), 1000^(−2/3): as mn, then the mirror rung below the ground: 1/8 (never a negative value).
  * *form* 5^(2/3) ↔ ∛25, 7^(1/2) ↔ √7: when no whole number fits, the small step is an exact surd between two whole numbers
    ("No whole number fits"), the rungs read ≈ 2.924 and a calculator row checks it. Questions go both ways (index form → surd form, and
    ∛25 → 5^(2/3) by climbing 2 rungs and splitting by 3). A √ question adds "the side of a square of area 7" (the Surds tool's picture).
* Pools are fixed lists of friendly bases (`ROOTS4`, `MN4`, `NEG4`, `FORM4`); `okQ4` keeps the ladder to 13 rows and the values under 10⁷.
* **Tempting mistake (Settings, off):** 8^(2/3) as 8 × 2/3 (multiplying by the index), a negative index read as a negative value, and
  m and n swapped in a form question (5^(2/3) written as √(5³), ∛25 as 5^(3/2)). Never shown when it equals the answer.
* **Your own:** `8^(2/3)`, `16^(-3/4)` (the box turns `/` inside an index into a fraction), `5^(2/3)`, `√7`, `∛25`, `sqrt 7`, `cbrt 25`;
  fractions are reduced (16^(2/4) = 16^(1/2)). Refused with a reason: a whole-number index (8^(3/3)), a perfect root in surd form (√16),
  a negative index on a non-perfect base (7^(−2/3)), an index whose bottom is past 6 and anything too tall or too big. Keypad √ ∛ ∜.
* **Typesetting:** a fractional index is a small stacked fraction raised clear of the base (`.sp.spf`) so it never reads as a mixed number;
  radicals are drawn (`RADH`, the Surds style) with the index clear of the bracket. The SVG board measures `sfr`/`rt` text with canvas
  metrics (`laySegs`).
* **Law Book:** two new laws, 9 a^(1/n) = ⁿ√a and 10 a^(m/n) = ⁿ√(aᵐ) = (ⁿ√a)ᵐ (keys `root`, `frac`; Path). The Powers Ladder's book now
  lists 10; Index Laws' book still lists its 8 (each tool shows only its own keys from the shared `mmt.lawBook.v1`).
* Four tabs fit: small lines go first, then short names (Down, Many, Letters, Between) when the tabs would WRAP to a second row
  (fitChrome now checks wrapping, not only overflow); under 760 px the tab grid is 4 across.
* Verified (Playwright): 1,600 generated questions (400 a kind) re-derived (exact values, roots, decimals to 0.2%, perfect powers never
  in form questions, mistakes never equal to the answer, every question typed back through Your own); 26 tab-4 behaviour checks (key 4,
  `?tab=4` one visit, answer never in the header or working early, real Next/Back animation, Your own typed with real keys and the
  keypad, refusals, Law Book law 9, kind setting, Stage 4 hides it, tabs fit at 1366/1024/1280/390); frame audit of every step of all
  four tabs at 1366, 1024, 1920, 1280 and 390 and at `?stage=4` (no NaN, nothing off the board, no overlapping text at rest); the
  existing 40 behaviour checks.
* Listed: toolLinks row `?tab=4` under MA5-IND-P-02 (fractional-indices); the main row's note and tags; menu text "Between the rungs";
  Practise › From related tools adds the Indices C whole-topic quiz and worksheet; homepage card text and search words.
* Next in the series: the Surds quiz and worksheet family; then maybe one Powers Ladder quiz.
