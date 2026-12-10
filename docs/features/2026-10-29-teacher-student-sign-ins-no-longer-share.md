# TEACHER AND STUDENT SIGN-INS NO LONGER SHARE ONE SESSION

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-29. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-29, evening): TEACHER AND STUDENT SIGN-INS NO LONGER SHARE ONE SESSION.**
Bug: Manage Tasks said "Could not load online tasks: Missing or insufficient permissions".
Cause: every page used Firebase's DEFAULT app, and Firebase keeps ONE signed-in user per app
name per browser, shared by all tabs. Signing in as a student anywhere (student portal, any quiz)
silently turned an open Teacher Platform tab into that student; what was on screen stayed, the
next read was refused. Fix in `portal/shared/codeExchangeClient.js`: `initPortal(side)` uses a
NAMED app per side — `"mmt-teacher"` (teacher portal + MMT Screen cloud save) and
`"mmt-student"` (student portal) — with its own cached profile key
(`mmt-portal-session-teacher` / `-student`). Side = the argument, else inferred from the path
(`/portal/teacher`, `/mmt-screen` → teacher; `/portal/student` → student; anything else keeps
the default app). Quizzes keep the default app. The admin console already used in-memory auth.
Imports are now `codeExchangeClient.js?v=<md5>` in the two portals and cloudSync.js — the
student portal imports it TWICE and both URLs must match exactly or it loads two copies.
One-off cost: a teacher signed in to MMT Screen's Save has to sign in there once more.
