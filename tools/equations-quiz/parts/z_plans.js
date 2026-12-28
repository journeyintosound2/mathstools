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
    spicy:[scWork2, scLine, scKinds, scWorkBr, scSame, scWorkB, scMake, scWork1, scChk, scMis] },
  sf:typeof sfLet === "undefined" ? null : {
    sweet:[sfLet, sfBar, sfBE, sfEq, sfAns, sfForm, sfIn, sfFind, sfFit, sfMis],
    mild:[sfBar, sfEq, sfMean, sfGap, sfAns, sfAskQ, sfKnow, sfFind, sfFit, sfMis],
    medium:[sfBar, sfWrite, sfWork, sfAskQ, sfGap, sfKnow, sfFoW, sfFit, sfMake, sfMis],
    spicy:[sfBar, sfWrite, sfWork, sfAns, sfInT, sfFoW, sfFit, sfMake, sfAsn, sfMis] },
  sq:typeof sqArea === "undefined" ? null : {
    sweet:[sqArea, sqBoth, sqWhy, sqMany, sqBackN, sqBtw, sqPic, sqShare, sqForm, sqMis],
    mild:[sqBoth, sqMany, sqRoot, sqBtw, sqTen, sqExact, sqFirst, sqShare, sqForm, sqMis],
    medium:[sqBoth, sqAll, sqExact, sqDec, sqCmp, sqOrd, sqShare, sqForm, sqPuz, sqMis],
    spicy:[sqMany, sqAll, sqDec, sqCmp, sqShare, sqForm, sqPuz, sqMake, sqAsn, sqMis] }
};
/* the mixed quiz: which paper each question comes from. Always three on what an equation says, three on solving, two on stories and formulas and two on x² = c */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["ec", "sc", "sf", "ec", "sq", "sc", "ec", "sf", "sc", "sq"], ["ec", "sf", "sc", "sq", "ec", "sc", "sf", "ec", "sq", "sc"], ["ec", "sc", "sq", "sf", "sc", "ec", "sq", "sc", "sf", "ec"], ["sc", "ec", "sf", "sq", "sc", "ec", "sf", "sc", "ec", "sq"]][i]]));
