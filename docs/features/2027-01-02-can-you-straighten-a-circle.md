# Can You Straighten a Circle? Area of a Circle (rebuilt 2027-01-02)

Older tools, phase 7, first half (`docs/older-tools-audit.md`), at the **same address**: `interactive-tools/stage-4/measurement-space/area-of-a-circle/`. It was *Area of a Circle* (16 Nov 2026). MA4-ARE-C-01 (`circles-sectors`).

## What was wrong with the old one
The picture was right: slices, opened out and fitted together into a rectangle πr long and r high. But it was one picture, it was played rather than done, and nobody was asked whether "nearly a rectangle" means that πr² is only nearly right.

## One idea
Cut it up and straighten it out. **Nothing is lost**, so the area is the same.

| Part | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| 1 Slices | Open it, fit it together, square off the end; then how high, how long, what area? | Thinner slices: what changes and what doesn't? | In letters: πr × r = πr² | Is πr² exact, or only close? |
| 2 Rings (new) | Lay the rings out flat: a triangle, 2πr long and r high | Thinner rings, and ½ × 2πr × r | Slices and rings: why the same? | Half way out from the middle is only a quarter. How far out is half? |
| 3 Change the radius (new) | Twice the radius: 4 of the first rectangle fit | Work backwards from the area | Twice the area: about 1.41 times the radius | One circle as big as two: 3, 4 and 5 |

## Hands first
As in *How Big Is the Bit?*: the class opens the circle, pushes the rows together, moves the half slice, lays out the rings and drags the circle's edge, and is asked about it afterwards. Everything dragged has a button too. **Explore** is on the opening card (or press X).

## Where it stops
How many radius squares cover it, sectors, and joined shapes: *How Much of the Circle?* The way round: *How Big Is the Bit?*

## Built from
- Source `tools/tool-shell/src/area-of-a-circle.html` (the old page had none), store `mmt.straightCircle.v1`, hook `window.__STR__`.
- **New kit file** `tools/relate/slices.js` (slices, rings, and circles and rectangles to scale). It shares `hands.js` with *How Big Is the Bit?*
- **The quiz used to be cut from the old page.** `tools/measurement-quiz/build.py` now reads its own copies, `parts/slices.js` and `parts/units.js`, so the quiz doesn't change when a tool does. Its scripts come out the same, byte for byte.

## Checked
As for *How Big Is the Bit?*, with areas and lengths worked out again to 3 figures.
