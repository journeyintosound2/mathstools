# Who Did You Ask? Samples and Surveys (2026-12-17)

Stage 5 teaching tool, the fifth and last tool of the **Data analysis** series and the only tool for Data analysis C
(Phase 7 of the plan in project doc `claude/data-series-plan.md`; design: `claude/samples-and-surveys-design.md`).
Filed under **MA5-DAT-P-01** (Path), ideas `media-reports` and `plan-inquiry`. Next: Phase 8, the MA5-DAT-P-01
family (three quizzes: Samples and Sampling · Surveys and Reports · Mixed, one worksheet creator, the Statistical
Inquiry Planner booklet and its lesson plan).

- Page `interactive-tools/stage-5/statistics-probability/samples-and-surveys/`. Source
  `tools/tool-shell/src/samples-and-surveys.html` (edit it directly; it was first put together from parts in the
  session scratch); build from `tools/tool-shell/`:
  `python3 build.py src/samples-and-surveys.html ../../interactive-tools/stage-5/statistics-probability/samples-and-surveys/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.samplesSurveys.v1` (settings only); `?tab=1..5` opens a tab for one visit; test hook
  `window.__SS__`. No Firebase. Everything in it is made up, and the page says so.
- Colours: said yes teal `#0d9488`, said no orange `#ea580c`, the sample navy `#1e3a8a`, biased pink `#db2777`, the
  town's own answer green `#15803d`, spread purple `#7c3aed`; the three age groups pale cyan, violet and amber.
- **The engine keeps the shape a later `build.py` cut needs** (as the other four Data tools): STATE (`STORE`, `S`,
  `HIDE`), a MATHS section with no DOM, then THE STEPS, the board, and the UI. Functions `makeQ`, `derive`, `okQ`,
  `buildSteps`, `sceneAt`, `renderBoard`, `layoutBoard`, `sentenceParts`, `ovFor`.

## The town (DOM-free maths)
- **Wattleford**: 400 people aged 12 and over in four suburbs (Creekside 110, Old Town 100, Hilltop 100, Seaview 90),
  each with its own age mix (12–24, 25–59, 60+). `makeTown(seed)` places them; the board draws one icon per person.
- Six things the council asks (`CTX`): a skate park, later library hours, dogs off the lead on the beach, a free
  weekend bus, a heated pool, two-hour parking. Each has how likely each age group and suburb is to say yes, a place
  where a convenience sample is taken (weighted to the people found there), a reply-slip poll (the keen side much
  more likely to answer), and the wordings for tab 4 (leading, loaded, double-barrelled, missing choices).
- `sampleOf(T, c, meth, n, seed)`: simple random (shuffle), systematic (every kth on the council's list from a random
  start, k = 400 ÷ n), stratified (`allocate`: shares in proportion, largest remainders get the extra ones, then
  random inside each group), convenience and self-selected (weighted draws). `sims` = 100 surveys of a size;
  `mid90` = the middle 90 of them; `nonResponse` = 100 surveys posted, the keen side replying about 3 times as often.
- **Calibrated so the lesson is visible**: convenience samples land 24–37 points from the town's answer and
  self-selected 28–37; fair methods have a spread of about 6–8 points at 40 people. `okQ` keeps the town between
  25% and 75%, a biased method off by at least 15, the biased surveys of 160 centred 16+ away, a wording change of
  12 or more, and 22–45 replies with a 12-point difference.
- Rounded percentages are written with ≈ (`pcEq`), exact ones with =.

## Five tabs (keys 1 to 5)
1. **Census or sample.** *Ask the town*: everyone answers (a census, and with "How long the asking takes" on, how many
   hours of asking that is), then a random 40; how close did the sample get? *Census or sample?*: sort ten situations
   (a class of 26, batteries tested until they die, the national census, tasting biscuits…) with a reason each, then
   name the population and the sample on a two-ellipse picture.
2. **How to choose.** One method per question, drawn on the town: simple random, systematic (the council's numbered
   list with every kth ringed), stratified (the town sorted into age groups, each group's share, then random inside
   it), convenience (a pin where they stood, that suburb lit) and self-selected (a reply slip). Predict first, ask
   them, compare with the town (the town's answer appears on the strip), then **why** (the age mix of the sample
   against the town's). After compare: **Take another sample** (or A) with the same town and method, or the same town
   another way (method chips); the working keeps a record of every sample from this town.
3. **How many?** 100 surveys each of 10, 40 and 160 people as dot plots on one scale, the middle 90 of each bracketed;
   then the town's answer, and a biased way asked of 160: a bigger sample wobbles less, but a biased way stays wrong
   however many are asked.
4. **What did you ask?** A leading question, loaded words, two questions in one, or missing choices, asked of the
   same people as a fair wording: the ones who changed their answer are ringed. *Who didn't answer*: 100 surveys posted
   at random, the replies against all 100.
5. **Read the report.** Made-up reports (an online poll, a graph whose scale starts high, a picture graph twice as
   tall AND twice as wide, a headline that goes further than the numbers, a survey paid for by a pet food brand) checked
   line by line against the checklist (who was asked, how many, how they were chosen, what exactly was asked, who
   paid, does the graph mislead, does the headline match), then fixed. *Deciding with data*: crossing at the lights,
   an insurance price, an umbrella, a recall, decided from a table and two small graphs, with the working.

Every question: predict first (a vote, on by default), then the steps, then "Say it in a sentence": a sentence with
gaps, each clicked through its choices (on by default). The made-up outlets are "The Wattleford Weekly",
"Coastline News", "Harbour FM news" and "Daily Byte"; the brand is "Chompy Chow".

## Settings
Questions per tab; The council asks (one of six, or mixed); Sample size 20 / 40 / 80; Predict first; How long the
asking takes; Show the town's answer from the start (off); Say it in a sentence; font size.

## Listed
toolLinks "Teacher tool" row first under MA5-DAT-P-01 (before the whole-topic quiz and worksheet); toolFamilies line
(empty until Phase 8: the Practise menu shows the whole-topic quiz and worksheet meanwhile); toolMenus: series
**"data"** now holds all five tools, menu text, related tools (Bin Toss, Probability Spinner Simulator, Absolute and
Percentage Error); homepage Interactive card after Two Variables.

## Verified (Playwright, session scratch)
- Engine: 2,268 questions over every tab × kind × council question × size (20/40/80): a good question always found
  (no fallback), samples of the right size with nobody twice, stratified shares adding to n, no NaN; `allocate` over
  2,000 random cases.
- Layout audit: every step of every kind at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 (865 frames), and
  again with samples of 20 and 80: no NaN or undefined, nothing off the board, no labels touching, overlays inside
  the board, no page scroll on desktop, no sideways scroll. Keys wrap onto more lines on a narrow board, and a
  suburb's name drops its count, then its icon, then shrinks to fit its block.
- 41 interaction checks with a real mouse and keyboard: the question card, votes (and taking one back), sentence
  gaps, a second Back mid-move finishing it, arrow keys, tabs 1–5 by key, Take another sample, a method chip on the
  same town, key A, every setting (predict, sentence, sizes 20 and 80, the council's question, early, kind), settings
  kept after a reload, Enter for a new question, the sort chips, Show all, the panel button.
