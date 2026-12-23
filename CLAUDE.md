## Offline app (PWA)
- **RATE LIMIT RULE (2026-11-20):** `sw.js` must NEVER precache the whole site in `install`.
  It did (1,096 files / 42 MB per device, again after every push) and GitHub Pages answered
  whole classes with "Rate limit exceeded" — every NSW DoE school shares a few public IPs.
  Now a browser tab caches only what it opens (`mmt-pages`, kept across versions); only the
  installed home-screen app asks for the full list (`pwa.js` posts `mmt-save-all`), 4 at a
  time with pauses, missing files only, once per version (`mmt-meta`).
- Before every push: run `node tools/build-pwa.mjs` and commit `precache-manifest.js`.
  (It runs `tools/build-home.mjs` first, which keeps the homepage finder's data in step: commit `index.html` too if it changed.)
- New pages: run `node tools/build-pwa.mjs --inject` once so they get the PWA tags.
- **Pages that load their own separate .js/.css (2026-10-28):** reference them as `file.js?v=<first 8 of md5>`
  and change the `?v=` whenever the file changes. `sw.js` fetches any same-site `?v=` script or style
  network-first (`versionedFirst`; saved copy only offline). Without it the SW's stale-while-revalidate
  hands a NEW page YESTERDAY'S script on the first visit after a deploy (seen: Counting Strategies
  quiz language buttons dead until a reload). Single-file pages need nothing.

## Cloudflare Web Analytics (every page)
- EVERY new HTML page on the site gets this one line immediately before `</head>`,
  copied exactly (token belongs to Jeff's personal Cloudflare account, moved from the
  DoE account 2026-10-13):

  `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "cf81850ba684422f95853dd3ff1b2a1f"}'></script><!-- End Cloudflare Web Analytics -->`
- Exactly ONE per page. Never use any other token (the old DoE token `c7e5…dc89b` is retired).
- Exceptions — do NOT add it to: `vibe-code/` (a handout other teachers copy; they must
  not report into Jeff's account), `game-platforms/mills-maths-adventure-source/` dev
  copies other than its `index.html` (that one IS tagged, so every Adventure build
  carries it), internal test pages (`assessment/exam-builder/layout-check.html`,
  `assessment/placeholder.html`), `Claude outputs/` (a scratch/export folder for
  work in progress — gitignored, nothing links to it, never deployed), and build
  SOURCES that are never served directly: `tools/tool-shell/src/*.html`,
  `tools/worksheet-frame/src/*.html` (rebuild.py assembles the real page
  elsewhere), `tools/whole-topic-worksheets/frame/{head,body}.html` (template
  fragments joined by assemble.py) and `tools/bin-toss-student-interactive/
  {thumbs.html, parts/body.html}` (internal build pieces, not served pages).
- Check before a push: `grep -rL cloudflareinsights --include='*.html' .` should list
  only those exceptions (full audit done 2026-12-06: every one of the ~76 hits
  traced to an entry on this list; no live page was missing the tag).

## Hosting (2026-10-13)
- GitHub Pages serves the site; custom domain `millsmathstools.au` (no www — `www`
  redirects to it). DNS is on Jeff's Cloudflare account (nameservers ashton/bethany),
  all records grey-cloud **DNS only** — never proxied. The domain stays registered at
  Crazy Domains; their DNS Settings page is no longer used.
- `.nojekyll` at the repo root is REQUIRED: without it GitHub Pages hides every folder
  starting with `_` (e.g. `question-banks/_shared/`) and the Revision Generator loads blank.
- Pushing: Jeff pushes with GitHub Desktop (Terminal has no saved login for the
  `journeyintosound2` account). Pull before pushing if GitHub Settings changed `CNAME`.

## Publishing = GitHub Desktop (standing assumption, Jeff 2026-10-24)
- Jeff commits and pushes the website with the **GitHub Desktop app**. When work is
  ready, say so and suggest a one-line commit summary for him to type there — do
  **NOT** hand him `git add` / `git commit` / `git push` Terminal commands.
- Give Terminal commands ONLY for what GitHub Desktop can't do, e.g.
  `firebase deploy …`, `firebase functions:secrets:set …`, `firebase functions:log …`,
  `node tools/build-pwa.mjs` (if Claude couldn't run it), `npm run build`.
- If GitHub Desktop reports a stale `.git/index.lock`, give just the one-line clear:
  `rm -f "/Users/jeffmills/Documents/GitHub/Mills Maths Tools/.git/index.lock"`.

# Mills Maths Tools — Project Brief

> Hand this file to Claude at the start of any chat. Keep it short, current and high-signal: standards and
> conventions here, feature detail in `docs/features/` and the project docs (`claude/*.md`). When a new feature
> lands, add a short line to the index at the end and put the detail in a new `docs/features/<date>-<name>.md`.
> If a fact here stops being true, fix it here first.

## ⚠️ READ FIRST — `.git/index.lock` (recurring, every session)

**THE CAUSE IS CLAUDE, NOT A CRASHED GIT.** Almost any git command run from the
desktop-bridge shell (`device_bash`) — **including a plain `git status`** —
creates `.git/index.lock`, and the bridge shell **cannot delete files**, so the
lock is left behind. Jeff's very next `git add` / `git commit` in Terminal then
fails with *"Another git process seems to be running"*. Nothing has crashed and
nothing is corrupt — it is a stale zero-byte file.

**THE RULE FOR CLAUDE: do not run git from the bridge shell.** Not `status`,
not `add`, not `commit`, not `diff --stat`. To see what changed, list the files
or diff them with `python3`/`ls`. Git in this repo is Jeff's Terminal only.
`git log` is read-only and safe, but there is rarely a reason to need it.

**THE FIX, whenever it happens** — Jeff publishes with GitHub Desktop (see
"Publishing" above), so no push command is handed to him. If Desktop complains
about a lock, he clears it with:

```bash
cd "/Users/jeffmills/Documents/GitHub/Mills Maths Tools" && \
rm -f .git/index.lock .git/HEAD.lock .git/refs/heads/main.lock
```

Do NOT tell Jeff to hunt for a running git process or to re-clone. If Claude
genuinely needs to clear the lock itself, it must ask for delete permission on
the repo folder (`device_request_delete_permission`) — the bridge shell's `rm`
fails with *"Operation not permitted"* until that is granted, and the grant
only lasts for the current session.

The bridge also has **NO network access**, so `git push` is always Jeff's
Terminal, never Claude's.

## The repo and how a change goes live
- ONE repo, one folder: `~/Documents/GitHub/Mills Maths Tools/` = GitHub `journeyintosound2/mathstools` (branch `main`), served by **GitHub Pages** at `millsmathstools.au` (custom domain via `CNAME`; Netlify is retired). Plain static HTML, no site build step. Jeff publishes with GitHub Desktop (see Publishing above).
- **Website change:** edit, run `node tools/build-pwa.mjs` (it runs `build-home.mjs` and `build-links.mjs` first, then writes `precache-manifest.js`), commit with GitHub Desktop.
- **Mills Maths Adventure:** source `game-platforms/mills-maths-adventure-source/` (Vite + React + R3F) → `npm run build` → copy `dist/.` into `game-platforms/mills-maths-adventure/` (delete the old hashed bundles there) → `node tools/build-pwa.mjs` → commit. The game has its own CLAUDE.md.
- **Cloud Functions:** `game-platforms/mills-maths-adventure-source/functions/` → `firebase deploy --only functions:<name>,… --project mills-maths-tools` (Jeff's Terminal). Deploy a function BEFORE the website that needs it.
- **Firestore rules:** pasted by hand into the Firebase Console; the reference copy is `firestore.golive.claims.rules` (games project: `firestore.games.rules`). Never deployed from code.
- Feature history and per-feature detail live in **`docs/features/`** (index at the end of this file) and in the claude.ai project docs `claude/*.md`. Read the relevant one before changing a feature.

## RESOURCE FAMILY STANDARD (every new tool, from 2026-12)
A tool is not finished until its family is built and linked. Work in this order.

**1. The tool.** On the tool-shell kit (`tools/tool-shell/src/<name>.html` → `python3 build.py src/<name>.html ../../interactive-tools/<stage>/<strand>/<name>/index.html` from `tools/tool-shell/`). Steps are keyed scenes (Back plays every move in reverse), the side panel is the working, the answer never appears before its step, tempting mistakes and extra layers are off by default, Test it with numbers / Your own where they fit. In the topbar, where a menu would go, put only:
```html
<!-- mmt-links -->
<!-- /mmt-links -->
```
Never write a Tools/related menu by hand. Add: its toolLinks row(s) with `ideas` (plus its own `?stage=` / `?tab=` rows), a `MMT_TOOL_FAMILIES` line in `resources/toolFamilies.js` (an empty list is fine), an entry in `resources/toolMenus.js` (`MMT_TOOL_RELATED`: up to 5 related tools; `MMT_SERIES` if it belongs to one), a homepage card. Project doc `claude/<name>-design.md`.

**2. The family.** Student quizzes built from the tool's own engine (`tools/<name>-quiz/build.py` cuts the tool's maths/steps/board by section comments and asserts the HIDE hooks, so the model beside each question never shows the answer before marking; first check scores; free nudges; `MMTSave` with types[] in the object shape `{typeId,label,correct,total}` + `level:x`; never a typed answer) and a worksheet creator on the worksheet frame (`tools/worksheet-frame/src/<name>.html` + `_<core>_core.js` copied from the tool; `python3 tools/worksheet-frame/rebuild.py . <name>`). For each: registry entry (quizzes, `portal/shared/mmtToolRegistry.js`, then the registry `?v=` chain), toolLinks row with `ideas`, added to the tool's `MMT_TOOL_FAMILIES` line (worksheet first, then quizzes), homepage mini card. Quiz shells carry `<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->` where the menu goes; worksheet pages carry `<!-- mmt-links:goes --><!-- /mmt-links:goes -->` straight after the subtitle. Project doc `claude/<name>-quiz-worksheet.md`.

**3. Linked in.** Add the tool to `MMT_SERIES` if it belongs to a series and give it `MMT_TOOL_RELATED.related` (two-way is automatic). Run `node tools/build-pwa.mjs`: it rewrites every Practise / Explore more menu, quiz menu and Goes with line, then prints `build-links --check`, which must show **0 problems**.

**Definition of done:** tool + at least one quiz + a worksheet creator, all listed and linked both ways, `--check` clean, checked in the browser at 1366×768, 1024×768, 1920×1080, 1280×720 and 390 (topbar still one row, no sideways scroll, no page errors), project docs written, one-line commit summary for GitHub Desktop.

## The menus are generated: `tools/build-links.mjs` (2026-12-10, Jeff's decisions)
- **Tools** get **Practise ▾** (this tool's student quizzes, student game/practice, worksheets; a signed-in teacher sees **Set as task** and **Add to lesson** on each row, from `day-book/plan.js`; with no quiz or worksheet of its own: "From related tools" and the whole-topic quiz/worksheet) and **Explore more ▾** (Teach it · Other versions · In this series · Related tools · Whole topic · Useful links · All resources for the outcome). **Student quizzes** get Explore more with **Learn it** (the teaching tool) and **More quizzes** only: no worksheet creators in a student's menu. **Worksheets** get a "Teach it with … · Student quiz …" line.
- Data: `resources/toolLinks.js` (titles, kinds, outcomes), `resources/toolFamilies.js` (`MMT_TOOL_FAMILIES` = what Practise and Teach it list), `resources/toolMenus.js` (`MMT_SERIES`, `MMT_TOOL_RELATED` {related, also, practise, teach, links}, `MMT_MENU_TEXT` {label, small} per url). toolMenus.js is read only by the generator; no page loads it.
- Markers: `<!-- mmt-links -->` (tool topbar) or `<!-- mmt-links:self -->` (a page with no menu code of its own: the block wires both menus), `<!-- mmt-links:quiz -->`, `<!-- mmt-links:goes -->`. Everything between the markers is overwritten. Tool-shell `build.py` runs the generator for the page it built; `build-pwa.mjs` runs it for all pages.
- Explore more keeps the ids `toolsBtn` / `toolsMenu` (and `data-menu="toolsMenu"`), so each page's own open/close code and task-mode hiding (`#toolsWrap`) still work. Practise is `.mmtlWrap` (not `.menuWrap`, so tool-shell does not wire it twice); its own script wires it, sets `window.MMTCloseFamMenu` (plan.js closes it) and lets Set as task / Add to lesson clicks bubble to plan.js. The block loads `mmtAccount.js` and `plan.js` (`data-quiet`, no planning chip) with stamped `?v=`.
- **The topbar must stay one row.** The block's fit script adds `html.mmtl-c1` … `c5` until nothing wraps: "Explore more" → "Explore", the title column shrinks (ellipsis), no icons, no brand text, icon-only buttons (they keep `aria-label`). Measured old vs new at five sizes: no tool grew on desktop or laptop; on a 390 phone three pages gain one row of buttons.
- Whole-topic quizzes: `engine.js` keeps a generated `#toolsMenu[data-mmtl]` and hides `#toolsWrap` when it is empty (Early Stage 1 to Stage 2 have no tools yet). `BANK.related` is only a fallback.
- `node tools/build-links.mjs --check --gaps --notes` lists problems (missing pages, rows, markers, broken generated links), gaps (tools without a quiz or worksheet: the build backlog) and notes.

## The kits (where each kind of page comes from)
- **Tool shell** `tools/tool-shell/` (`shell.css`, `shell.js` → `MMTShell({...})`, `build.py`, `src/`). Edit `src/`, rebuild; the published page stays ONE file. A change to shell.css/shell.js → rebuild every `src/` file. The shell must hold no head tags (build.py adds the one Cloudflare line and the PWA block). README in the folder. 22 older tools are one-file pages edited directly (full screen and panel via `light/fskit.py`).
- **Family quiz builds** `tools/<family>-quiz/` (`build.py`, `quiz-src.js`, `shell.html`, css). build.py cuts the teaching tool's engine from `tools/tool-shell/src/<tool>.html` by section comments and STOPS if a HIDE hook is missing. **Change a tool's engine → rebuild the tool AND re-run its quiz build.py.** Some older families (double number line, multi-step, counting strategies, area model, triangle, parallelogram, trapezium, circumference, fraction of an amount, like terms) were built in a session; their published page is the source.
- **Quiz frame** `online-quizzes/shared/qframe.js/css` → `QuizFrame(cfg)`; 11 shells written by `python3 tools/quiz-frame/shells.py` (never edit a shell by hand).
- **Whole-topic quizzes** (Early Stage 1 – Stage 5, 125 pages) on one engine `online-quizzes/stage-4/topic-quiz/` (`core.js`, `engine.js`, `algebra.js`, `start-screen.js`, banks). Plain URL = student quiz; `?builder=1` = the teacher link builder the Teacher Platform drives (keep its ids); `?assignment=1…` = a task link (locked: no level menu, no tools). The five older ones (Integers, FDP, Algebraic Techniques, Equations, Angle Relationships) keep their own engines with `legacy-skin` and `legacy-start`.
- **Worksheet frame** `tools/worksheet-frame/` (`frame.js` → `WSFrame(cfg)`, `src/`, `rebuild.py`). Edit src/ or the frame, then rebuild; never the built page. Pages are A4 in mm, measured then packed; key off by default.
- **Whole-topic worksheets** (130) `tools/whole-topic-worksheets/` (`frame/` parts → `make_shell.py` → `shell.html`; `assemble.py`, `stage*.py`, `test.py`). Edit the parts, never shell.html.
- **Revision Generator** `assessment/exam-builder/` (stages as data in `app.js`; banks, engines, templates; harnesses in `tools/`). Syllabus references in `assessment/exam-builder/docs/`.
- **Platforms:** Teacher `portal/teacher/`, Student `portal/student/`, shared `portal/shared/` (code exchange, registry, results, insights, account). Day Book `day-book/` (+ `cloud.js`, `plan.js`). MMT Screen `mmt-screen/` (host + widget registry; never a special case in `app.js`). Homepage `index.html` = a finder over hidden catalogue cards (`tools/build-home.mjs` fills their data); Resources by Stage `resources/index.html` (content statements in `resources/contentStatements.js`).

## Version stamps (`?v=` = first 8 of the file's md5) — bump them or browsers keep yesterday's file
- Every separate .js/.css a page loads is stamped; `sw.js` fetches stamped files network-first.
- `resources/toolLinks.js`, `resourcesManifest.js`, `toolFamilies.js` → `resources/index.html`, `portal/teacher/index.html`, `day-book/index.html`.
- Registry chain: `mmtToolRegistry.js` → teacher, student, `resultUtils.js`; `resultUtils.js` → teacher; `quizInsights.js` → `analytics.js` → teacher; Day Book `cloud.js` and `plan.js` (homepage, Resources by Stage, Teacher Platform).
- `portal/shared/portalHandoff.js` → its 15 quiz heads, the student portal and `quizAuthUI.js`; `quizAuthUI.js` → its 20 quiz pages. `codeExchangeClient.js` must be imported at the SAME `?v=` everywhere (a second URL loads a second copy).
- `topic-quiz/engine.js` (and core/algebra/start-screen) → every whole-topic shell; family quiz `quiz.js`/`quiz.css` → their shells (the build.py scripts stamp them).
- `mmtAccount.js` and `plan.js` inside the generated menus are stamped by build-links.mjs itself.

## Rules that every page keeps
- One Cloudflare line per page (above), PWA tags via `build-pwa.mjs --inject` for a new page, `.nojekyll` stays.
- Never store a typed student answer; results are create-only and scoped to the signed-in student; identity is written only by Cloud Functions; never write a real student or teacher code into a file (the repo is public).
- `data-task` and `data-plan` attributes belong to `plan.js` only (Set as task / Add to lesson). Teacher-only buttons hide with `html:not(.mmt-teacher)`.
- Australian English; maths in Word's equation style (Cambria Math, math-italic letters, real minus signs, drawn radicals, never a hyphen as a minus).

## Security model (the core of the rebuild)
- **No anonymous auth, no client identity reads.** Everyone signs in via the
  **secure code exchange**: Cloud Functions `exchangeStudentCode` /
  `exchangeTeacherCode` validate a typed code server-side and mint a Firebase
  custom token with claims `{ role, studentCode | teacherCode, … }`; clients
  `signInWithCustomToken`.
- **`createStudentForTeacher`** (callable, teacher-authed) creates students
  server-side, stamped with the caller's own `teacherCode`.
- **`setStudentAvatar`** (callable, student-authed) saves the Adventure player's
  customisable avatar to the caller's OWN `students/{code}` doc (code from the
  verified claim). Admin-SDK write (no rules change); avatar is returned by
  `exchangeStudentCode` and applied on sign-in so the character follows the
  student across devices. Cosmetic only — no answers/PII stored.
- **Teacher-set Adventure tasks** (callables `createAdventureTask`,
  `updateAdventureTask`, `setAdventureTaskActive`, all teacher-authed and stamped
  with the caller's own `teacherCode`) write the `adventureAssignments` collection;
  rules let a teacher manage their class's tasks and a student read active tasks
  matching their `teacherCode`+`className` claims. See §6 + the game repo's
  `docs/teacher-adventure-tasks-plan.md`. **Farm tasks (2026-07-22):** the same
  callables also accept a farm shape (`location:"farm"` + `challengeId`, no NPC/
  topic) — the game writes the completion (game repo CLAUDE.md).
- **Saved classes (2026-07-22):** callables `createClass` (idempotent, doc id
  `<TEACHERCODE>__<NAME>`) / `setClassActive`, both teacher-authed and stamped
  with the caller's `teacherCode`, write a `classes` collection. Rules: a teacher
  reads only their own; client writes denied.
- **Dashboard tasks (2026-07-22):** callables `createDashboardTask` (one doc per
  quiz), `updateDashboardTask`, `setDashboardTaskActive`, teacher-authed, write a
  `dashboardAssignments` collection (fields `toolId`, `title`, `launchUrl`,
  `className`, `dueAt`, `active`). Rules mirror `adventureAssignments` (teacher
  reads own; student reads active tasks matching teacherCode+className). The
  `launchUrl` can carry a quiz's `?assignment=1&level=…&types=…` subset params.
- **Live Firestore rules are strict + claim-based:** a student reads only their
  own data; a teacher reads only their own class; results are create-only and
  scoped to the signed-in student; no client identity writes; no result
  edits/deletes; default deny. Identity is managed server-side only.
- **Never store typed student answers in Firebase.** The web API key is public by
  design. The **arcade/flip-card games** use a **different** Firebase project
  (`mmt-firebase-games`) and are out of scope for these rules — BUT **Mills Maths
  Adventure is on `mills-maths-tools`** (it joined the secure ecosystem), so the
  claim-based rules above DO apply to it.
- Functions region: **us-central1**. **NEVER write a real student or teacher code into any
  file in this repo** — the repo is PUBLIC and GitHub Pages serves every file (two real codes
  sat here and in `portal/PLACEMENT.md` until 2026-11-24). Ask Jeff for his test codes in chat.
- **Optional teacher PIN (2026-11-24):** `exchangeTeacherCode` refuses a teacher whose doc has a
  `teacherPin` field unless the same PIN is sent. No field = code alone, as before (every other
  teacher). Set it ONLY in the Firebase Console (rules already block client writes to
  `teachers/*`); never return it (`safeTeacherProfile` is a whitelist). The Teacher Platform and
  MMT Screen's Save show a hidden PIN box when the server's error mentions a PIN. The 20 quiz
  pages sign in STUDENTS only, so they need nothing. Deploy order: website + function first, set
  the PIN last.

## Working agreement with Claude
- **Test before deploying:** serve the repo root locally (`python3 -m http.server 8765`) and check pages in a
  real browser (Playwright) at the five sizes in the Definition of done. Claude does not run git from the bridge
  shell (READ FIRST above); a clone in Claude's own workspace is fine for diffs and tests.
- Keep the secure-exchange model; never re-open anonymous writes or client
  identity writes; never store typed answers; don't weaken the live rules without
  a clear reason.
- Match existing design tokens / folder casing (lowercase-hyphenated).
- **Teacher-facing controls stay readable in English.** A worksheet creator's
  language `<select>` names the language in ENGLISH FIRST with the native script
  in brackets — `English` / `Arabic (العربية)` / `Farsi / Persian (فارسی)` (the
  Adding and Subtracting Fractions one prints bilingually, so it reads
  `Arabic + English (العربية)`). The control's own label keeps the English name
  in every language too (`زبان برگه (Worksheet language)`), or a teacher who
  switches to Farsi cannot find the control again. Swept across all 7 creators
  with a language selector on 2026-08-20. Student-facing toggles are different —
  the quizzes' `EN / ع / فا` buttons are chosen BY the student, so native script
  alone is right there.
- When a change needs a Cloud Function (e.g. a teacher feature + a function), deploy the
  **function first**, then push the website.

## Open / future items
- **Build backlog = `node tools/build-links.mjs --check --gaps`** (2026-12-10: 36 gaps, e.g. Halve and Halve Again, Venn Diagrams, Battle Royale, Coin Flip, the Probability Spinner and The Powers Ladder have no quiz or worksheet of their own; Times Table Chart, Visual Patterns, Area of a Circle, Unit Conversion, Fraction Grid, Multiplying Fractions, Order of Operations, Complete the Square and the Unit Circle have no student quiz). Newest and most-used topics first.
- **Whole-topic quizzes:** every Stage 1 (16), Stage 2 (20), Stage 3 (21), Stage 4 (16) and Stage 5 (41) outcome now has one (2026-11-28). Follow-ups:
  Arabic/Farsi for the shared-engine quizzes; multi-select answers (their RG banks exist).
- **Student-quiz sign-in sweep:** 11 of 26 quizzes carry the v2 login block
  (adding-subtracting-fractions joined 2026-08-20).
  The other **15** still have bespoke inline sign-in and their own completion
  screens (9 of those have no `.certSub` at all) — extend the v2 block to them
  when convenient. Within the ten, `collecting-like-terms` and `factor-circles`
  have no `.certSub` (they end with a copy-a-message panel), so only the chip
  changed there; their "paste into Google Classroom" copy tips are about a
  celebration message, not a result, and were left alone (the trilingual one
  has AR/FA translations of that string too).
- **Multiplying Fractions — Area Model siblings:** the teaching tool and the
  **worksheet creator** shipped 2026-08-26 (see the header block). Still to
  build: a **student quiz** (`online-quizzes/stage-4/number/multiplying-fractions.html`,
  registry id `multiplying-fractions-quiz`) carrying the v2 login block and the
  MathLive fraction box — a ladder that fades the model, then the counting, then
  leaves only the rule. Also possible in the tool itself: **mixed numbers**
  (needs a grid wider than one whole, and is the bridge to expanding brackets),
  and **dividing** fractions on the same square.
- **Complete the Square siblings:** the teaching tool AND its worksheet creator
  shipped 2026-08-31. Still
  to build: a **worksheet creator** and a **student quiz** (both stubbed as
  greyed rows in its Tools menu). Extensions flagged in the header block:
  non-monic quadratics in the TILE mode (needs a "divide by a" step), c < 0,
  and a discriminant view built on the existing "no real solutions" guard.
- **Unit Conversion — Double Number Line siblings:** the teaching tool and the
  **worksheet creator** both shipped 2026-08-31. Still to build: a **student
  quiz** (`online-quizzes/stage-4/measurement-space/unit-conversion.html`,
  registry id `unit-conversion-quiz`) carrying the v2 login block — it is
  stubbed as the one remaining greyed row in the tool's Tools menu. A
  **cubic-units section** for the worksheet creator (isometric cubes → 1 cm³ =
  1 mL) is scoped and deliberately unbuilt. Possible extensions to the tool itself:
  **time** (h/min/s — valuable precisely BECAUSE the ratio is 60, not a power
  of ten, so it breaks the “move the decimal point” habit) and **area/volume**
  (m² ↔ cm² is 10 000, not 100 — the classic trap, and it would need its own
  tier). Digital storage (GB/MB/kB) was considered and left out.
- **Division by Grouping:** the teaching tool, the worksheet creator AND the
  student quiz all shipped 2026-09-05 — the family is complete. Possible
  extensions to the tool itself: a **quotitive mode** ("how many groups of 6?",
  which needs bubbles that are created rather than filled) and **divisors above
  ten** (the packing table would need more rows). For the quiz: a **sub-topic
  builder** in the teacher portal so a task can ask for one KIND of question,
  which the `types[]` flags already make meaningful.
- **Halve and Halve Again siblings:** the teaching tool shipped 2026-09-07;
  both rows of its Tools menu are still greyed. A **worksheet creator**
  (`worksheet-creators/stage-3/number/halve-and-halve-again.html`) would print
  the bar already cut into 2, 4 or 8 for the student to fill, then blank bars to
  cut themselves, then the ladder alone. A **student quiz**
  (`online-quizzes/stage-3/number/halve-and-halve-again.html`, registry id
  `halve-and-halve-again-quiz`) would ladder by how much of the bar is left:
  the parts drawn and numbered, then drawn and blank, then no bar at all.
  Possible extensions to the tool itself: **halving an odd number** (the bar
  splits and one part carries the half, which is where a class meets a half of
  a whole), and a **doubling mode** running the same bar the other way.
- **Circumference of a Circle siblings:** the teaching tool shipped 2026-09-08;
  two rows of its Tools menu are still greyed. A **worksheet creator**
  (`worksheet-creators/stage-4/measurement-space/circumference.html`) would run
  measure-and-divide (a table of round objects with C, d and C ÷ d columns, so
  every group's answer lands near 3.14), then C from d, then d from C, then
  radius questions, then contexts. A **student quiz**
  (`online-quizzes/stage-4/measurement-space/circumference.html`, registry id
  `circumference-quiz`) would ladder by what is given and what is asked, ending
  on working backwards from C. Possible extensions to the tool itself: a
  **radius mode** (the same wrap in radii, which lands on 2π and is where
  C = 2πr comes from), an **area** follow-on, and letting the roll-out keep
  going for a **second turn** — the same fact told as distance travelled per
  turn.
- **Revision Generator — Stage 4 is COMPLETE** (2026-09-24, all 16 outcomes; see
  `assessment/exam-builder/docs/stage-4-syllabus-reference.md`).
- **Revision Generator — Stage 3 is COMPLETE** (2026-09-25, all 10 topics incl.
  Data and Chance; visual gap-fill types added to the 6 older banks; see
  `assessment/exam-builder/docs/stage-3-syllabus-reference.md`).
  Scope, outcome mapping and the calibration conventions are in
  `assessment/exam-builder/docs/stage-3-syllabus-reference.md` — read it before
  writing a bank, and add the new conventions it records to any new one.
- Revision Generator — smaller follow-ups: right-align the worksheet answer
  boxes into a consistent column for faster marking (trade-off: short prompts
  wrap awkwardly around them); page numbers need Chrome's own print
  header/footer since CSS cannot generate them; the protractor and thermometer
  diagrams still carry more whitespace than they need.
- Adventure: **interactive plot-a-point input mode** (student taps the
  Cartesian grid — flagged during the Linear Relationships build); **Stage 5
  depth** (still just 2 sample skills); **Area extension** as a further Stage 4
  topic. (The 14 Stage 4 topics — through Angles, Geometry and Data — are all
  LIVE; see the game repo's Phase 3A–3J sections.)
- Consider a **DevPanel diagram/chart gallery** to eyeball every new figure at
  once, and a live-review polish pass on the newest diagrams (protractor,
  geometry shapes, data charts).
- Teacher portal: revisit **graphs** (engagement/leaderboard — removed for now),
  add student **enable/disable/edit**. (Adventure-TASK create/edit/remove +
  completion view, **saved classes**, **dashboard/quiz tasks + sub-topic builder**
  and **farm Adventure tasks** are now DONE — see the 2026-07-22 header block, §4.)
  Follow-ups: subset builders for the other quizzes; a systemChecks farm-task
  check; a class rename/merge view.
- Adventure tasks — future polish: per-skill selection in the Set-task form (only
  topic-level today — now 14 Stage 4 topics), in-game due-date
  display/overdue handling, more stages/NPCs.
- Consider **App Check**; consider consolidating the 3 Firebase projects later.
- Old pre-reorg URLs (e.g. `/factor-circles/`) now 404 — add redirects if any were
  widely shared.

## School picker, map + back-fill (2026-10-24)
- `portal/shared/schoolPicker.js` — `mountSchoolPicker(el,{prefix,value,required,label})` → `get()` / `problem()` / `set()` / `ready`. Used by: request page (`rqSp`), teacher profile (`pfSp`), admin create (`tSp`), edit (`teSp`), approve (`rqApSp`), school details (`schSp`). Modes: official list · "isn't listed" (typed name + ABS suburb) · another country (free text, pin at country centre). Falls back to typed suburb + state if the geo files are missing — never blocks a teacher.
- Fields on teachers/requests: `school, schoolId, sector, schoolType, suburb, state, postcode, country, lat, lng, locSource` (school|suburb|country|manual). Server twin: `cleanSchoolMeta()` in functions/index.js.
- Data: `portal/shared/geo/schools-au.json` + `suburbs-au.json`, built by `python3 tools/geo/build-geo-data.py` from downloads in `tools/geo-source/` (git-ignored). Schools = **ACARA Australian schools list** (asl.acara.edu.au, CC BY 4.0, all sectors, open schools only; ACARA recommended it in Oct 2026 and asks to be credited — the picker's source line does this). Refresh each term (ASL updates ~5x a year): asl.acara.edu.au → Search with all boxes empty → Submit → "Download search results as: JSON" → save as `tools/geo-source/asl-schools-YYYY-MM-DD.json` → re-run the script → push. IDs are ACARA IDs; `legacy` in the JSON maps old `NSW-<code>` IDs (from the earlier NSW-only list) to ACARA IDs, and `loadSchools()`/admin grouping/CSV import resolve them. The My School School Location/Profile xlsx must NOT be used (terms forbid republishing; `--acara` now refuses). `--nsw` = NSW DoE government list fallback. Suburbs = ABS ASGS 2021 (CC BY 4.0). ACARA also offers a SIF 3.4.6 API (registration at asl.acara.edu.au/sif-registration) — not used; the termly JSON refresh is enough.
- Admin Overview map: Leaflet 1.9.4 (cdnjs) + OSM tiles + Leaflet.markercluster 1.5.3 (loaded by `loadCluster()` only once Leaflet is there; falls back to plain pins), `renderMap()`, `MAP_VIEWS`; pins are divIcons sized by students, nearby schools cluster into numbered bubbles that split on zoom; full screen (`setMapFs`, Esc/Back/button) with a side list (`renderMapList`: search, sort, tick to show/hide = `mapHidden`, click name = `focusSchool`); trackpad pinch (ctrl+wheel / Safari gesture events) zooms the map, never the page, over the map or anywhere in full screen; country pins dashed; "Find their schools" = back-fill modal (`openBackfill`). No rules change.
- Teacher CSV round trip (admin → Teachers → Export CSV / ⤒ Import CSV, or drop a .csv anywhere on the Teachers page): `portal/admin/teacherCsv.js` (`parseCsv`, `toCsv`, `exportRows`, `planImport` — pure, no Firebase). Matched by Teacher code; blank cell = no change; Status/Classes/Active students/Last sign-in ignored; a School ID on the official list fills the official school details + pin. Preview shows old → new per field; only ticked rows with real changes are written; name/school changes propagate to students.
- Adventure tasks retired from the Teacher Platform (2026-10-24): no "Set Adventure Task" tile, no "+ Adventure task" button, create/edit form removed (the Adventure storyline/progression replaces it). Tasks set earlier still show in Manage Tasks under "Adventure tasks set earlier" (View + Remove only; section hidden when a teacher has none) and still count in task-completion analytics. `createAdventureTask` / `updateAdventureTask` / `setAdventureTaskActive` functions, the `adventureAssignments` rules block and the game's task reader are left in place so old tasks keep working until removed.

## Feature notes: `docs/features/` (moved out of this file on 2026-12-10)
Each dated "NEW" block that used to sit here is now its own file, word for word. Read the one for the feature you are changing; a newer note on the same feature wins over an older one.
- `docs/features/0000-website-structure-and-adventure-source.md`: the old folder map (§5) and the Adventure source (§6).

**2026-12**
- 12-23 · SAME PRODUCT: CHORDS, SECANTS AND TANGENTS — Stage 5 teaching tool, Tool 4 of 5 of the Circle Geometry series, Phase 5 (MA5-CIR-P-01 `tangent-secant` + `angle-chord`, Path). Five tabs: Crossing chords (turn AB about P, PA × PB is a rectangle whose area stays the same, proof with △PAD ~ △PCB) · Two secants (test outside part × inside part, which changes, against outside part × whole length; slide P out of the circle and keep the proof) · Tangent and secant (C and D meet at T, the rectangle becomes a square, PT² = PA × PB, checked with Pythagoras) · Set it up (five questions: which equation? names change, one trap) · Find the length (one step, three or more, x with a linear or quadratic equation). At the end P is dragged anywhere: one number belongs to each point. Whole-number answers are the default; square roots are a setting; the converse is a setting, OFF. DOM-free core + `cutL`, `powP`, `turnFor`, `pairsAt`, `cen3`, reasons `RS`/`CONF`, figure makers `USE` to copy into the Phase 6 quizzes. Source `tools/tool-shell/src/same-product.html`; hook `window.__SPR__`; store `mmt.sameProduct.v1`. NESA's dot points don't name the theorems. Next: Phase 6, the quizzes and worksheet for Tools 3 and 4. — `docs/features/2026-12-23-same-product.md`
- 12-23 · LAYER BY LAYER: VOLUME — Stage 5 teaching tool, Tool 4 of the AREA, SURFACE AREA AND VOLUME series, Phase 5 (MA5-VOL-C-01 `composite-solids`, Core; tab 1 also under MA4-VOL-C-01 `prisms`, `cylinder` at `?tab=1&stage=4`, until Stage 4 gets its own volume tool, Jeff 23 Dec). Five tabs: One layer (cubes on the base, stack the layers; three solids with equal bases) · Uniform face (click it, slice from the front, the side and above, stand it up, cut it on dotted lines and the cut goes through the solid) · Sectors (halves, quarters, any angle; drag the angle) · Composite (volumes add; pipe or box with a hole; one uniform face as another way) · In context (cover or fill? first; a POOL with a shallow and a deep end filled to a depth, tank, fish tank, troughs, skip bin, steps, pipe, stand, shed, cheese; litres or cost; a depth slider with a graph; your own pool). SLICE AND FILL CORE (DOM-free): `faceOf`, `PRI`, `clipFace`, `spans`, `farFirst`; one sprite type `pr` draws any prism, solid, glass or part full; copy it into Tool 6 and the Volume A family. Source `tools/tool-shell/src/layer-by-layer.html`; hook `window.__LBL__`; store `mmt.layerByLayer.v1`; `?tab=1..5`. Next: Phase 6, the Volume A family. — `docs/features/2026-12-23-layer-by-layer.md`
- 12-23 · JUST TOUCHING: TANGENTS TO A CIRCLE — Stage 5 teaching tool, Tool 3 of 5 of the Circle Geometry series, Phase 4 (MA5-CIR-P-01 `tangent-secant` + `angle-chord`, Path). Five tabs: Two tangents (predict, swing PA round, RHS, OP bisects the angles, pull P onto and into the circle) · Alternate segment (which segment, follow the arms, slide C into A, proof with the diameter, obtuse angle, five questions with a trap) · Crossing circles (kite, SSS then SAS, common chord, pull apart until they touch) · Touching circles (common tangent, straight line, add or subtract the radii, roll it round) · Find it (one step, three or more, x in the angles or lengths). Points dragged at the end of every proof; converses are a setting, OFF. DOM-free core + `tanPts`, `tanV`, `comM`, `comH`, reasons `RS`/`CONF`, 23 figure makers `USE` to copy into the Phase 6 quizzes. Source `tools/tool-shell/src/just-touching.html`; hook `window.__JT__`; store `mmt.justTouching.v1`. Jeff (23 Dec): the reason is "angle in the alternate segment"; crossing circles get their own tab. NESA's dot points don't name the theorems. Next: Phase 5, Tool 4 Same Product. — `docs/features/2026-12-23-just-touching.md`
- 12-23 · AREA AND SURFACE AREA A — FOUR STUDENT QUIZZES (Composite Areas · Nets and Prisms · Cylinders and Composite Solids · Mixed) AND TWO WORKSHEET CREATORS (Composite Areas · Nets and Surface Area), MA5-ARE-C-01, Phase 4 of the AREA, SURFACE AREA AND VOLUME series. BUILT by `python3 tools/area-a-quiz/build.py` from THREE engines (`ENG.ciu` Cut It Up, `ENG.oio` Open It Out, `ENG.uri` Unroll It), each cut WITH its HANDS section, so students cut a shape, drag a face and click surfaces ON THE BOARD and Check marks it (a net folds up); listeners go through `HOOK.on` and only hear the board while that tool's step is live (`boardLive`). Then `python3 tools/worksheet-frame/rebuild.py . composite-areas nets-and-surface-area` FROM THE REPO ROOT (MAP `cpa`, `nsa`). Pages `online-quizzes/stage-5/measurement-space/area-and-surface-area/{composite-areas,nets-and-prisms,cylinders-and-composite-solids,mixed}.html` + `aaq/quiz-<scope>.js`. Jeff (23 Dec): choose the net at Sweet, drag and fold from Mild; cylinders are sections INSIDE the Nets and Surface Area worksheet; section M prints four TRUE-SIZE nets with glue tabs (cube 4 cm, box 5 × 3 × 6, prism 5, 5, 6 × 7, cylinder r 2.5 h 7), a page each. Exact areas are {a, b} for a + bπ: typed with a π key, any order. Open It Out changed too: a face carried to one place now has ONE choice there (the way it turns least), and lengths on a flat diagram have room. Registry `area-a-<slug>-quiz`; hook `window.__AAQ__`. Next: Phase 5, Tool 4 Layer by Layer (MA5-VOL-C-01). — `docs/features/2026-12-23-area-a-family.md`
- 12-23 · CHORDS AND ANGLES IN CIRCLES — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR, Phase 3 of the Circle Geometry series (MA5-CIR-P-01 `angle-chord`, Path), for Find the Centre and Follow the Arc. Quizzes `online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/{chords-and-the-centre,angles-on-an-arc,cyclic-quadrilaterals,chords-and-angles-mixed}.html` + `caq/`, BUILT by `python3 tools/circle-a-quiz/build.py`, which cuts both teaching tools' engines out of their tool-shell sources and also writes the worksheet's bank: change either tool's maths → re-run it, then `python3 tools/worksheet-frame/rebuild.py . chords-and-angles-in-circles`. **A value and its reason are marked separately** (Jeff, 23 Dec): the score is the values; `reasons:n/t` and the `cr-*` types are the reasons. Reasons from two choices at Sweet, three at Mild, four from Medium. Worksheet `worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html`, 14 sections with eight fill-the-gap proofs (full proofs wait for Phase 8). Results: `quizInsights.js` no longer reads `model:n/total` as a question type. Hooks `window.__CAQ__`, `window.__WS__`. Next: Phase 4, *Just Touching: Tangents to a Circle*. — `docs/features/2026-12-23-circle-a-family.md`
- 12-23 · UNROLL IT: CYLINDERS AND COMPOSITE SOLIDS — Stage 5 teaching tool, Tool 3 of the AREA, SURFACE AREA AND VOLUME series, Phase 3 (MA5-ARE-C-01 `cylinder-formula` + `cylinder-composite`, Core). Five tabs: Unroll the label (peel it off, once around the circle, 2πrh; Why? a prism from 3 sides to 20 to a circle) · Surface area (closed, open at the top, open at both ends, half; radius or diameter given; another way: both circles in slices make ONE rectangle 2πr × (r + h); double the radius or the height?) · Join them (cylinder on a box, two cylinders, half cylinder on a box: pull apart, take away 2 × the hidden piece; drag the cylinder about, the total never changes) · Holes (Jeff: pipes in, as a harder option; pipe or box with a hole: SA goes down only when the hole's radius is more than its length) · In context (ten; click the surfaces that are NOT needed). UNROLL AND JOIN CORE (DOM-free): `partsOf`, `rollLine`, `SOLID`, `touch`, `layFlat`; copy it into Tools 4, 5 and 6. Same day: sliders on Cut It Up, Open It Out and this tool keep hold when pressed away from the knob (`pointerdown` on `#bOv` gives focus first); Same Shape, Any Size tab 2 and Squares on the Sides tab 3 still have that fault. Source `tools/tool-shell/src/unroll-it.html`; hook `window.__URI__`; store `mmt.unrollIt.v1`; `?tab=1..5`. Next: Phase 4, the Area A family. — `docs/features/2026-12-23-unroll-it.md`
- 12-23 · OPEN IT OUT: NETS AND SURFACE AREA — Stage 5 teaching tool, Tool 2 of the AREA, SURFACE AREA AND VOLUME series, Phase 2 (MA5-ARE-C-01 `areas-surface-areas`, Core). Right prisms (cube, box, right-angled and isosceles triangle, trapezium, L, house). Five tabs: Open it out (the solid really opens into its net; which edges join; lengths come from the solid) · Is it a net? (plain card first, then it folds; two faces in the same place, a gap, a wrong size, one too few or too many; then fix it) · Make a net (DRAG a face to another edge, fold to check, collect them: 11 for a cube, 54, 29, …) · Surface area (face by face, then one strip = around the end × length, plus 2 ends; make it longer) · In context (which faces count?, then a cost or whole litres). FOLD CORE (DOM-free, section FOLD CORE): `makeSol`, `layNet`, `foldNet(L, f)`, `checkNet` (never looks a net up: folds it and checks that every edge meets one other and no two faces land together), `docksFor`, `allNets`, `netKey`; one picture for net and solid, seen by a camera that moves with the fold (`poseNet`, two fixed views); copy it into Tools 3 and 5. Same day: Cut It Up's cards now follow their sliders WHILE they are dragged. Source `tools/tool-shell/src/open-it-out.html`; hook `window.__OIO__`; store `mmt.openItOut.v1`; `?tab=1..5`. Next: Phase 3, Tool 3 Unroll It. — `docs/features/2026-12-23-open-it-out.md`
- 12-23 · FOLLOW THE ARC: ANGLES IN CIRCLES — Stage 5 teaching tool, Tool 2 of 5 of the Circle Geometry series, Phase 2 (MA5-CIR-P-01 `angle-chord`, Path). Five tabs: Which arc? (follow the arms; P past A; the reflex angle; five questions) · At the centre (predict, measure, then all four proofs: centre on an arm, inside, outside, reflex) · Same arc (equal; bow tie; inside and outside the circle; semicircle; the corner of a sheet of paper) · Cyclic quadrilaterals (opposite angles, exterior angle, OBCD isn't cyclic) · Find the angle (one to four steps, a reason for each, some with x). Points dragged at the end of every proof. DOM-free circle core + `arcNot`, `arcW`, `insA`, `quadA`, the reason bank `RS`/`CONF` and the figure makers `USE` to copy into the Phase 3 quizzes. Source `tools/tool-shell/src/follow-the-arc.html`; hook `window.__FTA__`; store `mmt.followTheArc.v1`. Jeff (23 Dec): prove all positions of the centre; the reflex angle is in the main lesson. The series menu `circle-geometry` started here. Next: Phase 3, the quizzes and worksheet for Tools 1 and 2. — `docs/features/2026-12-23-follow-the-arc.md`
- 12-23 · FIND THE CENTRE: CHORDS OF A CIRCLE — Stage 5 teaching tool, Tool 1 of 5 of the Circle Geometry series, Phase 1 (MA5-CIR-P-01 `angle-chord`, Path). Five tabs: Name the parts (one sliding line: tangent, secant, chord, diameter; arcs, segments, sector, the arc an angle stands on; Name it) · Halve a chord (predict, fold, RHS, converse SSS, perpendicular bisector; lengths, pipe, arch, parallel chords) · Equal chords (turn △OAB onto △OCD, equal angles and distances) · One tangent (tilt a line at T until S meets T) · Three points (broken plate, campsites, in a line = no circle). Every board a function of step + progress; figures always to scale. DOM-free circle core + reason bank `RS` to copy into Tools 2–5. Source `tools/tool-shell/src/find-the-centre.html`; hook `window.__FTC__`; store `mmt.findTheCentre.v1`; add the series `circle-geometry` to `MMT_SERIES` when Tool 2 exists. Jeff (23 Dec): five tools; reasons worded "angles standing on the same arc". Tab 1 without the two angles is also under Stage 4 MA4-LEN-C-01 `circles` at `?tab=1&stage=4` (Jeff, 23 Dec). Next: Phase 2, Follow the Arc. — `docs/features/2026-12-23-find-the-centre.md`
- 12-23 · CUT IT UP: AREAS OF COMPOSITE SHAPES — Stage 5 teaching tool, Tool 1 of the AREA, SURFACE AREA AND VOLUME series, Phase 1 (MA5-ARE-C-01 `areas-surface-areas`, Core). Four tabs: Add or take away (click any dotted line to cut, or take a corner off the rectangle around it; only the lengths that way needs, each with its reason; another way gives the same area; drag a corner) · Parts of circles (fraction of a circle, radius or diameter, semicircles slide into whole circles, a + bπ then a decimal on the MMT-100AU) · Shaded areas (holes lift out; 1, 4, 9, 16 circles leave the same; the bump that fills the bite; the leaf as two layers less one) · Plans and costs (a rate, or whole packs rounded up). Jeff (23 Dec): six tools; tools SHOW WHY formulas work, quizzes and worksheets only ask students to apply them; answers in terms of π mixed with other forms from Medium; a calculator toggle for students; ELPSA and Siemon are background for Claude, NOT a structure for tools. Flat-shape engine (`chords`, `cutUp`, `simple`, `deriveLen`, `wayOf`, exact `EX(a, b)` = a + bπ) is reused by the later tools. Source `tools/tool-shell/src/cut-it-up.html`; hook `window.__CIU__`; store `mmt.cutItUp.v1`; `?tab=1..4`; new series `area-volume`. Next: Phase 2, Tool 2 Open It Out. — `docs/features/2026-12-23-cut-it-up.md`
- 12-23 · PROPERTIES OF GEOMETRICAL FIGURES C — FOUR STUDENT QUIZZES AND TWO WORKSHEET CREATORS (Phase 8, the last of the series; MA5-GEO-P-02 Path). Quizzes `online-quizzes/stage-5/measurement-space/geometrical-figures-c/{congruence-similarity-proofs,properties,tests,mixed}.html` + `gcq/`, BUILT by `python3 tools/geo-c-quiz/build.py`, which cuts Prove It's and Definitions, Properties and Tests' engines (with their proof builder and checker) out of the tool-shell sources: **change a tool's engine → re-run build.py**. Proofs are written with the tool's own builder (bank at Sweet and Mild, tapping the figure from Medium) and marked by its `checkProof`; Tests Sweet/Mild = drag to break a false test. Registry `geo-c-<slug>-quiz` (achievementToolName `geo-c-<slug>-student-quiz`). Worksheets `worksheet-creators/stage-5/measurement-space/{congruence-similarity-proofs,definitions-properties-tests}.html` (src `congruence-similarity-proofs`, `definitions-properties-tests-ws`; cores `_csp_core.js`, `_dpw_core.js` generated by build.py): a proof frame that fades (statements + reason bank → half-written lines → numbered lines → ruled), the family tree to fill in, always/sometimes/never, counterexamples to sketch. The series is complete. — `docs/features/2026-12-23-geo-c-family.md`
- 12-21 · DUPLICATE-STUDENT PREVENTION: Add Student checks the school for the same student (match keys + year level that advances by itself, AU/NZ/UK/US), and **Add to my class** claims a waiting student or sends a transfer request the other teacher approves in Bring Students In › Transfers; no student code ever reaches the browser. NEEDS A FUNCTIONS DEPLOY (rolloverTeacher, createStudentForTeacher, updateStudentForTeacher, updateMyTeacherProfile), then `node tools/dup-report/backfill.js` to stamp existing students. Design `claude/duplicate-students-design.md`. — `docs/features/2026-12-21-duplicate-prevention.md`
- 12-21 · DEFINITIONS, PROPERTIES AND TESTS: TRIANGLES AND QUADRILATERALS — Stage 5 teaching tool, Tool 5 (the last) of the Properties of Geometrical Figures series, Phase 7 (MA5-GEO-P-02 `proofs`, Path). Four tabs: What is a definition? (everything true, marked → the definition made live: drag a corner and it stays the shape with every property ✓ → a weaker condition, live: drag and the name and the family tree change → can we say less? → the tree) · Prove a property (9: isosceles base angles, equilateral 60°, parallelogram sides/angles and diagonals, rectangle and rhombus are parallelograms, rectangle and rhombus diagonals, kite diagonal) · Prove a test (16 if/then tests: drag to TRY TO BREAK IT; 6 false ones break and name their counterexample and the fix, 10 true ones hold and are proved) · Use what's proven (find the angle or length, name the shape, a reason for every step). Jeff (20 Dec): REUSE PROVE IT'S BUILDER AND CHECKER for every congruence proof (bank or clicking, Settings); "break a false test"; the C family gets FOUR quizzes. Definitions are the series plan's (AMSI TIMES, trapezium inclusive). Drags are solved by least squares under the shape's conditions (`dragShape`, `shapeOK`), the name by `classify`. On a phone the board grows under the choices. Source `tools/tool-shell/src/definitions-properties-tests.html`; hook `window.__DPT__`; store `mmt.definitionsPropertiesTests.v1`; `?tab=1..4`, `?write=bank|click`; series `geometrical-figures` now 5 tools. Next: Phase 8, the C family. — `docs/features/2026-12-21-definitions-properties-tests.md`
- 12-20 · PROVE IT: CONGRUENCE AND SIMILARITY PROOFS — Stage 5 teaching tool, Tool 4 of the Properties of Geometrical Figures series, Phase 6 (MA5-GEO-P-02 `formal-proofs`, Path; the content statement "Construct formal proofs involving congruent and similar triangles" was ADDED to `resources/contentStatements.js`, and the whole-topic quiz and worksheet types re-mapped: `tools/whole-topic-worksheets/stage5.py`, `online-quizzes/stage-5/topic-quiz/s5-map.js`, `?v=` chain s5-map → s5.js → 41 banks → shells). Five tabs: Find the triangles (goal parts, which two triangles, lift them out turned/flipped to face the same way, match corners, name in matching order) · What do we know? (each fact with its NSW reason, then the test) · Write the proof (the class writes it FIRST when "Class tries first" is on: Settings › Your turn: write it by Choosing lines from a bank / Clicking the figure; then the model a line at a time) · Then what? (matching sides/angles of congruent triangles and a property, or x from equal ratios of similar triangles) · Spot the flaw (one mistake: order, test, reason, AAA for ≡, SSA order, circular, it looks equal, ≡ for ~; find, why, fix). Jeff (20 Dec): clicking from Medium onwards in the quizzes (bank at Sweet/Mild); LINE ORDER MATTERS ONLY FOR SAS (side, angle between, side; ratio, angle, ratio for ~) — S,S,A is rejected as SSA; NSW reason wording. The checker `checkProof(P, lines, concl)` reads the proof AS WRITTEN (true? known? right reason? used before it is proved? corners in matching order? the lines make the named test?). 23 figure families (`GENS`), every problem verified by its own model proof (`probOK`). The builder sits in the side panel when it is open (else on the board). Also: the Revision Generator geometrical-figures-a/c banks write ~ (not |||), and the C bank's bowtie SAS proof is now S, A, S. Source `tools/tool-shell/src/prove-it.html`; hook `window.__PRV__`; store `mmt.proveIt.v1`; `?tab=1..5`, `?write=bank|click`; series `geometrical-figures` now has 4 tools. Next: Phase 7, Tool 5 Definitions, Properties and Tests. — `docs/features/2026-12-20-prove-it.md`
- 12-20 · PROPERTIES OF GEOMETRICAL FIGURES B — FIVE STUDENT QUIZZES (Congruent Triangles · Similar Triangles · Areas and Volumes of Similar Figures · Angles in Polygons · Mixed) AND TWO WORKSHEET CREATORS (Congruent and Similar Triangles · Angles in Polygons), MA5-GEO-P-01 (Path), Phase 5 of the series. BUILT by `python3 tools/geo-b-quiz/build.py` from THREE engines (`ENG.etb` Enough to Be Sure, `ENG.ss` Same Shape tab 6, `ENG.awr` All the Way Round; one bundle per scope `gbq/quiz-<scope>.js`), then `python3 tools/worksheet-frame/rebuild.py . congruent-similar-triangles angles-in-polygons` FROM THE REPO ROOT (MAP `csq`, `aip`). Pages `online-quizzes/stage-5/measurement-space/geometrical-figures-b/{congruent-triangles,similar-triangles,areas-and-volumes,angles-in-polygons,mixed}.html`. Jeff (20 Dec): Angles in Polygons model = triangle cut at Sweet, walker at Mild, on request at Medium, none at Spicy; a reason chosen for EVERY step of a chain at EVERY level (right only when every angle and reason is right); triangles worksheet has CUT-OUT copies at true size and COMPASS CONSTRUCTIONS (key draws the triangle at true size; `consFits` keeps it ≤ 10 × 6 cm). NESA tests only: SSS, SAS, AAS, RHS; AAA, SSS, SAS, RHS (never ASA or AA). `ePic(…, {hide})` draws a picture with the quiz's masks, on paper too. Registry `geo-b-<slug>-quiz`. Next: Phase 6, Tool 4 Prove It (MA5-GEO-P-02). — `docs/features/2026-12-20-geo-b-family.md`
- 12-20 · ALL THE WAY ROUND: ANGLES IN POLYGONS — Stage 5 teaching tool, Tool 3 of the Properties of Geometrical Figures series, Phase 4 (MA5-GEO-P-01 `numerical-reasoning`, Path; tab 1 also under MA4-GEO-C-01 `apply-properties` at `?tab=1&stage=4`). Four tabs: Cut it into triangles (predict, measure, triangle by a parallel line through C, else n − 2 triangles from one corner, table, a point inside, drag / add / remove corners) · Exterior angles (a little walker walks round turning through each exterior angle, a dial adds to 360°, shrink to a point) · Regular polygons (find the angles, how many sides? from an interior or exterior angle, can it? where the walk never closes) · Reason it out (one angle at a time, reason chosen from a bank first, NSW wording, chain drawn). Jeff (20 Dec): little walker; reasons chosen from a bank; tab 1 listed under Stage 4. Reason bank `RS` is the one to reuse in Tool 4. Source `tools/tool-shell/src/all-the-way-round.html`; hook `window.__AWR__`; store `mmt.allTheWayRound.v1`; series `geometrical-figures` now has 3 tools. Next: Phase 5, the Geometrical Figures B family. — `docs/features/2026-12-20-all-the-way-round.md`
- 12-19 · ENOUGH TO BE SURE: CONGRUENT AND SIMILAR TRIANGLES — Stage 5 teaching tool, Tool 2 of the Properties of Geometrical Figures series, Phase 3 (MA5-GEO-P-01 `congruence`, `congruent-triangles`, `similar-triangles`; Path). Five tabs: Move it on top (slide, turn, flip; look-alikes; circles by radius; drag it yourself, handle snaps 15°, Flip) · Match and name (≡ in matching order, enlarge → ~, Your turn clicks corners) · Enough for congruent? · Enough for similar? (build from the facts with ruler, protractor, compass: students DRAG EACH PENCIL to draw the arcs, or Draw them for me; SSA two triangles, AAA any size) · Which test? (apart, sharing a side, crossing, nested; implied facts; then a side or angle). Jeff (19 Dec): drag to draw the arcs; congruence tests SSS, SAS, AAS, RHS ONLY (never ASA); similarity AAA, SSS, SAS, RHS (never AA); Scale Drawings ruler within 2 mm. Revision Generator geometrical-figures-b/-c changed AA → AAA (quiz banks and worksheet ?v= re-stamped). Source `tools/tool-shell/src/enough-to-be-sure.html` (edit it, build.py); hook `window.__ETB__`; store `mmt.enoughToBeSure.v1`; series `geometrical-figures` now has 2 tools. — `docs/features/2026-12-19-enough-to-be-sure.md`
- 12-19 · SIMILAR FIGURES AND SCALE — FOUR STUDENT QUIZZES (Similar Figures · Scale Factor and Missing Sides · Scale Drawings · Mixed) AND A WORKSHEET CREATOR (Similar Figures and Scale Drawings), MA5-GEO-C-01, Phase 2 of the Properties of Geometrical Figures series. BUILT by `python3 tools/geo-a-quiz/build.py` from Same Shape, Any Size's engine (`ENG.ss`; then `python3 tools/worksheet-frame/rebuild.py . same-shape-any-size` FROM THE REPO ROOT, MAP `ssa`). Pages `online-quizzes/stage-5/measurement-space/same-shape-any-size/{similar-figures,scale-factor,scale-drawings,mixed}.html` + `sfq/`, worksheet `worksheet-creators/stage-5/measurement-space/same-shape-any-size.html`. Jeff (19 Dec): Scale Drawings Sweet/Mild has a DRAGGABLE ON-SCREEN RULER (10 cm at the plan's scale, knob below its middle turns it, snaps to a line's end and flat; R quarter turns; arrows 1 mm); keep Same Angle (Same shape tab) second under MA5-GEO-C-01; no year levels, stage and outcome only. Enlarge on a grid = click where the corner goes; similarity statement from chips/typed at Mild+ (`fname`, not `first`, on STMT steps); reductions shown as fractions. Tool fix: `HIDE("v:k", kt)` on tab 2. Worksheet H prints the plan TRUE SIZE. Registry `geo-a-<slug>-quiz`. Next: Phase 3, Tool 2 Enough to Be Sure (+ RG banks AA → AAA). — `docs/features/2026-12-19-geo-a-family.md`
- 12-19 · SAME SHAPE, ANY SIZE: SIMILAR FIGURES AND SCALE — Stage 5 teaching tool, Tool 1 of the PROPERTIES OF GEOMETRICAL FIGURES series (MA5-GEO-C-01 `similar-properties` + `scale-factors`; tab 6 under MA5-GEO-P-01 `similar-shapes-solids` at `?tab=6`), Phase 1. Six tabs: Same shape? (photo copies stretched / added / multiplied, the sun, stack on the diagonal, drag your own, always-similar families) · Enlarge it (centre O on a grid, k slider incl. reductions, drag O, Your turn) · Match the corners (turned and flipped, similarity statement in matching order, one k) · Find a side (figures and contexts: nested, crossed, shadow, ramp, photo, circles; ratio table) · Scale drawings (yard, house plan, map; real↔drawn, find the scale, fit the page) · Areas and volumes (k², k³, Path). Jeff (19 Dec): five tools; NSW list-style proofs; NESA names — AAA, SSS, SAS, RHS, NEVER "AA" (RG banks geometrical-figures-b/-c still say AA: fix in Phase 3); inclusive quadrilateral definitions. Scale factor is TEAL (green = answer). Source `tools/tool-shell/src/same-shape-any-size.html`; hook `window.__SSA__`; new series `geometrical-figures` in toolMenus.js. Next: Phase 2, the Geometrical Figures A family. — `docs/features/2026-12-19-same-shape-any-size.md`
- 12-18 · PYTHAGORAS — FOUR STUDENT QUIZZES (The Hypotenuse and the Theorem · Find a Side · Right-Angled? · Mixed) AND A WORKSHEET CREATOR, MA4-PYT-C-01, Phase 12 of the trigonometry series. BUILT by `python3 tools/pythagoras-quiz/build.py` from Squares on the Sides' engine (then `python3 tools/worksheet-frame/rebuild.py . squares-on-the-sides` FROM THE REPO ROOT, MAP `sqs`). Pages `online-quizzes/stage-4/measurement-space/squares-on-the-sides/{the-theorem,find-a-side,right-angled,mixed}.html` + `pyq/`, worksheet `worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html`. Jeff (18 Dec): word problems in all four at Medium/Spicy; at Sweet/Mild the cut-and-move proof is a DRAG-THE-PIECES PUZZLE (`PY.puzGeo`/`puzSVG`, snap, keys, Do it for me = helped, `puzzle:n/m`); Year 8 = decimals, EXACT √n asked and accepted from Medium (√ key; √41, 2√10, sqrt(41)). The worksheet's D prints the pieces with dashed cut lines to cut out and paste (key: in place). Tool fixes: `HIDE("v:…")` hooks; a corner/frame context now always has the diagonal as the longest (third) measurement. Registry `pythagoras-<slug>-quiz` (the whole-topic `pythagoras-quiz` unchanged). — `docs/features/2026-12-18-pythagoras-family.md`
- 12-18 · SQUARES ON THE SIDES: PYTHAGORAS' THEOREM — Stage 4 teaching tool, Tool 7 of the trigonometry series (MA4-PYT-C-01 `define` + `problems`; `?p=box` cross-listed under MA5-TRG-P-01 `three-dimensional`), Phase 11. Six tabs: The hypotenuse (Your turn with turned/flipped and no-right-angle triangles) · Squares on the sides (grid, tilted square = square around it less 4 triangles, drag, open/close the angle) · Cut and move (Jeff: the squares on the sides CUT AND MOVED — Perigal's dissection, pieces slide without turning; slider, any right triangle; second proof with four triangles is a setting, off) · Find a side (estimate, squares, add/take away, exact √n and 1/2 dp, MMT-100AU keys) · Right-angled? (Jeff: the CONVERSE and PYTHAGOREAN TRIADS; compass build, compare squares, triad family) · Problems (draw a diagram first; Pythagoras twice in a box). Source `tools/tool-shell/src/squares-on-the-sides.html`; hook `window.__SQS__`; squares exact to 6 dp (`rx`). Same day: Unit Circle worksheet section J (Two answers in a triangle) ON by default (Jeff). Next: Phase 12, the Pythagoras family (quizzes + worksheet). — `docs/features/2026-12-18-squares-on-the-sides.md`
- 12-18 · TRIGONOMETRY D — FOUR STUDENT QUIZZES (The Unit Circle and Graphs · Exact Values · Trigonometric Equations · Mixed) AND THE UNIT CIRCLE WORKSHEET CREATOR EXTENDED, MA5-TRG-P-02, Phase 10 of the trigonometry series. BUILT by `python3 tools/trig-d-quiz/build.py` from One Ratio, Two Angles (`ENG.ort`) and Any Triangle (`ENG.any`); Unit Circle Applications' CODE IS NOT TOUCHED (only its build-links menus: it now lists the Unit Circle and Graphs and Mixed quizzes). Jeff (18 Dec): exact values from CARDS at Sweet/Mild (eight cards + a sign), TYPED at Medium/Spicy in the Surds maths box (√ key, `undefined` key); Exact Values Sweet = 30°, 45°, 60° and the axes only; Equations Sweet/Mild CLICK EVERY SOLUTION on the circle (`PD.pick`), typed lists from Medium (No solutions button). Exact Values has no calculator. SVG labels with √ are drawn (`radTxt` in pics.js, `labMM` on paper). Worksheet (edited directly; letters now A–L via `LT`, internal keys unchanged): new D The special triangles (key K), F Partner angles (+ tan(180° − A)), new J Two answers in a triangle (key L, off; `ambSVG` draws the swing in the key). Registry `trig-d-<slug>-quiz`. Next: Phase 11, Tool 7 Squares on the Sides (Stage 4 Pythagoras, MA4-PYT-C-01). — `docs/features/2026-12-18-trig-d-family.md`
- 12-18 · ONE RATIO, TWO ANGLES: EXACT VALUES AND TRIGONOMETRIC EQUATIONS — Stage 5 teaching tool, Tool 6 of the TRIGONOMETRY series (MA5-TRG-P-02 `trig-equations` + `unit-circle`), Phase 9. Four tabs: Special triangles (half a square, half an equilateral triangle, Pythagoras, read the ratios, scale to hypotenuse 1, into the unit circle, the axes; Your turn = eight exact value cards), Partner angles (reflect in y = x: sin A = cos(90° − A); in the y-axis: sin(180° − A) = sin A, cos and tan change sign; first-quadrant / top-half views), Exact values anywhere (turn the stick, −360° to 360°; quadrant, related angle, the same special triangle), Solve it (the line y = k / x = k / slope k on the circle AND the graph, count the cuts, related angle exact or SHIFT sin, two quadrants, two angles; one step first). A drawn SVG maths typesetter for exact values on the board (`{a|b}` fractions, `√{…}` roots). Source `tools/tool-shell/src/one-ratio-two-angles.html`; hook `window.__ORT__`; series `trigonometry` lists it seventh. Same day: the Trig C 3D quiz's Spicy questions start by choosing the matching sketch from four; and (Jeff) the older unit circle tool is renamed UNIT CIRCLE APPLICATIONS (title only, same URL `unit-circle-trig-ratios/`). ITS CODE IS LEFT EXACTLY AS IT WAS: DO NOT EDIT IT (a −360° change made that morning was reverted; negative angles live in this tool's tab 3). Next: Phase 10, the Trigonometry D family. — `docs/features/2026-12-18-one-ratio-two-angles.md`
- 12-18 · TRIGONOMETRY C — FOUR STUDENT QUIZZES (Trigonometry in 3D · Sine and Cosine Rules · Area Rule and Which Rule? · Mixed) AND TWO WORKSHEET CREATORS (Trigonometry in 3D · Sine, Cosine and Area Rules), MA5-TRG-P-01, Phase 8 of the trigonometry series. BUILT by `python3 tools/trig-c-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . trigonometry-in-3d sine-cosine-and-area-rules`) from BOTH tools' engines (`ENG.itb`, `ENG.any`); `pics.js` `PC.solid/tri/tower`. Jeff (18 Dec): Which rule? keeps right-angle trigonometry as one of four choices; at Sweet and Mild the 3D quiz has students CLICK THE THREE CORNERS of the right triangle first (a wrong triangle is refused with its reason; "Show me the triangle" after one wrong try); NO dropped height on the sine and cosine rules worksheet. Square roots are drawn (`radify` in the quiz, `SQ`/`RADS` on paper). Registry `trig-c-<slug>-quiz`. Next: Phase 9, Tool 6 One Ratio, Two Angles (MA5-TRG-P-02). — `docs/features/2026-12-18-trig-c-family.md`
- 12-17 · ANY TRIANGLE: SINE, COSINE AND AREA RULES — Stage 5 teaching tool, Tool 5 of the TRIGONOMETRY series (MA5-TRG-P-01 `sine-cosine-area`; tab 5 cross-listed under MA5-TRG-P-02 `trig-equations` at `?tab=5`), Phase 7. Five tabs: Sine rule (drop a height, h two ways, a full pair, the third angle first when needed, an acute angle only; drag any corner and side ÷ sin stays equal), Cosine rule (no full pair; swing to 90° for Pythagoras, close or open with the correction 2ab cos C; the proof with sin² + cos² = 1; three sides: compare c² with a² + b² first), Area rule (½ × base × height, the height b sin C, outside when obtuse; area graph), Which rule? (eleven made-up contexts incl. a yacht on bearings; sketch, what we know, vote, why, use it), Two answers? (Trigonometry D: swing a gate from C, h = b sin A decides none/one/two, the isosceles triangle gives 180° − B, A + B < 180° check; an angle from the area gives C and 180° − C). Corners by ROLE (L, R, T; side s[X] faces angle a[X]); `solveTri` handles SSS/SAS/ASA/AAS/SSA; SWINGING STEPS (`swing:true`) are drawn at their own in-between angle so a side keeps its length (`angAt`, `blend(…, keep)`, `resAt`). Calculator keys put ")" after a function's angle when more follows. Source `tools/tool-shell/src/any-triangle.html`; hook `window.__ANY__`; series `trigonometry` lists it fifth. Next: Phase 8, the Trigonometry C family. — `docs/features/2026-12-17-any-triangle.md`
- 12-17 · INSIDE THE BOX: TRIGONOMETRY IN 3D — Stage 5 teaching tool, Tool 4 of the TRIGONOMETRY series (MA5-TRG-P-01 `three-dimensional`), Phase 6. Jeff 17 Dec: THREE FIXED VIEWS (front right, front left, from above; smooth turns, never free rotation; view buttons bottom left, V), tab 4's ground is a PLAN WITH NORTH LINES (the from-above view), every question OPENS ON A REAL OBJECT with the solid underneath. Four tabs: Find the triangle (box/pyramid/tent; upright meets the floor; turn it; lift it out; Your turn = click three corners, a right triangle lifts out with a reason), Two steps (Pythagoras twice, the first length squared kept exact), Angles in 3D (a line and its shadow; a face measured at right angles to the edge), Towers and bearings (two angles of elevation, AB across the ground, bearings). Orthographic camera `camOf`; the SCALE NEVER CHANGES for a solid (`extOf`); `ra3`/`arc3` drawn in the plane of their arms; lifted triangles glide to a flat box (`flatGeom`, `linkLifts`, `late` labels); real objects drawn from the same projection (`decorSVG`). Tabs 2 and 3 open with a "Your turn: find the triangle" step (click its three corners; another right triangle is named and refused; Settings › Find the triangle yourself first, on). Source `tools/tool-shell/src/inside-the-box.html`; hook `window.__ITB__`; series `trigonometry` lists it fourth. — `docs/features/2026-12-17-inside-the-box.md`
- 12-17 · TRIGONOMETRY B — THREE STUDENT QUIZZES (Elevation and Depression · Bearings · Mixed), TWO WORKSHEET CREATORS (Angles of Elevation and Depression · Bearings) AND A CLINOMETER LESSON PLAN (MA5-TRG-C-02), Phase 5 of the trigonometry series. BUILT by `python3 tools/trig-b-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . angles-of-elevation-and-depression bearings`) from BOTH tools' engines (`ENG.lul`, `ENG.wwb`; each tool's CSS scoped by `#boardCard[data-eng]`; Which Way gained HIDE hooks `v:dist/e/n/a/bear/ret`). New inputs: `bear` (drag a pointer on a compass rose, or three digits) and `comp` (N/S, angle, E/W); `pics.js` `PB.sight/plan/rose` (plans place labels clear of lines, `o.tight`, roses take paper `keys`). No echo: an answer is never a number in the words. Worksheets: compass roses to draw on whose marks fade, journeys started for you, two-sighting scenes to scale, frames that fade. Lesson plan `look-up-look-down/clinometer-lesson-plan.html`: a printable clinometer reading 0 in the middle, a recording sheet and a two-sightings recording sheet (x = m ÷ (1 ÷ tan α − 1 ÷ tan β), plus guess-check-improve). Back bearings at Sweet/Mild are DRAGGED on the rose (live readout; at Sweet a grey line shows the way you arrived). Registry `trig-b-<slug>-quiz`. — `docs/features/2026-12-17-trig-b-family.md`
- 12-17 · WHICH WAY? TRUE AND COMPASS BEARINGS — Stage 5 teaching tool, Tool 3 of the TRIGONOMETRY series (MA5-TRG-C-02 `bearings`). Four tabs: True and compass (a compass rose; the pointer turns clockwise from north for the true bearing, from the nearer of N and S towards E or W for the compass bearing; the quarter and its rule; drag the pointer; the four rules), Turn around (a north line at each end, parallel; alternate angles; ± 180°; the compass letters swap; drag B around A), Draw it from the words (the question on the board a clause at a time beside the sketch it makes; the right angle from the two bearings; the right triangle), Solve it (one leg: d sin α and d cos α; two legs at right angles, given as true bearings, compass bearings (N60°E then S30°E) or directions: Pythagoras, tan⁻¹, the angle turned back into a bearing and the bearing back, carried in Ans). Arcs grow from north with a counting label (`bArc`, `cntLab`); new sprites `nl leg ray ring pm grid`; `declutter` keeps words out from under the cards (`G.obst`). Source `tools/tool-shell/src/which-way-bearings.html`; hook `window.__WWB__`; series `trigonometry` lists it third. Next: Phase 5, the Trigonometry B family. — `docs/features/2026-12-17-which-way-bearings.md`
- 12-17 · LOOK UP, LOOK DOWN: ANGLES OF ELEVATION AND DEPRESSION — Stage 5 teaching tool, Tool 2 of the TRIGONOMETRY series (MA5-TRG-C-02 `elevation-depression`). Three tabs: Up or down (both angles from the horizontal; predict A or B; the red ✗ angle from the vertical; alternate angles make depression = elevation from below; drag a drone above and below eye level), Find the triangle (sketch, start at eye level / add the eye height back, find the right triangle, move the angle of depression inside it, lift it out, name, choose the ratio, estimate, keys, put the answer back; ten made-up contexts), Two sightings (walk towards a tower, two boats from a cliff, across to another building: two triangles share a side, carried in Ans; ▶ Press plays the whole chain). Source `tools/tool-shell/src/look-up-look-down.html` (engine, board, working, motion and calculator copied from Same Angle, Same Shape, with new sprites `pg ci rs eye gl`); hook `window.__LUL__`; series `trigonometry` now lists it second. Next: Phase 4, Tool 3 "Which Way? Bearings". — `docs/features/2026-12-17-look-up-look-down.md`
- 12-17 · TRIGONOMETRY A — FOUR STUDENT QUIZZES (Name the Sides and Ratios · Find a Side · Find an Angle · Mixed) AND THE RIGHT-ANGLED TRIGONOMETRY WORKSHEET CREATOR (MA5-TRG-C-01), Phase 2 of the trigonometry series. BUILT by `python3 tools/trig-a-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . right-angled-trigonometry`) from the Same Angle, Same Shape engine (`ENG.tr`; the tool gained HIDE hooks `v:sw/sc/cres/ans/dms/r1-r3/s/c/t/big`). Naming by clicking the triangle's sides (`PC.tri` in `pics.js`), fraction and degrees-and-minutes inputs, slips matched at the student's precision; the MMT-100AU docks beside the question (Put in answer uses the new `MMTCalc.value`/`.form`; the model's keys play on it once checked). Registry `trig-a-<slug>-quiz`; pages `online-quizzes/stage-5/measurement-space/trigonometry/`. Worksheet: hyp/opp/adj boxes on mm triangles, a similar-triangles table, frames that fade Sweet → Spicy, sketch boxes for contexts from Medium. Next: Phase 3, Tool 2 "Look Up, Look Down" (MA5-TRG-C-02). — `docs/features/2026-12-17-trig-a-family.md`
- 12-17 · SAME ANGLE, SAME SHAPE: THE TRIGONOMETRIC RATIOS — Stage 5 teaching tool, Tool 1 of the TRIGONOMETRY series (MA5-TRG-C-01; `?tab=1` also MA5-GEO-C-01). Five tabs: Same shape (similar right triangles keep their ratios; drag the size or the angle), Name the sides (practice with a score), The 1-triangle (its sides ARE sin and cos; tan on x = 1), Find a side (scale the 1-triangle up), Find an angle (turn a 1-triangle until its ratio matches; SHIFT fn⁻¹; degrees and minutes). The MMT-100AU calculator docks beside the board (C) and every keys line has ▶ Press (`MMTCalc.play`); the calculator gained a °′″ key, `?embed=1` and `window.MMTCalc` the same day. Labels placed by `declutter()` (priorities and alternative places). Source `tools/tool-shell/src/same-angle-same-shape.html`; hook `window.__SAS__`. Series `trigonometry` in toolMenus.js (with the Unit Circle tool). Next: Phase 2, the Trigonometry A family. — `docs/features/2026-12-17-same-angle-same-shape.md`
- 12-17 · CHECKERS — PASS AND PLAY: END TURN + "SPOT THE MISSED JUMP" (the huff). A move waits for End turn (Undo until then; the mover's clock runs until then; the board turns at End turn), in a row under the turn card (the bottom bar is below the fold on a 1024×768 or 1080×810 iPad). Setup choice "Jumps": Spot the missed jump (default; no capture forced, a jump may stop part-way; the next player may press Missed jump?, offered EVERY turn so it gives nothing away, and tap the piece to take it free; one try a turn; notes `H15 18-14`) or Must jump (official). Play the Computer and Play a Friend unchanged. AR/FA drafted by Claude, to be checked. — `docs/features/2026-12-17-checkers-end-turn-missed-jump.md`
- 12-17 · DATA ANALYSIS C — THREE STUDENT QUIZZES (Samples and Sampling · Surveys and Reports · Mixed), THE SAMPLES AND SURVEYS WORKSHEET CREATOR, THE STATISTICAL INQUIRY PLANNER AND ITS LESSON PLAN (MA5-DAT-P-01). THE DATA SERIES IS COMPLETE. Quizzes and worksheet BUILT by `python3 tools/data-c-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . samples-and-surveys`) from the tool's engine (`ENG.ss`; stand-ins include `qKey`; `HOOK.noAgain` hides the tool's "again" chips); the model masks answer figures (`it.mask`, `maskV`, `hideNums`) and bumps the scene cache on a new question or unlock (`revKey`); a report on the card shrinks its type (`--rf`) then goes side by side; registry `data-c-<slug>-quiz`. The Planner and the lesson plan are frame pages (`tools/worksheet-frame/src/statistical-inquiry-{planner,lesson-plan}.html`, built with `build.py`): low-risk measurement questions or the group's own, guided/partial/open, an ethics and privacy page, and a teacher page with a DRAFT marking guide (not an official NESA guide). — `docs/features/2026-12-17-data-c-quizzes-worksheet-planner.md`
- 12-17 · WHO DID YOU ASK? SAMPLES AND SURVEYS — Stage 5 tool 5 of the DATA ANALYSIS series, the only Data C tool (MA5-DAT-P-01 Path, `interactive-tools/stage-5/statistics-probability/samples-and-surveys/`): one made-up town of 400 (Wattleford, four suburbs, three age groups, one icon each) and six council questions (`CTX`); five tabs (census or sample: ask everyone vs 40 at random, sort situations, name population and sample · how to choose: random, systematic, stratified, convenience, self-selected drawn on the town, compare with the town, Take another sample (A) or the same town another way, a record in the working · how many?: 100 surveys of 10/40/160 as dot plots, middle 90, a biased way stays wrong at 160 · what did you ask?: leading/loaded/double-barrelled/missing choices, changed answers ringed; non-response · read the report: a checklist then fixed; deciding with data). Predict first and say it in a sentence on by default; rounded percentages written with ≈ (`pcEq`). Engine kept in the Data A cut shape; test hook `window.__SS__`. Phase 8 built the same day (line above). — `2026-12-17-samples-and-surveys.md`
- 12-16 · DATA ANALYSIS B — FOUR STUDENT QUIZZES (Variables and Cause · Scatter Plots and Lines of Best Fit · Describe and Predict · Mixed) AND THE TWO VARIABLES WORKSHEET CREATOR (MA5-DAT-C-02), all BUILT by `python3 tools/data-b-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . two-variables`) from the tool's engine (`ENG.tv`; build.py also stops the tool's growForOverlay on a laptop, `HOOK.noGrow`); the quizzes' makers (`parts/b4*`) also go into the worksheet bank; inputs to plot, drag a line of best fit and click a point (clicks through getScreenCTM); a plain scatter plot is drawn once (in the model) at Sweet/Mild; `fitPic` keeps every question on one 1366×768 screen (size on the card as `--fitH`, never on the svg); quizzes in `online-quizzes/stage-5/statistics-probability/data-analysis/` (registry `data-b-<slug>-quiz`); the paper's answer line is `PLINE` (`LINE` is the quiz's line item). Next: Phase 7, Tool 5 Who Did You Ask? (MA5-DAT-P-01). — `docs/features/2026-12-16-data-b-quizzes-worksheet.md`
- 12-16 · SCIENTIFIC CALCULATOR — THE MMT‑100AU (`calculator/index.html`, ONE file, no `?v=` chain): a hand-held-style calculator in MMT colours that the homepage card opens in a 430×820 calculator-shaped window (delegated handler before `</body>` in index.html; blocked pop-up → normal tab). Natural textbook display on an editable token tree (fractions grab the digits before them, mixed numbers, √ and ʸ√, indices), exact BigInt fractions with S⇔D and a b/c (fraction shown to 10 digits), DEG/RAD trig, %, x!, nPr/nCr, ×10ˣ, Ans, M, replay history; MODE: Statistics (FREQ column; n, Σx, Σx², x̄, σx, sx, five-number summary — median left out of both halves) and Table (f(x), Start/End/Step, 40 rows). Deliberately no quiz/worksheet family and not in toolLinks — `2026-12-16-scientific-calculator.md`
- 12-16 · TWO VARIABLES: SCATTER PLOTS AND LINES OF BEST FIT — Stage 5 tool 4 of the DATA ANALYSIS series, the only Data B tool (MA5-DAT-C-02, `interactive-tools/stage-5/statistics-probability/two-variables/`): five tabs (one or two? sort questions, which goes across, a pair becomes a dot; an association that isn't a cause, the third variable coloured in · plot it: click to plot from the table, wrong-click messages · line of best fit: three tempting lines, drag your own by two handles with a count above/below, outliers with and without; mean point and equation are settings OFF by default · describe it: direction, strength by eye on a ladder, form, outliers; match six plots, steeper is not stronger · predict: inside the data, far outside until impossible, backwards, weak). 21 made-up contexts (`BV`). OUR DATA (Y): the class's own pairs, numbers only (letters refused), kept ONLY in this computer's localStorage `mmt.twoVariables.ours.v1` (Jeff 2026-12-16), Clear twice deletes. Engine kept in the Data A cut shape. Next: Phase 6, the MA5-DAT-C-02 family. — `2026-12-16-two-variables.md`
- 12-16 · DATA ANALYSIS A — FOUR STUDENT QUIZZES (Standard Deviation · Quartiles and Box Plots · Comparing Datasets · Mixed) AND THREE WORKSHEET CREATORS (MA5-DAT-C-01), all BUILT by `python3 tools/data-quiz/build.py` (then `tools/worksheet-frame/rebuild.py . standard-deviation quartiles-box-plots comparing-datasets`) from the three tools' engines (`ENG.sd/qb/cmp`); the quizzes' question makers (`parts/d4a–d4c`) also go into every worksheet bank, so paper and quiz ask the same; `pics.js` = the shared dot plots, box plots, graphs and tables; quizzes in `online-quizzes/stage-5/statistics-probability/data-analysis/` (registry `data-a-<slug>-quiz`), a draggable five-handle box-plot input, a calculator with a Statistics mode (n, Σx, x̄, σx, sx), the median-in-both-halves quartile method a free nudge; worksheets in `worksheet-creators/stage-5/statistics-probability/` — `docs/features/2026-12-16-data-a-quizzes-worksheets.md`
- 12-16 · WHICH IS BETTER? COMPARING DATASETS — Stage 5 tool 3 of the DATA ANALYSIS series (MA5-DAT-C-01, `interactive-tools/stage-5/statistics-probability/comparing-datasets/`): three tabs (side by side: parallel box plots over faint dots, centres, spreads, shapes, overlap by dropping a median onto the other box, a sentence with gaps, the decision incl. better typically vs more consistent · which measure? mean vs median with a tail, pull it in or drag dots · what can we say? True/False/Can't tell from box plots, then the dots, then is the difference real). 12 made-up comparison contexts (`CMP`). Next: Phase 4, the MA5-DAT-C-01 family. — `2026-12-16-comparing-datasets.md`
- 12-16 · QUARTILES AND BOX PLOTS: THE MIDDLE HALF — Stage 5 tool 2 of the DATA ANALYSIS series (MA5-DAT-C-01; `?tab=4` under MA4-DAT-C-02, `interactive-tools/stage-5/statistics-probability/quartiles-box-plots/`): four tabs (build it from cards: order, halve, halve again, the five numbers drop onto a box plot, a quarter in each section · from a dot plot, column graph, stem-and-leaf, a box plot or grouped data · range or IQR? a far value vs the spread middle, 1.5 × IQR rule a setting (off) · shape: dot plot, histogram and box plot, skew named for the tail, two datasets with the same box plot). Median left out of both halves when n is odd. Next: Tool 3 Which Is Better? Comparing Datasets, then the MA5-DAT-C-01 family. — `2026-12-16-quartiles-box-plots.md`
- 12-16 · STANDARD DEVIATION: HOW SPREAD OUT? — Stage 5 tool 1 of the DATA ANALYSIS series (MA5-DAT-C-01; `?tab=1` under MA4-DAT-C-02, `interactive-tools/stage-5/statistics-probability/standard-deviation/`): dot plots on a beam; four tabs (the mean as a balance point, predict and let it tip · σ as a typical distance, a band, change the data and watch σ · compare two datasets, finish the sentence · work it out as squares shared out equally, then STDEV.P and σx). Population σ throughout. New toolMenus series "data". Next: Tool 2 Quartiles and Box Plots, then the MA5-DAT-C-01 family. — `2026-12-16-standard-deviation.md`
- 12-16 · NUMBERS OF ANY MAGNITUDE — FOUR STUDENT QUIZZES (Scientific Notation · Rounding and Significant Figures · Absolute and Percentage Error · Mixed) AND THREE WORKSHEET CREATORS, all BUILT by `python3 tools/magnitude-quiz/build.py` from the three tools' engines (each wrapped as `ENG.sn/rsf/err`; the build also writes the worksheet banks `_nm{sn,rs,er}_core.js` and sources, then `tools/worksheet-frame/rebuild.py`). The model fades Sweet → Spicy and stops before the answer; scientific notation typed in a maths box; a calculator with ×10ˣ. The topic is complete. — `2026-12-16-magnitude-quizzes-worksheets.md`
- 12-16 · ZERO PRODUCT — FOUR STUDENT QUIZZES (Zero Product and Monic · Non-monic · Choose a Method · Mixed) BUILT from the tool by `tools/zero-product-quiz/build.py` (the tool's area model, graph and working beside the question at Sweet and Mild, on request at Medium; every answer in one box with an or / ± / √ keypad, factorised forms with a live preview), and a WORKSHEET CREATOR (A–L: the area model's grid, a product is 0, factorise, one side 0, non-monic, b² − 4ac, the formula and completing the square, word problems, spot the mistake, work backwards, reducible, fluency). Its bank `_zp_core.js` is generated by the quiz build.py. Tool fixes: a trap question can no longer let the tempting mistake land on a right answer; negatives print with a real minus (`mH`). THE EQUATIONS SERIES IS COMPLETE. — `2026-12-16-zero-product-quizzes-worksheet.md`
- 12-16 · SCIENTIFIC NOTATION: THE SIZE LINE — Stage 5 tool 1 of 3 for NUMBERS OF ANY MAGNITUDE (MA5-MAG-C-01, `interactive-tools/stage-5/measurement-space/scientific-notation/`): a size line where every step is × 10; four tabs (very big and very small things with prefixes and an estimate first · write it, digits travelling past a fixed point · order, power first · calculate, a marker moving along the line). Exact decimal arithmetic (`mkD`). Next: Tool 2 Rounding and significant figures, Tool 3 Absolute and percentage error, then the families. — `2026-12-16-scientific-notation.md`
- 12-16 · ABSOLUTE AND PERCENTAGE ERROR — tool 3 of 3 for Numbers of any magnitude (`interactive-tools/stage-5/measurement-space/absolute-percentage-error/`): 16 instruments drawn on the board (rulers, thermometers, cylinders, scales, digital displays); precision = the smallest division (zoom in, count the spaces); absolute error = half a division (shade where the true value could be, move it about); percentage error on a double number line (the measurement is 100%), and which of two measurements is more accurate. No temperatures in the percentage tab (0 °C is not nothing). Families (three quizzes + Mixed, three worksheets) come next. — `2026-12-16-absolute-percentage-error.md`
- 12-16 · ROUNDING AND SIGNIFICANT FIGURES — tool 2 of 3 for Numbers of any magnitude (`interactive-tools/stage-5/measurement-space/rounding-significant-figures/`): rounding is finding the nearer mark on a number line that zooms in to the level of accuracy (halfway, how far to each mark, the digit rule after); significant figures as digit tiles (which zeros count, three units of one measurement); round during or at the end, and truncating. Families come after Tool 3 (Jeff). — `2026-12-16-rounding-significant-figures.md`
- 12-16 · ZERO PRODUCT — QUADRATIC EQUATIONS (Equations series Tool 3; base page and `?tab=2` MA5-EQU-P-01 `monic-quadratic`, `?tab=3` and `?tab=4` MA5-EQU-P-02 `quadratic-methods`): the AREA MODEL and Tool 2's GRAPH side by side (layout classes `.pics.sbs`/`.pics.stk`, never `side`, which the shell hides). A product is 0 only if a factor is 0: the left side is a rectangle drawn to scale at one x (negative side runs the other way, negative area pink and hatched, a side of 0 collapses it; the graph's height is the area). Zero product (numbers first, try values, the two branches as an "or" row; "= 8" and its tempting mistake) · Factorise first (make one side 0, the grid: corners, factor-pair chips, split, sides; x² = 5x "don't divide by x"; word problems) · Non-monic (a × c; ÷ a common number, × −1) · Choose a method (method row Best/Factorise/Complete the square/Formula/Graph, key M; quick test b² − 4ac; surds drawn; formulas and stories; x⁴ − 13x² + 36 with u = x², curve field `fq`). `mkB` here: what is set BEFORE `B.step` is that step's picture. Hook `__ZP__`. Tool only; next is its family (Zero Product and Monic · Non-monic · Choose a Method · Mixed quizzes + worksheet) — `2026-12-16-zero-product.md`
- 12-15 · WHERE THE TWO SIDES MEET — THREE STUDENT QUIZZES (Solve by Graphing · Squares and Cubes · Mixed) BUILT from the tool by `tools/two-sides-quiz/build.py` (sets typed with a ± √ ∛ keypad, inequalities with sign buttons, click where graphs meet; worked examples swap to the own question once checked), and a WORKSHEET CREATOR (A–J: each side a rule, read where they meet, one/none/every, inequalities on number lines, squares, cubes, parabolas, estimate then exact, spot the mistake, fluency). Its bank `_tsm_core.js` is generated by the quiz build.py. Tool fix: `cubeAt` writes 2 − ∛10, not 2 + −∛10. The family is complete; next is Tool 3 "Zero Product: Quadratic Equations" — `2026-12-15-where-the-two-sides-meet-quizzes-worksheet.md`
- 12-14 · WHERE THE TWO SIDES MEET — SOLVING EQUATIONS WITH GRAPHS (Equations series Tool 2; base page MA5-EQU-P-01 `cubic` `inequalities` `monic-quadratic`, `?tab=1` MA5-EQU-C-01 `three-steps`, `?tab=4` MA5-EQU-P-02 `quadratic-methods` and MA5-NLI-C-01 `connections`): each side of an equation is a graph, the answer is where they meet, and every move that keeps it true changes both graphs but not the meeting. Lines (try values, none, every number) · Squares and cubes (two, one or none; one cube root for any k; the square root splits the flat line in two, which is the ±; exact and 2 d.p.) · Above and below (the band, open/closed circle, ÷ negative turns both graphs over) · How many? (count, move the line, complete the square, b² − 4ac setting). Try an x by clicking; your own on every tab. Hook `__TSM__`. Tool only; next is its family (Solve by Graphing · Squares and Cubes · Mixed quizzes + worksheet) — `2026-12-14-where-the-two-sides-meet.md`
- 12-14 · TWO LINES, ONE POINT — FIVE STUDENT QUIZZES (Graphically · Substitution · Elimination · Word Problems · Mixed) BUILT from the tool by `tools/two-lines-quiz/build.py` (the model has a graph view and a working view; click the crossing on the plane; pairs, equations typed in x and y), and a WORKSHEET CREATOR (A–K: tables of pairs, graph and read, estimate then exact, substitution, receipts as bars, elimination, one/none/many, stories, spot the mistake, the missing number). Its bank `_tlop_core.js` is generated by the quiz build.py. The family is complete; next is Tool 2 "Where the Two Sides Meet" — `2026-12-14-two-lines-one-point-quizzes-worksheet.md`
- 12-14 · TWO LINES, ONE POINT — SIMULTANEOUS EQUATIONS (MA5-EQU-P-02 `simultaneous`, Equations series Tool 4; also MA5-LIN-C-01 `graph-equations` at `?tab=1`): one plane beside the working. Many answers (a line of pairs) · Graphically (parallel, the same line, a crossing between grid points estimated then found exactly) · Substitution (an upright line shows the two heights closing in) · Elimination (receipts as bar models first; the combined equation drawn through the point; why every combination works) · Word problems. Still true? in both; many paths, one answer on a page of its own; test a point; your own equations. Tool only; next is its quizzes and worksheet — `2026-12-14-two-lines-one-point.md`
- 12-14 · KEEP IT TRUE — INEQUALITIES and CHANGE THE SUBJECT QUIZZES (the family's pages 5 and 6; sign buttons, a number line editor, formulas typed and marked by value), MIXED is now two from each of the five pages, and the WORKSHEET gains Inequalities and Change the subject sections (`?work=ineq` / `?work=subject`). Tool hooks `truthOn()` / `buildUndo()` keep the model from giving the answer. The family covers all five tabs; next is Tool 4, Simultaneous equations — `2026-12-14-keep-it-true-inequalities-change-the-subject-quizzes.md`
- 12-14 · KEEP IT TRUE — TAB 5 CHANGE THE SUBJECT (MA5-EQU-P-02 `literal`, build 3): the same moves on a formula, with a numbers twin beside the letters (19 = 4 + 3a beside v = u + at, the same move pills; with numbers a line works out, with letters it stays); "Build it from the subject" (what the formula does to the letter, then undo it last thing first); Still true? in the new and the first formula; the tempting mistake; formula first or numbers first?; own formula with a subject picker. Literal engine `p4b_lit.js`, board `p6d_lit.js`. Tool only; next is the family's Inequalities and Change the Subject quizzes and worksheet sections — `2026-12-14-keep-it-true-change-the-subject.md`
- 12-14 · KEEP IT TRUE — TAB 4 INEQUALITIES (MA5-EQU-P-01, build 2): a line of the numbers that make each line true sits under the working and never changes; × or ÷ by a negative first keeps the sign (the numbers change, ringed) then turns it round (they come back); "Why the sign turns round" (× (−1) as a half-turn about 0); Still true? with the boundary; graph with an open or closed circle; own inequalities. Tool only; next is tab 5 Change the subject — `2026-12-14-keep-it-true-inequalities.md`
- 12-14 · KEEP IT TRUE — FOUR STUDENT QUIZZES (Choose the Move · Clear the Fractions · Words and Formulas · Mixed) BUILT from the tool by `tools/keep-it-true-quiz/build.py` (a move or a whole line of working typed as an equation), and a WORKSHEET CREATOR (A–K: the double number line, = under = with the pills fading, clear the fractions, stories with bar models, formulas, spot the mistake, two ways). Its bank `_kit_core.js` is generated by the quiz's build.py. The family is complete; next is tab 4 Inequalities — `2026-12-14-keep-it-true-quizzes-worksheet.md`
- 12-13 · KEEP IT TRUE: SOLVING EQUATIONS — new Stage 5 teaching tool (Equations series tool 1, tabs 1–3): starts on the Stage 4 double number line and fades it into written working (the move as a pill under both sides); choose each move or type your own; clear fractions with the LCD; word problems with bar models and formulas; Still true?, the tempting mistake, many paths one answer. "Solving equations" series now 3 tools — `2026-12-13-keep-it-true-solving-equations.md`
- 12-13 · THE POWERS LADDER — THREE STUDENT QUIZZES (Index Form MA5-IND-C-01 · Fractional Indices MA5-IND-P-02 · Mixed) BUILT from the tool by `tools/powers-ladder-quiz/build.py`, with a maths box for powers (^ goes up into the index), and a WORKSHEET CREATOR (A–N, the ladders drawn in SVG in mm). The family is complete. Also: the hint strip's reserved height now counts the lock line (a few px of page scroll at 768 high) in five quiz families — `2026-12-13-powers-ladder-three-student-quizzes-worksheet-creator.md`
- 12-13 · SURDS — FIVE STUDENT QUIZZES (Roots and Simplify · Add and Subtract · Multiply, Divide and Rationalise · Expand · Mixed) BUILT from the tool by `tools/surds-quiz/build.py`, with a maths box (r starts a root, → comes out), and a WORKSHEET CREATOR (A–K, the tool's pictures in mm, radicals drawn in SVG). The family is complete. Also: a wrong first answer at Medium now plays the model to the end in all eight quiz families on this frame — `2026-12-13-surds-five-student-quizzes-worksheet-creator.md`
- 12-13 · THE POWERS LADDER — tab 4 "Between the rungs" (MA5-IND-P-02 fractional indices, Path): equal small steps between the rungs, 8^(1/3) = ∛8, 8^(2/3) = (∛8)² two ways, negative fractional indices with the mirror rung, surd form ↔ index form with ≈ values. Laws 9 and 10 in the Law Book. The Indices series' tools are complete — `2026-12-13-powers-ladder-between-the-rungs-fractional-indices.md`
- 12-13 · SURDS: THE SQUARE — phase 2: Multiply and divide (√a × √b as a rectangle, dividing finds a side, rationalising by √b/√b = 1, 1/√2 = √2/2 two ways) and Expand (brackets as a rectangle cut into cells, perfect squares, difference of two squares). Five tabs. Also fixed radicands sitting high in Surds and the Real Numbers family — `2026-12-13-surds-the-square-phase-2-multiply-divide-expand.md`
- 12-12 · SURDS: THE SQUARE — Indices series tool 4, phase 1 (MA5-IND-P-02): Square roots · Simplify · Add and subtract, √x as the side of a square. Tool only — `2026-12-12-surds-the-square-indices-tool-4.md`
- 12-12 · COMPLETE THE SQUARE — THREE STUDENT QUIZZES (Completed Square Form MA5-ALG-P-02, Solve MA5-EQU-P-01, Mixed MA5-EQU-P-02) BUILT from the tool by `tools/complete-the-square-quiz/build.py`, and the WORKSHEET CREATOR REWRITTEN (A–J, negative examples and a ≠ 1 as options, EN/AR/FA). The family is complete — `2026-12-12-complete-the-square-three-student-quizzes-worksheet-creator.md`
- 12-12 · REAL NUMBERS — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR (MA5-IND-P-02; Stage 4 MA4-FRC-C-01 at Sweet/Mild and `?stage=4`). The family is complete — `2026-12-12-real-numbers-four-student-quizzes-worksheet-creator.md`
- 12-12 · REAL NUMBERS: RATIONAL OR IRRATIONAL? — Indices series tool 3 (MA5-IND-P-02, Stage 4 MA4-FRC-C-01 via `?stage=4`). Tool only — `2026-12-12-real-numbers-rational-irrational-indices.md`
- 12-12 · COMPLETE THE SQUARE: back to THREE tabs (`?tab=3` = the proof again); a Negative examples switch, off by default, in Completed square form and Solve (Take away | Negative pieces beside it); both squares drawn the same size; tempting-mistake steps removed. Supersedes the 12-11 note — `2026-12-12-complete-the-square-negative-examples-switch.md`
- 12-11 · CLOSEST TO 100: FIXED A FULL-WINDOW WHITE SCREEN AT THE END OF TWO-PLAYER GAMES (podium emoji clashed with the dice `.face` class) — `2026-12-11-closest-to-100-podium-face-class-clash.md`
- 12-11 · (superseded 12-12) COMPLETE THE SQUARE: FOUR TABS (Negative examples is its own tab; Completed square form and Solve show positive areas only; Take away | Negative pieces switch) and tiles that pop. `?tab=3` is now Negative examples, `?tab=4` the proof — `2026-12-11-complete-the-square-four-tabs-negative-examples.md`
- 12-10 · PRACTISE AND EXPLORE MORE: every tool, quiz and worksheet menu generated by tools/build-links.mjs; CLAUDE.md restructured — `2026-12-10-practise-explore-more-menus-build-links.md`
- 12-10 · THE POWERS LADDER — Stage 5 teaching tool, Indices series tool 2. Tool only (no quiz or worksheet yet) — `2026-12-10-powers-ladder-stage-5-teaching-tool-indices.md`
- 12-10 · SPECIAL PRODUCTS — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete — `2026-12-10-special-products-three-student-quizzes-worksheet-creator.md`
- 12-10 · SPECIAL PRODUCTS (new Stage 5 tool) + COMPLETE THE SQUARE REBUILT (same URL), then its equal-areas round — `2026-12-10-special-products-stage-5-tool-complete-square.md`
- 12-10 · INDEX LAWS — FIVE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete — `2026-12-10-index-laws-five-student-quizzes-worksheet-creator.md`
- 12-10 · INDEX LAWS: COUNT THE FACTORS — Stage 5 teaching tool, the first of the Indices series — `2026-12-10-index-laws-count-factors-stage-5-teaching.md`
- 12-10 · FACTORISING — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete — `2026-12-10-factorising-four-student-quizzes-worksheet-creator-family.md`
- 12-09 · ALGEBRAIC FRACTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02): the tool's Path tab, a quiz, — `2026-12-09-algebraic-fractions-binomial-numerators-path-ma5-alg.md`
- 12-09 · FACTORISING: THE AREA MODEL — Stage 5 Path teaching tool — `2026-12-09-factorising-area-model-stage-5-path-teaching.md`
- 12-09 · SIMPLIFYING ALGEBRAIC FRACTIONS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR — `2026-12-09-simplifying-algebraic-fractions-four-student-quizzes-worksheet.md`
- 12-09 · SIMPLIFYING ALGEBRAIC FRACTIONS — Stage 5 Path teaching tool (factor tiles) — `2026-12-09-simplifying-algebraic-fractions-stage-5-path-teaching.md`
- 12-09 · EXPANDING BRACKETS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR — `2026-12-09-expanding-brackets-four-student-quizzes-worksheet-creator.md`
- 12-08 · EXPANDING BRACKETS — Stage 5 teaching tool (the area model) — `2026-12-08-expanding-brackets-stage-5-teaching-tool-area.md`
- 12-08 · ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR — `2026-12-08-adding-subtracting-algebraic-fractions-worksheet-creator.md`
- 12-08 · ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZ — `2026-12-08-adding-subtracting-algebraic-fractions-student-quiz.md`
- 12-08 · ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — Stage 5 teaching tool — `2026-12-08-adding-subtracting-algebraic-fractions-stage-5-teaching.md`
- 12-07 · PAYING OVER TIME — STUDENT QUIZ AND WORKSHEET CREATOR — `2026-12-07-paying-over-time-student-quiz-worksheet-creator.md`
- 12-07 · PAYING OVER TIME — TERMS, BUY NOW PAY LATER AND SMALL LOANS — Stage 5 teaching tool — `2026-12-07-paying-over-time-terms-buy-pay-small.md`
- 12-07 · INCOME TAX AND TAKE-HOME PAY — STUDENT QUIZ AND WORKSHEET CREATOR. The family is complete — `2026-12-07-income-tax-take-home-pay-student-quiz.md`
- 12-07 · INCOME TAX AND TAKE-HOME PAY — Stage 5 teaching tool — `2026-12-07-income-tax-take-home-pay-stage-5.md`
- 12-07 · COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — STUDENT QUIZZES AND WORKSHEET CREATORS — `2026-12-07-commission-piecework-royalties-leave-loading-student-quizzes.md`
- 12-06 · COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — two teaching tools — `2026-12-06-commission-piecework-royalties-leave-loading-two-teaching.md`
- 12-06 · COMPOUND INTEREST — STUDENT QUIZ — `2026-12-06-compound-interest-student-quiz.md`
- 12-06 · COMPOUND INTEREST — WORKSHEET CREATOR — `2026-12-06-compound-interest-worksheet-creator.md`
- 12-06 · COMPOUND INTEREST AND DEPRECIATION — TEACHING TOOL — `2026-12-06-compound-interest-depreciation-teaching-tool.md`
- 12-06 · SIMPLE INTEREST — STUDENT QUIZ — `2026-12-06-simple-interest-student-quiz.md`
- 12-06 · SIMPLE INTEREST — WORKSHEET CREATOR — `2026-12-06-simple-interest-worksheet-creator.md`
- 12-06 · SIMPLE INTEREST — TEACHING TOOL — `2026-12-06-simple-interest-teaching-tool.md`
- 12-06 · EARNING MONEY — WORKSHEET CREATOR — `2026-12-06-earning-money-worksheet-creator.md`
- 12-06 · EARNING MONEY — STUDENT QUIZ — `2026-12-06-earning-money-student-quiz.md`
- 12-04 · SET AN ONLINE TASK, RESTYLED IN THE SAME HOMEPAGE STYLE. Website only — `2026-12-04-set-online-task-restyled-same-homepage-style.md`
- 12-03 · TEACHER DASHBOARD REDESIGN, IN THE HOMEPAGE'S OWN STYLE. Website only — `2026-12-03-teacher-dashboard-redesign-homepage-s-own-style.md`
- 12-03 · "WORTH A LOOK" — ✕ TO MARK AS READ, AND THE CARD FOLDS. Website only — `2026-12-03-worth-look-mark-as-read-card-folds.md`
- 12-03 · SHARE A CLASS WITH ANOTHER TEACHER. NEEDS A FUNCTIONS DEPLOY (shareTeacher new; — `2026-12-03-share-class-another-teacher-needs-functions-deploy.md`
- 12-03 · SCHEDULED TASKS + "HOW DO I…?" + GETTING STARTED. NEEDS THE FUNCTION DEPLOY — `2026-12-03-scheduled-tasks-how-do-i-getting-started.md`
- 12-03 · PROGRESS REPORTS — ONE A4 PAGE PER STUDENT, A CLASS AT ONCE. Website only (no functions, no rules) — `2026-12-03-progress-reports-a4-page-per-student-class.md`
- 12-03 · TASKS FOR SOME STUDENTS (differentiation). NEEDS THE createDashboardTask, — `2026-12-03-tasks-some-students-differentiation-needs-createdashboardtask.md`
- 12-03 · TEACHER PLATFORM UPGRADES. Student sign-in time needs the exchangeStudentCode deploy — `2026-12-03-teacher-platform-upgrades-student-sign-time-needs.md`
- 12-03 · ROLL-OVER — STUDENTS KEEP ONE ACCOUNT FOR LIFE; CLASSES CHANGE. NEEDS A FUNCTIONS DEPLOY (NO RULES CHANGE) — `2026-12-03-roll-over-students-keep-account-life-classes.md`
- 12-01 · QUIZ UI POLISH — EVERY QUIZ USES THE SCREEN (Jeff: "the question itself is very small") — `2026-12-01-quiz-ui-polish-every-quiz-uses-screen.md`
- 12-01 · STUDENT QUIZ AUDIT — ONE SHARED QUIZ FRAME — `2026-12-01-student-quiz-audit-shared-quiz-frame.md`

**2026-11**
- 11-30 · EVERY WORKSHEET CREATOR MEETS THE AREA OF A TRAPEZIUM GENERATOR'S STANDARD — `2026-11-30-every-worksheet-creator-meets-area-trapezium-generator.md`
- 11-30 · EVERY INTERACTIVE TOOL HAS THE TRAPEZIUM SHELL — SIDE PANEL (P) + FULL SCREEN (F) — `2026-11-30-every-interactive-tool-has-trapezium-shell-side.md`
- 11-30 · DAY BOOK — A LESSON PLANNER, SAVED TO THE TEACHER'S ACCOUNT. NEEDS A RULES PUBLISH — `2026-11-30-day-book-lesson-planner-saved-teacher-s.md`
- 11-30 · CIRCUMFERENCE AND SECTORS — WORKSHEET GENERATOR — `2026-11-30-circumference-sectors-worksheet-generator.md`
- 11-30 · CIRCUMFERENCE AND SECTORS — STUDENT QUIZ — `2026-11-30-circumference-sectors-student-quiz.md`
- 11-29 · CIRCUMFERENCE OF A CIRCLE — ROLL IT BY HAND, SPIN FIXED, BOARD + SIDE PANEL — `2026-11-29-circumference-circle-roll-it-by-hand-spin.md`
- 11-29 · HOMEPAGE OUTCOME VIEW REMOVED (Jeff) — `2026-11-29-homepage-outcome-view-removed-jeff.md`
- 11-29 · THE HOMEPAGE IS A MAP, RESOURCES BY STAGE IS THE DOOR. GAME TILES GET PICTURES. STAGES FOR THIS VISIT ONLY — `2026-11-29-homepage-map-resources-by-stage-door-game.md`
- 11-29 · GAMES ROOM, OUTCOME VIEW, ONE BOARD ON BOTH PAGES — `2026-11-29-games-room-outcome-view-board-both-pages.md`
- 11-28 · THE HOMEPAGE IS NOW A FINDER — "What are you teaching?" — `2026-11-28-homepage-finder-what-are-you-teaching.md`
- 11-28 · BIN TOSS STUDENT INTERACTIVE — "CHANGE CHARACTER" WHILE PLAYING — `2026-11-28-bin-toss-student-interactive-change-character-while.md`
- 11-28 · BIN TOSS STUDENT INTERACTIVE v2 — SIGN-IN, EVERY THROW SAVED, TEACHER VIEW, CHECK FOR — `2026-11-28-bin-toss-student-interactive-v2-sign-every.md`
- 11-28 · BIN TOSS: STUDENT INTERACTIVE — a 3D game — `2026-11-28-bin-toss-student-interactive-3d-game.md`
- 11-28 · EARLY STAGE 1 (KINDERGARTEN) — SYLLABUS, 16 QUIZZES AND 16 WORKSHEET CREATORS. THE PLATFORM IS K–10 — `2026-11-28-early-stage-1-kindergarten-syllabus-16-quizzes.md`
- 11-28 · STAGE 1 AND STAGE 2 WHOLE-TOPIC WORKSHEET CREATORS — 36 OUTCOMES, LARGE PRINT — `2026-11-28-stage-1-stage-2-whole-topic-worksheet.md`
- 11-28 · THE PLATFORM NOW RUNS STAGE 1 TO STAGE 5 — STAGES 1 AND 2 ON RESOURCES BY STAGE + STAGE 1 WHOLE-TOPIC QUIZZES — `2026-11-28-platform-runs-stage-1-stage-5-stages.md`
- 11-28 · STAGE 2 WHOLE-TOPIC QUIZZES — ALL 20 OUTCOMES (YEARS 3–4), SETTABLE FROM THE TEACHER PLATFORM — `2026-11-28-stage-2-whole-topic-quizzes-20-outcomes.md`
- 11-28 · STAGE 5 WHOLE-TOPIC QUIZZES — ALL 41 OUTCOMES (CORE AND PATH), SETTABLE FROM THE TEACHER PLATFORM — `2026-11-28-stage-5-whole-topic-quizzes-41-outcomes.md`
- 11-28 · STAGE 3 WHOLE-TOPIC QUIZZES — ALL 21 OUTCOMES, SETTABLE FROM THE TEACHER PLATFORM — `2026-11-28-stage-3-whole-topic-quizzes-21-outcomes.md`
- 11-28 · ALL 16 STAGE 4 WHOLE-TOPIC QUIZZES OPEN ON ONE START SCREEN (shared component) — `2026-11-28-16-stage-4-whole-topic-quizzes-open.md`
- 11-28 · STAGE 5 WHOLE-TOPIC WORKSHEET CREATORS — ALL 41 OUTCOMES, CORE AND PATH — `2026-11-28-stage-5-whole-topic-worksheet-creators-41.md`
- 11-27 · CRACK THE EQUATION — WORKSHEET PAIRS CREATOR — `2026-11-27-crack-equation-worksheet-pairs-creator.md`
- 11-27 · BIN TOSS: EXPERIMENTAL PROBABILITY — Stage 4 teaching tool — `2026-11-27-bin-toss-experimental-probability-stage-4-teaching.md`
- 11-27 · BIN TOSS — PRINTABLE STUDENT WORKSHEET (PDF) — `2026-11-27-bin-toss-printable-student-worksheet-pdf.md`
- 11-27 · WHOLE-TOPIC WORKSHEETS — THE PAPER REBUILT (frame v2), LENGTH + ALGEBRAIC TECHNIQUES MOVED ONTO IT — `2026-11-27-whole-topic-worksheets-paper-rebuilt-frame-v2.md`
- 11-27 · WHOLE-TOPIC WORKSHEET CREATORS — ONE PER OUTCOME, ON ONE FRAME (Stage 4 and Stage 3; Stage 5 followed on 2026-11-28) — `2026-11-27-whole-topic-worksheet-creators-per-outcome-frame.md`
- 11-27 · ALGEBRAIC TECHNIQUES WORKSHEET CREATOR REBUILT on the Length creator's frame — `2026-11-27-algebraic-techniques-worksheet-creator-rebuilt-length-creator.md`
- 11-25 · COIN FLIP: MULTISTAGE PROBABILITY — Stage 5 teaching tool — `2026-11-25-coin-flip-multistage-probability-stage-5-teaching.md`
- 11-24 · BATTLE ROYALE: MULTISTAGE PROBABILITY — Stage 5 teaching tool — `2026-11-24-battle-royale-multistage-probability-stage-5-teaching.md`
- 11-24 · AREA OF A CIRCLE — WORKSHEET CREATOR — `2026-11-24-area-circle-worksheet-creator.md`
- 11-19 · VENN DIAGRAMS: SORTING NUMBERS — Stage 5 teaching tool — `2026-11-19-venn-diagrams-sorting-numbers-stage-5-teaching.md`
- 11-19 · NUMBER GROUPS — "TYPE YOUR OWN" ab/ba + POWERS + WORKSHEET COLOURS — `2026-11-19-number-groups-type-your-own-ab-ba.md`
- 11-19 · UNIT CIRCLE WORKSHEET — A UNIT CIRCLE TO DRAW ON IN C, D AND F — `2026-11-19-unit-circle-worksheet-unit-circle-draw-c.md`
- 11-19 · UNIT CIRCLE — SEVEN MORE APPLICATIONS, MENU GROUPED BY SIN / COS / TAN — `2026-11-19-unit-circle-seven-more-applications-menu-grouped.md`
- 11-19 · UNIT CIRCLE — FIRST QUADRANT ONLY, THEN THREE TURNS ON THE WHOLE CIRCLE — `2026-11-19-unit-circle-first-quadrant-only-then-three.md`
- 11-19 · UNIT CIRCLE — "TRIG NAMES" SIDE LABELS — `2026-11-19-unit-circle-trig-names-side-labels.md`
- 11-19 · FLIP CARDS REBUILT ON ONE MMT ENGINE + UNIT CIRCLE FLIP CARDS + UNIT CIRCLE WORKSHEET CREATOR — `2026-11-19-flip-cards-rebuilt-mmt-engine-unit-circle.md`
- 11-19 · TIMES TABLE CHART — "DOUBLE IT" LENS (colleague feedback: double double) — `2026-11-19-times-table-chart-double-it-lens-colleague.md`
- 11-18 · THE UNIT CIRCLE AND THE TRIGONOMETRIC RATIOS (renamed UNIT CIRCLE APPLICATIONS 18 Dec 2026, title only; Jeff: leave its code as it is) — `2026-11-18-unit-circle-trigonometric-ratios.md`
- 11-18 · TIMES TABLE CHART FEEDBACK + PRINTABLE POSTER MAKER — `2026-11-18-times-table-chart-feedback-printable-poster-maker.md`
- 11-18 · REMOVED: the old Stage 4 "Fraction of Amount Using a Timestable Chart" family — `2026-11-18-removed-old-stage-4-fraction-amount-using.md`
- 11-18 · TIMES TABLE CHART REBUILT (same URL) — `2026-11-18-times-table-chart-rebuilt-same-url.md`
- 11-17 · ONE-STEP DOUBLE NUMBER LINE — "EQUATION FIRST" MODE, TYPE PICKER, GREEN ANSWER — `2026-11-17-step-double-number-line-equation-first-mode.md`
- 11-17 · MULTI-STEP EQUATIONS ON THE DOUBLE NUMBER LINE — new teaching tool — `2026-11-17-multi-step-equations-double-number-line-teaching.md`
- 11-17 · DOUBLE NUMBER LINE — STUDENT QUIZZES + WORKSHEET CREATOR REBUILT — `2026-11-17-double-number-line-student-quizzes-worksheet-creator.md`
- 11-17 · ONE-STEP EQUATIONS – DOUBLE NUMBER LINE REBUILT — `2026-11-17-step-equations-double-number-line-rebuilt.md`
- 11-17 · MULTI-STEP TOOL — NEGATIVE ANSWERS TURN THE LINE AROUND + A SMOOTHER BUILD — `2026-11-17-multi-step-tool-negative-answers-turn-line.md`
- 11-17 · DANIELA'S FEEDBACK — BUILD IT FIRST IN THE MULTI-STEP TOOL + KEYS ON THE WORKING PANEL — `2026-11-17-daniela-s-feedback-build-it-first-multi.md`
- 11-17 · MULTI-STEP EQUATIONS — FIVE STUDENT QUIZZES + STAGE 5 LISTINGS — `2026-11-17-multi-step-equations-five-student-quizzes-stage.md`
- 11-17 · MULTI-STEP EQUATIONS — WORKSHEET CREATOR — `2026-11-17-multi-step-equations-worksheet-creator.md`
- 11-17 · TAXED BY THE KING — MMT COLOURS + OFFLINE CLASS GAME + RECORDING SHEET — `2026-11-17-taxed-by-king-mmt-colours-offline-class.md`
- 11-17 · CLOSEST TO 100 — LAYOUT REBUILT + ROLL CARD — `2026-11-17-closest-100-layout-rebuilt-roll-card.md`
- 11-16 · COLLECTING LIKE TERMS – BUBBLES — STUDENT QUIZ + WORKSHEET CREATOR REBUILT — `2026-11-16-collecting-like-terms-bubbles-student-quiz-worksheet.md`
- 11-16 · COLLECTING LIKE TERMS – BUBBLES REBUILT + THE TWO LIKE-TERMS TOOLS RENAMED — `2026-11-16-collecting-like-terms-bubbles-rebuilt-two-like.md`
- 11-16 · NUMBER GROUPS — STUDENT QUIZ + WORKSHEET CREATOR REBUILT on the new model — `2026-11-16-number-groups-student-quiz-worksheet-creator-rebuilt.md`
- 11-16 · NUMBER GROUPS REBUILT — COLLECTING LIKE TERMS AS COUNTING EQUAL GROUPS — `2026-11-16-number-groups-rebuilt-collecting-like-terms-as.md`
- 11-16 · FORMULA MODE in the trapezium, triangle and parallelogram tools — `2026-11-16-formula-mode-trapezium-triangle-parallelogram-tools.md`
- 11-16 · AREA OF A TRAPEZIUM — THIRD WAY, "HALVE THE HEIGHT" (tool, quiz, worksheet) — `2026-11-16-area-trapezium-third-way-halve-height-tool.md`
- 11-16 · AREA OF A CIRCLE — new teaching tool — `2026-11-16-area-circle-teaching-tool.md`
- 11-16 · AREA OF A TRAPEZIUM — STUDENT QUIZ + WORKSHEET GENERATOR — `2026-11-16-area-trapezium-student-quiz-worksheet-generator.md`
- 11-16 · AREA OF A TRAPEZIUM — new teaching tool — `2026-11-16-area-trapezium-teaching-tool.md`
- 11-11 · AREA OF A TRIANGLE TOOL — TWO AREA STEPS AT THE END OF EVERY MODE — `2026-11-11-area-triangle-tool-two-area-steps-end.md`
- 11-11 · RESOURCES BY STAGE — WHOLE-TOPIC QUIZ BANDS + ONE ROW PER INTERACTIVE — `2026-11-11-resources-by-stage-whole-topic-quiz-bands.md`
- 11-10 · THE NASTY GAME — FULL SCREEN LAYOUT — `2026-11-10-nasty-game-full-screen-layout.md`
- 11-10 · THE NASTY GAME — WORKSHEET CREATOR (paper version) — `2026-11-10-nasty-game-worksheet-creator-paper-version.md`
- 11-06 · THE FIVE OLDER WHOLE-TOPIC QUIZZES WEAR THE NEW LOOK — `2026-11-06-five-older-whole-topic-quizzes-wear-look.md`
- 11-05 · ASSIGNED TASKS ARE LOCKED + EARLY SUBMIT ACTUALLY SAVED + QUIZ AUDIT — `2026-11-05-assigned-tasks-are-locked-early-submit-actually.md`
- 11-04 · FRACTION OF AN AMOUNT — STUDENT QUIZ — `2026-11-04-fraction-amount-student-quiz.md`
- 11-03 · FRACTION OF AN AMOUNT — WORKSHEET CREATOR — `2026-11-03-fraction-amount-worksheet-creator.md`
- 11-03 · FRACTION OF AN AMOUNT — DIVIDE, THEN MULTIPLY — `2026-11-03-fraction-amount-divide-then-multiply.md`
- 11-02 · WHOLE-TOPIC QUIZZES FOR THE OTHER 11 STAGE 4 OUTCOMES — `2026-11-02-whole-topic-quizzes-other-11-stage-4.md`
- 11-01 · AREA OF A PARALLELOGRAM & RHOMBUS WORKSHEET GENERATOR — `2026-11-01-area-parallelogram-rhombus-worksheet-generator.md`
- 11-01 · AREA OF A PARALLELOGRAM & RHOMBUS STUDENT QUIZ — `2026-11-01-area-parallelogram-rhombus-student-quiz.md`
- 11-01 · AREA OF A PARALLELOGRAM & RHOMBUS — new teaching tool — `2026-11-01-area-parallelogram-rhombus-teaching-tool.md`
- 11-01 · AREA OF A TRIANGLE WORKSHEET GENERATOR REBUILT — `2026-11-01-area-triangle-worksheet-generator-rebuilt.md`
- 11-01 · AREA OF A TRIANGLE STUDENT QUIZ REBUILT — `2026-11-01-area-triangle-student-quiz-rebuilt.md`

**2026-10**
- 10-31 · AREA OF A TRIANGLE TOOL REBUILT — `2026-10-31-area-triangle-tool-rebuilt.md`
- 10-31 · AREA MODEL — BOTH STUDENT QUIZZES REBUILT on one engine — `2026-10-31-area-model-both-student-quizzes-rebuilt-engine.md`
- 10-31 · AREA MODEL — WORKSHEET CREATOR REBUILT — `2026-10-31-area-model-worksheet-creator-rebuilt.md`
- 10-31 · AREA MODEL — MULTIPLICATION & PERIMETER (rebuild of the old "Area Model Splitter") — `2026-10-31-area-model-multiplication-perimeter-rebuild-old-area.md`
- 10-31 · RESOURCES BY STAGE — ORGANISED BY IDEA (content statements) — `2026-10-31-resources-by-stage-organised-by-idea-content.md`
- 10-29 · RESULTS & ANALYTICS REBUILT — QUIZ REPORTS + "WHERE MARKS WERE LOST" — `2026-10-29-results-analytics-rebuilt-quiz-reports-where-marks.md`
- 10-29 · TEACHER AND STUDENT SIGN-INS NO LONGER SHARE ONE SESSION — `2026-10-29-teacher-student-sign-ins-no-longer-share.md`
- 10-29 · QUIZZES OPENED FROM THE STUDENT PORTAL SIGN IN BY THEMSELVES — `2026-10-29-quizzes-opened-from-student-portal-sign-by.md`
- 10-29 · STUDENT PORTAL — TASKS STAY OPEN UNTIL THE DUE DATE + BEST SCORE BY LEVEL — `2026-10-29-student-portal-tasks-stay-open-until-due.md`
- 10-28 · STUDENTS & CLASSES — EDIT, MOVE, REMOVE — `2026-10-28-students-classes-edit-move-remove.md`
- 10-28 · STUDENT LOGIN CARDS REDESIGNED + CSV EXPORT — `2026-10-28-student-login-cards-redesigned-csv-export.md`
- 10-27 · WHOLE-TOPIC QUIZ BUILDER INSIDE THE PORTAL — `2026-10-27-whole-topic-quiz-builder-inside-portal.md`
- 10-27 · "SET AN ONLINE TASK" — QUIZ PICKER REDESIGN — `2026-10-27-set-online-task-quiz-picker-redesign.md`
- 10-24 · TEACHER EMAILS, PROFILES AND ADMIN EMAIL — `2026-10-24-teacher-emails-profiles-admin-email.md`
- 10-21 · COUNTING STRATEGIES FOR LINEAR RELATIONSHIPS — `2026-10-21-counting-strategies-linear-relationships.md`
- 10-19 · NUMBER SUM CHAIN UPGRADE — `2026-10-19-number-sum-chain-upgrade.md`
- 10-19 · ORDER OF OPERATIONS — WORKSHEET CREATOR — `2026-10-19-order-operations-worksheet-creator.md`
- 10-16 · ORDER OF OPERATIONS — SAY WHAT YOU SEE — `2026-10-16-order-operations-say-what-you-see.md`
- 10-16 · VISUAL PATTERNS — LIBRARY + WORKSHEET — `2026-10-16-visual-patterns-library-worksheet.md`
- 10-16 · VISUAL PATTERNS — `2026-10-16-visual-patterns.md`
- 10-16 · FULL SCREEN IN EVERY GAME — `2026-10-16-full-screen-every-game.md`

**2026-09**
- 09-30 · KIDS CHESS ADVENTURE — `2026-09-30-kids-chess-adventure.md`
- 09-30 · ADDITION BY COMPENSATION — `2026-09-30-addition-by-compensation.md`
- 09-30 · CONSTANT DIFFERENCE — TOOL + STUDENT QUIZ — `2026-09-30-constant-difference-tool-student-quiz.md`
- 09-28 · CROSSWISE — MATHS CROSSWORDS — `2026-09-28-crosswise-maths-crosswords.md`
- 09-27 · CRACK THE EQUATION — `2026-09-27-crack-equation.md`
- 09-26 · REVISION GENERATOR — TOPIC PICKER REDESIGN — `2026-09-26-revision-generator-topic-picker-redesign.md`
- 09-26 · REVISION GENERATOR — STAGE 1 — `2026-09-26-revision-generator-stage-1.md`
- 09-25 · REVISION GENERATOR — STAGE 2 — `2026-09-25-revision-generator-stage-2.md`
- 09-25 · REVISION GENERATOR — STAGE 5 — `2026-09-25-revision-generator-stage-5.md`
- 09-25 · REVISION GENERATOR — STAGE 3 — `2026-09-25-revision-generator-stage-3.md`
- 09-24 · REVISION GENERATOR — STAGE 4 — `2026-09-24-revision-generator-stage-4.md`
- 09-23 · SHIKAKU + SUDOKU WORKSHEET — `2026-09-23-shikaku-sudoku-worksheet.md`
- 09-21 · THE NASTY GAME — `2026-09-21-nasty-game.md`
- 09-21 · STACKED BAR MODEL — RATIO — `2026-09-21-stacked-bar-model-ratio.md`
- 09-21 · STACKED BAR MODEL — RATIO — `2026-09-21-stacked-bar-model-ratio-2.md`
- 09-21 · THE SEARCH BOX MOVED UP, AND — `2026-09-21-search-box-moved-up.md`
- 09-20 · STACKED BAR MODEL — RATIO, — `2026-09-20-stacked-bar-model-ratio.md`
- 09-20 · DOT DETECTIVE — `2026-09-20-dot-detective.md`
- 09-20 · TOTAL TRAIL — `2026-09-20-total-trail.md`
- 09-19 · ORDER UP — `2026-09-19-order-up.md`
- 09-19 · THE GAMES CATEGORY IS THREE GROUPS — `2026-09-19-games-category-three-groups.md`
- 09-19 · CHECKERS — `2026-09-19-checkers.md`
- 09-19 · CHESS — `2026-09-19-chess.md`
- 09-19 · SUDOKU — `2026-09-19-sudoku.md`
- 09-18 · THE MULTIPLY/DIVIDE BY 10 FAMILY — `2026-09-18-multiply-divide-by-10-family.md`
- 09-18 · PLACE VALUE — MULTIPLY AND DIVIDE — `2026-09-18-place-value-multiply-divide.md`
- 09-18 · GAMES ON A PHONE — `2026-09-18-games-phone.md`
- 09-17 · ONE-ROW SITE NAV — `2026-09-17-row-site-nav.md`
- 09-17 · RESOURCES BY STAGE — TYPE CARDS — `2026-09-17-resources-by-stage-type-cards.md`
- 09-13 · MMT SCREEN — a classroom display board at /mmt-screen/ — `2026-09-13-mmt-screen-classroom-display-board-mmt-screen.md`
- 09-08 · CIRCUMFERENCE OF A CIRCLE — `2026-09-08-circumference-circle.md`
- 09-07 · HALVE AND HALVE AGAIN — `2026-09-07-halve-halve-again.md`
- 09-05 · DIVISION BY GROUPING — STUDENT — `2026-09-05-division-by-grouping-student.md`
- 09-05 · DIVISION BY GROUPING — WORKSHEET — `2026-09-05-division-by-grouping-worksheet.md`
- 09-05 · DIVISION BY GROUPING — BUBBLES — `2026-09-05-division-by-grouping-bubbles.md`
- 09-02 · THE WORKING PAD — `2026-09-02-working-pad.md`
- 09-02 · PERIMETER OF PLANE SHAPES — `2026-09-02-perimeter-plane-shapes.md`
- 09-01 · PERIMETER OF PLANE SHAPES — `2026-09-01-perimeter-plane-shapes.md`
- 09-01 · PERIMETER OF PLANE SHAPES — `2026-09-01-perimeter-plane-shapes-2.md`

**2026-08**
- 08-31 · COMPLETE THE SQUARE — WORKSHEET — `2026-08-31-complete-square-worksheet.md`
- 08-31 · COMPLETE THE SQUARE — `2026-08-31-complete-square.md`
- 08-31 · UNIT CONVERSION — DOUBLE NUMBER — `2026-08-31-unit-conversion-double-number.md`
- 08-31 · CONVERTING UNITS OF MEASUREMENT — `2026-08-31-converting-units-measurement.md`
- 08-26 · MULTIPLYING FRACTIONS — AREA — `2026-08-26-multiplying-fractions-area.md`
- 08-26 · Adventure status (14 Stage 4 topics live, Fraction Farm) — `2026-08-26-adventure-status-14-stage-4-topics-live.md`
- 08-20 · ADDING AND SUBTRACTING FRACTIONS — `2026-08-20-adding-subtracting-fractions.md`
- 08-18 · Fraction to Percentage family, a shared quiz sign-in banner, resource icons — `2026-08-18-fraction-percentage-family-shared-quiz-sign-banner.md`
- 08-17 · SINGLE-REPO CONSOLIDATION — `2026-08-17-single-repo-consolidation.md`
- 08-17 · STAGE 3 MULTIPLICATIVE RELATIONS — `2026-08-17-stage-3-multiplicative-relations.md`
- 08-04 · REVISION GENERATOR overhaul + — `2026-08-04-revision-generator-overhaul.md`

**2026-07**
- 07-22 · portal UX + teacher-visibility + game — `2026-07-22-portal-ux-teacher-visibility-game.md`
- 07-22 · Teacher Platform v2: button-first, saved classes, dashboard tasks, Fraction Farm tasks — `2026-07-22-teacher-platform-v2-button-first-saved-classes.md`
- 07-08 · Fraction Bar + Number Line tool, Fraction Thinking Explorer and the Fractions Number Line Quiz — `2026-07-08-fraction-bar-number-line-tool-fraction-thinking.md`
