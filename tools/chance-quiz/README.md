# Chance Experiments: five student quizzes and two worksheet creators (Stage 4, MA4-PRO-C-01)

Built from the Stage 4 Probability tools: Are You In?, Which Bag?, Everyone Else, and Count It or Try It?

| Page | Scope | Questions in |
|---|---|---|
| `sample-space-and-chance` | ss | `parts/q_ss.js` |
| `sharing-out-1` | so | `parts/q_so.js` |
| `complementary-events` | ce | `parts/q_ce.js` |
| `expected-and-observed` | eo | `parts/q_eo.js` |
| `mixed` | mix | all four, and `parts/q_mx.js` |

- **Build:** `python3 build.py`. `CHQ_ONLY=ss,so` builds only those pages. `CHQ_NOWS=1` leaves the worksheets out. Never edit the built pages.
- **Engines:** `python3 engines.py` checks that the four teaching tools still give what the quizzes use. If a tool changes, run it, then build again.
- **Shared code:** the quiz frame comes from `linear-quiz`, `fractions-quiz` and `probability-a-quiz`, with the changes listed in `build.py`. `parts/p4_class.js` holds the class, bar, wheel and table pictures.
- **Papers:** `parts/z_plans.js` (ten makers a level). `MIXPAT` sets the order of the mixed paper.
- **Words:** "they share 1", "in, out of everyone", "everyone else", "what we expect", "what we got". Results are striped, and what we expect is solid.
- **Rules:** one stage only, no two-way tables or Venn diagrams of two attributes (Stage 5), no playing cards or betting, no "real" chance for a cup, a cap or a brick.
- **Worksheets:** `ws/` holds the two worksheet cores. See the note at the top of each file.
