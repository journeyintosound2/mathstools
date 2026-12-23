/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers and a box for every step; Mild, the radius from
   the diameter, decimals, both directions; Medium, every step together,
   working backwards, two units at once; Spicy, sectors, exact answers and
   units of area. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof aRad === "function") PLANS_Q.ca = {
  sweet:[L_(aSlice, "long"), L_(aSquare, "val"), aRad, L_(aSquare, "how"), aRad, aWhich, aDia, aMis, ANY(L_(aSlice, "short"), L_(aComp, "pizza")), aCtx],
  mild:[aDia, ANY(L_(aSlice, "long"), L_(aSquare, "how")), aRad, L_(aPart, "semi"), aWhich, aCtx, L_(aPart, "quad"), aMis, L_(aComp, "pizza"), aDia],
  medium:[aDia, L_(aPart, "semi"), aMis, L_(aShade, "ring"), aBack, aCtx, L_(aComp, "times"), L_(aPart, "three"), aWhich, ANY(L_(aShade, "sqc"), L_(aShade, "win"))],
  spicy:[L_(aPart, "sec"), aBack, L_(aShade, "win"), aCtx, L_(aPart, "sec"), aComp, L_(aShade, "corner"), aMis, aBack, L_(aShade, "ring")]
};
if(typeof cDown === "function") PLANS_Q.cv = {
  sweet:[cOne, cDown, cLine, cUp, cPick, cRule, cDown, cComp, cCtx, cUp],
  mild:[cDown, cUp, cLine, cMis, cRule, cMix, cPick, cUp, cComp, cCtx],
  medium:[cDown, cUp, L_(cMix, "A"), cComp, cLine, cMis, cCtx, cDown, cUp, cCtx],
  spicy:[L_(cArea, "one"), cUp, L_(cArea, "down"), cCtx, L_(cArea, "up"), cMis, cDown, L_(cArea, "field"), cComp, L_(cCtx, "tiles")]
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
/* the same numbers never twice on a paper either: one question must not work out another */
const geoOf = it => it.mq ? JSON.stringify([it.mq.A, it.mq.B, it.mq.top, it.mq.R, it.mq.r, it.mq.s, it.mq.f]) : null;
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 60 : 40); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  const makers = PLANS_Q[CFG.scope][level].slice();
  makers.forEach((f, i) => {
    let it = tryMake(mk(CFG.scope, f), true) || tryMake(mk(CFG.scope, f), false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(mk(CFG.scope, makers[(i + j) % makers.length]), false);
    take(it);
  });
  const out = spread(items);
  /* Medium: the model on request. Spicy: only after checking. Work on the board is there at every level */
  out.forEach(it => { if(!it.mq || it.work || it.noGate) return; if(level === "medium" && !it.after) it.gate = true; if(level === "spicy") it.after = true; });
  return out;
}
