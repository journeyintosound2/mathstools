# Trigonometry series: plan for the Stage 5 trigonometry tools (2026-12-17)

Stage 5 Trigonometry A (Core, MA5-TRG-C-01), Trigonometry B (Core, MA5-TRG-C-02), Trigonometry C (Path, MA5-TRG-P-01) and
Trigonometry D (Path, MA5-TRG-P-02). This doc maps the pedagogy and the structure so the tools can be built one at a time,
as the Indices, Equations and Data series were (`claude/indices-series-plan.md`, `claude/equations-series-plan.md`,
`claude/data-series-plan.md`).
**Progress (17 Dec 2026):** Phase 1 BUILT: Tool 1 Same Angle, Same Shape (notes in
`claude/same-angle-same-shape-design.md`; repo `docs/features/2026-12-17-same-angle-same-shape.md`) and the calculator's °′″
key, `?embed=1` and `window.MMTCalc` (`claude/scientific-calculator-design.md`). Next: Phase 2, the Trigonometry A family.
The Unit Circle tool and its lesson plan, flip cards and worksheet creator already exist for Trigonometry D (built 18–19
Nov 2026, notes in `claude/unit-circle.md`); its student quiz is the one row still greyed.
**Jeff's answers (17 Dec 2026):** go with the recommendations: Trigonometry B gets two tools; Trigonometry D gets a new
tool (One Ratio, Two Angles) beside the Unit Circle tool; the Stage 4 Pythagoras tool is built as Phase 11; SOH CAH TOA
and All Stations To Central stay settings, off by default; build order A → B → C → D. Use the MMT-100AU calculator in the
tools (docked beside the board, keys played on it).
Whiteboard: "Trigonometry series: six teaching tools" (https://claude.ai/artifact/QspNBo6PLEb3KQZtvo72wh).

## The content (NESA wording; focus areas from `resources/contentStatements.js`, dot points read from the NESA pages)
The NESA web pages hide some words behind "Loading" placeholders, so the dot points below are summarised and the hidden
words are marked. **Check those against the syllabus PDF before a tool's design is fixed.**
- **MA5-TRG-C-01 Trigonometry A** ("applies trigonometric ratios to solve right-angled triangle problems"):
  - *Demonstrate and explain the constancy of trigonometric ratios for a given angle in right-angled triangles:* identify
    and label the hypotenuse, opposite and adjacent sides for a given angle, in any orientation · define sine, cosine and
    tangent and use the notation · verify that the ratios are constant for a given angle, using similar right-angled
    triangles · find approximations of the ratios for a given angle · find an angle from one of its ratios using digital
    tools.
  - *Apply trigonometry to solve right-angled triangle problems:* find unknown sides (the angle may be in degrees and
    minutes) · find unknown angles, including in degrees and minutes · solve practical problems.
- **MA5-TRG-C-02 Trigonometry B** ("applies trigonometry to solve problems, including bearings and angles of elevation
  and depression"):
  - *Solve right-angled triangle problems involving angles of elevation and depression:* identify and describe them (two
    words hidden; almost certainly "angles of elevation and depression") · solve practical problems.
  - *Solve right-angled triangle problems involving bearings:* identify and interpret them (two words hidden; the next dot
    point names true bearings and compass bearings) · explain the difference between true and compass bearings and convert
    between them · solve practical problems.
  - The page does not mention degrees and minutes, three-figure notation or any equipment.
- **MA5-TRG-P-01 Trigonometry C (Path; Stn, Adv)** ("applies Pythagoras' theorem and trigonometry to solve 3-dimensional
  problems and applies the sine, cosine and area rules to solve 2-dimensional problems, including bearings"):
  - *Solve 3-dimensional problems involving right-angled triangles:* Pythagoras' theorem for edges and diagonals of prisms
    and other solids (words hidden) · trigonometry in right-angled triangles in 3D, including angles of elevation and
    depression and bearings.
  - *Apply the sine, cosine and area rules to any triangle and solve related problems:* verify the sine rule with graphing
    software · the sine rule for an unknown side · the sine rule for an unknown angle (**ambiguous case excluded**) · verify
    the cosine rule · the cosine rule for an unknown side · rearrange it to find an unknown angle · verify the area rule ·
    the area rule for the area of a triangle · choose the right rule for problems with non-right-angled triangles.
- **MA5-TRG-P-02 Trigonometry D (Path; Adv)** ("establishes and applies the properties of trigonometric functions and
  finds solutions to trigonometric equations"):
  - *Use the unit circle to define trigonometric functions and represent them graphically:* define the ratios from the
    unit circle (words hidden) · use graphing applications for sin, cos and tan for at least 0° ≤ x ≤ 360° · graphs for
    angles of any magnitude, including negative angles (a word hidden) · the obtuse-angle relationships for 180° − A,
    0° ≤ A ≤ 90° · m = tan θ for the angle of inclination of a line.
  - *Solve trigonometric equations using exact values and the relationships between supplementary and complementary
    angles:* derive and apply the exact ratios for 30°, 45° and 60° · verify and use sin A = cos(90° − A) and
    cos A = sin(90° − A) · find the possible angles for a given ratio (words hidden) · **the sine rule and the area rule to
    find angles, including the ambiguous case.**
  - No domain is stated for the equations; the graphs dot point says at least 0° ≤ x ≤ 360°. Radians are not mentioned.

## Already on the site
- **Whole-topic quizzes and worksheet creators** for Trigonometry A, B, C and D (Revision Generator banks, 14, 12, 9 and 13
  question types). They stay as the whole-topic bands.
- **Trigonometry D: the Unit Circle tool** (`interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/`): a
  1-unit stick on the plane, quadrant 1 then the whole circle to 1080°, side labels (letters, numbers, names, trig names),
  sin/cos/tan graphs drawn up to the stick, related angles and exact values as settings, and 11 applications (Ferris
  wheel, tide, spring, mains, sunrise, pendulum, Moon, lighthouse, gradient m = tan θ, camera, shadow). Also its ELPSA
  lesson plan, the related-angle flip cards and the Unit Circle worksheet creator (sections A–J, circles to draw on).
  **Missing:** its student quiz; deriving the exact values from the two special triangles; solving equations on the
  circle (one ratio, two angles); negative angles (it holds at 0°); the sine rule's ambiguous case.
- **Nothing at all for Trigonometry A, B or C beyond the whole-topic bands.** Stage 4 Pythagoras (MA4-PYT-C-01) and
  Stage 5 similar figures (MA5-GEO-C-01) also have only whole-topic bands.
- **The shared scientific calculator** (`calculator/index.html`) has sin, cos, tan, their inverses and a DEG/RAD switch,
  and (since 17 Dec 2026, Phase 1) a °′″ key, `?embed=1` and `window.MMTCalc.play` so the tools can dock it and press keys.

## Conventions NESA leaves open (decided here, to match the platform)
- **Degrees, always.** Radians are not Stage 5 (the Unit Circle tool keeps them as a setting, off). Every tool and quiz
  works in DEG, and a quiz answer that matches the radian-mode value gets a free nudge: "Is your calculator in degrees?".
- **Rounding at the end only.** The calculator's full value is carried (Ans). An answer that matches rounding an
  intermediate value gets a free nudge, as the data quizzes nudge the other quartile method.
- **Degrees and minutes.** Angles found to the nearest minute when the question asks for minutes (38.68° = 38° 41′,
  0.68 × 60 = 40.8 ≈ 41), otherwise to the nearest degree; sides to the decimal places the question names. The shared
  calculator gains a °′″ key and a degrees-minutes display (Phase 1).
- **No mnemonics on screen by default.** SOH CAH TOA and "All Stations To Central" are settings, off, in line with the
  "no acronym" decision in Order of Operations. The tools teach the meaning instead: which two sides, and the 1-triangle.
  (A reading taken here; Jeff can turn either on by default.)
- **Bearings.** True bearings clockwise from north, written with three digits (060°, the usual NSW school convention);
  compass bearings from north or south towards east or west (N35°E, S20°W). A bearing typed as 60 is a free nudge.
- **Elevation and depression are measured from the horizontal**, and the two are equal (alternate angles between the two
  horizontals).
- **Obtuse angles.** Trigonometry C: the sine rule finds acute angles only (NESA excludes the ambiguous case); the cosine
  and area rules may use an obtuse angle from Medium, because the calculator handles it directly. The sine rule for an
  obtuse angle and the ambiguous case are Trigonometry D. (A reading taken here.)
- **Exact values** stored as s·√m/d (the Unit Circle worksheet's form); 1/√2 and √2/2 are both accepted, shown as the
  setting says (1/√2 by default, as the flip cards).

## The spine (one idea every tool serves)
**The angle fixes the shape.** Every right triangle with the same angle is the same shape, so its sides are always in the
same ratios. A trigonometric ratio is a side of **the 1-triangle**: with hypotenuse 1, the opposite side is sin θ and the
adjacent side is cos θ; with adjacent side 1, the opposite is tan θ. Every right triangle is the 1-triangle scaled; every
other triangle can be cut into two right triangles; and the 1-triangle's corner, turned past 90°, traces the unit circle.
So Trigonometry A builds Trigonometry D from the first lesson: the Unit Circle tool's stick IS the 1-triangle's hypotenuse.

Four questions, one per outcome:
1. **How does the angle fix the sides?** (A)
2. **Where is the right triangle in the world?** (B: look up, look down, which way)
3. **What if it isn't a flat right triangle?** (C: find it inside a solid, or cut any triangle into two)
4. **What if the angle goes past 90°?** (D)

**Named steps in every tool:**
- **Sketch it first.** The diagram from the words, with the angle and the right angle in their places. This is the main
  difficulty in B and C, so the tools draw the diagram clause by clause and the quizzes ask for it at Sweet and Mild.
- **Estimate first.** Before the calculator: everything is drawn to scale, so "about half the hypotenuse" or "about 40°"
  is always possible. It catches a calculator left in radians.
- **Check it.** The hypotenuse is the longest side; the largest angle faces the longest side; the angles add to 180°; the
  answer fits the picture; the calculator is in degrees.

**Same words everywhere:** "the hypotenuse faces the right angle", "opposite and adjacent depend on which angle we use",
"the ratio of two sides", "scale factor", "the 1-triangle", "sin θ is the opposite side when the hypotenuse is 1", "sin⁻¹
undoes sin", "from the horizontal", "clockwise from north", "back bearing", "lift the triangle out", "drop a height",
"related angle", "one ratio, two angles".

**Colours by role (copied from the Unit Circle tool, so the series reads as one):** adjacent side, cos and x blue
(#2563eb); opposite side, sin and y orange (#ea580c); tan green (#16a34a); hypotenuse ink; the angle θ purple; the side or
angle being found pink until it is found; north lines navy; the horizontal (eye level) grey dashed.

## Recommendation: six tools (five new, plus the Unit Circle tool)

| # | Tool | Picture | Tabs | Outcomes |
|---|---|---|---|---|
| 1 | **Same Angle, Same Shape: The Trigonometric Ratios** | A right triangle to scale; drag its size and its angle; a live table of sides and ratios; the 1-triangle | Same shape · Name the sides · The 1-triangle · Find a side · Find an angle | MA5-TRG-C-01 (both); tab 1 also MA5-GEO-C-01 (similar triangles) |
| 2 | **Look Up, Look Down: Angles of Elevation and Depression** | A side-on scene: an eye, the horizontal, the line of sight | From the horizontal · Find the triangle · Two sightings | MA5-TRG-C-02 elevation-depression |
| 3 | **Which Way? Bearings** | A plan view with a north line at every point and a compass rose | True and compass · Turn around · Draw it from the words · Solve it | MA5-TRG-C-02 bearings |
| 4 | **Inside the Box: Trigonometry in 3D** | A solid you can turn; the right triangle inside lifts out and lies flat | Find the triangle · Two steps · Angles in 3D · Towers and bearings | MA5-TRG-P-01 three-dimensional |
| 5 | **Any Triangle: Sine, Cosine and Area Rules** | A triangle with draggable corners, a dropped height and a live table of a/sin A, b/sin B, c/sin C | Sine rule · Cosine rule · Area rule · Which rule? · Two answers? (Trig D) | MA5-TRG-P-01 sine-cosine-area; tab 5 MA5-TRG-P-02 |
| UC | **The Unit Circle and the Trigonometric Ratios** (built) | The stick on the plane, the graphs, 11 applications | (steps and applications) | MA5-TRG-P-02 unit-circle |
| 6 | **One Ratio, Two Angles: Exact Values and Trigonometric Equations** | The unit circle beside the graph; the line y = k cuts both | Special triangles · Partner angles · Exact values anywhere · Solve it | MA5-TRG-P-02 trig-equations (and unit-circle) |

**Why six and not four (one per outcome):** each outcome has two pictures that don't share a board. B's side view (an
eye looking up) and plan view (a map with north lines) are different drawings with different misconceptions; C's 3D solid
and its any-triangle rules are different again; D's unit circle tells the story of the functions, and solving equations
needs the circle and the graph side by side with lines cutting them. Trigonometry A has one picture (the right triangle),
so it gets one tool with five tabs.

## Tool 1 · Same Angle, Same Shape: The Trigonometric Ratios (MA5-TRG-C-01) — BUILT 17 Dec 2026
As built (details in `claude/same-angle-same-shape-design.md`): the five tabs below, each a step story with Back that plays
every move in reverse; the 1-triangle scaled up into ours drives Find a side (a two-row ratio table in the working); Find
an angle shrinks the triangle until the bottom side is 1 and turns a 1-triangle until its ratio matches; the MMT-100AU is
docked beside the board and every keys line can be pressed on it. What follows is the plan as written.
**The board:** a right triangle drawn to scale on a faint grid, right-angle mark, θ as a purple arc. Two handles: the top
corner turns the angle (0° to 90°), the far corner scales the triangle. A side table: the three sides measured live, and
the three ratios. A settings layer can nest three copies at the same angle (the classic similar-triangles picture).

1. **Same shape.** Predict first: "If the triangle doubles, what happens to opposite ÷ hypotenuse?" Drag the size: every
   side changes, every ratio stays (the copies are similar; scale factor shown). Change the angle: the ratios change. The
   handover: each angle has its own three ratios, so we can name them.
2. **Name the sides.** Click the hypotenuse (it faces the right angle), then the opposite and adjacent sides for the
   marked angle. The triangle turns and flips (eight orientations). Mark the other acute angle: opposite and adjacent
   swap, the hypotenuse does not. Write the ratios with side names, then with the triangle's own letters.
3. **The 1-triangle.** Shrink the triangle until the hypotenuse is 1: a ruler reads the opposite side as 0.643, which is
   sin 40°, and the adjacent as cos 40°. Stretch until the adjacent side is 1: the opposite reads tan 40°. The calculator
   gives the same numbers (approximations to 4 decimal places). Sweep θ from 0° to 90° and watch sin rise, cos fall and tan
   run away. A link: "the same stick, turned past 90°" opens the Unit Circle tool.
4. **Find a side.** Our triangle is the 1-triangle scaled. A two-row ratio table (the 1-triangle; ours; × the scale
   factor), so hypotenuse 1 ↔ 12 and opposite sin 40° ↔ ?: the unknown is 12 × sin 40°. When the hypotenuse is the unknown,
   the scale factor is 8 ÷ sin 40°, and that is the hypotenuse. Then the equation form beside the table
   (sin 40° = x/12, so x = 12 sin 40°; sin 40° = 8/x, so x = 8 ÷ sin 40°), and the table fades. Estimate first from the
   drawing; check with Pythagoras ("Pythagoras then a ratio" is in the bank).
5. **Find an angle.** Two known sides give a ratio; turn the angle until the triangle's ratio matches it (predict), then
   sin⁻¹ "undoes sin". Degrees and minutes: 38.68° is 38° and 0.68 of a degree, × 60 = 41′. Practical contexts (ladder,
   ramp, roof pitch, kite string, slide, a tree's shadow) are a skin across tabs 4 and 5, with Sketch it first.

## Tool 2 · Look Up, Look Down: Angles of Elevation and Depression (MA5-TRG-C-02)
**The board:** a side-on scene with a person (eye height marked), a grey dashed horizontal at eye level, and a line of
sight to a target (tree, tower, cliff, boat, kite, drone). The target drags.

1. **From the horizontal.** Move the target above eye level: the angle of elevation; below: the angle of depression,
   always measured from the horizontal (the wrong angle, from the vertical, is drawn in red when asked). Swap who is
   looking: the person on the cliff looks down at the boat, the boat looks up at the cliff, and the two angles are equal
   (alternate angles between the two horizontals).
2. **Find the triangle.** The right triangle is lifted out of the scene and laid flat, with the angle in its corner (a
   depression angle moves to the elevation corner by alternate angles), then solved with Tool 1's methods. The eye height
   is added back at the end, the commonest slip.
3. **Two sightings.** Walk towards a tower and take two angles of elevation; or two boats seen from one cliff. Two right
   triangles share a side; solve one, carry the shared side to the other. A note on using a clinometer in the playground.

## Tool 3 · Which Way? Bearings (MA5-TRG-C-02)
**The board:** a plan view (a made-up coastline, bushland or park) with a navy north line at every point and a compass
rose. A pointer turns.

1. **True and compass.** Turn the pointer: the true bearing (three digits, clockwise from north) and the compass bearing
   (N35°E) both read; convert both ways; 090° is east, 180° south.
2. **Turn around.** The back bearing: from B back to A is the bearing ± 180°, drawn with north lines at both points
   (the angle from south at B equals the angle from north at A: alternate angles). In compass form the letters swap:
   N35°E becomes S35°W.
3. **Draw it from the words.** A sentence plays clause by clause: "A ferry leaves the wharf and travels 12 km on a bearing
   of 060°, then 5 km on 150°." Each clause draws its north line, its angle and its leg; the right angle between the legs
   appears; the right triangle is highlighted. Students can step a clause at a time.
4. **Solve it.** How far east and how far north (a leg split into its two parts); the distance back to the start; the
   bearing back to the start. Contexts: a bushwalk, orienteering, a ferry, a search and rescue drone. All made up.

## Tool 4 · Inside the Box: Trigonometry in 3D (MA5-TRG-P-01)
**The board:** a solid drawn in 3D (SVG; drag to turn it; hidden edges dashed): a rectangular prism (a box, a room), a
square pyramid, a triangular prism (a tent), and a tower on flat ground with observers.

1. **Find the triangle.** Click three corners: if they make a right triangle it glows, then lifts out of the solid and
   lies flat with its labels (the move every 3D problem needs). Some right angles don't look right in the drawing; turning
   the solid shows they are.
2. **Two steps.** Pythagoras twice: the face diagonal, then the space diagonal (√(a² + b² + c²)); a pyramid's slant height
   and its height.
3. **Angles in 3D.** The angle between the space diagonal and the base; between a slant edge and the base; between a
   sloping face and the base.
4. **Towers and bearings.** A tower seen from two points on level ground, the bearing to each and the angle of elevation
   from each: right triangles in 3D with elevation, depression and bearings, as NESA asks.

## Tool 5 · Any Triangle: Sine, Cosine and Area Rules (MA5-TRG-P-01; tab 5 MA5-TRG-P-02)
**The board:** a triangle ABC with draggable corners on a faint grid, labelled the standard way (side a faces angle A),
live readouts, and a live table of a/sin A, b/sin B, c/sin C. The board is NESA's "verify with graphing software".

1. **Sine rule.** Drop a height h from C: h = b sin A and h = a sin B, so a/sin A = b/sin B (the proof is the picture).
   Drag the corners: the three ratios stay equal. Find a side; find an acute angle.
2. **Cosine rule.** Start at a right angle: c² = a² + b², Pythagoras. Close C: c shrinks below Pythagoras; open it past
   90°: c grows beyond it. The correction is 2ab cos C, shown shrinking, vanishing and changing sign. Find a side from two
   sides and the angle between them; rearrange for an angle from three sides.
3. **Area rule.** Area = ½ × base × height, the height is b sin C, so Area = ½ab sin C. Drag C: the area is greatest at
   90°. Two sides and the angle between them.
4. **Which rule?** Three pieces of a triangle are marked; choose: right-angled (Tool 1), an angle and its opposite side
   known (sine rule), two sides and the angle between them (cosine rule, or the area rule), three sides (cosine rule for an
   angle). Mixed problems, including bearings with a turn that is not a right angle (links to Tool 3).
5. **Two answers? (Trigonometry D)** The ambiguous case: given a, b and acute A with a < b, swing side a from C like a
   gate: it meets the base in two places, one, or none. sin B = k gives B or 180° − B, and both may fit. Labelled Path
   (Adv); links to Tool 6's "one ratio, two angles".

## The Unit Circle tool (built) and what Trigonometry D still needs
| Trigonometry D dot point | Where it lives |
|---|---|
| Define the ratios from the unit circle; graphs for 0°–360° and beyond | Unit Circle tool (built) |
| Negative angles | Unit Circle tool: a small upgrade, let the stick turn clockwise below 0° (Phase 9) |
| Obtuse-angle relationships for 180° − A | Unit Circle tool's related angle (built); Tool 6 tab 2 names them |
| m = tan θ | Unit Circle tool, the gradient application (built) |
| Derive the exact values for 30°, 45°, 60° | **Tool 6 tab 1** (new) |
| sin A = cos(90° − A) and cos A = sin(90° − A) | **Tool 6 tab 2** (new); flip cards (built) |
| Find the possible angles for a given ratio; solve equations | **Tool 6 tab 4** (new); worksheet section F (built) |
| The sine rule and area rule for angles, including the ambiguous case | **Tool 5 tab 5** (new) |

## Tool 6 · One Ratio, Two Angles: Exact Values and Trigonometric Equations (MA5-TRG-P-02)
**The board:** the unit circle (its drawing core copied from the Unit Circle tool) beside a graph of y = sin x, cos x or
tan x for 0° to 360°.

1. **Special triangles.** Half a square (1, 1 and √2 by Pythagoras: 45°) and half an equilateral triangle of side 2 (1, √3
   and 2: 30° and 60°). Every exact ratio is read off them; each triangle is scaled to hypotenuse 1 and dropped into the
   circle, so its corner sits at (√3/2, 1/2) and the others. 0° and 90° come from the axes.
2. **Partner angles.** Complementary: the 30°-60° triangle seen from its other corner, so the opposite side of one is the
   adjacent side of the other: sin A = cos(90° − A). Supplementary: the triangle reflected in the y-axis, so
   sin(180° − A) = sin A, cos(180° − A) = −cos A, tan(180° − A) = −tan A.
3. **Exact values anywhere.** Any multiple of 30° or 45° from 0° to 360°: the related angle and the sign from the quadrant,
   answered exactly.
4. **Solve it.** sin θ = k: the horizontal line y = k cuts the circle twice (once at ±1, never beyond), at the related
   angle and 180° minus it (or in quadrants 3 and 4 when k < 0); the same line cuts the sine curve at the same two angles.
   cos θ = k is a vertical line (θ and 360° − θ); tan θ = k is a line through the origin with gradient k (θ and θ + 180°).
   Exact answers and calculator answers; Spicy adds one step first (2 sin θ = 1, √2 cos θ + 1 = 0).

## The families (after each outcome's tools)
The usual pattern: the tool's engine cut into the quiz; one question and one answer per card; the model beside the
question at Sweet and Mild, on request at Medium, none at Spicy; the first check scores; types[] in the object shape; the
calculator in the top bar; worksheets drawn in mm, fading by level, with the working in the key.

| Outcome | Quizzes | Worksheet creators |
|---|---|---|
| A | Name the Sides and Ratios · Find a Side · Find an Angle · Mixed | one: Right-Angled Trigonometry |
| B | Elevation and Depression · Bearings · Mixed | two, one per tool (compass roses to draw on in Bearings), plus a short clinometer lesson plan with a printable clinometer |
| C | Trigonometry in 3D · Sine and Cosine Rules · Area Rule and Which Rule? · Mixed | two, one per tool (solids drawn in mm) |
| D | The Unit Circle and Graphs · Exact Values · Trigonometric Equations · Mixed (the Unit Circle tool's quiz row goes live) | extend the existing Unit Circle worksheet creator: special triangles, partner angles, two answers in a triangle |

**New answer inputs:**
- **Label the sides:** click a side and tag it H, O or A, in any orientation.
- **Mark the angle:** click the corner (or the space) where the angle of elevation or depression goes.
- **Degrees and minutes:** two boxes (° and ′); a decimal-degree answer where minutes were asked is a free nudge.
- **Set a bearing:** drag a pointer on a compass rose (snaps to 1°), or type three digits.
- **Find the triangle in 3D:** click three corners.
- **Choose the rule:** four buttons, with the reason shown after marking.
- **Click every solution:** click the points on the unit circle (or the graph) where sin θ = k; marked when the set is
  complete.
- **Exact values:** the Surds family's box with the √ key.
- **Named slips:** the wrong ratio (cos for sin), the ratio upside down (x = sin 40° ÷ 12), the angle from the vertical,
  a bearing measured anticlockwise or from east, the eye height left off, the sine rule's second angle forgotten.

## Engineering notes
- **One right-triangle engine**, DOM-free, written in Tool 1's MATHS section and copied into Tools 2–5 (as the data engine
  was): solve from any two pieces, similar copies, eight orientations, degrees-minutes (`toDMS`, `fromDMS`, round to the
  minute), generators with constraints (angles 15°–75°, sides to 1 decimal place, the unknown on top or underneath) and
  the made-up contexts (`CTX`).
- **Bearings helpers** in Tool 3: true ↔ compass, back bearing, a leg → (east, north), two points → distance and bearing.
- **A small 3D drawer** in Tool 4: oblique and drag-to-turn views in SVG, hidden edges by face direction (convex solids),
  corner picking.
- **An any-triangle engine** in Tool 5: solve SSS, SAS, ASA, AAS and SSA (returning 0, 1 or 2 triangles), area;
  generators that guarantee a valid triangle and the rule being practised, with no near-flat triangles.
- **Tool 6 copies the Unit Circle tool's circle and exact-value code**, not its applications. The Unit Circle tool is a
  single built file (not on the tool-shell `src/`), so its Phase 9 upgrade (negative angles) edits it directly and re-runs
  its own checks.
- **The shared calculator** gains a °′″ key and a degrees-minutes display (Phase 1); record it in
  `claude/scientific-calculator-design.md`.
- The usual HIDE hooks so the quizzes can mask the answer.
- All contexts are made up and Australian; real places only as unnamed landscapes, never businesses.

## Links
- A new series in `MMT_SERIES`: "Trigonometry" (Tools 1, 2, 3, 4, 5, the Unit Circle tool, Tool 6).
- Related tools: Tool 1 ↔ the Unit Circle tool (the stick); Tools 2 and 3 ↔ Angle Relationships on Parallel Lines
  (alternate and co-interior angles); Tool 5 ↔ Tool 3 (bearings with any triangle) and Tool 6; Tool 6 ↔ the Surds tool
  (exact values) and the Unit Circle tool.
- Cross-listings: Tool 1's Same shape tab under MA5-GEO-C-01; Tool 5's Two answers? tab under MA5-TRG-P-02.

## Phases (recommended: by outcome, families after each outcome's tools)
1. **Tool 1 · Same Angle, Same Shape**, building the right-triangle engine; the calculator's °′″ key. **BUILT 17 Dec 2026.**
2. **Trigonometry A family:** four quizzes and one worksheet creator.
3. **Tool 2 · Look Up, Look Down.**
4. **Tool 3 · Which Way? Bearings.**
5. **Trigonometry B family:** three quizzes, two worksheet creators and the clinometer lesson plan.
6. **Tool 4 · Inside the Box.**
7. **Tool 5 · Any Triangle** (including its Trigonometry D tab).
8. **Trigonometry C family:** four quizzes and two worksheet creators.
9. **Tool 6 · One Ratio, Two Angles**, and the Unit Circle tool's negative angles and links.
10. **Trigonometry D family:** four quizzes (the Unit Circle tool's quiz row goes live) and the extended worksheet creator.
11. **Squares on the Sides** (Stage 4 Pythagoras, MA4-PYT-C-01, cross-listed for Trigonometry C's 3D work). Agreed 17 Dec.

Why A first, though D is the one already started: the right-triangle engine is built once in Tool 1 and every later tool
copies it, and A is taught first (Year 9). D's quizzes come last so its Mixed quiz spans both D tools.

## Teaching order
NSW DoE's sample units put Trigonometry A in Year 9 ("Working with triangles"), Trigonometry B and C in Year 10
("Surveying", with similar figures), and Trigonometry D in a Year 10 elective ("The unit circle", with surds).
- **Year 9:** Tool 1 (tab 1 alongside similar figures).
- **Year 10:** Tool 2 → Tool 3; Path: Tool 4 → Tool 5.
- **Year 10 Path (Adv) elective:** the Unit Circle tool → Tool 6 → Tool 5's Two answers? tab.

## Risks and decisions
- **The calculator is the commonest failure** (radians, rounding early, degrees and minutes). Free nudges for each, and
  every tool says "Estimate first".
- **Diagrams from words are the hard part of B and C.** Tool 3 draws clause by clause; the quizzes ask for the diagram
  (multiple choice of four diagrams) at Sweet and Mild before any calculation.
- **3D on a flat screen.** The solid turns, and the triangle always lifts out flat before anything is solved.
- **Obtuse angles and the ambiguous case cross outcomes.** Handled by the readings above and Tool 5's labelled tab.
- **Mnemonics.** Off by default, available as settings, so a faculty that teaches them can switch them on.
- **The Unit Circle tool is a large single file.** Phase 9 keeps its changes small.
- **Size.** Five new tools, fifteen quizzes and five new worksheet creators: larger than the Data series, so it is phased.

## Open questions (for Jeff): ANSWERED 17 Dec 2026, all three as recommended
1. Trigonometry B: two tools (Look Up, Look Down; Which Way?), or one tool with a side-view / map-view switch?
   Recommended: two.
2. Trigonometry D: a new tool (One Ratio, Two Angles) beside the Unit Circle tool, or new tabs on the Unit Circle tool?
   Recommended: a new tool (the Unit Circle tool is a story with 11 applications; equations need the circle and the graph
   side by side).
3. A Stage 4 Pythagoras tool ("Squares on the Sides", MA4-PYT-C-01, cross-listed for Trigonometry C's 3D work) as an
   extra phase? Recommended: yes, as an optional Phase 11 (or first, if Year 8 needs it sooner).
