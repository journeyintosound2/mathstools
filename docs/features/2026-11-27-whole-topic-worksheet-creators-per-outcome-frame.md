# WHOLE-TOPIC WORKSHEET CREATORS — ONE PER OUTCOME, ON ONE FRAME (Stage 4 and Stage 3; Stage 5 followed on 2026-11-28)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-27. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-27, later): WHOLE-TOPIC WORKSHEET CREATORS — ONE PER OUTCOME, ON ONE FRAME (Stage 4 and Stage 3; Stage 5 followed on 2026-11-28).**
Jeff: every outcome gets a whole-topic worksheet creator (Basic + Expected, every content statement), shown on Resources by Stage
in a LIGHT-BLUE band at the foot of the outcome, above the yellow whole-topic quiz band, and never under a content statement.
* **Banner:** `resources/toolFamilies.js` `MMT_WHOLE_TOPIC_WORKSHEETS` (url → topic name, all 16 Stage 4). `resources/index.html`
  `wholeTopicName()` now handles worksheets too (`.whole-quiz.ws`). A new one = a line there + its toolLinks row (`?v=` bumped in
  resources/index.html and the teacher portal). A toolLinks row tagged "whole topic" also works.
* **BUILT FILES — edit the parts, then re-assemble:** `tools/whole-topic-worksheets/` = `frame/shell.html` (the shared Length-style
  frame: topbar, bands, question types GROUPED BY CONTENT STATEMENT, fixed A4 pages in mm that ARE the print, measured packing, spare
  room shared out as working space, separate answer-key pagination with reasons, EN/AR/FA), `frame/grid.js` (the topic quiz's
  Cartesian plane, copied), `frame/rg-adapter.js`, `pages/<slug>.js` (each outcome's own types), `pages.json` (outcome, folder or
  file, bank, engines, subtitle). `python3 assemble.py <repo root> [slug…]` writes each page as one HTML file with every loaded script
  stamped `?v=`. `test.py <slug>` (Playwright, local server on :8765 from the repo root) = coverage (EXPECTED must cover every
  statement; Basic may leave out C-level content), every type generated N times (no empty/undefined/NaN, MC sane), 12 papers
  (2 levels × 3 languages × working on/off) with nothing past a page, no answers on student pages, no missing diagrams.
* **Where the questions come from:** pages on the new topic-quiz engine load THEIR QUIZ'S BANK (`online-quizzes/stage-4/topic-quiz/
  banks/*.js`; the frame defines `MMTQ.run` to capture it), so quiz and worksheet ask the same things — change a bank, both change.
  INT, FRC, EQU, ANG (older quizzes) are ES-module pages using the Revision Generator banks (`question-banks/{integers,fdp,equations,
  angles}`) through `rg-adapter.js` (prompt via its `renderMathText`, working → key reason). Whole-number/inequality types outside the
  outcome are left out. Every page adds PAPER-ONLY types (blue "paper" tag): draw distance–time graphs, draw lines/solve by graphing,
  draw shapes of a given area, draw views of cube stacks, draw column graphs/dot plots/stem-and-leaf/histograms (statistics engine
  `blank:true` on the paper, filled in the key), factor trees, show why index laws work, sketch triangles/quadrilaterals, irrational
  numbers, order f/d/%, fraction operations by type, × ÷ integers + the sign pattern, P(A)/P(not A), Pythagoras problems where the
  student draws the triangle.
* **Languages:** the frame translates only the OPENING INSTRUCTION, with `translatePrompt` from `assessment/exam-builder/utils/
  translation.js` (Jeff chose existing translations, nothing new). Maths is swapped for tokens first and put back after; a line is
  kept only if no English word is left, every maths token survives once and no stray punctuation — otherwise English only. Coverage is
  partial (RG-based pages translate far more prompts than quiz-bank pages). Page words (Worksheet, Answer key, Name, Date, Answer) are
  the Length creator's.
* **Pages (Stage 4):** new `number/indices/`, `ratios-rates/ratios-and-rates/`, `algebra/linear-relationships/`, `measurement-space/
  {area,volume,properties-of-geometrical-figures}/`, `statistics-probability/{data-classification-visualisation,data-analysis,
  probability}/`; REBUILT on the frame at the same URLs `number/computation-with-integers/`, `number/fractions-decimals-percentages.html`,
  `algebra/equations/`, `measurement-space/angle-relationships/`, `measurement-space/pythagoras-theorem/` (its old
  `pythagoras-engine.html` is now unused). Length and Algebraic Techniques stay bespoke (both cover every statement). Homepage: 9 new
  Worksheet Creator cards after Pythagoras (pill 41 → 50); the 5 rebuilt cards' text updated.
* Fixed in the Revision Generator: `equivalent-equations` could print the same option twice (choices now de-duplicated).
* **STAGE 3 (2026-11-27, all 21 outcomes).** `worksheet-creators/stage-3/<strand>/<slug>/` — number: `whole-numbers-integers`,
  `decimals`, `percentages`, `additive-relations`, `multiplying-dividing`, `number-sentences-patterns`, `fractions`,
  `fractions-of-quantities`; measurement-space: `position`, `length`, `angles`, `2d-shapes`, `area-rectangles`,
  `area-triangles-composite`, `3d-objects`, `volume-capacity`, `mass`, `time`; statistics-probability: `data-collecting-displaying`,
  `data-interpreting`, `chance`. (`multiplicative-strategies/` and the `.html` creators in stage-3/number are topical, not whole-topic.)
  * **Generated by `tools/whole-topic-worksheets/stage3.py`** — the ONE place that maps every Revision Generator Stage 3 bank type
    (`question-banks/stage-3/*`, plus Stage 4 `angles` vertically-opposite for MA3-GM-03) to an outcome, a syllabus PART and a
    content statement. It writes `pages/s3-*.js` and the `pages.json` entries; then `assemble.py` as usual. Edit stage3.py, not the
    s3 page files. One paper-only type: order lengths in mixed units (GM-02).
  * **Levels are the syllabus parts:** `CFG.levelNames` = Part A / Parts A and B (frame keeps the internal ids basic/expected). A
    level with no types is hidden, so Part B-only outcomes (RN-03, MR-02, RQF-02, 2DS-03) offer one level. Each statement shows a
    Part A/B badge (assemble passes `part` from contentStatements.js). test.py also fails if the Part A paper misses a Part A statement.
  * **English only:** translation.js has no Stage 3 phrase tables (almost nothing translated), so `CFG.noLanguage` hides the language
    choice on Stage 3 pages. Adding Stage 3 tables to translation.js and dropping that flag would bring AR/FA back.
  * Frame/adapter changes (all pages re-assembled and re-tested): a bank question with ONE diagram in a part shows it with the stem;
    multi-part questions get one labelled answer line per part (`q.partLabels`) instead of a dashed box; drawing questions
    (construct-*, draw-hands, draw-transformation, complete-symmetric, plot-point, design-generator) have no answer box; blank
    statistics axes print larger; a bank table too wide for half a page makes its card span the row (`tableWide`), and the probe now
    measures against the card's content edge with `minmax(0,1fr)` columns (a table used to widen the probe's column and hide the
    overflow); table cells break only between words; a page cut short by a tall next row now gives all its room to working space.
  * Wiring: 21 `MMT_WHOLE_TOPIC_WORKSHEETS` lines, a toolLinks row each (new keys MA3-RN-02, MA3-3DS-01, MA3-DATA-01, MA3-DATA-02),
    homepage "Stage 3 — whole topic" subhead with 21 cards (Worksheet pill 50 → 71).
* **Stage 5 (41 outcomes) is done** — `stage5.py`, levels Basic / Expected; see the 2026-11-28 entry above.
