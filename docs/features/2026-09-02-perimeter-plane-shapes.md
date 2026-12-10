# PERIMETER OF PLANE SHAPES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-02. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-02, session — being pushed): PERIMETER OF PLANE SHAPES —
STUDENT QUIZ.** `online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html`,
the third page of the family and the one the tool's "Tools ▾" menu finally
points at in full (both rows are now live). Registered in
`portal/shared/mmtToolRegistry.js` as `perimeter-plane-shapes-quiz`, writing
`tool: "perimeter-plane-shapes-student-quiz"`, so a teacher can set it from
the dashboard.

* **THE LEVEL IS HOW MUCH OF THE TOOL THE STUDENT KEEPS.** That is the whole
  design and it is a teacher decision (2026-09-02), not an accident of
  difficulty. **Sweet** hands over the teaching tool entire: click a `?` and
  the side flies across, trace the perimeter and the number sentence builds
  term by term. **Mild** is the same tool with a wider bank and NO number
  sentence. **Medium** takes the clicking away — the figure is to be READ —
  and the trace becomes a plain blue line. **Spicy** is the worksheet's spicy
  bank (staircases, combs, decimals), read-only, half missing sides.
* **THE TOTAL IS NEVER ON THE SCREEN.** The engine's `paintTotal` and
  `paintFormula` are replaced with empty functions and `paintExpression`
  stops at "= ?", because the tool's running total IS this page's answer.
  A headless check re-derives every perimeter and fails if that number can
  be found in the visible text before the student has answered — a perimeter
  is always longer than any one side, so it can never be a label by
  coincidence.
* **"Reveal all sides" IS GONE ON PURPOSE.** Sweet and Mild students click
  each side themselves; there is no button that does it for them.
* **SWEET IS WHOLE NUMBERS AND NO COMPOSITES** (teacher decision 2026-09-02):
  the worksheet's Medium bank with L, T and the cross taken out, scale fixed
  at 1. The cross went with the other two because it is a harder composite
  than either.
* **ENTER MARKS, THEN MOVES ON — AND THE BOX MUST STAY FOCUSABLE.** A
  `disabled` input drops focus and stops firing `keydown`, so the second
  Enter went nowhere. It is `readOnly` and refocused instead.
* **THE WORKING PAD IS ON AT EVERY LEVEL.** It is not a difficulty setting,
  it is the workbench — see the 2026-09-02 working-pad block.
* **THE ENGINE IS THE TEACHING TOOL'S, COPIED.** Everything above the quiz
  layer is lifted from `interactive-tools/.../perimeter-plane-shapes/` so a
  figure behaves identically in class and in the quiz. Only FOUR things were
  patched: `chooseKey` reads the level's pool, `resetWalk` drops the predict
  row and the side editor, and both the walk's stop-at-a-missing-side rule
  and the click target now ask `QUIZ.stopAtMissing()` / `QUIZ.canAnimate()`.
  Fix a shape in one place and port it to all three files.
* **TWO SIDES TO FIND IS THE MOST ANY FIGURE ASKS.** A regular pentagon can
  legitimately carry one number and four tick marks, but four clicks to
  start a question is a chore, not a lesson. A third of figures come fully
  labelled so students cannot answer by reflex.
* **A MISSING-SIDE QUESTION SHOWS EXACTLY ONE `?`.** Otherwise it has no
  single answer. The sides a derivation reads from are always labelled, so
  re-knowing the others can never strand the one that is kept; a check
  asserts both.
* **ONLY THE FIRST ATTEMPT SCORES.** A wrong answer goes red and stays
  editable so the student finishes the thinking, but the dashboard number
  means what it says. Once a question is settled every side is revealed, so
  they can see where it went wrong.
* **Verified** through Playwright: 77 checks — every level's bank re-derived
  from its own geometry, the pools obeyed, what each level lets the student
  hold (clickable sides, the number sentence, whether the trace stops at a
  `?`), the answer never on screen, marking and the score, the certificate
  and the exact save payload, the fit at 1366x768, and zero label collisions
  over 24 generated papers. Harness: `check.mjs` in the session scratch.
