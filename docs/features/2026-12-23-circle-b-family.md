# Tangents and Secants — four student quizzes and a worksheet creator (2026-12-23)

Phase 6 of the Circle Geometry series, for its third and fourth teaching tools (*Just Touching: Tangents to a Circle* and *Same
Product: Chords, Secants and Tangents*). Filed under **MA5-CIR-P-01** (Path), content statements `tangent-secant`, "Prove and apply
tangent and secant properties", and `angle-chord` for the pages with chords. NESA's dot points do not name the individual theorems, so don't say that
they do. Project docs: `claude/circle-b-quiz-worksheet.md`, `claude/circle-geometry-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. In *Products of Lengths*, students **choose the equation before they type the length, at Sweet and Mild**, and it is marked
   separately. From Medium they write the equation themselves (only the length and its reason are marked).
2. **Quadratic equations at Spicy only.** Medium has linear equations.
3. Carried over from the first family: a reason at every level (two choices at Sweet, three at Mild, four from Medium), marked
   apart from the value; fill-the-gap proofs in the worksheet; full proofs wait for Phase 8; compass construction allows 2 mm.

## Where it lives

| File | What it is |
|---|---|
| `tools/circle-b-quiz/build.py` | Builds the four quizzes, the worksheet's bank AND the worksheet's page source |
| `tools/circle-b-quiz/parts/` | `m_tan` Tangents, `m_seg` The Alternate Segment, `m_prod` Products of Lengths, plus this family's reasons, papers and words |
| `tools/circle-b-quiz/ws/` | The worksheet's 17 sections, `page.py` (writes the page source), `paper.css` |
| **Shared with Chords and Angles in Circles** | `tools/circle-a-quiz/{lib.py, extra.css, shell.html}`, `parts/c*.js` (card, marking, model panel, certificate), `ws/{common,draw}.js` |
| `online-quizzes/stage-5/measurement-space/tangents-and-secants/` | Built: `tangents`, `the-alternate-segment`, `products-of-lengths`, `tangents-and-secants-mixed` + `cbq/` |
| `worksheet-creators/stage-5/measurement-space/tangents-and-secants.html` | Built: the worksheet creator |

**A change to a shared part means running BOTH families' build.py**, then, from the repo root:
`python3 tools/worksheet-frame/rebuild.py . chords-and-angles-in-circles` and `… . tangents-and-secants`. Nothing is copied by hand from the
teaching tools: build.py cuts both engines out of `tools/tool-shell/src/{just-touching,same-product}.html` (`ENG.jt`, `ENG.spr`); each
page loads only the engines it needs. Registry ids `circles-<page>-quiz`, saved names `circles-<page>-student-quiz`, masteryTopic `circles-<page>`.
Test hooks `window.__CAQ__`, `window.__WS__`.

## The quizzes

Ten questions a level; as in the first family, the ladder is what students have to notice.

- **Tangents**: how many tangents; tangent and radius; the two tangents from a point, and the triangle, the kite and the bisector they
  make; a triangle round a circle; then two circles that cross or touch (Medium) and a tangent to two circles (Spicy).
- **The Alternate Segment**: click the segment, then which angle; can we use the fact here; one and two steps; the obtuse angle, the
  centre, a diameter, a parallel chord, a cyclic quadrilateral; a chord to draw in at Spicy.
- **Products of Lengths**: chords that cross, two secants, a tangent and a secant. The part inside the circle, a chord cut in half, the
  radius, two products in one question, x.
- **Mixed**: the three in turn.

**Three marks, never added together.** The score out of ten is the values. `reasons:n/t` is the reasons and `equations:n/t` the equations, each
with its own `cr-*` types. The wrong equations are real mistakes: outside part × inside part, the parts paired across the chords,
sums in place of products. If a length is wrong because the equation was, the feedback says so ("You solved it correctly, so start
again from the equation").

**A question is never set where a common mistake gives the right answer** (for example a tangent angle of 60°, where "twice the
angle" and "the angle" agree). The test looks for it.

## The worksheet creator

Seventeen sections in the order of the two tools' tabs; buttons tick the sections for one lesson. A angles with two tangents · B tangent
lengths · C which segment? · D the alternate segment · E circles that cross (off) · F circles that touch (off) · G measure it: the same
product (off) · H which equation? · I chords that cross · J two secants · K a tangent and a secant · L with x (Medium and Spicy) · **M
fill-the-gap proofs** (seven: equal tangents, alternate segment, common chord, touching circles, crossing chords, two secants, tangent and
secant) · N always, sometimes or never (off) · O spot the mistake · P construct the tangents (off) · Q fluency (off).

A value, then its reason, one step at a time. Products add a line for the equation: circle it at Sweet and Mild, write it from Medium. Each of
the seven proofs comes up once before any repeats. The key writes every step with its reason.

## Changed along the way

- **Both teaching tools**, a small fix each: in *Just Touching* the size of an obtuse angle no longer sits on the chord; in *Same Product* the
  names C, D and T keep clear of each other when a tangent and a secant are close.
- **Chords and Angles in Circles** was rebuilt on the shared parts. Its questions and layout haven't changed; square roots in its worked
  answers no longer overlap the line above.
- **Results (`portal/shared/quizInsights.js`)**: `equations:n/t` reads as "Equations right first time", next to the reasons.

## Checked (Playwright)

- Quizzes: 3,000 generated questions re-measured from their figures (lengths, angles, products, right angles, one true equation among the
  choices), 0 wrong; every page × level played right, wrong, with the wrong reason and with the wrong equation (1,497 checks, 0 fails); no
  answer on screen before checking; payload keys only as listed, no typed answer; five sizes from 1920 × 1080 to 390 wide, no sideways scroll.
- Worksheet: 189 papers (9,245 questions, every level set × spacing × answer space): nothing past a page or card, the key mirrors the
  paper, no answers on student pages, 5,491 printed equations true, PDF pages = preview, 390 wide.
- The first family again after the shared changes: 1,099 play checks and 63 papers, 0 fails.

**Not perfect**: a long worked answer scrolls inside the quiz card on a small laptop, and on a 1024 or 1280 wide screen the Mild equation
questions scroll a little (20 to 60 px) before checking as well. English only.
