/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it.
   Medium: say it exactly, and find what is missing. Spicy: work
   backwards, make one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  vn:typeof vnPlace === "undefined" ? null : {
    sweet:[vnPlace, vnCount, vnSort, vnFill, vnPic, vnWhole, vnGuess, vnMake, vnCh, vnMis],
    mild:[vnPlace, vnFill, vnTapS, vnCount, vnPic, vnGuess, vnUn, vnCh, vnMake, or2(vnMis, vnList)],
    medium:[vnTapS, vnFill, vnPic, vnTri, vnLeast, vnSym, vnUn, vnCh, or2(vnList, vnWord), or2(vnMis, vnAsn)],
    spicy:[vnTri, vnFill, vnMake, vnSym, vnPic, vnUn, vnLeast, vnAsn, or2(vnTapS, vnList), or2(vnGuess, vnMis)] },
  tw:typeof twRead === "undefined" ? null : {
    sweet:[twPeople, twRead, twTap, twFill, twWhere, twCh, twMis, twWrong, twBuild, twRead],
    mild:[twFill, twTap, twVenn, twBuild, twRead, twWrong, twTab, twCh, twAge, or2(twMis, twClue)],
    medium:[twFill, twAge, twVenn, twReport, twCh, twWrong, twClue, twBuild, twMis, or2(twLeast, twTab)],
    spicy:[twMake, twFill, twReport, twAge, twClue, twAsn, twCh, twLeast, twMis, or2(twWrong, twBuild)] },
  ao:typeof aoTap === "undefined" ? null : {
    sweet:[aoUp, aoTap, aoCount, aoTix, aoExc, aoName, aoSame, aoAdd, aoMis, aoOpp],
    mild:[aoTap, aoJust, aoUp, aoExc, aoCount, aoTix, aoOpp, aoLeast, aoAdd, or2(aoMis, aoName)],
    medium:[aoName, aoAdd, aoCmp, aoLeast, aoTix, aoInd, aoOpp, aoMost, aoMis, or2(aoCount, aoTap)],
    spicy:[aoMake, aoAdd, aoInd, aoLeast, aoTap, aoAsn, aoMost, aoJust, aoMis, or2(aoCmp, aoCount)] },
  gv:typeof gvTap === "undefined" ? null : {
    sweet:[gvTap, gvCh, gvWho, gvTurn, gvSort, gvNum, gvSame, gvCh, gvMis, gvMiss],
    mild:[gvTap, gvWay, gvCh, gvSame, gvWhy, gvBig, gvTurn, gvNum, gvInd, or2(gvMis, gvMiss)],
    medium:[gvCh, gvInd, gvWay, gvSpT, gvWhy, gvTree, gvPct, gvSpC, gvMis, or2(gvSort, gvTurn)],
    spicy:[gvMake, gvSpC, gvTree, gvPct, gvAsn, gvMk, gvWhy, gvCh, gvMis, or2(gvSort, gvTurn)] },
  mx:typeof mxPic === "undefined" ? null : { sweet:[mxPic], mild:[mxPic], medium:[mxAlg, mxInd, mxPic], spicy:[mxAlg, mxInd, mxAlg] }
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["vn", "tw", "ao", "gv", "vn", "tw", "mx", "ao", "gv", "tw"], mild:["tw", "vn", "ao", "gv", "tw", "mx", "ao", "gv", "vn", "gv"], medium:["vn", "gv", "tw", "ao", "mx", "gv", "vn", "ao", "tw", "gv"], spicy:["gv", "mx", "ao", "tw", "vn", "gv", "mx", "ao", "gv", "vn"] };
