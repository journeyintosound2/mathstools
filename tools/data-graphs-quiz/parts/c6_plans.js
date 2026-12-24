/* =====================================================================
   THE PAPERS: ten a level. The ladder is what has to be noticed, not
   bigger numbers. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof kKind === "function") PLANS_Q.kd = {
  sweet:[kKind, kSort, kVar, L_(kKind, true), kGraph, kOdd, kAsk, kUses, kSort, kWho],
  mild:[kSort, kKind, kWho, kUses, kGraph, kAsk, kKind, kOdd, kSort, kGraph],
  medium:[kKind, kSort, kGraph, kWho, kUses, kAsk, kKind, kGraph, kOdd, kSort],
  spicy:[kSort, kKind, kGraph, kWho, kUses, kKind, kGraph, kAsk, kSort, kOdd]
};
if(typeof bCol === "function") PLANS_Q.bg = {
  sweet:[bCol, bPict, bScale, bDot, bLine, bMiss, bBar, bHist, bPie, bFlaw],
  mild:[bCol, bStem, bPict, L_(bAng, "pie"), bLine, bScale, bHist, bDot, bBar, bFlaw],
  medium:[bHist, bStem, bLine, bEdge, bPie, bCol, L_(bAng, "bar"), bPoly, bFlaw, bBar],
  spicy:[L_(bHist, true), bPoly, bPie, bAng, bLine, bStem, bStory, bCol, bBar, bFlaw]
};
if(typeof gRead === "function") PLANS_Q.gs = {
  sweet:[L_(gRead, "read"), gTap, L_(gTfc, "T"), L_(gRead, "unit"), gFair, gPred, L_(gTfc, "C"), gPat, L_(gRead, "two"), gTrick],
  mild:[L_(gRead, "read"), L_(gTfc, "F"), gTap, gPred, L_(gRead, "all"), gFair, L_(gTfc, "C"), L_(gRead, "two"), gPat, gTrick],
  medium:[L_(gRead, "two"), L_(gTfc, "C"), gPred, gSize, L_(gRead, "all"), L_(gTfc, "T"), gFair, L_(gRead, "read", ["pie", "bar", "hist", "line"]), gPred, gHead],
  spicy:[L_(gTfc, "C"), L_(gRead, "two", ["pie", "bar", "hist", "line"]), gPred, gFair, L_(gTfc, "F"), gSize, gFar, L_(gRead, "all"), gHead, gTfc]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["kd", "bg", "gs", "bg", "kd", "gs", "bg", "gs", "kd", "bg"];
/* every paper starts with a clean slate */
const freshPaper = () => { if(typeof kdUsed !== "undefined") kdUsed = new Set(); if(typeof gsUsed !== "undefined"){ gsUsed = []; patUsed = []; fairUsed = []; } };
