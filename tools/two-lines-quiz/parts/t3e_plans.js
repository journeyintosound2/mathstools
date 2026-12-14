
/* =====================================================================
   THE PAPERS: ten questions a level, a ladder of what is asked
   ===================================================================== */
const PLANS = {
  graph:{
    sweet:[gPairs, gOnLine, gTable, gRead, gBothTable, gPairs, gRead, gTable, gOnLine, gRead],
    mild:[gIntercepts, gRead, gHowManyPic, gClickOn1, gIntercepts, gHowManyPic, gBothTable, gRead, gClickOn1, gHowManyPic],
    medium:[gIntercepts, gHowManyEq, gEstimate, gRead, gHowManyEq, gEstimate, gIntercepts, gHowManyPic, gClickOn1, gRead],
    spicy:[gEstExact, gKParallel, gCSame, gMissing, gHowManyEq, gEstExact, gKParallel, gMissing, gCSame, gHowManyEq]
  },
  sub:{
    sweet:[lv => sWhichEq(lv, "yy"), lv => sSolve(lv, "yy"), lv => sWhichEq(lv, "into"), lv => sOther(lv, "into"), lv => sSolve(lv, "into"), lv => sCheck(lv), lv => sSolve(lv, "yy"), lv => sOther(lv, "yy"), lv => sSolve(lv, "into"), lv => sWhichEq(lv, ["into", "yy"])],
    mild:[lv => sWhichEq(lv, "brk"), lv => sSolve(lv, "brk"), sWhichLetter, sMistake, lv => sSolve(lv, "into"), lv => sOther(lv, "brk"), lv => sSolve(lv, "yy"), lv => sWhichEq(lv, "into"), lv => sSolve(lv, "brk"), lv => sCheck(lv, ["brk", "into"])],
    medium:[sSubject, lv => sSolve(lv, "subj"), sMistake, lv => sSolve(lv, "into"), sWhichLetter, lv => sSolve(lv, "brk"), sSubject, lv => sSolve(lv, "yy"), lv => sOther(lv, ["subj", "brk"]), lv => sSolve(lv, "subj")],
    spicy:[lv => sSolve(lv, "yy", { ok:fracAns }), sNone, sK, lv => sSolve(lv, "into", { ok:fracAns }), sMistake, sSubject, lv => sSolve(lv, "subj"), sNone, lv => sSolve(lv, "brk"), sK]
  },
  elim:{
    sweet:[lv => eReceipt(lv, "Y"), lv => eAddTake(lv, "sub"), lv => eResult(lv, "sub"), lv => eSolve(lv, "sub"), lv => eReceipt(lv, "X"), lv => eAddTake(lv, "add"), lv => eSolve(lv, "add"), lv => eResult(lv, "add"), lv => eSolve(lv, "sub"), lv => eReceipt(lv)],
    mild:[eScaleBy, eScaledEq, lv => eSolve(lv, "scale1"), lv => eMistake(lv, "onlyLeft"), lv => eReceipt(lv, "X"), lv => eSolve(lv, "add"), eScaleBy, lv => eSolve(lv, "scale1"), lv => eResult(lv, ["sub", "add"]), lv => eMistake(lv, "sameSign")],
    medium:[lv => eSolve(lv, "scale2"), eSpecial, lv => eMistake(lv, "subSign"), lv => eSolve(lv, "sub"), eScaledEq, lv => eSolve(lv, "scale1"), eSpecial, lv => eSolve(lv, "add"), lv => eResult(lv, ["sub", "add"]), lv => eSolve(lv, "scale2")],
    spicy:[lv => eSolve(lv, "scale2"), eWhy, gKParallel, lv => eSolve(lv, "scale1"), eMistake, eSpecial, lv => eSolve(lv, "add"), gCSame, lv => eSolve(lv, ["sub", "scale2"]), lv => eResult(lv, ["sub", "add"])]
  },
  words:{
    sweet:[lv => wWhichPair(lv, "sumdiff"), lv => wSolve(lv, "sumdiff"), lv => wWhichPair(lv, "coins"), lv => wSolve(lv, "coins"), lv => wCheckStory(lv, "coins"), lv => wSolve(lv, "ages"), lv => wWhichPair(lv, "ages"), lv => wSolve(lv, "sumdiff"), lv => wCheckStory(lv, "ages"), lv => wSolve(lv, "coins")],
    mild:[lv => wWhichPair(lv, "plans"), lv => wSolve(lv, "plans"), wMeaning, lv => wWhichPair(lv, "rect"), lv => wSolve(lv, "rect"), lv => wCheckStory(lv, "plans"), lv => wSolve(lv, "ages"), lv => wWhichPair(lv, "tickets"), lv => wSolve(lv, "coins"), wMeaning],
    medium:[lv => wWriteOne(lv, "tickets"), lv => wSolve(lv, "tickets"), wMistake, lv => wWriteOne(lv, "coins"), lv => wSolve(lv, "plans"), wMeaning, lv => wSolve(lv, "rect"), lv => wWriteOne(lv, "rect"), lv => wSolve(lv, "tickets"), wMistake],
    spicy:[wCheaper, lv => wSolve(lv, "tickets"), lv => wWriteBoth(lv, "coins"), wMeaning, lv => wSolve(lv, "plans"), lv => wWriteBoth(lv, "tickets"), lv => wSolve(lv, "rect"), wCheaper, wMistake, lv => wSolve(lv, "ages")]
  }
};
/* Mixed: two from Graphically, three each from Substitution and Elimination, two from Word problems (the solving ones first) */
const MIXP = { graph:[3, 4], sub:[1, 4, 2], elim:[3, 2, 6], words:[1, 4] };
const MIX_ORDER = ["graph", "sub", "elim", "words"];
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; FMT.v = "x";
  let fns;
  if(CFG.scope === "mix") fns = MIX_ORDER.flatMap(sc => MIXP[sc].map(i => PLANS[sc][lv][i]));
  else fns = PLANS[CFG.scope][lv].slice();
  const out = [];
  fns.forEach((fn, i) => {
    let it = makeOne(fn, lv);
    if(!it){ const all = CFG.scope === "mix" ? PLANS[MIX_ORDER[Math.min(3, Math.floor(i / 2.5))]][lv] : PLANS[CFG.scope][lv]; for(const g of shuffle(all)){ it = makeOne(g, lv); if(it) break; } }
    if(it) out.push(it);
  });
  FMT.dec = false; FMT.v = "x";
  return out.slice(0, QUIZ_N);
}
