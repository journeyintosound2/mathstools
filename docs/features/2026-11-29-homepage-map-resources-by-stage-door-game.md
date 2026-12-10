# THE HOMEPAGE IS A MAP, RESOURCES BY STAGE IS THE DOOR. GAME TILES GET PICTURES. STAGES FOR THIS VISIT ONLY

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-29. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-29, afternoon): THE HOMEPAGE IS A MAP, RESOURCES BY STAGE IS THE DOOR. GAME TILES GET PICTURES. STAGES FOR THIS VISIT ONLY.**
* **A resource clicked on the homepage opens in Resources by Stage**, under the outcome and content statement it is filed
  under: `/resources/?show=<key>#CODE/idea` (`spotOf()` in the finder; whole-topic items go to `#CODE`; the code chosen is the
  one in the selected stage, else the resource's own). Resources by Stage reads `?show=`, opens the details around it and
  rings it (`showResource()`, class `.res-target`; a folded worksheet/quiz rings its interactive). Rows, kind buttons, the shelf,
  New on the site and Featured all do this; **games, and anything filed under no outcome (dashboards, Revision Generator,
  research), still open directly** (`linkAttrs(it, direct)`). The copy button still copies the resource's own address.
  Topic names link to `/resources/?kind=<group>#stage-N/<slug>`; outcome codes to `/resources/?kind=…#CODE`.
  `?kind=tool|worksheet|quiz|lesson|files|game` on Resources by Stage turns that Show chip on. The homepage topic and outcome
  views still work from an old `?topic=` / `?outcome=` link or a typed code, but nothing on the page leads to them now.
* **STAGES AND KIND ARE KEPT FOR THIS VISIT ONLY** (Jeff): sessionStorage `mmt.home.session` = `{stages, type}`, shared by
  both pages. Moving between pages (or reloading) keeps them; a new window or tab starts with the stage line clear. A URL that
  names anything wins and becomes the new session value. `mmt.home.v1` (localStorage) now holds only dense, pins, recent.
  Supersedes "remembered on the device" in the two blocks below.
* **Game tiles carry a small picture of their game** (`ART(key)` in the finder: 21 inline SVG scenes, viewBox 0 0 200 56, drawn in
  the shelf colour with one accent: cards with a K♥ for Taxed by the King, dice for Greedy Pig, a grid with a ship for
  Battleships…). A game with no scene shows an empty tinted strip; **a new game needs a scene keyed by its homepage key** (e.g.
  `/games/chess.html`, `/games/Maths Memory/`). The generic dice icon on tiles is gone.
* Tests: `tools/home/check.py` 347 checks (rows land on a marked resource, session vs new window, topic links with the kind).
