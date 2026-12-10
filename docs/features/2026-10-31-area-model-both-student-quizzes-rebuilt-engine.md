# AREA MODEL — BOTH STUDENT QUIZZES REBUILT on one engine

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-31, latest): AREA MODEL — BOTH STUDENT QUIZZES REBUILT on one engine.**
`online-quizzes/stage-4/measurement-space/area-model.html` (Multiplication, `AMQ.focus="area"`) and
`.../perimeter-area-rectangle.html` (Area & Perimeter, `focus="both"`) are thin shells; the engine is
`area-model-quiz/quiz.js` + `quiz.css` (bump their `?v=` in BOTH pages).
**Jeff's rule for this quiz: the card is ONE question and ONE answer space, nothing else** — no
prompt bar, no step headers, no instructions, no note under the board. One quiet line under Check
("→ Split the area model if it helps") turns into the feedback once marked. The live area model on
the right is an OPTIONAL helper: students may split it (click a ruler, drag, drag off the end) and
jot each piece's product in dashed boxes over the pieces (`#jots`, `it.scratch`) — never required,
never marked. A wrong answer on an unsplit rectangle splits the model by place value to show the
working. The Area & Perimeter page has an Area / Perimeter switch in the board's head (hidden on
missing-number questions). Only the FIRST check scores; Check again lets them fix it; empty check
is free; Next on an unanswered question = wrong. Board height set by `fitBoard()` (no page scroll at
1366x768). types[]: `area / backwards / composite / perimeter / reasoning` as `key:right/total` +
`level:x` (a step can count to two skills via `cats`). toolIds, achievementToolNames and
masteryTopics UNCHANGED. Test surface `window.__AMQ__`.
