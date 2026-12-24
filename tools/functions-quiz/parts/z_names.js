/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "io-pick":"Which one is a function?", "io-arr":"Draw the arrows", "io-is":"Is it a function, and why?", "io-break":"Add a point that spoils it", "io-make":"Points with a domain and a range", "io-vl":"The vertical line test", "io-put":"Find f(3) from a rule", "io-tab":"Find f(3) from a table", "io-read":"Find f(3) from a graph", "io-back":"Work backwards: f(x) = 9", "io-dom":"Set the domain on a graph", "io-ran":"Set the range on a graph", "io-rule":"Domain and range from a rule", "io-real":"A function in a story", "io-unk":"Find what is missing in a rule", "io-mis":"Spot the mistake (functions)",
  "mg-fly":"Two drones", "mg-pt":"Where does the point go?", "mg-slide":"Drag the graph", "mg-which":"Which graph is it?", "mg-plot":"Plot where the corners go", "mg-rule":"Which rule moved it?", "mg-word":"Say it in words", "mg-num":"Find the missing number", "mg-eq":"Write the new equation", "mg-dr":"Domain and range after a move", "mg-sort":"Outside or inside the brackets?", "mg-val":"A value after a move", "mg-back":"Back to the first graph", "mg-same":"Two ways to say it", "mg-real":"Moves in real life", "mg-mis":"Spot the mistake (moving graphs)",
  "rs-ride":"A rule about one number", "rs-test":"Test a point", "rs-draw":"Draw the region", "rs-pts":"Place points in the region", "rs-edge":"Solid or dashed?", "rs-side":"Which region is it?", "rs-story":"An inequality for a story", "rs-one":"Just x or just y", "rs-read":"Read the inequality", "rs-max":"What is possible?", "rs-same":"The same region, written another way", "rs-why":"Which point to test?", "rs-unk":"Find the missing number (regions)", "rs-mis":"Spot the mistake (regions)",
  "mx-si":"Simple interest as a function", "mx-line":"Move a line", "mx-area":"The biggest garden", "mx-reg":"Is a region a function?", "mx-above":"Where is the graph higher?", "mx-root":"Move a graph, move its domain", "mx-vert":"Move a parabola", "mx-grow":"An index law on a graph"
};
const DESC = {
  io:{ sweet:"Arrows from one set to another, a vertical line, f(3), and how far across a graph goes. The teaching tool’s board is beside some of them.",
    mild:"Negative inputs, how low and how high a graph goes, and the first mistakes.",
    medium:"Make your own function, work backwards to two answers, and read a graph that turns. The steps on request.",
    spicy:"Roots, fractions and graphs that go on for ever, a missing rule, and answers that mean nothing. The steps come only after you check." },
  mg:{ sweet:"Two drones, and graphs that slide up, down and across. The teaching tool’s board is beside some of them.",
    mild:"Inside or outside the brackets? Slide it, stretch it, and say what changed.",
    medium:"Graphs with rules, narrower and wider, and the number that is missing. The steps on request.",
    spicy:"Flips, two moves together, and back to a graph you can’t see. The steps come only after you check." },
  rs:{ sweet:"Test a point, then shade the side that is true. The edge is drawn for you. The teaching tool’s board is beside some of them.",
    mild:"Draw the edge as well, and write an inequality for a story.",
    medium:"y on its own, fractions, and regions that are not on the side you expect. The steps on request.",
    spicy:"Negative numbers that turn the sign round, an edge through (0, 0), and what is missing. The steps come only after you check." },
  mix:{ sweet:"Functions, moving graphs and regions, with simple interest and area joined in.",
    mild:"The same mix, with lines that move and the first mistakes.",
    medium:"All three papers, parabolas that move, and where a graph is higher. The steps on request.",
    spicy:"All three papers and earlier topics together. The steps come only after you check." }
};
const SUB = { io:"Ten questions about functions: one input, exactly one output.", mg:"Ten questions about moving graphs: outside the brackets changes the height, inside changes the input.", rs:"Ten questions about regions: an inequality is a test for a point.", mix:"Ten questions from all three papers, and some from earlier topics." };
