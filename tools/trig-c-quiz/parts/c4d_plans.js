/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Trigonometry in 3D: boxes and tents with the triangle to find first
   (Sweet); pyramids, two decimal places and a tower's height (Mild); no
   triangle given, minutes, towers seen from two places (Medium); bearings
   from a tower, the lengths in words only, mistakes (Spicy).
   Sine and cosine rules: names, a full pair given, acute only (Sweet); the
   third angle first, which equation (Mild); obtuse angles in the cosine
   rule, minutes, problems in words (Medium); words only, mistakes (Spicy).
   Area rule and which rule: which angle, the area, which rule from a
   picture (Sweet, Mild); obtuse angles, which rule from the words, the
   side from the area (Medium, Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  td:{
    sweet:[() => tdFirst("sweet", { kind:"boxD" }), () => tdSolid("sweet", { kind:"boxD", nice:true }), () => tdSolid("sweet", { kind:"boxA" }), () => tdSolid("sweet", { kind:"tentD" }), () => tdFirst("sweet", { kind:"tentD" }),
      () => tdSolid("sweet", { kind:"tentA" }), () => tdSolid("sweet", { kind:"boxD" }), () => tdSolid("sweet", { kind:"boxA" }), () => tdSolid("sweet", { kind:"tentD" }), () => tdSolid("sweet", { kind:"tentA" })],
    mild:[() => tdFirst("mild", { kind:"pyrE" }), () => tdSolid("mild", { kind:"pyrE" }), () => tdSolid("mild", { kind:"pyrA" }), () => tdSolid("mild", { kind:"boxD", dp:2 }), () => tdSolid("mild", { kind:"pyrF" }),
      () => tdSolid("mild", { kind:"pyrH" }), () => tdSolid("mild", { kind:"tentA" }), () => tdTower("mild", { ask:"h" }), () => tdSolid("mild", { kind:"tentD", dp:2 }), () => tdSolid("mild", { kind:"boxA" })],
    medium:[() => tdSolid("medium", { kind:"boxD", dp:2 }), () => tdSolid("medium", { kind:"boxA", ar:"min" }), () => tdSolid("medium", { kind:"pyrE", dp:2 }), () => tdTower("medium", { ask:"ab" }), () => tdSolid("medium", { kind:"pyrF", ar:"min" }),
      () => tdSolid("medium", { kind:"pyrH", dp:2 }), () => tdTower("medium", { ask:"beta" }), () => tdSolid("medium", { kind:"tentA", ar:"min" }), () => tdMis("medium"), () => tdSolid("medium", { kind:"tentD", dp:2 })],
    spicy:[() => tdTower("spicy", { ask:"bear" }), () => tdMis("spicy"), () => tdSolid("spicy", { kind:"pyrH", dp:2 }), () => tdSolid("spicy", { kind:"pyrA", ar:"min" }), () => tdTower("spicy", { ask:"beta", ar:"min" }),
      () => tdSolid("spicy", { kind:"boxD", dp:2 }), () => tdTower("spicy", { ask:"bearW" }), () => tdMis("spicy"), () => tdSolid("spicy", { kind:"boxA", ar:"min" }), () => tdTower("spicy", { ask:"ab", dp:2 })]
  },
  sc:{
    sweet:[() => scName("sweet"), () => scSine("sweet", { kind:"side", v:"direct" }), () => scKind("sweet"), () => scCos("sweet", { kind:"side" }), () => scSine("sweet", { kind:"ang" }),
      () => scEq("sweet", { rule:"sine" }), () => scCos("sweet", { kind:"ang" }), () => scSine("sweet", { kind:"side", v:"direct" }), () => scName("sweet"), () => scCos("sweet", { kind:"side" })],
    mild:[() => scName("mild"), () => scSine("mild", { kind:"side", v:"third" }), () => scSine("mild", { kind:"ang" }), () => scCos("mild", { kind:"side", dp:2 }), () => scKind("mild"),
      () => scCos("mild", { kind:"ang" }), () => scEq("mild", { rule:"cos" }), () => scSine("mild", { kind:"side", v:"third", dp:2 }), () => scCos("mild", { kind:"side" }), () => scSine("mild", { kind:"ang" })],
    medium:[() => scCos("medium", { kind:"side", obt:"must", dp:2 }), () => scSine("medium", { kind:"ang", ar:"min" }), () => scCos("medium", { kind:"ang", obt:"must", ar:"min" }), () => scKind("medium"), () => scSine("medium", { kind:"side", v:"third", dp:2, seg:true }),
      () => scCtx("medium"), () => scCos("medium", { kind:"side", obt:true, dp:2, seg:true }), () => scMis("medium"), () => scSine("medium", { kind:"side", dp:2 }), () => scCos("medium", { kind:"ang", obt:true, ar:"min" })],
    spicy:[() => scCtx("spicy", { dp:2 }), () => scCos("spicy", { kind:"ang", obt:"must", ar:"min", seg:true, pic:false }), () => scMis("spicy"), () => scSine("spicy", { kind:"ang", ar:"min", seg:true, pic:false }), () => scCos("spicy", { kind:"side", obt:"must", dp:2, seg:true, pic:false }),
      () => scCtx("spicy", { ar:"min" }), () => scSine("spicy", { kind:"side", v:"third", dp:2, seg:true, pic:false }), () => scMis("spicy"), () => scCos("spicy", { kind:"ang", obt:true, ar:"min", seg:true, pic:false }), () => scCtx("spicy", { dp:2 })]
  },
  ar:{
    sweet:[() => arIncl("sweet"), () => arArea("sweet"), () => arRule("sweet"), () => arArea("sweet"), () => arRule("sweet"),
      () => arIncl("sweet"), () => arArea("sweet"), () => arRule("sweet"), () => arArea("sweet"), () => arRule("sweet")],
    mild:[() => arArea("mild", { dp:2 }), () => arRule("mild"), () => arIncl("mild"), () => arArea("mild"), () => arRule("mild"),
      () => arArea("mild", { dp:2, seg:true }), () => arRule("mild"), () => arArea("mild"), () => arRule("mild"), () => arArea("mild", { seg:true })],
    medium:[() => arArea("medium", { obt:"must" }), () => arRule("medium"), () => arCtx("medium"), () => arArea("medium", { obt:true, dp:2, seg:true }), () => arRule("medium"),
      () => arBack("medium"), () => arCtx("medium", { dp:2 }), () => arMis("medium"), () => arArea("medium", { obt:"must", seg:true }), () => arRule("medium")],
    spicy:[() => arRule("spicy"), () => arCtx("spicy", { dp:2 }), () => arBack("spicy", { dp:2 }), () => arMis("spicy"), () => arCtx("spicy", { ar:"min" }),
      () => arArea("spicy", { obt:"must", dp:2, seg:true, pic:false }), () => arRule("spicy"), () => arBack("spicy"), () => arCtx("spicy", { dp:2 }), () => arMis("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    let i = left.findIndex(x => x.cat !== prev);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].ans != null ? it.steps[0].ans : "") + "|" + String(it.pic).length;
/* never an answer that is already a number in the question: it reads as an echo */
function echoes(it){
  const s = it.steps[0]; if(s.t !== "fields" || s.dms) return false;
  const as = String(+(+s.fields[0].ans).toFixed(4)); if(as.length < 2) return false;
  const words = String(it.q).replace(/<[^>]+>/g, " ");
  return new RegExp("(^|[^\\d.])" + as.replace(".", "\\.") + "(?![.]?\\d)").test(words);
}
const MIXPAT = ["td", "sc", "ar", "td", "sc", "ar", "td", "sc", "ar", "sc"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["td", "sc", "ar"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(Math.min(take[k].length - 1, rnd(0, 2)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !echoes(it) && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__TCQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
