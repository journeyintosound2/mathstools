# STAGE 5 WHOLE-TOPIC QUIZZES — ALL 41 OUTCOMES (CORE AND PATH), SETTABLE FROM THE TEACHER PLATFORM

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28, last): STAGE 5 WHOLE-TOPIC QUIZZES — ALL 41 OUTCOMES (CORE AND PATH), SETTABLE FROM THE TEACHER PLATFORM.**
`online-quizzes/stage-5/<number|algebra|ratios-rates|measurement-space|statistics-probability>/<slug>.html` (same slugs as the
Stage 5 whole-topic worksheets, e.g. `algebra/equations-c.html`, `measurement-space/trigonometry-b.html`). Levels **Basic / Expected**
(`?level=basic|expected`). 529 question types. Shells are the Stage 4 `area.html` template pointed at the SHARED engine
(`../../stage-4/topic-quiz/core.js`, `algebra.js`, `start-screen.js`, `engine.js`) plus the Revision Generator engines the outcome draws with.
* **Where the questions come from:** `online-quizzes/stage-5/topic-quiz/s5.js` turns the Revision Generator's Stage 5 banks
  (`question-banks/stage-5/*`) into quiz questions; `s5-map.js` (BUILT from `tools/whole-topic-worksheets/stage5.py` `OUT`, do not edit) is the
  same type → content statement → level map the worksheets use (B = Basic and Expected, E = Expected only, B0 = Basic only).
  `banks/<slug>.js` = imports of that outcome's own RG bank(s) with `?v=` + `MMTQ.run(stage5Bank(code, mods, {related}))`.
  `convert()` reads a bank answer into the right answer mode (bank choices → one random subpart → Yes/No → options named in the prompt
  → a typed read → the bank's `mcDistractors` → sibling answers). **82 `spec()` entries** near the end of s5.js handle the types where that
  asked the wrong thing (a sketch becomes "click the point", a proof becomes "which congruence test?", "explain" becomes a choice,
  two-answer questions become two boxes). `paper()` = left to the worksheets: `triangle-proof`, `parallelogram-proof`, `draw-box-plot`,
  `plan-inquiry`. Every content statement still has a type at both levels (checked).
* **Networks draws its own graphs** (`randGraph()`: a random connected planar graph through the network engine): degrees, edges, faces
  (Euler), walk / trail / path / cycle of a named route, Eulerian trail / circuit / neither. The bank has only a few fixed pictures.
* **NEW ANSWER MODES — `online-quizzes/stage-4/topic-quiz/algebra.js`** (plain script after core.js; Stage 5 shells only):
  `expr` (q.expr; form expand | factor | simplify | any; flags posIndex, noFraction, ratDenom, noRoot, power/base, entire, surd, sci, approx),
  `eqn` (q.eqn; subject / "general" form), `set` (every solution, ± allowed, tol), `ineq`, `multi` (q.fields[{name, q}] — a box or a
  two-button choice per part; right only when every part is right). Typed algebra is PARSED and compared by value at sample points, then
  checked for FORM: equal but not expanded / factorised / simplified / positive indices / simplest surd is a **nudge**, never a wrong answer.
  Typing: `^` for an index, `/` for a fraction, `√` key or sqrt( ); "1/2x" = ½x. Under the box "READS AS" shows the typing set out as maths
  (`C.preview`; fractions stacked, radicals DRAWN as an SVG tick + bar). Engine: `multiUI()`, `keyBar()`, `DEFAULT_KEYS`. A very small number
  (7.2 × 10⁻⁷ as a basic numeral) is marked to its own size (algebra.js wraps `CHECK.num`; core.js is unchanged).
* **Marking stays as before:** first check scores, a nudge never uses the attempt, no typed answer is saved. Payload tool
  `s5-<slug>-student-quiz`, toolId `s5-<slug>-quiz`, masteryTopic `s5-<slug>`, types[] in the object shape + `level:basic|expected`.
* **Wiring:** 41 registry entries (stage "Stage 5"), 41 `BUILDER_QUIZZES` rows with `builderUrl` (teacher portal), a "Student quiz" row
  first in every MA5 outcome in toolLinks.js (with `ideas`), 41 `MMT_WHOLE_TOPIC_QUIZZES` lines (yellow band on Resources by Stage),
  a "Stage 5 — whole topic" homepage grid that replaced the "coming soon" note (Online Quizzes pill 69 → 110).
* **Fixed in the Revision Generator on the way:** indices-a `check-the-working` could print a "mistake" that was true
  ((a²)² = a⁴, b² × b² = b⁴ when both indices were 2) and its reason said "the x" for any pronumeral.
* **Verified:** Node harness (every type × 14: own canonical answer accepted by its own checker, no markup leaks, MC options distinct;
  7,651 deliberately wrong answers all rejected bar two that are equal anyway; conversion rate per type; no type with a constant answer);
  Playwright: every type of all 41 quizzes played in the browser (1,586 questions: accepted, diagrams drawn, "reads as" preview, no
  errors, no sideways scroll), 390 px screenshots, save payload + assignment link, the Teacher Platform's own `buildCatalogue` /
  `obDescribe` / `obGenerate` driving all 41 builders, Resources by Stage band, homepage cards; Stage 3 and Stage 4 suites re-run.
* **To rebuild:** the build scripts lived in the session scratch (not in the repo): banks + shells are generated from the template, then
  every `?v=` is re-stamped. Change s5.js → bump it in the 41 bank files → bump each bank in its shell. Change engine.js / engine.css /
  algebra.js → bump in the Stage 3, 4 and 5 shells that load them.
* Not done: Arabic / Farsi; multi-select questions (the bank's "which of these are irrational?" is asked as "how many?").
