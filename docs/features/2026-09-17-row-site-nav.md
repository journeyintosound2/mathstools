# ONE-ROW SITE NAV

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-17. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-17, session — being pushed): ONE-ROW SITE NAV.** The homepage
banner had grown to 13 links over two rows. It is now ONE row: **Browse ▾** (a
panel of the eight categories in Teach / Practise / More columns, each with a
blurb and a live card count), four **feature links** — Resources by Stage,
Games, Adventure, MMT Screen — that keep their colour only in a round icon chip, and
one amber **Sign in ▾** holding the Student and Teacher dashboards. **Games**
was moved out of Browse into the feature links (it opens the Games category, and
lights up while you are in it). At 1080px and below it all folds into a **Menu** sheet. Click to open, never hover (the
board is often a touch screen); Escape or a click elsewhere closes.
* **The SAME nav block (CSS + markup + script) is in `index.html` AND
  `resources/index.html`** — they are the only two pages with `.site-nav`.
  Change one, change the other. On Resources by Stage the Browse items link to
  `/?cat=<cat>#browse`, and the homepage now opens that category on load.
* **Every non-anchor nav link carries `data-label`.** The MMT Screen launcher
  reads `.nav-links a[href]` for its "places", and the menu blurbs sit inside
  the links, so `launcher.js` now uses `a.dataset.label || textContent`. Leave
  `data-label` off a new link and its title will have the blurb glued on.
