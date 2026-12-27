/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "eo-list":"Listing every outcome", "eo-count":"Counting outcomes", "eo-tap":"Finding an event", "eo-chance":"A chance from every outcome", "eo-kept":"When the first one is kept", "eo-why":"Comparing events", "eo-make":"Making a fair game", "eo-mis":"Explaining what is true and what isn’t",
  "ss-people":"People on a tree", "ss-area":"A share of a share as an area", "ss-both":"The chance of both", "ss-way":"Choosing the calculation", "ss-one":"Exactly one", "ss-kept":"Put back or keep", "ss-dep":"Independent or dependent", "ss-bag":"Two from a bag", "ss-tree":"Which tree fits?", "ss-back":"Finding a missing chance", "ss-price":"A price that breaks even", "ss-three":"Three in a row", "ss-make":"Making chances that fit", "ss-mis":"Explaining mistakes with shares",
  "al-word":"At least, at most and the opposite", "al-left":"Who is left?", "al-ch":"The chance of at least one", "al-due":"Is it due?", "al-back":"Back-ups", "al-bag":"At least one from a bag", "al-cmp":"One better go, or more goes", "al-few":"How many goes?", "al-two":"At least two of three", "al-find":"Finding the chance of one go", "al-make":"Making a plan", "al-mis":"Explaining mistakes with at least one",
  "sm-stand":"Choosing a stand-in", "sm-plan":"Planning a simulation", "sm-run":"Reading the goes", "sm-est":"Estimating and predicting", "sm-luck":"Luck and the number of goes", "sm-wrong":"What is wrong with the plan?", "sm-exact":"Against the exact chance", "sm-mis":"What is always true about simulations",
  "mx-way":"Choosing the way in", "mx-other":"Chance with area, money and algebra"
};
const SUB = {
  eo:"Ten questions on listing every outcome: on a list, a grid or a tree. Then count the ones that win.",
  ss:"Ten questions on one thing, then another. The chance of both is a share of a share.",
  al:"Ten questions on at least one. Find the people with none, and take them from everyone.",
  sm:"Ten questions on planning a simulation, running it, and deciding how far to trust it.",
  mix:"Ten questions from the whole topic: outcomes, trees, at least one, and simulations."
};
const DESC = {
  eo:{ sweet:"Two spinners, two coins and a grid to tap.", mild:"Two dice and three coins. Which outcomes count?", medium:"Counters that are kept, unequal spinners and fair games.", spicy:"Make a game fair, and say what is always true." },
  ss:{ sweet:"100 people walk along a tree. Where do they end up?", mild:"People, then chances. Put the counter back, or keep it.", medium:"Chances only. Find the one that is missing.", spicy:"Work backwards, and make a stall of your own." },
  al:{ sweet:"What does “at least one” mean, and who is left?", mild:"Take the ones with none from 1. Back-ups and bags.", medium:"How many goes do you need? At least two of three.", spicy:"Spend $10 well, and find the chance of one go." },
  sm:{ sweet:"Choose a stand-in, and read a few goes.", mild:"Plan it, run it, and say how much luck there is.", medium:"Numbers 00 to 99, graphs, and plans that go wrong.", spicy:"Events that depend on each other, and working backwards." },
  mix:{ sweet:"Pictures, people and stand-ins from the whole topic.", mild:"Grids, trees, at least one, and simulations.", medium:"Choose the way in. Chances only.", spicy:"Work backwards, and chance with area, money and algebra." }
};
