# Multistage Probability: five quizzes and two worksheet creators (Stage 5 Core, MA5-PRO-C-01)

    python3 tools/probability-a-quiz/build.py                      the quizzes, and the worksheets' banks
    python3 tools/worksheet-frame/rebuild.py . multistage-experiments plan-run-and-judge-a-simulation      from the repo root
    node tools/build-links.mjs --page <page>                       after either, or its menu stays empty

`PAQ_ONLY=eo,ss` builds only those quizzes. `PAQ_NOWS=1` leaves the worksheets out.

| Page | Bank | What it asks |
| --- | --- | --- |
| Every Outcome | `parts/q_eo.js` | lists, grids, equally likely or not, a fair game |
| A Share of a Share | `parts/q_ss.js` | a crowd down a tree, then chances; put it back or keep it; both, exactly one, none; work backwards |
| At Least One | `parts/q_al.js` | who is left; 1 take away none; how many goes; two plans |
| Simulations | `parts/q_sm.js` | a stand-in with the same chance; one go; run it; estimate; what more goes fix |
| Mixed | `parts/q_mx.js` | all four, and which way to use |
| Multistage Experiments (paper) | `ws/mse.js` | sections A to P |
| Plan, Run and Judge a Simulation (paper) | `ws/prs.js` | sections A to O, with spinners to cut out, random digits and a recording sheet |

**Where things come from.** The model beside a question is the teaching tool's own board: `engines.py` cuts Two Shots, Does It Remember?,
At Least One and Stand-In out of `tools/tool-shell/src/`, so a fix in a tool, in `tools/chance` or in `tools/relate` reaches the quizzes
the next time `build.py` runs. The card, the marking and the fraction boxes are `tools/fractions-quiz`'s, which takes them from
`tools/linear-quiz`. `build.py` checks every patch it makes and stops when a source has changed.

**The levels.** Sweet: crowds that split into whole people. Mild: the same crowds, as fractions. Medium: chances only, unequal, some
missing. Spicy: work backwards, three stages, make one.

**Words.** Always say that one doesn't change the next, or that the first one is put back or kept. "A share of a share", "put the groups
together", "who is left?", "a stand-in has the same chance". A school fair with play money: no cards, no betting.

**On paper.** `ws/prob.js` has the trees with boxes to write in (`trP`: `{ bx:value }` is a box, and is filled in the key), things to
shade or ring (`pkP`), and `turnOn`, which gives each page a "Your turn" that belongs to a section on that page. `qzR` stops a statement
from being printed twice on one paper. The unit square is always drawn square (`sqS`).

Test hooks: `window.__PAQ__` (quizzes) and `window.__WS__` (worksheets).
