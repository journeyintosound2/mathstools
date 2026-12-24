/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "wr-table":"What stays the same? (a table)", "wr-story":"Which relationship is the story?", "wr-graph":"Which relationship is the graph?", "wr-eqn":"Which relationship is the equation?", "wr-next":"What comes next?", "wr-big":"Which one is bigger in the end?", "wr-pct":"A percentage of what is there now", "wr-sort":"Sort by what stays the same", "wr-odd":"The odd one out", "wr-which":"Which graph tells the story?", "wr-three":"2x, x² and 2ˣ", "wr-dbl":"Double x, and…?", "wr-match":"Two points, three relationships", "wr-fill":"Finish the table", "wr-back":"Work backwards", "wr-cmp":"Compare x² and 2ˣ", "wr-shape":"Formulas from earlier topics", "wr-stop":"When does it stop making sense?", "wr-mis":"Spot the mistake (which relationship?)",
  "eg-val":"A value of an exponential", "eg-zero":"Where it crosses the y-axis", "eg-neg":"Back down the list: zero and negative indices", "eg-tab":"Finish a table of values (exponential)", "eg-step":"One step along the graph", "eg-same":"What stays the same? (exponential)", "eg-which":"Which graph is it?", "eg-asy":"The axis it never reaches", "eg-base":"Two bases", "eg-turn":"A base less than 1", "eg-read":"Read the equation from the graph (exponential)", "eg-make":"Make the graph (exponential)", "eg-plot":"Plot the graph (exponential)", "eg-dbl":"Doubling times", "eg-half":"Half-lives", "eg-pond":"The lily pond", "eg-story":"An exponential equation for a story", "eg-mean":"What does this number mean? (exponential)", "eg-stop":"When does it stop making sense? (exponential)", "eg-far":"A long way ahead", "eg-solve":"Which index?", "eg-mis":"Spot the mistake (exponential)",
  "pb-tile":"The next border of a square", "pb-val":"A value of a quadratic", "pb-both":"The same on both sides", "pb-pick":"Which parabola is it?", "pb-dbl":"Double x, and…? (quadratic)", "pb-feat":"What can you see? (features of a parabola)", "pb-read":"Read the equation from the graph (parabola)", "pb-lift":"Move it up or down", "pb-on":"Is the point on the parabola?", "pb-con":"Concave up or concave down?", "pb-wide":"Wide or narrow?", "pb-xint":"Where it crosses the x-axis", "pb-str":"Stretch every height", "pb-same":"What stays the same? (quadratic)", "pb-make":"Make the graph (parabola)", "pb-plot":"Plot the graph (parabola)", "pb-k":"An equation from points", "pb-brake":"Braking distances", "pb-ball":"A falling ball", "pb-throw":"Over the fence?", "pb-bridge":"A bridge", "pb-line":"Where is it this high?", "pb-sum":"Add the odd numbers", "pb-stop":"When does it stop making sense? (quadratic)", "pb-mis":"Spot the mistake (parabolas)",
  "om-next":"The next day", "om-lead":"Which town is ahead?", "om-half":"When was it half of the town?", "om-rule":"From a rule to an equation", "om-why":"Why does it grow so fast?", "om-mult":"What is it multiplied by each day?", "om-sort":"Which kind of relationship? (outbreak)", "om-graph":"Which graph? (outbreak)", "om-back":"How many days ago?", "om-full":"When has it reached everyone?", "om-dbl":"It doubles every few days", "om-cure":"Does it keep up?", "om-plan":"Make a plan", "om-make":"Make the graph (outbreak)", "om-eqn":"An equation for an outbreak", "om-slow":"Slow it down", "om-die":"Fewer and fewer", "om-mean":"What does this number mean? (outbreak)", "om-plans":"Two plans", "om-buy":"Twice as many", "om-bend":"Why it has to bend", "om-mis":"Spot the mistake (outbreak)",
  "mx-int":"Simple or compound interest?", "mx-area":"The biggest rectangle", "mx-meet":"Where a line meets a curve", "mx-coin":"Chance, again and again", "mx-cube":"Twice as wide: length, area and volume", "mx-index":"An index law on the graph", "mx-pizza":"Which is the better value?", "mx-car":"A car that loses value"
};
const DESC = {
  wr:{ sweet:"Take away, then divide. What stays the same? Stories, tables and graphs that go up. The teaching tool’s board beside.",
    mild:"Going down, a percentage of what is there now, and the first mistakes. The board beside.",
    medium:"Choose the graph, finish a table, and say what doubling does. The steps on request.",
    spicy:"None of the three, two points that aren’t enough, and work backwards. The steps come only after you check." },
  eg:{ sweet:"Go up by multiplying, the point every graph shares, and the axis none of them reaches. The teaching tool’s board beside.",
    mild:"Zero and negative indices, bases less than 1, and the first half-lives. The board beside.",
    medium:"Plot a graph, make one by dragging, and turn a story into an equation. The steps on request.",
    spicy:"Make a graph from two points, find the index, and say where a model stops. The steps come only after you check." },
  pb:{ sweet:"Squares that grow, the same on both sides, and a parabola that moves up and down. The teaching tool’s board beside.",
    mild:"Stretch it, flip it, and find where it crosses the axis. The board beside.",
    medium:"Make a parabola by dragging it, plot one, and use one for brakes and balls. The steps on request.",
    spicy:"An equation from two facts, a bridge, and add up the odd numbers. The steps come only after you check." },
  om:{ sweet:"Three towns, three ways to spread. What happens the next day, and who is ahead in the end? The teaching tool’s board beside.",
    mild:"Find the multiplier, work backwards, and see when it reaches everyone. The board beside.",
    medium:"Make a plan that keeps up, write the equation, and slow it down. The steps on request.",
    spicy:"Two plans to compare, twice as many doses, and why every outbreak has to bend. The steps come only after you check." },
  mix:{ sweet:"Parabolas, exponential graphs, outbreaks, and which is which. The teaching tools’ boards beside.",
    mild:"The same mix, with negative indices, interest and the first mistakes. The boards beside.",
    medium:"Make a graph, meet a line with a curve, and find the biggest rectangle. The steps on request.",
    spicy:"All four papers and earlier topics together. The steps come only after you check." }
};
const SUB = { wr:"Ten questions about linear, quadratic and exponential relationships. Every answer needs its reason.", eg:"Ten questions about exponential graphs, doubling times and half-lives.", pb:"Ten questions about parabolas: their shape, their equations, and where you find them.", om:"Ten missions in made-up towns, with zombies and a viral video.", mix:"Ten questions from all four papers, and some from earlier topics." };
