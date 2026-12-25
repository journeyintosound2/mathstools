/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The levels change
   HOW YOU KNOW, not how big the picture is: Sweet, try it; Mild, count
   it; Medium, say so before you try; Spicy, make one, or say why it can't
   be done.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof nwWhat === "function") PLANS_Q.nw = {
  sweet:[nwWhat, nwCount, nwDeg, nwTap, nwList, nwMake, nwWord, nwCut, nwSame, nwMis],
  mild:[nwWhat, nwCount, nwDeg, nwMap, nwTap, nwSum, nwMake, nwSame, nwCut, nwMis],
  medium:[nwWhat, nwDeg, nwSum, nwCan, nwMatch, nwMake, nwTab, ANY(nwMap, nwAll), nwCut, nwMis],
  spicy:[nwWhat, nwSum, nwMake, nwSame, nwMatch, nwAll, ANY(nwCut, nwTap), ANY(nwTab, nwDeg), nwMap, nwMis]
};
if(typeof tbCon === "function") PLANS_Q.tb = {
  sweet:[tbCon, tbSeq, tbThree, tbMake, tbTrace, tbOdd, tbCut, tbKon, tbTrue, tbMis],
  mild:[tbCon, tbThree, tbName, tbMake, tbOdd, tbCan, tbTrace, tbStart, tbKon, tbMis],
  medium:[tbCut, tbName, tbMake, tbCan, tbDeg, tbStart, tbTrace, tbJoin, ANY(tbCtx, tbTrue), tbMis],
  spicy:[tbMake, tbFix, tbDeg, tbName, tbLeast, tbTrace, tbCtx, tbKon, tbTrue, tbMis]
};
if(typeof plIs === "function") PLANS_Q.pl = {
  sweet:[plCross, plIs, plUnt, plFace, plPick, plTab, plEul, plAdd, plSol, plMis],
  mild:[plIs, plUnt, plFace, plPick, plTab, plEul, plAdd, plBuild, plSol, plMis],
  medium:[plOne, plNever, plFace, plEul, plCould, plBuild, plDeg, plTwo, plCtx, plMis],
  spicy:[plNever, plProof, plBuild, plDeg, plCould, plTwo, plCtx, plAlg, plOne, plMis]
};
if(typeof mxProb === "function") PLANS_Q.mx = { sweet:[mxProb, mxMean, mxPrism], mild:[mxMean, mxProb, mxPrism], medium:[mxEq, mxProb, mxRate, mxPrism], spicy:[mxEq, mxPrism, mxSubj, mxProb] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["nw", "tb", "mx", "pl", "nw", "tb", "mx", "pl", "tb", "pl"], mild:["nw", "mx", "tb", "pl", "nw", "mx", "tb", "pl", "tb", "pl"], medium:["mx", "nw", "tb", "pl", "mx", "tb", "pl", "nw", "mx", "pl"], spicy:["mx", "tb", "pl", "nw", "mx", "pl", "tb", "mx", "nw", "pl"] };
