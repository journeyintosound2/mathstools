# Area of a Circle and Unit Conversion — a student quiz each (2026-12-23)

The two Stage 4 measurement tools that had a worksheet creator but no quiz of their own. Both families are now complete.
Project doc: `claude/circle-area-unit-conversion-quizzes.md`.

Jeff's decisions (23 Dec 2026):

1. Build these two next.
2. Unit Conversion includes **units of area** (m² to cm² and the rest) **at Spicy only**.
3. Area of a Circle uses **decimals**, with a few **exact answers in terms of π at Spicy only**.

## Where it lives

| File | What it is |
|---|---|
| `tools/measurement-quiz/build.py` | Builds both quizzes: `python3 tools/measurement-quiz/build.py`. Run it after a change to either teaching tool's maths, or to `parts/`, `extra.css` or `shell.html` |
| `tools/measurement-quiz/parts/` | `e_circ.js` and `e_line.js` (the two models), `m_circ.js` and `m_conv.js` (the question makers), `c1` to `c10` (card, marking, model, calculator, saving) as in the Stack and Fill family |
| `online-quizzes/stage-4/measurement-space/area-of-a-circle.html` + `area-of-a-circle-quiz/` | Built |
| `online-quizzes/stage-4/measurement-space/unit-conversion.html` + `unit-conversion-quiz/` | Built |

**What is cut from the tools.** The circle's geometry (`geo`, `chain`, `arcPt`, `arrange`: how the slices open and fit together) comes from the published page
`interactive-tools/stage-4/measurement-space/area-of-a-circle/index.html` (that page is its own source). The units and the exact arithmetic (`FAMILIES`, `round9`, `mulK`, `fmt`, the scale of the line)
come from `tools/tool-shell/src/unit-conversion-number-line.html`. build.py stops if a piece is missing. An existing generated menu is kept on a rebuild.

Registry ids `area-of-a-circle-quiz` and `unit-conversion-quiz`; saved names `area-of-a-circle-student-quiz` and `unit-conversion-student-quiz`; masteryTopic `area-of-a-circle` and
`unit-conversion`; kinds `ca-*` and `uc-*`. Test hook `window.__MSQ__`.

Filed under: circle MA4-ARE-C-01 `circles-sectors`; conversion MA4-LEN-C-01, MA4-RAT-C-01, MA4-ARE-C-01 `units`, and the three Stage 3 outcomes that already list the tool (MA3-GM-02,
MA3-NSM-01, MA3-3DS-02), where the note says Sweet is the level that suits.

## The ladder

| | Area of a Circle | Unit Conversion |
|---|---|---|
| Sweet | what the slices become; the square on the radius; area from the radius, a box for each step | how many in one; neighbouring units; put it on the number line; × or ÷ |
| Mild | the diameter first; semicircles and quarter circles; which pizza is bigger | decimals; tonnes and kilolitres; two units together (3 m 25 cm) |
| Medium | decimals; rings; three quarters; back to the radius; the radius doubled | any two units; four amounts to compare; problems with a change of unit in them |
| Spicy | sectors; windows and cut-outs; back from a semicircle; some exact answers in π | units of area, both ways; hectares; tiles on a floor; very big and very small amounts |

## What is new here

- **Two pictures of πr².** The tool's slices opening into a rectangle, and the circle poured into squares drawn on its radius: it fills three of them and a bit more. A question can be answered by
  estimating ("a bit more than 147 cm²") before any calculating.
- **Put it on the number line** (`place` input, `uc-line`): click, drag or use the arrow keys. It is right on the mark; the feedback names the mark that was chosen and what one small space is worth.
- **Units of area** start from a picture: 1 cm² cut into 10 rows of 10, so the number is squared because a square has two directions.
- **The same numbers never come twice on a paper**, so one question can't work out another.
- **A phone's top bar stays on two rows** (`extra.css`, 520 px and under): Explore more is Explore, and Change level is Level.

## Checked

Thousands of generated questions at every level, answered by an independent calculation: no wrong answers, options, placements or feedback. Every set of choices was read for a second true answer; one was found
and fixed (1 cm² is 100 mm² was offered as a wrong answer). Marking, first check scores, saving (no typed answer is saved), the model to its last step, the calculator, keyboard, five screen
sizes with no sideways scroll or page errors. Not checked: a real iPad or whiteboard, and a real sign-in.
