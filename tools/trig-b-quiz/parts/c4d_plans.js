/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Elevation and depression: which angle and why the two are equal, then
   a picture to match, then a side or an angle with the picture drawn
   (Sweet), the eye height and looking down (Mild), words only, minutes
   and two sightings (Medium), two sightings and mistakes (Spicy).
   Bearings: read and set a bearing on a rose and convert (Sweet); back
   bearings, sketches and one leg (Mild); journeys from the words, two
   legs, compass legs (Medium); the bearing back and mistakes (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  ed:{
    sweet:[() => edName("sweet"), () => edEqual("sweet"), () => edSketch("sweet"), () => edSide("sweet", { look:"up", eye:"no" }), () => edEq("sweet"),
      () => edAng("sweet", { look:"up", eye:"no" }), () => edName("sweet"), () => edSide("sweet", { look:"down" }), () => edAng("sweet", { look:"down" }), () => edSide("sweet", { eye:"no" })],
    mild:[() => edName("mild"), () => edEqual("mild"), () => edSketch("mild"), () => edSide("mild", { look:"up", eye:"yes", pic:true }), () => edSide("mild", { look:"down" }),
      () => edAng("mild"), () => edEq("mild"), () => edSide("mild", { eye:"yes", dp:2 }), () => edAng("mild", { look:"up", eye:"yes" }), () => edSide("mild", { look:"down", pic:true })],
    medium:[() => edEqual("medium"), () => edSide("medium", { eye:"yes", dp:2 }), () => edAng("medium", { ar:"min" }), () => edSide("medium", { look:"down", dp:2 }), () => edTwo("medium", { kind:"walk" }),
      () => edAng("medium", { eye:"yes" }), () => edSide("medium", { ang:"min" }), () => edTwo("medium", { kind:"boats" }), () => edMis("medium"), () => edAng("medium", { ar:"min", look:"down" })],
    spicy:[() => edTwo("spicy", { kind:"walk", dp:2 }), () => edSide("spicy", { eye:"yes", dp:2, ang:"min" }), () => edAng("spicy", { ar:"min", eye:"yes" }), () => edTwo("spicy", { kind:"across" }), () => edMis("spicy"),
      () => edSide("spicy", { look:"down", dp:2, ang:"min" }), () => edAng("spicy", { ar:"min" }), () => edTwo("spicy", { kind:"boats", ang:"min", dp:2 }), () => edMis("spicy"), () => edSide("spicy", { dp:2 })]
  },
  br:{
    sweet:[() => brRead("sweet"), () => brSet("sweet"), () => brT2C("sweet"), () => brC2T("sweet"), () => brRead("sweet"),
      () => brBack("sweet"), () => brSketch("sweet"), () => brParts("sweet"), () => brSet("sweet"), () => brDist("sweet", { legs:"dir" })],
    mild:[() => brRead("mild"), () => brT2C("mild"), () => brC2T("mild"), () => brBack("mild"), () => brSet("mild"),
      () => brSketch("mild"), () => brParts("mild"), () => brDist("mild"), () => brBear("mild", { legs:"dir" }), () => brBack("mild", { comp:true })],
    medium:[() => brC2T("medium"), () => brT2C("medium"), () => brBack("medium", { comp:Math.random() < .5 }), () => brParts("medium"), () => brDist("medium", { dp:2 }),
      () => brBear("medium"), () => brRet("medium"), () => brBear("medium", { legs:"comp" }), () => brParts("medium", { dp:2 }), () => brMis("medium")],
    spicy:[() => brBack("spicy", { comp:true }), () => brParts("spicy", { dp:2 }), () => brDist("spicy", { legs:"comp", dp:2 }), () => brBear("spicy", { legs:"comp" }), () => brRet("spicy"),
      () => brMis("spicy"), () => brRet("spicy", { legs:"comp" }), () => brBear("spicy"), () => brMis("spicy"), () => brDist("spicy", { dp:2 })]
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
const MIXPAT = ["ed", "br", "ed", "br", "ed", "br", "ed", "br", "ed", "br"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["ed", "br"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map((k, i) => take[k].splice(Math.min(take[k].length - 1, rnd(0, 1)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__TBQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
