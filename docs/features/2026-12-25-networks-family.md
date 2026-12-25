# 25 Dec 2026 · Networks: four student quizzes, two worksheet creators, and the Revision Generator's networks questions made to vary

MA5-NET-P-01 (Path). Phase 4, the last of the NETWORKS series, built on its three teaching tools: Only the Joins Matter, Every Bridge Once and Untangle It. Project doc: `claude/networks-family-quiz-worksheet.md`. Plan: `claude/networks-series-plan.md`. With it the outcome is complete: all 16 of NESA's dot points are taught and practised.

## Where things are
- **Quizzes:** `online-quizzes/stage-5/measurement-space/networks/{vertices-edges-and-degree,trails-and-bridges,planar-graphs-and-eulers-formula,mixed}.html`, with `netq/quiz-<scope>.js` (scopes `nw`, `tb`, `pl`, `mix`) and `netq/quiz.css`. Registry ids `networks-<slug>-quiz`. `s5-introduction-to-networks-quiz` is the whole-topic quiz (`introduction-to-networks.html`, next to the folder).
- **Worksheets:** `worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html` and `planar-graphs-and-eulers-formula.html` (MAP `ntb`, `pge`).
- **Build:** `python3 tools/networks-quiz/build.py`, then `python3 tools/worksheet-frame/rebuild.py . networks-trails-and-bridges planar-graphs-and-eulers-formula` from the repo root, then `build-links --page` on the two worksheets. Never edit a built page or `_ntb_core.js` / `_pge_core.js`. `NTQ_ONLY=tb` builds one quiz, `NTQ_NOWS=1` leaves the worksheets out.
  - `engines.py` cuts the engines of the three tools (`ENG.oj`, `ENG.eb`, `ENG.ut`). The card, the marking and the model are the linear family's parts, changed only where `PATCH` in `build.py` says so; the form (a number or a choice, then its reason) is the non-linear family's.
  - Our own parts: `p0_head`, `p1_base` (networks on a card), `p2_answers` (an answer made on the network), `q_nw`, `q_tb`, `q_pl`, `q_mx` (only in Mixed), `z_plans`, `z_names`; `ws/{ncom,ntb,pge}.js`, `ws/paper.css`, `ws/page.py`; `extra.css`.
  - **After a change to `tools/relate/{net,netmake,town,bridges,walk,planar,solids,pipes}.js` or one of the three tools, run this build as well.**
- **Revision Generator:** `question-banks/stage-5/introduction-to-networks/`: `graphs.js` (a kit that makes a random network, draws it clearly, and works out degrees, pieces, crossings, walks and routes) and `varied.js` (nine types that used to print the same question every time). Same 13 type ids; two labels changed.

## New kind of answer: net (`parts/p2_answers.js`)
One board, five ways: click vertices, click an edge, click or drag a walk from vertex to vertex, drag the vertices, join vertices. With a mouse, a finger or the keys. **What a student makes is tested, never compared with ours**, so any right answer is right (Jeff, 25 Dec). A drawing that still has crossings is asked about ("There are still 2 crossings"), not marked wrong; a walk that gets stuck but has a way through is a free nudge.

## Design decisions
- Jeff (25 Dec): four quizzes; any right answer to "make one"; the three houses' pipes by hand, then the proof with gaps, off until ticked; "Can every edge be used once?" and "Do you finish where you started?" instead of "trail, circuit or neither?".
- The levels change HOW YOU KNOW, not how big the picture is. Sweet: try it. Mild: count it. Medium: say so before you try. Spicy: make one, or say why it can't be done.
- "Trail, circuit or neither?" is gone everywhere, because an Eulerian circuit is an Eulerian trail as well. The whole-topic quiz asks the two questions too.
- "Make a trail that isn't a path": a cycle is a free nudge, not wrong, because some books call a cycle a closed path.
- "Is it planar?" is always about the graph, never about the drawing. Euler's formula is only used for a graph in one piece, and the outside is always counted.
- Left out, because NESA's dot points don't have them: weighted networks, shortest paths, spanning trees, visiting every vertex once, colouring, e ≤ 3v − 6 by name.
- Worksheet sections that are off until ticked: Trace in one go, The three houses (draw, then prove), Look through a box, and both sets of quick questions.

## Found on the way
- **The Revision Generator's Königsberg map was wrong.** It showed five pieces of land and bridges that didn't match the network beside it, so a student who drew the network from the map would get another one. It is redrawn (`network-engine.js`): four pieces of land and the seven bridges. It can also leave one out (`drop:[…]`).
- The networks engine now draws loops, two drawings side by side (`graph-pair`), and vertices with no letters.
- An answer that starts "A …" is read by the whole-topic worksheet as "option A", and the wrong choice was marked in the key ("A loop"). The bank's answers don't start with "A" now. Any new multiple-choice bank has to keep to that.
- Black and white: the linear family's `paper.css` fills every circle, which hid the letters in the vertices. `ws/paper.css` puts it right for networks. Only printing in black and white and looking at it found this.
- In a form, a long line of words squeezed its box to nothing at 1024 wide. The words wrap now (`extra.css`).
- "Connected, with degrees 2, 2, 1, 1, 1, 1" can't exist: a network in one piece needs at least one edge fewer than it has vertices.
- "Which letter goes on the vertex with the question mark?" could have three right answers. Found by the check written in another language, not by looking.

## Checks
- About 25,600 checks on 9,600 quiz questions, worked out again in Python with networkx and shapely: answers, reasons, and that each wrong choice is wrong. 8,400 made answers (random walks, joins and drawings): the page judged every one the way networkx does.
- The answer keys of both worksheets worked out again: 11,076 checks.
- `tools/stage5.mjs` works out every networks answer again from the picture (`checkNet`), 60 of each type, every time it runs.
- Seven screen sizes, each question open, wrong and right. Answered through the page with a mouse, with real touch events and with the keys. What is saved was read back: right scores, the kinds of question, no typed answers.
- Each worksheet section at every level and spacing with 30 asked for (3,650 cards): no repeats, nothing past the foot of a page. Black and white looked at.
- Not tried on a real iPad, phone or interactive whiteboard, or with a class.
