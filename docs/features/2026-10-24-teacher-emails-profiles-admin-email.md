# TEACHER EMAILS, PROFILES AND ADMIN EMAIL

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-24. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-24, session — being pushed): TEACHER EMAILS, PROFILES AND ADMIN EMAIL.**
Notes: project doc `claude/teacher-profiles-and-email.md` (setup steps for Resend).
* **Teacher docs now carry `email`, `position`, `emailUpdates`** (absent = true),
  plus `lastLoginAt` / `loginCount` (stamped by `exchangeTeacherCode`, best effort)
  and `profileUpdatedAt` / `profileUpdatedBy` ("teacher" | "admin").
* **TEACHERS EDIT THEIR OWN PROFILE THROUGH A FUNCTION, NOT A RULE** —
  `updateMyTeacherProfile` takes the code from the claim, requires a valid email,
  and re-stamps `teacherName`/`teacher`/`school` on that teacher's students when
  either changes (the student portal reads those copies). The admin console's
  Edit does the same propagation client-side. Do not open `teachers/{code}` to
  client writes. Teacher portal: 👤 Profile (topbar + "Edit profile" on the card),
  a "📬 Add your email" nudge until one is on file ("Later" = this session only),
  a Help & support card and a login help line. `loadData()` reads the teacher's own
  doc fresh, so an email the admin added shows (and the nudge hides) at once.
  Contact address = `SUPPORT_EMAIL` const in `portal/teacher/index.html` (also
  hard-coded in the two mailto links in its markup, and `MAIL_REPLY_TO` in functions).
* **ADMIN EMAIL = `sendAdminEmail` CALLABLE + RESEND.** Admin-only by uid
  (`ADMIN_UIDS` in functions — keep in step with `isAdmin()` in the rules). The
  browser names teacher CODES only; addresses are read server-side. One email per
  teacher (never a shared To/CC), tokens {firstName} {name} {school} {code}, batch
  API 100 at a time, `test:true` goes only to the admin's sign-in address (not
  logged), `template:"welcome"` = code + sign-in link (ignores opt-out). Every real
  send → `emailLog` (admin read; written by the function only). `{ping:true}` tells
  the Email page whether the `RESEND_API_KEY` secret is set; until it is, the page
  offers "Open in my email app" (mailto BCC) and "Copy addresses".
* **DEPLOY ORDER:** a function declaring a secret prompts for it at deploy. Before
  Resend is set up, deploy only `functions:updateMyTeacherProfile,functions:exchangeTeacherCode`.
* Rules: one new block, `emailLog` (admin read, no client writes).
* **SCHOOL LOCATION (same day): `suburb`, `state`, `country` on teachers + requests.**
  ONE shared module draws the fields everywhere: `portal/shared/location.js`
  (`locationFieldsHtml(prefix, values, {required})`, `wireLocation`, `readLocation`,
  `locationProblem`, `formatLocation` → "Coffs Harbour, NSW" (country added unless
  Australia), `regionOf`). State is a dropdown of the 8 AU states/territories when the
  country is Australia (suburb names repeat across states), free text elsewhere;
  "Other…" country reveals a text box. Server twin: `cleanLocation(d, required)` in
  functions (accepts "aus"/"new south wales" etc.). REQUIRED on the request form and
  in the teacher's own profile (suburb + country, + state in Australia); optional for
  the admin. The teacher dashboard nudge asks for the email first, then "📍 Add your
  school's location". Admin: location on create / edit / approve, under the school in
  the teacher list, "Missing location" filter, CSV columns, request cards.
  **Schools now group by name + suburb** (two "St Mary's" in different suburbs are two
  schools); a teacher with no suburb joins the named school when only one suburb is
  known for it. "School details" in the school pop-up sets name AND location for
  every teacher at once (the fast way to back-fill), schools table has a location
  filter, the Schools tile and impact summary list regions. No rules change needed.
* **DECLINE REASONS (same day).** The Decline pop-up has preset reasons
  (`DECLINE_REASONS` in the admin page: school not recognised · use a school email ·
  already has an account (preselected when the email matches a teacher) · looks like
  a student · details incomplete · other), an editable text box ({firstName}/{school}
  work) and a live preview. `reviewAccessRequest` takes `reason` + `reasonLabel`;
  `declineMessage(reason)` in functions puts it as its own paragraph — the admin
  preview mirrors that wording. Stored on the request (`declineReason`,
  `declineReasonLabel`, `declineNotified`) and shown in the Declined list.
* **SCHOOLS + IMPACT (same day, admin console only, no rules/functions change).**
  Everything is computed in the browser from what `loadAll()` already reads.
  `schoolKey()` groups free-text schools (lower case, punctuation stripped, HS→high,
  PS→public, CS→central, "the"/"school" dropped) so "Coffs Harbour HS" = "Coffs
  Harbour High School"; display name = the most common spelling. A task counts for a
  school via its record's `teacherCode`, falling back to the student's teacher.
  Overview: Schools + "Active this month" tiles, a sortable Schools table, "Growth
  over time" (cumulative students line, monotone so it never dips + tasks/month bars,
  trimmed to the first active month), and **Copy impact summary** (plain text for
  reports). Clicking a school opens `#schoolBackdrop`: tiles, tasks per week, top
  tools, per-teacher table (click → Edit), Show in Teachers list, Email this school,
  Copy school summary, and **Tidy the school name** (sets one name on every teacher
  in the group + their students; picking another school's name merges them).
  Teachers page: school filter (`#teacherSchoolFilter`, `__none` = no school),
  `.main` widened to 1440px, the Students button became the clickable count, so the
  table fits at a 1440px window. Verified: 31 Playwright checks with real Chart.js.
* **ACCESS REQUESTS (same day).** Sign-in page redesigned (`.loginpage` / `.login.v2`,
  same IDs) with a "Request teacher access" card → `portal/teacher/request/` (public
  form: name*, school email*, school*, role, message, update opt-in). It calls
  `requestTeacherAccess` (PUBLIC callable): honeypot `website` + `elapsedMs ≥ 2500`
  (bots get a fake ok, nothing stored), 40/hour per hashed IP (a whole PD session
  shares a school IP — don't tighten it), a resend from the same email updates the
  pending one, `matchesTeacher` flags an email already on a teacher (never revealed to
  the requester). Alert email to `ADMIN_NOTIFY_EMAIL` (reply-to = requester), capped
  20/day — Resend free tier is 100/day and approvals' welcome emails count too.
  Admin **Requests** view (pill = pending, overview callout, `#requests` deep link
  from the alert): Approve opens an editable modal → `reviewAccessRequest` creates
  `teachers/{code}` (same SURNAME+4 digits scheme) in a transaction with the request
  flip (no double codes) and sends the welcome template; Decline optionally sends
  `TEMPLATES.declined` (off by default); Delete for spam. Rules: `accessRequests`
  (admin read + delete only); `rateLimits/` stays default-deny. Verified: 31 more
  function checks, 40 more Playwright checks.
* Verified: 32 function checks (mocked Admin SDK + Resend), 56 Playwright checks
  on both pages with stubbed Firebase. Harnesses in session scratch / `~/fntest`.
