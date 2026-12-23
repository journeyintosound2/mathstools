/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the uniform face is shaded, whole numbers, decimals to 1 place;
   Mild, find the uniform face yourself, prisms lying down, a diameter;
   Medium, sectors, answers in terms of π mixed in, two solids, litres and
   costs, back to a length; Spicy, holes, the depth of water, several
   steps, exact answers, and back to a radius, an angle or a height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof vLay === "function") PLANS_Q.pri = {
  sweet:[vLay, vGiven, vPrism, vWhich, vCyl, vSame, vFace, vPart, vMis, vCyl],
  mild:[vFace, vPrism, vCyl, vLie, vWhich, vOf, vCut, vPart, vMis, vPart],
  medium:[vPart, vCut, vCyl, vBack, vMis, vLie, vDbl, vPart, vOf, vBack],
  spicy:[vPart, vBack, vLie, vDbl, vPart, vBack, vMis, vCyl, vBack, vCut]
};
if(typeof kAdd === "function") PLANS_Q.com = {
  sweet:[kSort, L_(kAdd, "tb"), kUnit, L_(kHold, "fish"), kGiven, L_(kAdd, "cb"), kUnit, kHole, kMis, L_(kHold, "tank")],
  mild:[kSort, kAdd, kUnit, L_(kHole, "pipe"), kHold, kGiven, kMake, kHalf, kMis, kHold],
  medium:[kAdd, kHole, kHold, kDepth, kMis, kMake, kHalf, kAdd, kBack, kFill],
  spicy:[kHole, kBack, L_(kHold, "pool"), kDepth, kAdd, kMis, kMake, kBack, kDepth, kWhich]
};
if(typeof xNeed === "function") PLANS_Q.need = { sweet:[xNeed, xBoth, xBoth, xNeed], mild:[xNeed, xBoth, xBoth, xBoth], medium:[xBoth, xBoth, xNeed, xBoth], spicy:[xBoth, xBoth, xBoth, xNeed] };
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
const MIXPAT = ["need", "pri", "com", "area", "pri", "need", "com", "area", "pri", "com"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__VAQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["pri", "com", "need", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
