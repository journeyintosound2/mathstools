/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers, every length given, the usual solids, decimals
   to 1 place; Mild, a missing length, a diameter, choose or make the
   net; Medium, answers in terms of π mixed in, open solids, costs, a
   slope to find, joined solids; Spicy, several steps, pipes, exact
   answers, and back from an area to a length.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cMiss === "function") PLANS_Q.comp = {
  sweet:[cMiss, cWork, cCut, cAdd, L_(cPart, "semi"), cCut, L_(cTake, "csq"), L_(cPart, "quad"), cAdd, cCtx],
  mild:[cMiss, cCut, cCurve, L_(cTake, "ring"), cMis, cPath, cPart, cCut, cCurve, cCtx],
  medium:[cAdd, cPart, cCurve, cPath, cMis, cTake, cWave, cBack, cCtx, cCut],
  spicy:[cCurve, L_(cTake, "leaf"), cBack, cCtx, cMis, cTake, cAdd, cBack, cCurve, cCtx]
};
if(typeof nFaces === "function") PLANS_Q.net = {
  sweet:[nFaces, nIs, nLen, nWhich, nSA, L_(nIs, true), nOff, nSA, nMis, nCtx],
  mild:[nIs, nLen, nMake, nSA, nWhich, nEdge, nSA, nOff, nMis, nCtx],
  medium:[nMake, nLen, nSA, nEdge, nStrip, nSA, nIs, nMis, nCtx, nBack],
  spicy:[nSA, nMake, nCtx, nBack, nSA, nMis, nStrip, nWhich, nCtx, nBack]
};
if(typeof yLen === "function") PLANS_Q.cyl = {
  sweet:[yLen, yCurved, yWhich, ySA, L_(ySA, "open"), yOff, yHid, L_(ySA, "closed"), yMis, yCtx],
  mild:[yCurved, ySA, yWhich, L_(ySA, "half"), yHid, yGiven, yOff, yMis, yDrill, yCtx],
  medium:[ySA, yCurved, yDbl, yJoin, L_(ySA, "half"), yMis, L_(yHole, "pipe"), yBack, yGiven, yCtx],
  spicy:[yJoin, L_(yHole, "pipe"), yBack, yCtx, L_(yHole, "bh"), yMis, ySA, L_(yJoin, "hb"), yBack, yCtx]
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
const MIXPAT = ["comp", "net", "cyl", "comp", "net", "cyl", "comp", "net", "cyl", "net"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__AAQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the three papers is made, then the mix takes one from each in turn, a different kind each time where it can */
    const pool = {};
    ["comp", "net", "cyl"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
