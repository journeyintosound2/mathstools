# How Big Is a Hectare? Units of Area (30 December 2026)

Stage 4 teaching tool. Phase 1 of the Stage 4 Area series (MA4-ARE-C-01, dot points "choose appropriate units" and "convert between units"). Plan: `claude/area-stage-4-plan.md`. Design: `claude/how-big-is-a-hectare-design.md`.

- Page: `interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/index.html`, built from `tools/tool-shell/src/how-big-is-a-hectare.html`.
- Printable lesson: `pages.html` in the same folder (Our Square Metre). Its numbers are in `LV`; the answers page is worked out from them.
- New kit part: `tools/relate/units.js`.
- Also listed for Stage 3 (MA3-2DS-02 `hectares`) at `?tab=1&level=med&stage=3`.
- Test hook `window.__HBH__`; settings `mmt.hectare.v1`; `?tab=1..4&level=sweet|mild|med|spicy`.

## The idea
A row, then the rows. 1 m is 100 cm, so a square metre has 100 squares in its first row, and 100 rows: 10 000. The same move works from mm² to km². Conversions of area that use × 100 have counted only the first row.

## Tabs
1. **Fill it.** Vote first. The board starts up close in one corner with the squares numbered, then zooms out to show the whole row, then fills row by row. Which one is 6 cm²? (a 6 by 6 square is 36). Part of it covered. Someone wrote 1 m² = 100 cm²: what did they count?
2. **Sides first.** Change the sides, then multiply; then check it the other way. Into a bigger unit: is it more or less than 1 m², and how many rows would it fill? Two different units on one shape. What went wrong? One side missing: a hectare that isn't a square.
3. **Which unit?** One thing in three units; who is it for, and then what job is it for? More than one can be right. Can it be right? Which is bigger, 3 ha or 25 000 m²?
4. **How big is it?** Estimate with a row and then the rows. How many netball courts (about 21), house blocks (20), Olympic pools (8) in a hectare, sheets of A4 in 1 m² (about 16). Real places in ha, km² and MCGs. Explore is the game **Closest**: two teams each drag a square until it has the same area as the thing.

## Things to keep
- **The grid is drawn like graph paper.** With only the 10 cm lines showing, 1 m² looked like 100 squares, which is the mistake the tool is there to fix. Every line is drawn for as long as it can be seen, tenth lines are only a little darker, and when the small ones are too close to see the board says how far apart the lines are.
- Every area is worked out from the sides or from powers of ten (`cvA`), never typed in.
- Real places are drawn as a square with the same area, and the board says so.
- `outcomeOf` shows MA3-2DS-02 only with `?stage=3`.
- An answer's movement is started by `S.run = { rv:true }`. A test with reduced motion on can't see it, so play it with motion on as well.

## Real sizes, and where they come from
Netball court 30.5 m by 15.25 m (Netball Australia). MCG playing field 160 m by 141 m, worked out as an oval, about 1.8 ha. Centennial Park 189 ha (Greater Sydney Parklands). Royal National Park 15 094 ha (NSW Environment and Heritage). Lord Howe Island 1455 ha (Lord Howe Island Board). NSW 801 150 km² (Geoscience Australia). The rug, desk, door, phone, house block, paddock and school are made up, at everyday sizes.
