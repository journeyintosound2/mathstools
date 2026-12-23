# Angle Chase — four student quizzes and a worksheet creator (2026-12-24)

The family of the Stage 4 angles tool *Angle Chase*. Filed under **MA4-ANG-C-01** `language-notation`, `angles-at-a-point`, `transversals`, `reasoning`. With it the Stage 4 angles family is
complete. Project docs: `claude/angle-chase-quiz-worksheet.md`, `claude/angle-chase-design.md`.

Jeff's decisions (24 Dec 2026):

1. **Four quizzes**: Naming and Angles at a Point · Parallel Lines · Reason It Out · Mixed.
2. **A reason is chosen for every step, at every level.** Equations in Reason It Out at **Spicy only**.
3. The worksheet's hands-on page is a **tracing activity**: trace one angle, then slide it and turn it to test the others, including on lines that aren't parallel.

Carried over from the circle quizzes (his decisions of 23 Dec), so that the two families work the same way: the reason is **scored apart from the angle** (two scores), with two reasons to
choose from at Sweet, three at Mild and four from Medium.

## Where it lives

| File | What it is |
|---|---|
| `tools/angle-chase-quiz/build.py` | Builds the four quizzes AND the worksheet's bank. Run it after a change to Angle Chase's maths, steps, board or hands, or to `parts/` or `ws/` |
| `tools/angle-chase-quiz/parts/` | `c1` to `c10` as in the other families, with the question makers `m_base` (figures shared), `m_na` (naming, at a point), `m_pl` (parallel lines), `m_rs` (reason it out) |
| `tools/angle-chase-quiz/ws/` | The paper: `common.js`, `angles.js`, `paper.css`, `page.py` |
| `online-quizzes/stage-4/measurement-space/angle-chase/` | Built: `naming-and-angles-at-a-point`, `parallel-lines`, `reason-it-out`, `mixed` + `acq/quiz-<scope>.js` (scopes `na`, `pl`, `rs`, `mix`), `acq/quiz.css` |
| `tools/worksheet-frame/src/angles-and-parallel-lines.html` + `_apl_core.js` | Built by build.py; then `python3 tools/worksheet-frame/rebuild.py . angles-and-parallel-lines` FROM THE REPO ROOT |
| `worksheet-creators/stage-4/measurement-space/angles-and-parallel-lines.html` | Built: the worksheet creator |

After `build.py` or `rebuild.py`, run `node tools/build-links.mjs --page <page>` (or the full build): a rebuilt page loses its menus until then.

Registry ids `angle-chase-<slug>-quiz`, saved names `angle-chase-<slug>-student-quiz`, masteryTopic `angle-chase-<slug>`. The whole-topic quiz `angle-relationships-quiz` is a different page and is
unchanged. Result types `an-*` (naming, at a point), `al-*` (parallel lines), `ao-*` (reason it out), reasons `ag-*`. Test hooks `window.__ACQ__`, `window.__WS__`.

## The ladder

| | Naming and Angles at a Point | Parallel Lines | Reason It Out |
|---|---|---|---|
| Sweet | click the angle a name means; choose a name; what the marks say; find x, multiples of 5 | name the pair; click its partner; find x with a reason; equal or 180° | two steps: perpendicular lines, one line across two parallel lines, a parallelogram; which line has the mistake |
| Mild | write the name; when one letter is enough; complements and supplements; figures turned a little | sometimes **x can't be found**: nothing says the lines are parallel; two angles from one; how many of the eight are equal | three lines through a point, two transversals, a trapezium |
| Medium | two equal angles; four arms that only look like two lines; angles in everyday objects | three angles from one; what size makes them parallel; which two of three lines are parallel | three steps; a line drawn through a bend |
| Spicy | the sum of the two opposite angles is given; sketch it first; figures turned furthest | the same ideas on the most turned figures, in any order | bends; **equations**: choose the equation, solve it, then the size of the angle |

The tool's figure for the question is always on the board. Its steps are free at Sweet and Mild, on request at Medium (recorded), and after checking at Spicy.

## What is new here

- **A reason must be the only right one offered.** Some angles have two good reasons (four angles made by crossing lines are also angles at a point). `avoid` and `halfTurn` leave the other good
  one out of the choices. `check.py` classified every offered reason independently of the engine: 18 000 questions, none with a second right reason.
- **x can't be found** (`cant`): a button beside the answer box from Mild. It is right only when the lines have no arrowheads and the angle needs them.
- **What the model tells** (`only`, `scn`, `scn2`): a question about a name or a mark shows only the steps that belong to it, and its picture can change once it is checked.

## The worksheet

A name the angle · B angles at a point · C lines that cross · D name the pair (from Mild, every pair among eight numbered angles) · **E trace and test** (off until ticked) · F parallel lines: find
x · G one angle tells them all · H are they parallel? · I reason it out · J with an equation (Spicy only) · K which line has the mistake? (some have none) · L in context, sketch it first (off) ·
M fluency (off).

E is one page. Trace angle *a* on Figure 1 (parallel) and move the tracing: slide it along the transversal onto its corresponding angle, give it half a turn onto its alternate angle, and put it
beside its co-interior angle to see whether the two make a straight line. Then the same on Figure 2, where the lines are 8° to 10° from parallel, and nothing fits. From Medium the names are left
out and the angles are measured; at Spicy, why sliding works in one figure and not the other.

Scaffolds fade with the level: a box for each angle and a bank of reasons at Sweet and Mild, each step named at Medium, ruled lines at Spicy. The key's figures carry sizes only (`plain` in
`sceneFor`), a little larger than the question's, so each size sits beside its own angle.

## The teaching tool changed too

`tools/tool-shell/src/angle-chase.html`:
- **A small unknown angle showed its size instead of x** on some figures (tabs 2, 3 and 4), before it had been worked out. A label too long for its angle is now shortened only once the angle has
  been found, and it goes through HIDE.
- For a right angle cut in two, "angles on a straight line" is no longer offered as a wrong reason for a step where it would also be right.
- A lifted label sits clear of a sloping line at a bend.

## Checked

18 000 questions against the geometry (sizes, reasons, names, marking); every kind answered right, wrong and skipped at all four levels, with the saved results read back; the tap, drag and keyboard
paths; 1366×768, 1024×768, 1280×720, 1920×1080 and 390×844 (no sideways scroll, nothing cut off). Worksheet: about 1300 generated pages at three spacings, in colour and black and white, nothing
past its card or its page.
Not checked: a real iPad or whiteboard, and paper from a real printer.
