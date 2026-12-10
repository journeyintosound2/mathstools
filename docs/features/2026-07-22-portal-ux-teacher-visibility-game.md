# portal UX + teacher-visibility + game

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-07-22. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-07-22, session — deployed): portal UX + teacher-visibility + game
compass.** (1) **Login readiness on both portals** (`portal/teacher/` +
`portal/student/`): the Sign in button starts disabled ("Connecting…" + spinner)
until the page scripts/Firebase SDK load, a progress bar runs through BOTH
sign-in AND the dashboard data load (no more mid-load flip back to a clickable
"Sign in"), and a 12s safety net prevents a lockout. (2) **Portal→game sign-in:**
the student dashboard "Play" link now carries `?code=` so the game auto-signs-in
(game side rebuilt). (3) **Results & Analytics Topic column** shows the actual
challenge/mission name for Adventure rows (e.g. "The Round-Up") instead of a
generic label — display-side, so existing rows are fixed too. (4) **Teacher
dashboard Refresh button** reloads results/completions and updates an open
Results / Manage Tasks view in place. (5) **Farm progress now reaches the
teacher:** the game uploads any farm set finished while signed in, and back-fills
locally-earned farm trophies on sign-in (see the game repo CLAUDE.md). (6)
**Task navigation compass** in the Adventure — a top-of-screen arrow to the next
teacher task (see the game repo CLAUDE.md). Deployed via commits `8fae9af` /
`9df6990` / `bae6a94`.
