# Volume A — three student quizzes and a worksheet creator (2026-12-23)

Phase 6 of the Area, Surface Area and Volume series, for the teaching tool *Layer by Layer*. Filed under **MA5-VOL-C-01** (Core)
`composite-solids`. Project docs: `claude/volume-a-quiz-worksheet.md`, `claude/area-volume-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. The Mixed quiz includes **surface area** questions, so "cover or fill?" isn't always "fill".
2. At Spicy, students also **work backwards** from a volume. The tool doesn't teach it, so the steps come after the question is checked.
3. The worksheet has a **"design a container that holds exactly 1 litre"** question (section N, on by default).
4. The faults found in Phase 5 (the calculator, two sliders) were to be fixed: see the end of this note.

## Where it lives

| File | What it is |
|---|---|
| `tools/volume-a-quiz/build.py` | Builds the three quizzes AND the worksheet's bank. Run it after a change to Layer by Layer's maths, steps, board or hands, or to `parts/` or `ws/` |
| `tools/volume-a-quiz/parts/` | As in the Area A family (`c1` to `c10`), with the question makers `m_pri` (prisms, cylinders, sectors), `m_com` (composite solids, capacity), `m_mix` (cover or fill) |
| `tools/volume-a-quiz/ws/` | The paper: `common.js`, `vol.js`, `paper.css` |
| `online-quizzes/stage-5/measurement-space/volume-of-composite-solids/` | Built: `prisms-cylinders-and-sectors`, `composite-solids-and-capacity`, `mixed` + `vaq/quiz-<scope>.js`, `vaq/quiz.css` |
| `tools/worksheet-frame/src/volume-of-composite-solids.html` + `_vcs_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . volume-of-composite-solids` FROM THE REPO ROOT |
| `worksheet-creators/stage-5/measurement-space/volume-of-composite-solids.html` | Built: the worksheet creator |

**The Mixed page also uses the Area A family**: the engines of Unroll It and Open It Out, and the makers in `tools/area-a-quiz/parts/m_net.js` and
`m_cyl.js`. After a change to any of those, run BOTH builds. After `rebuild.py`, run `node tools/build-links.mjs --page <page>` (or the full build): a
rebuilt worksheet loses its "Teach it with" line until then.

Registry ids `volume-a-<slug>-quiz`, saved names `volume-a-<slug>-student-quiz`, masteryTopic `volume-a-<slug>`. Test hooks `window.__VAQ__`, `window.__WS__`.

## What is new in the quizzes

- **Find the uniform face** (`face`): click a face, and Check slices the solid **that way**. A wrong face shows itself, because the slices change.
  ◀ goes back to choose again. The first check scores.
- **Cut the face your own way**: Layer by Layer's cut step; the volume is typed. Any way of cutting is right, and the working follows it.
- **Cover or fill?** (`cf`): three jobs sorted on the card. One question, right when all three are.
- **HOOK.scene and SCN**: a question can change the tool's picture without changing the tool. `shade` (the uniform face in orange, with its area if
  it is given), `skip` (labels left off by key, `L*` for all) and `say` (a label's words changed: a length to find reads "?", and its value once
  checked). Card pictures take the same options (`scn` in `ePic`).
- **Cover it or fill it?** (Mixed, `vx-both`): the same can or box, asked both ways. The unit isn't shown and the model waits, because either
  would give it away. The slip for the other quantity says so: "That is what fills it. This job covers it."
- **The decoy**: "the circle where they touch has an area of 12.6 m²" (`vc-add`, given volumes). Taking it away is a surface area habit.
- **Backwards** (Medium and Spicy): length, height, triangle side, radius, angle, radius of a hole, depth of water, height of a 1 litre can. The model
  waits, then checks the answer forwards.
- **Half as deep** (`vc-half`): after checking, the tool's slider and graph are live beside the question.

## The worksheet

A shade the uniform face (four solids; from Medium one has none) · B the area is given · C prisms · D cylinders · E parts of a cylinder · F two solids joined ·
G take a hole away · H mL, L and kL · I how many litres · J in context (cover or fill first) · K the depth of the water (Medium, Spicy) · L spot the
mistake · M backwards (Medium, Spicy) · N design a container that holds exactly 1 litre (a box, a prism, a cylinder and a half cylinder, two solids
joined) · O fluency (off). The face is shaded at Sweet and for the student to shade from Mild; the key shades it.

## Faults fixed on the way (shared files)

- `calculator/index.html`: docked on a tall board it kept its 10 : 19 shape past the dock's edge and lost =, AC and ON. Its height now gives way
  first. The same cause pushed the stand-alone calculator 54 px off the right of a 390 px phone: fixed too. Checked docked in Unroll It, Any
  Triangle and Same Angle, Same Shape at four sizes, and alone at seven.
- `same-shape-any-size` (tabs 2 and 6) and `squares-on-the-sides` (tab 3): a slider pressed away from its knob lost hold. It now takes the focus first.
- `unroll-it`: with the calculator open at 1024×768 a slider card pushed the board over the step text (`growForCard` runs on a stacked screen only).
- `tools/area-a-quiz/parts/c2_engine.js` and the same file here: every card picture has its own clipPath ids (`picNo`). Two pipes on one page shared one,
  so a hole could be cut with another pipe's shape (seen on the Nets and Surface Area worksheet, section I).
- `layer-by-layer`: a right-angle mark on triangular and trapezoidal bases, which were halved without saying that the two lengths meet at a right
  angle. A few values now pass through HIDE (`sumOf`, the layers card, the last step in context).

## Checks

- Question makers: about 4,700 questions; every line of arithmetic in the worked answers (11,000) recalculated separately, 0 wrong. Every model step
  read before and after checking: no answer shown early.
- 240 questions played through right and wrong on all pages and levels: scores and saved data right, no typed answer in what is saved.
- 130 mouse, keyboard and touch-size checks at 1366×768 and 390×844; five screen sizes, no sideways scroll, no question past the bottom of a laptop.
- Worksheet: 336 questions on 213 pages at three spacings, colour and black and white, nothing past a card or a page; PDF is A4, one page each.
- Not checked: saving with a signed-in student, a real iPad or whiteboard, and paper from a printer.
