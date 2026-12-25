/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed: Sweet, two kinds and a story for each; Mild, some
   are neither; Medium, no story to help, and the reason; Spicy, near
   misses, sentences that don't say enough, jobs that change part way, and
   any multiplier.
   ===================================================================== */
const PLANS_Q = {}, MIXPAT = {};
if(typeof kdDouble === "function") PLANS_Q.kd = {
  sweet:[kdDouble, kdTable, kdSort, kdGraph, kdSay, kdDouble, kdConst, kdRead, kdWords, kdMis],
  mild:[kdDouble, kdTable, kdSort, kdRead, kdSay, kdGraph, kdConst, kdWords, kdOdd, kdMis],
  medium:[kdTable, kdSort, kdRead, kdConst, kdTF, kdGraph, kdDouble, kdWords, kdOdd, kdMis],
  spicy:[kdTable, kdRead, kdTF, kdDouble, kdSort, kdSay, kdWords, kdOdd, kdRead, kdMis]
};
if(typeof fkK === "function") PLANS_Q.fk = {
  sweet:[fkK, fkUse, fkTab, fkGraph, fkK, fkEq, fkUse, fkTwo, fkBack, fkMis],
  mild:[fkK, fkAbs, fkTab, fkEq, fkBack, fkGraph, fkFact, fkUse, fkMake, fkMis],
  medium:[fkAbs, fkBack, fkEq, fkMake, fkRule, fkTab, fkFact, fkGraph, fkTwo, fkMis],
  spicy:[fkAbs, fkFact, fkRule, fkEq, fkBack, fkMake, fkTab, fkLeave, fkGraph, fkMis]
};
