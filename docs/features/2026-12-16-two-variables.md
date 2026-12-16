# Two Variables: Scatter Plots and Lines of Best Fit (2026-12-16)

Stage 5 teaching tool, the fourth tool of the **Data analysis** series and the only tool for Data analysis B
(Phase 5 of the plan in project doc `claude/data-series-plan.md`; design: `claude/two-variables-design.md`). Filed
under **MA5-DAT-C-02**, ideas `describe-bivariate`, `scatter-plots` and `interpret-bivariate`. Next: Phase 6, the
MA5-DAT-C-02 family (four quizzes: Variables and Cause · Scatter Plots and Lines of Best Fit · Describe and Predict ·
Mixed, and one worksheet creator).

- Page `interactive-tools/stage-5/statistics-probability/two-variables/`. Source
  `tools/tool-shell/src/two-variables.html`; build from `tools/tool-shell/`:
  `python3 build.py src/two-variables.html ../../interactive-tools/stage-5/statistics-probability/two-variables/index.html`.
- localStorage `mmt.twoVariables.v1` (settings) and `mmt.twoVariables.ours.v1` (the class's own data, see below);
  `?tab=1..5` opens a tab for one visit; test hook `window.__TV__`. No Firebase.
- Colours: dots blue, the line of best fit orange, the class's own line pink, the band and the mean point purple,
  inside the data green, outside the data amber, impossible red.
- **The engine keeps the shape a later `build.py` cut needs** (as the three Data A tools): the script opens with `$`,
  then STATE (`STORE`, `S`, `HIDE`), a MATHS section with no DOM, then "THE STEPS" and "THE WORKING, THE QUESTION
  CARD, THE STEP TEXT". Functions `makeQ`, `derive`, `okQ`, `buildSteps`, `sceneAt`, `renderBoard`, `layoutBoard`.

## The maths (DOM-free)
- Least squares for the "good" line (`fitOf`: m, b, r and the mean point), a quadratic test for a curve (`bendOf`),
  strength from |r| (`strengthOf`: 0.8 strong, 0.55 moderate, 0.28 weak, below that none; the words are said by eye,
  r is never shown), an outlier test (leave one out, z of 3.4 or more and at least 16% of the y-range).
- 21 made-up contexts (`BV`): arm span and height, hand span, study and marks, plant height, car age and value
  (curved), ice creams and temperature, sleep, screen time, distance and fuel, exercise, price, altitude, running,
  stopping distance (curved), tea cooling (curved), and three with no association (shoe size and marks…). Each has
  names, units, a range, a rule, the strengths it allows, a floor or cap, and what goes impossible far outside.
- Points are made to a target strength band, so "strong" is strong. Axes go up in 1, 2 or 5 steps and never below 0
  for data that can't be negative; a scale that doesn't start at 0 gets a zigzag.

## Five tabs (keys 1 to 5)
1. **One or two?** *Variables*: sort investigation questions into one numerical variable or two (comparing two
   groups is still one variable), choose which goes across (the one that might explain the other), then see each
   pair become one dot: a dot plot of each variable beside the scatter plot. *Cause*: a strong association that is
   not a cause (sunscreen sales and shark sightings, foot length and reading level…), guess, then the third
   variable it hides is coloured in, and say it in a sentence.
2. **Plot it.** Draw the axes, plot the first pair with guides, then the class clicks to plot the rest from the
   table (a wrong click says what was wrong: swapped, the x right, the y right); Plot all. A setting shows what
   starting the axes at 0 would hide. *Our data* plots the class's own measurements.
3. **Line of best fit.** Predict which of three lines fits best (joining the dots, first point to last, all above
   the points, too steep, forced through 0), drag your own by two handles with a live count above and below, lock it
   and try another, then a good line with the gaps to it. An outlier kind: the line with and without it, and whether
   to keep it. The mean point and the equation are settings, **both off by default**.
4. **Describe it.** Direction, strength (a band round the line, and three small reference plots on a ladder), linear
   or curved, outliers, then a sentence with gaps to choose. *Gallery*: match six small scatter plots to their
   descriptions; steeper is not stronger.
5. **Predict.** Read a prediction off the line inside the data and how sure it is (the spread of the dots there);
   follow the line far outside the data until it gives something impossible; work backwards from a y-value; a weak
   association where a prediction is a wide guess; why a prediction can be wrong.

## Our data (Jeff, 2026-12-16: it stays on the teacher's computer)
"Our data" (Y, or on the question card) opens a box for the class's own pairs: presets (arm span and height, hand
span and height, foot length and height, sleep and a ruler-drop catch distance, pulse at rest and after star jumps,
or something else), the names and units, then the pairs, one a line. **Numbers only**: anything with a letter is refused
("numbers only, please: no names or words"), 5 to 40 pairs, 2 decimal places at most. It is saved in
`mmt.twoVariables.ours.v1` on that computer only, nothing is sent anywhere, it carries across tabs 2 to 5, and Clear
(pressed twice) deletes it.

## Settings
Kind per tab; fewer (8 to 12) or more (14 to 20) points; predict first; tempting mistakes; the count above and
below; the line stays put; the mean point (off); the equation of the line (off); outliers; why a prediction can be
wrong; say it in a sentence. Notes: lines are drawn by eye; all data is made up except the class's own.

## Listed
toolLinks row under MA5-DAT-C-02 (before the whole-topic quiz and worksheet); toolFamilies line (empty until
Phase 6); toolMenus: series **"data"** now holds all four tools, menu text, related tools (Counting Strategies for
Linear Relationships, Two Lines, One Point), and Counting Strategies now lists it back; homepage Interactive card
after Comparing Datasets.

## Verified (Playwright and Node, session scratch)
- Engine: 43,092 checks over every tab × kind × size: strength made = strength read for every band, curved data
  bends and linear data doesn't, outliers really are outliers, the six gallery plots match their descriptions and
  the steep one is weaker, axes from 0 for non-negative data, every candidate line is the mistake it claims, every
  prediction and "impossible" value re-derived. One rare gallery retry is caught by `newQ` (30 tries).
- Layout audit: about 1,300 frames (three questions per kind, every step) at 1366×768, 1024×768, 1920×1080,
  1280×720 and 390×844: no NaN, nothing off the board, no labels overlapping, overlays inside the board, no page
  scroll on desktop.
- 44 interaction checks: clicking to plot and each wrong-click message, plot all, dragging the handles and the whole
  line, lock, start again, votes, picking the outlier, sorting, the sentence gaps, the gallery, our data (names
  refused, numbers saved, kept after a reload, carried to tabs 3 and 5, Clear twice deletes it, only the tool's own
  keys in localStorage), the equation off by default, Next and Back mid-flight, keys, `?tab=4`, no outside requests.
