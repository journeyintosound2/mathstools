# Run the Stall (student game)

Phase 5 of the Probability series (MA5-PRO-C-01). Three days at the school fair on the student's own device. One page, no build step beyond this folder, no Firebase
key in it: sign-in and saving are the shared `quizAuthUI.js` / `earlySubmit.js`.

    python3 tools/run-the-stall/build.py        # writes interactive-tools/stage-5/statistics-probability/run-the-stall/index.html

**Edit the parts here, never the built page.** The build keeps the page's own menu block (`mmt-links:quiz`) as `tools/build-links.mjs` left it.

| part | what it holds |
|---|---|
| `e_engine.js` | the maths, no page needed: stalls, chances (exact fractions), the crowd, demand, an average day, a real day, 1,000 days, stars; `PLAN` = each level's three days, `TARGETS` = Spicy's exact rules |
| `q_ask.js` | the questions: `askOf(id, day)` for r, a, b, c, p, l; the named slips; reading and marking an answer |
| `k_shim.js`, `p_pics.js` | the drawing kit and every picture |
| `c_cards.js` | the card beside the picture, one per screen |
| `f_flow.js` | the order of the screens, building, testing, the day, trying prices, the board by mouse, finger and keyboard |
| `z_end.js` | certificate, saving, levels, calculator, start-up |
| `shell.html`, `stall.css` | the page and its look |

The build also takes `tools/relate/util.js`, parts of `tools/chance/` (crowd, bag, spinner, hoop), `tools/data-quiz/base.css` and the docked calculator from `tools/quiz-frame/calc/`.
Change one of those and build this again.

## Rules it keeps
- **The maths wins, not the luck.** Stars and the tin go by the *average* day (people who play × what each go leaves), never by the day that happened.
  `dayPlay × dayLeft = dayAvg` is what every table, picture and star uses, so a student can check any of them by multiplying.
- Demand is fixed and simple: 100 people walk past, each knows what a go is worth and will pay up to `F` dollars more for the fun (`playShare`). A day picks 100 of them at random.
- The first try at each question is what scores. A second wrong try shows the answer. An empty or unreadable answer is free.
- Saved: tool `run-the-stall-student-game`, score out of 21, ten skills (`rs-…`) as right/total, level, stars, dollars raised, help and calculator used. **Never an answer.**
- A game in progress is kept for this tab only (`sessionStorage mmt.runTheStall.v1`).
- `?level=sweet|mild|medium|spicy|own` opens a level. Test hook `window.__RTS__`; `window.__RTS_FAST__ = 1` skips the movement.
