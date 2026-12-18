
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   The unit circle and graphs: read P, the signs, related angles in the
   second quadrant, read a graph, sin(180° − A) (Sweet); tan from P, all
   four quadrants, the graphs' symmetry, cos and tan of 180° − A, m = tan θ
   (Mild); which quadrant, any related angle, negative angles, how many
   crossings, an angle from a gradient, mistakes (Medium); one coordinate
   and Pythagoras, past 360°, sin(−θ), a negative gradient (Spicy).
   Exact values: 0° to 90° from the cards and the special triangles
   (Sweet); any multiple of 30° or 45° with its sign, from the cards
   (Mild); typed, negative angles, complementary angles, mistakes
   (Medium); typed, past 360°, expressions (Spicy).
   Equations: click the solutions with the line drawn (Sweet); without
   it, negative values and tan (Mild); typed exactly and with the
   calculator, one step first, the ambiguous case (Medium); the axes, the
   area rule, no triangle (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  uc:{
    sweet:[() => ucPoint("sweet", { f:"sin" }), () => ucSign("sweet"), () => ucRel("sweet"), () => ucGraph("sweet", { kind:"read" }), () => ucSupp("sweet"),
      () => ucPoint("sweet", { f:"cos" }), () => ucSign("sweet"), () => ucRel("sweet"), () => ucGraph("sweet", { kind:"read" }), () => ucSupp("sweet")],
    mild:[() => ucPoint("mild", { f:"tan" }), () => ucSign("mild"), () => ucRel("mild"), () => ucGraph("mild", { kind:"other" }), () => ucSupp("mild"),
      () => ucGrad("mild", { kind:"m" }), () => ucSign("mild"), () => ucRel("mild"), () => ucGraph("mild", { kind:"count" }), () => ucSupp("mild")],
    medium:[() => ucWhichQ("medium"), () => ucRel("medium"), () => ucSame("medium", { kind:"neg" }), () => ucGraph("medium", { kind:"count" }), () => ucSupp("medium"),
      () => ucGrad("medium", { kind:"ang" }), () => ucMis("medium"), () => ucGraph("medium", { kind:"undef" }), () => ucRel("medium"), () => ucSame("medium", { kind:"neg" })],
    spicy:[() => ucPyth("spicy"), () => ucSame("spicy", { kind:"past" }), () => ucGrad("spicy", { kind:"neg" }), () => ucMis("spicy"), () => ucGraph("spicy", { kind:"both" }),
      () => ucRel("spicy"), () => ucNegF("spicy"), () => ucWhichQ("spicy"), () => ucSame("spicy", { kind:"neg" }), () => ucGrad("spicy", { kind:"m" })]
  },
  ex:{
    sweet:[() => exVal1("sweet"), () => exTri("sweet", { kind:"diag" }), () => exVal1("sweet"), () => exAng("sweet"), () => exComp("sweet"),
      () => exTri("sweet", { kind:"read" }), () => exVal1("sweet"), () => exTri("sweet", { kind:"height" }), () => exVal1("sweet"), () => exComp("sweet")],
    mild:[() => exVal1("mild", { q:2 }), () => exVal1("mild", { q:3 }), () => exComp("mild"), () => exVal1("mild", { axis:true }), () => exAng("mild"),
      () => exVal1("mild", { q:4 }), () => exTri("mild", { kind:"read" }), () => exVal1("mild", { q:2 }), () => exComp("mild"), () => exVal1("mild", { q:pick([3, 4]) })],
    medium:[() => exVal1("medium", { q:2 }), () => exVal1("medium", { q:3 }), () => exVal1("medium", { neg:true }), () => exMis("medium"), () => exComp("medium"),
      () => exVal1("medium", { q:4 }), () => exVal1("medium", { axis:true, f:"tan" }), () => exVal1("medium", { neg:true }), () => exMis("medium"), () => exVal1("medium", { q:pick([2, 3, 4]) })],
    spicy:[() => exVal1("spicy", { past:true }), () => exExpr("spicy"), () => exVal1("spicy", { neg:true }), () => exExpr("spicy"), () => exMis("spicy"),
      () => exVal1("spicy"), () => exExpr("spicy"), () => exComp("spicy"), () => exVal1("spicy", { past:true }), () => exExpr("spicy")]
  },
  eq:{
    sweet:[() => eqClick("sweet", { f:"sin" }), () => eqCount("sweet"), () => eqClick("sweet", { f:"cos" }), () => eqQuads("sweet"), () => eqClick("sweet", { f:"sin" }),
      () => eqCount("sweet"), () => eqClick("sweet", { f:"cos" }), () => eqQuads("sweet"), () => eqClick("sweet", { axis:true }), () => eqClick("sweet")],
    mild:[() => eqClick("mild", { f:"sin", sg:-1 }), () => eqRel("mild"), () => eqClick("mild", { f:"cos", sg:-1 }), () => eqCount("mild"), () => eqClick("mild", { f:"tan", sg:1 }),
      () => eqQuads("mild"), () => eqClick("mild", { f:"tan", sg:-1 }), () => eqRel("mild"), () => eqClick("mild", { axis:true }), () => eqClick("mild", { f:"cos" })],
    medium:[() => eqExact("medium", { f:"sin" }), () => eqCalc("medium", { f:"cos" }), () => eqStep("medium"), () => eqAmb("medium", { cse:"two" }), () => eqMis("medium"),
      () => eqExact("medium", { f:"tan" }), () => eqCalc("medium", { f:"sin" }), () => eqCount("medium"), () => eqExact("medium", { f:"cos", sg:-1 }), () => eqAmb("medium")],
    spicy:[() => eqStep("spicy"), () => eqCalc("spicy", { f:"tan" }), () => eqAmb("spicy"), () => eqExact("spicy", { axis:true }), () => eqArea("spicy"),
      () => eqMis("spicy"), () => eqCalc("spicy", { f:"cos" }), () => eqStep("spicy"), () => eqAmb("spicy", { cse:pick(["one", "none"]) }), () => eqExact("spicy", { f:"sin", sg:-1 })]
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
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 200) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 140) : "") + "|" + String(it.pic).length;
const MIXPAT = ["uc", "ex", "eq", "uc", "ex", "eq", "uc", "ex", "eq", "eq"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["uc", "ex", "eq"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(Math.min(take[k].length - 1, rnd(0, 2)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), items = [];
  const tryMake = f => { for(let t = 0; t < 14; t++){ try{ const it = f(); if(it && !seen.has(sigOf(it))) return it; } catch(e){ if(window.__TDQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]);
    if(!it) return;
    seen.add(sigOf(it)); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
