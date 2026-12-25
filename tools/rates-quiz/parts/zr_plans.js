/* =====================================================================
   THIS FAMILY'S PAPERS — ten a level, in the order of the lesson.
   How Is It Changing? Sweet: which way, and what the steps do; constant
   rates; short trips. Mild: the names, steps that aren't 1 apart, 10 km/h
   more. Medium: the graph alone, two parts, trips that come back, what
   could come next. Spicy: tables that aren't evenly spaced, the same story
   told the other way, direct against inverse, no graph for the 10 km/h.
   Draw the Change. Sweet: plan it, bend it, one part with its steps
   showing. Mild: the names, and the last part of a graph. Medium: no steps
   to help, two or three parts, containers and trips. Spicy: longer trips,
   the other side of a story, and a graph that says something else.
   ===================================================================== */
if(typeof hcWay === "function") PLANS_Q.hc = {
  sweet:[hcWay, hcRate, hcSteps, hcName, hcConst, hcTrip, hcGraph, hcFast, hcStory, hcMis],
  mild:[hcName, hcRate, hcSteps, hcMean, hcConst, hcTrip, hcTen, hcFast, hcStory, hcMis],
  medium:[hcName, hcRate, hcTab, hcMean, hcTrip, hcTwo, hcTen, hcNext, hcStory, hcMis],
  spicy:[hcTab, hcRate, hcTwo, hcOpp, hcTrip, hcVs, hcTen, hcNext, hcStory, hcMis]
};
if(typeof dcPlan === "function") PLANS_Q.dc = {
  sweet:[dcPlan, dcBend, dcPick, dcDraw, dcPlot, dcJar, dcBend, dcDraw, dcLook, dcDraw],
  mild:[dcPlan, dcBend, dcDraw, dcPick, dcPlot, dcJar, dcDraw, dcPart, dcLook, dcDraw],
  medium:[dcPlan, dcDraw, dcPick, dcPart, dcJarD, dcMulti, dcSay, dcTrip, dcLook, dcMulti],
  spicy:[dcPick, dcMulti, dcJarD, dcTrip, dcOther, dcSay, dcMulti, dcPart, dcLook, dcTrip]
};
/* Mixed: both outcomes in turn, then questions that need the two ideas together */
if(typeof rxStory === "function"){
  PLANS_Q.mx = { sweet:[rxStory, rxLine], mild:[rxStory, rxTrue, rxLine], medium:[rxStory, rxTrue, rxDrop], spicy:[rxDrop, rxTrue, rxLine] };
  Object.assign(MIXPAT, { sweet:["kd", "hc", "fk", "dc", "cg", "hc", "kd", "dc", "mx", "mx"], mild:["kd", "hc", "fk", "dc", "cg", "hc", "mx", "dc", "fk", "mx"], medium:["fk", "hc", "cg", "dc", "kd", "mx", "hc", "dc", "mx", "mx"], spicy:["fk", "hc", "cg", "dc", "kd", "mx", "hc", "dc", "mx", "mx"] });
}
