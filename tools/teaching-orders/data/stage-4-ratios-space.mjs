export default [
{ code: 'MA4-RAT-C-01', back: true, slug: 'ratios-and-rates', name: 'ratios and rates', lessons: '12 to 14', after: ['MA4-FRC-C-01'], next: ['MA5-GEO-C-01', 'MA5-FIN-C-01', 'MA5-RAT-P-01'],
  idea: 'A ratio or a rate is a multiplication that stays the same while the amounts change. If the amounts can share a box, stack them: a ratio. If they can’t, line them up: a rate.',
  groups: [
    { t: 'The same mix', ids: ['simplify-ratios'], steps: [
      ['How many more, or how many times as many?', 'how-many-times-as-much 1*', '', 'stacked-bar-ratio A,B', '2 more both times, but not the same.'],
      ['Is it still the same mix?', 'how-many-times-as-much 2*', 'comparing-and-simplifying-ratios', 'stacked-bar-ratio C,D,F', 'Every box was cut the same way.'],
      ['What part of the whole is blue?', 'how-many-times-as-much 3* 4', '', 'stacked-bar-ratio E', '2 out of 5, not 2 out of 3.'] ] },
    { t: 'What is one box worth?', ids: ['ratio-problems'], steps: [
      ['Where does the $60 go?', 'ratios-rates/stacked-bar-ratio 1* 2*', '', 'stacked-bar-ratio G,H', '5 boxes share it, so $12 each.'],
      ['We don’t know the total. Now what?', 'ratios-rates/stacked-bar-ratio 3* 4', 'ratios-rates/stacked-bar-ratio', 'stacked-bar-ratio I,J,K,L', 'The gap is 3 boxes.'],
      ['1 : 25 000. How many boxes is that?', 'ratios-rates/stacked-bar-ratio 5; unit-conversion-number-line', '', 'stacked-bar-ratio M', 'Too many to draw. Use a line.'] ] },
    { t: 'What goes with 1?', ids: ['simplify-rates'], steps: [
      ['Can you stack them?', 'can-you-stack-them 1*', '', 'rates-and-distance-time-graphs A', 'You can’t add kilometres to hours.'],
      ['What goes with 1?', 'can-you-stack-them 2* 3* 4', 'rates-and-their-units', 'rates-and-distance-time-graphs B,C,D,F', '80 km for every 1 hour.'] ] },
    { t: 'Rates at work', ids: ['rate-problems'], steps: [
      ['Which is the better buy?', 'is-it-worth-it 1* 2*', '', 'rates-and-distance-time-graphs G,H', 'Make them the same size first.'],
      ['Does doubling work?', 'is-it-worth-it 3 4*', 'best-buys-speed-and-other-rates', 'rates-and-distance-time-graphs I,J', 'Not if you pay $5 to get in.'] ] },
    { t: 'Rates you can see', ids: ['distance-time'], steps: [
      ['What did they do?', 'walk-the-graph 1* 2*', '', 'rates-and-distance-time-graphs K,M', 'Flat means they stopped.'],
      ['How fast was each part?', 'walk-the-graph 3*; is-it-worth-it 5*', 'distance-time-graphs', 'rates-and-distance-time-graphs L,N,O', 'Steeper, so further every minute.'] ] } ],
  why: 'A ratio comes first, because both amounts have the same unit and a class can see the boxes match. A rate is then the pair that won’t stack. Graphs come last: the unit rate is how steep the line is.',
  move: 'Steps 11 and 12 can stand alone, or open the linear relationships topic. Step 6 fits beside maps in Geography. Keep step 7 between ratios and rates: it is where the two ideas meet.',
  short: 'Do steps 1, 2, 4, 5, 7, 8, 9 and 11, and only the tabs in bold.',
  hand: 'Mix two strengths of cordial before step 2: which is stronger, and how do you know? Walk a 10 m line before step 11, with the [lesson plan](/interactive-tools/stage-5/algebra/walk-the-graph/lesson-plan.html).',
  levels: '**Support**: two parts, whole-number boxes, and the bars drawn. **Stretch**: three parts, a story told by its difference, or both unit rates and which one helps.',
  words: 'Say **for every**: 2 for every 3, $5 for every litre. For a ratio ask “what is one box worth?”, and for a rate “what goes with 1?”' },

{ code: 'MA4-ARE-C-01', back: true, slug: 'area', name: 'area', lessons: '18 to 20', after: ['MA4-LEN-C-01'], next: ['MA4-VOL-C-01', 'MA5-ARE-C-01'],
  idea: 'Every shape here is a rectangle in disguise. Cut it, move the pieces, and there is still the same amount of it, so every formula is **a width × a height**.',
  groups: [
    { t: 'What are we counting?', ids: ['units'], steps: [
      ['How many squares cover it?', 'perimeter-area-rectangle 1', 'area-model', 'perimeter-area-rectangle A,B', '12 rows with 23 in each.'],
      ['How many cm² in 1&nbsp;m²?', 'how-big-is-a-hectare 1* 2*', '', 'units-and-heights A,D,E', '100 rows of 100.'],
      ['Which unit would you say? Why?', 'how-big-is-a-hectare 3* 4', 'units-of-area', 'units-and-heights F,G,I', 'This one, so you can picture it.'] ] },
    { t: 'Cut, slide, halve', ids: ['rectangles-triangles-parallelograms'], steps: [
      ['Can you make it a rectangle?', 'area-of-a-parallelogram 1 2*', 'area-of-a-parallelogram', 'area-of-a-parallelogram A,B,C', 'Slide that piece to the other end.'],
      ['Is it always half?', 'area-of-a-triangle 1* 2* 3', 'area-of-a-triangle', 'area-of-a-triangle A,B,C', 'Two of them make the rectangle.'],
      ['Which height goes with this side?', 'which-height-goes-with-it 1* 2*', '', 'units-and-heights J,K,M,N', 'The one that meets it at a right angle.'],
      ['What else has this area?', 'which-height-goes-with-it 3*', 'base-height-and-any-side', 'units-and-heights L,O,P', 'Same base, same height, same area.'] ] },
    { t: 'One idea for all', ids: ['trapeziums-rhombuses-kites'], steps: [
      ['How wide is it, on average?', 'area-of-a-trapezium 1* 4', 'area-of-a-trapezium', 'area-of-a-trapezium A,B,D', 'As wide as it is halfway up.'],
      ['How much of its box is the kite?', 'how-many-formulas 1* 2*', '', 'kites-and-composite-shapes A,B,C', 'Exactly half. The corners cover it.'],
      ['How many formulas do you need?', 'how-many-formulas 3* 4*', 'kites-rhombuses-and-trapeziums', 'kites-and-composite-shapes D,E,F', 'It’s a width times a height again.'],
      ['How do you see this shape?', 'how-do-you-see-it 1* 2*', '', 'kites-and-composite-shapes I,J,K,L', 'A big one with a piece missing.'],
      ['Is there a shorter way?', 'how-do-you-see-it 3* 4', 'composite-shapes', 'kites-and-composite-shapes M,O,P,Q', 'Slide that bump into the gap.'] ] },
    { t: 'Circles, and parts of them', ids: ['circles-sectors'], steps: [
      ['How many radius squares cover it?', 'how-much-of-the-circle 1*; area-of-a-circle', 'area-of-a-circle', 'area-of-a-circle A,B,C', '3 and a bit of them.'],
      ['How much of the circle is this?', 'how-much-of-the-circle 2* 3*', '', 'area-of-a-circle D,J,K', '90 of the 360 degrees: a quarter.'],
      ['Inside it, or round the edge?', 'how-much-of-the-circle 4*', 'sectors-and-joined-shapes', 'area-of-a-circle L,M,N', 'Turf is inside. Rope is the edge.'] ] } ],
  why: 'Units first, because every formula counts squares. A parallelogram slides into a rectangle, a triangle is half of one, and the choice of height is then worth arguing about. Circles come last: they need π, and the rectangle idea.',
  move: 'It splits after step 12, so circles can wait until later in the stage: step 13 starts afresh. NESA lists units last, and step 3 works there too. The trapezium and the kite can swap.',
  short: 'Do steps 2, 4, 5, 6, 8, 9, 11, 13 and 14, and only the tabs in bold.',
  hand: 'Pages to print: [Our Square Metre](/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/pages.html) (step 2), [Push It, Slide It](/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/pages.html) (6), [One Fold, Two Cuts](/interactive-tools/stage-4/measurement-space/how-many-formulas/pages.html) (9), [Seven Pieces](/interactive-tools/stage-4/measurement-space/how-do-you-see-it/pages.html) (11), [Cover the Circle](/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/pages.html) (13).',
  levels: '**Support**: trace it on squared paper, or cut it out and turn it. **Stretch**: work backwards from the area ([What do you need?](/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/?tab=4)), or find a second way. A rhombus: [Can You Make It a Rectangle?](/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/?tab=3) The trapezium: two of them, or halve the height, on [How Wide Is It, on Average?](/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/?tab=2) The circle: its rings make a triangle, or double the radius, on [Can You Straighten a Circle?](/interactive-tools/stage-4/measurement-space/area-of-a-circle/?tab=2)',
  words: 'Say **cover** and “how many squares” before _area_, and **straight up from** before _perpendicular height_. “The height is __, because it meets the base at a right angle.”' },

{ code: 'MA4-VOL-C-01', slug: 'volume', name: 'volume', lessons: '8 to 10', after: ['MA4-ARE-C-01'], next: ['MA5-VOL-C-01'],
  idea: 'Volume is layers: how much is in one layer, and how many layers there are. If every slice is the same, the base tells you one layer.',
  groups: [
    { t: 'See the solid', ids: ['views'], steps: [
      ['What would you see from the front?', 'stack-and-fill 1*', '', 'volume-and-capacity A,B,D', 'From the top you can’t tell how tall.'],
      ['How many cubes can’t you see?', 'stack-and-fill 1', '', 'volume-and-capacity C', 'Count each stack, then add.'] ] },
    { t: 'One layer, then stack them', ids: ['prisms'], steps: [
      ['How many in one layer?', 'stack-and-fill 2*', '', 'volume-and-capacity F', '24 in a layer, and 5 layers.'],
      ['Is every slice the same?', 'stack-and-fill 2*', 'views-and-prisms', 'volume-and-capacity E,G', 'The same all the way, so it’s a prism.'] ] },
    { t: 'Circles can be stacked too', ids: ['cylinder'], steps: [
      ['Is a can a stack of layers?', 'stack-and-fill 3*', '', 'volume-and-capacity H,O', 'Yes. The circle is one slice.'] ] },
    { t: 'How much does it hold?', ids: ['units'], steps: [
      ['How many cm³ in a litre?', 'stack-and-fill 4*', 'cylinders-and-capacity', 'volume-and-capacity I,J', 'A 10 cm cube holds exactly 1 litre.'],
      ['It holds this much. How tall is it?', 'stack-and-fill 5*', '', 'volume-and-capacity K,N', 'Divide by the area of one slice.'],
      ['How much rain runs off the roof?', 'stack-and-fill 6', 'missing-lengths-and-problems', 'volume-and-capacity L,M', 'The area, times how deep it rained.'] ] } ],
  why: 'Counting cubes in a layer gives the formula a meaning: the area of the base says how many are in one layer. Slicing shows which solids it works for, so a cylinder is no surprise. Units come when there is something to fill.',
  move: 'Steps 1 and 2 stand alone and can go anywhere. Step 6 can come first if your class is using capacity in Science. Step 4 has to come before step 5.',
  short: 'Do steps 1, 3, 4, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Build with cubes and draw the three views. Fill a 10 cm cube with a litre of water. For step 5, [roll one sheet into two tubes](/worksheet-creators/stage-4/measurement-space/volume-and-capacity.html?types=O): which holds more?',
  levels: '**Support**: boxes made of cubes, with a layer to count. **Stretch**: the most and the fewest cubes that fit three views, or double one length and say what happens.',
  words: 'Say **one layer** and **how many layers** before “base area” and “perpendicular height”. A slice that never changes is a **uniform cross-section**.' },

{ code: 'MA4-ANG-C-01', slug: 'angle-relationships', name: 'angle relationships', lessons: '8 to 10', after: [], next: ['MA4-GEO-C-01'],
  idea: 'An angle is an amount of turn. Slide it, or give it half a turn, and it is still the same size: that is where the reasons come from.',
  groups: [
    { t: 'Name it', ids: ['language-notation'], steps: [
      ['How big is it, and how do we name it?', 'reading-a-protractor 1 2* 3*; angle-chase 1*', 'reading-a-protractor', 'angles-and-parallel-lines A', 'The 0 is on this arm, so I count from there.'] ] },
    { t: 'Turn about a point', ids: ['angles-at-a-point'], steps: [
      ['What do they make together?', 'angle-chase 2*', 'naming-and-angles-at-a-point', 'angles-and-parallel-lines B', 'Together they’re a straight line.'],
      ['Why are those two equal?', 'angle-chase 3*', '', 'angles-and-parallel-lines C', 'Half a turn, and it lands on the other.'] ] },
    { t: 'One line across two', ids: ['transversals'], steps: [
      ['Does it fit? Slide it, or turn it', 'angles-parallel-lines 1* 2* 3*; angle-chase 4', '/flip-cards/Angles-parallel-lines/', 'angles-and-parallel-lines D; parallel-lines-slide-turn-explain A,C,D', 'Slide it along, and it fits.'],
      ['One angle. Can you find all eight?', 'angles-parallel-lines 4*; angle-chase 4*', 'parallel-lines-slide-turn-explain', 'parallel-lines-slide-turn-explain B,F', 'Only because the lines are parallel.'],
      ['Are these lines parallel?', 'angle-chase 5*', 'angle-chase/parallel-lines', 'parallel-lines-slide-turn-explain G; angles-and-parallel-lines F,H', 'They’re not equal, so they can’t be.'] ] },
    { t: 'Say how you know', ids: ['reasoning'], steps: [
      ['How do you know?', 'angle-chase 6*', 'reason-it-out', 'angles-and-parallel-lines I,K', 'Alternate angles, AB ∥ CD.'],
      ['What if it says 2x + 10?', 'angle-chase 6', 'angle-chase/mixed', 'angles-and-parallel-lines J,L', 'They add to 180, so…'] ] } ],
  why: 'Angles at a point come first, because every pair on parallel lines is one of them moved. The pair is named before it is called equal: corresponding angles are equal only if the lines are parallel.',
  move: 'Step 1 can be a quick check if your class already names angles well. Step 8 needs equations, so it can wait. Use reasons from step 2 on.',
  short: 'Do steps 2, 3, 4, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Use [tracing paper](/worksheet-creators/stage-4/measurement-space/parallel-lines-slide-turn-explain.html?types=A): trace one angle, then slide it or give it half a turn. Which ones fit? Or [cut out discs](/worksheet-creators/stage-4/measurement-space/parallel-lines-slide-turn-explain.html?types=N).',
  levels: '**Support**: one step, with the pair coloured in. **Stretch**: two or three steps, or a figure with no parallel marks: what can’t you say?',
  words: 'Name the pair in full, and the lines: **alternate angles, AB ∥ CD**. Letters such as F, Z and C help find a pair, but they aren’t reasons.' },

{ code: 'MA4-GEO-C-01', slug: 'properties-of-geometrical-figures', name: 'properties of geometrical figures', lessons: '10 to 12', after: ['MA4-ANG-C-01'], next: ['MA5-GEO-C-01', 'MA5-GEO-P-01'],
  idea: 'The marks are the facts; the look of a figure isn’t. Find what has to be true, then name it, then use it to find something you can’t see.',
  groups: [
    { t: 'Triangles: what do the marks say?', ids: ['classify-triangles'], steps: [
      ['What do we know, and what does it only look like?', 'where-can-c-go 1*', '', 'triangles-and-quadrilaterals A,C', 'It looks equal, but there’s no mark.'],
      ['Where can C go?', 'where-can-c-go 2* 3*', '', 'triangles-and-quadrilaterals D,E', 'Anywhere on this line, or this circle.'],
      ['Can it be both?', 'where-can-c-go 4*', 'triangles-and-quadrilaterals/triangles', 'triangles-and-quadrilaterals B', 'Equilateral is isosceles as well.'] ] },
    { t: 'Quadrilaterals: what stays true?', ids: ['classify-quadrilaterals'], steps: [
      ['What stays true when you pull it?', 'is-a-square-a-rectangle 1 2*', '', 'triangles-and-quadrilaterals F,G,H', 'Opposite sides are still equal.'],
      ['What must it be? What could it be?', 'is-a-square-a-rectangle 3*', '', 'triangles-and-quadrilaterals I,K', 'It could be a square. It needn’t be.'],
      ['Is a square a rectangle?', 'is-a-square-a-rectangle 4*', 'triangles-and-quadrilaterals/quadrilaterals', 'triangles-and-quadrilaterals J,L', 'It has everything a rectangle needs.'] ] },
    { t: 'Say why it has to be', ids: ['apply-properties'], steps: [
      ['Is it always 180°?', 'must-it-be 1*', '', 'angles-and-sides-with-reasons A,B', 'It has to be, for every triangle.'],
      ['What about the angle outside?', 'must-it-be 2*', '', 'angles-and-sides-with-reasons C,D', 'It’s the two far ones together.'],
      ['Why do four corners make 360°?', 'must-it-be 3*', '', 'angles-and-sides-with-reasons E', 'One cut makes two triangles.'],
      ['What is x, and why?', 'must-it-be 4*', 'find-it-and-say-why', 'angles-and-sides-with-reasons F,G,I,K', 'Base angles of an isosceles triangle.'] ] } ],
  why: 'Properties come before names, so a name is a promise about every shape that has it, and “is a square a rectangle?” can be answered. Showing 180° and proving it are kept apart: tearing corners suggests it, and one parallel line proves it.',
  move: 'Steps 7 and 8 need only triangles, so they can follow step 3. The quadrilaterals can come first if your class has just met them. Step 7 needs angles on parallel lines.',
  short: 'Do steps 1, 2, 4, 6, 7, 9 and 10, and only the tabs in bold.',
  hand: 'Fold and turn six cut-out shapes before step 4, with the [lesson plan](/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/lesson-plan.html). Tear the corners off a triangle before step 7: [half-pages to print](/interactive-tools/stage-4/measurement-space/must-it-be/tear-the-corners.html).',
  levels: '**Support**: one fact at a time, with the marks on. **Stretch**: the fewest clues that settle it, or “always, sometimes or never?”',
  words: 'Ask **must it be, could it be, can’t it be?** Say the reason with every number. “It looks like it” is a guess worth testing, not a reason.' },
];
