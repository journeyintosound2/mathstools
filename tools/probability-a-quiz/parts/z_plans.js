/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it.
   Medium: chances only, and what is missing. Spicy: work backwards, make
   one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  eo:typeof eoMiss === "undefined" ? null : {
    sweet:[eoMiss, eoTap, eoCount, eoTree, eoChance, eoSame, eoKept, eoLikely, eoTap, eoChance],
    mild:[eoTap, eoCount, eoMiss, eoChance, eoTree, eoHalf, eoSame, eoKept, eoThree, eoLikely],
    medium:[eoTap, eoKept, eoUneq, eoFair, eoCount, eoSame, eoThree, eoExpect, eoLikely, eoChance],
    spicy:[eoMake, eoKept, eoThree, eoFair, eoUneq, eoAsn, eoTap, eoCount, eoSame, eoMakeB] },
  ss:typeof ssPeople === "undefined" ? null : {
    sweet:[ssPeople, ssBoth, ssRect, ssRem, ssWay, ssKept, ssMis, ssOne, ssPeople, ssBoth],
    mild:[ssPeople, ssBoth, ssRect, ssKept, ssRem, ssOne, ssTree, ssColour, ssMis, or2(ssWay, ssThree)],
    medium:[ssBoth, ssKept, ssOne, ssColour, ssBack, ssPrice, ssWay, ssThree, ssMis, or2(ssCmp, ssRem)],
    spicy:[ssMake, ssColour, ssFind, ssThree, ssBack, ssAsn, ssPrice, ssMis, ssCmp, or2(ssWay, ssOne)] },
  al:typeof alPhr === "undefined" ? null : {
    sweet:[alPhr, alTap, alLeft, alOpp, alCh, alDue, alCoin, alMis, alBack, alNone],
    mild:[alTap, alLeft, alCh, alOpp, alBag, alCmp, alMis, alBack, alCoin, or2(alDue, alPhr)],
    medium:[alWay, alCh, alBag, alFew, alTwo, alCmp, alMis, alFind, alBack, or2(alOpp, alPhr)],
    spicy:[alPlan, alFew, alFind, alTwo, alAsn, alBag, alDiff, alCmp, alMis, or2(alOpp, alPhr)] },
  sm:typeof smFit === "undefined" ? null : {
    sweet:[smFit, smPaint, smGo, smRead, smEst, smTrust, smFits, smLuckQ, smPred, smWrong],
    mild:[smPaint, smRead, smPlan, smFit, smEst, smGo, smWrong, smTrust, smExact, or2(smPred, smLuckQ)],
    medium:[smBuild, smTwo, smRead, smGraph, smAgain, smExact, smWrong, smPool, smMean, or2(smMore, smPaint)],
    spicy:[smBuild, smDep, smBack, smSure, smAsn, smGraph, smWrong, smExact, or2(smMore, smLuckQ), or2(smTwo, smMean)] },
  mx:typeof mxWay === "undefined" ? null : { sweet:[mxWay, mxArea], mild:[mxWay, mxArea], medium:[mxWay, mxAlg, mxMoney, mxArea], spicy:[mxAlg, mxMoney, mxWay] }
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["eo", "ss", "al", "sm", "ss", "eo", "mx", "al", "sm", "ss"], mild:["ss", "eo", "al", "sm", "ss", "mx", "al", "eo", "sm", "ss"], medium:["ss", "al", "sm", "eo", "mx", "ss", "al", "mx", "sm", "ss"], spicy:["al", "ss", "sm", "mx", "eo", "ss", "al", "mx", "sm", "ss"] };
