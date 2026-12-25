/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "wp-ask":"What power?", "wp-step":"Count the steps on a ruler", "wp-ten":"How many times as big?", "wp-one":"Logarithms of 1 and of the base", "wp-back":"Logarithms of numbers below 1", "wp-part":"Part of a step: log₈ 4", "wp-low":"A base below 1", "wp-both":"Write it as a power and as a logarithm", "wp-say":"Which one says the same?", "wp-x":"Find x in a logarithm", "wp-none":"Does it have a value?", "wp-btw":"Between which two whole numbers?", "wp-pin":"Place it on the ruler", "wp-tab":"To the nearest tenth, from a table", "wp-inv":"From a logarithm to its number", "wp-cmp":"Which is greatest?", "wp-mis":"Spot the mistake (meaning)",
  "lw-slide":"Slide the rulers", "lw-len":"One logarithm from another", "lw-one":"Make it one logarithm", "lw-pow":"A power inside a logarithm", "lw-val":"Work it out without a calculator", "lw-miss":"Find a missing number", "lw-idx":"Which index law is it?", "lw-res":"Results that are always true", "lw-true":"True or not true?", "lw-apart":"Pull a logarithm apart", "lw-tog":"Put logarithms together", "lw-pq":"Use p and q", "lw-test":"Is it a law? Check with numbers", "lw-mis":"Spot the mistake (laws)",
  "ge-tab":"Swap x and y", "ge-plot":"Plot a logarithm graph", "ge-pick":"Which graph is it?", "ge-feat":"Features of the two graphs", "ge-up":"Increasing or decreasing?", "ge-base":"Find the base from a point", "ge-far":"How far along?", "ge-log":"Solve a logarithm equation", "ge-pow":"Solve a power equation", "ge-law":"Use a law, then solve", "ge-take":"Take logarithms of both sides", "ge-next":"Which line comes next?", "ge-grow":"Growth and decay", "ge-sc":"Scales: how many times as much?", "ge-scb":"Scales: find the reading", "ge-why":"Say why (graphs)", "ge-mis":"Spot the mistake (graphs, equations, scales)",
  "mx-sci":"Logarithms and scientific notation", "mx-idx":"Index laws, then a logarithm", "mx-dig":"How many digits?", "mx-int":"Compound interest: how long?", "mx-root":"Logarithms of surds", "mx-half":"Halving again and again", "mx-dbl":"Doubling again and again"
};
const DESC = {
  wp:{ sweet:"Count the steps from 1, say it as a power and as a logarithm, and place one on the ruler. The teaching tool’s board is beside some of them.",
    mild:"Numbers below 1, find x, and estimate between two whole numbers.",
    medium:"Part of a step, such as log₈ 4, and which logarithms have no value. The steps on request.",
    spicy:"A base below 1, letters, and logarithms with no calculator. The steps come only after you check." },
  lw:{ sweet:"Slide the rulers, then join two logarithms into one. The teaching tool’s board is beside some of them.",
    mild:"Three laws together, the first ones to pull apart, and what isn’t a law.",
    medium:"Letters, p and q, and fractions as answers. The steps on request.",
    spicy:"A base of a, roots, and two laws at once. The steps come only after you check." },
  ge:{ sweet:"Swap x and y to get the graph, solve short equations, and read a scale. The teaching tool’s board is beside some of them.",
    mild:"Plot it, find the base, and solve with one more step.",
    medium:"Use a law first, or take logarithms of both sides. The steps on request.",
    spicy:"A base below 1, growth and decay, and equations with a common base. The steps come only after you check." },
  mix:{ sweet:"All three papers, with index laws and scientific notation joined in.",
    mild:"The same mix, with halving again and again.",
    medium:"All three papers with surds, compound interest and big powers. The steps on request.",
    spicy:"The hardest of each, with exact answers. The steps come only after you check." }
};
const SUB = { wp:"Ten questions on what a logarithm is: it is a power, the number of steps from 1.", lw:"Ten questions on the laws: adding steps multiplies the numbers.", ge:"Ten questions on logarithm graphs, equations and scales.", mix:"Ten questions from all three papers, and some from earlier topics." };
