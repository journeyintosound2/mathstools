/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, move it. Mild: count
   it, check it. Medium: say why first, and write it. Spicy: make one, or
   explain one.
   ===================================================================== */
const PLANS_Q = {
  ec:typeof ecLet === "undefined" ? null : {
    sweet:[ecLet, ecSort, ecTest, ecSay, ecGap, ecWord, ecFind, ecTest, ecBuild, ecMis],
    mild:[ecSay, ecSort, ecTest, ecWord, ecGap, ecLet, ecFind, ecBuild, ecOops, ecMis],
    medium:[ecWrite, ecSort, ecTest, ecWordT, ecMany, ecFind, ecBuildT, ecOops, ecMake, ecMis],
    spicy:[ecWrite, ecRev, ecTest, ecWordT, ecMany, ecMake, ecOops, ecBuildT, ecMake2, ecAsn] },
  sc:typeof scRead === "undefined" ? null : {
    sweet:[scRead, scPadA, scMoveQ, scPadM, scMiss, scPadT, scChk, scPadB, scAns, scMis],
    mild:[scPadA, scMoveQ, scPadM, scMiss, scLine, scPadT, scKinds, scPadB, scChk, scMis],
    medium:[scMoveQ, scWork1, scLine, scWork2, scSame, scWorkBr, scKinds, scWorkB, scMake, scMis],
    spicy:[scWork2, scLine, scKinds, scWorkBr, scSame, scWorkB, scMake, scWork1, scChk, scMis] }
};
const MIXPAT = {};
