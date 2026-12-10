# AREA OF A TRIANGLE TOOL REBUILT

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-10-31. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-10-31, revised 2026-11-01 from Jeff's feedback): AREA OF A TRIANGLE TOOL REBUILT.**
`interactive-tools/stage-4/measurement-space/area-of-a-triangle/index.html` (same URL), on the Area Model
tool's shell. Apex (a, h) on base [0,b]: drag the top or the square at the end of the base. Three modes,
each a step story; EVERY animation also runs backwards on Back (`animate(dur, t0, t1)`).
**Rectangle** = acute/right ONLY (greyed out when the height is outside; dragging past the base switches
to Two copies via `guardRect()`): triangle → dotted height + scissors cut, halves part by a white strip
(one step) → a PALE copy of each piece slides then turns into place, then the halves slide back together
(the seam fades), then the dotted height slides out to the rectangle's nearer edge (Jeff, 2026-11-05;
the quiz model does the same; flipjoin/join 3600ms: flip t/.62, join .64–.80, height .84–1).
Settings → Triangle colour (2026-11-05): `PAL` green/teal/blue/purple/pink/grey copied into `C` by
`useColour()`; the light half/halfS of the same colour is used for every copy/rectangle; S.set.colour saved.
(right-angled: sloping side marked, one pale copy). Jeff wants exactly these 3 steps.
EVERY copy in the tool moves in TWO separate motions (`flipPoly()`, name kept): a clean straight slide
(half way towards its place, no turning), then a half-turn about Q = M + v/2 so it lands exactly where a
half-turn about the shared edge's midpoint M would. Jeff tried a reflection/page-turn flip and rejected
it — slide then turn is clearer for new learners. `frame()` reserves (capped) room for the motion so the
scale stays fixed through a mode's steps; `.boardCard` clips. **Two copies**: copy onto the LONGER
slanted side (`paraInfo()`), then
chop at the edge of the base and slide (`strips()`; more chops for long leans); the pale pieces are
drawn first so the triangle's edges stay dark, and the dotted height glides with the pieces to the
rectangle's nearer edge (never just disappears). Triangle green is dark (`C.tri`) so it pops. Once the
steps start (step > 0) the triangle is LOCKED: no handles, no dragging (the panel steppers/presets restart
at step 1). After a scissors cut the pieces part by a thin white strip. No dark outline on the finished
rectangle in any mode. **Slide the top**: NO
stripes/layers — triangle → top slides along the dashed line to a right angle → pale copy slides then turns over
the sloping side to complete the rectangle; dragging after the slide restarts the story. Colours:
green = the triangle, faded green
= what it is half of. **Settings → Show the calculation is OFF by default and hides every ½ × b × h**
(the line above the board, the step calculations, the area on the board) so the class can notice and
wonder. Settings in localStorage `mmt.triArea.v1`. Test surface `window.__TRI__`.
