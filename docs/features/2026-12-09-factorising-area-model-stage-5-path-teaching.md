# FACTORISING: THE AREA MODEL — Stage 5 Path teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-09. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-09, newest; REWORKED 2026-12-10 on Jeff's feedback, twice): FACTORISING: THE AREA MODEL — Stage 5 Path teaching tool** at
`interactive-tools/stage-5/algebra/factorising/` (tool-shell: edit `tools/tool-shell/src/factorising.html`, then
`python3 build.py src/factorising.html ../../interactive-tools/stage-5/algebra/factorising/index.html` from `tools/tool-shell/`).
MA5-ALG-P-01 ideas `common-factor` + `binomial-monic`, and (2026-12-10) a second toolLinks row under **MA5-ALG-P-02**
`special-products` at `…/factorising/?tab=3` (the Non-monic tab); `toolLinks.js?v=` bumped in resources, teacher portal and Day Book;
homepage Interactive card after Expanding Brackets. Expanding Brackets and Simplifying Algebraic Fractions link to it from their
Tools menus. Stage 5 Path only. No Firebase. localStorage `mmt.factorising.v1` (settings incl. `tiles`, `side`, tab; `?tab=1|2|3`
and `?tiles=0|1` in the URL set them for that visit only); hook `window.__FAC__`. Project doc `claude/factorising-design.md`.
Its Tools menu opens with the Worksheet Creator and the four Student Quizzes (2026-12-10: see the block above).
* **THE IDEA: expanding gives the sides and asks for the area; factorising gives the area and asks for the sides.**
* **Tabs (Jeff 2026-12-10: "just monic and non-monic"): 1 Common factor · 2 Monic · 3 Non-monic.** Common factor stayed its own
  tab; "take out the common factor first" (2x² + 10x + 12) is a Non-monic question; the old cfx / flip / dims kinds are gone.
  Outcome tag: MA5-ALG-P-02 on tab 3 and for a perfect square or difference of two squares (also typed), else MA5-ALG-P-01.
* **Common factor:** factor tiles (the tiles in every term glow, lift into the HCF box, what's left of each term is its width),
  then the rectangle (to scale for one letter up to degree 2, else the grid); "take out −1 too"; "Fully factorised?" check.
* **SECOND FEEDBACK ROUND (2026-12-10, later): A TILES PANEL, TILES ON THE COMMON FACTOR TAB, EQUATION-EDITOR TYPE.**
  - **The tiles are CHOSEN, not given** (Jeff: "(x² − 9) ÷ (x − 3) is not intuitive as you can't see the tiles"). Settings ›
    Algebra tiles has a sub-switch `#palToggle` (`S.set.pal`, ON by default; off = the tiles for the area are given, as before).
    The tray starts EMPTY; a panel (`drawPal`, in the tray's flow, fixed pixel size `palDims`) holds x², x, 1 and the take-away
    −x, −1 (no −x² on purpose: no question needs it). Click a panel tile to take one, drag one onto the board, drag a tile back
    onto the panel to put it away (the panel turns red "put it back"). New tiles get ids "n" + nid (`newTile`); max 90.
    The area step is "Make the area": `#tbSum` shows "Your tiles x² + 3x − 3x − 9 = x² − 9 ✓ the area" (`tilesExpr`/`netExpr`);
    Check names a wrong net ("Your tiles make …, but the area is …"). Zero pairs come from the panel (the − n + stepper is hidden).
    Show me at the area step (`makeArea`) takes the exact tiles; at the build step `solveT` → `ensureT` adds what is missing.
    **The tray's layout follows CAPACITY counts (`capOf`), not live counts**, or every click moved the panel under the mouse.
    Take-away labels in the panel sit on a small white label (hatching ran through them).
  - **Common factor tab with tiles** (one letter, HCF of degree ≤ 1: 12x + 18, 6x² + 9x, `quad1(q)` → `q.qt`, quad fields with
    k = 1): built like the quadratics; steps area · build · read · [full: the HCF?] · ans. A rectangle with the common factor
    ACROSS the top is turned round on lock (`res.turn`). The rows restack by the common factor (staggered, `t.sk`). Two letters
    or the tiles off: the factor-tile story as before. `tilesOn(q)`.
  - **Typography = Word's equation editor:** `--mathFont` leads with Cambria Math, weight `--mathWeight` 500; letters drawn from
    Unicode's math-italic alphabet when the font has it (`MALPHA`, canvas width test; `mi()`, `LV()`; html class `malpha`), else CSS
    italic. The working uses × (`.tms`), never a dot.
  - **Your own = a small equation editor:** `tidyOwn` turns ^2 into ², − × ÷ and spaces as you type (caret kept; Backspace takes a
    sign with its spaces); a keypad of ² · xⁿ · fraction · √ · ( ) + − × ÷ (SVG icons for the first three); a live preview stacks
    a top-level "/" as a fraction and draws a root with a vinculum. A root is refused with a reason (whole-number sides only).
  - Also: a long list of factor pairs on the grid shrinks or goes into two columns (it ran off the board for 6x² + x − 15).
  - Verified: verify3 (now tab 1 tiles too, panel on and off alternating) at five sizes, 0 fails; ui3 25 checks (given mode);
    panel flow (take, drag, put back, net check, Show me with zero pairs), Common factor panel flow, editor checks.
* **THIRD ROUND (2026-12-10, latest): THE BUILD STEPS GOT THEIR OWN LAYOUT (Jeff: "a nice clear panel like Polypad… a clear white
  panel for the working space… the check options").** While a rectangle is being built (area and build steps, `tk` = 1):
  - **The panel is HTML now** (`#tilePanel`, navy MMT gradient, over the left of the board; `panelLayout()` sizes it: measured
    205px of frames + 68 slider + 73 help, tiles `--pu` 11–34px; a strip along the top when the board is under 600px wide).
    Tiles as a times table: 1 and x (lying down) along the top, x (standing up) down the side, x² where they meet; the same in
    Take away, **now with −x²** (`qn` group everywhere: tally, sums, piles, `checkT` refuses a rectangle that uses one).
    A "Length of x" slider sets `S.v`; help text when there's room. Pressing a panel tile calls `palStart` and hands the pointer
    to the board (`svgEl.setPointerCapture`), so the board's own drag carries on; Enter/Space on a tile = `palTake` (its own
    keydown, stopped before the shell's keys, which blur buttons and use Enter for New question). `palT()` reads the tiles'
    places from the DOM (cached). A piece being dragged is drawn on `#boardTop`, an SVG layer above the panel.
  - **The workspace** (`G.ws`, `drawWorkspace`): white rounded board on a soft grey surround; `geomT` lays the build area and the
    tray out inside it. `.boardWrap` has `isolation:isolate` so the panel never covers the Your own / Try a number pop-ups.
  - **The bar is the workspace's footer** (`#tileBar`, bottom-aligned, `T.bh` = the tallest it has been): a message row
    `#tbMsg.tmsg` (Check's verdict, ringed pieces red; or what to do next from `barNote()`, incl. the zero-pair hint), then
    Your tiles (sum, ✓ the area) and the actions: Clear (quiet), Fill the corner (only with ones left in the tray), Check (primary,
    build step only), Try another way after the lock; Zero pairs only in given mode. `.narrow` under 560px. Check's messages no
    longer go in the step hint, and the step hints are shorter. On a tablet or phone `.app.building` makes the board taller.
  - After the lock and past the build step, `tk` → 0: the panel slides off, the surround fades, the rectangle gets the board.
  - Also: a perimeter pill with no room under the shape goes beside it; tab-1 factor-tile labels get more room; the monic tray a
    little more right margin. Tests: verify3 5 sizes 0 fails; ui3 25; pal, pal2 (keyboard, −x², slider, lying-down strip,
    panel/bar leave); own, chk, t1tiles, card.
* **ALGEBRA TILES (Settings › Algebra tiles, ON by default; tabs 2 and 3, and one-letter Common factor since the second round), the major change of 2026-12-10.** Steps: card →
  The pieces (Next reads "Build it ▸") → **Build it** (Next reads "Show me ▸" until locked) → read the sides → [full: a common
  factor regrouped] → [mistake] → perimeter + x = 10 for a context, or true for every x → [grid]. Not factorisable: → "Does it factorise?".
  - Model: area k(a x² + b x + c) = (sx x + sn)(tx x + tn), side bracket down the left. Tiles: squares, 1-by-x strips, ones;
    taken-away pieces pink and hatched. **Positions are symbolic** `at = {x:[nx, nu], y:[nx, nu], o:"v"|"h"}` (nx·X + nu), so a
    built rectangle survives Vary x. Contact snapping (the corner, the axes, other tiles); a strip turns itself to fit, double-click turns it.
  - Tray (bottom or right, whichever draws bigger; piles show only the top label) + bar `#tileBar`: **Check ✓** · **Fill the corner**
    · **Clear** · **Zero pairs − n +** (only when the question needs them) · after locking **Try another way**.
  - **Check** (`checkT`) in order: every piece used ("Use every piece: …"); one rectangle at two values of x; strip signs per column
    and row (a strip beside a taken-away strip = "a zero pair this rectangle doesn't need"); each one = column sign × row sign; with
    one side given, that side down the left ("…runs along the top: turn it round"). Messages go in the step hint (`.tmsg`), pieces ringed.
  - **Show me** (`solveT`) adds exactly the zero pairs needed and flies every piece home, then locks. After the lock the tray leaves
    (`T.tk` → 0) and the working is read from the rectangle actually built (`rectOf(q)` = `q.got`).
  - Tiles off: monic = the old corner-and-pairs story (one step per try, verdict pills, zero pairs) or the division story;
    non-monic = the grid story (corners, pairs of ac, split, rows, columns, read) or, side given, the grid from the side.
* **ONE SIDE GIVEN IS A SWITCH ON THE QUESTION CARD** (`#qSide`, off by default, remembered; disabled for a question that
  doesn't factorise). `withSide(q, on)` converts the current question both ways (same area). It is a **diagram question**: the
  context's drawing (garden bed, rug, photo, courtyard…) at the current x with the area inside (under the shape when too narrow to
  read at 16px) and dimension lines: the side, and "? m" (`paintDia`; words are HTML in foreignObjects, maths italic, **units
  upright**, a plain number unbracketed: "4 cm"). On Start a copy flies to the board and **the drawing stays as a frame round the
  working**; labels sit outside it. A real context (every length positive) adds the perimeter and x = 10 steps.
  Board text: `‹…›` inside a label marks upright words (`mtext` in board.js).
* **The board is keyed scenes** (`scene1`, `sceneT` tiles, `sceneG` grid, `sceneQ` monic); `blend` mixes step k−1 and k, so Back
  reverses. Sprites z < 2, then the tile layer (`drawTiles`), then z ≥ 2. **The rAF loop must only be requested when none is pending**
  (`if(busy && !raf)`): drawTiles calls wake(), which once doubled the loop every frame (2 fps).
* The working (side panel): Split, then group (default) or Two numbers. Test it with numbers (156 = 12 × 13). Your own: an area or
  "(area) ÷ side"; a non-monic quadratic that doesn't factorise is refused with a reason.
* Verified (Playwright, 2026-12-10): every tab × kind × side on/off × tiles on/off, every step at four progress values, at 1366×768,
  1024×768, 1920×1080, 1280×720 and 390 (up to 270 questions / 7,256 frames a size; answers expand back to the area at 36 values,
  brackets multiply back, Show me locks every factorisable question, no NaN, nothing off the board, no overlaps, no page scroll on
  desktop); Check messages; 23 UI checks (tabs, card switch both ways, Build it / Show me labels, zero pairs, Show me, Try another
  way, Clear, Fill the corner, a hand build locks, tray leaves, Vary x, settings persist, outcome tags); a real-mouse drag build.
