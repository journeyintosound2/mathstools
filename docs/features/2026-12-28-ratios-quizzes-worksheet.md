# Ratios: two student quizzes and a worksheet creator (28 December 2026)

Phase 5, first half, of the **Stage 4 Ratios and Rates series** (MA4-RAT-C-01, `simplify-ratios` and `ratio-problems`). The rates half is in the same folders: `2026-12-28-rates-quizzes-worksheet.md`. Plan: project doc `claude/ratios-rates-stage-4-plan.md`. Design: `claude/ratios-family-quiz-worksheet.md`.

## The pages
- **Comparing and Simplifying Ratios** (new) `online-quizzes/stage-4/ratios-rates/comparing-and-simplifying-ratios.html`, from How Many Times as Much? Registry `comparing-and-simplifying-ratios-quiz`.
- **Ratio Problems** `online-quizzes/stage-4/ratios-rates/stacked-bar-ratio.html`, from What Is One Box Worth? **This is the Stacked Bar Model quiz, grown at its own address.** The tool name (`stacked-bar-ratio-student-quiz`), the masteryTopic (`stacked-bar-ratio`), the registry id (`stacked-bar-ratio-quiz`) and the level names are the same, so past results, set tasks and links stay with it. Its old three kinds of question (share a total, one share known, the difference known) are all still here.
- **Ratios with Bars** `worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html`, the Stacked Bar Model generator grown at its own address: 17 sections (A to F compare, G to K problems on the bars, L to N where they turn up, O and P explain and make, Q fluency, off until ticked).
- **Revision Generator** `ratios-rates` (21 types to 26): compare two mixes, a ratio from a fraction, the difference is known, keep a mix in the same ratio (how much to add, the most you can make), find the scale. Ratios to share, the drink and the recipe are now always in simplest form and never equal (2 : 2 : 2 and 2 : 4 could come up). Six more true or false statements.
- **Whole-topic quiz** `ratios-and-rates.html`: Compare two mixes, A ratio from a fraction, Keep a mix in the same ratio, and find the scale inside Scale drawings and maps (all Expected). **Whole-topic worksheet:** the same three.

## How it is built
`python3 tools/ratios-quiz/build.py` from the engines of the two tools (`ENG.hm`, `ENG.wb`; `engines.py` cuts them from the tool-shell sources), on top of the linear family's parts with the non-linear family's form. Then `python3 tools/worksheet-frame/rebuild.py . stacked-bar-ratio` from the repo root (MAP `sbr`), then `node tools/build-links.mjs --page` for the three pages (a rebuild empties the worksheet's "Teach it with" line). `RRQ_ONLY=cs,rp` and `RRQ_NOWS=1` build less.
- `parts/p1_base.js`: `RATQ`, a ratio typed in boxes. The same ratio in another form gets a nudge and costs nothing; the numbers the other way round get their own message. `barG`/`barsQ`, bars with brackets for a card.
- `parts/p2_answers.js`, new kinds of answer: boxes to colour (any arrangement), an amount to drag to the boxes it goes with (or click, or Tab and Enter), every card that fits, cards in order.
- `parts/q_cs.js`, `q_rp.js`: the questions. `z_plans.js`: which ones at each level. `z_names.js`: what the teacher's report calls them.
- `ws/rcom.js` sets the answers out on paper; `ws/rwb.js` is the sections.
- Hook `window.__RRQ__` when `window.__RRQ_DEBUG__` is set.

**Change one of the two tools and re-run this build.** It stops if a part it needs has moved.

## Things to know
- **The model fades by where the amount is.** Sweet and Mild: the bars, with the amount already on them. Medium: bare bars; *Stuck?* puts the amount on and sets up one box (recorded). Spicy: the steps come after checking. On paper: the bars and the bracket (Sweet), the bars only (Mild), a box to draw them in (Medium and Spicy).
- No cross-multiplying. Three shares start at Medium. The MMT-100AU is there from Medium, on map and scale questions only.
- "Which is stronger?" is always worked out by making the water the same.
- A colon is never followed by a ratio after a number ("divide by 15: 30 : 45" reads as three numbers), and a sentence that ends in a number is not followed on the same line by one that starts with one.
- Two captions changed in the tools: "Cut every box in Jug A into 3 pieces." and "1 cm is 8 cm ÷ 8, so divide both."

## Checked
- About 4,600 questions with their reasons, slips and answers worked out again by other code: 0 wrong. The new Revision Generator and whole-topic questions solved again from their words: 58,000, 0 wrong (`node assessment/exam-builder/tools/stage4-ratios.mjs`).
- Both quizzes played through at every level with a mouse, with real touches and with the keys only: right answers marked right, wrong ones wrong, one record saved each, with no typed answers in it.
- About 1,850 screens at eight sizes, open, wrong and right: nothing cut off, no sideways scroll. About 10,200 random presses: no errors.
- The worksheet: every section at every level with as many questions as it allows, no repeats, normal, large print and compact, black and white, and printed to A4.
- Not tested on a real iPad or on paper, or with a class.
