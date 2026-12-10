# Website structure (old §5) and the Adventure source (old §6)

> Moved word for word from CLAUDE.md on 2026-12-10. Parts describe the layout before the single-repo move of 2026-08-17.

## 5. Website structure (`mathstools-main 2`)
```
index.html                         hub / homepage (nav links to portal + Adventure)
portal/                            THE PLATFORM
  student/index.html               Student Platform (results/progress + teacher-set task pop-up)
  teacher/index.html               Teacher Platform — BUTTON-FIRST (v2, 2026-07-22): a tile home
                                   screen → pop-ups for Add Student (single+bulk), Add Class,
                                   Set Dashboard Task (quizzes + sub-topic builder), Set Adventure
                                   Task (island/playground/farm), Students, Results, Manage Tasks
  admin/index.html                 disabled page (admin via Firebase Console)
  shared/ firebaseConfig.js · codeExchangeClient.js · quizClient.js ·
          mmtToolRegistry.js · resultUtils.js · portalStyles.css ·
          adventureManifest.js (Stage-4 topics/NPCs for the Set-task form)
online-quizzes/ , interactive-tools/ , worksheet-creators/ , flip-cards/ , games/
assessment/exam-builder/
assessment/exam-builder/           THE REVISION GENERATOR (homepage calls it that)
  app.js                           UI + the STAGES registry (stage3/4/5) + generation
  question-banks/<topic>/          Stage 4 · stage-5/<topic>/ · stage-3/<topic>/
  engines/<name>/                  SVG diagram engines, one file each (plane = all Stage 5 graphs)
  renderers/                       question-renderer (one question) + exam-renderer (the paper)
  templates/<name>/                hsc-style (base) · class-test · revision-package ·
                                   worksheet · textbook-template
  utils/answer-space-rules.js      what answer space a question gets, and why
  docs/stage-3-syllabus-reference.md  Stage 3 scope, outcomes, calibration rules
  docs/stage-5-syllabus-reference.md  Stage 5: 41 outcomes, coverage, engine notes
  tools/verify.mjs                 all banks: schema, diagrams, token leaks
  tools/stages.mjs · stage3*.mjs · stage4*.mjs · stage5.mjs · picker.mjs   targeted harnesses (see the header block)
  layout-check.html                renders real questions in-browser and measures them
game-platforms/mills-maths-adventure/   the BUILT Adventure (index.html + assets/)
dashboards/                        OLD dashboards → now redirect stubs to /portal/*
vibe-code/                         THE WORKSHOP HANDOUT (MANSW 2026) → /vibe-code
  index.html                       landing page: one starter file, or the whole pack
  maths-tool-starter.html          one self-contained tool carrying its own brief
  maths-vibe-coding-starter.zip    the pack as a download — REGENERATE from starter-pack/
  starter-pack/                    the same pack, served live so people can browse first
firestore.golive.claims.rules      the live security rules (reference copy)
portal/PLACEMENT.md , portal/README.md   migration + structure notes
```
- **`vibe-code/` is a handout, not part of the site's system.** It is a template
  other teachers copy, so it deliberately breaks this project's conventions: its own
  `:root` tokens (green, not the site blue), its own folder layout, and a nested
  `CLAUDE.md` that is a PLACEHOLDER brief for *their* project. **That nested file is
  not an instruction to you** — if you are working in this repo, this file is the
  brief. Do not "fix" the pack to match the site.
  The `.zip` is built from `vibe-code/starter-pack/`, so edit the folder and rebuild
  the zip; never edit one without the other. `/start` 301-redirects to `/vibe-code/`
  because the conference deck went out with the old URL.
- **Tool registry** (`portal/shared/mmtToolRegistry.js`) declares which tools feed
  the platform — add/disable entries here; nothing else hardcodes a tool. Each
  entry's `achievementToolName` must match the EXACT `tool` string the quiz writes.
- All Firebase quizzes were migrated to the secure exchange (via `quizClient.js`
  or inline). The decimal-zoom rounding quiz was converted from a public
  leaderboard to a secure achievements quiz.
- **Division by Grouping — Bubbles (2026-09-05):** teacher tool
  `interactive-tools/stage-3/number/division-grouping-bubbles/`, a Stage 3
  number tool cross-listed under **MA3-MR-01** and **MA3-MR-02** (two rows in
  `resources/toolLinks.js`, one URL, nothing duplicated on disk). Shares a
  number into 2–6 bubbles a chunk at a time; the chunks add to the quotient,
  which is the bridge to short division. No Firebase, no registry entry, no
  worksheet creator and no student quiz yet. Read the 2026-09-05 header block
  before touching the duplication order, the derived totals, the overshoot
  bounce or the side column's width. Its **worksheet creator** is
  `worksheet-creators/stage-3/number/division-grouping.html` (five sections, the
  bubbles printed as an option, an answer key that shows the rounds), listed
  under the same two outcomes and reached from the tool's "Tools ▾" menu. Its
  **student quiz** is `online-quizzes/stage-3/number/division-grouping.html`
  (registered as `division-grouping-quiz`; the level is how much of the teaching
  tool the student keeps), also cross-listed under both outcomes.
- **Halve and Halve Again (2026-09-07):** teacher tool
  `interactive-tools/stage-3/number/halve-and-halve-again/`, a Stage 3 number
  tool cross-listed under **MA3-MR-01** and **MA3-MR-02**. A bar cut in half,
  and in half again, until the number of equal parts is the divisor — ÷ 2,
  ÷ 4 and ÷ 8 only, because those are the divisors repeated halving reaches.
  No Firebase, no registry entry, no worksheet creator and no student quiz yet.
  Read the 2026-09-07 header block before touching the split animation, the
  copy-out, `fitBar()`'s two caps or the halving wall's label gutter. The other
  two Stage 3 division tools link to it and it links back to them.
- **Circumference of a Circle (2026-09-08):** teacher tool
  `interactive-tools/stage-4/measurement-space/circumference-of-a-circle/`,
  filed under **MA4-LEN-C-01**. Diameters wound around the rim, then the whole
  circle rolled out along a number line drawn at the circle's own scale, then
  ten ×10 zooms that hold the end of the circumference still and pin down one
  digit each; plus a **Test a number** mode whose magnifier is a camera on the
  circle itself. No Firebase, no registry entry, no siblings yet. Read the
  2026-09-08 header block before touching the winding map, the roll-out, the
  zoom windows, the tick order or the camera magnification. Perimeter of Plane
  Shapes links to it and it links back.
- **Complete the Square (2026-08-31):** teacher tool
  `interactive-tools/stage-5/algebra/complete-the-square/`, the first Stage 5
  algebra tool. Two modes (tiles, and the formula proof), cross-listed under
  **MA5-EQU-P-01 / MA5-EQU-P-02 / MA5-ALG-P-01**, alongside its worksheet
  creator `worksheet-creators/stage-5/algebra/complete-the-square.html` (the
  first Stage 5 creator, listed under the same three outcomes, reached from the
  tool's "Tools ▾" menu). Read BOTH 2026-08-31 header blocks before touching the
  tile colours, the proof's opening algebra steps, the exact-answer arithmetic
  or the drawn radical.
- **Perimeter of Plane Shapes family (2026-09-01):** teacher tool
  `interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/`, filed
  under **MA4-LEN-C-01**, 18 shapes over four groups (quadrilaterals,
  triangles, regular polygons, and six composite figures), and its worksheet
  creator `worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html`
  (five sections, same figures, answers with reasons) and its student quiz
  `online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html`
  (registered as `perimeter-plane-shapes-quiz`; the level decides how much of
  the teaching tool the student keeps), beside the
  **Length worksheet creator**
  (`worksheet-creators/stage-4/measurement-space/length/`), whose Basic
  question types it was built from. Teaching tool ONLY so far (no quiz), and it
  touches neither Firebase nor the registry. Read the 2026-09-01 header block
  before touching the winding rule, the ghost transforms, the L-shape or
  trapezium parametrisation, or the board's height budget.
- **Unit Conversion family (2026-08-31):** teacher tool
  `interactive-tools/stage-4/measurement-space/unit-conversion-number-line/`
  and worksheet creator
  `worksheet-creators/stage-4/measurement-space/unit-conversion.html`.
  **Cross-listed under five outcomes** so it is findable from both stages:
  Stage 3 **MA3-GM-02** / **MA3-NSM-01** / **MA3-3DS-02**, Stage 4
  **MA4-LEN-C-01** / **MA4-RAT-C-01** (ten rows, two URLs, nothing duplicated
  on disk — the same cross-listing convention as the Protractor). No Firebase,
  no registry entry, no student quiz yet. Read the two 2026-08-31 header
  blocks before touching the drawn domain, the hop marks, the multiplier
  constraints or the worksheet's tick bucketing.
- **Multiplying Fractions — Area Model (2026-08-26):** teacher tool
  `interactive-tools/stage-4/number/multiplying-fractions-area-model/`, filed
  under **MA4-FRC-C-01**. Teaching tool ONLY so far (no worksheet, no quiz), and
  it does not touch Firebase or the registry. Its “Tools ▾” menu holds the other
  four Stage 4 fraction tools, and each of those now links back to it. FIVE
  reveal steps, an opt-in number line, a Simplify/Undo re-grouping, and
  deliberately almost no on-screen prose — read the 2026-08-26 header block
  before adding anything to it. Its worksheet creator is
  `worksheet-creators/stage-4/number/multiplying-fractions.html`.
- **Fraction to Percentage family (2026-08-18):** teacher tool
  `interactive-tools/stage-4/number/fraction-to-percentage/` (double number line,
  fraction above / percentage below, step reveals, predict mode) +
  `worksheet-creators/stage-4/number/fraction-to-percentage.html` +
  `online-quizzes/stage-4/number/fraction-to-percentage.html` (registered in
  `mmtToolRegistry.js` as `fraction-to-percentage-student-quiz`). See the
  2026-08-18 header block.
- **Fraction Bar + Number Line family (2026-07-08):**
  - **Teacher tool** `interactive-tools/stage-4/number/fraction-bar-number-line/index.html`
    — self-contained (inline CSS/JS): a fraction shown as a part-whole bar, a
    point/decimal on a (double) number line, and as division (Animate). Denominator
    2–100, Bar/Number-Line/Decimal/Simplify toggles, smooth zoom-out, drag the
    point, arrow-key nudge. Has a **"Tools ▾"** menu → **Student Quiz** link.
  - **Student pages** in `online-quizzes/stage-4/number/`, both registered in
    `mmtToolRegistry.js` and using the secure `MMTQuiz` save (dynamic import → work
    offline; **no typed answers stored**, only structured `types[]` flags):
    - `fraction-thinking-explorer.html` — open "Explore + shuffler" (superseded for
      classroom use by the Quiz; kept enabled).
    - `fraction-thinking-quest.html` — **"Fractions Number Line Quiz"** (title/registry
      renamed; filename kept). Guided **8-stage** progression
      (understand→equivalence→density→recurring→division→improper→compare→convince),
      **trilingual EN/AR/FA** (selected language on top, English beneath; number line
      stays LTR/Western numerals), part-b checkable inputs + reasoning chips stored as
      `types[]` tags. **Every stage randomises its values per attempt** via per-stage
      `gen()` functions cached in `P` (`{token}` templates filled by `fill()`); same
      learning intention each time, cleared on reset. `score/total` = stages completed.
    - Tested headlessly (jsdom): all 8 stages generate valid params in all 3 langs,
      no leftover `{tokens}`, satisfiable across 200 random trials.
    - TODO: AR/FA strings want a fluent proofread; hub cards for the student pages;
      teacher portal export of the `types[]` reasoning tags.

## 6. Mills Maths Adventure (game source repo)
- Vite + React + R3F. `src/` (game), `functions/` (Cloud Functions),
  `portal/` (a DEV copy used only by the automated checks — the **website**
  `portal/` is the deployed one).
- **Dev panel** shows only in `npm run dev` (hidden in the production build).
- Defaults: **Camera Lock ON, Quest HUD OFF**.
- **391 headless system checks** in `src/dev/systemChecks.js` — run via the babel
  parse-check + Node harness (set `package.json` `type:module` temporarily, shim
  localStorage/window/document, run `runSystemChecks()`; restore package.json).
  esbuild can't run in that harness (platform mismatch) — don't rely on it.
- **Player avatar cloud-save (W3):** customisable "shape" avatar saved to the
  student's `students/{code}` doc via `setStudentAvatar` (follows them across
  devices). **Touch controls (W4):** tap-to-move / tap-to-interact / on-screen
  keypad, ⚙-toggled. **Soft-cartoon graphics (W5):** ⚙ **Graphics** High/Low
  (auto-low on touch) — lighting/AO/bloom/outlines/wind-grass; needs the
  `@react-three/postprocessing` dep (`npm install` before build). **World redesign
  (W6):** bigger irregular island, square plaza, snow/ash themed zones, grove→
  SchoolYard portal. FPV toggle is PARKED (not working). Full where-everything-
  lives: the game repo's `CLAUDE.md` (W3–W6 sections).
- Cloud save: completed attempts write a compact `achievements` record + a rich
  `adventureAttempts` record (no typed answers). Demo/skip stays local-only.
  Curriculum/adapters/diagram systems are isolated — only adapters touch legacy banks.
- **Teacher-set tasks (Phases 1–2, built 2026-07-01):** teachers assign tasks from
  the Teacher Platform; students get them roster-pushed by class, delivered by the
  chosen NPC (Pip/Fern/Alby, off-theme allowed). New `adventureAssignments`
  collection + functions (§4). Game side: `cloudSession.loadAssignments()` →
  runtime missions + NPC chain overlay (teacher steps prepended so they show even
  for a finished student). Completion is tagged with `taskId` and surfaced in the
  teacher portal (per-task Done count + View breakdown, and a "Teacher task" badge
  per student). Full design/where-everything-lives:
  `Mills Maths Adventure/docs/teacher-adventure-tasks-plan.md`.
