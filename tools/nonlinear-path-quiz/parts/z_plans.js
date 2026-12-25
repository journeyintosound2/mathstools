/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, do it
   without the steps, and give the reason; Spicy, exact answers, work
   backwards, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof skFence === "function") PLANS_Q.sk = {
  sweet:[skFence, skTwo, skZero, skHalf, skVert, skSk, skForm, skGraph, skSk2, skMis],
  mild:[skGlance, skZero, skHalf, skVert, skSk, skCount, skRead, skEq, skSk2, skMis],
  medium:[skFence, skZero, skHalf, skVert, skSk, skCount, ANY(skForm, skCoats), skEq, skSk2, skMis],
  spicy:[skUse, skZero, skHalf, skVert, skSk, skCount, ANY(skK, skCoats), skEq, skSk2, skMis]
};
if(typeof ccFar === "function") PLANS_Q.cc = {
  sweet:[ccFar, ccTest, ccRead, ccDraw, ccEq, pwDraw, pwSort, cvKind, cvWhich, ccMis],
  mild:[ccFar, ccTest, ccRead, ccDraw, ccEq, ccSq, pwDraw, pwMove, cvWhich, ccMis],
  medium:[ccWhy, ccTest, ccSq, ccDraw, ccEq, ccIs, pwDraw, cvFeat, cvWhich, ccMis],
  spicy:[ccRead, ccSq, ccEq, ccIs, pwDraw, pwMove, cvFeat, cvWhich, ccWhy, ccMis]
};
if(typeof mtRead === "function") PLANS_Q.mt = {
  sweet:[mtRead, mtLine, mtSteps, mtCheck, mtRead, mtStory, L_(mtSolve, "par"), mtPut, mtStory, mtMis],
  mild:[mtRead, L_(mtSolve, "par"), mtLine, mtStory, mtCheck, L_(mtSolve, "cir0"), mtPut, mtOther, L_(mtSolve, "par"), mtMis],
  medium:[L_(mtSolve, "par"), mtLine, mtStory, L_(mtSolve, "hyp"), mtPut, mtOther, L_(mtSolve, "cir0"), mtTouch, L_(mtSolve, "par"), mtMis],
  spicy:[L_(mtSolve, "cir"), mtLine, L_(mtSolve, "hyp"), mtTouch, mtStory, mtPut, L_(mtSolve, "par"), mtOther, L_(mtSolve, "cir0"), mtMis]
};
if(typeof exVals === "function") PLANS_Q.eh = {
  sweet:[exVals, exFeat, exDraw, L_(ehGraph, "exp"), exWay, hyVals, hyCmp, hyAsym, hyDraw, ehMis],
  mild:[exFeat, exDraw, ehMove, L_(ehGraph, "exp"), exStory, hyWhere, hyAsym, hyDraw, hyStory, ehMis],
  medium:[exFeat, exDraw, exEq, exBack, exStory, hyInt, hyDraw, hyEq, ehSort, ehMis],
  spicy:[exFeat, exX, exEq, exStory, L_(ehGraph, "hyp"), hyInt, exDraw, hyEq, hyStory, ehMis]
};
if(typeof mxPoint === "function") PLANS_Q.mx = { sweet:[mxPoint, mxWho, mxMove], mild:[mxPoint, mxWho, mxMove, mxPair], medium:[mxVert, mxTri, mxWho, ANY(mxPair, mxTan)], spicy:[mxVert, mxWho, mxTri, ANY(mxMove, mxTan), mxPair] };
const MIXPAT = { sweet:["sk", "cc", "mx", "mt", "eh", "cc", "mx", "mt", "sk", "eh"], mild:["cc", "sk", "mx", "mt", "eh", "sk", "mx", "mt", "cc", "eh"], medium:["sk", "mx", "cc", "mt", "mx", "eh", "cc", "mx", "mt", "eh"], spicy:["mx", "sk", "mt", "mx", "cc", "mx", "eh", "mt", "mx", "eh"] };
