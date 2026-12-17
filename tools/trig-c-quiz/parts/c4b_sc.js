/* =====================================================================
   THE SINE AND COSINE RULES — "apply the sine, cosine and area rules to
   any triangle". The triangles are the Any Triangle tool's own (its
   generators, its solved triangle, its keys). The model: the tool's tab 1
   (drop a height, h two ways, the full pair) or tab 2 (no full pair: swing
   to a right angle, the correction) for THIS question, stopping before
   the answer; naming and choosing questions show ANOTHER triangle.
   Conventions: the sine rule only ever finds an acute angle (NESA leaves
   the ambiguous case to Trigonometry D); obtuse angles in the cosine rule
   from Medium.
   ===================================================================== */
const ROLES3 = ["L", "R", "T"], OTH = { L:["R", "T"], R:["L", "T"], T:["L", "R"] };
/* names in the words: a side by its small letter (a) or as a segment (BC); an angle by its letter (A) or ∠A */
const IL = s => `<i class="mv">${s}</i>`;
const segOf = (R, r) => OTH[r].map(x => R.N(x)).sort().join("");
const sNm = (R, r, seg) => seg ? IL(segOf(R, r)) : IL(R.n(r));
const aNm = (R, r, seg) => seg ? `∠${IL(R.N(r))}` : IL(R.N(r));
const sNmT = (R, r, seg) => seg ? segOf(R, r) : R.n(r);
const aNmT = (R, r, seg) => seg ? `∠${R.N(r)}` : R.N(r);
const triName = R => ROLES3.map(r => R.N(r)).join("");
const AU = (R, v) => `${vs(v)} ${R.u}`;
/* the pieces a question gives, in words: the angles, then the sides */
function givenWords(R, seg){
  const g = R.g, out = [];
  ROLES3.forEach(r => { if(g["a" + r] != null) out.push(`${aNm(R, r, seg)} = ${vs(g["a" + r])}°`); });
  ROLES3.forEach(r => { if(g["s" + r] != null) out.push(`${sNm(R, r, seg)} = ${AU(R, g["s" + r])}`); });
  return out.length > 1 ? out.slice(0, -1).join(", ") + " and " + out[out.length - 1] : out[0];
}
const angWords = ar => ar === "min" ? "to the nearest minute" : "to the nearest degree";
/* a triangle question from the tool: tab 1 (sine rule) or 2 (cosine rule) or 3 (area rule); test(q, R) more conditions */
function genA(tab, o){
  const set = useSet(AT, atSet(tab, Object.assign({ dp:o.dp || 1, ar:o.ar || "deg", letters:o.letters || "mix", obt:!!o.obt }, o.set || {})));
  for(let t = 0; t < 400; t++){
    const q = AT.makeQ(tab, set);
    if(!q || q.tab !== tab || !AT.okQ(q).ok) continue;
    const R = AT.derive(q); if(!R.t || R.ans == null && tab !== 3) continue;
    if(o.test && !o.test(q, R)) continue;
    const isAng = q.f[0] === "a";
    if(isAng ? (o.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) : edgy(R.ans, o.dp || 1)) continue;
    /* never an answer that is already a number in the question */
    const ansS = isAng ? String(Math.round(R.ans)) : fx(R.ans, o.dp || 1);
    if(Object.keys(q.g).some(k => vs(q.g[k]) === ansS || vs(q.g[k]) === vs(rd(R.ans, o.dp || 1)))) continue;
    return { q, R, set };
  }
  return null;
}
/* ---------- the working, by rule (shared with the area questions and the problems in words) ---------- */
function ruleWork(R, dp, ar, seg){
  const t = R.t, g = R.g, X = R.f[1], u = R.u ? " " + R.u : "";
  const A = x => ar === "min" ? angS(nearestMin(x)) : `${Math.round(x)}°`;
  const fin = x => R.f[0] === "a" ? `${fx(x, 2)}°, which is ${A(x)} ${angWords(ar)}` : R.f === "area" ? `${fx(x, dp)}${u}²` : `${fx(x, dp)}${u}`;
  if(R.rule === "sine" || R.rule === "sineA"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P];
    let s = "";
    if(R.third) s += `First the third angle: ∠${R.N(R.third)} = 180° − ${OTH[R.third].map(r => vs(g["a" + r]) + "°").join(" − ")} = ${vs(R.thirdV)}°. `;
    s += `Side ${sNmT(R, P, seg)} = ${vs(sP)}${u} faces ∠${R.N(P)} = ${vs(aP)}°: a full pair. `;
    if(R.rule === "sine"){
      const aX = AT.roundA(t.a[X]);
      return s + `Side ${sNmT(R, X, seg)} faces ∠${R.N(X)} = ${vs(aX)}°, so ${sNmT(R, X, seg)} ÷ sin ${vs(aX)}° = ${vs(sP)} ÷ sin ${vs(aP)}° and ${sNmT(R, X, seg)} = ${vs(sP)} × sin ${vs(aX)}° ÷ sin ${vs(aP)}° ≈ ${fin(R.ans)}.`;
    }
    const sX = g["s" + X], sv = sX * sinD(aP) / sP;
    return s + `∠${R.N(X)} faces side ${sNmT(R, X, seg)} = ${vs(sX)}${u}, so sin ${R.N(X)} ÷ ${vs(sX)} = sin ${vs(aP)}° ÷ ${vs(sP)} and sin ${R.N(X)} = ${vs(sX)} × sin ${vs(aP)}° ÷ ${vs(sP)} ≈ ${fx(sv, 4)}. ${R.N(X)} = sin⁻¹(${fx(sv, 4)}) ≈ ${fin(R.ans)}. It faces the shorter side of the pair, so it is acute: the only answer.`;
  }
  if(R.rule === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    return `No full pair: two sides and the angle between them, so the cosine rule. ${sNmT(R, A0, seg)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}° ≈ ${fx(c2, 2)}, so ${sNmT(R, A0, seg)} ≈ ${fin(R.ans)}.`
      + (a > 90 ? ` cos ${vs(a)}° is negative, so the correction is added: the side is longer than Pythagoras would give.` : "");
  }
  if(R.rule === "cosA"){
    const [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], sx = g["s" + X];
    return `Three sides: the cosine rule for an angle. cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}) = ${fx(sp * sp + sw * sw - sx * sx, 2)} ÷ ${fx(2 * sp * sw, 2)} ≈ ${fx(R.cosV, 4)}, so ${R.N(X)} = cos⁻¹(${fx(R.cosV, 4)}) ≈ ${fin(R.ans)}.`
      + (R.cosV < 0 ? " The cosine is negative, so the angle is obtuse (and cos⁻¹ gives it straight away)." : "");
  }
  if(R.rule === "area"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0];
    return `The angle between the two sides is ∠${R.N(A0)} = ${vs(a)}°. Area = ½ × ${vs(sp)} × ${vs(sw)} × sin ${vs(a)}° ≈ ${fin(R.ans)}.`
      + (a > 90 ? ` The height falls outside the triangle when the angle is obtuse, but sin ${vs(a)}° = sin ${vs(180 - a)}° and the rule still works.` : "");
  }
  /* right-angle trigonometry */
  const ra = R.ra;
  if(R.f[0] === "a") return `There's a right angle at ${R.N(ra)}, so right-angle trigonometry is enough: ${R.fn} ${R.N(X)} = ${vs(g["s" + R.top])} ÷ ${vs(g["s" + R.bot])}, so ∠${R.N(X)} ≈ ${fin(R.ans)}.`;
  const A0 = R.ang;
  return `There's a right angle at ${R.N(ra)}, so right-angle trigonometry is enough: from ${vs(g["a" + A0])}°, the side we want is ${R.fn === "sin" ? "opposite" : "adjacent"} and ${vs(g["s" + ra])}${u} is the hypotenuse, so the answer is ${vs(g["s" + ra])} × ${R.fn} ${vs(g["a" + A0])}° ≈ ${fin(R.ans)}.`;
}
function ruleSlips(R, dp){
  const t = R.t, g = R.g, X = R.f[1], S = [], N = [];
  if(R.rule === "sine"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P], aX = AT.roundA(t.a[X]);
    const O = ROLES3.find(r => r !== X && r !== P), aO = t.a[O];
    S.push({ x:sP * sinD(aP) / sinD(aX), msg:"The fraction is upside down. The side you want goes on top with ITS angle: x ÷ sin(its angle) = the full pair." });
    S.push({ x:sP * sinD(aO) / sinD(aP), msg:`That pairs the side with an angle that doesn't face it. Each side goes with the angle opposite it.` });
    if(R.third) S.push({ x:sP * sinD(g["a" + OTH[R.third].find(r => r !== X)] || 1) / sinD(aP), msg:"Find the third angle first: every side needs the angle facing it." });
    N.push({ x:sP * Math.sin(aX) / Math.sin(aP), msg:RADMSG }, { x:sP * rd(sinD(aX), 2) / rd(sinD(aP), 2), msg:EARLYMSG("the sines") });
  } else if(R.rule === "sineA"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P], sX = g["s" + X], sv = sX * sinD(aP) / sP;
    S.push({ x:sv, msg:`That's sin ${R.N(X)}, not ${R.N(X)}: press SHIFT sin (sin⁻¹) to get the angle.` });
    S.push({ x:180 - R.ans, msg:"That's 180° minus the angle. This angle faces the shorter side, so it is acute." });
    const iv = sP * sinD(aP) / sX; if(iv <= 1) S.push({ x:asinD(iv), msg:"The fraction is upside down: sin(the angle) ÷ its side = sin(the pair's angle) ÷ the pair's side." });
    const rv = sX * Math.sin(aP) / sP; if(Math.abs(rv) <= 1) N.push({ x:Math.asin(rv), msg:RADMSG });
  } else if(R.rule === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    S.push({ x:c2, msg:`That's ${R.n(A0)}²: take the square root.` });
    S.push({ x:Math.sqrt(sp * sp + sw * sw + 2 * sp * sw * cosD(a)), msg:"The rule takes 2ab cos C AWAY. (When the angle is obtuse, cos C is negative, and taking it away makes the side longer.)" });
    const bad = (sp * sp + sw * sw - 2 * sp * sw) * cosD(a); if(bad > 0) S.push({ x:Math.sqrt(bad), msg:"Multiply 2ab by cos C first, then take it away: the calculator does × before −, so type it all in one go." });
    if(Math.abs(a - 90) > 6) S.push({ x:Math.sqrt(sp * sp + sw * sw), msg:`That's Pythagoras: it only works when the angle is 90°. This angle is ${vs(a)}°, so the cosine rule corrects it.` });
    N.push({ x:Math.sqrt(Math.max(0, sp * sp + sw * sw - 2 * sp * sw * Math.cos(a))), msg:RADMSG });
  } else if(R.rule === "cosA"){
    const [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], sx = g["s" + X];
    S.push({ x:R.cosV, msg:`That's cos ${R.N(X)}. Press SHIFT cos (cos⁻¹) to get the angle.` });
    const o1 = (sx * sx + sw * sw - sp * sp) / (2 * sx * sw), o2 = (sx * sx + sp * sp - sw * sw) / (2 * sx * sp);
    if(Math.abs(o1) <= 1) S.push({ x:acosD(o1), msg:`That's the angle at another corner. The side facing ${R.N(X)} is the one taken away: (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²).` });
    if(Math.abs(o2) <= 1) S.push({ x:acosD(o2), msg:`That's the angle at another corner. The side facing ${R.N(X)} is the one taken away: (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²).` });
    if(R.cosV < 0) S.push({ x:acosD(-R.cosV), msg:"The cosine is negative, so the angle is obtuse: keep the minus sign." });
    N.push({ x:Math.acos(R.cosV), msg:RADMSG });
  } else if(R.rule === "area"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0];
    S.push({ x:sp * sw * sinD(a), msg:"Don't forget the ½: a triangle is half of a parallelogram." });
    S.push({ x:.5 * sp * sw, msg:`That's ½ab: the rule needs × sin ${R.N(A0)} as well (the height is ${vs(sw)} × sin ${vs(a)}°, not ${vs(sw)}).` });
    if(cosD(a) > 0) S.push({ x:.5 * sp * sw * cosD(a), msg:"The area rule uses sin, not cos: the height is b sin C." });
    N.push({ x:.5 * sp * sw * Math.sin(a), msg:RADMSG });
  } else if(R.rule === "right" && R.fn){
    if(R.f[0] === "a"){ const v = g["s" + R.top] / g["s" + R.bot]; N.push({ x:R.fn === "tan" ? Math.atan(v) : R.fn === "sin" ? Math.asin(v) : Math.acos(v), msg:RADMSG }); S.push({ x:90 - R.ans, msg:"That's the other acute angle." }); }
    else { const A0 = R.ang, h = g["s" + R.ra]; S.push({ x:h * (R.fn === "sin" ? cosD(g["a" + A0]) : sinD(g["a" + A0])), msg:"That's the other side: from the angle, opposite goes with sin and adjacent with cos." }); N.push({ x:h * (R.fn === "sin" ? Math.sin(g["a" + A0]) : Math.cos(g["a" + A0])), msg:RADMSG }); }
  }
  return { slips:S, nudges:N };
}
const atMask = ["ans", "ansS", "ansA", "ansT", "cRes", "a1", "a2", "cRes2"];
/* the model: the tool's tab for THIS question */
const modelAT = (g, view, stop) => ({ eng:"any", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, why:true }), stop, maskV:atMask, view, ctx:"" });
/* the model on ANOTHER triangle (for naming and choosing questions): tab, the tool's settings, where it stops */
function modelOther(tab, set, stop, view){
  const s = useSet(AT, atSet(tab, set || {}));
  for(let t = 0; t < 100; t++){ const q = AT.makeQ(tab, s); if(q && AT.okQ(q).ok) return { eng:"any", mq:q, R:AT.derive(q), set:Object.assign({}, s), stop:stop || "last", view }; }
  return {};
}
/* the answer: a side (dp), an angle (nearest degree, or minutes), an area (units²) */
function ansItem(base, R, dp, ar){
  const X = R.f[1], seg = base.seg;
  if(R.f === "area") return ONE(Object.assign(base, { ans:rd(R.ans, dp), dp, unit:R.u ? R.u + "²" : "", pre:"area ≈" }));
  if(R.f[0] === "a"){
    if(ar === "min") return DMS(Object.assign(base, { v:R.ans, pre:`${aNmT(R, X, seg)} ≈` }));
    return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:`${aNmT(R, X, seg)} ≈` }));
  }
  return ONE(Object.assign(base, { ans:rd(R.ans, dp), dp, unit:R.u, pre:`${sNmT(R, X, seg)} ≈` }));
}
const triPic = (R, o) => PC.tri(Object.assign({ R, unk:"x", aria:`Triangle ${triName(R)}` }, o || {}));
/* the question about a triangle, in words, with or without the picture */
function triQ(R, seg, dp, ar){
  const X = R.f[1], find = R.f[0] === "a" ? `Find ${seg ? aNm(R, X, true) : "angle " + aNm(R, X)}, ${angWords(ar)}.` : `Find ${sNm(R, X, seg)}, ${dpWords(dp)}.`;
  return `In triangle ${IL(triName(R))}, ${givenWords(R, seg)}. ${find}`;
}
/* ---------- the sine rule: a side, or an acute angle ---------- */
function scSine(level, o){
  const L = LVI_[level], kind = o.kind, dp = o.dp || 1, ar = o.ar || "deg", seg = !!o.seg;
  const g = genA(1, { dp, ar, set:{ k1:kind }, letters:L === 0 ? "abc" : "mix",
    test:(q, R) => q.kind === kind && (!o.v || q.v === o.v || (o.v === "third" && !!R.third)) && (o.v !== "direct" || !R.third) }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const stop = L === 0 ? "solve" : "rule";
  return ansItem(Object.assign({ cat:kind === "side" ? "sc-sine" : "sc-sineA", seg, q:triQ(R, seg, dp, ar) + (pic ? "" : " Sketch it first."), pic:pic ? triPic(R) : "",
    slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, seg) }, L === 3 ? {} : modelAT(g, "The sine rule: drop a height", stop)), R, dp, ar);
}
/* ---------- the cosine rule: a side from two sides and the angle between, or an angle from three sides ---------- */
function scCos(level, o){
  const L = LVI_[level], kind = o.kind, dp = o.dp || 1, ar = o.ar || "deg", seg = !!o.seg, obt = o.obt;
  const g = genA(2, { dp, ar, obt:!!obt, set:{ k2:kind }, letters:L === 0 ? "abc" : "mix",
    test:(q, R) => q.kind === kind && (obt !== "must" || (kind === "side" ? q.g.aL > 90 : R.ans > 90)) }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const stop = L === 0 ? "solve" : "rule";
  return ansItem(Object.assign({ cat:kind === "side" ? "sc-cos" : "sc-cosA", seg, q:triQ(R, seg, dp, ar) + (pic ? "" : " Sketch it first."), pic:pic ? triPic(R) : "",
    slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, seg) }, L === 3 ? {} : modelAT(g, kind === "side" ? "The cosine rule: Pythagoras, corrected" : "The cosine rule for an angle", stop)), R, dp, ar);
}
/* ---------- which side faces which angle? ---------- */
function scName(level){
  const g = genA(1, { dp:1, letters:level === "sweet" ? "abc" : "mix" }); if(!g) return null;
  const R = g.R, r = pick(ROLES3), segs = ROLES3.map(x => segOf(R, x));
  if(Math.random() < .5){
    return MC(Object.assign({ cat:"sc-name", q:`In triangle ${IL(triName(R))}, which side is ${IL(R.n(r))}?`, pic:triPic(R, { bare:true }),
      opts:segs.map(s => IL(s)), right:ROLES3.indexOf(r), keep:true, row:true,
      why:() => `Side ${R.n(r)} faces angle ${R.N(r)}: it is the side that doesn't touch ${R.N(r)}, ${segOf(R, r)}.` }, modelOther(1, { k1:"side" }, "pairs", "Pair each side with the angle facing it (another triangle)")));
  }
  return MC(Object.assign({ cat:"sc-name", q:`In triangle ${IL(triName(R))}, which angle faces the side ${IL(segOf(R, r))}?`, pic:triPic(R, { bare:true, mark:{ s:[r] } }),
    opts:ROLES3.map(x => "∠" + IL(R.N(x))), right:ROLES3.indexOf(r), keep:true, row:true,
    why:() => `${segOf(R, r)} joins ${OTH[r].map(x => R.N(x)).join(" and ")}, so the angle facing it is at the third corner, ${R.N(r)}. That's why it is called ${R.n(r)}.` },
    modelOther(1, { k1:"side" }, "pairs", "Pair each side with the angle facing it (another triangle)")));
}
/* ---------- acute, right or obtuse? (three sides: compare the squares first) ---------- */
function scKind(level){
  const want = pick(["acute", "obtuse", "obtuse", "acute", "right"]);
  let a, b, c;
  for(let t = 0; t < 200; t++){
    if(want === "right"){ const T = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), m = pick([1, 1, 2]); [a, b, c] = T.map(x => x * m); break; }
    a = rnd(4, 15); b = rnd(4, 15); c = rnd(Math.max(a, b) + 1, a + b - 1);
    const d = a * a + b * b - c * c;
    if(want === "acute" && d > 6 && d < a * b * .9) break;
    if(want === "obtuse" && d < -6) break;
  }
  const N3 = shuffle(pick(AT.LETTERS)), u = pick(["cm", "m"]), top = N3[2];
  const sides = shuffle([[N3[0] + N3[1], c], [N3[1] + N3[2], a], [N3[0] + N3[2], b]]);
  const words = sides.map(([s, v]) => `${IL(s.split("").sort().join(""))} = ${v} ${u}`);
  const big = `${N3[0]}${N3[1]}`.split("").sort().join(""), sum = a * a + b * b, cc = c * c;
  const why = `The largest angle faces the longest side, ${big} = ${c}. Compare its square with the other two squares added: ${c}² = ${cc} and ${a}² + ${b}² = ${sum}. ${cc < sum ? `${cc} is less, so ∠${top} is acute: the cosine rule takes something away` : cc > sum ? `${cc} is more, so ∠${top} is obtuse: the cosine rule adds something on` : "They are equal, so ∠" + top + " is a right angle: Pythagoras"}.`;
  return MC(Object.assign({ cat:"sc-kind", q:`A triangle has sides ${words.slice(0, 2).join(", ")} and ${words[2]}. Is its largest angle, ∠${IL(top)}, acute, a right angle or obtuse?`,
    opts:["Acute", "A right angle", "Obtuse"], right:want === "acute" ? 0 : want === "right" ? 1 : 2, keep:true, row:true, why:() => why },
    level === "spicy" ? {} : modelOther(2, { k2:"ang", obt:true }, "compare", "Three sides: compare the squares (another triangle)")));
}
/* ---------- which equation finds x? ---------- */
function scEq(level, o){
  const sine = o.rule === "sine", L = LVI_[level];
  const g = sine ? genA(1, { dp:1, set:{ k1:"side" }, letters:L === 0 ? "abc" : "mix", test:(q, R) => !R.third }) : genA(2, { dp:1, set:{ k2:"side" }, letters:"mix" }); if(!g) return null;
  const R = g.R, t = R.t, G = R.g, X = R.f[1];
  let opts;
  if(sine){
    const P = R.pair, aP = vs(G["a" + P]), sP = vs(G["s" + P]), aX = vs(AT.roundA(t.a[X])), O = ROLES3.find(r => r !== X && r !== P), aO = vs(AT.roundA(t.a[O]));
    const E = (n1, d1, n2, d2) => M(`${FRH(n1, d1)} = ${FRH(n2, d2)}`);
    opts = [E(XV, `sin ${aX}°`, sP, `sin ${aP}°`), E(XV, `sin ${aP}°`, sP, `sin ${aX}°`), E(XV, `sin ${aO}°`, sP, `sin ${aP}°`), E(XV, `sin ${aX}°`, `sin ${aP}°`, sP)];
  } else {
    const A0 = R.inc, [p, w] = R.sp, sp = vs(G["s" + p]), sw = vs(G["s" + w]), a = vs(G["a" + A0]);
    opts = [M(`${XV}² = ${sp}² + ${sw}² − 2 × ${sp} × ${sw} × cos ${a}°`), M(`${XV}² = ${sp}² + ${sw}² + 2 × ${sp} × ${sw} × cos ${a}°`),
      M(`${XV}² = ${sp}² + ${sw}²`), M(`${XV}² = ${sp}² + ${sw}² − ${sp} × ${sw} × cos ${a}°`)];
  }
  return MC(Object.assign({ cat:"sc-eq", q:`${triQ(R, false, 1, "deg").replace(/ Find [^.]*\./, "")} Which equation finds ${XV}, the side ${IL(R.n(X))}?`, pic:triPic(R), opts:distinct(opts), two:true,
    why:() => ruleWork(R, 1, "deg", false) }, L === 3 ? {} : modelAT(g, sine ? "The sine rule: drop a height" : "The cosine rule: Pythagoras, corrected", "rule")));
}
/* ---------- spot the mistake ---------- */
function scMis(level){
  const kind = pick(["sine", "sineA", "cosS", "cosA"]);
  const g = kind === "sine" ? genA(1, { dp:1, set:{ k1:"side" } }) : kind === "sineA" ? genA(1, { dp:1, set:{ k1:"ang" } }) : genA(2, { dp:1, obt:true, set:{ k2:kind === "cosS" ? "side" : "ang" } });
  if(!g) return null;
  const R = g.R, t = R.t, G = R.g, X = R.f[1], who = pick(NAMESP), u = R.u ? " " + R.u : "";
  const W = { pair:"Paired a side with an angle it doesn't face", upside:"The fraction is upside down", root:"Forgot to take the square root", order:"Took 2ab away before multiplying by cos C",
    inv:"Used cos (or sin) instead of cos⁻¹ (or sin⁻¹)", rad:"The calculator was in radians", sign:"Lost the minus sign of the cosine", other:"Took away the wrong side's square" };
  let right, work, pool;
  if(kind === "sine"){
    const P = R.pair, aP = G["a" + P] != null ? G["a" + P] : AT.roundA(t.a[P]), sP = G["s" + P], aX = AT.roundA(t.a[X]), O = ROLES3.find(r => r !== X && r !== P), aO = AT.roundA(t.a[O]);
    /* the radian slip only when it gives a believable length (a negative or tiny side would give itself away) */
    right = pick(sP * Math.sin(aX) / Math.sin(aP) > .3 * sP ? ["pair", "upside", "rad"] : ["pair", "upside"]);
    work = right === "pair" ? `${R.n(X)} = ${vs(sP)} × sin ${vs(aO)}° ÷ sin ${vs(aP)}° ≈ ${fx(sP * sinD(aO) / sinD(aP), 1)}${u}` : right === "upside" ? `${R.n(X)} = ${vs(sP)} × sin ${vs(aP)}° ÷ sin ${vs(aX)}° ≈ ${fx(sP * sinD(aP) / sinD(aX), 1)}${u}`
      : `${R.n(X)} = ${vs(sP)} × sin ${vs(aX)}° ÷ sin ${vs(aP)}° ≈ ${fx(sP * Math.sin(aX) / Math.sin(aP), 1)}${u}`;
    pool = ["root", "order", "inv", "sign"];
  } else if(kind === "sineA"){
    const P = R.pair, aP = G["a" + P], sP = G["s" + P], sX = G["s" + X], sv = sX * sinD(aP) / sP;
    right = pick(["inv", "upside"]);
    work = right === "inv" ? `sin ${R.N(X)} = ${vs(sX)} × sin ${vs(aP)}° ÷ ${vs(sP)}, so ${R.N(X)} ≈ ${fx(sv, 4)}` : `sin ${R.N(X)} = ${vs(sP)} × sin ${vs(aP)}° ÷ ${vs(sX)}, so ${R.N(X)} = sin⁻¹(…) ≈ ${(sP * sinD(aP) / sX) <= 1 ? fx(asinD(sP * sinD(aP) / sX), 1) + "°" : "Math ERROR"}`;
    pool = ["pair", "root", "order", "sign"];
  } else if(kind === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], a = G["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    const can = (sp * sp + sw * sw - 2 * sp * sw) * cosD(a) > 0;
    const radOk = sp * sp + sw * sw - 2 * sp * sw * Math.cos(a) > Math.pow(.3 * Math.max(sp, sw), 2);
    right = pick((can ? ["root", "order"] : ["root"]).concat(radOk ? ["rad"] : []));
    work = right === "root" ? `${R.n(A0)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(c2, 1)}${u}`
      : right === "order" ? `${R.n(A0)}² = (${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)}) × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(Math.sqrt((sp * sp + sw * sw - 2 * sp * sw) * cosD(a)), 1)}${u}`
      : `${R.n(A0)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(Math.sqrt(Math.max(0, sp * sp + sw * sw - 2 * sp * sw * Math.cos(a))), 1)}${u}`;
    pool = ["pair", "upside", "inv", "other"];
  } else {
    const [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], sx = G["s" + X];
    const o1 = (sx * sx + sw * sw - sp * sp) / (2 * sx * sw);
    right = R.cosV < 0 ? pick(["sign", "inv"]) : pick(["inv", "other"]);
    work = right === "inv" ? `cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}), so ${R.N(X)} ≈ ${fx(R.cosV, 4)}`
      : right === "sign" ? `cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}) ≈ ${fx(-R.cosV, 4)}, so ${R.N(X)} ≈ ${fx(acosD(-R.cosV), 1)}°`
      : `cos ${R.N(X)} = (${vs(sx)}² + ${vs(sw)}² − ${vs(sp)}²) ÷ (2 × ${vs(sx)} × ${vs(sw)}), so ${R.N(X)} ≈ ${fx(acosD(o1), 1)}°`;
    pool = ["pair", "upside", "root"];
  }
  const opts = [W[right]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"sc-mis", q:`${who} answered this: <span class="qCtx">“${triQ(R, false, 1, "deg")}”</span> ${who}'s working: <span class="wk">${work}</span>What went wrong?`, pic:triPic(R), opts, two:true,
    why:() => ruleWork(R, 1, "deg", false) }, level === "medium" ? modelAT(g, kind[0] === "s" ? "The sine rule" : "The cosine rule", "rule") : {}));
}
/* ---------- a problem in words (sine or cosine rule) ---------- */
function genCtx(o){
  const set = useSet(AT, atSet(4, { k4:"all", dp:o.dp || 1, ar:o.ar || "deg" }));
  for(let t = 0; t < 400; t++){
    const q = AT.makeQ(4, set); if(!q || !AT.okQ(q).ok) continue;
    if(o.rules && !o.rules.includes(q.kind)) continue;
    const R = AT.derive(q); if(R.ans == null) continue;
    const ang = q.f[0] === "a";
    if(ang ? (o.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) : edgy(R.ans, o.dp || 1)) continue;
    return { q, R, set };
  }
  return null;
}
function ctxItem(level, o, cat){
  const L = LVI_[level], dp = o.dp || 1, ar = o.ar || "deg";
  const g = genCtx({ dp, ar, rules:o.rules }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), ang = R.f[0] === "a";
  const tail = R.f === "area" ? ` Give the area ${dpWords(dp)}.` : ang ? ` Give the angle ${angWords(ar)}.` : ` Give your answer ${dpWords(dp)}.`;
  return ansItem(Object.assign({ cat, seg:true, q:`${R.words}${tail} Sketch it first.`, pic:"", slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, true) },
    L >= 3 ? { ctx:"c" + g.q.c } : Object.assign(modelAT(g, "Which rule? Sketch it, then choose", "rule"), { ctx:"c" + g.q.c })), R, dp, ar);
}
const scCtx = (level, o) => ctxItem(level, Object.assign({ rules:["sine", "sineA", "cosS", "cosA"] }, o || {}), "sc-ctx");
