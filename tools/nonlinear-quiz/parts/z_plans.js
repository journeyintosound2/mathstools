/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, going down, other starts, the first mistakes; Medium,
   make the graph, and read it without the steps; Spicy, two
   relationships at once, where a model stops, and working backwards.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof rTab === "function") PLANS_Q.wr = {
  sweet:[L_(rTab, "exp"), rStory, L_(rTab, "lin"), rNext, rGraph, L_(rTab, "quad"), rEqn, rBig, rSort, rOdd],
  mild:[rTab, rStory, rNext, rEqn, rPct, rGraph, rWhich, rThree, ANY(rDbl, rOdd), rMis],
  medium:[rTab, rWhich, rStory, rGraph, rFill, rThree, rEqn, rDbl, ANY(rSort, rOdd), rMis],
  spicy:[L_(rTab, "none"), rMatch, rEqn, rBack, rStory, rCmp, rGraph, rShape, rStop, rMis]
};
if(typeof eVal === "function") PLANS_Q.eg = {
  sweet:[eSame, eVal, eZero, eStep, eWhich, eDbl, eTab, ePond, eRead, eAsy],
  mild:[eVal, eNeg, eZero, eTab, eAsy, eHalf, eBase, ePond, eTurn, eMis],
  medium:[ePlot, eVal, eMake, eRead, eHalf, eStory, eTurn, eMean, eDbl, eMis],
  spicy:[eMake, eSolve, eRead, eHalf, ePlot, eVal, eFar, eStory, eStop, eMis]
};
if(typeof pTile === "function") PLANS_Q.pb = {
  sweet:[pTile, pSide, pDraw, ANY(pVal, pOn), pBoth, pPick, ANY(pDbl, pSame), pFeat, pRead, pLift],
  mild:[ANY(pTile, pDraw), pHalf, pVal, pTwo, pCon, ANY(pStretch, pWide), pXint, ANY(pRead, pLift), pBall, pMis],
  medium:[pMake, pXint, pPlot, pRead, pK, pBrake, pFeat, pThrow, ANY(pSame, pDbl, pLess, pTwo, pHalf), pMis],
  spicy:[pMake, pK, pXint, pSum, pPlot, pBrake, pLine, pBridge, pStop, pMis]
};
if(typeof oNext === "function") PLANS_Q.om = {
  sweet:[oLead, L_(oNext, "line"), L_(oNext, "all"), oRule, oHalf, L_(oNext, "front"), oWhy, oGraph, oMult, oBack],
  mild:[oMult, oLead, oRule, oBack, oFull, oDblT, oSort, oCure, oHalf, oMis],
  medium:[oMake, oCure, oEqn, oSlow, oPlan, oDie, oFull, oMean, oBend, oMis],
  spicy:[oPlan, oCatch, oBuy, oEqn, oFull, oBend, oSlow, oCure, oGraph, oMis]
};
if(typeof xInt === "function") PLANS_Q.mx = { sweet:[xCoin, xIndex, xCube], mild:[xInt, xCoin, xIndex, xCar], medium:[xMeet, xArea, xPizza, xInt, xCar], spicy:[xMeet, xArea, xCube, xInt, xPizza] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["wr", "pb", "eg", "mx", "om", "pb", "eg", "wr", "mx", "om"], mild:["eg", "pb", "wr", "mx", "om", "eg", "mx", "pb", "om", "wr"], medium:["pb", "eg", "mx", "om", "wr", "mx", "pb", "eg", "mx", "om"], spicy:["mx", "eg", "pb", "mx", "om", "wr", "mx", "eg", "mx", "pb"] };
