# Roll-over tests (2026-12-03)

Design: project doc `claude/rollover-design.md`. Code: `game-platforms/mills-maths-adventure-source/functions/rollover.js`
(+ `rolloverCore.js`, and the resolver in `exchangeStudentCode`), `portal/shared/rollover.js`, the Teacher and Student Platforms.

1. **Functions** (real index.js + rollover.js on an in-memory Firestore, `mockAdmin.js`):
   `node tools/rollover-tests/functions.test.js` from the repo root (84 checks).
2. **End to end** (both portals in Chrome, the REAL functions behind a local server, stand-in Firebase
   browser modules in `stubs/`): from the repo root
   `FN=$PWD/game-platforms/mills-maths-adventure-source/functions SITE=$PWD node tools/rollover-tests/server.js &`
   then `python3 tools/rollover-tests/test_ui.py` (43 checks; needs Playwright + Chrome; screenshots in `shots/`).
   The stubs don't enforce Firestore rules; the functions do their own checks.
