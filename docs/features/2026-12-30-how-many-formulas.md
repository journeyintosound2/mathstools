# How Many Formulas Do You Need? Kites, Trapeziums and One Idea (30 December 2026)

Stage 4 teaching tool. Phase 3 of the Stage 4 Area series (MA4-ARE-C-01, the dot point on the area of trapeziums, rhombuses and kites). Plan: `claude/area-stage-4-plan.md`. Design: `claude/how-many-formulas-design.md`.

- Page: `interactive-tools/stage-4/measurement-space/how-many-formulas/index.html`, built from `tools/tool-shell/src/how-many-formulas.html`.
- Printable lesson: `pages.html` in the same folder (One Fold, Two Cuts). Its numbers are in `LV`; the answers page is worked out from them.
- New kit part: `tools/relate/halves.js` (after `heights.js`).
- Test hook `window.__HMF__`; settings `mmt.howManyFormulas.v1`; `?tab=1..4&level=sweet|mild|med|spicy`.

## The idea
Every area here is a width × a height. A kite is half of its box, because the four corners of the box cover it exactly when they are turned in. A trapezium is as wide as its middle, because what comes off the bottom goes on at the top. A triangle is a trapezium with a top of 0, and a parallelogram is one whose top is as long as its bottom. So one idea does them all.

## Tabs
1. **Half the box.** How much of the box is the kite? Turn the corners in. From Mild: the parts of the diagonals, then one diagonal missing. Spicy: a shape that isn't a kite, and a rectangle, whose diagonals don't meet at a right angle.
2. **A rhombus.** Slide the crossing: a kite, a rhombus, a triangle, and always the same area. A side you don't need. One rhombus with two formulas (½ × 6 × 8 and 5 × 4.8). A square from its diagonal.
3. **Shrink the top.** Cut at the middles of the sides and turn the corners up. The middle width, then ½ × (a + b) × h beside it. The top goes from 12 cm to 6 cm to 0. The top is missing.
4. **One idea.** Which rectangle has the same area? Too many lengths. Three shapes with one area. A kite cut from fabric, and a garden bed. Explore is the game **Same or Not?**: both teams call it before they work it out, and then the shapes turn into rectangles.

## Things to keep
- **½ × x × y past kites is at Spicy only** (Jeff, 30 December). So is a square from its diagonal.
- **The middle width comes first, and the usual formula goes beside it** (Jeff, 30 December). The older Area of a Trapezium tool calls it the average base; it is the same width.
- The corners of the box are given half a turn about the middle of a side. Folding them over doesn't fit, and the lesson says so.
- The kite turns into a rectangle by flipping its left half into the gaps on the right (`mv` in `wiS`). That only works when one diagonal cuts the other in half, so `wiS` has no other kind.
- One cut works for every trapezium, parallelogram and triangle, with a corner hanging over as well: `wiS` takes each piece from whichever end sticks out.
- A trapezium is never offered as a wrong name for a parallelogram: with the inclusive definition used on this site it would be right.
- In `tm`, the bottom is never three times the top: then "how much longer" and "halfway" are the same number.
- In `wl`, no kite has two sides that meet at a right angle: then side × side is the right area.

## Numbers
All made up. The kite's fabric and the bags of mulch are too.
