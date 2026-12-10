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

> Hand this file to Claude at the start of any chat to get up to speed without
> re-uploading everything. Keep it short, current, high-signal. If a fact here
> stops being true, fix it here first.
>
> ## ⚠️ READ FIRST — `.git/index.lock` (recurring, every session)
>
> **THE CAUSE IS CLAUDE, NOT A CRASHED GIT.** Almost any git command run from the
> desktop-bridge shell (`device_bash`) — **including a plain `git status`** —
> creates `.git/index.lock`, and the bridge shell **cannot delete files**, so the
> lock is left behind. Jeff's very next `git add` / `git commit` in Terminal then
> fails with *"Another git process seems to be running"*. Nothing has crashed and
> nothing is corrupt — it is a stale zero-byte file.
>
> **THE RULE FOR CLAUDE: do not run git from the bridge shell.** Not `status`,
> not `add`, not `commit`, not `diff --stat`. To see what changed, list the files
> or diff them with `python3`/`ls`. Git in this repo is Jeff's Terminal only.
> `git log` is read-only and safe, but there is rarely a reason to need it.
>
> **THE FIX, whenever it happens** — Jeff publishes with GitHub Desktop (see
> "Publishing" above), so no push command is handed to him. If Desktop complains
> about a lock, he clears it with:
>
> ```bash
> cd "/Users/jeffmills/Documents/GitHub/Mills Maths Tools" && \
> rm -f .git/index.lock .git/HEAD.lock .git/refs/heads/main.lock
> ```
>
> Do NOT tell Jeff to hunt for a running git process or to re-clone. If Claude
> genuinely needs to clear the lock itself, it must ask for delete permission on
> the repo folder (`device_request_delete_permission`) — the bridge shell's `rm`
> fails with *"Operation not permitted"* until that is granted, and the grant
> only lasts for the current session.
>
> The bridge also has **NO network access**, so `git push` is always Jeff's
> Terminal, never Claude's.
>
> **NEW (2026-12-10, final): THE POWERS LADDER — Stage 5 teaching tool, Indices series tool 2. Tool only (no quiz or worksheet yet).**
> `interactive-tools/stage-5/number/powers-ladder/` (tool-shell: edit `tools/tool-shell/src/powers-ladder.html`, then from `tools/tool-shell/`:
> `python3 build.py src/powers-ladder.html ../../interactive-tools/stage-5/number/powers-ladder/index.html`). No Firebase. localStorage
> `mmt.powersLadder.v1`; shares the Law Book `mmt.lawBook.v1` with Index Laws (same 8 law keys and rule text). Hook `window.__PL__`.
> `?tab=1|2|3` for one visit; `?stage=4` = ground-rung questions and many ladders only, no letters tab, tag MA4-IND-C-01, not saved over
> the teacher's settings. Project doc `claude/powers-ladder-design.md`. Index Laws' Tools menu now opens with a link to it.
> * **THE IDEA: a power is a rung on a ladder.** Up a rung is × base, down a rung is ÷ base. Down past the ground rung (b⁰ = 1, green,
>   with soil below it) the values keep shrinking (1/2, 1/4, 1/8) but never reach 0: a negative index counts rungs below the ground, and
>   the mirror rung above gives b⁻ⁿ = 1/bⁿ.
> * **Tabs: 1 Down the ladder** (kinds value b⁻ⁿ · two ways bᵐ ÷ bᵏ with factor tiles · up and down bᵐ × bᵏ / ÷ · as a power 1/32, 0.001)
>   · **2 Many ladders** (one number on the ladders of 2, 4, 8 lined up by value with dashed guides; change the base 4⁵ = 2¹⁰ with braces
>   "2 rungs"; below the ground 1/81 = 3⁻⁴ = 9⁻²; which is bigger, 2⁵ or 3³, on ONE log scale of value) · **3 Letters** (Path: each rung a
>   row of letter tiles, below the ground they go under a fraction line; move, 1/x² as a power, 3x⁻² = 3/x²; Try numbers gives the letter
>   2, 3, 5 or 10 and every rung becomes a number).
> * Beside the ladder (tabs 1 and 3) a picture card: **the area picture** (bⁿ squares as nested blocks, the one square ringed; below the
>   ground the one square cut again and again, the kept part green, caption "1/8 of the square"), or the tiles, or **where the values sit**
>   (a number line 0 to 1, a red "less than 0" region with no rung in it), or the tempting mistake. Letters: the tiles as a big fraction.
> * Steps are keyframe scenes (`TL[step]`, `blend`, `frameSprites`), so Back plays in reverse. Settings: kinds per tab, bases (2, 3, 5, 10 /
>   any 2–10), how far down (3/4/5), values below the ground (auto = decimals for base 10 / fractions / decimals), letters, "still more than
>   0" step (on), the law (on), tempting mistake (off), text size. Your own uses the quizzes' maths box (^ up into the index, → down) and the
>   tab follows what is typed (2^-3, 2^3÷2^5, 1/32, 0.001, 64, 4^5, 2^5 or 3^3, a^-3, 3x^-2).
> * Layout: widths are solved per board (`layout13`, `layout2`, the compare solver), shrinking text and rails to fit; the "ground" label
>   hides on phones. The working lens sizes from its own width (also fixed in Index Laws the same day).
> * Verified (Playwright): 3,600 generated questions with every answer re-derived independently (and no mistake equal to the answer), a
>   frame audit of every step at four progress values over 7,600+ frames at 1366, 1024, 1920, 1280 and 390 plus Stage 4 (no NaN, nothing off
>   the board, no overlapping labels, no hyphen used as a minus), 40 behaviour checks (keys, Back mid-flight, settings, persistence, Try
>   numbers, Your own typed with real keys, Law Book, URL tabs, Stage 4).
> * Listed: toolLinks rows under MA5-IND-C-01 (negative-numerical, variables-zero), MA5-IND-P-01 at `?tab=3` and MA4-IND-C-01 at
>   `?stage=4` (`toolLinks.js?v=` bumped in resources, teacher portal, Day Book); homepage Interactive card after Index Laws.
>
> **NEW (2026-12-10, very last): SPECIAL PRODUCTS — THREE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
> Project doc `claude/special-products-quiz-worksheet.md`. The tool's Tools menu now links the Worksheet Creator and the three quizzes
> (no greyed rows left). MA5-ALG-P-02 idea `special-products`: toolLinks rows after the tool's, a `MMT_TOOL_FAMILIES` entry folding all
> four into the tool's row, homepage mini cards (worksheet after Factorising's, quizzes after Factorising: Mixed). Registry
> `special-products-{perfect-squares,difference-of-two-squares,mixed}-quiz` → tool `special-products-<slug>-student-quiz`, masteryTopic
> `special-products-<slug>` (the `?v=` chain was bumped right through: registry → resultUtils → quizInsights → analytics/reports →
> day-book cloud.js → plan.js; toolLinks/toolFamilies in resources, teacher portal, Day Book).
> * **Quizzes** `online-quizzes/stage-5/algebra/special-products/{perfect-squares,difference-of-two-squares,mixed}.html` + `spq/quiz.js` +
>   `spq/quiz.css`, all three BUILT by `python3 tools/special-products-quiz/build.py` from `quiz-src.js` + `base.css` + `quiz-extra.css` +
>   `shell.html`. **build.py cuts the teaching tool's engine out of `tools/tool-shell/src/special-products.html`** (the TYPE, STEPS,
>   LENGTHS and SPRITES sections) and asserts two hooks in the tool: `HIDE("t:"…)` / `HIDE("tip:"…)` in `stepText` and the `LAB` labels in
>   `buildTL` (a no-op in the tool; in the quiz they mask the answer until the question is settled). **Change the tool's engine → re-run it.**
>   Shells set `window.SPQ = {scope: ps|dos|mix, tool, title, short, mastery}`. 10 questions a level.
>   - **What the student keeps:** Sweet = the tool's picture beside the question (proof steps to the point before the answer) and the
>     pattern to fill (`(□ + □)² = □ + □ + □` boxes); Mild = the picture, a and b typed with a ± button; Medium/Spicy = typed expressions,
>     the picture on request (recorded as `model:n/m`). Ladder per page: Sweet (x + 3)², 103², 49 × 51, find a and b, test the tempting
>     x² + 9 with a number · Mild (2x + 3)², (7 − x)², 98², 61² − 39², the working with gaps, spot the mistake, the missing term · Medium two
>     pronumerals, 1003², which pattern, a common factor first, a square garden or rug · Spicy (x² + 3)², x⁴ − 16 fully, (x + 1)² − 9,
>     2026² − 2024², working backwards, the identities with numbers (a² + b² and ab → (a + b)²).
>   - **Marking:** typed algebra is PARSED and compared as polynomials; equal but not expanded / not collected / not a product / not FULLY
>     factorised is a FREE nudge, as is a sign typed into a box whose sign is printed. Named slips get their own message (a² + b², the
>     middle term halved or doubled, −b², a² − b² for a perfect square, the sign of the middle term…). Only the first check scores; Next on
>     an unanswered question = wrong. **No pronumeral side may be 1** where the picture is shown (a cell would equal a side and give the
>     answer away): `G_.kx(id, khi, bhi, blo)` takes a lower bound for b.
>   - types[] object shape `sp-expand|factor|ab|working|number|value|which|mistake|missing|back|apply|cf|context|extra` + `level:x`,
>     `scope:x`, `model:n/m`. No typed answer saved. Hook `window.__SPQ__`; `window.__SPQ_DEBUG__ = 1` logs a generator that throws.
> * **Worksheet** `worksheet-creators/stage-5/algebra/special-products.html` on the worksheet kit: `tools/worksheet-frame/src/special-products.html`
>   + `src/_sp_core.js` (MAP `'special-products'` → core `sp` in `rebuild.py`); edit them, then
>   `python3 tools/worksheet-frame/rebuild.py . special-products`. **`_sp_core.js` COPIES the tool's engine** (nfmt, SUP, TERMS, the three
>   special products, `classify` / `spotFromP`): change the tool's → re-copy. Sections A The area model (labelled at Sweet/Mild, the student
>   labels it at Medium, the proof with a and b at Spicy) · B Expand · C In your head (the same picture with numbers) · D Factorise ·
>   E Which is it? (special products and near misses, one per row, no repeated numbers) · F Fill the working · G True for every value
>   ((x + 4)² = x² + 16 only at x = 0) · H Missing terms (Spicy: both values of k, completing the square) · I Spot the mistake ·
>   J Using the identities · K A common factor first · L In context (lawn, card, tile, Spicy frame) · M Powers, two brackets, two
>   pronumerals (off) · N Fluency (off). Patterns to tick (PP, PM, DOS; one always on), letters, answer space faded/frame/a-and-b/lines/
>   answer only, pictures faded/all, the patterns strip and a both-ways worked example on page 1 (ONE `.p1` wrapper: the frame measures
>   the example's first element only). Gaps are ruled lines, never boxes. Maths in a flex row is wrapped in `M()` (`white-space:pre`),
>   or the spaces round + and − are lost. Spicy power pairs are coprime (no hidden common factor). Hook `window.__WS__`.
> * Verified (Playwright): quizzes 3,600 + 2,400 generated items (every answer accepted by its own marker, every named slip refused, no
>   pronumeral side of 1 under a picture in 1,800 papers), every page × level played right through and with wrong first answers (24 runs, payload
>   checked, no answer on screen before marking), 1024×768 and 390. Worksheet 11,500+ printed equations re-evaluated true, 4,264 cards,
>   480 spot-the-pattern items re-classified, 30 layouts (5 level sets × 3 densities × key) with nothing past a page or card, PDF pages =
>   preview, 390 with no sideways scroll.
>
> **NEW (2026-12-10, last of the day): SPECIAL PRODUCTS (new Stage 5 tool) + COMPLETE THE SQUARE REBUILT (same URL).** Both on the
> tool-shell kit (edit `tools/tool-shell/src/special-products.html` / `src/complete-the-square.html`, then from `tools/tool-shell/`:
> `python3 build.py src/<name>.html ../../interactive-tools/stage-5/algebra/<name>/index.html`). Project doc `claude/special-products-design.md`
> (design, as built, verification). No Firebase. Family colours: x²/a² violet, x/ab blue, numbers/b² amber, taken away pink hatched.
> * **Special Products** `interactive-tools/stage-5/algebra/special-products/`, MA5-ALG-P-02 `special-products` (toolLinks row, homepage
>   Interactive card; Factorising, Expanding Brackets and Simplifying Algebraic Fractions link it). Tabs (1–4): (a + b)² · (a − b)² ·
>   (a + b)(a − b) · Spot the pattern; tabs 1–3 switch Prove it | Use it (U). Prove: a and b both draggable, every move a line of the proof.
>   Use: expand, numbers (103², 47 × 53), factorise. localStorage `mmt.specialProducts.v1`; hook `window.__SP__`; `?tab=` `?use=1`.
> * **Complete the Square** (same URL; the 2026-08-31 self-contained page and its notes further down are SUPERSEDED; the worksheet
>   creator is unchanged). Tabs (1–3): **Completed square form** (zero pair: the corner added amber and taken away pink; a ≠ 1 taken
>   out; the tempting mistake; the smallest value, the square shrinking to side 0) · **Solve** (the corner added to both sides; two, one
>   or no real answers; a ≠ 1 divided; surds as simple as they go, √(7/4) = √7/2; the difference of two squares as another way; check)
>   · **Prove the formula** (+ the discriminant). x is draggable (the corner never changes). Maths strings use two tokens: `⟨N¦D⟩`
>   fraction, `√⟪R⟫` root (`F()`, `R()`); `MH` = HTML, `svgMath` = SVG. localStorage `mmt.completeSquare.v2`; hook `window.__CTS`;
>   `?tab=1|2|3`, old `?mode=proof` = tab 3. toolLinks rows: MA5-ALG-P-01 (plain), MA5-ALG-P-02 `?tab=1`, MA5-EQU-P-01 `?tab=2`,
>   MA5-EQU-P-02 `?tab=3` (+ toolFamilies keys for `?tab=2`/`?tab=3` so the worksheet folds in). `toolLinks.js?v=` / `toolFamilies.js?v=` bumped.
> * **Complete the Square feedback round (2026-12-10, evening; Jeff). AN EQUATION'S TWO SIDES ARE DRAWN WITH THE SAME AREA AT EVERY
>   STEP.** Project doc `claude/complete-the-square-equal-areas.md`. Prove the formula: −c/a is drawn with the area of x² + (b/a)x for
>   the x on the board (`pA`, `rcS`; it follows a drag), the corner goes under it (`rcpAt`) and at "one fraction" spreads into the strip
>   that makes it ONE square the size of the left one (id `rc` throughout). Solve: x is drawn AT THE ANSWER (`pinX(q)` → `q.pin`, the
>   larger positive answer), so no handle and Vary is off (`pinned()`); "another way" still draws a bigger x (`xDos()`, `g.Xd`, per-step
>   `setX` in `buildScenes`); Try a number draws its x and "=" turns red "≠" when it isn't a solution (`eqs.ne`). Random Solve questions
>   always have a drawable positive answer or none (both answers negative only from Your own, which keeps the free x). The scale no
>   longer changes when the statement grows (`stmtReserve()` measures it with every chip, with and without the answer). Pure-algebra
>   steps: each line is keyed by its text (`al:`…): the large line moves up and fades back, the line above drifts up and goes, the new
>   line fades in; the first comes off the question at the top (`fromQ` → `qFrom()`).
> * Verified (Playwright): both tools frame-audited at 1366×768, 1024×768, 1920×1080, 1280×720, 390 (and large type for CTS); every
>   working line re-evaluated (SP 1,151; CTS 2,417 + 659 numeric statements in the step text); tempting mistakes never true; behaviour
>   checks (SP 21, CTS 36) incl. real-mouse drag, Back mid-flight, keys, persistence, the answer never early.
> * Not done: a Complete the Square student quiz; portrait phone layouts. (Special Products' worksheet and quizzes: block above.)
>
> **NEW (2026-12-10, last): INDEX LAWS — FIVE STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
> Project doc `claude/index-laws-quiz-worksheet.md`. The tool's Tools menu opens with the Worksheet Creator and the five quizzes.
> * **Quizzes** `online-quizzes/stage-5/number/index-laws/{multiply,divide,powers,negative-indices,mixed}.html` + `ilq/quiz.js` + `ilq/quiz.css`,
>   **built by `python3 tools/index-laws-quiz/build.py`** from `quiz-src.js` (+ `base.css` = the SAF quiz's, `quiz-extra.css`, `shell.html`):
>   it cuts the TOOL's MATHS, THE LAWS and THE BOARD sections out of `tools/tool-shell/src/index-laws.html` and asserts the `HIDE("tip:"` /
>   `HIDE("t:"` hooks. **Change the tool's engine → re-run build.py.** `window.ILQ.scope` = mul | div | pow | neg | mix (Mixed = 3 + 3 + 4 of
>   the Core three). Registry `index-laws-<slug>-quiz` → tool `index-laws-<slug>-student-quiz`, masteryTopic `index-laws-<slug>` (registry
>   `?v=` chain bumped). The factor tiles beside the question at Sweet and Mild, on request at Medium (`model:n/total`), **none at Spicy**
>   (Jeff 2026-12-10: `startLevel` clears `it.mq`, tag `model:none`); before
>   checking they stop before the count (rows → together, fractions → the pairs, powers → the copies), after checking the whole story plays.
>   Answers: boxes for the number in front and each index at Sweet/Mild (`frameOf`, a slip in a box gets its message via `impliedA`), typed
>   from Medium in **the maths box** (Jeff 2026-12-10: "like Google Docs' equation editor"): `makeBox` in quiz-src.js (section THE
>   MATHS BOX). A transparent `<input class="meIn">` over `.cell.me` takes the keys (and a phone's keyboard, via `beforeinput`); the box
>   draws the maths and a caret. ^ or ↑ goes up into the index (a dashed box while it is empty), → or ↓ comes back down, ← walks back
>   into an index, Backspace at the start of an index comes down without deleting, Ctrl/Cmd+A selects all, a click places the caret; a
>   letter or × typed in an index comes down by itself, so the old habit 3a^2b still works. Keypad: the question's letters, x², x³, the
>   index key, ×, −, ← →. Stored in `s.vals` as text with each index bracketed (`3a^(2)b`), which `readTerm` reads. Parser messages for
>   it are `EDIT_MSG` (x2 typed without ^ is a free nudge saying press ^). The "Reads as" preview is gone (the box is the maths). Free nudges: repeated factors, a zero index left in, index form
>   not used, numbers not worked out, a negative index where positive ones are asked (and the reverse on "toneg"), a sign on the bottom.
>   Kinds (`types[]` objects `il-*`): mult, div, zero, pow, neg, write (power / prime factors), idx (missing index), working (one box per
>   part, never the answer line), value (check with numbers), back, context, mistake (which is equal / what went wrong), extra (changing
>   the base, Spicy). Test hook `window.__ILQ__`.
> * **Worksheet** `worksheet-creators/stage-5/number/index-laws.html` on the worksheet frame: `tools/worksheet-frame/src/index-laws.html` +
>   `src/_il_core.js` (MAP `'index-laws'`, core `il`). **The core is ASSEMBLED**: the tool's MATHS section verbatim + fH/idxOf/arith/
>   allNumbers from its steps + the quiz's ALGEBRA section verbatim + the worksheet's own bank (`tilesSVG` in mm: row / fraction / array /
>   toneg, the key joins and strikes every pair). Keep the copies in step. Laws switches Multiplying / Dividing / Powers (on) / Negative
>   (off, Path tag). Sections A factor tiles · B write as a power or as factors (prime factors in index form) · C multiplying · D dividing
>   and the zero index · E powers · F missing index · G fill the working · H check with numbers (Spicy: a wrong answer that works at one
>   value) · I work backwards · J worded · K spot the mistake · L negative indices (Path) · M changing the base (off) · N fluency (off).
>   Answer space faded (boxes for each index at Sweet/Mild, then lines); tiles faded (printed, empty tiles, a line). URL `?levels=&laws=&types=&key=1`.
> * Listings: toolLinks rows under MA5-IND-C-01 (worksheet + Multiplying/Dividing/Powers/Mixed), MA5-IND-P-01 (Negative Indices quiz +
>   worksheet `?laws=neg`), MA4-IND-C-01 (worksheet `?levels=sweet`, Mixed quiz "for Stage 4: Sweet"); toolFamilies for the tool, `?tab=4`
>   and `?stage=4`; homepage worksheet + five quiz mini cards.
> * Verified: quizzes 4,000 generated items (right answers accepted, slips refused, MC one right and distinct), 2,355 printed lines
>   re-evaluated, every page × level played to 10/10 and wrong-first (77 checks, payload whitelisted, no answer early, 1366/1024/1920/390);
>   worksheet 2,272 generator questions, 1,719 key equations true, 72 layouts with nothing past a page or card, key mirrors the paper, no
>   answers on student pages, PDF pages = preview, 390 with no sideways scroll.
>
> **NEW (2026-12-10, newest): INDEX LAWS: COUNT THE FACTORS — Stage 5 teaching tool, the first of the Indices series** at
> `interactive-tools/stage-5/number/index-laws/` (tool-shell: edit `tools/tool-shell/src/index-laws.html`, then from `tools/tool-shell/`:
> `python3 build.py src/index-laws.html ../../interactive-tools/stage-5/number/index-laws/index.html`). Series plan: project doc
> `claude/indices-series-plan.md` (four tools: Index Laws · Powers Ladder · Real Numbers · Surds); this tool's doc `claude/index-laws-design.md`.
> MA5-IND-C-01 (ideas variables-zero, products-quotients), MA5-IND-P-01 at `?tab=4` (negative-algebraic), MA4-IND-C-01 at `?stage=4`
> (prime-factors, index-laws): three toolLinks rows (`?v=` bumped in resources, teacher portal, Day Book); homepage Interactive card after
> Factorising; SAF and Factorising Tools menus link it. No Firebase. localStorage `mmt.indexLaws.v1`; hook `window.__IDX__`.
> * **THE IDEA: a power counts factors.** Built on the SAF engine (factor tiles, keyed keyframe scenes, `blend`, Back reverses). A term is
>   `{co, nb, b}` (number in front split into prime tiles; `nb` = a number written as a power, one tile per factor; `b` = letters, index
>   may be 0 or negative). Never says "cancel" (a pair is 1); a negative index is NEVER drawn in the pink "negative" style (x⁻¹ is not −x):
>   it is a dashed chip `x⁻²` that crosses the line and becomes tiles.
> * **Tabs:** 1 Multiply (join the rows, like factors together, braces count each kind; also prime factors in index form) · 2 Divide
>   (as a fraction, pairs, each pair is 1, what's left; a pronumeral that pairs away completely → step **"Two ways, one answer"**: the
>   pairs leave 1 and the law says x⁰, so x⁰ = 1; 5a⁰b² has a dashed "1" slot) · 3 Powers (copies → each copy a row → an array, blocks
>   "rows × columns"; (5x)⁰ = zero copies = 1; "all together" (2a²)³ × 3a ÷ 6a⁴) · 4 Below the line (Path: x² ÷ x⁵ → two ways, x⁻³ = 1/x³;
>   positive/negative index form; × ÷ with negative indices; (a/b)⁻ⁿ turns over).
> * **The Law Book** (button, key L): the 8 laws, shared on this computer by every Indices tool in `mmt.lawBook.v1` = `{v, laws:{key:
>   {at, ex}}}` (`ex` = plain text of the question that showed it, escaped on display). Each question ends on a "The law" step (Settings,
>   on) that adds it with a toast; Print; "Start a new Law Book" needs two clicks. **The later Indices tools must read and write the
>   same key** (law keys prod, quot, zero, pow, prodpow, quotpow, neg, negfrac; add new keys for fractional indices and surds).
> * `?stage=4` = numbers only, tab 4 hidden, tag MA4-IND-C-01, not saved over the teacher's settings; `?tab=1..4` for one visit.
> * HIDE hooks (`tip:`, `t:`, `w:`, `pAns`) are in for the quiz. Verified (Playwright): 3,240 generated questions (answer equals the question
>   at three sets of values, no zero index or wrong-sign index left), ~13,700 frames over every tab × kind at 1366, 1024, 1920, 1280, 390
>   (no NaN, nothing off the board, no overlaps at rest), 51 behaviour checks, all 16 stories played forward and back in real time.
>
> **NEW (2026-12-10, latest): FACTORISING — FOUR STUDENT QUIZZES AND A WORKSHEET CREATOR. The family is complete.**
> Project doc `claude/factorising-quiz-worksheet.md`. Listings: registry `factorising-{common-factor,monic,non-monic,mixed}-quiz`
> (achievementToolName `factorising-<slug>-student-quiz`, masteryTopic `factorising-<slug>`, the registry `?v=` chain bumped through
> resultUtils → quizInsights → analytics / reports → day-book cloud.js → plan.js); toolLinks rows under MA5-ALG-P-01 (worksheet, Common
> Factor, Monic, Mixed), MA5-ALG-P-02 `special-products` (Non-monic, worksheet, Mixed) and **MA4-ALG-C-01 `factorise`** (the tool at
> `?tab=1`, the Common Factor quiz and the worksheet, each saying "for Stage 4, Sweet and Mild"); toolFamilies entries for the tool and
> its `?tab=1` / `?tab=3` rows; homepage worksheet + four quiz mini cards; the tool's Tools menu opens with all five.
> * **Quizzes** `online-quizzes/stage-5/algebra/factorising/{common-factor,monic,non-monic,mixed}.html` + `fq/quiz.js` + `fq/quiz.css`,
>   **built by `python3 tools/factorising-quiz/build.py`** from `tools/factorising-quiz/quiz-src.js` (+ `base.css`, `quiz-extra.css`,
>   `shell.html`): build.py cuts the TOOL's maths, steps, algebra tiles and board out of `tools/tool-shell/src/factorising.html` by section
>   comments and asserts the hooks (`HIDE("tip:"`, `HIDE("t:"`, `HIDE("lock:"`: the tool's lock message, so its Check never says the
>   sides before marking). **Change the tool's engine → re-run build.py.** One question + one answer per card; the panel is the
>   tool's board for THIS question: algebra tiles taken from the panel and built (quadratics), factor tiles (a common factor), the
>   pairs or the grid when the tiles would be too many (`toolQ`, `TILE_CAP` A ≤ 6, |B| ≤ 16, |C| ≤ 24). Sweet and Mild: beside the
>   question; Medium and Spicy: "Show the model" gate, use recorded (`model:n/total`). The model stops short of the sides (`limitStep`)
>   until the question is settled; a wrong first answer plays it to the end. Questions it can't draw (two letters, grouping, quartics,
>   A > 8, the perfect-square box) have no model.
>   Ladder per page (10 questions): Sweet everything positive (the HCF, pairs that multiply and add, read the area model's sides, true
>   for every value at x = 10, one side given, fill the working) · Mild negatives inside, perfect squares, 4x² − 9 · Medium a negative or
>   a number taken out first, bigger numbers, does it factorise, work backwards · Spicy factorise fully, two pronumerals, grouping,
>   quartics, the perfect-square box, "find a b so it factorises". Answers: a frame of boxes at Sweet and Mild (brackets printed, ±
>   buttons at Mild; non-monic Sweet prints the x terms), typed from Medium (any order; equal but not a product or NOT FULLY factorised
>   is a free nudge, `notFully`); a wrong answer is expanded back (`explainWrong`: "Expand yours: … It should come to …", the
>   ends/middle analysis, "divide EVERY term by …"). Spot the mistake uses `wrongProducts` (a wrong product is a different area; only
>   "not fully factorised" is the same area). types[] object shape `fq-*` (factorise, hcf, pairs, model, working, value, mistake,
>   none, side, back, extra) + `level:`, `scope:`, `model:`. Hook `window.__FQ__`.
> * **Worksheet** `worksheet-creators/stage-5/algebra/factorising.html`, on the worksheet frame: `tools/worksheet-frame/src/factorising.html`
>   + `src/_fac_core.js` (MAP `'factorising'`, core `fac`). **`_fac_core.js` is GENERATED**: its middle is the quiz's algebra, templates,
>   `workOf`/`solHTML`, `wrongProducts`, `slipWords`, `sideOf`, `noneQ`, copied verbatim (keep in step); the worksheet's own part is at
>   the end (ladders `LAD`, `SPL`, `HCF_L`, `DOES_L`, `XL`, the grid `gridSVG`, `frameHTML`, `pairLineHTML`, `extraWork`, the makers).
>   Kinds: Common factor / Monic / Non-monic switches (a cf-only Sweet/Mild paper is coded MA4-ALG-C-01). Sections: A read the area
>   model (pieces all → the two corners at Medium → none at Spicy) · B the HCF (factor rows at Sweet/Mild) · C common factor · D monic ·
>   E non-monic · F special products (circle the pattern at Sweet/Mild) · G fill the working · H true for every value (Spicy: a wrong
>   factorisation checked at the one value where it works) · I work backwards (Spicy: every b that makes x² + bx + c factorise) ·
>   J spot the mistake · K in context (an area with one side given at Sweet/Mild, the perimeter, the sides at x = v; Spicy the smallest
>   whole x) · L does it factorise (off) · M grouping, two pronumerals, powers (off) · N fluency (off). Answer space in C–F faded:
>   Sweet the area model with the corners printed and "Multiply to …, add to …: □ and □", Mild the frame, then lines. A long paper
>   that uses up the x-numbers at Sweet switches letter (`specFor`).
> * Verified: quizzes 4 pages × 4 levels played right (10/10) and wrong, 1,920 papers generated with no throw or undefined, every
>   Sweet/Mild item has a model, the model at its limit never shows a factor of the answer, payload, 1366/1024/390. Worksheet:
>   3,682 key chains re-evaluated at three values, 3,276 questions checked (answer expands to the area and is fully factorised, no
>   repeats, slips, sides, Sweet all positive), 90 layouts (3 spacings × 5 answer spaces × 5 level sets) with nothing past a page or
>   card, no answers on student pages, key mirrors the paper, PDF pages = preview, 390 with no sideways scroll.
>
> **NEW (2026-12-09, latest): ALGEBRAIC FRACTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02): the tool's Path tab, a quiz,
> worksheet sections.** Project docs `claude/algebraic-fractions-design.md` (Path tab), `claude/algebraic-fractions-quiz.md`,
> `claude/algebraic-fractions-worksheet.md`.
> * Teaching tool `interactive-tools/stage-5/algebra/algebraic-fractions/` (source `tools/tool-shell/src/algebraic-fractions.html`):
>   a switch "x/3 Core C-01 | (x + 1)/2 Path P-02" (also Settings → On top; keys 3/4; `?tab=2` opens Path for one visit). Path draws
>   two lanes, the x parts (left) and the numbers (right, a fixed scale): x stretches, 1 doesn't. Steps: read → join / take it
>   all away (a taken-away number taken away again flips back) → rename (both lanes cut) → count each lane → (tempting mistake)
>   → back together → (simplify) → true for every x. `derive()` sets r.bin, K1, K2, Kt, misKind; `genBin`, `okBin`, `numSpan`,
>   `renderBin`, `stepTextBin`, `workLinesBin`. Core tab unchanged (checked frame by frame against the old build).
> * Quiz `online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html`: the SAME quiz.js as the core quiz; `shell-bn.html`
>   sets `window.AFQ = { scope:"bin" }`. `tools/algebraic-fractions-quiz/build.py` builds both pages; its hook asserts are now
>   cnt 2, ans 2, ruler 2 (the two-lane board has its own). Registry `algebraic-fractions-binomial-quiz` (achievementToolName
>   `algebraic-fractions-binomial-student-quiz`, `bn-*` categories, masteryTopic `algebraic-fractions-binomial`).
> * Worksheet creator `worksheet-creators/stage-5/algebra/algebraic-fractions.html`: "On top" = a pronumeral / a binomial / both;
>   five Path sections (M–Q in the source, lettered A–E on a binomial-only paper); `?tops=bin` opens it on binomial tops. The
>   bank is at the end of `tools/worksheet-frame/src/_af_core.js` (`bComb`, `bSteps`, `laneSVG`, `qMean`, `qRenB`, `qAddB`, `qEveryB`, `qMisB`).
> * toolLinks: three rows under MA5-ALG-P-02 / `binomial-numerators`; toolFamilies: the quiz in the Algebraic Fractions family;
>   homepage quiz mini card; the tool's Tools menu links the new quiz and the worksheet with binomial tops.
>
> **NEW (2026-12-09, newest; REWORKED 2026-12-10 on Jeff's feedback, twice): FACTORISING: THE AREA MODEL — Stage 5 Path teaching tool** at
> `interactive-tools/stage-5/algebra/factorising/` (tool-shell: edit `tools/tool-shell/src/factorising.html`, then
> `python3 build.py src/factorising.html ../../interactive-tools/stage-5/algebra/factorising/index.html` from `tools/tool-shell/`).
> MA5-ALG-P-01 ideas `common-factor` + `binomial-monic`, and (2026-12-10) a second toolLinks row under **MA5-ALG-P-02**
> `special-products` at `…/factorising/?tab=3` (the Non-monic tab); `toolLinks.js?v=` bumped in resources, teacher portal and Day Book;
> homepage Interactive card after Expanding Brackets. Expanding Brackets and Simplifying Algebraic Fractions link to it from their
> Tools menus. Stage 5 Path only. No Firebase. localStorage `mmt.factorising.v1` (settings incl. `tiles`, `side`, tab; `?tab=1|2|3`
> and `?tiles=0|1` in the URL set them for that visit only); hook `window.__FAC__`. Project doc `claude/factorising-design.md`.
> Its Tools menu opens with the Worksheet Creator and the four Student Quizzes (2026-12-10: see the block above).
> * **THE IDEA: expanding gives the sides and asks for the area; factorising gives the area and asks for the sides.**
> * **Tabs (Jeff 2026-12-10: "just monic and non-monic"): 1 Common factor · 2 Monic · 3 Non-monic.** Common factor stayed its own
>   tab; "take out the common factor first" (2x² + 10x + 12) is a Non-monic question; the old cfx / flip / dims kinds are gone.
>   Outcome tag: MA5-ALG-P-02 on tab 3 and for a perfect square or difference of two squares (also typed), else MA5-ALG-P-01.
> * **Common factor:** factor tiles (the tiles in every term glow, lift into the HCF box, what's left of each term is its width),
>   then the rectangle (to scale for one letter up to degree 2, else the grid); "take out −1 too"; "Fully factorised?" check.
> * **SECOND FEEDBACK ROUND (2026-12-10, later): A TILES PANEL, TILES ON THE COMMON FACTOR TAB, EQUATION-EDITOR TYPE.**
>   - **The tiles are CHOSEN, not given** (Jeff: "(x² − 9) ÷ (x − 3) is not intuitive as you can't see the tiles"). Settings ›
>     Algebra tiles has a sub-switch `#palToggle` (`S.set.pal`, ON by default; off = the tiles for the area are given, as before).
>     The tray starts EMPTY; a panel (`drawPal`, in the tray's flow, fixed pixel size `palDims`) holds x², x, 1 and the take-away
>     −x, −1 (no −x² on purpose: no question needs it). Click a panel tile to take one, drag one onto the board, drag a tile back
>     onto the panel to put it away (the panel turns red "put it back"). New tiles get ids "n" + nid (`newTile`); max 90.
>     The area step is "Make the area": `#tbSum` shows "Your tiles x² + 3x − 3x − 9 = x² − 9 ✓ the area" (`tilesExpr`/`netExpr`);
>     Check names a wrong net ("Your tiles make …, but the area is …"). Zero pairs come from the panel (the − n + stepper is hidden).
>     Show me at the area step (`makeArea`) takes the exact tiles; at the build step `solveT` → `ensureT` adds what is missing.
>     **The tray's layout follows CAPACITY counts (`capOf`), not live counts**, or every click moved the panel under the mouse.
>     Take-away labels in the panel sit on a small white label (hatching ran through them).
>   - **Common factor tab with tiles** (one letter, HCF of degree ≤ 1: 12x + 18, 6x² + 9x, `quad1(q)` → `q.qt`, quad fields with
>     k = 1): built like the quadratics; steps area · build · read · [full: the HCF?] · ans. A rectangle with the common factor
>     ACROSS the top is turned round on lock (`res.turn`). The rows restack by the common factor (staggered, `t.sk`). Two letters
>     or the tiles off: the factor-tile story as before. `tilesOn(q)`.
>   - **Typography = Word's equation editor:** `--mathFont` leads with Cambria Math, weight `--mathWeight` 500; letters drawn from
>     Unicode's math-italic alphabet when the font has it (`MALPHA`, canvas width test; `mi()`, `LV()`; html class `malpha`), else CSS
>     italic. The working uses × (`.tms`), never a dot.
>   - **Your own = a small equation editor:** `tidyOwn` turns ^2 into ², − × ÷ and spaces as you type (caret kept; Backspace takes a
>     sign with its spaces); a keypad of ² · xⁿ · fraction · √ · ( ) + − × ÷ (SVG icons for the first three); a live preview stacks
>     a top-level "/" as a fraction and draws a root with a vinculum. A root is refused with a reason (whole-number sides only).
>   - Also: a long list of factor pairs on the grid shrinks or goes into two columns (it ran off the board for 6x² + x − 15).
>   - Verified: verify3 (now tab 1 tiles too, panel on and off alternating) at five sizes, 0 fails; ui3 25 checks (given mode);
>     panel flow (take, drag, put back, net check, Show me with zero pairs), Common factor panel flow, editor checks.
> * **THIRD ROUND (2026-12-10, latest): THE BUILD STEPS GOT THEIR OWN LAYOUT (Jeff: "a nice clear panel like Polypad… a clear white
>   panel for the working space… the check options").** While a rectangle is being built (area and build steps, `tk` = 1):
>   - **The panel is HTML now** (`#tilePanel`, navy MMT gradient, over the left of the board; `panelLayout()` sizes it: measured
>     205px of frames + 68 slider + 73 help, tiles `--pu` 11–34px; a strip along the top when the board is under 600px wide).
>     Tiles as a times table: 1 and x (lying down) along the top, x (standing up) down the side, x² where they meet; the same in
>     Take away, **now with −x²** (`qn` group everywhere: tally, sums, piles, `checkT` refuses a rectangle that uses one).
>     A "Length of x" slider sets `S.v`; help text when there's room. Pressing a panel tile calls `palStart` and hands the pointer
>     to the board (`svgEl.setPointerCapture`), so the board's own drag carries on; Enter/Space on a tile = `palTake` (its own
>     keydown, stopped before the shell's keys, which blur buttons and use Enter for New question). `palT()` reads the tiles'
>     places from the DOM (cached). A piece being dragged is drawn on `#boardTop`, an SVG layer above the panel.
>   - **The workspace** (`G.ws`, `drawWorkspace`): white rounded board on a soft grey surround; `geomT` lays the build area and the
>     tray out inside it. `.boardWrap` has `isolation:isolate` so the panel never covers the Your own / Try a number pop-ups.
>   - **The bar is the workspace's footer** (`#tileBar`, bottom-aligned, `T.bh` = the tallest it has been): a message row
>     `#tbMsg.tmsg` (Check's verdict, ringed pieces red; or what to do next from `barNote()`, incl. the zero-pair hint), then
>     Your tiles (sum, ✓ the area) and the actions: Clear (quiet), Fill the corner (only with ones left in the tray), Check (primary,
>     build step only), Try another way after the lock; Zero pairs only in given mode. `.narrow` under 560px. Check's messages no
>     longer go in the step hint, and the step hints are shorter. On a tablet or phone `.app.building` makes the board taller.
>   - After the lock and past the build step, `tk` → 0: the panel slides off, the surround fades, the rectangle gets the board.
>   - Also: a perimeter pill with no room under the shape goes beside it; tab-1 factor-tile labels get more room; the monic tray a
>     little more right margin. Tests: verify3 5 sizes 0 fails; ui3 25; pal, pal2 (keyboard, −x², slider, lying-down strip,
>     panel/bar leave); own, chk, t1tiles, card.
> * **ALGEBRA TILES (Settings › Algebra tiles, ON by default; tabs 2 and 3, and one-letter Common factor since the second round), the major change of 2026-12-10.** Steps: card →
>   The pieces (Next reads "Build it ▸") → **Build it** (Next reads "Show me ▸" until locked) → read the sides → [full: a common
>   factor regrouped] → [mistake] → perimeter + x = 10 for a context, or true for every x → [grid]. Not factorisable: → "Does it factorise?".
>   - Model: area k(a x² + b x + c) = (sx x + sn)(tx x + tn), side bracket down the left. Tiles: squares, 1-by-x strips, ones;
>     taken-away pieces pink and hatched. **Positions are symbolic** `at = {x:[nx, nu], y:[nx, nu], o:"v"|"h"}` (nx·X + nu), so a
>     built rectangle survives Vary x. Contact snapping (the corner, the axes, other tiles); a strip turns itself to fit, double-click turns it.
>   - Tray (bottom or right, whichever draws bigger; piles show only the top label) + bar `#tileBar`: **Check ✓** · **Fill the corner**
>     · **Clear** · **Zero pairs − n +** (only when the question needs them) · after locking **Try another way**.
>   - **Check** (`checkT`) in order: every piece used ("Use every piece: …"); one rectangle at two values of x; strip signs per column
>     and row (a strip beside a taken-away strip = "a zero pair this rectangle doesn't need"); each one = column sign × row sign; with
>     one side given, that side down the left ("…runs along the top: turn it round"). Messages go in the step hint (`.tmsg`), pieces ringed.
>   - **Show me** (`solveT`) adds exactly the zero pairs needed and flies every piece home, then locks. After the lock the tray leaves
>     (`T.tk` → 0) and the working is read from the rectangle actually built (`rectOf(q)` = `q.got`).
>   - Tiles off: monic = the old corner-and-pairs story (one step per try, verdict pills, zero pairs) or the division story;
>     non-monic = the grid story (corners, pairs of ac, split, rows, columns, read) or, side given, the grid from the side.
> * **ONE SIDE GIVEN IS A SWITCH ON THE QUESTION CARD** (`#qSide`, off by default, remembered; disabled for a question that
>   doesn't factorise). `withSide(q, on)` converts the current question both ways (same area). It is a **diagram question**: the
>   context's drawing (garden bed, rug, photo, courtyard…) at the current x with the area inside (under the shape when too narrow to
>   read at 16px) and dimension lines: the side, and "? m" (`paintDia`; words are HTML in foreignObjects, maths italic, **units
>   upright**, a plain number unbracketed: "4 cm"). On Start a copy flies to the board and **the drawing stays as a frame round the
>   working**; labels sit outside it. A real context (every length positive) adds the perimeter and x = 10 steps.
>   Board text: `‹…›` inside a label marks upright words (`mtext` in board.js).
> * **The board is keyed scenes** (`scene1`, `sceneT` tiles, `sceneG` grid, `sceneQ` monic); `blend` mixes step k−1 and k, so Back
>   reverses. Sprites z < 2, then the tile layer (`drawTiles`), then z ≥ 2. **The rAF loop must only be requested when none is pending**
>   (`if(busy && !raf)`): drawTiles calls wake(), which once doubled the loop every frame (2 fps).
> * The working (side panel): Split, then group (default) or Two numbers. Test it with numbers (156 = 12 × 13). Your own: an area or
>   "(area) ÷ side"; a non-monic quadratic that doesn't factorise is refused with a reason.
> * Verified (Playwright, 2026-12-10): every tab × kind × side on/off × tiles on/off, every step at four progress values, at 1366×768,
>   1024×768, 1920×1080, 1280×720 and 390 (up to 270 questions / 7,256 frames a size; answers expand back to the area at 36 values,
>   brackets multiply back, Show me locks every factorisable question, no NaN, nothing off the board, no overlaps, no page scroll on
>   desktop); Check messages; 23 UI checks (tabs, card switch both ways, Build it / Show me labels, zero pairs, Show me, Try another
>   way, Clear, Fill the corner, a hand build locks, tray leaves, Vary x, settings persist, outcome tags); a real-mouse drag build.
>
> **NEW (2026-12-09, latest): SIMPLIFYING ALGEBRAIC FRACTIONS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR.** Project doc
> `claude/simplifying-algebraic-fractions-quiz-worksheet.md`. MA5-ALG-P-01 (Path) idea `fractions-pronumerals`, both dot points.
> * **Quizzes** `online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/{simplify,multiply-and-divide,add-and-subtract,mixed}.html` + `safq/quiz.js`,
>   `safq/quiz.css`, BUILT by `python3 tools/simplifying-algebraic-fractions-quiz/build.py` from `quiz-src.js` (+ `base.css` = the Algebraic Fractions
>   quiz's, `quiz-extra.css`, `shell.html`). **build.py cuts the teaching tool's MATHS, STEPS and BOARD sections out of
>   `tools/tool-shell/src/simplifying-algebraic-fractions.html`** and asserts the `HIDE("tip:"…)` / `HIDE("t:"…)` hooks: change the tool's engine → re-run it.
>   Registry `simplifying-algebraic-fractions-{simplify,multiply-divide,add-subtract,mixed}-quiz` → tool `simplifying-algebraic-fractions-<page>-student-quiz`,
>   masteryTopic `simplifying-algebraic-fractions-<page>`. One engine, `window.SAFQ.scope` = simp | md | as | mix (Mixed = 3 + 3 + 4 at the chosen level).
>   * **The factor tiles** (the tool's board for THIS question) **beside the question at Sweet and Mild, on request at Medium and Spicy** (recorded as
>     `model:n/total`). Before checking they stop short of the answer (simplify and × ÷: the factors; + −: the common denominator); after checking the
>     whole story unlocks. Mistake, which-is-equal and true-for-every-value items show the full tiles (stop "last"); index, back and three-fraction items have none.
>   * Answers typed as a fraction (top and bottom inputs; an empty bottom = 1). Free nudges: index form (x·x), uncollected like terms, a negative bottom,
>     not simplest. Every usual slip has its own message (`slipsOfQ`); a wrong value is never accepted (`fEq` cross-multiplies).
>   * Kinds (`types[]` object shape): sf-simplify, sf-multiply, sf-add, sf-index (missing index), sf-hcf, sf-lcd (LCD and renaming), sf-working
>     (missing values in a worked solution: one box a line, never the answer line), sf-value (check with numbers; where it has no value), sf-context,
>     sf-back (missing top, bottom or fraction), sf-mistake (which is equal / what went wrong / a factor divided out of a sum), sf-extra (negative indices,
>     three fractions). Test hook `window.__SAFQ__`.
> * **Worksheet** `worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html` on the worksheet frame: `tools/worksheet-frame/src/simplifying-algebraic-fractions.html`
>   + `src/_saf_core.js` (MAP `'simplifying-algebraic-fractions'`, core `saf`). **The core is ASSEMBLED**: the tool's MATHS section verbatim, five helpers from its
>   steps (listAnd, ordKeys, lettersOf, lettersTxt, negIdxH), the quizzes' algebra + worked solution + slips verbatim (`quiz-src.js` from ALGEBRA FOR THE QUIZ
>   to the end of `slipsOfQ`), then the worksheet's own bank. Keep the copies in step. Settings: levels, **The operations** (Simplify / Multiply and divide /
>   Add and subtract; one stays on; mixed sections deal the ticked ones in turn), pronumerals (x at Sweet then others / only x and y), **answer space** for
>   B, D, F (faded: Sweet and Mild print rows to fill (the factors written as a fraction, then the answer as boxes; dividing: turn it over; adding: rename
>   over the LCD, then add the tops), Medium and Spicy lines · rows every level · lines · answer only), **the factor tiles** (faded: printed Sweet/Mild,
>   bottoms to write Medium, every tile Spicy · always printed). Sections A factor tiles (SVG in mm, the tool's colours; key joins and strikes every
>   pair) · B simplify · C the index law as pairs (raised index boxes `.pwB`; Spicy: the box in the question) · D multiply and divide · E the common
>   denominator (the tool's tray: each bottom's tiles in their columns, the LCD row to fill, then rename) · F add and subtract · G fill the working ·
>   H true for every value (table + where it has no value; Spicy: a wrong answer that agrees at one value) · I work backwards · J worded questions ·
>   K spot the mistake · L negative indices and three fractions (off) · M fluency (off). Long key chains shrink to fit (`fitAll`). Every key chain and
>   filled box line is an `.eqn`. Test hook `window.__WS__`.
> * Fixed in the quiz the same day: "work backwards" with − said the missing fraction was target + first; it is first − target (why text and slip message).
> * Tool fixes the same day (in Jeff's commit): the index after an italic letter is spaced (.sp margin; SVG tspan dx), and Test it with numbers
>   stays on the board card (`placeTest()`). The tool's Tools menu now opens with the Worksheet Creator and the four quizzes.
> * Verified (Playwright): quizzes 4,800 generated items (answers re-derived, slips refused with a message) and 1,035 play checks at 1366×768,
>   1024×768 and 390; worksheet 49,920 generator calls (every section × level × operation set × letters) with no failure, 112 configurations
>   (levels × operations × answer space × tiles × spacing × colour × letters): nothing past a page or card, key mirrors the paper, no answers on
>   student pages, 7,340 key equations (20,900+ sides) read back off the page as algebra and true, every "mistake" really wrong; PDF pages = preview; 390 wide.
>
> **NEW (2026-12-09): SIMPLIFYING ALGEBRAIC FRACTIONS — Stage 5 Path teaching tool (factor tiles)** at
> `interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/` (tool-shell: edit `tools/tool-shell/src/simplifying-algebraic-fractions.html`,
> then from `tools/tool-shell/`: `python3 build.py src/simplifying-algebraic-fractions.html ../../interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/index.html`).
> MA5-ALG-P-01 idea `fractions-pronumerals` (both dot points: simplify with indices; the four operations with pronumerals and/or indices
> in the denominator). localStorage `mmt.simplifyAlgFractions.v1`; hook `window.__SAF__`; `?tab=1|2|3` for one visit. No Firebase.
> Project doc `claude/simplifying-algebraic-fractions-design.md`.
> * THE IDEA: every number and pronumeral as its factors (a letter is a factor that can't be broken down). A factor on top and the same
>   factor underneath make a pair; each pair is 1 ("a over a is 1, for every a except 0"); what's left stays on its own side, so the
>   index law is seen. The board never says "cancel". Tabs: Simplify · Multiply and divide (turn the second over, one fraction) ·
>   Add and subtract (the common denominator built in a tray from each bottom's factors, ×k/×k pills, then "Can it simplify?": a sum on
>   top goes in trays, and a factor only divides out if it is in every tray).
> * The board is keyframe scenes (`TL[step] = [{p, sc:Map of sprites}]`), blended by `frameSprites()`: steps are pure functions of
>   step + progress, so Back reverses. Maths section first (monomials {c,e}, `factorsOf`, `pairUp`, `simplest`, BigInt `qVal`/`fracVal`,
>   `derive`, `mistakeOf`, `okQ`, `makeQ`, `parseOwn`), then steps/words/working, then the board. HIDE hooks are in for a later quiz.
> * Test it with numbers: values for each letter, exact fractions, "no value" where a bottom is 0 (or ÷ by a fraction that is 0); the
>   numbers go on the board as badges, and a pair at 0 reads "0 ÷ 0: no value". Settings: kinds per tab, indices up to 3/5/8,
>   negatives, letters, tempting mistake (off), the answer also with negative indices (off).
> * Listed: toolLinks row in MA5-ALG-P-01 after the AT-B worksheet (`toolLinks.js?v=` bumped in resources, Day Book, teacher portal);
>   homepage Interactive card after Adding and Subtracting Algebraic Fractions; that tool's Tools menu links it (rebuilt).
> * Verified: 14,400 generated questions re-derived exactly; 3,075 working lines read back as algebra and evaluated; 5,562 frames with no
>   NaN, nothing off the board and no overlaps at rest (1366, 1024, 390, 1920); 100 interaction checks (keys, Back mid-flight, Your own).
>
> **NEW (2026-12-09): EXPANDING BRACKETS — FOUR STUDENT QUIZZES AND THE WORKSHEET CREATOR.** Project doc
> `claude/expanding-brackets-quiz-worksheet.md`. MA5-ALG-C-01 idea `distributive` (One bracket quiz and the worksheet also under MA4-ALG-C-01).
> * **Quizzes** `online-quizzes/stage-5/algebra/expanding-brackets/{one-bracket,expand-and-simplify,two-brackets,mixed}.html` + `ebq/quiz.js`,
>   `ebq/quiz.css`, BUILT by `python3 tools/expanding-brackets-quiz/build.py` from `quiz-src.js` (+ `base.css` = the Algebraic Fractions quiz's,
>   `quiz-extra.css`, `shell.html`). **build.py cuts the teaching tool's maths, steps and board out of `tools/tool-shell/src/expanding-brackets.html`**
>   by section comments and asserts the `HIDE(kind, s)` hooks (identity in the tool; masks in the quiz): change the tool's engine → re-run it.
>   Registry `expanding-brackets-{one-bracket,simplify,two-brackets,mixed}-quiz` → tool `expanding-brackets-<slug>-student-quiz`, masteryTopic
>   `expanding-brackets-<slug>`. One engine, `window.EBQ.scope` = one | simplify | two | mix (Mixed = 3 + 3 + 4 of the others at the chosen level).
>   * **Only the area model is revealed** (no "working" panel): the tool's board for THIS question, signed pieces, Show me ▸ / ◀, Vary.
>     Before checking it stops at the cut and every piece reads "?"; after checking the whole story unlocks (a wrong first answer plays it to the end).
>     **Beside the question at Sweet and Mild; on request at Medium and Spicy** ("Show the area model", recorded as `model:n/total` in types[]).
>   * Answers: **term boxes at Sweet and Mild** (a coefficient box before each printed pronumeral; ± buttons between terms at Mild, a typed sign
>     moves onto its button), **typed from Medium** (`parseEx`, any order; brackets left in, like terms not collected, x2 for x² = free nudges).
>   * Kinds (`types[]` object shape): eb-expand, eb-model (fill the grid), **eb-working (fill missing values in a worked solution; never the answer
>     line, never both factors of one product)**, eb-value (true for every x), eb-context, eb-back (missing number in a bracket), eb-mistake
>     (which is right / what went wrong), eb-extra (Spicy: squares, two pronumerals, three-term brackets, two products subtracted; no model).
>     Slips with their own message (`slipsOf`). First check scores; no typed answer saved. Test hook `window.__EBQ__`.
>   * A long worked solution puts the question on its own line (`.wSol.split`); a line of maths shrinks to 60% before it may wrap (`fitEqs`).
> * **Worksheet** `worksheet-creators/stage-5/algebra/expanding-brackets.html` on the worksheet frame: `tools/worksheet-frame/src/expanding-brackets.html`
>   + `src/_eb_core.js` (MAP `'expanding-brackets'`, core `eb`). The core COPIES the quizzes' algebra (`keyOf` … `slipsOf`, `parseEx`, `workLines`)
>   and templates: keep them in step. Settings: levels, **The expansions** (one bracket / expand and simplify / binomial products switches; one
>   stays on; every mixed section deals the ticked kinds in turn), pronumerals, **answer space** (faded: Sweet an area model to fill, Mild term
>   boxes with a circle for each sign, Medium/Spicy lines · area model every level · boxes · lines · answer only), **area model sides** (faded:
>   both printed Sweet/Mild, the top to write Medium, both Spicy · always printed). Sections A area model · B one bracket · C expand and simplify ·
>   D binomial products · E fill the working · F true for every value (Spicy: a wrong expansion that works for one value) · G work backwards ·
>   H spot the mistake · I in context (figures: garden bed, cut-out corner, lawn, deck, path round a pool) · J squares (off) · K two pronumerals
>   and three-term brackets (off) · L fluency (off). Grids are SVG in mm (`gridSVG`); the key shades them as the tool does (negative pieces
>   hatched). Two grids side by side or a long worked solution span two columns (`spanOf`). Every key chain is an `.eqn`. Test hook `window.__WS__`.
> * Verified (Playwright): quizzes 2,400 generated questions (expansion re-derived by evaluating the question, right answers accepted, wrong ones
>   and every slip refused with a message, MC one right and distinct), all four pages × four levels played to 10/10 and with a wrong first answer
>   at 1366×768, 1024×768 and 390 (no answer on screen before checking, payload keys whitelisted, model tag); worksheet 50 configurations
>   (every level set × kinds × answer space × spacing × colour): nothing past a page or card, key mirrors the paper, no answers on student pages,
>   3,000+ key equations true (worked solutions, filled boxes and substitutions included), every "mistake" really wrong, PDF pages = preview, 390 wide.
>
> **NEW (2026-12-08, last): EXPANDING BRACKETS — Stage 5 teaching tool (the area model)** at
> `interactive-tools/stage-5/algebra/expanding-brackets/` (tool-shell: edit `tools/tool-shell/src/expanding-brackets.html`, then
> `python3 build.py src/expanding-brackets.html ../../interactive-tools/stage-5/algebra/expanding-brackets/index.html` from
> `tools/tool-shell/`). MA5-ALG-C-01 idea `distributive` (toolLinks row, homepage Interactive card) and MA4-ALG-C-01 `distributive`
> through `?stage=4`. No Firebase. localStorage `mmt.expandingBrackets.v1`; hook `window.__EXB__`. Project doc `claude/expanding-brackets-design.md`.
> * Jeff's decisions: three tabs, one per Stage 5 dot point (One bracket · Expand and simplify · Two brackets); negatives "taken away,
>   to scale" by default, signed areas as a setting; the working splits one bracket first; collecting like terms = turn and join;
>   built in phases. NOT BUILT YET (phases 2–3): a special products tab with the Path tag MA5-ALG-P-02, two letters, three-term brackets.
> * **THE SIDE PANEL IS THE WORKING AND NOTHING ELSE (Jeff).** Test it with numbers is a popover from the board (`#testBtn`, key T;
>   ✕ or Esc closes it, a second Esc lets x vary again); the button reads "x = 10" while a value is on the board. The panel starts open
>   even at 980–1099 px (the tool seeds `mmt.expandingBrackets.v1:shell`, because the shell would fold it there). `fitChrome()` turns
>   the board's buttons into icons and puts the hint above the steps when the board card is under 760 px (`.tightA`), and hides the
>   outcome tag if the row is still too wide (`.tightB`); it measures with the popovers put away.
> * The board is cut along every piece edge into cells; a cell's look is its net count (pieces minus taken-away pieces): solid, a pale
>   ghost at 0, pink hatch at −1, cross-hatch where taken twice. The (−)(−) "given back" piece stays out until it is named, so the
>   corner reads "taken away twice" first. Colours by kind: x² violet, x blue, numbers amber, negative pink, answer green.
> * x is never a fixed size: handles, Vary (V), and it breathes; the scale is fixed per question at the largest x allowed (`xRange`).
> * `?stage=4` = One bracket, no negatives, x only, tag MA4-ALG-C-01, and it is NOT saved over the teacher's own settings (`URLKEYS`;
>   changing that control makes it theirs). `?tab=1|2|3` opens a tab the same way.
> * Working (`fitWork`): each line is measured on one row in a hidden copy; a line may shrink to 24px (scaled), then wraps between
>   terms at `<wbr>`; a line with no `<wbr>` (the question) must fit, down to 15px. In the products line + is spaced wider than ×,
>   so 3 × x + 3 × 4 can never read as 3 × (x + 3) × 4.
> * Verified (Playwright): 528 generated questions, 11,808 frames, 2,688 working lines evaluated, 1,440 net-area checks at
>   1366/1024/390/1920; interaction checks (drag, click to name, Back mid-flight, Your own, Vary, the popover and Esc order, panel,
>   keys, no sideways scroll). Algebraic Fractions' Tools menu links it.
>
> **NEW (2026-12-08, latest): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — WORKSHEET CREATOR** at
> `worksheet-creators/stage-5/algebra/algebraic-fractions.html`. Source `tools/worksheet-frame/src/algebraic-fractions.html` + `_af_core.js`
> (question bank); `python3 tools/worksheet-frame/rebuild.py . algebraic-fractions` (MAP entry added). Frame contract as Compound
> Interest. Project doc `claude/algebraic-fractions-worksheet.md`.
> * Types A-L (L off by default): bars, same denominator, rename, different denominators, whole and fraction, simplify, two pronumerals,
>   "true for every value" table, work backwards, word problems, find the mistake, fluency. Sweet to Spicy.
> * The bar model is printed in mm (`modelSVG`); students shade the join; the key shades it (B&W: solid vs hatched). Every bar question
>   says x can be any length; Mild and up ask "if x were twice as long...". Spicy wrong answer works only when x = 0.
> * Scaffold fades: Sweet/Mild boxes over the printed common denominator, Medium denominator boxes, Spicy lines only. Settings `boxSel`
>   and `workSel`. `lucky()` rejects questions where a known wrong method gives the right answer. Key equations carry `data-at` values.
> * Tools menus (tool and quiz) now link this as "Worksheet Creator"; Algebraic Techniques A stays as "Whole-topic Worksheet".
>   toolLinks "Worksheet maker" row after the quiz row; toolFamilies line [worksheet, quiz]; homepage worksheet mini card; stamps bumped.
> * Verified: 23,040 questions re-derived; 252 paper setups (3,567 pages) with no overflow, no answers on student pages; 9,291 key
>   equations evaluated true; PDF page count equals preview; no sideways scroll at 390.
>
> **NEW (2026-12-08, latest): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — STUDENT QUIZ** at
> `online-quizzes/stage-5/algebra/algebraic-fractions.html` (+ `algebraic-fractions-quiz/quiz.js`, `quiz.css`). Source
> `tools/algebraic-fractions-quiz/` (`shell.html`, `quiz-src.js`, `base.css`, `quiz-extra.css`): `python3 tools/algebraic-fractions-quiz/build.py`
> cuts the teaching tool's engine out of `tools/tool-shell/src/algebraic-fractions.html` by its section comments, so fix the engine in
> the tool, rebuild the tool AND re-run this build.py. Project doc `claude/algebraic-fractions-quiz.md`.
> * The model on the right is the teaching tool's own engine. Everything that would give the answer goes through `HIDE(kind, s)` in
>   the engine (`tip:`/`t:` step text, `w:` working lines, `cnt`, `term`, `ans`, `val`, `ruler`); in the tool HIDE is the identity,
>   in the quiz it reads "?" until the question is checked. build.py STOPS if a hook is missing — keep them when editing the tool.
>   Show me stops a step before the answer (or at the rename step for rename/LCD questions). A wrong first answer plays the whole model.
> * Sweet to Spicy, 10 a level; answers typed as a fraction (top box takes 7x, −x, 3x + 2y; "7x/12" in the top box is split). Equal but
>   not simplest, the sign on the bottom, or a missing letter = free nudge; the usual slips get their own message. `find()` never
>   picks a question where a slip lands on the right answer (3x/4 − 2x/3: tops-not-renamed gives x/12).
> * Registry `algebraic-fractions-quiz` (achievementToolName `algebraic-fractions-student-quiz`, types[] object shape, `af-*` +
>   `level:` and `calc:` tags), full ?v= chain bumped; toolLinks "Student quiz" row after the tool row; toolFamilies line; homepage
>   quiz mini card (family `068cd0` with the tool); the tool's Tools menu now links it (the whole-topic quiz stays, renamed "Whole-topic Quiz").
> * Verified: 2,400 papers re-derived independently; masking checked at every reachable step (board, working, hint, caption) on 48
>   papers; 17,759 marking checks; every level played to 10/10 and a mixed run; calculator + Put in answer + `?calc=0`; layouts
>   1280×720 to 1920×1080, 1024×768, 768×1024 and 390 wide (no sideways scroll; the multiple-choice Check button stays on screen).
>
> **NEW (2026-12-08): ADDING AND SUBTRACTING ALGEBRAIC FRACTIONS — Stage 5 teaching tool** at
> `interactive-tools/stage-5/algebra/algebraic-fractions/` (tool-shell: edit `tools/tool-shell/src/algebraic-fractions.html`, then
> `python3 build.py src/algebraic-fractions.html ../../interactive-tools/stage-5/algebra/algebraic-fractions/index.html` from
> `tools/tool-shell/`). MA5-ALG-C-01 idea `fractions-numerical` (toolLinks row after the Algebraic Techniques A quiz and worksheet,
> `toolLinks.js?v=` bumped in resources, teacher portal and Day Book; homepage Interactive card after Complete the Square). No Firebase.
> localStorage `mmt.algebraicFractions.v1`; hook `window.__ALGF__`. Project doc `claude/algebraic-fractions-design.md`.
> Jeff: Stage 5 (the Stage 4 dot point is multiplication and division: a separate area-model tool later); the bar model, never
> algebra tiles; THE FOCUS IS THAT A PRONUMERAL VARIES.
> * Adding Fractions with a whole of x: rows of x-bars (handles on the ends; drag, or Vary x / key V, and every piece stretches;
>   x starts at a new length every question and "breathes" on its own at step 1 and at the answer), join on a line marked 0, x, 2x,
>   rename in D-ths of x (cuts sweep), count on/back, simplify (rings), the answer as one green bar. Two pronumerals: independent
>   lengths, "same denominator, not like terms", the answer keeps two colours. The working builds beside the board (×k/×k pills).
> * Panel "Test it with numbers": the table substitutes at once, the answer column waits for the answer step, the mistake column
>   (setting) never matches; a row puts a number on the board (ruler under the line, `vmax` = max(12, 2D)).
> * Verified: 32,023 checks (every kind × add/sub × both rename settings × negatives × mistake; question = answer exactly for
>   many x, y), Back lands exactly (65), real-mouse drag/panel/your own/Vary, 1366, 1024, 1920, 390, Large font.
> **NEW (2026-12-07): PAYING OVER TIME — STUDENT QUIZ AND WORKSHEET CREATOR.** Project doc `claude/paying-over-time-quiz-worksheet.md`.
> Both are about JUDGING the deal as well as calculating it (Jeff): two plans from one store (the cheaper one often has the BIGGER
> payments), three ways to pay for one thing, and a person with conditions (needs it now / can wait / can only pay so much a
> fortnight), where the right way always follows from the numbers. The teaching tool's Tools menu now links both.
> * **Quiz** `online-quizzes/stage-5/number/paying-over-time.html` + `paying-over-time-quiz/quiz.js` + `quiz.css`, BUILT by
>   `python3 tools/paying-over-time-quiz/build.py` from `tools/paying-over-time-quiz/quiz-src.js` (+ `base.css`, `quiz-extra.css`,
>   `shell.html`). **build.py cuts the teaching tool's engine out of `tools/tool-shell/src/paying-over-time.html`** (money and dates,
>   businesses and rules, items, schedules, `prep()`, `buildOptions()`, the step builder and the staircase graph) and asserts each
>   hook, so a fix in the tool reaches the quiz the next time it is built. Registry `paying-over-time-quiz` →
>   `paying-over-time-student-quiz`, masteryTopic `paying-over-time`. Income Tax quiz pattern: one question + one answer per card with
>   the offer documents on it; the panel is the tool's own staircase for that question, stepped with Show me as far as the step that
>   finds the answer (`upTo`), every answer token masked "?" until settled (`MASK`; axis labels are `rawTxt`, never masked). First
>   check scores; unreadable input, a missing cent or a decimal for a count are free nudges; a slip that matches a named mistake says
>   so (the NEAREST named slip within a cent wins). Calculator switch. types[] object shape `pot-terms/rate/bnpl/loan/save/compare/
>   back/mistake` + `level:x`, `calc:used|unused`. No typed answers. Test hook `window.__POTQ__`.
>   Ladder: Sweet reading an offer in whole dollars (each pay-in-4 payment, total and extra on terms, a $12 late fee, a loan's fees, a
>   year's rent, how long saving takes, two plans) · Mild cents and fortnights (extra as a %, flat rate over 1 year, $18 a week later
>   and the 25% cap rounded DOWN, a loan's total and repayment, renting vs buying) · Medium rates and time (flat rate over 2–3 years,
>   I = Prn repayments, "interest free" with fees, a monthly account fee, a loan as a rate a year, the renting limit, three ways)
>   · Spicy the rate on what is really owed (the average owed shown TO THE CENT so the working is exact), the price/loan worked
>   backwards, a quote checked against the law, paying more a month, choosing for a person.
>   Long questions on a 981–1180 px laptop get a wider card (`.work.wide`, kept for the whole question) before they may scroll.
> * **Worksheet creator** `worksheet-creators/stage-5/number/paying-over-time.html`, on the worksheet frame: `src/paying-over-time.html`
>   + `src/_pot_core.js` (rebuild.py MAP `'paying-over-time'`, core `pot`). The core COPIES the tool's engine (helpers, money, dates,
>   BIZ and the rules, items, `savePlan`, `prep`, `buildOptions`): change the tool's rules → re-copy. Sections A buying on terms ·
>   B read the payment staircase (graphs drawn in mm: pay in 4, a late payment, deposit + 12 months, terms vs saving on one graph) ·
>   C flat interest · D buy now pay later (pay in 4, late fees and the cap, a Lyrebird account) · E small loans (Spicy: a Bandicoot
>   quote against the law) · F renting · G saving up · H compare and choose (Spicy: four ways in a table, cross out with reasons) ·
>   I draw the staircase (grid + dates + price line printed; the KEY draws it) · J work backwards · K spot the mistake (11 slips) ·
>   L fluency (off). Offers printed beside each question in the tool's key-facts style; two columns of parts beside an offer, one
>   beside a graph (`q.rpc`). Answer space lines/answer only; dates from the day it is made. `stairSVG(g)` (mm): ticks thin out when
>   crowded, a step label near the y-axis goes right of its dot, legend bottom-right. Test hook `window.__WS__`.
> * Verified: quiz 320 generated questions re-derived + 4,968 printed equations true + every level played to 10/10 with the payload
>   checked, nudges, slips, Next = wrong, every card fits at 1366×768, 1024×768 (wide card), 1180×800, 1920×1080, 390. Worksheet
>   3,840 generated questions (every section × level) with 10,500 printed equations true and answers re-derived from the PRINTED offers, 72 papers (every
>   level set × spacing × answer space × colour) with nothing past a page or card, key mirrors the paper, no answers or staircases on
>   student pages, PDF pages = preview, 390 with no sideways scroll.
> **NEW (2026-12-07): PAYING OVER TIME — TERMS, BUY NOW PAY LATER AND SMALL LOANS — Stage 5 teaching tool** at
> `interactive-tools/stage-5/number/paying-over-time/` (tool-shell: edit `tools/tool-shell/src/paying-over-time.html`, then
> `python3 build.py src/paying-over-time.html ../../interactive-tools/stage-5/number/paying-over-time/index.html` from
> `tools/tool-shell/`). MA5-FIN-C-01 idea `spending` (toolLinks row, `?v=` bumped in resources, teacher portal and Day Book;
> homepage Interactive card; linked from the Tools menus of Simple Interest, Compound Interest, Earning Money and Income Tax).
> No Firebase. localStorage `mmt.payingOverTime.v1`; hook `window.__POT__`. Project doc `claude/paying-over-time-design.md`.
> Its Tools menu links the worksheet creator and the student quiz (both built 2026-12-07: see the block above).
> * **THE BOARD IS A PAYMENT STAIRCASE:** x = days from TODAY (dates follow the day the page is opened), y = paid so far, the
>   cash price (or amount borrowed) as a dashed line. Area under the steps blue below that line, red above it. Each riser is split
>   into its parts (deposit teal, payment blue, fees/interest red, late fee dark red); a "where the money went" column on the right
>   (price + extra). Hover a step for its date, payment and how much of it was fees; the cursor reads the date and the total so far.
> * **Four modes (keys 1–4):** **On terms** (total cost · the flat rate · repayments from a rate · an interest-free deal with an
>   establishment and account fee) · **Buy now, pay later** (pay in 4 · a late payment: $12 then $6 more a week later, capped at
>   25% of the price · a monthly account fee) · **Small loans** (a loan of $2,000 or less at the legal maximum: 20% to set up + 4%
>   a month · the rate it really is · renting household goods against its legal cap) · **Compare** (one thing, five ways to pay:
>   save up, lay-by, pay in 4, on terms, a small loan; a No Interest Loan replaces lay-by for an essential). Compare opens on a
>   desk of offer cards: the class estimates each extra cost from four chips and locks it in before anything is revealed.
> * **Pedagogy built in:** estimate first (pink line, drag or ↑/↓, Shift ×10; "our estimate · $32 over" once the total is shown;
>   Settings › Estimate first); every question ends on the extra cost AND what saving up the same payments would have meant (dashed
>   green staircase, a parcel on the day they could buy it); a flat rate is followed by the average still owed (purple) and the rate
>   on what was really owed (× 2N/(N+1)), with a double number line rate card. Offer, schedule, rules and working cards each open
>   large (corner icon), the offer as a real-looking key facts sheet with a highlight tour linked to the steps. Your own (pencil).
> * **FACTS (checked 7 Dec 2026; in the Rules card and the design doc):** SACC ≤ $2,000, 16 days to 1 year: establishment ≤ 20%,
>   monthly ≤ 4% (ASIC; NCC s 31A); BNPL regulated as credit from 10 June 2025; consumer lease total ≤ base price + 4% × base ×
>   months (≤ 48); NILS up to $2,000 for essentials, no interest or fees (Good Shepherd); lay-by: no interest, goods when paid.
>   **Every business is made up** (Bayside Home & Electrical, Quokka Pay, Lyrebird Flex, Gecko Cash, Wombat Rentals) and the page
>   says so. The National Debt Helpline (1800 007 007) is in the Tools menu only, worded for teachers.
> * **Money prints cents only when there are cents (`Mx`)**, but a column of a table is consistent (Compare's `colF`). Words on the
>   graph go through `tagFree` against `G.boxes`; the estimate line, end dots and parcels are registered as obstacles first.
> * Verified (Playwright): 12,000 generated questions (schedules sum to the totals, every legal cap held, friendly numbers exact,
>   flat/real factor, no NaN/undefined), a label audit of every step at 1366/1024/1920 with no overlaps (a few at 390 on the
>   estimate step), real mouse and keyboard (drag the estimate, Back mid-animation, votes and lock-in, hover, panel, full screen).
> * Not in v1 (design doc): credit cards, several BNPL plans at once, medium-amount loans.
>
> **NEW (2026-12-07, last): INCOME TAX AND TAKE-HOME PAY — STUDENT QUIZ AND WORKSHEET CREATOR. The family is complete.**
> MA5-FIN-C-01 idea `earning`: toolLinks "Student quiz" + "Worksheet maker" rows, a `MMT_TOOL_FAMILIES` line folding both into
> the tool's row, homepage quiz and worksheet mini cards, the tool's Tools menu (both rows live). Registry `income-tax-quiz` →
> tool `income-tax-student-quiz`, masteryTopic `income-tax` (registry `?v=` chain bumped). Project doc `claude/income-tax-quiz-worksheet.md`.
> * **Quiz** `online-quizzes/stage-5/number/income-tax.html` + `income-tax-quiz/`. **Built by `python3 tools/income-tax-quiz/build.py`**:
>   the tool's engine (rates, PAYG, people and receipts, question maker, graph and zoom) is cut from `tools/tool-shell/src/income-tax.html`
>   by section comments with asserted hooks, `quiz-src.js` joined on, `?v=` stamped. **Change the tool's engine → re-run it.**
>   The quiz year is THIS financial year (`QY`, with a PAYG table). 10 questions a level; the tool's graph for THIS question beside
>   each card (zoomed, the answer masked until settled; the model only runs up to the answer step until then). Sweet: friendly
>   numbers, the tax-free threshold, levy, a week's pay and the table. Mild: any row, average rate, sorting receipts, a fortnight,
>   a pay rise, a mistake. Medium: any dollars, backwards, the standard deduction, what a deduction saves, a month, refund or bill.
>   Spicy: backwards to the cent, a rise across a threshold, one donation for two people, estimating PAYG, the tax cut between
>   years, the bracket myth. First check scores; free nudges; calculator switch (`?calc=0` hides it). types[] object shape
>   `it-rates|avg|back|rise|deduct|saved|payg|net|medicare|return|mistake` + `level:x` + `calc:x`. No typed answer saved.
> * **Worksheet** `worksheet-creators/stage-5/number/income-tax.html` on the worksheet kit: `tools/worksheet-frame/src/income-tax.html`
>   + `src/_it_core.js` (MAP `it` in `rebuild.py`); edit them, then `python3 tools/worksheet-frame/rebuild.py . income-tax`.
>   A **Tax rates for** select (2025–26 / 2026–27 / 2027–28, opens on this financial year: `CURRENT_YEAR`) re-rolls the paper; page 1
>   ALWAYS carries that year's resident rates table (`readOpts` forces the frame's example on; the worked-example switch chooses
>   between a worked example on $62,000 and a two-line "how to read the table"). **G PAYG and H The payslip are `na` for a year
>   with no weekly tax table** (letters stay fixed, so a 2027–28 paper runs A–F, I–L). Sections: A tax from the rates (Sweet
>   step by step) · B the tax line in mm (estimate, gradients, the average-rate line, the bracket myth's jump) · C average and
>   marginal rates (Medium: twice the income; Spicy: the income with an average rate of 10–25%, or the lowest-rate cut between
>   two years) · D deductions (receipts with Claim / Can't claim tick boxes, the $1,000 standard deduction, bank interest) ·
>   E what a deduction saves · F pay rises (Spicy: the friend's myth, or a 3–5% rise across a threshold) · G PAYG from a weekly
>   tax table extract (weekly, halve and double, × 3 ÷ 13 and × 13 ÷ 3; Spicy: the table against an estimate) · H the payslip
>   (dated today in that tax year, super 12%, year-to-date) · I the Medicare levy and refund or bill · J work backwards (Spicy:
>   the weekly pays a table row could come from) · K spot the mistake (12 kinds) · L fluency (off). Key: the receipts ticked
>   with the reason, the payslip filled, the table row highlighted, every reason as checkable `.eqn` equations (≈ where a cent rounds).
> * **Fixed in `tools/build-home.mjs`:** a toolLinks note containing "$1,000" was inserted with a STRING replacement, so `$1`
>   was read as a back-reference and broke the card tag ("card count changed … nothing written"). It now uses a function.
> * Verified (Playwright): quiz 4,800 items re-derived and 84 play checks; worksheet 8,160 questions over all three years and
>   levels (22,322 printed equations checked true; taxes, refunds, deductions from the receipts, savings, rises and backwards
>   answers re-derived with an independent calculator), 54 papers with nothing past a page or card, key mirrors the paper,
>   no answers on student pages, PDF pages = preview, 390 with no sideways scroll.
>
> **NEW (2026-12-07, later): INCOME TAX AND TAKE-HOME PAY — Stage 5 teaching tool** at
> `interactive-tools/stage-5/number/income-tax/` (tool-shell: edit `tools/tool-shell/src/income-tax.html`, then
> `python3 build.py src/income-tax.html ../../interactive-tools/stage-5/number/income-tax/index.html` from `tools/tool-shell/`).
> MA5-FIN-C-01 idea `earning` (toolLinks row; homepage Interactive card; linked from the Tools menus of Earning Money, Leave
> Loading and CPR). No Firebase. localStorage `mmt.incomeTax.v1`; hook `window.__TAX__`. Project doc `claude/income-tax-design.md`.
> Its Tools menu links the Worksheet Creator and Student Quiz (block above). **Payslip dates follow the day the page is opened**
> (`payDay()`: today, moved into the chosen tax year; a week or fortnight ends on the Sunday before; `window.__TAX__.TODAY`).
> * **THE BOARD IS THE GRAPH:** tax payable against taxable income, one coloured segment per row of the ATO table (bands behind
>   with "15c per $1" etc.). Drag on the graph (probe: tax, rate on the next $1, average %) or up the tax axis (works backwards);
>   click a row of the table to jump to it. "Just explore the graph" on the question card (or a click outside the card) puts
>   the card away. Three parts (keys 1–3): **Tax on a year** (find the tax · work backwards · a pay rise) · **Deductions**
>   (vote on receipts, lock it in, then taxable income, tax, and the saving = deduction × gradient · the same donation on two incomes) ·
>   **Pay day** (tax on a year → ÷ 52/26/12 with the axes relabelled, same line → + 2% Medicare levy → the ATO table → net pay,
>   with a payslip; and a tax return: 52 × withheld vs tax + levy on the taxable income → refund or bill).
> * **DATA (`YRS`):** resident rates 2025–26 (16%), 2026–27 (15%), 2027–28 (14%, legislated); the row bases are COMPUTED from the
>   rates (`rows()`). PAYG = Schedule 1 Scale 2 weekly coefficients for 2025–26 and 2026–27 (y = a·x − b, x = whole dollars + 99c,
>   nearest dollar); fortnightly = halve, ignore cents, × 2; monthly = (33c → +1c) × 3/13, ignore cents, × 13/3. Checked against
>   the ATO's own examples ($1,333.45 → $245; $5,400.33 → $940) and published NAT 1005 rows. **2027–28 has no table** (the ATO
>   publishes it in June 2027): Pay day rounds the estimate instead and says so. **Add each new year's rates and coefficients to
>   `YRS` (and the year select) when the ATO publishes them.**
> * **Deductions:** `EXP` receipts are `work` (covered by the $1,000 standard deduction from 2026–27: claim max($1,000, work
>   expenses)), `extra` (union and professional fees, donations to registered charities, tax agent fees: on top) or `no` (private,
>   with the reason). The Medicare levy is a flat 2% (footnoted); tax
>   offsets (LITO) are left out of the rates part (footnoted) and tax returns use salaries of $70,000+ where they no longer apply.
> * Steps are STATES (keyed elements blended step to step, `view()`), so Back plays every move in reverse. Settings: slices of
>   income under the axis (on), average-rate step (on), the "all of it is taxed more" myth step (off), questions per part,
>   friendly numbers, compare with another year's line, **Show the working** (on; `S.set.work` hides the working card).
> * **FEEDBACK ROUND (2026-12-07, evening; Jeff's four items):**
>   * **A SMOOTH CAMERA ZOOM replaced the "Zoomed in" inset.** A step may carry `zoom:{x0,x1,y0,y1}` (dollars; inherited by later
>     steps, `zoom:null` zooms back out; `zTri(x0, x1)` for a staircase). `winFor()` turns the box into a window with the FULL
>     graph's proportions (same factor on both axes, so the line keeps its slope on screen; the box fills ≤ 42% of the width and
>     ≤ 50% of the height; ≥ 1.7× or no zoom), and `blendWin()` glides between windows holding one point still with the width
>     changing at a steady log rate. In `view()` a zoom-in glides first and the new marks arrive after it (ez/e windows); zooming
>     out, the marks go first. Zooms: a pay rise's extra tax, what the deductions saved, each of the two incomes (out again to
>     compare), the refund/bill gap of a tax return. Once zoomed the ticks go to the dollar, the axes show a break, the corner 0
>     fades. **Everything is drawn through the window** (`px/py` use `G.xa..G.xb, G.ya..G.yb`): in-plot marks go in the `ov`
>     group (clipped to the plot), axis pills in `ax` (on top, only when in range), slices under the axis in their own clip.
>     A staircase too small to label shows one tag ("saves $150"). `tag()` clamps every tag onto the board.
>   * **THE RECEIPTS DESK** (Deductions, `ded`): steps 1–3 cover the question words, statement and graph with `#desk` (absolutely
>     placed in the board card by `placeDesk()`): real-looking receipts (invented shops `SHOP`, a date in the tax year, number,
>     tilt, TOTAL), each with **Claim / Can't claim** buttons that stamp it (a second click takes the vote back), a counter and
>     **Lock it in ▸** (= Next). Step 2 shows the verdicts: ✓/✗ badge against the class's vote, the reason, "Class: 3 of 5
>     right", and the rule. Step 3 dims the non-claimables and adds up (with the $1,000 standard deduction logic). Back from
>     step 2 unlocks and keeps the votes. Step 4 fades the desk and the point slides to the taxable income (`ew` element window).
>     `fitDesk()` tries 1–N columns × the three phases and keeps the largest type (receipts ≥ 12em wide); each phase has its own
>     size and the change is a .45s font-size transition. **No button inside the desk may have `transition` on all properties:
>     the font-size then animates and the fit measures it mid-change (the receipts came out 20% too small).** Phones: two across,
>     the desk scrolls. The panel shows a short receipts list from step 4.
>   * **ANY SIDE CARD OPENS LARGE** (`openLens(kind, card)`; a click anywhere on it, its ⤢ button, or Enter on the focused card):
>     the page dims and blurs and the card FLIPs from its place to the middle (`#lens`, z 90; Esc / ✕ / the dark page close it,
>     flying back). Kinds: `rates` (the ATO table + an "On the graph" column: start point and gradient of each row; a row puts the
>     marker on its piece), `ato` (the weekly tax table in the published layout, 13 rows round the pay with the student's name,
>     how a row is worked out a·x − b, and "0.32 = 30c + 2c Medicare" where that is exact), `slip` (a full payslip, below), `rcpt`,
>     `work` (big type). `fitLens()` sizes the type (11–21px) so nothing scrolls (the working may). Non-tour lenses keep ◀ ▶ for
>     the lesson's steps, live behind the card.
>   * **THE PAYSLIP** (`slipLens()`): invented employer per job (`EMPLOYER`, ABN 12 345 678 901), pay period = the week or fortnight
>     ending the Sunday before today's pay date (monthly: the month to the day before), moved into the chosen tax year, pays this year since 1 July, earnings and PAYG this pay and
>     year to date, net pay, super 12% on top, payment line. **Every value shows whatever the step**; the five the steps work out
>     are highlighted with numbered badges. ◀ ▶ (or the arrows) tour them one at a time with a spotlight and the working;
>     **See it in the steps ▸** closes and plays that step (`key` on steps: gross, with, net; tax return: withheld, taxable,
>     tax, med, result). The tax return opens as a "Tax return summary" with the same tour. Not styled as an ATO notice.
>   * **TABLES IN THE ATO'S LOOK** (panel and lens): navy header row, ruled cells, banding, the ATO's own headings ("Taxable
>     income", "Tax on this income"; "Weekly earnings ($)", "Amount to withhold ($)") and footnote ("The above rates do not
>     include the Medicare levy of 2%."). No logos.
> * Verified (Playwright): 6,480 generated questions over all years, parts and number settings (every number re-derived from the
>   ATO tables and Scale 2 independently, 30,600 printed equations checked true, no NaN/undefined); 37 interaction checks (desk
>   votes, lock-in, Back unlocking, zoom in and out, every lens, the payslip tour and its jump to the step, the working switch);
>   a frame audit of every step of 675 questions × 4 sizes at four points of each move (no NaN, the zoom box inside the plot, no
>   tag cut by the board or the plot edge); layouts at 1920×1080, 1366×768, 1280×720, 1024×768 and 390.
>
> **NEW (2026-12-07): COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — STUDENT QUIZZES AND WORKSHEET CREATORS.**
> Both families are complete (MA5-FIN-C-01 idea `earning`: toolLinks "Student quiz" + "Worksheet maker" rows, `MMT_TOOL_FAMILIES`
> lines folding both into each tool's row, homepage quiz and worksheet mini cards, the tools' Tools menus). Project docs
> `claude/commission-piecework-royalties-quiz-worksheet.md`, `claude/leave-loading-quiz-worksheet.md`.
> * **Quizzes** `online-quizzes/stage-5/number/commission-piecework-royalties.html` + `…-quiz/` and `…/leave-loading.html` + `…-quiz/`
>   (registry `commission-piecework-royalties-quiz` → tool `commission-piecework-royalties-student-quiz`; `leave-loading-quiz` →
>   `leave-loading-student-quiz`; masteryTopic = the slug). **Built by `python3 tools/commission-quiz/build.py` and
>   `tools/leave-loading-quiz/build.py`** exactly as the Simple Interest quiz: the tool's engine is cut from its tool-shell source by
>   section comments with asserted hooks (`MASK`, `PH`, `probeHide`, `q.hideLast`, `q.patch`), then `quiz-src.js` is joined on and
>   `?v=` stamped. **Change a tool's engine → re-run its build.py.** 10 questions, Sweet → Spicy; the tool's number lines for THIS
>   question beside every card (answer masked until settled); first check scores; named slips (rate as a whole number, one
>   week / one copy only, a rate for every 100 used for each one, the retainer forgotten, the whole sales at the higher rate,
>   a fortnight or an hour used as a week, the loading on the whole salary, 48 weeks, a month as 4 weeks…) and free nudges.
>   Calculator switch (`mmt.commissionQuiz.calc` / `mmt.leaveLoadingQuiz.calc`, `?calc=0` hides it). types[] object shape
>   `cpr-commission|retainer|tiered|piece|two|hourly|royalty|back|compare|mistake` and `ll-loading|holiday|hourly|salary|year|back|
>   compare|mistake`, + `level:x` + `calc:x`. No typed answer saved. Hooks `window.__CPRQ__` / `window.__LLQ__`.
> * **Worksheets** `worksheet-creators/stage-5/number/commission-piecework-royalties.html` and `…/leave-loading.html`, on the
>   worksheet kit: `tools/worksheet-frame/src/<name>.html` + `src/_cpr_core.js` / `src/_ll_core.js` (MAP entries `cpr`, `ll` in
>   `rebuild.py`); edit them, then `python3 tools/worksheet-frame/rebuild.py . <name>`. Both follow Simple Interest's page:
>   bands, level tick-chips, a benchmark / decimal setting (`pcSel`, re-rolls), working lines, every key reason in `.eqn` spans.
>   - CPR sections: A commission (Spicy: an agency's share, three sales) · B the tool's number lines (percent; piecework counted
>     up; royalties as two pairs) · C retainer + commission (tables of weeks) · D sliding scale (Medium three bands in a table,
>     Spicy a real estate scale worked backwards) · E piecework (per 100 / 1,000, two jobs, a week's tally, a bonus rate past a
>     target, a guaranteed hourly minimum) · F piecework as an hourly rate · G royalties (each time, % of sales, % of each copy, an
>     advance) · H pay as a linear graph (Spicy: two offers crossing, rules solved together) · I work backwards · J compare
>     offers (the break-even sales are built as a round figure; the retainer follows) · K spot the mistake · L fluency (off).
>   - LL sections: A the loading (Sweet 10% + 5% + 2.5%; weekly pay in $40 steps so every benchmark is whole dollars) · B the
>     number lines (weeks then percent with the leave pay carried to 100%; hours → a week; 52 weeks → a salary) · C holiday pay
>     (× 1.175) · D pay periods (fortnight, 38-hour week, salary, monthly with "why not ÷ 4") · E the year's income (Spicy: the
>     loading as a % of the year) · F other rates, leave in two parts, a shift worker, part weeks · G tables · H holiday pay as a
>     graph (normal and holiday-pay lines; the gap is the loading) · I work backwards (17.5% = 7 × 2.5%) · J compare jobs (Spicy:
>     the salary that matches, and why it is not 17.5% more) · K spot the mistake · L fluency (off).
>   - Rounding: anything with a part of a cent is rounded BEFORE it is used again (the question says so), and shown with ≈, so
>     every printed equation is true. LL graphs use `free:true` (cells need not be square) so the pay lines are not needle-thin.
> * Verified (Playwright): quizzes 560 / 480 generated items and 53 play checks each; worksheets 5,760 questions each
>   (16k / 22k equations re-evaluated, 9k / 11k part values traced), 360 layout checks each (every level × spacing × setting:
>   nothing past a page or card, key mirrors the paper, no answers on student pages), PDF pages = preview, 390 px no sideways
>   scroll. The registry `?v=` chain was bumped through resultUtils → quizInsights → analytics / reports → day-book cloud.js →
>   plan.js (homepage, Resources by Stage, Teacher Platform).
>
> **NEW (2026-12-06): COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — two teaching tools.**
> `interactive-tools/stage-5/number/commission-piecework-royalties/` and `…/leave-loading/`, sources
> `tools/tool-shell/src/commission-piecework-royalties.html` and `src/leave-loading.html` (edit the source, then from
> `tools/tool-shell/`: `python3 build.py src/<name>.html ../../interactive-tools/stage-5/number/<name>/index.html`). Both under
> **MA5-FIN-C-01** idea `earning` (toolLinks rows, homepage Interactive cards; the Earning Money tool's Tools menu links both, and
> they link each other and Simple Interest). No Firebase, no registry entry. Their Tools menus open with the Worksheet Creator and Student Quiz
> (2026-12-07, below).
> localStorage `mmt.commission.v1` / `mmt.leaveLoading.v1`; test hooks `window.__CPR__` / `window.__LL__`.
> Project docs `claude/commission-piecework-royalties-design.md`, `claude/leave-loading-design.md`.
> * **ONE ENGINE IN BOTH FILES (Simple Interest's, generalised).** A question is a CHAIN OF SCENES (any number), each a
>   proportional relationship with its own number lines and graph: `"pct"` (100% pairs with a whole) or `"cnt"` (one lot pairs
>   with its rate; `scale` = items in a lot: 1, 2 weeks in a fortnight, 100 leaflets). `pctScene(sc, o)` / `cntScene(sc, o)`
>   build a scene's steps. **`handOver(carry)` starts the next scene** (returns the step index; `carry = {pa, pb, v, cap}` is
>   the value that flies across) and pushes to `S.hands` / `S.carries`; `sceneAt(k)`, `handNow()`, `carryNow()` read them;
>   `buildSteps` must reset both arrays and end with `closeScenes()` (sets each scene's last step). `keep()` puts a result in
>   the record for good. (Before 2026-12-07 it was two scenes only, `S.hIdx` / `S.carry`.) Everything from `countPlan` to the motion loop is the same text in both sources (card morph, number lines, record,
>   graph, reversible motion): **fix it in one, port it to the other** (and to Simple Interest where it applies).
> * **Graph spec `sc.g`** (`gPct`, `gCnt`, `salesGraph`): `f`, `brk`, `curves()`, `dots()`, `extra()`, `eq()`, `reveal()`,
>   `snap`, and `rescale(h)`: when the x-axis is the WHOLE (sales), the marker re-scales the dollars on the percent line
>   ("if the sales were $20,000") instead of moving along it. `noLine` keeps the marker on the graph only. A step with
>   `gsc:0` shows the first scene's graph again (Leave Loading's last step).
> * **`countPlan(H)`**: place value first (×10, ×100, ×1,000 in ONE move), then the leading digit, then add what is left or
>   come back from the next one up (240 = ×100, ×2, +40; 96 = ×100, −4; 5 = ×10, ÷2). `pctPlan` is Simple Interest's with
>   17.5% = 10% + 5% + 2.5% (and 22.5%).
> * **A part of a cent is shown, never hidden** (`fmt$` prints $2.995; answers use `r$`/`A$` with "(to the nearest cent)"),
>   so every line of working is true as written. Friendly numbers keep everything in whole dollars or cents anyway.
> * **Commission, Piecework and Royalties** (tabs, keys 1–3). Commission: a percentage of sales, retainer + commission
>   (sum step; the pay line starts at the retainer), a sliding scale (two pct scenes sharing ONE bent graph), working
>   backwards to the sales (not in the mix). Piecework: a rate for each item or every 100 / 1,000, two piece rates (two
>   cnt scenes + sum), as an hourly rate (second scene: hours; only rates of $24–$95 an hour), how many for a pay (not in
>   the mix). Royalties: a percentage of the price then × copies (Simple Interest's shape), a percentage of total sales, an
>   amount each time. Contexts are the arrays `COM`, `PIE`, `PIE_B`, `PIE_2`, `ROY_C`, `ROY_S`, `ROY_F`: add a row there.
> * **Leave Loading** (tabs Weekly pay / Annual salary). **An hourly rate (2026-12-07) adds a first scene, "A normal
>   week"**: 1 hour ↔ the rate, counted up to the week's hours (`q.hrs`, usually 38), then "that is one week" hands over.
>   Scene "Normal pay for the leave": weekly, fortnightly
>   with `scale` 2, or 52 weeks ↔ the salary then ÷52 as a late zoom. Then: that pay is 100%, the loading is 17.5%;
>   holiday pay is a move from 100% to 117.5% on the SAME line. Last step: one line (× 1.175, or the other order as a
>   check) and the weeks graph again with the steeper "with the loading" line. **The year's income** (`find:"Y"`, a salary
>   only): a sum step, salary + loading, said to be paid once on top (the leave weeks are already in the 52). Settings: ask
>   for loading / holiday pay / the year (choosing the year moves to the salary tab; the weekly tab falls back to the other
>   two), weeks of leave (4, or 1–6), rate (17.5%, or a mix), pay by week / fortnight / hour. Your own: "an hour" + hours. Jeff's syllabus point: "eligible normal
>   pay" is said in the first tip (not on overtime).
> * Verified (Playwright, session scratch): CPR 480 questions / 14,520 frames / 1,740 lines of working re-evaluated; LL 288 /
>   14,298 / 1,759; every answer re-derived, the answer never on screen at step 1, labels on the board, statement on one
>   line; animated walk forward and back byte-identical to drawing each step, mid-move reversal, camera smooth, keys, tabs,
>   settings, own questions, the re-scaling marker; 1920×1080, 1366×768, 1280×720, 1024×768 (no page scroll), 390 wide.
>
> **NEW (2026-12-06): COMPOUND INTEREST — STUDENT QUIZ.** `online-quizzes/stage-5/number/compound-interest.html` + `compound-interest-quiz/`
> (registry `compound-interest-quiz`, tool `compound-interest-student-quiz`, masteryTopic `compound-interest`, MA5-FIN-C-02 idea
> `compound-depreciation`). **Built by `python3 tools/compound-interest-quiz/build.py`**: the teaching tool's bar engine is cut from
> `tools/tool-shell/src/compound-interest.html` by its section comments (money, `series`→`who`, the steps, the drawing) and gets three
> asserted hooks (`MASK` in `text()` and `pill()`, no text-size setting), then `quiz-src.js` is joined on. **Change the tool's engine →
> re-run build.py** (it stamps `?v=` in the shell). Same pattern as the Simple Interest quiz; project doc `claude/compound-interest-quiz.md`.
> * Levels (10 questions), a ladder of what is asked: Sweet = the next year, year-by-year tables (one box marked ?), the multiplier for an
>   increase, two and three years. Mild = multipliers for a decrease and back to a rate, amounts and interest with a power, depreciation,
>   overall change, a mistake. Medium = rate per period and number of periods, half-yearly/quarterly/monthly amounts, depreciation with any
>   numbers, compound minus simple, the principal, a mistake. Spicy = monthly, find the time (target, doubling, half value), the principal,
>   two offers (MC), a mistake.
> * Model panel = the tool's bars for THIS question, stepped with Show me. `it.mEnd` is where the story stops before the question is
>   settled (`A1`, `A2`, `y3`, `mul`, `rate`, `pow`, `int`); `it.mEndS` is where it runs to afterwards (find the time and the principal
>   stop at the multiplier until settled, because the bars would give the answer away). `cutAt()` trims `ST` and resets `IX`.
>   Answer tokens read "?" everywhere until settled.
> * Marking as the other quizzes (first check scores; known slips get their own message: simple interest used, × m × n, one period only,
>   yearly rate used each period, years used as the power, × 1.15 for a loss…). Free nudges: more than 2 decimal places, a decimal for a
>   percentage, 106 for × 1.06. **Calculator has a power key** (`^`, right-associative; `−2^2 = −4`). `?calc=0` hides it.
>   types[] object shape `ci-next, ci-table, ci-mult, ci-amount, ci-interest, ci-dep, ci-period, ci-compare, ci-overall, ci-principal,
>   ci-time, ci-mistake` + `level:x` + `calc:…`. No typed answer saved. Test hook `window.__CIQ__`.
> * Verified (Playwright): 400 generated questions / 8,698 model frames (arithmetic re-derived, own answer accepted, slips refused, every
>   reason equation true, answer never drawn early, no label off the board), 151 behaviour checks (all four levels to 10/10 twice with the
>   save payload, marking rules, model both ways, calculator, no page or card scroll at 1366×768, 1280×720, 1024×768, 1920×1080, 390 wide).
>
> **NEW (2026-12-06): COMPOUND INTEREST — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/compound-interest.html`, on the
> worksheet frame: source `tools/worksheet-frame/src/compound-interest.html` + `_ci_core.js` (MAP line `'compound-interest': (…, 'ci')` in
> `rebuild.py`; rebuild with `python3 tools/worksheet-frame/rebuild.py . compound-interest`). Project doc `claude/compound-interest-worksheet.md`.
> * Sections: A Year by year (the tool's table) · B The multiplier · C Compound interest (amount, interest, A = P(1 + R)ⁿ) · D Other
>   compounding periods · E Depreciation · F Compound and simple, side by side (table + difference) · G The curve (plot the table; simple
>   interest line dashed; depreciation on Spicy) · H Work backwards (÷ the multiplier; time and rate by trial) · I Spot the mistake ·
>   J Offers, population, inflation, decay (extra, off) · K Fluency (off). Every maker handles all four levels.
> * **Rounding rule:** a year-by-year table rounds to the cent every year (`yby()`), as a student does; a formula answer is rounded once.
>   Sweet/Mild tables use numbers that never need rounding (`tidy`). `nums()` returns `.bad` when fixed numbers cannot fit (half a cent):
>   the caller picks again.
> * The helpers down to "parts" in `_ci_core.js` are the Simple Interest core's, copied unchanged (tableHTML, graphSVG, P$/PN/PR/PT).
>   `q.tblTop` puts a wide table of values across the card above the graph. Worked example draws the tool's bars (`barsSVG`).
> * Verified (Playwright): 2,640 generated questions, 7,446 key equations re-evaluated (powers, %, ≈ to the printed decimal place), every
>   part's value traced to its own working; 180 layout checks over 30 configurations (nothing past a page or card, no answers on student
>   pages, key mirrors the paper); PDF pages = preview; no sideways scroll at 390.
>
> **NEW (2026-12-06): COMPOUND INTEREST AND DEPRECIATION — TEACHING TOOL.** `interactive-tools/stage-5/number/compound-interest/`,
> source `tools/tool-shell/src/compound-interest.html` (edit it, then `python3 build.py src/compound-interest.html
> ../../interactive-tools/stage-5/number/compound-interest/index.html` from `tools/tool-shell/`). Under **MA5-FIN-C-02** idea
> `compound-depreciation` (toolLinks row, homepage Interactive card; the Simple Interest tool's Tools menu links to it and it links
> back). No Firebase. localStorage `mmt.compoundInterest.v1`; test hook `window.__CI__`. Project doc `claude/compound-interest-design.md`.
> * **NOT a double number line (Jeff): the relationship is not linear.** One bar per period on a time axis, drawn as ONE SVG string
>   per frame, a pure function of (step, progress), so Back plays every step in reverse. A table in the side panel grows a row at a
>   time with the bars (Year | Start | Interest | End | End ÷ Start). Colour = role: amounts blue, the percentage amber, time teal,
>   the move (× 1.1) purple, the answer green, interest on interest pink.
> * **The story (Compound interest tab), steps are data (`buildFwd`, indices in `IX`):** the question card → the principal →
>   [rate each period] → 10% of the principal (benchmark tip, year 1 only) → add it → **predict year 2 as simple interest would**
>   (ghost bar) → "What is 100% now?" → the prediction is short by exactly the interest on last year's interest → year 3 →
>   **add 10% is × 1.1** (percent ruler beside the bar, arcs between bars, the End ÷ Start column fills with the same number) →
>   the rest of the years → one power (× 1.1⁵) → [the interest] → the tops make a curve → **where the interest came from**
>   (three colours + the dashed simple interest line; the table swaps to Compound | Simple | Extra) → leave it for longer (zoom
>   out) → [A = P(1 + R)ⁿ] → [What if…? sliders for rate and time, ghost of the original curve, doubling / half marker].
> * **Depreciation** tab = the same picture with a multiplier under 1 (the slice comes off the top; the straight line hits $0, the
>   curve never does). **Working backwards** tab: find the time (grow year by year until the target line is passed; whole periods)
>   or find the principal (÷ the multiplier back down the bars). The rate is not found backwards (needs roots).
> * Compounding yearly, half-yearly, quarterly, monthly (`per`; a "rate for each period" step and a second axis row in years).
> * **Money is in cents and carried EXACTLY; only the display rounds**, so the table always agrees with the formula. Friendly
>   numbers (setting, on) re-roll until the first three amounts are whole cents. **`truthful()` evaluates every maths line as
>   PRINTED when the steps are built**: if the shown numbers land a cent away from the shown answer it reads "≈" and drops
>   "(nearest cent)". Rates and multipliers are rounded to 1e-12 only (monthly rates need the digits).
> * After the power step, click a bar or a table row to mark that year on both (`S.probe`).
> * Settings: prediction step, benchmark tip, formula step, What if step, compounding (mixed / yearly / other), ask for (amount /
>   interest), working backwards (time / principal), friendly numbers, text size. Your own question (validated, with messages).
>   Keys: → ← step, Space start again, Enter new, 1–3 tabs, P panel, F full screen.
> * The What if card sits in the side panel; with the panel hidden it is a strip along the top of the graph and the camera leaves
>   headroom for it. Table row classes are `rCur / rProbe / rAns` (shell.css owns `.cur` and `.ans`).
> * Verified (Playwright, harness in session scratch `cit/`): 384 generated questions, 14,716 frames at 7 progress values (every
>   label inside the board, answer never drawn early, same frame from either direction), 2,917 maths lines re-evaluated as printed,
>   slider sweep; 78 behaviour checks (steps both ways with real animation, tabs, own-question refusals, probe, settings, panel,
>   full screen, layouts 1366×768, 1280×720, 1024×768, 1920×1080, 390 wide with no sideways scroll).
> * Tools menu: Simple Interest, Worksheet Creator, Student Quiz (all live). `bornBack` lives in the drawing section so the quiz's engine cut is self-contained.
>
> **NEW (2026-12-06): SIMPLE INTEREST — STUDENT QUIZ.** `online-quizzes/stage-5/number/simple-interest.html` + `simple-interest-quiz/`
> (registry `simple-interest-quiz`, tool `simple-interest-student-quiz`, masteryTopic `simple-interest`, MA5-FIN-C-01 idea
> `simple-interest`). **Built by `python3 tools/simple-interest-quiz/build.py`** — the teaching tool's two-scene engine is cut from
> `tools/tool-shell/src/simple-interest.html` by its section comments and gets asserted hooks (`MASK` answer tokens in every drawn
> string, `PH` hides marker rows, `hideAll`), then `quiz-src.js` is joined on. **Change the tool's engine → re-run build.py** (it
> stamps `?v=` in the shell). Same pattern as the Earning Money quiz; project doc `claude/simple-interest-quiz.md`.
> * Levels (10 questions): Sweet = a percentage of the principal, whole years, the total, friendly numbers. Mild = half-percent
>   rates, months and part years, monthly rates, find the time, find the rate, a mistake. Medium = any numbers, quarterly rates,
>   monthly repayments, find the principal, a mistake. Spicy = rate/time from the total, doubling time, fortnightly and weekly
>   repayments, rate from a repayment, yearly vs monthly rate, a mistake (incl. compound). Mistakes: one year only, 6% as ×6,
>   months as years, monthly rate as yearly, interest given as the total, interest on interest.
> * Model panel = the tool's lines for THIS question (percentage scene, then time scene), stepped with Show me; the answer is
>   masked until settled; a percentage-only question stops at the hand-over. Marking as Earning Money (first check scores, known
>   slips get their own message, "100 times too big" and decimal-for-a-percentage are free nudges).
> * **Calculator** = a switch in the top bar (`mmt.simpleInterestQuiz.calc`, `?calc=0` hides it), with a % key and Put in answer.
>   types[] object shape `si-percent, si-interest, si-part, si-period, si-total, si-repay, si-rate, si-time, si-principal,
>   si-compare, si-mistake` + `level:x` + `calc:used|unused|off`. No typed answer saved. Test hook `window.__SIQ__`.
> * A question whose interest is exactly half a cent is re-rolled (the interest and the total could round different ways).
> * Verified (Playwright): 1,600 questions / 302k model frames (arithmetic re-derived, own answer accepted, slips refused, every
>   reason equation true, answer never drawn early), 100 behaviour checks, no card scroll at 1366×768, 1280×720, 1024×768.
>
> **NEW (2026-12-06): SIMPLE INTEREST — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/simple-interest.html`, on the
> worksheet kit: `tools/worksheet-frame/src/simple-interest.html` (page, types, cards) + `src/_si_core.js` (the bank, number lines,
> graphs, tables) — edit them, then `python3 tools/worksheet-frame/rebuild.py . simple-interest`. MA5-FIN-C-01 idea `simple-interest`.
> Sections A a percentage of the principal · B the tool's two pairs of number lines to fill in · C interest over years · D months,
> days, monthly and quarterly rates · E the total · F repayments (monthly, fortnightly, weekly) · G tables to complete (incl.
> working backwards) · H linear graphs (read, table → plot → gradient, two rates, the total with its intercept) · I working
> backwards (time, rate, principal, from the total, doubling, from a repayment) · J spot the mistake; K compare offers, L buying
> on terms (deposit, balance, interest, repayments, extra paid), M fluency off by default. Options: percentages by benchmarks or
> as a decimal (`pcSel`, re-rolls), working lines. **Every key reason is `.eqn` spans and the test re-evaluates every one**
> (6,240 questions, 22.7k equations, 12k part values traced). Graphs for "draw it" use one square = one year's interest, so every
> point sits on a grid line. C and I use `span:q => q.full ? 9 : 1` so a full-width card never leaves a half-empty row.
> Project doc `claude/simple-interest-worksheet.md`.
>
> **NEW (2026-12-06): SIMPLE INTEREST — TEACHING TOOL.** `interactive-tools/stage-5/number/simple-interest/`, source
> `tools/tool-shell/src/simple-interest.html` (edit src, run build.py, never edit the built page). Under **MA5-FIN-C-01** idea
> `simple-interest` (toolLinks row, homepage Interactive card). Project doc `claude/simple-interest-design.md`. localStorage
> `mmt.simpleInterest.v1`; test hook `window.__SI__`. Tools menu: Worksheet Creator and Student Quiz (both live).
> * **TWO PROPORTIONAL RELATIONSHIPS, ONE AFTER THE OTHER (Jeff's design; see the relationships, not a formula).**
>   Scene 1 "A percentage of the principal": dollars over percent, 100% ↔ P, to R% = the interest for ONE rate period; graph
>   D = (P/100)p. Hand-over: that green amount leaves and lands on a fresh pair of lines as "1 year ↔ $240" ("every year"); the
>   graphs cross-fade. Scene 2 "Interest over time": Earning Money's strategies (×10, ×t, halve, ±) out to the time; graph I = 240n.
>   **I = PRN is the LAST step only** (Settings › formula step, on), written as both relationships in one line.
> * **Engine = Earning Money's, generalised to scenes.** `SC[0]`, `SC[1]` (type pct | time, own points, camera, graph); every step
>   carries `sc`; `cur()` = the scene on the board; hand-over step `S.hIdx`. Drawing is still a pure function of (step, progress,
>   probe), so Back reverses every motion. Money in cents. Question `q = {name, ctx inv|loan, P, R, per, T, tUnit, find}`,
>   find = I | A | R | T | P; `derive(q)` adds N, I1, I, A.
> * **Percentage step (Settings › Benchmark percentages, on):** `pctPlan(R)` goes 100% → 10% first, then 5% (half), 1% (÷10)
>   and adds or subtracts (6% = 5% + 1%, 9% = 10% − 1%, 4.5% = 4% + half of 1%). Off = ÷100 then × R.
> * **Third line:** a yearly rate with time in months or quarters puts months under the years (half, quarter or third of a year
>   by one division, else ÷12 to 1 month); a monthly or quarterly rate with time in years puts years under the periods (×12 or ×4).
> * **Total (find A, or Settings › Show the total on the graph):** A = P + I as a second line on the time graph, a "+P" bracket at
>   the sum step. **Working backwards tab:** find T = "how many lots of $240 make $1,200?"; find R or P start on the TIME lines
>   (share the interest over the years), then move to the percent lines.
> * Colours: dollars blue, percent amber, time teal, move purple, answer green, total magenta. Your own question (validated),
>   friendly numbers, question kinds (years / part years / other rate periods), graph probe: as Earning Money.
> * Verified (Playwright): 1,800 generated questions over every kind and setting (arithmetic re-checked, every step drawn at six
>   progress values, nothing off the board), every benchmark plan 0.5%–30%, 36 behaviour checks (mid-move reversal, no early
>   answer, camera smoothness, probes, keys, settings, persistence, own-question refusals, 1920×1080 to 390 wide).
>
> **NEW (2026-12-06): EARNING MONEY — WORKSHEET CREATOR.** `worksheet-creators/stage-5/number/earning-money.html`, on the
> worksheet kit: `tools/worksheet-frame/src/earning-money.html` (page, types, cards) + `src/_em_core.js` (the bank, number lines,
> graphs, tables) — edit them, then `python3 tools/worksheet-frame/rebuild.py . earning-money`. MA5-FIN-C-01 idea `earning`.
> Sections A hourly pay · B the tool's number lines · C pay periods · D penalty rates · E overtime (1/2 tiers, daily from a table) ·
> F timesheets · G linear graphs · H salary or wage · I working backwards · J spot the mistake; K commission, L piecework,
> M leave loading, N fluency off by default. **Every key reason is written as `.eqn` spans (`eq`/`eqm`), and the test re-evaluates
> every one** (10,080 generated questions, 28k equations). Money in cents; Medium/Spicy rates are multiples of 4c so ×1¼…×2½ stay
> whole cents. Project doc `claude/earning-money-worksheet.md`.
>
> **NEW (2026-12-06): EARNING MONEY — STUDENT QUIZ.** `online-quizzes/stage-5/number/earning-money.html` + `earning-money-quiz/`
> (registry `earning-money-quiz`, tool `earning-money-student-quiz`, MA5-FIN-C-01 idea `earning`). **Built by
> `python3 tools/earning-money-quiz/build.py`** — the teaching tool's number-line engine is cut from
> `tools/tool-shell/src/earning-money.html` and joined to `quiz-src.js` with asserted hooks (every drawn string goes
> through `MASK`, so the answer reads "?" until settled; the marker hides a rate/hours answer everywhere via `PH`).
> Change the tool's engine → re-run build.py. Sweet → Spicy; tier-2 overtime in Medium/Spicy; calculator switch (`?calc=0` hides it).
> Project doc `claude/earning-money-quiz.md`.
>
> **NEW (2026-08-17): SINGLE-REPO CONSOLIDATION.** The game SOURCE is no longer a
> separate folder — it now lives IN this repo at
> `game-platforms/mills-maths-adventure-source/` (the Vite project), with its
> BUILT/deployed copy in the sibling `game-platforms/mills-maths-adventure/`.
> There is now ONE folder for everything: the local clone at
> `~/Documents/GitHub/Mills Maths Tools/` (GitHub repo **`journeyintosound2/mathstools`**
> — moved from `jeffmills2-rgb` on 2026-10-08; the old URL redirects — deployed by
> **GitHub Pages** on push to `main`, custom domain via `CNAME`; Netlify is retired).
> **Deploy an Adventure change:** edit in
> `game-platforms/mills-maths-adventure-source/` → `npm run build` → copy `dist/.`
> into `../mills-maths-adventure/` (and DELETE the old hashed bundles there —
> each build's `assets/index-*.js`, `index-*.css`, `MathAnswerInput-*.js`) →
> `node tools/build-pwa.mjs` → `git add -A && git commit && git push`.
> §2 "TWO folders", §3 deploy paths and §5's `mathstools-main 2` heading below
> describe the OLD layout — this block supersedes them.
>
> **NEW (2026-12-04): SET AN ONLINE TASK, RESTYLED IN THE SAME HOMEPAGE STYLE. Website only.**
> Jeff: "things get a little lost on the screen". `portal/teacher/index.html` only: `openDashTask` markup, a few strings in
> `renderDtSelected` / `paintWhen` / `renderDb` / `otRenderShell` / the topic, whole-topic and quiz rows, and a CSS block
> "SET AN ONLINE TASK IN THE SITE'S OWN STYLE (2026-12-04)" at the end of `<style>`, every rule scoped under `.ot-modal`
> (the class `openDashTask` adds to the window). **Every id and data- attribute the code and tests use is unchanged.**
> * **Three numbered steps** (white cards on the page colour): **1 Who is it for?** (`#dtClass`, then `#otWho`: Whole class /
>   Some students; its "Who" label is hidden as the step says it), **2 When?** (`#otWhen` Now / Later, then the due date
>   `#dtDue` + chips; labels sit above their controls), **3 Which quizzes?** (`#otPick`). 1 and 2 sit side by side from
>   1180 px wide; below that they stack.
> * **Selected = the homepage's pressed pill** (navy `#0f2a78`, white text): Now/Later, Whole class/Some students, due chips,
>   the chosen stage. Stage tabs are pills with the years under the name (the quiz count moved to the tooltip; it was cut
>   off), names never wrap, and the row scrolls sideways when it runs out of room (phones). Search = rounded pill with an
>   SVG magnifier. Strand headings in sentence case with a coloured dot; topic glyphs in gradient chips by strand (number
>   blue, measurement teal, statistics purple, as the homepage's chips). **Whole-topic = amber** (card, "Whole topic" tag, as
>   the band on Resources by Stage) with a navy "Choose level and types" pill (`data-cust`). Ticked quiz rows: pale blue with
>   a blue bar on the left.
> * **"Your task" summary** (`aside.ot-cart`): a navy board-gradient header (`.ot-chead`) with the count in an amber pill
>   (`#dtCount`, quiet white `.zero` at 0) and three lines in `#otFor` (`.ot-f`: who · "Students see it now / from …" · due).
>   Warnings are amber and point at the step ("Choose a class in step 1", "Tick the students in step 1"). Quiz items carry
>   sky clipboard chips; whole-topic and custom versions amber layers chips (`.ic.whole`). Day Book box has an indigo chip.
> * **ONE AMBER ACTION: `#dtBtn`.** `placeDtBtn()` (matchMedia ≥ 881 px, `OT_WIDE`) moves it into the summary (`#otGo`),
>   full width under the list; the window foot (Close only) is then hidden — the ✕ in the title closes. Under 881 px the
>   summary stacks below the quizzes and the button goes back into the foot (sticky, z-index above the sticky stage bar).
>   Disabled = grey. While the builder is open (`.ob-mode`) the button steps aside, as the foot did before.
> * **No emoji in the window** (⏳ 🔍 📚 📝 🎯 📒 ⏰ 🔎 🌱 🗂️ replaced by sprite icons; new symbols `i-search`, `i-pencil`,
>   `i-layers`, `i-calendar`). The cart's ✎ / ✕ are icons too.
> * **Builder:** opening it scrolls step 3 up under the window title (`otScrollToStep3()`, was `scrollTop=0`, which now
>   showed steps 1 and 2); `.ot-pick.building` has a min-height so that scroll is possible while it loads. Its controls
>   got the same pills (pressed level = navy, sentence-case labels, blue ticks).
> * Tests: new `tools/rollover-tests/test_task_ui.py` (20: step order, button in the summary at 1440 and in the foot at
>   390, foot hidden on wide, quiet zero count, amber button, navy stage pill, no emoji, builder scroll, stage names on one
>   line at 1024/390, no sideways scroll, summary stacks, foot above the sticky bar). `test_schedule_help.py` now expects
>   "see it from Mon" in the summary (was "⏰ from Mon"). All Teacher Platform suites pass (271 checks).
>
> **NEW (2026-12-03, late afternoon): TEACHER DASHBOARD REDESIGN, IN THE HOMEPAGE'S OWN STYLE. Website only.**
> `portal/teacher/index.html` (+ one line in analytics.js: `openAnalytics(ctx, {cls})` opens Results on a class; its `?v=` bumped).
> A first pass used the logo's flat navy with a graph-paper masthead; Jeff: "it has a claude-ish feel, use the MMT
> styling from the homepage". **The look is now COPIED from index.html, not invented** — CSS block "TEACHER PLATFORM IN
> THE SITE'S OWN STYLE (2026-12-03)" at the end of the page's `<style>`. When the homepage's look changes, follow it here.
> * **Nav** = the homepage `.site-nav`: gradient `105deg #0a1b45 → #15369c → #2563eb`, its shadow, and the 3 px
>   amber-blue-teal stripe (`.topbar::after`); white logo tile (46 px, radius 14) with `icons/icon-192.png`, "Mills Maths
>   Tools" 850 weight + "Teacher Platform" under it; content held to the 1180 px column. Help / Refresh are transparent
>   pills (`.tb-btn`, label in `.lbl`: `refreshData` changes only that and spins the icon). The **account button is the
>   homepage's amber Sign in pill** (white initials circle, first name, chevron) and its menu copies the homepage account
>   menu (`#acctMenu`: name, position/school, email, teacher code; Profile and school `#profileBtn`, Day Book, MMT Screen,
>   Sign out `#signoutBtn`). mmtAccount.js injects global `.acct-av/.acct-nm` CSS; this page's rules are scoped under
>   `.acct-btn` / `.acct-id` to sit on top of it.
> * **Masthead** (`#profileCard` = `section.mast`) = the homepage `.board`: gradient `90deg #0a1b45 → #102a79 → #173fae`,
>   h1 850 weight, -.045em, "chalk" sub-text. "Good morning/afternoon/evening, <first name>" (`#greetWord`, `#profileName`;
>   a title such as "Mr" keeps the whole name), school (`#profileMeta`), date (`#mastDate`); **Set an online task** is the
>   board's amber pill (`#mastTask`), **Add students** a translucent pill (`#mastAdd`). Stats are translucent tiles like the
>   K–10 stage buttons (same ids `#statClasses…#statSupport`; "–" average with no attempts; need support turns `--sun`
>   amber above 0 and is a button `#statNeedBtn` → Results' Needs attention). `#avatar`, `#profileMail`, `#profileEditBtn`
>   survive hidden. `#dashView` is `main.dash` with an inner `div.wrap.dash-body`.
> * **Page** = homepage `.page`/`.panel`: `#f5f7fb`, white panels radius 18 + `0 8px 20px` shadow, 1.12rem 850 headings,
>   pill buttons (weight 800), underlined blue text links (`.lnk-btn`). Notes use the homepage note colours (blue, amber).
> * **Icons:** an inline SVG sprite after `<body>` (`<symbol id="i-…">`), `<svg class="i"><use href="#i-name"/></svg>` or
>   `ico(name, cls)` in JS. Tool icons sit in **gradient chips like the homepage's "Platforms and dashboards" tiles**:
>   `.gi.g-blue|sky|cyan|teal|green|amber|orange|pink|red|indigo|purple|slate` (the colour is `--gbg`; `.gi` wins with
>   !important over the old `.tile .ic` tints). Day Book indigo and MMT Screen purple match the homepage tiles; tasks are sky.
>   `head()` strips a leading emoji from every window title; no emoji on the dashboard (buttons inside windows not swept).
> * **Your classes** (`#classesCard`, `paintClasses()` from `refreshStats`): a row per current class: students, average over
>   the last 4 weeks with a meter, active in 4 weeks, need support, open tasks + next due date, a "Shared" chip; Set task /
>   Results; the class name opens Students &amp; Classes.
> * **Tools** = two panels of rows (`.tools` › `.tool-panel`) with the chips: Set things up | See how they're going + Plan
>   and teach. Same tile ids and buttons. Badge counts hide at 0. Worth a look = rows inside its panel with tinted icon chips
>   by urgency (`WORTH_ICONS` by key prefix). Help = the homepage's "Feedback and requests" panel.
> * Windows: radius 20, deeper shadow, 850 titles. Sign-in: nav as above, card radius 22, no caps eyebrow / ✨ / 🔒 / →.
> * The roll-over banner no longer shows to a teacher with no classes and no students.
> * Layout: 1180 px column; class rows reflow under 1100 / 900; at 640 the nav is icons only, the stats a 2-column grid,
>   tool rows drop their descriptions, the account menu docks under the nav. Focus rings: amber on the nav and board, blue
>   on the page (as the homepage). Reduced motion respected.
> * Tests: test_dashboard.py 34 (homepage gradients and chips, greeting, menu and focus, masthead actions, Your classes,
>   tools, no emoji, new teacher, 390 and 1024). Two old tests updated (`#statNeedBtn small`, `#modal .codechip`).
>
> **NEW (2026-12-03, afternoon): "WORTH A LOOK" — ✕ TO MARK AS READ, AND THE CARD FOLDS. Website only.**
> * Each item has a ✕ (Mark as read). Read marks are kept on THIS computer per teacher (`mmt-tp-worth-read.<CODE>` =
>   {key: time}) for 14 days. An item's key is what it is about, not its numbers (analytics.js `buildInsights` items carry
>   `key`: `start:<taskId>`, `closed:<taskId>`, `done:<taskId>`, `stuck:<taskId>:<skill>`, `weak:<quiz>:<skill>`,
>   `gain:<student>:<quiz>`, `quiet`), so "18 of 30" becoming "17 of 30" stays read. `paintWorth` asks for 20 insights and
>   shows the first 3 unread, so the next one moves up; "n marked as read · Show them again" under the list.
> * The heading (`#worthTog`, aria-expanded) folds the card to one line with an "n unread" chip; remembered on this
>   computer (`mmt-tp-worth-shut.<CODE>`). Opening an item still goes through `openInsight`. Test: test_worth.py (19).
>
> **NEW (2026-12-03, sharing): SHARE A CLASS WITH ANOTHER TEACHER. NEEDS A FUNCTIONS DEPLOY (`shareTeacher` new;
> `createDashboardTask`, `updateDashboardTask`, `setDashboardTaskActive`, `createStudentForTeacher`, `setClassActive`,
> `rolloverTeacher`, `rolloverStudent` changed). NO RULES CHANGE.**
> * **Jeff's privacy decisions (2026-12-03), keep them:** same school only; the OWNER picks **View** (names, results, Skills,
>   progress reports; never a login code, no changes) or **Co-teach** (also set/remove online tasks, add students, print
>   login cards for that class); a head teacher is simply shared with as View, class by class (no faculty role); a share
>   ends when the owner stops it, the colleague leaves it, the class is archived (undoing the archive brings it back) or
>   removed. Moving students between classes stays with the owner (not built for co-teachers).
> * **Server: `functions/sharing.js`, ONE callable `shareTeacher({action})`**: `list` (mine / withMe), `share {classNames,
>   email, level}` (colleague found by SCHOOL EMAIL, case-insensitive; an unknown email and another school's teacher get the
>   SAME "No teacher at your school has that email" message; 30 shares an hour (`rateLimits/share_<code>`); max 12 per class;
>   the sharer must have a school on their profile), `setLevel` (owner), `stop` (owner = stopped, colleague = left), `data`
>   (each active share's students, results and tasks, read with the Admin SDK and whitelisted field by field).
>   Docs `classShares/{autoId}` = {ownerCode, ownerName, ownerSchool, className, sharedWith, sharedWithName, sharedWithEmail,
>   level, active, createdAt, history[], endedAt/By/Reason, closedByArchive}. No client reads them: default-deny covers it.
> * **Teacher codes are passwords, so the other teacher's code never reaches a browser.** `list`/`data` replies carry names
>   only. At View level student ids are pseudonymous (`pid(shareId, code)` = "v" + 12 hex of sha256), login codes are left
>   out and achievement records lose `teacherCode`/`studentPin`. Same school (`sameSchool`: schoolId if both have one, else
>   `schoolKey(school)` and the suburb when both have one) is re-checked on EVERY `data` read and co-teach action, so a teacher
>   who changes school loses access at once.
> * **Co-teach acts as the owner** (`sharing.coteachShare(callerCode, shareId)`): `createDashboardTask/updateDashboardTask/
>   setDashboardTaskActive/createStudentForTeacher` accept `shareId` and then use the OWNER's code and the shared class name
>   (group task students limited to that class). Stamped `setByName`/`setVia` on tasks and `addedByName`, createdBy
>   "co-teacher" on students; replies never include the owner's teacherCode. Students read these tasks as before.
> * **Teacher Platform:** tile 🤝 **Share a Class** + a 🤝 Share button and a "Shared with … (view)" line in the Students
>   strip (`openShareClass`: classes, email, View/Co-teach, "Shared now" with a level select and Stop sharing).
>   Dashboard card **🤝 Shared with you** (`#sharedCard`, `paintShared`, loaded by `loadShares()` on sign-in and Refresh;
>   a not-deployed server just hides it): Open → `openSharedClass` (students, averages, the class's tasks; co-teach adds
>   codes, Set a task, ➕ Add students (new students only: existing ones come in by Bring Students In), 🖨️ Print cards,
>   ✕ remove a task; Leave this class). Results & Analytics and Progress Reports run on `sharedCtx(list)`: the shared
>   records only, the class labelled **"8MA1 · Ann Able"** so it never mixes with the teacher's own 8MA1. Set an Online
>   Task lists co-taught classes as `share:<id>` (optgroup "Shared with you (co-teach)"; `coShare`, `clsLabel`; no Day Book
>   box). Print cards takes `{list, label}` (`pcList`). Manage Tasks shows "set by Ben Bright (co-teacher)".
>   reports.js: a student's `reportClass` / `teacherLabel` print as the class and "Teacher: <owner>".
>   help.js: "Share a class with a colleague", "See a class a colleague shared with me" (action `share`).
>   `portal/shared/rollover.js` gained `share(action, data)` and `taskActive(data)` (bumped in BOTH portals).
> * Fixed on the way: `.ot-db[hidden]` had `display:grid` beating the hidden attribute (an empty Day Book strip showed in
>   Set an Online Task for group tasks).
> * Tests: functions.test.js 148 (refusals, idempotent share, View pseudonyms and no codes, school re-check, co-teach
>   task/student as the owner, stop/leave, archive and unarchive), test_share.py 42 (two teachers in two browsers).
>
> **NEW (2026-12-03, final): SCHEDULED TASKS + "HOW DO I…?" + GETTING STARTED. NEEDS THE FUNCTION DEPLOY
> (`createDashboardTask`, `updateDashboardTask`, `setDashboardTaskActive`, `rolloverTeacher`, `rolloverStudent`). No rules change.**
> * **Scheduled tasks:** `createDashboardTask({…, showAt})` with a time more than a minute away stores `showAt`, `setAt`,
>   **`assignedAt = showAt`** (only attempts after it appears count) and **`active:"later"`** (a group task stays "some").
>   "later" is the security model, like "some": the class query (`active == true`) and the student read rule never return it.
>   `rolloverStudent({action:"myTasks"})` also returns the student's class's "later" tasks (and group tasks) once `showAt`
>   has passed. `updateDashboardTask` now changes only the keys sent: `dueAt`, and `showAt` while the task is still hidden
>   (null = show now → active true / "some"); refuses a due date before it shows. `setDashboardTaskActive(true)` and undoing
>   an archive put a still-future task back to "later". Every teacher-side reader uses `active !== false`, so "later" counts.
> * Teacher Platform: Set an Online Task has **Students see it: Now / ⏰ Later** (`DT_WHEN`, `#otWhen`): date + time,
>   Tomorrow / Monday chips, and **At the lesson** when a Day Book lesson is chosen (its period's start, `lessonStart()`);
>   quick due dates count from the show date. Manage Tasks: "⏰ Students see it from Mon 7 Dec, 8:00 am · Change" (date,
>   time, Save, Show now) through `RO.updateTask` (new export in `portal/shared/rollover.js`), Done shows "—" until then.
>   analytics.js: `pendingT`, taskState label "Appears …", left out of "haven't started" insights and Need attention.
> * Day Book: **Set as task** on a future lesson offers **Students see it: When the lesson starts / Now** (default: the
>   lesson's start time); `cloud.setTask(cls, quiz, dueAt, showAt)`; the lesson's task line says "⏰ students see it …".
>   `?v=` chain done: cloud.js → day-book/index.html + plan.js; plan.js → homepage, Resources by Stage, Teacher Platform.
> * **How do I…?** `portal/teacher/help.js` (dynamic import `HELP_URL`, bump its `?v=`): 25 answers in 6 groups, searchable,
>   each with buttons that open the place it describes, and Email Jeff at the foot. **Every answer names buttons as they are
>   labelled on screen: when a screen's wording changes, change help.js.** Opened from ❓ Help (top bar), the Help &
>   support card and the checklist.
> * **Getting started** (`#startCard`, `paintStart()` from `refreshStats`): Add a class → Add students → Give students
>   their codes → Set an online task, ticked from the account (step 3: printed/CSV/an email opened on this computer
>   `mmt-tp-codes-given.<CODE>`, a student signed in, or any result). Hidden when all four are done or by **Hide**
>   (`mmt-tp-start-hide.<CODE>`, this computer); Help › "Show the getting-started checklist again" brings it back.
> * Tests: functions.test.js 115, help.test.mjs 24, test_schedule_help.py 34, test_daybook_schedule.py 7.
>
> **NEW (2026-12-03, last): PROGRESS REPORTS — ONE A4 PAGE PER STUDENT, A CLASS AT ONCE. Website only (no functions, no rules).**
> `portal/teacher/reports.js` (`openReports(ctx, pre)`, dynamic import `REPORTS_URL="./reports.js?v=…"` in the Teacher
> Platform, like analytics.js — **bump that `?v=` when reports.js changes**). Opened from a dashboard tile (📄 Progress
> Reports), the class strip and the bulk bar in Students & Classes, and a student's page. Test hooks: the pure exports.
> * **Built only from what the platform already loaded** (`all`, `students`, `dashAssignments`): nothing new is read,
>   nothing is saved, and **no login code is ever printed** (page or CSV). Options in localStorage `mmt-report-opts`.
> * **Periods (`periodChoices`):** this year's terms (current one first, "(this term)"), this year, last 4 / 10 weeks,
>   all results, custom dates. Term dates come from the teacher's Day Book (`MMTPlan.load` → `S.terms`) when they are
>   this year's, else `NSW_TERMS` (NSW public, Eastern Division — the Day Book's presets; **add 2028 there**).
> * **The numbers are Results & Analytics':** a quiz's best = its best counted attempt (part-finished under the
>   coverage floor never counts), shown with the level it was earned at, other levels tried as "also Spicy 70%".
>   Topics come from the Set an Online Task catalogue (`buildCatalogue`, which now also keeps `codes` on each quiz and
>   topic); unfiled quizzes go under "Other quizzes"; Adventure is one line.
> * **Strengths** = a question type at 80%+ over 4+ questions, then whole quizzes at 85%+. **Where marks were lost** = a
>   type under 60% over 3+ questions **unless the latest attempt with that type got it all right**, then quizzes under 50%.
>   Labels: the fullest name a quiz saved for that type. **Summary sentence:** facts only, first name repeated (no
>   pronouns, no praise words); "in A and in B" because topic names contain "and".
> * **Online tasks:** set in the period, for the student's class (or a class they have results in) or a group naming
>   them; Done / Part done / Not done / Not yet, by `recordFitsTask`.
> * **One page, always:** each page is measured in an off-screen probe and drawn at the first `DENSITY` step that fits
>   (276 mm): all quizzes → the most recent 16 / 10 → ONE ROW PER TOPIC → fewer topics. The comment box takes what's left.
>   Printed through `#printSheet` (the print-cards mechanism). Tests: `reports.test.mjs` (63), `test_reports.py` (30).
>
> **NEW (2026-12-03, latest): TASKS FOR SOME STUDENTS (differentiation). NEEDS THE `createDashboardTask`,
> `setDashboardTaskActive` AND `rolloverStudent` FUNCTION DEPLOY. No rules change.**
> * **Set an Online Task has a "Who" row:** Whole class (n) / Some students → a tick list of the class (All, None,
>   "Need support (n)" = averaging under 50% over 4 weeks). Also reached by ticking students in Students & Classes →
>   **📋 Set task**, and from a student's own page ("Set a task for Ava"). Ticked students from more than one class →
>   the class select shows "Ticked students (n)" and ONE TASK PER CLASS is made. Everyone ticked = a normal class task.
>   After setting, the ticks clear so the next group can get a different quiz or level.
> * **Data:** a `dashboardAssignments` doc gains `studentCodes` (sorted, the CALLER'S OWN students only, ≤ 300,
>   merged accounts dropped) + `studentCount`, and is stored with **`active: "some"`, never `true`**. That is the
>   whole security model: the student portal's class query is `where active == true` and the student read rule
>   requires `active == true`, so classmates can never read the task or the list of codes. Each student gets
>   their own through `rolloverStudent({action:"myTasks"})` (server-side `array-contains`, only tasks from the
>   student's CURRENT teacher, never returns `studentCodes`); the student portal merges them into its task list.
>   `setDashboardTaskActive(true)` and `unarchiveClass` put such a task back to `"some"`. Every reader of the
>   collection uses `active !== false`, so "some" counts as active for teachers and the Day Book.
> * **Counting:** `dashCompleters`, Manage Tasks (class cell "8MA1 · 👥 5 students", Done n/5), the task view
>   (roster = the group, "only these students see it"), classic analytics and `analytics.js` (`forSome`,
>   `taskRoster`, `taskRecs`, `taskWho`) count ONLY the chosen students' attempts, whatever class they are in now.
> * **Not put in a Day Book lesson** (the Day Book counts a lesson's task against the whole class): the Day Book
>   switch hides in Some-students mode, and `taskFor` in `day-book/index.html` matches a group task only by its own id.
>   Day Book plan.js "✓ set" chips may still mark a class that only had a group task (a warning only).
> * **Fixed on the way:** Results › Tasks showed NO task cards whenever `html.mmt-teacher` was not set, because
>   plan.js hides every `[data-task]` for signed-out visitors and catches clicks on it. analytics.js task cards now
>   use `data-axtask`. **Never use `data-task` or `data-plan` for anything but plan.js's buttons.**
> * The student portal's dates now read "Sat 5 Dec" too (`dueLabel`, `dayMonth`).
> * Tests: `tools/rollover-tests/test_group.py` (20) + functions.test.js (95). analytics.js `?v=087f97e6`.
>
> **NEW (2026-12-03, later): TEACHER PLATFORM UPGRADES. Student sign-in time needs the `exchangeStudentCode` deploy.**
> * **Dates read "Sat 5 Dec"** everywhere in the Teacher Platform and Results (`fmtDate(ms,{year})` in the page, `fmtDay` in
>   analytics.js; the year only when it isn't this year). Fixed words, not `toLocaleDateString` (an en-US browser showed
>   12/5/2026). Records get `dateLabel = fmtDate(time)` in loadData; CSV exports go through `csvOf` (year on every date).
>   Chart axes use "5 Dec". **Use fmtDate for any new date in the page.**
> * **Manage Tasks › Online tasks**: ✎ beside the due date edits it in place (`updateDashboardTask`; "No due date" clears it);
>   the Done count and **View** open `openDashTaskDetail(t)`: Not started (Copy names) and Started (best %, tries, last
>   attempt, lowest first), using the same `recordFitsTask` rule, plus **Full report** → `openResults({ view:{ quiz, task } })`.
> * **Dashboard "Worth a look"** (`#worthCard`, `paintWorth()` after load and on Refresh): the top three from Results ›
>   Overview, via `analytics.js` `dashboardInsights(ctx, n)` / `openInsight(ctx, go)`. Insights are now built by
>   `buildInsights()` and carry `go` = { view } | { stu } | { need } instead of a closure. `openAnalytics(ctx, { tab, view })`
>   opens straight onto a report. The page builds the ctx once in `anCtx()`; analytics.js is imported as `ANALYTICS_URL`
>   (bump its `?v=` there when analytics.js changes).
> * **Need support** = at least 2 attempts in the last four weeks (`RECENT_DAYS`) averaging under 50% (was all-time, which
>   flagged 46 of 75 students in testing; now 15). Stat card says "under 50%, last 4 weeks".
> * **Not signed in yet**: `exchangeStudentCode` now stamps `lastLoginAt` + `loginCount` on the student (best effort, as for
>   teachers). Roster badge "not signed in yet" = no sign-in recorded AND no results (sign-ins are recorded from 3 Dec 2026,
>   said in the tooltip); a class's summary has a "👋 n not signed in yet" filter (`ST.never`, reset whenever the list opens);
>   Last active shows "Signed in Sat 5 Dec" when that is later than their last result; the student page shows last sign-in.
> * Tests: `tools/rollover-tests/test_teacher_upgrades.py` (22 checks, 75 students). Deploy:
>   `firebase deploy --only functions:exchangeStudentCode --project mills-maths-tools` (already in the roll-over deploy list).
>
> **NEW (2026-12-03): ROLL-OVER — STUDENTS KEEP ONE ACCOUNT FOR LIFE; CLASSES CHANGE. NEEDS A FUNCTIONS DEPLOY (NO RULES CHANGE).**
> Project doc `claude/rollover-design.md`. Tests: `tools/rollover-tests/` (README there: 84 function checks, 43 end-to-end).
> * **Server: `functions/rollover.js` + pure `rolloverCore.js`.** Two callables, each a dispatcher on `action`:
>   `rolloverTeacher` (archiveClass, unarchiveClass, addStudentsByCode, setClassJoinCode, listJoinRequests,
>   reviewJoinRequests, listStudentMoves, findPossibleDuplicates, mergeStudents, reissueStudentCode) and
>   `rolloverStudent` (joinClass, myJoinRequest, cancelJoinRequest). New collections `studentLogins`, `classJoinCodes`,
>   `joinRequests/{studentCode}`, `studentMoves` are written and read ONLY by these functions (default-deny for clients).
> * **The account id (students doc id) never changes.** `exchangeStudentCode` resolves the typed code with
>   `rollover.resolveStudent`: the id itself, a reissued code (`studentLogins/{code}` → account; the doc gets `loginCode` +
>   `idRetired`, the old code is refused as "replaced"), or a merged account's code (`mergedInto` → the kept account). Claims
>   always carry the account id; `profile.loginCode` is the code on the student's current card. **Show `loginCode ||
>   studentCode` wherever a code is shown to a teacher or handed to the game/quizzes** (cards, CSV, Send Codes, roster,
>   student portal `myCode()`, the Adventure link and the quiz hand-off already do).
> * **Moving a student = `moveStudent()` only**: teacher/class/school on the student doc, `classHistory`, a `studentMoves` log
>   doc, `adventureProgress` teacher/class, supersedes a pending join request, and REVOKES the student's refresh tokens so a
>   signed-in device has to sign in again (or it would keep stamping results with the old teacher). Results are never
>   re-stamped: new results carry the new teacher, old ones stay with the old teacher. Only `mergeStudents` (both accounts the
>   caller's) re-points achievements / adventureAttempts / binTossThrows.
> * **Archive a class**: the doc moves to `classes/T__NAME (YEAR)` (`archived:true`, `active:false`, `originalName`,
>   `rosterSnapshot`, `closedTasks`), the original doc is deleted, open dashboard/adventure tasks close and take the archived
>   name, its join code + pending requests close. Students: keep (className becomes "8MA2 (2026)" = "Not in a current
>   class"), move, or remove (`archivedVia`). `unarchiveClass` undoes all of it. Classes now carry `year` (createClass takes it).
> * **Safeguards**: add-by-code needs code AND name (first name exact, surname at least its first letter), the same message for
>   a wrong name or unknown code, 15 wrong pairs per teacher per hour; joins 10 per student per hour, codes close after 30 days,
>   every join approved by the teacher; another teacher is named only at the same school ("a teacher at another school");
>   duplicate check gives codes only for the caller's own students.
> * **Teacher Platform**: "Bring Students In" tile (requests · add by code · class join codes) with a badge; end-of-year banner
>   (15 Nov–end Feb, or requests waiting) → Roll over guide (`openRollover`); Add Class has Year, 🔑 Join code, 🗄️ Archive;
>   Add Student checks names first (`asCheckDupes`) and has an "Already on Mills Maths Tools" tab; Students & Classes chips
>   📦 Not in a current class · 🗂️ Past classes (Undo archive) · ↪ Moved on, 🔗 Merge when two are ticked; the old
>   "Archived" students chip is now **Removed**; student page has Login code (Give a new code), Earlier classes, Merge.
>   Section `ROLL-OVER (2026-12-03)` in the page; client wrapper `portal/shared/rollover.js?v=` (bump in BOTH portals when it
>   changes; it imports codeExchangeClient.js at the same `?v=ca0c5c39`).
>   Also fixed: picking a class in the bulk bar's "Move to class…" was lost on redraw, so Move said "Choose a class".
> * **Student Platform**: "New class? / Join a class" card (pending · approved → sign in again · declined); a student in an
>   archived class sees "waiting for your next class".
> * **Deploy**: from `game-platforms/mills-maths-adventure-source/`:
>   `firebase deploy --only functions:rolloverTeacher,functions:rolloverStudent,functions:exchangeStudentCode,functions:createClass,functions:createStudentForTeacher --project mills-maths-tools`
>   then push the website. Until then the new screens say a server update is needed; nothing else changes.
> * Not done: Day Book's platform class list shows a waiting group like "7MA1 (2026)" (`day-book/cloud.js platformClasses`);
>   analytics' class filter matches old results by the class name they were done in (a re-used name shows last year's within
>   the time window).
>
> **NEW (2026-11-30, later): EVERY WORKSHEET CREATOR MEETS THE AREA OF A TRAPEZIUM GENERATOR'S STANDARD.**
> Jeff: anything not set up like `worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html` is legacy, and gets the
> same audit as the interactive tools (outcome and content statements, then UI and pedagogy). Project doc
> `claude/worksheet-upgrade-audit.md` (the standard, the tiers, one line per creator).
> * **THE STANDARD:**
>   - no topbar;
>   - bands: levels as tick-chips with quick sets, the creator's own options, lettered problem-type cards (switch, e.g., How many, total pill), then spacing / colour or B&W / worked example / name and date / answer key (**off by default**);
>   - Generate · Print · Reset;
>   - A4 pages of 196 × 281 mm, measured then packed;
>   - a worked example on page 1, "Your turn" where a page has room, and a green key with a one-line reason.
>   Settings that change what is asked re-roll the questions; looks-only settings redraw the same paper.
> * **THE KIT: `tools/worksheet-frame/`** holds `frame.css`, `frame.js` (`WSFrame(cfg)`), `head.html` (PWA + the one Cloudflare
>   line), `build.py` and `rebuild.py` (MAP: name → page [+ core]). `src/<name>.html` is each page's config and cards;
>   `src/_<core>_core.js` is the earlier creator's generator code, kept VERBATIM and put in at `/*@CORE@*/`. **Edit src/ or
>   the frame, then `python3 tools/worksheet-frame/rebuild.py` — never the built page.** README there. Frame gotchas:
>   - question numbers are `q.qn` (a creator may use `q.n`);
>   - frame classes `.qTop .ansLine .work .drawBox .keyAns .keyWhy` clash with old CSS, so a port scopes its old CSS under a
>     creator class (`.cs`, `.dg`, `.rtd`, `.mf`, `.af`, `.cts`, `.uc`, `.pp`);
>   - copy the old page's `:root` variables too, or its pictures draw black;
>   - `cfg.code` and `cfg.ytLabel` may be functions of the options (Unit Conversion's codes follow the stage; translated "Your turn").
> * **Rebuilt on the kit (18):**
>   - Tier 1, old minimal makers, written new:
>     - Substitution;
>     - Adding and Subtracting Integers (was "Number Line Worksheet Maker — Sweet to Extra Hot");
>     - Products and Factors (was "Factors Worksheet Creator");
>     - Fraction to Percentage;
>     - Number Line — Missing Value;
>     - Factoring for Multiplication (EN/AR/FA).
>   - Tier 2, ported with their generators kept:
>     - Fraction Grid to Number Line;
>     - Visual Patterns (`patterns.js`);
>     - Counting Strategies (Linear) (the tool's `clEngine` inlined, + an "Argue about it" section);
>     - Division by Grouping (Spicy quotients 400–999);
>     - Ratio Table Division;
>     - Multiplying Fractions;
>     - Adding and Subtracting Fractions (redesigned from ONE type into six: count on the line, rename then add, calculate, missing fraction, spot the mistake, use it);
>     - Complete the Square;
>     - Unit Conversion (pair picker kept);
>     - Perimeter of Plane Shapes (family picker kept);
>     - Stacked Bar Ratio;
>     - × ÷ 10.
>   - Every port has a worked example, Your turn and an "Argue it" section. The trilingual ones keep EN/AR/FA, including a
>     translated Your turn.
> * **Already standard (13), touched only for:**
>   - a phone rule: the preview is zoomed to the screen, and the type-card examples wrap at 390. The zoom comes off for any control
>     click or change and goes back on after, so the paper is always measured unzoomed.
>   - fill-in step cards never go 3 across: Trapezium A/B/Halve the height, and Triangle A.
>   - Area Model's three blanks in a tight card are narrower, so the × and = no longer shrink to 7px.
> * **Whole-topic creators (130), via `tools/whole-topic-worksheets/frame/` (`make_shell.py` → `assemble.py`):**
>   - topbar gone;
>   - Level is a pair of radio chips over the hidden `#levelSel`, which keeps its id;
>   - a Colour select (`.bwOut` greys);
>   - `#toggleKey`: key pages OFF by default;
>   - `#toggleEx` worked example on page 1, ON. `pickExample()` takes the first ticked type, in syllabus order, that gives a written
>     answer with a reason. It is drawn as a key card with the reason forced (`FORCE_WHY`). Its height goes into page 1's budget
>     via `.pIntro`, and it is **hydrated only once the page is attached** (`hydrateIntro(out)`). Hydrating it before the page was
>     in the document left engine diagrams untrimmed, so page 1 was planned ~30 mm too tall;
>   - a gap of 44 mm or more becomes "Your turn: write a question like question n";
>   - the paper generates on load, on a level change and on Reset.
>   - `test.py`:
>     - reads pages.json beside itself and serves from `WT_BASE` (default :8766);
>     - sets the level through the hidden select;
>     - ticks the key;
>     - leaves the example out of its counts.
> * Shikaku and Sudoku sheets generate on load and on a level change. The game sheets (Nasty Game, Crack the Equation pairs),
>   both puzzle sheets and the times-table poster otherwise keep their own designs on purpose: they are score sheets and a
>   poster, not question papers.
> * toolLinks: the three renamed creators' titles and notes were updated (`?v=` bumped in resources/index.html, the teacher
>   portal and the Day Book). Homepage cards unchanged (their names are the tool families').
> * Verified:
>   - every frame creator: smoke at every level × 3 spacings with the key on; PDF pages = preview;
>   - all 37 single-page creators at 390 with no sideways scroll;
>   - `test.py` on all 130 whole-topic pages.
>
> **NEW (2026-11-30): EVERY INTERACTIVE TOOL HAS THE TRAPEZIUM SHELL — SIDE PANEL (P) + FULL SCREEN (F).**
> Jeff: tools with the side panel and full screen (Area of a Trapezium) are complete; everything else was legacy. 31 legacy
> tools were audited against their outcome and content statements and upgraded. Project doc `claude/tool-upgrade-audit.md`
> (one row per tool: outcome, what changed, test hook).
> * **THE SHELL KIT: `tools/tool-shell/`** = `shell.css`, `shell.js` (`MMTShell({store, layout, render, next, back, again, all,
>   newQ, modes, key})` → `{S, setPanel, toggleFs, story(steps, k, opt), compact}`), `build.py` (inlines the shell plus the HEAD
>   marker = the Cloudflare line and PWA tags, so a published tool stays ONE file), `src/<tool>.html` for every rebuilt or
>   transplanted tool, `light/` for mature tools that only gained controls. **Edit `src/`, run
>   `python3 build.py src/<tool>.html interactive-tools/<stage>/<strand>/<tool>/index.html`, never edit the built page.**
>   A change to shell.css or shell.js → rebuild every file in `src/`. The shell must contain NO head tags: on 2026-11-30 it
>   had picked up a second Cloudflare line and PWA block (inside the CSS) and every rebuilt tool carried two; fixed.
> * **Conventions:** board card (mode tabs, outcome tag, icons ↺ / panel P / full screen F), side panel = inputs card + a
>   "story" of numbered step lines with Back / Start again / Show all / Next. Panel hidden or full screen → the hint strip
>   shows the step and mini Back/Next sit on the board. Steps are data; `render()` is a pure function of step + progress, so
>   Back plays each animation in reverse. → / ← step, Space start again, Enter new, F, P, Esc. The answer never appears
>   before its step.
> * **Rebuilt (new tool, same URL):** Addition by Compensation, Constant Difference, Division by Grouping, Halve and Halve Again,
>   Partition Splitter, Ratio Table Division, Fraction Bar + Number Line, Integer Add/Subtract Explore + Vectors, Number Line
>   Missing Value, Factor Circles, Angles on Parallel Lines, **Protractor** (`__PR__`: guided measuring, reflex = 360° − the
>   small angle), **Substitution** (`__SUB__`: was a Polypad link page; now a function machine and the written working built
>   from ONE parsed tree, values fly into every letter, the hidden × reappears in purple, negatives bracketed, input/output
>   table, type your own; Polypad stays in Tools), **Ratio Splitter** (`__RS__`: Equivalent / Simplify / Share on one bar),
>   **Probability Spinner Simulator** (`__FES__`: Chance = observed vs expected; Money = average prize − cost, 100 imagined
>   spins as dots, 500-spin balance with the expected line; the old client-side password gate is gone).
>   **Transplanted** (own drawing kept, controls replaced): Fraction of an Amount, Multiply/Divide by 10, Fraction Grid,
>   Fraction to Percentage, Adding/Subtracting Fractions, Multiplying Fractions, Decimal Zoom Rounding, Unit Conversion.
> * **Light touch (`light/fskit.py`: `body.mmtFs` hides the top bar, F / Esc, the same icon; `window.MMTPanel {get,set}` hands
>   a tool's own panel switch to the panel icon):** Perimeter (full screen; the Working pad is its panel), Complete the
>   Square (full screen), Stacked Bar (full screen + the icon flips Written working), Number Sum Chain (full screen),
>   Counting Strategies (panel toggle P, `mmt.countingLinear.panel`), Order of Operations (panel toggle). Visual Patterns
>   unchanged on purpose (full screen already; no panel by the 16 Oct "nothing on screen but the figures" decision).
> * Verified: every tool at 1366×768, 1920×1080, 1024×768, 390×844 (no sideways scroll, no script errors, stable when idle,
>   every step both ways). Every `interactive-tools/stage-*/…/index.html` has full screen and exactly one Cloudflare line
>   (the Bin Toss student game excepted: a game, out of scope). No toolLinks / registry / homepage changes, so no `?v=` bumps.
>
> **NEW (2026-12-01, later): QUIZ UI POLISH — EVERY QUIZ USES THE SCREEN (Jeff: "the question itself is very small").**
> Swept every question of every quiz at 1366×768 (plus 1024×768 and 390) with screenshots and layout metrics.
> * **Frame (`qframe.js/css`, all 12 frame quizzes re-stamped by `shells.py`):** a question with no model is set LARGE
>   (`.work.noModel …` rules: text, answer boxes, choices, Check). `fitPlain()` sizes each plain question ONCE with room for its
>   longest feedback (`--pk`, floor .7, cached per item in `it.fitK`), so it never shrinks or grows when Check is pressed.
>   **A big answer row is ONE line of maths** (`.ansRow.big`: lab / box / unit at one size `--bs`; `fitBig()` shrinks it via `--bk`
>   instead of wrapping) — so a missing number is written `−49 + [  ] = −42` (lab = left side, `unit` = right side). New item field
>   `show` = a display line of maths under the question (`.qShow`). New num-field option **`over:D`** = a numerator box over a printed
>   denominator (`7/10 = [ ]/20` as a real fraction). Four short-enough choices on a plain card go 2 × 2 (`auto2`, ≤ 64 chars).
>   Inline fractions in sentences/choices/feedback are .82em (were .7em — 11px digits). **Tick labels on a board carry
>   `class:"tk"`** and `declutter()` (after every `B.draw`) hides any that sit on another label.
>   Quizzes fixed: integer-addition + integer-combined-signs missing numbers (box in place of the ?), "past zero" (`show`);
>   combined-signs board pills slide clear of the walker; adding/subtracting fractions "rename" (`over`); fractions-number-line
>   equivalents (`over`); fraction-to-percentage "drag me" gives way to 100% (`tk`).
> * **Whole-topic engine (`engine.css/js`, `?v=` bumped in all 125 shells): THE CARD IS THE PAGE** — on ≥ 901 × 600 the card fills
>   the screen, the question sits in its middle, Previous/Skip/Check along its foot; a no-picture question is set large in a
>   centred column; pictures may be taller (52vh). `fitCard()` (after each question, on resize): a question that would run past
>   the screen gets `.tight` (smaller gaps/keys), then its biggest picture shrinks (≥ 150 px), then `.tighter` (pre-polish text
>   sizes); after an answer, Next is scrolled into view if the feedback pushed it off. **`fixRad()`** draws every typed `√28`,
>   `√x`, `√(9 + 16)`, `∛…` in prompts, choices and feedback as a tick + bar (a typed √ hangs below the line in STIX).
>   Overflow at 1366×768: 139 of 1,988 question types → 35 (all multi-part or tables; they scroll a little).
> * **Older five (`legacy-skin.css/js`, bumped):** the card fills the screen (JS sets its height; content centred, buttons at the
>   foot), question box/input larger, a hyphen before a number shown as − (display only), a diagram that would overflow is drawn
>   smaller; **Angle Relationships with a reason: diagram left, answer + reasons right** (≥ 1100px).
> * **September quizzes:** multiply-divide-by-ten (no board), constant-difference and addition-compensation (no model) put the
>   question in the middle of the screen, set large (`.layout.plain`); division-grouping's bubble fit now refits when the answer
>   card appears/disappears and for one-row groups too (it overflowed by 75px or left bubbles tiny); stacked-bar and ×10 topbars
>   (`auto minmax(0,1fr) auto`, buttons nowrap) no longer squeeze "Tools ▾" onto two lines. Perimeter's `qframe.css ?v=` was stale.
> * Harnesses (session scratch): `sweep.mjs` (frame), `swb.mjs` (September), `swt.mjs` (whole-topic, via `?assignment=1&level=`),
>   `swo.mjs` (older five), `sheet*.py` contact sheets. qf.mjs: every frame quiz still 10/10 right accepted, wrong refused.
>
> **NEW (2026-12-01): STUDENT QUIZ AUDIT — ONE SHARED QUIZ FRAME.** Reference = the Area of a Trapezium quiz (topbar · a
> question card with ONE question and ONE answer beside a model card with Show me ▸ / ◀ · only the first check scores · empty or
> unreadable input and "right value, wrong form" are free nudges · Next on an unanswered question = wrong · a wrong first answer
> plays the model to its end · confetti · certificate with a per-category breakdown · `MMTSave` with `cat:r/t` types + `level:x`,
> never a typed answer). Project doc `claude/quiz-upgrade-audit.md` has the quiz-by-quiz record.
> * **THE FRAME:** `online-quizzes/shared/qframe.css` + `qframe.js` → `QuizFrame(cfg)`. cfg = `{tool, title, mastery, topic, levels:{k:
>   {name, ico, d}}, order, levelSub, buildPaper(level)→[item], cats, lang:{key, codes}, board:{show, tag, steps, dur, draw(ctx,it,k,t),
>   note, seg}, hint(it), facets(S), extraSave(S), started}`. An item = `{q, pic, working, ask, step, model, gate}`; steps `num` (fields
>   `{lab, ans, unit, pre, kind:"num"|"frac"|"text", mixed, simplest, tol, check, nudge, right, big, neg}` — a frac field's `check(r)` gets
>   the read fraction `{value,n,d,w}` and may return true/false/{nudge}), `mc` (`opts:[{h, ok}]`, `two`), `pick` (the answer is clicked
>   on the board: `ctx.pick(v)`). A `gate` is an unscored first move (an estimate) shown before the answer box. Any text may be
>   `{en, ar, fa}` (chosen language on top, English beneath). `?level=k` starts that level. Test hook `window.__QF__`.
> * **PAGES ARE BUILT:** `python3 tools/quiz-frame/shells.py [name…]` writes every shell from `tools/quiz-frame/quizzes.py` and stamps
>   `?v=` on qframe, `pre` scripts, quiz.js and quiz.css. **Never edit a shell by hand; a frame change → re-run it for all.**
> * **On the frame (12), each with its own `<page>-quiz/quiz.js` (same URLs, same tool strings and registry ids, so old results keep
>   their names):** integer-addition, integer-combined-signs, negatives-on-the-number-line, factor-circles (now "Products and Factors";
>   the escape room is gone), fraction-to-percentage, adding-subtracting-fractions (EN/AR/FA), substitution (EN/FA/AR, + quiz.css),
>   reading-a-protractor (draggable protractor, + quiz.css), decimal-zoom + whole-number-zoom (one engine `online-quizzes/shared/
>   zoom-rounding.js`, exact scaled integers, loaded as a `pre` script), and **Fractions on the Number Line** at the old
>   `fraction-thinking-quest.html` URL (`fractions-number-line-quiz/`, EN/AR/FA): it replaced the 8-stage guided activity AND the
>   Fraction Thinking Explorer — `fraction-thinking-explorer.html` is now a redirect stub, its registry entry `enabled:false`, its
>   toolLinks/toolFamilies rows removed.
> * **Perimeter of Plane Shapes was RESKINNED, not ported** (its engine + working pad are too big to move): the page loads
>   `qframe.css` for the chrome and keeps its own engine; the figure is `#figBoard` (the frame styles `#board`). Marking now follows the
>   reference (first check scores, a wrong first answer reveals every side and plays the trace, Next settles as wrong), ten questions a
>   level, named slips (only the printed numbers / half way round / the area / the perimeter for one side), confetti, `?level=`.
> * **September quizzes kept their stacked layout** (model above, answer below — they already met the marking/model standard) and were
>   fixed: multiply-divide-by-ten loaded `earlySubmit.js` as a plain script (no Finish & submit) — now `import()` + register, partial
>   submits count only what was answered, confetti; division-grouping's submit button was in the topbar (`#mmtSubmitSlot`), confetti,
>   its bubble fit now keeps Next + footer on screen; addition-compensation and constant-difference fits count the footer; the
>   multiply-divide-by-ten and stacked-bar topbars no longer wrap to two rows at 1366.
> * **Whole-topic engine left as it is** (already the standard); fixed Area's square drawn as a rectangle (`shape:"square"`; bank
>   `?v=` bumped in the quiz and the worksheet). **The older five:** `legacy-skin.css` — the page colour reaches the bottom (a band
>   showed), the "Question:" tag goes where a question box follows, FDP's diagram no longer hangs out of its prompt card.
> * Listings: registry titles/notes (chain bumped: registry → resultUtils → quizInsights → analytics → teacher/student), toolLinks
>   notes + titles (bumped in resources, teacher portal and Day Book), toolFamilies, homepage card titles.
> * Not done: the September quizzes side by side like the reference; a fluent proofread of the new AR/FA strings.
>
> **NEW (2026-11-30): DAY BOOK — A LESSON PLANNER, SAVED TO THE TEACHER'S ACCOUNT. NEEDS A RULES PUBLISH.**
> `day-book/index.html` (one file, noindex, PWA-injected) + `day-book/cloud.js` (loaded by dynamic `import('./cloud.js?v=')`).
> Linked as a **"Day Book" nav-feature after MMT Screen** (`.f-daybook`, teal) in BOTH `index.html` and `resources/index.html`
> (a 1081–1130 px rule tightens the five feature links so the bar stays one row). Test hook `window.__DB__`.
> * **Guest = local only** (localStorage `mmt.dayBook.v1`, Download/Load backup .json). **Signed in = account + local cache**
>   (`mmt.dayBook.v1.t.<CODE>`); the guest copy is untouched, so signing out brings it back. Sign-in is the Teacher Platform's:
>   `initPortal("teacher")` (named app "mmt-teacher", cached profile `mmt-portal-session-teacher`), so a teacher signed in to the
>   Teacher Platform or MMT Screen in that browser is signed in here, and signing out here signs out of those (the menu says so).
>   PIN box appears when the server asks for one. If cloud.js cannot load (offline, gstatic blocked, file://) the page is local-only
>   and the Sign in button never appears.
> * **Firestore:** `dayBooks/{CODE}` = {teacherCode, version, settingsJson, updatedAt} (everything but lessons and ui);
>   `dayBooks/{CODE}/lessons/{YYYY-MM-DD_p}` = {key, json, updatedAt}. Rules block `match /dayBooks/{teacherCode}` in
>   `firestore.golive.claims.rules` (path-scoped to the claim, keys whitelisted, size caps, no listing) — **paste the whole file
>   into the Console**; until then saving says the rules may need updating and everything stays local.
> * **Sync = diff against `SYNC.base`** (the JSON strings the account is known to hold): only changed lesson docs are written,
>   1.5 s after an edit, batches of 400. A pending flag + per-lesson fingerprints of the base (`mmt.dayBook.v1.pending/.base.<CODE>`)
>   make offline edits survive a closed tab: on the next open it merges three ways (a lesson changed on THIS computer keeps this
>   computer's copy, everything else takes the account's). Re-pulls when the tab returns after 60 s hidden; "Sync now" in the
>   account menu. First sign-in on a computer with a guest day book offers "Copy it to my account".
> * Planner itself: setup wizard (terms with NSW public 2026/2027 presets, bell times, classes, 10-day A/B timetable painted on a
>   grid), week / class program / syllabus coverage views, lesson editor (LI, SC, timed sequence, syllabus picker from
>   `contentStatements.js`, MMT resources suggested from `toolLinks.js` + manifest by statement), push/pull lessons, days off,
>   cancelled periods, drag/Alt-drag, 40-step undo, A4 prints. Data scripts load with the same `?v=` as resources/index.html —
>   bump them there too when those files change. cloud.js change → bump its `?v=` in day-book/index.html.
> * Tested (Playwright, stubbed Firebase enforcing the rules): 28 sync checks (two "computers", offline merge, PIN, sign-out,
>   cloud missing) + 19 planner operation checks + layouts 390/1024/1280/1366/1920.
> * Also linked from: a homepage "Platforms and dashboards" tile (`.g-daybook`, indigo, after MMT Screen; the grid now has 7
>   tiles and `.goto-tile:last-child:nth-child(3n+1)` / `(odd)` in the 2-column layout makes a lone last tile span the row;
>   `tools/home/check.py` expects 7) and a Teacher Platform "Plan and teach" tile row (Day Book + MMT Screen, `a.tile.plan`).
> * **LINKS TO MMT TOOLS (2026-12-01, Jeff: "easy to select, not overriding").** The lesson editor's Resources card has
>   "+ Mills Maths Tools": a picker over EVERY toolLinks row + manifest file (`catalogue()`, deduped by url; search, stage and
>   kind filters; lessons' own syllabus matches listed first; an interactive's toolFamilies.js members folded under it).
>   Under an attached interactive, "Goes with" chips add its worksheet / quiz / lesson plan in one click (`goWithHTML`,
>   `MMT_TOOL_FAMILIES`, so day-book now also loads `toolFamilies.js?v=`). Each lesson step has a link button: one resource per
>   step (`seq[i].res = url`), shown as a chip under the step, printed on the lesson plan; removing the resource clears it.
>   Week cards and the class program show attached resources as small coloured icons that open the tool directly (a click on
>   any `a[href]` never opens the lesson). No setting; nothing appears until a resource is attached.
> * **SET AS TASK (2026-12-01).** An attached student quiz (url under /online-quizzes/ or kind "Student quiz") gets a
>   "Set as task" pill (`taskLink()`) → `/portal/teacher/?settask=<quiz url>&class=<Day Book class>&title=<title>` in a new
>   tab. The Teacher Platform reads it (`PENDING_TASK`, top of its module), says "Sign in to set … as a task for …" on the
>   login page, and after sign-in opens Set an Online Task (`openPendingTask` → `openDashTask(cls, pref)` → `otApplyPref`):
>   the class matched ignoring case and spaces (no match = NO class chosen, never a remembered one, plus a note), the quiz
>   found by `normUrl` and ticked with `toggleWholeQuiz` (a whole-topic quiz opens its level builder instead), its stage and
>   topic shown. The query string is cleared. Unknown quiz = a note, choose another. Nothing is set until Set task is pressed.
> * **THE TEACHER PLATFORM INSIDE THE DAY BOOK (2026-12-01, later).** Signed in, the Day Book reads the teacher's own platform
>   classes + active students, online tasks and (per task) results through `day-book/cloud.js` (`platformClasses`, `dashTasks`,
>   `taskDone` = the platform's `normaliseAchievement` + `recordFitsTask`, `quizFor` = registry by launchUrl, `setTask` = the
>   SAME `createDashboardTask` callable). No rules or function change. cloud.js imports mmtToolRegistry / resultUtils /
>   quizInsights at the platform's `?v=`: bump them in cloud.js too when those change, then bump `cloud.js?v=` in day-book.
>   * `PLAT` (5-minute cache, refreshed on sign-in, opening a lesson, opening Settings). A Day Book class is linked to a
>     platform class by `c.plat` (name; '' = same name ignoring case/spaces, '-' = not linked): Settings › Classes has a
>     "Teacher Platform class" select per class, and an unlinked lesson asks inline. That NAME is the only platform data in S.
>   * **Set as task** on an attached quiz now opens a panel IN the lesson (class, due date defaulting to the lesson day, chips);
>     the new assignment id is kept on the resource (`r.task`) and the lesson shows "Set for 8MA2 · due … · n of N done ·
>     Results ↗" (`taskFor`: that id, else a task for the quiz + class set 30 days before to 15 days after the lesson).
>     Whole-topic quizzes (`MMT_WHOLE_TOPIC_QUIZZES`, = the platform's BUILDER_QUIZZES) and signed-out teachers still hand off
>     to the platform's `?settask=` link.
>   * **ADJUSTMENTS ARE ON THIS COMPUTER ONLY (Jeff's choice: sensitive student information, until the school confirms cloud
>     storage is allowed).** localStorage `mmt.dayBook.v1.adj.<TEACHERCODE>` = `{names, std, rec}`, NEVER in S, the account or the
>     backup file. `std[studentCode]` = usual adjustments (quick picks `ADJ_OPTIONS` or own text); a lesson's card lists students
>     with any, as chips to tick (+ one-off); `rec[L.aid]` = what was done (L.aid is a random id made on the first tick, so the
>     record follows the lesson when lessons are pushed/moved; copies get `aid:''`). `names` keeps only students who have an
>     entry. "Students and adjustments" window per platform class: add/remove usual adjustments, Download record (CSV: date,
>     period, classes, lesson, student, Usual/One-off, adjustment; formula-safe), Clear from this computer. Prompt in the UI:
>     record what you do, not the diagnosis. Tests: session scratch t7.py (stubbed platform collections + createDashboardTask).
> * **ONE TEACHER SIGN-IN FOR THE SITE + "ADD TO LESSON" (2026-12-01, latest). NEEDS A RULES PUBLISH (inbox block).**
>   * `portal/shared/mmtAccount.js` (plain, defer) on the homepage, Resources by Stage, the Teacher Platform and the Day Book.
>     It reads the "mmt-teacher" session the platform client caches (`mmt-portal-session-teacher`) WITHOUT loading Firebase,
>     sets `html.mmt-teacher`, and on pages with `.nav-signin` turns the amber Sign in menu into the account menu (Teacher
>     Platform, Day Book, MMT Screen, Sign out; signed out it adds "Sign in as a teacher" → its own dialog). The nav MARKUP is
>     unchanged on both pages; the script repaints it. Firebase (codeExchangeClient at the same `?v=ca0c5c39`) is imported only
>     to sign in/out. **Shared computer** (tick on every sign-in form): `mmt-teacher-shared` {on,last,day}; any page with the
>     script signs out everywhere after 2 h without use or on a new day. Unticked = stays signed in (Jeff's default).
>   * The Teacher Platform now OPENS SIGNED IN when Firebase restores the teacher (`restoreSession`, `manualLogin` guard), and
>     returns to sign-in if signed out in another tab.
>   * `day-book/plan.js` (plain, defer, after mmtAccount.js): `<button data-plan="href" data-title data-kind>` on homepage rows
>     (`rowHTML`, `.act.plan`) and Resources by Stage rows (`resourceHTML`, `.plan-btn`), hidden unless `html.mmt-teacher`. The
>     picker lists **every class's lessons in the coming fortnight (14 days) — no stage filter (Jeff: lower-stage material is often
>     set to older students; further ahead = plan in the Day Book)**; lessons tagged with the resource's content statements are
>     "Suggested" (ideas match, else outcome match); companions (toolFamilies / homepage data-fam) as "Also add" ticks; "Save to
>     <class> ideas". Choosing a lesson sets the **planning target** (`mmt-plan-target`): a chip ("Planning 8MA2 · Fri 5 Feb · P1 ·
>     n added · Open lesson") and every later Add is ONE click into that lesson (buttons read "+ 8MA2" via `--mmt-plan-q`); the
>     toast has Undo and Another lesson. Day Book data: this computer's cache first, then `cloud.pullWindow` (settings + lessons
>     in the window). **plan.js COPIES the Day Book's calendar (allWeeks + slots) as `slotsOf`** — t8.py asserts they agree.
>   * Writes go to an INBOX, never to lessons: `dayBooks/{CODE}/inbox/{id}` = {json:{op add|remove, key, cid, items, at}, createdAt}
>     (`cloud.inboxAdd/inboxDrop`); the Day Book `takeInbox()` applies them (url-deduped by path, urls mapped to the catalogue's;
>     a lesson gone from the timetable → the class's ideas), pushes, then `inboxClear`. Triggered after reconcile, on
>     BroadcastChannel 'mmt-day-book', and on returning to the tab. Rules block `match /inbox/{itemId}` inside dayBooks
>     (owner read/delete/create with keys json+createdAt, json < 20000, no update); emulator 102/102.
>   * Day Book: `S.ideas[classId]` (synced) shown in the lesson's Resources card as "Saved for 8MA2" (+ Add moves it in);
>     "Find resources for this lesson ↗" sets the target and opens `/resources/?plan=1#<first tagged statement>` (or `#stage-N`);
>     `/day-book/?lesson=<key>` opens that lesson (the chip's Open lesson).
>   * **`?v=` chain:** cloud.js → its stamp in day-book/index.html AND day-book/plan.js; plan.js → homepage + Resources by
>     Stage; mmtAccount.js → homepage, Resources by Stage, Day Book, Teacher Platform. Tests: session scratch t8.py.
>   * **SET TASK FROM ANY QUIZ (2026-12-01, evening).** `<button data-task="href" data-title [data-whole]>` on student quizzes:
>     homepage rows (`.act.task` on a quiz row, `kitTask()` pill after a quiz kit chip), Resources by Stage (`taskBtnHTML`
>     on quiz rows, inside the family dropdown (`.fam-menu`, which also got Add-to-lesson buttons; `window.MMTCloseFamMenu`
>     lets plan.js close it) and beside the Whole Topic Quiz band (`.wq-wrap`)). plan.js `openTask`: the teacher's platform
>     classes (cloud.platformClasses) as radio chips, "✓ set" on classes that had this quiz in the last 30 days + a warning,
>     due date (Next school day / This Friday / In a week (default) / No due date), Set task → cloud.setTask
>     (createDashboardTask). Remembers the class in `mmt-ot-class` (the Teacher Platform's own key). Whole-topic quizzes
>     (`data-whole` on homepage items, MMT_WHOLE_TOPIC_QUIZZES on Resources by Stage) hand over to `?settask=`. With a
>     teacher signed in, Resources by Stage idea columns are 360px min so titles don't squeeze. Tests: t9.py.
>   * **A TASK CAN GO STRAIGHT INTO A DAY BOOK LESSON (2026-12-02).** Teacher Platform › Set an Online Task: the cart has
>     "Also add to a lesson" (`#otDb`; `DBK`, `dbInit`, `renderDb`, `dbAddTasks`) using `window.MMTPlan` from plan.js, which the
>     portal loads with `data-quiet` (no planning chip). Lessons = the fortnight's lessons of the Day Book class LINKED to the
>     chosen platform class (`MMTPlan.lessonsFor`), next one preselected; no linked class → "Choose a lesson…" from all classes
>     plus a note. After Set task each created quiz goes to that lesson's inbox WITH its `assignmentId` (`task` on the item), so
>     the lesson shows "Set for 8MA2 · due …" at once; the success line links to `/day-book/?lesson=KEY`. The same checkbox +
>     lesson select is in plan.js's own Set task panel (homepage, Resources by Stage). The switch is remembered in
>     `mmt-ot-daybook` (shared by both). From a Day Book lesson, "Set as task" passes `&lesson=` so the portal preselects that
>     lesson. Day Book `takeInbox` keeps the incoming task id (updates an existing link's `task`) and reloads `PLAT`.
>     No rules change (same inbox). Tests: t10.py.
>   * **YOUR OWN SCHOOL DAY, DUTIES, CALENDAR FILE (2026-12-02).** Settings › School day (tab `bells`) and Settings › Duties.
>     - State: `S.periods` (the usual day, unchanged shape) + `S.breaks` [{name,start,end}] + `S.days[1..5]` = {periods, breaks}
>       for a weekday with its own times + `S.duties` [{id, what, where, at:'brk:<name>'|'time', part:'all'|'first'|'second',
>       start, end, days:['A1'..'B5']}] + `S.calId` (random, for .ics UIDs). All sync with the settings doc (cloudShape takes all of S).
>     - **A PERIOD IS STILL INDEX p EVERYWHERE (lessons are keyed date|p).** A weekday's `periods[p] = null` = no Period p+1 that
>       day; its lessons are hidden, never deleted. Only the LAST period can be removed. Helpers: `layout(dow)`, `per(dow,p)`,
>       `perAt(date,p)`, `nPer()` (max over all days, cap `MAXP` 10), `periodLen(p, date)`. **Anything that loops periods must use
>       nPer() and skip `!per(dow,p)`** — slots(), weekStats, both week views, print, timetable painting (`.ttCell.no`, painting
>       only hits `.ttCell[data-tt]`). plan.js `slotsOf` copies the same rule (t8 compares them).
>     - `fixShape(o, src)` after every load/adopt/import: a day book saved before breaks gets Recess/Lunch from the gaps
>       (`inferBreaks`: gaps ≥ 15 min, the longest is Lunch, the one before it Recess).
>     - Duties follow their break by NAME (`dutyTime`): lunch moves → lunch duty moves; renaming a break on Every day renames the
>       duties' `at`. Week view: `weekRows()` interleaves band rows (gap g = after period g, -1 before school) with period rows;
>       `placeItems()` puts a break/duty inside a period that is off that day (Sport in P5's time) or in the band after the last
>       period starting at or before it. A band shows when the usual day has a break there or any day has an item. Cells show a
>       time chip (`opts.time` → `.ptime`) when that day's period time differs. Print week shrinks period rows so bands fit one page.
>     - **Calendar file** (Print & calendar › Add to my calendar, or Duties › Put them in my calendar): `openIcs/renderIcs/icsEvents/
>       icsText/icsDownload`. Lessons (title, room, plan in DESCRIPTION, link `/day-book/?lesson=`), duties (VALARM reminder),
>       breaks (TRANSP:TRANSPARENT). Times in UTC from the computer's own clock (daylight saving right), lines folded at 75 octets,
>       UIDs `<l|d|b…>-<calId>@millsmathstools.au` stable across exports. Choices in localStorage `mmt.dayBook.v1.ics`. It is a
>       SNAPSHOT (static site, no live feed); the help text says to import into a calendar of its own. Tests: t11.py.
> * **"OTHER" TIMES (2026-12-10).** Settings › School day has a green "Add other" beside Add a period / Add a break (roll call,
>   assembly...). An Other is a `S.breaks` entry (or a per-day one) with `other:true`, so bands, per-day times, duties, undo, sync,
>   printing and the .ics all treat it as a break; it is only coloured green (`.oth`), and in the .ics it is busy (breaks are free).
>   `brkName()` shows an unnamed one as "Other". Anything new that lists breaks should keep the flag. No rules change.
> * **DRAG TO REORDER (2026-12-10).** School day rows (grip `.sdGrip`, or the blank part of a row; arrow keys on the grip) and
>   timeline blocks drag with pointer events. `sdMove` re-times the layout on screen: lengths kept, the first period keeps its
>   start, gaps stay by position, items above it end where it begins. Periods are numbered by time, so moving a period moves
>   its LENGTH between numbers; lessons stay keyed to the period number.
> * **RULES AUDIT (2026-11-30).** The LIVE rules Jeff pasted were missing the Bin Toss blocks (never published since 2026-11-28,
>   so Bin Toss reads were refused) and dayBooks. The audited file is `firestore.golive.claims.rules`: claims read with
>   `request.auth.token.get(k, '')` (helpers `claim()`, `myClass()`), achievements and adventureAttempts creates must carry
>   `teacherCode == the student's own teacher claim` (every quiz writes it from the profile; a student could previously put a
>   record into ANY teacher's results), Bin Toss + Day Book added. Verified in the real Firestore emulator: 89 allow/deny checks
>   pass (the live file failed 18). Harness: session scratch `rules/test.mjs` (npm firebase-tools@13 + @firebase/rules-unit-testing).
>
> **NEW (2026-11-29, evening): CIRCUMFERENCE OF A CIRCLE — ROLL IT BY HAND, SPIN FIXED, BOARD + SIDE PANEL.**
> `interactive-tools/stage-4/measurement-space/circumference-of-a-circle/index.html`, still one self-contained file.
> Project doc `claude/circumference-tool-notes.md`. Test hook `window.__CIRC` (no test script in `tools/` yet).
> * **The spin was wrong:** the old roll-out moved right while turning ANTICLOCKWISE (a wheel skidding at twice its speed).
>   A wheel rolling right turns clockwise and lays down its rim anticlockwise from the start mark, so the diameters are now
>   WOUND ON ANTICLOCKWISE (1 left, 2 bottom, 3 right, gap just right of start), in Test mode too. One constant: `DIR = -1`.
>   Verified numerically: contact point always the right rim piece, zero slip, one turn ends exactly on π.
> * **Roll it out is the class's:** the circle drops onto 0 (start mark on the line) and is rolled by dragging anywhere on the
>   board (relative drag), the Roll slider, or Next/Space = "Roll it for me". The wrapped sticks stay faint; the wheel paints
>   the circumference over them. Zooms unlock after one full turn. `goTo(S_GAP)` = already rolled (roll 1).
> * **Shell like Area of a Trapezium:** mode tabs (Find the number / Test a number), New circle (R), Start again, panel (P),
>   full screen (F; Esc leaves). Panel: diameter chips, Predict first, Show the measurements, story in 7 chapters (10 zooms =
>   1 line). The live controls (#ctl) MOVE onto the board's dock when the panel is hidden. localStorage `mmt.circumference.v2`
>   = `{panel}`; with nothing saved, 980–1099 px wide starts with the panel hidden. Settings keeps only Running count and Number line.
> * Geometry: R 160 (was 188), number line starts at x = R + 24 so the wheel on 0 is whole.
> * **Zooms are anchored on pi (same day, later).** `runZoom` keeps the window width geometric and slides pi's place ACROSS the
>   line steadily (`fa → fb`). The old one moved the window CENTRE steadily, which threw pi to 183% of the line's width during
>   the first zoom (the jolt Jeff saw). The wheel rides with pi and fades during the first zoom; new tick labels wait until
>   e > .72. Bands and ticks are clamped to the line (LX..LX+LW).
> * **Test a number is EXACT.** The typed number is kept as a string (`S.nStr`) and compared with pi held to 130 decimals
>   (`PI_DIGITS`, BigInt: `bigOf`, `minusKPi`, `cmpPi`). Up to 100 decimal places may be typed (`MAX_DP`). The drawing takes
>   only ONE exact number, the end angle `dEnd = 2(n − M·pi)`, and the rim uses `y = py − off + 2r·sin²(d/2)` so it stays
>   right at any magnification — there is no zoom cap now (it was ×1,000,000, which is why 3.141592654 "overlapped by 0").
>   Beyond ~10⁻⁴ of a diameter the verdict adds `scaleStory()` ("even on a circle as wide as the solar system, the gap would
>   be about 2.1 mm"). Gaps print with their zeros grouped (`fmtExact`), past 23 zeros as "0.(32 zeros)288".
> * **Test UI:** big guess box (× d), live decimal-place count, "Your squeeze" card (best too-few < C ÷ d < best too-many,
>   "Pinned down: 3.14159…" = digits the class has PROVED from its own guesses via `pinned()`, tries as chips that re-wrap).
>   No example anywhere says 3.14 (the error line now says "like 3 or 3.5").
> * **2026-11-30 feedback round.** (1) **The board never changes height** within a mode: `.hint` is a FIXED strip (3.3em; 4.6em
>   with the panel away) whose content sits in one `.hIn` wrapper (`setHint()`), `.dock` is a fixed 66px, and the statement's
>   maths can't grow its line. Before: 582 → 496 → 467 → 582 px through drop, roll and first zoom (the "snap" and the "cut").
>   Also fixed: `.dock .testCtl{display:grid !important}` beat `[hidden]`, so Test-a-number's box showed in the demonstration.
>   (2) **Pops:** passing each whole diameter while rolling flashes that stretch, bursts a ring and pops "1 diameter" /
>   "2 diameters" / "3 diameters" (`pops`, `popsSvg`, own rAF `popTick`). (3) The rolled-out sentence is gone (maths only).
>   (4) **Zooms slower and seamless:** first zoom 3.2 s, others 2 s, all the way out 4.5 s; badges, start label, chips and the
>   end label fade in as the wheel fades (`lift = 1 − wheel.vis`); the "zoomed in ×10" chip no longer blinks off mid-zoom.
>   (5) **Test a number:** the zoom is the big Next button (orange, "🔍 Zoom to the join ▸" → "Closer still ×10 ▸", ◀ "Zoom
>   out"; →/Space/← work), shown only after the wrap finishes. The squeeze card and the on-board "magnified" lines are gone.
>   (6) **"Interesting facts!"** button (key I) beside New circle: `demoFacts()` / `testFacts()` build the facts for what is
>   on screen (zoom factor, screens wide, mark spacing or miss as a real size with hair/blood cell/virus/atom comparisons,
>   giant-circle story, digits proved, Archimedes, NASA 15 dp, ~40 dp for the universe, Jones 1706/Euler 1737, Zu Chongzhi
>   355/113, Lambert 1761, Pi Day). List popover → big card over the board (◀ ▶, Esc). π history only from the naming step.
>   Sources are listed in the code comment. A count badge waves when new facts arrive.
> * **Back plays every step in reverse (2026-11-30).** `back()` (Back buttons, ←): a diameter unwinds off the rim and lies
>   back down as the stick (the same lift/roll beats with `rev:true`), the circle rolls back to 0 and lifts off the line
>   (`drive` beat for the roll, then the drop reversed), and each zoom zooms back out — out of the first zoom the rolled
>   wheel fades back in. Every reverse ends in `goTo(to)`, so it lands exactly where a jump would (checked for all 15 steps).
>   A second press mid-move finishes it. `runBeats` beats now take `rev`, `start()` and `drive(p)`. `goTo` stays instant.
> * **A new number while zoomed in zooms back out first (2026-11-30, Test a number, Jeff's call).** `wrapNumber`: if the
>   camera is zoomed in, `runPhases` zooms smoothly back to the whole circle still showing the OLD string
>   (`strTween = {D}` holds its overshoot n − pi as a float while `S` already holds the new number), then the new string
>   is wrapped from the start mark exactly as a fresh wrap, and the zoom button comes back for the class to zoom in again.
>   A version that kept the zoom and slid the end to the new number was built and dropped the same morning in favour of
>   this. Lands identical to a fresh wrap (checked); pressing Wrap it again mid zoom-out carries on from where it is.
>
> **NEW (2026-11-30): CIRCUMFERENCE AND SECTORS — WORKSHEET GENERATOR.**
> `worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html` (single file, no `?v=`), built on the Area of a
> Circle generator's frame (bands, level tick-chips, π as a RENDER setting — exact / 3.14 / 3 / calculator — fill-in steps,
> estimate first, measured A4 packing, Your turn, answer key with working). Under **MA4-LEN-C-01** idea `circles`: toolLinks
> "Worksheet maker" row, `MMT_TOOL_FAMILIES` entry (so it sits in the Circumference tool's row dropdown on Resources by Stage
> and on the homepage row), homepage mini card, and the first live row of the tool's Tools menu (Student Quiz still greyed).
> * Sections: A Parts of a circle (three lettered parts from radius/chord/arc/sector/segment/tangent + centre or diameter, in
>   three fixed slots at 50°/145°/270°; word bank toggle; a radius ↔ diameter line) · B C ÷ d is always π (four measured objects,
>   ~1% measurement noise) · C From the diameter · D From the radius · E Arc length · F Perimeter of semicircles, quadrants,
>   ¾ circles (Medium) and sectors with θ (Spicy) = curved part + straight edges · G Work backwards (whole d; r from Medium) ·
>   H Spot the mistake (radius as diameter, πr², doubled d, semicircle without its diameter, quadrant with one radius) ·
>   I In context (wheels, ponds, clocks, garden beds, turns → metres) · J Composite (running track, rectangle + semicircle; off) ·
>   K Fluency (off). Every answer is c + kπ through `val(c, k, o)`.
> * Diagrams: what is measured is drawn THICK — the curved part purple, straight edges dark (`s.em` "arc" | "perim"); joins
>   in composites are dotted. A radius that ends on the rim is labelled BEYOND the rim (`beyond()`, `o.sideLab` reserves room
>   on the right only), because a label along the radius sat on the thick rim.
> * Verified (Playwright): 3,400 questions over every level × π mode × spacing × answer space with every key answer
>   re-derived independently, nothing past a page or wider than its card, no answers on student pages, PDF pages = preview.
>   Test hook `window.__WS__` (also `partsSVG`, `geoSVG`).
>
> **NEW (2026-11-30): CIRCUMFERENCE AND SECTORS — STUDENT QUIZ.** Shell `online-quizzes/stage-4/measurement-space/circumference.html`,
> engine `circumference-quiz/quiz.js` + `quiz.css` (the trapezium quiz's pattern and css; bump BOTH `?v=` in the shell). Registry
> `circumference-quiz` → `circumference-student-quiz`, masteryTopic `circumference` (registry `?v=` chain bumped: registry →
> resultUtils → quizInsights → analytics). toolLinks "Student quiz" row under MA4-LEN-C-01 (`circles`), in the tool's
> `MMT_TOOL_FAMILIES` row, homepage quiz mini card, and the tool's Tools menu (no greyed rows left). Test hook `window.__CQ__`.
> * **Levels:** Sweet = parts of a circle (MC, one part highlighted), radius ↔ diameter, wrap (how many diameters fit), roll
>   (estimate to the nearest cm, ±1), C with π ≈ 3.14 (whole diameters, exact answers). Mild = π button to 1 dp, answers in terms
>   of π, harder parts, C ÷ d is π, a mistake. Medium = no model, decimal lengths to 2 dp, work backwards (C → d, C → r, a wheel),
>   wheels × turns → metres, a mistake. **Spicy = arc length and the PERIMETER of semicircles, quadrants, ¾ circles, sectors with θ
>   and a running track** (Jeff: sector perimeters only on Spicy) + a mistake (semicircle without its diameter / quadrant with one radius).
> * **The panel:** Sweet/Mild = the model, "Roll it" (the question's own circle on a ruler in cm or diameters; drag to roll,
>   relative drag, no slip, "one full turn" flag; never prints a circumference) and "Wrap it" (diameters wound round, 3 and a bit).
>   Medium = the diagram only. Spicy = "walk round the edge" (straight edges gold, then the curved part purple, then both).
>   Parts questions draw one highlighted part.
> * **Rounding rules (said in every question):** Sweet π ≈ 3.14 (π-button answer also accepted); Mild 1 dp (3.14 answer also
>   accepted, with a note); Medium/Spicy the π button — a 3.14 answer, an unrounded answer, a decimal where π was asked for,
>   a π where a number was asked for, or centimetres for metres are FREE nudges (no attempt used). Exact answers parse
>   c + kπ in any order ("10 + 5π", "5pi+10", "3π/2"); a π key sits beside those boxes.
> * **Calculator** (top-bar icon, a button beside Check, or C): + − × ÷, brackets, x², Ans, a purple π key, implicit ×
>   (2π, 3(4)), live preview, keyboard, draggable, a bottom sheet on phones, and "Put in answer" (the full value: rounding is
>   the student's job). Its own recursive-descent parser — no eval.
> * Verified (Playwright): 12,000 generated questions (canonical answer accepted, a wrong one refused, unrounded and decimal-
>   for-π answers nudged, MC one right of four distinct, no perimeters below Spicy), every level played to 10/10 through the
>   UI with the save payload checked, nudges, the π key, calculator arithmetic, roll drag, wrap and walk steps, 1366/1024/390
>   with no sideways scroll.
>
> **NEW (2026-11-29, later): HOMEPAGE OUTCOME VIEW REMOVED (Jeff).** Every outcome now has one home, Resources by Stage.
> The finder's `matchOutcome` / `drawOutcome` / outcome CSS are gone, and so is the content-statement text in the JSON block
> (`outcomes` now holds only `{s: statement, t: "stage/slug"}`; build-home no longer loads contentStatements.js). An outcome code
> typed on its own shows one card at the top of the results ("Open MA4-FRC-C-01 in Resources by Stage"); Enter goes there. An old
> `?outcome=CODE&idea=id` link is sent on with `location.replace('/resources/#CODE/idea')`. Ignore the OUTCOME VIEW bullet in the
> block two below. Tests: `tools/home/check.py` 341 checks.
>
> **NEW (2026-11-29, afternoon): THE HOMEPAGE IS A MAP, RESOURCES BY STAGE IS THE DOOR. GAME TILES GET PICTURES. STAGES FOR THIS VISIT ONLY.**
> * **A resource clicked on the homepage opens in Resources by Stage**, under the outcome and content statement it is filed
>   under: `/resources/?show=<key>#CODE/idea` (`spotOf()` in the finder; whole-topic items go to `#CODE`; the code chosen is the
>   one in the selected stage, else the resource's own). Resources by Stage reads `?show=`, opens the details around it and
>   rings it (`showResource()`, class `.res-target`; a folded worksheet/quiz rings its interactive). Rows, kind buttons, the shelf,
>   New on the site and Featured all do this; **games, and anything filed under no outcome (dashboards, Revision Generator,
>   research), still open directly** (`linkAttrs(it, direct)`). The copy button still copies the resource's own address.
>   Topic names link to `/resources/?kind=<group>#stage-N/<slug>`; outcome codes to `/resources/?kind=…#CODE`.
>   `?kind=tool|worksheet|quiz|lesson|files|game` on Resources by Stage turns that Show chip on. The homepage topic and outcome
>   views still work from an old `?topic=` / `?outcome=` link or a typed code, but nothing on the page leads to them now.
> * **STAGES AND KIND ARE KEPT FOR THIS VISIT ONLY** (Jeff): sessionStorage `mmt.home.session` = `{stages, type}`, shared by
>   both pages. Moving between pages (or reloading) keeps them; a new window or tab starts with the stage line clear. A URL that
>   names anything wins and becomes the new session value. `mmt.home.v1` (localStorage) now holds only dense, pins, recent.
>   Supersedes "remembered on the device" in the two blocks below.
> * **Game tiles carry a small picture of their game** (`ART(key)` in the finder: 21 inline SVG scenes, viewBox 0 0 200 56, drawn in
>   the shelf colour with one accent: cards with a K♥ for Taxed by the King, dice for Greedy Pig, a grid with a ship for
>   Battleships…). A game with no scene shows an empty tinted strip; **a new game needs a scene keyed by its homepage key** (e.g.
>   `/games/chess.html`, `/games/Maths Memory/`). The generic dice icon on tiles is gone.
> * Tests: `tools/home/check.py` 347 checks (rows land on a marked resource, session vs new window, topic links with the kind).
>
> **NEW (2026-11-29, homepage + Resources by Stage): GAMES ROOM, OUTCOME VIEW, ONE BOARD ON BOTH PAGES.**
> Extends the 2026-11-28 "HOMEPAGE IS NOW A FINDER" block below. Project doc `claude/homepage-finder.md`.
> * **GAMES HAVE NO STAGE (Jeff).** `build-home.mjs` writes `data-stages=""` on every game, and the finder never lists a
>   game (or a `/worksheet-creators/puzzles|games/` paper version) in a stage list; a stage list ends with a note that opens
>   the **games room** (`?type=game`). The room: six shelves by what the game practises, a "Who's playing" filter, tiles with
>   seat icons and a "Paper version" link. Games still show in searches, topic pages and outcome pages. Hand-set on each game
>   card (build-home never touches them): `data-play="solo pair class"` (solo includes against the computer),
>   `data-skill` = coords | number | ops | chance | shape | logic, `data-paper` = the printable version's URL ("" = printed
>   from the game's own page). **A new game needs these three.** URL `?type=game&play=…&skill=…`.
> * **OUTCOME VIEW (`?outcome=MA4-FRC-C-01`, `&idea=<id>` scrolls to and marks one statement).** Any outcome code on the
>   homepage (row, tile, topic page) opens it; so does typing a code on its own. Crumbs, "A student …", Core/Path, the topic's
>   other outcomes, then every content statement in syllabus order (Part letters, Stage 1–3 sub-headings, "Nothing yet",
>   "Across the whole outcome") and the whole-topic bands. Statements start open only when the outcome has ≤ 12 resources.
>   Data: build-home now also writes `data-ideas="CODE/id …"` on cards (from the `ideas` on toolLinks and manifest rows,
>   so **keep giving new rows `ideas`**) and an `outcomes` map in the JSON block (statement, topic, path, and the content
>   statements from `resources/contentStatements.js`, which build-home now loads).
> * **RESOURCES BY STAGE** got the homepage's board: title, sticky search (shows the stage when stuck; `/` and Ctrl/⌘+K focus
>   it, Esc clears), the K–10 stage line (single stage; a year opens its stage; a resource count per stage) and the Show
>   chips on the board. Toolbar: stage summary, Core/Path/Has resources, Expand/Collapse, strand "Jump to" links. The emoji
>   stat chips and the old sticky controls card are gone. **It shares `mmt.home.v1` with the homepage:** a plain visit opens
>   the lowest remembered stage, and picking a stage here saves `[n]` unless n is already remembered. JS ids unchanged
>   except the stage buttons (`#kline .kstage[data-stage="stageN"]`, `aria-pressed`) and `#stuckPill`, `#searchClear`,
>   `#strandJump`, `#stageSub`. The nav block is unchanged (still identical on both pages).
> * Tests: `tools/home/check.py` now 346 checks (sections K games room, L outcome view, M Resources by Stage).
>
> **NEW (2026-11-28, homepage): THE HOMEPAGE IS NOW A FINDER — "What are you teaching?"** `index.html`, still ONE
> self-contained file (edit it directly). Project doc `claude/homepage-finder.md`. Test hook `window.__HOME__`.
> * **The page:** nav (UNCHANGED, still the same block as `resources/index.html`) → a navy board: the heading, the search box
>   (`#resourceSearch` inside `#findbar`; it sticks under the nav once the page scrolls), **"I teach"** = a K–10 number line
>   (`#kline`: six stage buttons over eleven year marks; tick any stages; remembered on the device) and **"I need"** = kind chips
>   with live counts → a shelf of pinned and recently opened resources → EITHER the home view (Try chips, six "Platforms and
>   dashboards" tiles, New on the site, Featured this term) OR the results view (summary, strand select, Compact, Copy link,
>   Clear all, topic index, rows).
> * **THE CARDS ARE STILL THE CATALOGUE, THEY ARE JUST NOT SHOWN.** All `a.resource-card` elements live in
>   `<section class="catalogue" id="catalogue">` between `<!-- mmt-catalogue -->` markers, hidden by `.js .catalogue{display:none}`
>   (with scripts off they show as a plain grouped list). The finder script reads them into `ITEMS` and draws everything from
>   that. **The MMT Screen launcher still reads the same cards and nav links, so the contract stands:** href, `h4`, `data-type`,
>   `data-stage`, `data-topic`, `.outcome-code`, `data-search`, and `data-label` on nav links.
> * **ADDING A RESOURCE:** add its card to the right group and grid in the catalogue (as before), add its `toolLinks.js` /
>   `toolFamilies.js` rows, run `node tools/build-pwa.mjs`. **There are no pills, stat tiles or group counts to edit any more:**
>   every number on the page is counted from the cards.
> * **`tools/build-home.mjs`** (build-pwa runs it FIRST; also `node tools/build-home.mjs [--dry-run]`; idempotent; only touches
>   cards between the catalogue markers; if it throws, build-pwa warns and leaves index.html alone). It writes onto each card,
>   after `data-topic`: `data-stages` ("3 4" = path stage ∪ `data-stage` ∪ the stages of its outcome codes; "Years 7–10"
>   non-games → 4 5; the Revision Generator → 1–5; puzzles, strategy games, dashboards and research → none = any stage),
>   `data-codes` (own-stage outcome first), `data-fam` (a short family id: `MMT_TOOL_FAMILIES` plus a whole-topic worksheet and
>   quiz with the same outcomes), `data-whole`, `data-note` (the toolLinks note) and `data-added` (TODAY if the card has none:
>   that date drives "New on the site", the New tag for 21 days and the footer's "Latest addition"). It also rewrites the JSON
>   between `<!-- mmt-home-data -->` markers: `topics` (the 71 syllabus topics) and `extras` (toolLinks rows and manifest files
>   that have NO card: lesson plans, PDFs, slides, flash cards, 3 quizzes), which is how those became findable from the homepage.
>   **Set by hand, never touched by the script:** `data-featured` (puts a card in Featured this term; currently 7),
>   `data-for-stages="1 2 3"` (overrides the stage working-out for one card), and an existing `data-added`.
> * **Rows:** with no kind chosen a row is ONE IDEA (a tool with its worksheet / quiz / lesson plan as buttons on the row; a
>   whole-topic worksheet + quiz pair is one row). With a kind chosen it is one row per resource plus "Goes with". Browsing shows
>   10 rows a group with "Show all n"; a search is one ranked list (first 60).
> * **Search (`parseQuery`, `scoreOf`):** reads outcome codes, stage words ("year 9", "yr 3", "k-2", "stage 4", "kindergarten",
>   "primary", "secondary") and kind words ("quiz", "worksheets", "game" → that kind, unless it finds nothing as a kind), then
>   stems, synonyms (`SYN`: add one there) and a typo fix against the page's own vocabulary. Title matches outrank keyword
>   matches. Nothing found → links to Resources by Stage with the same words and a mailto request.
> * **URL = the state:** `/?q=…&stage=3,4&type=quiz&strand=number|measurement|statistics&topic=<slug>`; the old
>   `/?cat=quiz#browse` still works (the Browse menu uses it). A URL that names anything ignores the remembered stages for that
>   visit without forgetting them. localStorage `mmt.home.v1` = `{stages, dense, pins, recent, told}`.
>   Keys: `/` or Ctrl/⌘+K = search, ↓ or Enter = into the list, ↑ ↓ = rows, Esc = clear.
> * **Resources by Stage gained two links in** (`resources/index.html`): `#stage-4/<topic-slug>` opens that topic and scrolls to
>   it; `?q=words` (optionally with `#stage-N`) fills its search and opens the first stage with a match. The homepage links to both.
> * **Gone:** the hero and its stat tiles, the hand-typed `.group-count` pills, the old browse controller and category pages, the
>   featured strip's own markup, the "Planned updates" section, the footer date typed by hand. Fixed on the way: the Perimeter of
>   Plane Shapes QUIZ card was filed in the worksheet group; the homepage's Cloudflare tag was the old `defer` form at the foot
>   of the page and is now the exact module line before `</head>`.
> * **THIS BLOCK SUPERSEDES** the 2026-09-21 "search box moved up" entry (`.browse-shell`, `.findbar-head`, `enterSearch()` no
>   longer exist), the 2026-09-19 note that a game's `group-count` pill is edited by hand, the 2026-08-31 note that the pills
>   are hardcoded, and every "pill 47 → 48" in older entries (history only: do not go looking for a pill).
> * **Tests:** `tools/home/check.py` (305 Playwright checks; serve the repo root on :8765 first; its header says which numbers
>   are snapshots that change when resources are added). Also checked: all 437 local links on the page resolve to a file.
> * **Open:** the strategy games and puzzles have no stage, so they list under every stage including Early Stage 1 (use
>   `data-for-stages` to narrow one); the visible `data-stage` text on cards was left as it was (the finder uses `data-stages`);
>   English only.
>
> **NEW (2026-11-27): CRACK THE EQUATION — WORKSHEET PAIRS CREATOR.** `worksheet-creators/games/crack-the-equation-pairs.html`
> (single file, noindex), reached ONLY from a new **Tools ▾** menu in `games/crack-the-equation.html` (same pattern as the Nasty
> Game: no homepage card, no toolLinks row). Pairs play on paper: the **code-maker** writes a secret equation on a purple strip at the
> top, checks it is true, cuts along the dotted line and keeps it; the rest of the A4 is the **code-breaker's** board.
> * **The game's `ceEngine` block is COPIED VERBATIM**; `tryBuild` was added to CE's export in BOTH files (game + worksheet) so the
>   blocks stay identical. Change the game's engine → re-copy it. The sheet uses `CE.tryBuild` (printed secrets, the "can this many
>   tiles be made?" warning), `CE.score` (worked example marks) and `CE.show`.
> * Options: level (the game's five, or Custom: 5–12 tiles, + − × ÷ chips, operations per equation 1 / 1–2 / 2 / 2–3 / 1–3 / 3,
>   order-of-operations trap); guesses 4–8; 1 game a sheet or 2 SIDE BY SIDE (no working column then); marks **✓ ↔ shaded**
>   (a ✗ was dropped — it reads as ×, a symbol in this game) or green/yellow/grey pencils; code-maker strip on/off; secret
>   **written by students** or **printed** (a different one per sheet, 1–32 sheets, answer key on the teacher page); toggles for how to
>   play, worked example, "Is it true?" working column, symbol tracker, reflection, names, teacher notes page.
> * **Lesson plan** `games/crack-the-equation-lesson-plan.html` (one A4 page, print = preview): hook → demo online (Practice,
>   Sweet/Mild, one false guess on purpose) → show the paper version → pairs play → wrap up, plus a marking example (secret
>   15+27=42, guess 24+18=42, checked with CE.score) and support/extend. First row of the game's Tools menu; linked from the
>   worksheet creator's topbar. The game is not filed under a syllabus outcome, so the plan carries no outcome codes.
> * Every code-breaker row = tiles + a small mark box under each. `fitPage()` binary-searches the biggest tile (`--t`) that keeps
>   the page inside A4 in an unzoomed probe (the `.spare` working box is removed while fitting, then shown only if ≥ 22 mm is left).
>   Verified (Playwright): 10 configurations with nothing past the page, PDF page count = preview, game Tools menu at 1366/1024/390.
>   Options saved in `mmtCrackPairs.v1`; test hook `window.__WS__`.
>
> **NEW (2026-11-27): BIN TOSS: EXPERIMENTAL PROBABILITY — Stage 4 teaching tool** at
> `interactive-tools/stage-4/statistics-probability/bin-toss/index.html` (single file, Coin Flip's shell CSS copied, no Firebase),
> under **MA4-PRO-C-01** (ideas chance-experiments, complementary; toolLinks row, homepage Interactive card, pill now 47 — it had
> drifted to 44 for 46 cards). Built from Jeff's "Year 8 Bin toss" deck + "Bin toss results" workbook.
> * **seven steps** (`STEPS`): The challenge ($50 prize card, "How much would you charge to play?", optional class first-guess price)
>   → Predict (the shared likelihood slider; OR type each student's guess — 20, 20%, 0.2, 1/5 — which become a dot plot under the
>   scale and LOCK the slider to their mean, like Jeff's Averages sheet) → Set up (throw-from text, 20/30/50/no-limit throws, fair-test
>   list) → Throw (big green IN / red OUT, keys I / O, U undo; paper-ball flight in SVG) → Results (P(in), P(out), prediction vs data
>   pins on the gradient line, P(in) + P(out) = 1) → Set a price ("if 100 play": winners, collect, pay out, profit; break-even reveal;
>   first guess echoed) → Play for money (a NEW round that stores its price, prize and the estimate it was priced from) → Count the
>   money (verdict + what the data said to expect).
> * **The side panel is an Excel-style sheet**: formula bar (click any cell: `=COUNTIF(B$2:B9,"In")`, `=C9/A9`, `=E9-F9`), sticky
>   two-row header, one SHEET TAB PER ROUND plus "+" (new round = new spot or another day), and a Graph tab (running chance of in with
>   the prediction as a dashed line, In/Out bars, running profit for money rounds, an every-round table). Hover tooltips.
> * **ALL DATA IS SAVED** (`mmt.binToss.v1`: rounds, guesses, prices, step, settings) — this is class data and Day 2 needs Day 1.
>   "New experiment" asks first (Download CSV / Keep / Clear). CSV = one row per throw, every round.
> * **The recording board is NOT rebuilt per throw** (`renderBoard` keys on step+round+settings and calls `updateRec`), or the ball
>   animations would be cut off. Never call `render()` from an input's `change` while it may be blurring (that redraw-in-a-redraw threw).
> * Colour: buttons green/red as asked, but data marks use #15803d / #f87171 (passes the CVD check) and every In/Out carries a word
>   and ✓ / ✗. Settings: prize $10–$100, players to imagine, show the chance while throwing (on), tally marks, ball animation,
>   class questions (off). Fraction / Decimal / % on the board (P). Test hook `window.__BT__`. Verified: 61 Playwright behaviour
>   checks + walkthroughs at 1366×768, 1280×720, 1024×768, 1920×1080, 390 (no page scroll on desktop).
> * Not built yet: lesson plan, worksheet, student quiz (greyed in Tools). Jeff's old Day 2 sheet's "Money Paid" used $15 where the
>   price cell was $20; the tool counts every player's money in and each winner's prize out instead.
>
> **NEW (2026-11-28, evening): BIN TOSS STUDENT INTERACTIVE — "CHANGE CHARACTER" WHILE PLAYING.** Topbar button `#charBtn`
> (the current character's face cropped from `chars.webp` by `paintCharBtn()`/`FACE_Y`; words beside it only from 1800px,
> a ⇄ badge below that; hidden under 340px) plus a "Change character" link in the practice status card. `ACT.chars` works in
> `CHAR_OK` phases (intro, spot, predict, aim, power, results, price); mid-throw or mid-stall it toasts "You can change
> character between throws". `charPanel(back)` remembers where you were and `ACT.charBack` returns there (same spot, same
> throw count, same angle); the chooser has a Back button. Topbar fix at the same time: from 1500px down the grid is
> `auto minmax(0,1fr) auto`, so the buttons can no longer slide under the title (they did at 1024–1100 before). Test: `t5.py`.
>
> **NEW (2026-11-28, later): BIN TOSS STUDENT INTERACTIVE v2 — SIGN-IN, EVERY THROW SAVED, TEACHER VIEW, CHECK FOR
> UNDERSTANDING, EN/AR/FA. NEEDS A FUNCTION DEPLOY AND A RULES PUBLISH.** Supersedes the source notes in the block below.
> * **SOURCE: `tools/bin-toss-student-interactive/parts/`** — `js/00-head … 90-go.js` are concatenated (in order) into ONE module;
>   `physics.js` (BTP, DOM-free) and `i18n.js` (generated by `tr.py`, which holds every AR/FA string keyed by the English) are plain
>   scripts before it; `cloud.js` is a SEPARATE file (`cloud.js?v=` in 50-cloud-ui) loaded by dynamic import, so the game runs with
>   gstatic blocked. `assemble.py` needs, beside it, copies of `three.module.min.js`, `chars.webp` and `addons/` (the four vendored
>   three addons) from the site folder. The old single-file `parts/game.js` is in `_old/`. Tests: `t2.py` (40 end-to-end checks with
>   STUBBED Firebase: `stub/*.js` routed over the gstatic URLs + `stub/core.js` = binTossCore wrapped for the browser), `t3.py`
>   (AR, FA, 390-wide screenshots), `binTossCore.test.js` (42 checks on the function maths: `node` it).
> * **Sign-in:** student code box on the first screen (shared `quizClient.js`, default app; `portalHandoff.js` in `<head>` drives
>   `#btCode`/`#btCodeGo`, so Start on the Student Platform signs straight in). Code remembered in THIS TAB only
>   (`sessionStorage mmt-btg-code`). Guests play exactly as before; nothing saved online. **Each signed-in student gets their own local
>   store** (`mmt.binTossGame.v1.s.<CODE>`), so a shared computer never mixes two students' throws. Prefs (language, sound, graphics,
>   hard mode, class board) are per device: `mmt.binTossGame.prefs`.
> * **Saving throws:** only the student's own PRACTICE throws (stall customers are simulated and never sent). Each throw is marked
>   `up:0` until sent; batches of 10 (up to 20 per call) go to the callable **`recordBinTossThrows`**
>   (`game-platforms/mills-maths-adventure-source/functions/binToss.js` + pure `binTossCore.js`, exported at the end of index.js).
>   It takes student/teacher/class from the TOKEN, validates (spot, angle 15–75 integer, power 0–100, ≤20), rate-limits 60 throws a
>   minute, and in ONE transaction updates `binTossStudents/{code}` (name + per-spot n/in/first prediction), the class doc
>   `binTossStats/c_<teacher>__<classKey>` (totals, by 5° angle, prediction sum/count once per student, checkpoints every 10 throws,
>   last 120 throws as strings "b|35|79.1|1|unixSec|hard"), ONE random all-MMT shard `binTossStats/global_s0..9` (counts, angles,
>   last 40), and a raw batch in `binTossThrows`. If the function isn't deployed the game says so once and keeps the throws on the device.
> * **Rules:** new block in `firestore.golive.claims.rules` (global shards public-get; class docs teacher + that class's students;
>   student docs and raw throws the student + their teacher; `binTossPredictions/{teacherCode}` written by that teacher, read by their
>   students). Publish by pasting the whole file into the Console.
> * **Teacher view** (Teacher button in the game; English only): signs in through `codeExchangeClient` ("mmt-teacher" app, so a
>   teacher already signed in to the Teacher Platform in that browser is signed in here). Class picker; per spot: teacher's prediction
>   (editable, saved), class average prediction, class result, all-MMT result; "how the estimate settles" (checkpoints); chance of in by
>   angle (all-MMT bars, class dots); students table; a sample of recent throws (class / all MMT); CSV of every class throw. **Class
>   board** (works without sign-in): type each student's "7/25" for a spot → dot plot of estimates, spread, all-together estimate; or
>   fill it from the class's saved throws.
> * **Predictions (Jeff: option B):** the teacher predicts privately; each student predicts P(in) before their first throw at a spot
>   (likelihood slider, skippable). Both are revealed only at the end ("The big picture": you / your class / all MMT, with your, the
>   class's and the teacher's predictions as markers).
> * **Check for understanding:** after a stall day ("Check your understanding"), 6 auto-marked questions from the student's OWN data
>   (spot with most throws): estimate P(in) %, P(out) %, expected winners for m players, break-even price, chance-and-variation MC,
>   sample-size MC. One attempt each; one free nudge for 0.3 typed as a %. Saved as an achievement (tool
>   `bin-toss-student-interactive`, registry category **Quiz** so it can be SET AS A TASK; types[] object shape bt-*; facets
>   throws/days/bestProfit/spot/lang/hard). Registry, resultUtils and toolLinks `?v=` bumped.
> * **Economics (Jeff):** nobody pays HALF THE PRIZE or more: `queueFor(price, prize) = round(40 × (1 − price ÷ (prize/2)))`, slider max
>   = prize/2. Prize $20 / $50 / $100. Best expected profit = 14 × prize × (½ − P)², so the front row (P ≈ 0.67) can never profit at any
>   prize (deliberate: a lesson). A profit/loss prediction is REQUIRED before opening (+ optional winners). **Long run** on the day
>   report: same price and customers for 100 / 1000 players, running profit vs the dashed line the data predicts.
> * **Game polish:** next customer WALKS to the line (model's own walk clip, Hips.position track stripped; `world.walker`); the
>   student's character stands by the bin as stall owner (hands on head when a customer wins, fist pump when they miss); slow-motion
>   REPLAY from the side of the bin when a practice throw touches the rim (tap/Space skips; not in low graphics); **low graphics** (Auto /
>   Low / High in ⚙: pixel ratio 1, no shadows, 3 in the queue, no replay) and Auto switches itself on if the stall runs under 24 fps;
>   **hard mode** (no sweet spot, 1.6 s meter; throws flagged h); **11 challenges** (🏆) with toasts.
> * **Languages:** EN / العربية / فارسی in ⚙. `t(en)` = one language (buttons, labels); `tt(en)` = chosen language on top, English
>   beneath (sentences). Numbers stay Western and LTR (`<bdi>`). A var `{spot:id}` gives each line its own spot name. Teacher view
>   stays English. **The AR/FA text wants a fluent proofread.** A new student-facing string needs an entry in `tr.py` (it reports any
>   missing key).
> * My results (📊) has a copyable one-line summary for students who are not signed in.
>
> **NEW (2026-11-28): BIN TOSS: STUDENT INTERACTIVE — a 3D game** at
> `interactive-tools/stage-4/statistics-probability/bin-toss/student-interactive/` (index.html + vendored `three.module.min.js?v=954c1c22`,
> three r170, MIT; plain three.js, NOT R3F — no build step). Under MA4-PRO-C-01 (toolLinks kind "Game", toolFamilies folds it into the
> Bin Toss row, homepage Interactive card, pill 47 → 48); first row of the teaching tool's Tools menu. No Firebase / sign-in;
> localStorage `mmt.binTossGame.v1`; test hook `window.__BTG__`. **SOURCE: `tools/bin-toss-student-interactive/`** (`parts/` physics.js,
> game.js, style.css, body.html → `python3 assemble.py` next to a copy of three.module.min.js; `mc.js`/`mc2.js` Node calibration,
> `behave.py` Playwright, needs `--use-angle=swiftshader`). Edit the parts, re-assemble, copy index.html across.
> * **Flow:** intro → choose spot (Front 2 m / Middle 4 m / Back 6 m; cards, floor markers or keys 1–3; data kept per spot) → practice in
>   batches of 10: vertical ANGLE slider (15–75°, ↑/↓) → Lock in → POWER meter (triangle wave, 2.4 s) → THROW (Space) → results (fraction,
>   decimal, %, table of all spots) → set the cost to play ($1–$49) → stall day (customers auto-throw at ×1.9, Skip button) → day report
>   (collected − paid out, expected winners from the data, break-even = P(in) × $50, verdict, stars at $1/$75/$150, log).
> * **Physics is DOM-free** (`<script id="btPhysics">`, `var BTP`): bin rim R 0.2 m, H 0.42, ball 0.05, drag, rim/side/floor/wall/ceiling
>   (2.8 m: steep throws from the back hit it). `BTP.band(spot, angle)` = the widest run of meter values that go in with no wobble = the
>   green SWEET SPOT drawn on the meter (cached; none at some angles). Randomness = launch noise `NOISE {speed 1.4%, yaw 0.027 rad}` +
>   the student's timing. Calibrated (mc.js): average timing ≈ 67% front / 39% middle / 22% back. Change R, NOISE or METER.period → re-run mc.js.
> * **Cost to play (design decision):** the student OWNS the stall. Queue length falls as the price rises: `queueFor(p) = round(28 × (1 − p/50))`,
>   so charging $50 is not the answer; best expected price sits halfway between break-even and the prize. **Customers throw "about as well
>   as you"** (`customerModel`): the student's median angle + power ~ N(sweet-spot centre, σ) with σ = median |miss| / 0.6745 clamped
>   1.6–7. The median makes deliberate bad practice throws useless (sandbagging 0/10 from the front still gives ~33% customers). mc2.js:
>   customer rate tracks the player's own rate within a few points at every spot.
> * **CHOOSE YOUR CHARACTER (2026-11-28): the 21 Adventure characters, with a throw made in code.** The game loads the glbs straight from
>   `game-platforms/mills-maths-adventure/models/characters/<id>.glb` (relative `../../../../../`; nothing copied — **do not rename or
>   remove those files** without updating `CHARS` in game.js). All 21 share one Meshy 24-bone skeleton with the same bone names, but none
>   has a throwing clip, so no clip is played at all: `poseActor()` AIMS RightArm and RightForeArm (world-space, `aimBone`) at four key
>   directions — hold, wind up, release, follow through (`POSE`) — and leans the lowest spine bone; everything else stays in the bind
>   (A-) pose. One scalar `armX` (3.7 wind · 3.3 hold · 2.786 release · 1.7 follow) drives both the Adventure models and the block-kid
>   fallback. The ball rides the hand and is eased onto the exact physics release point during the swing, so every character throws
>   identically. Size: `clamp(1.05/shoulder, 1.25/h, 1.5/h)`. `Fig` = a figure that shows the block kid until its model loads (or if it
>   fails). Stall customers = 4 random other characters (`stallPool`, preloaded on the price panel), cloned with SkeletonUtils; queue shows 9.
>   Vendored beside index.html (three r170, imports patched to `./three.module.min.js?v=954c1c22` — the SAME URL as game.js or three loads
>   twice): GLTFLoader.js, BufferGeometryUtils.js, SkeletonUtils.js, meshopt_decoder.module.js (the glbs are meshopt + webp). Picker
>   thumbnails = one sprite `chars.webp` (7 × 3, order = `CHARS`), rendered by `tools/bin-toss-student-interactive/thumbs.html`; a new
>   character needs a `CHARS` row and a re-rendered sprite. Saved as `S.char`.
>   Winners celebrate (Jeff 2026-11-28): `poseCheer()` aims BOTH arms up and the figure hops for ~1 s (`cheerT`), in practice and for stall customers. Staff stay in the picker (Jeff's call).
> * Missed balls stay on the floor and each throw's arc stays in the air (green in, red out) until the next batch. Sound = WebAudio synth, toggle.
> * Verified: 29 Playwright checks (keys, real drag, lock/unlock, meter, 10 throws, reload keeps data, price, queue, skip, a full animated day,
>   money adds up, reset), screenshots at 1366×768 and 390×780. Not done: saving results to the Student Platform, AR/FA, a hide-the-sweet-spot hard mode.
>
> **NEW (2026-11-27): BIN TOSS — PRINTABLE STUDENT WORKSHEET (PDF).** `resources/stage-4/probability/bin-toss-worksheet.pdf`
> (7 A4 pages: A predict on a likelihood line · B record 30 throws, relative frequency as fraction/decimal/%, P(in) + P(out) = 1,
> running relative frequency table + graph grid · C set a price (worked example 6/20, $20 → $500; break-even = P(in) × $50) ·
> D play for money + spot the mistake (Jordan's $15-for-$20 slip, from Jeff's old Day 2 sheet) · E extension (complementary,
> three distances, biggest prize, "exactly 30", hook-a-duck) + reflect · p7 teacher notes and answers). Listed in
> resourcesManifest.js under MA4-PRO-C-01 and linked from the tool's Tools menu, which now holds ONLY that worksheet plus greyed
> Lesson plan / Student Quiz (Jeff 2026-11-27: the related-interactive links were removed). The tool also lost its Set up step
> (7 steps now) and money rounds put the profit graph first and largest in the Graph tab. The PDF was rendered from HTML with
> Chromium (Inter). Source: `tools/pdf-worksheets/bin-toss/` (`build.py` + `ws.css` → `render.py`, Playwright; needs `logo.png` =
> a copy of `icons/icon-192.png` beside it). Re-render and copy the PDF over after any edit.
>
> **NEW (2026-11-28, late night): EARLY STAGE 1 (KINDERGARTEN) — SYLLABUS, 16 QUIZZES AND 16 WORKSHEET CREATORS. THE PLATFORM IS K–10.**
> * **ONE SOURCE FOR QUIZ AND PAPER: `online-quizzes/early-stage-1/topic-quiz/k.js`** (no Revision Generator bank exists for
>   Kindergarten). It holds every question type as `T(outcome, statement id, type id, label, gen)` in the shared engine's question
>   format, its own inline-SVG picture kit (icons in a 40 × 40 box; only ten-frames, dice and clocks use an engine), and the
>   pencil-and-paper types `PT(…)` (draw, colour: 16 of them) that are included ONLY when a worksheet page loads the bank
>   (`ON_PAPER` = `window.WSF` exists). 98 quiz types + 16 paper types. `kBank(code)` → the bank; `banks/<slug>.js` per outcome;
>   shells `online-quizzes/early-stage-1/<strand>/<slug>.html` (built by the session's build_k.py from Stage 4's area.html).
>   toolIds `es1-<slug>-quiz`, tool names `es1-<slug>-student-quiz`. Slugs: counting, numbers-to-20, adding-taking-away,
>   parts-of-numbers, patterns, sharing-equal-groups (number); position, length, half-a-length, 2d-shapes, area, 3d-objects,
>   volume, mass, time (measurement-space); data (statistics-probability).
> * **Design for five- and six-year-olds (most cannot read):** one short sentence per question, read aloud by itself
>   (`autoRead`) with the choices; nothing typed except a number on the number pad (answers never above 20); picture choices
>   where possible (`speakOptions` gives each a spoken name — a COUNTING picture is spoken as "this box" and a numeral to find as
>   "this number", so the read-aloud never gives the answer away); a picture in almost every question; one level
>   ("Kindergarten", key `k`); 8 questions by default; second go; stars. Bank flags reuse Stage 1's (`young`, `year12`, …) —
>   the engine was NOT changed.
> * **Syllabus data:** `resourcesManifest.js` key **`stage0`** = Early Stage 1 (8 focus areas, 16 outcomes MAE-…),
>   `contentStatements.js` 24 statements with no `part`. Source: NESA's ES1 Record of learning (content) document, Feb 2024, plus
>   **"Recognise number patterns"** under MAE-RWN-01, which that document omits but the syllabus (as quoted in the NSW DoE ES1
>   sample units) lists — check it against the syllabus page if in doubt. The statement → outcome split inside a focus area is
>   Claude's reading, as for Stages 1–3.
> * **"stage0" in code:** Resources by Stage has a sixth tab (first), `#stage-0` / `#early-stage-1` / `#MAE-…` deep links, no
>   Core/Path pills; the teacher portal maps `stage0` → "Early Stage 1" (`buildCatalogue`), sorts it first (`stageNum`) and
>   labels it Kindergarten (`STAGE_YEARS`). Registry `stage: "Early Stage 1"`; 16 `BUILDER_QUIZZES` rows.
> * **Worksheets** `worksheet-creators/early-stage-1/<strand>/<slug>/`: `tools/whole-topic-worksheets/stagek.py` writes
>   `pages/k-*.js` (bank mode: `stmtOf` read from k.js, `css` = very large print — 19px questions, 11 mm answer lines — 6
>   questions by default, one level) and the pages.json entries; `assemble.py` now accepts an absolute `bank` path. test.py
>   compares picture options by their markup (they have no text).
> * Listings: toolLinks "Student quiz" + "Worksheet maker" row per MAE outcome, toolFamilies quiz and worksheet bands, homepage
>   "Early Stage 1 — whole topic" grids (Online Quizzes pill 162, Worksheet Creator pill 164).
> * Verified: every quiz type played at 1366 and 390 (accepted, picture drawn, no sideways scroll), every type viewed, test.py on
>   all 16 worksheets, teacher builder + a task link for all 16, Resources by Stage (6 tabs, 24 statements, 16 + 16 bands, deep
>   links). Not done: Early Stage 1 in the Revision Generator; access content points.
>
> **NEW (2026-11-28, night): STAGE 1 AND STAGE 2 WHOLE-TOPIC WORKSHEET CREATORS — 36 OUTCOMES, LARGE PRINT.**
> `worksheet-creators/stage-1/<strand>/<slug>/` (16) and `worksheet-creators/stage-2/<strand>/<slug>/` (20), same slugs as the
> whole-topic quizzes, on worksheet frame v2 (the frame itself was NOT changed, so no other page was re-assembled).
> * **Built by `tools/whole-topic-worksheets/stage12.py`** (writes `pages/s1-*.js`, `pages/s2-*.js` and the `pages.json` entries),
>   then `assemble.py <root> <slugs>`. `OUT` maps every statement of every MA1/MA2 outcome to Revision Generator Stage 1/2 bank
>   types (`bank:id` borrows from another bank, `stage-2/…:id` from another stage, `paper:id` = a pencil-and-paper type in `PAPER`:
>   MA2-RN-01 times-as-large, MA2-AR-01 money-values, MA2-CHAN-01 previous-events). The script refuses an outcome whose statement
>   list differs from contentStatements.js.
> * **Levels are the syllabus parts, decided by the STATEMENT** (not the bank's a/b file): a type under a Part A statement is in
>   both papers, under a Part B statement only in "Parts A and B". MA2-RN-02 has only Part B. English only (`noLanguage`).
> * **Age settings (page-level, via `CFG.css` + a `Y()` wrapper in each page file):** Stage 1 question text 17px bold, options 16px,
>   answer lines 9 mm tall, pictures ×1.4, 8 questions by default; Stage 2 15px, lines 7.4 mm, pictures ×1.22, 10 questions.
>   Change `YOUNG_CSS`, `PIC`, `COUNT` in stage12.py, then re-run it and assemble.
> * Listings (`wire12.py <dir>`, idempotent): a "Worksheet maker" row after each MA1/MA2 quiz row in toolLinks.js, 36
>   `MMT_WHOLE_TOPIC_WORKSHEETS` lines (blue band on Resources by Stage), homepage "Stage 1 — whole topic" and "Stage 2 — whole
>   topic" worksheet grids before Stage 3's (Worksheet pill 112 → 148). `toolLinks.js?v=` / `toolFamilies.js?v=` bumped in
>   resources/index.html and the teacher portal.
> * Verified: `test.py` on all 36 (coverage of every statement at the right level, every type × 30, 8 papers each: nothing past
>   a page or card, key = worksheet, no answers on student pages, no missing pictures), PDFs viewed, Resources by Stage shows 16 + 20
>   worksheet bands.
>
> **NEW (2026-11-28, evening): THE PLATFORM NOW RUNS STAGE 1 TO STAGE 5 — STAGES 1 AND 2 ON RESOURCES BY STAGE + STAGE 1 WHOLE-TOPIC QUIZZES.**
> * **Syllabus data (NESA, not paraphrase).** Outcome codes/statements from the NESA outcomes page; content statements word for
>   word from NESA's *Record of learning and achievement using syllabus content* for Stage 1 and Stage 2 (Feb 2024) — the same
>   source as Stages 3–5. `resourcesManifest.js` gained `stage1` (9 topics, 16 outcomes) and `stage2` (10 topics, 20 outcomes),
>   each A/B focus-area pair collated into one topic as in Stage 3; `contentStatements.js` gained 57 + 63 statements with
>   `part` A/B and NESA's sub-heading as `group`. A statement is filed under the outcome it serves (Position → GM-01, Length →
>   GM-02, …); two Data statements that name both outcomes' work are listed under BOTH Data outcomes. Stage 1 has no fractions
>   outcome: halves, quarters and eighths are MA1-GM-03.
> * **Resources by Stage** (`resources/index.html`): five tabs (Stage 1 … Stage 5; `STAGES`, deep links `#stage1`,
>   `#MA2-MR-01/area-model`), Core/Path pills hidden for Stages 1–3, tabs wrap under 980px. `toolLinks.js` has a "Student quiz"
>   row for every MA1/MA2 outcome (`ideas` = all its statements) and **cross-lists existing tools DOWN to Stage 2** with their
>   own ideas: ×10 place value family and the Nasty Game (MA2-RN-01), Addition by Compensation and Constant Difference
>   (MA2-AR-01), Times Table Chart, its poster, the Area Model family and Closest to 100 (MA2-MR-01), Fraction Bar + Number
>   Line (MA2-PF-01). `toolFamilies.js` lists the 36 new whole-topic quizzes. The teacher's task picker now files Stage 1 and 2
>   quizzes under their syllabus topics (the registry `topicName` fallback is no longer reached, but left in).
> * **Stage 1 quizzes: 16 outcomes**, `online-quizzes/stage-1/<strand>/<slug>.html`, questions from
>   `online-quizzes/stage-1/topic-quiz/s1.js` + `s1-map.js` (BUILT from the RG Stage 1 banks' outcome tags; three capacity
>   types tagged 3DS-01 by the bank are moved to 3DS-02). toolIds `s1-<slug>-quiz`. Levels Part A (usually Year 1) /
>   Parts A and B (Year 2). 181 on-screen types, 3 paper-only (colour/draw). s1.js is ASSEMBLED like s2.js (same shared
>   young-reader helpers; Stage 1 specs + `natural()` option order A–D / Yes–No).
> * **Design for 6–8-year-olds (engine flags, all off for other stages):** `autoRead` — each new question is read out by
>   itself (switch "Auto read: on/off", remembered in `mmtq-autoread`); `numPad` — big 0–9 pad under every whole-number box,
>   device keyboard kept away on touch screens (`inputmode="none"`), in a multi-box question the pad types into the box that
>   was tapped; `stars` — a ★ per first-go correct answer instead of "n correct"; plus Stage 2's `secondTry`, chosen word
>   answers and larger type (`body.year12`). Anything the bank offers choices for and asks as "Which / Is / Can / About how…"
>   is chosen, even when the answer is a number.
> * Verified: Node harness for Stage 1 (every type × 30: answer accepted, wrong answer rejected, ≤ 25 words and ≤ 14 a
>   sentence), every type of all 16 quizzes played at 1366 and 390, the number pad / auto read / stars checks, Resources by
>   Stage (5 tabs, counts, 120 statements, 36 quiz bands, deep link, search, 390), the teacher builder for all 36 Stage 1–2
>   quizzes placed under their syllabus topics, and Stage 3/4/5 regressions.
> * Not done: Early Stage 1; worksheets for Stages 1–2; Arabic/Farsi.
>
> **NEW (2026-11-28, latest): STAGE 2 WHOLE-TOPIC QUIZZES — ALL 20 OUTCOMES (YEARS 3–4), SETTABLE FROM THE TEACHER PLATFORM.**
> `online-quizzes/stage-2/<number|measurement-space|statistics-probability>/<slug>.html` (thin shells on the shared engine
> `online-quizzes/stage-4/topic-quiz/`), questions made in `online-quizzes/stage-2/topic-quiz/s2.js` + `s2-map.js` from the
> Revision Generator's Stage 2 banks (`question-banks/stage-2/*`); each `banks/<slug>.js` imports only its own RG bank(s) with
> `?v=` (Stage 5 pattern). toolIds `s2-<slug>-quiz`, tool `s2-<slug>-student-quiz`, masteryTopic `s2-<slug>`.
> * **Outcome = the tag each RG question carries** (`s2-map.js` is BUILT from the banks: rows `[bank, type, part]`). Levels are
>   the syllabus parts: **Part A** (usually Year 3) / **Parts A and B** (Year 4); RN-02 Decimals, 2DS-02 and 3DS-02 are Part B
>   only. 220 on-screen types; 12 are paper-only (`paper()`: draw/shade/describe tasks); 3 quiz-only types (`NATIVE`: choose a
>   survey question, plan a column graph, × ÷ fact families).
> * **Design rules for 8–10-year-olds (keep them):** (1) every question has **Read aloud**, and for young banks it reads the
>   choices too (`speakAll`; `q.speakOptions` for symbols); (2) **a word is never typed** — word answers are chosen from the
>   bank's OWN wrong answers (`mcBank`, never from other questions), only numerals, times and simple fractions are typed;
>   (3) options are stripped of their reasons (`trimOpt`: "Regular — all sides…" → "Regular"), the reason goes in the feedback;
>   (4) answers in parts use labelled boxes (`multi`: Groups / In each group / Altogether; Yes/No pairs); (5) a chosen question
>   never says "Write/List" (`REWORD`), hard words are swapped (`EASY`), "Why?/Explain." sentences dropped (`DROP2`);
>   (6) **second go** (`bank.secondTry`): a wrong first answer gets one more try with a hint, the tried option struck out;
>   only a first-go answer scores (`rec.fixed` = right on the second go, saved as not correct); not for Yes/No or 2-option
>   questions; (7) default 10 questions (`bank.defaultCount`), bigger type and tap targets (`body.young`).
>   Engine additions are all gated on `bank.young` / `bank.secondTry` / `bank.defaultCount`, so Stages 3–5 are unchanged.
> * **s2.js is ASSEMBLED** (session scratch: head + s3.js's generic machinery copied + specs + tail). Fix a bug in s3.js's
>   `auto`/`mc`/`numAns`… → port it. ~75 `spec()` entries turn paper wording into screen questions.
> * Stage 2 was added to the syllabus files and Resources by Stage later the same day (see the entry above); the registry
>   field **`topicName`** is only a fallback for a quiz with no toolLinks row. `BUILDER_QUIZZES` has the 20 rows. Homepage:
>   "Stage 2 — whole topic" grid.
> * Verified: Node harness (every type × 30–40: canonical answer accepted, a wrong answer rejected, no dead type, no constant
>   answer, no chosen question saying "write", reading-load lint ≤ 34 words / ≤ 22 a sentence apart from lists), Playwright:
>   every type of all 20 quizzes played at 1366 and 390 (0 fails), second-go rules (24 checks), save payload (fixed answers do
>   not score, no typed answers), the Teacher Platform's own `obDescribe`/`obGenerate` driving all 20 builders, a task link, and
>   Stage 3/4/5 regressions.
> * Not done: Arabic/Farsi, a fluent check of the
>   device voices (the Web Speech voice is the device's own).
>
> **NEW (2026-11-28, last): STAGE 5 WHOLE-TOPIC QUIZZES — ALL 41 OUTCOMES (CORE AND PATH), SETTABLE FROM THE TEACHER PLATFORM.**
> `online-quizzes/stage-5/<number|algebra|ratios-rates|measurement-space|statistics-probability>/<slug>.html` (same slugs as the
> Stage 5 whole-topic worksheets, e.g. `algebra/equations-c.html`, `measurement-space/trigonometry-b.html`). Levels **Basic / Expected**
> (`?level=basic|expected`). 529 question types. Shells are the Stage 4 `area.html` template pointed at the SHARED engine
> (`../../stage-4/topic-quiz/core.js`, `algebra.js`, `start-screen.js`, `engine.js`) plus the Revision Generator engines the outcome draws with.
> * **Where the questions come from:** `online-quizzes/stage-5/topic-quiz/s5.js` turns the Revision Generator's Stage 5 banks
>   (`question-banks/stage-5/*`) into quiz questions; `s5-map.js` (BUILT from `tools/whole-topic-worksheets/stage5.py` `OUT`, do not edit) is the
>   same type → content statement → level map the worksheets use (B = Basic and Expected, E = Expected only, B0 = Basic only).
>   `banks/<slug>.js` = imports of that outcome's own RG bank(s) with `?v=` + `MMTQ.run(stage5Bank(code, mods, {related}))`.
>   `convert()` reads a bank answer into the right answer mode (bank choices → one random subpart → Yes/No → options named in the prompt
>   → a typed read → the bank's `mcDistractors` → sibling answers). **82 `spec()` entries** near the end of s5.js handle the types where that
>   asked the wrong thing (a sketch becomes "click the point", a proof becomes "which congruence test?", "explain" becomes a choice,
>   two-answer questions become two boxes). `paper()` = left to the worksheets: `triangle-proof`, `parallelogram-proof`, `draw-box-plot`,
>   `plan-inquiry`. Every content statement still has a type at both levels (checked).
> * **Networks draws its own graphs** (`randGraph()`: a random connected planar graph through the network engine): degrees, edges, faces
>   (Euler), walk / trail / path / cycle of a named route, Eulerian trail / circuit / neither. The bank has only a few fixed pictures.
> * **NEW ANSWER MODES — `online-quizzes/stage-4/topic-quiz/algebra.js`** (plain script after core.js; Stage 5 shells only):
>   `expr` (q.expr; form expand | factor | simplify | any; flags posIndex, noFraction, ratDenom, noRoot, power/base, entire, surd, sci, approx),
>   `eqn` (q.eqn; subject / "general" form), `set` (every solution, ± allowed, tol), `ineq`, `multi` (q.fields[{name, q}] — a box or a
>   two-button choice per part; right only when every part is right). Typed algebra is PARSED and compared by value at sample points, then
>   checked for FORM: equal but not expanded / factorised / simplified / positive indices / simplest surd is a **nudge**, never a wrong answer.
>   Typing: `^` for an index, `/` for a fraction, `√` key or sqrt( ); "1/2x" = ½x. Under the box "READS AS" shows the typing set out as maths
>   (`C.preview`; fractions stacked, radicals DRAWN as an SVG tick + bar). Engine: `multiUI()`, `keyBar()`, `DEFAULT_KEYS`. A very small number
>   (7.2 × 10⁻⁷ as a basic numeral) is marked to its own size (algebra.js wraps `CHECK.num`; core.js is unchanged).
> * **Marking stays as before:** first check scores, a nudge never uses the attempt, no typed answer is saved. Payload tool
>   `s5-<slug>-student-quiz`, toolId `s5-<slug>-quiz`, masteryTopic `s5-<slug>`, types[] in the object shape + `level:basic|expected`.
> * **Wiring:** 41 registry entries (stage "Stage 5"), 41 `BUILDER_QUIZZES` rows with `builderUrl` (teacher portal), a "Student quiz" row
>   first in every MA5 outcome in toolLinks.js (with `ideas`), 41 `MMT_WHOLE_TOPIC_QUIZZES` lines (yellow band on Resources by Stage),
>   a "Stage 5 — whole topic" homepage grid that replaced the "coming soon" note (Online Quizzes pill 69 → 110).
> * **Fixed in the Revision Generator on the way:** indices-a `check-the-working` could print a "mistake" that was true
>   ((a²)² = a⁴, b² × b² = b⁴ when both indices were 2) and its reason said "the x" for any pronumeral.
> * **Verified:** Node harness (every type × 14: own canonical answer accepted by its own checker, no markup leaks, MC options distinct;
>   7,651 deliberately wrong answers all rejected bar two that are equal anyway; conversion rate per type; no type with a constant answer);
>   Playwright: every type of all 41 quizzes played in the browser (1,586 questions: accepted, diagrams drawn, "reads as" preview, no
>   errors, no sideways scroll), 390 px screenshots, save payload + assignment link, the Teacher Platform's own `buildCatalogue` /
>   `obDescribe` / `obGenerate` driving all 41 builders, Resources by Stage band, homepage cards; Stage 3 and Stage 4 suites re-run.
> * **To rebuild:** the build scripts lived in the session scratch (not in the repo): banks + shells are generated from the template, then
>   every `?v=` is re-stamped. Change s5.js → bump it in the 41 bank files → bump each bank in its shell. Change engine.js / engine.css /
>   algebra.js → bump in the Stage 3, 4 and 5 shells that load them.
> * Not done: Arabic / Farsi; multi-select questions (the bank's "which of these are irrational?" is asked as "how many?").
>
> **NEW (2026-11-28, latest): STAGE 3 WHOLE-TOPIC QUIZZES — ALL 21 OUTCOMES, SETTABLE FROM THE TEACHER PLATFORM.**
> `online-quizzes/stage-3/<number|measurement-space|statistics-probability>/<slug>.html` (same slugs as the Stage 3 whole-topic
> worksheets: whole-numbers-integers, decimals, percentages, additive-relations, multiplying-dividing, number-sentences-patterns,
> fractions, fractions-of-quantities, position, length, angles, 2d-shapes, area-rectangles, area-triangles-composite, 3d-objects,
> volume-capacity, mass, time, data-collecting-displaying, data-interpreting, chance). They run on the SAME engine as the Stage 4
> whole-topic quizzes (`online-quizzes/stage-4/topic-quiz/` core.js, engine.js, start screen, builder, marking, save) — the shells load
> it from `../../stage-4/topic-quiz/`.
> * **The questions:** `online-quizzes/stage-3/topic-quiz/s3.js` (ES module) turns the Revision Generator's Stage 3 banks
>   (`assessment/exam-builder/question-banks/stage-3/*`, + Stage 4 `angles` vertically-opposite) into ONE-question, ONE-answer quiz
>   items. `banks/<slug>.js` is two lines: `MMTQ.run(stage3Bank("MA3-…", {related}))`. Its `OUTCOMES` table is the worksheets' map
>   (`tools/whole-topic-worksheets/stage3.py`): `[bank, type, part, statement]` per type — keep the two in step.
>   - `auto()` reads the RG answer string: number + unit (unit printed after the box, $ before it), fraction token, h:mm (am/pm),
>     "x h y min", "(a, b)", or words → multiple choice from `mcDistractors` or sibling answers (`pool()`, 90 samples cached).
>   - `SPEC[bank][type]` where that is not enough: reword the prompt (open number lines ask "53 − 35 = ?"), pick one sub-part
>     (faces/edges/vertices), MC from the prompt's own options (choose a unit), ORDER items (`mode:"order"`), click a NUMBER LINE
>     (`mode:"nline"`; integers between ticks snap to 1 with ±1 tolerance), plot on a grid, `pair` (3 × 8), `rem` (17 r 1),
>     `text` (grid reference). A spec returning null = try another question.
>   - `PAPER_ONLY`: types that only work on paper (draw, construct, multi-part) are left to the worksheets. `NATIVE` quiz-only types
>     fill their statements: `mr-word-problems` (MR-01 B), `gm-points-and-squares` (GM-01 A), `gm-order-lengths` (GM-02 B).
>     **Every content statement of every outcome is asked**, and the Part A level covers every Part A statement (checked).
>   - **Levels are the syllabus parts**, keys `a` / `ab` / `b`, names "Part A" / "Parts A and B" / "Part B". An outcome with only one
>     part gets one level (Decimals, Area of Rectangles, Collecting Data = Part A; Percentages, Number Sentences, Fractions of
>     Quantities, Composite Area = Part B). `bank.readAloud:true` = a Read aloud button on every question (en-AU voice, fractions as words).
>   - Diagrams are the RG engines (the shell loads the ones its outcome uses, `?v=`), drawn at `DSCALE[engine]`.
> * **Engine additions (all Stage 4 pages re-versioned; their suites re-run clean):** levels come from `bank.levels` (any keys);
>   types may carry `levels:[…]`; modes `order`, `nline` (with `snap`/`tol`), `time`, `dur`, `pair`, `rem`, `text` (core.js has their
>   checkers, `clean()` reads ½ ¼ ¾…); read aloud; diagram captions under the picture; a **wide layout** (`.wideDiag`): a long, flat
>   picture (aspect > 2.6, a number line, a bar model, a time line) goes ACROSS the card between the question and the answer box — this
>   also applies to Stage 4 (ratio bars, letter tiles, divided bars). Start screen: one level → one wide card.
> * **RG fix:** mass-time `time-units` printed "4 weeks and 3 3 days" (plural() already adds the number).
> * **Wiring:** 21 registry entries `s3-<slug>-quiz` (writes `tool: "s3-<slug>-student-quiz"`, masteryTopic `s3-…`, stage "Stage 3");
>   21 `BUILDER_QUIZZES` rows with `builderUrl` (`?builder=1`); `customDetail` names levels via `LEVEL_LABEL`; toolLinks: a
>   "Student quiz" row FIRST under each MA3 outcome, tagged "whole topic", `ideas` = every statement; `MMT_WHOLE_TOPIC_QUIZZES`
>   Stage 3 block (yellow band on Resources by Stage); homepage "Stage 3 — whole topic" quiz subhead with 21 cards (pill 48 → 69).
>   Student portal + quizInsights: `LEVEL_ORDER` gained part a / part b / parts a and b, and `levelKeyOf` maps a/ab/b to those
>   (`LEVEL_ALIAS`) so a task link's `?level=a` matches a record saved as "Part A". `?v=` chain bumped: registry → resultUtils →
>   quizInsights → analytics → teacher/student; toolLinks + toolFamilies in resources/index.html and the teacher portal.
> * **Verified:** Node harness (every type × 40: own answer accepted by its own checker, a wrong one refused, MC options distinct with
>   one right, no undefined/NaN/leftover tokens; 0 fails); Playwright played every type of every level of all 21 quizzes through the
>   real UI (typing, clicking choices, ordering tiles, clicking the number line), every diagram drawn, no sideways scroll; the save
>   payload (tool, level "Part A", levelKey, types[] with labels, `assignmentId`, no typed answers); an assignment link; the Teacher
>   Platform's OWN `buildCatalogue` (all 21 filed under their Stage 3 topic as overview cards) and `obDescribe`/`obGenerate` driving
>   every builder at every level (links match the choices). Stage 4: t.mjs 65 checks, sweep 9,540 questions, 0 fails.
> * **Not done:** Arabic/Farsi (Stage 3 has no translation tables); `s3.js` imports the RG banks unversioned (a bank change reaches a
>   returning browser one visit late).
>
> **NEW (2026-11-28): ALL 16 STAGE 4 WHOLE-TOPIC QUIZZES OPEN ON ONE START SCREEN (shared component).**
> Replaces the "Choose your level" pop-up + "question types" pop-up (and, on the older five, the TEACHER BUILDER that
> students used to land on). One page: eyebrow (Stage · Whole-topic quiz · outcome), title, 1 Level (two radio cards with
> a blurb, arrow keys switch), 2 Question types (toggle tiles in the level's colour, "n of m chosen", Select/Clear all,
> plus an Options row of switches if the quiz has any — Angle Relationships' diagram options), sticky footer 3 Questions
> (5 · 10 · 15 · 20 · 30, filtered to the quiz's own min/max — Integers starts at 10) + a live note + Start quiz.
> * **THE COMPONENT:** `online-quizzes/stage-4/topic-quiz/start-screen.js` (`MMTStartScreen.create({before, prefsId,
>   eyebrow, title, levels:()=>[{key,name,alt,sub,types:[{id,html}],options}], counts, defaultCount, onStart, onResume})`
>   → `show({inQuiz, level})`, `hide()`, `repaint()`) + `start-screen.css` (self-contained `--st-*` colours; resets use
>   `:where(.start)` so they never outrank the component's own classes — a plain `.start button{font:inherit}` did and
>   flattened every weight). Choices remembered per quiz in `localStorage mmt.topicQuiz.v1` (`{[prefsId]:{level, count,
>   off:{level:[ids]}, opt}}` — UNticked types are stored, so a type added later starts ticked). Change it once, all 16 change.
> * **The 11 shared-engine quizzes:** engine.js `startScreen()/showStart()/hideStart()` hand it the bank. Shells load
>   `start-screen.css` after engine.css and `start-screen.js` before engine.js (the old `#levelModal/#typesModal` markup is
>   gone). Topbar "Change level" opens it over a quiz in progress with "← Back to my quiz"; the certificate's "Change level"
>   opens it fresh. Enter does nothing on it.
> * **The older five (Integers, FDP, Algebraic Techniques, Equations, Angle Relationships):** keep their own engines.
>   `topic-quiz/legacy-start.js` (head, `defer`, `data-id/-title/-outcome/-basic/-expected` = the blurbs) DRIVES THEIR OWN
>   MENUS: at load it presses `.startPill[data-level]` and reads `#typesGrid` checkboxes (`value` or `data-id`) and any other
>   id'd checkbox in `#typeOverlay` (an option, skipped if its wrapper has inline `display:none` for that level), once PER
>   LANGUAGE in `#startLanguageSelect`, so a language switch never touches a quiz in progress; Start = press the pill, set the
>   ticks / options / `#countInp`, press `#beginBtn`. Their `#levelOverlay/#typeOverlay` are hidden by CSS; a
>   MutationObserver turns any attempt to open them (Back, "Back to level menu", reset) into the start screen. Reading the
>   menus closes other overlays in FDP (its `openOverlay` closes all), so `scanAll()` puts back whatever was open (the sign-in).
>   It adds its own "Change level" (`.stTopBtn`) to the legacy top bar (opens over the quiz, with Back to my quiz).
> * **URL MODES OF THE OLDER FIVE CHANGED (same as the 11 now):** plain URL = STUDENT quiz: their own sign-in box
>   (code or skip) → start screen → results save when signed in (assignmentMode false, assignmentId ''); `?builder=1` = the
>   teacher link builder (was the plain URL); `?assignment=1…` task links unchanged. Per file: Integers `builderMode` in the
>   Firebase module + boot; Algebraic `builderMode` + `openMenu()`; Equations `builderMode`, `startAssignmentQuiz` only on
>   task links, and its save was task-link-only — now any signed-in run saves, one save per run (`achievementSavedForRun ===
>   state.questions`); Angle + FDP clear their saved access session on the plain URL (a shared computer never signs in as the
>   last student) and FDP's Back/Menu/Reset open the menu instead of the builder. Teacher Platform `BUILDER_QUIZZES` rows for
>   the five now carry `builderUrl:"…?builder=1"` (the hidden-frame builder and the pop-up builder both use it), which also
>   fixes old "whole quiz" tasks that stored the plain URL and opened the builder for students. Their Cloudflare tag was the
>   old `defer` form; now the exact `type='module'` line.
> * Verified (Playwright): 11 engine quizzes (start, prefs, resume, cert → start, assignment, builder, fits 1366×768, Start
>   on screen 1280×720 → 390, a 9,540-question sweep with no undefined/NaN/missing diagram); the older five — sign-in shown on
>   the plain URL and never the builder, start screen, level switch, untick a type, count 20 → "Question 1/20" at Expected,
>   Change level + Back to my quiz, Back → start screen, level remembered, Farsi labels, `?builder=1` builder + a generated
>   link without builder=1, that task link starting straight in; a stubbed-Firestore save from the plain URL (Equations,
>   Integers) with assignmentMode false / assignmentId ''.
>
> **NEW (2026-11-28): STAGE 5 WHOLE-TOPIC WORKSHEET CREATORS — ALL 41 OUTCOMES, CORE AND PATH.**
> `worksheet-creators/stage-5/<number|algebra|ratios-rates|measurement-space|statistics-probability>/<focus-area>/`
> (e.g. `algebra/equations-c/`, `measurement-space/trigonometry-b/`), one page per outcome, on frame v2. Built by
> `tools/whole-topic-worksheets/stage5.py` (writes `pages/s5-*.js` + the `pages.json` entries), then `assemble.py`.
> * **Types are the Revision Generator's Stage 5 banks** (`question-banks/stage-5/*`), all 528 mapped, each to ONE
>   content statement of its outcome, in syllabus order. The spec in `stage5.py` `OUT` is the place to change it:
>   plain id = Basic and Expected, `+id` = Expected only, `-id` = Basic only, `bank:id` borrows from another bank
>   (Linear C takes A's midpoint/distance types; Geometrical Figures B takes A's similar areas/volumes). The script
>   refuses a page that leaves one of its own bank's types unmapped or a statement with no type.
> * **Levels are Basic / Expected** (as Stage 4): Basic = the first steps of each content statement, Expected = the
>   whole outcome. Each page says Core or Path in its subtitle. English only (the banks' `translations` are generic).
> * Listings: a "Worksheet maker" row at the top of every MA5 outcome in `toolLinks.js` (32 outcome keys were new),
>   `MMT_WHOLE_TOPIC_WORKSHEETS` lines (Stage 5 block after Stage 4) so Resources by Stage shows the blue band, and a
>   "Stage 5 — whole topic" homepage grid that replaced the "coming soon" note (Worksheet pill 71 → 112).
>   `tools/whole-topic-worksheets/wire5.py <dir>` does all three and is idempotent.
> * **Frame / adapter changes (every whole-topic page was re-assembled):**
>   - `rg-adapter.js`: a bank's `space: "none"` with a table, picture or `matching` → no answer box (answered on the
>     page) and the KEY now prints that answer as "Answer: …" (`answerLine`); a picture in the stem AND one in a part
>     (container filling) → `diagram.list`, drawn side by side; "draw/sketch" with nothing to draw on → a 46 mm box;
>     "Prove / Show that" → working space; `matching` → two columns of boxes with dots for the lines; simple
>     "Factorise/Expand/Simplify/Evaluate/Solve <maths>." prompts put the maths in a span so like questions share a
>     drill card ("Factorise fully:" a–d). Number planes are drawn at one size (`fitMM` 60, `minCapMM` 66; A–D option
>     sets 76) and graphs to read from (financial, scatter, travel) get room; stem-and-leaf text reads at word size.
>   - `body.html`: `drawDiagram` measures ink WITHOUT clipped shapes (a shaded region is drawn huge and clipped —
>     `getBBox` ignores the clip and shrank the plane into a corner); `diagBox()` measures all of a card's pictures
>     together when choosing side layout; the page fill uses a non-drill type at most once more than the paper
>     already has it (max 3), so a two-type section is not five "Sam factorised…" cards; and after drawing, `fitBody()`
>     checks every page's REAL foot: a page still running past it (a few px of a wrapped line, seen once in 150
>     Indices C papers) first shrinks its working-space box, then is set slightly smaller — never cut off.
> * **Bugs fixed in shared code on the way:** `renderMathText` (question-renderer.js) DROPPED any `[[frac:a:b]]`
>   with a 4+ digit number (the number grouping ran first, the token no longer matched, the clean-up deleted it) —
>   also fixed for the Revision Generator itself. Banks: fractional indices like 100^(−2/2) (indices-c), a zero
>   answer from 2(q − 3) − 2(q − 3) (algebraic-techniques-a), and "factorised" answers that were not fully factorised
>   — x(6x − 3), 3ak(4 + 4a) (algebraic-techniques-b), (2k + 4n)(2k − 4n) (algebraic-techniques-c).
> * **Dot plots to draw now have room** (`statistics-engine.js`, Jeff's feedback): a blank dot plot reserves
>   max(tallest column + 1, 4) rows with faint dotted guides above each tick, and a blank stem-and-leaf plot gets a
>   dotted line under each row's leaves; Stage 3 `construct-dot-plot` passes its data so the height is known. The
>   two Stage 4 whole-topic quiz shells that load the engine had their `?v=` bumped.
> * Verified: per-type sweep (533 types × 8, every diagram drawn, no null/undefined), an independent re-check of
>   1,723 expand/factorise/simplify answers (numeric identity) and 1,127 equation answers (substitution), the RG
>   harnesses (`tools/stage5.mjs` 31,680 questions, `verify.mjs`), `test.py` on all 78 whole-topic pages, and a
>   visual pass over every Stage 5 page (catalogue papers with one of each type). `test.py` now allows a gradient or
>   log that is legitimately "undefined".

> **NEW (2026-11-27, latest): WHOLE-TOPIC WORKSHEETS — THE PAPER REBUILT (frame v2), LENGTH + ALGEBRAIC TECHNIQUES MOVED ONTO IT.**
> Jeff: bring every whole-topic worksheet up to the Counting Strategies creator's quality, with NO wasted space (his examples: the old
> Length paper, 6 big cards a page, and Integers, cards stretched into tall empty boxes). All 37 whole-topic creators (16 Stage 4 + 21
> Stage 3) now share one paper engine; URLs, question types and options are unchanged.
> * **The frame is now in parts:** `tools/whole-topic-worksheets/frame/head.html + controls.css + paper.css + pwa.html + body.html`,
>   joined into `frame/shell.html` by `frame/make_shell.py` (assemble.py runs it first). Edit the parts, never shell.html.
> * **The paper (body.html):** one SECTION per content statement (letter badge + statement), in syllabus order. Short questions with
>   the same instruction and one expression ("Calculate:", "Simplify.", "Write … as a decimal") become ONE card with parts a, b, c, d
>   (`splitPrompt`/`drillable`/`makeCards`; inline "Calculate <maths>." counts). Every card is MEASURED in a probe page: too wide →
>   across the page; a tall narrow diagram → beside the words (`side`); drill parts in 1–3 columns. `makeRows` pairs cards of
>   similar height, or sets a tall card beside two short ones (`stack`), choosing the least wasted height; a lone card goes across.
>   `paginate`: a heading never sits alone; if the next row won't fit, a later row of the same section that fits moves up.
>   Section headings are measured per section (long statements wrap). Numbers are given in reading order after layout.
> * **No wasted space — "Fill the pages" (on by default):** `generate()` also deals a POOL of spare questions (2× the count, every
>   ticked type). `layout()` binary-searches the most spare questions that keep the same number of pages, then greedily adds any
>   other spare that fits and leaves less empty room (no type more than one above the most-asked type), then `fillPages` puts a row of
>   that page's own section into any gap ≥ 16 mm; whatever still remains ≥ 15 mm becomes a ruled "Working space" box. The pill says
>   "24 questions (12 + 12 to fill the pages)". Measurements are cached per draw (`MCACHE`), so this takes ~0.2–0.4 s.
> * **Answers:** inline answer lines (`.ablank`, sized from the answer's length, unit printed after it) at the foot of each card;
>   MC = circle a letter, T/F = circle a word (no box); drawing questions have none; long answers get ruled lines; RG multi-part
>   questions get a line under each part (`q.subq` — NOT `q.parts`, the ratio quiz bank uses that name). **Working space** =
>   "Where a question needs it" (default: a TYPE whose key reasons have ≥ 2 "=", ≥ 3 with a diagram), every question, or none.
>   Working lines and long-answer lines GROW when a card is set beside a taller one (`:has()` rules), so stretch is writing room.
> * **Key** = the same pages in the same order, answers written in green with the reason; a key page that runs longer is drawn
>   smaller with an exact `transform: scale` (≥ 0.8, `.keyScale`) — NOT css zoom, which reflowed text unpredictably — else it runs on.
> * Header: title + "Stage 4 · MA4-INT-C-01 · Basic", Name/Date lines (switch); footer "millsmathstools.au · Topic … Page n of N".
>   Number badges: green = core types, orange = types only on the harder paper. Diagram labels are kept ≥ 9.5 px (stem-and-leaf).
> * **Page hooks:** `CFG.options` (selects/switches in the Options band, read with `WSF.opt(id)`, `regen` = new questions),
>   `CFG.css`, `CFG.intro()` (a line at the top of page 1), question fields `diagram.build()` + `diagram.fit` (a page's own SVG,
>   trimmed to its ink at a fixed scale), `answerHTML`/`loc` as functions of the language, `keyPrompt` (e.g. a filled-in table).
> * **Length** (`pages/length.js`) and **Algebraic Techniques** (`pages/algebraic-techniques.js`) were bespoke; their generators,
>   figures and AR/FA prompt lines were copied from the old pages onto the frame (Length keeps rounding / mix units / equal-side /
>   right-angle options; both gained key reasons; Algebraic Techniques' expressions now come as drill parts). Same URLs, same types.
> * **test.py** now plays 5–9 papers per level (languages, working all/none, fill on/off) and fails on: fewer questions than asked, key
>   ≠ worksheet count, anything past a page or card, answers on student pages, missing diagrams, undefined/NaN printed, or (fill on) a
>   page ending with > 24 mm empty. It also reports cards with a blank over 32 mm. All 37 pass.
>
> **NEW (2026-11-27, later): WHOLE-TOPIC WORKSHEET CREATORS — ONE PER OUTCOME, ON ONE FRAME (Stage 4 and Stage 3; Stage 5 followed on 2026-11-28).**
> Jeff: every outcome gets a whole-topic worksheet creator (Basic + Expected, every content statement), shown on Resources by Stage
> in a LIGHT-BLUE band at the foot of the outcome, above the yellow whole-topic quiz band, and never under a content statement.
> * **Banner:** `resources/toolFamilies.js` `MMT_WHOLE_TOPIC_WORKSHEETS` (url → topic name, all 16 Stage 4). `resources/index.html`
>   `wholeTopicName()` now handles worksheets too (`.whole-quiz.ws`). A new one = a line there + its toolLinks row (`?v=` bumped in
>   resources/index.html and the teacher portal). A toolLinks row tagged "whole topic" also works.
> * **BUILT FILES — edit the parts, then re-assemble:** `tools/whole-topic-worksheets/` = `frame/shell.html` (the shared Length-style
>   frame: topbar, bands, question types GROUPED BY CONTENT STATEMENT, fixed A4 pages in mm that ARE the print, measured packing, spare
>   room shared out as working space, separate answer-key pagination with reasons, EN/AR/FA), `frame/grid.js` (the topic quiz's
>   Cartesian plane, copied), `frame/rg-adapter.js`, `pages/<slug>.js` (each outcome's own types), `pages.json` (outcome, folder or
>   file, bank, engines, subtitle). `python3 assemble.py <repo root> [slug…]` writes each page as one HTML file with every loaded script
>   stamped `?v=`. `test.py <slug>` (Playwright, local server on :8765 from the repo root) = coverage (EXPECTED must cover every
>   statement; Basic may leave out C-level content), every type generated N times (no empty/undefined/NaN, MC sane), 12 papers
>   (2 levels × 3 languages × working on/off) with nothing past a page, no answers on student pages, no missing diagrams.
> * **Where the questions come from:** pages on the new topic-quiz engine load THEIR QUIZ'S BANK (`online-quizzes/stage-4/topic-quiz/
>   banks/*.js`; the frame defines `MMTQ.run` to capture it), so quiz and worksheet ask the same things — change a bank, both change.
>   INT, FRC, EQU, ANG (older quizzes) are ES-module pages using the Revision Generator banks (`question-banks/{integers,fdp,equations,
>   angles}`) through `rg-adapter.js` (prompt via its `renderMathText`, working → key reason). Whole-number/inequality types outside the
>   outcome are left out. Every page adds PAPER-ONLY types (blue "paper" tag): draw distance–time graphs, draw lines/solve by graphing,
>   draw shapes of a given area, draw views of cube stacks, draw column graphs/dot plots/stem-and-leaf/histograms (statistics engine
>   `blank:true` on the paper, filled in the key), factor trees, show why index laws work, sketch triangles/quadrilaterals, irrational
>   numbers, order f/d/%, fraction operations by type, × ÷ integers + the sign pattern, P(A)/P(not A), Pythagoras problems where the
>   student draws the triangle.
> * **Languages:** the frame translates only the OPENING INSTRUCTION, with `translatePrompt` from `assessment/exam-builder/utils/
>   translation.js` (Jeff chose existing translations, nothing new). Maths is swapped for tokens first and put back after; a line is
>   kept only if no English word is left, every maths token survives once and no stray punctuation — otherwise English only. Coverage is
>   partial (RG-based pages translate far more prompts than quiz-bank pages). Page words (Worksheet, Answer key, Name, Date, Answer) are
>   the Length creator's.
> * **Pages (Stage 4):** new `number/indices/`, `ratios-rates/ratios-and-rates/`, `algebra/linear-relationships/`, `measurement-space/
>   {area,volume,properties-of-geometrical-figures}/`, `statistics-probability/{data-classification-visualisation,data-analysis,
>   probability}/`; REBUILT on the frame at the same URLs `number/computation-with-integers/`, `number/fractions-decimals-percentages.html`,
>   `algebra/equations/`, `measurement-space/angle-relationships/`, `measurement-space/pythagoras-theorem/` (its old
>   `pythagoras-engine.html` is now unused). Length and Algebraic Techniques stay bespoke (both cover every statement). Homepage: 9 new
>   Worksheet Creator cards after Pythagoras (pill 41 → 50); the 5 rebuilt cards' text updated.
> * Fixed in the Revision Generator: `equivalent-equations` could print the same option twice (choices now de-duplicated).
> * **STAGE 3 (2026-11-27, all 21 outcomes).** `worksheet-creators/stage-3/<strand>/<slug>/` — number: `whole-numbers-integers`,
>   `decimals`, `percentages`, `additive-relations`, `multiplying-dividing`, `number-sentences-patterns`, `fractions`,
>   `fractions-of-quantities`; measurement-space: `position`, `length`, `angles`, `2d-shapes`, `area-rectangles`,
>   `area-triangles-composite`, `3d-objects`, `volume-capacity`, `mass`, `time`; statistics-probability: `data-collecting-displaying`,
>   `data-interpreting`, `chance`. (`multiplicative-strategies/` and the `.html` creators in stage-3/number are topical, not whole-topic.)
>   * **Generated by `tools/whole-topic-worksheets/stage3.py`** — the ONE place that maps every Revision Generator Stage 3 bank type
>     (`question-banks/stage-3/*`, plus Stage 4 `angles` vertically-opposite for MA3-GM-03) to an outcome, a syllabus PART and a
>     content statement. It writes `pages/s3-*.js` and the `pages.json` entries; then `assemble.py` as usual. Edit stage3.py, not the
>     s3 page files. One paper-only type: order lengths in mixed units (GM-02).
>   * **Levels are the syllabus parts:** `CFG.levelNames` = Part A / Parts A and B (frame keeps the internal ids basic/expected). A
>     level with no types is hidden, so Part B-only outcomes (RN-03, MR-02, RQF-02, 2DS-03) offer one level. Each statement shows a
>     Part A/B badge (assemble passes `part` from contentStatements.js). test.py also fails if the Part A paper misses a Part A statement.
>   * **English only:** translation.js has no Stage 3 phrase tables (almost nothing translated), so `CFG.noLanguage` hides the language
>     choice on Stage 3 pages. Adding Stage 3 tables to translation.js and dropping that flag would bring AR/FA back.
>   * Frame/adapter changes (all pages re-assembled and re-tested): a bank question with ONE diagram in a part shows it with the stem;
>     multi-part questions get one labelled answer line per part (`q.partLabels`) instead of a dashed box; drawing questions
>     (construct-*, draw-hands, draw-transformation, complete-symmetric, plot-point, design-generator) have no answer box; blank
>     statistics axes print larger; a bank table too wide for half a page makes its card span the row (`tableWide`), and the probe now
>     measures against the card's content edge with `minmax(0,1fr)` columns (a table used to widen the probe's column and hide the
>     overflow); table cells break only between words; a page cut short by a tall next row now gives all its room to working space.
>   * Wiring: 21 `MMT_WHOLE_TOPIC_WORKSHEETS` lines, a toolLinks row each (new keys MA3-RN-02, MA3-3DS-01, MA3-DATA-01, MA3-DATA-02),
>     homepage "Stage 3 — whole topic" subhead with 21 cards (Worksheet pill 50 → 71).
> * **Stage 5 (41 outcomes) is done** — `stage5.py`, levels Basic / Expected; see the 2026-11-28 entry above.
>
> **NEW (2026-11-27): ALGEBRAIC TECHNIQUES WORKSHEET CREATOR REBUILT on the Length creator's frame.**
> `worksheet-creators/stage-4/algebra/algebraic-techniques/index.html` (single file) now uses the same shell as
> `worksheet-creators/stage-4/measurement-space/length/`: topbar, bands (The paper · Question types · Options), count pill,
> Deselect all / Generate worksheet / Print / Reset, Length-style A4 pages (Name/Date on the worksheet, page footer, green key boxes).
> * 8 questions a page, 6 with "Working space under each question". Default 16, max 48. Each ticked type is dealt once before random fill.
> * Same 18 question types (9 Basic, 9 Expected). Bilingual convention as Length: chosen language on top, English beneath;
>   numerals Western (word-problem stems switched from Eastern digits). New ar/fa instruction lines still need a native-speaker check.
> * Changing language or working space redraws the SAME paper (`lastPaper`); Length regenerates. Test hook `window.__ALG__`.
> * Fixed: `0x` in like terms, `1x` inside factorised answers, `x/1` in two-pronumeral substitution, hyphen instead of minus in answers,
>   flex `.ansBox.key` swallowing the space after a pronumeral (answer now wrapped in a span), English support line under an RTL prompt
>   showing its full stop first (`dir="ltr"`). Same two RTL/answer-box issues probably exist in the Length creator — not changed.
> * Removed: the `border_page0.png` page border (file still in the folder, now unused), auto-generate on load, the dead quiz code.
>
> **NEW (2026-11-25): COIN FLIP: MULTISTAGE PROBABILITY — Stage 5 teaching tool** at
> `interactive-tools/stage-5/statistics-probability/coin-flip/` (single file, vanilla JS, same MMT shell as Battle Royale; MA5-PRO-C-01).
> * **Second "setting" in the multistage series.** The **Settings menu in both tools is now the scenario chooser** (Battle Royale / Coin Flip
>   links, current one ticked) plus a short Options list. Rounds and Fractions/Percentages were removed from the Battle Royale menu because
>   they are already on the board toolbar. **A new setting = a new sibling folder + one more link in every setting's menu.**
> * **Questions model (2026-11-26).** `QS(n)` builds the questions the class can be asked for n flips (at least one head, at least
>   one tail, all heads, no heads, exactly k heads, more heads than tails, a named order), dropping any two that pick out the same
>   outcomes. ONE question drives the set-up card, the maths checker and the simulate tiles, so they cannot disagree. The set-up
>   screen is just "How many flips?" + a Question dropdown; picking a question opens a "Make your prediction" card with the shared
>   likelihood slider. Step 1 is the coin and the words "Click to flip the coin", nothing else.
> * Steps: **The coin** (one coin, click to flip, nothing recorded — teacher discussion of a single stage) → **Flip** (a small
>   "How many flips?" set-up card: 2/3/4 plus the optional class prediction, then the experiment) → The maths → Simulate.
>   Options: fair or weighted coin (3/5, 3/4), flip speed, class questions. "New experiment" and `R` return to the set-up card.
> * **The coin art is deliberately not the real 50c.** The Coat of Arms (reverse) and the monarch's effigy (obverse) are protected
>   designs, so the faces carry raised lettering instead: HEADS / 50 CENTS / AUSTRALIA and 50 / CENTS / AUSTRALIA on a twelve-sided
>   silver blank with a bevelled rim. Do not trace the real faces or embed photos of the coin.
> * **One tree renderer `treeSVG(o)`** draws the live tree (levels appear as flips land; taken arm green, arm not taken grey, the two arms about
>   to be decided identical) and the worked tree (reveal by flip, outcomes, leaf chances, event paths in green).
> * Coin: stylised twelve-sided 50c drawn in SVG (generic silhouette + HEADS, "50" + TAILS; **no portrait or coat of arms on purpose**).
>   Result is decided first, then the toss runs with the Web Animations API (`flip()`), so there is no CSS-transition reflow bug.
> * Maths step has an event checker (exactly k heads / at least 1) with hints for one-path, one-flip and "k out of n" answers.
> * localStorage `mmt.coinFlip.v1` (settings only). Test hook `window.__CF__`. Not built yet: lesson plan, worksheet, quiz, Firebase.
>
> **NEW (2026-11-24): BATTLE ROYALE: MULTISTAGE PROBABILITY — Stage 5 teaching tool** at
> `interactive-tools/stage-5/statistics-probability/battle-royale/index.html` (single file, unit-circle shell, no Firebase),
> filed ONLY under **MA5-PRO-C-01** (ideas multistage, multistage-problems, simulations; Jeff 2026-11-24: Stage 5 only).
> Homepage Interactive card (after Venn), toolLinks row (`toolLinks.js?v=14b36076` in resources + teacher portal). Tools menu:
> link to the Probability Spinner Simulator; Lesson plan / Worksheet / Quiz greyed. localStorage `mmt.battleRoyale.v1`
> (settings only); test surface `window.__BR__`. Project doc `claude/battle-royale-design-notes.md`.
> * **Model:** one fighter follows a fixed path of named opponents; the chance belongs to the MATCH (opponent = complement); rounds are
>   independent. Chances are exact fractions [n, d] from a friendly set (thirds become 30%/70% in percentage mode). ONE `model()`
>   tree drives the tree diagram, the working and the simulation, so they cannot disagree. 8 original fighters (no third-party IP).
> * **Minimal-interface pass (2026-11-26).** Across BOTH settings: the cue above the board is now ONE line (the sub-prompt that a
>   teacher would say out loud was removed), the status line under the board is hidden on the play screens, and in-board text that
>   repeated the cue is gone. Keep it that way — these are projector screens, not worksheets.
> * **Chance cards + zoom layer (2026-11-26).** On the predict step the per-round chances are big tappable cards
>   (`chanceCardsH()`, ~46px value in the fighter's colour), and the inline tree is a button too. Both open `zoomH()`: a dimmed
>   full-screen layer (`#zoom`, a top-level div after `#toast`) holding one card — for a chance, the two fighters, a proportion
>   bar and BOTH chances side by side; for the tree, a wider card at up to 520px tall. Backdrop, the close button and Escape all
>   dismiss it; the card carries `data-act="none"` so clicking it does not. While it is open, keys do not reach the board.
>   The layer is only rebuilt when its key changes, so the pop animation does not restart on every render.
> * **Watch for stale width caps.** The inline tree was small because THREE rules capped it (`.predict` 46rem, an old
>   `.miniTree` 40rem rule left over from an earlier edit, and the new one). When a box will not grow, measure the computed
>   width of each ancestor before changing the height cap.
> * **Shared likelihood slider** (`lslH()` / `lslLive()` / `lcol()`, duplicated in both files): gradient track red → orange → yellow
>   → green → blue with IMPOSSIBLE / UNLIKELY / EVEN CHANCE / LIKELY / CERTAIN underneath, the nearest word bold, and the big
>   readout and thumb coloured by interpolating the same five stops. Use this for any prediction slider in the series.
> * Battle Royale predict step: the draw is a big tappable `?` card (`.drawCard` is a button; the main button says "Choose your
>   fighter"), and once drawn the board shows avatar + name, a **Chances / Tree** toggle in `topExtra`, `P(<name> wins the title)`
>   and the slider. `spineTreeH()` draws the path as a tree: a W node per round climbing right with a dashed L stub dropping away,
>   a chance pill on both arms, "Champion" at the end. It scales to 2–5 rounds, unlike the full `treeH` tree.
> * **Steps:** Face off → Predict → Battle (spinner: result drawn first, then the wheel lands on it)
> * **Face off (2026-11-25, notice-and-wonder opening).** Three phases in one step: choose your player (bare roster, avatar and name
>   only, no chances or tags) → choose the opponent → practice battle. Each battle draws a RANDOM friendly chance, so the slices
>   change every time; **nothing is recorded, no tree, no round names**. A "Show the chance" switch above the board reveals the
>   fraction when the class is ready. The spinner's equal-part ticks are the hook: the class can count the parts before any number
>   appears. State is `S.F`, separate from `S.hero`, so practice never touches the real run.
> * **Predict** opens with a randomiser: `drawFighter()` cycles the roster and lands on one (`S.drawn`), then reveals its per-round
>   chances and the class slider. "Reveal every fighter's title chance" moved from the old Choose step into the predict panel,
>   behind the prediction lock, together with the per-round chance editors.
> * **The side panel is hidden on the opening steps** (`bareStep()` / `syncPanel()`): it has nothing to hold there, so the board
>   takes the full width. `G` still forces it open in the moment without changing the saved preference, now stored as `panelPref`.
> * Older flow, for reference: Choose → Predict (class slider, before any maths) → Battle
>   → The maths (tree revealed round by round, then multiply, then answer) → Simulate (1 / 10 / 100 / 1000, theory line vs the class
>   prediction) → Investigate (Extension only). Settings: rounds 2–5, fractions / percentages, Core / Extension, extra life, spin
>   speed, class questions on/off. Extra life forgives one loss BEFORE the Grand Final (a final loss always ends it), which gives
>   several winning paths: multiply along each, then add. Keys: → / Space main button, ← back, P format, R random fighter, G panel, F full screen.
> * **Verified (Playwright, Chrome):** all eight fighters' title chances (e.g. Captain Cube 27/64, Nova 729/1000); extra-life 45/64 against
>   200,000 simulated tournaments (0.703); every ending sums to 1; layout at 1366 × 768, 1920 × 1080 and 390 px; keyboard, menus, saved
>   settings; homepage card + search; the Stage 5 resources page lists it under all three MA5-PRO-C-01 content statements.
> * **Update (2026-11-25): live tree panel.** In the Battle step the side panel is now a LIVE tree diagram (`liveTreeH`): the
>   whole pruned tree sits faintly in the background, each round's two arms get their chances when reached, and the arm taken is
>   drawn in bold. A knockout plays a KO/bomb animation at the L node; then the REST of the tournament plays out along that leaf's
>   row (amber arms, no spinner): each later match is head to head: P(a beats b)=sa/(sa+sb), where s is the fighter's own chance for that round (Choose-screen chips), and the
>   winner is named at the right. Arena: the match winner enlarges with a green halo and a confetti burst; the loser greys out
>   ("Eliminated", or "Extra life used"). Panel tabs **Tree diagram / Results** (Results = Run 10/100/1000, tiles, line chart,
>   outcome bars; the panel is redrawn on its own, so a run never disturbs a spin) and a **Calculate the chance** switch: shows
>   every arm's chance; the class types P(title) as a fraction, decimal or %; `doCheck` accepts equivalent fractions and ±0.5
>   percentage points, and gives hints for one-match, added-up and (extra life) single-path answers. The entry is plotted as a purple
>   **Calculation** line beside Theory and the prediction (labels pushed apart), with a mark on the Champion bar, in Results AND the
>   Simulate step. Animations use a negative animation-delay from event timestamps so panel redraws continue them smoothly;
>   `prefers-reduced-motion` shows end states. render() never rebuilds the wheel mid-spin (render({force:true}) only from spin()).
> * **Not built yet:** lesson plan, worksheet, student quiz, Firebase / `MMTSave`, dependent events (the "dependent" half of the MA5-PRO-C-01 first dot point).
>
> **NEW (2026-11-19, latest): VENN DIAGRAMS: SORTING NUMBERS — Stage 5 teaching tool** at
> `interactive-tools/stage-5/statistics-probability/venn-diagrams/index.html` (single file, no Firebase). Filed ONLY under
> **MA5-PRO-P-01** (ideas venn-two-way, mutually-exclusive): Jeff's rule (2026-11-19) — link to Stage 5 only when no
> Stage 4 content point mentions Venn diagrams, and MA4-PRO-C-01 does not. Homepage Interactive card (pill 43 → 44),
> toolLinks row (`?v=` bumped in resources + teacher portal). Built from Jeff's "Intro to Maths Venns" deck, in the spirit
> of Craig Barton's Maths Venns (NOT named after them). Tools menu: Worksheet / Quiz greyed. localStorage `mmt.venns.v1`;
> test surface `window.__VENN__`. Project doc `claude/venn-diagrams.md`.
> * **The slow reveal (steps are data, `buildSteps`):** one circle (A) → sort into it → a second circle arrives APART →
>   sort again: a number in both is STUCK in the gap, wobbling with a "?" (the reason circles overlap) → the circles slide
>   together and it drops into the overlap → [3 sets: third circle apart → stuck again → overlap all three] → name the
>   regions (cards dim, region numbers, click a region for its name) → practice numbers one at a time (ask: the card lifts
>   in the tray; the teacher DRAGS it to the class's whiteboard answer; Next marks it green/red and flies it home) →
>   fill every region (dashed "?" boxes) → possible answers (✗ + hatching for impossible regions, reasons in the panel,
>   A = other answers, "What if…" buttons swap one circle and jump to fill). Settings toggle each layer (one circle first,
>   start apart, names, practice 0/3/4/6, fill). First load: Even · Greater than 10 with 6, 15, 12, 7, 10 (10 = boundary).
> * **15 presets** (`PRESETS`): starting out (even/>10, multiple of 5/even, prime/odd, negative/>−5), factors and multiples
>   (4/6 → LCM, factors of 24/36 → HCF, square/cube), three circles (Jeff's deck: even/factor of 30/>10, square/multiple of
>   3/factor of 36; prime/even/>10 with an impossible region), decimals (>0.4, <0.5, last digit 4) and big numbers (Jeff's
>   deck), probability (die; 1–20 even/multiple of 3; 1–20 prime/odd). Codes: bit 0 = A, 1 = B, 2 = C; `imp`/`note` keyed by code.
>   **Probability Venns** sort the whole sample space, count each region, then P(and / or / not / or-but-not-both / neither)
>   pose → reveal (regions shaded, fraction simplified). Set notation setting gives ξ, A: …, A ∩ B′, P(A ∪ B).
> * **Change a circle** (panel; whole-number Venns only) from `PRED` (even, odd, prime, square, cube, multiple of, factor of,
>   greater/less than, last digit); + third circle. New numbers (Enter) = `genNums`: covers every region (overlap forced) +
>   one boundary number. Every number/answer is tested by the predicates — nothing is hand-classified.
> * **Layout:** every layout (`CFG_L` landscape / `CFG_P` portrait: circles stacked, labels above/below) is fitted by
>   binary search; the two-circle stage caps the radius so circles never grow mid-story. Three-circle centres 1.1 r apart
>   (measured: roomiest smallest region, ~0.33 r). Labels wrap to two lines when wider than the circle (`labelLines`).
>   Cards are placed INCREMENTALLY (`placeIn`): earlier cards keep their spot, newcomers take the free spot that does not
>   overlap (wide-short spacing), then room from lines, then near the middle; labels, region numbers and the stuck-gap are
>   obstacles. `layout()` rehearses every step (`crowding`) and shrinks the cards until no two touch. Canvas font strings
>   are `"800 %px …"` with `%` replaced by the number only (a double "px" silently measured everything at 10px).
> * Verified (Playwright): audit 1,245 frames (15 Venns × every step × 1366/1920/1024/1280/390) — no card in the wrong
>   region, nothing off the board or outside the box, no label over a card; no overlaps at desktop sizes, also with large
>   type + region numbers + notation (only the big-number Venn crowds a 390 px phone). 54 UI checks with real animations and
>   a real mouse (clash, overlap, back, region and card clicks, drag-to-answer marking both ways, editor, what-if, keys,
>   persistence, panel, full screen); 1,185 answers/cards re-derived with independent tests; layout under 55 ms per Venn.
>
> **NEW (2026-11-18, latest; reworked twice on Jeff's feedback): THE UNIT CIRCLE AND THE TRIGONOMETRIC RATIOS —
> Stage 5 teaching tool** at `interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/index.html` (single
> file, trapezium shell, no Firebase), under **MA5-TRG-P-02** (Trigonometry D, ideas unit-circle + trig-equations;
> toolLinks row, `?v=` bumped in resources + teacher portal; homepage Interactive card, pill 42 → 43). Tools menu =
> Worksheet / Quiz greyed. localStorage `mmt.unitCircle.v2` (settings only — every load starts at the stick); test
> surface `window.__UC__`. Project doc `claude/unit-circle.md`.
> * **FOUR MAIN STEPS (+ the sunrise branch below):** (1) a wooden stick, "1 unit"; (2) it lands on the plane ZOOMED IN ON QUADRANT 1 and turns to 40°;
>   drag 0–90° only; (3) zoom out to the whole unit circle, graphs' x-axis 90° → 360°, side labels gain signs (±x, ±y);
>   (4) **THE FERRIS WHEEL** (the first "real-world scene"): the stick swings to the bottom, the unit circle morphs into
>   the wheel (dashed circle → rim, spokes, 12 gondolas, A-frame, ground, sky, stairs + platform; the x-axis becomes
>   the dashed "halfway up (11 m)" line), a stick figure walks in and climbs into the bottom gondola, and the wheel turns
>   90° to the start, halfway up on the right. Diameter 18 m, the ground drawn 2 m below the bottom. **HEIGHT IS
>   MEASURED FROM THE CENTRE OF THE WHEEL (Jeff, 2026-11-18): h = 9 sin θ, d = 9 cos θ** (`FW`, `fh`, `fd`; one board
>   unit = 9 m), so both graphs run −9 to 9 about zero. The triangle stays, in metres (9 sin θ / 9 cos θ / 9 m), with a
>   height scale on the right whose 0 is the centre (−9 bottom, 9 top, −11 ground) and the rider's height marked on it.
>   Two turns, 0°–720°: dragging unwraps (keeps counting past 360°). Panel in the wheel: Height from the centre · Across
>   from the centre · a TABLE of the textbook positions (halfway up, top, halfway down, bottom … every 90° to 720°) whose
>   h and d cells stay "?" until the wheel has reached that angle (`S.fmax`). Settings › Show the rules adds "= 9 sin θ".
> * **"More applications ▾"** (`#appsBtn` / `#appsMenu`, opens upward) beside the Next/Done button: The Ferris wheel ·
>   Sunrise over the year · a greyed "Coming soon" row. **Applications BRANCH off the whole unit circle (step 2):** every
>   step has a `prev`; `nextOf(k)` gives its next; app steps carry `app`/`appName`. Next from step 2 = the Ferris wheel;
>   the menu's `goApp(t)` backs out to the whole circle and enters the chosen app. Indices: K_Q1 1, K_ALL 2, K_FW 3,
>   K_S1–K_S3 4–6. Show all = the end of the current app's chain. Back always returns to `prev`.
> * **SUNRISE OVER THE YEAR (Jeff's design, 2026-11-18):** looking east from Jetty Beach, Coffs Harbour — stylised
>   Muttonbird Island + northern breakwall left, the jetty in the middle, southern breakwall right; dawn sky, sea. The
>   x-axis IS the horizon, scaled −1…1 (±1 ≈ 27° either side of due east: north to the left, south to the right). The
>   stick is a MONTH HAND, 30° a month, **December (summer solstice, furthest south) at 0°**, so the sun rises at the foot
>   of the triangle: position = cos θ. (1) `sun1` the scene; (2) `sun2` a PHOTO A MONTH: 13 strips (`SUNS`) stack DOWN
>   the page below the scene, each kept when the hand reaches its month (`S.smax`), a red line joins the suns;
>   (3) `sun3` the year fills and the record TURNS a quarter-turn (`P.turn`, −90°) into the graph of cos θ over 12
>   months (labels counter-rotate). Panel: only the cos row ("Sunrise position") + a table Dec 0 … Dec 12 in two
>   blocks of months. **The panel graph is LIVE from step 1 and STANDS UP (Jeff, 2026-11-18):** months run UP the panel
>   and the position runs across with +1 (south) on the LEFT, so the curve climbs as the hand turns. That is the cos
>   graph turned a quarter-turn anticlockwise; at "Turn it on its side" it turns a quarter-turn CLOCKWISE (with
>   `P.turn`, together with the photo stack, which turns anticlockwise) into the usual view. `sunGraph()` draws it
>   through one mapping C + u·a·dT + v·b·dV, shrunk mid-turn so the frame stays inside the panel. Shift + ↑/↓ = one month. P keys added: `sr`, `stk`, `turn`; views R4/R5.
> * **THE TIDE (Jeff, 2026-11-18):** Coffs Harbour Jetty side on (not to scale): harbour floor, Jetty Beach rising to the
>   right with the strip between the tide marks and "high tide mark", the jetty on piles with a TIDE BOARD on the seaward
>   pile, Muttonbird Island behind, a fishing boat and a yacht on moorings (lines go slack as the water falls). The circle
>   becomes a TIDE CLOCK (white face, HIGH TIDE / LOW TIDE / rising / falling) and **the water is always level with the
>   tip of the hand**: h = 0.7 sin θ m from mean sea level (Coffs: range about 1.4 m), one turn = 12 h 25 min (`TIDE`,
>   `tH`, `tHours`). θ = 0 is mid-tide rising. `tide1` the morph (drag 0–1080°, unwraps like the wheel; Shift + ↑ = one
>   hour); `tide2` "Three tides" runs the clock to 1080° (37 h 15 min, `fillTide`). Panel: only the sine row (orange,
>   "Height of the tide", hours on the x-axis) + a table every quarter turn (Mid ↑ / High / Mid ↓ / Low, time h:mm, h),
>   filled as the clock passes (`S.tmax`). A time chip and rising/falling chip sit top-left of the board. P key `td`,
>   view R6; steps K_T1 7, K_T2 8; menu row `data-app="7"`.
> * The Ferris graphs' ±9 spec had been lost in the sunrise change (it plotted ±1); restored in `gspec`.
> * **THE PENDULUM (Jeff, 2026-11-18, evening):** a bob on a long string from a lab stand; released from the right, its
>   horizontal displacement is x = cos θ — the bob always hangs directly below the foot of the triangle (the shadow of
>   the point on the reference circle), a ruler under it (−1 … 1, left / right). `PEND`, `bobY`, `pendBack` (wall,
>   stand, string, ruler, dashed reference circle) and `pendFront` (drop line, bob, ruler mark). Steps `pen1` (morph,
>   P key `pd`, view R7), `pen2` "A photo every twelfth of a swing" (strobe photos stack down the page, view R8, blue
>   line), `pen3` fill to 1080° + turn. Panel: the upright live graph (`sunGraph`, shared with the sunrise; "right" /
>   "left", time in swings) + a quarter-turn table (Far right / Centre ← / Far left / Centre →). Menu `data-app="9"`;
>   steps K_P1–K_P3 = 9–11. `drawStack` is now shared: `stkTop()`, blue for the pendulum, red for the sunrise.
> * **SWITCHING APPLICATIONS MORPHS STRAIGHT ACROSS (Jeff, 2026-11-18):** from another application, `goApp(t)` no longer
>   unwinds to the unit circle. The photo record fades (`stk`), the hand is set within one turn and comes the short way
>   to 0°, the rider is already seated (`walk` set at once), and every P key tweens in ONE 2.6 s tween to `END[t]`.
>   `apply()` takes `win: {key:[a,b]}`: keys rising use [0, .55], keys falling [.45, 1], so the new scene is at full
>   strength before the old one fades (a plain crossfade was washed out at the midpoint). `S.morph` swaps the hint to
>   "Over to <app>…". From the unit circle (step ≤ 2) an application still plays its own way in (walk-in, etc.).
> * **LESSON PLAN** `lesson-plan.html` beside the tool (Tools menu: "Lesson plan – intro to the unit circle"; toolLinks
>   "Lesson plan" row under MA5-TRG-P-02; toolFamilies folds it into the tool's row). 60-minute ELPSA first lesson:
>   notice and wonder in quadrant 1, the whole circle, signs by quadrant built by students, mini-whiteboard checks,
>   hinge question, exit ticket, 16 cut-out sign flip cards with an answer table. Same styling as the Number Groups
>   lesson plan; prints as 6 A4 pages (5 + the cards).
> * **EVERY APPLICATION RUNS FOR THREE TURNS (`TURNS`, `MAXA` = 1080°) AND STARTS AGAIN PAST THEM (Jeff):** dragging or
>   ↑ past 1080° wraps to the same angle minus 1080° and clears the records (`wrapPast`: fmax/smax/tmax = 0, flash
>   "Three turns done"); dragging below 0° holds at 0°. Ferris table 13 positions in one row (short names, `.many`).
>   Sunrise: the hand starts at the December 2025 solstice, so the three turns are 2026, 2027, 2028 (`monthYear`), a
>   date chip on the board, 37 photo strips (labels every 6 months), table every 3 months Dec 2025 … Dec 2028. Tide:
>   clock times from Saturday 6:00 am (`tClock`; high tide Sat 9:06 am, three tides end Sun 7:15 pm), graph ticks
>   6 am / noon / 6 pm / Sun. Leaving an application from its first step brings the hand back within 360° first.
> * **Tick numbers and axis letters carry class `tk`; `declutter()` hides any that sit on another label** after every
>   render — the safety net for collisions. `tk2` (the words on the tide clock's face) gives way to both. SVG drops a text run's leading spaces, so `runSVG` turns them into an x offset.
> * **ADDING ANOTHER SCENE:** steps with `prev`/`app`/`appName`, a P parameter (like `fw`, `sr`), a view (like
>   `L.R3/ox3/oy3`, blended in `view()`), `if(<param>)` branches in render(), gspec()/renderGraphs() and
>   renderPanel()/exprH(), and a live row in `#appsMenu` (`data-app` = its first step).
> * Steps are segments tweening `P` (m, ax, ang, tri, z, sg, fw, walk); Back plays them in reverse (from the wheel it
>   first takes off whole turns; from the whole circle it first turns back to ≤ 90°).
> * **The graphs draw from 0 UP TO THE STICK'S ANGLE** (`curvePath(G, a)`), so turning back winds them back. On the
>   whole circle dragging holds at 0° and 360°; a click goes straight to where it lands. ▶ Sweep = back to 0 then steady.
> * **Side labels: Letters / Numbers / Names (L cycles).** Names = "Opposite" / "Adjacent", "−Opposite" when negative.
>   Readouts in letters mode keep the fraction over 1 with the sign: sin 303° = (−y)/1 = −y.
> * **Settings, optional layers OFF by default:** label the point (cos θ, sin θ) · related angle · quadrant summaries ·
>   tan θ on the circle (no filled green triangle) · radians to 1 d.p. · Ferris rules. Also exact values (on), turn
>   steps, sweep speed, whole curve faintly.
> * **Radicals are drawn** (SVG path / `.rad` span), never a typed √. `rich()` clamps every label onto the board.
> * The step text reserves the height of the longest step (`fitCue`) and the hint is one line: the board never resizes
>   between steps or mid-drag. `#board` is `overflow:hidden`. Narrow screens use short table/row names (`.ln` / `.sn`).
> * Pendulum + three turns verified: 28 behaviour checks (bob below the foot to the pixel, readouts, wrap past 1080°
>   in every application and the records clearing, photos, turn, Back, sunrise dates, tide clock times, Ferris table);
>   label audit 1,980 frames over all twelve steps at 5 viewports, no overlaps.
> * Tide verified: water surface level with the tip to the pixel, readouts, unwrap and 1080° cap, Shift + ↑ one hour,
>   typed angles, the run to 37 h 15 min filling the table, Back to the circle from 820°, Show all, sweep; label audit
>   1,155 frames over all nine steps, no overlaps.
> * Sunrise verified: menu switching Ferris → Sunrise, readouts and north/south chip, photos kept when turning back,
>   the turn ending inside the board as cos θ (Dec +1, June −1), Back ×3 to the circle; label audit 765 frames
>   (7 steps × letters/numbers/names × up to 10 angles × 5 viewports): nothing off the board, no overlaps.
> * Verified (Playwright): every step forward/back lands on its end state; label audit over all four views × letters /
>   numbers / names × 4 setting combinations × 5 viewports (nothing off the board, no overlaps on desktop); Ferris:
>   boarding blocks dragging, lands at 0°, drag unwraps to 420°, table fills to the angle reached, sweep fills it, curve
>   ends at the wheel, 720° cap, rules toggle, typed 450°, Back to the unit circle.
>
> **NEW (2026-11-19, teacher feedback): NUMBER GROUPS — "TYPE YOUR OWN" ab/ba + POWERS + WORKSHEET COLOURS.**
> * `parseOwn` matches groups by a SORTED key (ab = ba) but each term keeps the order typed (`fd`, shown via `fOf(q, t)` in the expression and captions); the "Spot the group" tip says ba is the same group as ab. `fd` is dropped on new counts / kind change.
> * Powers (any index 2–9, real superscripts): a letter, ab² or a²b is a group in its own right (`letterKey`: same key whichever order, ab² = b²a), so 3x + 2x + 4x² is x plus ONE unlike x². "Type your own" is a small editor: `tidyOwn` turns ^2 into ² as you type, a keypad (xⁿ power key, x², x³, ×, +, −, brackets) inserts at the cursor, and a live preview shows the expression in maths italics with true superscripts. Indices outside 2–9 and repeated letters (xx; write x²) get a clear message.
> * Still ONE unlike term max (e.g. 4ab + 6ba + 6b − 2b is refused, message points at Bubbles). Allowing more needs a multi-term unlike pile + take-away in scene()/storyFor()/panel (all key off scalar `q.uc`). Possible next: setting "Allow two kinds of groups", off by default.
> * Worksheet worked example: number of groups blue, the group (7, x) green, like the live tool (`exprC`, `.ec`/`.eg`; plain in B&W).
>
> **NEW (2026-11-19, latest): UNIT CIRCLE WORKSHEET — A UNIT CIRCLE TO DRAW ON IN C, D AND F.**
> `worksheet-creators/stage-5/measurement-space/unit-circle-trig.html` (built from parts in the session scratch:
> base css + extra.css + body.html + script.js, `assemble.py`). Each of C Related angles, D Exact values and
> F Solve has its own switch on its type card, "Unit circle to draw on" (`#dcC/#dcD/#dcF`, off by default,
> `opts.draw.{C,D,F}`; types carry `draw:true`). On: C and D get a row of blank circles under the parts, one per
> part, lettered a) b) c) (`drawRow`; expression items in Spicy D get none; circles ≥ 24 mm, wrapping and
> centred on a narrow card); F gets one circle beside the working (`.ucRow`). The heading adds "Draw each angle
> and its triangle on the unit circle first." Paper-wide select **Unit circles to draw on**: blank (axes, circle,
> 0°/90°/180°/270°) · ticks at every 30° and 45° · ticks every 10° (`#marksSel`, `opts.marks`). `drawUC(w, o)`
> draws it; in the KEY the working is drawn in: the stick (with the turn arc in C/D, so 400° and −30° show the
> extra turn), the dropped triangle, the related-angle wedge shaded and labelled (small angles labelled just
> outside the wedge); F's key draws every solution. Toggling a circle switch keeps the same questions
> (`generate(false)`). URL `&draw=C,D,F&marks=blank|sp|ten`. Verified: 92 configurations × 2 (every level ×
> density × marks, key on) with nothing past a page or card, key mirrors the paper, no working on student
> circles, every key circle carries a stick; PDF pages = preview; circles-off suite unchanged.
>
> **NEW (2026-11-19, last): UNIT CIRCLE — SEVEN MORE APPLICATIONS, MENU GROUPED BY SIN / COS / TAN.**
> `interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/index.html`. Project doc `claude/unit-circle.md`.
> * **THE NEW ONES GO THROUGH ONE REGISTRY, `XAPPS`** (the first four are still written into render()/panel directly).
>   One object per app: `keys` (morph params in P), `core(P)` (restyle/hide the stick, triangle, point, θ colour),
>   `labels`, `back`/`mid`/`front` SVG layers, `rows`/`expr`/`sign`/`graph`/`table` (panel; rows s, c = graphs via
>   `xGraph`, t = table via `xTab`), `tag`, `hint`, `drag`, `brief`, `done`, `fillMsg`, `big` (Shift+↑), `rand`, `sweep`.
>   Views in `XVIEWS` (one box per morph key, blended in order; `boxP` = portrait box). `xActive()` (>.5) drives logic,
>   `xDominant()` drives the drawing blend. Step flags: `range:[0,hi]` + `rangeMsg` (camera 0–atan 2, road 0–45°, gradient
>   0–360°, shadow 0–180°; clamps instead of the three-turn wrap), `full`, `xreset`; segment flags `fill` (sweep to ang),
>   `long` (back plays in 1.6 s), `reset` (clear marks), `derive:"cam"` (ang = atan(rs): a steady runner). `S.xmax` =
>   table filled to, `S.mmax` = marks (lighthouse every 10°, camera every 5° / every 10 m, shadow every hour).
> * Apps (step indices 12–29): **Phases of the Moon** (top-down orbit, sunlight from the right, gold = lit part facing
>   Earth, inset disc as seen from Coffs = Southern Hemisphere, lit = (1 − cos θ)/2, 29.5 days; step 3 builds it from cos θ
>   in the panel: P.bt, P.bs stages cos → −cos → 1 − cos → ÷2) · **A mass on a spring** (mass LEFT of the circle, level with the
>   point; step 2 a pen on paper moving left, so the trace reads left→right; step 3 the pendulum hangs below: sin from the
>   side, cos from below) · **Mains electricity** (coil end-on between N/S poles, V = 325 sin θ, 20 ms a turn, bulb ∝ V²) ·
>   **The lighthouse beam** (x = 1 becomes the sea wall — `x1Morph` shows the tan line first; spot = tan θ km; marks every 10°;
>   back beam pink brings the spot back: repeats every 180°; graph branches coloured front/back) · **The gradient of a line**
>   (m = tan θ with run 1/rise tan θ, then road signs 100 tan θ %) · **A camera follows a runner** (lane = x = 1, 50 m;
>   steady camera vs steady runner) · **A flagpole's shadow** (pole top at the origin, shadow 8 ÷ tan θ, 6 am–6 pm at 15°/h,
>   says the real sun doesn't climb steadily). Lighthouse deliberately unnamed (South Solitary Island's light is now a
>   flashing LED, not a rotating beam).
> * Menu `#appsMenu` = three `.appGroup` columns (Sine · Cosine · Tangent), sized to the board card by `sizeApps()`.
> * Verified (Playwright): 2,190 layout frames (every new step × letters/numbers × angles × 5 viewports: nothing off the
>   board, no label overlaps, no NaN), 191 interaction checks (next/back chains, morph between all 11 apps, ranges, derived
>   runner, marks, keys, drawn values = the maths, Moon disc area = lit fraction), old suites q2/t26/t28/audit5 still pass,
>   cue height unchanged at 4 widths.
>
> **NEW (2026-11-19, latest): UNIT CIRCLE — FIRST QUADRANT ONLY, THEN THREE TURNS ON THE WHOLE CIRCLE.**
> * Step "The first quadrant" draws ONLY quadrant 1: grid clipped to it (`#q1clip`, x ≥ origin, y above it), positive
>   axes, a quarter of the dashed circle, no (−1, 0)/(0, −1), no "unit circle" label. Going to "The whole unit circle"
>   (P.z 0→1) the clip, the negative axes, the arc (90° → 360°), the negative ticks and those points grow out together.
> * The whole circle now runs 0°–1080° like the applications, but HOLDS at both ends (no reset; `TURNS_MSG`). Drag keeps
>   count of turns (a click lands in the current turn); typed 0–1080 goes there; Sweep is 0 to 1080°; the quadrant tag
>   adds "· turn 2/3". Next / More applications / Back first fold the angle into the first turn (`foldTurns`,
>   `foldAng`, and the K_ALL branch of `leaveQueue`).
> * Graphs: `gxWhole()` sets the x-axis to 360/720/1080 from the CURRENT angle (zooms back in when the stick turns back),
>   a 750 ms log tween driven by its own rAF; labels every 180° past one turn, turn lines darker. Tan now skips every
>   undefined angle (90°, 270°, 450°…: a NaN there used to cut the whole path) with asymptotes up to 990°.
>   Checked: 1,440 audit frames (4 label modes, angles to 1080°, 5 viewports), real-mouse drag over 2½ turns, t26/t28.
>
> **NEW (2026-11-19, later): UNIT CIRCLE — "TRIG NAMES" SIDE LABELS.** A fourth label mode `trig` (board switch button
> "sin θ", Settings › Side labels › Trig names, L cycles all four): the sides read ±cos θ and ±sin θ (signs once the
> whole circle is reached, like Letters), the point reads (cos θ, sin θ) and the tan readout is ±sin θ / ±cos θ.
> Applications keep their own labels (9 cos θ, cos θ, 0.7 sin θ). `fitTop()` keeps the board's top row on one line
> (classes `tight` / `tighter` shrink the switch and hide the quadrant tag beside the open panel); it re-runs when the
> quadrant tag, label mode or panel changes. Audit: 1,320 frames (trig + letters × 12 steps × 5 viewports) clean.
>
> **NEW (2026-11-19): FLIP CARDS REBUILT ON ONE MMT ENGINE + UNIT CIRCLE FLIP CARDS + UNIT CIRCLE WORKSHEET CREATOR.**
> * **Every flip-card deck is now a page that sets `window.FLIP_DECK` and loads `flip-cards/shared/flipcards.css?v=` +
>   `flipcards.js?v=`** (bump BOTH `?v=` in all six decks when either changes; the pages were generated by a small
>   builder kept in the session scratch). The engine replaces `document.body` with the MMT shell (topbar, Settings ▾,
>   Tools ▾ ending in "All flip cards" → `/?cat=flip#browse`, board card, sets panel), a 3D card (front blue, back green
>   or the card's `colour`), history (← goes back through cards seen), think-time ring (T, 0–30 s, never flips by itself),
>   full screen (F), panel (P), sets on 1–9, Enter/R flip, Space/→ next, Home restart. Settings are per deck
>   (`settings:[{id,type:"switch"|"select",def,repaint?}]`); `repaint` settings re-draw the current card via the card's
>   `render(opts)`, others restart. `?set=<id>` (or `?level=`) opens a set. Text is fitted to the card (`fitOne`): pictures
>   are sized first, then only text shrinks; `face.side` puts the picture beside the text (sized from `--ch`). Because the
>   engine rewrites `<body>`, a deck's own `<style>` must be in `<head>`. localStorage `mmtFlip.<deck>.v2`. `window.__FLIP__`.
> * Same URLs for the five old decks, same content, plus: divide-by-tens (5 levels incl. ÷1000, exact decimals by moving
>   digits, optional reason), integers (5 levels, `(+4)` or `4` notation, sign rule on the back), words↔algebra (both
>   directions; the old F notation toggle is now a setting), parallel lines (the 30 PNGs preloaded; sets per kind, colour per
>   kind, rule + picture on the back), angle relationships (Name it / Find x with reason; relationship switches; the back
>   redraws the diagram with x filled in green; svg `overflow:hidden`).
> * **NEW deck `flip-cards/unit-circle-related-angles.html`** (MA5-TRG-P-02): the back is the EQUIVALENT STATEMENT
>   (sin 210° → −sin 30°) with a small unit circle (stick, related-angle wedge, the same triangle faint in Q1, the ratio's
>   side in the tool colours) and the reason. Ten sets: sign, Q2, Q3, Q4, all, exact values, complementary, solve (related
>   angle), solve (exact value), past 360°/negative. Settings: related angles 30/45/60 · ×10° · ×5°, sin & cos only,
>   include axis angles, sketch / reason / ghost triangle, 1/√2 or √2/2. Verified: every card re-derived numerically
>   (2,220 + 900 checks), no overflow at 1366/1024/1920/390.
> * **NEW `worksheet-creators/stage-5/measurement-space/unit-circle-trig.html`** on the Double Number Line creator's frame
>   (base CSS copied). Sections A read the unit circle (P with coordinates; Spicy: one coordinate, Pythagoras, θ) · B signs ·
>   C related angles · D exact values (Spicy: sums/products/squares with rational answers) · E complementary/supplementary ·
>   F solve 0–360 (steps or answer only; Spicy: two-step and calculator) · G read y = sin θ / cos θ (Spicy: sin = cos) ·
>   H use it (Ferris h = 10 + 9 sin θ, tide d = 1.1 + 0.7 sin θ with 30°/hour after 6 am, pendulum x = 30 sin θ,
>   daylight D = 12 + 2 cos θ from 21 Dec) · I spot the mistake · J fluency (off). Exact values are s·√m/d objects
>   (`exact`, `exH`), never decimals. `?levels=sweet,mild&types=A,B,C&key=1` presets (the lesson plan links one).
>   Verified: 3,200 questions re-derived, 32 configurations (5 level sets × 3 spacings + sin/cos only) with nothing past
>   a page or card, key mirrors the paper, no answers on student pages, PDF pages = preview. `window.__WS__`.
> * Wiring: the tool's Tools menu (Lesson plan · Flip cards · Worksheet Creator · Student Quiz greyed); lesson plan has
>   header buttons, on-screen flip-card routine, and an "After this lesson" panel (prints 7 pages); toolLinks rows under
>   MA5-TRG-P-02 + refreshed notes on the old flip-card rows; toolFamilies; homepage flip card (pill 6) and worksheet mini
>   card (pill 40). Project doc `claude/unit-circle.md`.
>
> **NEW (2026-11-19): TIMES TABLE CHART — "DOUBLE IT" LENS (colleague feedback: double double).**
> Fourth lens, key 4 (`id:"double"`, fam md, in FACT_LENSES). There are TEN lenses now: keys 1–9 and **0 = Patterns / Cover up**
> (the 10th; `tKey` shows `(i+1)%10`, both key handlers map "0" → 10). `doubleInfo()` halves the factor with more 2s (`twos()`;
> tie → the larger) until it is odd (8 → 1, 2, 4, 8); the DEFAULT start is "double double" (`levels[len-3]`: 6 × 8 starts at
> 6 × 2 = 12 → 24 → 48), chips on the board pick another start (6 × 4 = one double, 6 × 1 = double double double) and a seg
> picks rows or columns (odd one disabled); `S.dbl = {dir, start}`, reset by setFact. Steps fact · start · d1…dn. The camera
> holds the whole rectangle; each doubling's block is its own colour (`DBL_COL`), every reached corner along the bottom edge /
> right edge shows its value (6, 12, 24, 48), the answer only on the last step. Forward d-steps play `playCopy()`: a copy of the
> block so far slides across by its own width in `#flipLayer` (`.copySheet`). Readout "6 × 4 = double 12 = 24" per line.
> Both factors odd → one step, "Both numbers are odd… Try Split it". New fact (Enter) prefers a factor that halves twice.
> Verified: audit 6,903 (incl. double), ui 56, fb 23, double 16 (every fact 1–12 re-checked line by line).
>
> **NEW (2026-11-18, later): TIMES TABLE CHART FEEDBACK + PRINTABLE POSTER MAKER.**
> * Chart: Settings › **Keep faded values** (`S.set.faded`, `.app.fadedVals`): squares keep their numbers at opacity .17
>   and each reveal (`tot`, `cornA`, `fone`, `fans`, `hit`) is dark. Off by default (then the answer can't be read early).
>   Keys: **Space = whole chart** (unchoose; Esc too), **R = start the steps again**, **Enter = a new problem of the
>   same lens at any step**. **Esc is the ONLY key that leaves full screen** (F only enters). A button that was CLICKED
>   keeps focus and would swallow the next Enter/Space (Enter pressed Next again; Space/Enter on the full-screen icon left
>   full screen), so `ptrButton` records the last button pressed with a pointer and the shortcut wins over it; a button
>   reached with Tab keeps Enter/Space. `:focus-visible` can't be used to tell them apart: Chrome switches it on for the
>   focused button the moment any key is pressed. Tools menu = **Printable chart** (`#printLink`,
>   its href carries the current pattern / multiples: `?pattern=squares`, `?pattern=mult&m=4,6`, `&n=10`) + **Related tools**
>   flyout (`.subWrap`, opens on hover or click; inline under 760px). Patterns and Multiples lenses have a "Print this" chip.
> * Poster maker `worksheet-creators/stage-3/number/times-table-chart-printable.html` (single file; reached from the chart's
>   Tools menu, homepage Worksheet Creator card, toolLinks "Worksheet maker" rows under MA3-MR-01/02, toolFamilies). One
>   poster = SVG in A4 mm (`posterSVG(o, land)`); a page (`pageSVG`) places 1, 2 or 4 posters scaled into A4/A3, so the
>   preview IS the print (`@page` size written into `#pageStyle`, `#printRoot` holds the copy). Themes rainbow / confetti /
>   stars / polka / clean (`frame`), sticker title (`titleSVG`), nine patterns (`cellFill`: plain, rows, squares, turn, L,
>   same, odd, digit, mult), legend flows and centres (`legendRows`), question, "how to read it", numbers all / some blank /
>   products blank, full colour / ink saver / black & white. One colour per number on the top AND side (`HUE`). Font
>   Fredoka from Google Fonts with rounded fallbacks. Options in `mmtTimesPoster.v1`; test surface `window.__TP__`.
>
> **REMOVED (2026-11-18): the old Stage 4 "Fraction of Amount Using a Timestable Chart" family** (Jeff: redundant now the
> Times Table Chart has a Fraction of an amount lens): `interactive-tools/stage-4/number/fraction-of-amount/`,
> `online-quizzes/stage-4/number/fraction-of-amount.html`, `worksheet-creators/stage-4/number/fraction-of-amount.html`.
> Homepage cards, toolLinks rows, the toolFamilies entry and the Stage 3 Fraction of an Amount tool/quiz Tools-menu links
> went with them. The registry entry `fraction-of-amount-quiz` is kept with `enabled:false` so old results keep their name
> (`toolIdForAchievement` looks through ALL tools). Do not confuse with `.../stage-3/number/fraction-of-amount-division/`.
>
> **NEW (2026-11-18): TIMES TABLE CHART REBUILT (same URL).** `interactive-tools/stage-3/number/timestable-chart/index.html`,
> one self-contained file on the MMT shell (topbar, board card, side panel, panel/full-screen icons). Project doc
> `claude/times-table-chart.md`. localStorage `mmt.timesChart.v1`; test surface `window.__TT__`.
> * **ONE CHART, A CAMERA.** Every square is an absolutely placed div; `S.cam = {x, y, u, gr, gc}` places them all
>   (`placeCells`, `cellX/cellY`). Zooming into a fact = the camera fitting region `[0..R]×[0..C]` (every rectangle starts at
>   the top-left, so the region WITH its headers is always contiguous); squares outside get `.out` and fade. `gr/gc` open
>   gaps between rows/columns (Divide › Share it). The overlay SVG (`#ov`) is redrawn from the camera every frame; parts
>   carry keys and only NEW keys get the entrance animation (`S.ovKeys`).
> * **Board = chart (left, square, `--side` from `fit()`) + readout column** (lens picker, statement in maths font,
>   lens options, info, hint). `fit()` sizes from the WINDOW, never the board. Below ~340px chart it stacks (`.stack`:
>   readCol `display:contents`, chart under the statement) and the page scrolls (`.app.scrolly`). The side panel starts
>   folded on screens under 1200px wide.
> * **Nine lenses** (picker + keys 1–9, T): Build the rectangle (count row by row: the RIGHT-HAND COLUMN of the rectangle
>   is the skip count; optional Turn it around = a CSS 3D `rotate3d(1,1,0,180deg)` flip over the diagonal) · Find it
>   (row, column, meet, turn) · Split it (draggable cut; 5 + rest, 10 + rest, halves, 2 + rest, one less; 10 take away 1 for
>   9, which extends the region to 10 rows with the extra row hatched) · Divide (count the jumps along the row, read the
>   top, share into exploded rows, fact family) · Fraction of an amount (rectangle = whole, columns = parts, headers become
>   k/c, click a column for k) · Factors (every cell with the value, its rectangle outlined) · Multiples (up to 3, common in
>   green, lowest ringed) · Patterns (turnarounds, squares, L-shapes, same numbers, odd/even, last digits; teacher notes
>   behind a reveal) · Cover up (quiz a hidden fact, click to check; header click covers a row/column).
> * Colour = role: rows (first number) blue, in each row (second) orange, product green; split pieces teal/violet,
>   taken away red hatched. **The answer is never on the board or in the statement before its step** (audit checks it).
> * Type your own: `7 × 8`, `56 ÷ 8` (→ Divide), `2/3 of 24` (→ Fraction), `24` (→ Factors). Settings: 10 × 10 / 12 × 12,
>   random range (incl. tricky 6–9), "rows of / groups of / times", turn-around step, hover preview, diagonal tint,
>   animations (off also switches off the CSS fades).
> * Homepage card retitled "Times Table Chart" (data-stage Stage 3) with a long `data-search` (timestable, times tables,
>   multiplication chart/grid/table, 12 x 12, factors, multiples, …) and a "times tables" find chip. toolLinks rows under
>   MA3-MR-01, MA3-MR-02 and MA3-RQF-02 (`toolLinks.js?v=` bumped in resources + teacher portal).
> * Verified (Playwright): 6,153 layout checks (6 lenses × 10 facts incl. 1×1 and 12×12 × every step × 1366×768, 1024×768,
>   1920×1080, 390×844: answer never early, statement never overflows, no cell or label off the chart, labels never
>   overlap, no page scroll on desktop) and 54 interaction checks (picker, keys, real-mouse choose/drag the cut, Back during
>   the flip, type your own, multiples, cover-up, patterns, 10 × 10, panel, full screen, persistence, keyboard cursor).
>
> **NEW (2026-11-17, evening): ONE-STEP DOUBLE NUMBER LINE — "EQUATION FIRST" MODE, TYPE PICKER, GREEN ANSWER.**
> `interactive-tools/stage-4/algebra/double-numberline/index.html` (same URL). Source edited as one file; the Multi-Step
> tool's pieces were PORTED in, not shared — fix one, port to the other.
> * **Settings › How it starts › Equation first** (`S.set.eqf`, saved, key E; default OFF = the explore flow exactly as
>   before). On, the tool works like Multi-Step: steps `s` (equation as one point, left side on top) → `m0` (same move on
>   both lines; respects Show the moves / both lines / label every mark) → `r0` (reset on the answer) → `check`.
>   `EF` module (inside the IIFE) = `build(q)` turning the one-step `q` into two stages + one move, plus the Multi-Step
>   tool's own `layout/scene/seeScene/moveScene/checkScene/drawEls/mix` (copied verbatim, renamed refs). `frame()`,
>   `paintStmt()`, `fitStmt()`, `storyFor/hintFor` branch on `eqf()`. LEFT/RIGHT SIDE tags (`S.set.sides`, no UI).
> * Board in eqf: `#bOrig` (first equation card, green at the start and the check) + `#stepWin` (green current-line
>   card that scrolls), working panel `#workSide` via `#wpBtn` between ↺ and the panel button (key V, only shown in
>   eqf; never open with the side panel; turning eqf off closes it and brings the side panel back). Same code as
>   Multi-Step (`workHTML`, `stepHTML`, `scrollWin`, `fitBoard`, `fitPanel`, `paintWork`, `morphWork`, `setWP`).
> * The four kinds (Add or subtract / Multiply / Divide / Mixed) moved from the board's mode switch into the
>   Multi-Step style **Equation type** button + menu (`#typeBtn`, `#typePop`, `OPTS`; keys T, 1–4). `.modeBtn` is gone.
> * Explore's final answer is GREEN (number-line box `#dcfce7/#86efac`, `.ans` green); eqf uses green too.
> * Verified: explore 2,162 audit frames (unchanged), eqf 1,640 and eqf + working panel 1,640 (5 viewports × both
>   division notations, nothing off the board or overlapping, answer never early, cards never over the line);
>   46 UI checks (picker, eqf toggle, panel swap, persistence, typed equations, Tools menu 6 links).
>
> **NEW (2026-11-17, latest): MULTI-STEP EQUATIONS ON THE DOUBLE NUMBER LINE — new teaching tool** at
> `interactive-tools/stage-4/algebra/multi-step-double-numberline/index.html`, on the rebuilt one-step tool's shell
> (single self-contained file, no Firebase). Under **MA4-EQU-C-01** (ideas two-steps, verify; toolLinks row, homepage
> Interactive card, pill 42 → 43); the one-step tool's Tools menu links to it. Its own Tools menu has Worksheet / Quiz
> greyed. localStorage `mmt.multiStepDNL.v1`; test surface `window.__MS__`. Project doc `claude/multi-step-double-number-line.md`.
> * **STARTS FROM THE FINISHED EQUATION (Jeff): the equation is ONE POINT.** Top line = LEFT side, bottom line = RIGHT
>   side (blue / green, also in the equation above the board). 3x + 4 = 13 opens as one tick with 3x + 4 above and 13
>   below. With pronumerals on both sides the bottom label is an expression too (5x + 2 over 3x + 10).
> * **Steps (`stepIds`): `s` → per move `[t{i}]` `m{i}` `r{i}` → `check`.** `m` = the line opens out and the SAME purple
>   move is made on both lines; `r` = RESET: the line pans so the new, simpler equation is one point in the centre and
>   everything else fades (`mix()` slides coming/going elements with the shared tick `p{i}` so it reads as one pan).
>   `t` (Settings › Top line first) pauses with "?" underneath. Check puts the answer into the FIRST equation.
>   Above the board: the ORIGINAL equation sits in a subtle bordered card (`#origCard`, measured behind row 0) and the
>   WORKING runs down under it (`workHTML`, one 3-column grid so every = lines up): the move pill under BOTH sides, then
>   the simpler equation, the last one highlighted (`#finHi`). Every row is laid out from the start (hidden until reached)
>   so the board never changes size mid-question; `fitStmt` keeps the working under ~47% of the stage height.
> * **Engine:** a side is `num` / `ops` (things done to x in order: [mul 3, add 4] = 3x + 4, [add 2, mul 3] = 3(x + 2)) /
>   `lin` (mx + k, for both-sides and 10 − 2x). `solve()` undoes the LAST op on both sides; with x on both sides it takes
>   the smaller x-term from both (adds it when negative, so 10 − 2x = 4 becomes 10 = 4 + 2x). All values are exact
>   fractions (`R`). Pictures: + − moves = two points and one hop (unit ticks between; an x-term hop is DASHED, length
>   unknown); × ÷ moves = 0 plus n equal parts, mirrored when the value is negative.
> * Types (select on the board, keys 1–7): ax ± b = c · x/a ± b = c · a(x ± b) = c · (x ± b)/a = c · b − ax = c ·
>   ax + b = cx + d · Mixed. Panel: Solutions whole / can be non-whole (W; only where it can happen), Negative solutions
>   none / some / always (N). "None" = no negative number anywhere. Settings: division as fraction or ÷, non-whole as
>   fraction / mixed / decimal (decimal limits denominators to 2, 4, 5, 10), write it another way, other letters,
>   top line first, check, written working, moves, units and parts, line names. Type your own (`parseOwn`).
>   * **MORE TYPES + EQUATION-TYPE PICKER (2026-11-17, Jeff):** two families. Two-step: axb, xab, brk, frc, bax, `mix`
>     (now two-step only). Pronumerals on both sides: `both` (Simple), `bbrk` (brackets: a(x+b)=cx+d, a(x+b)=c(x+d),
>     a(x+b)+e=cx+d), `bfrc` (one fraction: (ax+b)/c=dx+e, x/c+b=dx+e), `bhard` (a(x+b)−c(x+d)=ex+f, (x+a)/b=(x+c)/d,
>     b−a(x+c)=dx+e, x/a+b=x/c+d, a(x+b)=c(x+d)+e), `bmix`. Also listed under **MA5-EQU-C-01** (toolLinks row).
>     * Engine: a new side kind `{t:"ex", terms:[{s, f}]}` (f = x, n, br c(mx+k), fr top/d). `exSolve`: clear fractions
>       (× LCD both sides: a side with a fraction is multiplied term by term, any other side gets a bracket) → expand
>       (`exp`) → collect (`col`) → `plainSide` turns each side back into num/lin and the ORIGINAL `solve` finishes it.
>       Generators build each form from its answer and solve for the last constant (`genBoth`). `hasX(ex)` uses `linOf`.
>     * `exp`/`col` are REWRITES, not moves: one step id `w{i}` (no t/r), the point stays; `rewriteScene` shrinks the old
>       side into a grey note above/below its label with a grey "expand"/"collect" pill (`keyT/keyB` keep an unchanged
>       side's key so it doesn't flicker). Working/step card show the pill (dashed, `.trOp.rw`) only under the side that changed.
>     * Picker (`#typeBtn` + `#typePop`): button shows family chip (blue Two-step / purple Both sides), name, example
>       (`.compact` drops the example when the board's top row would wrap); menu = family tabs + example cards (`OPTS`).
>       Keys: T open/close, 1–6 within the current family, B swap family (remembers `lastTwo`/`lastBoth`), arrows in the menu.
>     * Type your own reads all of these (`parseEx`, e.g. 5(x+2)−2(x−1)=x+20, (x+6)/4=(x+3)/3, 3(x+2)+4=19).
>     * Verified: every type × negatives × non-whole generated and re-checked (each line balances, ends on x alone);
>       27,284 audit frames incl. the new types at 5 viewports; 64 UI checks; current-line card 3,200 and working panel
>       2,880 frames with the new equations. On a phone with ÷ notation, a × 20 step drops the 0 labels when the first
>       part would collide; inside a fraction a fractional answer is written (3/2) on one line in the check.
> * Verified (Playwright): 20,000+ step frames over all types × settings at 1366×768, 1280×800, 1024×768, 1920×1080,
>   390×844 (both sides equal at every stage, nothing off the board or overlapping, no page scroll on desktop), 50 UI
>   checks (keys, settings, typed equations, answer never shown before the last move, full screen, persistence).
>   * **WORKING PANEL (2026-11-17, Jeff):** icon button `#wpBtn` between ↺ and the panel button (key V, saved as
>     `S.set.wpanel`). On: the side panel closes and the whole `#work` grid MOVES (same element, `applyPanel`) from
>     `#stmt` into `#workSide > #wsBody`, so the number line gets the full board. Never both panels: turning it on
>     remembers `panelBefore` and hides the side panel; the panel button or turning it off brings the side panel back.
>     Kept in full screen (`.app.fs.wpOn`). Morph (`snapWork` / `morphWork`): the first equation's `.wt` spans + card
>     FLIP to their new place (720ms), the other rows fade in row by row after it, `.app.morphing` lifts the clipping.
>     `boxBehind` measures OFFSETS, not screen rects, because a resize re-fit can land mid-flight. Panel fit measures
>     the cells (the grid is panel-wide) + .9em for the card. Panel spacing is looser and its pills .36em (board .23em).
>     Verified: 1,566 panel frames (11 equations × split × 5 viewports + full screen) inside the panel, no overlaps.
>   * **CURRENT-STEP HIGHLIGHT (2026-11-17, Jeff):** the yellow box on the final line is gone. A GREEN box (`#curHi`)
>     sits behind the line of working the number line is showing: `hiRow()` = `stageAt(id)` (s → 0, t{i} → i, m{i}/r{i}
>     → i + 1), except `check` → row 0, because the check substitutes into the first equation. `paintStmt` remembers
>     the box's old left/top/size and animates it to the new row (650ms); stepping back, a line that was shown and is
>     now hidden fades out (visibility held visible by the WAAPI keyframes) instead of vanishing. Not across a new question.
>   * **BOARD = FIRST EQUATION + ONE CURRENT-LINE CARD (2026-11-17, Jeff; supersedes the vertical working on the board):**
>     the full working lives ONLY in the working panel now (`#work` is permanently in `#wsBody`). Above the number line:
>     `#bOrig` (the first equation in its white card; turns green, `.cur`, when it IS the current line: step s and the
>     check) and `#stepWin`, a green card that is a WINDOW (`#stepVp`, overflow hidden, faded edges) onto `#stepList`, a
>     3-column grid holding every line (pill row + equation row, built once per question by `stepHTML`). `scrollWin`
>     translates the list so line `hiRow()` sits in the window (.62s), so Next scrolls up to the next line and Back scrolls
>     down; on row 0 the card gets `.rest` and tucks up under the first equation. Pill rows carry a margin so neighbouring
>     lines never peek into the window. `fitBoard(force)`: a re-fit that changed the size only RE-AIMS a running scroll
>     (`scrollWin("keep")`) — the hint wraps to two lines on some steps, the stage height changes, and a plain re-fit was
>     snapping every scroll to its end. Working panel on: a COPY of `#bOrig` flies into the panel (the board keeps its own);
>     panel lines slide down into place (`rowIn`) and slide back up on Back. Verified: 1,740 window frames (11 equations ×
>     split × panel on/off × 5 viewports; no other line visible, current line never cut, nothing over the number line).
>
> **NEW (2026-11-17, later): DOUBLE NUMBER LINE — STUDENT QUIZZES + WORKSHEET CREATOR REBUILT.**
> Project doc `claude/double-number-line.md`. Same URLs, registry entries and saved tool names, so tasks/results carry on.
> * **Quizzes: ONE engine, THREE thin shells.** `online-quizzes/stage-4/algebra/double-numberline/student-quiz.html` (mixed),
>   `student-quiz-add-subtract.html`, `student-quiz-mult-div.html` each set `window.DNQ = {scope:"mix"|"as"|"md", tool, title,
>   mastery}` and load `dnl-quiz/quiz.js?v=` + `quiz.css?v=` (bump BOTH `?v=` in all three shells — `mkshell` logic: first 8 of
>   md5) + `/portal/shared/quizAuthUI.js?v=5a88072e`. tool / mastery = the old names (`equations-double-number-line-student-quiz`,
>   `addition-subtraction-equations-student-quiz`, `multiplication-division-equations-student-quiz`). The old pages' inline
>   Firebase login is gone (shared sign-in, `MMTSave`, early submit, confetti). 10 questions (was 15). css = Number Groups quiz css + block.
>   Test surface `window.__DNQ__`.
> * **Levels:** Sweet small whole numbers (k 2–9, a/d 2–5), read the line forward (x over 7: what goes under x + 5?), what undoes
>   it (MC of + − × ÷), solve. Mild bigger whole numbers, 5 + x / 12 = x + 5, other letters, check by substituting (MC), spot the
>   mistake (move made the wrong way). Medium negatives, write the equation from words (MC), a word problem, sign mistake.
>   Spicy k to 60, a/d to 12, sides swapped, 2 word problems (diver / temperature / share price below zero only where the
>   story makes sense). **Model = the teaching tool's double number line (Sweet + Mild only):** opens on "What it equals",
>   Back shows the build, Show me plays the move on BOTH lines (purple undo; reading forward = orange build copied underneath).
>   Sweet also counts along the bottom line; Mild draws the move only. Answer stays "?" until settled; "What undoes it?"
>   pills read "?" until settled; a wrong first answer runs the model to its end. types[] object shape `dnl-<cat>`
>   (add, sub, mul, div, pair, undo, check, mistake, write, word, negatives) + `level:x` + `scope:x`.
> * **Worksheet** `worksheet-creators/stage-4/algebra/double-numberline.html` on the Number Groups generator's frame. Scope
>   (+− / ×÷ / both), level tick-chips (ladder), division as fraction or ÷, vary forms, other letters, colour/B&W (build move
>   dashed), spacing, D/E scaffold "Undo: ___ on both sides" or answer only, worked example, name/date, key. Sections:
>   A Read the line (printed, orange move, write the move on the bottom pill + the missing value) · B Undo it on the line
>   (printed, purple moves, blank pills on both lines + box under x) · C Draw the line (empty line) · D Solve · E Solve and
>   check · F Write the equation · G Use it · H Spot the mistake · I Make your own · J Fluency (off). Printed lines (`lineSVG`,
>   mm) cap k ≤ 12 and a, d ≤ 8; × ÷ with negative x are drawn turned (0 on the right). `window.__WS__`.
> * Verified (Playwright): quiz 3,000 papers (equations true, scope, ranges, one right MC option, distinct options), every
>   level of all three pages played to 10/10 at 1366×768, 1280×800, 1024×768, 1920×1080, 390×844 with every model step audited
>   (nothing off the board or overlapping, answer never early), marking rules, payload; worksheet 48 random configurations /
>   1,824 questions (nothing past a page or card, equations true, key mirrors the paper, no answers on student pages),
>   PDF pages = preview.
>
> **NEW (2026-11-17): ONE-STEP EQUATIONS – DOUBLE NUMBER LINE REBUILT.**
> `interactive-tools/stage-4/algebra/double-numberline/index.html`, same URL, one self-contained file on the
> Number Groups shell (topbar, board card, side panel, panel/full-screen icons, mini Back/Next). Project doc
> `claude/double-number-line.md`. localStorage `mmt.doubleNumberLine.v1`; test surface `window.__DNL__`.
> Quizzes / worksheet / lesson plan UNCHANGED (Tools menu links them).
> * **Drawn in real pixels** (`layout()` sets the SVG viewBox to the board's size; label sizes from the board's
>   height). The old 1800×620 letterboxed viewBox drew in-between labels at ~10px.
> * **Steps (data, `stepIds`)**: start · build · value · [turn, × ÷ with a negative] · [think, Settings] · solve ·
>   [check, Settings, on]. Scenes are keyed elements tweened by `mix()` (Number Groups' mixer), so Back replays
>   every motion in reverse. Build labels the TOP line (x + 1…, 2x…, 2x/4…); solve fills the BOTTOM line.
> * **Colour = role:** top line blue (expressions), bottom green (numbers), the build move ORANGE (−5, ×3, ÷4,
>   what was done to x, faded once the value is shown), the undo move PURPLE (+5, ÷3, ×4) drawn on BOTH lines
>   (Settings › Show the undo move on both lines). Add/subtract = unit jumps with arrowheads that start at the
>   tick ENDS (meeting at the line made top+bottom read as "equal groups" lenses); ×/÷ = one big arc over the
>   labels; equal groups/parts = grey dashed lenses.
> * **Negatives (× ÷):** the value step shows the known number in RED on the wrong side of 0 (the picture assumed
>   x > 0), hint "Can −12 really be to the right of 0?"; the turn step is a real 3D half-turn of the board
>   (`S.anim.flip`, rotateY to 90°, then the far side is drawn already mirrored so labels read correctly).
> * **The answer never appears before solve** (checked). Statement row 2: think "x = ?", solve "x = 7",
>   check substitution "3 × (−4) = −12 ✓" (negatives bracketed after ×). Panel writes the working: both sides
>   (x − 5 + 5 = 7 + 5) or short (x = 7 + 5), Settings › Written working.
> * Settings: division as fraction or ÷ (board + statement), vary the form (5 + x, 12 = x + 5), predict, check,
>   moves, both lines, label every mark. Board-top switch: Add/subtract · Multiply · Divide · Mixed (keys 1–4);
>   panel: negatives None/Some/Always (N), New question (Enter), **Type your own** (`parseOwn`: x+k, k+x, x−k, ax,
>   x·a, x/d, x÷d, either side, any letter; refuses 10 − x, two-step, non-whole answers). Generation ranges as
>   the old tool (k 3–14; a, d 2–8; |values| ≤ 72). Add/subtract with k > 24 (typed) draws one jump, no unit marks.
> * Verified (Playwright): 18,000 generated questions (equation true, integers, ranges, negative settings),
>   27 parser cases, every step of 14 typed + 27 random questions × both division notations at 1366×768,
>   1280×800, 1024×768, 1920×1080, 390×844 (2,167 frames: nothing off the board, no label overlapping a label or a
>   jump, answer never early, no page scroll on desktop), 64 settings combinations, 29 UI checks (keys, panel,
>   full screen, menus, type your own, persistence, real animations both ways).
>
> **NEW (2026-11-17, latest): MULTI-STEP TOOL — NEGATIVE ANSWERS TURN THE LINE AROUND + A SMOOTHER BUILD.**
> * **x is pictured POSITIVE until there is evidence** (Jeff: "subtracting pronumerals moves right" is only intuitive if you
>   know the answer is negative). An x-term jump (`xterm`) is drawn the way it would go if x were positive (taking away 2x goes
>   LEFT) — `moveGeom` no longer reads the hidden value. A × / ÷ move with no number on the line is measured as if positive.
> * **The evidence is a negative number at a × / ÷ move** (6x = −12, x/4 = −5): two steps before the move (`needsTurn`):
>   `u{i}` "Measure from 0" — drawn to the right of 0 as assumed, the number in RED, hint "Can −12 really be to the right of 0?";
>   `f{i}` "Turn the line around" — a real half-turn of the board (rotateY, as the One-Step tool), every point mirrored across 0.
>   Then `m{i}` from the mirrored picture. `turnScene` is built from `moveScene` with `S.forceSgn`, so every key carries on.
>   When x is negative and an x-term jump came earlier, the turn's tip (or the solution's, if there was no turn) says so:
>   "when we took 2x from both sides, the point really moved to the right, not the left" (`xtermLookBack`).
> * **Build first is smoother (Daniela: "not as smooth as the one-step… blurs the order")**: each build step plays in two parts —
>   the line slides so the last expression is the start (`c{i}`, an id not in the step list, chained in `go()` via `S.anim.legs`),
>   then the new expression is built: + / − counted along one unit jump at a time (n ≤ 12), × groups laid end to end one at a
>   time, ÷ parts cut one at a time. The TOP CARD writes the build out in order while building (x ×3→ 3x +5→ 3x + 5,
>   `buildChainHTML`), so the order to undo it in is on screen; at "s" it becomes the equation.
> * The quizzes keep their earlier copy of the board (Sweet, the only level that draws the line, has no negatives).
> * Verified: 90 questions with negatives always (70 with a turn) and 72 build-first questions, every step drawn inside the
>   board, no undefined text; ui 64 checks.
>
> **NEW (2026-11-17, latest): DANIELA'S FEEDBACK — BUILD IT FIRST IN THE MULTI-STEP TOOL + KEYS ON THE WORKING PANEL.**
> * **Multi-step tool, Settings › Steps › Equation first (`S.set.eqf`, default ON, key E):** OFF = a two-step equation (one
>   side `ops`, the other a number) is first BUILT from x, one operation at a time, before the usual steps: `b0` (x on its own),
>   `b1`…`bN` (each operation as an orange hop/arrow + pill on the line that side lives on, `buildScene`; `builtP(sd, i)` = the
>   expression after i operations). The last built expression carries the equation's own keys (`p0`, `keyT(0)`/`keyB(0)`) so it
>   pans into the "s" scene. Hints: "What has been done to x so far?" → "What was the last thing done to x?". Equations with x
>   on both sides (and 10 − 2x, a `lin` side) always start from the equation. `stageAt` maps b-steps to row 0.
> * **Both equations tools: the Working panel has a footer** (`.wsFoot`): a "Show controls ▾" toggle (`#wsCtlBtn`, folded by
>   default, remembered as `S.set.wsCtl`) that opens a New question button (`#wsNewBtn`) and the same
>   keyboard-shortcut line as the side panel — opening the working panel closes the side panel, which hid both (Daniela couldn't
>   find how to get a new equation). The multi-step key line now lists E.
> * Verified: multi-step ui 64 checks, build mode on all nine types × written-another-way (every step drawn inside the board,
>   build steps only on two-step `ops` equations); one-step ui 46 checks; New question from the working panel in both.
>
> **NEW (2026-11-17, latest): MULTI-STEP EQUATIONS — FIVE STUDENT QUIZZES + STAGE 5 LISTINGS.**
> `online-quizzes/stage-4/algebra/multi-step-equations/` — thin shells `two-step.html`, `two-step-grouping.html`,
> `pronumerals-both-sides.html`, `fractions-harder.html`, `mixed.html` (each sets `window.MSQ = {scope, toolId, tool, title,
> mastery}`) + ONE engine `msq/quiz.js` + `msq/quiz.css` (bump BOTH `?v=` in all five shells). Registry toolIds
> `multi-step-{two-step,grouping,both-sides,fractions,mixed}-quiz`; achievementToolNames `two-step-equations-student-quiz`,
> `two-step-grouping-equations-student-quiz`, `pronumerals-both-sides-student-quiz`, `equations-fractions-harder-student-quiz`,
> `multi-step-equations-mixed-student-quiz`. Scopes: two = axb/xab/bax · group = brk/frc · both = both/bbrk · frac = bfrc/bhard ·
> mix = all nine. The tool's Tools menu links all five; each quiz's menu links the tool, the worksheet and the other four.
> Project doc `claude/multi-step-double-number-line.md`.
> * **The tool's engine AND board (app1 + app2) are copied VERBATIM into `const MS`**, with ONE hook: `S.hide = {i, side}`
>   makes moveScene draw the new number as "?". Change the tool's engine/board → re-copy it.
> * **The level is how much of the tool the student keeps (same on all five pages):** Sweet = DRIVE the double number line:
>   choose each move from four pills (the right one + doing it again / undoing in the wrong order / another operation, with a
>   reason for each), it plays on both lines (choose → move → reset, the tool's own scenes and `mix`), then type the new number
>   in place of the "?"; expand/collect are a press (unmarked). Mild = write the working = under =: a move box under the left
>   side (mirrored on the right) and both sides of each new equation typed (`parseSideIn` reads any linear form; equal but not
>   simplified, or brackets/fraction bar left in, is a free nudge; a rewrite's untouched side is printed). Medium = answer only,
>   every second answer negative, which-move-first MC, check MC, spot the mistake, think of a number. Spicy = negative and
>   fraction answers (MathLive fraction box from jsDelivr, plain box fallback; unsimplified fraction = free nudge), spot the
>   mistake, worded problems (contexts with AR/FA). A question scores only if EVERY part is right first time; Next on an
>   unfinished question = wrong. types[] object shape `msq-<kind>`, `msq-eq-<type>`, negatives/fractions + level/scope/lang tags.
>   No typed answer is saved. Test surface `window.__MSQ__`; `window.__MSQ_FAST__ = 1` skips the board animations.
> * **Trilingual EN/AR/FA** (Counting Strategies convention; `mmt-msq-lang`). Every word is in the `UI` block; think-of-a-number
>   sentences are built per language from the equation's structure (`PH`, `sideWordsL`); the stories carry `t` and `w` in all
>   three. The Arabic and Farsi want a fluent proofread.
> * **Stage 5 listings (Jeff: so Stage 5 teachers find it without going back to Stage 4):** MA5-EQU-C-01 has the tool, the
>   worksheet (ideas three-steps / one-fraction / word-problems) and the Both sides, Fractions and Mixed quizzes; NEW
>   MA5-ALG-C-01 key (distributive) lists the tool and the worksheet (expanding and collecting inside equations). MA4-EQU-C-01
>   has the Two-step, Grouping, Both sides and Mixed quizzes. toolFamilies: the five quizzes fold into the tool's row. Homepage:
>   five quiz mini cards (Online Quizzes pill 44 → 49). `?v=` bumped: registry (teacher, student, resultUtils), resultUtils,
>   toolLinks, toolFamilies.
> * Verified (Playwright): 1,200 papers (every stage of every equation true, Sweet/Mild positive whole, four distinct move
>   choices with one right, first-move questions never start on a rewrite, think sentences in all three languages, contexts
>   translated), every page × level played right through (10/10) and with a wrong first attempt on every other question (5/10)
>   in EN, AR and FA with no answer on the card early, 30 parser unit checks, payload with no typed answer, 1366×768 and 390 wide.
>   MathLive itself was not loaded in testing (the container blocks the CDN); the plain box path is what was played.
>
> **NEW (2026-11-17, latest): MULTI-STEP EQUATIONS — WORKSHEET CREATOR.**
> `worksheet-creators/stage-4/algebra/multi-step-double-numberline.html` (single file, the one-step creator's frame:
> bands, level tick-chips, lettered types with counts, measured A4 packing, key). Linked from the multi-step tool's
> Tools menu (Student Quiz still greyed), toolLinks "Worksheet maker" rows under MA4-EQU-C-01 and MA5-EQU-C-01,
> toolFamilies row, homepage mini card (Worksheet pill 38 → 39). Project doc `claude/multi-step-double-number-line.md`.
> * **The tool's engine is copied VERBATIM into `const ENG`** (sides, exact fractions, `genType`, `solve`/`exSolve`,
>   `finish`, pieces → HTML). Change the tool's engine → re-copy it. Source for the build lives in the session scratch.
> * **Two controls:** the nine EQUATION KINDS as chips in two families (Two-step: ax ± b, x/a ± b, a(x ± b), (x ± b)/a,
>   b − ax · Pronumerals on both sides: plain, brackets, one fraction, harder) with quick sets, default all five
>   two-step; each section deals the ticked kinds from a shuffled deck. LEVELS set the numbers: Sweet whole ≤ 20,
>   x ≤ 10, nothing rewritten · Mild ≤ 40 · Medium every other answer negative · Spicy negatives + fraction answers.
>   "Write some another way" and other letters from Mild (toggles).
> * **Sections (the picture fades):** A first move printed on a double number line (both pills dashed, new value boxed;
>   skipped for a × / ÷ by more than 8) · B the working = under =, a box for the move under each side (or moves given) ·
>   C draw the first move (empty line) · D solve (+ check) · E spot the mistake (way / one side / x-term on one side /
>   half-expanded bracket / lost sign on a negative bracket / fraction cleared from one term; key names the line) ·
>   F think of a number (sentence built from the equation) · G use it (contexts per kind, "Let x be …") · H make your
>   own (x = target, per family) · I fluency (off). Worked example: 3x + 4 = 19 (or 2x + 5 = x + 9 if no two-step kind)
>   on the line beside the working. Pages that a section continues past get a "Working space" box, not Your turn.
> * Verified (Playwright): 3,888 generated questions (every stage of every solution true, sign/fraction rules per level,
>   mistake line false with the lines before it true, 0 failures), 24 random configurations × 3 spacings (nothing below
>   a page or wider than its card, key mirrors the paper, no answers on student pages), PDF pages = preview.
>
> **NEW (2026-11-17): TAXED BY THE KING — MMT COLOURS + OFFLINE CLASS GAME + RECORDING SHEET.**
> `games/taxed-by-the-king.html`, same URL. Project doc `claude/taxed-by-the-king-offline.md`.
> * **Colours:** the red header, red primary buttons and warm background became the standard MMT navy→blue header,
>   blue `.btn-primary`, MMT page background; card backs, rank/rule buttons and the spinner went blue. The playing
>   cards keep red/black and the King's tax stamp stays red (that is the game, not the chrome).
> * **Firebase is now a DYNAMIC import** (`loadFirebase()`, called when Teacher/Student online is chosen and again
>   in `createRoom`/`joinRoom`). The import bindings are module `let`s filled by it. As static imports a blocked
>   gstatic.com stopped the whole page; offline mode must work with no network. Failure shows `OFFLINE_HINT`.
> * **Offline class game** (third mode card + home button): no devices, nothing saved. The teacher's screen runs the
>   deck with the SAME `applyCardEffect` as online (players `{}`); state is `og` (also put in `localGame` so mini cards
>   and the rules modal see its custom rules). Students stand, sit down to bank, record on paper. Options: students work
>   out the round total (shows "?" until Reveal, default ON), new card rules between rounds (teacher picks rank + rule
>   for the student who banked most), probability panel, Joker negatives. Buttons Start Round / Turn Card (Space) /
>   Reveal total (R) / Everyone has banked. Side panel = **Round log**: every running total per round, the answer key
>   for checking sheets. Test hook `window.__TBK__`.
> * **Tools ▾** (topbar, offline only): Print recording sheet · How offline mode works. **Recording sheet** = A4
>   LANDSCAPE in mm (`buildSheetHTML`, `sheetPages`): header + name/class/date, card-values strip (Joker line follows
>   the game setting), one row per round with a box per card (card on top, running total below), Banked this round,
>   Total bank (= above + banked), worked example row, footer: new card rules · "when did you bank and why?" · final
>   bank. Options saved in `mmtTaxedSheet.v1`: rounds 6/8 (one page) or 12/16 (two pages, same row height), boxes
>   8/10/12, card space, example, strip, rules box, reflection. Printing clones into `#printRoot`; `@media print`
>   shows only it with `@page{size:A4 landscape}`.
> * Fixed: the existing `#gameScreen .controls-row button{padding…!important}` squashed the full-screen icon.
> * Verified (Playwright): page loads and a whole offline game runs to the 4th King with gstatic BLOCKED (0 Firebase
>   requests); every sheet option combination fits its page; PDF = one A4 landscape page; online teacher + student
>   still work through a stubbed Firebase; 1366/1024/390 with no sideways scroll.
>
> **NEW (2026-11-17): CLOSEST TO 100 — LAYOUT REBUILT + ROLL CARD.** `games/closest-to-100.html`, same URL,
> one self-contained file. Game rules, Firestore room shape (`closestTo100Games`) and the online commit functions are
> UNCHANGED (copied verbatim); the page around them is new. Project doc `claude/closest-to-100.md`.
> * **Layout:** three columns ≥1181px — side (turn, score(s), squares-filled bar, 10 roll slots) · board · turn panel +
>   number-sentence log. `--board` = min(860px, 100dvh − 112px, 100vw − side − panel − 100px), so the whole grid is
>   always on screen (1280×720 up). Panel and log are rows 1 and 2 beside the board (`.rightcol{display:contents}`);
>   the log has `contain:size` so it takes only the height the board leaves and can never push into the footer.
>   ≤1180: side + panel above the board (Roll stays near the top); ≤700: one column. Undo moved from the banner to
>   the panel; "Back to menu" is now "Menu" so the banner is one row at 1366. Full-screen icon host is `#turnCard`;
>   no `data-fit` (the CSS sizes the board, two sizers would fight).
> * **Roll card** (`#rollModal`, z 95): darkened + blurred page, two CSS 3D dice (`buildCube`, `FACE_ROT`, spins
>   accumulate so they always tumble forward), then `a × b = [ ]`. The card has its OWN phase (`rollUI.phase`
>   rolling/answer/correct/wrong) so a Firestore snapshot can never close it under the student. Correct → confetti
>   from the card, fades after 1.6s (or a click/Enter), board pulses. Wrong → the answer, a dot array (a rows of b),
>   a strategy line (`strategyText`) and OK; the turn is missed only when OK is pressed (online it is committed at
>   once). Empty/non-numeric Enter costs nothing (the old page counted an empty Enter as a wrong answer).
>   `rollUI.settled` stops the card re-opening for a roll already answered while online sync catches up.
> * **Pedagogy added:** pick a way round (a × b / b × a buttons) then click (mouse) or tap-twice (touch) to place, as
>   well as drag; live "w × h" label on the preview; a wrong-sized drag says what was drawn and what is needed;
>   Pass asks "look again" when the array still fits; log shows running totals; end screen writes the whole game as
>   one addition (+ 100 − total) and a "Talk about it" prompt; grid has bolder halfway lines at 5.
> * Verified (Playwright, stubbed Firebase): full single games at 1366 and 390, pass-and-play (pass check, touch
>   tap-twice, undo, drag), two-browser online room via a localStorage/BroadcastChannel Firestore stub, reduced
>   motion, Arabic, full screen, layout sweep at 10 viewports (grid on screen, log above footer, no sideways scroll).
>
> **NEW (2026-11-16, latest): COLLECTING LIKE TERMS – BUBBLES — STUDENT QUIZ + WORKSHEET CREATOR REBUILT.**
> Same URLs. Quiz: thin shell `online-quizzes/stage-4/algebra/collecting-like-terms.html` + engine
> `collecting-like-terms-quiz/quiz.js` + `quiz.css` (css = the Number Groups quiz's + a bubbles block; bump BOTH `?v=`).
> The old trilingual escape-room quiz was replaced, so **the quiz is English only now** (AR/FA would be a new layer).
> Registry entry, toolId `collecting-like-terms-quiz`, achievementToolName `collecting-like-terms-student-quiz`,
> masteryTopic `collecting-like-terms` UNCHANGED (registry title/notes not edited: that needs the `?v=` chain).
> Test surface `window.__CLQ__`. Worksheet: `worksheet-creators/stage-4/algebra/collecting-like-terms.html` (single
> file, the Number Groups generator's frame copied verbatim). Test surface `window.__WS__`.
> * **Quiz model = the Bubbles tool in the panel (Sweet + Mild only).** `BB` in quiz.js builds the question's terms
>   as bubbles of pieces; students DRAG them (join, zero pairs, unlike refused with a message, rearrange) or press
>   Show me ▸ / ↶. Never marked, never required, and it never prints the answer: a bubble that has changed is
>   captioned "?x" until the question is settled — the student counts the pieces. A wrong first answer plays every
>   move to the end. Ladder: Sweet two kinds all added + numbers only (5 × 7 + 3 × 7 + 2 × 5), one box per kind;
>   Mild taking away, plain numbers, a kind that cancels, the minus sign travels; Medium no model, whole answer typed,
>   ab = ba, missing numbers, three kinds; Spicy x and x² apart, below zero, numbers only with three kinds, make your
>   own (four terms, one taken away). **Answer boxes say what they hold (Jeff's feedback):** "[ ] groups of x + [ ] groups
>   of y" (ones: "[ ] ones"), and an "All together = 5x + ?y" line rebuilds the answer live from what is typed
>   (`it.grp`, `grpPreview`). The worksheet does the same: "___ groups of n + ___ groups of j", then "All together =
>   ___"; the key writes "7 groups of n + 5 groups of j = 7n + 5j". Long box lines wrap the question above the boxes (`.ansEq.two`). Marking as
>   Number Groups (equal-but-not-collected, 0 terms and 1x are free nudges); x² typed as x^2 or x². No letter e.
>   types[] object shape `clt-<cat>` (collect, unlike, numbers, value, take, zero, below, like, missing, mistake,
>   build) + `level:x`.
> * **Worksheet:** A Join the bubbles (printed; ring, count each kind) · B Zero pairs (printed with red dashed
>   taken-away bubbles; cross out) · C Draw the bubbles · D Collect · E Taking away (Spicy can go below zero) ·
>   F Plain numbers · G Groups of numbers (then work it out; key says how many multiplications were saved; × or
>   brackets) · H Look-alikes (ab/ba; x/x² from Medium) · I Missing terms · J Spot the mistake · K Make your own ·
>   L Fluency (off). Answer space "count each kind first" (one short line per kind) or answer only. Bubbles are SVG in
>   mm (`bubblesSVG`), pieces as big as fit one row. Key reasons read "x: 3 + 4 = 7".
> * Verified: quiz 600 papers generated (every box answer positive and re-derived, every typed answer accepted by its
>   own marker, MC exactly one right), all four levels played to 10/10 at 5 viewports, masked captions, Show me, undo,
>   wrong-answer finish, real-mouse unlike refusal and like join, payload with no typed answer; worksheet 5,760
>   questions checked per section rules, 15 layouts with nothing past a page or card, key mirrors the paper with the
>   collected answer in every key card, PDF pages = preview.
>
> **NEW (2026-11-16, late night): COLLECTING LIKE TERMS – BUBBLES REBUILT + THE TWO LIKE-TERMS TOOLS RENAMED.**
> Names (Jeff): `interactive-tools/stage-4/algebra/number-groups/` = **Collecting Like Terms – Number Groups** (count
> the groups); `interactive-tools/stage-4/algebra/collecting-like-terms/` = **Collecting Like Terms – Bubbles** (do the
> collecting by hand). Each is first in the other's Tools menu. Renamed in titles, toolLinks (tools, lesson plans,
> quizzes, worksheets; `?v=` bumped in resources + teacher portal) and homepage cards. `mmtToolRegistry.js` titles NOT
> changed (that would need the registry `?v=` chain). Bubbles tool: same URL, one self-contained file on the Number
> Groups shell; localStorage `mmt.likeTermsBubbles.v1`; test surface `window.__CLT__`. Project doc
> `claude/collecting-like-terms-bubbles.md`.
> * **A term is a bubble of pieces** (3x = three x pieces; −2x a red bubble of −x pieces; a plain number is a pile of
>   1s; Numbers mode: 5 × 8 = five 8 pieces). The board IS the expression in reading order; the big line above is
>   always the current board, with "Simplify …" (the question) above it once a move is made.
> * Drag (pointer events, touch OK): bubble onto like bubble → **join**; onto like bubble of opposite sign → pieces
>   fly onto partners and **pop in zero pairs** ("0" + sparks); one piece → moves across / one zero pair; one piece onto
>   empty space → **split**; bubble into a gap → **rearrange** (the sign travels with its term); onto an **unlike**
>   bubble → shake + toast saying why (x vs y, x vs x² = x × x, groups of 8 vs 5). ab and ba share a key: they join and
>   the ba pieces re-pop as ab. A one-piece bubble always drags as a bubble.
> * **The working** writes one `= …` line per move, named (Join like terms / Zero pairs / Split a term / Rearrange /
>   Move one across); consecutive rearranges collapse. **Show me** (→) = like terms side by side → join same signs →
>   zero pairs → (Numbers) work out each group, add, and the big line ends "= 67". Finish it plays all. Undo (←)
>   restores full snapshots. Done = no two bubbles share a key ("Simplified ✓").
> * Layout: pieces on a hex grid nearest the middle first; one piece size for the board (≤ 72px), largest that fits
>   every bubble + caption; captions MEASURED in the page (hidden `.cap.measure`). The statement is painted BEFORE the
>   layout (its height decides the board's). ≤ 980px the board grows taller instead of shrinking pieces below 30px.
> * Settings: taking away (on), plain numbers, look-alikes, Numbers group size, colour each kind (off — students read
>   the bubbles), split (on), name each move (on). Notation switch Groups of / Times sign / Algebra (3x, 3(7)).
> * **The statement morphs with the board (Jeff's feedback, same night).** Every term and sign in the big line is
>   keyed to its bubble (`data-k` / `data-op`; the question line `data-ok` / `data-oop`, ids in `S.origIds`).
>   `paintText` snapshots the old spans, rewrites, then `morphStmt` FLIPs each span from where it was. On the FIRST
>   move the old line splits in two: one copy shrinks up into "Simplify …", the other slides into the new line. A
>   move sets `S.fx`: `merge {from, to}` (join, zero pairs, a piece emptying a bubble) sends ghost copies of the old
>   terms and the sign between them crashing into the new term, which pops in (or a "0" puffs if nothing is left);
>   `bump` pulses terms whose count changed; `split` makes the new term emerge from its source. A repaint with the
>   SAME html (a resize) does not touch the line, or it would kill a morph in flight.
> * **Numbers only (Settings › Terms are, synced with the panel's Letters / Numbers switch).** Bubbles hold groups of
>   numbers — 5 × 7 + 3 × 7 + 2 × 5 + 2 × 7 + 3 × 5 is collected exactly like 5x + 3x + 2y (typed own accepts 5x7 as
>   5 × 7). Switching to it moves the notation from Algebra to Times sign. After the answer, "Compare with the long way"
>   (on) adds a dashed aside card to the working: every original term multiplied separately, the sum, and "5
>   multiplications the long way · 2 after collecting" — collecting is the multiplicative strategy.
> * **Number Groups got the same "Terms are" select (2026-11-17)** at the top of Settings › New questions
>   (`#kindSel`: Numbers / Letters), synced both ways with the panel's switch and the L key via `setKind` /
>   `paintPanel`.
> * Lesson plan updated (title, controls, Number Groups first). The old quiz/worksheet at `collecting-like-terms.html`
>   are unchanged apart from their listed titles ("– Bubbles") — they are the old ones, worth rebuilding on this model.
> * Verified (Playwright): real-mouse join / zero pair / unlike refused / split / rearrange / undo, a touch drag at 390,
>   Finish it on 300 random questions (every kind's total conserved, Numbers totals re-derived, undo back to the
>   start), nothing outside the board or overlapping at 1366×768, 1024×768, 1920×1080, 1280×800, 390×844, no page
>   scroll above 980px.
>
> **NEW (2026-11-16, night): NUMBER GROUPS — STUDENT QUIZ + WORKSHEET CREATOR REBUILT on the new model.**
> Same URLs. Quiz: thin shell `online-quizzes/stage-4/algebra/number-groups.html` + engine
> `number-groups-quiz/quiz.js` + `quiz.css` (css = the trapezium quiz's + its own block; bump BOTH `?v=` in the
> shell). Worksheet: `worksheet-creators/stage-4/algebra/number-groups.html` (single file, the trapezium generator's
> frame). Registry entry, toolId, achievementToolName `number-groups-student-quiz` and masteryTopic `number-groups`
> UNCHANGED (old quiz was 15 questions, now 10). Project doc `claude/number-groups.md`.
> * **Quiz:** one question + one answer per card; the answer box sits IN the line of maths
>   (`3 × 7 + 2 × 7 = [ ] × 7`, `x + 3x + 6x = [ ]x`), kept on one line by `fitEq()`. Sweet/Mild: the panel is the
>   teaching tool's bars built from the question (`mt`, `sceneOf`, `mix` ported from the tool): step 1 columns, Show me →
>   the pile (+ take away). **The pile's count is "?" until the question is settled**; missing-term questions show
>   the total and the empty (dashed) slots / the red "? taken away" rows. A wrong first answer jumps the model to its
>   end. Medium/Spicy: no model (`.app.noModel`, card full width). Ladder: Sweet count/value/collect/same (numbers then
>   letters) · Mild lone x, take away, missing, "3x + 2x = 5x²" · Medium unlike, two-letter ab, big numbers, which are
>   like terms, give the letter a value · Spicy two kinds each twice, cancel / negative results, "5x − x = 5", write
>   12x as three different like terms (`build`). Whole expressions are typed (`parseExpr`: any order, letters in any
>   order, `*`/`×` ok); equal-but-not-collected, a 0 term, or "1x" is a NUDGE (free), not a mark. Letters drawn as
>   maths italics (`mathItalic`, as the tool); no v (reads as w/u). types[] in the OBJECT shape
>   `{typeId:"ng-…", label, correct, total}` + `level:x`, so "where marks were lost" needs no SKILL_LABELS edit.
>   Test surface `window.__NGQ__`.
> * **Worksheet:** sections A Count the groups (bars printed under each term, numbers) · B Same picture, letters ·
>   C Draw the groups (empty box) · D Collect · E Take away · F Missing terms · G Unlike terms · H Count first, then
>   work it out (big numbers; give the letter a value) · I Spot the mistake (5x², 5xy, 5x − x = 5, 5 × 14, x + 3x = 3x)
>   · J Make your own · K Fluency (off). Options: level tick-chips (ladder), number notation × / brackets / words,
>   "count the groups first" line in D–G (on), units inside numeric bars, two-letter groups from Medium, spacing,
>   colour/B&W, worked example (two piles: 3 × 7 + 2 × 7 + 5 × 7 = 10 × 7 and the same with x), name/date, key with a
>   one-line reason. Bars are SVG in mm (`barsSVG`, `pileSVG`); captions are SVG tspans sized to the column (NOT
>   foreignObject — CSS units inside a scaled foreignObject print at the wrong size). A, B, C, G, H stay two to a row.
>   `window.__WS__`.
> * Verified (Playwright): quiz — 1,200 papers (integer answers, one right MC option, distinct options, expressions
>   parse, no NaN/undefined), every level played to 10/10 with the pile showing "?" until settled, 15 marking rules,
>   first-attempt scoring / free invalid / skip = wrong, payload (no typed answers), no scroll or overflow at
>   1366×768, 1280×800, 1024×768, 1920×1080, 390×844 (63 checks). Worksheet — 25 random settings with every key answer
>   re-derived from the PRINTED text (collect / missing / count / value), bars drawn = counts, nothing past a page or
>   wider than its card, key mirrors the paper, no answers on student pages, PDF pages = preview (27 checks).
>
> **NEW (2026-11-16, evening): NUMBER GROUPS REBUILT — COLLECTING LIKE TERMS AS COUNTING EQUAL GROUPS.**
> `interactive-tools/stage-4/algebra/number-groups/index.html` (same URL; was "Number Pattern", an expression +
> answer box on the old back-pill shell). Now on the trapezium tool's shell (topbar, board card, step story panel,
> panel/full-screen icons, mini Back/Next). Self-contained, no Firebase. localStorage `mmt.numberGroups.v1`; test
> surface `window.__NG__`. Project doc `claude/number-groups.md`.
> * **THE PEDAGOGY (Jeff, 2026-11-16): like terms are MULTIPLICATIVE, not "3 apples + 2 apples".** A term is a
>   number of groups of the same thing; collecting is counting the groups first: a×k + b×k = (a + b)×k. Each term is
>   drawn as that many BARS (one bar = one group; green, the counts blue), so 3 × 7 + 2 × 7 + 5 × 7 is three columns
>   of bars; the bars then STACK into one pile with braces 3, 2, 5 and "= 10 groups of 7". The SAME picture with 7
>   swapped for x is 3x + 2x + 5x = 10x — Numbers/Letters (L) keeps the counts and only relabels the bars.
> * Steps (`stepIds`): read (expression alone, big, centred) · spot (factor green, counts blue) · draw (the sentence
>   rises to the top, columns of bars appear under captions that repeat each term) · collect · [take] · write
>   (= 10 × 7 on the question line) · value (= 70, story compares the long way) — letters end on "simple" (10x, why we stop)
>   and optional "try" (Settings: give x a value; bar labels become the number, both ways agree). **The value is never
>   on screen before the last step** (checked).
> * **Notation switch kept and upgraded:** groups of / × / brackets (keys 1–3), as a segmented control above the board.
>   Sentence tokens carry `data-k` and GLIDE to their new places (FLIP); new words fade in after a .34s delay so they
>   never sit under moving numbers. Brackets: 3(7) for numbers, 3x (1 hidden: x) for letters. Captions under the
>   columns fall back to × on a board too narrow for "groups of".
> * Options (Settings): size of a group 2–9 / 3–12 / big 13–99 (the lesson plan's "what if every 7 were 38?"); two-letter
>   groups; allow a single group; **taking groups away** (one subtracted term: its red bars land on the top of the pile
>   and both fade — `late` elements move first, change after landing); **an unlike term** (groups of 5 or y, drawn a
>   different length — proportional for numbers — in its own pile, "a different size"). Side panel: Groups (total) and
>   Terms steppers with Random toggles, New question (Enter), **Same counts, new group** (G), **Type your own**
>   (`parseOwn`: 3 × 7, 3(7), 3 groups of 7, 4a + a − 2a; at most one unlike and one subtracted term).
> * **Feedback round (Jeff, same day):** (1) letters are WORD-STYLE MATHS ITALICS — `mathItalic()` maps x to U+1D465
>   etc. when `detectMathAlpha()` finds the glyphs (as Complete the Square does); else `.mv` uses a serif with a real
>   italic face. `--mathFont` now leads with Cambria Math, weight `--mathWeight` 500. A synthesised slant of STIX Two
>   Math (no italic face) is what made x look like a leaning plain x. (2) NO "(1 + 3 + 6)x" line: the answer joins
>   the QUESTION LINE (x + 3x + 6x = 10x, numbers = 10 × 7 = 70). The whole line is laid out from the start with the
>   unreached part `.fut` (visibility hidden) so it never shifts; `placeStmt` centres only the visible part.
>   Going into "write", copies of the brace counts fly up and merge into the 10 (`flyCounts`, overlay
>   `#flyLayer`; the take-away count flies too, in red); the x follows. `clearFly()` on every step/repaint.
>   (3) Beside the pile only "10 groups of x" — the "1 + 3 + 6" line was cognitive overload.
> * Board: SVG redrawn per frame from keyed scenes (`scene(id)`), tweened by `mix()` — Back plays the same motion in
>   reverse. Below 560px the board is drawn at a wider virtual width and scaled (and wider again if unlike + take
>   would not fit). First term goes on TOP of the pile so the braces read in sentence order.
> * Keys: →/← step, Space start again, Enter new question (was Enter = reveal, Space = new — changed to match the
>   newer tools), G, L, 1–3, F. Lesson plan updated to the new controls; toolLinks title/note + homepage card text
>   updated (`toolLinks.js?v=` bumped). The quiz and worksheet creator are unchanged.
> * Verified (Playwright): 16,128 generated questions against the rules, every step of 5 configurations × 4 questions
>   at 1366×768, 1280×800, 1024×768, 1920×1080, 390×844 (nothing off the board, sentence clear of the picture, no text
>   overlapping, value never early, no page scroll on desktop), notation text for all three, 19 typed-input cases,
>   keys.
>
> **NEW (2026-11-16, later): FORMULA MODE in the trapezium, triangle and parallelogram tools.** Settings →
> Formula mode (`S.set.formula`, saved; off by default). Every length label becomes a letter (trapezium a, b, h;
> triangle and parallelogram b, h; Rectangle mode l and b; rhombus diagonals x and y, half of one ½y — the NSW
> formula-sheet letters), units drop out (`U()`/`U2()` return ""), the panel steps and the label beside the shape
> build the expression ("Rectangle = (a + b) × h" → "Trapezium = ½ × (a + b) × h"), and the statement line shows
> "Area = ?" until the last step, then the formula. Letters are maths italics (`.app.fm`). The pictures (cuts,
> slides, rows lighting up) are unchanged; the parallelogram tool's running totals and counting digits hide.
> Done with `sym(letter, number)` and a `fmt` that passes strings through. Verified: with Formula mode OFF all three
> tools draw exactly what they drew before (314 frames compared with the old files, within half a pixel); ON: no
> number, NaN or units on any board label over every step of every mode; trapezium layout audit 16,000 frames clean.
>
> **NEW (2026-11-16, last): AREA OF A TRAPEZIUM — THIRD WAY, "HALVE THE HEIGHT" (tool, quiz, worksheet).**
> * **Tool** (mode `mid`, key 3, third mode button): cut straight across halfway up (the cut joins the middles of
>   both sloping sides; pins + equal-halves ticks on both sides), the h label splits into two ½h. The top half
>   turns half a turn CLOCKWISE about the middle of the right-hand side (`turnPoly`, pure rotation with the curved
>   arrow, not slide-then-turn: the pivot is the point being taught) — clockwise because the whole trapezium is on
>   one side of that side, so the moving half never crosses the bottom half (checked for all 11,340 allowed shapes).
>   Its ½h and its a turn with it; a lands beside b → merge into a + b; the parallelogram (lean p/2, `midGeo().PG`)
>   is chopped by `strips()` (lean = p/2 in this mode) into the (a + b) × ½h rectangle; rows (half a row when h is
>   odd: `rectH()`, `rH(j)` in `drawArea`); last step "Turn the top half back" (`BACK` timeline: un-chop, turn back).
>   Statement (a + b) × h/2. **The frame keeps the WHOLE turn on the board in this mode (no caps)** — the sweep is
>   wide, so this mode draws a little smaller. avg/para render byte-identical to before (compared at every step).
> * **Quiz:** third button "Halve the height" in the model panel (`midGeo`, `sceneMid`, `drawHeightMid`,
>   `labelsMid`, `midPose`; frame uncapped for it). New question `qMid` (cat `trap-mid`, "Halve the height" in
>   CAT_NAMES and quizInsights SKILL_LABELS): "…it makes a parallelogram — what is its area?" (= the trapezium's),
>   one on Sweet (iso, even height) and one on Mild (plain, even height). `mkTrap` gained `o.hEven`.
> * **Worksheet:** new section printed as **C Halve the height** (internal key `M`; printed letters from `LT`, so
>   Find the area … Fluency are now D … H): `trapSVG` `show:"mid"` draws the dotted cut halfway up, the pivot,
>   the curved arrow and the dashed landing piece with its a; fill Base __ + __, Height __ ÷ 2, Area __ × __.
>   Even heights on Sweet/Mild. Spot the mistake gained "halved twice". Worked example: avg / para / mid /
>   avg + para / **all three (default)** — three ways print as three columns, a picture over one line each.
> * Verified: tool geometry 11,340 shapes + layout at 4 viewports incl. animation frames; quiz 1,190 play checks +
>   1,000 papers; worksheet 1,920 questions re-derived, 54 papers, PDF pages = preview.
>
> **NEW (2026-11-16, latest): AREA OF A CIRCLE — new teaching tool** at
> `interactive-tools/stage-4/measurement-space/area-of-a-circle/index.html`, on the trapezium tool's shell. Under
> **MA4-ARE-C-01** idea `circles-sectors` (toolLinks row; homepage Interactive card, pill 41 → 42); linked from the
> Tools menus of the circumference, triangle, parallelogram and trapezium tools. Its own menu has Worksheet / Quiz
> greyed. Self-contained, no Firebase. localStorage `mmt.circleArea.v1`; test surface `window.__CIRC__`.
> * **THE MODEL: each half of the circle is a CHAIN HINGED AT ITS RIM CORNERS.** Chord i of a half points at
>   f·(π/2 − (i + ½)θ), θ = 2π/n (`chain(g, sgn, f)`): f = 1 is exactly the half circle, f = 0 lays the chords end to
>   end so the slices hang like comb teeth. Every slice is the same rigid piece at every moment, so the area never
>   changes. The chain is anchored at its MIDDLE (`mid`), which travels from the circle to the shape while it
>   flattens. Interlocked: the bottom comb shifts c/2 (c = chord) and each bottom slice fills the V between two top
>   slices exactly (a triangle r, r, c). Long side n·sin(π/n)·r → πr, height cos(π/n)·r → r.
> * **While a half is part-way open its end slices swing further than its middle,** so `arrange()` measures how far
>   each half reaches and pushes them apart if they would touch (they overlapped by 0.1r before this).
> * Steps: circle (radius r) · cut into n slices (spokes sweep, then white gaps) · go round the rim (2πr, then the
>   halves turn two tones and each rim half is πr) · unroll each half (the circle stays as a dashed ghost) · fit the
>   halves together · [rectangle only] move half a slice: the end slice is cut and its half is picked up (grows,
>   shadow), slid across and set down, so the left end is a vertical radius · measure it (the radius flies from the
>   ghost circle to the end; dashed πr × r target outline) · thinner slices (doubles to ≥ 64: 8→16→32→64, each new
>   count fades in over the old; `enterMore`/`leaveMore` set and restore `S.n`, Back undoes it) · the area (πr × r =
>   πr² inside the shape, the ghost circle refills with "πr²").
> * **Feedback 2026-11-16:** (1) at "go round the rim" each half gets a faint blue DOUBLE-HEADED ARROW round it
>   (`dimCurve` + `dimArrow`, `data-dim`) with its πr pill on the arrow; the arrow is the circle through the half's
>   first, middle and last corners, offset outward, so it straightens WITH the rim while it unrolls and ends as a
>   straight πr arrow above / below the shape. Each arrow stops 5px short of its ends so the two halves'
>   arrowheads meet tip to tip. (2) At "measure it" a COPY of the circle's radius (orange) flies from the ghost
>   circle and ROTATES into place on the shape's end (`radiusEdge`: vertical in rectangle mode, the sloping end in
>   parallelogram mode), its "r" pill riding alongside.
> * **The slice count (4–128, `LIST`) can change at ANY step** (board-top − / + / slider / chips, keys ↑↓ + −) and
>   the picture redraws in place: the drawing scale is fixed for every n and every step (`frameFor` samples every n
>   through the motion). Orientation: circle beside the shape, or above it on portrait/phone — whichever draws it
>   bigger. Settings: finish as rectangle or parallelogram; Formula mode (default ON: r, πr, πr²) or numbers
>   (radius 1–20 in the side panel, area ≈ to 2 dp); dashed target outline; "How close to a rectangle?" panel card
>   (long and short side measured straight, as the slices thin); show the calculation; colour (two tones); units.
> * Verified (Playwright): geometry for all 15 slice counts (circle reproduced exactly, every bottom apex on a top
>   corner, area π by raster at circle / mid-unroll / fitted / evened with no overlap, the evened left end a vertical
>   radius), answer never on screen before the last step, the doubling and its undo, slider at every step, keys,
>   both endings, numbers mode, persistence, render 2 ms at 128 slices, nothing off the board at rest (6 viewports ×
>   2 label modes × 3 slice counts × every step) or mid-animation (3 viewports), full screen, reduced motion.
>
> **NEW (2026-11-16, later): AREA OF A TRAPEZIUM — STUDENT QUIZ + WORKSHEET GENERATOR.**
> Quiz shell `online-quizzes/stage-4/measurement-space/area-of-a-trapezium.html`, engine
> `area-of-a-trapezium-quiz/quiz.js` + `quiz.css` (css = the triangle quiz's + methSeg; bump BOTH `?v=` in the
> shell). Worksheet `worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html` (single file, the
> parallelogram generator's frame). Registry `area-of-a-trapezium-quiz` / `area-of-a-trapezium-student-quiz`,
> masteryTopic `area-of-a-trapezium`; toolLinks Student quiz + Worksheet maker rows under MA4-ARE-C-01
> (`trapeziums-rhombuses-kites`); toolFamilies row; homepage mini cards (Worksheet pill 37 → 38, Quiz 43 → 44).
> * **ONE SHAPE MAKER + ONE DIAGRAM, IN BOTH FILES:** `mkTrap(L, kind, o, used)` and `trapSVG(s, o)` (mm, or px with
>   `o.px`) are pasted into quiz.js and the worksheet — change one, re-copy. Kinds iso / right / lean / plain
>   (`trapKind`). Rules: a ≥ b/4, h between .28b and 1.15b (no slivers), and **no echo** — the answer (area,
>   average, (a+b)h) is never equal to a length on the drawing. **An isosceles trapezium on whole numbers always
>   has an even a + b, so it can NEVER have a half area** — ask for `areaHalf` only on other kinds. Sloping side
>   distractor from TRIPLES (`slant:{side,len}`); `turn` draws the parallel sides up the page.
>   `trapSVG` `show:"avg"` draws the cuts at the middles, curved swing arrows and the dashed rectangle;
>   `show:"para"` the dashed turned copy with its labels. Grid only on upright, whole, nothing-missing shapes.
> * **Quiz levels (10 questions):** Sweet (b ≤ 10, h ≤ 6, average a whole number) and Mild (to 12, whole areas) keep
>   the teaching tool's model in the panel — Average base OR Two copies, a switch in the board head
>   (`#methSeg`), stepped with Show me, never marked, never showing the answer (an "average" question shows "?"
>   in the pill until settled). Medium (to 14, halves, sloping sides, turned) and Spicy (to 20, missing height or
>   parallel side, a "multiplied the parallel sides" mistake) are plain diagrams. types[] trap-avg / trap-para /
>   trap-area / trap-missing / trap-mistake as right/total + level:x (labels in quizInsights SKILL_LABELS).
>   Test surface `window.__ZQ__`.
> * **Worksheet:** A Average base (drawn swing; fill "(_ + _) ÷ 2 =" then "Area = _ × _") · B Half a parallelogram
>   (drawn copy; base, parallelogram, half) · C Find the area · D Work backwards (height, or from Medium a
>   parallel side; whole answers) · E Spot the mistake (forgot to halve / used the sloping side / multiplied the
>   parallel sides / used only one side) · F Draw your own (given area, two ways) · G Fluency (off). Options:
>   level tick-chips (ladder), the four kinds (one stays on), sloping side never/sometimes/often, turned
>   never/some/most (C–E only), unit squares, answer space in C, units, worked example avg/para/both with the
>   formula toggle, spacing, colour/B&W, name/date, key with one-line reasons. `window.__WS__`.
> * Verified: quiz 1,000 papers (ranges, kinds, no echo, 0 fallbacks) + 573 play checks (every level, both
>   stories, no answer early, first-check scoring, payload, fit 1366/390); worksheet 1,680 questions re-derived
>   and 54 papers at 18 configurations (nothing past a page or card, key mirrors the paper with every answer
>   re-derived, no answers on student pages), PDF pages = preview.
>
> **NEW (2026-11-16): AREA OF A TRAPEZIUM — new teaching tool** (a third mode, Halve the height, was added later the same day — see above) at
> `interactive-tools/stage-4/measurement-space/area-of-a-trapezium/index.html`, on the triangle tool's shell
> (same CSS, colours, slide-then-turn `flipPoly`, rows count + label box, Back plays every animation in reverse).
> Under **MA4-ARE-C-01** idea `trapeziums-rhombuses-kites`, homepage Interactive card (pill 40 → 41), linked
> from the triangle and parallelogram tools' Tools menus; its own Tools menu links the worksheet and quiz below.
> * Model: base b on the x-axis 0..b, top a from (p, h) to (p + a, h), a ≤ b − 1. `pRange()` keeps a top corner
>   over the base (p ≥ 1 − a, p ≤ b − 1) and the lean ≤ `over()`: that is what makes Average base valid for EVERY
>   allowed shape (verified 3,240 shapes). Handles: top-left (slide top + height), top-right (top length), base end.
> * **Average base** (keys 1): cut — middles of the sloping sides get a pin and equal-halves ticks, scissors cut
>   straight down (or up for an overhang) through them; swing — each corner piece turns half a turn about its
>   middle point, always round the OUTSIDE (`sign`), the piece's tick lands on the other half's tick; average — a
>   drops and b rises to halfway up, they meet and the number halfway between pops out and drops to the base
>   (blue dashed midline = the rectangle's length); rows; **same** — the corners swing back, "Rectangle" becomes
>   "Trapezium" with the same number. A rectangle starting half a square across (p odd) fades the background
>   grid while it is counted and the last cell is a half.
> * **Half a parallelogram** (key 2): copy slides then turns onto the RIGHT sloping side (Jeff's sketch); the
>   two bottom labels b and the copy's a slide together, "+", pop into a + b; chop at the edge of the base
>   (`strips()`, as the triangle's Two copies); rows; **halve** — number splits, the piece slides back and the
>   copy fades to a ghost: ends on the trapezium with "Trapezium = …".
> * The height starts at a vertical side or a top corner (label inside), and glides to the rectangle's LEFT side
>   (`hEnd`) so the right stays free for the label; `anchorX()` places the label beside the shape's width halfway
>   up, not its widest point. Statement with Show the calculation: (a + b)/2 × h or ½ × (a + b) × h.
> * localStorage `mmt.trapArea.v1`; test surface `window.__TRAP__`. Verified (Playwright): geometry of 3,240
>   shapes in both modes, 16,000 frames at 5 viewports with no label off the board or on another label, 38
>   behaviour checks (real animations, Back, drags, steppers, presets, settings, save/restore, no scroll).
>
> **NEW (2026-11-24): AREA OF A CIRCLE — WORKSHEET CREATOR.**
> `worksheet-creators/stage-4/measurement-space/area-of-a-circle.html`, on the Area of a Parallelogram
> generator's frame (same base CSS copied, bands, level chips, lettered types with counts, measured rows packed
> into 196 × 281 mm pages, "Your turn" fill, answer key, `fitPass`). Single file, no `?v=`. Test surface `window.__WS__`.
> * **π is a RENDER setting, not a question setting**: exact (25π) · π ≈ 3.14 · π ≈ 3 · calculator π, plus rounding
>   (whole / 1 / 2 dp, only for 3.14 and calculator). Changing π, rounding, units or answer space keeps the SAME radii
>   (`sigOf` = levels only), so a teacher can print one set two ways for different groups. "Estimate first (π ≈ 3)" adds
>   a line before each answer (off in π ≈ 3 mode). Answers are `c + kπ` → `val(c, k, o)`; never round an intermediate.
> * **Levels:** Sweet r 2–10 · Mild 2–12 · Medium 5–20 · Spicy decimal radii (x.5, one dp) and odd diameters; work
>   backwards always lands on a whole radius. Answer space in B–D: fill-in steps (A = π × __² …) / working lines / answer only.
> * **Types:** A Slices to a rectangle (the tool's picture: 12 slices fitted into πr by r; length, height, area) ·
>   B Radius given · C Diameter given (halve first) · D Parts of a circle (semi, quarter; ¾ from Medium; sectors with an
>   angle on Spicy, coefficient kept to ≤ 3 dp) · E Work backwards (÷ π, then √; diameter on Medium+) · F Spot the
>   mistake (diameter as radius / r × 2 for r² / π squared too / whole circle for a semicircle) · G In context (pizza,
>   sprinkler, goat, clock, tower, coaster, pond, trampoline, corner sprinkler; pizza comparison from Medium) ·
>   H Shaded regions (off: ring, square less a circle, rectangle + semicircle from Medium) · I Fluency (off).
> * Wiring: the tool's Tools menu row is live (Student Quiz still greyed); toolLinks "Worksheet maker" row under
>   MA4-ARE-C-01 (`circles-sectors`); `toolFamilies.js` entry for the tool; homepage mini card (Worksheet group pill 40 → 41).
> * Verified (Playwright): 720 option combinations (every level × π mode × spacing × answer space, all types on) with no
>   JS errors and nothing past a card or page; answer arithmetic re-derived for r = 0.5–25 in all four π modes and
>   roundings; key screenshots checked in each mode. No student quiz yet.
>
> **NEW (2026-11-11): AREA OF A TRIANGLE TOOL — TWO AREA STEPS AT THE END OF EVERY MODE.**
> `interactive-tools/stage-4/measurement-space/area-of-a-triangle/index.html`. All three modes end on the same
> base × height rectangle, so `steps()` = `storySteps()` + `areaSteps()`: **Count the squares, row by row**
> (`anim:"rows"`: bottom row lights up square by square, other rows cascade, the total pops in a bubble in the
> middle and flies into a label beside the rectangle, "Rectangle = 54" / "Square = 49" when b = h) then **Halve it**
> (`anim:"halve"`, `fin`: rows fade, the total swells, breaks into two halves, one drops away, label becomes
> "Triangle = 27"). `drawArea(sc, phase, t)` is a pure function of t, so Back reverses it. Past the story the
> mode's scene is drawn at its last step with t = 1 (`inArea` in `render()`). Show the calculation puts the working
> in the label ("Rectangle = 6 × 9 = 54", "Triangle = 54 ÷ 2 = 27"); the old ½×b×h pill on the board (`drawFinal`)
> is gone and the statement's answer waits for the halving to finish. `layout()` keeps room right of the
> rectangle for the label (and the height's label) at EVERY step so the scale never jumps (`boxRoom`): it slides
> the drawing left, shrinks ≤ 20%, else `L.boxSide = "above"` (phones, 1024 with calc + units). Row highlights
> are in `gArea` (under the outlines and the height), bubble/label in `gBox`. Never "Parallelogram": no mode
> ends on one (Two copies is chopped into the rectangle first). Rows timing scales with b and h (`rowsTL()`).
>
> **NEW (2026-11-10): THE NASTY GAME — FULL SCREEN LAYOUT.** In `html.mmt-focus` (above 700px) the page
> fills the window under the slim banner and the game card is centred vertically with an equal gap above and
> below (`--fsGap`, clamp(14px, 3.2vh, 36px)). `fillFocus()` (after every render) tries 1–5 board columns,
> binary-searches the biggest `--cell` (≤ 136px) for which the REAL card height fits, then takes the FEWEST
> columns within 15% of the biggest, so boards fill the height instead of a short strip. Every board keeps a
> hidden placeholder pass button and foot (`.ph`) in full screen, so squares never change size or move
> between rolling and choosing. Normal mode and phones are unchanged (`fitBoards()` as before).
>
> **NEW (2026-11-10): THE NASTY GAME — WORKSHEET CREATOR (paper version).**
> `worksheet-creators/games/nasty-game.html` (new `games/` folder). **Reached ONLY from the game's new
> "Tools ▾" menu** (`#toolsBtn` / `#toolsMenu` in `games/nasty-game.html`) — deliberately NO homepage card,
> NO toolLinks row and `noindex` (Jeff: an option of the game, not a searchable resource). Single file, no `?v=`.
> * Prints a score sheet to play with a die and pencil. Options: players 2–4, rounds 1–10, **winner** dropdown
>   (largest total · smallest total · number of wins, biggest / smallest number wins a round · closest to a
>   target (each round) · closest TOTAL to a target (after every round; own stored value `sumTarget`, suggested
>   rounds × a mid board, capped at the real biggest total the die allows) · closest to the average, 3+ players only), squares 3–6, 0–2 after the point, place names
>   (words / Th H T O / numbers / both / none), what students roll (1–6 die · 0–9 die · printed 0–9 spinner page ·
>   printed 0–9 digit cards page), one sheet per group or per player, toggles: how to play, circle passed digits,
>   expanded form, "best you could have made", talk about it, names/date, teacher notes page.
> * Rules text matches the game (keep or pass; a passed digit must be taken; play carries on from the passer).
>   Group sheet: one card per round, "Player r rolls first" rotates. Player sheet: one row per round, each its own
>   block so it can run onto page 2 (`paginate()` repeats the column head there; `keepNext` stops a lone head).
> * Pages are packed by measuring in an unzoomed `#probe` page. Place-name font is sized from the widest word
>   measured on a canvas (`labelFont`) so labels never touch. Nothing is random: every change re-renders.
>   Settings in `mmtNastySheet.v1`. Test surface `window.__WS__` (`set(opts)`, `defaults`).
> * Verified (Playwright): 432 option combinations — no page body overflowing, no row/label wider than its
>   column, round/row/badge counts, average refused at 2 players, no orphaned head; PDF page count = preview;
>   game banner height unchanged at 390–1920 with the Tools button; menu opens/closes (Esc, click away), sits on
>   screen at 390, link navigates.
>
> **NEW (2026-11-04): FRACTION OF AN AMOUNT — STUDENT QUIZ.** `online-quizzes/stage-3/number/fraction-of-amount-division.html`
> (thin shell) + `fraction-of-amount-division-quiz/quiz.js` + `quiz.css` (css copied from the parallelogram quiz —
> bump BOTH `?v=` in the shell). Area-quiz pattern: ONE question + ONE answer; calc questions show the expression
> big with the box after "=". Registry `fraction-of-amount-division-quiz` / `fraction-of-amount-division-student-quiz`,
> topics number, Stage 3, masteryTopic `fraction-of-amount-division`. Test surface `window.__FQ__`. Project doc
> `claude/fraction-of-amount-quiz.md`.
> * **The panel is the tool's bar** (whole → cut into b parts named 1/b → shade a, bracket "a parts"), stepped with
>   Show me, never marked, **never showing a value**. Once cut, every part has a typing box (`#jots`): type in one
>   and every part fills (equal parts); not saved. Ones button for amounts ≤ 60 (on at Sweet). "Which is the
>   same?" shows ONLY the whole (cutting it would give the option away; options plain ink). Back-to-the-whole shows
>   the bar cut + shaded, the given bracketed under, "?" on top. Wrong first answer → model to its last step.
>   `ResizeObserver` also watches `.boardHead`: a longer step caption can wrap it and the board must re-fit.
> * **Levels:** Sweet unit, halves/quarters/fifths/tenths, one part 2–6, 1/b of n + n ÷ b, ones on · Mild unit +
>   thirds/sixths/eighths, one part to 12, 1/b of n, n ÷ b, n/b, which-is-same, one back-to-whole · Medium non-unit,
>   all five forms, which-is-same both ways, a word problem · Spicy any to twelfths, one part 6–25 (≤ 300), mixed
>   forms, 2 back-to-whole, 2 word problems. MC distractors carry values so none equals the answer.
> * types[]: fa-unit / fa-nonunit / fa-same / fa-whole / fa-word as right/total + level:x (SKILL_LABELS added).
>   Bumped: mmtToolRegistry (teacher, student, resultUtils) → resultUtils (teacher); quizInsights → analytics.js →
>   teacher; toolLinks (resources, teacher). Student quiz rows under MA3-RQF-02, MA3-RQF-01, MA3-MR-02,
>   MA4-FRC-C-01; homepage quiz card (pill 42 → 43); the tool's Tools menu and the worksheet intro link to it.
> * Verified: 480 papers (sets, ranges, unit/non-unit, every expression and MC option re-evaluated), every level
>   to 10/10 with no answer on screen early and no value in the model, scoring rules, jots, ones, payload keys,
>   fit at 1366×768 / 1280×800 / 1024×768 / 1920×1080, 390 wide. Test with reducedMotion or the model animations
>   make a run take ten minutes.
>
> **NEW (2026-11-03, later): FRACTION OF AN AMOUNT — WORKSHEET CREATOR.**
> `worksheet-creators/stage-3/number/fraction-of-amount-division.html`, on the Area of a Parallelogram
> generator's frame (same base CSS copied, bands, level chips, lettered types with counts, measured rows
> packed into 196 × 281 mm pages, "Your turn" fill, answer key, `fitPass`). Test surface `window.__WS__`.
> Listed as "Worksheet maker" beside the tool under MA3-RQF-02 (fraction-of-quantity + build-whole),
> MA3-RQF-01, MA3-MR-02, MA4-FRC-C-01; first row of the tool's Tools menu; homepage Worksheet Creator
> card (pill 36 -> 37). `toolLinks.js?v=` bumped in resources/index.html and portal/teacher.
> * **Levels set the size of ONE PART** (Sweet 2–5, Mild to 10, Medium 6–12, Spicy 11–25, amount ≤ 300);
>   the **Fractions** select (Stage 3 halves/quarters/fifths/tenths default, + thirds/sixths/eighths, any to
>   twelfths) sets the denominators. Random fractions are simplest form; A is unit fractions, B–F never.
> * **Sections (the bar fades):** A One part is a division (bar cut, fill each part, ⅕ of 20 = 20 ÷ __ = __)
>   · B Divide, then multiply (cut + shaded: one part, then a parts) · C Draw the bar (uncut bar, whole
>   bracketed) · D Write it five ways (from the fraction to a × 1/b of n, a × (n ÷ b), (n ÷ b) × a, n/b × a; and
>   from a form back to the fraction; "fill the gaps" or "write each form on a line") · E True or false (2 true
>   from a × (n ÷ b), (n ÷ b) × a, n/b × a, a × 1/b of n, n ÷ b × a, (a × n) ÷ b; 2 false: swapped top/bottom, one part
>   only, never divided — all whole-valued, never two "swapped" on one card) · F Spot the mistake (swap /
>   stop at one part / never divided / added the top number) · G Use it (12 contexts, bike ≤ 120, movie ≤
>   180) · H Build the whole (bracket under the shaded parts, "?" on the whole) · I Fluency (off; five
>   forms rotating, 3 a row). D/E/G never go 3 across.
> * **Gaps are ruled lines, never boxes** (teacher rule from the multiplying-fractions creator); a fraction
>   to write in is just the fraction line with room above and below. Colour = role (amount blue, parts
>   purple, taken orange) as on the tool; E and F statements are plain ink so colour can't give it away.
> * Bars are SVG in mm (`barSVG`): whole bracket above, optional bracket under the taken parts, ⅕ names,
>   ones lines only where they are ≥ 1.5 mm apart.
> * Verified (Playwright): 1,920 generated questions per run re-checked (sets, ranges, divisibility,
>   simplest form, unit/non-unit per section, every E statement re-evaluated from its own text), six
>   configurations with nothing past a page or wider than its card, key mirrors the paper, every answer in
>   its key card, no answers or values on student pages, PDF pages = preview.
>
> **NEW (2026-11-03): FRACTION OF AN AMOUNT — DIVIDE, THEN MULTIPLY.** Teaching tool
> `interactive-tools/stage-3/number/fraction-of-amount-division/` (self-contained, no Firebase, test
> surface `window.__FOA__`). Listed under **MA3-RQF-02** fraction-of-quantity (home, tag on the board),
> **MA3-RQF-01** fraction-division, **MA3-MR-02** brackets-order + equivalent-sentences, and
> **MA4-FRC-C-01** multiply-divide; homepage Interactive card (pill 39 -> 40).
> * **Steps:** whole bar holding the amount → cut into b parts ("?" in each, the amount lifts into a
>   bracket above) → each part shows n ÷ b → (a > 1) the a parts turn orange → answer: bracket under
>   them reads a × v = ans and a copy flies to the sentence's `?`. A unit fraction skips the take beat.
>   The answer is never in the sentence before the last step (one part IS visible in the bar — that is
>   the method).
> * **Colour = role in BOTH notations:** amount blue, denominator/÷ purple, numerator/× orange, one
>   part teal, answer green. **"Write it as"** switch (or T) FLIPs each number token (`data-k` a/b/n/
>   eq/ans) from ⅖ of 20 to 2 × (20 ÷ 5); a unit fraction's ops form is just 20 ÷ 5 (the 1 fades out).
>   In ops form the bracket carries its value underneath from the "one part" step (order of operations
>   made visible). Both notations share one sentence height (`.sentence{height:2.2em}`) so the board
>   never jumps. Settings: written as 2 × (20 ÷ 5) or 20 ÷ 5 × 2.
> * **Numbers:** Stage 3 default = halves, quarters, fifths, tenths (the syllabus list); + thirds,
>   sixths, eighths; or any 2–12. Random fractions are in simplest form; ONE PART is kept 2–10 (a
>   tables fact) or 6–25, amount ≤ 300. "New amount" (A) keeps the fraction. "Your own" accepts
>   a ≤ b ≤ 12 and refuses amounts that don't share into whole parts, suggesting the nearest two.
> * **FIVE FORMS + FOCUS VIEW + SPACE (Jeff, 2026-11-03):** the switch has five forms (`NOTATIONS`) —
>   frac ⅖ of 20 · unit 2 × ⅕ of 20 (2 groups of one part; the "⅕ of 20" is the `grp` that carries the
>   value underneath; its "1" is token `one`) · ops 2 × (20 ÷ 5) · ops2 (20 ÷ 5) × 2 · quot 20⁄5 × 2 (the division written as a
>   fraction; the fraction line groups it, so no brackets). For a unit fraction unit = frac and ops = ops2,
>   so `avail()` drops unit and ops2 and `eff()` shows them as frac / ops. Keys 1–5 pick one, T
>   cycles; in the focus view ←/→ (and ↑/↓) cycle the forms. The old Settings choice "20 ÷ 5 × 2" was
>   removed (it nearly duplicated ops2). The panel has New amount · New question · Your own; the
>   board row stays one line by compacting the form buttons, hiding the "Write it as" label (shown in the
>   focus view) and showing "Your own" as its icon below 1400px. **Focus view** (corner icon or F): the sentence card
>   morphs to the middle of the screen over a dark veil (`.focusVeil`, rgba(15,23,42,.82)); a
>   placeholder `#eqPh` holds its place so nothing underneath moves, and closing morphs it back.
>   Classes: `fx` = fixed/centred geometry, `big` = the large type (removed first on close so the
>   fonts shrink while the box flies home). The closing WAAPI animation uses fill:forwards and MUST be
>   cancelled in `finish()` — left on, its left/top act as relative offsets on the card. Next/Back and
>   O are off while focused (the bar is hidden); Space, A, T, 1–5 still work. **Space = New
>   question** (was Next); Next is → or Enter.
> * **Ones** (O / board button): faint unit lines inside each part, amounts ≤ 120 only. Record panel
>   on by default; "Check: the parts make the whole" and "The other order: multiply first" off.
>   Settings saved in `mmt.fracOfAmount.v1`.
> * Verified: 318 Playwright checks (generation rules at every setting, every step in both notations
>   and both forms, answer hidden until the end, fit with no scroll at 1366×768 / 1280×800 / 1024×768 /
>   1920×1080, labels and numbers inside the bar, input refusals, ones counts, animated Back mid-flight,
>   390 px phone). Possible next: improper fractions (two bars).
>
> **NEW (2026-11-06): THE FIVE OLDER WHOLE-TOPIC QUIZZES WEAR THE NEW LOOK.** Integers, FDP, Algebraic
> Techniques, Equations and Angle Relationships load `online-quizzes/stage-4/topic-quiz/legacy-skin.css` +
> `legacy-skin.js` (`data-title` = the top-bar title) at the end of `<head>`. The script only MOVES their own
> elements (ids unchanged): adds the dark MMT top bar, moves the language picker, account chips and level chip
> into it, turns `.progressRow .bar` into the thin strip under the bar, puts `.topRow` (Reset / Start again)
> beside "Question n/m", and moves `#mmtSubmitSlot` next to Skip. The CSS hides the big blue `.banner` and
> restyles the card, question box, inputs and buttons with engine.css's colours (every rule starts `body …`
> to outrank the quiz's own; the nav row needs `!important` against an inline `justify-content:center`).
> Change either file → bump its `?v=` in all five pages. Also fixed: Algebraic Techniques' "Write an
> expression for" prompts showed a stray closing quote (`splitPromptHTML` regex missed `”.`).
>
> **NEW (2026-11-05): ASSIGNED TASKS ARE LOCKED + EARLY SUBMIT ACTUALLY SAVED + QUIZ AUDIT.**
> * **A task counts only attempts made from ITS OWN LINK.** `recordFitsTask(r, task)` in
>   `portal/shared/quizInsights.js` is the ONE rule, used by the student portal (`taskAttempts`), Manage
>   Tasks (`dashCompleters`) and analytics (`taskRecords`): same toolId, made after `assignedAt`, and if the
>   record has an `assignmentId` FIELD it must equal the link's `aid` (Integers' builder calls it `id`);
>   older records without the field count only at the task's level. Every whole-topic quiz now ALWAYS saves
>   `assignmentId` ('' when opened as a plain quiz), so playing the open quiz at another level never ticks a task.
> * **Whole-topic quizzes are always set through the builder** (overview card has one "＋ Set this quiz ›"
>   button; `toggleWholeQuiz` redirects BUILDER_IDS to `otOpenBuilder`). So every task has a level + a locked link.
>   Old plain-URL whole-quiz tasks still work (no level → anything counts).
> * **In-page lock.** Shared engine: `lockToTask()` hides Change level, the level menu, Tools and the footer,
>   makes the brand non-clickable, and the certificate gets "Back to my dashboard". The five older quizzes load
>   `portal/shared/taskLock.js?v=…` in `<head>` with `data-restart` (those buttons RELOAD the task link =
>   "↻ Start this task again") and `data-hide` (hidden AND click-blocked). Does nothing on a plain URL.
>   Angle Relationships and Equations were the ones that opened the level menu from a task.
> * **BUG FIXED: early submit fields were being thrown away.** `quizClient.saveAchievement` (every quizAuthUI
>   quiz) and the own-save code in Integers, FDP and Angle Relationships built records from a fixed field list
>   that lacked `completion/quizLength/attempted/coverage/countsToMastery`, so a part-finished 3/3 saved as a
>   finished 100% and counted as a best. They now pass those (and `assignmentId`) through. quizAuthUI now imports
>   `quizClient.js?v=…` → a quizClient change bumps quizAuthUI's ?v on all 23 pages that load it. Other bespoke
>   quizzes outside these 16 may still have their own field lists — check before trusting their partials.
> * Student dashboard: a task whose latest attempt was submitted early says "You submitted early (n of m
>   answered)…" with a "Finish it" button. Early-submit certificate on the shared engine: 📝, no confetti, no %.
> * Early submit button now has a `#mmtSubmitSlot` beside Reset in FDP, Algebraic, Equations, Angle (it was
>   pinned over the top-left corner).
> * **Card layout (shared engine):** column 1060px, prompt column max 780px when no diagram, Check button and
>   symbol keys on the SAME row as the answer box (engine moves `#checkBtn` into `.inRow`, back to the nav row
>   before clearing). Line labels on the graph grid sit off the line at right angles, away from crossings.
> * **Audit fixes in shared Revision Generator engines (also improve printed papers):** area — vertical
>   dimension labels anchored clear of the arrow, triangle/parallelogram height labelled beside the dashed height
>   (no arrow crossing the side), kite/rhombus diagonal labels on their diagonals, sector radius label off the
>   radius and narrow-angle label under the vertex; pythagoras — isosceles slant labels outside the sides, ladder
>   `footRatio` draws in proportion; volume — prism height label clear of the edge; geometry — long angle labels
>   (e.g. (2x + 3)°) sit further in. Bank fixes: shapes drawn landscape get longer side horizontal / height ≤ base,
>   isosceles base ≠ legs, no sliver triangles in algebraic angles, realistic gates and coins, plus ~12 wording
>   fixes (1x, −0, "1 part = 7, so 1 part = 7", grammar). Harness 300×/type all pass; play-all 954 checks pass.
>
> **NEW (2026-11-02): WHOLE-TOPIC QUIZZES FOR THE OTHER 11 STAGE 4 OUTCOMES.** Every Stage 4
> outcome now has a whole-topic quiz with **Basic** (D/E foundations) and **Expected** (C, the whole
> outcome) levels and a question-type builder the Teacher Platform drives. The 5 older ones
> (INT, FRC, ALG, EQU, ANG) are untouched; the 11 new ones share ONE engine:
> * `online-quizzes/stage-4/topic-quiz/` — `core.js` (DOM-free: random helpers, formatting and every
>   answer checker; the Node harness loads the same file), `engine.js` (shell, paper, marking,
>   builder, certificate, save), `engine.css`, and `banks/<topic>.js` (one ES module per outcome,
>   calls `MMTQ.run(bank)`). Shells (thin, all identical bar title/bank/engines):
>   `ratios-rates/ratios-and-rates.html`, `number/indices.html`, `algebra/linear-relationships.html`,
>   `measurement-space/{length,pythagoras,area,volume,properties-of-geometrical-figures}.html`,
>   `statistics-probability/{data-classification-visualisation,data-analysis,probability}.html`.
>   Shells load `core.js`, `engine.js`, the bank and the diagram engines they need with `?v=` —
>   **change any of those files → bump its `?v=` in every shell that loads it** (a script that
>   regenerated them lived in the session scratch; the hashes are just the first 8 of the md5).
> * **THREE WAYS IN, BY URL.** Plain = STUDENT quiz (level → question types → go; sign-in is the
>   shared `quizAuthUI.js`, loaded by the engine). `?builder=1` = teacher link builder with the ids
>   the portal drives (`.levelToggleBtn[data-level]`, `#builderTypes input`, `#builderCount`,
>   `#generateAssignmentBtn`, `#assignmentLinkOut`) — KEEP THEM. `?assignment=1&level&types&count`
>   = teacher-set version (no chooser, no Change level). This differs from the 5 older quizzes,
>   whose plain URL IS the builder, so `BUILDER_QUIZZES` rows for the new ones carry
>   `builderUrl` and `otEngine()` / `openSubsetBuilder()` use `q.builderUrl||q.launchUrl`.
>   ⚠ Consequence for the OLD five: a "whole quiz" task stores the plain launchUrl, which for
>   them opens the teacher builder for the student. Not changed here — worth fixing the same way.
> * **DIAGRAMS ARE THE REVISION GENERATOR'S ENGINES** (`/assessment/exam-builder/engines/…`,
>   loaded as plain scripts), configs built by the banks. `drawDiagram()` trims each SVG to its
>   ink (getBBox) and draws at natural size × `scale` so labels are a constant size. Linear uses
>   the engine's own `MMTQ.grid()` (a Cartesian plane students can CLICK to plot on). Geometry
>   imports `question-banks/_shared/figure-helpers.js` so every figure is built from its angles.
>   Change an engine's config shape → check the topic quizzes too.
> * **MARKING (same rules as the newer quizzes):** one question, one answer; only the FIRST check
>   scores; a wrong answer shows the answer + a one-line "why"; Skip = wrong. A **nudge** never
>   uses the attempt: unreadable input, or right value in the wrong form (unsimplified ratio or
>   fraction, not in index form, not in terms of π, decimal when a percentage was asked, a 1 dp
>   question answered as a whole number). Checkers: num (dp tolerance + 3.14 / 22/7 alts), frac,
>   ratio, pi, mono (prime factors / index laws — **x is never a pronumeral in Indices, so an x
>   between factors is a times sign**), coord, plot, linear (`y = mx + b`, any dep/ind letters),
>   mc, tf. Units and $ are ignored in typed answers.
> * **SAVE:** `MMTSave({tool:"<topic>-student-quiz", level:"Basic|Expected", levelKey, score, total,
>   percent, xp…, masteryTopic, types:[{typeId,label,correct,total}…, "level:basic"], …})` — the
>   object shape gives "where marks were lost" its labels with no SKILL_LABELS edit. No typed answers.
>   Early submit is wired (`#mmtSubmitSlot`).
> * **Wiring:** 11 registry entries (the disabled `pythagoras-quiz` placeholder became the real
>   one), 11 `BUILDER_QUIZZES` rows, toolLinks "Student quiz" rows with `ideas` covering every
>   content statement (new keys MA4-VOL-C-01, MA4-DAT-C-01, MA4-DAT-C-02), 11 homepage cards
>   (Online Quizzes pill 31 → 42), `TOPIC_AREA_NAME` gained Statistics & Probability. Every
>   Stage 4 topic in "Set an Online Task" now opens with a whole-topic overview card.
> * **Verified:** harness (every type × 300–1000 generations: own answer accepted by its own
>   checker, no NaN/undefined, MC options distinct, independent re-derivations for powers, roots,
>   prime factors, HCF/LCM, triads, card counts, unknown sides, and every labelled angle in the
>   geometry figures RE-MEASURED from the drawing); Playwright: both levels of all 11 quizzes
>   played end to end at 1366×768 and 390×844 (954 checks each: right/wrong marking incl.
>   click-to-plot, feedback, no broken diagrams, no sideways scroll, payload), the assignment
>   link, builder mode, early submit, and the Teacher Platform's OWN `obDescribe`/`obGenerate`
>   code (extracted from the page) driving all 11 builders, plus `buildCatalogue()` placing each.
> * **The Teacher/Student Platform now load the registry and syllabus files VERSIONED**
>   (2026-11-02, after the new quizzes didn't show on the first load after deploy): the page HTML
>   is network-first but unversioned scripts are stale-while-revalidate in `sw.js`, so a teacher
>   saw yesterday's `mmtToolRegistry.js` / `toolLinks.js`. Now `mmtToolRegistry.js?v=` (teacher,
>   student, and inside `resultUtils.js`), `resultUtils.js?v=` (teacher), and
>   `resourcesManifest.js?v=` / `toolLinks.js?v=` in `loadSyllabus()`. **Change the registry,
>   toolLinks.js or resourcesManifest.js → bump those `?v=` (and resultUtils' after its import
>   changes), plus the two in `resources/index.html`.**
> * Not done: Arabic/Farsi (the older five are trilingual); a full portal run with stubbed
>   Firebase. Project doc: `claude/whole-topic-quizzes.md`.
>
> **NEW (2026-11-01): AREA OF A PARALLELOGRAM & RHOMBUS WORKSHEET GENERATOR** — new
> `worksheet-creators/stage-4/measurement-space/area-of-a-parallelogram.html`, built on the triangle generator's
> frame (same CSS, measureAndPack, pagesHTML, answer key). Levels Sweet 2–10 · Mild 3–12 · Medium 4–12 bigger
> areas · Spicy 5–16 with halves (area questions only; squares never halved; a diagonal is halved only when the
> other is even, so no quarter areas; a labelled sloping side keeps a whole height). Shape switches rect / para /
> rhombus (side + height, TRIPLES) / rhombus by diagonals feed C, E, F, H. Types: A Rows of squares (always grid)
> · B Cut and slide (dotted cut, dashed ghost of where the piece goes, arrow; Rectangle __×__ then Parallelogram)
> · C Find the area · D Rhombus from its diagonals (dashed p × q rectangle, then half) · E Work backwards (whole
> answers, no grid) · F Spot the mistake (sloping side / halved a parallelogram / forgot to halve the diagonals)
> · G Draw your own · H Fluency (off; 2 columns). Sloping-side distractor uses TRIPLES; the "Your turn" prompt
> changes page to page. `shapeSVG()` in mm; side margin grows to fit the widest side label. `window.__WS__`.
>
> **NEW (2026-11-01): AREA OF A PARALLELOGRAM & RHOMBUS STUDENT QUIZ** — shell
> `online-quizzes/stage-4/measurement-space/area-of-a-parallelogram.html`, engine `area-of-a-parallelogram-quiz/quiz.js`
> + `quiz.css` (css copied from the triangle quiz; bump BOTH ?v= in the shell). Triangle-quiz pattern: one question +
> one answer; the panel is the teaching tool's model built from the question's shape on EVERY level (Jeff), stepped
> with Show me, never marked and NEVER showing the answer (no area bubble, no running totals up the side). Levels
> (Jeff's spec): Sweet rect/square/para/rhombus, whole numbers ≤ 12, grid · Mild + rhombus by diagonals (fields
> dp/dq) · Medium 5 of 10 find base/height (grid off on those) · Spicy no grid, halves on area questions only,
> 2 find-a-diagonal. types[] pa-rect / pa-para / pa-diag / pa-missing / pa-diag-missing. Registry toolId
> area-of-a-parallelogram-quiz, achievementToolName area-of-a-parallelogram-student-quiz. `window.__PQ__`.
>
> **NEW (2026-11-01): AREA OF A PARALLELOGRAM & RHOMBUS — new teaching tool** at
> `interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/index.html`, built on the triangle tool's
> shell and conventions (green shape, scissors cut → thin white gap → slide, every animation reversible on Back,
> shape locked after step 1, formula only with Settings → Show the calculation, Space = start again, Enter = new
> shape, →/← step, 1–3 modes, F full screen). Modes: **Rectangle** (array: count one row square by square, then
> the rows with running totals b, 2b, 3b…; squares included) · **Parallelogram** (base b, height h, lean d; one
> cut along the height + slide one base along when |d| < b, strips one base wide when it leans further — `plan()`;
> a rhombus preset uses 3-4-5 / 6-8-10 / 5-12-13 so the sides are whole numbers and get equal-side marks; the
> sloping side is labelled as a distractor when it is a whole number) · **Diagonals** (rhombus p × q: cut along
> both diagonals, the two bottom pieces slide up into the top corners → p × q/2, half the dashed p × q
> rectangle). Every story ends with an extra reveal step (`withReveal()`): the area pops up as a bubble in
> the middle of the shape ("28 square units" / "40 cm²"). Rectangle mode starts pale green and each square
> darkens as it is counted. localStorage `mmt.paraArea.v1`. Test surface `window.__PA__`. Quiz and worksheet generator below.
>
> **NEW (2026-11-01): AREA OF A TRIANGLE WORKSHEET GENERATOR REBUILT** (same URL,
> `worksheet-creators/stage-4/measurement-space/area-of-a-triangle.html`) on the Area Model generator's frame
> (bands, lettered types with counts, rows measured then packed into A4, Your turn box, answer key; CSS copied
> from it). Types: A Half the rectangle (parallelogram when obtuse) · B Find the area (answer line, or working
> lines + answer line) · C Same base, same height (3 triangles between parallel lines) · D Work backwards ·
> E Spot the mistake (forgot to halve / used the sloping side / halved twice) · F Draw your own · G Fluency
> (off). B has NO ½ × __ × __ frame (Jeff): just "Area of triangle = ____", optional working lines above it. Settings: levels Sweet–Spicy as a ladder; right/acute/obtuse toggles; sloping-side distractor
> (TRIPLES); turned triangles; unit squares only when not turned; units; formula in the example toggle.
> `triSVG()` draws in mm and places labels clear of lines (height label inside = on the line on a white
> patch; the sloping side's label picks outside/inside by room). Test surface `window.__WS__`.
>
> **NEW (2026-11-01): AREA OF A TRIANGLE STUDENT QUIZ REBUILT** on the Area Model quiz pattern.
> `online-quizzes/stage-4/measurement-space/area-of-a-triangle.html` is a thin shell; the engine is
> `area-of-a-triangle-quiz/quiz.js` + `quiz.css` (the css began as a copy of area-model-quiz/quiz.css —
> bump BOTH ?v= in the shell). One question + one answer per card (Jeff's rule). Sweet/Mild: the panel is
> the teaching tool's model built from the question's triangle — RECTANGLE story when the height is inside
> or a side, TWO COPIES when obtuse (Jeff's choice, no Slide mode), stepped with the panel's own ◀ / Show me ▸
> (never required/marked); a wrong first answer jumps it to the last step. Medium/Spicy: plain diagram, no
> squares, a sloping side with a whole-number length labelled as a distractor (TRIPLES), halves, Spicy
> missing base/height. 10 questions (old: 15). types[]: tri-rect / tri-area / tri-area-obtuse / tri-missing /
> tri-mistake as key:r/t + level:x (labels in quizInsights SKILL_LABELS). toolId / achievementToolName /
> masteryTopic unchanged. Test surface `window.__TQ__`.
> Teaching tool keys (Jeff, 2026-11-01): Space = start the steps again, Enter = new triangle, →/← = step.
>
> **NEW (2026-10-31, revised 2026-11-01 from Jeff's feedback): AREA OF A TRIANGLE TOOL REBUILT.**
> `interactive-tools/stage-4/measurement-space/area-of-a-triangle/index.html` (same URL), on the Area Model
> tool's shell. Apex (a, h) on base [0,b]: drag the top or the square at the end of the base. Three modes,
> each a step story; EVERY animation also runs backwards on Back (`animate(dur, t0, t1)`).
> **Rectangle** = acute/right ONLY (greyed out when the height is outside; dragging past the base switches
> to Two copies via `guardRect()`): triangle → dotted height + scissors cut, halves part by a white strip
> (one step) → a PALE copy of each piece slides then turns into place, then the halves slide back together
> (the seam fades), then the dotted height slides out to the rectangle's nearer edge (Jeff, 2026-11-05;
> the quiz model does the same; flipjoin/join 3600ms: flip t/.62, join .64–.80, height .84–1).
> Settings → Triangle colour (2026-11-05): `PAL` green/teal/blue/purple/pink/grey copied into `C` by
> `useColour()`; the light half/halfS of the same colour is used for every copy/rectangle; S.set.colour saved.
> (right-angled: sloping side marked, one pale copy). Jeff wants exactly these 3 steps.
> EVERY copy in the tool moves in TWO separate motions (`flipPoly()`, name kept): a clean straight slide
> (half way towards its place, no turning), then a half-turn about Q = M + v/2 so it lands exactly where a
> half-turn about the shared edge's midpoint M would. Jeff tried a reflection/page-turn flip and rejected
> it — slide then turn is clearer for new learners. `frame()` reserves (capped) room for the motion so the
> scale stays fixed through a mode's steps; `.boardCard` clips. **Two copies**: copy onto the LONGER
> slanted side (`paraInfo()`), then
> chop at the edge of the base and slide (`strips()`; more chops for long leans); the pale pieces are
> drawn first so the triangle's edges stay dark, and the dotted height glides with the pieces to the
> rectangle's nearer edge (never just disappears). Triangle green is dark (`C.tri`) so it pops. Once the
> steps start (step > 0) the triangle is LOCKED: no handles, no dragging (the panel steppers/presets restart
> at step 1). After a scissors cut the pieces part by a thin white strip. No dark outline on the finished
> rectangle in any mode. **Slide the top**: NO
> stripes/layers — triangle → top slides along the dashed line to a right angle → pale copy slides then turns over
> the sloping side to complete the rectangle; dragging after the slide restarts the story. Colours:
> green = the triangle, faded green
> = what it is half of. **Settings → Show the calculation is OFF by default and hides every ½ × b × h**
> (the line above the board, the step calculations, the area on the board) so the class can notice and
> wonder. Settings in localStorage `mmt.triArea.v1`. Test surface `window.__TRI__`.
>
> **NEW (2026-10-31, latest): AREA MODEL — BOTH STUDENT QUIZZES REBUILT on one engine.**
> `online-quizzes/stage-4/measurement-space/area-model.html` (Multiplication, `AMQ.focus="area"`) and
> `.../perimeter-area-rectangle.html` (Area & Perimeter, `focus="both"`) are thin shells; the engine is
> `area-model-quiz/quiz.js` + `quiz.css` (bump their `?v=` in BOTH pages).
> **Jeff's rule for this quiz: the card is ONE question and ONE answer space, nothing else** — no
> prompt bar, no step headers, no instructions, no note under the board. One quiet line under Check
> ("→ Split the area model if it helps") turns into the feedback once marked. The live area model on
> the right is an OPTIONAL helper: students may split it (click a ruler, drag, drag off the end) and
> jot each piece's product in dashed boxes over the pieces (`#jots`, `it.scratch`) — never required,
> never marked. A wrong answer on an unsplit rectangle splits the model by place value to show the
> working. The Area & Perimeter page has an Area / Perimeter switch in the board's head (hidden on
> missing-number questions). Only the FIRST check scores; Check again lets them fix it; empty check
> is free; Next on an unanswered question = wrong. Board height set by `fitBoard()` (no page scroll at
> 1366x768). types[]: `area / backwards / composite / perimeter / reasoning` as `key:right/total` +
> `level:x` (a step can count to two skills via `cats`). toolIds, achievementToolNames and
> masteryTopics UNCHANGED. Test surface `window.__AMQ__`.
>
> **NEW (2026-10-31, later): AREA MODEL — WORKSHEET CREATOR REBUILT.**
> `worksheet-creators/stage-4/measurement-space/perimeter-area-rectangle.html` (same URL), on the Order of
> Operations generator's shell: bands, type cards with examples, 196 × 281 mm pages, measured packing, answer key,
> B&W, "Your turn" fill (threshold 44 mm), `fitPass`. Test surface `window.__WS__`.
> * Controls: focus Area / Perimeter / Both (hides the other focus's sections; F, G ask for the chosen one);
>   six level TICK-CHIPS (ladder, easiest first, last can't be unticked, quick sets); splits Drawn PV / Drawn mix /
>   **Fade out** (default; head says "From question N, draw the splits yourself") / Blank; unit squares where they
>   fit (to scale when both sides ≤ 60 and a square ≥ 2.2 mm) else open models with a minimum part width; perimeter
>   working (tens & ones / double half / alternate / box); units; spacing 2/2/3 a row; colour/B&W; "20 × 10" in
>   each piece; worked example; name/date; key. Matchstick Troubles PDF linked in a note.
> * Sections A Multiply with the model · B Two splits, one answer · C Missing numbers (find sides from products;
>   harder variant one part missing each side) · D Add the edges · E Make a ten (one side split at 10 − ones digit)
>   · F Cut-out shapes (corner = same perimeter, notch = longer; key gives whole − gap) · G Fluency (off).
> * Every model in a section shares ONE mm box, so card heights (and the packing) are stable. Settings that change
>   WHAT is asked re-roll (`sigOf`: focus, levels, splits, perimeter working); looks-only settings don't.
> * Wiring: homepage mini card retitled + `area model` search words; toolLinks "Area Model — Worksheet Creator"
>   rows under MA3-MR-01, MA3-2DS-02, MA3-2DS-03 (composite), MA4-ARE-C-01, MA4-LEN-C-01.
> * Verified: 70 random option sets (1,084 questions) — answers re-derived (unit-square count for F), C solvable,
>   key mirrors worksheet, nothing past a page or wider than its card; full counts at every level × split mode;
>   PDF pages = preview.
>
> **NEW (2026-10-31): AREA MODEL — MULTIPLICATION & PERIMETER (rebuild of the old "Area Model Splitter").**
> Same URL, `interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/index.html`, rewritten in the
> current shell (mmtTopbar, board card + side panel). One self-contained file, SVG board, test surface `window.__AM__`.
> * **Purpose (Jeff):** partitioning with the area model for MULTIPLICATION first; the same splits break each edge into
>   parts, so perimeter becomes an ADDITION strategy (place value or non-standard partitions). Two modes share the cuts:
>   **Multiply** (pieces, partial products, "Add the parts") and **Perimeter** (edge chips; strategies Walk round /
>   Tens & ones / Double half / Your order — tap edges in any order, "a ten!" flagged).
> * Splits: click a ruler (top/left) to add, drag a handle to move (snaps to whole units, magnet to multiples of 10),
>   drag off the end or double-click to remove; or type `20 + 3` in the side panel; Place value / Into tens / Unsplit
>   buttons. Up to 12 parts a side, sides 1–999. Pieces of the same size share a colour and group in the working
>   (`12 × 100 = 1200` for 40 × 30 into tens). "Ways we've found" logs every finished method per question.
> * Remove pieces (old eraser) keeps the shape ONE piece with no holes (`removalProblem`), so the perimeter is one
>   clockwise loop (`boundary()`, starts top-left). Double half is disabled once pieces are removed.
> * Drawing: to scale with unit squares (≤ 100 a side). Thin rectangles, or slivers under 18px when a side > 100, switch
>   to an OPEN model ("Not to scale" tag) whose per-axis map gives every part a minimum width. The layout is FROZEN
>   during a drag (`S.dragL`) so the line stays under the pointer. Board sized to the real page (ResizeObserver);
>   stacked layout ≤ 980px sizes the board to the drawing.
> * Board corner icons (Jeff 2026-10-31): ↺ **clear all splits** (= Unsplit, also puts removed pieces back),
>   **panel toggle** (folds the side panel away, remembered in settings as `panel`), **full screen** (F key: real
>   Fullscreen API where it exists + `.app.fs` board-only layout that hides the topbar and panel; Esc/F leave it).
>   With the panel away or in full screen a small ◀ / Next ▸ pair sits bottom-right of the board (`#miniSteps`).
> * Settings (saved `mmt.areaModel.v1`): six number levels (teen × 1-digit … 3-digit × 2-digit), start whole or split
>   by place value, unit squares, multiplication inside pieces, always to scale, units. Keys: Space/→ next, ← back,
>   A/P mode, N new, Esc.
> * Wiring: homepage card retitled "Area Model — Multiplication & Perimeter" with `area model` etc. in `data-search`;
>   toolLinks rows retitled under MA3-2DS-02, MA4-ARE-C-01, MA4-LEN-C-01 and NEW row under **MA3-MR-01**
>   (ideas partition-multiply, multiply-2-digit); lesson plan wording updated to the new controls.
> * Verified (Playwright, session scratch): 400 random rectangles × random splits × random removals against an
>   independent unit-edge count (area, perimeter, closed loop, half × 2, place-value rows), every strategy's working,
>   real-mouse ruler click/drag/snap/drag-off, piece and chip taps, keys, inline number edit, all six levels, and fit
>   with no scroll at 1024×768, 1280×720/800, 1366×768, 1440×900, 1920×1080 (no sideways scroll at 390 or 820).
>
> **NEW (2026-10-29, night): RESULTS & ANALYTICS REBUILT — QUIZ REPORTS + "WHERE MARKS WERE LOST".**
> The 📊 tile now loads `portal/teacher/analytics.js` (`openAnalytics(ctx)`; ctx = live `all`,
> `students`, `classes`, `dashAssignments`, `teacher` + openModal/head/foot/openStudent/…). If
> the module fails to load, `openResultsClassic()` (the old page, kept) opens instead.
> The maths is PURE in `portal/shared/quizInsights.js` (Node-tested; no DOM/Firebase).
> * **SKILLS = per-question-type marks.** Quizzes save them in FOUR shapes and `skillsOf(r)` reads
>   all of them: types[] `"key:right/total"` strings; types[] objects `{typeId,label,ok|correct,total}`;
>   a `breakdown` map `{type:{correct,total,label}}` (equations); one tag per question
>   `"mild-obtuse-missing-wrong"` (area of a triangle). Everything else in types[] (`level:`, `lang:`,
>   `estimate:`, `kind:`, `op:`, `quadrants:`, `used…Reveal`, `usedten:n/t`) is a FACET (`facetsOf`).
>   Nice names for string keys live in `SKILL_LABELS`. **A new quiz gets "where marks were lost"
>   for free if it saves `key:right/total` strings (or the object shape).** Quizzes that save only an
>   overall score (collecting like terms, factor circles, integer addition, fraction of an amount,
>   negatives, number groups, area model, fraction-to-percentage, adding/subtracting fractions…)
>   show a note instead.
> * A class's skill % = the AVERAGE OF EACH STUDENT'S OWN success rate on that skill (all their
>   attempts), so one student's five retakes don't swamp it. "Under 50%" lists feed the reteach groups.
> * Tabs: **Overview** (KPIs with ▲/▼ vs the previous window; "Worth a look" auto-insights — tasks due
>   ≤ 7 days with students not started, closed tasks with non-starters, each task's sticking-point skill,
>   weakest skill overall, biggest improvement, students quiet 2+ weeks; activity bars + active-students
>   line; Needs attention (avg < 50, drop of 15+ over last 3 vs 3 before, quiet, not started a task due
>   ≤ 7 days or closed; top 15 + Show all); class comparison, click a class to focus) · **Tasks**
>   (open/closed/all cards) · **Quizzes** (every quiz done in the window) · **Skills** (weakest
>   question types across quizzes, topics, topic × class) · **All attempts** (+ Level and Breakdown
>   columns, CSV). Class + window filters are shared; tasks ignore the window.
> * **Quiz report** (`renderReport`): a task report = attempts on that quiz by that class since
>   `assignedAt` (`taskRecords`, same rule as the student portal and now `dashCompleters` in Manage
>   Tasks); otherwise class + window. Started/roster, average best + median, attempts, improved by
>   retrying (best ≥ first + 10), not-started names (copy), where marks were lost, Reteach (≤ 3 weakest
>   skills < 70% with the students under 50% — copy group — plus Teaching tool / Worksheet maker links
>   for the quiz's outcome(s) from `resources/toolLinks.js`, own family first), spread of bests, levels,
>   facets, and a sortable student × skill grid (click a name → `openStudent`, which gets a "← Back to
>   results" button). Export CSV / Copy summary.
> * `?v=` chain: analytics.js imports `quizInsights.js?v=…`; the teacher page imports
>   `./analytics.js?v=…`. Change quizInsights → bump it in analytics.js → bump analytics.js in index.html.
> * Verified: 20 unit checks on quizInsights (all four formats, levels, partials, medians, task window)
>   and Playwright on the real teacher page with stubbed Firebase and a generated 38-student, 2-class
>   dataset across 8 quizzes / 4 tasks: every tab and report renders, numbers match, student round trip,
>   sorting, no errors, no sideways scroll at 1440 or 390.
>
> **NEW (2026-10-29, evening): TEACHER AND STUDENT SIGN-INS NO LONGER SHARE ONE SESSION.**
> Bug: Manage Tasks said "Could not load online tasks: Missing or insufficient permissions".
> Cause: every page used Firebase's DEFAULT app, and Firebase keeps ONE signed-in user per app
> name per browser, shared by all tabs. Signing in as a student anywhere (student portal, any quiz)
> silently turned an open Teacher Platform tab into that student; what was on screen stayed, the
> next read was refused. Fix in `portal/shared/codeExchangeClient.js`: `initPortal(side)` uses a
> NAMED app per side — `"mmt-teacher"` (teacher portal + MMT Screen cloud save) and
> `"mmt-student"` (student portal) — with its own cached profile key
> (`mmt-portal-session-teacher` / `-student`). Side = the argument, else inferred from the path
> (`/portal/teacher`, `/mmt-screen` → teacher; `/portal/student` → student; anything else keeps
> the default app). Quizzes keep the default app. The admin console already used in-memory auth.
> Imports are now `codeExchangeClient.js?v=<md5>` in the two portals and cloudSync.js — the
> student portal imports it TWICE and both URLs must match exactly or it loads two copies.
> One-off cost: a teacher signed in to MMT Screen's Save has to sign in there once more.
>
> **NEW (2026-10-29, later): QUIZZES OPENED FROM THE STUDENT PORTAL SIGN IN BY THEMSELVES.**
> `portal/shared/portalHandoff.js` (`window.MMTHandoff`). A click on any same-site link in the
> student portal (not /portal/ or /game-platforms/ — the Adventure has `?code=`) gets a ONE-USE
> TICKET: `localStorage["mmt-handoff:<nonce>"] = {code, exp: +3 min}` and `#mmt-handoff=<nonce>`
> on the link (`MMTHandoff.link`, added at click time in `addHandoff`). The quiz page takes the
> ticket (deletes it, strips the hash), remembers the code in THAT TAB's sessionStorage (so a
> reload stays signed in), then types the code into the page's OWN code box and presses its OWN
> sign-in button — every quiz still signs in through its normal server exchange. Opened any other
> way (bookmark, history, typed URL, a reused or expired ticket) the quiz asks for the code as
> before — deliberate, for shared school computers. Sign out of the portal clears all tickets.
> * quizAuthUI pages (20): `quizAuthUI.js` loads the helper itself when it sees a ticket and drives
>   `#mmtCodeInput` / `#mmtLoginBtn` ("Signing you in from your dashboard…").
> * Bespoke-login quizzes (15): one tag in `<head>`:
>   `<script src="/portal/shared/portalHandoff.js?v=…" data-input="#studentCodeInput" data-button="#studentLoginBtn"></script>`
>   (ids differ per page). A NEW quiz with its own login needs this tag.
> * **`?v=` CHAINS:** a change to portalHandoff.js → bump its `?v=` in the 15 quiz heads, the
>   student portal AND inside quizAuthUI.js; then quizAuthUI.js changed → bump its `?v=` in the
>   20 quiz pages. (All 20 quizAuthUI tags now carry `?v=`.)
> * Algebraic Techniques, Integers, Angle Relationships and FDP only show a student login on a
>   custom (assignment) link — opened as a whole quiz they go to the teacher builder, as before.
> * Verified with Playwright on stubbed Firebase: portal → Start → signed in on all 16 kinds of
>   quiz page tested (one quizAuthUI page + all 15 bespoke), reload stays signed in, direct open /
>   reused / expired ticket all still show the login, sign-out clears tickets.
>
> **NEW (2026-10-29): STUDENT PORTAL — TASKS STAY OPEN UNTIL THE DUE DATE + BEST SCORE BY LEVEL.**
> `portal/student/index.html` only (no functions, rules or registry change). `taskState(t)` decides
> everything: a task counts a result when its `toolId` matches AND it was made on/after the task's
> `assignedAt` (1 min grace), so an attempt from before the task was set no longer ticks it off.
> Attempted + before `dueAt` (or no due date) = OPEN: ⭐, "Best so far 90% (Spicy) · n attempts",
> a "Try again" button. Attempted + past due = closed ✅ "Done", no button. Never attempted + past
> due = "Overdue" but still startable (as before). Each task row has a `<details class="lvls">`
> dropdown: one row per level played (best counted attempt, score, attempts, last tried), easiest
> first via `LEVEL_ORDER`. Level = the record's `level` name, else `levelKey`, else a `level:x` tag
> in `types[]` (`levelOf`). Part-finished attempts below the coverage floor count as attempts but
> never as a best. A custom-subset task whose `launchUrl` has `?level=` shows that level tagged
> "Set by your teacher" (even before it is tried) and its headline best is that level's. Next-up
> card offers "Beat your best" when nothing is untouched. Coming back to the tab (>15 s since the
> last load) re-reads results so a new best shows without a reload; open dropdowns stay open.
> The login pop-up still lists only tasks not yet attempted. Below 600px the chip + button drop
> under the text. Verified with Playwright on stubbed Firebase at 1366 and 390.
>
> **NEW (2026-10-28, later — NEEDS A FUNCTIONS DEPLOY): STUDENTS & CLASSES — EDIT, MOVE, REMOVE.**
> * **Two new Cloud Functions** in `game-platforms/mills-maths-adventure-source/functions/index.js`
>   (the functions now live in THIS repo): `updateStudentForTeacher({studentCode, firstName,
>   surname, className})` and `manageStudentsForTeacher({studentCodes, action, className?})`,
>   action archive | restore | move, ≤300 at once. Both take the teacher from the claim and
>   only touch students whose `teacherCode` matches; others are reported as `skipped`.
>   Moving into a new class creates its `classes` doc (`ensureClass`). **No rules change.**
>   Client wrappers: `updateStudent`, `manageStudents` in `codeExchangeClient.js`. Until
>   deployed, the portal says "needs a server update" (a missing callable = `functions/internal`).
>   Deploy: `firebase deploy --only functions:updateStudentForTeacher,functions:manageStudentsForTeacher --project mills-maths-tools`
>   from `game-platforms/mills-maths-adventure-source/`.
> * **REMOVE = ARCHIVE, NEVER DELETE.** `active:false` + `archivedAt` — `exchangeStudentCode`
>   already refuses inactive codes. Archived students are left out of `students` (loadData
>   splits them into `archived`), so they drop out of every list, count, picker, print card,
>   class size and the roster, but their achievements stay (create-only) and Restore gives
>   the same code back. The code (= doc id) never changes on edit, so results stay attached.
>   Hard delete stays an admin-console job.
> * **UI** (`openStudents`, `stDraw`, `openStudent`): class chips with counts + an
>   "🗄️ Archived" chip; name-or-code search; sortable columns (arrows on hover/sorted);
>   tick boxes with a dark sticky bulk bar — Move to class (or ＋ New class…), Print cards
>   (opens Print Student Cards with "Selected students (n)"), Remove from class (inline
>   confirm), Clear; an Undo after removing; class summary strip (students, needs support,
>   class average, Print cards, Set an online task); click a code to copy; ✎ opens the
>   student page with the name focused. Student page: details form (first name, surname,
>   class / new class; Save enabled only when changed), results, and a "Remove from class"
>   card; an archived student's page shows Restore instead. Results now show each
>   student's CURRENT name (`applyCurrentNames`). Students with results but no roster doc
>   show "not on roster" and can't be edited.
> * Verified: 25 function checks with a mocked Admin SDK (ownership, skipped codes, archive
>   blocks sign-in, restore, move + class creation, validation, 300 at once) and 48
>   Playwright checks on the portal (chips/counts, sort, search, move to new class, remove +
>   undo, archived view + restore, edit + new class, not-deployed message, remove from the
>   student page, print selected, phone width).
>
> **NEW (2026-10-28, being pushed): STUDENT LOGIN CARDS REDESIGNED + CSV EXPORT.**
> `portal/teacher/index.html` → Print Student Cards (`openPrintCards`, `pcCard`). Still 8 per
> A4 (2 × 4, 64 mm rows), all sizes in mm/pt so preview = print.
> * Card: navy band (`--pc-navy:#1e3a6e`) with `icons/icon-192.png`, "Mills Maths Tools ·
>   Student login" and the class chip; an amber rule under it (the logo's underline); the
>   name (16pt, wraps to two lines and steps down for long names — never cut off); the
>   school (toggle); the code as ONE TILE PER CHARACTER split 3 + 3; a 17 mm QR (toggle) and
>   "Sign in at millsmathstools.au/portal/student · Keep it private". Options saved in
>   `mmt-pc-opts`. The band prints even with "background graphics" off
>   (`print-color-adjust:exact`, checked in a Chromium PDF).
> * **THE QR NEVER HOLDS THE CODE** — it is the fixed live sign-in URL (`PC_SIGNIN_URL`),
>   so a photo of a card's QR gets nobody in. Encoder = MMT Screen's vendored
>   `mmt-screen/widgets/vendor/qrcodegen.js` (dynamic import; if it fails the QR toggle
>   hides). Decoded from the printed PDF with OpenCV.
> * **Export to CSV** (footer, beside Print): School, Class, Student name, Access code, for
>   the chosen class or everyone; file `MMT student codes - <class> - <date>.csv`; UTF-8
>   BOM + CRLF, every field quoted, names/classes/schools starting with = + - @ prefixed
>   with ' (formula injection), an all-digit code starting with 0 written ="0123" so
>   Excel keeps the zero. School = the student's own `school`, else the teacher's.
>
> **NEW (2026-10-27, later — being pushed): WHOLE-TOPIC QUIZ BUILDER INSIDE THE PORTAL.**
> `portal/teacher/index.html` only — the five quiz pages are UNCHANGED. "Choose question
> types ›" no longer opens the quiz's own builder in a pop-up window; it swaps the quiz
> list for a compact builder (`#obView`, `otOpenBuilder()`), with the cart still visible.
> * **THE QUIZ IS THE ENGINE.** The quiz page loads in a hidden same-origin iframe
>   (`.ot-engine`, `otEngine()`; preloaded when its topic opens or on hover) and is driven
>   through the ids all five builders share: `.levelToggleBtn[data-level]`,
>   `#builderTypes input[type=checkbox]`, `#builderCount`, `#generateAssignmentBtn`,
>   `#assignmentLinkOut`; any other id'd checkbox in `#teacherBuilderOverlay` is an
>   option (Angle Relationships' diagram options, titled from `.optionPanelTitle`).
>   `obDescribe()` reads every level's types/count range/options; `obGenerate()` copies
>   the teacher's choices in, clicks the quiz's own Generate, and REFUSES a link whose
>   level/types don't match. So links are exactly what each quiz always made. A future
>   builder quiz needs only those ids + a `BUILDER_QUIZZES` row. **Keep those ids** if a
>   builder quiz is ever rebuilt.
> * Builder: level segmented control (type count per level), question stepper + presets
>   clamped to the quiz's own min/max (Integers starts at 10), 2-column type grid with
>   Select all / Clear, option switches, an editable **task name students see** (auto:
>   "Equations — Expected" / "Equations: Solve x² = c" / "Equations: 4 question types
>   (Expected)" — the old "(sub-topics)" suffix is gone), sticky summary bar with
>   Cancel / Add to task. Esc = back. The modal's own footer hides while it is open.
> * Cart: custom versions show "Expected · 2 of 11 types · 20 questions" (type names on
>   hover) and a ✎ **Edit** that reopens the builder preloaded (saved as `cfg` on the
>   item; pasted links are read back from their URL by `obCfgFromUrl`). An identical
>   version (`obSig`) is refused. Engines are removed when the modal closes.
> * Fallback: if the quiz can't load (15 s), the view offers Try again or the old pop-up
>   builder (`openSubsetBuilder`), and the paste box still works.
> * Verified: 66 Playwright checks across all five quizzes driving the REAL quiz pages
>   (every level, counts, Greek off reaching the angle link, rename, edit replaces, dupes,
>   paste → edit, focus not left in the hidden frame, engines removed), the failure path,
>   phone/1024 layouts; the picker's 91 checks still pass. Test gotcha: stub only the
>   portal's own modules — a stubbed `firebaseConfig.js` leaks into the quiz frame and
>   silently stops its builder wiring.
>
> **NEW (2026-10-27, session — being pushed): "SET AN ONLINE TASK" — QUIZ PICKER REDESIGN.**
> `portal/teacher/index.html` only (no functions, rules or registry change). The tile, modal
> and Manage Tasks wording say **Set an Online Task / Online tasks** now that Adventure tasks
> are retired; ids (`tileDashTask`, `dtClass`, `dtBtn`…) and the `dashboardAssignments`
> collection keep their old names.
> * **STAGE TABS → STRAND → COLLAPSIBLE TOPIC CARDS → QUIZZES**, with a "Your task" cart
>   (sticky, right; stacks below 880px). The modal is `.modal.xl` (1120px).
> * **THE PICKER LISTS NO QUIZZES.** On first open it loads `resources/resourcesManifest.js`
>   (stages, strands, topics, outcomes) and `resources/toolLinks.js` (outcome ← quiz URL) and
>   files every enabled registry quiz under the topic(s) its URL is listed under
>   (`buildCatalogue()`). A new quiz finds its stage and topic once it is in the registry AND
>   toolLinks.js. Cross-listed quizzes (Reading a Protractor, Fraction of an Amount, Factor
>   Circles, Perimeter & Area of Rectangles) show in both stages with an "Also Stage n" chip;
>   every tick is painted from `dtSelected` (`otPaint()`), so they stay in step. If the two
>   files fail to load, quizzes fall back to registry `stage` + `TOPIC_AREA_NAME`.
> * Tabs Stage 3/4/5 always show (`STAGE_TABS_ALWAYS`; Stage 5 shows an empty state); any
>   other stage gets a tab when it has a quiz. Last stage + last class remembered
>   (`mmt-ot-stage`, `mmt-ot-class`); one class = preselected; "+ Online task" in Manage
>   Tasks passes its class filter. Topics with no online quiz are hidden.
> * **WHOLE-TOPIC QUIZZES LIVE INSIDE THEIR TOPIC** as an overview card ("Add whole quiz" /
>   "Choose question types ↗"), not a separate "Broad topic" list. `BUILDER_QUIZZES` now has
>   FIVE: integers, fdp, algebraic-techniques, **equations-quiz** (it always had the builder,
>   it just wasn't listed) and angle-relationships. Custom versions show in the cart as
>   "Mild · 4 question types · 20 questions" (`customDetail()` reads level/types/count).
> * Search box searches every stage (word-start match over title, note, topic, stage).
>   Rows show the toolLinks `note` (minus "Saves to the student dashboard."), a preview ↗
>   link, and the title without "— Student Quiz" (`shortTitle()`); the STORED task title is
>   still the full registry title. Quick due dates: This Friday / In a week / In 2 weeks.
> * Fixed: the builder pop-up poll re-added a custom quiz after it was set or removed — it
>   now ignores links it already pulled in and stops when the task is set.
> * Verified: 92 Playwright checks with stubbed Firebase (every quiz placed in its home
>   stage, no duplicates per stage, cross-listed ticks, overview toggle, cart remove, search,
>   due chips, paste + pop-up builder, payload to `createDashboardTask`, class remembered),
>   fallback with the syllabus files blocked, no overflow at 1440/1366/1024/390.
>
> **NEW (2026-10-24, session — being pushed): TEACHER EMAILS, PROFILES AND ADMIN EMAIL.**
> Notes: project doc `claude/teacher-profiles-and-email.md` (setup steps for Resend).
> * **Teacher docs now carry `email`, `position`, `emailUpdates`** (absent = true),
>   plus `lastLoginAt` / `loginCount` (stamped by `exchangeTeacherCode`, best effort)
>   and `profileUpdatedAt` / `profileUpdatedBy` ("teacher" | "admin").
> * **TEACHERS EDIT THEIR OWN PROFILE THROUGH A FUNCTION, NOT A RULE** —
>   `updateMyTeacherProfile` takes the code from the claim, requires a valid email,
>   and re-stamps `teacherName`/`teacher`/`school` on that teacher's students when
>   either changes (the student portal reads those copies). The admin console's
>   Edit does the same propagation client-side. Do not open `teachers/{code}` to
>   client writes. Teacher portal: 👤 Profile (topbar + "Edit profile" on the card),
>   a "📬 Add your email" nudge until one is on file ("Later" = this session only),
>   a Help & support card and a login help line. `loadData()` reads the teacher's own
>   doc fresh, so an email the admin added shows (and the nudge hides) at once.
>   Contact address = `SUPPORT_EMAIL` const in `portal/teacher/index.html` (also
>   hard-coded in the two mailto links in its markup, and `MAIL_REPLY_TO` in functions).
> * **ADMIN EMAIL = `sendAdminEmail` CALLABLE + RESEND.** Admin-only by uid
>   (`ADMIN_UIDS` in functions — keep in step with `isAdmin()` in the rules). The
>   browser names teacher CODES only; addresses are read server-side. One email per
>   teacher (never a shared To/CC), tokens {firstName} {name} {school} {code}, batch
>   API 100 at a time, `test:true` goes only to the admin's sign-in address (not
>   logged), `template:"welcome"` = code + sign-in link (ignores opt-out). Every real
>   send → `emailLog` (admin read; written by the function only). `{ping:true}` tells
>   the Email page whether the `RESEND_API_KEY` secret is set; until it is, the page
>   offers "Open in my email app" (mailto BCC) and "Copy addresses".
> * **DEPLOY ORDER:** a function declaring a secret prompts for it at deploy. Before
>   Resend is set up, deploy only `functions:updateMyTeacherProfile,functions:exchangeTeacherCode`.
> * Rules: one new block, `emailLog` (admin read, no client writes).
> * **SCHOOL LOCATION (same day): `suburb`, `state`, `country` on teachers + requests.**
>   ONE shared module draws the fields everywhere: `portal/shared/location.js`
>   (`locationFieldsHtml(prefix, values, {required})`, `wireLocation`, `readLocation`,
>   `locationProblem`, `formatLocation` → "Coffs Harbour, NSW" (country added unless
>   Australia), `regionOf`). State is a dropdown of the 8 AU states/territories when the
>   country is Australia (suburb names repeat across states), free text elsewhere;
>   "Other…" country reveals a text box. Server twin: `cleanLocation(d, required)` in
>   functions (accepts "aus"/"new south wales" etc.). REQUIRED on the request form and
>   in the teacher's own profile (suburb + country, + state in Australia); optional for
>   the admin. The teacher dashboard nudge asks for the email first, then "📍 Add your
>   school's location". Admin: location on create / edit / approve, under the school in
>   the teacher list, "Missing location" filter, CSV columns, request cards.
>   **Schools now group by name + suburb** (two "St Mary's" in different suburbs are two
>   schools); a teacher with no suburb joins the named school when only one suburb is
>   known for it. "School details" in the school pop-up sets name AND location for
>   every teacher at once (the fast way to back-fill), schools table has a location
>   filter, the Schools tile and impact summary list regions. No rules change needed.
> * **DECLINE REASONS (same day).** The Decline pop-up has preset reasons
>   (`DECLINE_REASONS` in the admin page: school not recognised · use a school email ·
>   already has an account (preselected when the email matches a teacher) · looks like
>   a student · details incomplete · other), an editable text box ({firstName}/{school}
>   work) and a live preview. `reviewAccessRequest` takes `reason` + `reasonLabel`;
>   `declineMessage(reason)` in functions puts it as its own paragraph — the admin
>   preview mirrors that wording. Stored on the request (`declineReason`,
>   `declineReasonLabel`, `declineNotified`) and shown in the Declined list.
> * **SCHOOLS + IMPACT (same day, admin console only, no rules/functions change).**
>   Everything is computed in the browser from what `loadAll()` already reads.
>   `schoolKey()` groups free-text schools (lower case, punctuation stripped, HS→high,
>   PS→public, CS→central, "the"/"school" dropped) so "Coffs Harbour HS" = "Coffs
>   Harbour High School"; display name = the most common spelling. A task counts for a
>   school via its record's `teacherCode`, falling back to the student's teacher.
>   Overview: Schools + "Active this month" tiles, a sortable Schools table, "Growth
>   over time" (cumulative students line, monotone so it never dips + tasks/month bars,
>   trimmed to the first active month), and **Copy impact summary** (plain text for
>   reports). Clicking a school opens `#schoolBackdrop`: tiles, tasks per week, top
>   tools, per-teacher table (click → Edit), Show in Teachers list, Email this school,
>   Copy school summary, and **Tidy the school name** (sets one name on every teacher
>   in the group + their students; picking another school's name merges them).
>   Teachers page: school filter (`#teacherSchoolFilter`, `__none` = no school),
>   `.main` widened to 1440px, the Students button became the clickable count, so the
>   table fits at a 1440px window. Verified: 31 Playwright checks with real Chart.js.
> * **ACCESS REQUESTS (same day).** Sign-in page redesigned (`.loginpage` / `.login.v2`,
>   same IDs) with a "Request teacher access" card → `portal/teacher/request/` (public
>   form: name*, school email*, school*, role, message, update opt-in). It calls
>   `requestTeacherAccess` (PUBLIC callable): honeypot `website` + `elapsedMs ≥ 2500`
>   (bots get a fake ok, nothing stored), 40/hour per hashed IP (a whole PD session
>   shares a school IP — don't tighten it), a resend from the same email updates the
>   pending one, `matchesTeacher` flags an email already on a teacher (never revealed to
>   the requester). Alert email to `ADMIN_NOTIFY_EMAIL` (reply-to = requester), capped
>   20/day — Resend free tier is 100/day and approvals' welcome emails count too.
>   Admin **Requests** view (pill = pending, overview callout, `#requests` deep link
>   from the alert): Approve opens an editable modal → `reviewAccessRequest` creates
>   `teachers/{code}` (same SURNAME+4 digits scheme) in a transaction with the request
>   flip (no double codes) and sends the welcome template; Decline optionally sends
>   `TEMPLATES.declined` (off by default); Delete for spam. Rules: `accessRequests`
>   (admin read + delete only); `rateLimits/` stays default-deny. Verified: 31 more
>   function checks, 40 more Playwright checks.
> * Verified: 32 function checks (mocked Admin SDK + Resend), 56 Playwright checks
>   on both pages with stubbed Firebase. Harnesses in session scratch / `~/fntest`.
>
> **NEW (2026-10-21, session — being pushed): COUNTING STRATEGIES FOR LINEAR RELATIONSHIPS.**
> `interactive-tools/stage-4/algebra/counting-strategies-linear/`, under **MA4-LIN-C-01**
> (row in `resources/toolLinks.js`, homepage Interactive card; Visual Patterns' Tools menu
> links to it and it links back). Self-contained, no Firebase. Notes: project doc
> `claude/counting-strategies-linear.md`.
> * **TWO PHASES, ONE SENTENCE.** Opens on "Start at 5, count up by 3s" and nothing else
>   (New numbers / Type your own — the big sentence previews as it is typed). Next FLIPs that
>   SAME `#rule` element from `#introSlot` into `#headSlot` above the card (and back on Back);
>   do not swap it for a second copy. Start number is blue (= the points), step orange (= jumps).
> * **A DESMOS-STYLE CLONE, LIMITED ON PURPOSE:** a table (x prefilled 0..n−1 and editable,
>   y BLANK — nothing is filled for the class; "Fill the table from the rule" is a buried demo
>   action in Settings) and up to four equation rows. Points plot as typed; Enter on the last
>   row adds one. Equations accept y = 5 + 3x, 3x + 5, y=3*x+5, 3(x+1), 20 − 2x, x/2, x=c.
>   The box tidies as you type (spacing, − × ÷, Word-style math-italic x/y when the font has
>   them) keeping the caret; Backspace deletes THROUGH the added spaces or "5 + " could never
>   lose its +.
> * **AUTO-SCALE (on by default) FRAMES THE FIRST TEN TERMS, THEN GROWS** (teacher decision
>   2026-10-21, to cut cognitive load): `dataFor()` = the instruction's terms at x = 0..9 PLUS
>   every typed point, so the axes are set before anything is typed and entering the first ten
>   values never moves the graph. The 11th value (or a slip outside the frame, e.g. 170 for 17)
>   rescales, and from then on every entry does. Each axis stretched separately (zero
>   included when the data are near it — `rangeFor`), animated. Off = equal scale fit to
>   the same data; drag/wheel/± pan and zoom, and panning while on switches it off. The tools are
>   ONE narrow column at the right and `CL.PAD.r` (86) keeps every point clear of it — the
>   first build hid (7, 26) under the zoom buttons.
> * **Reveals (Settings, all OFF by default):** jumps between table rows (an odd jump is red —
>   spots a slip like 14, 18, 20), rise/run steps on the graph, (x, y) labels, "Goes through
>   7 of 8 points" under each equation. Hover shows a point's coordinates, click pins it.
> * **Engine is DOM-free** (`<script id="clEngine">`, `var CL`): parser, tidier, `makeRule`
>   (Sweet/Mild never go below zero inside the table), `fit`. Verified: 54,700 engine checks,
>   63 UI checks (1366/1024/1280/1920/390, morph both ways, auto-scale stretch vs equal scale,
>   drag turns it off, odd jumps, through-count, no page scroll). Harnesses in session scratch.
> * **FOUR QUADRANTS (2026-10-27).** Settings › The plane › Four quadrants (`S.set.quad`, saved).
>   A small "+ Add a row" appears ABOVE the table and inserts x = first − 1 (−1, −2 …; ↑ on the
>   top row does the same). Auto-scale's frame becomes the line from x = −5 to 10 AND 0 is always
>   pushed into the y data, so both axes are on screen before anything is typed; a point
>   outside the frame still grows it. Turning it off goes back to the first-ten-terms frame.
> * **WORDED PROBLEMS (2026-10-21).** A toggle at the top of the opening screen: Count up / down
>   | Worded problem (W). The stories live in ONE shared file, `contexts.js` beside the tool
>   (`window.MMT_CL_CTX`), loaded by the tool AND the worksheet creator — add a story there and
>   it appears in both. 33 contexts (18 up, 15 down): each has `dir`, a number `kind`
>   (money/count/measure/temp/big/percent tiers per level), x and y labels, optional `suf`,
>   `cap` (battery ≤ 100%), `neg` (temperature may pass zero, Medium+ only) and `lv` (borrow an
>   easier tier where big numbers stop being believable — a 120 cm candle). `make()` keeps a
>   story ≥ 0 for every term it must cover. Money prints $2.50. The story morphs into the
>   heading like the instruction: its width is set in EM (`.rule.story{max-width:27em}`) so
>   the big and small versions wrap at the same words and the FLIP is a pure scale. Table
>   headers and axis titles name x and y ("hours", "money left ($)"). Choose a story / New
>   story / Change the numbers (direction fixed by the story).
> * **THREE VIEWS OF ONE EXAMPLE (2026-11-11).** The opening toggle is Count up / down | Worded problem |
>   **Equation** (W cycles them). Every example is made as a STORY FIRST (`makeExample()` in the tool, using
>   `CTX.numbersFor` — contexts.js is untouched), and the other two views show the same start and step, so
>   "Start at 5, count up by 3s", the story and y = 5 + 3x are visibly the same thing. Switching view keeps the
>   numbers AND the table. **Whole numbers only** (m and b integers): a story whose tier is all decimals borrows
>   the next easier tier (`wholeCtx`), so Spicy no longer has 0.5 steps; negative b comes from the temperature
>   stories (Medium+), e.g. y = −4 − 3x. Settings › **Equation form**: y = b + mx (default) or y = mx + b
>   (`S.set.eqForm`). Equation view's "Type your own" is one box parsed by `CL.equation` (any order, m ≠ 0);
>   numbers typed in the count or equation view get a story that fits them (`fitStory`: same direction, under
>   its cap, below zero only for a `neg` story). The `clEngine` block was NOT changed.
> * **WORKSHEET CREATOR** `worksheet-creators/stage-4/algebra/counting-strategies-linear.html`
>   (Tools menu, toolLinks "Worksheet maker" row, homepage mini card). The tool's `clEngine`
>   is copied VERBATIM — change the tool's engine → re-copy it. Sections A–F, each with its own
>   count and Sweet→Spicy ladder: A count it out (6 boxes, first one blank too), B table and
>   graph (table | numbered grid | "what do you notice?"), C write the equation (from words or
>   from a table), D work backwards (from an equation or a graph of dots), E spot the mistake
>   (a slip / a slip carried on / started one count late / start and count swapped in the
>   equation — dealt from a shuffled deck), F go further (x = 20, 50, which x gives a far term).
>   "Argue about it" (y = 5 + 3x vs y = 3x + 5) fills the last page, on by default.
>   * **LEVELS ARE FOUR TICK-CHIPS, NOT A DROP-DOWN** (teacher request 2026-10-23): `O.levels`
>     is an array. One ticked = every question that level; several = each section climbs
>     through just those, easiest first (`levelAt` shares the questions out evenly, so every
>     chosen level appears once a section has as many questions as levels). The last chip
>     cannot be unticked. Quick links: All four / Sweet + Mild / Mild + Medium / Medium +
>     Spicy. Old saves (`level:'mixed'` or one level) migrate on load.
>   * **FOUR QUADRANTS + SECTION G (2026-10-27).** Options › Four quadrants (`O.quad`, re-rolls).
>     Counting questions run into negative x (`xsFor(sec, q)` is the one place that says which x
>     each section uses: A/E −2..3, B −3..3 on a −4..4 grid, C table and D −2..2); worded
>     problems stay at x ≥ 0 (no −2 hours). 4Q graphs keep 0 on the y-axis (`yScale(vals, zero)`),
>     draw the y-axis inside the grid with haloed labels, and put the origin's 0 just ABOVE the
>     x-axis so "−1 0" can never read as −10. A slip in E never lands on x = 0 (the start).
>     **G Graph the line** (`key:'line'`, default Off): equation (order from "Write equations
>     as"), a table (x = −3..3 in 4Q, else 0..5) and a grid up to 14 squares tall
>     (`maxSq:14`). `lineRule(level)`: Sweet m 1–3, b 1–6; Mild m 1–4; Medium/Spicy either sign;
>     Spicy adds m = 0.5, 1.5; first quadrant keeps every y ≥ 0. Whole-number values never get a
>     scale finer than 1 a square. Quick sets: The lesson (A–F) / Just graphing lines (G) / both.
>   * **Questions are: counting / worded / a mix (default mix — every other eligible question).**
>     A worded question prints the story plus "Let x = hours and y = money left ($)"; graphs
>     name their axes; D asks for a story an equation could tell (key: an example from a
>     context that fits the numbers) or reads a labelled graph back into equation + story;
>     E becomes "Priya was given this problem: …". A C table is never a story.
>   * Paper graphs: square cells, x one unit a cell, y scaled to its own numbers (≤ 12 squares,
>     1/2/5 steps unless a 2.5/0.25 step puts every dot on a line). A y-axis that misses zero
>     gets a gap below the grid with a break. **A graph students must READ (D) only uses rules
>     whose dots all sit on grid crossings** (`readable()`, with a constructed fallback).
>   * Sweet/Mild never print a negative (rules made with enough terms; slips only overshoot).
>   * Verified: 33,627 checks (every rule/table/slip/far term re-derived across all levels ×
>     count × equation form, nothing spilling a page or card at 8 configurations, key mirrors
>     the paper, no answers on student pages, PDF pages = preview). Harness: session scratch.
> * **STUDENT QUIZZES (2026-10-27): TWO PAGES, ONE ENGINE.**
>   `online-quizzes/stage-4/algebra/counting-strategies-first-quadrant.html` and
>   `…/counting-strategies-all-quadrants.html` are thin shells (PWA block, Cloudflare line,
>   `#mmtAuthSlot`, `#mmtSubmitSlot`) that set `window.CSQ = {quad, toolId, tool, title, mastery}`
>   and load the tool's `contexts.js`, then the SHARED `counting-strategies-quiz/quiz.js` + `quiz.css`,
>   then `/portal/shared/quizAuthUI.js`; `earlySubmit.js` is `import()`ed. Registry entries
>   `counting-strategies-{first-quadrant,all-quadrants}-quiz` (achievementToolName
>   `…-student-quiz`, topics algebra, Stage 4), toolLinks "Student quiz" rows under MA4-LIN-C-01,
>   homepage mini cards (Online Quizzes pill 27 → 29; it had drifted from 25), and two live links in the
>   tool's Tools menu (the greyed "Coming soon" row is gone).
>   * `quiz.js` = `quiz-core` + the tool's `clEngine` pasted VERBATIM at `/*ENGINE*/` (change the
>     tool's engine → re-copy it here too).
>   * **The ladder is APPLICATION, not bigger numbers** (teacher design): Sweet = skip-counting
>     language (sequence; table that plots LIVE as typed; y = [ ] ± [ ]x frame from "start at /
>     count by"; read the counting back off an equation). Mild = algebra language (live table from
>     an equation; what the two numbers mean; equation from words / table / graph; MC "which
>     equation matches" with swapped / wrong-way / one-step-late distractors). Medium = make the
>     graph: table from the rule, then CLICK the grid to plot each point (snaps to lattice, one
>     point per x, click again removes, ghost on hover, Clear my points); plot from a given table.
>     Spicy = stories (from `contexts.js`), going further (x = 25, x = −10 in 4Q, solve for x),
>     graph the line incl. a half gradient, what a number in a story equation means.
>   * All Quadrants: tables x = −3..3 / plot −2..2 with the origin centred; stories stay first quadrant.
>     First Quadrant: no negative x or y anywhere (checked over 1,000 papers per page).
>   * Graphs: square cells, `yScale` prefers a friendly scale with EVERY point on a gridline, never
>     finer than 1 for whole numbers, ≤ 14 squares; anything to READ or PLOT is on a crossing.
>   * Marking: only the FIRST check of each part scores; a question is right when every part is
>     right first time; invalid input (empty, no sign chosen) uses nothing up; Next settles an
>     unfinished question as wrong. A part that is right locks. Corrections, the green rings and
>     the line appear only after marking. Payload: tool, topic, level, levelKey, score, total,
>     percent, masteryTopic `counting-strategies-linear`, types[] (count/table/equation/meaning/
>     plot/apply as right/total, level:x, quadrants:first|all), certificateText + MMTSubmit
>     fields — NO typed answers. The certificate's `.certSub` line belongs to quizAuthUI (it
>     repaints it); our own "title · level · %" line is `#certLine`.
>   * **ARABIC + FARSI (2026-10-28).** EN / ع / فا switch in the top bar and the level chooser
>     (`localStorage mmt-csq-lang`). Same convention as the fractions quizzes: chosen language on top
>     (`.tl`, dir=rtl), English beneath (`.el`); equations, tables, graphs, inputs and numerals stay LTR
>     and Western. ALL words are one block near the top of quiz.js: `const UI` (every UI string),
>     `const STORY` (the 33 stories' ar/fa text, x/y labels, yn, xo, Arabic noun gender `g:"f"`) and
>     `const NAME_T` (the 18 names transliterated). Edit wording there. `tx(key, lang, vars)`: a primitive var is maths
>     (wrapped `<bdi dir="ltr">`), an `{en,ar,fa}` object is a word. Question text is stored as
>     functions / [key, vars] parts and drawn at paint time, so switching language mid-question keeps
>     the work. A new story in contexts.js needs its ar/fa entry in lang.js (harness checks). Arabic
>     story sentences are written in the passive so no verb has to agree with the person's name.
>     Non-English attempts add `lang:ar` / `lang:fa` to types[].
>   * **SWEET CHANGES (teacher request 2026-10-28).** Sweet is first quadrant on BOTH pages (`FIRSTQ`
>     set per paper in buildPaper: x from 0, no negative y, graphs not centred). Its four live-table
>     questions are two parts: table (plots live) → write the equation (frame); once marked the green
>     line is drawn through the dots like the tool, and a WRONG equation's own line is drawn in red
>     (`theirLine`). Mild's "When x = 0, y = 16 … write the equation" left alone (asked Jeff).
>     On the ALL QUADRANTS page those Sweet graphs still SHOW all four quadrants (`graphFor` o.four:
>     x from −4, y scale from the whole line plus room below 0) while the work stays at x = 0..5, so
>     the drawn line is seen running on into the other quadrants (teacher request 2026-10-28).
>   * The pages load `quiz.js?v=…`, `quiz.css?v=…`, `contexts.js?v=…` — bump the `?v=` (first 8 of
>     the file's md5) whenever one of them changes (see the PWA note at the top).
>   * Verified: 1,000 generated papers per page (rules, gridlines, first-quadrant signs, distinct
>     MC options), every level played to 10/10 through the UI (incl. clicking the plot points),
>     wrong-first-then-fixed scores 0, empty checks free, skip = wrong (8/10 run), no answer
>     leaks before marking, payload keys whitelisted, no horizontal scroll at 1366/1024/1920/390.
>
> **NEW (2026-10-19, session — being pushed): NUMBER SUM CHAIN UPGRADE.**
> `interactive-tools/stage-5/measurement-space/square-sum-chain/` (MA5-NET-P-01), now
> also a homepage Interactive card (pill 34 -> 35). Notes: project doc `claude/number-sum-chain.md`.
> * **How-to-play pop-up on load** (`?intro=0` skips, round ? button reopens). Its demo uses
>   numbers ABOVE 25 (30+34, 30+35, 34·30·51) on purpose: with 1–15, 14 of the 15 square
>   pairs are links in the unique answer (1+3 is the odd one out), so ANY in-range example
>   hands over a start. Keep demo numbers above the picker's max.
> * **N picker 15–25** (`state.n` in the room doc — no rules change, `state` is an open map).
>   Chains exist for 15/16/17 (one each), 23 (three), 25 (ten); none for 18–22 and 24.
> * **DOM-free engine `<script id="sscEngine">`, `var SSC`**: `graph`, `solutions`, `deadEnds`,
>   `reason(n)` — a step-by-step deduction (dead ends are ends; non-ends with two partners
>   force both joins; full numbers cross out other joins; "if it were the end" lookahead;
>   case splits) ending in the chain or a contradiction. Verified for every N: never calls a
>   possible N impossible, and every forced/crossed-out join agrees with every real chain.
> * Network view (Trace / Reason it out / Show a chain — gated reveal) — NO toolbar button
>   (teacher decision 2026-10-19): opened from the "Solved!" message, or the N key for the
>   teacher. NO hints (removed 2026-10-19 — they gave it away; `hintsFor()` kept, unused)
>   built from the graph, "Sums on joins" toggle (Move/Join modes), each tool shows only
>   its own options so the toolbar is one row at 1366.
> * **APP LAYOUT FOR PHONES / iPADS / 768-HIGH LAPTOPS:** toolbar `position:sticky` top,
>   answer tray (`#trayCard`) sticky bottom, and `fitBoard()` sizes the board to the gap
>   (or, on a big screen where the whole page fits with a >=440px board, so nothing scrolls).
>   "Let's go" scrolls to the toolbar when the page doesn't fit. <=1340px: Tidy / Clear /
>   Empty / Sums live in a **More** menu (Sums is moved there by `placeSums()`). <=700px:
>   compact header, challenge box starts collapsed, tools as a 5-column row. Tiles shrink
>   (min 34px) only when a small board must hold many rows. Do NOT put a CSS transition on
>   the board's height — tiles are positioned from `clientHeight` and land in the wrong place.
> * **Tap-to-place:** tap a tile → empty spaces glow and the tray says "Tap a space for 8";
>   tapping empty workspace moves the selected tile there. Dragging near the window edge
>   scrolls the page (not while over the pinned tray/toolbar).
> * **Rooms:** tile moves sync both ways (verified with two pages on a stubbed Firestore).
>   Fixed: a tile dropped outside the workspace/spaces now `sendHome()`s its resting
>   position (liveDrag had left it half-way on everyone else's screen), and the dragger no
>   longer sees a ghost copy when a room snapshot redraws the board mid-drag.
>
> **NEW (2026-10-16, redesigned 2026-10-19, refined same afternoon — being pushed): ORDER OF OPERATIONS — SAY WHAT YOU SEE.**
> `interactive-tools/stage-4/number/order-of-operations-in-words/`, built from Jeff's
> "Order of operations review" deck. Listed under **MA4-INT-C-01** and **MA3-MR-02**
> (two rows in `resources/toolLinks.js`, one URL), homepage Interactive card.
> Self-contained, no Firebase.
> * **NO ACRONYM, ANYWHERE (teacher decision).** An expression describes a picture:
>   `5 + 3 × 5` is "5 and 3 groups of 5"; the 3 counts groups and is never tiles.
>   ÷ reads as a fraction of an amount: `10 − 4 ÷ 2` is "10 take away half of 4".
> * **THE BOARD LOOKS LIKE THE SLIDES (teacher feedback 2026-10-19).** Tiles only —
>   NO boxes, brackets, frames, labels or highlight glows (they were cognitive load
>   and funnelled answers). Structure is spacing. The SYMBOLS for each top-level
>   amount sit large ABOVE its tiles, the operator in the gap; the WORDS sit below
>   (toggle). Teacher-talk prompts are OFF by default ("what do you notice?" is the
>   teacher's to ask). Do not put explanatory text back on the board.
> * **Pictures:** k × (plain number) is an ARRAY, one row per group (never repeated
>   dice — dice-5 next to three dice-5s read as "4 groups of 5"). Groups of anything
>   else stand apart as clusters (Example 2), up to 4 in one row. Literals ≤ 6 are
>   dice. `a ÷ k` is the whole amount in k equal rows (columns when parts are
>   small) with all but one part FADED — never a box around a part.
> * **SUBTRACTION IS THE DECK'S MORPH: the part taken away comes OUT OF the first
>   amount, then fades to white.** Never extra tiles laid on top (that was the
>   "doubled-up squares" bug). `markTaken`: when the first amount already exists as
>   tiles, the subtracted part is drawn from ITS tiles (ids remapped via
>   `futureTiles(R)` → `lastOfSign(L)`), and picture-first opens on the whole amount
>   so Next shows the split ("what just happened?"). Otherwise (3 × 5 − 4, or no red
>   tiles to take) the part is drawn APART, ALREADY RED, until there are tiles: steps
>   `zp` (zero pairs added) → `out` (tiles slide out, turning red) → `sub` (fade to white).
> * **REFINEMENTS (teacher feedback 2026-10-19 pm):**
>   - **Back animates** — `go(dir)` plays the same morph in reverse (`animate(…, "back")`:
>     marks clear first, tiles slide home, removed tiles `appear` from white). Texts are
>     KEYED by node (`TXT` map) and FLIP-morph between positions both ways.
>   - **Subtraction labels follow Jeff's mock-up:** a taken-away group is ONE slot
>     (`type:"group"`): the whole amount (24) first, then the part slides out and turns
>     RED (`t.mark`; crossed out instead on an integer board, where red = −1). Words
>     step: "24" over the WHOLE group (never over the 18), "2 groups of 3" under the red
>     tiles (`wordsTexts`, kinds `lab`/`wlab`); these morph into the sentences
>     "24 − 2 × 3" above and "24 take away 2 groups of 3" below (`from` points).
>   - **Fade on first load:** `tileIn` animates scale only — animating opacity with
>     fill-mode `both` overrode `.fade` and showed the faded half solid.
>   - **"Bad grammar" brackets:** `grammar()` wraps the left operand when a ÷ or − sits
>     in a run of the same kind of sign — (20 ÷ 5) × 2, (6 × 4) ÷ 2, (12 − 3) − 4.
>     These grps carry `auto:true`; `otherReading` sees through them, so the
>     other reading is 20 ÷ (5 × 2).
> * **MORE (teacher requests 2026-10-19, late pm):**
>   - **Positive tiles are GREEN** (`--posFill:#4ade80`), negatives red; legend and
>     cues say "green". Whole-number taken-away tiles still turn red.
>   - **Type your own = an equation editor** (`#typePanel`), in the spirit of the MMT
>     Screen one but cut to what the board draws. `tidy()` rewrites as you type
>     (* x → ×, / → ÷, - → −, spacing, caret kept); Backspace deletes through the
>     spacing; on-screen keypad; `#tpRead` reads it back in words or explains why it
>     can't be drawn. Unknown characters (2.5, ^) are KEPT so the error can say why —
>     never silently changed.
>   - **New problem** (bottom bar, R): `OO.variant(root)` re-picks numbers in the same
>     tree (groups/divisors 2–5, divisions built from their answer, amounts near their
>     size); the page keeps it only if signs, step kinds, tile count and a sensible
>     answer match the current problem. Tag reads "New numbers".
> * **ENGINE IS DOM-FREE** (`<script id="ooEngine">`, `var OO`): parse → tree; roles
>   fixed at parse; each Next reduces ONE node, post-order left-first; stable tile
>   ids, so the board moves rather than redraws. Kinds: mul, div, add, addmix →
>   cancel, zp, out, sub, count. Negative count/divisor = "the opposite of": flip.
> * **"The other reading"** (button / O): brackets dropped, left to right, or the end
>   grouped first (boy with the telescope), drawn as its own run.
> * Verified: 1181 Playwright checks (incl. animated Back from every step landing exactly); (1011 runs re-derived independently, value
>   constant through every state, no answer early, symbols above every tile and
>   words below, no frames, no tiles resting on each other even mid-animation,
>   every lesson example + other reading at 1366/1024/1920/1280 with no scroll).
> * **RED vs FADED (teacher feedback 2026-10-19, 4pm) — two meanings, never mixed:**
>   red (`t.mark`) = being taken away; faded (`t.fade`) = the part of a fraction NOT
>   counted. A take-away not yet out of the first amount ((16 − 5) − 4, 3 × 5 − 4) is
>   red, not faint; 6 − (−4) ÷ 2 crosses out two tiles and fades the other half.
>   (`subParts`/`layout`: `if(!t.fade) t.mark = true`.)
> * **Settings:** question sets include **Stage 3: mixed** (`s3mix` = s3mul + s3div).
>   Tools menu links only the Worksheet Creator (Student Quiz greyed).
>
> **NEW (2026-10-19): ORDER OF OPERATIONS — WORKSHEET CREATOR.**
> `worksheet-creators/stage-4/number/order-of-operations-in-words.html`. toolLinks
> "Worksheet maker" rows under MA4-INT-C-01 and MA3-MR-02; homepage mini card in
> "Worksheet Creators linked to Interactives".
> * **The tool's engine (`#ooEngine`) and GEN generators are copied VERBATIM** — a
>   paper picture is the board picture. Change the tool's engine → re-copy it here.
> * Six problem types (checkboxes + counts, each with a worked example): A See it
>   (picture → sentence), B Say it (→ words), C Write it (words → sentence), D Draw it
>   (dot paper), E Work it out, F Argue it (two readings, two pictures, who's right).
> * Levels: Sweet, Mild, Stage 3 mixed, Medium, Spicy (integers), Mixed S3 ladder,
>   Mixed S3+4 ladder; each section climbs its own ladder. Spacing: Spacious (default,
>   2 per row, for younger students) / Standard / Compact. Colour or B&W (taken tiles
>   crossed, faded parts dashed). Toggles: diagrams, "Say it in words" strip,
>   working space, name/date, answer key.
> * **G Fluency** (off until ticked, default 12): number sentences only, "= ____", no
>   pictures or working; 2/3/3 per row (`FLU_COLS`). Ticked alone it is a warm-up page.
> * **Paper pictures use `OO.layout(root, {paper:true})`:** a part taken OUT of the first
>   amount is drawn TOUCHING what is left of it (holes closed up, tile spacing), so
>   10 − 3 × 2 shows ten tiles, six red — never "4 and 6 apart" (Jeff spotted the 10
>   reading as 4). A part that can't come out yet (2 × 6 − 5) stays apart. The board
>   keeps its gap (labels and the slide need it).
> * Pages 196×281 mm, measured then packed; leftover space → "Your turn" box;
>   `fitPass()` shrinks anything that overflows; print page count = preview.
> * Verified: 162 Playwright checks (every level × spacing, with and without fluency, no overflow, key mirrors
>   questions, values re-derived, no negatives below Spicy, PDF pages = preview).
> * Possible next: student quiz.
>
> **NEW (2026-10-16, session 2 — being pushed): VISUAL PATTERNS — LIBRARY + WORKSHEET.**
> * **THE PATTERNS NOW LIVE IN ONE SHARED FILE**,
>   `interactive-tools/stage-4/algebra/visual-patterns/patterns.js` (plain script,
>   `window.MMT_VP`), loaded by the teaching tool AND the worksheet creator. Add a
>   pattern there and it appears in both. It also holds the colours, `drawEl` /
>   `paintEl` / `drawFigure`, `countOf`, `sizeOf`, `ruleOf`, `slope`, `intercept`.
> * **57 patterns: 42 linear (Sweet 11 / Mild 14 / Medium 14 / Spicy 3) + 15
>   CHALLENGE (`spice:'challenge'`, `nonlinear:true`)** — squares, rectangles,
>   staircase, triangle and hexagon numbers, step pyramid, diamond, square with a
>   tail, square missing a corner, matchstick grid, triangle of triangles, cube of
>   cubes, cube pyramid, doubling, and "Two blocks" (2n²+2n+3, adapted from
>   visualpatterns.org, CC BY 4.0 — `credit` field, shown on the board and paper).
>   A challenge pattern carries `count(n)` and `rule`; `sizeOf()` is checked BEFORE a
>   figure is built (MAXP 1500 in the tool) so figure 30 of the cube of cubes is
>   never generated. Random "New pattern" stays within linear or within challenge.
> * **Trapezium tables restyled (copyright):** the teal-table/yellow-chair look is
>   Make Math Moments' design, so tables are light blue (`TABLE`) and seats are
>   brown SQUARES (`t:'seat'`, turned square to their edge by `seatOn`). Square,
>   triangle and hexagon tables use the same style.
> * Matchstick heads: `placeHeads()` — patterns must build sticks in GROWTH ORDER
>   (layer by layer) or heads flip ends as the figure grows.
> * **WORKSHEET CREATOR** `worksheet-creators/stage-4/algebra/visual-patterns.html`
>   (the tool's Tools menu now links it). Level ladder or pick patterns by hand
>   (thumbnail picker, in order), 1–8 linear + 0–2 challenge. Parts, in lesson
>   order: describe in words, draw figure 4, draw figure 0, table (1–5 / 0–5 /
>   1–5,10 / 1–5,n), predict (a different figure 6–15 each question, or 10/20/100),
>   work backwards, rule (open / ___ × figure number + ___ / words then symbols),
>   show how you see it. Dot paper in drawing boxes (isometric for cubes), black and
>   white unless colour is chosen. Pages are 196 × 281 mm on screen AND in print;
>   cards are measured and never split. Answer key draws figures 4 and 0, fills the
>   table, gives the rule and one way of seeing it. Not trilingual (yet).
> * Verified: 11,345 tool checks (every step of all 57 patterns at 1366/1024), 32
>   interaction, 30 full screen, 281 worksheet (every rule re-derived, 41 random
>   configurations with nothing overflowing a page, key answers checked, no answers
>   on student pages, PDF page count = preview).
>
> **NEW (2026-10-16, session — being pushed): VISUAL PATTERNS.**
> `interactive-tools/stage-4/algebra/visual-patterns/`, a Stage 4 teaching tool
> under **MA4-LIN-C-01** (row in `resources/toolLinks.js`, homepage Interactive
> card, pill 32 -> 33). Built from Jeff's "Visual Patterns" notice/wonder deck,
> in the spirit of visualpatterns.org (every figure drawn fresh). Self-contained,
> no Firebase, no registry entry; Tools menu = two greyed rows.
> * **NO TABLES, NO RULES ON SCREEN (teacher decision).** The board is for
>   noticing; the table of values and the rule go on Jeff's whiteboard. Counts
>   are hidden unless the Counts chip is on. Do not add a table view.
> * **A PATTERN IS ONE FUNCTION `fig(n)` RETURNING PIECES WITH STABLE IDS.** The
>   same chair has the same id in every figure, so figure 4 is BUILT from figure 3
>   (moved pieces slide, new ones pop in orange) and far figures GROW step by step.
>   Harness asserts: constant growth, no piece ever disappears between figures,
>   ids unique, figure 0 consistent with the rule. Written in y-up units.
> * **Lesson steps are data (`buildSteps`)**: fig 1 → 2 → 3 (or 1–3 together) →
>   predict 4 (? card, click it or Next) → build 4 → figure 0 (shrinks figure 1;
>   empty / "can't be drawn" for 4n and 2n−1) → far figures 10/30/100 (? card, then
>   grows until it no longer fits: "Too big to draw") → which figure has c? →
>   any figure n. Back = step−1.
> * **EVERY FIGURE ON SCREEN SHARES ONE SCALE** (`layout()`), so growth is honest;
>   a slot is never narrower than its label (MINW). The board's viewBox height is
>   measured from the real page (`fitBoard`).
> * **"How do you see it?"** recolours every figure one way of seeing it (each
>   counted piece carries `g[]`: K = always there, A/a = repeated units, B/C/D =
>   families). Way names are hover titles only. Also: What's new (fades all but
>   the last step's additions), Counts, Tap to count, Pen (ink clears when the
>   picture changes).
> * 12 patterns, Sweet → Spicy: dots 3n, pinwheel 4n, corner 2n+1, tables and
>   chairs 3n+2 (Jeff's), matchstick squares 3n+1 / triangles 2n+1 / houses 5n+1,
>   bridge n+6, plus 4n+1, picture frame 4n+4, cube corner 3n+1, V of dots 2n−1.
>   Matchstick heads go at whichever end is clear (`placeHeads`), stable as it grows.
> * Verified: 4696 layout checks (12 patterns × every step × 1366/1920/1024/1280:
>   inside the board, labels clear, ? cards show nothing, far answer never early,
>   no page scroll) + 32 interaction checks. Harnesses in session scratch.
> * **FULL SCREEN** (corner button on the board card, or F): the Fullscreen API
>   where there is one, plus `body.isMax`, which hides the topbar and gives the
>   board the window (also the fallback on iPhone). `fitBoard()` measures the
>   CONTENT (`.layout` bottom), never `scrollHeight` — the page is never shorter
>   than the window, so measuring it shrank the board 4px per fit and capped it
>   near 450px even on 1080p. Card width min(1440px) so the header is one row.
> * Possible next: worksheet creator (sketch figure 4, describe figure 30), a
>   student quiz, a "make your own pattern" builder.
>
> **NEW (2026-10-16, session — being pushed): FULL SCREEN IN EVERY GAME.**
> One shared script, `games/shared/mmt-fullscreen.js`, loaded by all 22 games
> (`games/*.html` + `games/Maths Memory/index.html`) with ONE tag before
> `</body>`: `<script src="shared/mmt-fullscreen.js" data-… defer></script>`
> (`../shared/…` from Maths Memory). Teacher feedback: on an iPad the board was
> cut off. The audit found that true of about half the games at 1180×740.
> * **WHAT IT DOES:** a "⛶ Full screen" button first in the banner's button
>   row (copies `#rulesBtn`'s class); full screen = `html.mmt-focus` — the
>   banner becomes ONE slim row (brand text and big title go, every game button
>   stays: Settings, Undo, New Game are needed mid-game), `.brand-footer` hides,
>   and the page asks for real browser full screen (iPad Safari, desktops;
>   iPhones cannot, the slim layout still works). F toggles, Esc leaves — Esc is
>   checked in the CAPTURE phase so it never steals Esc from an open pop-up.
>   After each change it fires `resize` twice (most games size their board in a
>   resize handler). API: `window.MMTFullscreen.{enter,exit,toggle,isOn,refit}`.
> * **THE BANNER BUTTON MUST NEVER ADD A ROW** to the banner in normal mode (it
>   did in ~12 game/width combinations, +45px, shrinking boards for everyone):
>   `fitBanner()` drops the label (icon only) and, if even that wraps and the
>   game has an on-screen icon (or the screen is phone-width), hides it. Two
>   traps fixed there: the hide-to-measure must use `setProperty(...,'important')`
>   (the button's own CSS is `!important`), and it skips when nothing changed,
>   because some games re-set their banner buttons every second on a timer.
> * **ON-SCREEN ICON:** `data-icon-host` + `data-icon-pos="end"` appends it as
>   the LAST item of the game's top row — its `.status-strip .toolbar`, or the
>   turn card (`.status-strip .turn-card`, `#turnCard` in Chess/Checkers). It
>   can never cover a square. Corner positions (`tr|tl|br|bl`) exist for boards
>   with an empty margin. Capture the Grid keeps its own tuned corner icon
>   (`#boardFsBtn`, sized by its `fitBoard`) which calls `MMTFullscreen.toggle()`;
>   its old one-off full-screen code (hidden banner, Rules/Exit in the status
>   card) was removed so it behaves like every other game. No on-screen icon in
>   Kids Chess, Greedy Pig, Taxed by the King (banner button only).
> * **MEASURED FIT, FULL SCREEN ONLY** (normal mode untouched): `data-fit`
>   (element whose width scales the board), `data-fit-bottom` (what must stay on
>   screen below it), `data-fit-mode` = `width` (inline width) | `var` (sets
>   `--mmt-fit` on `<html>`; the game's own "MMT FULL SCREEN SIZING" CSS block
>   reads it — Battleships' two grids, Chess/Checkers/Sudoku's `--bs`) | `zoom`
>   (CSS zoom, for boards drawn in fixed px: Fraction Hex, Rows & Columns). It
>   binary-searches the largest size where the bottom is on screen, nothing
>   scrolls sideways, the board stays inside every enclosing box and overlaps no
>   neighbouring column (grid tracks do not clip — Chess and Closest to 100 both
>   spilled over their side panels before those checks). Closest to 100 and Dots
>   and Boxes also get a side-by-side layout in full screen at 860–1180px
>   landscape (they stack otherwise and the board was ~250px).
> * **Not fitted (they size themselves):** Capture the Grid, Crack the
>   Equation, Crosswise, Dot Detective, Order Up, Total Trail, Nasty Game,
>   Maths Memory, Greedy Pig, Taxed by the King. Crack/Dot Detective/Total Trail
>   come back a few px different after leaving full screen — that is their own
>   resize code (same as any window resize), and they always fit.
> * **Verified** in headless Chromium at 1180×740, 1366×768, 1024×700,
>   1920×1000, 820×1180, 390×844 for every game: slim banner (≤60px), footer
>   gone, board fits and is not smaller, no sideways scroll, Esc/F/icon toggle,
>   board restored on exit, no new page errors, normal-mode banner height
>   unchanged. Greedy Pig and Taxed by the King play screens need a live room,
>   so only their menus were driven. Not yet tried on a real iPad.
> * **NOT DONE — normal mode is still cut off on iPad** in Battleships, Connect
>   4, Closest to 100, Dots and Boxes, Fraction Hex, Rows & Columns, Shikaku,
>   Ultimate, Maths Memory (and Chess/Checkers/Sudoku at 1024×700). The
>   Capture-the-Grid measured fit is the fix for that if wanted.
>
> **NEW (2026-09-30, session — being pushed): KIDS CHESS ADVENTURE.**
> `games/chess-kids.html`, reached from a new first card on the Chess menu (no
> homepage card of its own; the chess card's search tags gained "kids"). English
> only, built for ~8–10-year-olds: every instruction is READ ALOUD (Web Speech,
> en-AU voice preferred, 🔊 replay on every bubble, voice/speed in ⚙ Grown-ups).
> Child is always White; the board never turns.
> * **ENGINE IS COPIED VERBATIM from chess.html** (the `chessEngineSrc` script +
>   the `PIECE_SVG` script). Change chess.html's engine → re-copy both blocks.
>   Three harmless engine additions made for this, in BOTH files: `attacked()`
>   returns false for sq < 0 (kingless mini-games), a `quiesce:false` search
>   option (a "greedy" bot that grabs guarded pieces), and `attacked` /
>   `pseudoMoves` exported. Perft still exact. chess.html also gained
>   `?level=sweet|mild|…` (opens Play the Computer on that level) and AR/FA
>   strings for the card.
> * **CURRICULUM** (`KIDS_DATA` script block — pure data): five worlds, 34 nodes,
>   unlock in order: 14 lessons (pawn, rook, bishop, queen, knight, king, check,
>   checkmate, special moves, piece points, free pieces, great starts, forks,
>   checkmate challenge) and 20 animal bots (Penny the Penguin → Drake the
>   Dragon). Lesson stage types: demo, stars (collect ⭐ / capture; a BFS solver
>   resets the stage if it can no longer be finished, and powers "Show me"),
>   puzzle (goals any/mate/castle/promote/ep/uci/develop/safe), choice, info.
>   Coach Hoot 🦉 teaches. Don't use Pip/Fern/Alby (Adventure NPC names).
> * **BOTS 1–8 ARE MINI-GAMES**: 1–2 pawn race, 3–6 pawns + one piece type
>   (kingless: win by reaching the end, capturing everything, or leaving them
>   no move), 7 kings+rooks+pawns, 8 no queens (real rules). 9–20 full chess.
>   All depth 1 with noise + random moves; 1–14 also `quiesce:false`. Drake (20)
>   is still easier than grown-up Sweet — measured by self-play against three
>   "kid" proxy players (harness in session scratch: calib.mjs).
> * **KID AIDS**: unlimited Oops (takeback), 💡 Hint (engine depth 3), 👀 Helper
>   (on by default): own pieces in danger wobble with a red ring, red move dots =
>   unsafe square, black pawns 2 steps from promoting flash, stalemate guard asks
>   before a tie. Stars: 3 = no Oops/Hints, 2 = ≤3, 1 = a win. Friendly reasons
>   for illegal moves ("that would put your king in danger"). Teacher decision
>   2026-09-19 (no hints) applies to grown-up Chess only.
> * **SAVING**: localStorage `mmtKidsChess.v1` — several player profiles per
>   device (name + picture), finished nodes, best stars, a game in progress
>   (resume). Optional ☁️ Sign in with the MMT student code via
>   `/portal/shared/quizClient.js` (dynamic import; offline = local only). Each
>   bot WIN (first, or more stars) → one `achievements` record, tool
>   `kids-chess-adventure`, score 1/1, types `bot:n`,`stars:n`,… (registry entry
>   `kids-chess-adventure`, category "Game"). On sign-in the page reads the
>   student's OWN achievements (`where studentCode == claim` — the live rules
>   allow it) and merges them; local wins the account lacks are uploaded. No
>   rules change. The student code is never stored — only a hash, to match a
>   profile to its account. Grown-up gate (a times-table question) guards
>   unlock-all / reset / remove player.
> * **Verified**: all 14 lessons solved through the UI, every puzzle/star stage
>   checked by harness, all 20 bots reply, win/loss/tie/resign/oops/hint/resume/
>   stalemate guard, cloud restore + upload with stubbed Firebase (code not in
>   storage, other tools/students ignored), offline sign-in message, 1920/1366/
>   1024/768/390 widths with no horizontal scroll.

> **NEW (2026-09-30, session — being pushed): ADDITION BY COMPENSATION.**
> `interactive-tools/stage-3/number/addition-compensation/`, MA3-AR-01. Self-contained,
> no Firebase. Tools ▾ is ONE row: Student Quiz (teacher decision 2026-09-30).
> * **STUDENT QUIZ** `online-quizzes/stage-3/number/addition-compensation.html`, registry
>   `addition-compensation-quiz`, writes `tool: "addition-compensation-student-quiz"`,
>   masteryTopic `addition-compensation`. Same ladder as Constant Difference: Sweet (2-digit,
>   total < 100), Mild (totals 100–199), Medium (3-digit, one number 1–35 below a hundred,
>   the other can give without breaking a ten) keep the WHOLE tool + ←10 ←1 1→ 10→ buttons;
>   Spicy/Extra Spicy = Mild/Medium numbers, no tiles. **Full hundreds bundle into FLATS**
>   (smaller, stacked 2 high, 3 high past two hundreds, at the pile's outer end) and stay
>   put — so a side never needs more than 9 rods + a loose column and the board scale is
>   fixed per question. types[]: `add:s/t`, `usedten:n/t`, `level:`, `model:`. 42k checks.
> * Each addend is a pile of DOM tiles in COLUMNS OF TEN (rods). Each pile's unfinished
>   ten stands NEXT TO THE MIDDLE, so the two face each other; empty slots in it are
>   dashed ("gap to the next ten", toggle). A moved tile KEEPS ITS COLOUR.
> * Tap to select, drag a tile (or the selected group) across, or box-select on one
>   side. Removing a tile swap-fills its slot with the pile's LAST tile (one tile slides,
>   no ripple). ←/→ keys and buttons move one tile, sending a visiting tile home first.
> * Live statement on top (+ sits over the divider), −n/+n chips, original question in
>   a pill underneath; total `?` until "Show the total". Scale fixed per question so
>   either pile could hold every tile. Numbers: one ends in 9 / 8–9 / 7–9, the other has
>   gap..6 ones; total under 100 / 100+ / either; type your own.
> * Verified: 63k Playwright checks (generation, drag, group, box select, keys, home,
>   conservation, no overlap, answer hidden, six viewports).

> **NEW (2026-09-30, session — being pushed): CONSTANT DIFFERENCE — TOOL + STUDENT QUIZ.**
> Teaching tool `interactive-tools/stage-3/number/constant-difference/` and quiz
> `online-quizzes/stage-3/number/constant-difference.html`, both under **MA3-AR-01**.
> * **TOOL:** one number line, mirrored: slid statement · orange band (drag) · LINE ·
>   blue band (fixed, the question) · question. The band snaps to whole numbers and
>   never changes length; purple +n hops at BOTH ends; the number taken away goes
>   green when released on a ten. Difference is `?` until "Show the difference".
>   No explanation text on the board — the teacher talks. Tools ▾ is ONE row: Student
>   Quiz (teacher decision 2026-09-30).
> * **QUIZ:** registered as `constant-difference-quiz`, writing
>   `tool: "constant-difference-student-quiz"`, masteryTopic `constant-difference`.
>   Five levels, 10 questions: Sweet (2-digit, take away …7/8/9), Mild (from up to
>   200), Medium (3-digit, take away 1–35 below a hundred) all keep the WHOLE tool plus
>   −10/−1/+1/+10 buttons; Spicy = Mild's numbers, Extra Spicy = Medium's, no model.
>   Every question regroups the long way; sliding up never changes the first number's
>   leading digits. Answer never on screen before marking; first attempt only scores.
>   types[]: `subtract:s/t`, `usedten:n/t` (model levels), `level:`, `model:on|off`.
>   Early submit is `import()`ed and `register()`ed; the button sits in `#mmtSubmitSlot`
>   in the nav row. No typed answer in the payload.
> * **Verified:** tool 45k checks, quiz 52.7k (9000 generated questions against the
>   rules, 250 papers, every level played through with the answer never on screen
>   early, first-attempt scoring, full payload, early-submit button, six viewports).

> **NEW (2026-09-28, session — being pushed): CROSSWISE — MATHS CROSSWORDS.**
> `games/crosswise.html`, Puzzles group. One self-contained file on the `.mmtTopbar`
> shell + MMT PHONE LAYOUT block, no Firebase, English only. Two modes, five levels
> each (Sweet → Extra Spicy); progress per mode in `mmtCrosswiseSave.v1`, best
> times in `mmtCrosswiseStats.v1`.
> * **ENGINE IS DOM-FREE** (`<script id="cwEngine">`, `var CW`).
> * **EQUATION CROSSWORD** (`CW.genEquation`, config `CW.EQ`): every equation is
>   five cells (number, sign, number, =, answer). NUMBERS SIT ON CELLS WHOSE ROW AND
>   COLUMN ARE BOTH EVEN, signs on odd offsets — so equations can only cross on a
>   number, a sign never touches another equation, and two equations on one line
>   are kept 6+ apart. Numbers are hidden one at a time and each kept hidden ONLY
>   if the grid can still be finished one-unknown-at-a-time (`eqSolvable`), which
>   makes the answer unique and never needs a guess. Extra Spicy hides SIGNS too —
>   chosen BEFORE the numbers are thinned, or no sign can ever be hidden — and a
>   sign is only hidden where exactly one of + − × ÷ fits. No zeros anywhere
>   (0 × ? has no single answer). Spicy+ use negatives. Sweet/Mild open with a
>   Number bank (the missing numbers as tiles). Each = goes green/red once its
>   equation is filled (setting).
> * **CROSS-NUMBER** (`CW.genCrossNumber`, config `CW.CN`): 5×5 to 7×7 grids with
>   180° symmetric blacks, answers 2–4 digits, no leading zero, no repeated answer.
>   Filled first, then clues written FROM SPECS (kind + numbers): sums, products,
>   powers, √, percentages, LCM/HCF, algebra (evaluate / solve for x), references
>   to other answers (never to another reference, so no loops) and number facts
>   ("a prime number", "a multiple of 7", "its digits add up to 15") that only a
>   crossing answer can pin down. `countSolutions` checks uniqueness; while two
>   fillings fit, a fact clue is swapped for a calculation. A clue never prints its
>   own answer (10% of 8080 was dropped for that reason).
> * **LAYOUT:** board cells sized from MEASURED room; above 1080px the keypad moves
>   into the side column so the board gets the height; phones get a sticky keypad
>   and (cross-number) a sticky current-clue bar. `.game-card` and `.game-area`
>   columns are `minmax(0,1fr)` — with plain `1fr` the board's own width propped
>   the column past a 320px screen.
> * **Verified:** engine harness (150k checks — every equation re-derived, an
>   independent one-unknown solver recovering every hidden number and sign, every
>   clue re-evaluated from its spec, facts re-tested, an independent brute-force
>   solver confirming exactly one filling for 300 cross-numbers) and 145 UI checks
>   (solve by keyboard, number bank, Check in both modes, resume, phones
>   320/375/390 and 1024/1280/1920 with no sideways scroll and no text spilling a
>   cell). Harnesses in the session scratch.
> * Not built: printable worksheet version, race mode.
>
> **NEW (2026-09-27, session — being pushed): CRACK THE EQUATION.**
> `games/crack-the-equation.html`, an original equation-guessing puzzle (the
> Nerdle/Wordle idea, renamed and rebuilt in MMT colours — nothing copied).
> Card in the **Puzzles** group (5 -> 6; Games stat tile 19 -> 20). One
> self-contained file on the `.mmtTopbar` shell with the MMT PHONE LAYOUT
> block. English only. Three modes: **Today's equations** (one per level,
> seeded from the local date so a whole class gets the same five), **Practice**
> and **Race Mode**.
> * **ENGINE IS DOM-FREE** (`<script id="ceEngine">`, `var CE`; the harness
>   `require`s it). The left side is evaluated with EXACT fractions, so any true
>   equation is accepted; answers are BUILT, not searched for — a ÷ always picks
>   a divisor of its own term, so every step is whole. Clues are two-pass (greens
>   first, then ambers from what is left), so repeats are honest.
> * **LEVELS:** Sweet 6 tiles + − · Mild 7 tiles, one operation · Medium 8 tiles,
>   one or two · Spicy 8 tiles, always ×/÷ mixed with +/− AND left-to-right would
>   give a different answer · Extra Spicy 10 tiles, two or three. Below Extra no
>   running total dips under zero; no ×1, ÷1 or lone 0 operands.
> * **THE IMPROVEMENT OVER THE ORIGINAL: AN UNTRUE GUESS IS EXPLAINED, NOT JUST
>   REFUSED.** `4+5*6=54` shows `4 + 5 × 6 → 4 + 30 → 34` and, when working left
>   to right would have given their number, says that is the trap. It costs no
>   row. Settings: explain (on), hard mode, colour-blind (orange/blue), timer.
>   No hint button (consistent with Sudoku). The result card shows the working.
> * **RACE MODE is on `mmt-firebase-games` at `equationRaceRooms/{CODE}` with a
>   `players/{uid}` subcollection — NEEDS A RULES PUBLISH** (the new block in
>   `firestore.games.rules`). Host writes the room; each player writes only their
>   own doc, so 30 guessing at once never contend. The room holds a SEED, never
>   the equation; a player doc holds the COLOURS of each guess, never the guess.
>   Host can play or run a class view, picks fastest / fewest guesses, starts,
>   ends, removes players, runs the next round, closes the room. Joining is
>   refused mid-round. Countdown runs from when each client SAW the start, so
>   clock skew costs nobody time. TTL on `expireAt` (3 days).
> * **Gotchas found in testing:** closing a modal must blur anything focused
>   inside it (a hidden switch kept the keyboard); tile type is sized from the
>   MEASURED tile width, and on a projector the board is also capped by HEIGHT
>   so board + keypad fit 1366x768 / 1280x720 / 1024x768.
> * **Verified:** engine harness (77k checks: 1500 answers per level re-derived
>   with an independent evaluator, every ÷ exact, Spicy never left-to-right safe,
>   scoring vs a reference, validation messages), 144 UI checks (daily, restore,
>   stats, hard mode, colour-blind, phones 320/360/390 and 1024–1920 with no
>   sideways scroll and the keypad on screen) and 35 race checks with a stubbed
>   Firestore enforcing the rules' key lists (join, late join refused, colours
>   only, auto finish, next round, kick, close, class view). Harnesses in the
>   session scratch.
>
> **NEW (2026-09-26, session — being pushed): REVISION GENERATOR — TOPIC PICKER REDESIGN.**
> The wizard's "Choose topics" step (and the per-stage modal) now use one shared picker,
> `renderTopicPicker(onlyStageId)` in `assessment/exam-builder/app.js`:
> - stage TABS (S1–S5 with Years, a badge = topics chosen; last tab remembered in
>   localStorage `mmt-picker-stage`) + a SEARCH box that searches every stage
>   (topic names, parts, notes AND question-type labels; word-start match, DOM-only
>   filtering in `applyPickerSearch()` — no re-render per keystroke);
> - topics grouped by STRAND (Number & Algebra / Measurement & Space / Statistics &
>   Probability via `strandOf()`); A/B/C parts collapse onto ONE card as chips
>   (`stageFamilies()`; `FAMILY_NAME_OVERRIDES` for odd names);
> - ONE TAP adds a part with every question type + `DEFAULT_TOPIC_COUNTS`
>   (`toggle-topic`); tap again removes. The gear on a selected chip (or the
>   "question types ›" link in the cart) opens the existing `open-topic-config` modal;
> - right-hand "Your selection" cart: totals, per-topic stage pill, −/+ question
>   stepper (`topic-count-step`, 1–80), remove ×, Clear all (`picker-clear-all`).
>   Stacks to one column under 900px.
> - Scroll position is kept across re-renders (`afterControlsRender()`).
> CSS: TOPIC PICKER block at the end of `styles/screen.css` (selectors are
> `.topic-picker .x` to beat `.builder-modal button`). The old `renderTopicCard` is
> unused by the wizard. `tools/picker.mjs` rewritten for the new DOM (all 5 stages +
> tabs/stepper/search checks) — needs jsdom.

> **NEW (2026-09-26, session — being pushed): REVISION GENERATOR — STAGE 1
> ADDED (Years 1–2), PICTURE-FIRST.** `assessment/exam-builder/`. 20 banks in
> `question-banks/stage-1/`, registered in `STAGE1_TOPICS` (app.js, keys
> `stage1<Name>`, default count 8), listed FIRST in the picker via
> `{ id: "stage1", selectionKey: "selectedStage1Topics" }` — 5 stages now.
> Sequence (A then B): Numbers (to 120 / to 1000), Adding and Taking Away,
> Equal Groups, Halves–Quarters(–Eighths), Position and Length, 2D Shapes and
> Area, 3D Objects and Capacity, Mass and Time, Data, Chance — 184 types
> covering all 16 MA1 outcomes (fractions = MA1-GM-03; there is no Stage 1
> RQF outcome). Read `assessment/exam-builder/docs/stage-1-syllabus-reference.md`.
> Reading-load rules ENFORCED by `node tools/stage1.mjs`: prompts <= 25 words,
> no word > 13 letters, short answers; harness also re-derives answers from
> diagram configs. Helpers: `question-banks/_shared/stage1-helpers.js`
> (`makeStage1`, `pic`, `tf`, `numOptions`). New manipulatives types:
> `objects` (12 picture icons; `crossed`, `circle`, `items`, `labels`,
> `rowLabels`, "" = empty slot), `ten-frame`, `dice`, `hundred-chart`
> (window + blanks/shade), `unit-length` (cube/paperclip/hand/rod, per row),
> `calendar`. probability chance scale gets side padding with `wordList`.
> Also fixed two rare Stage 2 place-value-b edge cases (no-distractor MC).
>
> **NEW (2026-09-25, session — being pushed): REVISION GENERATOR — STAGE 2
> ADDED (Years 3–4), VISUAL-FIRST.** `assessment/exam-builder/`. 20 banks in
> `question-banks/stage-2/`, registered in `STAGE2_TOPICS` (app.js, keys
> `stage2<Name>`, default count 8) and listed FIRST in the picker via
> `{ id: "stage2", selectionKey: "selectedStage2Topics" }`. Teaching order:
> Part A of every focus area, then Part B (Place Value, Addition and
> Subtraction, Multiplication and Division, Fractions, Position/Length/Angles,
> 2D Shapes and Area, 3D Objects (+ Capacity/Volume in B), Mass and Time, Data,
> Chance) — 232 types covering all 20 Stage 2 outcomes. Read
> `assessment/exam-builder/docs/stage-2-syllabus-reference.md` first. Design
> rules: every type draws a model; prompts ≤ 45 words; MC distractors where
> sensible. Helpers: `question-banks/_shared/stage2-helpers.js`
> (`makeStage2(topic, outcome)` tags `stage2` + outcome). NEW engine
> `engines/manipulatives/manipulatives-engine.js` (`MMT_MANIPULATIVES_ENGINE`,
> base text units 13): base-ten blocks, cards, PV charts, number lines, grids,
> groups, arrays, shapes, compass, angle cards (`tester`, `plain`), tally
> charts (`rows`), fraction walls/shapes, balance, `column-sum` (written
> method with trade boxes), `ruler` (cm/mm, object need not start at 0).
> Backwards-compatible extensions: grid-engine `north`, `path`, `countable`,
> `shapes[].labelAt`; measure-engine clock numbers haloed over hands, scale
> `labelSize`; probability chance scale `numbers: false`, `wordList`,
> `wordSize`. Stage 3 now EXPORTS `makeMove` (two-d-space-area/extra-types.js)
> and `NETS`, `sq` (three-d-space-volume) for reuse. Harness
> `node tools/stage2.mjs` re-derives answers from the diagram configs;
> `tools/stages.mjs` now expects 4 stages. A/B split is paraphrased — check
> against the official NESA Stage 2 content document when available.
>
> **NEW (2026-09-25, session — being pushed): REVISION GENERATOR — STAGE 5
> COMPLETE.** `assessment/exam-builder/`. All 41 Stage 5 outcomes now have a
> bank in `question-banks/stage-5/`, registered in `STAGE5_TOPICS` (app.js) in
> syllabus order — 528 Stage 5 question types. Read
> `assessment/exam-builder/docs/stage-5-syllabus-reference.md` first (coverage
> table with type counts, content per focus area, engine notes). 29 NEW banks:
> Algebraic Techniques B/C, Indices A/B/C (C = surds + fractional indices),
> Equations B/C, Linear Relationships A/B/C, Non-linear C, Variation and Rates
> of Change A/B, Polynomials, Logarithms, Functions and Other Graphs, Numbers
> of Any Magnitude, Trigonometry D, Area and Surface Area B, Volume B,
> Geometrical Figures A/B/C, Circle Geometry, Data Analysis A/B/C, Probability
> A/B. Gap-fill `extra-types.js` on Algebraic Techniques A, Trigonometry A,
> Volume A, Introduction to Networks (Networks has only NET-P-01 — no separate
> "networks and paths" outcome). ENGINES: new `engines/plane/plane-engine.js`
> (`MMT_PLANE_ENGINE`) is the ONE number plane for all Stage 5 graphs — curves
> line/quadratic/poly/exp/log/hyperbola/circle/sin/cos/tan, regions, points,
> segments, `polylines`, and `diagramType: "options"` (A–D cards, `columns: 2`
> for a 2×2 grid); geometry `circles` + `localLabels`; solids `measured`
> (pyramid, cone, cylinder, sphere, hemisphere, composites); statistics
> `box-plot` (+ guides when blank) and `scatter`; probability `tree` + `venn`
> (2/3 sets); algebra `area-grid`; markup token `[[sup:…]]`. Shared helpers:
> `question-banks/_shared/algebra-helpers.js` (mono/poly/joinTerms, exact
> rationals `Q`, surds, `fromRoots`). HARNESS: `node tools/stage5.mjs` (every
> bank × type × 60: leak lint + independent re-derivations — polynomial
> remainders, cubic roots, probabilities in [0,1], circle angles, lines
> through points). Gotchas: the renderer trims every viewBox to its ink, so a
> blank "draw here" diagram needs faint guides (box plot) or axes to keep its
> size; the network engine draws at a fixed 720×420 frame (not trimmed), so
> spread its nodes across that frame. Open items: network-engine labels print
> small; algebraic-techniques-a/equations-a/fin-a/trig-b/trig-c generators
> crash if `allowedTypes` is `null` (the app always passes an array).
>
> **NEW (2026-09-25, session — being pushed): REVISION GENERATOR — STAGE 3
> COMPLETE, WITH VISUALS.** `assessment/exam-builder/`. Four new Stage 3 banks
> (`question-banks/stage-3/`): **3D Space and Volume** (20 types — name solids
> from a picture, faces/edges/vertices, nets, which nets fold into a cube,
> skeletal models, top/front/side views of cube stacks, capacity, reading a
> jug, displacement, counting cubes, layers, V = lwh in cm³/m³), **Mass and
> Time** (17 — dial scales, g/kg/t, analogue clocks read and drawn, 12/24-hour,
> durations on a time line, timetables), **Data** (16 — many-to-one column
> graphs, pictograms, dot plots, side-by-side columns, line graphs, two-way
> tables, time lines, misleading media graphs, construct-a-graph on blank
> axes) and **Chance** (12). Registered in `STAGE3_TOPICS` in `app.js`.
> Four new engines: `engines/measure/` (clock, digital, dial scale, jugs, time
> line), `engines/solids/` (3D prisms/pyramids with COMPUTED hidden edges,
> nets, cube stacks + view options), `engines/grid/` (transformations,
> mirror lines, grid MAPS), `engines/bar-model/`. `statistics-engine` gained
> `grouped-column`. Visual gap-fill: each older Stage 3 bank has an
> `extra-types.js` spread into its registry (+28 types: drawn shapes, grid
> transformations, symmetry, composite area, drawn angles, construct an
> angle, grid maps, hundred grids, thermometers, fraction bars, prime/composite
> arrays, bar-model word problems). Fixed "a equilateral triangle".
> `geometrical-figures/index.js` now EXPORTS `buildTriangle`, `quadFigure`,
> `sidesFor` (reused by Stage 3). New harnesses `tools/stage3-three-d.mjs`,
> `stage3-mass-time.mjs`, `stage3-data-chance.mjs`, `stage3-visual-gaps.mjs`
> re-derive answers from the diagrams with independent methods; the older
> Stage 3 harnesses were updated for the new type counts. Gotcha found: the
> renderer trims every diagram to its INK (getBBox), so reserved empty space
> (e.g. room to draw an angle) must be "inked" with invisible text.
>
> **NEW (2026-09-24, session — being pushed): REVISION GENERATOR — STAGE 4
> COMPLETE.** All 16 Stage 4 outcomes now have a topic in
> `assessment/exam-builder/` (313 Stage 4 question types, up from 227). Read
> `assessment/exam-builder/docs/stage-4-syllabus-reference.md` first — it has
> the outcome map, what each topic covers, and the conventions.
> * **Five new banks:** `volume/` (MA4-VOL, 17 types), `geometrical-figures/`
>   (MA4-GEO, 18), `data-visualisation/` (MA4-DAT-C-01, 17), `data-analysis/`
>   (MA4-DAT-C-02, 16), `probability/` (MA4-PRO, 16). Registered in `app.js`
>   `TOPICS` (ids `volume`, `geometricalFigures`, `dataVisualisation`,
>   `dataAnalysis`, `probability`).
> * **Gaps filled in existing banks** via an `extra-types.js` beside each
>   `index.js`, spread into its `TYPE_LIST` / `GENERATORS` (3-line edit):
>   Angles +7 (naming, classifying, complementary/supplementary, reflex,
>   naming parallel-line pairs, "are the lines parallel?", multi-step), FDP +3
>   (recurring decimals with dot notation, quantity as a %, profit and loss),
>   Indices +1 (HCF/LCM by prime factorisation), Pythagoras +1 (identify the
>   hypotenuse / state the theorem).
> * **Three new engines** (added to `index.html` and the renderer registry):
>   `geometry-engine` (figures from named points — ticks, parallel arrows,
>   arcs incl. reflex, right-angle marks), `statistics-engine` (column, bar,
>   histogram/polygon, dot plot, stem-and-leaf incl. back-to-back, line,
>   sector, divided bar, pictogram; `blank` for construct questions),
>   `probability-engine` (spinner, bag of lettered counters, 0–1 scale,
>   cards). `volume-engine` gained `cube-array` and `showArea: false`.
> * **Shared code** for the new banks: `question-banks/_shared/`
>   (`bank-helpers.js`, `figure-helpers.js` — builds polygons FROM their
>   angles so figures match the numbers — and `data-helpers.js`).
> * `utils/multiple-choice.js` honours a bank's `mcDistractors` array (word
>   answers now convert to good MC without printing options on the short
>   answer version).
> * **Harnesses:** `node tools/stage4-{geometry,volume,data,probability,
>   angles,gapfill}.mjs` re-measure every figure / recount every chart; plus
>   `verify.mjs`, `stages.mjs`, `picker.mjs` (jsdom) all pass. Checked in a
>   real browser across all four templates with worked solutions.
> * Not done: AR/FA phrase tables for the five new topics (they use the
>   generic fallback); symmetry and constructions deliberately left out of
>   Geometrical Figures. `tools/stage3-additive.mjs` fails about 1 run in 40
>   on the ORIGINAL code too — a pre-existing flaky check, not this change.
>
> **NEW (2026-09-23, session — being pushed): SHIKAKU + SUDOKU WORKSHEET
> CREATORS.** `worksheet-creators/puzzles/shikaku.html` and
> `worksheet-creators/puzzles/sudoku.html` (a new `puzzles/` folder), with two
> cards under a new **Puzzles** subhead at the end of the homepage Worksheet
> Creator group (pill 28 -> 32, which is the real card count). **The games'
> PLAY is unchanged (teacher request)** — so, unlike Dot Detective and Total
> Trail, the worksheet is a separate page. Each game only gained two ways OUT
> to it (teacher request, same day): a "🖨 Worksheet" topbar button and a
> "Printable worksheet" menu card, both plain `location.href` buttons. They
> carry no `data-i18n` on purpose — a missing key would print the English twice
> in AR/FA. Same shell,
> A4-in-mm pages, zoomed preview, 1 / 2 / 4 / 6 per page as a SIZE control
> (board widths in `LAYOUT`), answer key, name/date, rules box.
> * **THE ENGINES ARE COPIED, NOT IMPORTED.** Sudoku: `SudokuEngine` byte for
>   byte. Shikaku: the generator from `randInt` to `generatePuzzle`, with two
>   edits to the COPY only — a `sweet` 5 × 5 row in `levelConfig`, and
>   `level === 'mild'` widened to include sweet. Fix an engine in the game →
>   re-copy it here.
> * **SHIKAKU PUZZLES ARE PROVED UNIQUE BEFORE PRINTING.** The game's generator
>   does not check uniqueness (fine on screen, where any valid tiling wins, but
>   a printed key must be THE answer). `SK.countSolutions` is an exact-cover
>   search (MRV over clues and empty cells); a non-unique puzzle has its clues
>   re-placed with the game's own `chooseClueCell`, then regenerated. Checked
>   against an independent cell-first solver. Median well under 0.1 s a puzzle.
> * Sudoku key: givens black, found digits green; "Name the thinking each
>   puzzle needs" (off by default, always on the key) lists the techniques the
>   grader used, in the game's own names.
> * Shikaku warns (does not refuse) when squares print under 6 mm (14 × 14 at
>   4 or 6 a page). Sudoku's 6-a-page board is 54 mm so the technique line fits.
> * **Verified** in Playwright: every level × every per-page setting with key,
>   rules and name on (182 checks — no card, board or footer overflowing its A4
>   page, page and puzzle counts, every Sudoku unique + logically solvable with
>   a valid key, every Shikaku unique), print-to-PDF page counts, 390 px phone
>   with no sideways scroll. Harnesses `ui.mjs`, `sk1.mjs` in the session scratch.
>
> **NEW (2026-09-21, session — being pushed): THE NASTY GAME.**
> `games/nasty-game.html`, a place value dice game (after the classic
> classroom game): roll a digit, write it in one empty place value square on
> your OWN board or — the nasty part — on somebody else's. Card in the
> **Games related to mathematics** group (`#games`, 9 -> 10; Games stat tile
> 18 -> 19), `data-stage="Stage 3"`, and a `kind: "Game"` row under
> **MA3-RN-01** in `resources/toolLinks.js`. One self-contained file on the
> `.mmtTopbar` shell with the MMT PHONE LAYOUT block. English only.
> * **THREE MODES, ONE RENDERER.** Play the computer (you + 1–5 CPUs, Sweet /
>   Mild / Medium / Spicy), Pass and play (2–30 on one screen, optional CPU
>   seats), and **Play online as a class** (up to 30). Whatever drives the game
>   hands `render()` an engine state plus `C.canAct()` / `C.mySeat`; the drawing
>   code does not know which mode it is in.
> * **ENGINE IS DOM-FREE** (first `<script>`, `var NG`; the harness `require`s
>   it). **All arithmetic is integers**: a board's value is its digits read as
>   a whole number, i.e. SCALED by 10^decimals, and totals, means and
>   "off by" distances stay integers until display (`fmtScaled`, `fmtRatio`).
>   State is plain JSON because online stores it as one string (Firestore
>   cannot hold the boards, which are arrays of arrays).
> * **THE RULES — KEEP OR PASS (teacher decisions 2026-09-21 and -22).** Roll,
>   then EITHER keep it (write it in an empty square of your OWN board) OR
>   **pass it** to another player, who **must take it** and chooses which of
>   their own empty squares it goes in. Taking is not a turn; play moves on
>   from the roller. Nobody ever writes on another person's board. You may
>   pass on ANY roll — the first build's "first go each round must be kept"
>   rule was removed on 2026-09-22 (`mustOwn()` is kept only as an
>   always-false stub). A full board can only pass. Engine phases:
>   `roll → place → (take) → roll`; `NG.actor(st)` is whoever must act (the
>   taker during `take`), and every UI/online check uses it, never `st.turn`.
>   A passed digit's cell has `by` = the passer, so it shows red. The very
>   first build let players write straight onto an opponent's board — that was
>   replaced the same day. The "Pass and play" mode is now **"Play on one
>   screen"**, because "pass" is a move. Against the computer the human seat is
>   `mySeat` 0, so the page says "You rolled… your board".
> * **PHONE LAYOUT (teacher request 2026-09-22), below 700px:**
>   - **A DOCK fixed to the bottom** holds the status, the die and the Roll
>     button (thumb reach; rolling never means scrolling up). `fitDock()` pads
>     the page by the dock's REAL height so nothing hides under it. A disabled
>     Roll button is hidden on phones, and the goal chip moves out, so the
>     status line gets the room; title and subtitle clamp to two lines, and
>     phones get shorter prompts ("Tap a square to keep it — or 😈 Pass it on").
>   - **The HERO board** — yours, or on a shared phone whoever must act
>     (`heroSeat()`; the TAKER during a pass) — goes first, full width, squares
>     sized from the real width (`phoneCells()`, up to 72px; 38px is the floor
>     for six squares plus a point on a 320px iPhone SE). On a shared phone
>     the page scrolls the new hero into view when it changes hands.
>   - **Every other board is a slim ROW**: name over small squares, no place
>     names, and a 46px-tall "😈 Pass the 3" button on the right.
>   - The setup sheet's Start button is sticky; menu cards are compact; the
>     Remember panel is hidden (How to play has it).
>   - Checked with `phone2.mjs` on iPhone 13 / SE / Pixel 5 / Galaxy S9+
>     emulation: dock on the bottom edge, no sideways scroll, hero squares
>     tappable, pass buttons ≥ 44px, nothing under the dock, the hero following
>     the actor and then the taker; plus the online suite at 390×844.
>   - **Bridge gotcha:** `device_commit_files` twice reported "written" but left
>     the OLD file on disk; the second call worked. After committing, check
>     the size or grep for a new string before telling Jeff to push.
> * **SETTINGS (teacher choices 2026-09-21):** die 0–9 or 1–6; 3–6 squares;
>   0–2 of them after the decimal point (the point is DRAWN between the ones
>   and tenths columns, never typed); rounds 1–8; goal **largest**,
>   **smallest**, or **closest to the average** (winner's total nearest the
>   mean of everyone's; needs 3+ players locally, because with two both are
>   always the same distance from the mean — online the mean is over the
>   WHOLE ROOM, so tables of 2 are fine). Display prefs: place names as words
>   / numbers (1000, 100…) / automatic / off; "say what each digit is worth"
>   (narration "Ben had to take Ava's 2 and put it in the ones = 2" and a hover
>   tip); passed digits in red (each cell stores `by`, the seat that wrote it); fast CPUs.
> * **THE COMPUTER PLAYS FROM AN EXACT DP** (retuned for the pass rule: a pass
>   is scored by assuming the taker puts the digit in their least-bad square;
>   the junk-in-your-top-square planning (`QTAB`) no longer helps and is set to
>   1 = off; Medium's noise is 0.3 of the top place value). `dpTable` values a board's empty
>   squares by the best expected fill over the die's faces (≤ 2^6 states), so a
>   6 goes in the hundreds of an empty four-square board, not the thousands.
>   **Spicy mixes in a chance (`QTAB`) that an opponent dumps junk in your top
>   empty square first**, which makes it fill its own high places promptly —
>   that one change took it from level with Medium to clearly ahead. Utility is
>   own expected final minus a blend of the leader and the field. Self-play
>   (200 four-player games per pair, all three goals): Mild > Sweet, Medium >
>   Mild, Spicy > Medium, Spicy > Mild. It is a dice game, so margins are
>   modest by design.
> * **ONLINE IS TABLES + A LEADERBOARD** (teacher decision 2026-09-21: strict
>   turn-taking with 30 is 29 turns of waiting). The host (teacher) makes a
>   room and gets a 5-character code; players join a lobby; the host picks the
>   settings and a table size (2/3/4) and **deals**: shuffled, split into
>   tables whose sizes differ by at most one (`dealSizes`). Each table plays
>   the real rules; the host's screen is a class leaderboard plus a live mini
>   view of every table. The host can play too ("I'm playing as well"), with
>   a Class view / My table switch.
> * **FIRESTORE: `nastyGameRooms/{CODE}` on `mmt-firebase-games`, with
>   `members/{uid}` and `tables/{tid}` subcollections. THIS NEEDS A RULES
>   PUBLISH** — the new block in `firestore.games.rules` (paste the whole file
>   into the console). Until it is published, online fails with a message
>   naming the rules; the other two modes do not touch Firebase at all
>   (dynamic import, only when "Play online" is opened).
>   - Tables are SEPARATE docs because every move is a transaction; one room
>     doc shared by 30 would thrash. The leaderboard is `scores.<uid>`
>     field-path updates written when a ROUND ends — the rules let any
>     signed-in user change `scores`/`updatedAtMs` and nothing else.
>   - Members and tables carry `hostUid`, so the rules let the host delete 30+
>     docs in one batch with **no `get()` per document** (rules cap get()s
>     per batch). A member is created only while the room is in the lobby, so
>     nobody slips into a started game; a table is written only by its seated
>     players (or the host) and its `uids`/`gen`/`hostUid` cannot change.
>   - Every doc has `expireAt` (+3 days) — add TTL policies on `expireAt` for
>     the `nastyGameRooms`, `members` and `tables` collection groups.
>   - **The rules were NOT run against the emulator** (the emulator jar
>     download is blocked from the session container). They were reviewed by
>     hand against every write the page makes. Worth a quick live check: make
>     a room, join from a second device, play a round, Back to lobby, Close.
> * **SOMEONE WALKS AWAY:** after 45 s idle on a human's turn, anyone at the
>   table sees "Play X's turn for them" — the Mild computer plays ONE turn
>   (it only ever builds that player's own number). A finished round moves on
>   by itself after 15 s if nobody presses Next. Every table write is a
>   transaction that re-checks turn/phase/`seq`, so double presses cannot both
>   land.
> * Local games save to `mmtNastySave.v1` (Continue on the menu); an Undo takes
>   back the last HUMAN placement until the next roll (local only). Online
>   rejoin via `mmtNastyOnline.v1` (same device = same anonymous uid).
> * **Verified**: engine harness (243k checks: 600 random games at every
>   setting — every square filled once per round, the first-go rule, the
>   starter rotating, totals, winners re-derived for all three goals — plus
>   the CPU ladder), 89 UI checks (vs computer through to game over, undo,
>   worth tip, continue restoring the exact game, decimals, average refusing
>   2, 30 players with no horizontal overflow at 1920 and 1366, 2/4/6 players
>   with six squares at 1366/1280/1024/390/360 — boards and labels inside
>   their cards, cells ≥ 26px — settings and prefs saved), and 48 + 50 online
>   checks with a stubbed Firestore across eight pages (join, kick, late join
>   refused, dealing, idle takeover, a whole class game to class results,
>   leaderboard totals matching every table, back to lobby, close; and again
>   with the host playing). Harnesses in the session scratch.
>
> **NEW (2026-09-21, session — being pushed): STACKED BAR MODEL — RATIO —
> STUDENT QUIZ.** `online-quizzes/stage-4/ratios-rates/stacked-bar-ratio.html`,
> registered as `stacked-bar-ratio-quiz` writing `tool: "stacked-bar-ratio-student-quiz"`,
> masteryTopic `stacked-bar-ratio`, topic `ratios-rates` (the teacher portal's
> `TOPIC_AREA_NAME` now maps that to a new **Ratios & Rates** group — without it
> the quiz sat under "Other" in Set Dashboard Task). Listed under MA4-RAT-C-01;
> the tool's Tools menu now has both rows live. **The family is complete.**
> * **LEVELS ARE THE TEACHER'S (2026-09-21), 10 QUESTIONS:** Sweet = share a total
>   only · Mild adds one share known · Medium mixes all three types · Spicy is all
>   three with NO model. Types are dealt as evenly as the level allows, never three
>   of a type in a row, never the same ratio twice running.
> * **THE NUMBERS ARE BANDED BY THE TABLES, NOT BY SIZE** (teacher feedback
>   2026-09-21). The division that finds one part has to be a fact the student
>   knows, so everywhere except the end of Spicy BOTH the number of parts and
>   what one part is worth stay inside the **12 × 12 tables** (`BANDS.tables12`);
>   Spicy's **last three** questions use `tables15` — up to the 15s, with at
>   least one of the two numbers past 12 so they are genuinely harder rather
>   than quietly the same. The band comes from the question's POSITION on the
>   paper, not from its type.
> * **A SETTLED QUESTION SAYS WHICH OF THREE THINGS HAPPENED** (teacher feedback
>   2026-09-21: a right answer that came second was being told, in red, to "see
>   where it went wrong"). Correct first time → green, and **confetti**. Right in
>   the end → an amber note naming the step that lost the mark ("one part was
>   wrong on the first try… so this one does not score"). Moved on without
>   answering → "You moved on without answering this one."
> * **CONFETTI FOR WHAT WAS RIGHT FIRST TIME** — hand-rolled (the site loads
>   nothing from a CDN), one rAF loop, removes itself, skipped entirely under
>   `prefers-reduced-motion`. A **smaller burst (0.45)** when ONE PART is right
>   first time, the **full burst** when the question scores. Neither fires for
>   something fixed on the second go, or it would stop meaning anything.
> * **A LEVEL WITH NO MODEL EMPTIES `#modelHost`, it does not just hide it.** A
>   model left over from the level before is invisible but still in the DOM, and
>   "hidden but present" is how an answer ends up somewhere it should not be —
>   the leak sweep found the previous question's bars sitting inside Spicy.
> * **WITH THE MODEL, A QUESTION IS TWO STEPS:** what one part is worth, typed
>   into the glowing boxes (they mirror, as in the tool's Practice), THEN the
>   answer fields appear. It scores only if **both** steps are right first time.
>   A settled question stays workable; Next on an unanswered one settles it wrong.
> * **The answer is never on screen before marking** — the bar totals stay "?"
>   and the answer line appears only once settled. The boxes filling with one
>   part is the METHOD, not the answer.
> * **Shared sign-in and save:** one `<script src="/portal/shared/quizAuthUI.js">`,
>   `#mmtAuthSlot`, `window.MMTSave()` on finish, no Firebase config in the page.
>   **`earlySubmit.js` is an ES MODULE and is `import()`ed, then `register()`ed** —
>   the multiply/divide-by-ten quiz loads it with a plain `<script>` tag, which
>   stops at the `export` line and never defines `window.MMTSubmit`, and the
>   division-grouping quiz imports it but never calls `register()`, so NEITHER of
>   those shows a "Finish & submit" button. This one does; worth porting.
> * **A delayed `focus()` is a bug in a quiz.** The first build focused the first
>   box 30ms after painting, which pulled the cursor out of a box the student had
>   already clicked and sent their typing into the wrong answer. It now focuses
>   synchronously and never steals focus from a box already in use.
> * types[]: `type1/type2/type3:s/t`, `onepart:s/t` at the model levels, `level:`,
>   `model:on|off`. **No typed answer is ever in the payload** (asserted).
> * **Verified** through Playwright over HTTP with the real shared files: 400
>   papers (composition per level, no runs, exact arithmetic), every level played
>   right through for 10/10 with the answer never on screen early, first-attempt
>   scoring for EACH step, the number band of every question at every position,
>   the confetti firing on a scoring answer and NOT on a late one, the amber
>   "does not score" note, the full save payload, a partial early submit, skipping,
>   and the fit at 1366×768, 1280×800, 1024×768, 1920×1080 and 390 wide.
>   Harness in the session scratch: `qcheck.mjs`.
>
> **NEW (2026-09-21, session — being pushed): STACKED BAR MODEL — RATIO —
> WORKSHEET CREATOR.** `worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html`
> (a new folder), listed under **MA4-RAT-C-01** beside the teaching tool, whose
> "Tools ▾" menu is now ONE live row pointing at it — the two related-tool links
> were removed on teacher request (2026-09-21) — with only Student Quiz greyed.
> Same shell, bands, spice chips, measured A4 pagination and answer key as the
> other creators; **no trilingual layer** (same deliberate omission as the
> multiply/divide-by-ten creator — a clean addition whenever it is wanted).
> * **FIVE SECTIONS, AND THE PICTURE COMES OFF LAST.** **A** share a total ·
>   **B** one share known · **C** the difference known — the tool's three types
>   with the bars drawn — then **D draw the bars yourself** (an empty box and
>   nothing else) and **E use it** (words, no picture). D is the section that
>   matters: a student who can draw the bars owns the model.
> * **THE GIVEN AMOUNT IS BRACKETED ONTO THE PART OF THE MODEL IT MEASURES**, as
>   on screen: a brace around both bars (A), a bracket over the known bar (B), a
>   bracket over the dashed gap boxes (C). Top bar's bracket above it, bottom
>   bar's below, so it never sits between the two bars.
> * **A BOX IS AT LEAST 9mm ACROSS AND AT MOST 13mm**, and a question whose ratio
>   needs more width than its column has is printed across **two or more columns**
>   automatically (`spanFor`) — the alternative is a 9 : 7 ratio drawn at 5mm a
>   box, which nobody can write a number inside. The model is one SVG per
>   question in millimetres, so a box is a known size on paper.
> * **NOTHING ON THE STUDENT HALF IS COLOURED** (these get photocopied) — the two
>   bars are told apart by their labels. The key fills every box in green and
>   gives the reasoning, not just the totals.
> * **Defaults are bare: only the bars.** The one-part line, check line, thinking
>   prompt and answer key all start off.
> * **Two pagination traps, both fixed here:** a section that carries over prints
>   a "continued" chip, and on a long heading that chip is what wraps the heading
>   to a second line — so the packer measures the heading WITH it. And every
>   `.section` carries a bottom margin including the last one on a page, so a new
>   section costs heading + rows + that margin. The "write your own question"
>   filler is removable when it will not fit; the thinking prompt never is (it
>   gets a page of its own).
> * **Verified** through Playwright: 2400 generated questions (simplest form,
>   never 1 : 1, level ranges, every amount exact, the word problem's type
>   matching its sentence), the drawn box counts against the printed ratio, the
>   amount on the model being the one in the question, the key mirroring the
>   worksheet question for question with every answer re-derived, no page over
>   the print budget at three densities × five levels × three option sets, and
>   ratios never wrapping across two lines. Harness in the session scratch:
>   `wscheck.mjs`.
>
> **NEW (2026-09-20, session — being pushed): STACKED BAR MODEL — RATIO,
> RESTYLED.** `interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/index.html`
> (an early tool) rebuilt on the `.mmtTopbar` shell, same URL, under
> **MA4-RAT-C-01**. Self-contained, no Firebase.
> * **THE THREE TYPES MOVED INTO SETTINGS** (teacher request) as radio cards —
>   Share a total / One share is known / The difference is known / Mixed — with
>   a chip beside the mode switch that opens Settings. Demo / Practice / Quiz is
>   a segmented control. Also in Settings: ratio numbers up to 5/8/10, money-only
>   contexts, and toggles for the given amount on the model, the working, the check.
> * **ONE GRID FOR BOTH BARS** so a box in each bar is the same width by
>   construction. **The given amount sits on the part of the model it measures**:
>   a brace over both bars (Type 1), a bracket over the known bar (Type 2), a
>   bracket over the dashed gap boxes (Type 3). Top bar's bracket above, bottom
>   bar's below. On a phone the totals column goes and the Type 1 brace turns
>   into a bracket under the bars.
> * **Stages 0–3 (question, model, one part, answer) and everything is drawn from
>   `S.stage`**; Back is `stage--`. A side card writes the working line by line
>   (parts, parts = amount, 1 part = ÷, then ×, then a check).
> * Ratios are simplest form and never 1 : 1; totals 40–400. Practice: type one
>   part into any glowing box (all mirror), then the answers; "Show me" skips a
>   stuck step. Quiz: 15 questions, first check scores, a wrong answer shows the
>   right one. Old full-screen button dropped (the layout fills the screen).
> * **THE WRITTEN WORKING IS OFF BY DEFAULT** (teacher decision 2026-09-21), like
>   every other optional layer on this site: the plainest board is the one a
>   teacher gets without asking, and with the side card off the bars take the
>   whole width. Settings &rsaquo; Written working brings it back.
> * **THE AMOUNT IN THE QUESTION IS A FULL PALE CHIP, NOT A HIGHLIGHTER STRIPE**
>   (teacher feedback 2026-09-21): a `linear-gradient(transparent 62%, …)` underline
>   covers only the bottom of the text and reads as distracting. It is now the same
>   amber as the label that amount becomes on the model, which is what ties the
>   question to the bracket.
> * **THE NUMBER IN A BOX IS SIZED FROM THE BOX'S MEASURED WIDTH** (`fitBoxText`),
>   not from a breakpoint — a 13-part ratio on a 1024×768 projector clipped its
>   digits otherwise. Short screens (`max-height:800px`) also shrink the bar, the
>   question and the bracket labels, because Type 3's bracket row and Practice's
>   answer row both pushed the controls under the fold at 1024×768.
> * Types 2 and 3 get NO total brace at the answer: with ten boxes the extra
>   column squeezes the bars, and the answer line already states the total.
> * `prefers-reduced-motion` turns every animation off.
> * **TWO ANIMATIONS IN DEMO MODE (teacher design, 2026-09-22).** *Find one
>   part*: the given amount flies out of its label on the model to the middle of
>   the screen, grows to about 64px type (a set SIZE, not a multiple — on a short
>   projector the label starts small), and POPS into one copy of the one-part
>   value per box it is spread over, which scatter into those boxes — so 63
>   visibly becomes nine 7s. *Show the answer*: each bar's values gather (as
>   chips, so they read over the numbers still in the boxes), pop into that bar's
>   share, and the share flies to its pill at the end of the bar — blue, then
>   red, about a second each; the answer line appears last.
>   - **Both are OVERLAYS on a board `render()` has already drawn in its final
>     state**, with only the landing spots hidden (`visibility:hidden`) until
>     something lands. So `abortAnim()` — called by Back, Start again, New
>     question, a mode change and the given-amount toggle — just clears the fly
>     layer and redraws, and the board is simply correct. Every step checks
>     `alive()` against `ANIM_ID` so an aborted run cannot reveal anything later.
>   - `S.busy` locks Next and the keys while it plays. Off entirely under
>     `prefers-reduced-motion`. Practice mode is unchanged (the student types the
>     one part there). The harnesses set `S.noAnim = true`; `anim.mjs` drives the
>     real animations (151 checks: what flies from where, the pop count and
>     value, blue landing before red starts, ~2 s for the answer, clean aborts,
>     keys locked, reduced motion).
> * Verified in Playwright: 9000 generated problems, every stage of every type
>   (box counts, what is filled, answer never early), practice and quiz flows,
>   and no overflow at 390/1024/1280/1366/1920 over 540 questions.
>
> **NEW (2026-09-20, session — being pushed): DOT DETECTIVE.**
> `games/dot-detective.html`, after two printed Japanese dot-grid puzzles,
> renamed and rebuilt (nothing copied). Card in the **Puzzles** group; Games
> 17 -> 18. Self-contained, no Firebase, English only. Two modes on one page:
> * **FIND THE SHAPE** — marked lattice points hide exactly one set that are the
>   corners of the named shape (square, rectangle, rhombus, parallelogram, kite,
>   isosceles right / right-angled / isosceles triangle). **Names are INCLUSIVE,
>   as the syllabus defines them**: a "rectangle" board has no square on it either,
>   and the answer is always a PLAIN one (a rectangle that is not a square).
>   Uniqueness is proved by testing every k-subset of the dots with exact integer
>   vectors (squared lengths, dot and cross products — no floats).
> * **TRAPEZIUM IS FEEDBACK-ONLY, NEVER A TARGET**: almost any handful of dots holds
>   a parallel pair somewhere, so it could never be unique. Triangle targets get
>   fewer dots than quadrilaterals (`TYPE_DOTS`) for the same reason. The type is
>   picked FIRST and kept while retrying — re-picking on failure silently made
>   every board a square or rectangle.
> * **FIND THE TRIANGLE** — exactly one triple of dots has the given area (kept
>   DOUBLED as an integer so halves are exact). Sweet/Mild always have a flat side;
>   Extra Spicy never does, so it needs the box method.
> * **Wrong answers teach**: a wrong set is named ("those four make a rectangle,
>   not a square"; "that triangle's area is 4"), and after a check equal sides get
>   tick marks and right angles get squares. A **box method** button draws the
>   enclosing rectangle, shades and labels the corner triangles, and works the
>   area out. All four are Settings toggles, on by default.
> * **WORKSHEET CREATOR** (🖨 Worksheet): Shape / Triangle / Both, level or Mixed,
>   1–12 puzzles, **2 / 4 / 6 per page as a size control** (grid 78 / 72 / 48 mm),
>   definitions, a working box for area puzzles, answer key (dots ringed, shape
>   shaded; area keys show the box working). Shape types on a sheet are dealt
>   from a shuffled deck so a sheet is not all squares. Same mm/zoom/print
>   approach as Total Trail; harness asserts no overflow at 12@6, 8@4, 5@2, 6@6.
>
> **NEW (2026-09-20, session — being pushed): TOTAL TRAIL.**
> `games/total-trail.html` (briefly built as "Equation Trail", which used the
> order of operations — replaced the same day, teacher decision). After a
> printed "snakes" sheet, renamed and rebuilt. Card in the **Puzzles** group.
> Self-contained, no Firebase, English only.
> * **IT IS A RUNNING TOTAL, NOT ONE LONG SUM — teacher decision 2026-09-20.**
>   The first number starts the total; each sign-and-number changes it straight
>   away, in walking order (5, +3, ×2 → 16). **A trail is NEVER written as a
>   single expression anywhere on screen**, because "5 + 3 × 2 = 16" is false under
>   BODMAS and would plant exactly the misconception the site fights elsewhere.
>   Trails are written as function-machine chains (`5 → +3 → ×2 → 16`), the bar
>   under the board shows ONE number (the running total) plus the single step
>   that made it, and "Your steps" lists each step as its own true equation
>   (`8 × 2 = 16`). The finish squares next to the target are ARROWS, not "=".
>   A note under the board and the rules say outright that as one sum the order
>   of operations would give a different answer. A UI check fails if any text
>   the game writes about a trail contains two operations in a row.
> * **A ÷ that does not go exactly is refused** ("34 ÷ 4 is not a whole number…"),
>   so every running total is a whole number. Negative totals are allowed while
>   playing; generated answers only dip below zero at Extra Spicy.
> * **GENERATION BY EXHAUSTION** (`ET.allTrails`, running total carried through
>   the DFS): a board is kept only if some target is reached by exactly `find`
>   trails, which spell different step chains, differ by at least four squares,
>   and contain no step followed by its own undo (+12 −12, ×6 ÷6). ×/÷ levels use
>   numbers from 2. Levels: Sweet 4x4 + − find 2 · Mild 5x5 + − find 3 · Medium
>   + − × · Spicy all four · Extra Spicy numbers to 12, negatives, find 4.
> * The running total is written in the corner of each number square on the
>   trail. Settings › "Show the running total" (on by default) hides all of it
>   so students keep the total themselves.
> * **WORKSHEET CREATOR, built into the same page** (🖨 Worksheet in the topbar,
>   or the menu card). Level (or Mixed — a Sweet-to-Extra-Spicy ladder), 1–12
>   puzzles, and **puzzles per page 1 / 2 / 4, which is a SIZE control** (board
>   156 / 90 / 60 mm; 2-per-page puts the record lines beside the board). A4 pages
>   in millimetres, boards as SVG, the preview is the real page shrunk with
>   `zoom`, and `@media print` hides everything but the pages. Options: record
>   lines, answer key, the "steps, not one long sum" note, name/date, coloured
>   × ÷. The key draws every trail in its own colour AND dash pattern (readable
>   on a black-and-white copier) and writes each as a step chain, never a sum.
>   Changing the layout re-lays the SAME puzzles; only Generate re-rolls. No two
>   puzzles on a sheet share a target. The layouts are fixed sizes, and the
>   harness asserts no puzzle box, grid or page overflows at 12@4, 5@2 (Mixed),
>   3@1 and 4@4, and that the printed PDF has the expected page count.
>   Options saved in `mmtTotalTrailSheet.v1`.
> * Share link `#t1.n.T.cells`, progress `mmtTotalTrailSave.v1`. Verified: 150
>   generated boards re-counted with an independent evaluator + Playwright UI checks.
>
> **NEW (2026-09-19, session — being pushed): ORDER UP.** `games/order-up.html`,
> a logic puzzle after a printed "put 1–16 in a 4x4 so every row and column hits
> the target" sheet, renamed and rebuilt from scratch (nothing copied). Homepage
> card before Chess; Games 15 -> 16. One self-contained file on the `.mmtTopbar`
> shell, no Firebase, English only (the EN/AR/FA layer is a clean addition).
> * **ENGINE IS DOM-FREE** (the first `<script>`, `var OU`). `evalExact` marks with
>   exact RATIONALS (4 ÷ 8 × 6 is 3), so ANY arrangement that hits every line wins.
>   `evalFriendly` is used only to CHOOSE the intended answer: every ÷ whole and,
>   below Extra Spicy, no running total under zero.
> * **GENERATION IS CONSTRUCTIVE.** A random 1–16 board almost never has eight
>   lines sharing a target, so it picks the target and fills row 0, col 0, row 1,
>   col 1, … choosing ops AND numbers per line from a prefix-indexed list of
>   candidates. Under 1 s at every level.
> * **UNIQUENESS BY COUNTING** (`countSolutions`, same row/col interleave over
>   every hitting tuple). Checked against a brute force over all 9! boards.
>   Numbers are removed from the busiest row+column first, so no puzzle hands over
>   a whole line. The printed sheet's top-right puzzle comes out unique too.
> * **LEVELS:** Sweet 3x3 + − · Mild 3x3 all four · Medium 4x4 + − × (8 given) ·
>   Spicy 4x4 all four (7) · Extra Spicy (5, negatives on the way).
> * **LINE CHECKS DEFAULT TO TICK/CROSS** — students do the arithmetic. Settings
>   offers values + step-by-step working (tap a total), or nothing until the end.
>   No hints (consistent with Sudoku/Chess); "Show answer" ends the puzzle.
> * **MAKE YOUR OWN:** tap circles to change signs; when every line matches,
>   "Turn it into a puzzle" hides numbers while keeping one answer. Or set givens +
>   a target and it checks 0/1/many. Puzzles SHARE AS A LINK (`#v1.n.T.ops.givens`)
>   — nothing online.
> * Progress in `mmtOrderUpSave.v1`, settings in `mmtOrderUpSettings.v1`.
> * **RACE MODE (2–4 players)** at `games/order-up/rooms/{CODE}` on
>   `mmt-firebase-games` — the existing `/games/{gameId}/rooms/{roomCode}` rule
>   covers it, **no rules change**. Same shape as Sudoku's race (create/join,
>   Ready, 3-2-1 gate, board veiled until then, late joiners refused, rematch when
>   all press Play again, leave). Firebase is a DYNAMIC import. The room stores
>   the puzzle as its share code (Firestore cannot hold nested arrays) and never
>   the answer; a win is checked in a transaction by `boardOK`. "Values and
>   working" drops to tick/cross in a race so nobody has a calculator.
>   Verified with a stubbed Firestore across three pages (24 checks).
> * Level icons are ONE emoji each (🍬 🍃 🌶️ 🔥 🌋, as Sudoku) — two emoji wrap
>   inside the 44px icon box and spill into the title.
>
> **NEW (2026-09-19): THE GAMES CATEGORY IS THREE GROUPS.** `index.html` now has
> three `data-resource-group data-cat="game"` sections: **Games related to
> mathematics** (`#games`, topic "Maths games": Battleships, Cartesian Capture,
> Cartesian Connect 4, Closest to 100, Fractional Hex, Greedy Pig, Maths Memory,
> Row & Column Challenge, Taxed by the King), **Games** (`#games-strategy`,
> "Strategy games": Chess, Checkers, Dots and Boxes, Ultimate Tic-Tac-Toe) and
> **Puzzles** (`#games-puzzles`, "Puzzles": Order Up, Shikaku, Sudoku). Every
> card is still `data-type="game"`, so the Games tab and counts are unchanged;
> the topic filter now offers the three groups. A new game goes in one of the
> three and its `group-count` pill is edited by hand.
>
> **NEW (2026-09-19, session — being pushed): CHECKERS.** `games/checkers.html`,
> built on the CHESS shell (same modes, clocks, online room shape, takeback-only
> policy, phone layout, EN/AR/FA) — read the Chess block below; this one lists
> only what differs. Homepage card before Closest to 100; Games 14 -> 15.
> * **ENGLISH DRAUGHTS, EXACTLY** (what Australian schools and clubs play):
>   8x8, dark squares, **Black moves first**; men move and capture forward only;
>   kings one square any diagonal (not flying); **captures compulsory** (any
>   capture, not the longest); a multi-jump must be finished; captured pieces
>   stay on the board until the move ends (cannot be jumped twice); **a man that
>   is crowned ends its move** even if the new king could jump on; no legal move
>   = loss; draws by threefold repetition or 40 moves each with no capture and no
>   man move. Standard square numbers 1-32 (1-4 on Black's back row, top-left
>   with White at the bottom) and standard notation `11-15`, `22x15x8`.
> * **Perft matches the published English-draughts counts to depth 8**
>   (7, 49, 302, 1469, 7361, 36768, 179740, 845931). Incremental Zobrist hash
>   checked against from-scratch after 200 random games.
> * **Result strings follow Chess: `1-0` = WHITE wins** even though Black moves
>   first. The first build had this backwards in `status()` and the self-play
>   harness caught it (every level appeared to lose to the one below).
> * AI: negamax alpha-beta + TT + killers, and a **capture quiescence** (captures
>   are forced, so the search never stops mid-exchange). Eval: men 100 + advance,
>   kings 175, back-row guard, centre, trade-down when ahead, king-to-enemy
>   distance in the endgame. Levels by depth/time/noise; self-play Mild 4/4 v
>   Sweet, Medium 4/4 v Mild, Spicy 4/4 v Medium.
> * **Multi-jumps are entered one landing at a time** (tap, or drag the first hop
>   then tap on); the piece is drawn where it has got to and the next landing
>   squares are ringed. Trying to move a non-capturing piece when a capture exists
>   says "You must capture!" and flashes the pieces that can jump. Crowning shows
>   a gold crown and a message.
> * Pieces are original SVG discs with a gold crown for kings (`DRAUGHT_SVG`).
>   Setting "Show square numbers" (off by default) for writing moves down.
> * **Verified**: perft/hash harness, 37 UI checks (Black first, forced capture
>   + flashing movers, tap and drag multi-jumps, crowning ends the move, win by
>   no pieces, keyboard, resign, draw, clocks with Black's first move untimed,
>   takeback, continue, playing White flips and lets the computer open, rules,
>   square numbers, FA RTL) and 18 online checks with a stubbed Firestore
>   (join, third refused, White can't open, sync, clock charge, forced capture
>   and recapture synced, draw offer/accept, rematch swap, resign). FA name
>   "چکرز" is a transliteration; a fluent speaker may prefer another word.
>
> **NEW (2026-09-19, session — being pushed): CHESS.** `games/chess.html`, one
> self-contained file on the `.mmtTopbar` shell with the shared MMT PHONE LAYOUT
> block (plus Chess's own phone rules inside the fence). Homepage card before
> Closest to 100; Games stat tile and group count 13 -> 14. EN/AR/FA as the other
> games (AR/FA want a fluent proofread). Three modes:
> * **Play the Computer — five levels** (Sweet/Mild/Medium/Spicy/Extra Spicy).
>   Negamax alpha-beta + quiescence, MVV-LVA and killer/history ordering, a
>   transposition table on Zobrist keys, check extensions, piece-square tables.
>   Levels differ by depth, time AND deliberate noise: Sweet (depth 1, big score
>   noise, 35% random moves), Mild (depth 2, noise, 10% random), Medium (depth 3,
>   small noise), Spicy (to depth 5, 1.6 s), Extra Spicy (iterative deepening,
>   3.2 s). Self-play: Mild beat Sweet 4/4, Medium beat Mild 4/4. The engine runs
>   in a **Web Worker built from the page's own `<script id="chessEngineSrc">`**
>   (its textContent is the worker source), so the board never freezes while it
>   thinks; if Worker creation fails it falls back to the main thread. A reply is
>   held to at least 450 ms so the move can be seen.
>   **Takeback only — no hint or best-move button (teacher decision 2026-09-19,
>   consistent with Sudoku).** Takeback undoes back to the player's turn; it is
>   not offered in Pass and Play or Play a Friend. No draw offers vs computer.
> * **Pass and Play** — names for both sides, optional clocks, "Agree a draw",
>   resign, and a setting to turn the board each move (off by default).
> * **Play a Friend** — room code at `games/chess/rooms/{CODE}` on
>   `mmt-firebase-games`, covered by the existing `/games/{gameId}/rooms/{roomCode}`
>   rule: **no rules change, nothing to publish**. The room stores the MOVE LIST
>   (UCI), clocks, result, draw offer and rematch flags; every write is a
>   transaction that REPLAYS the moves through the engine and refuses an illegal
>   or out-of-turn move, and every client rebuilds its board from the list. Third
>   player refused. Rematch swaps colours (`gen` increments). Firebase is a
>   dynamic import, only when Play a Friend is opened.
> * **Clocks** (none, 3+2, 5+0, 10+0, 15+10): White's first move is untimed, then
>   each side runs from the end of the opponent's move, increment after each timed
>   move. Online, remaining time is `times[side] - (now - lastMoveAtMs)`; either
>   client may claim a flag in a transaction that re-checks it. A flag against a
>   side that cannot possibly mate is a draw.
> * **Rules are exact and perft-verified**: castling (not out of/through/into
>   check), en passant, all four promotions, checkmate, stalemate, threefold
>   repetition (Zobrist keys, en passant counted only when capturable), fifty-move
>   rule, insufficient material. Perft matches the published counts for the start
>   position (d4), Kiwipete (d3), and positions 3–6 of the standard set, and the
>   incremental hash equals a from-scratch hash after 200 random games. SAN with
>   disambiguation, `+`/`#`, `=Q`.
> * **Pieces are original SVG artwork drawn for this game** (`PIECE_SVG`), not a
>   copied set and not Unicode glyphs (iOS turns the black pawn into an emoji).
>   One path set per piece, White light-fill/dark-outline, Black dark-fill with
>   light detail lines.
> * **Board UX:** tap-tap or drag (pointer events with capture; ghost follows
>   the finger), legal-move dots and capture rings, last-move and check shading,
>   promotion picker (or "always queen" setting), coordinates, slide animation,
>   flip board, captured pieces with material count, SAN move list, keyboard
>   (arrows + Enter/Space, roving tabindex, aria-labels per square). Computer and
>   Pass-and-Play games are saved to localStorage (`mmtChessSave.v1`) and offered
>   as Continue. Rules modal teaches each piece with its icon, the special moves
>   and every way a game ends.
> * **Layout:** board beside a status/actions/moves column on desktop (fits 1366x768
>   and 1440x900 with no page scroll); below 1080px the side column becomes
>   `display:contents` so status sits above the board and actions/moves below.
>   Phone: full-width board (46px squares at 390px), both player bars and clocks
>   on the first screen, no horizontal overflow, no button under 36px.
> * **Verified**: perft + hash harness (Node), 37 UI checks (castling, en passant,
>   under-promotion, illegal-move message, fool's mate end modal, drag, keyboard,
>   resign, agreed draw, clocks incl. untimed first move/increment/flag, takeback,
>   continue, playing Black flips the board, settings, AR RTL with the board kept
>   LTR) and 23 online checks with a stubbed Firestore across three pages (join,
>   third player refused, turn enforcement, sync, clock charge + increment, draw
>   offer/decline, checkmate result on both boards, rematch colour swap, timeout
>   claim, resign). Harnesses in the session scratch.
>
> **NEW (2026-09-19, session — being pushed): SUDOKU.** A new game at
> `games/sudoku.html`, one self-contained file on the same `.mmtTopbar` shell and
> tokens as Shikaku, with the shared MMT PHONE LAYOUT block (plus Sudoku's own
> phone rules inside the same fence). Homepage card added after Shikaku; the
> Games stat tile and group count went 12 -> 13. Not in `toolLinks.js` — no
> syllabus outcome is about Sudoku. The MMT Screen launcher picks it up from the
> homepage card by itself.
> * **FIVE LEVELS, GRADED BY TECHNIQUE, NOT CLUE COUNT.** Sweet 4x4 (2x2 boxes),
>   Mild 6x6 (2x3 boxes), Medium 9x9 (naked + hidden singles), Spicy 9x9 (needs
>   pointing/claiming or naked/hidden pairs/triples), Extra Spicy 9x9 (needs
>   X-Wing, Swordfish, XY-Wing or XYZ-Wing). The engine's grader solves like a
>   person — always the easiest step that works — and a puzzle's level is the
>   hardest tier it had to use. A Spicy that only needed singles is thrown away.
> * **EVERY PUZZLE IS UNIQUE AND NEEDS NO GUESSING, BY CONSTRUCTION.** Cells come
>   out in 180-degree-symmetric pairs, and a removal is kept only if the grader
>   can STILL finish using the level's tiers. A logical finish implies a unique
>   solution, so there is no separate uniqueness count in the generator (the
>   harness checks it independently anyway). Generated live in the browser:
>   Extra Spicy median ~75 ms, worst seen ~340 ms on a laptop.
> * **NO HINT BUTTON AND NO FILL-NOTES BUTTON — teacher decision 2026-09-19.**
>   The first build had both (a two-press explained hint, and a button that
>   pencilled every candidate in); both were removed so students do the
>   noticing and the note-taking themselves. Do not add them back. The engine
>   still grades by technique, and the "Thinking you may need" panel still
>   names the techniques a level needs — that is information, not a hint.
> * **Player tools:** notes (pencil marks, `N` or Shift+digit, entered by
>   hand), undo (whole-board snapshots, so Restart is undoable too), erase, clash
>   highlighting (always on — it is a rule, not the answer), "show wrong numbers"
>   (a setting, OFF by default, forced off in a race), matching-number highlight,
>   auto-tidy notes, pause (auto on tab hide), timer. Single-player progress is
>   saved to localStorage (`mmtSudokuSave.v1`) and the menu offers Continue.
> * **RACE MODE: 2-4 PLAYERS** at `games/sudoku/rooms/{CODE}` on
>   `mmt-firebase-games`, covered by the existing `/games/{gameId}/rooms/{roomCode}`
>   rule — **no rules change, nothing to publish in the console** (the reference
>   file's audit list was updated). **The room stores the givens only, never the
>   solution**; each client derives it with the solver. The board is blank until
>   the countdown gate so nobody reads the givens early. Late joiners after the
>   start are refused. Progress bars show cells FILLED, not cells correct.
> * **Firebase is a dynamic import, only on opening Race Mode**, so single player
>   works on a network that blocks gstatic.com (Shikaku imports statically and is
>   dead offline).
> * **Verified** through Playwright + Node: 11,477 grader steps across 300
>   generated puzzles, every placement the correct digit and no elimination
>   ever removing the true digit; every level's puzzles unique and at
>   exactly their tier; UI checks (no hint/fill-notes buttons, notes, undo,
>   restart, pause, continue, keyboard, settings, AR/FA RTL with the board kept
>   LTR) and 29 race checks with a stubbed Firestore across three pages
>   (create/join/ready/countdown/veil/progress sync/win/lock/view solution/
>   rematch/leave/late join). Layout checked at 1440x900 and 1366x768 (no page
>   scroll), 1024, 390x780 and 360x740 (sticky number pad, no horizontal
>   overflow, no button under 34px). Harnesses in the session scratch.
> * AR/FA strings want a fluent proofread, as everywhere else.
>
> **NEW (2026-09-18, session 2 — being pushed): THE MULTIPLY/DIVIDE BY 10 FAMILY
> IS COMPLETE.** The teaching tool got a second pass and its two siblings were
> rebuilt on the current shell. All four files (tool, worksheet creator, student
> quiz, class flash cards) are under **MA3-RN-01**.
>
> * **ZEROES ARE DIGITS OF THE NUMBER, AND THEY TRAVEL.** The first build derived
>   a placeholder zero after each hop and popped it into the empty column, drawn
>   grey. Teacher feedback 2026-09-18: a zero that APPEARS is exactly the "just
>   add a zero" misconception the tool exists to kill. So the model is now a TAPE
>   — one digit per place, zeros above and below the number, running off both
>   ends into a three-place buffer — and x10 is a single operation: SHIFT THE
>   WHOLE TAPE. The zero that turns up in the ones when 45 becomes 450 IS the
>   trailing zero from the tenths, it travels there, and it is blue like every
>   other digit of 450. **The harness asserts the element id of the zero in the
>   ones after the hop equals the id of the digit that was in the tenths before
>   it.** Nothing on this board may ever appear in a column it did not travel to.
> * **A digit about to come on screen is revealed BEFORE the hop, at its old
>   position.** Revealing it on landing is the same pop by another name. That
>   ordering — reveal, travel, recolour — is the whole of `hop()`.
> * **Settings › Show trailing zeroes** writes the zeros that are always there
>   after the last digit (45 as 45.0000) in faint grey. Multiply, and one crosses
>   the point into the ones and turns blue; another comes in at the far right.
>   Off by default — it is a reveal a teacher chooses.
> * **The board now runs hundred thousands to TEN THOUSANDTHS** (ten columns).
> * **THE WORKSHEET CREATOR** (`worksheet-creators/stage-3/number/multiply-divide-by-ten.html`)
>   was on the old banner shell with six numbered "levels" and float arithmetic.
>   It is now the current creator shell (bands, spice chips, measured A4
>   pagination, answer key) with a **Sweet/Mild/Medium/Spicy/Mixed** ladder and
>   five sections: **A** the place value grid printed with the number in it and a
>   blank row underneath, **B** multiply, **C** divide, **D** find what is
>   missing, **E** use it. Sections carry their own question counts, and the six
>   powers are a tick list so a sweet paper can still be all x1000.
>   - **THE POINT IS PRINTED IN BOTH ROWS OF EVERY GRID.** Leaving the student to
>     place it in the answer row teaches the opposite of the tool. There is a
>     toggle to remove it, for a teacher deliberately setting that discussion,
>     and it is the only thing in the Options band with a note explaining itself.
>   - **The grid's column span is computed from the question AND the answer**, so
>     540 ÷ 100 prints hundreds through tenths and nothing else.
>   - **Pagination is measured, not estimated**: a row is appended and, if the
>     sheet has overflowed, taken back off to start the next page. Nothing can
>     land under the page footer and a split section says "continued".
>   - **Every word problem is phrased with the given quantity as q and the answer
>     as a, and declares the operation it needs.** The first draft phrased two of
>     them around the answer and printed the given number as the answer on the
>     key — caught by the harness, which re-derives every printed answer.
> * **THE STUDENT QUIZ** moved from `student-flash.html` (a bespoke flash-card
>   page with no sign-in and no saving) to
>   `online-quizzes/stage-3/number/multiply-divide-by-ten.html`, registered as
>   `multiply-divide-by-ten-quiz` writing `tool: "multiply-divide-by-ten-student-quiz"`,
>   masteryTopic `multiply-divide-by-ten`. `student-flash.html` is left in place —
>   it is linked from toolLinks and from the tool's Tools menu as Class Flash Cards'
>   self-paced sibling.
>   - **THE LEVEL IS HOW MUCH OF THE TEACHING TOOL THE STUDENT KEEPS**, the same
>     design as the Perimeter and Division by Grouping quizzes. Sweet gives the
>     board AND plays the move; Mild keeps the board but will not move it; Medium
>     and Spicy take the board away. The numbers climb alongside, but the
>     withdrawal of the model is the real ladder.
>   - **The answer is never on screen before it is marked.** At Sweet the board
>     may be moved — the digits in their new columns are the METHOD, and the
>     student still has to read the number off and write it — but the number
>     sentence keeps its `?`. A check plays all four levels right through and
>     fails if the expected answer appears as a whole token anywhere on the page.
>   - **Only the first attempt scores, but a settled question stays workable** —
>     disabling Check after marking locks a student out of finishing their own
>     thinking, which the harness caught.
>   - Shared sign-in: one `<script src="/portal/shared/quizAuthUI.js">`, an
>     `#mmtAuthSlot`, and a `window.MMTSave()` on finish. No Firebase config in
>     the quiz, and **no typed answer is ever in the payload** — both asserted.
> * **Verified** through Playwright: **77 checks on the tool** (the point at the
>   same pixel after every operation at five viewports, 96 exact shifts, the zero
>   travelling rather than appearing, trailing zeroes crossing and turning blue,
>   the ten columns, three hops for x1000, the board edges, words, keyboard),
>   **48 on the worksheet creator** (2880 generated questions exact and inside
>   their level, every printed answer re-derived, every grid's point in both rows,
>   no sheet overflowing at three sizes and five levels, each section alone, the
>   operation tick list obeyed) and **52 on the quiz** (240 generated papers, what
>   each level hands over, no answer on screen before marking, first-attempt-only
>   scoring, the whole save payload, the point not moving, a phone width).
>   Harnesses live in the session scratch, not the repo: `check.mjs`,
>   `wscheck.mjs`, `qcheck.mjs`.
> * **Deliberately NOT done: the trilingual EN/AR/FA worksheet layer** that the
>   other creators carry. Every one of those notes says the AR/FA strings want a
>   fluent proofread, and adding a third set I cannot check seemed worse than
>   leaving it — it is a clean addition whenever Jeff wants it.
>
> **NEW (2026-09-18, session — being pushed): PLACE VALUE — MULTIPLY AND DIVIDE
> BY 10, REBUILT.** `interactive-tools/stage-3/number/multiply-divide-by-ten/index.html`
> was an early tool on the old back-pill shell. It is now on the shared MMT
> topbar with Settings and Tools menus, same tokens as the other Stage 3 tools,
> and the model underneath was rewritten. Same URL, same three siblings (class
> flash cards, student practice, worksheet creator); filed under **MA3-RN-01** as
> before, which is the right outcome precisely because that outcome is about
> place value AND THE ROLE OF ZERO.
> * **THE DECIMAL POINT IS NOT A DIGIT AND IS NOT IN THE DIGIT LAYER.** It is
>   painted into its own column band — a tinted strip with a vertical line
>   running the full height of the grid and a "POINT STAYS" pin above it — so it
>   is not merely that the point does not move, it is that no code path exists
>   that could move it. That is the whole pedagogy of the tool: the digits change
>   place, the point does not. **The harness asserts the point glyph is at the
>   same pixel after every operation**, across four starting numbers, sixteen
>   operations and five viewports. Do not make the point part of the number.
> * **NOTHING MULTIPLIES A JAVASCRIPT NUMBER.** A number is a list of
>   `{id, d, place}` digits and x10 is `place + 1` on every one of them. So
>   523.146 x 10 is exactly 5231.46, never 5231.459999999 — the old tool did the
>   arithmetic in floats. 78 shifts are re-derived in the harness against
>   string-shifted expectations that owe nothing to floats.
> * **THE DIGITS TRAVEL; THEY ARE NOT RE-RENDERED.** Each digit is one absolutely
>   positioned element in a layer over the columns, animating its `left` between
>   measured column centres. The old tool ran a CSS slide and THEN redrew the
>   grid, so the digits slid and snapped. A digit crossing the point travels
>   further in pixels than the others, because the point column sits between
>   them — the harness checks the landing COLUMN, not a constant pixel step, and
>   that is why.
> * **PLACEHOLDER ZEROS ARE DERIVED, NOT CARRIED.** A zero that is only holding a
>   column open is not one of the digits that travelled, so it never travels: it
>   is recomputed after each hop, pops in when a column is left empty, and fades
>   when it is no longer needed. It is drawn hollow/grey so a class can tell it
>   from a digit that moved. This is the answer to "just add a zero" — 52 x 10
>   shows the 5 and the 2 moving and a zero being WRITTEN IN behind them. An
>   internal zero (the 0 in 5031) IS a digit of the number and does travel.
>   **The old tool printed trailing zeros — 5231.46 displayed as 4 6 0 0 0 0.**
> * **THE GRID IS A FIXED NINE-COLUMN WINDOW**, hundred thousands to thousandths,
>   all on screen at once. The old one was nineteen columns with sideways
>   scrolling and vertical labels, so the digits were tiny and the class had to
>   scroll to follow the movement. A move that would push a digit off either end
>   DISABLES that button rather than erroring afterwards, and a typed number past
>   the window is refused at the input. The scientific-notation fallback is gone
>   (teacher decision 2026-09-18) — it is a different lesson.
> * **x100 AND x1000 ARE PLAYED AS SEPARATE HOPS OF TEN**, with a chip reading
>   "x 10 — hop 2 of 3" (teacher decision 2026-09-18). Multiplying by 1000 IS
>   multiplying by 10 three times and the tool should show that, not slide three
>   columns in one motion. Settings › Speed › "Straight there" turns the
>   animation off entirely, which is also what the harness runs at.
> * **THE BOARD IS MEASURED TO FIT, TWICE.** `fitGrid()` binary-searches the
>   column width against the real page, then binary-searches the box HEIGHT
>   separately, because a projector usually leaves vertical room over and a
>   guessed cap wastes it. Boxes are capped near square — a tall thin box stops
>   reading as a place value column. Verified at 1920x1080, 1366x768, 1280x800,
>   1024x768 and 1512x982 with no page scroll and no digit outside the grid.
> * **The "POINT STAYS" pin has a lane of its own above the labels.** Tucking it
>   into the labels row saves 20px and costs a collision with "ones" and "tenths"
>   as soon as the columns narrow — it did, at 1024.
> * **Verified** through Playwright: 59 checks — the point at the same pixel
>   after every operation and at every viewport, 78 exact shifts with the
>   out-of-range ones correctly disabled, the zero rules (no invented trailing
>   zeros, a leading zero before the point, an internal zero travelling), every
>   digit landing one column along, x1000 announced as three hops, the board
>   edges and the four input refusals, the running expression accumulating and
>   Reset clearing it, all five settings, 40 random numbers all still movable
>   both ways, five viewports, and the arrow keys. Harness is in the session
>   scratch, not the repo: `check.mjs` (it sets Speed and the switches through
>   `dispatchEvent`, since both live inside menus or behind styled toggles).
> * Left arrow multiplies and right arrow divides, because that is the way the
>   digits go.
>
> **NEW (2026-09-18, session — being pushed): GAMES ON A PHONE.** Every game in
> `games/` now has a phone layout, following the one Greedy Pig got on 2026-09-17.
> Each file carries ONE appended block, fenced by
> `/* ==== MMT PHONE LAYOUT (added 2026-09-18) ... */` markers immediately before
> its closing `</style>`, so it is the last thing in the cascade and overrides the
> file's own breakpoints without touching them. **Re-run or re-edit that block
> rather than adding a second one** — everything above the start marker is the
> original stylesheet.
> * **THE SHARED PART IS THE SAME IN ALL ELEVEN FILES** (the `.mmtTopbar` shell is
>   byte-for-byte identical across the games, so it transplants): at
>   `max-width:700px` the header goes `position:relative` (it scrolls away instead
>   of holding the top third of the screen), the brand text hides, logo and title
>   share one row and `.actions` becomes a wrapping flex row of >=38px buttons.
>   That alone took 150-500px off every game. Modals get
>   `max-height:calc(100dvh - 20px);overflow:auto` and their backdrop
>   `align-items:start` — **seven games had a centred modal with no max-height, so
>   a setup panel taller than the phone lost its buttons off the bottom with no
>   way to scroll to them.** Rows & Columns could not be started on a phone at all.
>   Every `<select>`/`<input>` is 16px so iOS does not zoom the page on tap.
> * **THE REAL BREAKAGES WERE ALL min-content, NOT BREAKPOINTS.** A grid item
>   cannot shrink below its min-content, so ONE `white-space:nowrap` pill deep
>   inside a card widens the whole track past the screen. Battleships' placement
>   coach ("Coordinates are written as (x,y)") widened `.layout` to **552px** and
>   cut the grid, the ship list and the Submit button off the right edge — the
>   game was unplayable on a phone. Fraction Hex Path's
>   `@media(max-width:1180px){.goal-frame{min-width:max-content}}` made the frame
>   **620px**; releasing it lets the frame fit and the board scroll inside
>   `.board-wrap` instead (a 5-wide hex board cannot fit 390px at a size the
>   fractions are readable at — that scroll is deliberate). Connect 4's and
>   Ultimate Tic-Tac-Toe's `.settings-menu` is `position:absolute;right:0` against
>   its button, so once the header buttons wrapped the 364px panel hung off the
>   LEFT edge; on a phone it is a `position:fixed` sheet pinned to the bottom.
> * **HEIGHT MATTERED AS MUCH AS WIDTH.** Dots and Boxes' four full-width score
>   cards put the board ~1100px down the page; two-up cards bring it onto the
>   first screen (1165px -> 879px total). Same two-up treatment in Closest to 100,
>   Connect 4 (1543 -> 1051) and Ultimate Tic-Tac-Toe. Taxed by the King's
>   `.card-stage` and `.hero-left` each reserve 340px, which pushed the student's
>   **Bank** button off the bottom — trimmed to 212px/auto, exactly as Greedy Pig's
>   `.dice-stage` was.
> * **Dots and Boxes' line hit areas** are `stroke-width:28` in a 720 viewBox —
>   about 13px once the board is phone sized. Widened to 52 (~26px), still far
>   under half the gap between neighbouring lines, so the wrong line is never hit.
> * **Verified in headless Chromium at 360/390/430 x 780**, landing screen and
>   in-game, by driving each game into play with a stubbed Firebase module (the
>   games are one ES module that statically imports `firebasejs`, so with no
>   network NOTHING wires up and every button is dead — stub
>   `initializeApp`/`getAuth`/`getFirestore` etc. to test offline). No horizontal
>   overflow anywhere, no button under 34px, no input under 16px. Harness is in
>   the session scratch, not the repo.
> * **Greedy Pig was already done and is untouched.** Battleships' tap-a-ship then
>   tap-the-grid placement path already existed (`setupFleetSvg` has a `click`
>   handler as well as HTML5 drag), so touch placement works — HTML5 `dragstart`
>   alone would not have.
>
> **NEW (2026-09-21, session — being pushed): THE SEARCH BOX MOVED UP, AND
> THE RESULTS MOVED IN WITH IT.** Teacher feedback: the homepage search existed
> but was buried three screens down inside the Browse card and read as part of
> the furniture. **The `#browse` section now sits directly under the hero** —
> above "Featured this term", which moved below it — and its card
> (`.browse-shell`) opens with a tinted **`.findbar-head`** (`id="findbar"`,
> which is what the hero's "Search all resources" button scrolls to and focuses)
> holding the search field and a row of **"Try:" chips** (`.find-chip`,
> `data-q`) that fill the box and run the search. The section head above the
> card carries the kicker *Find it fast* and the heading *"Know what you want?
> Search below to find it!"*.
> * **THE SEARCH BOX AND THE RESULTS ARE ONE CARD** (teacher feedback
>   2026-09-21). A separate band above the results card read as disconnected —
>   you typed in one box and the answers appeared in a different one. So the
>   head is the TOP OF the results card, flush to its edges: `.browse-shell` is
>   `padding:0;overflow:hidden`, the head is full-bleed with a bottom border,
>   and every OTHER direct child of the shell is padded in by CSS
>   (`.browse-shell > *:not(.findbar-head)`), which is why nothing there may
>   rely on the shell's own padding.
> * **THE INPUT WAS MOVED, NOT COPIED.** There is still exactly ONE
>   `#resourceSearch`, so there is no second input to keep in sync and every
>   existing handler (`enterSearch`, `applyFilters`, `showHome`, `backBtn`)
>   works untouched. The old `.browse-search` wrapper and its CSS are gone; the
>   `.filter-select:focus` rule that shared its selector was kept.
> * `enterSearch()` still hides the featured strip, which now sits BELOW the
>   browse section, so a search never leaves a gap mid-page.
> * **The MMT Screen launcher is unaffected** — it reads `a.resource-card` and
>   `.nav-links a[href]`, and neither changed.
> * Verified in Playwright at 1440x900, 1366x768 and 390x780 (50 checks): one
>   input, the field and `#resultsArea` inside the same `.browse-shell`, the
>   head flush to the card's edges, results drawn inside the card with padding
>   under the last one, the card above the featured strip, no horizontal
>   overflow, the chips, Reset clearing and bringing the featured strip back,
>   the hero button focusing the box, and category browse still working with the
>   search box on screen.
>
> **NEW (2026-09-17, session — being pushed): ONE-ROW SITE NAV.** The homepage
> banner had grown to 13 links over two rows. It is now ONE row: **Browse ▾** (a
> panel of the eight categories in Teach / Practise / More columns, each with a
> blurb and a live card count), four **feature links** — Resources by Stage,
> Games, Adventure, MMT Screen — that keep their colour only in a round icon chip, and
> one amber **Sign in ▾** holding the Student and Teacher dashboards. **Games**
> was moved out of Browse into the feature links (it opens the Games category, and
> lights up while you are in it). At 1080px and below it all folds into a **Menu** sheet. Click to open, never hover (the
> board is often a touch screen); Escape or a click elsewhere closes.
> * **The SAME nav block (CSS + markup + script) is in `index.html` AND
>   `resources/index.html`** — they are the only two pages with `.site-nav`.
>   Change one, change the other. On Resources by Stage the Browse items link to
>   `/?cat=<cat>#browse`, and the homepage now opens that category on load.
> * **Every non-anchor nav link carries `data-label`.** The MMT Screen launcher
>   reads `.nav-links a[href]` for its "places", and the menu blurbs sit inside
>   the links, so `launcher.js` now uses `a.dataset.label || textContent`. Leave
>   `data-label` off a new link and its title will have the blurb glued on.
>
> **NEW (2026-11-11): RESOURCES BY STAGE — WHOLE-TOPIC QUIZ BANDS + ONE ROW PER INTERACTIVE.**
> `resources/index.html` + a new data file `resources/toolFamilies.js` (loaded as `?v=<md5 8>`; read
> ONLY by this page, not the teacher picker).
> * **Whole-topic quizzes sit OUTSIDE the content statements**: a light-yellow band at the foot of
>   their outcome, "Whole Topic Quiz – <topic>". Names come from `MMT_WHOLE_TOPIC_QUIZZES` (url → topic,
>   all 16 Stage 4); a toolLinks row tagged `"whole topic"` gets the same treatment with its title.
>   They still count in the topic/Show-pill totals and show under Show › Quizzes.
> * **An interactive is ONE row** with a small dropdown button on its right (tinted icons of what is
>   inside + chevron) listing its worksheet creator, quiz(zes), and its own lesson plan / flash cards.
>   `MMT_TOOL_FAMILIES` = tool url → member urls (each must be a row in toolLinks.js — title/kind come
>   from there). Members filed under the SAME content statement as the tool are folded into it
>   (`foldFamilies`); filed somewhere the tool is not, they still show as their own row. Show ›
>   Worksheets/Quizzes lists them on their own (the tool is filtered out). The menu is one shared
>   `position:fixed` `<ul class="fam-menu">` so no card clips it; Esc/outside click/scroll close it.
>   **A new tool with a worksheet or quiz needs a line in toolFamilies.js** (and bump its `?v=`).

> **NEW (2026-10-31): RESOURCES BY STAGE — ORGANISED BY IDEA (content statements).**
> Supersedes the per-outcome type cards below. Inside each outcome the page now lists
> NESA's content statements in syllabus order; each is a collapsible row ("idea") with
> type chips + a count, and opens to the resources filed under it (one row per resource:
> type badge · title · kind/year · ↗). Statements with nothing show greyed "Nothing yet".
> * **`resources/contentStatements.js`** (`window.MMT_CONTENT.statements`, keyed by outcome
>   code → `[{id, text, part?, group?}]`). 241 statements (S3 71 · S4 60 · S5 110), verbatim
>   from NESA's *Record of learning and achievement using syllabus content* docs (Feb 2024).
>   Stage 3: `part` A/B (shown as a tag) and NESA sub-heading as `group`; a Stage 3 focus
>   area's statements are filed under the outcome they serve (Position→GM-01, Length→GM-02 …).
> * **Every resource carries `ideas: [ids]`** — on its row in `toolLinks.js` or
>   `resourcesManifest.js`. No `ideas` (or an unknown id) → listed under "Across the whole
>   outcome" (only the Financial Expectation Spinner under MA5-FIN-C-01, on purpose).
>   **When you add a tool/quiz/worksheet row to toolLinks.js, give it `ideas`.**
> * Cross-listed the ×10 tool, quiz and worksheet under MA3-MR-01 ("Multiply and divide
>   decimals by powers of 10").
> * Deep link `#MA4-INT-C-01/four-operations` opens that idea and flashes it; each open idea
>   has "Copy link to this idea". Search matches statement wording too (an outcome-level hit
>   shows all its statements; otherwise only matching ideas, opened). Open topics/ideas
>   survive a Show-pill or search re-render. `hashchange` is handled.
> * The page loads the three data files as `?v=<md5 8>` — bump them when a data file changes.
> * The teacher task picker reads toolLinks.js/resourcesManifest.js; the extra `ideas`
>   field is ignored there.
>
> **NEW (2026-09-17, session — being pushed): RESOURCES BY STAGE — TYPE CARDS.**
> `resources/index.html` no longer lists an outcome's resources as one flat
> column. Each outcome now shows one CARD PER TYPE, in this order: PDFs &
> slides → Interactive tools → Worksheet creators → Student quizzes → Lesson
> plans → Games & cards (empty cards are skipped). A closed topic shows one
> tinted chip per type with its count, and a second row in the controls bar —
> **Show** — filters the whole stage to one type (topics auto-open).
> * The grouping lives in `GROUPS` / `groupOf()` in `resources/index.html`. Files
>   from the manifest → `files`; tool links → by `kind` via `KIND_VARIANT`
>   (flip/flash cards fold into `game`); a manifest `type:"link"` with no kind
>   is placed by its URL folder (`/interactive-tools/` → tool, etc.).
> * `"Worksheet creator"` is now mapped (it used to fall back to the globe).
> * No data files changed — `resourcesManifest.js` and `toolLinks.js` are as before.
>
> **NEW (2026-09-08, session — being pushed): CIRCUMFERENCE OF A CIRCLE.** A
> Stage 4 teaching tool at
> `interactive-tools/stage-4/measurement-space/circumference-of-a-circle/index.html`,
> filed under **MA4-LEN-C-01**. Self-contained inline CSS/JS, same shell and
> tokens as the other Stage 4 measurement tools. Sixteen steps: three diameters
> wound onto the rim one at a time, then the whole circle **rolled out** along
> the number line, then **ten ×10 zooms** onto the end of the circumference,
> then the name. No Firebase, no registry entry, no worksheet creator and no
> student quiz yet — its "Tools ▾" menu is one live row (Perimeter of Plane
> Shapes, which now links back) plus two greyed ones.
>
> * **ONE DIAMETER OF STRING COVERS EXACTLY 2 RADIANS**, because arc = rθ and
>   the diameter is 2r. That single fact is the whole tool: three diameters
>   cover 6 radians, a full turn is 2π ≈ 6.283, so the gap is 2π − 6 radians =
>   **π − 3 = 0.1416 of a diameter**. Every number on screen is derived from it;
>   nothing is a magic constant.
> * **THE NUMBER LINE IS DRAWN AT THE CIRCLE'S OWN SCALE.** One unit on the line
>   is exactly the drawn diameter (`LU = 2R`), so the line is not a record of the
>   count — it IS the circumference unrolled, which is also what makes the
>   roll-out possible: one turn of a wheel of radius R covers 2πR and the line's
>   unit is 2R, so the wheel comes to rest at exactly π. Everything else is
>   forced by that: the line has to reach past 3.14 diameters inside `LW`, so
>   **R can never exceed LW/7**. That is why the viewBox is 1400 wide (a
>   1000-wide one capped R at 135 and wasted a third of the board).
> * **THE WHOLE CIRCLE ROLLS OUT ALONG THE LINE** at step 4 — it does not lift
>   the gap off on its own, which was the first build and never showed where the
>   end point came from. The wheel is the same rim rotated: at progress q the
>   material at angle 2πq is the part touching the line, so `rotate(180 − 360q)`
>   and a travel of `q·π·LU` are two descriptions of ONE motion. A check asserts
>   they agree — that is the no-slipping condition, and it is the whole reason
>   one turn lands on the answer. The band never un-lays what the three
>   diameters already laid (`max(3, q·π)`), and the static circle dims to 0.10
>   behind the rolling one.
> * **EVERY ZOOMED WINDOW IS CENTRED ON THE ANSWER.** Window k is
>   [π − 10⁻ᵏ/2, π + 10⁻ᵏ/2], ten subdivisions wide, so the end of the
>   circumference NEVER MOVES: each press is a pure ×10 scale about a fixed
>   point and the marks simply spread apart and multiply. Round-edged windows
>   (3.1–3.2, then 3.14–3.15, …) were the first build and put the answer at 42%,
>   then 16%, then 59% of the width — the thing being looked at hopped across
>   the board on every press, which is exactly what a class cannot follow. The
>   two marks the answer falls between straddle the middle, in purple, with four
>   more either side.
> * **THE WINDOW CARRIES ITS WIDTH.** At the tenth zoom the window is 10⁻¹⁰
>   wide, and `hi - lo` on two numbers near 3.14 throws away most of the
>   precision the tick positions need. `win(k)` returns `w` and `xOf` uses it.
> * **TEN ZOOMS, THEN A WAY BACK OUT.** The ladder reaches eleven decimal places
>   (3.14159265358 … 359). On the last one, zooming in is greyed out and a
>   **Zoom all the way out** button appears: two seconds back to the whole
>   picture, landing on the naming step, so the last thing the class sees is
>   three diameters and a bit with the bit finally named. `zoomLevel()` returns
>   0 at `S_NAME`; anything indexing zoom levels must call it rather than
>   computing `step - S_ZOOM0`.
> * **THE WRAP IS A REAL WINDING MAP, IN TWO BEATS.** *Lift* moves the straight
>   diameter to where the wrap begins; *roll* winds it on, with the wound part
>   tight against the rim and the rest still LOOSE on radius R+18. Length is
>   preserved at every frame. The first build ran the loose end off along the
>   **tangent**, which is the truer picture but throws a 376px straight tail off
>   the bottom of the board on the second diameter, straight across the number
>   line.
> * **THE SUB-TICKS FLANK THE BAND, THEY DO NOT CROSS IT.** Crossing puts a grey
>   rule straight through the numeral written inside the band; drawing them
>   *under* the band hides the very tenth mark the gap is being read against.
>   Order is band → ticks → numerals.
> * **THE BAND IS DRAWN THE SAME WAY AT EVERY ZOOM LEVEL**, clamped to the board
>   rather than switched for a narrow window. Switching drawing styles part way
>   through a zoom makes the bar visibly jump colour mid-flight.
> * **"NEW CIRCLE" CHANGES THE MEASUREMENT, NOT THE DRAWING** (5, 8, 12, 20 cm).
>   The picture is byte-identical whichever circle is chosen — a check asserts
>   it — because that IS the argument for π being a constant. With **Show the
>   measurements** on (off by default) the same circle also gives
>   C = 25.13 cm and C ÷ d = 3.14, the arithmetic route to the same number.
> * **TEST A NUMBER** (button, or `T`) is the second half of the tool. The class
>   calls out a number, it is wound on, and the verdict says which side it falls
>   and by how much: 5 goes 1.59 times around, 3.1 falls short by 0.0416 of a
>   diameter, 3.14 by 0.00159, 3.142 runs past by 0.000407. Tries accumulate as
>   chips and the tool states the bracket they have squeezed — the same
>   nested-interval hunt as the zoom ladder, done by the class instead of by the
>   tool. One time around is **π diameters, not 2π**.
> * **THE MAGNIFIER IS A CAMERA ON THE CIRCLE ITSELF, NOT A PANEL.** There is no
>   inset lens (that was the first build). The circle is drawn from its own
>   equation at magnification m about the start mark, so m = 1 is the ordinary
>   circle and every larger m is the same circle seen closer — the rim visibly
>   STRAIGHTENS as you go in, which is the thing worth seeing. Two-second zoom,
>   magnification chosen so the miss is ~520px wide, **Closer still ×10** beyond
>   that (capped ×1,000,000), and a corner thumbnail showing which sliver of rim
>   is on screen. A number that misses by more than a diameter cannot be zoomed
>   into — the button greys and the tool says why — because at 5 or 10 diameters
>   the overshoot is already bigger than the circle; 4 zooms only ×1.6, which is
>   right, since there you are meant to see a curve with an overlapped stretch.
> * **THE ANSWER IS NEVER ON THE BOARD EARLY.** 3.14 appears nowhere before the
>   first zoom step, 3.1 nowhere before the roll-out lands, and π is named only
>   at the last step. Checks assert all three at every one of the sixteen steps.
> * **Verified** through Playwright: 361 checks — the wrapping map keeping its
>   length and landing at exactly 2 radians, the gap being π − 3 diameters, one
>   turn of the wheel being π units of the line, the ten windows nesting and
>   each centred on the answer with the end marker at the same pixel every time
>   and the digits building to 3.14159265358, no early answer at any step, the
>   three unit bands each exactly one drawn diameter wide and the gap piece
>   exactly π − 3 of one, the roll-out sampled mid-flight with turn and travel
>   agreeing to 1.5px and the band never shrinking, the zoom-out button
>   appearing only at the last zoom and taking two seconds, Back returning to an
>   identical picture, all four circles drawing the same board, every display
>   toggle, predict-first, all six test numbers with the miss to three
>   significant figures, the tries bracket, the camera zoom at four numbers
>   (magnification, stated size, the rim measurably flattening, ×10 closer,
>   zooming back out) and the two it refuses, the five input refusals, a real
>   click-through with the animation on, and the fit at 1366×768, 1280×800,
>   1024×768 and 1920×1080 including the zoomed test view. Harnesses live in the
>   session scratch, not the repo: `check.mjs`, `shots.mjs`.

> **NEW (2026-09-07, session — being pushed): HALVE AND HALVE AGAIN.** A Stage 3
> teaching tool at
> `interactive-tools/stage-3/number/halve-and-halve-again/index.html`,
> cross-listed under **MA3-MR-01** and **MA3-MR-02**. Self-contained inline
> CSS/JS, same shell and tokens as the other Stage 3 number tools. A bar holding
> the whole number is cut in half, and in half again, until the number of equal
> parts IS the divisor. Built from Jeff's own sketch. Only ÷ 2, ÷ 4 and ÷ 8
> exist, because those are the only divisors repeated halving reaches. No
> Firebase, no registry entry, no worksheet creator and no student quiz yet —
> its "Tools ▾" menu points at the two other Stage 3 division tools (both of
> which now link back to it) with both siblings greyed out.
>
> * **EVERYTHING ON SCREEN IS DERIVED FROM `S.step`.** `partsAt(k)`,
>   `valueAt(k)`, the ladder rows, the dots and the prompt are all folds over
>   that one number, so Back is literally `S.step--` and a repaint, and no two
>   displays can disagree. Never cache a part value or a row.
> * **THE ANSWER IS WHAT ONE PART IS WORTH.** The last press does not consume a
>   part — a COPY of the leftmost one flies out and lands opposite the equals
>   sign while the bar keeps all its parts, and the part it came from turns
>   green. Taking one away would be a different question. A check asserts the
>   bar still holds every part afterwards.
> * **THE NUMBER SENTENCE STAYS OPEN UNTIL THAT LAST BEAT.** The BAR may already
>   show what one part is worth — that is the METHOD, and hiding it would leave
>   nothing to read — but `#sAnswer` is `?` until the copy-out, and a check
>   plays every question right through and FAILS if the answer appears early.
> * **THE SPLIT IS SWELL → POP → FALL, AND ALL THREE BEATS MATTER.** The amount
>   swells first, so the class is looking at the number about to be shared, not
>   at the box. Then it pops. Then the two children start life covering exactly
>   the box their parent filled and slide apart into their own halves —
>   starting them anywhere else shows two numbers ARRIVING rather than one being
>   CUT. That is the whole animation and it is what makes halving visible.
> * **THE HALVING LADDER IS THE WRITTEN RECORD**, revealed a row per split:
>   `96 ÷ 2 = 48`, `48 ÷ 2 = 24`, then "Halved twice" and the total. It is the
>   same job the partial-quotient column does in Division by Grouping — the
>   picture and the written method side by side.
> * **THE CHECK IS DOUBLING BACK UP THE SAME LADDER** — `4 × 24 = 96`, with
>   "Double it back: 24 → 48 → 96". Doubling is the inverse of the thing just
>   done, so the check is READ OFF the picture rather than worked out again.
>   That is also why the tool is cross-listed under MA3-MR-02.
> * **"WHY IT WORKS" IS OFF BY DEFAULT** (teacher decision 2026-09-07):
>   "÷ 4 is ÷ 2 then ÷ 2, because 2 × 2 = 4". The plainest board is the one a
>   teacher gets without asking; the equivalence is a reveal they choose.
> * **"KEEP EACH STAGE ON SCREEN" TURNS IT INTO A HALVING WALL** (off by
>   default): every completed stage stays above the live bar, muted and half
>   height, with a row label naming it. All the bars share one fixed 62px label
>   gutter so they start and end at the same x — a wall only reads as halving if
>   the wholes line up. With one bar the gutter is REMOVED (`.barStack.solo`),
>   because the label just repeats the chip and costs the bar 62px.
> * **HOW TALL THE BAR CAN BE IS A QUESTION ABOUT HEIGHT, AND IT IS MEASURED.**
>   `fitBar()` binary-searches `--barH` against the real page: grow until the
>   control card would drop below the fold, then step back. A guessed clamp left
>   a third of a 1366×768 screen empty on a one-bar question. It is ALSO capped
>   by width — `(barWidth / divisor) × 1.7` — because eight parts of a 1024-wide
>   board are 83px across and a full-height bar turns them into tall columns,
>   which stops reading as a bar. The cap uses the FINAL divisor, not the
>   current part count, so the bar does not change height between steps.
> * **THE BAR IS SIZED BEFORE ANYTHING IS DRAWN IN IT**, because the height is
>   what sets the size of the numerals inside each part (`numSize`).
> * **SLOTS ARE COMPUTED IN REAL PIXELS**, not percent, for the same reason.
> * **THE QUESTION IS READ BEFORE THE BOARD EXISTS**, same as the bubbles tool:
>   an intro veil carrying the sentence alone, and `dismissIntro()` FLIPs that
>   SAME element down onto the card. `buildBar()` runs again after it lands,
>   because the board was sized while the veil was over it.
> * **EVERY DIVIDEND IS A MULTIPLE OF ITS DIVISOR**, so every halving on the way
>   down is a whole number and no part is ever a fraction. Quotients are at
>   least 3 — 8 ÷ 4 is a picture of nothing. "Type your own" refuses a number
>   that will not halve all the way down and says which multiple to try.
> * **Verified** through Playwright: 482 checks — 4800 generated questions over
>   every divisor mode and number range (exactness, digit range, quotient floor,
>   no repeat, mixed really dealing all three), ten questions played right
>   through with the part count doubling, every part carrying the halved value,
>   the parts equal and filling the bar, the ladder and the dots re-derived, the
>   answer never on the card early, the check block only at the end and saying
>   the inverse, Back returning exactly to the whole bar, the chip and the part
>   names, all three "why it works" texts, the wall's rows lining up, the
>   typed-question refusals, the swell/pop/fall sampled mid-animation, the
>   copy-out duplicating rather than consuming, and the fit at 1366×768,
>   1280×800, 1024×768, 1920×1080 and 820×1180 with no number spilling its part
>   and no part becoming a tall column. Harnesses live in the session scratch,
>   not the repo: `check.mjs`, `shots.mjs`.
>
> **NEW (2026-09-05, session — being pushed): DIVISION BY GROUPING — STUDENT
> QUIZ.** `online-quizzes/stage-3/number/division-grouping.html`, the third page
> of the family. Registered in `portal/shared/mmtToolRegistry.js` as
> `division-grouping-quiz`, writing `tool: "division-grouping-student-quiz"`, so
> a teacher can set it from the dashboard. The tool's "Tools ▾" menu is now two
> live rows and nothing greyed.
>
> * **THE ENGINE IS THE TEACHING TOOL'S, COPIED.** The packing, the
>   fly-and-duplicate round, the derived totals and the overshoot bounce are the
>   tool's, so a bubble does the same thing in the quiz as it did on the board.
>   Fix one and port it to the other.
> * **THE LEVEL IS HOW MUCH OF THE TOOL THE STUDENT KEEPS**, the same design as
>   the Perimeter quiz. **Sweet** hands over the whole thing — bubbles, running
>   total, partial-quotient table, quick numbers. **Mild** drops the table.
>   **Medium** drops the running total AND the quick numbers, so the student has
>   to keep track of how much they have shared. **Spicy** takes the bubbles away
>   entirely. The numbers climb alongside, but the withdrawal of the model is the
>   real ladder.
> * **THE TOOL MUST NOT ANSWER THE QUESTION OUT LOUD.** The teaching tool
>   announces "Each group has 14" when the sharing completes and prints the
>   answer in the sentence; here `paintSentence` keeps the `?` until the question
>   is marked, the completion prompt asks the student to write it instead, and
>   the check sentence and ladder total are gone. A check plays every level right
>   through and FAILS if the sentence ever shows the answer before marking. The
>   bubbles themselves still show what is in a group — that is the METHOD, not a
>   spoiler, and taking it away would leave nothing to use.
> * **"HOW MANY LEFT?" IS A PICTURE TO BE READ, NOT DRIVEN.** One round is
>   already in the bubbles and the question is what is still to share, so the
>   sharing controls are hidden AND the running total is withheld — it would
>   simply be the answer.
> * **FIVE KINDS, WITH SUBTOTALS.** share it out / how many left / with a
>   remainder / missing factor (`6 × ? = 84`) / use it. `types[]` carries one
>   `kind:x/y` flag per kind plus the level, so the dashboard can see WHICH part
>   went wrong. The missing-factor kind is why the quiz is cross-listed under
>   MA3-MR-02 as well.
> * **ONLY THE REMAINDER KIND HAS REMAINDERS**, and it is Spicy only. A
>   remainder question shows a second box and both numbers must be right.
> * **ORDERING IS DONE IN ONE PASS, NOT DURING GENERATION.** Two things want
>   spreading out — the KIND, so a level is not four blocks of the same question,
>   and the NUMBER OF GROUPS, because ÷5 twice running is one question asked
>   twice. Generating in a good order does not survive the interleave that
>   follows it; a hill-climbing repair afterwards gets stuck. Both are done
>   greedily in one pass: take the question that breaks a divisor run first, a
>   kind run second, and otherwise whichever number of groups is commonest in
>   what is left, which is what stops a divisor being stranded at the end.
> * **ONLY THE FIRST ATTEMPT SCORES.** A wrong answer goes red and stays
>   editable so the student finishes the thinking; the dashboard number means
>   what it says. Pressing Next on an unanswered question settles it and reveals.
> * **THE LOGIN AND THE SAVE ARE THE SHARED ONES.** One
>   `<script src="/portal/shared/quizAuthUI.js">` before `</body>` and a
>   `window.MMTSave()` call on finish — no Firebase config, no keys and no
>   sign-in markup inlined in the quiz, and a check asserts that. `earlySubmit.js`
>   is imported for the "Finish & submit" button, and the payload carries
>   `MMTSubmit.fields()`. **No typed answer is ever in the payload**, which a
>   check also asserts.
> * **Verified** through Playwright: 86 checks — the shared auth plumbing and no
>   inlined Firebase, the level ladder withdrawing one layer at a time, 240
>   generated papers (identity, ranges, kinds, no repeats, no divisor run), every
>   level played right through for full marks with the answer never on screen
>   early, a right answer on the second go scoring nothing, the tool sharing 84
>   into six groups and the overshoot still bouncing back, exactly what each level
>   hands over, the "how many left?" picture and its withheld total, remainders
>   needing both boxes, the whole save payload, and the fit at 1366×768, 1280×800,
>   1024×768 and 820×1180. Harnesses live in the session scratch, not the repo:
>   `qcheck.mjs`, `qshots.mjs`.

> **NEW (2026-09-05, session — being pushed): DIVISION BY GROUPING — WORKSHEET
> CREATOR.** `worksheet-creators/stage-3/number/division-grouping.html`, the
> printable sibling of the teaching tool and cross-listed under the same two
> outcomes (**MA3-MR-01**, **MA3-MR-02**). Same shell, A4 machinery and
> trilingual EN/AR/FA convention as the other creators; the tool's "Tools ▾"
> menu is now a live row pointing at it, with only Student Quiz still greyed.
>
> * **THE BUBBLES ARE PRINTED, AND THAT IS THE POINT.** A student shares out a
>   chunk at a time on paper exactly as the class did on the board. **Draw the
>   bubbles** is a toggle, because the same paper is wanted again once a class
>   no longer needs the picture — with it off, every question becomes the table
>   plus a ruled working box.
> * **FOUR SECTIONS, AND THE PICTURE COMES OFF LAST** (teacher feedback
>   2026-09-05). **A Share it out** — bubbles drawn, the student's own chunks.
>   **B Some left over.** **C Draw your own bubbles** — an empty box and nothing
>   else; a student who can draw the groups themselves owns the model, and one
>   who cannot has only been filling in someone else's. **THE BOX GROWS TO FILL
>   ITS CARD** (teacher feedback 2026-09-05) — cards in a grid row are as tall as
>   the tallest, so a fixed height gave the ÷3 question visibly less room to draw
>   in than the ÷5 beside it, and for a task that is entirely about drawing the
>   space IS the question. Its MINIMUM still comes from how the tool would have
>   packed them, so a ÷9 is never given less than three rows' worth, and the
>   `.qFill` spacer is left off a draw card or the two would fight. **D Use it.**
>   The paper opens on 4, 4, 2 and 2 questions.
>   A "Finish the sharing" section that pre-filled the first round WAS built and
>   was REMOVED: reading a worked round and then continuing it is more to hold
>   in your head at once, not less. A "just the table" section went with it —
>   the table is now an option on every question instead of a section of its own.
> * **THE DEFAULTS ARE BARE: ONLY THE BUBBLES** (teacher decision 2026-09-05).
>   The table, the check sentence, the fewer-rounds prompt and the answer key
>   all start OFF, so the plainest paper is the one a teacher gets without
>   asking and each extra is a deliberate choice.
> * **WHATEVER A PAGE LEAVES IS A QUESTION OF THE STUDENT'S OWN** — "Design your
>   own question", with a sentence to fill in and ruled room. A "Working" box was
>   there first and says nothing; writing your own division question is the same
>   skill read backwards.
> * **ONLY THE REMAINDER SECTION HAS REMAINDERS.** Sprinkling them through the
>   spicy questions in other sections was tried and it contradicts the section's
>   own heading — "share it out" with an r-box on the end is a different question.
> * **THE KEY'S CHUNKING IS PLACE VALUE, BIGGEST FIRST** — 43 is 40 then 3, not
>   20 + 20 + 3. `chunksOf()` is checked over every quotient to 600: the parts
>   sum to the quotient, each is a single digit times a power of ten, and they
>   descend. That is what makes the ladder the bridge to short division rather
>   than just a tidy record.
> * **NOT THE SAME NUMBER OF GROUPS TWICE RUNNING.** Three ÷2 questions in a row
>   is not a ladder, it is one question asked three times.
> * **EVERY QUESTION ENDS WITH THE INVERSE** — `6 × ___ = 84` — so an answer can
>   be tested rather than believed, and division and multiplication are written
>   side by side. That is why the paper is cross-listed under MA3-MR-02.
> * **A BUBBLE IS 27mm ACROSS, AND THE SAME SIZE ON EVERY QUESTION** (teacher
>   feedback 2026-09-05: young hands write large numbers and must not run out of
>   room). The SVG is capped at `per × 27mm` — capping it is also what stops a
>   ÷4 question printing circles twice the size of a ÷6 one, which reads as
>   though the groups were different. Seven or more groups spans TWO columns, or
>   there is no room to write in them.
> * **THE CHECK LINE IS PINNED TO THE BOTTOM OF ITS CARD** (`.qFill` grows).
>   Cards in a grid row are as tall as the tallest, so without it a short
>   question printed a hole in its middle instead of writing room.
> * **PAGES ARE FILLED, NOT BALANCED.** Spreading rows evenly across the pages
>   was tried and is worse on paper: it leaves a visible gap on EVERY page
>   rather than one at the end. Rows are measured for real (a `.qGrid` sits
>   flush against the next, so a row costs exactly its own height — a guessed
>   gap is what made the packer break a page early), and whatever a page leaves
>   becomes a ruled **Working** box, or on the last page the **fewer-rounds
>   prompt**. Both boxes are capped, and a post-render pass measures the real
>   page and takes any overshoot back off the filler, so the filler can never be
>   what pushes a card past the print budget. The packing is done against
>   **281mm**, not the 297mm the preview shows, because print margins take the
>   difference.
> * **THE PROMPT IS NEVER SILENTLY DROPPED.** If the last page cannot hold it,
>   it gets a page of its own rather than vanishing.
> * **THE WORD PROBLEMS ARE ALL SHARING QUESTIONS**, never "how many groups of
>   6?" — that is a different picture and the bubbles do not model it. A check
>   asserts every one of them asks how many in EACH group.
> * **AR/FA WANT A FLUENT PROOFREAD**, as in the other creators.
> * **Verified** through Playwright: 106 checks — the bare defaults and the 4/4/2/2
>   counts and what Reset returns to, every drawing space in a row being the same
>   size and reaching the bottom of its card, the draw-your-own space growing with the number of groups
>   and drawing nothing for the student, every printed bubble measured between
>   15mm and 25mm, a leftover box in the remainder section and nowhere else, no
>   section asking the same number of groups twice running, no question ever
>   printed as a bare sentence with nowhere to work, every quotient to 600 chunked
>   and re-derived, 2500 generated questions satisfying d × q + r = dividend
>   with their chunks summing to q and each section's own rules, the divisor
>   tick-list obeyed, the key mirroring the worksheet question for question and
>   every answer re-derived from its own question, nothing falling off a page at
>   three densities and with the bubbles off, no page that could have held
>   another question, each section alone, a 58-question paper, both refusals,
>   all three languages with the numerals staying Western, and the word problems
>   being sharing questions. Harnesses live in the session scratch, not the
>   repo: `wscheck.mjs`, `wsshots.mjs`.

> **NEW (2026-09-05, session — being pushed): DIVISION BY GROUPING — BUBBLES.**
> A Stage 3 teaching tool at
> `interactive-tools/stage-3/number/division-grouping-bubbles/index.html`,
> cross-listed under **MA3-MR-01** and **MA3-MR-02**. Self-contained inline
> CSS/JS, same shell and tokens as the Stage 4/5 tools. The teacher types how
> many go in EACH group; the number flies to the first bubble and then copies
> itself into every other one while a running tally counts up. No Firebase, no
> registry entry, no worksheet creator and no student quiz yet — its "Tools ▾"
> menu points at the two other Stage 3 number tools and Factor Circles, with
> both siblings greyed out.
>
> * **THE BUBBLE SIZE IS THE ANSWER, WHICH MAKES THIS SHARING, NOT MEASURING.**
>   `84 ÷ 6` is drawn as SIX bubbles and the question is how many go in each —
>   the partitive reading. The quotitive one ("how many groups of 6?") is a
>   different picture and is deliberately not what this tool shows; if it is
>   ever wanted it needs a second mode, not a relabelled arena.
> * **THE DUPLICATION IS WHAT ENFORCES EQUALITY.** A teacher cannot put a
>   different amount in a different bubble, because one entry fans out to all of
>   them. Equal groups are a property of the mechanic, not a rule anyone has to
>   remember, and that is why there is no per-bubble editing.
> * **THE TALLY COUNTS AS EACH COPY LANDS, NOT ONCE AT THE END** — 10, 20, 30,
>   40, 50, 60 for a round of 10 into six groups. That IS skip counting, and it
>   is the whole reason the copies are staggered rather than fired together.
>   Anything that batches the landings destroys it.
> * **THE GROUPS ARE AN ARRAY, NOT A STRIP** (teacher feedback 2026-09-05).
>   `GRID` maps the divisor to a shape — 6 is 3 × 2, 4 is 2 × 2 — and 2, 3 and 5
>   stay in one row because they have no second factor worth drawing. The width
>   a strip of six was wasting goes into the bubbles instead.
> * **HOW BIG A BUBBLE CAN BE IS A QUESTION ABOUT HEIGHT, AND IT IS MEASURED.**
>   `fitArena()` binary-searches `--bubMax` against the real page: grow until the
>   entry bar would drop below the fold, then step back. A guessed `vh` cap left
>   39px of a 1366×768 screen unused and overflowed a shorter one; the measured
>   fit gives 155px bubbles at 1366×768 and the full 186px at 1080p, from the
>   same code. It re-fits on a rebuild and on a debounced resize, and is a no-op
>   when nothing that matters has changed.
> * **THE QUESTION IS READ BEFORE THE BOARD EXISTS** (teacher decision
>   2026-09-05). Every new question opens on a veil carrying the sentence alone
>   and a **Next** button. Pressing Next does NOT swap one sentence for another:
>   `dismissIntro()` FLIPs the SAME element down onto the card (measure both
>   rects, translate + scale, fade the backdrop out from under it), so the thing
>   the class just read is the thing the bubbles are about. The veil sits at
>   `z-index:30`, UNDER the topbar, and `showIntro()` closes any open menu —
>   the Settings menu is at 120 and would otherwise sit on top of it. Settings
>   toggle: **Read the question first**, on by default.
> * **THE CARD HOLDS THE SENTENCE AND NOTHING ELSE** (teacher feedback
>   2026-09-05). The "84 shared equally into 6 groups" line is gone — the prompt
>   bar, the `6 equal groups` chip and the entry's "Put in **each** group" all
>   carry the partitive reading already. The outcome tag and the dice button are
>   taken out of the flow, and `fitEqCard()` pads the card by their width on BOTH
>   sides so the sentence's centre and the card's centre are the same point
>   whatever the numbers do. Below 1180px the dice button drops its words rather
>   than let a three-digit sentence collide with it; if it still cannot fit, the
>   card stacks.
> * **THE STRATEGY IS PARTIAL QUOTIENTS.** Rounds accumulate, so 10 then 4 into
>   six groups reaches 84 and the ladder records `6 × 10 = 60`, `6 × 4 = 24`,
>   then `10 + 4 = 14 in each group`. That column IS the bridge to short and
>   long division: the chunks a student chooses are the digits they will later
>   write above the bracket. Do not "help" by suggesting the efficient chunk —
>   the rounds counter is there so a class can be asked whether it could have
>   been done in fewer.
> * **THE GROUPS PACK LIKE STACKED PIPES, AND THE DIVISOR GOES TO TEN** (teacher
>   feedback 2026-09-05). `PACK` maps the divisor to rows — 5 is 3 over 2, 7 is
>   4 over 3, 9 is 3+3+3, 10 is 5+5 — and every row is CENTRED, so a short row
>   sits in the gaps of the row above. Rows are equal wherever the number allows
>   it (4, 6, 8, 9, 10), because equal rows are what "equal groups" should look
>   like. 2, 3 and 5 across in one row have no second factor worth drawing.
> * **"TYPE YOUR OWN" IS TYPED ON THE LOAD SCREEN** (teacher feedback
>   2026-09-05): the intro's sentence becomes an input plus a row of 2–10 chips,
>   and the numbers the teacher types are what flies onto the card — there is no
>   second copy of the question anywhere to disagree with it. The Settings
>   inputs that used to do this are GONE; they closed the menu the moment the
>   level changed and could not be reached. Choosing that level forces the intro
>   on and disables its toggle, or there would be nowhere to type.
> * **AN OVERSHOOT FLIES OUT AND BOUNCES BACK.** Teacher decision 2026-09-05:
>   blocking the entry before it moves hides the very thing worth seeing. The
>   copies fly, the tally goes red AT THE GROUP THAT TIPS IT OVER (so a class can
>   see 4 groups of 20 was fine and the fifth was not), then everything flies
>   home and NOTHING is kept. `S.rounds.pop()` is the entire undo, because…
> * **EVERY DISPLAY IS DERIVED FROM `S.rounds`.** `bubbleValue(i)`, `usedTotal()`,
>   `eachTotal()` and `remaining()` are all folds over that one array, and a
>   round carries `landed` = how many groups have received it so far. So a
>   half-finished flight, an undo and a bounced overshoot are the same operation
>   and cannot disagree with each other. Never cache a total.
> * **A MID-OVERSHOOT TALLY NEVER SHOWS A NEGATIVE.** "Still to share − 36" is
>   not a number this class has met; the row relabels itself to "Too many by 36",
>   and to "Left over" once a remainder question finishes.
> * **AN EXACTLY-DIVIDING QUESTION CAN NEVER STRAND A PART-GROUP.** Used is
>   always a multiple of the divisor, so what is left is too — a teacher can
>   never be left holding fewer than one each. That property is what lets the
>   finish rule be the single line `left === 0 || left < divisor`, which also
>   gives the remainder levels their ending for free. Checked exhaustively.
> * **THE COUNTERS ARE COLOURED BY ROUND, NOT BY PLACE.** With counters on, a
>   bubble holding 43 after rounds of 40 and 3 shows four blue rods and three
>   green dots — the chunks stay visible inside the total. Hundreds become flats
>   so a 3-digit bubble stays compact.
> * **THE CHECK SENTENCE LIVES INSIDE THE LADDER CARD.** As its own card the
>   right-hand column ran 42px past the fold at 1366×768 exactly when it
>   mattered — the moment a question is finished. Two cards became one; the
>   ladder card is shown when EITHER the ladder or the check sentence is wanted.
> * **THE TALLY STAYS BESIDE THE BUBBLES DOWN TO 960px.** A 1024×768 projector
>   is a real classroom, and a running total you have to scroll to is not a
>   running total. The side column is `clamp(266px,24vw,336px)` and the topbar
>   drops its brand text at 1180px so it never wraps to two rows.
> * **Verified** through Playwright: 232 checks — 3600 generated questions across
>   the three levels for range, exactness and no back-to-back repeats; the
>   divisor lock; scripted solves in one round, two rounds and fourteen rounds of
>   1 agreeing; the tally, the ladder rows, the "left" column and both check
>   sentences re-derived; the overshoot keeping nothing and the question still
>   finishing afterwards; undo and start-again; remainders and the leftover tray;
>   the answer absent from the screen until the question is done; the counters
>   drawn in every bubble summing to that bubble's number; input guarding
>   (empty, non-numeric, zero, negative, decimal, absurd); custom numbers and the
>   refusal of more than six groups; a real flight sampled mid-animation to prove
>   the groups fill one at a time and the tally climbs with them; the array
>   shape, bubble sizing and reading order at every divisor; the intro veil
>   covering the board, holding the entry shut, flying the sentence to within
>   40px of its landing place and leaving nothing stranded; and the sentence
>   staying centred and clear of the tag for four question widths at five
>   viewports. Harnesses live in the session scratch, not the repo:
>   `check.mjs`, `shots.mjs`.

> **NEW (2026-09-02, session — being pushed): THE WORKING PAD.** A drag-and-drop
> scratchpad beside the figure, shared by the teaching tool (Settings → **Working
> pad**, off by default) and the student quiz (always on, every level). One
> source: it lives in the TOOL between sections 5 and 6 and the quiz's extractor
> carries it across with the engine — edit it in the tool, re-cut, rebuild.
>
> * **WHAT IT IS FOR.** Adding a dozen sides is not the skill; keeping track of
>   WHICH ONES YOU HAVE ALREADY USED is where the marks go, and on paper it is
>   invisible. Drag a side off the figure and it lands in the pad as a number
>   and the side turns GREEN, so what is left to count is obvious at a glance.
> * **THE PAD NEVER ADDS FOR YOU.** Dropping one number on another opens "What
>   is the sum?" and the two only become one when the student says what they
>   make — the same combine-by-answering rule as the **Row & Column
>   Challenge** (`games/row-column-challenge.html`), deliberately, so a class
>   meets the mechanic twice. A wrong sum shakes the box and changes nothing.
> * **A `?` CANNOT BE DRAGGED IN.** It has to be found first, which keeps the
>   sides-before-adding order intact even at the levels where the animation is
>   switched off. Dropping a number outside the pad sends it back to the figure.
> * **THE DROP TEST IS CENTRE TO CENTRE, NOT POINTER-IN-BOX** (teacher feedback
>   2026-09-02). Asking whether the CURSOR is inside the target's rectangle is
>   far too mean: two numbers can sit visibly on top of each other while the
>   pointer is off the edge of both, and nothing happens. `nearestTile` measures
>   centre to centre with a 58px reach — wide enough that a visible overlap
>   always counts, tight enough that numbers merely parked side by side do not
>   ask to be added — and a tile drag is judged from the DRAGGED TILE'S own
>   centre, not from where the student grabbed it.
> * **A SIDE CAN BE DROPPED STRAIGHT ONTO A NUMBER.** Landing it in a space
>   first and dragging it again is a step nobody wants. If the pairing is then
>   cancelled the newcomer is moved to a space of its own, so it is not left
>   sitting on top of the number it did not join.
> * **THE PAD IS TOGGLED ON SCREEN, NOT IN A MENU** (teacher feedback
>   2026-09-02): a `.padOpenBtn` beside the figure in both hosts, plus a slim
>   fold-away rail down the side of the panel. **FOLDING IS NOT SWITCHING OFF** —
>   `collapse()` keeps every tile and every green side, because a student who
>   wants a bigger figure for a moment must not lose their counting; only
>   `enable(false)` (or a new figure) clears it. The tool starts folded, the
>   quiz starts open.
> * **THE HOST HANDS IT `SRC`** — `{edges, unit, busy, render}` — so nothing in
>   the pad knows which page it is on. `render()` is how the green gets back
>   onto a rebuilt board: the engine's `render()` ends with
>   `if (window.__PAD__) window.__PAD__.paint()`, and `resetWalk()` calls
>   `PAD.reset()` so a new figure starts a clean pad.
> * **TWO TRAPS.** (1) The pad can be switched on BEFORE the first figure
>   exists, so `repaint()` must not call `render()` with `S.shape` null.
>   (2) A drag that starts on a side also arrives as a CLICK on it when you let
>   go — which opens the side editor — so any click within 320 ms of a real
>   drag is swallowed in the capture phase.
> * **Verified**: `padcheck.mjs`, 19 checks driving the real mouse — every side
>   dragged in, the green count, no side twice, the sum prompt refusing a wrong
>   answer, joining down to one tile that equals the perimeter, undo, a new
>   figure clearing the pad, a `?` refused, and switching the pad off clearing
>   the green. Plus 20 more inside the quiz's own harness.

> **NEW (2026-09-02, session — being pushed): PERIMETER OF PLANE SHAPES —
> STUDENT QUIZ.** `online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html`,
> the third page of the family and the one the tool's "Tools ▾" menu finally
> points at in full (both rows are now live). Registered in
> `portal/shared/mmtToolRegistry.js` as `perimeter-plane-shapes-quiz`, writing
> `tool: "perimeter-plane-shapes-student-quiz"`, so a teacher can set it from
> the dashboard.
>
> * **THE LEVEL IS HOW MUCH OF THE TOOL THE STUDENT KEEPS.** That is the whole
>   design and it is a teacher decision (2026-09-02), not an accident of
>   difficulty. **Sweet** hands over the teaching tool entire: click a `?` and
>   the side flies across, trace the perimeter and the number sentence builds
>   term by term. **Mild** is the same tool with a wider bank and NO number
>   sentence. **Medium** takes the clicking away — the figure is to be READ —
>   and the trace becomes a plain blue line. **Spicy** is the worksheet's spicy
>   bank (staircases, combs, decimals), read-only, half missing sides.
> * **THE TOTAL IS NEVER ON THE SCREEN.** The engine's `paintTotal` and
>   `paintFormula` are replaced with empty functions and `paintExpression`
>   stops at "= ?", because the tool's running total IS this page's answer.
>   A headless check re-derives every perimeter and fails if that number can
>   be found in the visible text before the student has answered — a perimeter
>   is always longer than any one side, so it can never be a label by
>   coincidence.
> * **"Reveal all sides" IS GONE ON PURPOSE.** Sweet and Mild students click
>   each side themselves; there is no button that does it for them.
> * **SWEET IS WHOLE NUMBERS AND NO COMPOSITES** (teacher decision 2026-09-02):
>   the worksheet's Medium bank with L, T and the cross taken out, scale fixed
>   at 1. The cross went with the other two because it is a harder composite
>   than either.
> * **ENTER MARKS, THEN MOVES ON — AND THE BOX MUST STAY FOCUSABLE.** A
>   `disabled` input drops focus and stops firing `keydown`, so the second
>   Enter went nowhere. It is `readOnly` and refocused instead.
> * **THE WORKING PAD IS ON AT EVERY LEVEL.** It is not a difficulty setting,
>   it is the workbench — see the 2026-09-02 working-pad block.
> * **THE ENGINE IS THE TEACHING TOOL'S, COPIED.** Everything above the quiz
>   layer is lifted from `interactive-tools/.../perimeter-plane-shapes/` so a
>   figure behaves identically in class and in the quiz. Only FOUR things were
>   patched: `chooseKey` reads the level's pool, `resetWalk` drops the predict
>   row and the side editor, and both the walk's stop-at-a-missing-side rule
>   and the click target now ask `QUIZ.stopAtMissing()` / `QUIZ.canAnimate()`.
>   Fix a shape in one place and port it to all three files.
> * **TWO SIDES TO FIND IS THE MOST ANY FIGURE ASKS.** A regular pentagon can
>   legitimately carry one number and four tick marks, but four clicks to
>   start a question is a chore, not a lesson. A third of figures come fully
>   labelled so students cannot answer by reflex.
> * **A MISSING-SIDE QUESTION SHOWS EXACTLY ONE `?`.** Otherwise it has no
>   single answer. The sides a derivation reads from are always labelled, so
>   re-knowing the others can never strand the one that is kept; a check
>   asserts both.
> * **ONLY THE FIRST ATTEMPT SCORES.** A wrong answer goes red and stays
>   editable so the student finishes the thinking, but the dashboard number
>   means what it says. Once a question is settled every side is revealed, so
>   they can see where it went wrong.
> * **Verified** through Playwright: 77 checks — every level's bank re-derived
>   from its own geometry, the pools obeyed, what each level lets the student
>   hold (clickable sides, the number sentence, whether the trace stops at a
>   `?`), the answer never on screen, marking and the score, the certificate
>   and the exact save payload, the fit at 1366x768, and zero label collisions
>   over 24 generated papers. Harness: `check.mjs` in the session scratch.

> **NEW (2026-09-01, session — being pushed): PERIMETER OF PLANE SHAPES —
> WORKSHEET CREATOR.** `worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html`,
> the printable sibling of the teaching tool and cross-listed under the same
> outcome (**MA4-LEN-C-01**). Same shell, A4 machinery and trilingual EN/AR/FA
> convention as the Unit Conversion creator; the tool's "Tools ▾" menu is now a
> single live row pointing at it, with only Student Quiz still greyed out.
>
> * **THE FIGURES ARE THE TEACHING TOOL'S OWN.** The whole geometry section is
>   lifted from `interactive-tools/.../perimeter-plane-shapes/`, with
>   `applyReasoning` taking the missing-side mode as an ARGUMENT instead of
>   reading tool state. Fix a shape in one place and port it to the other.
> * **FIVE SECTIONS, AND THE ORDER IS THE POINT.** **A Find the missing side**
>   asks for one length and explicitly *no perimeter* — the commonest Year 7
>   error is adding four numbers when the figure has six sides, so the sides
>   get a section of their own. **B** is perimeter with every side labelled,
>   pure addition. **C** puts the two steps together. **D Work backwards**
>   gives the perimeter and takes a side away. **E Use it** is short Australian
>   contexts. Teacher choice 2026-09-01: no "use the shortcut" section.
> * **EQUAL SIDES ARE MARKED, NOT REPEATED — IN EVERY SECTION.** Teacher
>   feedback 2026-09-01: three `17.5 cm` labels crammed into one notch. So
>   `markEqualSides` groups edges by their LENGTH on the finished figure (not
>   by the builder's `cls`, which composites do not set), gives each class its
>   own tick count, and prints the value ONCE — the rest carry the marks alone
>   (`e.hide`). Capped at three classes; nobody counts four tick marks. A side
>   printed in another unit is left out of the grouping, because its text does
>   not match its partners'.
> * **THE MARKS ARE NOT OPTIONAL.** The toggles for equal-side and right-angle
>   marks were REMOVED (teacher feedback 2026-09-01): without them an
>   unlabelled side cannot be assumed equal and the question has no answer.
>   Headless checks assert every hidden side has a visible equal partner with
>   the same tick count, that no two different lengths share a tick count, and
>   that everything printed is still enough to answer the question.
> * **WORK BACKWARDS HAS TWO SHAPES.** An equal-sided figure (square, rhombus,
>   equilateral, regular polygon) gets NO side labelled and P ÷ n is the
>   question; everything else has every side but one, and the answer is P minus
>   the rest.
> * **THE ANSWER KEY GIVES THE REASON.** `whyOf` prints "equal to the 9 cm
>   side", "4 + 3 = 7 cm" or "16 − 9 = 7 cm" under every answer, so the key can
>   be handed to a student. Do not reduce it to bare numbers.
> * **FOUR THINGS MAKE THE PAGE FILL, AND THE LAYOUT REPEATABLE.** Teacher
>   feedback 2026-09-01 was that the spacing was hit and miss and re-generating
>   gave a different fit each time. Measured, the causes were:
>   (1) every figure had its OWN viewBox aspect, so one card was half again as
>   tall as its neighbour and the grid row stretched to the tallest — now a
>   FIXED `VBW × VBH` box, and every figure card is exactly the same height;
>   (2) the worksheet and the key shared one pagination while a key card runs
>   up to 138px taller than the blank one it mirrors (the reason line), so the
>   worksheet reserved the KEY's height and left ~100mm of every page blank —
>   the two halves are now paginated SEPARATELY, same questions, same order;
>   (3) heights that varied per run — the randomly chosen reasoning prompt and
>   the word cards — are now pinned (probe the TALLEST prompt, and
>   `.qCard.word` has a min-height), which makes the page count identical on
>   every press of Generate;
>   (4) whatever the questions leave is taken by the reasoning box, or by a
>   ruled **Working** box when the prompt is off, and neither carries a
>   max-height any more. Worksheet waste is now 3mm in every configuration.
> * **PACKING IS MAXIMIN, THEN DE-WIDOWED.** Rows only fit a page in whole
>   numbers, so tightening the cap does nothing until it crosses a threshold —
>   searching for the first cap that still fits just returns greedy. Every cap
>   is tried and the packing with the FULLEST emptiest page wins. A uniform cap
>   still cannot say "three rows here but stop before the word problems there",
>   so `deWidow` then pulls whole rows back off the second-to-last page until
>   the last one carries its weight, and re-derives the "continued" flags.
>   9, 9, 6, 1 became 9, 9, 4, 3.
> * **THE PACKER WALKS REAL ROW HEIGHTS.** Every card is measured in the probe,
>   per half, and the pages are filled row by row. Sampling one row drops a
>   card under the page footer.
> * **NOT THE SAME SHAPE TWICE RUNNING**, and the Sweet tier is four shapes,
>   not two — squares and rectangles were a third of every paper.
> * **THE LABEL SOLVER IS THE TOOL'S, AND SO ARE ITS TRAPS.** Real metrics from
>   a hidden `#probeText`; most-constrained-first placement with each label free
>   to sit either side of its own line; then relaxation; then the type steps
>   down. **`#probeText` MUST carry `text-anchor:middle; dominant-baseline:middle`**
>   — a start-anchored probe hands the solver an offset of half the label width
>   and every box lands wrong, which is exactly the bug that put labels outside
>   their figures on the first run. And `PADX` must be wide enough to hold a
>   whole label outside the figure, or the clamp drags numbers back over the
>   shape's own edge.
> * **Verified** through Playwright: 115 checks including every generated answer
>   re-derived from the geometry at all four levels, the shape tick-list obeyed,
>   nine different papers checked for label collisions / labels outside their
>   figure / cards under the page footer, the answer key mirroring the worksheet
>   question for question, all three languages with the units staying Western,
>   and the control panel's warnings and reset. Harness: `check.mjs` in the
>   session scratch, not the repo.

> **NEW (2026-09-01, session — being pushed): PERIMETER OF PLANE SHAPES.** A
> Stage 4 teaching tool at
> `interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/index.html`,
> filed under **MA4-LEN-C-01**. Self-contained inline CSS/JS, same shell and
> tokens as the Unit Conversion tool. It takes the perimeter trace from the
> Area Model Splitter and drops the grid entirely: plane shapes drawn TO SCALE
> from their own side lengths. Teacher choice 2026-09-01: its "Tools ▾" menu is
> ONE live row — the **Worksheet Creator** — with Student Quiz greyed out; the
> Splitter links back. No Firebase, no registry entry, no student quiz yet.
>
> * **THE TRACE REFUSES TO WALK PAST AN UNLABELLED SIDE.** This is the whole
>   tool. The walk stops dead at a `?` side, that side pulses, and the prompt
>   asks for it to be clicked; resolving it resumes the walk automatically from
>   the same index. The common Year 7 error is not adding wrongly, it is adding
>   four numbers when the figure has six sides, so the tool makes that
>   impossible rather than marking it afterwards. `S.waitingOn` holds the index;
>   `resolveEdge` re-enters `runWalk()` only when it matches.
> * **A MISSING SIDE IS FOUND, NOT GUESSED.** Clicking a `?` flies a GHOST of
>   the side it comes from across the figure and lays it on top. THREE forms,
>   all declared per shape as `derive`:
>   `{type:'copy', from:[i]}` for an equal side; `{type:'sum', from:[i,j,...]}`
>   for a long side, where the ghosts land END TO END so they visibly cover it;
>   and `{type:'part', whole:w, others:[...]}` for a SHORT side, where the other
>   pieces fly onto the (labelled) long side and stop short.
>   **THE `part` SEQUENCE HAS FIVE BEATS AND THEY ARE ALL LOAD-BEARING**
>   (teacher feedback 2026-09-01): the known pieces fly on → they slide TOGETHER
>   and become ONE number with a pop (`5 + 6` becomes `11`) → the unknown flies
>   ACROSS and takes the room that is left → `11 + ? = 15` → the answer pops in
>   place and flies HOME with another pop. The pieces are packed to the START of
>   the long side. **THE GAP NEVER MOVES** (teacher feedback 2026-09-02): it
>   keeps the unknown's OWN slot, directly across the figure from the side it
>   stands for. It does not have to move — the pieces TILE the long side, so
>   taking the unknown's slot out always leaves one clear stretch. Packing them
>   to the long side's `A` end is packing to a WINDING direction, not to a place
>   on the screen, and on a U-shape it threw the gap to the opposite corner from
>   the side being found, where it read as a different side altogether.
>   What cannot always be drawn is the merged BAR: with the unknown at one END
>   the known pieces are already side by side and merge where they truly are;
>   with it in the MIDDLE they sit on either side of it, so nothing is merged
>   and the prompt does the adding instead. A tidier picture is not worth a
>   misleading one. Harness check 11 asserts the gap lands within 6% of the
>   long side's length of the side it stands for, and it FAILS on the old
>   packing — verified before the fix was accepted.
>   Subtraction as "what room is left", never as a rule. The animation IS the
>   justification; do not replace it with a printed one.
> * **EVERY NUMBER IN A `part` RUN SITS INSIDE THE FIGURE.** The long side's own
>   number is outside it, and two numbers on one line collide.
> * **WHAT IS MISSING IS A SETTING, NOT A DIFFERENT SHAPE.** Every composite
>   declares `groups {whole, parts[]}` (a long side and the shorter sides that
>   tile it) and `pairs [i,j]` (simply equal sides); `applyReasoning` reads
>   `S.missMode` — mix / whole / part — and decides what to hide. Groups and
>   pairs NEVER share an edge, which is what guarantees the source of a
>   derivation is itself labelled. Teacher feedback 2026-09-01: leaving only the
>   long sides missing trains one move; the short-side case is the one that
>   catches students out.
> * **SIX COMPOSITES, FROM THE TEXTBOOK PAGES.** L, T and cross; then the
>   harder group — staircase (3–4 steps), U (one notch) and E (two notches).
>   The notch is the point of the last two: **P = 2(W + H) breaks there.** A
>   step can be pushed out to the enclosing rectangle, a notch cannot, so each
>   notch adds its depth TWICE and `boxFormula` says so on the card. A headless
>   check asserts the box rule for L/T/cross/staircase and asserts it FAILS for
>   U/E.
> * **THE GHOSTS ARE ORDERED GEOMETRICALLY, NOT BY HAND.** `sortAlong` projects
>   each piece's midpoint onto the long side's own unit vector; `slotsAlong`
>   then lays the lengths end to end, rescaled to fill it exactly so rounding
>   can never make a piece overshoot. That is what makes the `part` gap appear
>   in its TRUE position, and it survives every rotation. Hand-listed ordering
>   broke as soon as `rot90` was applied.
> * **A LONG THIN FIGURE IS NEVER TURNED ON ITS SIDE.** `turnFor` allows the
>   quarter turns only when the figure is roughly as wide as it is tall; a 2:1
>   comb rotated to portrait is bound by the board's height, renders at half
>   the size, and takes the room its numbers need with it. An elongated figure
>   gets the half turn instead, which costs no scale. Related: the viewBox
>   WIDTH follows the figure's own aspect ratio (`computeFit`) and the board's
>   max-width is derived from it, so a portrait figure is never letterboxed
>   inside a landscape box.
> * **THE NOTCH MUST BE A BITE, NOT A SLOT.** A notch three deep and six wide
>   has to hold three numbers in three units of depth. `comb().dims()` keeps
>   each gap within one unit of the depth and derives H from W, so every notch
>   has a roughly square mouth — which is also how a textbook draws one.
> * **THE GHOST'S NUMBER IS OFFSET ALONG THE LINE'S OWN NORMAL** —
>   `translate(0,-27) rotate(-ang)`, in that order. Offsetting in screen space
>   (`rotate(-ang) translate(0,-25)`) puts the number on top of a vertical side.
> * **A CSS `transform` REPLACES AN SVG `transform` ATTRIBUTE.** A pop keyframe
>   put on the group that carries `translate()/rotate()` parks the ghost at the
>   ghost layer's ORIGIN, and `animation-fill-mode: both` leaves it there for
>   the rest of the lesson — the stray orange bar teachers reported. Every
>   ghost is therefore built as `g` (position) > `.ghostInner` (scale) > line +
>   label wrapper > `text` (its own pop), and a keyframe only ever touches
>   `.ghostInner` or the `text`. Harness check 9 samples the whole sequence and
>   fails if any flying number leaves the figure's box.
> * **WHICH SIDE A FLYING NUMBER FACES IS A QUESTION ABOUT THE ANGLE IT LANDS
>   AT.** A segment is symmetric, so `nearestAngle` may settle a ghost 180°
>   round from the angle it was asked for; asking `labelSide` at the requested
>   angle put two numbers of the same run on opposite sides of one line. A
>   ghost carries `pin = {nx, ny, want}` (+1 outside, −1 inside) and `applyPin`
>   recomputes the side from the RESTING angle inside `moveGhost`.
> * **EVERY RESET RETIRES THE RUNNING ANIMATION.** `S.resolveToken` is bumped
>   by `abandonAnimation()`, `resolveEdge` checks `alive()` after every await,
>   and the ghost layer is swept — otherwise "New numbers" pressed mid-flight
>   stranded the numbers on screen and the abandoned sequence carried on
>   editing a figure that no longer existed. Harness check 10 covers it.
> * **LABEL PLACEMENT IS SOLVED, NOT COMPUTED.** A twelve-sided figure with
>   3 cm sides puts its numbers on top of each other. `solveLabels` sizes the
>   type from the SHORTEST side, then places most-constrained-first over three
>   sweeps — each label choosing which SIDE of its own line to sit on (the
>   inside of a notch is often the only place a number fits, which is where a
>   textbook puts it) and how far to slide along it — then relaxes the rest
>   apart, `out` being allowed to go NEGATIVE so the two walls of a notch can
>   pass back across their own lines instead of deadlocking. If nothing packs,
>   the type steps down until it does. Verified at zero collisions and zero
>   spill over 2160 generated figures.
> * **TWO TRAPS COST HOURS HERE; BOTH ARE STILL LIVE.**
>   (1) `.sideLabel` MUST NOT declare `font-size` in CSS — a CSS declaration
>   beats an SVG presentation attribute, so the solver sized every label at
>   16px and the browser drew all of them at 27px, and the solver reported
>   success while the screen showed overlaps.
>   (2) `measureText`'s probe returns `getBBox()` in the PROBE'S OWN user
>   space, so its parked x/y must be subtracted from the offsets — leave them
>   in and every label inherits the probe's parking spot and the layout is
>   silently wrong. The probe is parked at (200,290) rather than the origin
>   only so its hidden box does not hang off the left edge and read as spill.
> * **EVERY OUTLINE IS COUNTER-CLOCKWISE IN y-UP, AND MUST STAY SO.** Outward
>   normals are `(-Dy, Dx)` from the winding, NOT "away from the centroid" —
>   the centroid rule puts the L-shape's step labels inside the notch. Builders
>   hand back CCW polygons; `rot90` preserves it, reflections do not, which is
>   why the L has two hand-written outlines (notch top-right, notch top-left)
>   and only ever gets rotated. A non-CCW outline logs a console warning.
> * **THE L IS PARAMETRISED BY ITS FOUR LABELLED SIDES** (`a` top, `b` step
>   across, `c` step down, `d` short right), so `W = a + b` and `H = c + d` are
>   exactly the two sides to find, every labelled side is independently
>   editable, and no edit can produce an invalid figure. Its formula reveal is
>   `2 × (W + H)` — the same perimeter as the rectangle around it.
> * **THE TRAPEZIUM IS PARAMETRISED BY WHAT IS DRAWN** (`a`, `b`, `h`) and the
>   sloping side is COMPUTED, never stored. Storing `L` alongside `a` and `b`
>   let an edit change the base while the slant kept its old label. Defaults
>   come from Pythagorean triples so the slant starts whole.
> * **THE FORMULA COMES LAST.** The addition builds term by term as the walk
>   goes; only when it closes does `2(l + w)` / `4s` / `n × s` appear, so the
>   shortcut is a compression of something already seen. Settings toggles:
>   missing sides, running total, formula reveal, predict first, edit lengths,
>   equal-side marks, right-angle marks.
> * **THE FIGURE YIELDS TO THE NUMBERS ON A SHORT SCREEN.** The board's WIDTH is
>   capped from the height budget (`--boardH × 1.7241`, the viewBox is
>   1000×580) — capping height alone letterboxes a small figure inside a wide
>   box. Under `max-height:820px` the hint and the eyebrow go and the reserve
>   drops, so the running total and the formula reveal stay above the fold at
>   1366×768.
> * **Verified headlessly** (jsdom, ~274k checks over all three missing-side
>   modes: CCW winding, simple polygons, every drawn side equal to its label,
>   every derived side equal to its copy / sum / whole-minus-others sources,
>   the pieces of a long side genuinely TILING it end to end, outward normals
>   genuinely outward, each mode producing only its own kind of thinking, the
>   enclosing-rectangle rule holding for L/T/cross/staircase and failing for
>   U/E, and the same again after every legal edit) and driven through
>   Playwright: 43 behaviour checks across three viewports (the walk pausing
>   and resuming, predict-first, the length editor refusing an impossible
>   triangle, every display toggle), all 18 shapes traced end to end, and a
>   dedicated label sweep of 2160 figures. Harnesses live in the session
>   scratch, not the repo: `check.mjs`, `behave.mjs`, `shots.mjs`, `labels.mjs`.

> **NEW (2026-08-31, session — being pushed): COMPLETE THE SQUARE — WORKSHEET
> CREATOR.** `worksheet-creators/stage-5/algebra/complete-the-square.html`, the
> first Stage 5 worksheet creator. Same shell, same A4 machinery and the same
> trilingual EN/AR/FA convention as the Unit Conversion creator; cross-listed
> under the SAME three outcomes as the teaching tool (**MA5-ALG-P-01**,
> **MA5-EQU-P-01**, **MA5-EQU-P-02**), and the tool's "Tools ▾" menu row 1 is now
> a live link to it (only Student Quiz is still greyed out).
>
> * **FIVE SECTIONS, and the scaffold fades across them.** **A Label the area
>   model** is the screen from the teaching tool with the two edge labels and the
>   corner missing, and the identity underneath to finish — the picture and the
>   symbols on one card, which is the whole point of the pairing. **B Fill the
>   two boxes** is `x² + bx + ☐ = (x + ☐)²` and nothing else. **C Completed
>   square form** adds a constant to carry. **D Solve the equation** is the whole
>   method with ruled room to work. **E Use it** asks the three things completing
>   the square is actually FOR: the minimum point, the smallest value, and "show
>   this is always positive".
> * **THE LEVEL LADDER IS THE SIGN, NOT THE SIZE, IN SECTION A.** b is ALWAYS
>   even there — half of an odd number is a length nobody can draw on a schematic
>   — so Sweet and Mild are positive and **Medium and Spicy are the NEGATIVE
>   models**, hatched strips and a positive corner. That is where the thinking
>   is. Elsewhere the ladder is even b → either sign → odd b (fractions and
>   surds) → big numbers and a ≠ 1.
> * **EVERY ANSWER IS EXACT.** Nothing on the paper is a rounded decimal:
>   `fr()` keeps p as a half and q as a quarter, `simpSurd()` pulls every square
>   factor out, and roots print as `(−b ± k√m)/2a` reduced by
>   `gcd(gcd(|b|, k), |2a|)`. Checks substitute both roots of 5304 quadratics
>   back into the equation and assert no card ever contains a "." or a hyphen
>   used as a minus.
> * **The discriminant is CHOSEN, not hoped for.** `makeSolveQ` builds Sweet and
>   Mild from the ROOTS (integers, sum even so b stays even, neither root 0 —
>   that would be a factorising question); Medium picks p and a non-square m so
>   the answer is `−p ± √m`; Spicy either brings a ≠ 1 or an odd b. No generated
>   equation is ever unsolvable, and 2400 of them are verified per run.
> * **a is always a factor of b when a ≠ 1**, so taking it out leaves a half at
>   worst rather than an unreadable sixth. And **"show it is always positive" is
>   only ever asked when it IS** — c is built up from the square so q > 0.
> * **A RADICAL IS DRAWN, NOT TYPED.** The √ glyph's metrics differ wildly
>   between maths fonts — in Latin Modern it hangs below the baseline and the
>   vinculum floats off to the left. So the tick is a stretched inline `<svg>`
>   and the vinculum is the radicand's own `border-top`, with
>   `align-items:stretch` making the svg exactly as tall as what it covers.
>   Font-independent, and it survives inside a fraction numerator.
> * **`<sup>` inside a FLEX row is a flex item**, so `gap` pushed it sideways and
>   `vertical-align` stopped applying — `x²` printed as "x 2". Expressions are
>   `display:block` text; only the boxes, fractions and radicals are inline-flex.
> * **Same typography as the teaching tool:** `mathItalic()` + `detectMathAlpha()`
>   for Word's real italic alphabet with an ASCII fallback, weight 500 not 800,
>   and `mathify()` italicises the algebra inside every `<bdi>` in the prose (it
>   parks entities first so `&sup2;` survives, and uses no lookbehind, which old
>   Safari does not have). The "use it" placeholders are `{1}` and `{2}` — DIGITS
>   — precisely so the italiciser walks past them.
> * **Verified headlessly** (jsdom, 67 checks) and screenshotted through
>   Playwright at three densities, five levels, both scopes and all three
>   languages, with an audit for cards or sections running under the page footer.
>
> **NEW (2026-08-31, session — being pushed): COMPLETE THE SQUARE.** A Stage 5
> teaching tool at `interactive-tools/stage-5/algebra/complete-the-square/index.html`,
> built directly from Jeff's own whiteboard lesson (the photos in
> `Complete the square notes.pdf`). Self-contained inline CSS/JS, same shell and
> tokens as the Stage 4 tools. **The tile colours are the sticky notes from the
> board and must not change** — blue x², green x-terms, yellow the constant on
> the right, pink the piece that completes the square. A class that saw the
> board sees the same picture here.
>
> * **TWO modes, one segmented control.** *Build it with tiles* (numbers) and
>   *Prove the formula* (the same moves on ax² + bx + c = 0, ending on the
>   quadratic formula). Steps 5–8 of the lesson notes ARE the proof mode.
> * **Clicking the tile IS the move.** The glowing ring sits on the green
>   rectangle (click → it halves and the second half slides underneath), then on
>   the empty corner (click → the pink square drops in), then on the two
>   right-hand tiles (click → they merge). Next/Back still walk the whole
>   sequence, and every hotspot is a real `role="button"` with `tabindex` so it
>   works from the keyboard.
> * **ONE LAYOUT FOR BOTH SIGNS — the tiles are a TWO-WAY TABLE, not a cut-out.**
>   Teacher feedback 2026-08-31 replaced the curly braces and their bracketed
>   side lengths with plain **edge labels on the top and left**, the way an area
>   model is normally labelled: `x` and `h` sit against the column and the row
>   they measure (`EDGE_FS = 26`, `S.edges`), and every cell is simply the
>   product of its two edges — `x²`, `hx`, `hx`, `h²`. That one change made the
>   old cut-off-strips branch for negative b unnecessary and **it has been
>   deleted**: for x² − 2x = 143 the edge label just reads `−1`, the two `−x`
>   cells are hatched, and the corner reads a **positive** `1` because
>   (−1)(−1) = 1. The sign arithmetic is now visible in the table instead of
>   being narrated by a second story. Same four tile ids (`sq/gr/gb/pk`), same
>   2×2 grid, both signs.
> * **THE PROOF STARTS WITH THREE STEPS OF PURE ALGEBRA, BEFORE ANY TILE.**
>   Teacher feedback 2026-08-31. The tiles can only ever show a MONIC quadratic,
>   so the proof does the two moves that get there first, one arrow-press each:
>   step 1 is ax² + bx + c = 0 on its own, step 2 takes c across, step 3 divides
>   every term by a — and only on step 4 do the tiles appear. When a is divided
>   out the monic equation slides up to become the headline
>   (`proofHeadHTML(monic)` + a `.swap` class re-triggered with
>   `void head.offsetWidth`); taking c across deliberately does NOT touch the
>   headline, because the equation on the card is still the one being solved.
>   That is why the three step constants are **functions of the mode, not
>   numbers**: `TILE_FIRST()` (0 numbers / 3 proof), `DISPLAY_START()` (4 / 7)
>   and `STEPS()` (7 / 10, from `NUM_STEPS` and `PROOF_STEPS`). Anything that
>   indexes steps must CALL them — using `DISPLAY_START` as a constant is a real
>   bug a headless check now catches.
> * **THREE FINAL LINES IN THE PROOF, NOT FOUR.** Rooting both sides and then
>   simplifying √(4a²) to 2a read as the same line twice on screen (teacher
>   feedback 2026-08-31), so the perfect square comes out in the one move:
>   (x + b/2a)² = (b²−4ac)/4a² → x + b/2a = ±√(b²−4ac)/2a → the formula. A check
>   asserts the three lines are pairwise different and that the radical appears
>   on exactly two of them.
> * **FOUR TILE STEPS, THEN THE MODEL GETS OUT OF THE WAY.** The tile steps
>   build the picture; from `DISPLAY_START()` the tiles vanish and the algebra
>   takes the whole board at display size, one line at a time — 3 lines in
>   numbers mode, 4 in the proof. Back and forward across that boundary is the
>   point: the teacher can pull the picture back to show where a line came
>   from. **Both solutions are always shown**; there is no toggle. The history
>   note about negative roots is the optional **Explainer note** (Settings,
>   default OFF) — the area/non-negative argument is a teacher-talk moment,
>   not screen furniture.
> * **The right-hand side is a SQUARE, and the same size as the completed one.**
>   196 is the area of a square of side 14, so drawing it as a wide rectangle
>   quietly contradicted the next step (teacher feedback 2026-08-31). At step 4
>   the merged tile is a square of side `XS + hS`, top-aligned with the left —
>   "square = square" is what makes rooting BOTH sides obvious. It also keeps
>   the yellow tile's id (`yc`) so it GROWS into that square rather than
>   cross-fading, and the pink piece beside it is drawn h by h because it is
>   literally the corner that was just added.
> * **Crossing into the algebra is a MORPH, not a fade.** The pieces are already
>   on screen — the two TOP EDGE LABELS naming the side, and the number in the
>   square — so on the last tile step → first display step they FLY into their
>   places in `(x + 13)² = 196` while the brackets, the ² and the = fade in
>   around them, and they fly back on the way in reverse. Three things make the
>   handoff seamless and must stay true: `sideParts()` builds `x + h` out of the
>   very nodes the edges draw and spaces it with measured `SP()`s, so each edge
>   label lands exactly on its own slot inside the bracket (the negative case
>   drops the `+` and uses one wider spacer instead); `line1Spec(true)` returns
>   the line with those
>   two pieces wrapped in `GH()`, which MEASURES identically but draws nothing,
>   so the frame has holes exactly where they land; and each piece is painted
>   twice mid-flight, its tile colour fading into its equation colour, so
>   neither end pops. Headless checks assert the flight's destination equals
>   what `layoutLines` gives the static line, to the pixel.
> * **The maths line states the CURRENT EQUATION, not the move just made.**
>   Halving a tile does not change the equation, so step 2's line is identical
>   to step 1's in BOTH modes. An earlier build printed
>   `(b/a)x = (b/2a)x + (b/2a)x` at that step and it did not describe the
>   picture on screen; teacher feedback 2026-08-31. The cue carries the move,
>   the maths line carries the state.
> * **The randomiser picks the ROOTS, not the coefficients.** With roots p and
>   q: b = −(p+q), c = −pq, side = |p−q|/2, so the side is always exact and no
>   random equation ever needs a surd. Roots are given **opposite signs**, which
>   forces c > 0 (a positive yellow tile, the picture the lesson used) and
>   guarantees the second-solution step always has something to say. Tiers:
>   Starter (small even positive b) → Core (even, either sign) → Stretch (odd b,
>   so half of it is a half) → Challenge (big, either sign).
> * **Typed equations are freer than random ones:** any b and c, with a surd
>   side rendered exactly (`sideOf` pulls the 4 out — √t = √(4t)/2 — so odd b
>   still lands exactly), and **a negative completed area is reported as "no
>   real solutions" rather than drawn**. That guard is where the discriminant
>   lives; do not let it silently draw a square with negative area.
> * **The tiles are SCHEMATIC and must stay so.** x is unknown, so a true-to-
>   scale picture is impossible (in x² + 26x = 27 the answer is 1 and the
>   x-square would be a speck). `hSize()` still grows the h-side with √|h| so 13
>   looks bigger than 3, clamped to 58–122 against a fixed x-side of 168.
> * **The viewBox is computed per equation** (`computeVB`, over the TILE steps
>   only, never mid-tween) so the tiles fill the card and the algebra display is
>   then centred inside that same box — the card does not resize when the model
>   steps aside. It must also reserve the MEASURED extent of the EDGE labels:
>   once `b/2a` is a real fraction a fixed padding is not enough. The left-hand
>   labels hang 20px clear of the tiles (raised after a clash on the vertical
>   axis, teacher feedback 2026-08-31).
> * **The `=` column starts after whatever the left side actually reaches**, per
>   step. With a fixed column the wide b-by-x tile at step 1 sat on top of the
>   equals sign and the yellow tile (teacher feedback 2026-08-31); a headless
>   check now asserts the clearance at every tile step.
> * **There is a small SVG MATHS TYPESETTER in here** (`MT/MI/MR/MF/MS/MP/MB/SP/GH`,
>   `mSize`, `mDraw`) — real fraction rules, real radicals with a vinculum, and
>   brackets that grow. Slash notation was rejected on teacher feedback.
>   Every variable goes through `MI()`, and **it is set the way WORD SETS IT**:
>   Word's equation editor does not slant an upright face, it draws variables
>   from Cambria Math's own italic alphabet, which lives in Unicode's
>   **Mathematical Alphanumeric Symbols** block (x → U+1D465, and ℎ from U+210E
>   because the block has a hole there). `mathItalic()` does that mapping and
>   `detectMathAlpha()` decides ONCE at boot whether to use it — it measures a
>   run of those code points against a run of private-use ones, and equal widths
>   mean both came back as notdef boxes, so it falls back to ASCII plus a
>   synthesised `font-style:italic` and nothing ever tofus. `--mathFont` leads
>   with **Cambria Math** for exactly that reason, then the other real maths
>   faces, then serifs that at least own a genuine italic. Everything
>   mathematical also dropped from weight 800 to `--mathWeight` 500 — an
>   equation editor sets regular weight, and 800 was most of why it did not look
>   like one (teacher feedback 2026-08-31). Numbers and operators stay upright in
>   `MT()`, and `coefX(v)` writes the coefficient of x and **never prints a 1**,
>   so it reads `−x`, not `−1x`. Two
>   traps it exists to avoid: **SVG collapses leading and trailing whitespace**,
>   so every gap is an explicit measured `SP()` spacer and never a space inside
>   a text node (a text node's rendered and measured widths disagree, which put
>   the `=` on top of the following fraction rule); and **display lines are
>   stacked on their measured ascent and descent**, because a fixed line step
>   makes a fraction-inside-a-radical-inside-a-fraction land on the line above.
>   Widths come from `getComputedTextLength` with an `approxWidth` fallback, so
>   it still lays out under jsdom.
> * **Gotchas:** the proof's tiles carry a typeset NODE and no plain label, so
>   the label guard has to test `t.label != null || t.node` or every green and
>   pink tile prints blank; a hyphen is not a minus sign, so labels go through
>   `neat()`; and the hatch fill for negative cells is a `<pattern>` with a
>   `patternTransform`, which `getBBox` ignores — so a naive overflow audit has
>   to measure the cell, not the paint.
> * **Verified headlessly** (jsdom, 151 checks): 7560 equations re-derived
>   independently (both roots substituted back into x² + bx = c), 2000 random
>   equations against their tier rules, every surd squared back to its target,
>   the scene geometry (the corner exactly fills the L-shape's gap and is h by
>   h; the wide tile is exactly twice the halved one), the negative-b branch,
>   the answer never leaking before its step, the click targets actually
>   advancing, both modes rendering cleanly over 720 steps, no hyphen ever used
>   as a minus, the mode-dependent step constants, the three opening algebra
>   steps revealing one line each with no tiles on screen, the divide-by-a
>   headline matching the monic tiles, the three final proof lines being
>   pairwise different, every cell of the two-way table equal to the product of
>   its edge labels in both signs, and every variable set correctly in BOTH
>   typography paths — italic in the fallback, real math-alphanumeric glyphs and
>   nothing synthetically slanted when the alphabet is there. Screenshotted
>   through Playwright at every step of both modes with an out-of-viewBox audit.
> * **Wired in:** cross-listed in `resources/toolLinks.js` under **MA5-EQU-P-01**,
>   **MA5-EQU-P-02** and **MA5-ALG-P-01**, plus a homepage Interactive Tool card
>   (interactive count 26 → 27). Its **"Tools ▾" menu holds two greyed-out
>   rows** — Worksheet Creator and Student Quiz, neither built.
> * **Deliberately not built (v1):** non-monic a ≠ 1 in the TILE mode — the
>   PROOF mode now does the rearranging explicitly (steps 1–3 above), but the
>   numbers mode still opens monic; and same-sign roots / c < 0, which would put
>   a negative on the yellow tile.

> **NEW (2026-08-31, session — being pushed): UNIT CONVERSION — DOUBLE NUMBER
> LINE.** A new Stage 4 teaching tool at
> `interactive-tools/stage-4/measurement-space/unit-conversion-number-line/index.html`
> (self-contained inline CSS/JS, same shell/tokens as the Stage 4 fraction
> tools). Metric conversions are done by SCALING, not by a rule about zeros: the
> larger unit runs along the top line, the smaller along the bottom, and every
> value on the page is the same multiplier applied to the `1 : ratio` anchor.
>
> * **The anchor never leaves the screen.** Step 1 is `1 km / 1000 m` and
>   nothing else; every later position is drawn WITH it, because the whole
>   argument is “2 is twice 1, so it is twice 1000”. This is why the drawn
>   domain is `max(1.35, lam * 1.28)` rather than something that frames the
>   target nicely — do not “improve” it into a view that drops the anchor.
> * **Steps are anchor → (pose → reveal) × n**, endlessly, generated lazily and
>   cached in `state.rounds` so Back replays the same numbers instead of
>   re-rolling them. Each Next to a NEW position runs a two-phase tween in one
>   animation (old target fades, line geo-zooms, new target arrives); pose →
>   reveal does NOT zoom, so the eye stays on the position.
> * **The blank ALTERNATES top and bottom** (`r % 2`), so the class converts in
>   both directions. Big-to-small and small-to-big are deliberately told as the
>   SAME act — the × arc is identical on both lines either way — with the
>   × / ÷ rule carried only by the one line of maths underneath.
> * **The scaling arc arrives in two halves:** the GIVEN line's `× lam` arc is
>   there at the pose, and the other line's identical arc appears with the
>   answer. “The same jump on both lines” is the reveal. The vertical green
>   `× ratio` link is shown alone at the anchor step, then at the target on
>   each reveal — two routes to the same answer, a commutative square.
> * **The faint hop marks are NEVER labelled.** Labelling every anchor multiple
>   on both lines would hand over the answer; unlabelled they let a child count
>   hops. When the target falls between hops that ONE interval is subdivided,
>   and the subdivision is chosen (2/4/5/8/10/16/20) so the target lands ON a
>   mark — a target floating between sub-ticks reads as a drawing error. Skipped
>   when the marks would come closer than 18px.
> * **Three hard constraints on the multiplier `lam`,** all about the picture,
>   enforced in `lamPool` and asserted headlessly: `lam >= 0.25` (closer to zero
>   and the label collides with the 0), `lam <= 12` (further out and the anchor
>   is squashed against the left edge), and `|lam - 1| >= 0.1` (a target sitting
>   on the anchor hides the jump). **Big numbers come from a bigger unit gap
>   (km → cm gives 1 : 100 000), never from a bigger multiplier.**
> * **Tiers vary the VALUES, not the units** — Starter (whole 2–9) → Core (whole
>   to 12 + halves) → Stretch (one decimal place, values under 1) → Challenge
>   (awkward decimals — 0.375, 1.125, 11.25). A tier may carry at most
>   `log10(ratio)` decimal places (`+1` at Challenge, which is the only tier
>   allowed a decimal on the smaller-unit line).
> * **Gotcha — floating point:** `8.2 * 1000000` is `8199999.999999999`. Every
>   product goes through `mulK()` (scale to a whole number of thousandths
>   FIRST), and `round9()` rounds to 12 SIGNIFICANT figures, not 12 decimal
>   places — the bottom line reaches into the billions for mg and mL.
> * **Gotcha — the settings menu must NOT scroll.** The Difficulty submenu is
>   absolutely positioned outside the menu box, so any `overflow` but `visible`
>   on `.settingsMenu` clips it away entirely. Keep the menu short instead.
> * **Gotcha:** the stylesheet's `.nline text{font-family:var(--mathFont)}` beats
>   a `font-family` presentation ATTRIBUTE, so UI-font labels go through
>   `uiFont()` (inline `style.fontFamily`) — same trap as the area model.
> * **Units:** length (km/m/cm/mm), mass (t/kg/g/mg), capacity (ML/kL/L/mL). The
>   top list omits the smallest unit and the bottom list offers only the units
>   BELOW the chosen top one, so the ratio always exceeds one.
> * **Settings:** Measure / Top line / Bottom line, a Difficulty submenu, and
>   four Display switches — Estimate first (default OFF; a typed prediction is
>   locked in before Next unlocks, and is reported back at the reveal), Scaling
>   arrows, Unit link, Faint hop marks.
> * **Verified headlessly** (jsdom, 53 checks): 3080 multiplier/unit-pair
>   combinations for exactness, decimal-place limits, whole smaller-unit values
>   and label spacing; 480 pose/reveal pairs asserting the answer is NEVER on
>   the line before the reveal (compared as whole `<text>` labels — substring
>   matching false-positives, “375” lives inside “0.375”), that the empty box is
>   there at the pose and gone at the reveal, the alternating blank, Back not
>   re-rolling, the unit pickers, estimate mode, every Display toggle, Reset, and
>   that the on-screen cue stays under 60 characters. Screenshotted through
>   Playwright at every step including mid-zoom.
> * **The Display defaults are all OFF except the hop marks** (teacher feedback,
>   same session): the scaling arrows and the unit link are a REVEAL the teacher
>   chooses to add, not scaffolding the class starts with. Do not switch them
>   back on by default.
> * **Cross-listed in `resources/toolLinks.js` under FIVE outcomes** — Stage 3
>   **MA3-GM-02** (Length), **MA3-NSM-01** (Mass), **MA3-3DS-02** (Volume and
>   capacity), and Stage 4 **MA4-LEN-C-01** and **MA4-RAT-C-01** (the double
>   number line IS the ratio representation). Nothing is duplicated on disk;
>   all ten rows point at the same two URLs. Its **“Tools ▾” menu holds two
>   rows** — a live *Worksheet Creator* link and a greyed-out *Student Quiz*
>   (the harness asserts that shape). No Firebase, no registry entry, no
>   homepage card yet.

> **NEW (2026-08-31, session — being pushed): CONVERTING UNITS OF MEASUREMENT
> — WORKSHEET CREATOR.** `worksheet-creators/stage-4/measurement-space/unit-conversion.html`,
> the printable sibling of the tool above, built from Jeff's own Stage 3
> “Converting units of capacity” sheet (a full double number line with values
> missing down BOTH lines, then plain conversions). Same shell, spice ladder,
> trilingual convention, measured-then-greedy pagination and answer key as the
> Multiplying Fractions creator — read that one's notes first, this is the same
> machine.
>
> * **Five sections, scaffold fading left to right** (`line`, `jump`, `fluent`,
>   `compare`, `word`), each independently toggled with its OWN question count
>   and its OWN spice ladder. **A** fill a whole number line (the Stage 3
>   opener) → **B** one jump from the 1 : ratio anchor → **C** bare conversions
>   → **D** write `<` `=` `>` between two measurements → **E** short in-context
>   problems.
> * **TWO orthogonal controls, and they must stay orthogonal:** **Stage** picks
>   the UNIT PAIRS (Stage 3 = neighbouring units only, and never mg or t;
>   Stage 4 = any gap), **Level** picks the NUMBERS on them. So a Stage 3 class
>   can still meet spicy decimals on L and mL.
> * **Section D's whole point is the EQUAL pairs.** Roughly one comparison in
>   four is genuinely equal (2.5 km vs 2500 m), because a student reading only
>   the digits will always call it “<”. Do not “fix” the frequency down.
> * **TWO multiplier pools, and the difference matters.** `poolFor(level, k,
>   forPicture)`: the DRAWN pool obeys the teaching tool's constraints (0.25 ≤
>   lam ≤ 12, |lam−1| ≥ 0.1) so the picture works; the TEXT pool is wider,
>   which is where `8886 mL = 8.886 L` lives. Both cap decimal places at
>   `log10(ratio)` so the smaller unit always lands whole.
> * **The printed jump needs FOUR extra limits the board does not** — it gets a
>   quarter of the width. Ratio ≤ 10 000, lam ≤ 6, |lam−1| ≥ 0.3, and its own
>   620-unit viewBox (a 1000-unit one shrank the type to nothing). It also
>   **draws no zeros**: the closed left end says zero already, and on a
>   half-page card the two zero labels sat on top of the anchor.
> * **Fill-the-line ticks are BUCKETED, not just min-gapped.** Random picks with
>   a minimum gap still clump — five ticks landed at 1, 6, 7, 8, 9 and left half
>   the line empty. One tick per bucket, jittered inside the middle of it, is
>   irregular (the point) AND spread (legible). Grids must be fine enough to
>   jitter in: with E=1 at tenths there are only 10 slots and four ticks are
>   FORCED onto 2, 4, 6, 8, which put two identical lines on one page. Hence
>   `SPAN_DEC` prefers finer grids and the dedupe key for a line is its TICK
>   PATTERN ALONE, ignoring units.
> * **The given side ALTERNATES down every line** — that is what makes one
>   picture ask for both directions.
> * **Reasoning prompts are TAGGED by measure** (`fam`), because a
>   capacity-only sheet arguing about kilometres is a sheet nobody reads. Keep
>   at least two per family so a one-measure paper can vary them.
> * **The larger unit is on TOP**, matching the teaching tool. Jeff's original
>   sheet had mL on top; consistency with the board won.
> * **Nothing on the student half is coloured** — these get photocopied. The
>   only colour is the answer key's green.
> * **Gotchas:** every printed value is length-capped (≤ 9 characters) or a long
>   one wraps and makes a card taller than the row the packer measured;
>   comparisons use `baseOf()` (scale to whole thousandths FIRST) because
>   `12.06 * 1e9` carries fuzz that made two genuinely equal amounts compare
>   unequal; and the pagination heights are NaN-proofed so a zero-layout
>   environment cannot produce a nonsense budget.
> * **Verified headlessly** (jsdom, 71 checks): 2240 generated questions
>   re-derived independently (including that every printed `<` `=` `>` is the
>   true relation and never compares two values in the same unit), 5337
>   multipliers for exactness and whole smaller-unit values, 672 number lines
>   for tick spread/alternation/wholeness, rendered pages inspected for answer
>   leaks on the student half, section lettering, question numbering, the
>   trilingual rendering in all three languages, template completeness across
>   EN/AR/FA, every option toggle and Reset. Audited again under Playwright for
>   real layout: no page overflows its A4 box, no question is lost or
>   duplicated when a section splits, non-final pages run 95–97% full, and the
>   Arabic and Farsi papers were screenshotted.
> * **Wired into the homepage** (`index.html`): a full *Interactive Tool* card
>   and a *Worksheet Creator* mini card, so both appear under the nav's
>   Interactive Tools / Worksheet Creator tabs and in search. Their
>   `data-search` text spells the units out in FULL (millilitres, kilograms —
>   a teacher does not type "mL") and carries all five outcome codes and both
>   stage words, since a card can only hold one `data-stage`.
> * **Housekeeping done at the same time:** the hardcoded `.group-count` pills
>   on the homepage had drifted — worksheet-creator said 18 for 24 cards and
>   online-quizzes said 20 for 23, both wrong BEFORE this change. All three
>   (with interactive-tools 19 → 26) now match the cards. **They are hardcoded,
>   not computed** — the live counts are only on the chooser tiles
>   (`refreshCatCounts`), so a new card means editing the pill by hand.
> * **TODO:** the AR/FA strings want a fluent proofread (same as the other
>   creators). A **cubic-units section** (isometric cubes — how many small cubes
>   fill the big one, leading to 1 cm³ = 1 mL) was scoped from Jeff's original
>   sheet and deliberately left out of v1.

> **NEW (2026-08-26, session — being pushed): MULTIPLYING FRACTIONS — AREA
> MODEL.** A new Stage 4 teaching tool at
> `interactive-tools/stage-4/number/multiplying-fractions-area-model/index.html`
> (self-contained inline CSS/JS, same shell/tokens as the other Stage 4 fraction
> tools). ONE unit square is cut into columns by one fraction and into rows by
> the other; the answer is the rectangle where the two shadings cross.
>
> **Design rule for this tool: the SCREEN carries the picture, the TEACHER
> carries the words.** A first build put a "what the picture says" receipt panel
> beside the square and a paragraph of narration per step; both were cut on
> teacher feedback (2026-08-26) as too busy. What is left is the square, the two
> edge labels, a ≤48-character cue, and one line of maths. A headless check
> ENFORCES the cue length — do not let explanation creep back in.
>
> * **Five reveals, and only five** (ids `whole,across,down,name,answer`):
>   `whole` (the blank square under a "1 whole" bracket — the first click is
>   deliberately the empty unit) → `across` (the SECOND fraction, light blue —
>   cut into d columns, shade c) → `down` (the FIRST fraction, also light blue,
>   **darker where the two overlap**) → `name` (every cell in the whole square
>   carries its own unit fraction: dark inside the overlap, pale outside — this
>   is where the denominator comes from) → `answer`. Shaded once = light,
>   shaded twice = dark, so the picture explains itself without a legend.
> * **The answer step CLEARS the piece names** and shows the product alone
>   (a×c/b×d) on a white plate in the middle of the overlap. It does NOT
>   simplify. If the answer simplifies, a **Simplify** button appears in the nav
>   row (key `m`); pressing it re-groups the picture and the button becomes
>   **Undo**. Simplifying is a THING THAT HAPPENS TO THE PIECES, never a line of
>   text: the pn small pieces slide to new homes, the square is re-cut into sd
>   bigger parts with bold rules, the edge brackets come off (they no longer
>   measure those fractions), and the plate gains "= sn/sd". Leaving the step,
>   changing the problem or Start again all drop it.
> * **How the re-grouping is computed** (`blockSplit`): split sd into x·y with
>   x | acrD and y | dwnD, giving sd equal BLOCKS each holding exactly g whole
>   pieces. Such a split always exists because sd divides acrD·dwnD (distribute
>   each prime's exponent between the two). `targetCell(k)` places piece k in
>   block floor(k/g); `sourceCell(k)` is where it started inside the overlap;
>   the difference drives a `slideIn` transform. Do NOT replace this with "shade
>   the first sn columns" — the pieces do not tile a column unless sd | acrD.
> * **The number line is OPT-IN** (Settings › Show number line, default OFF, or
>   the `n` key) and it tells the SAME story one dimension down, in step with the
>   square: at `across` the line is cut into d and c of them shaded, with its
>   name above; at `down` that shaded length is broken into b parts and the
>   answer's worth darkened; at `name` the cut is carried across the whole line
>   (skipped past 30 pieces — it turns into a hairbrush); at `answer` the point
>   is dotted and named below the axis, and Simplify re-cuts it into sd parts
>   and renames the point. It never shows all three values at once. **When it is
>   on the SQUARE SHRINKS** — `layout()` swaps a whole geometry set (`G`) and the
>   viewBox (`VB_PLAIN` 610 tall / `VB_LINE` 700), which is the only reason the
>   two never collide. Nothing in the draw code may use a fixed square constant;
>   read `G.x/G.y/G.s/G.r/G.b/G.ly`.
> * **"Read it the other way"** (button, or `s`) transposes the picture — same
>   rectangle, factors swapped. Commutativity as a fact about a shape.
> * **Decimal layer on the SAME model** (Settings › Decimals and percentages).
>   The randomiser's **Tenths** tier forces both denominators to 10 and switches
>   the labels on, so 0.4 × 0.6 is a 10×10 grid of hundredths. `decStr()` gives
>   an EXACT terminating decimal where one exists and `≈` otherwise.
> * **Randomiser tiers:** Unit fractions → Simple (bottoms 2–6) → Any proper
>   (2–12) → Answer simplifies → Tenths.
> * **Proper fractions only** (bottoms 2–12) so the square is exactly one whole.
>   Mixed numbers would need a grid wider than 1 — a real extension, and the
>   bridge to expanding brackets.
> * **Predict mode was REMOVED** in the redesign (it hung off the old always-on
>   number line). If it comes back it belongs as an extra step BEFORE the blank
>   whole, shown only when the line is on.
> * **Gotcha:** the stylesheet's `.model text{font-family:var(--mathFont)}` beats
>   a `font-family` presentation ATTRIBUTE, so UI-font labels must set
>   `e.style.fontFamily` inline or every label comes out serif.
> * **Verified headlessly** (jsdom, ~336k checks): every a/b×c/d with bottoms
>   2–12 re-derived independently, including that the picture's two counts ARE
>   the numerator and denominator; the reveal is exactly five steps in that
>   order; step 1 is a bare square; the piece names appear at step 4 and are
>   GONE at step 5; **the answer never appears before step 5** and carries no
>   "=" until Simplify (asserted via `[data-role="answer"]`, not string
>   sniffing); for all 3145 simplifiable pairs the block split exists, blocks
>   hold exactly g pieces, and every piece lands on its own cell inside the
>   first sn blocks; the Simplify/Undo button states; swap = commutativity;
>   decimal/percentage naming with exact round-trips; the number-line group
>   (`[data-role="line"]`) only ever grows; the cue stays <= 48 characters.
>   Screenshotted through Playwright at every step, including a real
>   click-through of Simplify and Undo.
> * **The WORKSHEET CREATOR** is
>   `worksheet-creators/stage-4/number/multiplying-fractions.html`. Five lettered
>   sections, each handing the student a different amount of the model, which is
>   the whole design idea: `shade` (a square already cut both ways — shade it)
>   → `finish` (only the SECOND fraction is cut and shaded; the student makes
>   the other cuts) → `read` (a shaded model, write the multiplication —
>   backwards) → `nopart` (a BLANK square; the student cuts it up) → `nomodel`
>   (plain fluency, one line per question, no picture). A `count` section
>   (fill in b×d and a×c) was built and then **removed on teacher feedback
>   2026-08-26** — do not add it back without asking.
>   Four spice levels (sweet = unit fractions; mild never simplifies; medium
>   sometimes; spicy always), a simplest-form step, and a misconception to argue
>   with at the foot of every page. **Model sections cap b×d at 48** (`MODEL_CAP`)
>   so a square is still shadeable by hand; `nomodel` may go higher.
>   - **THREE model cards per row, always.** The square is the point, so it gets
>     the width; the size selector changes the SQUARE (52 / 46 / 38 mm), never
>     the column count. Only `nomodel` packs more across — and it drops a column
>     when the simplest-form box is on, because that adds a whole extra fraction
>     to a one-line card. Its cards also `flex-wrap`, so they can never spill out
>     of a column (they did, and got clipped, before that was added).
>   - **Trilingual EN / AR / FA** (`langSel`, persisted as `mmt-mulf-ws-lang`),
>     same convention as the other creators: chosen language on top, English
>     beneath, numerals and fractions Western and LTR inside `<bdi>`. Two
>     gotchas, both found in render: the simplest-form note must be joined to the
>     instruction **per language** before `TR()`, or the heading prints four
>     alternating lines; and the ✎ has to live inside each translation, or the
>     block-level target-language line pushes it onto a row of its own.
>   - **The answer key re-renders the models as `full`**, so the teacher marks
>     the picture, not just the numbers. Same square size, so pagination is
>     unaffected.
>   - **There are NO boxed numerator/denominator slots.** The student gets an
>     equals sign and a ruled line, nothing more. Boxed slots were built first
>     and **removed on teacher feedback 2026-08-26**: they make children ask
>     “what goes in this box?” instead of thinking about the question. Do not
>     reintroduce them. The Read section gets one full-width line and the
>     student writes the whole multiplication; on a key the line is replaced by
>     the answer in green. Nothing on the page hints at which answers simplify.
>   - **Question counts are PER SECTION** (`nShade`, `nFinish`, `nRead`,
>     `nNopart`, `nNomodel`), not one global total — a teacher wanting 4 shaded
>     models and 30 fluency questions can have exactly that. Each card's toggle
>     and its number box stay in step (typing 0 switches the section off;
>     switching a section on fills in a sensible default), and a live pill shows
>     the total. **Every section climbs its OWN spice ladder**, so a short
>     section still runs sweet → spicy inside itself.
>   - **The probe is measured TWICE, student and key, and the larger kept.**
>     Both halves share one pagination, and an answer written into a key card
>     can make it taller than the blank one it mirrors.
>   - **Packing is measured, then GREEDY.** An earlier version tried to even the
>     pages out by packing to the average section cost; with five small sections
>     that average is barely one section, so every page came out holding one
>     section and two-thirds white. Pages now run 95–99% full. The reasoning box
>     is `flex:1 0 auto` and STRETCHES into whatever the last page leaves (capped
>     at 96mm so a light page does not become a full page of ruled paper), so its
>     natural height — which the packer reserves — must stay modest: that is why
>     `.exSq` is 26mm and `.ruled` is a repeating-gradient at a fixed handwriting
>     pitch rather than a fixed number of `<span>` rules.
> * **Wired in:** both are filed under **MA4-FRC-C-01** in
>   `resources/toolLinks.js` (Teacher tool + Worksheet maker) with mini cards on
>   the homepage. The teaching tool's **"Tools ▾" menu holds exactly two rows** —
>   a live *Worksheet Creator* link and a greyed-out *Student Quiz* — and the
>   headless harness asserts that shape. The four other Stage 4 fraction tools
>   still link TO the teaching tool from their own menus. No student quiz yet;
>   see §8.

> **NEW (2026-08-20, session — being pushed): ADDING AND SUBTRACTING FRACTIONS
> family.** The teaching tool
> (`interactive-tools/stage-4/number/adding-fractions/index.html`, built the
> night before as "Adding Fractions") grew up and gained its two siblings:
>
> 1. **Teaching tool upgrades.** (a) The EQUIVALENT FRACTIONS now appear in a
>    band between the joined bar and the number line once the split step is
>    reached (e.g. 3/6 + 2/6 under their segments; subtraction writes −C/D
>    inside the pink hatch) — the line moved down to make room (viewBox 436).
>    (b) **Negative answers allowed**: the take-away may exceed the start; the
>    axis extends to −1 (`axisMin()`), sign-aware fraction rendering everywhere,
>    the swap/validation removed, narration adapts ("straight past zero").
>    (c) Below-line labels sit lower and the landing tick is shorter, so labels
>    like 17/20 no longer collide with ticks. (d) A "Tools ▾" menu links the two
>    siblings. Retitled **Adding and Subtracting Fractions**.
> 2. **Student quiz** `online-quizzes/stage-4/number/adding-subtracting-fractions.html`
>    (registry id `adding-subtracting-fractions-quiz`). Sweet/Mild/Medium/Spicy,
>    15 questions; the ladder raises the RENAMING demand while the model stays —
>    Sweet same denominators, Mild related (one bar re-splits), Medium unrelated
>    (both re-split, improper sums, simplifying), **Spicy = Medium with NO model
>    + take-aways that pass zero** (negative answers). Estimate-first (drag the
>    marker, never marked), then the bars, then an optional reveal (tagged
>    `usedRenameReveal`) on **every modelled level — Sweet ("Show the pieces"),
>    Mild and Medium ("Show the renaming")**; what disappears at Spicy and Extra
>    hot is the model itself. The reveal is a **back/forward arrow pair** (forward
>    disabled once revealed, back greyed until then) and the pieces ANIMATE
>    falling into place and lifting back out (slideIn/slideOut on the strip
>    segments, faded ticks/labels) instead of snapping; the same smooth BACK now
>    exists on the teaching tool (`state.animExit` + exit classes slideOut /
>    tickOut / fadeOut / popOut — one-step Back plays the current step's exit,
>    then lands). A **fifth level, Extra hot** (`extrahot`): coprime denominator
>    pairs, both <= 10, product >= 18, and BOTH fractions in simplest form
>    (2/6 would quietly reduce to 1/3) — e.g. 3/8 + 4/7, where the new unit is
>    the denominators multiplied; no model, improper sums + negative take-aways.
>    The MathLive box sits on the equation's own line, vertically CENTRED with
>    it (padding only — a min-height taller than the content top-aligns the
>    fraction), and the fraction button + its translated "Click to enter a
>    fraction" hint sit in their own centred row ABOVE the whole question card
>    (`#fracBarRow`, revealed with the field, hidden in the estimate phase and
>    when MathLive fails to load); landing labels drop a row near endpoint
>    labels ("1 whole"). **Answers are entered in a MathLive fraction editor** —
>    the Adventure's MathAnswerInput pattern trimmed to ONE fraction-template
>    button (`\frac{#?}{#?}`, so a typed whole number stays outside → mixed
>    numbers work), menu/keyboard icons hidden, Enter captured; loaded from
>    jsDelivr (`mathlive@0.101.2`), and if the CDN is unreachable the plain
>    typed input silently remains. **Never set `display`/flex on `<math-field>`**
>    — it breaks MathLive's own hit-testing and the first keystroke after a click
>    is swallowed (cost a debugging round); size it with min-height + padding.
>    Marking reads the LATEX (never ascii-math,
>    which flattens "1 3/20" to "13/20") via `latexToEntry()`, handling
>    MathLive's brace-less `\frac44` form. Matched as EXACT rationals,
>    any equivalent form (10/12 = 5/6 = mixed); one attempt per question. Carries
>    the byte-identical v2 login block (now **eleven** quizzes — §8 updated).
>    **Trilingual EN/AR/FA** (same convention as the Fractions Number Line Quiz:
>    selected language on top, English beneath; maths/numerals stay Western/LTR;
>    lang toggle in the top row, persisted as `mmt-asf-lang`; non-English
>    attempts tagged `lang:ar`/`lang:fa` in `types[]`).
> 3. **Worksheet creator** `worksheet-creators/stage-4/number/adding-subtracting-fractions.html`.
>    Level ladder (same/related/unrelated/mixed spice), add/sub/both, past-1-whole
>    and negative toggles, answer key. "Show the model" prints the two bars in
>    their own units above a number line already cut into the COMMON unit with
>    the start marked (the answer is NOT marked — counting on/back is the work;
>    the count-on arrow hint was removed on teacher feedback); an **Extra hot
>    tier** (value `coprime`) mirrors the quiz's fifth level — coprime pairs
>    <= 10 (model pool capped at product 20 for readable ticks), its own dark-red
>    badge, and Mixed spice now deals a ladder of all FOUR tiers;
>    2×4 per A4 with the model, 3×6 without. (A "Fade the model" option that
>    scaffolded only the first half was removed on teacher feedback 2026-08-20 —
>    unnecessary; run two papers instead.) The control panel is laid out in three
>    full-width BANDS — "The paper" (level / operation / count / language in an
>    auto-fit grid), "Options" (the toggles in one wrapping row) and the action
>    buttons — so nothing is orphaned when the window narrows.
>    A **Worksheet language** select (EN / AR / FA,
>    persisted as `mmt-asf-ws-lang`) prints every card instruction, the Answer
>    label and Name/Date bilingually — Arabic or Farsi on top, English beneath —
>    re-rendering the SAME questions on change.
>
> All three are filed under **MA4-FRC-C-01** in `resources/toolLinks.js`, mini
> cards added on the homepage, quiz registered in `mmtToolRegistry.js`
> (masteryTopic `adding-subtracting-fractions`).
>
> **NEW (2026-08-18, session — DEPLOYED, commits `34cbb73` / `9d962b3` /
> `5c9029e`): FRACTION TO PERCENTAGE family, a shared quiz SIGN-IN BANNER, and
> per-kind RESOURCE ICONS.**
>
> 1. **Fraction to Percentage.** The teaching tool
>    (`interactive-tools/stage-4/number/fraction-to-percentage/`, built the night
>    before) now has two siblings —
>    `worksheet-creators/stage-4/number/fraction-to-percentage.html` and
>    `online-quizzes/stage-4/number/fraction-to-percentage.html`. The tool's
>    "Tools ▾" menu holds ONLY those two. All three are filed under
>    **MA4-FRC-C-01** in `resources/toolLinks.js`, so they appear on Resources by
>    Stage → Stage 4 → Fractions, Decimals and Percentages.
>    - *Worksheet:* "Show number line" ON prints the tool's FIRST REVEAL — whole
>      partitioned, fraction marked, shaded distance, blank under the tick — 2×4
>      per A4; OFF is the plain conversion card, 3×6. The tier is re-checked
>      AFTER reducing, so a "Friendly" question can never arrive recurring.
>      Denominators cap at 20 when the model shows, or ticks become unreadable.
>    - *Quiz:* 15 questions, Sweet / Mild / Medium / Spicy (**Spicy = Medium's
>      bank with NO model**). Each model question runs estimate → a HELD beat to
>      read the estimate → placement → one part named (100 ÷ d) → the student
>      counts on. **No unit fractions in any bank** — with the first part
>      revealed, 1/d would BE the answer. Recurring answers accept `66 2/3`,
>      `200/3` or `66.7` and reject `66.6`. One attempt per question, so the
>      score is a true /15; the estimate is never marked.
>
> 2. **Shared quiz login block v2.** The **ten** quizzes carrying
>    `mmtLoginOverlay` now hold a BYTE-IDENTICAL copy. To change it: edit the
>    copy in `online-quizzes/stage-4/number/fraction-to-percentage.html`, then
>    re-apply to the other nine by replacing the span from
>    `<!-- ===== MMT student-code login` to the `</script>` after
>    `window.MMTMode=`. New in v2:
>    - a status chip painted into **`#mmtAuthSlot`** (added beside each quiz's
>      Reset button) — "Signed in as NAME", or "Guest mode" + a Sign in button
>      that reopens the overlay. It sits in the page's own flow so it stays
>      BEHIND the quiz's modals instead of bleeding over them;
>    - `window.MMTAuth { mode, student, name, signedIn, signIn, certTail, shareLine }`;
>    - certificate wording that follows the sign-in state — **Google Classroom is
>      mentioned only when nothing is being saved**. The block rewrites every
>      `.certSub`; a quiz's OWN certificate / clipboard / canvas text calls
>      `MMTAuth.certTail()` or `.shareLine()`.
>    **Firestore rules did NOT need changing** — the live `achievements` block
>    already allows create for the signed-in student, and these write that same
>    shape. Do not re-investigate this.
>
> 3. **Resources by Stage icons.** Uploaded files badge with a TEXT label, so a
>    GLYPH badge now means "this opens a page" and the drawing says which kind:
>    teacher tool (screen + cursor), student quiz (clipboard + tick), worksheet
>    maker (ruled sheet), lesson plan (open book), flip/flash cards, game (die).
>    Edit `KIND_VARIANT` / `KIND_ICON` in `resources/index.html`; a `kind` with
>    no entry falls back to the old globe.
>
> **Bridge gotcha (cost an hour):** a Claude session that dies mid-write leaves
> `.git/index.lock` / `HEAD.lock` behind, and the desktop-bridge shell can only
> `mv`, never delete — so git then refuses every commit with "Another git process
> seems to be running". Check `find .git -name '*.lock'` and clear them in
> Terminal. The bridge also has NO network, so `git push` must be run by hand.
>
> **NEW (2026-08-17, session — being pushed): STAGE 3 MULTIPLICATIVE RELATIONS
> + GEOMETRIC MEASURE.** Two more Stage 3 banks, taking the stage to **6 of 8**
> topics. **Geometric Measure** (18 types) reuses the linear, angle and length
> engines. **Multiplicative Relations** (21 types) needed the one genuinely new
> engine, `engines/array-area/array-area-engine.js`, which draws four things:
> an array, an area model (build it, read it), a factor-rectangle set, and a
> hundred chart with multiples shaded. Twelve of its twenty-one types carry a
> figure, because "use partitioning and place value to multiply" is a claim
> about a picture. Division reuses the SAME rectangle with the quotient
> missing, so the inverse is visible rather than asserted.
> Every Stage 3 bank now has its own harness in `assessment/exam-builder/tools/`
> (`node tools/stage3-<topic>.mjs`) that re-derives every answer independently
> of the bank — the new `stage3-multiplicative.mjs` caught a live defect, where
> `a − b × c` could evaluate negative (Stage 3 has no integers yet); the bank
> now builds the product first and places the start number above it.
>
> **NEW (2026-08-04, session — being pushed): REVISION GENERATOR overhaul +
> Stage 3.** Big session on `assessment/exam-builder/` (the "Revision Generator"
> on the homepage). Three strands:
>
> 1. **Print/layout rules, all universal across the five templates.** Stacked
>    fractions no longer spill into the line above (`--frac-scale` /
>    `--frac-leading` in `hsc-template.css`); diagrams are sized at a CONSTANT
>    SCALE from their own ink so a label is the same physical size in every
>    question (`fitDiagramSvg()`); tables, diagrams and answer rules all align
>    with the prompt text via `--content-indent`; topic bands can never be
>    stranded from their questions; an expression that ends a prompt is set on
>    its own line and is never split; thousands separators are non-breaking.
>    `styles/print.css` now suppresses the "A4 preview" watermark.
> 2. **The worksheet template was rebuilt.** Answer space is a KIND, not a
>    t-shirt size — see `utils/answer-space-rules.js` `resolveAnswerSpace()`:
>    a short answer gets a small inline box, working gets ruled lines sized by
>    marks, and a question answered on its diagram gets nothing. Same paper went
>    from 61 pages to 20. Two columns, like the textbook template.
> 3. **STAGE 3 (Years 5–6) added.** Stages are now DATA (`STAGES` registry in
>    `app.js`) rather than hardcoded pairs, so a new stage is one entry. **Five**
>    banks built so far — Represents Numbers, Additive Relations, Fractions,
>    2D Space and Area, and **Geometric Measure** (18 types: coordinate plane in
>    one and four quadrants, metric length, perimeter, protractor reading, and
>    angles on a straight line / at a point — reusing the linear, angle and
>    length engines, no new engine needed). See
>    `assessment/exam-builder/docs/stage-3-syllabus-reference.md`, which is the
>    source of truth for scope, outcome mapping and the calibration conventions
>    every further Stage 3 bank should follow.
>
> New `assessment/exam-builder/tools/` harnesses (plain `node`, no deps except
> `picker.mjs` which needs jsdom and skips without it), plus `layout-check.html`
> which renders real questions in the browser and measures the boxes.
>
> Last reviewed: 2026-08-26. **All LIVE** — the Adventure now has **14 Stage 4
> topics** (deployed 2026-07-08, commit `aad2142`): the Phase 3A–3G expansion
> (Ratios & Rates, Length, Equations, Probability, Indices, Linear) PLUS Angle
> Relationships (3G), Properties of Geometrical Figures (3H) and Data
> Classification & Visualisation (3I). Also live: schoolyard NPCs now default to
> a RANDOM Stage 4 topic (a teacher task still overrides). `adventureManifest.js`
> lists all 14 topics and matches the live game.
>
> **NEW (2026-07-22, session — deployed): portal UX + teacher-visibility + game
> compass.** (1) **Login readiness on both portals** (`portal/teacher/` +
> `portal/student/`): the Sign in button starts disabled ("Connecting…" + spinner)
> until the page scripts/Firebase SDK load, a progress bar runs through BOTH
> sign-in AND the dashboard data load (no more mid-load flip back to a clickable
> "Sign in"), and a 12s safety net prevents a lockout. (2) **Portal→game sign-in:**
> the student dashboard "Play" link now carries `?code=` so the game auto-signs-in
> (game side rebuilt). (3) **Results & Analytics Topic column** shows the actual
> challenge/mission name for Adventure rows (e.g. "The Round-Up") instead of a
> generic label — display-side, so existing rows are fixed too. (4) **Teacher
> dashboard Refresh button** reloads results/completions and updates an open
> Results / Manage Tasks view in place. (5) **Farm progress now reaches the
> teacher:** the game uploads any farm set finished while signed in, and back-fills
> locally-earned farm trophies on sign-in (see the game repo CLAUDE.md). (6)
> **Task navigation compass** in the Adventure — a top-of-screen arrow to the next
> teacher task (see the game repo CLAUDE.md). Deployed via commits `8fae9af` /
> `9df6990` / `bae6a94`.

> **NEW (being pushed 2026-07-08):** a **Fraction Bar + Number Line** teacher
> interactive tool (`interactive-tools/stage-4/number/fraction-bar-number-line/`)
> with a "Tools ▾" menu, plus two student pages in `online-quizzes/stage-4/number/`:
> the **Fraction Thinking Explorer** (open shuffler) and the **Fractions Number
> Line Quiz** (guided 8-stage progression; file kept as `fraction-thinking-quest.html`).
> The Quiz is **trilingual (EN/AR/FA)** and now **randomises every stage's values**
> each attempt (same learning intention). Both student pages are registered in
> `mmtToolRegistry.js`. See §5.
> Full details: the game repo's CLAUDE.md (per-phase sections + "Schoolyard
> default topics").
> **The Adventure's "Fraction Farm"** (deployed 2026-07-18, commit `0ec63a1`)
> — a THIRD region (large late-afternoon farming world, portal BEHIND the
> island spawn) with in-world fraction challenges, each 15 rounds +
> local-only bests + a trophy stand (trophy.glb): **Fence Challenge**
> (fraction of a length on a locked side-on number-line view, banded points
> + BULLSEYE), **The Round-Up** (f/d/% OF AN AMOUNT — herd cows into a pen;
> herd regroups into equal groups), **Order the Parts** (order f/d/% — swap
> carrots, confetti/reveal), **Crate Packing** (HCF as biggest common group
> size — animated fruit splitting, spill = remainder; host Peck the Bird).
> Also live: portal renames ("Fraction Farm" / "Retrieval Practice
> Playground"), rigged main1.glb player (Space = jump, Shift = run),
> name-only welcome screen (character creator retired).
> **NOT yet deployed (built 2026-07-18, game source): The Milk Splitter** —
> terminating vs recurring decimals: the machine performs the division live
> (digits grow, tank drains; recurring = endless drip loop 🔁), predict
> STOPS/REPEATS then pick the dot-notation jug; host Milkman Pearce + a
> Meshy milk-truck.glb. Needs `npm run build` → copy `dist/.` → push.
> Game-source checks 391 → 425, all passing. Full details: the game repo's
> CLAUDE.md (F1–F8, W7).
>
> **NEW (built 2026-07-22, TEACHER PLATFORM v2 — being deployed):** the Teacher
> Platform (`portal/teacher/index.html`) was redesigned **button-first** (a home
> screen of tiles; every action opens a pop-up window). New capabilities, all
> keeping the secure server-authed model:
> - **Add Student** now supports **bulk** (paste one "First Surname" per line).
> - **Saved classes** — new callables `createClass` / `setClassActive` + a
>   `classes` collection (a teacher reads only their own). Classes now persist
>   (even empty) instead of being derived from students.
> - **Set Dashboard Task** — assign online quizzes to a class with a due date via
>   new callables `createDashboardTask` / `updateDashboardTask` /
>   `setDashboardTaskActive` + a `dashboardAssignments` collection. The **student
>   portal** shows a **task pop-up** on login (+ a "Tasks set by your teacher"
>   section). A task can be a **whole quiz** OR a **custom sub-topic subset**: the
>   portal opens a quiz's existing "Create student quiz link" builder in a pop-up
>   and reads the generated link back (same-origin), storing it site-relative.
>   Only the 4 quizzes with a builder support subsets (integers, angles, fdp,
>   algebraic-techniques).
> - **Set Adventure Task** — reworked into locations (Number Island / Retrieval
>   Practice Playground / **Fraction Farm**). Farm challenges are now assignable
>   (see below). Number Island wording shows Pip = Addition & Subtraction facts,
>   Alby = Multiplication facts, Fern = Division facts (portal display only).
> - **Fraction Farm Adventure tasks** — a farm task = an `adventureAssignments`
>   doc with `location:"farm"` + `challengeId` (the game reads it, shows an
>   in-world objective, and writes a cloud completion tagged with the task id).
>   Needs the game built + pushed. Full game side: the game repo's CLAUDE.md
>   (DONE 2026-07-22 — Fraction Farm teacher tasks).
> - **Rules:** the live rules now include `adventureAssignments`,
>   `dashboardAssignments` AND `classes` blocks (an earlier go-live copy was
>   missing `adventureAssignments` — restored). `firestore.golive.claims.rules`
>   in the website repo matches the live rules.
>
> **NEW (2026-09-13): MMT SCREEN — a classroom display board at `/mmt-screen/`.**
> Jeff's own replacement for the Classroomscreen subscription, in MMT styling.
> Reached from the homepage by the violet **MMT Screen** nav pill and a hero
> button. Plain static files, no Firebase, no sign-in, no build step — it
> deploys with the rest of the site.
>
> * **IT IS A HOST PLUS A REGISTRY, NOT ONE BIG PAGE.** `mmt-screen/app.js` owns
>   the board (placement, drag, resize, z-order, saving, screens, backgrounds)
>   and knows NOTHING about any widget. Each widget is one ES module in
>   `mmt-screen/widgets/` exporting a definition object; `widgets/index.js` is
>   the registry. **Adding a widget = write the module, import it, add it to the
>   `ALL` array. Nothing else changes** — not the host, not the HTML, not the
>   dock. The contract is documented at the top of `widgets/index.js`. This is
>   the one convention in this folder worth defending: the moment a widget needs
>   a special case in `app.js`, the thing stops being extensible.
> * **THE STATE OBJECT IS THE SAVE FILE.** Everything on screen derives from
>   `state`, and `state` is what goes to `localStorage` under `mmtScreen.v1`
>   (debounced 250ms — a test that reads storage sooner than that races it).
>   A widget that keeps a setting in a closure instead of calling
>   `ctx.setState()` loses it on reload and there is no second mechanism.
> * **WIDGETS SAVE SETTINGS, NEVER LIVE TICKS.** The timer saves its mode and
>   its SET duration; how far through a run it is, it does not. A countdown that
>   restores itself mid-count after a reload is worse than useless — the teacher
>   has moved on and the board is lying about the time left.
> * **NEW WIDGETS SCAN FOR A FREE SLOT**, they do not cascade. Cascading was the
>   first build: adding four widgets in a row made a pile the teacher had to
>   drag apart before the board was usable, and the fourth landed over the
>   third's buttons so it looked broken. `freeSpot()` only cascades when the
>   board genuinely has no gap left.
> * **THE DRAWING LAYER IS A SINGLETON WITH AN OFF MODE, AND ESCAPE PUTS THE PEN
>   DOWN.** It is fullscreen and above every widget (which is the point — you
>   have to be able to ring a number on the timer), so while the pen is live the
>   canvas swallows every click and nothing on screen explains why. Escape was
>   added after a Playwright run got stuck exactly there.
> * **STROKES ARE STORED AS FRACTIONS OF THE VIEWPORT, NOT PIXELS OR A BITMAP.**
>   A bitmap has to be stretched or thrown away every time the window changes
>   size, and the window changes size every time this is plugged into a
>   projector. Points redraw crisply at any size and a stroke drawn on the
>   laptop lands in the same place on the board. Capped at 400 strokes so a
>   day's annotation cannot fill the storage quota.
> * **SCALING IS DONE IN JS (`fitUnit` sets `--u`), NOT WITH CONTAINER-QUERY
>   UNITS**, so it still works on the older Chrome/Edge builds on school
>   desktops.
> * **THE NAME PICKER DEFAULTS TO NO-REPEATS** and saves the used pile. A picker
>   that can call the same student three times while another is never called
>   produces a visibly unfair lesson and the class notices within a week.
> * **THE MMT TOOL LAUNCHER HAS NO LIST OF TOOLS IN IT, AND MUST NEVER GET ONE**
>   (`widgets/launcher.js`, shipped 2026-09-13). It `fetch`es the site's own
>   `/index.html` and reads the `a.resource-card` elements out of it with
>   `DOMParser` — all 111 cards already carry href, title, `data-type`,
>   `data-stage`, `data-topic`, the outcome code and Jeff's own `data-search`
>   keyword string. A hand-kept copy would be a second catalogue that rots:
>   every new tool would be missing from the board until someone remembered to
>   add it twice, and nobody remembers the second time. Notes on it:
>   - **The nav is parsed too.** Mills Maths Adventure, Resources by Stage and
>     the dashboards are top-level destinations with NO card — searching
>     "adventure" found nothing until `.nav-links a[href]` was added, which is
>     the most obvious test anyone would give it. Where a nav link and a card
>     share a URL the **card wins** (it has the stage, topic and keywords; the
>     nav link has a label and nothing else).
>   - **Homepage hrefs are SITE-ROOT relative.** Resolved against
>     `location.origin`, not the current page, or every link 404s under
>     `/mmt-screen/…`.
>   - **`DOMParser`, not a regex** — the homepage mixes `Years 7&#8211;10` and
>     `Years 7–10` in the same attribute, and the parser decodes both to one
>     string so the stage filter does not end up with two of everything.
>   - **RESULTS ARE RANKED, not left in page order.** The `data-search` strings
>     are deliberately generous (the Length flip cards list "circumference"),
>     so unranked results answered "circumference" with *Length*. Title hits
>     outrank keyword hits ~10:1; page order only breaks ties.
>   - Cache-first from `localStorage` (`mmtScreen.catalogue.v1`), then a
>     background refresh, so it paints instantly and still picks up a tool
>     added last night. Favourites are starred and saved per widget; the search
>     box is deliberately NOT saved (a stale query at the start of a lesson
>     hides everything and looks broken).
> * **THE STARTER SAVES WHAT IS ON THE BOARD; THE TIMER DELIBERATELY DOES NOT.**
>   `widgets/starter.js` puts `current` AND `revealed` in the saved state,
>   because a starter is what thirty people are reading and writing about: a
>   projector blink or a lid-open must bring back the SAME problem, not a new
>   one that wipes out half the room's work. The timer is the mirror image and
>   the reasoning is in its own file. 43 built-in starters (problems, "which
>   one doesn't belong", true/false), no-repeats like the name picker, and it
>   WRAPS rather than announcing at 8:55am that it has run out. Jeff's own
>   starters go in through "Add yours" (blank line between, answer on an `A:`
>   line), are keyed `c<n>` against the bank's `b<n>` so adding one never
>   renumbers the bank, and get a "Mine" chip that stays hidden until he has
>   some. **A question is never labelled with its own opening words** — "Which
>   one doesn't belong?" and "True or false:" are both the kind AND the start
>   of the prompt, so `labelFor()` drops the label when the question already
>   says it.
> * **TIMER PRESETS STACK (2026-09-23, teacher request).** The first preset
>   press SETS the time; each further preset press in a row ADDS to it (10m,
>   10m, 5m = 25:00, capped at 5 h like +/−). Start, Reset, +/− or a mode change
>   ends the run, so the next preset sets afresh. One `stacking` flag in
>   `widgets/timer.js`. Test gotcha: the presets are `pointer-events:none`
>   until the card is hovered, so a forced click lands on nothing — hover first
>   or `dispatchEvent('click')`.
> * **THE RANDOM GENERATOR SAVES SETTINGS, NEVER THE NUMBERS**
>   (`widgets/maths-random.js`) — a reload gives back the generator you set up,
>   ready to roll, not a stale answer the class has already done. Five modes
>   (integers, dice, fractions, decimals, coordinates) and the settings are the
>   ones that change the MATHEMATICS: negatives in range, "fraction that needs
>   simplifying" vs "already simplest", proper/improper/mixed, first-quadrant-
>   only coordinates (which also excludes points ON an axis, since those are in
>   no quadrant at all). **Constrained draws use bounded rejection** — `draw()`
>   retries ~80 times then returns its best effort, so an impossible setting
>   (denominators up to 3, "needs simplifying") gives a slightly-wrong number
>   instead of a frozen board.
> * **PENDING SAVES FLUSH ON `pagehide` / `beforeunload` / hidden
>   `visibilitychange`** (app.js). The 250ms debounce stops a drag hammering
>   localStorage, but it also means the last quarter-second is still in memory
>   when the page goes away — and the way this page goes away is a teacher
>   shutting the lid right after changing something.
> * **THE QR CODE WIDGET ENCODES LOCALLY** (`widgets/qr-code.js`, 2026-09-16).
>   The encoder is Project Nayuki's qrcodegen, compiled from TS and vendored at
>   `widgets/vendor/qrcodegen.js` with one added `export default` — no CDN, no
>   QR API, the link never leaves the laptop. Bare domains get `https://`
>   prepended (phones treat a scheme-less address as text); `3.14`, `mailto:`
>   and plain text are untouched. The generated `code` is saved (a reload keeps
>   the same code); dark-on-white square modules only. Verified in Playwright by
>   decoding the on-board SVG and the downloaded PNG with jsQR.
> * **The dock icons must stay visually distinct.** Name picker (people) and
>   Random maths (two dice) shipped with the SAME icon and it was a coin toss
>   which one you hit; caught in a screenshot, not by a test.
> * **SAVING A SCREEN TO A TEACHER ACCOUNT (2026-09-13).** Teachers who already
>   have a code can press **Save** and open that screen on any computer. It
>   reuses the existing code exchange exactly as the portals do — no new auth,
>   no new functions. **NEEDS A RULES DEPLOY:** a `screens` block, in
>   `firestore.golive.claims.rules`, pasted into the Firebase console. Until
>   that lands, Save fails with a message naming the rules and nothing else
>   breaks.
>   - **`cloudSync.js` IS IMPORTED DYNAMICALLY, AND THAT IS NOT AN
>     OPTIMISATION.** It statically imports the Firebase SDK from gstatic. As a
>     static import anywhere in the board's module graph, a gstatic outage, a
>     school proxy blocking it, or no network at all would stop the WHOLE PAGE
>     loading — a timer and a traffic light taken out by a sign-in feature
>     nobody was using. `app.js` does `await import()` in a try/catch; if it
>     fails the two cloud buttons stay hidden and the board is untouched. There
>     is a Playwright case for exactly this (the container cannot reach gstatic,
>     so it tests itself).
>   - **SCREENS ARE WRITTEN DIRECTLY BY THE CLIENT**, unlike classes and the
>     assignment collections, which go through callables. A screen is the
>     teacher's own furniture — not identity, not student results, which is what
>     the server-side-only convention protects. The rules do the scoping: create
>     requires the new doc to carry the caller's own `teacherCode` AND the doc
>     id to start with it; update requires BOTH the existing and the incoming
>     doc to be theirs (without the second check a teacher could hand a screen
>     to somebody else's code); delete has no `request.resource` so it checks
>     the existing doc only.
>   - **THERE IS NO BACKGROUND SYNC — Save is a button.** The local save fires
>     on every drag frame; pointing that at Firestore would be hundreds of
>     writes to move one widget.
>   - **localStorage IS STILL THE AUTHORITY.** A saved screen is a COPY; opening
>     one writes it into local state and the board reads local from then on.
>     Nothing on the page ever waits on the network to paint. Opening a cloud
>     screen REPLACES the local screen of the same id rather than adding a
>     second one with the same name.
>   - **DRAWING STROKES ARE STRIPPED BEFORE SAVING** (`screenPayload.js`, kept
>     apart from cloudSync so the payload rules can be tested without Firebase).
>     A saved screen is the set-up; pen marks are this lesson's annotations and
>     nobody wants them over next period's board. They are also the only part
>     that grows without limit — a measured 6.3 MB for a well-drawn board
>     against Firestore's 1 MiB ceiling. Right behaviour and the size fix at
>     once. The name picker's class list IS saved: the same first-name data the
>     platform already holds, and a per-screen choice the teacher makes.
>   - `auth` gotcha already fixed once: `paintCloudChrome()` must NOT re-derive
>     the teacher from the cached profile. It did, so the auth callback could
>     never clear it — a cached session with a dead token showed a Save button
>     forever and every press failed with a permission error.
> * **WIDGETS FILL THEIR CARD (2026-09-13).** `fitUnit(el, {nw, nh})` scales
>   from each widget's OWN natural content size instead of a fixed base with a
>   ~2.2x cap, which is why a dragged-out widget used to sit in a lake of white
>   space: past roughly double, the contents just stopped growing. Two rules
>   learned the hard way:
>   - **The natural width must be MEASURED, not guessed.** The timer claimed
>     250, then 285; the presets row actually needs 310 at --u: 1, and until it
>     said so "20m" kept dropping onto a second line. The widest row in the
>     layout IS the natural width.
>   - **Everything that contributes to that width has to scale.** The chips had
>     `font-size: calc(var(--u)*12px)` but `padding: .2rem` — so the numbers
>     grew and the pills around them did not, and the layout stopped widening.
> * **`def.aspect` LOCKS A WIDGET'S PROPORTIONS** (width ÷ height of the whole
>   card) and `def.headOverlay` floats its header instead of letting it take
>   ~30px off the top forever. The traffic light uses both: it is now JUST the
>   light — the caption and hint are gone, because a light on a classroom wall
>   does not come with a paragraph, and the text was what forced a wide card
>   that was mostly empty. It fills 87% of its card at any size.
> * **THE TEXT WIDGET HAS A REAL FORMATTING BAR** — size stepper, B/I/U, text
>   colour, background colour and alignment as dropdowns, plus a second bar of
>   maths symbols (Greek · operators · relations · structures · arrows) that
>   opens under it. Four things in that file are non-obvious and each one was a
>   bug first:
>   - **The base font-weight must not already be bold.** It was 650, so the
>     browser judged the text already bold and the FIRST press of B set
>     `font-weight: normal`. 500 reads weighty on a projector and still counts
>     as not-bold.
>   - **Maths is inserted with the Range API, NOT `execCommand('insertHTML')`.**
>     insertHTML runs markup through the paste sanitiser, which with
>     styleWithCSS on rewrites classes into computed inline styles — a fraction
>     went in as a two-span stack and came out as a loose span carrying
>     `text-align:center; font-weight:650` with the numerator torn out.
>   - **The editable area is a plain block inside a centring wrapper.** Making
>     `.tx-body` itself a grid (to centre vertically) turned every element child
>     into a full-width grid item, so a fraction drew its bar right across the
>     box and forced a line break after itself.
>   - **Maths is spans and borders, not MathLive or KaTeX.** Every part stays
>     editable (click into a denominator and retype it), the saved state is
>     still just a string of HTML, and the board keeps no network dependency.
>     Stored markup is sanitised on load — it is the one field that round trips
>     through a database as markup.
> * **FONT SIZE APPLIES TO THE SELECTION** (2026-09-13). `execCommand('fontSize')`
>   only understands the seven legacy HTML sizes, so it marks the selection as
>   size 7 and those elements are rewritten to the real px value — and
>   `styleWithCSS` must be turned OFF for that one call or it emits a span and
>   leaves no `<font size="7">` to find. Two traps, each a bug first:
>   - **The number input steals the selection it is meant to resize.** The +/-
>     buttons cancel their own mousedown so the highlight survives, but a real
>     `<input>` has to take focus, so "highlight a heading, type 64" resized the
>     whole panel. The last real highlight (tracked via `selectionchange`, not
>     just keyup/mouseup) is restored before the size is applied.
>   - **Sizing the FIRST words leaves a phantom blank line.** Chrome
>     materialises the pending style as `<div><span style="font-size:…"><br>`
>     at the top of the editable, a moment AFTER the command returns — so an
>     inline check is too early to see it. `dropPhantomLine()` runs on every
>     commit and only removes a leading empty block that CONTAINS a sized span,
>     so a blank line typed with Enter is left alone.
> * **MATHS LIVES IN ITS OWN BOX** (`widgets/mathfield.js`). Loose structures in
>   the running text were wrong three ways at once — a fraction sat low against
>   the words, letters looked like prose, and nothing said where the equation
>   ended. One `.meq` container fixes all three because they are the same
>   question: is this text or is this maths? Hard-won details:
>   - **Alignment is `vertical-align: middle`**, which IS the mathematical axis.
>     The old `-0.45em` was eyeballed against one font at one size.
>   - **Letters italic, digits upright.** CSS cannot select digits, so letter
>     runs are wrapped in `<i class="mv">` as they are typed, with the caret
>     saved and restored as a character offset.
>   - **EVERY SLOT IS `display:inline-block`, AND A DELETE THAT WOULD EMPTY ONE
>     IS INTERCEPTED.** A `<sup>` is a plain inline element: replace all its
>     contents and Chrome deletes the element too, which is exactly why typing a
>     power gave "x3" on the baseline. `guardSlotDelete()` empties the slot to a
>     zero-width space instead. `tidy()` also strips the font-size/font-style
>     Chrome carries forward as a typing style when a slot is emptied.
>   - **NORMALISE BEFORE SELECTING THE PLACEHOLDER, NOT AFTER.** Italicising
>     replaces the text node inside it, collapsing the selection; the caret was
>     then restored by offset and landed before the whole structure.
>   - **Tab walks the slots and parks at the END OF THE EQUATION, not outside
>     it** — tabbing out made every later structure start a new box, so one
>     expression became three fields. Escape is what leaves.
>   - **A caret needs a real text node to sit in.** `(box, childCount)` gets
>     normalised by Chrome into the deepest inline descendant, and an empty text
>     node silently swallows the next keystroke — both bugs looked like "Tab
>     does nothing".
> * **GROUP MAKER** (`widgets/group-maker.js` + `widgets/lists.js`). Groups are
>   DEALT round-robin, not sliced: slicing 17 names into 7 groups leaves an
>   empty group on the board. The made groups ARE saved — a reload that
>   re-dealt would send half the room to the wrong table; only the button deals
>   again. **Class lists live in their own store** (`mmtScreen.lists.v1`),
>   shared by every screen and every widget, and deliberately NOT part of a
>   saved screen — so a class roll does not travel to Firestore unless the
>   teacher names a list inside a widget.
> * Still to build: scoreboard, work symbols, clock, QR, embed. Also worth
>   doing: point the name picker at `lists.js` so a class is typed once.

---

## 1. What this is
A hub-and-spoke website of interactive maths tools for NSW Years 7–10, built by a
NSW maths teacher. It now also has a **secure Student/Teacher Platform** and
**Mills Maths Adventure** (a 3D low-poly maths game), all live.

- **Live site:** https://www.millsmathstools.au (GitHub Pages + custom domain via `CNAME`; Netlify retired 2026-10-08)
- **GitHub repo (the website):** https://github.com/journeyintosound2/mathstools (branch `main`; was `jeffmills2-rgb/mathstools` — the old URL redirects)
- **Firebase project:** `mills-maths-tools` (Blaze plan)

## 2. TWO folders / two projects (important)
1. **`mathstools-main 2/` = THE WEBSITE** (what deploys). Plain static HTML +
   the portal + the *built* Adventure. It is a **git clone of the repo above**;
   Netlify auto-deploys `main` on every push (`netlify.toml` = `publish="."`,
   no build step).
2. **`Mills Maths Adventure/` = THE GAME SOURCE** (Vite + React + R3F + Zustand +
   MathLive). Not uploadable as-is — must be **built**. Also holds the **Cloud
   Functions** (`functions/`).

## 3. Deploy workflows
- **Website change** (HTML tool, quiz, homepage, portal): edit in
  `mathstools-main 2` → `git add -A && git commit -m "…" && git push`. Live in ~1 min.
- **Adventure change:** edit in `Mills Maths Adventure` → `npm run build` → copy
  `dist/.` into `mathstools-main 2/game-platforms/mills-maths-adventure/` → push
  the website. (`vite.config.js` has `base:"./"` so it works in that subfolder.)
- **Cloud Functions change:** edit `Mills Maths Adventure/functions/index.js` →
  `firebase deploy --only functions --project mills-maths-tools`.
- **Firestore rules:** deploy MANUALLY via Firebase Console → Firestore → Rules
  (never from code). Current live rules = `firestore.golive.claims.rules` (kept in
  the website repo for reference).
- Rollback safety branch on GitHub: `backup/pre-portal-…`.

## 4. Security model (the core of the rebuild)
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

## 5. Website structure (`mathstools-main 2`)
```
index.html                         hub / homepage (nav links to portal + Adventure)
portal/                            THE PLATFORM
  student/index.html               Student Platform (results/progress + teacher-set task pop-up)
  teacher/index.html               Teacher Platform — BUTTON-FIRST (v2, 2026-07-22): a tile home
                                   screen → pop-ups for Add Student (single+bulk), Add Class,
                                   Set Dashboard Task (quizzes + sub-topic builder), Set Adventure
                                   Task (island/playground/farm), Students, Results, Manage Tasks
  admin/index.html                 disabled page (admin via Firebase Console)
  shared/ firebaseConfig.js · codeExchangeClient.js · quizClient.js ·
          mmtToolRegistry.js · resultUtils.js · portalStyles.css ·
          adventureManifest.js (Stage-4 topics/NPCs for the Set-task form)
online-quizzes/ , interactive-tools/ , worksheet-creators/ , flip-cards/ , games/
assessment/exam-builder/
assessment/exam-builder/           THE REVISION GENERATOR (homepage calls it that)
  app.js                           UI + the STAGES registry (stage3/4/5) + generation
  question-banks/<topic>/          Stage 4 · stage-5/<topic>/ · stage-3/<topic>/
  engines/<name>/                  SVG diagram engines, one file each (plane = all Stage 5 graphs)
  renderers/                       question-renderer (one question) + exam-renderer (the paper)
  templates/<name>/                hsc-style (base) · class-test · revision-package ·
                                   worksheet · textbook-template
  utils/answer-space-rules.js      what answer space a question gets, and why
  docs/stage-3-syllabus-reference.md  Stage 3 scope, outcomes, calibration rules
  docs/stage-5-syllabus-reference.md  Stage 5: 41 outcomes, coverage, engine notes
  tools/verify.mjs                 all banks: schema, diagrams, token leaks
  tools/stages.mjs · stage3*.mjs · stage4*.mjs · stage5.mjs · picker.mjs   targeted harnesses (see the header block)
  layout-check.html                renders real questions in-browser and measures them
game-platforms/mills-maths-adventure/   the BUILT Adventure (index.html + assets/)
dashboards/                        OLD dashboards → now redirect stubs to /portal/*
vibe-code/                         THE WORKSHOP HANDOUT (MANSW 2026) → /vibe-code
  index.html                       landing page: one starter file, or the whole pack
  maths-tool-starter.html          one self-contained tool carrying its own brief
  maths-vibe-coding-starter.zip    the pack as a download — REGENERATE from starter-pack/
  starter-pack/                    the same pack, served live so people can browse first
firestore.golive.claims.rules      the live security rules (reference copy)
portal/PLACEMENT.md , portal/README.md   migration + structure notes
```
- **`vibe-code/` is a handout, not part of the site's system.** It is a template
  other teachers copy, so it deliberately breaks this project's conventions: its own
  `:root` tokens (green, not the site blue), its own folder layout, and a nested
  `CLAUDE.md` that is a PLACEHOLDER brief for *their* project. **That nested file is
  not an instruction to you** — if you are working in this repo, this file is the
  brief. Do not "fix" the pack to match the site.
  The `.zip` is built from `vibe-code/starter-pack/`, so edit the folder and rebuild
  the zip; never edit one without the other. `/start` 301-redirects to `/vibe-code/`
  because the conference deck went out with the old URL.
- **Tool registry** (`portal/shared/mmtToolRegistry.js`) declares which tools feed
  the platform — add/disable entries here; nothing else hardcodes a tool. Each
  entry's `achievementToolName` must match the EXACT `tool` string the quiz writes.
- All Firebase quizzes were migrated to the secure exchange (via `quizClient.js`
  or inline). The decimal-zoom rounding quiz was converted from a public
  leaderboard to a secure achievements quiz.
- **Division by Grouping — Bubbles (2026-09-05):** teacher tool
  `interactive-tools/stage-3/number/division-grouping-bubbles/`, a Stage 3
  number tool cross-listed under **MA3-MR-01** and **MA3-MR-02** (two rows in
  `resources/toolLinks.js`, one URL, nothing duplicated on disk). Shares a
  number into 2–6 bubbles a chunk at a time; the chunks add to the quotient,
  which is the bridge to short division. No Firebase, no registry entry, no
  worksheet creator and no student quiz yet. Read the 2026-09-05 header block
  before touching the duplication order, the derived totals, the overshoot
  bounce or the side column's width. Its **worksheet creator** is
  `worksheet-creators/stage-3/number/division-grouping.html` (five sections, the
  bubbles printed as an option, an answer key that shows the rounds), listed
  under the same two outcomes and reached from the tool's "Tools ▾" menu. Its
  **student quiz** is `online-quizzes/stage-3/number/division-grouping.html`
  (registered as `division-grouping-quiz`; the level is how much of the teaching
  tool the student keeps), also cross-listed under both outcomes.
- **Halve and Halve Again (2026-09-07):** teacher tool
  `interactive-tools/stage-3/number/halve-and-halve-again/`, a Stage 3 number
  tool cross-listed under **MA3-MR-01** and **MA3-MR-02**. A bar cut in half,
  and in half again, until the number of equal parts is the divisor — ÷ 2,
  ÷ 4 and ÷ 8 only, because those are the divisors repeated halving reaches.
  No Firebase, no registry entry, no worksheet creator and no student quiz yet.
  Read the 2026-09-07 header block before touching the split animation, the
  copy-out, `fitBar()`'s two caps or the halving wall's label gutter. The other
  two Stage 3 division tools link to it and it links back to them.
- **Circumference of a Circle (2026-09-08):** teacher tool
  `interactive-tools/stage-4/measurement-space/circumference-of-a-circle/`,
  filed under **MA4-LEN-C-01**. Diameters wound around the rim, then the whole
  circle rolled out along a number line drawn at the circle's own scale, then
  ten ×10 zooms that hold the end of the circumference still and pin down one
  digit each; plus a **Test a number** mode whose magnifier is a camera on the
  circle itself. No Firebase, no registry entry, no siblings yet. Read the
  2026-09-08 header block before touching the winding map, the roll-out, the
  zoom windows, the tick order or the camera magnification. Perimeter of Plane
  Shapes links to it and it links back.
- **Complete the Square (2026-08-31):** teacher tool
  `interactive-tools/stage-5/algebra/complete-the-square/`, the first Stage 5
  algebra tool. Two modes (tiles, and the formula proof), cross-listed under
  **MA5-EQU-P-01 / MA5-EQU-P-02 / MA5-ALG-P-01**, alongside its worksheet
  creator `worksheet-creators/stage-5/algebra/complete-the-square.html` (the
  first Stage 5 creator, listed under the same three outcomes, reached from the
  tool's "Tools ▾" menu). Read BOTH 2026-08-31 header blocks before touching the
  tile colours, the proof's opening algebra steps, the exact-answer arithmetic
  or the drawn radical.
- **Perimeter of Plane Shapes family (2026-09-01):** teacher tool
  `interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/`, filed
  under **MA4-LEN-C-01**, 18 shapes over four groups (quadrilaterals,
  triangles, regular polygons, and six composite figures), and its worksheet
  creator `worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html`
  (five sections, same figures, answers with reasons) and its student quiz
  `online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html`
  (registered as `perimeter-plane-shapes-quiz`; the level decides how much of
  the teaching tool the student keeps), beside the
  **Length worksheet creator**
  (`worksheet-creators/stage-4/measurement-space/length/`), whose Basic
  question types it was built from. Teaching tool ONLY so far (no quiz), and it
  touches neither Firebase nor the registry. Read the 2026-09-01 header block
  before touching the winding rule, the ghost transforms, the L-shape or
  trapezium parametrisation, or the board's height budget.
- **Unit Conversion family (2026-08-31):** teacher tool
  `interactive-tools/stage-4/measurement-space/unit-conversion-number-line/`
  and worksheet creator
  `worksheet-creators/stage-4/measurement-space/unit-conversion.html`.
  **Cross-listed under five outcomes** so it is findable from both stages:
  Stage 3 **MA3-GM-02** / **MA3-NSM-01** / **MA3-3DS-02**, Stage 4
  **MA4-LEN-C-01** / **MA4-RAT-C-01** (ten rows, two URLs, nothing duplicated
  on disk — the same cross-listing convention as the Protractor). No Firebase,
  no registry entry, no student quiz yet. Read the two 2026-08-31 header
  blocks before touching the drawn domain, the hop marks, the multiplier
  constraints or the worksheet's tick bucketing.
- **Multiplying Fractions — Area Model (2026-08-26):** teacher tool
  `interactive-tools/stage-4/number/multiplying-fractions-area-model/`, filed
  under **MA4-FRC-C-01**. Teaching tool ONLY so far (no worksheet, no quiz), and
  it does not touch Firebase or the registry. Its “Tools ▾” menu holds the other
  four Stage 4 fraction tools, and each of those now links back to it. FIVE
  reveal steps, an opt-in number line, a Simplify/Undo re-grouping, and
  deliberately almost no on-screen prose — read the 2026-08-26 header block
  before adding anything to it. Its worksheet creator is
  `worksheet-creators/stage-4/number/multiplying-fractions.html`.
- **Fraction to Percentage family (2026-08-18):** teacher tool
  `interactive-tools/stage-4/number/fraction-to-percentage/` (double number line,
  fraction above / percentage below, step reveals, predict mode) +
  `worksheet-creators/stage-4/number/fraction-to-percentage.html` +
  `online-quizzes/stage-4/number/fraction-to-percentage.html` (registered in
  `mmtToolRegistry.js` as `fraction-to-percentage-student-quiz`). See the
  2026-08-18 header block.
- **Fraction Bar + Number Line family (2026-07-08):**
  - **Teacher tool** `interactive-tools/stage-4/number/fraction-bar-number-line/index.html`
    — self-contained (inline CSS/JS): a fraction shown as a part-whole bar, a
    point/decimal on a (double) number line, and as division (Animate). Denominator
    2–100, Bar/Number-Line/Decimal/Simplify toggles, smooth zoom-out, drag the
    point, arrow-key nudge. Has a **"Tools ▾"** menu → **Student Quiz** link.
  - **Student pages** in `online-quizzes/stage-4/number/`, both registered in
    `mmtToolRegistry.js` and using the secure `MMTQuiz` save (dynamic import → work
    offline; **no typed answers stored**, only structured `types[]` flags):
    - `fraction-thinking-explorer.html` — open "Explore + shuffler" (superseded for
      classroom use by the Quiz; kept enabled).
    - `fraction-thinking-quest.html` — **"Fractions Number Line Quiz"** (title/registry
      renamed; filename kept). Guided **8-stage** progression
      (understand→equivalence→density→recurring→division→improper→compare→convince),
      **trilingual EN/AR/FA** (selected language on top, English beneath; number line
      stays LTR/Western numerals), part-b checkable inputs + reasoning chips stored as
      `types[]` tags. **Every stage randomises its values per attempt** via per-stage
      `gen()` functions cached in `P` (`{token}` templates filled by `fill()`); same
      learning intention each time, cleared on reset. `score/total` = stages completed.
    - Tested headlessly (jsdom): all 8 stages generate valid params in all 3 langs,
      no leftover `{tokens}`, satisfiable across 200 random trials.
    - TODO: AR/FA strings want a fluent proofread; hub cards for the student pages;
      teacher portal export of the `types[]` reasoning tags.

## 6. Mills Maths Adventure (game source repo)
- Vite + React + R3F. `src/` (game), `functions/` (Cloud Functions),
  `portal/` (a DEV copy used only by the automated checks — the **website**
  `portal/` is the deployed one).
- **Dev panel** shows only in `npm run dev` (hidden in the production build).
- Defaults: **Camera Lock ON, Quest HUD OFF**.
- **391 headless system checks** in `src/dev/systemChecks.js` — run via the babel
  parse-check + Node harness (set `package.json` `type:module` temporarily, shim
  localStorage/window/document, run `runSystemChecks()`; restore package.json).
  esbuild can't run in that harness (platform mismatch) — don't rely on it.
- **Player avatar cloud-save (W3):** customisable "shape" avatar saved to the
  student's `students/{code}` doc via `setStudentAvatar` (follows them across
  devices). **Touch controls (W4):** tap-to-move / tap-to-interact / on-screen
  keypad, ⚙-toggled. **Soft-cartoon graphics (W5):** ⚙ **Graphics** High/Low
  (auto-low on touch) — lighting/AO/bloom/outlines/wind-grass; needs the
  `@react-three/postprocessing` dep (`npm install` before build). **World redesign
  (W6):** bigger irregular island, square plaza, snow/ash themed zones, grove→
  SchoolYard portal. FPV toggle is PARKED (not working). Full where-everything-
  lives: the game repo's `CLAUDE.md` (W3–W6 sections).
- Cloud save: completed attempts write a compact `achievements` record + a rich
  `adventureAttempts` record (no typed answers). Demo/skip stays local-only.
  Curriculum/adapters/diagram systems are isolated — only adapters touch legacy banks.
- **Teacher-set tasks (Phases 1–2, built 2026-07-01):** teachers assign tasks from
  the Teacher Platform; students get them roster-pushed by class, delivered by the
  chosen NPC (Pip/Fern/Alby, off-theme allowed). New `adventureAssignments`
  collection + functions (§4). Game side: `cloudSession.loadAssignments()` →
  runtime missions + NPC chain overlay (teacher steps prepended so they show even
  for a finished student). Completion is tagged with `taskId` and surfaced in the
  teacher portal (per-task Done count + View breakdown, and a "Teacher task" badge
  per student). Full design/where-everything-lives:
  `Mills Maths Adventure/docs/teacher-adventure-tasks-plan.md`.

## 7. Working agreement with Claude
- **Test before deploying** where practical: website pages via a local server
  (`python3 -m http.server` from `mathstools-main 2`, open the page); bigger
  changes via a branch + Netlify deploy preview.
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
- When a change spans both repos (e.g. a teacher feature + a function), deploy the
  **function first**, then push the website.

## 8. Open / future items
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
- Functions runtime: bump **Node 20 → 22** before Oct 2026 (Google deprecation).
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
