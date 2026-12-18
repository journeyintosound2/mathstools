
/* =====================================================================
   TRIGONOMETRIC EQUATIONS — "find the possible angles for a given ratio"
   and "use the sine rule and the area rule to find angles, including
   the ambiguous case". One ratio, two angles: the line y = k (sin), x = k
   (cos) or through the origin with slope k (tan) cuts the unit circle
   twice, at the related angle in the two quadrants with the right sign.
   Sweet and Mild click every solution on the circle (Sweet with the line
   drawn); Medium and Spicy type the list. The model is One Ratio, Two
   Angles' tab 4 (the line across the circle and the graph) or Any
   Triangle's Two answers? tab (the gate).
   ===================================================================== */
const DOM = `0° ≤ ${TH} ≤ 360°`;
const eqH = (f, e, k) => `${FW(f)} ${TH} = ${e ? exHQ(e) : V(k)}`;
/* the tool's tab 4 question for f θ = k */
function eqQ(f, k, st){
  const e = exOf(k);
  if(st) return { tab:4, f:st.f, kind:"step", e:st.e, k:exVal(st.e), st };
  return { tab:4, f, kind:e ? "exact" : "calc", k, e:e || null };
}
const solsTxt = (sols, dp) => listAnd(sols.map(x => (dp == null ? V(Math.round(x * 1e6) / 1e6) : String(Math.round(x))) + "°"));
/* the working, in words */
function eqWhy(f, k, dp){
  const s = solveT(f, k), e = exOf(k);
  if(s.none) return `${f} ${TH} is never ${k > 0 ? "more than 1" : "less than −1"}: the line misses the unit circle, so there are no solutions.`;
  if(s.axis) return `The line meets the unit circle on an axis: ${TH} = ${solsTxt(s.sols, null)}${s.sols.includes(0) && s.sols.includes(360) ? " (0° and 360° are the same point)" : ""}.`;
  const r = e ? Math.round(s.rel) : s.rel, rS = e ? `${r}°` : `${fx(r, 2)}°`, qs = s.quads;
  const ln = qs.map(q => q === 1 ? rS : q === 2 ? `180° − ${rS}` : q === 3 ? `180° + ${rS}` : `360° − ${rS}`);
  return `The related angle: ${e ? `${f} ${rS} = ${exTxt({ k:e.k, sg:1 })}` : `${f}⁻¹ ${V(Math.abs(k))} ≈ ${rS}`}. ${f} ${TH} is ${k > 0 ? "positive" : "negative"} in quadrants ${qs[0]} and ${qs[1]}, so ${TH} = ${ln[0]} or ${ln[1]}: ${TH} = ${solsTxt(s.sols, dp)}.`;
}
/* ---------- click every solution (Sweet: the line is drawn; Mild: it isn't) ---------- */
function eqClick(level, o){
  const L = LVI_[level];
  let f, e;
  if(o && o.axis){ [f, e] = pick([["sin", { k:"1", sg:1 }], ["sin", { k:"0", sg:0 }], ["cos", { k:"1", sg:-1 }], ["cos", { k:"0", sg:0 }], ["sin", { k:"1", sg:-1 }]].filter((x, i) => L > 0 || i === 0)); }
  else if(L === 0){ f = o && o.f || pick(["sin", "cos"]); e = { k:pick(["h", "r2", "r3h"]), sg:1 }; }
  else { f = o && o.f || pick(FNS); e = { k:pick(T4EX[f]), sg:o && o.sg || (Math.random() < .6 ? -1 : 1) }; }
  const k = exVal(e), s = solveT(f, k), kM = exTxt(e);
  const q = `Solve ${eqH(f, e)} for ${DOM}.`;
  return PTS(Object.assign({ cat:"eq-click", q, f, k, kLab:f === "sin" ? `‹y› = ${kM}` : f === "cos" ? `‹x› = ${kM}` : `slope ${kM}`, sols:s.sols, line:L === 0, labels:"sel",
    why:() => eqWhy(f, k, null), hideNums:s.sols.map(x => x + "°") }, modelO(eqQ(f, k), L === 0 ? "count" : "line", "The line across the circle and the graph")));
}
/* ---------- how many solutions? ---------- */
function eqCount(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS);
  const k = f === "tan" ? pick([-3.2, -.6, .4, 2.5]) : pick(L === 0 ? [.3, .6, -.4, 1.4, 1, .8] : [.35, -.65, -1.3, 1.2, -1, .9, -.2]);
  const kk = f === "cos" && k === 1 ? .7 : k, n = solveT(f, kk).sols.length;
  return MC(Object.assign({ cat:"eq-count", q:`How many solutions does ${eqH(f, exOf(kk), kk)} have for ${DOM}?`, opts:["0", "1", "2", "3"], right:n, keep:true, row:true,
    why:() => Math.abs(kk) > 1 && f !== "tan" ? `${f} ${TH} is never ${kk > 0 ? "more than 1" : "less than −1"}: the line misses the unit circle.` : n === 1 ? `The line just touches the unit circle at one point: ${TH} = ${solveT(f, kk).sols[0]}°.` : `The line cuts the unit circle twice: one ratio, two angles.` },
    modelO(eqQ(f, kk), "line", "The line across the circle and the graph")));
}
/* ---------- which two quadrants? ---------- */
function eqQuads(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS), sg = Math.random() < .55 ? -1 : 1, qs = QUADS[f][sg];
  const all = [[1, 2], [2, 3], [3, 4], [1, 4], [2, 4], [1, 3]], nm = p => `${QW[p[0]]} and ${QW[p[1]]}`;
  const opts = [nm(qs)].concat(shuffle(all.filter(p => !(p[0] === qs[0] && p[1] === qs[1]))).slice(0, 3).map(nm));
  const e = { k:pick(T4EX[f]), sg };
  /* no model: any line across the circle shows the two quadrants, which is the question */
  return MC(Object.assign({ cat:"eq-quads", q:`${FW(f)} ${TH} is ${sg > 0 ? "positive" : "negative"}. Which two quadrants can ${TH} be in?`, opts, two:true,
    why:() => `${f === "sin" ? "sin is up: " + (sg > 0 ? "above" : "below") + " the x-axis" : f === "cos" ? "cos is across: " + (sg > 0 ? "right of" : "left of") + " the y-axis" : "tan is up ÷ across: " + (sg > 0 ? "the same signs" : "different signs")}, so the ${nm(qs)} quadrants.` }));
}
/* ---------- the related angle first ---------- */
function eqRel(level){
  const f = pick(FNS), e = { k:pick(T4EX[f]), sg:-1 }, k = exVal(e), s = solveT(f, k), r = Math.round(s.rel);
  return ONE(Object.assign({ cat:"eq-rel", q:`To solve ${eqH(f, e)} for ${DOM}, what is the related angle?`, ans:r, dp:null, int:true, unit:"°", pre:"related angle =",
    slips:[{ x:s.sols[0], msg:"That's one of the solutions. The related angle is the acute angle with the same size of value: ignore the sign." }, { x:90 - r, msg:`${f} ${D(90 - r)} = ${exTxt(exact(f, 90 - r))}: check the special triangle.` }],
    why:() => `Ignore the sign: ${f} ${D(r)} = ${exTxt({ k:e.k, sg:1 })}, so the related angle is ${D(r)}. (Then the sign picks the quadrants: ${QUADS[f]["-1"].join(" and ")}.)`, noCalc:true },
    modelO(eqQ(f, k), "count", "The line across the circle and the graph")));
}
/* ---------- solve it: the list typed (Medium and Spicy) ---------- */
function eqSlips(f, k, dp){
  const s = solveT(f, k), out = [];
  if(s.none || s.axis) return out;
  const r = s.rel, R0 = x => dp == null ? Math.round(x * 1e6) / 1e6 : Math.round(x);
  /* the related angle in the other pairs of quadrants */
  [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]].forEach(p => {
    if(p[0] === s.quads[0] && p[1] === s.quads[1]) return;
    out.push({ list:p.map(q => R0(inQuad(q, r))), msg:`Check the quadrants: ${f} is ${k > 0 ? "positive" : "negative"} in quadrants ${s.quads.join(" and ")}, not ${p.join(" and ")}.` });
  });
  return out;
}
function eqExact(level, o){
  const L = LVI_[level];
  let f, e;
  if(o && o.axis){ [f, e] = pick([["tan", { k:"0", sg:0 }], ["sin", { k:"1", sg:-1 }], ["cos", { k:"0", sg:0 }], ["sin", { k:"0", sg:0 }], ["cos", { k:"1", sg:-1 }]]); }
  else { f = o && o.f || pick(FNS); e = { k:pick(T4EX[f]), sg:o && o.sg || (Math.random() < .65 ? -1 : 1) }; }
  const k = exVal(e), s = solveT(f, k);
  return ANGS(Object.assign({ cat:"eq-exact", q:`Solve ${eqH(f, e)} for ${DOM}.`, sols:s.sols, dp:null, slips:eqSlips(f, k, null), why:() => eqWhy(f, k, null), noCalc:true, chk:{ f, k },
    hideNums:s.sols.map(x => x + "°") }, L === 2 ? modelO(eqQ(f, k), "rel", "The line across the circle and the graph", k > 0 ? { maskV:ortMask.concat(["relRes"]) } : null) : {}));
}
function eqCalc(level, o){
  const L = LVI_[level], f = o && o.f || pick(FNS);
  let k, s;
  for(let t = 0; t < 60; t++){
    k = f === "tan" ? rd(.3 + Math.random() * 3.2, 1) : rd(.12 + Math.random() * .82, 2);
    if(Math.random() < .6) k = -k;
    if(exOf(k)) continue;
    s = solveT(f, k);
    if(s.sols.some(x => Math.abs(x % 1 - .5) < .08)) continue;
    break;
  }
  const radR = Math.abs(f === "sin" ? Math.asin(Math.abs(k)) : f === "cos" ? Math.acos(Math.abs(k)) : Math.atan(Math.abs(k)));
  return ANGS(Object.assign({ cat:"eq-calc", q:`Solve ${eqH(f, null, k)} for ${DOM}. Give the angles to the nearest degree.`, sols:s.sols, dp:0, slips:eqSlips(f, k, 0), rad:radR, chk:{ f, k },
    why:() => eqWhy(f, k, 0), hideNums:s.sols.map(x => Math.round(x) + "°") }, L === 2 ? modelO(eqQ(f, k), "count", "The line across the circle and the graph", { maskV:ortMask.concat(["relRes"]) }) : {}));
}
function eqStep(level){
  const st = pick(STEPS4), k = exVal(st.e), s = solveT(st.f, k), L = LVI_[level];
  const h = st.h.replace(/√\{([^}]*)\}/g, (m, x) => RT(x)).replace(/sin θ|cos θ|tan θ/g, m => `${FW(m.slice(0, 3))} ${TH}`);
  return ANGS(Object.assign({ cat:"eq-step", q:`Solve ${h} for ${DOM}.`, sols:s.sols, dp:null, slips:eqSlips(st.f, k, null).concat([{ list:solveT(st.f, -k).sols, msg:"Check the sign when you move the number across: the ratio on its own is " + exTxt(st.e) + "." }]),
    why:() => `${st.how}: ${st.f} ${TH} = ${exTxt(st.e)}. ${eqWhy(st.f, k, null)}`, noCalc:true, hideNums:s.sols.map(x => x + "°"), chk:{ f:st.f, k, st:st.h } },
    L === 2 ? modelO(eqQ(st.f, k, st), "first", "Get the ratio on its own") : {}));
}
/* ---------- the ambiguous case: the sine rule for an angle ---------- */
const atMask = ["ans", "ansS", "ansA", "ansT", "cRes", "a1", "a2", "cRes2"];
function eqAmb(level, o){
  const L = LVI_[level], want = o && o.cse || (L === 2 ? pick(["two", "two", "one"]) : pick(["two", "two", "one", "none"]));
  const set = atSet(5, { k5:"sine", n5:want === "two" ? "two" : "mix" });
  Object.assign(AT.S.set, set);
  for(let t = 0; t < 300; t++){
    const q = AT.makeQ(5, set);
    if(!q || q.kind !== "sine" || q.cse !== want || !AT.okQ(q).ok) continue;
    const R = AT.derive(q);
    if(R.cse !== want) continue;
    if(R.ang1 != null && (Math.abs(R.ang1 % 1 - .5) < .08)) continue;
    const sols = R.cse === "none" ? [] : R.cse === "two" ? [R.ang1, R.ang2] : [R.ang1];
    const N = r => R.N(r), n = r => R.n(r), u = R.u;
    const tri = ["L", "R", "T"].map(N).sort().join("");
    const qT = `In triangle ${IL(tri)}, ∠${IL(N("L"))} = ${vs(q.g.aL)}°, ${IL(n("R"))} = ${vs(q.g.sR)} ${u} and ${IL(n("L"))} = ${vs(q.g.sL)} ${u}. Find every possible size of ∠${IL(N("R"))}, to the nearest degree.`;
    const slips = R.cse === "two" ? [{ list:[Math.round(R.ang1)], msg:`That's one triangle. The obtuse angle 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}° has the same sine, and ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is less than 180°, so it fits too: two triangles.` }]
      : R.cse === "one" ? [{ list:[Math.round(R.ang1), Math.round(R.ang2)], msg:`The obtuse angle doesn't fit: ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is more than 180°. Only one triangle.` }, { list:[Math.round(R.ang2)], msg:`The obtuse angle doesn't fit: ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is more than 180°. The angle is ${Math.round(R.ang1)}°.` }] : [];
    const why = () => R.cse === "none" ? `sin ${N("R")} = ${vs(q.g.sR)} × sin ${vs(q.g.aL)}° ÷ ${vs(q.g.sL)} ≈ ${fx(R.sv, 4)}, which is more than 1: no angle has a sine more than 1, so no triangle fits (the ${vs(q.g.sL)} ${u} side is shorter than the height ${fx(R.h, 2)}).`
      : `sin ${N("R")} = ${vs(q.g.sR)} × sin ${vs(q.g.aL)}° ÷ ${vs(q.g.sL)} ≈ ${fx(R.sv, 4)}, so ${N("R")} ≈ ${Math.round(R.ang1)}° or 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}°. ${R.cse === "two" ? `${vs(q.g.aL)}° + ${Math.round(R.ang2)}° < 180°, so both fit: two triangles.` : `But ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° > 180°: only ${Math.round(R.ang1)}° fits.`}`;
    return ANGS(Object.assign({ cat:"eq-amb", q:qT, sols, dp:0, range:[0, 180], slips, pre:`∠${IL(N("R"))} ≈`, why, rad:R.sv <= 1 ? Math.asin(R.sv) : null, chk:{ amb:{ A:q.g.aL, b:q.g.sR, a:q.g.sL } } },
      L === 2 ? { eng:"any", mq:q, R, set:Object.assign({}, set), stop:"sinB", maskV:atMask, view:"Two answers? The gate" } : {}));
  }
  return null;
}
/* ---------- an angle from the area (Spicy): sin C = 2 × area ÷ (ab), both angles fit ---------- */
function eqArea(level){
  const set = atSet(5, { k5:"area" }); Object.assign(AT.S.set, set);
  for(let t = 0; t < 300; t++){
    const q = AT.makeQ(5, set);
    if(!q || q.kind !== "area" || !AT.okQ(q).ok) continue;
    const R = AT.derive(q);
    if(Math.abs(R.ang1 % 1 - .5) < .08) continue;
    const N = r => R.N(r), n = r => R.n(r), u = R.u;
    const tri = ["L", "R", "T"].map(N).sort().join("");
    return ANGS({ cat:"eq-amb", q:`Triangle ${IL(tri)} has ${IL(n("T"))} = ${vs(q.g.sT)} ${u}, ${IL(n("R"))} = ${vs(q.g.sR)} ${u} and an area of ${vs(q.g.area)} ${u}². Find every possible size of ∠${IL(N("L"))}, the angle between those two sides, to the nearest degree.`,
      sols:[R.ang1, R.ang2], dp:0, range:[0, 180], pre:`∠${IL(N("L"))} ≈`, rad:Math.asin(R.sv), chk:{ area:{ a:q.g.sT, b:q.g.sR, S:q.g.area } },
      slips:[{ list:[Math.round(R.ang1)], msg:`That's one. sin ${N("L")} = ${fx(R.sv, 4)} is also the sine of 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}°, and two sides with any angle between them make a triangle: both fit.` }],
      why:() => `Area = ½ab sin C, so sin ${N("L")} = 2 × ${vs(q.g.area)} ÷ (${vs(q.g.sT)} × ${vs(q.g.sR)}) ≈ ${fx(R.sv, 4)}: ${N("L")} ≈ ${Math.round(R.ang1)}° or ${Math.round(R.ang2)}°. Both fit.` });
  }
  return null;
}
/* ---------- spot the mistake ---------- */
function eqMis(level){
  const nm = pick(NAMESP), kind = pick(["one", "calc", "quads"]);
  if(kind === "one"){
    const f = pick(["sin", "cos"]), e = { k:pick(["h", "r2", "r3h"]), sg:pick([1, -1]) }, s = solveT(f, exVal(e));
    return MC(Object.assign({ cat:"eq-mis", q:`${nm} solved ${eqH(f, e)} for ${DOM} and wrote ${TH} = ${s.sols[0]}°. What went wrong?`,
      opts:[`There's another angle, ${s.sols[1]}°: ${f} is ${e.sg > 0 ? "positive" : "negative"} in two quadrants`, `Nothing: ${s.sols[0]}° is the only angle from 0° to 360° with this ${f}`, `${s.sols[0]}° is wrong: the angle is ${(s.sols[0] + 180) % 360}°, half a turn on`, `There's another angle, ${f === "sin" ? 360 - s.sols[0] : 180 - s.sols[0]}°: the reflection of the stick`],
      why:() => eqWhy(f, exVal(e), null), noCalc:true }, modelO(eqQ(f, exVal(e)), "count", "The line across the circle and the graph")));
  }
  if(kind === "calc"){
    const k = -pick([.3, .4, .6, .7, .2]), s = solveT("sin", k), c = Math.round(asinD(k));
    return MC({ cat:"eq-mis", q:`${nm} solved ${eqH("sin", null, k)} for ${DOM} on the calculator and wrote ${TH} = ${D(c)}. What went wrong?`,
      opts:[`${D(c)} isn't from 0° to 360°: the angles are ${solsTxt(s.sols, 0)}`, `Nothing: ${D(c)} is what sin⁻¹ gives, so it is the answer`, `The calculator should be in radians, not degrees`, `It should be ${D(-c)}: the sign was dropped`], two:true,
      why:() => `sin⁻¹ gives an angle from −90° to 90°. Use the related angle, ${Math.round(s.rel)}°, in the quadrants where sin is negative (3 and 4): ${solsTxt(s.sols, 0)}.` });
  }
  const f = "tan", r = pick([30, 45, 60]), e = { k:{ 30:"ir3", 45:"1", 60:"r3" }[r], sg:-1 }, s = solveT(f, exVal(e));
  return MC(Object.assign({ cat:"eq-mis", q:`${nm} solved ${eqH(f, e)} for ${DOM} and wrote ${TH} = ${180 - r}° and ${180 + r}°. What went wrong?`,
    opts:[`${180 + r}° is in the third quadrant, where tan is positive: the angles are ${s.sols[0]}° and ${s.sols[1]}°`, `Nothing: tan is negative in the second and third quadrants`, `There's a third angle too: tan repeats every 90°`, `The related angle should be ${90 - r}°, measured to the y-axis`], two:true,
    why:() => eqWhy(f, exVal(e), null), noCalc:true }, modelO(eqQ(f, exVal(e)), "count", "The line across the circle and the graph")));
}
