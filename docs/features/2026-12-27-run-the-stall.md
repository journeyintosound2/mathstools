# Run the Stall (student game, 27 Dec 2026)

Phase 5 of the **Probability series** (MA5-PRO-C-01, Core: `multistage`, `multistage-problems`, `simulations`). Plan: project doc `claude/probability-series-plan.md`.
Design: `claude/run-the-stall-design.md`. The first one in the series that students use by themselves, on their own laptop or phone. It uses Phases 1 to 4.

- Page `interactive-tools/stage-5/statistics-probability/run-the-stall/`, one file. **Built** by `python3 tools/run-the-stall/build.py`; parts and rules in `tools/run-the-stall/README.md`.
- Registry `run-the-stall` (category Quiz, so a teacher can set it in *Set an Online Task*), writes `tool: "run-the-stall-student-game"`, masteryTopic `run-the-stall`.
- No new server function and no rules change.
- **Teacher guide** `run-the-stall/teacher-guide.html`, one A4 page, written by hand (not by the build).

## The game
Three days of the school fair, a stall a day: **Two Throws** (a share of a share), **Two Counters** (kept, so the bag remembers), **Second Chance** (at least one: who is left?). Each day is the same
seven steps, seven marks:

| step | what happens | marks |
|---|---|---|
| Build | make the stall fit the fair's rule ("between 10 and 25 in every 100 people must win"), then **make a call**: too few, fits, too many | |
| Test | three goes by hand, then 97 more; what do the results tell you? | 1 |
| Work it out | the chance, in two parts; does the stall fit? If not, change it | 2 |
| Price | what does one go cost you in prizes, on average? Set a price; predict the profit | 2 |
| Open | 100 people walk past. Some play, some say "too dear" | |
| Look back | 1,000 days like this one. Was today lucky, unlucky or ordinary? | 1 |
| Improve | try two more prices, keep one: a mark if it makes at least 80% of the best price | 1 |

**The maths wins, not the luck.** The tin and the stars go by the *average* day, and every average on the page is people × what each go leaves, so a student can check it. In 7,200 pretend days,
"cost + $3, then follow the averages" got at least two stars 88% of the time; three random prices with the luckiest day kept, 42%; charging the whole prize, never.

- **Levels.** Sweet counts people in a crowd of 100. Mild uses fractions and percentages with the crowd walking the tree. Medium has two different lines, matching counters and the crowd only if asked for.
  Spicy has two prizes, a rule to hit exactly ("exactly 2 in every 5 must win": design the bag), three spins and working backwards, with the tree only if asked for.
- **Your own stall**: build anything, test it, price it. No questions, nothing saved.
- Only the first try scores. A wrong try gets a reason where the slip is a known one, then "Show me". Two wrong tries show the answer.
- On Friday the page says plainly that players, on average, go home with less than they paid.
- `?level=sweet|mild|medium|spicy|own`. A game in progress is kept in that tab. The calculator is the MMT‑100AU.

## Things to know
- Saved: score out of 21, ten skills as right/total, level, stars, dollars raised, how often help was asked for. Never an answer.
- People's demand is simple on purpose: everybody knows what a go is worth and will pay up to a few dollars more for the fun. Each day picks 100 of them at random.
- A price has to leave at least 20 cents a go.
- *Set as task* for this game is in the Teacher Platform and in the *Practise* menu of the four teaching tools. Resources by Stage lists it as a game, which has no task button there (Bin Toss is the same).
