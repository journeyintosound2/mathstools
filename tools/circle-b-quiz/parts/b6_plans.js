/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson, from the two
   teaching tools. The ladder:
   Tangents: Sweet and Mild, one circle; Medium, lengths and two circles;
     Spicy, a line to draw in, a triangle or a belt round circles, x.
   The Alternate Segment: Sweet, which segment and which angle, one step;
     Mild, turned, two steps, the centre; Medium, the obtuse angle, a
     diameter, a parallel chord, a cyclic quadrilateral, linear x; Spicy,
     several facts, a chord to draw in.
   Products of Lengths: Sweet and Mild, choose the equation, then solve
     it; Medium, no equation offered, the radius, two products, linear
     x; Spicy, quadratic equations and square roots.
   ===================================================================== */
const PLANS_Q = {};
FREE_CATS.add("sg-seg");
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tHow === "function") PLANS_Q.tan = {
  sweet:[tHow, tEq1, L_(tRad2, "O"), tPic, L_(tKite, "O"), tTrue, L_(tPab, "A"), tHow, tBis1, L_(tKite, "P")],
  mild:[L_(tPab, "A"), L_(tKite, "P"), L_(tUse, "bis"), tMis, L_(tUse, "tri", { find:"per" }), tTrue, L_(tRad2, "P"), L_(tUse, "oab"), tMis, L_(tPab, "P")],
  medium:[L_(tUse, "len", { find:"PB" }), L_(tUse, "tou", { inn:false }), L_(tUse, "com"), tMis, L_(tUse, "oab"), L_(tUse, "tou", { inn:true }), tTrue, L_(tUse, "comE"), L_(tAlg, "kite"), L_(tUse, "comA")],
  spicy:[L_(tUse, "belt"), L_(tAlg, "len"), L_(tUse, "tri", { find:"BC" }), tMis, L_(tUse, "rin"), L_(tUse, "tou3"), tTrue, L_(tUse, "len"), L_(tUse, "ttc", { way:"rad" }), L_(tAlg, "kite")]
};
if(typeof sSeg === "function") PLANS_Q.seg = {
  sweet:[sSeg, L_(sWhich, "alt"), L_(sUse, "alt1", { find:"C" }), sSeg, sCan, L_(sUse, "alt1", { find:"T" }), sTrue, L_(sWhich, "alt"), L_(sUse, "alt2", { find:"two" }), L_(sWhich, "rev")],
  mild:[sSeg, L_(sUse, "alt1"), L_(sWhich, "rev"), L_(sUse, "alt2", { find:"tri" }), sMis, L_(sUse, "altO", { find:"O" }), sTrue, L_(sWhich, "four"), L_(sUse, "alt2", { find:"two" }), L_(sUse, "altO", { find:"T" })],
  medium:[L_(sUse, "altOb"), L_(sWhich, "four"), L_(sUse, "altP"), sMis, L_(sUse, "altD"), sTrue, L_(sUse, "altO"), sCan, sAlg, L_(sUse, "altQ")],
  spicy:[sAlg, L_(sUse, "altQ"), L_(sUse, "ttc", { way:"cho" }), sMis, L_(sUse, "tanS"), sTrue, L_(sUse, "altD"), sAlg, L_(sUse, "altP"), L_(sUse, "altOb")]
};
if(typeof pLen === "function") PLANS_Q.prod = {
  sweet:[L_(pEq, "ch"), L_(pLen, "ch:PD"), pWhole, L_(pLen, "sec:PD"), pCan, L_(pLen, "ch:PD"), L_(pEq, "tan"), L_(pLen, "tan:PT"), pTrue, L_(pLen, "sec:PD")],
  mild:[L_(pLen, "ch:CD"), L_(pEq, "sec"), L_(pLen, "sec:CD"), L_(pLen, "half"), pMis, L_(pLen, "tan:PT"), pTrue, L_(pLen, "sec:PD"), L_(pLen, "tan:AB"), pCan],
  medium:[L_(pLen, "sec:CD"), L_(pRad, "arch"), L_(pLen, "tan:PT"), pMis, L_(pAlg, "chL"), L_(pRad, "sec:r"), pTrue, L_(pLen, "tan:AB"), pTanX, L_(pRad, "tan:r")],
  spicy:[L_(pAlg, "chQ"), L_(pLen, "tan:PT"), pTanX, pMis, L_(pAlg, "secQ"), pTwo, pTrue, L_(pLen, "half"), L_(pAlg, "tanQ"), L_(pRad, "arch")]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["tan", "seg", "prod", "seg", "prod", "tan", "prod", "seg", "tan", "prod"];
