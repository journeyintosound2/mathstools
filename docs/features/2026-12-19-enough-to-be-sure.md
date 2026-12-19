# Enough to Be Sure: Congruent and Similar Triangles — Stage 5 teaching tool (2026-12-19)

Phase 3 of the Properties of Geometrical Figures series (Tool 2 of 5). Filed under **MA5-GEO-P-01** (Path), content
statements `congruence`, `congruent-triangles`, `similar-triangles`. Tool only: the quizzes and worksheet creator are
Phase 4. Project docs: `claude/enough-to-be-sure-design.md`, `claude/geometrical-figures-series-plan.md`.

Jeff's decisions (19 Dec 2026):
1. In the triangle builder, students **drag to draw the compass arcs** (a pencil on each compass leg; "Draw them for me"
   sweeps them).
2. The congruence tests are **SSS, SAS, AAS, RHS**. "Just AAS": ASA is never named or accepted.
3. Similarity tests by NESA's names **AAA, SSS, SAS, RHS**. AA is never accepted. The Revision Generator banks
   geometrical-figures-b and -c were changed from AA to AAA in this phase (see below).
4. (Phase 2 follow-up) The Scale Drawings quiz ruler accepts a measurement within **2 mm**.

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/enough-to-be-sure.html` | The source. Edit it, then from `tools/tool-shell/`: `python3 build.py src/enough-to-be-sure.html ../../interactive-tools/stage-5/measurement-space/enough-to-be-sure/index.html` |
| `interactive-tools/stage-5/measurement-space/enough-to-be-sure/index.html` | The built page (never edit it) |

The source was first put together from Same Shape, Any Size's engine (geometry core, keyed-sprite board, blending,
overlays, working panel, motion, calculator, lens) plus this tool's own maths, steps, scenes and overlays; from now on the
source file itself is what to edit. localStorage `mmt.enoughToBeSure.v1` (settings only). `?tab=1..5` opens a tab for
one visit. Test hook `window.__ETB__` (`makeQ(tab, set)`, `derive`, `build`, `derive5`, `sceneAt`, `frame`, …).
Every tab shows the outcome tag MA5-GEO-P-01 (Path).

## The five tabs

Colours: the first figure ink and grey, the second (the one that moves, and PQR) **teal**; the facts and matching parts
blue, orange, purple with 1, 2, 3 marks; the unknown pink; the answer green.

1. **Move it on top** (`steps1`). Two triangles, two quadrilaterals or two circles. Predict (fit or not), then the copy
   slides so its matching corner lands on A, turns about A until its side lies along AB, flips in AB when it faces the
   wrong way, and fits (congruent, ≡) or misses (a look-alike: one side 1 cm different; the corner that misses is ringed).
   Circles: only the radius matters. Your turn: drag the copy (slide), drag the round handle (turn, snaps to 15°), Flip
   it over; the card counts slides, turns and flips. `movesOf(P, Q)` gives the slide, the turn about P[0] and the flip.
2. **Match and name** (`steps2`). Two congruent figures, the second turned (and flipped) and lettered from a set
   (PQR, KLM, …) starting anywhere. Predict which corner matches A; the copy moves on and every corner glows with its
   partner; ABC ≡ QRP with the corners in matching order; matching sides and angles marked. Setting on: a fourth move,
   enlarge by 1.5, gives ~ (congruent = similar with k = 1). Your turn: click the corners in order, Check.
3. **Enough for congruent?** (`steps3`). Facts for a triangle ABC: SSS, SAS, AAS, RHS (enough) or SSA, AAA (not). The
   pieces are shown to scale, then built: the base, the rays with their angles (protractor), and the compass arcs (drag
   each pencil round; a crossing dot appears once every arc reaches it). One crossing above the base → one triangle; the
   other place below is the same triangle flipped (congruent). SSA: the arc crosses the line twice, two different
   triangles (∠C acute and obtuse). AAA: a longer base gives a bigger triangle with the same angles. Ends with the table
   of the four tests and the two that are not.
4. **Enough for similar?** (`steps4`). △ABC given, and facts for △PQR with the sides × k (k = ½, 1½, 2, 2½, 3 or only
   2 and 3). Compare the sides (one ratio, k), build △PQR, measure its angles against △ABC's. AAA: any size (a slider
   sets PQ; same angles, same shape). SSA: two places for R, one the same shape and one not. Ends with the congruent and
   similar tests side by side ("equal" becomes "in the same ratio"; AAA is a test for similar only). Built with
   `build(..., { upper:true })`: only the triangle above the base, so the construction gets the room.
5. **Which test?** (`steps5`, `derive5`). Two triangles **apart** (any test), **sharing a side** (RHS in an isosceles
   triangle, SSS or SAS in a kite), **crossing lines** (vertically opposite plus SAS, or parallel lines: AAS / AAA), or
   **one inside the other** (a shared angle plus SAS ratios or corresponding angles: AAA). What is marked, what the figure
   tells us (vertically opposite, alternate, corresponding angles, a common side, a shared angle), vote (congruent /
   similar / not enough), pull them apart and turn to match, match the corners, the test, the statement in matching
   order, then a side or angle (setting). AAA from two pairs of angles adds the angle-sum reason for the third pair.

## The triangle builder (tabs 3 and 4)

`build(q, names, k, o)` returns the base, rays (with angle marks and, for tab 3, their mirror below the base), arcs
`{ c, r, rng, hits, mrng }`, the meet point(s), the flipped point and, for AAA, a bigger copy. `S.live = { tab, arcs:[{lo,
hi, cur}], t, auto }`: dragging a pencil extends lo/hi (angles unwrapped); "Draw them for me" sets `auto` and sweeps
`S.live.t` 0 → 1. For SSS each pencil starts on the base, where the compass was opened.

## Verified (Playwright, 19 Dec)

- 5,400 generated questions (every tab × setting, 150 each): tab 1 moves land exactly (or miss by ≥ 0.3 for a
  look-alike), tab 2 every corner lands on its partner, tabs 3 and 4 every built triangle has the given facts (both SSA
  triangles fit and differ, AAA bigger copy has the same angles), PQR = k × ABC with half-centimetre lengths, tab 5
  every marked fact true, congruent/similar in the stated order with the stated k, "not enough" pairs not similar, the
  unknown's value right and its working nice.
- Every step of every tab at 1366×768, 1024×768, 1920×1080, 1280×720 and 390×844 (and the in-between frames at 30% and
  65%): no NaN, nothing off the board, no label on another label, no duplicate sprite keys, the tab 5 answer never early.
- No page scroll on desktop, no sideways scroll at 390.
- Real mouse and keys: tab 1 flip, turn with the handle and drag on top → fits (moves counted); tab 2 corners clicked in
  order → right, wrong order → "Not quite" with the right statement; compass pencils dragged round → the crossing
  appears; Draw them for me; the AAA slider; votes; → ← 1–5; Your own (refusals: not a triangle, an SSA with one
  triangle); settings kept after a reload.

## Revision Generator: AA → AAA

`assessment/exam-builder/question-banks/stage-5/geometrical-figures-b/index.js` (similarity-test: the choices, the
diagram case, the working, the distractors) and `geometrical-figures-c/index.js` (prove-similar: both corresponding
angles named, "(AAA, equiangular)", the answer and tag). Re-stamped `?v=` in the whole-topic quiz banks
(`online-quizzes/stage-5/topic-quiz/banks/geometrical-figures-{b,c}.js`) and their shells, and in the whole-topic
worksheet pages. `node tools/stage5.mjs`: 31,680 questions, all passed.

## Next

Phase 4: Tool 3, All the Way Round: Angles in Polygons (MA5-GEO-P-01 numerical-reasoning). Phase 5 is the B family,
whose Congruent Triangles and Similar Triangles quizzes and the Congruent and Similar Triangles worksheet creator are
cut from this tool's engine.
