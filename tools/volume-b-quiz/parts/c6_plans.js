/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the area of the base and the height are given, and both
   heights are marked, so choose the right one; Mild, the area of the
   base first; Medium, the height from the slant height, answers in terms
   of π mixed in, millilitres, sharing out, back to a height; Spicy, every
   step together, solids melted into others, exact answers, and back to a
   radius or a slant height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tFill === "function") PLANS_Q.tip = {
  sweet:[tFill, L_(tBase, "sq"), tFill, L_(tVol, "sq"), tAny, L_(tBase, "co"), tWhich, L_(tVol, "co"), tMis, L_(tBase, "sq")],
  mild:[tFill, L_(tVol, "sq"), tWhich, L_(tVol, "co"), tBase, tCtx, tMis, L_(tVol, "co"), L_(tVol, "re"), tCtx],
  medium:[L_(tVol, "sq", { sl:"l" }), tBack, tDeep, L_(tVol, "co", { sl:"l" }), tShare, tMis, L_(tVol, "co"), tDbl, tCtx, tBack],
  spicy:[L_(tVol, null, { sl:"l", num:"any" }), tBack, tDeep, tShare, tDbl, L_(tVol, "co", { sl:"l", num:"any" }), tBack, tMis, tCtx, tBack]
};
if(typeof oSp === "function") PLANS_Q.bal = {
  sweet:[oCan, oSp, oForm, oOps, L_(oAdd, "bopy"), oSp, oWhich, L_(oAdd, "cyco"), oMis, L_(oTake, "tkco")],
  mild:[oSp, oForm, oHalf, oAdd, oCan, oTake, oMis, oWhich, oAdd, oLit],
  medium:[oSp, oAdd, oDbl, oTake, oLit, oBack, oArea, oMis, oShare, oMelt],
  spicy:[oAddL, oMelt, oBack, oTake, oDbl, oCast, oMis, oBack, lv0 => pick([oCmp, oArea])(lv0), oLit]
};
if(typeof mBoth === "function") PLANS_Q.ask = { sweet:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], mild:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], medium:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], spicy:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")] };        /* one job that covers, and one that fills */
if(typeof mArea === "function") PLANS_Q.area = { sweet:[mArea, mArea], mild:[mArea, mArea], medium:[mArea, mArea], spicy:[mArea, mArea] };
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
const geoOf = it => it.mq ? [it.mq.c || (it.mq.k === "sp" || it.mq.k === "he" || it.mq.k === "bo" ? "ball" : it.mq.r != null ? "co" : "py"), it.mq.r, it.mq.w || it.mq.b, it.mq.d, it.mq.h, it.mq.H].join(",") : null;
const MIXPAT = ["ask", "tip", "bal", "area", "ask", "tip", "bal", "area", "ask", "bal"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__VBQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["tip", "bal", "ask", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => { const it = tryMake(mk(k, f), true) || tryMake(mk(k, f), false); if(it && it.key) keys.add(it.key); return it; }).filter(Boolean); });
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
