/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it. Medium:
   say why first. Spicy: make one, or explain one.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = Object.assign(typeof PLANS_F === "undefined" ? {} : PLANS_F, {
  pp:typeof ppWhole === "undefined" ? null : {
    sweet:[ppWhole, ppTens, ppShade, ppPart, ppFrac, ppSame, ppDrag, ppEasy, ppRead, ppLeft],
    mild:[ppBuild, ppUnit, ppOf, ppFrac, ppLeft, ppCalcW, ppPart, or2(ppDrag, ppShade), ppMis, ppThree],
    medium:[ppCmp, ppMix, ppSwap, ppCalcP, ppPartC, ppPlan, ppUnit, ppMis, ppScale, ppPofP],
    spicy:[ppOver, ppMakeP, ppRest, ppAsn, ppOrd, ppLabel, ppMis, ppAdd, or2(ppOdd, ppSwap), ppUnitC] },
  ud:typeof udChg === "undefined" ? null : {
    sweet:[udOff, udDrag, udPay, udPch, udBack, udHund, udSort, udPicQ, udWhole, udChg],
    mild:[udChg, udPay, udMul, udPch, udWhole, udBack, udMis, udHund, udTab, udDrag],
    medium:[udBefore, udThere, udTwo, udMulC, udPchC, udBackC, udMis, udUndo, udSort, udTab],
    spicy:[udOne, udMakeTwo, udBefore, udAsn, udTwoBack, udMis, udOrder, udMakeS, udBig, udThere] },
  gp:typeof gpAdd === "undefined" ? null : {
    sweet:[gpAdd, gpSort, gpCost, gpEleven, gpSet, gpWhole, gpPicQ, gpDrag, gpStall, gpHow],
    mild:[gpAdd, gpStep, gpBack, gpCost, gpSell, gpBoth, gpSet, gpMis, gpRec, gpStall],
    medium:[gpBackC, gpTrue, gpCostC, gpBigger, gpSet, gpFind, gpMis, gpRec, gpStallC, or2(gpSell, gpBoth)],
    spicy:[gpPco, gpMakePL, gpAsn, gpChain, gpSale, gpMis, gpHalf, gpFind, gpCostC, gpBackC] },
  px:typeof pxChance === "undefined" ? null : { sweet:[pxChance, pxArea, pxData], mild:[pxData, pxChance, pxArea], medium:[pxArea, pxEq, pxData, pxChance], spicy:[pxEq, pxArea, pxData] }
});
/* Mixed: the whole outcome. About half percentages, half fractions and decimals (cm, mn, md, eo and mx are that family's papers) */
const MIXPAT = { sweet:["pp", "cm", "ud", "md", "gp", "mn", "px", "pp", "eo", "ud"], mild:["ud", "mn", "pp", "cm", "gp", "md", "px", "ud", "eo", "pp"], medium:["pp", "md", "ud", "cm", "gp", "mx", "px", "mn", "ud", "gp"], spicy:["ud", "cm", "gp", "md", "pp", "px", "mn", "ud", "eo", "gp"] };
