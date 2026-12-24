/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "fp-which":"Which formula?", "fp-sub":"Put the numbers in", "fp-grad":"The gradient formula", "fp-mid":"The midpoint formula", "fp-dist":"The distance formula, exactly", "fp-why":"Where the formulas come from", "fp-zero":"Level and upright intervals", "fp-end":"Find the other end", "fp-unk":"Find a missing coordinate", "fp-cmp":"Which is longer?", "fp-change":"What changes when points move?", "fp-real":"Formulas in a story", "fp-mis":"Spot the mistake (formulas)",
  "fm-photo":"One photo, no start", "fm-pg":"Point–gradient form", "fm-eq":"From a point and a gradient", "fm-read":"Read the form", "fm-two":"Through two points", "fm-tidy":"Change the form", "fm-int":"Both intercepts", "fm-draw":"Draw the line, from any form", "fm-coats":"Which one is another line?", "fm-which":"What each form shows", "fm-up":"Level and upright lines", "fm-fam":"What do these lines share?", "fm-story":"Two readings, one line", "fm-unk":"Find the missing number", "fm-mis":"Spot the mistake (equations)",
  "sp-say":"Parallel, perpendicular or neither, and why", "sp-par":"Parallel or perpendicular, through a point", "sp-k":"Find k to make lines parallel or perpendicular", "sp-is":"What is it really?", "sp-prove":"A reason for every line", "sp-few":"The fewest checks", "sp-plan":"Is it enough to prove it?", "sp-4":"The missing corner", "sp-sq":"Finish the square", "sp-line":"Three points in line", "sp-kra":"Find k to make a right angle", "sp-tri":"What sort of triangle?", "sp-near":"Which one is closer?", "sp-bis":"Equally far from two points", "sp-mis":"Spot the mistake (proofs)",
  "ms-slide":"Slide (translate)", "ms-flip":"Flip (reflect)", "ms-turn":"Turn (rotate)", "ms-rule":"The rule for a move", "ms-name":"Which move was it?", "ms-back":"Where did it start?", "ms-two":"Two moves in one", "ms-ord":"Does the order matter?", "ms-one":"One point isn’t enough", "ms-sym":"The symmetry of a shape", "ms-mir":"Find the line of symmetry", "ms-gr":"The symmetry of a graph", "ms-tab":"The other half of a graph", "ms-perp":"A quarter turn and the gradient", "ms-mis":"Spot the mistake (moves)",
  "mx-which":"Which idea settles it?", "mx-line":"A line that is moved", "mx-circ":"A circle on its diameter", "mx-area":"Area from exact lengths", "mx-tri":"A line in a triangle", "mx-mir":"Find the mirror"
};
const DESC = {
  fp:{ sweet:"Put the numbers into each formula, then use it. The teaching tool’s board is beside some of them.",
    mild:"The same, with negative coordinates, and the first mistakes.",
    medium:"Halves, fractions and exact lengths with a √, and the reason for each formula. The steps on request.",
    spicy:"Work backwards from a midpoint, a gradient or a distance. The steps come only after you check." },
  fm:{ sweet:"From one photo to an equation: start from any point. The teaching tool’s board is beside some of them.",
    mild:"Negative numbers in the brackets, general form, and both intercepts.",
    medium:"Fractions, changing the form, and drawing a line from the form you are given. The steps on request.",
    spicy:"Work backwards, clear fractions, and see the same line in different forms. The steps come only after you check." }, sp:{ sweet:"Two lines, a shape, three points: guess by eye, then settle it with numbers. The teaching tool’s board is beside some of them.",
    mild:"Negative coordinates, near misses, and a reason for every line.",
    medium:"General form, exact lengths, and the fewest checks that prove it. The steps on request.",
    spicy:"The most special name, every possible corner, and finding k. The steps come only after you check." }, ms:{ sweet:"Drag the flag to where it lands, and drag a line until the shape folds. Whole numbers, first quadrant to start.",
    mild:"All four quadrants, turns either way, and rules in x and y.",
    medium:"Now the numbers: where does a point land, where did it start, and which one move does the job of two?",
    spicy:"More than a full turn, moves in the other order, and symmetry from the equation alone." }, mix:{ sweet:"Two questions on each idea, and two that ask which idea to use. The teaching tools’ boards are beside some of them.",
    mild:"Any order, negative coordinates, and lines that are moved.",
    medium:"Choose the idea yourself: a circle, a triangle, a line on the move. The steps on request.",
    spicy:"Two ideas at once: find the mirror, turn a line, prove it with the fewest checks." }
};
const SUB = { fp:"Ten questions about three formulas: how steep, where halfway is, and how far.", fm:"Ten questions about equations of lines: any point will do, and any form will do.", sp:"Ten questions about proving it: the eye makes a guess, and the numbers settle it.", ms:"Ten questions about slides, flips and turns, and the shapes and graphs they leave the same.", mix:"Ten questions from the whole of linear relationships on the plane." };
