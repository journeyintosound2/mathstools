# Standard Deviation: How Spread Out? (2026-12-16)

Stage 5 teaching tool, the first of the **Data analysis** series (Phase 1 of the plan in project doc
`claude/data-series-plan.md`; design: `claude/standard-deviation-design.md`). Filed under **MA5-DAT-C-01**
idea `standard-deviation`, and under **MA4-DAT-C-02** (ideas `measures-of-centre`, `effect-of-points`) as
`?tab=1`, the Balance point tab, "for Stage 4". Tool 2 (Quartiles and Box Plots) is next; the quizzes and a
worksheet creator for MA5-DAT-C-01 come after both tools.

- Page `interactive-tools/stage-5/statistics-probability/standard-deviation/`. Source
  `tools/tool-shell/src/standard-deviation.html`; build from `tools/tool-shell/`:
  `python3 build.py src/standard-deviation.html ../../interactive-tools/stage-5/statistics-probability/standard-deviation/index.html`.
- localStorage `mmt.standardDeviation.v1` (settings only); `?tab=1|2|3|4` opens a tab for one visit; test hook
  `window.__SD__`. No Firebase.
- Conventions for the whole series (decided in the plan): **population σ** (a calculator's σx, a
  spreadsheet's STDEV.P), as Stage 6 Standard does; the sample sx is named once, as "for samples, met in
  Stage 6". All data made up. Colours: dots blue, mean orange, median green, spread purple, guesses pink.

## The one picture: a dot plot on a beam
Values sit on a number line drawn as a beam. The camera is a sprite, so the line zooms and pans smoothly and
Back plays every move in reverse. The mean's support triangle hides the tick number under it (the label
above says the value).

## Four tabs (keys 1 to 4)
1. **Balance point** (the mean). The beam is held level at both ends. *Predict first*: drag the pink
   triangle (or ↑/↓). *Let it go*: the beam tips about the guess towards the heavier side (tilt from the
   dots' pull, kept so the low end stays on the board; tick numbers fade while it is tipped). *Balance
   point*: it settles level on the mean. *Distances*: an arrow from the mean to each dot. *Left against
   right*: the arrows lined up end to end from the balance point, left total = right total (shrunk the same
   on both sides when they would run off the line, with a "drawn at n% size" note). *The mean*: the sum ÷ n.
   *One far value*: one value moved far away; the mean moves, the median does not (median line a setting).
   *Why we need another measure*: with directions the arrows always add to 0. Drag any dot at the balance
   steps and the balance point follows.
2. **Typical distance** (σ). Predict a typical distance with a pink bracket, the distances as arrows, σ as a
   band one σ either side of the mean, how many values are inside (a setting), then **What changes σ?**:
   chips (add to every value, double every value, one value far away, all the same, start again) and
   dragging dots; the working shows the live mean and σ. On a narrow board the chips use short labels and
   the plot moves down by their measured height.
3. **Compare.** Two datasets (the same mean or different means; σ at least 1.5 times as big for one),
   *Predict first* as a vote (which looks more spread out?), the means, the standard deviations, then
   **Say it in a sentence**: click each gap to choose the word (green when it fits, red when it does not),
   and the finished sentence (a setting).
4. **Work it out.** Small data (whole-number mean, deviations at most 5, Σ|d| ≤ 20): the mean, the
   deviations as arrows, each squared as a real square (in a slot at least as wide as its caption, so two
   0² never overlap), the total, shared out equally (n equal squares), the side of one of them is σ (marked
   on the plot), then a spreadsheet (=AVERAGE, =STDEV.P) and a calculator (σx, not sx). Optional z-score
   step (off).

## Settings
Kind of data per tab, contexts or plain numbers, few or more values, predict first, the far value, the
median, inside the band, the sentence, digital tools, z-score (off), 1 or 2 decimal places. **Your own** (Y):
3 to 15 values (tab 4: up to 8, within 30 of each other), two sets on tab 3, with an optional description
and unit; on the question card Y moves past the card first.

## Listed
toolLinks rows under MA5-DAT-C-01 and MA4-DAT-C-02 (`?tab=1`), toolFamilies lines (empty until the family
is built), toolMenus: a new series **"data" / "Data analysis"**, related tools (Bin Toss, Absolute and
Percentage Error, Fraction Bar + Number Line), menu text for the tool and `?tab=1`; homepage Interactive card
after Coin Flip.

## Verified (Playwright, session scratch)
12,000 generated questions over every tab × kind × size × context with every mean, median, σ, inside count,
square total and comparison recomputed independently (0 failures); 1,280 frames (8 questions × every step ×
4 tabs) at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 with nothing off the board, no text
overlapping, no NaN, no page scroll on desktop; 2,200 frames at three points of each move; σ never on the
screen before its step; 54 interaction checks (real-mouse guess and dot drags, keys, vote, sentence gaps,
change chips with σ re-derived, settings removing and adding steps, your own data refusals and acceptance in
every tab, Back mid-flight, persistence, `?tab=`, panel, full screen, the working enlarged).
