# STAGE 2 WHOLE-TOPIC QUIZZES — ALL 20 OUTCOMES (YEARS 3–4), SETTABLE FROM THE TEACHER PLATFORM

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-28, latest): STAGE 2 WHOLE-TOPIC QUIZZES — ALL 20 OUTCOMES (YEARS 3–4), SETTABLE FROM THE TEACHER PLATFORM.**
`online-quizzes/stage-2/<number|measurement-space|statistics-probability>/<slug>.html` (thin shells on the shared engine
`online-quizzes/stage-4/topic-quiz/`), questions made in `online-quizzes/stage-2/topic-quiz/s2.js` + `s2-map.js` from the
Revision Generator's Stage 2 banks (`question-banks/stage-2/*`); each `banks/<slug>.js` imports only its own RG bank(s) with
`?v=` (Stage 5 pattern). toolIds `s2-<slug>-quiz`, tool `s2-<slug>-student-quiz`, masteryTopic `s2-<slug>`.
* **Outcome = the tag each RG question carries** (`s2-map.js` is BUILT from the banks: rows `[bank, type, part]`). Levels are
  the syllabus parts: **Part A** (usually Year 3) / **Parts A and B** (Year 4); RN-02 Decimals, 2DS-02 and 3DS-02 are Part B
  only. 220 on-screen types; 12 are paper-only (`paper()`: draw/shade/describe tasks); 3 quiz-only types (`NATIVE`: choose a
  survey question, plan a column graph, × ÷ fact families).
* **Design rules for 8–10-year-olds (keep them):** (1) every question has **Read aloud**, and for young banks it reads the
  choices too (`speakAll`; `q.speakOptions` for symbols); (2) **a word is never typed** — word answers are chosen from the
  bank's OWN wrong answers (`mcBank`, never from other questions), only numerals, times and simple fractions are typed;
  (3) options are stripped of their reasons (`trimOpt`: "Regular — all sides…" → "Regular"), the reason goes in the feedback;
  (4) answers in parts use labelled boxes (`multi`: Groups / In each group / Altogether; Yes/No pairs); (5) a chosen question
  never says "Write/List" (`REWORD`), hard words are swapped (`EASY`), "Why?/Explain." sentences dropped (`DROP2`);
  (6) **second go** (`bank.secondTry`): a wrong first answer gets one more try with a hint, the tried option struck out;
  only a first-go answer scores (`rec.fixed` = right on the second go, saved as not correct); not for Yes/No or 2-option
  questions; (7) default 10 questions (`bank.defaultCount`), bigger type and tap targets (`body.young`).
  Engine additions are all gated on `bank.young` / `bank.secondTry` / `bank.defaultCount`, so Stages 3–5 are unchanged.
* **s2.js is ASSEMBLED** (session scratch: head + s3.js's generic machinery copied + specs + tail). Fix a bug in s3.js's
  `auto`/`mc`/`numAns`… → port it. ~75 `spec()` entries turn paper wording into screen questions.
* Stage 2 was added to the syllabus files and Resources by Stage later the same day (see the entry above); the registry
  field **`topicName`** is only a fallback for a quiz with no toolLinks row. `BUILDER_QUIZZES` has the 20 rows. Homepage:
  "Stage 2 — whole topic" grid.
* Verified: Node harness (every type × 30–40: canonical answer accepted, a wrong answer rejected, no dead type, no constant
  answer, no chosen question saying "write", reading-load lint ≤ 34 words / ≤ 22 a sentence apart from lists), Playwright:
  every type of all 20 quizzes played at 1366 and 390 (0 fails), second-go rules (24 checks), save payload (fixed answers do
  not score, no typed answers), the Teacher Platform's own `obDescribe`/`obGenerate` driving all 20 builders, a task link, and
  Stage 3/4/5 regressions.
* Not done: Arabic/Farsi, a fluent check of the
  device voices (the Web Speech voice is the device's own).
