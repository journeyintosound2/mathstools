/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, do it
   without the steps, and give the reason; Spicy, work backwards, two
   ideas at once, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof fpWhich === "function") PLANS_Q.fp = {
  sweet:[fpWhich, fpSubG, fpGrad, fpSubM, fpMid, fpSubD, fpDist, fpWhy, fpReal, fpMis],
  mild:[fpSubG, fpGrad, fpMid, fpSubD, fpDist, fpWhich, fpWhy, fpZero, fpReal, fpMis],
  medium:[fpWhich, fpGrad, fpDist, fpMid, fpEnd, fpCmp, fpUnk, fpWhy, fpReal, fpMis],
  spicy:[fpWhich, fpUnk, fpDist, fpEnd, fpCmp, fpWhy, fpUnk2, fpChange, fpReal, fpMis]
};
if(typeof fmPhoto === "function") PLANS_Q.fm = {
  sweet:[fmPhoto, fmPg, fmEq, fmRead, fmTwo, fmInt, fmDraw, fmTidy, fmWhich, fmMis],
  mild:[fmPhoto, fmPg, fmEq, fmTwo, fmRead, fmTidy, fmInt, fmDraw, fmCoats, fmMis],
  medium:[fmStory, fmEq, fmTwo, fmTidy, fmInt, fmDraw, ANY(fmWhich, fmFam), fmCoats, fmUp, fmMis],
  spicy:[fmEq, fmTwo, fmTidy, fmInt, fmDraw, fmUnk, fmStory, fmFam, fmCoats, fmMis]
};
if(typeof spSay === "function") PLANS_Q.sp = {
  sweet:[spSay, spPar, spIs, spProve, spFew, sp4, spLine, spNear, spTri, spMis],
  mild:[spSay, spPar, spIs, spProve, spPlan, sp4, spLine, spBis, spTri, spMis],
  medium:[spSay, spPar, spIs, spProve, spFew, spSq, spKl, spBis, ANY(spTri, spNear), spMis],
  spicy:[spSay, spK, spIs, spProve, spFew, ANY(sp4, spSq), spKra, spBis, spPlan, spMis]
};
if(typeof msSlide === "function") PLANS_Q.ms = {
  sweet:[msSlide, msFlip, msTurn, msRule, msName, msSym, msMir, msGr, msTab, msMis],
  mild:[msSlide, msFlip, msTurn, msRule, msName, msSym, msMir, msGr, msOne, msMis],
  medium:[msSlide, msFlip, msTurn, msName, msBack, msTwo, msSym, msGr, ANY(msMir, msRule), msPerp],
  spicy:[msTurn, msBack, msTwo, msRule, msName, msOrd, msSym, msGr, msPerp, ANY(msMis, msMir, msTab)]
};
if(typeof mxWhich === "function") PLANS_Q.mx = { sweet:[mxWhich, ANY(mxSlide, mxCirc)], mild:[ANY(mxWhich, mxCirc), ANY(mxSlide, mxFlip)], medium:[ANY(mxSlide, mxFlip), ANY(mxCirc, mxArea), mxTri], spicy:[mxTurn, ANY(mxArea, mxTri), mxMir, ANY(mxFlip, mxSlide)] };
const MIXPAT = { sweet:["fp", "ms", "fm", "mx", "sp", "ms", "fp", "fm", "mx", "sp"], mild:["fm", "ms", "fp", "mx", "sp", "fm", "ms", "sp", "mx", "fp"], medium:["fm", "ms", "mx", "sp", "fp", "mx", "ms", "fm", "mx", "sp"], spicy:["mx", "sp", "fm", "mx", "ms", "fp", "mx", "sp", "mx", "ms"] };
