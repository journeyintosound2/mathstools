/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, with numbers beside it.
   Mild: test it with a number. Medium: say why first, and write it.
   Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  pn:typeof pnStand === "undefined" ? null : {
    sweet:[pnStand, pnShort, pnVal, pnMany, pnWords, pnBack, pnParts, pnOrder, pnPat, pnMis],
    mild:[pnStand, pnShort, pnMany, pnWords, pnBack, pnParts, pnOrder, pnStory, pnPat, pnMis],
    medium:[pnStandT, pnShortT, oneOf(pnFull, pnVal), pnMany, pnWordsT, oneOf(pnBack, pnIn), pnOrderT, pnParts, pnPat, pnMis],
    spicy:[pnStu, pnAmb, pnStoryT, pnFit, pnTrick, pnOdd, pnMk, pnMake, oneOf(pnPat, pnIn), pnAsn] },
  md:typeof mdSwap === "undefined" ? null : {
    sweet:[mdSwap, mdTurn, mdEasy, mdTimes, mdMul, mdShare, mdFit, mdGroups, mdFirst, mdMis],
    mild:[mdSame, mdGroupQ, mdEasy, mdMany, mdMul, mdSq, mdSF, mdMixN, mdCards, mdMis],
    medium:[mdMove, mdMulT, mdSq, mdThree, mdSF, mdFrac, mdMixT, mdTest, oneOf(mdSign, mdCards), mdMis],
    spicy:[mdSame, mdMissT, mdMissD, mdThree, mdFrac, mdMixS, mdNj, mdMake, mdLine, mdAsn] },
  br:typeof brNum === "undefined" ? null : {
    sweet:[brNum, brGrp, brRows, brExp, brDif, brWhat, brLike, brCol, brQuick, brMis],
    mild:[brTest, brExp, brDif, brMany, brMissN, brJoin, brLike, brColN, brQuick, brMis],
    medium:[brExpT, brLet, brLet2, brThree, brFirstT, brColT, brMissT, brJoin, brMany, brMis],
    spicy:[brTwo, brNeg, oneOf(brStory, brExpT), brQk, brAt, brMake, brColT, brLine, brAsn, brMis] },
  fz:typeof fzMade === "undefined" ? null : {
    sweet:[fzMade, fzIs, fzPair, fzHcf, fzRows, fzWr, fzShare, fzNum, fzCheck, fzMis],
    mild:[fzAll, fzIs, fzMost, fzCh, fzLeft, fzBoth, fzTi, fzFin, fzOne, fzMis],
    medium:[fzT, fzSq, fzAb, fzHcfT, fzOneT, fzWhy, fzPairT, fzFin, fzMissT, fzMis],
    spicy:[fz3, fzColl, fzLcm, fzMake, fzSide, fzCalc, oneOf(fzOneT, fzSq), fzLine, fzAsn, fzMis] },
  mx:typeof mxLike === "undefined" ? null : { sweet:[mxLike, mxSub], mild:[mxLike, mxSub], medium:[mxLike, mxSub], spicy:[mxLike, mxSub] }
};
/* the mixed quiz: two from each of the four, one on like terms and one on putting numbers in (Jeff, 29 Dec) */
const MIXPAT = { sweet:["pn", "md", "mx", "br", "fz", "pn", "mx", "md", "br", "fz"], mild:["md", "pn", "br", "mx", "fz", "md", "pn", "mx", "br", "fz"], medium:["pn", "mx", "md", "br", "fz", "md", "mx", "pn", "br", "fz"], spicy:["md", "pn", "mx", "br", "fz", "pn", "br", "mx", "md", "fz"] };
