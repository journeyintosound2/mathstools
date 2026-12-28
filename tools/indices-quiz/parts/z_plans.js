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
    spicy:[pfDiv, pfGap, pfIdx, pfPart, pfRead, pfSq, pfPrime, pfIdx, pfMake, pfAsn] },
  rt:typeof rtRoot === "undefined" ? null : {
    sweet:[rtMean, rtRoot, rtCube, rtUndo, rtBtw, rtMark, rtNear, rtCut, rtBar, rtMis],
    mild:[rtCube, rtUndo, rtBtw, rtMark, rtHalf, rtExact, rtProd, rtCut, rtRow, rtMis],
    medium:[rtBoth, rtBtw, rtEst, rtCalc, rtBig, rtProd, rtCut, rtTrue, rtRow, rtMis],
    spicy:[rtHu, rtHow, rtEst, rtCalc, rtNt, rtIx, rtTg, rtRow, rtMake, rtAsn] },
  il:typeof ilMul === "undefined" ? null : {
    sweet:[ilSides, ilMul, ilSay, ilDiv, ilOne, ilPow, ilZero, ilClimb, ilWhich, ilMis],
    mild:[ilSides, ilMul, ilDiv, ilPow, ilPair, ilZero, ilClimb, ilJoin, ilMany, ilMis],
    medium:[ilMiss, ilMissP, ilMix, ilVal, ilZero, ilSame, ilJoin, ilLad, ilMany, ilMis],
    spicy:[ilBase, ilBaseD, ilEq, ilCmp, ilOrd, ilMissT, ilVal, ilJoin, ilMake, ilAsn] }
};
/* the mixed quiz: which paper each question comes from. Always three on powers, two on prime factors, three on roots and two on index laws */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["pw", "rt", "pf", "pw", "rt", "il", "pw", "pf", "rt", "il"], ["pw", "pf", "rt", "il", "pw", "rt", "pf", "pw", "il", "rt"], ["pf", "pw", "rt", "il", "rt", "pw", "pf", "rt", "pw", "il"], ["pw", "rt", "il", "pf", "pw", "rt", "pw", "il", "rt", "pf"]][i]]));
