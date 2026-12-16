# Quartiles and Box Plots: The Middle Half (2026-12-16)

Stage 5 teaching tool, the second of the **Data analysis** series (Phase 2 of the plan in project doc
`claude/data-series-plan.md`; design: `claude/quartiles-box-plots-design.md`). Filed under **MA5-DAT-C-01**
ideas `quartiles-iqr` and `box-plots`, and under **MA4-DAT-C-02** (idea `analyse`) as `?tab=4`, the Shape tab,
"for Stage 4". Tool 3 (Which Is Better? Comparing Datasets) is next; the MA5-DAT-C-01 quizzes and worksheet
creator come after the three Data A tools.

- Page `interactive-tools/stage-5/statistics-probability/quartiles-box-plots/`. Source
  `tools/tool-shell/src/quartiles-box-plots.html`; build from `tools/tool-shell/`:
  `python3 build.py src/quartiles-box-plots.html ../../interactive-tools/stage-5/statistics-probability/quartiles-box-plots/index.html`.
- localStorage `mmt.quartilesBoxPlots.v1` (settings only); `?tab=1|2|3|4` opens a tab for one visit; test hook
  `window.__QB__`. No Firebase.
- **Quartile method (the series convention):** with an odd number of values the median is left out of both
  halves (the usual NSW school method). A note in Settings says some calculators and spreadsheets use another
  method. Outliers are informal ("far from the rest"); the **1.5 × IQR rule is a setting, off by default**.
- Colours as Tool 1: dots blue, mean orange, median green, quartiles and the box purple, guesses and tails
  pink, min/max ink. Whisker sections tinted blue, box sections purple.

## Four tabs (keys 1 to 4)
1. **Build it.** The data as numbered cards (7 to 15). Put them in order (each card's place written under
   it) → the min and max → the median (odd: the middle card lifts out; even: halfway between the two middle
   cards) → the two halves bracketed → the quartiles as the middle of each half → the five labels fall onto a
   number line → the box plot. *Predict first* (a vote): which section holds the most values, the longest,
   the shortest, or all the same? *A quarter in each section*: the dots arrive, the four sections are
   counted, every one holds a quarter, so a short section means crowded values, not fewer (and a dot on a
   line is counted by its card's place). *Range and IQR* as two brackets. On a tall (phone) board the
   cards and the box plot are drawn closer and centred.
2. **From a graph.** A dot plot, a column graph (discrete values) or a stem-and-leaf plot (with a key): count
   n, *predict* the median by dragging the pink triangle (↑/↓), then find the median, Q₁ and Q₃ by counting
   positions (each found value ringed and labelled), the min and max, and draw the box plot under the graph
   on the same scale. **Read a box plot**: vote how much of the data is inside the box, then the five
   numbers, 25% in each section, and the range and IQR. **Grouped data**: a histogram of class intervals;
   the median and quartiles can only be placed in a class (cumulative counts over the bars), not given exactly.
3. **Range or IQR?** A dot plot with its box plot, range and IQR. *Predict*: one value is about to move far
   away; which changes more? It moves (beyond the 1.5 × IQR fence, always): the range jumps, the IQR stays.
   Then the middle values spread out instead: the IQR grows and the range stays. A card of each measure's
   merits; the optional outlier rule (the whisker stops at the last value inside, the outlier drawn on its
   own). **Try it**: chips (one value far away, spread the middle, squeeze the middle, start again) and
   draggable dots, with the live range and IQR in the working.
4. **Shape.** One dataset as a dot plot, a histogram and a box plot on one scale. *Predict* the shape, name
   it (symmetric, positively skewed, negatively skewed: skew is named for its tail; the tail is shaded, or a
   mirror line for symmetric), the mean and the median (the mean pulled towards the tail), then **What does it
   hide?**: a second dataset with two clusters and exactly the same five-number summary, so exactly the same
   box plot. **Try it**: give it a tail to the right or left, make it symmetric, or drag the dots.

## Settings
Kind of data per tab (tab 1 odd or even n; tab 2 dot plot, column graph, stem-and-leaf, read a box plot,
grouped; tab 3 far value high or low; tab 4 symmetric, positive or negative), contexts or plain numbers,
fewer or more values (labels per tab), predict first, count the sections, range and IQR, the 1.5 × IQR rule
(off), mean and median, the same box plot. **Your own** (Y): 5 values or more, up to 15 (tab 1), 40 (tab 2)
or 30; tab 2 draws it as the graph chosen in Settings, or a dot plot if it doesn't suit.

## Data
16 made-up contexts with a range, floor, cap, a natural shape and whether they suit a stem-and-leaf plot;
4 grouped contexts. Shapes are sampled from weighted values; tab 4 sizes are 4k + 3 (15, 19, 23) so each
section is a whole quarter. Every tab 3 question is checked so the far value can clear the fence inside the
context's limits (marks cannot go below 0), or another context is tried.

## Listed
toolLinks rows under MA5-DAT-C-01 and MA4-DAT-C-02 (`?tab=4`), toolFamilies lines (empty until the family
is built), toolMenus: added to series **"data"** after Standard Deviation, related tools (Bin Toss, Fraction
Bar + Number Line), menu text for the tool and `?tab=4`; homepage Interactive card after Standard Deviation.

## Verified (Playwright, session scratch)
- Engine: 14,080 generated questions (every tab × kind × size × contexts/numbers): the five-number summary,
  range and IQR re-derived independently, every section holding exactly ⌊n/4⌋ values with n mod 4 on the
  lines, grouped classes holding the quartile positions and frequencies summing to n, tab 3's far value beyond
  the fence with the IQR unchanged and the spread middle keeping the range, tab 4's shape matching its kind and
  the clustered dataset having the same five numbers. 0 failures.
- Layout audit: 1,371 frames (every step of every kind) at 1366×768, 1024×768, 1920×1080, 1280×720, 390×844:
  nothing off the board, no overlapping labels.
- Answers never early: 1,584 frames including mid-animation (median, quartiles, range/IQR, counts, the far
  value, the shape and the mean all checked against their steps); no NaN or undefined.
- 67 interaction checks: votes, the real-mouse median guess and ↑/↓, all graph kinds, the tab 3 chips and a
  real dot drag, the fence step, the tab 4 shape chips, every settings switch, own data in all four tabs (and
  the refusals), keys, Back mid-flight, persistence, `?tab=4`, panel, full screen, the working lens.
