/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Congruent Triangles: which moves put it on top, congruent or a
   look-alike, circles, match the corners, the statement (chosen, then
   built), matching parts, enough to be sure? (SSS, SAS, AAS, RHS; SSA and
   AAA not), which test (apart → a common side, crossing lines), pick the
   pair, find a side or an angle, mistakes.
   Similar Triangles: the scale factor from three pairs of sides, the
   third angle, similar or not?, enough to be sure (AAA, SSS, SAS, RHS;
   SSA not), which test (apart → crossing lines, one inside the other),
   the statement, k, find a side, congruent or similar?, mistakes.
   Areas and Volumes: lengths × k → areas × k², volumes × k³; an area or a
   volume of the enlargement; the ratios a : b, a² : b², a³ : b³; k back
   from two areas (√) or two volumes (∛); paint, capacity and mass;
   mistakes.
   Angles in Polygons: cut it into triangles, the angle sum, a missing
   angle (Spicy: in terms of x), the exterior angles add to 360°, a
   missing exterior angle, regular polygons both ways, can it?, interior
   = k × exterior, back from the angle sum, a chain of reasoning with a
   reason for every step, mistakes.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cMoves === "function") PLANS_Q.cong = {
  sweet:[cMoves, cFit, cMatch, cStmt, L_(cEnough, "SSS"), cParts, cTest, cCirc, cEnough, cFind],
  mild:[cMoves, cMatch, cStmt, cEnough, cTest, cParts, cStmt5, L_(cEnough, "SSA"), cFind, cMis],
  medium:[cStmt, cEnough, cTest, cStmt5, cFind, cPick, cParts, cTest, L_(cEnough, "AAA"), cMis],
  spicy:[cTest, cStmt5, cFind, cPick, cEnough, cMis, cTest, cFind, cStmt, cMis]
};
if(typeof sRatio === "function") PLANS_Q.simt = {
  sweet:[sRatio, sThird, sYN, L_(sEnough, "AAA"), sTest, sK, sStmt, sFind, sCS, L_(sEnough, "SSS")],
  mild:[sRatio, sEnough, sThird, sYN, sTest, sStmt, sK, sFind, sCS, sMis],
  medium:[sEnough, sTest, sStmt, sK, sFind, sYN, sThird, sCS, L_(sEnough, "SSA"), sMis],
  spicy:[sTest, sFind, sStmt, sEnough, sK, sYN, sMis, sFind, sCS, sMis]
};
if(typeof vKK === "function") PLANS_Q.av = {
  sweet:[L_(vKK, "area"), vArea, L_(vKK, "vol"), vVol, vWhich, vRatio, vArea, vVol, vCtx, vKK],
  mild:[vKK, vArea, vVol, vRatio, vBackA, vCtx, vWhich, vMis, vArea, vVol],
  medium:[vArea, vVol, vRatio, vBackA, vBackV, vCtx, vMis, vKK, vCtx, vBackA],
  spicy:[vBackA, vBackV, vRatio, vCtx, vMis, vArea, vVol, vCtx, vBackV, vRatio]
};
if(typeof pTri === "function") PLANS_Q.poly = {
  sweet:[pTri, pSum, pMiss, L_(pChain, "poly"), pTri, pSum, pMiss, L_(pChain, "quad"), pMiss, pMis],
  mild:[pSum, pMiss, pExt360, pExtMiss, pRegE, pChain, pSides, pChain, pMis, pTri],
  medium:[pSum, pMiss, pExtMiss, pRegI, pSides, pCan, pChain, pChain, pBack, pMis],
  spicy:[pMiss, pSides, pCan, pMulti, pBack, L_(pChain, "two"), pChain, pExtMiss, pMis, pRegI]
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
const MIXPAT = ["cong", "poly", "simt", "av", "cong", "poly", "simt", "av", "poly", "cong"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__GBQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the four papers is made, then the mix takes one from each in turn, a different kind each time where it can */
    const pool = {};
    ["cong", "simt", "av", "poly"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
