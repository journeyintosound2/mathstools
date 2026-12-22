/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model (but a proof written by tapping
   the figure, or a shape dragged, is made on the tool's board at every
   level).
   Congruence and Similarity Proofs: find the two triangles, why each
   fact is true, which test, the statement in matching order, a missing
   reason, write the proof, then what?, find a length, spot the flaw.
   Properties of Triangles and Quadrilaterals: which is the definition,
   always/sometimes/never, which property every one has, the family
   tree, the reason for a step of a property's proof, write its
   congruence part, use what's proven (a reason for every step).
   Tests for Quadrilaterals: try to break it (drag at Sweet and Mild),
   which is enough, the reasons in a test's proof, write it (Medium and
   Spicy, tapping the figure), name the shape.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cpPair === "function") PLANS_Q.prf = {
  sweet:[cpPair, cpFact, L_(cpTest, "cong"), cpWrite, cpStmt, cpMiss, cpFact, L_(cpTest, "cong"), cpWrite, cpMiss],
  mild:[cpPair, cpFact, cpStmt, L_(cpTest, "cong"), cpWrite, cpMiss, cpThen, cpFlaw, cpWrite, L_(cpTest, "sim")],
  medium:[cpFact, cpTest, cpStmt, cpWrite, cpThen, cpFlaw, cpWrite, cpFind, cpFlaw, cpMiss],
  spicy:[cpWrite, cpFlaw, cpFind, cpThen, cpWrite, cpStmt, cpFlaw, cpFind, cpWrite, cpTest]
};
if(typeof ptDef === "function") PLANS_Q.prop = {
  sweet:[ptDef, L_(ptAsn, 0), ptHas, ptReason, ptWrite, ptUse, ptTree, ptDef, ptUse, L_(ptAsn, 1)],
  mild:[ptDef, ptAsn, ptHas, ptTree, ptReason, ptWrite, ptUse, ptAsn, ptReason, ptUse],
  medium:[ptAsn, ptHas, ptReason, ptWrite, ptUse, ptTree, L_(ptAsn, 2), ptReason, ptUse, ptDef],
  spicy:[ptAsn, ptReason, ptWrite, ptUse, ptHas, L_(ptAsn, 1), ptReason, ptUse, ptWrite, L_(ptAsn, 2)]
};
if(typeof ttBreak === "function") PLANS_Q.test = {
  sweet:[L_(ttBreak, false), L_(ttBreak, true), ttWhich, L_(ttBreak, false), ttName, L_(ttBreak, true), ttWhich, L_(ttBreak, false), ttName, L_(ttBreak, true)],
  mild:[L_(ttBreak, false), ttWhich, L_(ttBreak, true), ttName, ttReason, L_(ttBreak, false), ttWhich, ttName, L_(ttBreak, true), ttReason],
  medium:[L_(ttBreak, false), ttWhich, ttWrite, ttReason, ttName, L_(ttBreak, true), ttWrite, ttReason, ttName, ttWhich],
  spicy:[ttWrite, L_(ttBreak, false), ttReason, ttName, ttWrite, ttWhich, L_(ttBreak, true), ttReason, ttWrite, ttName]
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
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "")
  + "|" + (it.P ? it.P.gid + it.P.T1s + it.P.T2s : "") + "|" + (it.key || "");
const MIXPAT = ["prf", "prop", "test", "prf", "prop", "test", "prf", "prop", "test", "prf"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    const pool = {};
    ["prf", "prop", "test"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
  /* Medium: the model on request — but never where the board is the answer (a proof tapped on the figure, a shape dragged) */
  if(level === "medium") out.forEach(it => { if(it.mq && !it.work) it.gate = true; });
  /* Spicy: no model — except the board a proof is tapped on (its steps still unlock after checking) */
  if(level === "spicy") out.forEach(it => { if(!it.work){ it.mq = null; } });
  return out;
}
