# How Much of the Circle? Sectors and Joined Shapes (30 December 2026)

Stage 4 teaching tool. Phase 5 of the Stage 4 Area series (MA4-ARE-C-01 `circles-sectors`), and the last tool in it. Plan: `claude/area-stage-4-plan.md`. Design: `claude/how-much-of-the-circle-design.md`.

- Page: `interactive-tools/stage-4/measurement-space/how-much-of-the-circle/index.html`, built from `tools/tool-shell/src/how-much-of-the-circle.html`.
- Printable lesson: `pages.html` in the same folder (Cover the Circle). Its questions are in `LV`; the answers page is worked out from them, except the exit slip and "Say why" answers, which are written beside their questions.
- New kit part: `tools/relate/sectors.js` (after `cuts.js`, `pct.js` and `dnl.js`).
- Test hook `window.__HMC__`; settings `mmt.howMuchOfTheCircle.v1`; `?tab=1..4&level=sweet|mild|med|spicy`.

## The idea
The unit for a circle is the square on its radius. A circle is 3 and a bit of them, whatever its size: π. Then a sector is the same fraction of the area as it is of the turn, or half of its arc × its radius, and a joined shape is only pieces that you know.

## Tabs
1. **Radius squares.** Four squares are too many and two are too few; count small squares in one quarter (79 out of 100, then 1256 out of 1600), and the number is heading for π. Mild starts from the diameter. Medium compares pizzas by their radius squares. Spicy asks which fits better, a round peg in a square hole (79%) or a square peg in a round hole (64%).
2. **Sweep it.** A sprinkler turns. At Sweet the whole circle is known, so the class only needs the fraction. At Mild a wall or a house stops it. Medium starts with 1° and builds θ⁄360 × πr². Spicy stays in terms of π, and works back to the angle and the reach. Explore has the game **Stop!** for two teams: stop the sprinkler when the right area is wet.
3. **Unroll it.** Thin slices, every second one turned over, make a rectangle: half of the arc wide, and the radius high. A pizza slice has the same area as a triangle with the crust as its base. Medium shows why both ways agree. Spicy unrolls a curved path, which is a bent trapezium.
4. **Join and cut.** A door with a round top, a piece cut from a square, turf for a field with two round ends (the class slides one end across), a windscreen wiper, a dog on a rope tied to a shed, and a leaf where two quarter circles overlap.

## Things to keep
- **Halves, quarters and three quarters at Sweet and Mild, any angle from Medium, and answers in terms of π at Spicy only** (Jeff, 30 December).
- **The class starts on paper** (Jeff, 30 December): cut up squares and try to cover the circle, then open the tool. Its first tab gives the answer away.
- **Only the area inside is here.** Arc length is What Fraction of the Way Round? (Stage 4 Length), and both use the same line of degrees.
- Area of a Circle is unchanged. It shows where πr² comes from, by slices. This tool shows what πr² counts, and then uses it.
- "Radius square" is the class's word for the square on the radius. "Curved edge" is used at Sweet and Mild, and "arc" from Medium.
- `≈` goes with rounded numbers, and `=` only with numbers that are equal as printed. An arc is printed with 2, 3 or 4 decimal places (`arT`), so that ½ × the printed arc × r rounds to the true area.
- `q.l` is the level, so a curved edge is `q.e`.
- In Explore's joined shapes a hole must leave the shape in one piece (`okB`): it never touches the far side.
- The goal angles are multiples of 10, because the arm turns 10° at a time in the questions.

## Numbers
All made up, the prices too.
