# TEACHER DASHBOARD REDESIGN, IN THE HOMEPAGE'S OWN STYLE. Website only

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-03. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-03, late afternoon): TEACHER DASHBOARD REDESIGN, IN THE HOMEPAGE'S OWN STYLE. Website only.**
`portal/teacher/index.html` (+ one line in analytics.js: `openAnalytics(ctx, {cls})` opens Results on a class; its `?v=` bumped).
A first pass used the logo's flat navy with a graph-paper masthead; Jeff: "it has a claude-ish feel, use the MMT
styling from the homepage". **The look is now COPIED from index.html, not invented** — CSS block "TEACHER PLATFORM IN
THE SITE'S OWN STYLE (2026-12-03)" at the end of the page's `<style>`. When the homepage's look changes, follow it here.
* **Nav** = the homepage `.site-nav`: gradient `105deg #0a1b45 → #15369c → #2563eb`, its shadow, and the 3 px
  amber-blue-teal stripe (`.topbar::after`); white logo tile (46 px, radius 14) with `icons/icon-192.png`, "Mills Maths
  Tools" 850 weight + "Teacher Platform" under it; content held to the 1180 px column. Help / Refresh are transparent
  pills (`.tb-btn`, label in `.lbl`: `refreshData` changes only that and spins the icon). The **account button is the
  homepage's amber Sign in pill** (white initials circle, first name, chevron) and its menu copies the homepage account
  menu (`#acctMenu`: name, position/school, email, teacher code; Profile and school `#profileBtn`, Day Book, MMT Screen,
  Sign out `#signoutBtn`). mmtAccount.js injects global `.acct-av/.acct-nm` CSS; this page's rules are scoped under
  `.acct-btn` / `.acct-id` to sit on top of it.
* **Masthead** (`#profileCard` = `section.mast`) = the homepage `.board`: gradient `90deg #0a1b45 → #102a79 → #173fae`,
  h1 850 weight, -.045em, "chalk" sub-text. "Good morning/afternoon/evening, <first name>" (`#greetWord`, `#profileName`;
  a title such as "Mr" keeps the whole name), school (`#profileMeta`), date (`#mastDate`); **Set an online task** is the
  board's amber pill (`#mastTask`), **Add students** a translucent pill (`#mastAdd`). Stats are translucent tiles like the
  K–10 stage buttons (same ids `#statClasses…#statSupport`; "–" average with no attempts; need support turns `--sun`
  amber above 0 and is a button `#statNeedBtn` → Results' Needs attention). `#avatar`, `#profileMail`, `#profileEditBtn`
  survive hidden. `#dashView` is `main.dash` with an inner `div.wrap.dash-body`.
* **Page** = homepage `.page`/`.panel`: `#f5f7fb`, white panels radius 18 + `0 8px 20px` shadow, 1.12rem 850 headings,
  pill buttons (weight 800), underlined blue text links (`.lnk-btn`). Notes use the homepage note colours (blue, amber).
* **Icons:** an inline SVG sprite after `<body>` (`<symbol id="i-…">`), `<svg class="i"><use href="#i-name"/></svg>` or
  `ico(name, cls)` in JS. Tool icons sit in **gradient chips like the homepage's "Platforms and dashboards" tiles**:
  `.gi.g-blue|sky|cyan|teal|green|amber|orange|pink|red|indigo|purple|slate` (the colour is `--gbg`; `.gi` wins with
  !important over the old `.tile .ic` tints). Day Book indigo and MMT Screen purple match the homepage tiles; tasks are sky.
  `head()` strips a leading emoji from every window title; no emoji on the dashboard (buttons inside windows not swept).
* **Your classes** (`#classesCard`, `paintClasses()` from `refreshStats`): a row per current class: students, average over
  the last 4 weeks with a meter, active in 4 weeks, need support, open tasks + next due date, a "Shared" chip; Set task /
  Results; the class name opens Students &amp; Classes.
* **Tools** = two panels of rows (`.tools` › `.tool-panel`) with the chips: Set things up | See how they're going + Plan
  and teach. Same tile ids and buttons. Badge counts hide at 0. Worth a look = rows inside its panel with tinted icon chips
  by urgency (`WORTH_ICONS` by key prefix). Help = the homepage's "Feedback and requests" panel.
* Windows: radius 20, deeper shadow, 850 titles. Sign-in: nav as above, card radius 22, no caps eyebrow / ✨ / 🔒 / →.
* The roll-over banner no longer shows to a teacher with no classes and no students.
* Layout: 1180 px column; class rows reflow under 1100 / 900; at 640 the nav is icons only, the stats a 2-column grid,
  tool rows drop their descriptions, the account menu docks under the nav. Focus rings: amber on the nav and board, blue
  on the page (as the homepage). Reduced motion respected.
* Tests: test_dashboard.py 34 (homepage gradients and chips, greeting, menu and focus, masthead actions, Your classes,
  tools, no emoji, new teacher, 390 and 1024). Two old tests updated (`#statNeedBtn small`, `#modal .codechip`).
