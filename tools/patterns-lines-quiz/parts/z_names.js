/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pl-read":"Reading a point", "pl-plot":"Plotting a point", "pl-btw":"Between the grid lines", "pl-way":"Across first, then up or down", "pl-axis":"Points on an axis", "pl-rect":"Corners of a rectangle", "pl-scale":"Scales on the axes", "pl-clue":"Finding a point from another one", "pl-order":"Decimals in order on an axis", "pl-share":"What do the points share?", "pl-mis":"Explaining mistakes with points",
  "pr-add":"What gets added each time?", "pr-zero":"What is figure 0?", "pr-table":"Tables", "pr-words":"The rule in words", "pr-eqn":"Writing the rule as an equation", "pr-far":"A figure that is far away", "pr-back":"Which figure is it?", "pr-dbl":"Is it twice as many?", "pr-two":"Figure 1 or figure 0?", "pr-down":"Going down, and where it stops", "pr-pic":"Which pattern is it?", "pr-lin":"The same each time, or not?", "pr-mis":"Explaining mistakes with patterns",
  "fw-start":"Where is the start?", "fw-step":"Where is the step?", "fw-toeq":"From a graph, table or pairs to an equation", "fw-tograph":"From an equation to a graph", "fw-totab":"From an equation to a table", "fw-match":"The same relationship, shown another way", "fw-lie":"Which one doesn’t belong?", "fw-chg":"Change one thing: what stays?", "fw-story":"The start and the step in a story", "fw-miss":"A missing number", "fw-mis":"Explaining mistakes with the five ways",
  "ls-room":"Room for one more point", "ls-on":"On the line, or not?", "ls-side":"Above or below the line", "ls-solve":"Solving from a graph", "ls-dots":"Dots, or a line?", "ls-stop":"Where does it stop?", "ls-same":"The same step, or the same start?", "ls-race":"When are they level?", "ls-meet":"Where do two lines meet?", "ls-both":"Checking both equations", "ls-deal":"Which deal is better?", "ls-mis":"Explaining mistakes with lines",
  "mx-link":"Putting it together"
};
const SUB = {
  pt:"Ten questions on places on the number plane, also between the grid lines.",
  pr:"Ten questions on patterns. What is there at the start? What gets added each time?",
  fw:"Ten questions on one relationship shown as a pattern, a table, pairs, a graph and an equation.",
  ls:"Ten questions on lines. Is a point on it? Where do two of them meet?",
  mix:"Ten questions from the whole topic: points, patterns, tables, equations and graphs."
};
const DESC = {
  pt:{ sweet:"Whole numbers and halves, to the right of zero and above it.", mild:"Halves, and below zero as well.", medium:"Tenths, and axes that count in fives and tens.", spicy:"Fine scales, halfway points, and distances across zero." },
  pr:{ sweet:"Look at the pictures. Find figure 0 and what is added.", mild:"Tables that start at 1, patterns that go down, and rules.", medium:"Write the rule. Far figures, and back again.", spicy:"Tables with gaps, two rules for one list, and harder patterns." },
  fw:{ sweet:"Tap the start and the step. Match a graph with its equation.", mild:"Go from one to another. Some go down.", medium:"Write the equation, draw the line, and find the one that is wrong.", spicy:"Gaps, halves, and tables with no start in them." },
  ls:{ sweet:"Put a number in, and see if the point is on the line.", mild:"Solve from a graph. Races and fair deals.", medium:"Below zero, and lines that never meet.", spicy:"Meeting places that aren’t whole numbers, and equations to write." },
  mix:{ sweet:"Pictures, tables and short rules.", mild:"Patterns that go down, and lines that cross.", medium:"Write equations, draw lines and solve from a graph.", spicy:"Two ideas in one question." }
};
