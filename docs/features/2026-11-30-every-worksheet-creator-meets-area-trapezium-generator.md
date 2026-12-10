# EVERY WORKSHEET CREATOR MEETS THE AREA OF A TRAPEZIUM GENERATOR'S STANDARD

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-30. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-30, later): EVERY WORKSHEET CREATOR MEETS THE AREA OF A TRAPEZIUM GENERATOR'S STANDARD.**
Jeff: anything not set up like `worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html` is legacy, and gets the
same audit as the interactive tools (outcome and content statements, then UI and pedagogy). Project doc
`claude/worksheet-upgrade-audit.md` (the standard, the tiers, one line per creator).
* **THE STANDARD:**
  - no topbar;
  - bands: levels as tick-chips with quick sets, the creator's own options, lettered problem-type cards (switch, e.g., How many, total pill), then spacing / colour or B&W / worked example / name and date / answer key (**off by default**);
  - Generate · Print · Reset;
  - A4 pages of 196 × 281 mm, measured then packed;
  - a worked example on page 1, "Your turn" where a page has room, and a green key with a one-line reason.
  Settings that change what is asked re-roll the questions; looks-only settings redraw the same paper.
* **THE KIT: `tools/worksheet-frame/`** holds `frame.css`, `frame.js` (`WSFrame(cfg)`), `head.html` (PWA + the one Cloudflare
  line), `build.py` and `rebuild.py` (MAP: name → page [+ core]). `src/<name>.html` is each page's config and cards;
  `src/_<core>_core.js` is the earlier creator's generator code, kept VERBATIM and put in at `/*@CORE@*/`. **Edit src/ or
  the frame, then `python3 tools/worksheet-frame/rebuild.py` — never the built page.** README there. Frame gotchas:
  - question numbers are `q.qn` (a creator may use `q.n`);
  - frame classes `.qTop .ansLine .work .drawBox .keyAns .keyWhy` clash with old CSS, so a port scopes its old CSS under a
    creator class (`.cs`, `.dg`, `.rtd`, `.mf`, `.af`, `.cts`, `.uc`, `.pp`);
  - copy the old page's `:root` variables too, or its pictures draw black;
  - `cfg.code` and `cfg.ytLabel` may be functions of the options (Unit Conversion's codes follow the stage; translated "Your turn").
* **Rebuilt on the kit (18):**
  - Tier 1, old minimal makers, written new:
    - Substitution;
    - Adding and Subtracting Integers (was "Number Line Worksheet Maker — Sweet to Extra Hot");
    - Products and Factors (was "Factors Worksheet Creator");
    - Fraction to Percentage;
    - Number Line — Missing Value;
    - Factoring for Multiplication (EN/AR/FA).
  - Tier 2, ported with their generators kept:
    - Fraction Grid to Number Line;
    - Visual Patterns (`patterns.js`);
    - Counting Strategies (Linear) (the tool's `clEngine` inlined, + an "Argue about it" section);
    - Division by Grouping (Spicy quotients 400–999);
    - Ratio Table Division;
    - Multiplying Fractions;
    - Adding and Subtracting Fractions (redesigned from ONE type into six: count on the line, rename then add, calculate, missing fraction, spot the mistake, use it);
    - Complete the Square;
    - Unit Conversion (pair picker kept);
    - Perimeter of Plane Shapes (family picker kept);
    - Stacked Bar Ratio;
    - × ÷ 10.
  - Every port has a worked example, Your turn and an "Argue it" section. The trilingual ones keep EN/AR/FA, including a
    translated Your turn.
* **Already standard (13), touched only for:**
  - a phone rule: the preview is zoomed to the screen, and the type-card examples wrap at 390. The zoom comes off for any control
    click or change and goes back on after, so the paper is always measured unzoomed.
  - fill-in step cards never go 3 across: Trapezium A/B/Halve the height, and Triangle A.
  - Area Model's three blanks in a tight card are narrower, so the × and = no longer shrink to 7px.
* **Whole-topic creators (130), via `tools/whole-topic-worksheets/frame/` (`make_shell.py` → `assemble.py`):**
  - topbar gone;
  - Level is a pair of radio chips over the hidden `#levelSel`, which keeps its id;
  - a Colour select (`.bwOut` greys);
  - `#toggleKey`: key pages OFF by default;
  - `#toggleEx` worked example on page 1, ON. `pickExample()` takes the first ticked type, in syllabus order, that gives a written
    answer with a reason. It is drawn as a key card with the reason forced (`FORCE_WHY`). Its height goes into page 1's budget
    via `.pIntro`, and it is **hydrated only once the page is attached** (`hydrateIntro(out)`). Hydrating it before the page was
    in the document left engine diagrams untrimmed, so page 1 was planned ~30 mm too tall;
  - a gap of 44 mm or more becomes "Your turn: write a question like question n";
  - the paper generates on load, on a level change and on Reset.
  - `test.py`:
    - reads pages.json beside itself and serves from `WT_BASE` (default :8766);
    - sets the level through the hidden select;
    - ticks the key;
    - leaves the example out of its counts.
* Shikaku and Sudoku sheets generate on load and on a level change. The game sheets (Nasty Game, Crack the Equation pairs),
  both puzzle sheets and the times-table poster otherwise keep their own designs on purpose: they are score sheets and a
  poster, not question papers.
* toolLinks: the three renamed creators' titles and notes were updated (`?v=` bumped in resources/index.html, the teacher
  portal and the Day Book). Homepage cards unchanged (their names are the tool families').
* Verified:
  - every frame creator: smoke at every level × 3 spacings with the key on; PDF pages = preview;
  - all 37 single-page creators at 390 with no sideways scroll;
  - `test.py` on all 130 whole-topic pages.
