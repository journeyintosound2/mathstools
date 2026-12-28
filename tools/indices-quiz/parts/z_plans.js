/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, build it. Mild: test it.
   Medium: say why first, and write it. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  pw:typeof pwFull === "undefined" ? null : {
    sweet:[pwFull, pwWordQ, pwVal, pwShape, pwWrite, pwNext, pwTen, pwOrd, pwCmp, pwMis],
    mild:[pwWrite, pwWordQ, pwVal, pwShape, pwMany, pwNext, pwTen, pwOrd, pwCmp, pwMis],
    medium:[pwWrite, pwVal, pwMiss, pwMany, pwTen, pwNext, pwOrd, pwOrder, pwTen, pwMis],
    spicy:[pwWrite, pwMiss, pwNext, pwBr, pwTen, pwVal, pwOrder, pwOrd, pwMake, pwAsn] },
  pf:typeof pfDiv === "undefined" ? null : {
    sweet:[pfDiv, pfWhy, pfPrime, pfTree, pfIdx, pfBack, pfTree, pfRead, pfSq, pfMis],
    mild:[pfDiv, pfWhy, pfPrime, pfTree, pfIdx, pfBack, pfTree, pfRead, pfSq, pfMis],
    medium:[pfDiv, pfGap, pfPrime, pfPart, pfIdx, pfRead, pfSq, pfIdx, pfMake, pfMis],
    spicy:[pfDiv, pfGap, pfIdx, pfPart, pfRead, pfSq, pfPrime, pfIdx, pfMake, pfAsn] }
};
const MIXPAT = { sweet:[], mild:[], medium:[], spicy:[] };
