# Teacher Platform v2: button-first, saved classes, dashboard tasks, Fraction Farm tasks

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-07-22. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (built 2026-07-22, TEACHER PLATFORM v2 — being deployed):** the Teacher
Platform (`portal/teacher/index.html`) was redesigned **button-first** (a home
screen of tiles; every action opens a pop-up window). New capabilities, all
keeping the secure server-authed model:
- **Add Student** now supports **bulk** (paste one "First Surname" per line).
- **Saved classes** — new callables `createClass` / `setClassActive` + a
  `classes` collection (a teacher reads only their own). Classes now persist
  (even empty) instead of being derived from students.
- **Set Dashboard Task** — assign online quizzes to a class with a due date via
  new callables `createDashboardTask` / `updateDashboardTask` /
  `setDashboardTaskActive` + a `dashboardAssignments` collection. The **student
  portal** shows a **task pop-up** on login (+ a "Tasks set by your teacher"
  section). A task can be a **whole quiz** OR a **custom sub-topic subset**: the
  portal opens a quiz's existing "Create student quiz link" builder in a pop-up
  and reads the generated link back (same-origin), storing it site-relative.
  Only the 4 quizzes with a builder support subsets (integers, angles, fdp,
  algebraic-techniques).
- **Set Adventure Task** — reworked into locations (Number Island / Retrieval
  Practice Playground / **Fraction Farm**). Farm challenges are now assignable
  (see below). Number Island wording shows Pip = Addition & Subtraction facts,
  Alby = Multiplication facts, Fern = Division facts (portal display only).
- **Fraction Farm Adventure tasks** — a farm task = an `adventureAssignments`
  doc with `location:"farm"` + `challengeId` (the game reads it, shows an
  in-world objective, and writes a cloud completion tagged with the task id).
  Needs the game built + pushed. Full game side: the game repo's CLAUDE.md
  (DONE 2026-07-22 — Fraction Farm teacher tasks).
- **Rules:** the live rules now include `adventureAssignments`,
  `dashboardAssignments` AND `classes` blocks (an earlier go-live copy was
  missing `adventureAssignments` — restored). `firestore.golive.claims.rules`
  in the website repo matches the live rules.
