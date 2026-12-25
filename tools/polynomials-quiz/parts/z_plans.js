/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, a term
   that is missing, and no steps to follow; Spicy, work backwards, 2x − 1,
   and two ideas at once.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof poTen === "function") PLANS_Q.po = {
  sweet:[poTen, poSort, poName, poVal, poSum, poMul, poWhich, poZero, poSum, poMis],
  mild:[poSort, poWhy, poName, poVal, poSum, poMul, poWhich, poZero, poSum, poMis],
  medium:[poWhy, poName, poMake, poVal, poSum, poMul, poBack, ANY(poMiss, poK), poLead, poMis],
  spicy:[poSort, poMake, poVal, poSum, poMul, poBack, poMiss, poK, ANY(poLead, poCan), poMis]
};
if(typeof dvNum === "function") PLANS_Q.dv = {
  sweet:[dvNum, dvWord, dvRem, dvTop, dvGrid, dvStill, dvWrite, dvTen, dvGrid, dvMis],
  mild:[dvWord, dvTop, dvGrid, dvStill, dvLong, dvWrite, dvBack, dvGap, dvRem, dvMis],
  medium:[dvGrid, dvRem, dvLong, dvBack, dvTop, dvExact, dvSwap, dvGrid, ANY(dvWrite, dvGap), dvMis],
  spicy:[dvGrid, dvBack, dvLong, dvExact, dvTop, dvSwap, dvGrid, dvFind, dvRem, dvMis]
};
if(typeof fzZero === "function") PLANS_Q.fz = {
  sweet:[fzZero, fzRem, fzTab, fzSolve, fzMax, fzFac, fzBuild, fzIs, fzRem, fzMis],
  mild:[fzWhich, fzRem, fzIs, fzTab, fzFac, fzSolve, fzCand, fzBuild, fzCount, fzMis],
  medium:[fzRem, fzIs, fzCand, fzK, fzFac, fzSolve, fzCould, fzBuild, ANY(fzBox, fzCount), fzMis],
  spicy:[fzRem, fzK, fzFac, fzSolve, fzBuild, fzCount, fzSolve, fzBox, fzCould, fzMis]
};
if(typeof grZero === "function") PLANS_Q.gr = {
  sweet:[grZero, grStrip, grKind, grEnds, grSk, grWord, grPick, grY, grMv, grMis],
  mild:[grZero, grStrip, grKind, grEnds, grSk, grPick, grY, grMv, grMvP, grMis],
  medium:[grStrip, grLead, grSk, grKind, grPick, grOdd, grEq, grMv, grUp, grMis],
  spicy:[grLead, grStrip, grEq, grSk, grPick, grMv, grUp, grSk, grOdd, grMis]
};
if(typeof mxEleven === "function") PLANS_Q.mx = { sweet:[mxArea, mxEleven, mxSide], mild:[mxEleven, mxSide, mxCube, mxMeet], medium:[mxMeet, mxCube, mxSide, mxBoxZ, mxDis], spicy:[mxBoxZ, mxMeet, mxDis, mxEleven, mxCube] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["po", "gr", "dv", "mx", "fz", "gr", "po", "dv", "mx", "fz"], mild:["po", "dv", "gr", "mx", "fz", "gr", "mx", "fz", "dv", "gr"], medium:["dv", "gr", "mx", "fz", "po", "mx", "gr", "fz", "mx", "gr"], spicy:["mx", "fz", "gr", "mx", "dv", "fz", "mx", "gr", "mx", "po"] };
