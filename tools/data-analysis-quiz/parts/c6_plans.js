/* =====================================================================
   THE PAPERS: ten a level. The ladder is what has to be noticed, not
   bigger numbers: at Sweet and Mild the sums are small and there is no
   calculator, so the method comes first (Jeff, 24 Dec 2026); from Medium
   the data are longer and the calculator is there. Within a paper no two
   questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tMean === "function") PLANS_Q.wt = {
  sweet:[tMean, tMed, tMode, tRange, tBal, tWhich, tBuild, tErr, tMean, tSay],
  mild:[tMed, tMean, tMode, tMiss, tWhich, tRange, tBal, tErr, tBuild, tWord],
  medium:[tMean, tMed, tWord, tFour, tMiss, tDig, tBuild, tErr, tSay, tMode],
  spicy:[tFour, tMean, tErr, tMed, tMiss, tBuild, tDig, tSay, tFour, tBuild]
};
if(typeof mSee === "function") PLANS_Q.wm = {
  sweet:[L_(mSee, "out"), mMove, mName, mWhy, L_(mSee, "gap"), mUse, mAdd, mNew, mDo, mMove],
  mild:[mMove, L_(mSee, "gap2"), mUse, mNew, mWhy, mPull, mAdd, mDo, mMove, mUse],
  medium:[L_(mMove, "grp"), mIs, mUse, mNew, mAdd, mDo, mBack, mUse, L_(mMove, "far"), mMore],
  spicy:[L_(mMove, "grp"), mUse, mAdd, mNew, mIs, mBack, mUse, mAdd, L_(mMove, "grp"), mMore]
};
if(typeof cShape === "function") PLANS_Q.wc = {
  sweet:[cWhich, cCs, cShape, cComp, cPop, L_(cTfc, "T"), cPick, cWhy, L_(cTfc, "C"), cBias],
  mild:[cShape, cComp, cCs, L_(cTfc, "F"), cEst, cPick, cWhy, cBias, L_(cTfc, "C"), cDec],
  medium:[cShape, cMeas, cTfc, cCsWhy, cPick, cEst, cSmp, cComp, L_(cTfc, "C"), cDec],
  spicy:[cShape, L_(cTfc, "C"), cPick, cMeas, cDec, cEst, cCsWhy, cTfc, cComp, cBias]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["wt", "wm", "wc", "wt", "wm", "wc", "wt", "wc", "wm", "wt"];
const freshPaper = () => {};
