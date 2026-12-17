# Any Triangle: Sine, Cosine and Area Rules (2026-12-17)

Stage 5 teaching tool, Tool 5 of the **Trigonometry** series (Phase 7 of the plan in project doc
`claude/trigonometry-series-plan.md`; design: `claude/any-triangle-design.md`). Filed under **MA5-TRG-P-01** (Path),
idea `sine-cosine-area`; its fifth tab, Two answers?, is cross-listed under **MA5-TRG-P-02** (`trig-equations`,
`?tab=5`). Next: Phase 8, the Trigonometry C family (four quizzes and two worksheet creators).

- Page `interactive-tools/stage-5/measurement-space/any-triangle/`. Source `tools/tool-shell/src/any-triangle.html`
  (edit it directly; it was first put together from Which Way's source plus this tool's own parts by a script in the
  session scratch); build from `tools/tool-shell/`:
  `python3 build.py src/any-triangle.html ../../interactive-tools/stage-5/measurement-space/any-triangle/index.html`,
  then `node tools/build-links.mjs`.
- localStorage `mmt.anyTriangle.v1` (settings only); `?tab=1..5` opens a tab for one visit (not saved); test hook
  `window.__ANY__`. No Firebase. Every context is made up.
- Keys: → / ← step, Space start again, Enter new question, 1–5 tabs, ↑ / ↓ (Shift for 10) turn the angle or change
  the gate on a Your turn step, **C** the calculator, **Y** your own, P panel, F full screen.

## The engine (DOM-free)
- Corners by ROLE: L (left end of the base), R (right end), T (top). `a[X]` is the angle at X, `s[X]` the side facing
  it (side a faces angle A). The base LR is `s.T`, LT is `s.R`, RT is `s.L`. Each question gives the roles letters (A,
  B, C or P, Q, R, X, Y, Z, D, E, F, L, M, N, J, K, L; Settings › Letters).
- `solveTri(k)` solves from any three pieces: SSS, SAS, ASA, AAS and SSA (0, 1 or 2 triangles), with a reason when
  nothing fits. `placeTri(t, P, Q, below)` lays the base PQ along the bottom with the third corner above (or below).
- `planSolve` decides the working: the full pair for the sine rule (and the third angle first when the pair or the
  angle facing the side we want is missing), the two sides in letter order for the cosine and area rules (so it reads
  a² + b² − 2ab cos C), and the calculator keys.
- Generators keep every angle ≥ 15°, the longest side under 5 times the shortest, and the rule being practised: tab 1's
  angle questions give the angle facing the LONGER side, so the angle found is acute and the only one (NESA leaves the
  ambiguous case to Trigonometry D); tab 1 keeps the two base angles acute so the height lands inside; obtuse angles in
  tabs 2 and 3 only with Settings › Obtuse angles too (on), and with it off no angle of the triangle is obtuse.

## The five tabs
1. **Sine rule.** The triangle → predict (longer or shorter than the known side?) → drop a height from the top →
   h two ways (b sin A, a sin B; the two right triangles shaded) → the rule (a full statement with the third pair) →
   find a full pair (a card on the board pairs each side with the angle facing it) → [the third angle] → solve (an
   angle: the rule upside down) → the answer and a check (the bigger angle faces the longer side) → Your turn: drag any
   corner; the card shows side ÷ sin(angle) for all three, always equal.
2. **Cosine rule.** Two sides and the angle between: no full pair → predict (shorter, the same or longer than with a
   right angle?) → swing the side round to 90° (Pythagoras) → close or open the angle back (a meter card: a² + b², the
   correction, c²) → why 2ab cos C (a height from the top, b cos C along the base, sin² + cos² = 1; for an obtuse angle,
   the negative cosine) → the rule → calculate → check → Your turn: drag the top corner round. Three sides: predict acute,
   right or obtuse → compare c² with a² + b² → make cos the subject → calculate (a negative cosine is obtuse, and cos⁻¹
   gives it straight away).
   **A swinging step (`swing:true`) is drawn at its own in-between angle** (`angAt(k, e)`, `blend(…, keep)`), so the side
   keeps its length as it turns; the reservations for the cards glide too (`resAt`).
3. **Area rule.** ½ × base × height with the height b sin C (outside, past C, when C is obtuse: the calculator gives the
   same for sin C and sin(180° − C)) → Area = ½ab sin C → predict from four values that are the usual slips (½ab, ab sin
   C, ½ab cos C) → Your turn: drag C, with a graph of the area against C (greatest at 90°).
4. **Which rule?** Eleven contexts in `CTX4` (fire lookouts, a tree across a river, a roof truss, a surveyor across a
   lake, a yacht's two legs on bearings, three towns, a paddock, a sail, a ferry and a lighthouse, a ramp, a kite):
   sketch it → [the angle at the turn, from the back bearing] → what do we know → vote (right-angle trig, sine rule,
   cosine rule, area rule; each wrong vote gets its reason) → why that rule (a card: ask in this order) → use it → the
   answer in words. Settings › Problems can leave out right-angle trig.
5. **Two answers? (Trigonometry D).** The ambiguous case: A, b and a; predict how many triangles → swing a gate of
   length a from C (the arc is swept, the meeting points appear as it passes them) → why (the height h = b sin A: a < h
   none, h < a < b two, a ≥ b one; a card) → sin B → sin⁻¹ gives the acute angle → the isosceles triangle between the
   two meeting points gives 180° minus it → does it fit (A + B < 180°)? → Your turn: drag the gate. Math ERROR when
   sin B would be more than 1. And an angle from the area: the area fixes the height, b swings round to that line twice,
   so C and 180° − C. Settings › Triangles: none, one or two, or always two.

## Shared with the other trig tools
- The board, labels, declutter, working, question card, intro, calculator dock and lens are Which Way's (copied).
  Board text takes ‹…› for italic letters (`tsp`, `txW`, `visLen`).
- Calculator keys put ")" after a function's angle when more follows (sin opens a bracket on the MMT-100AU); √ opens a
  box, so the whole cosine rule goes inside it.
- HIDE hooks (`tip:`, `v:ans`, `v:ansS`, `v:ansA`, `v:ansT`, `v:cRes`, `v:a1`, `v:a2`, `v:cRes2`) for the quizzes.

## Your own
Tab 1 (two angles and a side; two sides and an angle, refusing the ambiguous case with a pointer to tab 5), tab 2 (SAS
or SSS, with the triangle inequality), tab 3 (SAS), tab 4 (any three of six boxes: the tool chooses the rule, or says
why it needs two steps), tab 5 (the sine rule's A, b, a; or two sides and the area, refusing an area too big).

## Checked (17 Dec 2026, Playwright)
- 270 generated questions over every tab, kind and setting: answers re-derived independently, the calculator's value
  matching, one right prediction with no repeats, 3,438 frames drawn (at rest and mid-step) with no NaN, no text off the
  board, the answer never on the board before its step nor in the words before the step that works it out; 90 key
  sequences played on the real MMT-100AU (Ans carried, Math ERROR when no triangle fits).
- Labels at 1366, 1024, 1920, 1280 and 390: 2,005 frames, no overlaps, nothing off the board, nothing under a card.
- 43 interaction checks: tabs and the outcome tag (P-02 on tab 5), Back mid-move, votes and their reactions, a real-mouse
  corner drag (the sine rule holds), the swing snapping to 90°, ↑ / Shift+↓, the swinging side keeping its length, the
  gate cases, eight own questions, settings removing steps, minutes, ▶ Press on the docked calculator, layouts with no
  sideways scroll (and no page scroll on desktop), `?tab=5`.
