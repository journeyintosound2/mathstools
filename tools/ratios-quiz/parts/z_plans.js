/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it, check
   it. Medium: say why first. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  cs:typeof csRead === "undefined" ? null : {
    sweet:[csRead, csTimes, csPaint, csSimp, csWords, csSame, csMiss, csPart, csMatch, csMis],
    mild:[csSort, csTimes, csSimp, csPart, csWords, csSame, csStrong, csMiss, csOf, csMis],
    medium:[csWords, csUnit, csSimp, csBack, csStrong, csPaint, csMiss, csMake, csOf, csMis],
    spicy:[csUnit, csSimp, csOver, csOrd, csBack, csMiss, csGrow, csMake, csAsn, csMis] },
  rp:typeof rpShare === "undefined" ? null : {
    sweet:[rpPlace, rpShare, rpStory, rpKnow, rpCheck, rpMore, rpShare, rpScale, rpKnow, rpMis],
    mild:[rpPlace, rpShare, rpGap, rpKnow, rpTab, rpStory, rpMore, rpScale, rpGap, rpMis],
    medium:[rpSort, rpShare, rpKnow, rpGap, rpMost, rpPlace, rpUnit, rpJoin, rpScale, rpMis],
    spicy:[rpSort, rpHid, rpFrac, rpPay, rpBef, rpGap, rpScale, rpMake, rpStory, rpMis] },
  ru:typeof ruOne === "undefined" ? null : {
    sweet:[ruSort, ruMean, ruOne, ruLine, ruWrite, ruTab, ruUnit, ruSame, ruOne, ruMis],
    mild:[ruSort, ruOne, ruUnit, ruTab, ruWrite, ruSame, ruUse, ruLine, ruUnit, ruMis],
    medium:[ruSort, ruOne, ruKmh, ruTab, ruBoth, ruUse, ruWhy, ruUnit, ruOdd, ruMis],
    spicy:[ruSort, ruKmh, ruOne, ruBoth, ruOrd, ruUse, ruOdd, ruMake, ruAsn, ruMis] },
  br:typeof brSpd === "undefined" ? null : {
    sweet:[brSame, brSpd, brRate, brShelf, brFast, brSame, brSpd, brRate, brShelf, brMis],
    mild:[brHund, brSpd, brRate, brShelf, brTrap, brHund, brSpd, brFast, brRate, brMis],
    medium:[brBuy, brSpd, brRate, brIs, brTime, brBuy, brSpd, brWorth, brTrap, brMis],
    spicy:[brBuy, brSpd, brRate, brFee, brAvg, brBuy, brWorth, brMake, brAsn, brMis] },
  dt:typeof dtRead === "undefined" ? null : {
    sweet:[dtRead, dtMean, dtSpeed, dtMatch, dtTab, dtFast, dtStop, dtStory, dtRead, dtMis],
    mild:[dtRead, dtSpeed, dtMean, dtMatch, dtFast, dtStop, dtStory, dtSpeed, dtCan, dtMis],
    medium:[dtDraw, dtSpeed, dtTwo, dtStory, dtDrawF, dtAvg, dtMatch, dtDraw, dtTot, dtMis],
    spicy:[dtDraw, dtSpeed, dtTwo, dtMake, dtAvg, dtDrawF, dtTot, dtDraw, dtAsn, dtMis] }
};
/* the mixed quiz: which paper each question comes from. Four on ratios, six on rates */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["cs", "ru", "rp", "br", "dt", "cs", "ru", "rp", "br", "dt"], ["rp", "br", "cs", "ru", "dt", "rp", "ru", "br", "cs", "dt"], ["cs", "dt", "rp", "ru", "br", "rp", "dt", "br", "cs", "ru"], ["rp", "ru", "dt", "br", "cs", "br", "rp", "dt", "ru", "cs"]][i]]));
