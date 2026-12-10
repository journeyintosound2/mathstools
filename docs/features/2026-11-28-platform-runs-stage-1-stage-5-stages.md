# THE PLATFORM NOW RUNS STAGE 1 TO STAGE 5 — STAGES 1 AND 2 ON RESOURCES BY STAGE + STAGE 1 WHOLE-TOPIC QUIZZES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28, evening): THE PLATFORM NOW RUNS STAGE 1 TO STAGE 5 — STAGES 1 AND 2 ON RESOURCES BY STAGE + STAGE 1 WHOLE-TOPIC QUIZZES.**
* **Syllabus data (NESA, not paraphrase).** Outcome codes/statements from the NESA outcomes page; content statements word for
  word from NESA's *Record of learning and achievement using syllabus content* for Stage 1 and Stage 2 (Feb 2024) — the same
  source as Stages 3–5. `resourcesManifest.js` gained `stage1` (9 topics, 16 outcomes) and `stage2` (10 topics, 20 outcomes),
  each A/B focus-area pair collated into one topic as in Stage 3; `contentStatements.js` gained 57 + 63 statements with
  `part` A/B and NESA's sub-heading as `group`. A statement is filed under the outcome it serves (Position → GM-01, Length →
  GM-02, …); two Data statements that name both outcomes' work are listed under BOTH Data outcomes. Stage 1 has no fractions
  outcome: halves, quarters and eighths are MA1-GM-03.
* **Resources by Stage** (`resources/index.html`): five tabs (Stage 1 … Stage 5; `STAGES`, deep links `#stage1`,
  `#MA2-MR-01/area-model`), Core/Path pills hidden for Stages 1–3, tabs wrap under 980px. `toolLinks.js` has a "Student quiz"
  row for every MA1/MA2 outcome (`ideas` = all its statements) and **cross-lists existing tools DOWN to Stage 2** with their
  own ideas: ×10 place value family and the Nasty Game (MA2-RN-01), Addition by Compensation and Constant Difference
  (MA2-AR-01), Times Table Chart, its poster, the Area Model family and Closest to 100 (MA2-MR-01), Fraction Bar + Number
  Line (MA2-PF-01). `toolFamilies.js` lists the 36 new whole-topic quizzes. The teacher's task picker now files Stage 1 and 2
  quizzes under their syllabus topics (the registry `topicName` fallback is no longer reached, but left in).
* **Stage 1 quizzes: 16 outcomes**, `online-quizzes/stage-1/<strand>/<slug>.html`, questions from
  `online-quizzes/stage-1/topic-quiz/s1.js` + `s1-map.js` (BUILT from the RG Stage 1 banks' outcome tags; three capacity
  types tagged 3DS-01 by the bank are moved to 3DS-02). toolIds `s1-<slug>-quiz`. Levels Part A (usually Year 1) /
  Parts A and B (Year 2). 181 on-screen types, 3 paper-only (colour/draw). s1.js is ASSEMBLED like s2.js (same shared
  young-reader helpers; Stage 1 specs + `natural()` option order A–D / Yes–No).
* **Design for 6–8-year-olds (engine flags, all off for other stages):** `autoRead` — each new question is read out by
  itself (switch "Auto read: on/off", remembered in `mmtq-autoread`); `numPad` — big 0–9 pad under every whole-number box,
  device keyboard kept away on touch screens (`inputmode="none"`), in a multi-box question the pad types into the box that
  was tapped; `stars` — a ★ per first-go correct answer instead of "n correct"; plus Stage 2's `secondTry`, chosen word
  answers and larger type (`body.year12`). Anything the bank offers choices for and asks as "Which / Is / Can / About how…"
  is chosen, even when the answer is a number.
* Verified: Node harness for Stage 1 (every type × 30: answer accepted, wrong answer rejected, ≤ 25 words and ≤ 14 a
  sentence), every type of all 16 quizzes played at 1366 and 390, the number pad / auto read / stars checks, Resources by
  Stage (5 tabs, counts, 120 statements, 36 quiz bands, deep link, search, 390), the teacher builder for all 36 Stage 1–2
  quizzes placed under their syllabus topics, and Stage 3/4/5 regressions.
* Not done: Early Stage 1; worksheets for Stages 1–2; Arabic/Farsi.
