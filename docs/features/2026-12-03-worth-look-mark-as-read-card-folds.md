# "WORTH A LOOK" — ✕ TO MARK AS READ, AND THE CARD FOLDS. Website only

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, afternoon): "WORTH A LOOK" — ✕ TO MARK AS READ, AND THE CARD FOLDS. Website only.**
* Each item has a ✕ (Mark as read). Read marks are kept on THIS computer per teacher (`mmt-tp-worth-read.<CODE>` =
  {key: time}) for 14 days. An item's key is what it is about, not its numbers (analytics.js `buildInsights` items carry
  `key`: `start:<taskId>`, `closed:<taskId>`, `done:<taskId>`, `stuck:<taskId>:<skill>`, `weak:<quiz>:<skill>`,
  `gain:<student>:<quiz>`, `quiet`), so "18 of 30" becoming "17 of 30" stays read. `paintWorth` asks for 20 insights and
  shows the first 3 unread, so the next one moves up; "n marked as read · Show them again" under the list.
* The heading (`#worthTog`, aria-expanded) folds the card to one line with an "n unread" chip; remembered on this
  computer (`mmt-tp-worth-shut.<CODE>`). Opening an item still goes through `openInsight`. Test: test_worth.py (19).
