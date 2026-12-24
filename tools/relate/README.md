# tools/relate: the shared kit for the Linear and Non-linear series

Every teaching tool in the series is the same kind of thing: a real thing at the left of the board (a street, a road, a glass,
a pile of blocks), its graph beside it, and the record in the side panel. This folder holds the parts they all share, so a tool
is only its own maths, its own steps and its own pictures.

Used by **Walk the Graph** (`tools/tool-shell/src/walk-the-graph.html`), **One Triangle, Three Questions**
(`tools/tool-shell/src/one-triangle-three-questions.html`), both 23 December 2026, **Start and Step** (`tools/tool-shell/src/start-and-step.html`),
**Add or Multiply?** (`tools/tool-shell/src/add-or-multiply.html`) and **Growing Steps** (`tools/tool-shell/src/growing-steps.html`), all three 24 December 2026.

| File | What it is |
|---|---|
| `util.js` | Numbers and words: `vs` (a number as written), `money`, `signed`, `NB` (no line break inside a measurement), `SENT`, `listAnd`, `clamp`, `lerp`, `seg`, `ease`, `pick`, `rnd`, `shuffle` |
| `stage.js` | The step story: steps as data, scenes as keyed sprites that blend (Back plays every move in reverse), labels that keep off each other, the question card, votes and held predictions, live cards, the working panel and its enlarged view, your own question, keys, the calculator dock. **The contract is at the top of the file.** |
| `graph.js` | The graph: `plotF` / `mixF` (a box on the board and a window on the graph; both can glide), `axesS` (axes that can cross inside the window), `stepS` (across, then up), `pillS` (a marker to drag along an axis; its last argument puts it above the axis, pointing down), `ynumS` (a number picked out on the upright axis: use it where a line runs into a number, or “2” can read as “−2”), `recTable` (the record, with the step written between the rows), `miniGraph` (a graph to choose from), `cardGraph` (a graph for the question card) |
| `plane.js` | The number plane, 1 unit the same length both ways (needs `graph.js`): `winOf` (a window that holds the points, zero, and room for their names), `planeF` / `planeMix` (glide between two windows), `planeS` (grid, axes, numbers), `ptS` (a point and its name), `intS`, `triS` (across, then up; `t` from 0 to 1 draws it), `chipS` (a mark on an axis; marks step aside for each other), `ringS` (a circle, only the part on the plane), `rayEnd` (a line as far as the edge), `snapP` (the nearest grid point). `planeS(… { uneq:true })` lets the two axes have different scales |
| `bits.js` + `bits.css` | Fractions kept exactly (`rat`), written as HTML (`ratH`) or on the board (`ratT`: ¾, 1½), points, the parts of a card (`tile`, `vsay`, `tog`), a small board for the question card (`cardFig`), boxes to type in, `boxAt(k)` the room for the picture on step k. With `S.set.form = "dec"` gradients are decimals; a tool that sets `const DEC_EXACT = true` keeps a number with no exact decimal (⅔) as a fraction |
| `lines.js` | Straight lines (needs `bits.js` and `plane.js`): a line is `{ m, c }` or `{ k }`, always exact. `eqH` / `eqT` write its equation with the start blue and the step orange, `readL` reads one that was typed (y = 5 − 2x, x + y = 10), `lineS` draws it (`x1`: the x it stops at), `eqLabS` puts its equation beside it, `stairS` takes the steps, `crossOf` finds where two meet |
| `forms.js` | One line in three forms (after `lines.js`; exact fractions throughout): `genOf(L)` → { a, b, c } in the smallest whole numbers with a positive x term, `lineOf(g)` back again, `thruL(m, P)` the line through a point; `pgH` / `genH` / `formH` write each form for the page and `pgT` / `genT` / `formT` for the board; `tidyRows`, `toGenRows`, `fromGenRows` the lines of working between them; `readAny(text)` reads an equation typed in any form, with brackets and fractions, or says what is wrong with it. It also makes fractions on the board small and slanted |
| `grow.js` | Relationships that add and relationships that multiply (needs `util.js`, `bits.js`): one is `ADD(start, step)` or `MUL(start, multiplier)`. `valG` its value, always from the start and never from a rounded value; `eqGH` / `eqGT` its equation, start first; `powH` / `powT` a power; `crossN` the first whole x where the one that multiplies has gone past. `dec:true` on a relationship keeps its multiplier a decimal (0.75, not ¾): use it for percentages |
| `bars.js` | Bars whose tops make the graph (needs `graph.js`): `axB` the axes, with numbers that glide when the scale changes; `barsS` a row of bars, each showing what was there (pale) and the last step (dark), `how:"copy"` to put another one just like it on top; `BAR` the colours (orange adds, purple multiplies, blue the start). `axB(… { id })` is a second set of axes that fades in, for a scene with a new graph |
| `steps.js` + `steps.css` | The words and small parts a step list needs (moved out of Add or Multiply?): the parts of an Explore card, `stepr` (− value +), what an earlier prediction said, small graphs to choose from |
| `quad.js` + `quad.css` | Parabolas y = kx² + c (needs `plane.js`): `QD(k, c)`, `valQ`, `feat` (its intercepts), `eqQH` / `eqQT` its equation with k purple and c blue, `subQ` a number put into it, `parS` draws it (`a`, `b` only part of it; two pieces when the vertex is off the plane), `eqAtS` its equation beside it, `readQ` reads one that was typed, `lay` / `tilesS` square tiles that can fly from one layout to another, `recQ` the record with **the step, and the change in the step** |
| `rule.js` | Rules, f(x), and sets of numbers for a domain or a range (needs `util.js`, `bits.js`, and the grapher's reader in a script block of its own: `/*@INC grapher/src/1-maths.js@*/ window.GRM = GR;`): `RU("x² − 4")` reads one, `exH` / `exB` write it as HTML or draw it on the board, with a number or an expression in place of x; `readRule` and `readPairs` read what is typed; `IV`, `ALL`, `NOT`, `SETV`, `ivH` |
| `curve.js` | Any graph on the plane (needs `rule.js`, `plane.js`, `steps.js`): `gpS` draws its pieces, with arrowheads where it goes on and circles at its ends; `shadS` its shadow on an axis (the domain, the range); `vertS` a vertical line and what it meets; `upS` / `backS` across and up, or the other way; `crossD` / `firstBad` read a graph drawn by hand; `boxNow` keeps the picture still while something is dragged |
| `graphmove.js` | The mover for whole graphs, y = kf(a(x − b)) + c (needs `rule.js`, `curve.js`): `MV`, `mvPcs` moves the pieces, `mvMix` glides, `mvSet` the new domain or range, `mvH` / `mvRH` write it, `mvArrS` an arrow from each point to its new place, `miniM` a small plane to choose from |
| `town.js` | A town of people seen from above, and the ways something can spread through it: `gridOf`, `wayLine` (only the first one), `wayFront` (everyone next to them), `wayAll` (everyone, b new ones each), `wayRand` (picked at random, with the wasted picks), `countAt`, and the picture `townS`: dots when it is small, people when it is close, arrows for who reached whom |
| `kinds.js` | The five kinds of relationship, named by what stays the same: y ÷ x, the step, the change in the step, the multiplier, x × y (`KINDS`), and the story cards: `DECK` (one for each kind in each of 7 subjects) and `MINE` (the same relationships in our own tools). `whatSame(xs, ys)` tells which kind a list of numbers is, `proofH` works the check with a card’s numbers, `kMini` and `numsMini` draw the small graphs. **Add a story here and it appears in the card sort and on the wall of Same Graph, Different Story** |
| `stories.js` | The story bank: `EVERY` (y = mx) and `START` (y = mx + c). Each story has its subject, two quantities with units, numbers to choose from, what the start means, whether the dots are joined and why, where it stops making sense, and the tool on this site that shows the same relationship. **Add a story here, with a source for any fact.** Walk the Graph's 17 stories are still in its own source; Phase 9 brings them in |
| `cases.js` | After `stories.js`. `PHOTO`: six of the stories seen in one photo or two, part of the way through, so that no start is given. `MIX`: totals made exactly from two kinds of thing (pies and drinks, minims and crotchets, goals and behinds, …), for ax + by = c; `pairsOf(a, b, T)` finds the whole-number ways. **Add a story or a total here** |
| `stage.css` | Everything `stage.js`, `graph.js` and `plane.js` need |
| `topright.html`, `boardmain.html`, `side.html`, `qcard.html` | The pieces of the page: the icons at the top right, the board and its buttons, the side panel, the question card |

## Using it

In a tool's source (`tools/tool-shell/src/<tool>.html`) write the include marks. `tools/tool-shell/build.py` replaces each one with the
file (paths are from `tools/`), so the published tool is still one file:

```
/*@INC relate/util.js@*/      /*@INC relate/stage.js@*/      /*@INC relate/graph.js@*/      /*@INC relate/plane.js@*/      /*@INC relate/stage.css@*/
/*@INC relate/stories.js@*/   /*@INC relate/bits.js@*/       /*@INC relate/lines.js@*/      /*@INC relate/bits.css@*/
/*@INC relate/grow.js@*/      /*@INC relate/bars.js@*/       /*@INC relate/steps.js@*/      /*@INC relate/quad.js@*/       /*@INC relate/steps.css@*/  /*@INC relate/quad.css@*/
/*@INC relate/rule.js@*/      /*@INC relate/curve.js@*/      /*@INC relate/graphmove.js@*/
<!--@INC relate/topright.html@-->   <!--@INC relate/boardmain.html@-->   <!--@INC relate/side.html@-->   <!--@INC relate/qcard.html@-->
```

**A change here reaches a tool only when that tool is built again.** After any change, rebuild every tool that has an include mark
(`grep -l "@INC relate" tools/tool-shell/src/*.html`) and look at each one.

## Rules worth keeping

- **Check that a wrong option is wrong.** With a gradient of −1, swapping the two numbers in y − y₁ = m(x − x₁) gives the same line, so a “usual slip” can be a right answer. `pgOpts` in Any Point, Any Form compares the lines, not the words.
- **A tool can put its own layer over the board.** Define `onDraw()` and `stage.js` calls it at the end of every draw (Same Graph, Different Story: the sorting table and the wall). Hide the board’s question strip with `visibility`, not `display`, or a phone measures it as 0 high and the next question covers the graph.
- **“Double it” can only be offered when double fits.** A button that quietly stops at the edge of the graph shows a wrong fact.
- **The thing stands level with its graph.** Its height (the walker, the water, the pile) and the point on the graph are the same height on the board.
- **A step is a pure function of (step, progress).** No scene keeps its own state; anything that runs live is in `S.live` and only on the live step.
- **One colour, one meaning:** blue the start, orange the step, purple what is dragged or multiplied, teal the thing itself, green the answer.
- **Predictions are held.** With `hold:true` a choice is not marked until the graph has been drawn; the reason for a wrong graph names what that graph would really mean.
- **On a narrow board** there is no room for a card beside the picture: questions go along the top and the reason for an answer goes in the line under the board.
- **Axis numbers give way** to a marker or a label that ends up on them, and to a line that says so (`hide` on a raw sprite). A label keeps off
  the axis numbers when it has somewhere else to go, and off any line a raw sprite names in `lines` (the axes of a plane).
- **A choice button has one child** (`ovFor` does this): the button is a flex box, so its gap would come between x and its subscript.
- **A scale that changes a lot changes in view.** Doubling runs off any graph: let the numbers up the side glide while the bars shrink, and say how far it went.
- **Work every answer out again another way in the test.** The audit for Add or Multiply? reads the words of each choice back as mathematics; it found two choices that were the same equation (3, 6, 9, 12: the start and the step were both 3).
- **An answer that goes on a card may also belong in the record.** Use a function for that line and `told(id)`, so the “?” gives way when the class has answered.
- **Test Explore away from where it starts.** Random questions only show the live step as it opens; a test that makes random moves (random drags and buttons, then looks for labels off the board, on each other or under the card) found four faults in Start and Step that the usual audit could not see.
- **Nothing in the way until it matters.** In Growing Steps the fence comes up only when the question is about the fence: drawn from the start, the ball flew through it.
- **A sprite's options are its own.** A helper that copies all of its options onto a sprite can overwrite the sprite's type (`t`): take out what was only for the helper.
- **A pronumeral on the board is italic:** write it `~x~` in a label. In HTML use `LV("x")`.
- **A dotted line to an axis stops short of the number there**, or a line through “2” reads as a minus sign.
- **Measure the top row with transitions off** (`.noTr`), or a button that is still changing size is measured part-way and the outcome tag disappears for no reason.
