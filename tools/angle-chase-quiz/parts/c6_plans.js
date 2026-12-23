/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, the usual figure,
   multiples of 5, one step; Mild, turned a little, a name to write, "if
   you can"; Medium, turned further, several steps, lines that only look
   straight; Spicy, the most turned, contexts to sketch, and equations in
   Reason It Out. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof aFind === "function") PLANS_Q.na = {
  sweet:[aFind, pMake, vTap, L_(pMiss, "line"), aName, L_(vVert, 1), L_(pMiss, "right"), aMarks, L_(pMiss, "turn"), aMis],
  mild:[aName, L_(pMiss, "right"), L_(vVert, 2), aFind, L_(pMiss, "line"), aOne, pComp, L_(pMiss, "turn"), ANY(aMarks, pSort), aMis],
  medium:[aName, L_(vVert, 3), L_(pMiss, "line", true), pSort, vBent, aFind, L_(pMiss, "turn"), kCtx, ANY(aOne, pComp), aMis],
  spicy:[aName, vBent, L_(pMiss, "turn", true), vSum, kCtx, pSort, L_(pMiss, "turn"), aMis, kCtx, L_(vVert, 3)]
};
if(typeof tX === "function") PLANS_Q.pl = {
  sweet:[L_(tName, "corr"), L_(tTap, "alt"), L_(tX, "corr"), tCan, L_(tX, "alt"), tSort, L_(tTap, "coint"), L_(tX, "coint"), tPar, tMis],
  mild:[tTap, L_(tX, null, false), tName, L_(tX, null, true), tPar, L_(tAll, 2), tCount, L_(tX, "coint", false), tPar, tMis],
  medium:[tName, L_(tAll, 3), L_(tX, null, true), tPar, tMake, tTap, L_(tX, null, false), tWhich, tX, tMis],
  spicy:[L_(tAll, 3), L_(tX, null, true), tWhich, tMake, tTap, tPar, L_(tX, null, false), tMis, L_(tAll, 3), tX]
};
if(typeof rFam === "function") PLANS_Q.rs = {
  sweet:[L_(rReas, "two"), L_(rFam, "perp"), L_(rFam, "two"), rFlaw, L_(rFam, "pgram"), L_(rReas, "perp"), L_(rFam, "bis"), L_(rFam, "two"), L_(rFam, "three"), rFlaw],
  mild:[L_(rFam, "two"), L_(rFam, "fan"), L_(rReas, "trap"), L_(rFam, "perp"), rFlaw, L_(rFam, "bis"), L_(rFam, "two"), L_(rFam, "pgram"), rFlaw, L_(rFam, "three")],
  medium:[L_(rFam, "fan"), L_(rFam, "trap"), rFlaw, L_(rFam, "bend"), L_(rFam, "two"), L_(rReas, "mid"), L_(rFam, "three"), rFlaw, L_(rFam, "out"), L_(rFam, "bis")],
  spicy:[L_(rEqn, "eqa"), L_(rFam, "bend"), rFlaw, L_(rEqn, "eqc"), L_(rFam, "fan"), L_(rEqn, "eqv"), rFlaw, L_(rFam, "mid"), L_(rEqn, "eql"), L_(rFam, "out")]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["na", "pl", "rs", "na", "pl", "rs", "pl", "na", "rs", "pl"];
