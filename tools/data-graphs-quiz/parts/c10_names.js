/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the two-part counts, and
   what each level says in the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "kd-kind":"The kind of data, and why", "kd-sort":"Sort the variables", "kd-var":"Name the variable", "kd-uses":"What makes sense with the answers", "kd-ask":"Choose the question to ask", "kd-who":"Who is right about the kind?", "kd-odd":"Which variable is different?", "kd-graph":"Choose a graph, and why",
  "bg-col":"Draw a column graph", "bg-pict":"Draw a pictogram", "bg-dot":"Draw a dot plot", "bg-stem":"Draw a stem-and-leaf plot", "bg-hist":"Draw a histogram", "bg-poly":"Draw a frequency polygon", "bg-line":"Draw a line graph", "bg-bar":"Draw a divided bar graph", "bg-pie":"Draw a sector graph",
  "bg-ang":"Angles and lengths of shares", "bg-scale":"Choose a scale or a key", "bg-edge":"A value on the edge of a class", "bg-miss":"What is missing from the graph?", "bg-flaw":"Find the mistake in a graph", "bg-story":"Plan an infographic",
  "gs-unit":"What one gap, symbol or dot stands for", "gs-read":"Read a value", "gs-two":"Compare or combine values", "gs-all":"Questions about the whole graph", "gs-tap":"Find the part that answers", "gs-tfc":"True, false or can’t tell, with evidence", "gs-pat":"Name the pattern", "gs-pred":"Predict with a sensible range", "gs-far":"How far to trust a pattern",
  "gs-fair":"Is the graph fair, and why?", "gs-trick":"What makes it misleading?", "gs-head":"A headline the numbers support", "gs-size":"How big it looks, how big it is"
};
/* the two-part questions, counted on their own: the mark needs both parts */
const RCAT_NAMES = { "dx-choice":"Two-part questions: the choice on its own", "dx-ev":"Two-part questions: the choice with the right reason or evidence" };
const DESC = {
  kd:{ sweet:"Numerical or categorical, with a reason from two. Clear examples. The path beside every question.", mild:"Discrete or continuous, nominal or ordinal, with a reason. The first tricky ones. The path beside every question.", medium:"All four kinds together, with four reasons to choose from. The path on request.", spicy:"The ones that fool people: postcodes, places in a race, ages. The model comes only after you check." },
  bg:{ sweet:"Draw seven kinds of graph from a table. The values show as you drag. A worked example beside.", mild:"Read the scale yourself, work out one share, order the leaves. A worked example beside.", medium:"Tally marks, a missing reading, a polygon, and angles to work out. A worked example on request.", spicy:"From the raw values to the finished graph, scales in 10s and 20s, and angles worked backwards. The model comes only after you check." },
  gs:{ sweet:"Read and tap four kinds of graph, true or false with evidence, and spot an unfair graph. The graph and its steps beside.", mild:"All eight kinds of graph, patterns that repeat or level off. The graph and its steps beside.", medium:"Type the values, harder statements, how big it looks and how big it is. The steps on request.", spicy:"Statements that sound true, patterns with nothing to follow, fair and unfair together. The steps come only after you check." },
  mix:{ sweet:"Kinds of data, graphs to draw, and graphs to read. A model beside.", mild:"The same mix with more kinds of graph. A model beside.", medium:"All of it, with values to type and angles to work out. The model on request.", spicy:"The hardest of all three. The model comes only after you check." }
};
const SUB = { kd:"Ten questions on kinds of data and the graphs that suit them.", bg:"Ten questions. In most of them you draw the graph on the screen.", gs:"Ten questions on reading graphs, predicting from them, and deciding whether they are fair.", mix:"Ten questions: kinds of data, graphs to draw, and graphs to question." };
