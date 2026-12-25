/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed: Sweet, two kinds and a story for each; Mild, some
   are neither; Medium, no story to help, and the reason; Spicy, near
   misses, squares, and any multiplier.
   ===================================================================== */
const PLANS_Q = {}, MIXPAT = {};
if(typeof kdDouble === "function") PLANS_Q.kd = {
  sweet:[kdDouble, kdTable, kdSort, kdGraph, kdDouble, kdTable, kdConst, kdRead, kdWords, kdMis],
  mild:[kdDouble, kdTable, kdSort, kdRead, kdTable, kdGraph, kdConst, kdWords, kdOdd, kdMis],
  medium:[kdTable, kdSort, kdRead, kdConst, kdTF, kdGraph, kdDouble, kdWords, kdOdd, kdMis],
  spicy:[kdTable, kdRead, kdTF, kdDouble, kdSort, kdTable, kdWords, kdOdd, kdRead, kdMis]
};
if(typeof fkK === "function") PLANS_Q.fk = {
  sweet:[fkK, fkUse, fkTab, fkGraph, fkK, fkEq, fkUse, fkTwo, fkBack, fkMis],
  mild:[fkK, fkAbs, fkTab, fkEq, fkBack, fkGraph, fkFact, fkUse, fkMake, fkMis],
  medium:[fkAbs, fkBack, fkEq, fkMake, fkFact, fkTab, fkUse, fkGraph, fkTwo, fkMis],
  spicy:[fkAbs, fkFact, fkSq, fkEq, fkBack, fkMake, fkTab, fkSq, fkGraph, fkMis]
};
