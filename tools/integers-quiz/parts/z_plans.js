/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it, check
   it. Medium: say why first. Spicy: make one, or explain one.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  so:typeof soRead === "undefined" ? null : {
    sweet:[soRead, soSort, soPut, soArrow, soFar, soOpp, soCmp, soPick, soOrd, soWord],
    mild:[soWord, soArrow, soPut, soCmp, soFar, soGap, soOrd, soPick, soMis, soMake],
    medium:[soWhy, soTable, soPut, soPick, soOwe, soSix, soHalf, soOrd, soMis, soArrow],
    spicy:[soMake, soAsn, soPq, soPick, soFix, soHalf, soApart, soCount, soOrd, soClue] },
  ss:typeof ssSign === "undefined" ? null : {
    sweet:[ssAdd, ssSign, ssTiles, ssSub, ssRead, ssEnd, ssStory, ssUpDown, ssSame, ssMis],
    mild:[ssSign, ssAdd, ssSub, ssPatt, ssPairs, ssStory, ssMis, ssTab, ssMiss, ssSame],
    medium:[ssBig, ssBuild, ssMiss, ssMis, ssThree, ssBank, ssCalc, ssStart, ssPyr, ssBig],
    spicy:[ssMake, ssAsn, ssPyr, ssBuild, ssMagic, ssCards, ssLett, ssWhich, ssStart, ssThree] },
  md:typeof mdSay === "undefined" ? null : {
    sweet:[mdSay, mdGrp, mdArr, mdNeg, mdAdd, mdMark, mdDiv, mdRat, mdFam, mdSort],
    mild:[mdNeg, mdDiv, mdPatt, mdAsk, mdMiss, mdRat, mdChain, mdGrid, mdMis, mdFour],
    medium:[mdWhy, mdChain, mdMis, mdDiv, mdRate2, mdSrt, mdGrid, mdCalc, mdSame, mdMiss],
    spicy:[mdMake, mdAsn, mdZer, mdPyr, mdCards, mdLett, mdMany, mdMiss, mdPairs, mdMis] },
  bo:typeof boFirst === "undefined" ? null : {
    sweet:[boFirst, boVal, boTwo, boLine, boBar, boSto, boPut, boNeed, boMis, boRough],
    mild:[boFirst, boVal, boBar, boSto, boPut, boNeed, boKeys, boLine, boMis, boTwo],
    medium:[boPut, boVal, boRow, boSto, boCal, boMis, boNeed, boMean, boBar, boWrite],
    spicy:[boPut, boRev, boFit, boSlp, boMakeN, boAsn, boGreat, boMissN, boWrite, boRow] }
};
if(typeof mxPln === "function") PLANS_Q.mx = { sweet:[mxPln, mxSeq, mxRange], mild:[mxPln, mxMean, mxSub, mxRule, mxMoney], medium:[mxSub, mxPln, mxMoney, mxMean, mxEqn], spicy:[mxEqn, mxMean, mxSub, mxRule] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["so", "ss", "md", "mx", "bo", "so", "ss", "md", "mx", "bo"], mild:["so", "ss", "md", "mx", "bo", "so", "ss", "md", "mx", "bo"], medium:["ss", "so", "md", "mx", "bo", "ss", "so", "md", "mx", "bo"], spicy:["so", "ss", "md", "mx", "bo", "ss", "so", "md", "mx", "bo"] };
