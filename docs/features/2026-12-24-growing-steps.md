# Growing Steps: Quadratics and Parabolas — Stage 5 teaching tool (2026-12-24)

Phase 6 of the **Linear and Non-linear Relationships** series, on the shared kit (`tools/relate/`), which gained `steps.js` and `quad.js`. Tool only: its quizzes and worksheets come with the
Non-linear family. **The grapher grew with it** (below). Project docs: `claude/growing-steps-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-NLI-C-01** `connections` (the tool), **MA5-NLI-C-02** `quadratic` (`?tab=3`) and `distinguish` (`?tab=5`).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/growing-steps.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/growing-steps.html ../../interactive-tools/stage-5/algebra/growing-steps/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/{steps,quad}.{js,css}` | New in the kit: **read its README**. `plane.js` (`uneq`) and `bars.js` (`id`) have one new option each; Add or Multiply?, One Triangle and Start and Step were built again |
| `interactive-tools/stage-5/algebra/growing-steps/index.html` | The built page (never edit it) |

localStorage `mmt.growingSteps.v1` (settings only). `?tab=1..5` and `&kind=` open a tab, or one kind of question, for one visit. Test hook `window.__GST__`. No Firebase.

## The idea

In a linear relationship the step stays the same. In an exponential one the multiplier does. Here **the step grows, and always by the same amount**: the change in the step. It is written in its own yellow column in every record.

## The tabs (keys 1 to 5)

1. **Grow a square.** Square tiles, one border at a time. Students predict how many more tiles the next square needs, then see why it is always 2 more than the last border (a copy of the last one fits, with one tile left at each end).
   The tiles stand up in columns, the orange pieces drop to the axis, and each is 2 taller than the last. Skip to 11 by 11; a square 2½ units wide; twice as wide is 4 times as many tiles; the equation. Also two or three squares (y = 2x², the change is 4) and a square with a path (y = x² + 5, the change is still 2).
2. **Both ways.** The side they know, then x = −2, then the curve folds over. The fold line is x = 0. **Zoom in on the vertex**: a V, a flat piece, or a curve? The steps from one end to the other go −5, −3, −1, +1, +3, +5: the same change all the way.
   How far across does it go? Its features. Also y = −x², and k from −2 to 2.
3. **Stretch and flip.** y = kx²: every height × k. Square first, then multiply. **Is it a different shape?** A photo of the new curve, made bigger or smaller, fits y = x² exactly: every parabola is the same shape. Which is the widest? Or find k from the graph.
4. **Lift it.** y = kx² + c: the same amount added to every height. **Are the two curves getting closer?** Measure straight up. The new vertex; how many x-intercepts, and where; why x² = −4 has no solution; all the features in a table. Or read the equation from the graph.
5. **Use it (Balls, bridges and brakes).** Braking distances from Transport for NSW, a wet road, and a branch 40 m ahead · a falling ball (5, 15, 25 m), and why its graph curves when it falls straight down · over the fence: choose where the axes go, find k from the landing point, check the fence · the cable of a footbridge.

Every tab ends in **Explore**: a marker, a point or a vertex to drag; *Match a curve* on tab 3, six challenges on tab 4; and **On the grapher** opens the same graph there. **Your own** (the pencil) on tabs 1 to 4; an equation is typed as y = 2x² − 8, 9 − x^2 or ¼x², and it says why if it can't use one.
**Settings**: the questions for each tab, Predict first, One more question.

## Wrong answers, and what each one means

Built round: the next border is the same as the last · −2 squared is −4 (−3² and (−3)²) · the vertex is a point, like a V · a parabola has upright sides it never gets past · 2x² is (2x)² · a narrower parabola is a different shape · k = −3 is the "widest" because it is the smallest number · + c moves it sideways or makes it narrower ·
the curves get closer when one is lifted · measuring k from the x-axis, not from the vertex · x² = 9 only has 3 · every parabola crosses the x-axis · twice as fast takes twice as far to stop · a ball falls the same distance every second · the graph is a picture of the path.

## Facts used

- **Braking distances** (dry road): 10, 23, 41 and 64 m at 40, 60, 80 and 100 km/h; stopping distances 27, 56, 97 and 133 m dry, 31, 64, 111 and 154 m wet. Transport for NSW, *Safe stopping distance*
  (https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/roads-safety-and-rules/safe-driving/safe-stopping-distance), read 24 Dec 2026. The reaction distances and the wet braking distances are the differences. 50 km/h: 21 m to react, 16 m to brake, from the speed fact sheet
  (https://towardszero.nsw.gov.au/sites/default/files/2021-05/RS-FactSheet-Speed-TZ-FINAL.pdf).
- **The curves y = 0.0064x² and y = 0.0085x² are ours**, fitted to those figures; each is within 1 m of every one of them. The page says so in Explore.
- A ball falls about 5t² metres in t seconds (4.9t², and less with a lot of air). The cable of a suspension bridge with a level deck is a parabola (https://plus.maths.org/content/outer-space-bridging-gap). The throws and the bridges are made up, and the page says so.

## The grapher

- **Vertex** (a chip for any parabola): marks it, draws the dashed axis of symmetry, and writes both in the list, exactly. Without it, a small grey dot sits at the vertex; tapping it says *vertex (2, −3)*.
- **Change in the step** in any table (an equation's own, or one that was typed): a yellow column beside the step.
- `rows` sent by a tool can carry `{ vx:1 }` and `{ tb:{ …, m:"++" } }`.

## Checked

On the finished version: 1,600 random questions, every step and every answer, 63,500 pictures at 1366×768, 1024×768, 1920×1080, 1280×720, 820×1180 and 390×844, plus large text and mixed settings: no script errors, no labels on each other, off the board or under a card, and the right answer to
every question worked out again another way (tiles counted one by one, the equation read back from the card, the curve scanned for its crossings). That found one real fault: y = 2x² − 5 crosses the axis at places that are not exact. Explore in 11,000 random positions. 134 steps played, turned back part way and
played again, 16,200 frames, none broken. 88 drags with a mouse and a finger. 244 checks of the settings, keys, links and *Your own*. The grapher: 55,650 maths checks, its own 104 behaviour checks, 12 new ones. Add or Multiply?, Start and Step and One Triangle pass their own tests again. Not tried on a real iPad or whiteboard.

## Not in it

y = k(x − b)² + c and y = ax² + bx + c (MA5-NLI-P-01, Path): the axis of symmetry here is always the y-axis. Simultaneous equations with a line and a parabola are *Where the Two Sides Meet* now, and *Outbreak* next. No quiz or worksheet yet.
