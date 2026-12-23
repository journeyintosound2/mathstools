/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the slant height is given beside the perpendicular height, so
   choose it; Mild, choose it, then find it with Pythagoras; Medium,
   square roots, answers in terms of π mixed in, contexts and costs, back
   to a length; Spicy, rectangular pyramids, several steps, exact
   answers, and back to a radius or a height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof hLine === "function") PLANS_Q.sla = {
  sweet:[L_(hLine, "l", "sq"), hHalf, L_(hFind, "l", "sq"), hJob, L_(hFind, "l", "co"), L_(hLine, "h", "co"), hCould, L_(hFind, "l"), hMis, L_(hFind, "l", "sq")],
  mild:[L_(hLine, "e"), L_(hFind, "l", "sq"), hJob, L_(hFind, "h"), hWhich, L_(hFind, "l", "co"), lv0 => pick([hOrder, hCould])(lv0), L_(hFind, "h"), hMis, hCtx],
  medium:[L_(hFind, "l", null, { num:"any" }), L_(hJob, "e"), L_(hFind, "h"), hWhich, L_(hFind, "b"), hCtx, hMis, L_(hFind, "e"), L_(hFind, "h", "co"), hCtx],
  spicy:[L_(hTwo, "edge"), hRect, hCtx, L_(hFind, "b"), L_(hTwo, "perp"), hMis, L_(hFind, "le"), hRect, hWhich, hCtx]
};
if(typeof pTri === "function") PLANS_Q.pyc = {
  sweet:[pTri, cCur, pNet, pSA, cSec, cSA, pWhich, pSA, pMis, pCtx],
  mild:[pTri, cCur, pSA, pWhich, cSA, pCtx, cSec, pSA, pMis, pRow],
  medium:[L_(pSA, "any"), cSA, pBack, cSec, pMis, L_(cCur, "any"), pCtx, pRow, pDbl, pBack],
  spicy:[pRect, cSA, pBack, cSec, L_(pCtx, "roof"), pMis, pBack, L_(cCur, "any"), pDbl, pRect]
};
if(typeof bSA === "function") PLANS_Q.sph = {
  sweet:[bCirc, bSA, bCover, bHalf, L_(bAdd, "silo"), bCan, bWhich, bSA, bMis, L_(bAdd, "post")],
  mild:[bSA, bCover, bHalf, bAdd, bCan, bOne, bMis, bAdd, bWhich, bLit],
  medium:[bSA, bAdd, bDbl, bHalf, bLit, bBack, bCirc, bMis, bAdd, bCmp],
  spicy:[bAdd, bBack, bHalf, bLit, bDbl, bBack, bMis, bAdd, bCmp, bBack]
};
if(typeof xAsk === "function") PLANS_Q.ask = { sweet:[xSolid, xNeed], mild:[xSolid, xNeed], medium:[xNeed, xSolid], spicy:[xSolid, xNeed] };
if(typeof xArea === "function") PLANS_Q.area = { sweet:[xArea, xArea], mild:[xArea, xArea], medium:[xArea, xArea], spicy:[xArea, xArea] };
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
const MIXPAT = ["sla", "pyc", "ask", "sph", "area", "pyc", "sph", "ask", "area", "sph"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["sla", "pyc", "sph", "ask", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)));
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
