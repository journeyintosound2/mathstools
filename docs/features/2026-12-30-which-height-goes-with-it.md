# Which Height Goes with It? Base, Height and Area (30 December 2026)

Stage 4 teaching tool. Phase 2 of the Stage 4 Area series (MA4-ARE-C-01, the dot point on the area of rectangles, triangles and parallelograms). Plan: `claude/area-stage-4-plan.md`. Design: `claude/which-height-goes-with-it-design.md`.

- Page: `interactive-tools/stage-4/measurement-space/which-height-goes-with-it/index.html`, built from `tools/tool-shell/src/which-height-goes-with-it.html`.
- Printable lesson: `pages.html` in the same folder (Push It, Slide It). Its numbers are in `LV`; the answers page is worked out from them.
- New kit part: `tools/relate/heights.js`.
- Test hook `window.__WHG__`; settings `mmt.whichHeight.v1`; `?tab=1..4&level=sweet|mild|med|spicy`.

## The idea
A frame and a stack of paper start as the same rectangle. Lean them both over. The frame keeps its four strips, so it keeps its perimeter, and its area shrinks because it gets lower. The stack keeps its sheets, so it keeps its area, and its sides get longer. The height decides the area, not the side that leans. Then: every side can be the base, and each one has its own height.

## Tabs
1. **Lean it.** Predict, then push the frame, slide the stack, or both. What was this shape before it leaned? (a frame and a stack give different answers). Half of the area is at 30°, which is not halfway over.
2. **Any side.** Three lines and a set square: which one is the height? Turn the page: it is still the height. Two bases and two heights of a parallelogram. From Medium: heights outside the shape, and all three bases of one triangle.
3. **Same area.** Rectangles and parallelograms of one area. A triangle with a base of 6 cm and an area of 12 cm²: where can its top corner go? Anywhere on two lines. Double the base, or the height, or both. A triangle has to be twice as high as a parallelogram on the same base.
4. **What do you need?** Three lengths, and the area only needs two. What is the third one for? (the perimeter). From Medium: 15 × 8 = 10 × ?. Spicy: a path that cuts across a lawn. Explore is the game **Enough?**: two teams uncover as few lengths as they can.

## Things to keep
- **Heights outside the shape are at Medium and Spicy only** (Jeff, 30 December). Working backwards is too.
- Base blue, height orange, shape green: the same colours as the older shape tools. In black and white the base is thick and the height is dashed.
- The set square slides with its body behind it, so it never hides the line it is about to draw. It gets narrower when there isn't room for it beside the shape.
- The area's label looks for a clear place inside the shape. Don't put it back in the middle: it covered the height.
- A right-angled triangle's own sides are two of its heights, so no orange line is drawn over them.
- `bsP` works for corners given clockwise or anticlockwise.
- A class's own triangle can have heights that don't come out exactly. They are rounded to 2 decimal places, areas to 3 figures, with ≈ or "about".
- When the words above the board change length, the board changes height: `showStory` redraws it. Without that a drag lands one square out.

## Numbers
All made up. The path (tab 4, Spicy) is a parallelogram across a rectangular lawn: its width straight across is its area ÷ its length.
