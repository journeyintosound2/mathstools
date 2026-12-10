# GAMES ROOM, OUTCOME VIEW, ONE BOARD ON BOTH PAGES

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-29. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-29, homepage + Resources by Stage): GAMES ROOM, OUTCOME VIEW, ONE BOARD ON BOTH PAGES.**
Extends the 2026-11-28 "HOMEPAGE IS NOW A FINDER" block below. Project doc `claude/homepage-finder.md`.
* **GAMES HAVE NO STAGE (Jeff).** `build-home.mjs` writes `data-stages=""` on every game, and the finder never lists a
  game (or a `/worksheet-creators/puzzles|games/` paper version) in a stage list; a stage list ends with a note that opens
  the **games room** (`?type=game`). The room: six shelves by what the game practises, a "Who's playing" filter, tiles with
  seat icons and a "Paper version" link. Games still show in searches, topic pages and outcome pages. Hand-set on each game
  card (build-home never touches them): `data-play="solo pair class"` (solo includes against the computer),
  `data-skill` = coords | number | ops | chance | shape | logic, `data-paper` = the printable version's URL ("" = printed
  from the game's own page). **A new game needs these three.** URL `?type=game&play=…&skill=…`.
* **OUTCOME VIEW (`?outcome=MA4-FRC-C-01`, `&idea=<id>` scrolls to and marks one statement).** Any outcome code on the
  homepage (row, tile, topic page) opens it; so does typing a code on its own. Crumbs, "A student …", Core/Path, the topic's
  other outcomes, then every content statement in syllabus order (Part letters, Stage 1–3 sub-headings, "Nothing yet",
  "Across the whole outcome") and the whole-topic bands. Statements start open only when the outcome has ≤ 12 resources.
  Data: build-home now also writes `data-ideas="CODE/id …"` on cards (from the `ideas` on toolLinks and manifest rows,
  so **keep giving new rows `ideas`**) and an `outcomes` map in the JSON block (statement, topic, path, and the content
  statements from `resources/contentStatements.js`, which build-home now loads).
* **RESOURCES BY STAGE** got the homepage's board: title, sticky search (shows the stage when stuck; `/` and Ctrl/⌘+K focus
  it, Esc clears), the K–10 stage line (single stage; a year opens its stage; a resource count per stage) and the Show
  chips on the board. Toolbar: stage summary, Core/Path/Has resources, Expand/Collapse, strand "Jump to" links. The emoji
  stat chips and the old sticky controls card are gone. **It shares `mmt.home.v1` with the homepage:** a plain visit opens
  the lowest remembered stage, and picking a stage here saves `[n]` unless n is already remembered. JS ids unchanged
  except the stage buttons (`#kline .kstage[data-stage="stageN"]`, `aria-pressed`) and `#stuckPill`, `#searchClear`,
  `#strandJump`, `#stageSub`. The nav block is unchanged (still identical on both pages).
* Tests: `tools/home/check.py` now 346 checks (sections K games room, L outcome view, M Resources by Stage).
