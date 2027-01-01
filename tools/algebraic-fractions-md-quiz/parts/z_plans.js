/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it and choose. Mild: a step
   at a time, and test it with a number. Medium: type it. Spicy: undo it,
   make one, or explain one. “What will be on top?” comes back every time.
   ===================================================================== */
const PLANS_Q = {
  ml:typeof mlPart === "undefined" ? null : {
    sweet:[mlPart, mlTop, mlCut, mlLots, mlArea, mlNum, mlSame, mlPic, mlStretch, mlMis],
    mild:[mlPart, mlTop, mlLots, mlArea, mlSimp, mlStretch, mlSame, mlNum, mlPic, mlMis],
    medium:[mlT, mlTop, mlLotsT, mlAreaT, mlSimpT, mlNum, mlXyT, mlFirstT, mlMissT, mlMis],
    spicy:[mlBigT, mlMissT, mlSqT, mlStory, mlWhen, mlThreeT, mlMake, oneOf(mlBigT, mlFirstT), mlLine, mlAsn] },
  dv:typeof dvFit === "undefined" ? null : {
    sweet:[dvFit, dvTop, dvParts, dvShare, dvNum, dvSameP, dvWhole, dvStretch, dvWhich, dvMis],
    mild:[dvFit, dvTop, dvLeft, dvShare, dvWhole, dvRecip, dvTurn, dvNum, dvWhich, dvMis],
    medium:[dvT, dvTop, dvShareT, dvTurnT, dvByT, dvLess, dvSideT, dvChk, dvMissT, dvMis],
    spicy:[dvBigT, dvMissT, dvSideT, dvPairT, dvImpT, dvStoryT, dvMake, dvWhen, dvLine, dvAsn] },
  all:typeof afFour === "undefined" ? null : {
    sweet:[afTop, afFour, mlPart, afSameP, dvFit, mlArea, afWhich, dvShare, afGap, afMis],
    mild:[afTop, afFour, mlSimp, afTwo, dvLeft, afWhich, afSameP, dvWhole, afCmp, afMis],
    medium:[afTop, afFour, afTwo, mlAreaT, dvT, afGap, afBr, dvByT, afCmp, afMis],
    spicy:[afFour, afTwo, mlBigT, afEq, afBr, afStoryT, dvSideT, afPuz, afMake, oneOf(afLine, afAsn, afMis)] }
};
const MIXPAT = {};
