/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, numbers below 1 and the first mistakes; Medium, part of
   a step, and a law to choose; Spicy, a base below 1, letters, and two
   ideas at once.
   ===================================================================== */
const PLANS_Q = {};
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof wpAsk === "function") PLANS_Q.wp = {
  sweet:[wpAsk, wpTen, wpStep, wpBoth, wpBtw, wpOne, wpSay, wpAsk, wpPin, wpMis],
  mild:[wpAsk, wpBoth, wpBack, wpOne, wpX, wpTen, wpBtw, wpSay, wpPin, wpMis],
  medium:[wpPart, wpX, wpNone, wpBtw, wpTab, wpBoth, wpBack, wpCmp, wpInv, wpMis],
  spicy:[wpLow, wpPart, wpX, wpNone, wpCmp, wpInv, wpTab, wpBoth, wpPin, wpMis]
};
if(typeof lwSlide === "function") PLANS_Q.lw = {
  sweet:[lwSlide, lwAdd, lwLen, lwSub, lwVal, lwIdx, lwPow, lwRes, lwTest, lwMis],
  mild:[lwSlide, lwOne, lwPow, lwVal, lwIdx, lwMiss, lwRes, lwApart, lwTrue, lwMis],
  medium:[lwVal, lwTog, lwApart, lwLen, lwMiss, lwRes, lwTrue, lwPq, lwTest, lwMis],
  spicy:[lwApart, lwTog, lwPq, lwVal, lwRes, lwMiss, lwTrue, lwLen, lwTest, lwMis]
};
if(typeof geTab === "function") PLANS_Q.ge = {
  sweet:[geTab, gePick, gePow, geLog, geSc, geUp, gePlot, geFeat, geWhy, geMis],
  mild:[geTab, gePlot, geFeat, geLog, gePow, geLaw, geSc, geBase, ANY(gePick, geWhy), geMis],
  medium:[gePick, geBase, geTake, geNext, geLaw, ANY(geLog, gePow), geScb, ANY(geFeat, geWhy), geGrow, geMis],
  spicy:[geBase, gePick, geTake, geGrow, geLaw, geScb, geSc, geFar, gePow, geMis]
};
if(typeof mxSci === "function") PLANS_Q.mx = { sweet:[mxSci, mxIdx, mxDbl], mild:[mxIdx, mxSci, mxHalf], medium:[mxIdx, mxRoot, mxInt, mxDig], spicy:[mxRoot, mxDig, mxInt, mxHalf] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["wp", "lw", "mx", "ge", "wp", "lw", "mx", "ge", "wp", "lw"], mild:["wp", "mx", "lw", "ge", "wp", "mx", "lw", "ge", "wp", "ge"], medium:["mx", "wp", "lw", "ge", "mx", "lw", "ge", "wp", "mx", "ge"], spicy:["mx", "lw", "ge", "wp", "mx", "ge", "lw", "mx", "wp", "ge"] };
