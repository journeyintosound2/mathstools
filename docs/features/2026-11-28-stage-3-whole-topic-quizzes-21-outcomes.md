# STAGE 3 WHOLE-TOPIC QUIZZES — ALL 21 OUTCOMES, SETTABLE FROM THE TEACHER PLATFORM

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28, latest): STAGE 3 WHOLE-TOPIC QUIZZES — ALL 21 OUTCOMES, SETTABLE FROM THE TEACHER PLATFORM.**
`online-quizzes/stage-3/<number|measurement-space|statistics-probability>/<slug>.html` (same slugs as the Stage 3 whole-topic
worksheets: whole-numbers-integers, decimals, percentages, additive-relations, multiplying-dividing, number-sentences-patterns,
fractions, fractions-of-quantities, position, length, angles, 2d-shapes, area-rectangles, area-triangles-composite, 3d-objects,
volume-capacity, mass, time, data-collecting-displaying, data-interpreting, chance). They run on the SAME engine as the Stage 4
whole-topic quizzes (`online-quizzes/stage-4/topic-quiz/` core.js, engine.js, start screen, builder, marking, save) — the shells load
it from `../../stage-4/topic-quiz/`.
* **The questions:** `online-quizzes/stage-3/topic-quiz/s3.js` (ES module) turns the Revision Generator's Stage 3 banks
  (`assessment/exam-builder/question-banks/stage-3/*`, + Stage 4 `angles` vertically-opposite) into ONE-question, ONE-answer quiz
  items. `banks/<slug>.js` is two lines: `MMTQ.run(stage3Bank("MA3-…", {related}))`. Its `OUTCOMES` table is the worksheets' map
  (`tools/whole-topic-worksheets/stage3.py`): `[bank, type, part, statement]` per type — keep the two in step.
  - `auto()` reads the RG answer string: number + unit (unit printed after the box, $ before it), fraction token, h:mm (am/pm),
    "x h y min", "(a, b)", or words → multiple choice from `mcDistractors` or sibling answers (`pool()`, 90 samples cached).
  - `SPEC[bank][type]` where that is not enough: reword the prompt (open number lines ask "53 − 35 = ?"), pick one sub-part
    (faces/edges/vertices), MC from the prompt's own options (choose a unit), ORDER items (`mode:"order"`), click a NUMBER LINE
    (`mode:"nline"`; integers between ticks snap to 1 with ±1 tolerance), plot on a grid, `pair` (3 × 8), `rem` (17 r 1),
    `text` (grid reference). A spec returning null = try another question.
  - `PAPER_ONLY`: types that only work on paper (draw, construct, multi-part) are left to the worksheets. `NATIVE` quiz-only types
    fill their statements: `mr-word-problems` (MR-01 B), `gm-points-and-squares` (GM-01 A), `gm-order-lengths` (GM-02 B).
    **Every content statement of every outcome is asked**, and the Part A level covers every Part A statement (checked).
  - **Levels are the syllabus parts**, keys `a` / `ab` / `b`, names "Part A" / "Parts A and B" / "Part B". An outcome with only one
    part gets one level (Decimals, Area of Rectangles, Collecting Data = Part A; Percentages, Number Sentences, Fractions of
    Quantities, Composite Area = Part B). `bank.readAloud:true` = a Read aloud button on every question (en-AU voice, fractions as words).
  - Diagrams are the RG engines (the shell loads the ones its outcome uses, `?v=`), drawn at `DSCALE[engine]`.
* **Engine additions (all Stage 4 pages re-versioned; their suites re-run clean):** levels come from `bank.levels` (any keys);
  types may carry `levels:[…]`; modes `order`, `nline` (with `snap`/`tol`), `time`, `dur`, `pair`, `rem`, `text` (core.js has their
  checkers, `clean()` reads ½ ¼ ¾…); read aloud; diagram captions under the picture; a **wide layout** (`.wideDiag`): a long, flat
  picture (aspect > 2.6, a number line, a bar model, a time line) goes ACROSS the card between the question and the answer box — this
  also applies to Stage 4 (ratio bars, letter tiles, divided bars). Start screen: one level → one wide card.
* **RG fix:** mass-time `time-units` printed "4 weeks and 3 3 days" (plural() already adds the number).
* **Wiring:** 21 registry entries `s3-<slug>-quiz` (writes `tool: "s3-<slug>-student-quiz"`, masteryTopic `s3-…`, stage "Stage 3");
  21 `BUILDER_QUIZZES` rows with `builderUrl` (`?builder=1`); `customDetail` names levels via `LEVEL_LABEL`; toolLinks: a
  "Student quiz" row FIRST under each MA3 outcome, tagged "whole topic", `ideas` = every statement; `MMT_WHOLE_TOPIC_QUIZZES`
  Stage 3 block (yellow band on Resources by Stage); homepage "Stage 3 — whole topic" quiz subhead with 21 cards (pill 48 → 69).
  Student portal + quizInsights: `LEVEL_ORDER` gained part a / part b / parts a and b, and `levelKeyOf` maps a/ab/b to those
  (`LEVEL_ALIAS`) so a task link's `?level=a` matches a record saved as "Part A". `?v=` chain bumped: registry → resultUtils →
  quizInsights → analytics → teacher/student; toolLinks + toolFamilies in resources/index.html and the teacher portal.
* **Verified:** Node harness (every type × 40: own answer accepted by its own checker, a wrong one refused, MC options distinct with
  one right, no undefined/NaN/leftover tokens; 0 fails); Playwright played every type of every level of all 21 quizzes through the
  real UI (typing, clicking choices, ordering tiles, clicking the number line), every diagram drawn, no sideways scroll; the save
  payload (tool, level "Part A", levelKey, types[] with labels, `assignmentId`, no typed answers); an assignment link; the Teacher
  Platform's OWN `buildCatalogue` (all 21 filed under their Stage 3 topic as overview cards) and `obDescribe`/`obGenerate` driving
  every builder at every level (links match the choices). Stage 4: t.mjs 65 checks, sweep 9,540 questions, 0 fails.
* **Not done:** Arabic/Farsi (Stage 3 has no translation tables); `s3.js` imports the RG banks unversioned (a bank change reaches a
  returning browser one visit late).
