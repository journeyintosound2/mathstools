/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea on a clear
   picture; Mild, lines that go down, starts that aren't zero, and the
   first mistakes; Medium, read it without the steps, and say what a
   number means; Spicy, where a model stops, two relationships at once,
   and working backwards.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof gWhich === "function") PLANS_Q.rg = {
  sweet:[L_(gWhich, "stop"), gRead, L_(gPart, "still"), gRate, gFast, L_(gWhich, "one"), gSame, gDraw, gMean, gSpeed],
  mild:[L_(gWhich, "back"), gRead, L_(gPart, "down"), gSpeed, gQuick, gDraw, L_(gRate, true), gFast, gSteeper, gMis],
  medium:[L_(gWhich, "change"), gTotal, L_(gSpeed, true), gMeet, L_(gFill, "step"), gTwo, L_(gRate, true), gDraw, ANY(gDouble, gSteeper), gMis],
  spicy:[L_(gWhich, "curve"), gAvg, gMeet, L_(gFill, "curve"), gStop, gTimes, gTax, gGlass, gCan, gMis]
};
if(typeof iGrad === "function") PLANS_Q.ip = {
  sweet:[iGrad, iSign, iMid, L_(iDist, "trip"), iRamp2, iLevel, iSame, iRoof, iPlotMid, iMean],
  mild:[iGrad, iMid, iSort, L_(iDist, "trip"), iRamp2, iPlotGrad, iSame, iCity, iBack, iMis],
  medium:[iGrad, iMid, L_(iDist, "root"), iBack, iRampN, iDbl, iWhich, iMap, iPlotGrad, iMis],
  spicy:[iForm, iUnk, L_(iDist, "root"), iBack, iMap, iShape, iWhich, iDbl, iColl, iMis]
};
if(typeof sTable === "function") PLANS_Q.ss = {
  sweet:[sChart, sStory, sRead, sMeanN, sTable, sHV, sDraw, sPair, sGraphS, sOn],
  mild:[sTable, sStory, sRead, sMeanN, sDraw, sDbl, sPick, sHV, sJoin, sMis],
  medium:[sRead, sStory, sTable, sDbl, sDraw, sZero, sOn, sMeanN, sPick, sMis],
  spicy:[sEqn2, sZero, sRead, sStop, sTable, sHV, sTemp, sDraw, sProd, sMis]
};
if(typeof pKind === "function") PLANS_Q.pp = {
  sweet:[pParG, pGap, pPick, pHV, pKind, pPerpG, pSortP, pDrawP, pEqnP, pTurn],
  mild:[pKind, pPerpG, pEqnP, pHV, pParG, pDrawP, pPick, pGap, pSortP, pMis],
  medium:[pKind, pEqnP, pPerpG, pEqnX, pSortP, pDrawX, pGap, pRight, pHV, pMis],
  spicy:[pEqnX, pKind, pRight, pQuad, pK, pEqnP, pDrawX, pGap, pSortP, pMis]
};
if(typeof mTwo === "function") PLANS_Q.mx = { sweet:[mTwo, mWhich], mild:[mTwo, mWhich, mInt], medium:[mCross, mTwo, mInt, mSim], spicy:[mCross, mSim, mInt, mBack] };
/* the mixed quiz: which paper each question comes from (mx: two relationships at once, only here) */
const MIXPAT = { sweet:["rg", "ip", "ss", "mx", "pp", "rg", "ss", "ip", "mx", "ss"], mild:["ss", "ip", "rg", "mx", "pp", "ss", "ip", "mx", "rg", "pp"], medium:["rg", "ss", "mx", "ip", "pp", "mx", "ss", "rg", "mx", "pp"], spicy:["mx", "ip", "ss", "mx", "pp", "rg", "mx", "ip", "ss", "mx"] };
