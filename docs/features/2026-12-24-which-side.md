# Which Side? Inequalities and Regions — Stage 5 teaching tool (2026-12-24)

Phase 3 of the **Functions** series (`claude/functions-series-plan.md`), on the shared kit (`tools/relate/`). Tool only: its quizzes and worksheets come with the family in Phase 4. Project doc: `claude/which-side-design.md`. **The grapher can shade inequalities from the same day.**

Filed under **MA5-FNC-P-01** (Path), `inequality-regions` ("Graph regions corresponding to linear inequalities in one and 2 variables"): graph linear inequalities of the form ax + by > c, testing whether the points satisfy the given inequality and shading appropriate regions.

## The one idea

**An inequality is a test for a point. Test every point, and the ones that pass fill one side of a straight line.** The edge is where the two sides are equal, so true can only change to not true there. That is why testing one point is enough. True is green with a ✓, not true is a pink ✗ (shape as well as colour). The x-number is blue and the y-number is orange in every sum.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/which-side.html` | The source, with include marks. Edit it, then from `tools/tool-shell/`: `python3 build.py src/which-side.html ../../interactive-tools/stage-5/algebra/which-side/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/region.js` | **New, shared: inequalities and their regions.** `IQ`, `YQ`, `XQ` make one; `isIn`, `onQ`, `sameQ`, `asY` (y on its own, with the sign turned round when it must be); `iqH`, `iqT`, `workQ` write it and its sums; `readIq` reads one that was typed; `regS`, `edgeS`, `lattS`, `valsS`, `tickS` draw it. The notes at the top of the file say what is in it |
| `tools/relate/rule.js` | Two names changed so that it can sit beside `lines.js`: `subH` is now `ruSub`, `numT` is `rnT`. One In, One Out built again |
| `tools/grapher/src/1-maths.js` | Also included, as `GRM`: it reads what is typed. If it changes, build all **three** functions tools again |
| `interactive-tools/stage-5/algebra/which-side/index.html` | The built page (never edit it) |

localStorage `mmt.whichSide.v1` (settings only). `?tab=1..4` opens a tab and `?level=sweet|mild|med|spicy` a level, for one visit. Test hook `window.__WSD__`. No Firebase.

## The tabs (keys 1 to 4)

1. **Test points.** Opens in a canteen: pies are $3, drinks are $2, and there is $24 to spend. Each order is a point, and a bar shows what it costs. Test one order, then the class clicks its own, then predict what all the ✓ points will look like (a straight edge, a box or a curve), then every order is tested. The points with rings all cost exactly $24, and they are on a line. Only then is it written: 3x + 2y ≤ 24. Next: is (2½, 3) a real order? And why can't a ✓ point be hiding on the ✗ side? From Mild on there is no story: any inequality, on the whole plane. The choice x + y = 5 for the edge of x + y > 4 is there on purpose, because it is the first line of green dots; a point such as (3, 1½) answers it.
2. **Draw it.** Three decisions, each with its reason: find the edge (change > to =), solid or dashed (test a point on the edge), which side (test a point off it; click the side or choose). It starts with a guess, above or below, which is judged at the end.
3. **Just x or y.** Opens at a slide: *you must be at least 120 cm tall*. Each dot is a person, age across and height up; age doesn't matter, so the edge is flat. Then x > 2 on a number line: each point of it grows up and down until it is half the plane, and the open circle becomes a dashed line. Then x and y change places.
4. **Read it.** From the picture to the inequality: the edge, solid or dashed, test a point in the shading.

### > does not always mean above

Two extra questions, so that students leave with a rule that works:
- 2x − y > 4 is **below** its edge. The board fills with the values of 2x − y: going up makes them smaller.
- y > 2x + 1 is above, and *y on its own* is exactly when that shortcut works: at each x, the bigger y-values are straight above the edge.
- Spicy: put y on its own, and see the sign turn round when dividing by a negative.

## Levels (Settings › Level)

| Level | Test points | Draw it | Just x or y | Read it |
|---|---|---|---|---|
| **Sweet** | Six stories: at most, at least, more than, less than | x + y > 4 | A rule about people | x = 2, or x + y = 4 |
| **Mild** | x + y > 4, 2x + y < 6 | 2x + 3y > 6 | x > 2, y ≤ 3 | y > x + 1 |
| **Medium** | 2x + 3y < 12, y > 2x − 1 | y ≤ −x + 3, 2x − y > 4 | 3 > y, 2x > 6, x + 1 ≤ 4 | 2x + 3y ≥ 6 |
| **Spicy** | 2x − y > 3, points below zero | 2x − 3y > 6; an edge through (0, 0), so (0, 0) can't be the test point | −2x < 6, 4 − y ≥ 1, −1 < x ≤ 3 | 2x − y < 4 |
| **Mixed** (default) | All of them, starting with the stories | | | |

**Going further: two at once** (a setting, off; on Draw it and Just x or y): x + y ≤ 6 and y > x. Two patterns, click the part where both are true, then ask whether the corner is in it. NESA's dot point doesn't ask for this; our whole-topic quiz does.

## Explore

Drag the edge by either end, or slide the whole edge. Click to test a point, and drag the point across the edge to see it change. The four signs. Test every point. Put y on its own. **Give me a region to match**: a pink region to land on (Read it starts with one). In a story: change the total and the words. At the slide: change the rule and see who is in. On the grapher.

**Your own** (the pencil, every tab): type an inequality, with `<=` and `>=` for ≤ and ≥. On Read it the class sees only the picture. On Draw it, two with *and* between them.

## In the grapher (new with this tool)

- A row such as `2x + 3y > 6`, `x ≥ 2`, `y < x²` or `1 < x < 4` shades its region, with a dashed edge for < and >, solid for ≤ and ≥. Letters with sliders work: `y > mx + 1`.
- Any point on the page is tested in it: *A(3, 2) ✓ true*. Drag the point and it changes.
- With two or more inequalities: **Shade only where they are all true**.
- `<` and `>` are on the maths keys (π and | moved to the letters page). `<=` becomes ≤ as it is typed. New starting button: x + 2y ≤ 6.
- An inequality is never used as a *Make this graph* challenge: those are for graphs with an equals sign.

## Decisions

- "Edge" in the tool, and "boundary" can be used for it in class. "Satisfies" is said once, with the first point.
- In a story only whole numbers count, and the tool says so. The shading shows where they are.
- Fractions stay fractions in Explore (y < −⅚x + 1), never a rounded decimal with an equals sign.
- "Two at once" keeps each inequality's own edge: a corner is in the region only if both edges are solid.

## Tested

Every right and wrong answer, every sum, every shaded region, dot, tick and value on the board worked out again in Python, for the 79 questions and 57 typed ones (142,000 and more checks); every step at six sizes, with large text, and part-way through its movement; Explore, the class's own points and the answers given on the board played with a real mouse. The grapher's own tests went from 74,669 to 151,998 checks. One In, One Out and Move the Graph were built again and checked again. Not tried on a real iPad, phone or whiteboard.
