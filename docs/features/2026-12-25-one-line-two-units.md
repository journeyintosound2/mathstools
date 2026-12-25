# One Line, Two Units: Conversion Graphs (25 Dec 2026)

Stage 5 Path teaching tool. **Phase 2 of Variation and Rates of Change.** MA5-RAT-P-01, ideas `solve-variation` and `variation-graphs`:
"Use linear conversion graphs to convert from one unit to another" and "Graph equations representing direct variation, with or without digital tools".

`interactive-tools/stage-5/algebra/one-line-two-units/`, built from `tools/tool-shell/src/one-line-two-units.html`:

```
cd tools/tool-shell && python3 build.py src/one-line-two-units.html ../../interactive-tools/stage-5/algebra/one-line-two-units/index.html
node tools/build-links.mjs --page interactive-tools/stage-5/algebra/one-line-two-units/index.html
```

Kit: `tools/relate/` (util, bits, stage, graph, plane, lines, steps). STORE `mmt.oneLineTwoUnits.v1`. Hook `window.__OLTU__`. No Firebase.
Design doc: project doc `claude/one-line-two-units-design.md`.

## The one idea
**One fact gives every pair, so one fact draws the whole graph, as long as 0 of one is 0 of the other.**

## The tabs (keys 1 to 5)
1. **Make it.** 5 miles is about 8 km, and 0 is 0. Double the fact. The second number line stands up, and every pair becomes a point. Which second point is best to draw from: a near one or a far one? The class turns the line about (0, 0), and a third pair checks it. Core adds the equation and the constant of variation. `?kind=eq` draws y = kx from its equation.
2. **Read it both ways.** More or less, first. Up and across, then across and down. Core: how exact is a graph, and when the equation is better.
3. **Off the edge.** 300 miles on a graph that stops at 50. Every pair can be scaled, so the longer graph looks just the same.
4. **From zero?** 20 °C is 68 °F. Is 200 °C 680 °F? It is 392 °F: 32 + 36 × 10. A straight line that isn't direct variation. Drag the start down to 0, and doubling works. `?kind=kelvin` is the second one.
5. **Swap the axes.** Two graphs of the same pairs, and both are right. The gradient turns over.

URL options, for one visit: `?tab=1..5` · `&kind=fact|eq` (tab 1), `temp|kelvin` (tab 4) · `&u=<pair>` · `&lvl=a|b|c`.
Pairs: cup, inch, hand, tbsp (level a) · mile, kg, foot, acre, speed (b) · screen, knot, gallon, tyre (c).

## Rules to keep
- **No exchange rate is built in** (Jeff, 25 Dec). Currency is in Your own, where the class types today's rate.
- **Facts are rounded real ones and say "about"**, except the exact ones (`ex:true`: cups, tablespoons, m/s, 10 inches = 25.4 cm). A reading is given to about half of a small square, and never more closely.
- **All the choices in a vote have the same style.** "8 cups" beside "about 11 cups" gives the answer away (`say3`).
- **A line in the record waits for its vote** (`add` in `stepsFor`), or the record says the answer first.
- `10 °C warmer is 18 °F warmer` is a **change**, so there you can multiply. It is only in Going further.

## Learned here, worth using elsewhere
- **Check inside the cards too.** The board audit looked at the picture only. A typed unit with a long name ("Australian dollars") ran into the − and + buttons, and a long sum ran past the edge of its card. `onDraw()` now breaks a sum that is longer than its card (before =, then at the other signs), then fits the card to the board again with `renderOverlay()`. The audit reads each card's `scrollWidth`, and whether anything in a row overlaps.
- **An axis number half under a label** is worse than no number: `xPill` and `yPill` ask for a little more room (`hide:roomy(…)`), and the number gives way.
- `SENT()` is a whole record line. Don't put it inside `{ h: … }`.

## Checked
317 questions worked out again in Python from the words on the page (5,473 checks, 219 sums, 0 wrong). 217 play-through checks with a real mouse, touch and keys, 0 failed. Layout audits at 1366×768, 1280×720, 1024×768, 820×1180, 1920×1080 and 390×844, small and large text: nothing off the board, no labels on each other at rest. On a phone some labels pass over each other for an instant as a move starts.

## Next
**Phase 3 is done:** the quiz *Conversion Graphs*, two worksheet sections and the whole-topic types (`docs/features/2026-12-25-variation-family.md`). MA5-RAT-P-01 is complete.
