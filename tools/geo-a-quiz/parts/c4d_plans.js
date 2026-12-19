
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Similar Figures: same shape? (the pictures, then the numbers), the two
   multipliers, families always similar, enlarge from O on a grid (k = 2
   with rays → 3 or ½ → 3/2 with no rays → O inside), the scale factor and
   a side of the image, angles stay, match the corners, the statement
   (chosen, then built), matching sides, k from the sides, is it similar?
   Scale Factor and Missing Sides: bigger or smaller?, k, x with a frame
   (k then x) → x alone (× k or ÷ k), which calculation, photos and
   shadows → nested and crossed triangles, a ramp, circles, backwards,
   fractions for k, mistakes.
   Scale Drawings: what 1 : n means, the scale bar, measure the plan with a
   ruler you drag (Sweet and Mild) → plan to real and real to plan, a
   scale as a ratio, which drawing is bigger → find the scale, kilometres
   on a map, choose a scale that fits, areas from a plan, mistakes.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {
  sim:{
    sweet:[() => sPick("sweet"), () => sMult("sweet"), () => sEnlPt("sweet"), () => sAlways("sweet"), () => sEnlK("sweet"),
      () => sMatch("sweet"), () => sEnlSide("sweet"), () => sStmt("sweet"), () => sAngle("sweet"), () => sSimYN("sweet")],
    mild:[() => sPick("mild"), () => sEnlPt("mild"), () => sMult("mild"), () => sStmt("mild"), () => sEnlK("mild"),
      () => sSide("mild"), () => sAngle("mild"), () => sTest("mild"), () => sAlways("mild"), () => sMis("mild")],
    medium:[() => sEnlPt("medium"), () => sStmt("medium"), () => sEnlK("medium"), () => sSide("medium"), () => sK3("medium"),
      () => sTest("medium"), () => sAngle("medium"), () => sRead("medium"), () => sAlways("medium"), () => sMis("medium")],
    spicy:[() => sEnlPt("spicy"), () => sStmt("spicy"), () => sRead("spicy"), () => sK3("spicy"), () => sTest("spicy"),
      () => sAlways("spicy"), () => sMis("spicy"), () => sAngle("spicy"), () => sSide("spicy"), () => sEnlK("spicy")]
  },
  side:{
    sweet:[() => kDir("sweet"), () => kX("sweet", { frame:true, unk:"big" }), () => kK("sweet"), () => kX("sweet", { unk:"big" }), () => kCtx("sweet", "photo"),
      () => kX("sweet", { frame:true }), () => kWhich("sweet"), () => kCtx("sweet", "shadow"), () => kX("sweet", { unk:"small" }), () => kX("sweet", { unk:"big" })],
    mild:[() => kK("mild"), () => kX("mild", { unk:"big" }), () => kX("mild", { unk:"small" }), () => kCirc("mild"), () => kCtx("mild", "photo"),
      () => kWhich("mild"), () => kDir("mild"), () => kCtx("mild", "shadow"), () => kMis("mild"), () => kX("mild")],
    medium:[() => kX("medium"), () => kCtx("medium", "nest"), () => kCtx("medium", "cross"), () => kCirc("medium"), () => kK("medium"),
      () => kX("medium", { unk:"small" }), () => kBack("medium"), () => kMis("medium"), () => kCtx("medium", "ramp"), () => kWhich("medium")],
    spicy:[() => kX("spicy"), () => kCtx("spicy", "nest"), () => kCtx("spicy", "cross"), () => kCtx("spicy", "ramp"), () => kBack("spicy"),
      () => kMis("spicy"), () => kCirc("spicy"), () => kK("spicy"), () => kX("spicy", { unk:"small" }), () => kCtx("spicy", "shadow")]
  },
  scale:{
    sweet:[() => dMeans("sweet"), () => dMeasure("sweet"), () => dBar("sweet"), () => dReal("sweet"), () => dMeasure("sweet"),
      () => dUnits("sweet"), () => dWhich("sweet"), () => dMeasure("sweet"), () => dReal("sweet"), () => dBar("sweet")],
    mild:[() => dMeasure("mild"), () => dMeans("mild"), () => dReal("mild"), () => dDrawn("mild"), () => dMeasure("mild"),
      () => dUnits("mild"), () => dBar("mild"), () => dWhich("mild"), () => dMis("mild"), () => dReal("mild")],
    medium:[() => dReal("medium"), () => dDrawn("medium"), () => dScale("medium"), () => dUnits("medium"), () => dMis("medium"),
      () => dReal("medium"), () => dChoose("medium"), () => dScale("medium"), () => dDrawn("medium"), () => dWhich("medium")],
    spicy:[() => dScale("spicy"), () => dDrawn("spicy"), () => dChoose("spicy"), () => dArea("spicy"), () => dReal("spicy"),
      () => dMis("spicy"), () => dArea("spicy"), () => dChoose("spicy"), () => dScale("spicy"), () => dReal("spicy")]
  }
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
/* the same question never twice on a paper, and a figure used once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 200) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 140) : "")
  + "|" + (it.grid ? JSON.stringify(it.grid.P) + it.grid.k.v : "") + "|" + String(it.pic).length;
const MIXPAT = ["sim", "side", "scale", "side", "sim", "scale", "side", "sim", "scale", "side"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__GFQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  if(CFG.scope === "mix"){
    /* every question of the three papers is made, then the mix takes one from each in turn, a different kind each time where it can */
    const pool = {};
    ["sim", "side", "scale"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(f, true) || tryMake(f, false)).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)));
      if(j < 0) j = 0;
      take(pool[k].splice(j, 1)[0]);
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level].slice();
    makers.forEach((f, i) => {
      let it = tryMake(f, true) || tryMake(f, false);
      for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
      take(it);
    });
  }
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
