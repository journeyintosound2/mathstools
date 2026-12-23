/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers, views to choose, areas given or a box for every
   step; Mild, the area first, diameters, one unit into another; Medium,
   views to draw, decimals, every step together, back to a length; Spicy,
   buildings from their views, mixed units, exact answers, and contexts
   worked backwards. Within a paper no two questions in a row are the
   same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof vView === "function") PLANS_Q.vp = {
  sweet:[L_(vView, "front"), pLayer, L_(vView, "top"), pSlice, vCount, L_(pBase, "tri"), pBox, L_(vView, "top"), pMis, ANY(L_(pBase, "trap"), L_(pBase, "ell"))],
  mild:[L_(vView, "right"), pBox, vPlan, L_(pPrism, "tri"), vCount, pSlice, vComb, ANY(L_(pPrism, "trap"), L_(pPrism, "ell")), vFrom, ANY(pMis, pWhich)],
  medium:[L_(vDraw, "front"), pPrism, L_(vDraw, "right"), pWhich, vSolid, pDbl, vBuild, pPrism, L_(vDraw, "top"), pMis],
  spicy:[vDraw, L_(pPrism, "para"), L_(vLim, "most"), pDbl, L_(vPlan, true), L_(pPrism, "ell"), vBuild, L_(vLim, "few"), pMis, L_(pPrism, "trap")]
};
if(typeof cVol === "function") PLANS_Q.cc = {
  sweet:[cFill, uCube, cBase, uCap, cVol, uPick, L_(cFill, "ml"), uCap, cBase, cVol],
  mild:[L_(cVol, "r"), uVol, L_(cVol, "d"), uPick, cWhich, uCan, cTwo, uCap, cMis, uShare],
  medium:[L_(cVol, "d"), uVol, uCan, cSheet, uBig, cDbl, cMis, uCap, cVol, uShare],
  spicy:[cVol, uCan, cSheet, uVol, cTwo, uBig, uShare, cDbl, cMis, cVol]
};
if(typeof bLayer === "function") PLANS_Q.mp = {
  sweet:[bLayer, kTank, bBox, kRise, bEdge, bArea, kFill, bBox, bLayer, kRise],
  mild:[bBox, kSlab, bLen, kRise, bEdge, kFill, bArea, bMis, kRain, bWhich],
  medium:[bLen, kTank, bCan, kSlab, bSame, kPour, bEdge, kFill, bMis, ANY(kRain, bWhich)],
  spicy:[bRad, kRain, bFace, kRise, bSame, kTank, bEdge, kFill, bMis, ANY(kSlab, bRad)]
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    let i = -1;
    left.forEach((x, j) => { if(x.cat !== prev && (i < 0 || cnt[x.cat] > cnt[left[i].cat])) i = j; });
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 220) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "")
  + "|" + String(it.pic).length + "|" + (it.key || "");
/* the same solid never twice on a paper either: one question must not work out another */
const geoOf = it => it.mq && it.mq.tab !== 4 ? JSON.stringify([it.mq.H, it.mq.p, it.mq.c && it.mq.L ? it.mq.c : null, it.mq.w, it.mq.d, it.mq.r, it.mq.h, it.mq.e, it.mq.L]) : null;
const MIXPAT = ["vp", "cc", "mp", "vp", "mp", "cc", "vp", "cc", "mp", "vp"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["vp", "cc", "mp"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => { const it = tryMake(mk(k, f), true) || tryMake(mk(k, f), false); if(it && it.key) keys.add(it.key); return it; }).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)) && !geos.has(geoOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)) && !geos.has(geoOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)));
      if(j < 0) j = 0;
      if(pool[k].length) take(pool[k].splice(j, 1)[0]);
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level].slice();
    makers.forEach((f, i) => {
      let it = tryMake(mk(CFG.scope, f), true) || tryMake(mk(CFG.scope, f), false);
      for(let j = 1; !it && j < makers.length; j++) it = tryMake(mk(CFG.scope, makers[(i + j) % makers.length]), false);
      take(it);
    });
  }
  const out = spread(items);
  /* Medium: the model on request. Spicy: only after checking. Work on the board is there at every level */
  out.forEach(it => { if(!it.mq || it.work || it.noGate) return; if(level === "medium" && !it.after) it.gate = true; if(level === "spicy") it.after = true; });
  return out;
}
