# COUNTING STRATEGIES FOR LINEAR RELATIONSHIPS

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-21. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-21, session — being pushed): COUNTING STRATEGIES FOR LINEAR RELATIONSHIPS.**
`interactive-tools/stage-4/algebra/counting-strategies-linear/`, under **MA4-LIN-C-01**
(row in `resources/toolLinks.js`, homepage Interactive card; Visual Patterns' Tools menu
links to it and it links back). Self-contained, no Firebase. Notes: project doc
`claude/counting-strategies-linear.md`.
* **TWO PHASES, ONE SENTENCE.** Opens on "Start at 5, count up by 3s" and nothing else
  (New numbers / Type your own — the big sentence previews as it is typed). Next FLIPs that
  SAME `#rule` element from `#introSlot` into `#headSlot` above the card (and back on Back);
  do not swap it for a second copy. Start number is blue (= the points), step orange (= jumps).
* **A DESMOS-STYLE CLONE, LIMITED ON PURPOSE:** a table (x prefilled 0..n−1 and editable,
  y BLANK — nothing is filled for the class; "Fill the table from the rule" is a buried demo
  action in Settings) and up to four equation rows. Points plot as typed; Enter on the last
  row adds one. Equations accept y = 5 + 3x, 3x + 5, y=3*x+5, 3(x+1), 20 − 2x, x/2, x=c.
  The box tidies as you type (spacing, − × ÷, Word-style math-italic x/y when the font has
  them) keeping the caret; Backspace deletes THROUGH the added spaces or "5 + " could never
  lose its +.
* **AUTO-SCALE (on by default) FRAMES THE FIRST TEN TERMS, THEN GROWS** (teacher decision
  2026-10-21, to cut cognitive load): `dataFor()` = the instruction's terms at x = 0..9 PLUS
  every typed point, so the axes are set before anything is typed and entering the first ten
  values never moves the graph. The 11th value (or a slip outside the frame, e.g. 170 for 17)
  rescales, and from then on every entry does. Each axis stretched separately (zero
  included when the data are near it — `rangeFor`), animated. Off = equal scale fit to
  the same data; drag/wheel/± pan and zoom, and panning while on switches it off. The tools are
  ONE narrow column at the right and `CL.PAD.r` (86) keeps every point clear of it — the
  first build hid (7, 26) under the zoom buttons.
* **Reveals (Settings, all OFF by default):** jumps between table rows (an odd jump is red —
  spots a slip like 14, 18, 20), rise/run steps on the graph, (x, y) labels, "Goes through
  7 of 8 points" under each equation. Hover shows a point's coordinates, click pins it.
* **Engine is DOM-free** (`<script id="clEngine">`, `var CL`): parser, tidier, `makeRule`
  (Sweet/Mild never go below zero inside the table), `fit`. Verified: 54,700 engine checks,
  63 UI checks (1366/1024/1280/1920/390, morph both ways, auto-scale stretch vs equal scale,
  drag turns it off, odd jumps, through-count, no page scroll). Harnesses in session scratch.
* **FOUR QUADRANTS (2026-10-27).** Settings › The plane › Four quadrants (`S.set.quad`, saved).
  A small "+ Add a row" appears ABOVE the table and inserts x = first − 1 (−1, −2 …; ↑ on the
  top row does the same). Auto-scale's frame becomes the line from x = −5 to 10 AND 0 is always
  pushed into the y data, so both axes are on screen before anything is typed; a point
  outside the frame still grows it. Turning it off goes back to the first-ten-terms frame.
* **WORDED PROBLEMS (2026-10-21).** A toggle at the top of the opening screen: Count up / down
  | Worded problem (W). The stories live in ONE shared file, `contexts.js` beside the tool
  (`window.MMT_CL_CTX`), loaded by the tool AND the worksheet creator — add a story there and
  it appears in both. 33 contexts (18 up, 15 down): each has `dir`, a number `kind`
  (money/count/measure/temp/big/percent tiers per level), x and y labels, optional `suf`,
  `cap` (battery ≤ 100%), `neg` (temperature may pass zero, Medium+ only) and `lv` (borrow an
  easier tier where big numbers stop being believable — a 120 cm candle). `make()` keeps a
  story ≥ 0 for every term it must cover. Money prints $2.50. The story morphs into the
  heading like the instruction: its width is set in EM (`.rule.story{max-width:27em}`) so
  the big and small versions wrap at the same words and the FLIP is a pure scale. Table
  headers and axis titles name x and y ("hours", "money left ($)"). Choose a story / New
  story / Change the numbers (direction fixed by the story).
* **THREE VIEWS OF ONE EXAMPLE (2026-11-11).** The opening toggle is Count up / down | Worded problem |
  **Equation** (W cycles them). Every example is made as a STORY FIRST (`makeExample()` in the tool, using
  `CTX.numbersFor` — contexts.js is untouched), and the other two views show the same start and step, so
  "Start at 5, count up by 3s", the story and y = 5 + 3x are visibly the same thing. Switching view keeps the
  numbers AND the table. **Whole numbers only** (m and b integers): a story whose tier is all decimals borrows
  the next easier tier (`wholeCtx`), so Spicy no longer has 0.5 steps; negative b comes from the temperature
  stories (Medium+), e.g. y = −4 − 3x. Settings › **Equation form**: y = b + mx (default) or y = mx + b
  (`S.set.eqForm`). Equation view's "Type your own" is one box parsed by `CL.equation` (any order, m ≠ 0);
  numbers typed in the count or equation view get a story that fits them (`fitStory`: same direction, under
  its cap, below zero only for a `neg` story). The `clEngine` block was NOT changed.
* **WORKSHEET CREATOR** `worksheet-creators/stage-4/algebra/counting-strategies-linear.html`
  (Tools menu, toolLinks "Worksheet maker" row, homepage mini card). The tool's `clEngine`
  is copied VERBATIM — change the tool's engine → re-copy it. Sections A–F, each with its own
  count and Sweet→Spicy ladder: A count it out (6 boxes, first one blank too), B table and
  graph (table | numbered grid | "what do you notice?"), C write the equation (from words or
  from a table), D work backwards (from an equation or a graph of dots), E spot the mistake
  (a slip / a slip carried on / started one count late / start and count swapped in the
  equation — dealt from a shuffled deck), F go further (x = 20, 50, which x gives a far term).
  "Argue about it" (y = 5 + 3x vs y = 3x + 5) fills the last page, on by default.
  * **LEVELS ARE FOUR TICK-CHIPS, NOT A DROP-DOWN** (teacher request 2026-10-23): `O.levels`
    is an array. One ticked = every question that level; several = each section climbs
    through just those, easiest first (`levelAt` shares the questions out evenly, so every
    chosen level appears once a section has as many questions as levels). The last chip
    cannot be unticked. Quick links: All four / Sweet + Mild / Mild + Medium / Medium +
    Spicy. Old saves (`level:'mixed'` or one level) migrate on load.
  * **FOUR QUADRANTS + SECTION G (2026-10-27).** Options › Four quadrants (`O.quad`, re-rolls).
    Counting questions run into negative x (`xsFor(sec, q)` is the one place that says which x
    each section uses: A/E −2..3, B −3..3 on a −4..4 grid, C table and D −2..2); worded
    problems stay at x ≥ 0 (no −2 hours). 4Q graphs keep 0 on the y-axis (`yScale(vals, zero)`),
    draw the y-axis inside the grid with haloed labels, and put the origin's 0 just ABOVE the
    x-axis so "−1 0" can never read as −10. A slip in E never lands on x = 0 (the start).
    **G Graph the line** (`key:'line'`, default Off): equation (order from "Write equations
    as"), a table (x = −3..3 in 4Q, else 0..5) and a grid up to 14 squares tall
    (`maxSq:14`). `lineRule(level)`: Sweet m 1–3, b 1–6; Mild m 1–4; Medium/Spicy either sign;
    Spicy adds m = 0.5, 1.5; first quadrant keeps every y ≥ 0. Whole-number values never get a
    scale finer than 1 a square. Quick sets: The lesson (A–F) / Just graphing lines (G) / both.
  * **Questions are: counting / worded / a mix (default mix — every other eligible question).**
    A worded question prints the story plus "Let x = hours and y = money left ($)"; graphs
    name their axes; D asks for a story an equation could tell (key: an example from a
    context that fits the numbers) or reads a labelled graph back into equation + story;
    E becomes "Priya was given this problem: …". A C table is never a story.
  * Paper graphs: square cells, x one unit a cell, y scaled to its own numbers (≤ 12 squares,
    1/2/5 steps unless a 2.5/0.25 step puts every dot on a line). A y-axis that misses zero
    gets a gap below the grid with a break. **A graph students must READ (D) only uses rules
    whose dots all sit on grid crossings** (`readable()`, with a constructed fallback).
  * Sweet/Mild never print a negative (rules made with enough terms; slips only overshoot).
  * Verified: 33,627 checks (every rule/table/slip/far term re-derived across all levels ×
    count × equation form, nothing spilling a page or card at 8 configurations, key mirrors
    the paper, no answers on student pages, PDF pages = preview). Harness: session scratch.
* **STUDENT QUIZZES (2026-10-27): TWO PAGES, ONE ENGINE.**
  `online-quizzes/stage-4/algebra/counting-strategies-first-quadrant.html` and
  `…/counting-strategies-all-quadrants.html` are thin shells (PWA block, Cloudflare line,
  `#mmtAuthSlot`, `#mmtSubmitSlot`) that set `window.CSQ = {quad, toolId, tool, title, mastery}`
  and load the tool's `contexts.js`, then the SHARED `counting-strategies-quiz/quiz.js` + `quiz.css`,
  then `/portal/shared/quizAuthUI.js`; `earlySubmit.js` is `import()`ed. Registry entries
  `counting-strategies-{first-quadrant,all-quadrants}-quiz` (achievementToolName
  `…-student-quiz`, topics algebra, Stage 4), toolLinks "Student quiz" rows under MA4-LIN-C-01,
  homepage mini cards (Online Quizzes pill 27 → 29; it had drifted from 25), and two live links in the
  tool's Tools menu (the greyed "Coming soon" row is gone).
  * `quiz.js` = `quiz-core` + the tool's `clEngine` pasted VERBATIM at `/*ENGINE*/` (change the
    tool's engine → re-copy it here too).
  * **The ladder is APPLICATION, not bigger numbers** (teacher design): Sweet = skip-counting
    language (sequence; table that plots LIVE as typed; y = [ ] ± [ ]x frame from "start at /
    count by"; read the counting back off an equation). Mild = algebra language (live table from
    an equation; what the two numbers mean; equation from words / table / graph; MC "which
    equation matches" with swapped / wrong-way / one-step-late distractors). Medium = make the
    graph: table from the rule, then CLICK the grid to plot each point (snaps to lattice, one
    point per x, click again removes, ghost on hover, Clear my points); plot from a given table.
    Spicy = stories (from `contexts.js`), going further (x = 25, x = −10 in 4Q, solve for x),
    graph the line incl. a half gradient, what a number in a story equation means.
  * All Quadrants: tables x = −3..3 / plot −2..2 with the origin centred; stories stay first quadrant.
    First Quadrant: no negative x or y anywhere (checked over 1,000 papers per page).
  * Graphs: square cells, `yScale` prefers a friendly scale with EVERY point on a gridline, never
    finer than 1 for whole numbers, ≤ 14 squares; anything to READ or PLOT is on a crossing.
  * Marking: only the FIRST check of each part scores; a question is right when every part is
    right first time; invalid input (empty, no sign chosen) uses nothing up; Next settles an
    unfinished question as wrong. A part that is right locks. Corrections, the green rings and
    the line appear only after marking. Payload: tool, topic, level, levelKey, score, total,
    percent, masteryTopic `counting-strategies-linear`, types[] (count/table/equation/meaning/
    plot/apply as right/total, level:x, quadrants:first|all), certificateText + MMTSubmit
    fields — NO typed answers. The certificate's `.certSub` line belongs to quizAuthUI (it
    repaints it); our own "title · level · %" line is `#certLine`.
  * **ARABIC + FARSI (2026-10-28).** EN / ع / فا switch in the top bar and the level chooser
    (`localStorage mmt-csq-lang`). Same convention as the fractions quizzes: chosen language on top
    (`.tl`, dir=rtl), English beneath (`.el`); equations, tables, graphs, inputs and numerals stay LTR
    and Western. ALL words are one block near the top of quiz.js: `const UI` (every UI string),
    `const STORY` (the 33 stories' ar/fa text, x/y labels, yn, xo, Arabic noun gender `g:"f"`) and
    `const NAME_T` (the 18 names transliterated). Edit wording there. `tx(key, lang, vars)`: a primitive var is maths
    (wrapped `<bdi dir="ltr">`), an `{en,ar,fa}` object is a word. Question text is stored as
    functions / [key, vars] parts and drawn at paint time, so switching language mid-question keeps
    the work. A new story in contexts.js needs its ar/fa entry in lang.js (harness checks). Arabic
    story sentences are written in the passive so no verb has to agree with the person's name.
    Non-English attempts add `lang:ar` / `lang:fa` to types[].
  * **SWEET CHANGES (teacher request 2026-10-28).** Sweet is first quadrant on BOTH pages (`FIRSTQ`
    set per paper in buildPaper: x from 0, no negative y, graphs not centred). Its four live-table
    questions are two parts: table (plots live) → write the equation (frame); once marked the green
    line is drawn through the dots like the tool, and a WRONG equation's own line is drawn in red
    (`theirLine`). Mild's "When x = 0, y = 16 … write the equation" left alone (asked Jeff).
    On the ALL QUADRANTS page those Sweet graphs still SHOW all four quadrants (`graphFor` o.four:
    x from −4, y scale from the whole line plus room below 0) while the work stays at x = 0..5, so
    the drawn line is seen running on into the other quadrants (teacher request 2026-10-28).
  * The pages load `quiz.js?v=…`, `quiz.css?v=…`, `contexts.js?v=…` — bump the `?v=` (first 8 of
    the file's md5) whenever one of them changes (see the PWA note at the top).
  * Verified: 1,000 generated papers per page (rules, gridlines, first-quadrant signs, distinct
    MC options), every level played to 10/10 through the UI (incl. clicking the plot points),
    wrong-first-then-fixed scores 0, empty checks free, skip = wrong (8/10 run), no answer
    leaks before marking, payload keys whitelisted, no horizontal scroll at 1366/1024/1920/390.
