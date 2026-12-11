**FIX (2026-12-11): CLOSEST TO 100 — BLANK WHITE SCREEN AT THE END OF A TWO-PLAYER GAME.** `games/closest-to-100.html`, same URL.

**Report:** some students got a full-window white rounded sheet with one 😊 and the page dimmed behind it when a game finished.

**Cause:** the 3D dice faces use the class `.face` (`position:absolute; inset:0`, white gradient, 3D transforms). The final podium (Pass and Play and online games only; single player has no podium) reused the same class name for its 😊 / 😢 emoji. With no positioned ancestor inside the modal, `.face` resolved against the fixed `.modal-backdrop`, so each emoji grew to the full viewport (measured 1470×730 at 1470×730).

**Fix:** the podium emoji now use `.podium-face` (CSS: the two `.podium-player … .face` rules; JS: the two `<div class="face">` in `finalPodiumHTML()`). Dice code (`buildCube`, `.die3d`) is unchanged and still owns `.face`.

**Rule for next time:** dice classes (`.face`, `.pip`) belong to the roll card only. Do not reuse them for anything else on this page.

**Verified:** a full Pass and Play game played headlessly (Playwright, 1470×730) before and after. Before: both podium emoji `position:absolute`, 1470×730. After: podium renders, no emoji elements stretch, no page errors. Draw podium uses the same renamed class (not separately played).

**Cached copies:** players with the old page cached keep the bug until their service worker updates (`precache-manifest.js` version bumped to `7488afb119` by `node tools/build-pwa.mjs`); a refresh fixes it.
