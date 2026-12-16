# Which Is Better? Comparing Datasets (2026-12-16)

Stage 5 teaching tool, the third and last Data analysis A tool of the **Data analysis** series (Phase 3 of the plan
in project doc `claude/data-series-plan.md`; design: `claude/comparing-datasets-design.md`). Filed under
**MA5-DAT-C-01** ideas `box-plots` and `standard-deviation`. Next: Phase 4, the MA5-DAT-C-01 family (four quizzes,
Mixed spanning all three tools, and three worksheet creators).

- Page `interactive-tools/stage-5/statistics-probability/comparing-datasets/`. Source
  `tools/tool-shell/src/comparing-datasets.html`; build from `tools/tool-shell/`:
  `python3 build.py src/comparing-datasets.html ../../interactive-tools/stage-5/statistics-probability/comparing-datasets/index.html`.
- localStorage `mmt.whichIsBetter.v1` (settings only); `?tab=1|2|3` opens a tab for one visit; test hook
  `window.__WB__`. No Firebase.
- The MATHS section starts as Tool 2's (mean, median, quartiles with the median left out of both halves when n is
  odd, population σ, skew) and adds `CMP`: 12 made-up comparison contexts, each with group names, a unit, limits,
  which way is better (`dir` low / high / none), the words for the quantity and the decision (`goal`, `must`).
- Colours as the series: dots blue, mean orange (a triangle), median green, IQR and the box purple, tails pink.

## Three tabs (keys 1 to 3)
1. **Side by side.** Two groups (or three) as dot plots on one scale. *Predict* which is better (or "about the
   same"), then a box plot over each group's faint dots, the five-number table in the working, the centres (medians
   dropped onto the scale), the spreads (IQR brackets, range and IQR rows), the shapes, *how much do they overlap*
   (one median dropped onto the other box plot: at least half, or at least 75%, of the better group was better
   than it, checked against the dots), *say it in a sentence* (gaps to choose, checked at the next step), and the
   decision. Kinds: different centres with similar spreads; the same centre with different spreads; better
   typically against more consistent (the safer choice decided by the worst value: "never more than 33 min"); three
   groups. A context with no better or worse (screen time, pocket money) is described, not judged.
2. **Which measure?** Two groups where the mean and the median disagree (one has a tail of a few far values) or
   agree (both symmetric). Means, then medians, why they disagree (the tail shaded), σ and IQR, which pair to use
   (skewed: median and IQR; symmetric: mean and σ), then **Try it**: pull the tail in, send one value far away,
   or drag the dots, with a live line of means and medians.
3. **What can we say?** Box plots only, groups of different sizes. Five statements to judge **True, False or
   Can't tell from the box plots** (three decidable, at least one true and one false; two can't-tells: how many
   values, the mean, an exact value), checked with reasons, then the dots arrive and settle the can't-tells, then
   **is the difference real?** A median outside the other box is good evidence; each median inside the other box
   means another sample could put them the other way round (an informal rule, after Wild, Pfannkuch, Regan and
   Horton 2011).

## Settings
Kind per tab; fewer (12 to 15) or more (16 to 21) values a group; predict first; compare shapes; means and σ in
Side by side (off); how much they overlap; say it in a sentence; which is better; is the difference real. Notes:
the quartile method, σx on a calculator, all data made up. **Your own** (Y): one group a line, "Name: values";
2 or 3 groups in Side by side, 2 in the others; 5 to 40 values; one decimal place at most.

## Listed
toolLinks row under MA5-DAT-C-01 after Quartiles and Box Plots; toolFamilies line (empty until the family is
built); toolMenus: series **"data"** now holds all three tools, related tools (Bin Toss, Absolute and Percentage
Error), menu text; homepage Interactive card after Quartiles and Box Plots.

## Verified (Playwright, session scratch)
- Engine: 4,400 generated questions (every tab × kind × size): five-number summaries, IQR, range, mean and σ
  re-derived; every kind's promise kept (centre: medians apart, IQRs within 1.28; spread: medians within tolerance,
  IQR ratio 1.9 or more; tradeoff: better typically, the other more consistent and with the less bad worst value;
  three groups 3 apart; disagree/agree; clear/overlap); every overlap claim checked against the dots; every
  statement's True/False re-evaluated from the data and every can't-tell's dots line from the data; 0 failures.
- Layout audit: 1,538 frames (every step of every kind) at 1366×768, 1024×768, 1920×1080, 1280×720, 390×844:
  nothing off the board, no overlapping text, no text under an overlay card.
- Answers never early: 1,600 frames including mid-animation (summaries, verdicts, spreads, shapes, means, the
  statement marks, the dots, the real-difference verdict, and no later step's words).
- 74 interaction checks: votes, sentence gaps, every switch, three groups, the tail chips and a real dot drag,
  the statements and their marking, own data in all three tabs (and the refusals), keys, Back mid-flight,
  persistence, `?tab=3`, panel, full screen, the working lens.
