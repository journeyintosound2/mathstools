# STUDENT LOGIN CARDS REDESIGNED + CSV EXPORT

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-28. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-28, being pushed): STUDENT LOGIN CARDS REDESIGNED + CSV EXPORT.**
`portal/teacher/index.html` → Print Student Cards (`openPrintCards`, `pcCard`). Still 8 per
A4 (2 × 4, 64 mm rows), all sizes in mm/pt so preview = print.
* Card: navy band (`--pc-navy:#1e3a6e`) with `icons/icon-192.png`, "Mills Maths Tools ·
  Student login" and the class chip; an amber rule under it (the logo's underline); the
  name (16pt, wraps to two lines and steps down for long names — never cut off); the
  school (toggle); the code as ONE TILE PER CHARACTER split 3 + 3; a 17 mm QR (toggle) and
  "Sign in at millsmathstools.au/portal/student · Keep it private". Options saved in
  `mmt-pc-opts`. The band prints even with "background graphics" off
  (`print-color-adjust:exact`, checked in a Chromium PDF).
* **THE QR NEVER HOLDS THE CODE** — it is the fixed live sign-in URL (`PC_SIGNIN_URL`),
  so a photo of a card's QR gets nobody in. Encoder = MMT Screen's vendored
  `mmt-screen/widgets/vendor/qrcodegen.js` (dynamic import; if it fails the QR toggle
  hides). Decoded from the printed PDF with OpenCV.
* **Export to CSV** (footer, beside Print): School, Class, Student name, Access code, for
  the chosen class or everyone; file `MMT student codes - <class> - <date>.csv`; UTF-8
  BOM + CRLF, every field quoted, names/classes/schools starting with = + - @ prefixed
  with ' (formula injection), an all-digit code starting with 0 written ="0123" so
  Excel keeps the zero. School = the student's own `school`, else the teacher's.
