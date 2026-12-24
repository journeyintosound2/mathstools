/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea and its
   picture; Mild, negative numbers and the first mistakes; Medium, make
   it, and read it without the steps; Spicy, work backwards, two ideas at
   once, and the places where a shortcut fails.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof ioPick === "function") PLANS_Q.io = {
  sweet:[ioPick, ioArr, ioIs, ioPut, ioTab, ioVl, ioRead, ioBreak, ioDom, ioReal],
  mild:[ioIs, ioArr, ioPut, ioVl, ioBack, ioRead, ioDom, ioRan, ioReal, ioMis],
  medium:[ioVl, ioPut, ioBack, ioRan, ioRule, ioMakeP, ioRead, ANY(ioTab, ioPick), ioReal, ioMis],
  spicy:[ioMakeP, ioPut, ioBack, ioRule, ioRan, ioUnk, ioReal, ioVl, ioDom, ioMis]
};
if(typeof mgFly === "function") PLANS_Q.mg = {
  sweet:[mgFly, mgPt, mgSlide, mgWhich, mgVal, mgSort, mgWord, mgRule, mgReal, mgNum],
  mild:[mgPt, mgSlide, mgWhich, mgPlot, mgRule, mgWord, mgVal, mgReal, mgDR, mgMis],
  medium:[mgPlot, mgEq, mgSlide, mgWhich, mgNum, mgDR, mgSort, mgBack, mgReal, mgMis],
  spicy:[mgSlide, mgEq, mgPlot, mgBack, mgSame, mgDR, mgNum, mgVal, mgReal, mgMis]
};
if(typeof rsTest === "function") PLANS_Q.rs = {
  sweet:[rsRide, rsTest, rsDraw, rsPts, rsEdge, rsSide, rsStory, rsOne, rsRead, rsMax],
  mild:[rsTest, rsDraw, rsStory, rsOne, rsPts, rsSide, rsRead, rsEdge, rsMax, rsMis],
  medium:[rsDraw, rsTest, rsRead, rsStory, rsOne, rsSide, rsPts, rsSame, rsMax, rsMis],
  spicy:[rsDraw, rsSame, rsRead, rsWhy, rsOne, rsUnk, rsSide, rsStory, rsPts, rsMis]
};
if(typeof mxReg === "function") PLANS_Q.mx = { sweet:[mxSI, mxLine, mxArea], mild:[mxLine, mxSI, mxReg, mxAbove], medium:[mxAbove, mxRoot, mxArea, mxReg, mxVert], spicy:[mxGrow, mxRoot, mxAbove, mxArea, mxVert] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["io", "mg", "rs", "mx", "io", "rs", "mg", "io", "mx", "rs"], mild:["io", "rs", "mg", "mx", "io", "mg", "mx", "rs", "io", "mg"], medium:["mg", "rs", "mx", "io", "mg", "mx", "rs", "io", "mx", "rs"], spicy:["mx", "rs", "mg", "mx", "io", "mg", "mx", "rs", "mx", "io"] };
