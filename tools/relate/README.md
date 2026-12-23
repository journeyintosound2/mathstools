# tools/relate: the shared kit for the Linear and Non-linear series

Every teaching tool in the series is the same kind of thing: a real thing at the left of the board (a street, a road, a glass,
a pile of blocks), its graph beside it, and the record in the side panel. This folder holds the parts they all share, so a tool
is only its own maths, its own steps and its own pictures.

Used by **Walk the Graph** (`tools/tool-shell/src/walk-the-graph.html`) and **One Triangle, Three Questions**
(`tools/tool-shell/src/one-triangle-three-questions.html`), both 23 December 2026.

| File | What it is |
|---|---|
| `util.js` | Numbers and words: `vs` (a number as written), `money`, `signed`, `NB` (no line break inside a measurement), `SENT`, `listAnd`, `clamp`, `lerp`, `seg`, `ease`, `pick`, `rnd`, `shuffle` |
| `stage.js` | The step story: steps as data, scenes as keyed sprites that blend (Back plays every move in reverse), labels that keep off each other, the question card, votes and held predictions, live cards, the working panel and its enlarged view, your own question, keys, the calculator dock. **The contract is at the top of the file.** |
| `graph.js` | The graph: `plotF` / `mixF` (a box on the board and a window on the graph; both can glide), `axesS` (axes that can cross inside the window), `stepS` (across, then up), `pillS` (a marker to drag along an axis), `ynumS` (a number picked out on the upright axis: use it where a line runs into a number, or “2” can read as “−2”), `recTable` (the record, with the step written between the rows), `miniGraph` (a graph to choose from), `cardGraph` (a graph for the question card) |
| `plane.js` | The number plane, 1 unit the same length both ways (needs `graph.js`): `winOf` (a window that holds the points, zero, and room for their names), `planeF` / `planeMix` (glide between two windows), `planeS` (grid, axes, numbers), `ptS` (a point and its name), `intS`, `triS` (across, then up; `t` from 0 to 1 draws it), `chipS` (a mark on an axis; marks step aside for each other), `ringS` (a circle, only the part on the plane), `rayEnd` (a line as far as the edge), `snapP` (the nearest grid point) |
| `stage.css` | Everything the parts above need |
| `topright.html`, `boardmain.html`, `side.html`, `qcard.html` | The pieces of the page: the icons at the top right, the board and its buttons, the side panel, the question card |

## Using it

In a tool's source (`tools/tool-shell/src/<tool>.html`) write the include marks. `tools/tool-shell/build.py` replaces each one with the
file (paths are from `tools/`), so the published tool is still one file:

```
/*@INC relate/util.js@*/      /*@INC relate/stage.js@*/      /*@INC relate/graph.js@*/      /*@INC relate/plane.js@*/      /*@INC relate/stage.css@*/
<!--@INC relate/topright.html@-->   <!--@INC relate/boardmain.html@-->   <!--@INC relate/side.html@-->   <!--@INC relate/qcard.html@-->
```

**A change here reaches a tool only when that tool is built again.** After any change, rebuild every tool that has an include mark
(`grep -l "@INC relate" tools/tool-shell/src/*.html`) and look at each one.

## Rules worth keeping

- **The thing stands level with its graph.** Its height (the walker, the water, the pile) and the point on the graph are the same height on the board.
- **A step is a pure function of (step, progress).** No scene keeps its own state; anything that runs live is in `S.live` and only on the live step.
- **One colour, one meaning:** blue the start, orange the step, purple what is dragged or multiplied, teal the thing itself, green the answer.
- **Predictions are held.** With `hold:true` a choice is not marked until the graph has been drawn; the reason for a wrong graph names what that graph would really mean.
- **On a narrow board** there is no room for a card beside the picture: questions go along the top and the reason for an answer goes in the line under the board.
- **Axis numbers give way** to a marker or a label that ends up on them, and to a line that says so (`hide` on a raw sprite). A label keeps off
  the axis numbers when it has somewhere else to go, and off any line a raw sprite names in `lines` (the axes of a plane).
- **A choice button has one child** (`ovFor` does this): the button is a flex box, so its gap would come between x and its subscript.
- **A pronumeral on the board is italic:** write it `~x~` in a label. In HTML use `LV("x")`.
- **A dotted line to an axis stops short of the number there**, or a line through “2” reads as a minus sign.
- **Measure the top row with transitions off** (`.noTr`), or a button that is still changing size is measured part-way and the outcome tag disappears for no reason.
