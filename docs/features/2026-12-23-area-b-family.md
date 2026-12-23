# Area B — four student quizzes and a worksheet creator (2026-12-23)

Phase 8 of the Area, Surface Area and Volume series, for the teaching tool *Slant Heights*. Filed under **MA5-ARE-P-01** (Path)
`surface-areas`. Project docs: `claude/area-b-quiz-worksheet.md`, `claude/area-volume-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. At **Sweet and Mild** students **click the correct height on the solid before they calculate**, because choosing the wrong height is the main mistake.
2. **Rectangular pyramids come only at Spicy**: they need Pythagoras twice.
3. The worksheet has **three pages to cut out**, at true size with glue tabs: two sectors to roll into cones (one tall, one wide) and a square pyramid net.

## Where it lives

| File | What it is |
|---|---|
| `tools/area-b-quiz/build.py` | Builds the four quizzes AND the worksheet's bank. Run it after a change to Slant Heights' maths, steps, board or hands, or to `parts/` or `ws/` |
| `tools/area-b-quiz/parts/` | As in the Volume A family (`c1` to `c10`), with the question makers `m_sla` (heights), `m_pyc` (pyramids, cones, contexts), `m_sph` (spheres, joined solids), `m_mix` |
| `tools/area-b-quiz/ws/` | The paper: `common.js`, `pcs.js`, `paper.css` |
| `online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/` | Built: `slant-heights`, `pyramids-and-cones`, `spheres-and-composite-solids`, `mixed` + `abq/quiz-<scope>.js`, `abq/quiz.css` |
| `tools/worksheet-frame/src/pyramids-cones-and-spheres.html` + `_pcs_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . pyramids-cones-and-spheres` FROM THE REPO ROOT |
| `worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html` | Built: the worksheet creator |

**The Mixed page also uses the Area A family**: the engines of Unroll It and Open It Out, and the makers in `tools/area-a-quiz/parts/m_net.js` and
`m_cyl.js`. After a change to any of those, run the Area A, Volume A and Area B builds. After `rebuild.py`, run `node tools/build-links.mjs --page <page>`
(or the full build): a rebuilt worksheet loses its "Teach it with" line until then.

Registry ids `area-b-<slug>-quiz`, saved names `area-b-<slug>-student-quiz`, masteryTopic `area-b-<slug>`. Test hooks `window.__ABQ__`, `window.__WS__`.

## What is new in the quizzes

- **The height comes first** (`it.hf = { want, ask, no, ok }`; `needsLine`, `chose`, `showHeight`). The question opens on the solid with three lines drawn in
  plain ink. The student clicks the one the question needs, and the answer boxes open. A wrong line is refused with its reason, and "Show me the line"
  appears after one try. It never costs a mark. How many were right first time is saved as `heights:n/m` and shown on the certificate.
  At Sweet both heights are given, so there is a real choice; at Mild only the perpendicular height is given, so the slant height is found next.
  With a keyboard: Tab to the board, arrow keys, Enter.
- **Click the height** (`line`): the same board as a question of its own, marked with Check.
- **Which surfaces count?** (`cf`): each surface of a silo, a buoy, a tank, a bead or a trophy base is sorted on the card. One question, right when all are.
- **Rounded too early**: an answer that comes from rounding the slant height first gets a free nudge, not a cross.
- **Square roots are drawn** in questions, choices and feedback (`radify`), and an answer with a square root in it is asked for as a decimal.
- **The rows of a pyramid**: five, six and eight sides are drawn with the tool's own "more and more sides" picture.

## The worksheet

A which height is which · B find the slant height · C another length · D square pyramids · E rectangular pyramids (Spicy only) · F open a cone (its sector)
· G cones · H spheres and half spheres · I which surfaces count? · J in context · K spot the mistake · L backwards (Medium or Spicy) · **M make it** (off until
ticked) · N fluency (off).

M prints three pages, one for each solid. Both cones use exactly 30π cm² of card for the curved surface: the tall one has r = 2.5 cm and l = 12 cm (a 75°
sector, about 11.7 cm high), the wide one r = 4 cm and l = 7.5 cm (192°, about 6.3 cm high). The pyramid is 6 cm by 6 cm with a slant height of 5 cm, so it stands
exactly 4 cm high. Each page has a 5 cm line to check that the printer didn't shrink it.

## Changes to Slant Heights (same day)

- Every slant height, the fraction of a sector and the area of a sphere's circle go through `HIDE` (`hidL`, `tS`, `v:fr`, `v:c`), and the two lines of the first
  question on the board through `ask:line` / `ask:next`. In the tool nothing changes.
- The context solids can show their three lines in plain ink (`plainL`).
- A length too short for its number (a thin silo's radius) has the number under its dimension line, not over it (`dimUnder`).

## The enlarged working on a phone (all five tools of this series)

The chat building Circle Geometry found that a long sentence ran off the enlarged working card. On a phone (390 wide) the same happened in Cut It Up, Open It Out, Layer by Layer
and Slant Heights, and could have in Unroll It. All five now wrap the line (one CSS rule after `.workCard.lensOn`). 1100 enlarged workings checked: none runs off.

## Tests

4400 answers against formulas written separately from the makers, using only the question's words or its lengths: 0 wrong. Every step of every model before checking: no
answer shown. Every equation in the feedback recalculated. All four quizzes played right and wrong at every level: scores and saved payloads right, nothing typed in them.
Mouse and keyboard at 1366×768, 1024×768 and 390×844. No scrolling at 1366×768, 1024×768, 1280×720 and 1920×1080, and no sideways scroll at 390. 935 worksheet
pages, 1332 questions. The nets measured on the page: each curved edge is as long as its circle is around (157.1 mm and 251.3 mm).

Not checked: a real iPad or whiteboard, and a set of nets actually printed, cut and glued.
