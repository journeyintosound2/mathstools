
/* =====================================================================
   THE PAPERS: ten questions a level, a ladder of what the student brings
   ===================================================================== */
const PLANS = {
  graph:{
    sweet:[gValues, gIsSol, gClickMeet, gReadX, gTable, gValues, gReadX, gIsSol, gClickMeet, gReadX],
    mild:[lv => gReadX(lv, ["both", "brk", "neg"]), gBetween, gHowManyLin, gIneqRead, gIneqTrue, gHowManyLin, gIneqLine, lv => gReadX(lv, ["brk", "neg"]), lv => gIneqRead(lv, ["both"]), gKeepMeet],
    medium:[gQuadCount, gQuadRead, lv => gIneqRead(lv, ["both", "num"]), gHowManyLinEq, gKeepMeet, gIneqLine, lv => gQuadRead(lv, ["two", "moved", "one"]), gBetween, gIneqSolve, gQuadCount],
    spicy:[gIneqSolve, gCsCount, gQuadEst, gKLin, gHowManyLinEq, gIneqSolve, lv => gQuadRead(lv, ["nonmonic"]), gCsCount, gKeepMeet, gQuadEst]
  },
  sq:{
    sweet:[lv => sqRead(lv, 2), lv => sqSolve(lv, "sq", "perfS"), lv => cubeSolve(lv, "cube", "perfS"), sqHowManyPic, lv => sqSolve(lv, "sq", "perf"),
      lv => cubeSolve(lv, "cube", "perfS"), lv => sqRead(lv, 3), lv => sqSolve(lv, "sq", "perf"), sqHowManyPic, lv => cubeSolve(lv, "cube", "perf")],
    mild:[lv => sqSolve(lv, "asq", "perfS"), sqFirstMove, lv => sqSolve(lv, "sqc", "perf"), lv => cubeSolve(lv, "acube", "perfS"), lv => sqSolve(lv, "sq", "surd"),
      sqHowManyEq, lv => sqSolve(lv, "sq", "surd", "dec2"), sqMistake, lv => cubeSolve(lv, "cube", "non"), lv => sqSolve(lv, "sqc", pick(["perf", "perf", "neg"]))],
    medium:[lv => sqSolve(lv, "hsq", "perf"), lv => sqSolve(lv, "asq", "surd", "dec2"), lv => cubeSolve(lv, "acubec", "perfS"), sqMistake, lv => sqSolve(lv, "sqc", "simp"),
      lv => cubeSolve(lv, "cube", "non", "dec2"), sqHowManyEq, lv => sqSolve(lv, "hsq", "surd"), lv => sqComplete(lv, ["two", "moved"]), cubeWhy],
    spicy:[lv => sqSolve(lv, "ahsq", "perfS"), lv => cubeSolve(lv, "acubec", pick(["non", "simp"])), lv => sqComplete(lv, ["surd"]), sqKOne, sqMistake,
      lv => sqSolve(lv, "sqc", "surd", "dec2"), cubeWhy, lv => sqComplete(lv, ["two", "surd", "moved"]), lv => cubeSolve(lv, "acubec", "non", "dec2"), lv => sqSolve(lv, "hsq", pick(["simp", "neg"]))]
  }
};
/* Mixed: five from each, alternating, the easier ones first */
const MIXP = { graph:[0, 2, 4, 6, 8], sq:[1, 3, 5, 7, 9] };
function makeOne(fn, lv){
  for(let t = 0; t < 40; t++){ try { const it = fn(lv); if(it) return it; } catch(e){ if(t === 39) console.warn(e); } }
  return null;
}
function buildPaper(lv){
  USED = new Set(); FMT.dec = false; FMT.v = "x";
  let fns, pool;
  if(CFG.scope === "mix"){ fns = []; for(let i = 0; i < 5; i++){ fns.push(PLANS.graph[lv][MIXP.graph[i]]); fns.push(PLANS.sq[lv][MIXP.sq[i]]); } pool = PLANS.graph[lv].concat(PLANS.sq[lv]); }
  else { fns = PLANS[CFG.scope][lv].slice(); pool = fns; }
  const out = [];
  fns.forEach(fn => {
    let it = makeOne(fn, lv);
    if(!it) for(const g of shuffle(pool)){ it = makeOne(g, lv); if(it) break; }
    if(it) out.push(it);
  });
  FMT.dec = false; FMT.v = "x";
  return out.slice(0, QUIZ_N);
}
