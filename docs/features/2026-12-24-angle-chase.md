# Angle Chase: Points, Parallel Lines and Reasons (2026-12-24)

Stage 4 teaching tool for all of MA4-ANG-C-01: content statements `language-notation`, `angles-at-a-point`, `transversals` and `reasoning`. Tabs 2 and 3 are
also listed under MA3-GM-03 (`straight-line-point`, `intersecting-lines`) at `?tab=2&stage=3`, tagged MA3-GM-03 for that visit.
`interactive-tools/stage-4/measurement-space/angle-chase/`, source `tools/tool-shell/src/angle-chase.html`
(build from `tools/tool-shell/`: `python3 build.py src/angle-chase.html ../../interactive-tools/stage-4/measurement-space/angle-chase/index.html`).
No Firebase. localStorage `mmt.angleChase.v1`; hook `window.__ACH__`; `?tab=1..6`. Project doc: `claude/angle-chase-design.md`.

Jeff (24 Dec): one new tool for the whole outcome, then its quizzes and worksheet · a reason chosen for **every step at every level** · the older tool, Angle
Relationships on Parallel Lines, **stays beside it**.

Before this, MA4-ANG-C-01 had no teaching tool for angles at a point or for reasoning.

## Tabs (steps in brackets appear when "Class tries first" is on, the default)
1. **Name it.** [Find ∠BOD among four numbered angles, or name the shaded one] → the middle letter is the corner → trace arm, corner, arm → trace it back: two
   names → would one letter do? → read the marks (∥, ⊥). Figures: rays, two lines (with a perpendicular), parallel lines, a triangle with a side extended.
2. **At a point.** [What do they make?] → a hand turns through them all: 90°, 180° or 360° → write it down → find x (sometimes two equal x's) →
   complementary or supplementary, when there are two → drag an arm: the total doesn't change.
3. **Lines that cross.** [Which one is equal?] → give the angle half a turn: it lands on the one opposite → why (the same y taken from two straight lines) →
   y → z → turn a line. *Is it a straight line?*: four arms that look like two lines, but DOC bends at O.
4. **Parallel lines.** [What are they called?] → where they sit → the arrowheads → slide (corresponding), half a turn about M (alternate), or slide beside x to
   make a straight line (co-interior) → x → tilt CD or turn the transversal. One question in five has no parallel marks: [can we find x?] → no.
5. **Are they parallel?** [Yes or no?] → name the pair → what would be true if they were → the verdict with its reason → step back until the lines meet, or
   see that they stay the same distance apart → tilt CD.
6. **Reason it out.** Ten families: at a point (`perp`, `three`, `bis`) and with parallel lines (`two`, `fan`, `bend`, `out`, `mid`, `pgram`, `trap`), each a chain of two or three links,
   [which reason?] before every one; four with an equation (`eqv`, `eql`, `eqa`, `eqc`), a setting, at most two steps to solve plus collecting like terms.

"Your own" works on tabs 2 to 5. Keys: ↑ ↓ moves the first arm, the second line or CD by 1°.

## Decisions
- **No triangle angle sum.** That is MA4-GEO-C-01. `fan` shows why it is true (three angles at E on a straight line) without using it.
- **Names say where the angles sit, not that they are equal.** The pair is named before the parallel marks are read, and tilting CD keeps the name while the
  sizes part.
- **A reason chip is never a second right answer.** `avoid` on a link takes out a choice that would also give the angle straight from what is known (in the
  trapezium, corresponding angles). A new family needs the same check.
- Reasons in NSW wording, naming the parallel lines: "alternate angles, AB ∥ CD". New in the bank: `right` (angles in a right angle) and `adj` (adjacent angles).
- Numerical problems with reasons, no formal proofs.

## For the family (quizzes, worksheet)
- The maths section is DOM-free (`MATHS FOR THIS TOOL`): `fig1`, `sameAngle`, `transGeo`, `PAIRS`, `secOf`, `sizeAt`, `FIG`, `makeFam`, `RS`, `CONF`, `solveLin`, `derive`.
- `labSpot` puts an angle's label inside its sector if it fits, else just outside its arc, clear of both arms. `ptLab` puts a point's letter in the widest gap
  between the lines there.
- Hide hooks: `HIDE("v:x" | "v:y" | "v:z")`, `HIDE("v:<angle key>")` in tab 6, `HIDE("tip:<step>")`.

## Checked
- 2,800 reasoning figures and 4,000 other questions: every angle measured from the drawing; every name, value and equation; each pair classified again from the
  picture alone; no wrong choice that would also be right.
- Every step of generated questions at four sizes: no label on another, almost none on a line; no NaN; no errors.
- With a real mouse at 1366×768, 1024×768 and 390×844: every tab forwards and back, clicking angles, dragging arms and lines, choosing reasons, your own
  questions (good and bad), settings, the enlarged working. No scroll at laptop sizes.
- Not checked: a real iPad or whiteboard.
