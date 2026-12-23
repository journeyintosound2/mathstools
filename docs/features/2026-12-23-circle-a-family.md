# Chords and Angles in Circles — four student quizzes and a worksheet creator (2026-12-23)

Phase 3 of the Circle Geometry series, for its first two teaching tools (*Find the Centre: Chords of a Circle* and *Follow the
Arc: Angles in Circles*). Filed under **MA5-CIR-P-01** (Path), content statement `angle-chord`, "Prove and apply angle and chord
properties of circles". NESA's dot points do not name the individual theorems, so don't say that they do. Project docs:
`claude/circle-a-quiz-worksheet.md`, `claude/circle-geometry-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. Students choose a reason at **every** level: from two at Sweet, three at Mild, four at Medium and Spicy.
2. The reason is marked **separately** from the value, so the results show whether the value or the reasoning went wrong.
3. The worksheet has short **fill-the-gap proofs** now. Full proofs wait for Phase 8.

## Where it lives

| File | What it is |
|---|---|
| `tools/circle-a-quiz/build.py` | Builds the four quizzes AND the worksheet's bank. Run it after a change to either teaching tool's maths, steps or board, or to anything in `parts/` or `ws/` |
| `tools/circle-a-quiz/parts/` | The quiz: engine host (`c2`), inputs, items, question makers (`m_ch` chords, `m_ar` arcs, `m_cy` cyclic; `m_fta` shared), plans, model panel, marking, card, end |
| `tools/circle-a-quiz/ws/` | The worksheet: `common.js` (cards, chains, reason banks), `circles.js` (sections), `paper.css` |
| `online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/` | Built: `chords-and-the-centre`, `angles-on-an-arc`, `cyclic-quadrilaterals`, `chords-and-angles-mixed` + `caq/` |
| `tools/worksheet-frame/src/chords-and-angles-in-circles.html` + `src/_cca_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . chords-and-angles-in-circles` |
| `worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html` | Built: the worksheet creator |

Nothing is copied by hand from the tools: build.py cuts both engines out of `tools/tool-shell/src/{find-the-centre,follow-the-arc}.html`
and wraps them (`ENG.ftc`, `ENG.fta`). Registry ids `circles-<page>-quiz`, saved names `circles-<page>-student-quiz`, masteryTopic
`circles-<page>`. Test hooks `window.__CAQ__`, `window.__WS__`.

## The quizzes

Ten questions a level. The ladder is what students have to notice, not bigger numbers:

- **Sweet**: the usual diagram, one or two steps, two reasons. The teaching tool's figure beside the question, stepped with Show me.
- **Mild**: turned and flipped diagrams, two or three steps, three reasons.
- **Medium**: the diagrams students misread (the reflex angle, crossed chords, the centre outside the angle, extra lines), four
  reasons. The figure is there; its steps are on request and recorded.
- **Spicy**: angles with x, a line to choose and draw in, lengths that aren't whole, several facts. Steps only after checking.

**Marking.** The score out of ten is the values. Every reason is counted apart: `reasons:n/t`, and a `cr-*` type for each theorem.
The certificate shows both and says which is stronger. A right value with the wrong reason keeps the value's mark. First check
scores; an unreadable answer or a missing reason is a free nudge. A reason that is also true for that step (isosceles triangle /
angle sum of a triangle) is never offered as a wrong one (`clashR`, `wrongRs`, in both teaching tools too).

**Nothing gives the answer away**: answer values read "?", a right-angle square is hidden while a right angle is being asked for, and
the model stops before the answer.

## The worksheet creator

Fourteen sections in the order of the two tools' tabs; buttons tick the sections for one lesson. A parts of a circle · B half a
chord · C equal chords · D tangent and radius · E find the centre with a compass (off) · F which arc? · G angle at the centre · H same arc
and semicircle · I cyclic quadrilaterals · J angles with x (Medium and Spicy) · **K fill-the-gap proofs** (eight: perpendicular from the
centre, centre to the midpoint, equal chords, angle at the centre, semicircle, same arc, opposite angles, exterior angle) · L always, sometimes
or never (off) · M spot the mistake · N fluency (off).

One habit runs through it: a value, then its reason in brackets. Sweet and Mild print a box for each value and a bank of reasons
(at most five); Medium names each step; Spicy is ruled lines. The proofs fade the same way. Figures are drawn to scale by the
teaching tools' own board. The key writes every step with its reason and finishes the figure.

## Changed along the way

- **Both teaching tools**: no reason that is also true is offered as wrong; pronumerals on the board are italic (units are not); the
  depth of water in a pipe and the distance between two parallel chords are measured **outside** the circle, where the number is
  clear of everything. **An angle's label sits inside its own angle** whenever the angle is 52° or more (the wrong side is a last
  resort: `pen` in `arcSp`, read by `declutter`); in a narrow angle at the circumference it stays by its own corner (`deep`), so it can't
  be read as the angle at the centre. Before, "x = 30°" could sit beside ∠A of a 12-sided polygon.
- **Results (`portal/shared/quizInsights.js`)**: `model:n/total`, saved by the quizzes that offer the model on request, was being read as a
  question type called "Model". Opening the model looked like marks lost, in Results & Analytics and in Progress Reports. It is now a
  note ("Opened the model: 20% of questions that offer it"), as is the new "Reasons right first time". Old results are fixed too,
  because the reading changed, not the records.

## Checked (Playwright)

- Quizzes: 4,800 generated questions re-measured from their figures; no step has two true reasons among its choices; every page × level
  played right, wrong, and right with the wrong reason (1,099 checks); no answer or right-angle square on screen before checking;
  payload keys only as listed, no typed answer; five sizes from 1920 × 1080 to 390 wide with no sideways scroll.
- Worksheet: 126 papers (4,790 questions, every level set × spacing × answer space): nothing past a page or card, the key
  mirrors the paper, no answers on student pages, 2,989 printed equations true, PDF pages = preview, 390 wide.
- Both teaching tools' own tests again after the changes, and about 43,000 angle labels at four sizes: 2 wide angles in Follow the Arc had
  their label outside the angle, none in Find the Centre.

**Not perfect**: a long worked answer scrolls inside the quiz card on a 1366 × 768 screen (the figure and Next stay in view). About one
paper figure in two hundred has a narrow angle whose label sits nearly as close to the next angle. English only.
