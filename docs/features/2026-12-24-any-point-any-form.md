# Any Point, Any Form: Equations of Lines — Stage 5 Path teaching tool (2026-12-24)

Phase 10 of the **Linear and Non-linear Relationships** series, and the first of the three MA5-LIN-P-01 tools, on the shared kit (`tools/relate/`), which gained `forms.js` and `cases.js`.
Project docs: `claude/any-point-any-form-design.md`, `claude/linear-path-plan.md`.

Filed under **MA5-LIN-P-01** `forms-of-a-line` (Path): dot points 6 to 12 of the outcome.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/any-point-any-form.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/any-point-any-form.html ../../interactive-tools/stage-5/algebra/any-point-any-form/index.html` |
| `tools/relate/forms.js` | New in the kit: one line in three forms, exact. `readAny(text)` reads an equation typed in any form, with brackets and fractions, or says what is wrong with it |
| `tools/relate/cases.js` | New in the kit: `PHOTO` (six of the stories seen in one photo or two, part of the way through) and `MIX` (totals made of two things). **Add a story or a total here** |
| `interactive-tools/stage-5/algebra/any-point-any-form/index.html` | The built page (never edit it) |

localStorage `mmt.anyPointAnyForm.v1` (settings only). `?tab=1..5`, `&kind=` (the values in Settings › Questions) and `&lvl=a|b|c|d` hold for one visit. Test hook `window.__APF__`. No Firebase.

## The idea

Start and Step built every line from its start: y = c + mx. Here nobody gives the start. **Any point will do, and every form is the same line.** Each form is useful for something:

| Form | What it shows straight away |
|---|---|
| y = mx + c | the start and the gradient |
| y − y₁ = m(x − x₁) | a point and the gradient |
| ax + by + c = 0 | both intercepts, by covering up a term |

## The tabs (keys 1 to 5)

1. **From a point.** A photo of a candle, taken after 3 hours. It burns down 2 cm an hour. Nobody says how tall it was at the start. Go on from the photo to another time, then to any time: the change in y is the gradient times the change in x. Point–gradient form is the gradient formula with one of its points free to move. Slide back to the start, tidy it up. Then a point and a gradient on the plane, and reading a point and a gradient from an equation.
2. **Two points.** Two photos of the same thing. Which one should we use? Either: both are worked through, one under the other, and tidy up to the same equation. Then two points on the plane, and *find k*.
3. **General form.** Every way to spend exactly $24 on $3 pies and $2 drinks. The class clicks the ways it finds, and they are in a line: 3x + 2y = 24. Cover up a term to find each end. One more pie means 1½ fewer drinks, so the gradient is −3/2. Everything on one side: ax + by + c = 0. What if every number is doubled? The same line. Seven totals from Commerce, Music, PDHPE, Design and technology, and Food technology. Then draw a line from general form, and write y = mx + c in general form.
4. **Which form?** Three equations: how many different lines? They are drawn on top of each other as three coats, wide to narrow. Which form is quickest for the y-intercept, for a point and a gradient, for a quick sketch? *Draw it*: click two easy points, then a third point checks the line.
5. **Two lines.** Parallel, perpendicular, the same line or none of these, from equations in any form, with the reason (the usual false reasons are the other choices). Find the line through a point that is parallel or perpendicular to another. Find k.

The last step of each is **Explore**: drag the photo, the points or k and every form of the equation changes with them. *On the grapher* opens the same lines beside the tool.

## Levels (on the question card, and in Settings)

| | |
|---|---|
| **Sweet** | Stories first; whole-number gradients; points with positive coordinates |
| **Mild** | Negative numbers in the point; general form with whole-number intercepts; two lines that turn out to be the same one, or one upright and one level |
| **Medium** | Fraction gradients; both lines in a form that hides the gradient; find k from two points |
| **Spicy** | y-intercepts that aren’t whole numbers; find k so that two lines are parallel or perpendicular |

## Decisions

- **The gradient formula is not taught again.** One Triangle, Three Questions does that; this tool uses it.
- **Core stays in Start and Step** (parallel and perpendicular from y = mx + c). This one needs a change of form first.
- **A wrong option has to be wrong.** With a gradient of −1, swapping the two numbers in point–gradient form gives the same line. `pgOpts` compares the lines and drops it.
- **General form** is written with whole numbers, no common factor and a positive x term. A teacher’s own line can be typed in any form.
- A story’s photo of the second point goes on the other side of the line from the rise.
- Fractions in sentences and equations are gradients (3/2); amounts of things are mixed numbers (1½ drinks).

## Not in this tool

Shapes on the plane, midpoint and distance problems (`coordinate-problems`): Phase 11. Symmetry and transformations: Phase 12. Moving whole graphs is Chat 2’s Move the Graph. A quiz and worksheet for this outcome: Phase 13 (the whole-topic ones are there now).
