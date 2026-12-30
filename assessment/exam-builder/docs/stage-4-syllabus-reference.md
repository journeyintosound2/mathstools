# Stage 4 — syllabus coverage for the question banks

NESA Mathematics K–10 (2022), Stage 4 (Years 7–8). Sixteen core outcomes, one
Revision Generator topic each. Completed 2026-09-24: before then the generator
had 11 of the 16 topics and several of those were missing content points.

NESA material is Crown copyright. This file paraphrases structure and outcome
codes for build planning; every prompt in the banks is original.

---

## Coverage

| Outcome | Topic in the generator | Bank | Types | Status |
|---|---|---|---|---|
| MA4-INT-C-01 | Integers | `question-banks/integers/` | 24 | **+7** (see below) |
| MA4-FRC-C-01 | Fractions, Decimals and Percentages | `question-banks/fdp/` | 31 | **+5** (see below) |
| MA4-RAT-C-01 | Ratios and Rates | `question-banks/ratios-rates/` | 21 | same types; faults fixed and more stories, 27 December 2026 (`tools/stage4-ratios.mjs`) |
| MA4-IND-C-01 | Indices | `question-banks/indices/` | 27 | **+1, then −4 on 28 Dec** (letters are Stage 5), **+6 on 29 Dec** (the dot points that had none) |
| MA4-ALG-C-01 | Algebraic Techniques | `question-banks/algebraic-techniques/` | 28 | 7 types added 29 Dec 2026 (`letters-laws-factors.js`) |
| MA4-EQU-C-01 | Equations | `question-banks/equations/` | 28 | 28 December 2026, evening: **+5** (what x stands for, which equation fits a story, what the answer means, how many solutions x² = c has, formulas that lead to x² = c), and bar models with the number beside every x. 28 December 2026 (`tools/stage4-equations.mjs`): two inequality types moved out (they are Stage 5, Equations B); **+2** for exact and decimal answers to x² = c and ax² = c; pronumerals on both sides take 2 steps; formulas mostly leave an equation to solve |
| MA4-LIN-C-01 | Cartesian Plane and Linear Relationships | `question-banks/linear-relationships/` | 32 | December 2026: + figure 0, which figure, the start and the step, which one doesn’t belong, points between two points, step races, lines that never meet, an equation with two graphs, two deals. The five gradient and intercept types are Stage 5 content: `extension: true`, off until ticked |
| MA4-LEN-C-01 | Length | `question-banks/length/` | 30 | 9 types added 30 Dec 2026 (`extra-types.js`) |
| MA4-ARE-C-01 | Area | `question-banks/area/` | 23 | same types, 30 December 2026 (`tools/stage4-area.mjs`): “choose a unit” is now “which one can’t be right?”; lengths that aren’t needed; more shapes on squares; kites and parallelograms in composite figures; false lines of working and pictures that said another length put right; rings and joined shapes drawn to their own proportions |
| MA4-VOL-C-01 | **Volume** | `question-banks/volume/` | 17 | **new** |
| MA4-PYT-C-01 | Pythagoras Theorem | `question-banks/pythagoras/` | 17 | **+1**; 5 types about areas added 29 Dec 2026 (`extra-types.js`) |
| MA4-ANG-C-01 | Angle Relationships | `question-banks/angles/` | 14 | **+7** |
| MA4-GEO-C-01 | **Properties of Geometrical Figures** | `question-banks/geometrical-figures/` | 22 | **new** |
| MA4-DAT-C-01 | **Data Classification and Visualisation** | `question-banks/data-visualisation/` | 17 | **new** |
| MA4-DAT-C-02 | **Data Analysis** | `question-banks/data-analysis/` | 16 | **new** |
| MA4-PRO-C-01 | **Probability** | `question-banks/probability/` | 22 | **new**; 6 types added 28 Dec 2026 (`extra-types.js`) |

329 Stage 4 question types in total (was 227).

The outcome statements are in `resources/resourcesManifest.js`. The content
points below were checked against the Adventure's Stage 4 skill lists
(`game-platforms/mills-maths-adventure-source/src/maths/curriculum/stage4/`),
which were built to "full NESA coverage" for the same outcomes.

---

## What each new or extended topic covers

### Integers — MA4-INT-C-01 (24 types, +7 on 27 December 2026)
From the four Stage 4 teaching tools: which side of zero, and how far
(situations, opposites, the same distance from zero, halfway) · every integer
that fits · what each minus sign says · a number sentence for a situation
(start, change or end; a difference; an even rate) · groups of a negative
number, and the opposite of groups · missing numbers in × and ÷ · brackets to
put in or to leave out (every place that works is in the answer).
Division with remainders, rounding, estimating and place value are whole-number
work, not dot points of this outcome: they are `extension: true`, so they start
unticked. A dot with no number under it is gone from the number line, and
small faults are fixed (UTC offsets that do not exist, double brackets in a
substitution, "spot the error" always has four different choices). Checked by
`tools/stage4-integers.mjs`.

### Volume — MA4-VOL-C-01 (17 types)
Counting unit cubes · V = lwh · units of volume (mm³, cm³, m³) · units of
capacity (mL, L, kL, ML) · volume ↔ capacity (1 cm³ = 1 mL, 1 m³ = 1 kL) ·
identifying prisms and their uniform cross-section (and why a pyramid, cone or
sphere is not one) · V = Ah from a given area, and A from V · triangular,
trapezium/parallelogram/rhombus and composite prisms · cylinders (1 dp or
exact in π) · missing dimensions (including a cube's edge) · capacity of
containers · worded problems (fill time at a flow rate, pouring, concrete
cost, water-level rise, rainfall into a tank, a trough) · choosing units ·
spot the error · multi-part.
Stage 5 Volume A keeps part-circle prisms and composite cylinders.

### Properties of Geometrical Figures — MA4-GEO-C-01 (22 types)
Naming conventions (∠ABC, △ABC, the side opposite a vertex, ∥, ⊥) ·
classifying triangles by sides, by angles, and both · naming quadrilaterals
from their markings · properties of the special quadrilaterals (sides,
angles, diagonals) · the classification hierarchy, true or false · which names
fit after two clues, always/sometimes/never, adding the marks to a figure (the
key draws them) · convex and non-convex polygons · angle sum of a triangle · isosceles and equilateral
triangles · exterior angle of a triangle · angle sum of a quadrilateral
(including one with a reflex angle) · angles in parallelograms, rhombuses,
kites and isosceles trapeziums · unknown sides from properties · angles as
algebraic expressions · multi-step problems with reasons · explaining the
angle-sum and exterior-angle results · a proof or only an example · multi-part.
**Definitions:** isosceles means at least two equal sides, a trapezium has at
least one pair of parallel sides, and a square is a rectangle and a rhombus, so
a question that wants one name asks for the most specific one.
**Not included:** line/rotational symmetry and ruler-and-compass
constructions — not clearly Stage 4 content in the 2022 syllabus; add them as
types if the faculty wants them.

### Data Classification and Visualisation — MA4-DAT-C-01 (17 types)
Classifying variables (numerical discrete/continuous, categorical
nominal/ordinal) with and without reasons · census, sample, primary and
secondary data, bias · frequency tables from raw data · reading column/bar
graphs, dot plots, stem-and-leaf plots, histograms and frequency polygons,
sector graphs, divided bar graphs, line graphs and pictograms · calculating
sector angles · constructing a column graph, dot plot, histogram or
stem-and-leaf plot on provided axes · choosing the best display · misleading
graphs (truncated axes) · multi-part.

### Data Analysis — MA4-DAT-C-02 (16 types)
Mean, median, mode (including bimodal and "no mode") and range · all four
together · statistics from a frequency table, dot plot, stem-and-leaf plot and
column graph · missing value from a mean · outliers and their effect on the
mean vs the median · shape (symmetric, positively/negatively skewed, bimodal)
· comparing two groups on a back-to-back stem-and-leaf plot · choosing a
measure of centre · the effect of adding, removing, shifting or scaling data ·
multi-part.

### Probability — MA4-PRO-C-01 (22 types)
Sample spaces · chance language · the 0–1 scale · theoretical probability with
dice, spinners, counters in a bag, numbered cards and letter tiles ·
probability as a fraction, decimal and percentage · probabilities add to 1 ·
complementary events and P(not A) = 1 − P(A) · relative frequency ·
theoretical vs experimental · expected frequency · outcomes that are not
equally likely · fair or biased · combining the results of several groups ·
random numbers on a calculator · a complement in another form · whether two
events are complementary · whether a table of probabilities could be right ·
multi-part. Single-step experiments only; two-step
experiments are Stage 5.

### Added to existing banks
- **Angle Relationships** (`angles/extra-types.js`): naming angles, classifying
  angles (acute → revolution), complementary and supplementary, reflex
  angles, naming the angle pair on a transversal, "are the lines parallel?"
  with reasons, multi-step parallel-line problems with reasons.
- **Fractions, Decimals and Percentages** (`fdp/extra-types.js`): terminating
  and recurring decimals with dot notation, one quantity as a percentage of
  another (with unit conversion), profit and loss. Added 26 December 2026: profit
  and loss out of the selling price (and the cost from a selling price), two
  percentage changes in a row, and the total price from the GST (in `gst-tax`,
  where the GST in a total is now found with ÷ 11).
- **Indices** (`indices/extra-types.js`): HCF and LCM by prime factorisation (not in the dot points, so it starts unticked). Every base is a number: the four types with letters were taken out on 28 December 2026. `indices/roots-and-words.js` (29 December 2026): base, index and exponent; the square and the square root of a product; a root to one decimal place; exact or approximate; which powers can be joined.
- **Length** (`length/extra-types.js`, 30 December 2026): the fewest lengths
  you need, what a cut does to the perimeter, which of two methods is right,
  the edge of joined shapes, always, sometimes or never, once round or up,
  part of the way round, exact curved edges, and the same turn further out.
- **Pythagoras** (`pythagoras/extra-types.js`): identify the hypotenuse and
  state the theorem for a labelled triangle. Added 29 December 2026, the theorem
  as a fact about areas: the area of a square and its side, the missing square,
  a tilted square on dots, squares that do or don't fit, and exact lengths.

Each extra-types file is appended to its bank's `TYPE_LIST` / `GENERATORS`
with a spread, so the original file was touched in three lines only.

---

## New engines

| Engine | File | Draws |
|---|---|---|
| `geometry-engine` | `engines/geometry/geometry-engine.js` | any figure from named points: polygons, intervals, lines, equal-side ticks, parallel arrows, angle arcs (incl. reflex), right-angle marks, side labels |
| `statistics-engine` | `engines/statistics/statistics-engine.js` | column, bar, histogram (+ polygon), dot plot, stem-and-leaf (incl. back-to-back), line, sector, divided bar, pictogram; `blank` for construct questions; `yMin` for misleading graphs |
| `probability-engine` | `engines/probability/probability-engine.js` | spinner (equal or weighted, with a key when sectors are narrow), bag of lettered counters, 0–1 scale with markers, cards / letter tiles |

`volume-engine` gained a `cube-array` type (unit-cube stacks) and a
`showArea: false` option on the uniform-cross-section prism.

Shared bank code lives in `question-banks/_shared/`:
`bank-helpers.js` (random helpers, formatting, `makeQuestion`,
`generateFromRegistry`), `figure-helpers.js` (builds triangles and
quadrilaterals FROM THEIR ANGLES so the picture matches the numbers) and
`data-helpers.js` (contexts, dataset generators, summary statistics).

`utils/multiple-choice.js` now honours a bank-supplied `mcDistractors` array,
so word answers ("Isosceles", "Categorical (ordinal)", "Likely") convert to
good multiple-choice items without printing the options on the
short-answer version.

---

## Conventions (in addition to the Stage 3 ones)

- **Figures are built from their numbers.** A triangle labelled 40°, 65°, x IS
  that triangle; the harnesses re-measure every labelled angle.
- **Charts are drawn from the answer's data.** Bars, dots, leaves, bins and
  sectors are recounted by the harness, never trusted.
- Sector-graph totals divide 360, so every sector is a whole number of degrees.
- A rounded mean says "correct to 1 decimal place" in the prompt; an exact one
  does not.
- Probabilities are simplified fractions unless a decimal or percentage is
  asked for.
- A question whose answer is a single capital letter (a scale marker, a
  vertex) is `mcEligible: false` — "A. C, B. A…" reads badly.
- Solids drawn by the volume engine are always marked "not to scale", since
  the engine draws fixed proportions.

---

## Harnesses

`node tools/stage4-<topic>.mjs` — each re-derives every answer independently:

| Harness | Checks |
|---|---|
| `stage4-geometry.mjs` | re-measures 5 000+ labelled angles; classifications from the drawn shape |
| `stage4-area.mjs` | every area from the lengths on the picture; sizes turned into m²; no “=” between different numbers |
| `stage4-volume.mjs` | V from the drawn dimensions; unit factors from definitions |
| `stage4-data.mjs` | both data banks; recounts displays; recomputes statistics |
| `stage4-probability.mjs` | recounts spinners, bags, cards; tables sum to 1 |
| `stage4-angles.mjs` | the 7 new angle types; parallel test and pair names from geometry |
| `stage4-gapfill.mjs` | FDP/Indices/Pythagoras additions (recurring decimals by BigInt division) |
| `stage4-indices.mjs` | every Indices answer worked out again from the words, the working line by line, Spot the error (always really wrong, one right choice), no letters |

Then `node tools/verify.mjs` for schema, diagram rendering and token leaks
across every bank, and `node tools/picker.mjs` (needs jsdom) for the UI.

## Known follow-ups
- Arabic/Farsi prompt translation for the five new topics falls back to the
  generic translator; topic-specific phrase tables would improve it.
- Possible extra types: symmetry of triangles and quadrilaterals; two-way
  tables (if the faculty treats them as Stage 4).
