/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "rg-which":"Which graph tells the story?", "rg-draw":"Draw a distance–time graph", "rg-part":"What is happening in this part?", "rg-read":"Read a value from a graph", "rg-fast":"Which part is fastest?", "rg-speed":"Speed from a graph", "rg-total":"Distance travelled", "rg-avg":"Average speed", "rg-two":"Two people on one graph",
  "rg-rate":"Find the gradient, with its units", "rg-mean":"What does the gradient mean?", "rg-same":"What stays the same? (a graph)", "rg-dbl":"Double it (a graph)", "rg-scale":"Two graphs, two scales", "rg-stop":"When does the graph stop making sense?", "rg-fill":"Glasses that fill", "rg-can":"Graphs nobody could walk", "rg-tax":"Tax and its gradient", "rg-mis":"Spot the mistake (graphs)",
  "ip-grad":"Gradient of an interval", "ip-sign":"Positive, negative, zero or undefined", "ip-steep":"Which is steeper?", "ip-same":"What stays the same? (triangles on a line)", "ip-mid":"Midpoint", "ip-back":"The other end, from the midpoint", "ip-dist":"Distance between two points", "ip-which":"Which point is closer?", "ip-real":"Ramps, roofs and hills", "ip-mean":"What does this gradient mean?", "ip-dbl":"Double it (an interval)", "ip-form":"Use a formula", "ip-unk":"Find a missing coordinate", "ip-shape":"Shapes on the plane", "ip-plot":"Place a point", "ip-mis":"Spot the mistake (intervals)",
  "ss-same":"What stays the same?", "ss-pair":"For every one, the same amount", "ss-story":"An equation for a story", "ss-graph":"Which graph matches the story?", "ss-mean":"What does this number mean?", "ss-table":"From a table to an equation", "ss-read":"Read the equation from a graph", "ss-draw":"Draw a line", "ss-on":"Is the point on the line?", "ss-pick":"Which line is it?", "ss-hv":"Horizontal and vertical lines", "ss-dbl":"Double x, and…?", "ss-zero":"Where it reaches zero", "ss-stop":"When does it stop making sense?", "ss-join":"Join the dots?", "ss-pts":"A line through two points", "ss-temp":"Two temperature scales", "ss-mis":"Spot the mistake (lines)",
  "pp-kind":"Parallel, perpendicular or neither?", "pp-par":"Gradients of parallel lines", "pp-perp":"Gradients of perpendicular lines", "pp-gap":"The gap between parallel lines", "pp-hv":"Horizontal and vertical lines", "pp-sort":"Sort the lines", "pp-draw":"Draw a parallel or perpendicular line", "pp-eqp":"Equation of a parallel line", "pp-eqx":"Equation of a perpendicular line", "pp-shape":"Right angles and parallelograms", "pp-k":"Find the missing number", "pp-mis":"Spot the mistake (parallel and perpendicular)",
  "mx-two":"Which is cheaper, and when?", "mx-which":"Which relationship is it?", "mx-int":"Simple interest as a line", "mx-sim":"Similar figures as a line", "mx-back":"Work backwards"
};
const DESC = {
  rg:{ sweet:`Which graph tells the story, read a trip, and what stays the same along a line. The teaching tool’s board beside.`,
    mild:`Lines that go down, two people on one graph, and what a steeper line would mean. The board beside.`,
    medium:`Total distance, where two trips meet, graphs with different scales, and a glass that fills. The steps on request.`,
    spicy:`Average speed, curves, tax, and where a model stops making sense. The steps come only after you check.` },
  ip:{ sweet:`Gradient, midpoint and length, one triangle at a time. The teaching tool’s board beside.`,
    mild:`Intervals that go down and cross the axes, the other end from the midpoint, and which ramp is steeper. The board beside.`,
    medium:`Lengths that are square roots, ramps and hills, and double the triangle. The steps on request.`,
    spicy:`The formulas, a missing coordinate, three points in a line, and shapes on the plane. The steps come only after you check.` },
  ss:{ sweet:`What stays the same, a start and a step in a story, and read and draw simple lines. The teaching tool’s board beside.`,
    mild:`Steps that go down, tables, and double ${LV("x")}. The board beside.`,
    medium:`Fractions for steps, where a line reaches zero, and what each number means. The steps on request.`,
    spicy:`A line through two points, a table with gaps, where a model stops, and °C to °F. The steps come only after you check.` },
  pp:{ sweet:`The same step, the same gap, and a quarter turn. The teaching tool’s board beside.`,
    mild:`Parallel, perpendicular or neither, and a parallel line through a point. The board beside.`,
    medium:`Equations that need rearranging, and a perpendicular line through a point. The steps on request.`,
    spicy:`Right angles, parallelograms and missing numbers. The steps come only after you check.` },
  mix:{ sweet:`Graphs, intervals and lines, and two prices to compare. The teaching tools’ boards beside.`, mild:`The same mix, with lines that go down and simple interest as a line. The boards beside.`,
    medium:`Two relationships at once, similar figures as a line, and all four papers. The steps on request.`, spicy:`Compare, work backwards, and say where a model stops. The steps come only after you check.` }
};
const SUB = { rg:"Ten questions about graphs that tell a story.", ip:"Ten questions about the gradient, the midpoint and the length of an interval.", ss:"Ten questions about lines: where they start, and how they step.", pp:"Ten questions about lines that never meet, and lines that meet at right angles.", mix:"Ten questions from all four papers, and some that compare two relationships." };
