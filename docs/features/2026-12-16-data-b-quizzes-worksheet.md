# DATA ANALYSIS B — FOUR STUDENT QUIZZES AND A TWO VARIABLES WORKSHEET CREATOR

> Dated 2026-12-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Read first: `2026-12-16-two-variables.md` (the teaching tool) and `2026-12-16-data-a-quizzes-worksheets.md`
> (the Data A family, whose build this copies). Project docs `claude/data-b-quiz-worksheet.md`, `claude/data-series-plan.md`.

**MA5-DAT-C-02** (Core). The Two Variables: Scatter Plots and Lines of Best Fit tool now has four quizzes and a worksheet
creator. **Phase 6 of the data series is complete.** Ideas: `describe-bivariate`, `scatter-plots`, `interpret-bivariate`.

## ONE BUILD FOR EVERYTHING: `python3 tools/data-b-quiz/build.py`
It writes the four quiz pages, `dqb/quiz.js`, `dqb/quiz.css`, the worksheet bank `tools/worksheet-frame/src/_dbtv_core.js`
and the worksheet source `tools/worksheet-frame/src/two-variables.html`. Then
`python3 tools/worksheet-frame/rebuild.py . two-variables` and `node tools/build-pwa.mjs`.
**Change the tool's maths → re-run both builds.** `DQB_ENGINES=/path python3 build.py` writes the engine and `pics.js` only.

* **The cut**: `ENG.tv` from `tools/tool-shell/src/two-variables.html`, the Data A shape. Quiz: to `THE WORKING, THE
  QUESTION CARD, THE STEP TEXT` (NEED + NEED_BOARD names asserted). Worksheet: to `THE STEPS`.
  Two patches made by build.py: `draw()` is `HOOK.redraw()`, and the tool's `growForOverlay` returns at once on a
  laptop when `HOOK.noGrow` (the quiz sizes the board itself; the tool's version cleared the board's height on every
  overlay, which fought `fitBoard`).
* **The quizzes' question makers go into the worksheet too**: `parts/b4_items.js` (ONE, TWO, MC, GAPS, PLOT, LINE, PICK,
  `gen`, `onGrid`, `wrongLine`, `scat`), `b4a_vc.js`, `b4b_sl.js`, `b4c_dp.js`. Paper and quiz ask the same.
* **`pics.js`** (`PX`): `scatter` (grid with minor squares of 1, 2 or 5 of something, never 1.25; zigzags; lines clipped
  to the box; guides; rings; crosses; pill labels that avoid the dots; `scales:false` for axes only, `axes:false` for a
  blank grid), `mini` (0–10 square for picture choices), `table` (two tables when there are many pairs).

## The quizzes: four pages, one engine
`online-quizzes/stage-5/statistics-probability/data-analysis/{variables-and-cause,scatter-plots,describe-and-predict,data-b-mixed}.html`
+ `dqb/quiz.js` + `dqb/quiz.css`. Registry `data-b-<slug>-quiz` → tool `data-b-<slug>-student-quiz`, masteryTopic
`data-b-<slug>`; `window.DQB.scope` = vc | sl | dp | mix. Hook `window.__DQB__`.

* **Ladders (10 questions):**
  - Variables and Cause: **Sweet** one variable or two, which goes across (two choices), which pair a ringed dot shows
    (on a labelled line or halfway), associated or a cause, the third variable, what the plot tends to show · **Mild**
    comparing two groups is one variable, which graph, the dependent variable, the cause sentence with gaps · **Medium**
    which goes across and why, reading a dot typed, how to find out (an experiment), spot the mistake · **Spicy** new
    stories with a third variable (never two with the same third variable on a paper), axes the wrong way round.
  - Scatter Plots: **Sweet** plot 3 pairs (axes from 0, the first pair given, a readout), read a dot, the scale,
    the best of three lines (Line A, B, C), what is wrong with a line, count above, draw a line (count shown), click the
    outlier · **Mild** zigzags, balance, outlier lines · **Medium** six points with zigzags, four line pictures, the mean
    point, leave the outlier in? · **Spicy** seven points, weak data to draw through, no model.
  - Describe and Predict: **Sweet** direction (strong data), strength **strong or weak only** (no "moderate" trap),
    form, a description with gaps (strong data), match, predict at a labelled line or halfway (strong or moderate data),
    interpolation or extrapolation · **Mild** moderate added, steeper is not stronger, backwards, outside the data ·
    **Medium** no association added, how sure, why a prediction could be wrong, spot the mistake · **Spicy** curves and
    outliers in a description, weak data, impossible far predictions.
* **Inputs**: plot (click to plot, click again to take off; arrow keys + Enter; the cursor's place read to a screen
  reader where no readout shows), line (two handles and the body drag; arrows, Shift for big steps; a count at Sweet and
  Mild), pick (click a dot; arrows + Enter), gaps (selects). Clicks map through `getScreenCTM`, so a graph drawn smaller
  than its box still lands right. `lineVerdict`: slope inside a window by strength AND (squared error ≤ 1.3 × the best
  line's, or balanced and through the middle).
* **One screen at 1366×768** (the target; 1280×720 and 1024×768 close): a plain scatter plot that IS the model's first
  step is not drawn twice (`data-same`, `.picInModel`: the card points to the model; still drawn on a phone).
  `fitPic()` shrinks the card's graph (via `--fitH` on the card, so an input that redraws its svg keeps the size; floor
  220 px for an input, 175 for a picture) and trims the board; on a short screen four long choices go beside the graph
  (`.qBody.side`); a graph question uses smaller words and gaps (`withPic`); a picture-and-choices card gets half the width.
* Stories are told once a paper where possible (`ctxOf` in `buildPaper`).

## The worksheet creator
`worksheet-creators/stage-5/statistics-probability/two-variables.html` (frame: `tools/worksheet-frame/src/two-variables.html`
+ `_dbtv_core.js`, MAP `'two-variables'` → `dbtv`). Paper code in `tools/data-b-quiz/ws/common.js` (paper helpers;
`PLINE` is the paper's answer line, because `LINE` is the quiz's line-of-best-fit item) and `ws/tv.js` (sections),
`ws/paper.css`.

Sections (the tool's tabs in order): **A** one variable or two · **B** which goes across · **C** association or cause ·
**D** plot the pairs (a printed grid: scales at Sweet and Mild, axes only at Medium, a blank grid at Spicy; the key plots
every dot) · **E** read the graph and its scales · **F** choose the line of best fit · **G** draw a line of best fit
(counts at Sweet and Mild; every other one at Medium and Spicy finds the mean point first; the key draws the line) ·
**H** outliers (circle it; the key rings it) · **I** describe (words to circle at Sweet and Mild, a sentence at Medium
and Spicy) · **J** match and compare scatter plots · **K** predict from the line (the key draws the reading) · **L** how
reliable · **M** spot the mistake · **N** the equation of the line (extra, off: beyond the dot points, from Linear
relationships) · **O** our own data (extra, off: a table of ten pairs, a blank grid and the questions). Worked example:
arm span and height of six students.

## Checked
3,000 generated quiz questions (every plan × level × 25: an item every time, one right choice, distinct choices, no
NaN/undefined), 4,200 independent checks (the tool's line and least squares accepted, wrong lines refused, plotted points
on the lattice, predictions on the line with their tolerance, strength bands by eye, interpolation right, gaps' answers in
their options), 640 papers (no story twice); every page and level played to 10/10 and with wrong first answers at
1366×768, 1024×768 and 390; plot, line and pick with a real mouse and the keyboard at 1366, 1280 and 390; every kind of
question at 1366×768 with no page scroll; payload (no typed answers). Worksheet: every level and spacing with every
section (nothing past a page or card, key mirrors the paper, no answers on student pages), PDF pages = preview, 390 wide.
