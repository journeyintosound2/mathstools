# How Do You See It? Composite Shapes (30 December 2026)

Stage 4 teaching tool. Phase 4 of the Stage 4 Area series (MA4-ARE-C-01: the area of composite shapes, inside the first and third dot points). Plan: `claude/area-stage-4-plan.md`. Design: `claude/how-do-you-see-it-design.md`.

- Page: `interactive-tools/stage-4/measurement-space/how-do-you-see-it/index.html`, built from `tools/tool-shell/src/how-do-you-see-it.html`.
- Printable lesson: `pages.html` in the same folder (Seven Pieces). Its questions are in `LV` and its pieces in `PC`; the answers page is worked out from them.
- New kit part: `tools/relate/cuts.js` (after `halves.js`).
- Test hook `window.__HDY__`; settings `mmt.howDoYouSeeIt.v1`; `?tab=1..4&level=sweet|mild|med|spicy`.

## The idea
One shape has one area, however you see it. A class can join pieces, take a piece away, count a piece twice and fix it, or move a piece somewhere easier. Every way gives the same number, so the choice is about which one is quicker, and which lengths you have.

## Tabs
1. **See it.** A shape flashes for three seconds, and then it is gone: how did you see it? Sweet joins two pieces. Mild takes a piece away. Medium gives the sum, and the class draws the cut it came from. Spicy crosses two bars, so the middle is counted twice.
2. **Cut it.** The class draws its own cuts. The tool names each piece, finds the lengths that are needed, and works out the area. Then it shows somebody else's cuts, and asks what they will get. Spicy has a shape with no level side: one cut makes both triangles easy to measure. Explore is the game **Fewest Pieces**.
3. **Move it.** A bump fills a gap, the back of an arrow fills in, and a lawn closes up over a path. At Spicy a square card turns about the centre of another one, and covers a quarter of it every time. Explore has a tile that covers the floor, and seven tangram pieces.
4. **On the ground.** A house front, then the same with a door and windows, angled parking bays, a kite on a banner, a block of land with a house and a driveway, and pavers round a pool. Costs start at Medium.

## Things to keep
- **Cuts snap to corners and right angles at Sweet and Mild, and are free from Medium** (Jeff, 30 December). Free means from any side to any side. Each end still goes to a corner or to a whole number, because a piece has to be measured.
- **The tangram is paper first** (Jeff, 30 December). The seven pieces on the screen are for comparing what people made.
- **Taking a piece away starts at Mild, and costs at Medium** (Jeff, 30 December). Sweet is only about joining.
- After a class cuts a shape its own way, the questions are about that cut (`dynA`, `cutNow`, `judge`). A new kind of shape needs every way of cutting it checked, not just the one in the bank.
- A cut can start anywhere on a side, so a side that can be cut has its whole length on a dimension line. Written beside the side, it reads as the length of one piece.
- `=` is only used when the printed numbers are equal. `N` prints up to 4 decimal places, and `N2` prints 2 and goes with ≈.
- The tile's edges only move by one square. With more, two edges can cross.
- The seven pieces come from a square of 12 cm, on the screen and on paper, so every area comes from whole centimetres: 36, 36, 18, 18, 18, 9 and 9.
- The page of Cut It Up (Stage 5) is unchanged, except that its Explore more menu now lists this tool. It has the solids' surfaces and the harder shapes.

## Numbers
All made up, the prices too.
