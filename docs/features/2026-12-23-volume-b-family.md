# Volume B — three student quizzes and a worksheet creator (2026-12-23)

Phase 10, the last of the Area, Surface Area and Volume series, for the teaching tool *One Third*. Filed under **MA5-VOL-P-01** (Path) `volumes`.
Project docs: `claude/volume-b-quiz-worksheet.md`, `claude/area-volume-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. At **Sweet and Mild** students **click the perpendicular height on the solid before they calculate**, as in Area B, where the slant height is the right one.
2. The **Mixed quiz includes surface areas of the same solids**, so students decide first: cover or fill?
3. The worksheet has a **"make it" page: a cone and its matching can at true size**, with glue tabs, so a class can pour rice and check the third.

## Where it lives

| File | What it is |
|---|---|
| `tools/volume-b-quiz/build.py` | Builds the three quizzes AND the worksheet's bank. Run it after a change to One Third's maths, steps, board or hands, or to `parts/` or `ws/` |
| `tools/volume-b-quiz/parts/` | As in the Area B family (`c1` to `c10`), with the question makers `m_tip` (pyramids, cones), `m_bal` (spheres, composite solids), `m_mix` |
| `tools/volume-b-quiz/ws/` | The paper: `common.js`, `vpc.js`, `paper.css` |
| `online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/` | Built: `pyramids-and-cones`, `spheres-and-composite-solids`, `mixed` + `vbq/quiz-<scope>.js` (scopes `tip`, `bal`, `mix`), `vbq/quiz.css` |
| `tools/worksheet-frame/src/volume-of-pyramids-cones-and-spheres.html` + `_vpc_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . volume-of-pyramids-cones-and-spheres` FROM THE REPO ROOT |
| `worksheet-creators/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres.html` | Built: the worksheet creator |

**The Mixed page also uses the Area B family**: the engine of Slant Heights, and the makers in `tools/area-b-quiz/parts/m_sla.js`, `m_pyc.js` and `m_sph.js`. After a
change to any of those, run both builds. After `rebuild.py`, run `node tools/build-links.mjs --page <page>` (or the full build): a rebuilt worksheet loses its
"Teach it with" line until then.

Registry ids `volume-b-<slug>-quiz`, saved names `volume-b-<slug>-student-quiz`, masteryTopic `volume-b-<slug>`. The whole-topic quiz `s5-volume-b-quiz` is a different page and
is unchanged. Test hooks `window.__VBQ__`, `window.__WS__`.

## The ladder

| | Pyramids and Cones | Spheres and Composite Solids |
|---|---|---|
| Sweet | the area of the base is given; both heights marked | a ball in its can; one sphere; two pieces, one at a time |
| Mild | the area of the base first; diameters; contexts | half spheres; joined and cut out; mL and L |
| Medium | the height from the slant height; ½ × ½ × ½; trips and cups; π | a longer radius; cups; melted into small balls; back to a radius |
| Spicy | square roots; the top cut off; back to a radius or a slant height | slant height given; melted into cones; back to a length |

## What is new here

- **The height comes first, on One Third's board** (`tHf`). One Third has no line to click, so `build.py` gives its engine Slant Heights' two small helpers (`hitLine`, `pickLine`) and the card
  that asks. The tool itself is not changed.
- **Cover or fill?** (`vx-need`, `vx-both`): what a job needs and which height; then the same solid covered or filled, with no unit given. On the solid, the right line depends on the job: the
  slant height to cover, the perpendicular height to fill. The panel says only "The model", because the tool's name would give it away.
- **Which formula for each piece?** (`vs-form`) and **add or take away?** (`vs-ops`): cards to sort. `SORTQ` can now have more than two buttons for each row (`labs:[[key, words], …]`).
- **The slider starts at the question's depth** (`live0`): after a question about a cup three quarters deep, the model's water is three quarters deep.
- **The same solid never comes twice on a paper** (`geoOf`): "which working?" must not give away the next question.
- **A longer message no longer pushes the page past the screen** (`refit`): the picture gives up the room.

## The worksheet

A how far up the can? · B the area of the base is given · C pyramids · D cones · E only the slant height is given (not at Sweet) · F part of the way up · G spheres and half spheres ·
H solids joined together · I a piece cut out · J in context · K melt it, make it again (Medium or Spicy) · L cover or fill? · M spot the mistake · N backwards (Medium or Spicy) ·
**O make it** (off until ticked) · P fluency (off).

O is one page: a sector (radius 6.5 cm, 138.5°) that rolls into an open cone, and a can (a 15.7 cm by 6 cm side and its circle) that is open at the top. Both have a radius of 2.5 cm and stand
6 cm high, so the cone holds 12.5π ≈ 39.3 cm³ and the can 37.5π ≈ 117.8 cm³. The page has a 5 cm line to check that the printer didn't shrink it.

## Also changed

`worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html` (Area B) was rebuilt with the frame fix from the Circle Geometry chat (`frame.js`: a first card that doesn't fit
under the worked example starts on page 2). Before it, the tall cone ran 33 px past the page in large print.

## Tests

About 7,700 answers against formulas written separately from the makers, using the question's words or, where the lengths are only on the picture, the lengths it was drawn from: 0 wrong. Every
choice question and sorting card against its own rule (about 1,300): 0 wrong. Every step of every model before checking: no answer shown. About 11,500 equations in the feedback recalculated.
All three quizzes played right and wrong at every level: scores and saved payloads right, nothing typed in them. Mouse and keyboard at 1366×768, 1024×768 and 390×844. No scrolling at
1366×768, 1024×768, 1280×720 and 1920×1080, and no sideways scroll at 390. 1,500 worksheet pages (2,300 questions) at three densities. On the printed page (PDF) the can's side is
157.1 mm by 60 mm, the sector's curved edge is 157.1 mm (once around the circle) and its straight edges are 65 mm.

Not checked: a real iPad or whiteboard, and the cone and can actually printed, glued and filled.
