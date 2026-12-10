# NUMBER SUM CHAIN UPGRADE

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-19. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-19, session — being pushed): NUMBER SUM CHAIN UPGRADE.**
`interactive-tools/stage-5/measurement-space/square-sum-chain/` (MA5-NET-P-01), now
also a homepage Interactive card (pill 34 -> 35). Notes: project doc `claude/number-sum-chain.md`.
* **How-to-play pop-up on load** (`?intro=0` skips, round ? button reopens). Its demo uses
  numbers ABOVE 25 (30+34, 30+35, 34·30·51) on purpose: with 1–15, 14 of the 15 square
  pairs are links in the unique answer (1+3 is the odd one out), so ANY in-range example
  hands over a start. Keep demo numbers above the picker's max.
* **N picker 15–25** (`state.n` in the room doc — no rules change, `state` is an open map).
  Chains exist for 15/16/17 (one each), 23 (three), 25 (ten); none for 18–22 and 24.
* **DOM-free engine `<script id="sscEngine">`, `var SSC`**: `graph`, `solutions`, `deadEnds`,
  `reason(n)` — a step-by-step deduction (dead ends are ends; non-ends with two partners
  force both joins; full numbers cross out other joins; "if it were the end" lookahead;
  case splits) ending in the chain or a contradiction. Verified for every N: never calls a
  possible N impossible, and every forced/crossed-out join agrees with every real chain.
* Network view (Trace / Reason it out / Show a chain — gated reveal) — NO toolbar button
  (teacher decision 2026-10-19): opened from the "Solved!" message, or the N key for the
  teacher. NO hints (removed 2026-10-19 — they gave it away; `hintsFor()` kept, unused)
  built from the graph, "Sums on joins" toggle (Move/Join modes), each tool shows only
  its own options so the toolbar is one row at 1366.
* **APP LAYOUT FOR PHONES / iPADS / 768-HIGH LAPTOPS:** toolbar `position:sticky` top,
  answer tray (`#trayCard`) sticky bottom, and `fitBoard()` sizes the board to the gap
  (or, on a big screen where the whole page fits with a >=440px board, so nothing scrolls).
  "Let's go" scrolls to the toolbar when the page doesn't fit. <=1340px: Tidy / Clear /
  Empty / Sums live in a **More** menu (Sums is moved there by `placeSums()`). <=700px:
  compact header, challenge box starts collapsed, tools as a 5-column row. Tiles shrink
  (min 34px) only when a small board must hold many rows. Do NOT put a CSS transition on
  the board's height — tiles are positioned from `clientHeight` and land in the wrong place.
* **Tap-to-place:** tap a tile → empty spaces glow and the tray says "Tap a space for 8";
  tapping empty workspace moves the selected tile there. Dragging near the window edge
  scrolls the page (not while over the pinned tray/toolbar).
* **Rooms:** tile moves sync both ways (verified with two pages on a stubbed Firestore).
  Fixed: a tile dropped outside the workspace/spaces now `sendHome()`s its resting
  position (liveDrag had left it half-way on everyone else's screen), and the dragger no
  longer sees a ghost copy when a room snapshot redraws the board mid-drag.
