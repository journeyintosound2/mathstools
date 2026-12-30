/* =====================================================================
   THE PAPERS — ten makers a level. From Mild, some lengths aren't needed
   (Jeff, 30 Dec 2026). Sweet: see it, build it. Mild: find the one that
   goes with it. Medium: choose for yourself, and go backwards. Spicy: more
   than one step, make one, or say when it is true.
   ===================================================================== */
const PLANS_Q = {
  un:typeof unSee === "undefined" ? null : {
    sweet:[unSee, unFill, unWhy, unSides, unMore, unTrue, unOrd, unAbout, unUp, unMis],
    mild:[unFill, unSides, unWhy, unCan, unUp, unPart, unOrd, unTrue, unAbout, unMis],
    medium:[unFill, unSides, unWhy, unUp, unTwo, unPart, unCmp, unFit, unOrd, unMis],
    spicy:[unDown, unUp, unWhy, unSide, unCmp, unPlace, unTwo, unJob, unMake, unAsn] },
  bh:typeof bhSlide === "undefined" ? null : {
    sweet:[bhSlide, bhWhich, bhArea, bhLean, bhMany, bhTurn, bhDrag, bhArea, bhTwice, bhMis],
    mild:[bhSlide, bhPick, bhArea, bhLean, bhPair, bhWhich, bhArea, bhDrag, bhMany, bhMis],
    medium:[bhPick, bhArea, bhBack, bhLean, bhMiss, bhThree, bhDrag, bhArea, bhDouble, bhMis],
    spicy:[bhBack, bhArea, bhPath, bhTwice, bhThree, bhLean, bhPick, bhDouble, bhMake, bhAsn] },
  kt:typeof ktBox === "undefined" ? null : {
    sweet:[ktBox, ktRect, ktDiag, ktTurn, ktSlide, ktArea, ktSort, ktDrag, ktTrap, ktMis],
    mild:[ktArea, ktPick, ktMid, ktTrap, ktSort, ktRect, ktDrag, ktFor, ktArea, ktMis],
    medium:[ktMissD, ktBoth, ktTrap, ktShrink, ktTop, ktPick, ktSame, ktDrag, ktArea, ktMis],
    spicy:[ktPast, ktSquare, ktTop, ktCut, ktBed, ktPick, ktBoth, ktMissD, ktMake, ktAsn] },
  cs:typeof csSum === "undefined" ? null : {
    sweet:[csSum, csWork, csLen, csArea, csMove, csWhich, csFront, csName, csSame, csMis],
    mild:[csTake, csPickC, csLen, csFront, csOdd, csWall, csArrow, csLean, csUse, csMis],
    medium:[csDraw, csPad, csPark, csFromS, csBack, csLawn, csDec, csBanner, csCost, csMis],
    spicy:[csTwice, csSlant, csLand, csSums, csPool, csWords, csBack, csQuarter, csMake, csAsn] },
  sc:typeof scSum === "undefined" ? null : {
    sweet:[scFrac, scWhole, scRad, scRadius, scSum, scFour, scRow, scDoorS, scWhole, scMis],
    mild:[scPart, scDia, scAngW, scSlice, scCorn, scDoor, scTwice, scCut, scTri, scMis],
    medium:[scDeg, scAny, scArcA, scTwice, scField, scWiper, scPizza, scShade, scCost, scMis],
    spicy:[scExact, scAngB, scPath, scLeaf, scReach, scDog, scPeg, scArcB, scMake, scAsn] }
};
/* Mixed: two from each quiz (Jeff, 30 Dec 2026). “What went wrong?” and “always, sometimes or never” come from one of the five quizzes only, or half of the paper could be those */
const MIX5 = ["un", "bh", "kt", "cs", "sc"], MIXPAT = Object.fromEntries([["sweet", 0], ["mild", 1], ["medium", 2], ["spicy", 3]].map(([l, i]) => [l, MIX5.map((k, j, L) => L[(i + j) % 5]).concat(MIX5.map((k, j, L) => L[(i + j * 2 + 1) % 5]))]));
let mixK = null; const mixP = (k, level) => { if(k === MIXPAT[level][0]) mixK = pick(MIX5); const L = PLANS_Q[k][level]; return shuffle(L.slice(0, k === mixK ? 10 : 9)); };
