/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it. Medium:
   say why first. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  cm:typeof cmRope === "undefined" ? null : {
    sweet:[cmCut, cmRope, cmTop, cmMixed, cmArrow, cmHalf, cmShade, cmSquare, cmPlace, cmOrd],
    mild:[cmHcf, cmJoin, cmMiss, cmMult, cmDecL, cmImp, cmPlace, cmEqual, cmOne, cmOrd],
    medium:[cmWay, cmDen, cmNeg, cmBoth, cmMis, cmPlace, cmSteps, cmBtwD, cmShadeB, cmOrd],
    spicy:[cmBtwF, cmVia, cmDigits, cmRec, cmFits, cmAsn, cmZoom, cmBest, level => half() ? cmMis(level) : cmBtwD(level), cmOrd] },
  mn:typeof mnOne === "undefined" ? null : {
    sweet:[mnOne, mnName, mnAddS, mnFill, mnParts, mnSubS, mnLand, mnTwo, mnExact, mnProb],
    mild:[mnWhich, mnOver, mnWhole, mnCut, mnSub, mnHops, mnAdd, mnMis, mnMiss, mnProb],
    medium:[mnAbout, mnEnough, mnAdd, mnWhole, mnEasy, mnSub, mnMis, mnMiss, mnPyr, mnTwoStep],
    spicy:[mnComp, mnSub, mnMake, mnWhole, mnLines, mnPyr, mnTime, mnAsn, mnThree, mnTri] },
  md:typeof mdHalf === "undefined" ? null : {
    sweet:[mdHalf, mdFitH, mdRectD, mdRows, mdDrag, mdSort, mdRectF, mdTank, mdFit, mdProb],
    mild:[mdWhich, mdPoint, mdFitD, mdMulF, mdTank, mdHalf, mdMulM, mdRecip, mdEst, mdProb],
    medium:[mdSame, mdPieces, mdFit, mdMis, mdCalc, mdOne, mdArea, mdTrust, mdMissF, mdProb],
    spicy:[mdNeg, mdFit, mdMakeD, mdStory, mdPieces, mdSmall, mdAsn, level => half() ? mdMakeM(level) : mdTrust(level), mdFull, mdBuy] },
  eo:typeof mxNeed === "undefined" ? null : { sweet:[mxSortJ, mxWay, mxNeed], mild:[mxNeed, mxWay, mxSortJ], medium:[mxPair, mxWay, mxChain, mxNeed], spicy:[mxChain, mxPair, mxNeed] },
  mx:typeof mxNeed === "undefined" ? null : { sweet:[mxChance, mxEq], mild:[mxMean, mxEq, mxArea, mxChance], medium:[mxEq, mxArea, mxMean, mxChance], spicy:[mxEq, mxChance, mxMean, mxArea] }
};
/* Mixed: from all three papers, two questions of Exact or about? (eo), and one or two inside other topics (mx) */
const MIXPAT = { sweet:["cm", "mn", "eo", "md", "cm", "mx", "mn", "md", "eo", "cm"], mild:["mn", "cm", "eo", "md", "mx", "cm", "md", "eo", "mn", "mx"], medium:["cm", "md", "eo", "mn", "mx", "md", "eo", "cm", "mn", "mx"], spicy:["md", "cm", "eo", "mn", "mx", "cm", "eo", "md", "mx", "mn"] };
