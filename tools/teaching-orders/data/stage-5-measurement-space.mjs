export default [
{ code: 'MA5-TRG-C-01', slug: 'trigonometry-a', name: 'trigonometry A', lessons: '9 to 11', after: ['MA5-GEO-C-01', 'MA4-PYT-C-01'], next: ['MA5-TRG-C-02', 'MA5-TRG-P-01'],
  idea: 'The angle fixes the shape. Every right-angled triangle with a 35° angle is the same shape, so its sides are always in the same ratio.',
  groups: [
    { t: 'Same angle, same ratio', ids: ['constancy'], steps: [
      ['3 times as big. What stays the same?', 'same-angle-same-shape 1*', '', 'right-angled-trigonometry C', 'Rise over run is still 0.75.'],
      ['Which side does the angle face?', 'same-angle-same-shape 2*', 'trig-a-name-the-sides', 'right-angled-trigonometry A,B', 'From the other corner, they swap.'],
      ['What if the hypotenuse is 1?', 'same-angle-same-shape 3*', '', 'right-angled-trigonometry D', 'Then the opposite side is sin 35°.'] ] },
    { t: 'Make it bigger, or work back', ids: ['right-triangles'], steps: [
      ['How many times as big is yours?', 'same-angle-same-shape 4*', 'trig-a-find-a-side', 'right-angled-trigonometry E,F,G', '12 times the one with 1.'],
      ['Which angle has that ratio?', 'same-angle-same-shape 5*', 'trig-a-find-an-angle', 'right-angled-trigonometry H,I', 'Undo sine: about 37°.'],
      ['Where is the triangle in the story?', 'same-angle-same-shape 4 5', 'trig-a-mixed', 'right-angled-trigonometry J,K', 'It should be about half of that.'] ] } ],
  why: 'The ratios are seen to stay the same before they get names, so sin 35° is a number that belongs to an angle and not a button. The triangle with a hypotenuse of 1 makes finding a side one multiplication, and it is where the unit circle starts later.',
  move: 'Step 1 can close the similar figures topic. Naming the sides (step 2) can come first. Degrees and minutes can wait. Don’t move step 4 in front of step 3.',
  short: 'Do steps 1, 2, 3, 4 and 5, and only the tabs in bold.',
  hand: 'Everyone draws a right-angled triangle with a 35° angle, any size, and measures it. Work out opposite ÷ hypotenuse. Why does the whole class get nearly the same answer?',
  levels: '**Support**: estimate from the scale drawing first. **Stretch**: when are the sine and the cosine equal? Can a tangent be bigger than 1? Can a sine?',
  words: 'Say “**the side the angle faces**” before _opposite_. Say “**which angle has this sine?**” for sin⁻¹. Check that the calculator is in degrees.' },

{ code: 'MA5-TRG-C-02', slug: 'trigonometry-b', name: 'trigonometry B', lessons: '8 to 10', after: ['MA5-TRG-C-01'], next: ['MA5-TRG-P-01'],
  idea: 'The hard part is the picture. Draw it from the words, find the right-angled triangle, lift it out, and it is trigonometry you already know.',
  groups: [
    { t: 'Look up, look down', ids: ['elevation-depression'], steps: [
      ['Up from where? Down from where?', 'look-up-look-down 1*', '', 'angles-of-elevation-and-depression A,B', 'From the horizontal, not the cliff.'],
      ['Where is the right-angled triangle?', 'look-up-look-down 2*', '', 'angles-of-elevation-and-depression C,D,E,F', 'Their eyes are 1.6 m up. Add it on.'],
      ['What do the two triangles share?', 'look-up-look-down 3', 'trig-b-elevation-depression', 'angles-of-elevation-and-depression G,H', 'The height. Find that first.'] ] },
    { t: 'Which way?', ids: ['bearings'], steps: [
      ['Which way, starting from north?', 'which-way-bearings 1*', '', 'measurement-space/bearings A,B,C', 'Clockwise, and always three digits.'],
      ['How do we get back?', 'which-way-bearings 2*', '', 'measurement-space/bearings D', 'Turn round: 180° more, or less.'],
      ['Can you draw the trip?', 'which-way-bearings 3*', '', 'measurement-space/bearings E', 'Start a new north line there.'],
      ['How far east? How far north?', 'which-way-bearings 4*', 'trig-b-bearings', 'measurement-space/bearings F,G,H', 'North is next to the angle: cosine.'] ] } ],
  why: 'Elevation comes first, because its triangle is easy to see from the side. A bearing is a turn from north, seen from above, so it has to be drawn before it is solved. In both, the drawing gets a step of its own before any calculating.',
  move: 'The two halves can swap. Step 3 can be left out for a class that needs more time on one triangle. Drawing the trip (step 6) must come before step 7.',
  short: 'Do steps 1, 2, 4, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Make a clinometer and measure the height of a building, with the [lesson plan](/interactive-tools/stage-5/measurement-space/look-up-look-down/clinometer-lesson-plan.html). For bearings, stand up, face north, and turn to 070°.',
  levels: '**Support**: match the words to a drawing before drawing your own. **Stretch**: two sightings, or a trip with two legs that meet at a right angle.',
  words: 'Say “**from the horizontal**” and “**clockwise from north**” every time. Read 070° as “zero seven zero”.' },

{ code: 'MA5-TRG-P-01', slug: 'trigonometry-c', name: 'trigonometry C', lessons: '14 to 16', after: ['MA5-TRG-C-02'], next: ['MA5-TRG-P-02'],
  idea: 'Every solid has right-angled triangles inside it, and any triangle can be cut into two of them. Find them, lift them out, and the rest you know.',
  groups: [
    { t: 'Find the triangle inside', ids: ['three-dimensional'], steps: [
      ['How long a rod fits in the box?', 'the-short-cut?p=box; inside-the-box 1*', '', 'trigonometry-in-3d A', 'There’s a triangle on the floor first.'],
      ['Which length do we need first?', 'inside-the-box 2*', '', 'trigonometry-in-3d B,C,D', 'The diagonal. Leave it as √41.'],
      ['Where is its angle with the floor?', 'inside-the-box 3* 4', 'trig-c-3d', 'trigonometry-in-3d E,F,G', 'Between the rod and its shadow.'] ] },
    { t: 'No right angle? Make one', ids: ['sine-cosine-area'], steps: [
      ['Where could we make a right angle?', 'any-triangle 1*', '', 'sine-cosine-and-area-rules A,B,C', 'Drop a height from the top corner.'],
      ['What if we haven’t got a full pair?', 'any-triangle 2*', 'trig-c-sine-cosine', 'sine-cosine-and-area-rules D,E', 'It’s Pythagoras, with some taken off.'],
      ['How high is it, if we know the angle?', 'any-triangle 3*', '', 'sine-cosine-and-area-rules F', 'b sin C, so half of a times that.'],
      ['Which rule, and how do you know?', 'any-triangle 4*', 'trig-c-area-which-rule', 'sine-cosine-and-area-rules G,H,I', 'Two sides and the angle between.'] ] } ],
  why: 'The solids come first, because they need only right-angled triangles, and lifting one out is the skill that the rest uses. Each rule is then a height dropped inside a triangle, so the class makes it before using it. Choosing gets a step of its own.',
  move: 'The two halves can swap. The area rule (step 6) is the easiest of the three and can go before step 4. Leave step 7 until all three rules have been used.',
  short: 'Do steps 1, 2, 4, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Run a string from corner to opposite corner inside a shoebox. Cut card triangles to stand under it: one on the floor, one standing up. Which angle is it with the floor?',
  levels: '**Support**: redraw each triangle flat, on its own. **Stretch**: what does the cosine rule turn into when the angle is 90°? And when it is more than 90°?',
  words: 'Say “**a side and the angle it faces**” for a pair. Say “**lift it out and lay it flat**”. Keep lengths exact until the last line.' },

{ code: 'MA5-TRG-P-02', slug: 'trigonometry-d', name: 'trigonometry D', lessons: '12 to 14', after: ['MA5-TRG-P-01', 'MA5-IND-P-02'], next: [],
  idea: 'Take the triangle with a hypotenuse of 1 and let it turn about a point. How high its end is gives sin θ, and how far across gives cos θ, for any angle at all.',
  groups: [
    { t: 'Turn it past 90°', ids: ['unit-circle'], steps: [
      ['How high? How far across?', 'unit-circle-trig-ratios', '', 'unit-circle-trig A', 'Up is sin θ. Across is cos θ.'],
      ['What changes after 90°?', 'unit-circle-trig-ratios', 'trig-d-unit-circle-graphs', 'unit-circle-trig B,H,I', 'Across is negative, up isn’t yet.'] ] },
    { t: 'One ratio, more than one angle', ids: ['trig-equations'], steps: [
      ['What are the exact lengths?', 'one-ratio-two-angles 1*', 'trig-d-exact-values', 'unit-circle-trig D,E', 'Half of a side of 2, so sin 30° is ½.'],
      ['Which other angle has the same sine?', 'one-ratio-two-angles 2*', '', 'unit-circle-trig F', '180° take away the angle.'],
      ['Where does 210° land?', 'one-ratio-two-angles 3*', '/flip-cards/unit-circle-related-angles.html', 'unit-circle-trig C', '30° past 180°, so both are negative.'],
      ['Which angles make it true?', 'one-ratio-two-angles 4*', 'trig-d-equations', 'unit-circle-trig G', 'Two of them, from 0° to 360°.'],
      ['One triangle, or two?', 'any-triangle 5*', 'trig-d-mixed', 'unit-circle-trig J,K', 'The gate meets the base twice.'] ] } ],
  why: 'The circle is the old triangle turning, so nothing about sine is replaced. The graphs are drawn from that turn, not from a table. Exact values come next, and partner angles make a second answer something to expect, which is the whole difficulty in equations.',
  move: 'Step 3 can come first, straight after surds. More applications in the first tool (a Ferris wheel, tides, the moon) can be used at any point after step 2. Step 7 can go with the sine rule.',
  short: 'Do steps 1 to 6, and only the tabs in bold.',
  hand: 'Turn a 1 m stick on the floor, in steps of 30°, and measure how far up and across its end is. For a full first lesson, there is a [lesson plan](/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/lesson-plan.html).',
  levels: '**Support**: the first quadrant until it is easy, then one more at a time. **Stretch**: write an equation with exactly one answer from 0° to 360°, or with none.',
  words: 'Say “**how high**” and “**how far across**”. Call it the **related angle**, and ask “which quadrant?” before “plus or minus?”' },

{ code: 'MA5-ARE-C-01', slug: 'area-and-surface-area-a', name: 'area and surface area A', lessons: '12 to 14', after: ['MA4-ARE-C-01', 'MA4-VOL-C-01'], next: ['MA5-VOL-C-01', 'MA5-ARE-P-01'],
  idea: 'A solid is wrapped in flat shapes. Open it out, find each face once, and leave out the faces that nobody can see.',
  groups: [
    { t: 'Flat shapes, then the faces of a prism', ids: ['areas-surface-areas'], steps: [
      ['Add it up, or take some away?', 'cut-it-up 1*', '', 'composite-areas A,B,H', 'Both ways give the same area.'],
      ['How much of a circle is left?', 'cut-it-up 2* 3*', '', 'composite-areas C,D,E', 'The whole, take away the hole.'],
      ['What will it cost?', 'cut-it-up 4', 'area-and-surface-area/composite-areas', 'composite-areas F,G,J', 'Find the square metres first.'],
      ['What does it look like opened out?', 'open-it-out 1* 2* 3', '', 'nets-and-surface-area A,B,C', 'These two edges join up.'],
      ['Which faces are the same?', 'open-it-out 4* 5', 'nets-and-prisms', 'nets-and-surface-area D,E', 'The sides make one long strip.'] ] },
    { t: 'Unroll the can', ids: ['cylinder-formula'], steps: [
      ['How long is the label?', 'unroll-it 1*', '', 'nets-and-surface-area F', 'Once round the can.'],
      ['What else is there to cover?', 'unroll-it 2*', '', 'nets-and-surface-area G', 'A circle at each end, if it’s closed.'] ] },
    { t: 'Join them', ids: ['cylinder-composite'], steps: [
      ['What is hidden now?', 'unroll-it 3* 4*', 'cylinders-and-composite-solids', 'nets-and-surface-area H,I,K', 'Where they join, nobody can paint.'],
      ['Which surfaces does the job need?', 'unroll-it 5', 'area-and-surface-area/mixed', 'nets-and-surface-area J,L', 'A tank has no lid.'] ] } ],
  why: 'Composite areas come first, because the faces of a solid are those shapes. A prism opens into one strip and two ends, and then a cylinder is the same strip with circles for ends. Hidden faces wait until each solid is safe on its own.',
  move: 'Steps 1 to 3 can be a short unit of their own, earlier. Volume can come before this outcome or after it. Step 9 can be used as the assessment task.',
  short: 'Do steps 1, 2, 4, 5, 6, 7 and 8, and only the tabs in bold.',
  hand: 'Cut a cereal box along its edges and lay it flat. Peel the label off a can. Or fold the [true-size nets](/worksheet-creators/stage-5/measurement-space/nets-and-surface-area.html?types=M).',
  levels: '**Support**: list every face before finding any area. **Stretch**: the same surface area in two different boxes, or a total that leads back to a length.',
  words: 'Ask “**which faces can you touch?**” Say “**once round**” before _circumference_. Areas are in square units, even on a solid.' },

{ code: 'MA5-ARE-P-01', slug: 'area-and-surface-area-b', name: 'area and surface area B', lessons: '8 to 10', after: ['MA5-ARE-C-01', 'MA4-PYT-C-01'], next: ['MA5-VOL-P-01'],
  idea: 'The sloping surfaces open out flat: a pyramid into triangles, a cone into part of a circle. The length that matters is the one up the outside.',
  groups: [
    { t: 'Up the outside', ids: ['surface-areas'], steps: [
      ['Which height is that one?', 'slant-heights 1*', 'pyramids-cones-and-spheres/slant-heights', 'pyramids-cones-and-spheres A,B,C', 'Up the face is longer than up the middle.'],
      ['What does a pyramid open out to?', 'slant-heights 2*', '', 'pyramids-cones-and-spheres D,E', 'Triangles all round the base.'],
      ['What shape is a cone, unrolled?', 'slant-heights 3*', 'pyramids-cones-and-spheres/pyramids-and-cones', 'pyramids-cones-and-spheres F,G', 'Part of a circle. Its radius is the slant.'],
      ['How much paint covers a ball?', 'slant-heights 4*', '', 'pyramids-cones-and-spheres H', 'The same as the label of its can.'] ] },
    { t: 'Join them, and use them', ids: ['surface-areas'], steps: [
      ['What gets covered, and what doesn’t?', 'slant-heights 5*', 'pyramids-cones-and-spheres/spheres-and-composite-solids', 'pyramids-cones-and-spheres I,J,K', 'Not the circle they share.'],
      ['We know the area. What was the radius?', 'slant-heights 5', 'pyramids-cones-and-spheres/mixed', 'pyramids-cones-and-spheres L', 'Work back, one step at a time.'] ] } ],
  why: 'The three heights come first, since using the wrong one is the commonest mistake in the topic. A cone follows a pyramid because it is one with more and more sides. A sphere can’t be opened flat, so it borrows the label of the can that it fits in.',
  move: 'Spheres (step 4) can go anywhere. The topic pairs well with Volume B: do step 1 once, then use it for both. Rectangular pyramids can be kept for students who want more.',
  short: 'Do steps 1, 2, 3, 4 and 5, and only the tabs in bold.',
  hand: 'Make [two cones and a pyramid](/worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html?types=M) from paper. Or peel an orange, and see how many circles of its own size the peel fills.',
  levels: '**Support**: a labelled right-angled triangle, lifted out of the solid. **Stretch**: two sectors from one circle: which one makes the taller cone?',
  words: 'Say “**up the face**” for the slant height and “**straight up the middle**” for the perpendicular height. Say which one every time.' },

{ code: 'MA5-VOL-C-01', slug: 'volume-a', name: 'volume A', lessons: '7 to 9', after: ['MA4-VOL-C-01', 'MA5-ARE-C-01'], next: ['MA5-VOL-P-01'],
  idea: 'One layer, times how many layers. It works for any solid that is the same all the way through, so find the face that never changes.',
  groups: [
    { t: 'One layer at a time', ids: ['composite-solids'], steps: [
      ['How much is in one layer?', 'layer-by-layer 1*', '', 'volume-of-composite-solids B,C', 'The area of the base, 1 cm deep.'],
      ['Which face goes all the way through?', 'layer-by-layer 2*', '', 'volume-of-composite-solids A,D', 'Slice it there, and it never changes.'],
      ['What part of the cylinder is it?', 'layer-by-layer 3*', 'prisms-cylinders-and-sectors', 'volume-of-composite-solids E', 'A quarter of the circle, so a quarter of it all.'] ] },
    { t: 'Join them, cut them out, fill them', ids: ['composite-solids'], steps: [
      ['Join, or take away?', 'layer-by-layer 4*', '', 'volume-of-composite-solids F,G', 'The block, take away the pipe.'],
      ['How much will it hold?', 'layer-by-layer 5*', 'composite-solids-and-capacity', 'volume-of-composite-solids H,I,J', '1 cm³ holds 1 mL.'],
      ['10 L goes in. How deep is it?', 'layer-by-layer 5', 'volume-of-composite-solids/mixed', 'volume-of-composite-solids K,M', 'Divide by the area of the bottom.'] ] } ],
  why: 'The layer idea from Stage 4 comes back first, because it says which solids the formula works for. Finding the face that goes right through is the real skill: once it is found, a composite solid is a composite area with a length.',
  move: 'Capacity (step 5) can come early if you want a practical start. Step 6 can be left for students who are ready. The topic can go before Area and surface area A if your class knows composite areas.',
  short: 'Do steps 1, 2, 4 and 5, and only the tabs in bold.',
  hand: 'Cut modelling clay or a block of cheese in slices, three different ways. Which way gives slices that all match? Then lower a stone into a full measuring jug.',
  levels: '**Support**: shade the face first, and give its area. **Stretch**: [design a container](/worksheet-creators/stage-5/measurement-space/volume-of-composite-solids.html?types=N) that holds exactly 1 litre. Then a different one.',
  words: 'Say “**the face that goes all the way through**” before _uniform cross-section_. Cubic units fill it, and square units cover it.' },

{ code: 'MA5-VOL-P-01', slug: 'volume-b', name: 'volume B', lessons: '8 to 10', after: ['MA5-VOL-C-01', 'MA5-ARE-P-01'], next: [],
  idea: 'A solid that comes to a point holds one third of the box or the can around it. And a ball is made of thin pyramids that all meet in the middle.',
  groups: [
    { t: 'One third of its box', ids: ['volumes'], steps: [
      ['How many cones fill the can?', 'one-third 1*', '', 'volume-of-pyramids-cones-and-spheres A', 'Three, not two.'],
      ['Which height goes in the formula?', 'one-third 2*', 'volume-of-pyramids-cones-and-spheres/pyramids-and-cones', 'volume-of-pyramids-cones-and-spheres B,C,D,E', 'Straight up, not up the slope.'],
      ['What could a ball be made of?', 'one-third 3*', '', 'volume-of-pyramids-cones-and-spheres G', 'Thin pyramids, all points in.'] ] },
    { t: 'Join them, fill them, melt them', ids: ['volumes'], steps: [
      ['Join, or take away?', 'one-third 4*', 'volume-of-pyramids-cones-and-spheres/spheres-and-composite-solids', 'volume-of-pyramids-cones-and-spheres H,I', 'Half a ball on top of a cone.'],
      ['Melt it down. What stays the same?', 'one-third 5*', 'volume-of-pyramids-cones-and-spheres/mixed', 'volume-of-pyramids-cones-and-spheres J,K,L', 'The volume. The surface doesn’t.'],
      ['Half the height. Half the water?', 'one-third 5', '', 'volume-of-pyramids-cones-and-spheres F,N', 'No, only an eighth of it.'] ] } ],
  why: 'It opens with a vote and a pour, because most people say a half. Three pyramids that make a cube then show why it is exactly a third. The sphere follows, since it is built from pyramids and uses the surface area from the outcome before.',
  move: 'Step 1 makes a good lesson on its own, months earlier. Step 3 needs the surface area of a sphere. Step 6 can wait until areas and volumes of similar figures.',
  short: 'Do steps 1, 2, 3 and 4, and only the tabs in bold.',
  hand: 'Make a [cone and its can](/worksheet-creators/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres.html?types=O), vote on how many fills it takes, then pour rice. No tool shows it better.',
  levels: '**Support**: find the volume of the box or the can first, then a third. **Stretch**: a cone and a half ball with the same radius hold the same. How tall is the cone?',
  words: 'Say “**a third of its box**” and “**a third of its can**”. Ask “cover it, or fill it?” before choosing a formula.' },

{ code: 'MA5-GEO-C-01', slug: 'properties-of-geometrical-figures-a', name: 'properties of geometrical figures A', lessons: '7 to 9', after: ['MA4-RAT-C-01', 'MA4-GEO-C-01'], next: ['MA5-TRG-C-01', 'MA5-GEO-P-01'],
  idea: 'Similar means multiplied. Every length by the same number, and not one angle changes.',
  groups: [
    { t: 'The same shape', ids: ['similar-properties'], steps: [
      ['Which copy still looks right?', 'same-shape-any-size 1*', '', 'same-shape-any-size A,B', 'Adding 2 to each side stretches it.'],
      ['Where does each corner go?', 'same-shape-any-size 2*', '', 'same-shape-any-size C', 'Twice as far from O.'],
      ['Which side goes with which?', 'same-shape-any-size 3*', 'same-shape-any-size/similar-figures', 'same-shape-any-size D,E', 'They face equal angles.'] ] },
    { t: 'What is it multiplied by?', ids: ['scale-factors'], steps: [
      ['What is every side multiplied by?', 'same-shape-any-size 4*; same-angle-same-shape 1', 'same-shape-any-size/scale-factor', 'same-shape-any-size F,G', '1.5, on every side.'],
      ['1 cm on the plan is what outside?', 'same-shape-any-size 5*', 'same-shape-any-size/scale-drawings', 'same-shape-any-size H,I,J', '2 metres.'] ] } ],
  why: 'Three copies of one photo come first: one stretched, one with the same amount added, one multiplied. The class can see which is right before it can say why. Matching corners gets a step of its own, because most wrong answers come from the wrong pair of sides.',
  move: 'Step 5 can come first, with a real plan. Step 2 can be left out, or done on grid paper. Step 4 leads straight to trigonometry if you go on to that next.',
  short: 'Do steps 1, 3, 4 and 5, and only the tabs in bold.',
  hand: 'Shine a torch at a card shape and move it nearer. What changes on the wall, and what doesn’t? Measure an angle and two sides each time.',
  levels: '**Support**: whole-number scale factors, with both shapes the same way up. **Stretch**: a shape turned over, or a scale factor less than 1.',
  words: 'Say “**multiplied by**”, never “bigger by”. Write △ABC ~ △PQR with the corners in matching order.' },

{ code: 'MA5-GEO-P-01', slug: 'properties-of-geometrical-figures-b', name: 'properties of geometrical figures B', lessons: '14 to 16', after: ['MA5-GEO-C-01'], next: ['MA5-GEO-P-02', 'MA5-CIR-P-01'],
  idea: 'How little do you need to know to be sure? Three facts can fix a triangle, if they are the right three.',
  groups: [
    { t: 'Exactly the same', ids: ['congruence', 'congruent-triangles'], steps: [
      ['Does it fit exactly on top?', 'enough-to-be-sure 1*', '', 'congruent-similar-triangles A', 'Flip it over first.'],
      ['Which corner lands on which?', 'enough-to-be-sure 2*', '', 'congruent-similar-triangles B', 'A lands on P, so say P first.'],
      ['Three facts. Can yours be different?', 'enough-to-be-sure 3*', 'geometrical-figures-b/congruent-triangles', 'congruent-similar-triangles C,D,F', 'Not if we know all three sides.'] ] },
    { t: 'The same shape', ids: ['similar-triangles', 'similar-shapes-solids'], steps: [
      ['How few facts for the same shape?', 'enough-to-be-sure 4* 5', 'geometrical-figures-b/similar-triangles', 'congruent-similar-triangles E,G,H', 'All three angles are enough now.'],
      ['Twice as long. How much bigger?', 'same-shape-any-size 6*', 'geometrical-figures-b/areas-and-volumes', 'congruent-similar-triangles I', '4 times the area, 8 times the volume.'] ] },
    { t: 'All the way round', ids: ['numerical-reasoning'], steps: [
      ['What do its angles add up to?', 'all-the-way-round 1*', '', 'angles-in-polygons A,B,C', '6 sides make 4 triangles.'],
      ['Walk round it. How far did you turn?', 'all-the-way-round 2* 3*', '', 'angles-in-polygons D,E,F,G', 'One full turn, whatever the shape.'],
      ['What is x, and how do you know?', 'all-the-way-round 4*', 'geometrical-figures-b/angles-in-polygons', 'angles-in-polygons H,I', 'Exterior angles add to 360°.'] ] } ],
  why: 'Students try to build a different triangle from the same three facts. When nobody can, that is a test. Two sides and an angle that isn’t between them does give two, so SAS needs its middle letter. Similar triangles need less, so they come second.',
  move: 'Steps 6 to 8 stand alone and can go first, or go much earlier. Step 5 can sit with Volume B. Keep congruent before similar.',
  short: 'Do steps 1, 2, 3, 4, 5 and 7, and only the tabs in bold.',
  hand: 'Give every pair the same three facts, a ruler and a protractor. Cut out the triangles and stack them. Then try two sides and an angle that isn’t between them.',
  levels: '**Support**: cut it out and turn it. **Stretch**: how many facts fix a quadrilateral? Try four sides, with strips and pins.',
  words: 'Ask “**can you make a different one?**” Use the NESA names: **SSS, SAS, AAS, RHS** for congruent, and **AAA** for similar, not AA.' },

{ code: 'MA5-GEO-P-02', slug: 'properties-of-geometrical-figures-c', name: 'properties of geometrical figures C', lessons: '12 to 14', after: ['MA5-GEO-P-01'], next: ['MA5-CIR-P-01'],
  idea: 'A proof is a reason nobody can argue with. Say what you know and why, and only then say what has to follow.',
  groups: [
    { t: 'Find the triangles, write the proof', ids: ['formal-proofs'], steps: [
      ['Which two triangles would help?', 'prove-it 1*', '', 'congruence-similarity-proofs A', 'The ones with those two sides in them.'],
      ['What do we know, and how?', 'prove-it 2*', '', 'congruence-similarity-proofs B,C', 'They share that side.'],
      ['What comes on the next line?', 'prove-it 3* 4*', 'congruence-similarity-proofs', 'congruence-similarity-proofs D,E,F', 'Now it has to be equal.'],
      ['Which line goes wrong?', 'prove-it 5*', '', 'congruence-similarity-proofs G', 'That angle isn’t between them.'] ] },
    { t: 'What a shape has to be', ids: ['proofs'], steps: [
      ['What is the least we can say?', 'definitions-properties-tests 1*', '', 'definitions-properties-tests A,B,C', 'That’s enough. The rest follows.'],
      ['Can you prove the rest of it?', 'definitions-properties-tests 2*', 'geometrical-figures-c/properties', 'definitions-properties-tests D', 'Draw a diagonal, for two triangles.'],
      ['Is that enough? Try to break it.', 'definitions-properties-tests 3*', 'geometrical-figures-c/tests', 'definitions-properties-tests E,F', 'I pulled it, and it wasn’t a rhombus.'],
      ['Now that it’s proven, what is x?', 'definitions-properties-tests 4', 'geometrical-figures-c/mixed', 'definitions-properties-tests G,H', 'It’s a kite, so they’re perpendicular.'] ] } ],
  why: 'Finding the triangles is the hard part, so it comes before any writing. Spotting a flaw comes straight after a first proof, while the shape of one is fresh. Definitions, properties and tests are kept apart: a test is a property turned round, and it may not be true.',
  move: 'Step 5 can open the topic. Step 4 can be used as a starter at any time. Similar triangles in step 3 can wait until congruent ones are secure.',
  short: 'Do steps 1, 2, 3, 5, 6 and 7, and only the tabs in bold.',
  hand: 'Write a proof on strips, one line on each, with the reasons on separate strips. Pairs put them in order. Is there more than one order that works?',
  levels: '**Support**: choose each line from a bank. **Stretch**: click the figure to write it, or find a second proof of the same thing.',
  words: 'Give the reason on the same line: **common side**, **alternate angles, AB ∥ DC**. Say “**so it has to be**”, not “so it looks”.' },

{ code: 'MA5-CIR-P-01', back: true, slug: 'circle-geometry', name: 'circle geometry', lessons: '18 to 22', after: ['MA5-GEO-P-01', 'MA5-GEO-P-02'], next: [],
  idea: 'Every radius of a circle is the same length. Draw the radii, and the isosceles triangles do the rest.',
  groups: [
    { t: 'Chords, and the angles on an arc', ids: ['angle-chord'], steps: [
      ['Which line is which?', 'find-the-centre 1*', '', 'chords-and-angles-in-circles A', 'It cuts twice, so it’s a secant.'],
      ['Where does the line from the centre land?', 'find-the-centre 2* 3*', 'chords-and-the-centre', 'chords-and-angles-in-circles B,C', 'In the middle of the chord.'],
      ['Three points. Where is the centre?', 'find-the-centre 5*', '', 'chords-and-angles-in-circles E', 'The same distance from all three.'],
      ['Which arc is the angle standing on?', 'follow-the-arc 1* 2*', '', 'chords-and-angles-in-circles F,G', 'Follow its arms to the circle.'],
      ['Slide it round. What stays the same?', 'follow-the-arc 3*', 'angles-on-an-arc', 'chords-and-angles-in-circles H', 'Same arc, so the same angle.'],
      ['What if all four corners are on it?', 'follow-the-arc 4* 5', 'cyclic-quadrilaterals', 'chords-and-angles-in-circles I,J', 'Two arcs make the whole circle.'] ] },
    { t: 'Lines that touch, and lines that cross', ids: ['tangent-secant'], steps: [
      ['What if it only just touches?', 'find-the-centre 4*; just-touching 1*', 'tangents-and-secants/tangents', 'chords-and-angles-in-circles D; tangents-and-secants A,B', 'The radius meets it at 90°.'],
      ['The chord turns into a tangent. And the angle?', 'just-touching 2* 3 4', 'the-alternate-segment', 'tangents-and-secants C,D,E,F', 'It’s the one in the other segment.'],
      ['Turn the chord. What stays the same?', 'same-product 1* 2* 3*', '', 'tangents-and-secants G,I,J,K', 'The two parts multiply to the same.'],
      ['Which lengths go in?', 'same-product 4 5', 'products-of-lengths', 'tangents-and-secants H,L', 'The outside part times the whole.'] ] },
    { t: 'Prove it', ids: ['angle-chord', 'tangent-secant'], steps: [
      ['Which line would help?', 'prove-it-in-circles 1* 2*', 'circle-proofs/circle-proofs', 'measurement-space/circle-proofs A,B,C', 'Draw a radius to each point.'],
      ['Which theorem, and is it used properly?', 'prove-it-in-circles 3* 4 5', 'which-theorem', 'measurement-space/circle-proofs E,F,H', 'They don’t stand on the same arc.'] ] } ],
  why: 'Halving a chord comes first: it is congruent triangles in a circle, and it finds the centre. Every angle theorem then comes from the angle at the centre. A tangent is where a chord slides until its ends meet, so the alternate segment theorem follows from “same arc”.',
  move: 'Products of lengths (steps 9 and 10) need only similar triangles, so they can go earlier. Proofs in step 11 can be used beside each theorem as you meet it, and that suits a strong class.',
  short: 'Do steps 1, 2, 4, 5, 6, 7, 8, 9 and 11, and only the tabs in bold.',
  hand: 'Fold a paper circle twice to find its centre. Then put two pins on the edge of a circle and slide the corner of a card round between them: which curve does it draw?',
  levels: '**Support**: one step, with the arc coloured. **Stretch**: find x two different ways, or say what goes wrong when the centre is outside the angle.',
  words: 'Ask “**which arc is it standing on?**” before naming any theorem. Give each reason in full, not by a nickname.' },

{ code: 'MA5-NET-P-01', slug: 'introduction-to-networks', name: 'introduction to networks', lessons: '10 to 12', after: [], next: [],
  idea: 'Forget how far and which shape. In a network, only the joins matter: which dots there are, and which of them are joined.',
  groups: [
    { t: 'Only the joins matter', ids: ['graphs-networks'], steps: [
      ['Can you cross every bridge just once?', 'only-the-joins-matter 1*', '', 'networks-trails-and-bridges D', 'We tried everything. Nobody can.'],
      ['What are the dots? What are the lines?', 'only-the-joins-matter 2* 5', '', 'networks-trails-and-bridges A,C', 'Airports, and flights between them.'],
      ['How many edges end here?', 'only-the-joins-matter 3*', '', 'networks-trails-and-bridges B,F', 'Every edge has two ends, so it’s even.'],
      ['Is it the same network?', 'only-the-joins-matter 4*; square-sum-chain', 'vertices-edges-and-degree', 'networks-trails-and-bridges E', 'The same joins, so yes.'] ] },
    { t: 'Don’t lift the pen', ids: ['eulerian'], steps: [
      ['What would you call that walk?', 'every-bridge-once 1 2*', '', 'networks-trails-and-bridges G,H,I', 'It used an edge twice: not a trail.'],
      ['Which can you draw in one go?', 'every-bridge-once 3* 4*', '', 'networks-trails-and-bridges J,L,N', 'You go in and come out, so it’s two.'],
      ['So why can nobody do Königsberg?', 'every-bridge-once 5*', 'trails-and-bridges', 'networks-trails-and-bridges K,M', 'All four have an odd number.'] ] },
    { t: 'Nothing crosses', ids: ['planar-euler'], steps: [
      ['Can you untangle it?', 'untangle-it 1* 2*', '', 'planar-graphs-and-eulers-formula A,B', 'Not this one. You always cross once.'],
      ['Add one edge. What else changes?', 'untangle-it 3* 4*', '', 'planar-graphs-and-eulers-formula C,D,E', 'One more edge, one more face.'],
      ['What can the formula tell you?', 'untangle-it 5', 'planar-graphs-and-eulers-formula', 'planar-graphs-and-eulers-formula F,G,J', 'There can’t be a graph like that.'] ] } ],
  why: 'The bridges are tried before there are any words for them, and the topic then builds what is needed to settle it. NESA lists planar graphs second. Here Königsberg is settled first, while the puzzle is still open, and planar graphs follow.',
  move: 'Planar graphs (steps 8 to 10) stand alone and can go before step 5. The topic needs nothing from any other, so it suits the end of a term. [Number Sum Chain](square-sum-chain) makes a good starter.',
  short: 'Do steps 1, 2, 3, 6, 7, 8 and 9, and only the tabs in bold.',
  hand: 'Chalk the seven bridges on the playground and walk them, with the [lesson plan](/interactive-tools/stage-5/measurement-space/every-bridge-once/lesson-plan.html). Then give out [three houses, three services](/worksheet-creators/stage-5/measurement-space/planar-graphs-and-eulers-formula.html?types=N).',
  levels: '**Support**: colour the ends of the edges as you count them. **Stretch**: draw a network with exactly these degrees, or say why nobody can.',
  words: 'Say **vertex**, **edge** and **degree** from the first lesson. Ask “**did it use an edge twice? a vertex twice? is it back at the start?**”' },
];
