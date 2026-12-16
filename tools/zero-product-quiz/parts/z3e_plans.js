
/* =====================================================================
   THE PAPERS: ten questions a level. The ladder is the model fading (beside at
   Sweet and Mild, on request at Medium, none at Spicy) AND what the student brings:
   Sweet reads the zero product from factors, Mild factorises and makes one side 0,
   Medium meets "= a number", negatives and stories, Spicy works backwards.
   ===================================================================== */
const PLANS = {
  zp:{
    sweet:[lv => zSolveProd(lv, ["two"]), zIsSol, lv => zSolveProd(lv, ["x"]), zPair, lv => zSolveProd(lv, ["two"]),
      zRead, zPair, lv => zSolveTri(lv, ["two"]), lv => zSolveProd(lv, ["sq"]), lv => zSolveTri(lv, ["two"])],
    mild:[lv => zSolveTri(lv, ["two"]), zFactor, zFirstMove, lv => zSolveTri(lv, ["moved"]), lv => zSolveTri(lv, ["dots"]),
      lv => zSolveTri(lv, ["cf"]), zDivMC, zFactor, lv => zSolveTri(lv, ["sq"]), zTrapMC],
    medium:[zTrap, lv => zSolveTri(lv, ["moved"]), zFactor, lv => zWord(lv, "rect"), lv => zSolveTri(lv, ["cf", "dots"]),
      lv => zIsSol(lv, true), lv => zWord(lv, "cons"), lv => zSolveTri(lv, ["moved", "two"]), zTrap, zTrapMC],
    spicy:[zTrap, lv => zFromAns(lv), zWord, zOneC, lv => zSolveTri(lv, ["moved"]),
      zTrap, lv => zFromAns(lv), zWord, lv => zSolveTri(lv, ["cf", "dots", "sq"]), lv => zSolveProd(lv, ["kx"])]
  },
  nm:{
    sweet:[lv => nSolveProd(lv, ["kx"]), lv => nSolveProd(lv, ["lin"]), nIsSol, lv => nSolveProd(lv, ["lin"]), lv => nFirstMove(lv, "div"),
      lv => nSolve(lv, ["div"]), nAC, lv => nSolveProd(lv, ["kx", "lin"]), lv => nSolve(lv, ["cfx"]), lv => nSolveProd(lv, ["lin"])],
    mild:[nAC, nFactor, lv => nSolve(lv, ["nm"]), lv => nFirstMove(lv, "neg"), lv => nSolve(lv, ["div"]),
      lv => nSolve(lv, ["neg"]), nFactor, lv => nSolve(lv, ["cfx"]), nMistake, lv => nSolve(lv, ["nm"])],
    medium:[lv => nSolve(lv, ["nm"]), nCommon, lv => nSolve(lv, ["moved"]), nMistake, nFactor,
      lv => nSolve(lv, ["neg"]), lv => nSolve(lv, ["moved"]), nIsSol, nCommon, lv => nSolve(lv, ["nm", "div", "cfx", "neg", "moved"])],
    spicy:[lv => nSolve(lv, ["moved"]), lv => zFromAns(lv, true), lv => nSolve(lv, ["nm"]), nCommon, nMistake,
      lv => nSolve(lv, ["neg", "moved"]), lv => zFromAns(lv, true), lv => nSolve(lv, ["moved"]), nFactor, lv => nSolve(lv, ["nm", "div", "cfx", "neg", "moved"])]
  },
  cm:{
    sweet:[cDisc, cHowMany, lv => cSolve(lv, "fac", "F", "exact", q => q.std.a === 1 && plainQ(q)), cMethod, cFormWhole,
      cHowMany, lv => cSolve(lv, "fac", "F", "exact", q => plainQ(q)), cDisc, cMethod, lv => cSolve(lv, "one", "best", "exact", plainQ)],
    mild:[cABC, lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a === 1), lv => cSolve(lv, "surd", "C", "exact", q => plainQ(q) && q.std.a === 1 && q.std.b % 2 === 0), cHowMany, lv => cSolve(lv, "none", "Q", "exact", plainQ),
      lv => cSolve(lv, "surd", "Q", "dec2", plainQ), cMethod, lv => cSolve(lv, "fac", "F", "exact", q => plainQ(q) && q.std.a > 1), lv => cSolve(lv, "one", "best", "exact", plainQ), cDisc],
    medium:[lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a > 1), lv => cForm(lv, "ball"), lv => cSolve(lv, "surd", "Q", "dec2", plainQ), cRed, cMethod,
      lv => cSolve(lv, "surd", "C", "exact", q => plainQ(q) && q.std.a === 1 && q.std.b % 2 === 0), cABC, lv => cSolve(lv, "none", "best", "exact", plainQ), lv => cForm(lv, "path"), lv => cSolve(lv, ["fac", "surd", "surd"], "best", "exact", plainQ)],
    spicy:[cK, cMistakeF, cRed, cForm, lv => cSolve(lv, "surd", "Q", "exact", q => plainQ(q) && q.std.a > 1),
      lv => cSolve(lv, "surd", "Q", "dec2", q => plainQ(q) && q.std.a > 1), cK, lv => cSolve(lv, ["fac", "surd", "none", "one"], "best", "exact", plainQ), cMistakeF, cRed]
  }
};
/* Mixed: four from Zero Product and Monic, three from Non-monic, three from Choose a Method, in turn */
const MIXS = ["zp", "nm", "cm", "zp", "nm", "cm", "zp", "nm", "cm", "zp"];
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; doneQ();
  let fns, pool;
  if(CFG.scope === "mix"){ fns = MIXS.map((p, i) => PLANS[p][lv][i]); pool = PLANS.zp[lv].concat(PLANS.nm[lv], PLANS.cm[lv]); }
  else { fns = PLANS[CFG.scope][lv].slice(); pool = fns; }
  const out = [];
  fns.forEach(fn => {
    let it = makeOne(fn, lv);
    if(!it) for(const g of shuffle(pool)){ it = makeOne(g, lv); if(it) break; }
    if(it) out.push(it);
  });
  FMT.dec = false; doneQ();
  return out.slice(0, QUIZ_N);
}
