# DATA ANALYSIS A — FOUR STUDENT QUIZZES AND THREE WORKSHEET CREATORS

> Dated 2026-12-16. Where this disagrees with CLAUDE.md, CLAUDE.md wins.
> Read first: `2026-12-16-standard-deviation.md`, `2026-12-16-quartiles-box-plots.md`,
> `2026-12-16-comparing-datasets.md` (the three teaching tools).
> Project docs `claude/data-a-quiz-worksheet.md`, `claude/data-series-plan.md`.

**MA5-DAT-C-01** (Core). Each of the three Data Analysis A tools now has its own quiz and its own worksheet creator,
and there is a Mixed quiz. **Phase 4 of the data series is complete: three tools, four quizzes, three worksheet
creators.** Ideas: `standard-deviation`, `quartiles-iqr`, `box-plots`.

## ONE BUILD FOR EVERYTHING: `python3 tools/data-quiz/build.py`
It writes the four quiz pages, `dqa/quiz.js`, `dqa/quiz.css`, the three worksheet banks
`tools/worksheet-frame/src/_da{sd,qb,cm}_core.js` and the three worksheet sources
`tools/worksheet-frame/src/{standard-deviation,quartiles-box-plots,comparing-datasets}.html`.
Then `python3 tools/worksheet-frame/rebuild.py . standard-deviation quartiles-box-plots comparing-datasets`
and `node tools/build-pwa.mjs`. **Change a tool's maths → re-run both builds.** `DQA_ENGINES=/path python3 build.py`
writes just the three engines and `pics.js` to that path and stops (used by the Node checks).

* **The cut** is Numbers of Any Magnitude's (see that note): each tool from the first helper after `"use strict";`,
  wrapped as `ENG.sd / ENG.qb / ENG.cmp = (function(HOOK){ … })(HOOK)`. Quizzes: to `THE WORKING, THE QUESTION CARD,
  THE STEP TEXT` (maths, state, steps, board). Worksheets: to `THE STEPS` (maths and state) — **every worksheet bank
  carries all three engines**, because it also carries the quizzes' question makers (below).
* **The quizzes' question makers are shared with the worksheets**: `parts/d4a_sd.js`, `d4b_qb.js`, `d4c_cmp.js` go into
  the quiz AND into each worksheet bank (with `d2_engines.js` from `const SD = ENG.sd` on, and a few helpers), so a
  paper asks what the quiz asks, with the same data, answers and reasons. `ws/common.js` sets an item out on paper
  (`fromItem`): labelled boxes at Sweet and Mild, lines at Medium and Spicy; a choice as A–D to circle; a box plot as a
  printed scale (the key draws it, labelled); the key gives the answer and the item's own reason.
* **`pics.js`** (the `PX` pictures, shared by the quizzes and the worksheets): dot plots (close values stack, so a wide
  scale never overlaps dots; readable dot plots are kept to a 40-unit span), box plots (one or several on one scale,
  `fine:true` marks every whole number when the span is 80 or less, `blank` rows to draw on, `labels` for the key),
  column graphs, grouped histograms, stem-and-leaf plots, frequency tables, data cards.

## The quizzes: four pages, one engine
`online-quizzes/stage-5/statistics-probability/data-analysis/{standard-deviation,quartiles-box-plots,comparing-datasets,data-a-mixed}.html`
+ `dqa/quiz.js` + `dqa/quiz.css`, from `tools/data-quiz/parts/` (d1_head, d2_engines, d3_input (reading numbers and the
box-plot input), d4a/b/c (makers), d4d_plans, d5_model, d6_marking, d7_card, d8_end), `shell.html`, `base.css` + `quiz-extra.css`.

* Registry `data-a-<slug>-quiz` → tool `data-a-<slug>-student-quiz`, masteryTopic `data-a-<slug>`, topic
  statistics-probability (the Mixed page is `data-a-mixed.html`, tool `data-a-mixed-student-quiz`; the build strips the
  doubled prefix). `window.DQA.scope` = sd | qb | cmp | mix. Mixed takes questions from the three plans in turn.
* **Levels** (10 questions; the model fades, the data moves from dot plots and short lists to graphs, tables and words):
  - Standard Deviation: **Sweet** the mean (dot plot), which is more spread out or more consistent, σ of 0, adding and
    doubling, σ worked out in the squares table (exact), which group is more consistent · **Mild** means with a decimal,
    σ exactly then to 1 d.p., a far value, a comparison sentence, within one σ, spot the mistake · **Medium** σ from a
    dot plot and a frequency table, σx or sx, within one σ, working backwards, spot the mistake · **Spicy** σ from a
    frequency table, working backwards (one missing value, one value added), the largest σ of three (not the largest
    range), two changes at once, spot the mistake.
  - Quartiles and Box Plots: **Sweet** the median (list, dot plot), the range, Q₁ and Q₃ (odd n), a quarter in each
    section, reading a box plot, drawing a box plot from its five numbers · **Mild** even n, the IQR, drawing from a
    list, a far value (range or IQR), the shape, the median from a dot plot · **Medium** from a stem-and-leaf plot, a
    column graph and a dot plot, drawing from a dot plot, spreading out the middle, the shape from a box plot, grouped
    data, spot the mistake · **Spicy** the IQR and drawing from a stem-and-leaf plot, grouped data, the 1.5 × IQR rule,
    what a box plot hides, spot the mistake, which value has 75% above it.
  - Comparing Datasets: **Sweet** typically higher, more consistent, the difference in medians, an IQR, overlap, the
    sentence, True and False · **Mild** overlap, the sentence, Can't tell, a tail pulls the mean, three groups ·
    **Medium** mean and σ or median and IQR, True/False/Can't tell, is the difference real · **Spicy** True/False/Can't
    tell, is it real, deciding for a typical occasion or for someone who needs it every time (the whisker ends).
* **The model** is the tool's board for THIS question (`VIEW` names it per engine and tab), beside it at Sweet and
  Mild, behind "Show the model" at Medium (`model:n/total`), none at Spicy. It stops at `it.stop` until the question is
  settled; steps that need the tool's buttons (`play`, `judge`, `check`, `guess`, `say`, `sent`) are dropped
  (`dropSteps`). Values the board would show early are masked "?" through the tools' `HIDE("v:…")` (`it.maskV`); step
  words have the answer replaced after =, ≈, "is", "at", "be" (`it.hideNums`). A wrong first answer plays it to the end.
* **Drawing a box plot** (`boxInput`): five handles (min, Q₁, median, Q₃, max) on a scale with every whole number
  marked; drag, or select and use the arrow keys (Shift ×5, Home/End); handles can't cross; a handle not yet moved is
  hollow and the box is dashed grey until all five are placed. Marked per handle; all five must be placed (free nudge).
  After settling a faint green box plot shows the right one.
* **Marking** (`d6_marking.js`): right = equal at the decimal places asked (dp null = exactly). Free nudges: unreadable,
  the right value not rounded, too few decimal places, Q₁ and Q₃ swapped, **quartiles found with the median kept in
  both halves** (`fiveIn`; the tools leave it out when n is odd). Each known slip has its own message (sx for σ, the
  variance, the mean absolute deviation, the median for the mean, the total, the range for the IQR, the unsorted
  middle…). Only the first check scores; Next on an unanswered question = wrong.
* **Calculator** (top bar, `mmt.dataAQuiz.calc`, `?calc=0` hides it): √, x², xʸ, Ans, and a **Statistics mode**: type
  the data, read n, Σx, x̄, σx and sx, each with Put in. Tags `calc:used|unused|off` and `statmode:used|unused`.
* types[] object shape (sd-*, qb-*, cm-* in `CAT_NAMES`) + `level:`, `scope:`, `model:`, `calc:`, `statmode:`.
  No typed answer is saved. Hook `window.__DQA__`.

## The worksheets: three creators on the frame
`worksheet-creators/stage-5/statistics-probability/{standard-deviation,quartiles-box-plots,comparing-datasets}.html`
(rebuild.py MAP `dasd`, `daqb`, `dacm`). Sections (extra = off until ticked):
* **Standard Deviation**: A the balance point · B how spread out (Spicy: the largest σ of three) · C work out σ (Sweet
  and Mild: a printed table x | x − mean | (x − mean)², boxes for the mean, the total, the share and √; the key fills
  the table) · D σx or sx · E what changes σ · F compare with the mean and σ (Medium and Spicy: write the sentence) ·
  G within one σ · H work backwards · I spot the mistake · J fluency (extra).
* **Quartiles and Box Plots**: A order and halve (data cards and places to write them in order; the key rings the
  median and quartiles) · B the five-number summary (list, dot plot, stem-and-leaf, column graph) + range and IQR ·
  C draw the box plot on a printed scale · D read a box plot · E a quarter in each section · F from a graph · G range or
  IQR · H the shape · I grouped data (extra) · J outliers 1.5 × IQR (extra) · K spot the mistake · L fluency (extra).
* **Comparing Datasets**: A centre and spread · B draw two box plots on one scale, then compare · C how much they
  overlap · D say it in a sentence (gaps at Sweet and Mild) · E mean or median · F True, False or Can't tell (three
  statements to tick, one always Can't tell) · G is the difference real · H decide · I three groups (extra) · J spot the
  mistake (a bigger box called more consistent, a bigger box read as more values, whisker ends used for typical) ·
  K fluency (extra).
* Working space select (faded by level / always the frames / lines only). Worked example on page 1. Hook `window.__WS__`.

## Verified
Node: 9,600 generated questions over every page and level (one right MC option, distinct options, own answer accepted,
every slip refused, box answers on the scale and on half-unit steps, no undefined/NaN), 2,280 medians, quartiles,
IQRs, ranges, means and σ re-derived independently. Browser: every page × level played right through and with a wrong
first answer on every other question at 1366×768 and 390×844 (the answer never in the words or labelled on the board
before checking or at the model's limit, the save payload, no sideways scroll), box plots drawn with the keyboard.
Worksheets: every level and the full ladder at three spacings with every section on (nothing past a page or wider than
its card, the key mirrors the paper, no answers on student pages).
