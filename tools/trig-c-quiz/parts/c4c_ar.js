/* =====================================================================
   THE AREA RULE AND WHICH RULE? — "use the area rule to find the area of
   a triangle" and "choose the appropriate rule for problems involving
   non-right-angled triangles". The model: the Any Triangle tool's tab 3
   (half of base × height, the height is b sin C) for THIS question, or
   its tab 4 (sketch it, say what you know, why that rule) for ANOTHER
   problem when the question is which rule to use. Obtuse angles from
   Medium. The four choices always include right-angle trigonometry.
   ===================================================================== */
/* ---------- the area of a triangle from two sides and the angle between them ---------- */
function arArea(level, o){
  o = o || {};
  const L = LVI_[level], dp = o.dp || 1, seg = !!o.seg, obt = o.obt;
  const g = genA(3, { dp, obt:!!obt, letters:L === 0 ? "abc" : "mix", test:q => obt !== "must" || q.g.aL > 90 }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const q = `In triangle ${IL(triName(R))}, ${givenWords(R, seg)}. Find the area of the triangle, ${dpWords(dp)}.${pic ? "" : " Sketch it first."}`;
  return ansItem(Object.assign({ cat:"ar-area", seg, q, pic:pic ? triPic(R, { areaLab:"Area = ?" }) : "", slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, "deg", seg) },
    L === 3 ? {} : modelAT(g, "The area rule: half of base × height", L === 0 ? "solve" : "rule")), R, dp, "deg");
}
/* ---------- which angle goes in ½ab sin C? ---------- */
function arIncl(level){
  const L = LVI_[level], g = genA(3, { dp:1, letters:L === 0 ? "abc" : "mix" }); if(!g) return null;
  const R = g.R, t = R.t, aR = Math.round(t.a.R), aL = R.g.aL, aT = 180 - aL - aR;
  if(aT < 15) return null;
  const R2 = Object.assign({}, R, { g:{ aL, aR, aT, sT:R.g.sT, sR:R.g.sR }, f:"" });
  const [p, w] = R.sp;
  return MC(Object.assign({ cat:"ar-incl", q:`To find the area of triangle ${IL(triName(R))} with Area = ½ × ${IL(R.n(p))} × ${IL(R.n(w))} × sin ( ? ), which angle goes in the brackets?`, pic:triPic(R2),
    opts:ROLES3.map(r => `∠${IL(R.N(r))} = ${vs(R2.g["a" + r])}°`).concat(["Any of them"]), right:0, keep:true, two:true,
    why:() => `The area rule uses two sides and the angle BETWEEN them: ${R.n(p)} and ${R.n(w)} meet at ${R.N("L")}, so Area = ½ × ${vs(R.g["s" + p])} × ${vs(R.g["s" + w])} × sin ${vs(aL)}° ≈ ${fx(R.area, 1)} ${R.u}².` },
    modelOther(3, {}, "rule", "The area rule: half of base × height (another triangle)")));
}
/* ---------- which rule? ---------- */
const RULEOPTS = ["Right-angle trigonometry", "The sine rule", "The cosine rule", "The area rule"];
const RULEI = { right:0, sine:1, sineA:1, cosS:2, cosA:2, area:3 };
function ruleWhy(R, seg){
  const k = R.rule, X = R.f[1];
  const head = { right:`There is a right angle, so right-angle trigonometry is enough: no need for the sine or cosine rule.`,
    sine:`A side and the angle facing it are both known (a full pair${R.third ? ", once the third angle is found" : ""}), and the side we want faces a known angle: the sine rule.`,
    sineA:`A full pair is known, and the angle we want faces a known side: the sine rule (the angle is acute, so there is only one).`,
    cosS:`No full pair: two sides and the angle between them, and the side we want faces that angle: the cosine rule.`,
    cosA:`Three sides and no angles: the cosine rule for an angle.`,
    area:`Two sides and the angle between them, and it asks for the area: the area rule, ½ab sin C.` }[k];
  return head + " Ask in this order: is there a right angle? Is there a full pair? Two sides and the angle between them, or three sides? Is it an area?";
}
function rightQ(level){
  const nm = AT.lettersFor({ letters:LVI_[level] === 0 ? "abc" : "mix" }), u = pick(["cm", "m"]);
  for(let t = 0; t < 100; t++){
    const aL = rnd(25, 65), kind = pick(["side", "side", "ang"]);
    const q = kind === "side" ? { tab:4, kind:"right", g:{ aR:90, aL, sR:AT.nice(6, 18) }, f:pick(["sL", "sT"]), nm, u }
      : { tab:4, kind:"right", g:{ aR:90, sL:AT.nice(3, 10), sR:AT.nice(11, 20) }, f:"aL", nm, u };
    const R = AT.derive(q); if(!R.t || !R.fn) continue;
    if(ROLES3.some(r => R.t.a[r] < 15)) continue;
    return { q, R };
  }
  return null;
}
function arRule(level){
  const L = LVI_[level];
  if(L >= 2){
    const g = genCtx({ dp:1 }); if(!g) return null;
    const R = g.R;
    return MC(Object.assign({ cat:"ar-rule", q:`<span class="qCtx">“${R.words}”</span> Which would you use to answer it?`, opts:RULEOPTS.slice(), right:RULEI[R.rule], keep:true, two:true,
      why:() => ruleWhy(R, true), ctx:"c" + g.q.c }, L === 2 ? Object.assign(modelOther(4, { k4:"all" }, "why", "Which rule? Ask in order (another problem)"), { ctx:"c" + g.q.c }) : { ctx:"c" + g.q.c }));
  }
  const want = pick(["right", "sine", "sine", "cosS", "cosA", "area", "right", "cosS"]);
  let R;
  if(want === "right"){ const r = rightQ(level); if(!r) return null; R = r.R; }
  else { const g = want === "area" ? genA(3, { dp:1 }) : want === "sine" ? genA(1, { dp:1, set:{ k1:pick(["side", "ang"]) } }) : genA(2, { dp:1, set:{ k2:want === "cosS" ? "side" : "ang" } }); if(!g) return null; R = g.R; }
  const X = R.f[1], what = R.f === "area" ? "the area" : R.f[0] === "a" ? `the angle θ at ${IL(R.N(X))}` : `the side ${XV}`;
  const pic = triPic(R, R.f === "area" ? { areaLab:"Area = ?" } : {});
  return MC(Object.assign({ cat:"ar-rule", q:`Which would you use to find ${what}?`, pic, opts:RULEOPTS.slice(), right:RULEI[R.rule], keep:true, two:true, why:() => ruleWhy(R, false) },
    modelOther(4, { k4:"all" }, "why", "Which rule? Ask in order (another problem)")));
}
/* ---------- a problem in words, any rule ---------- */
const arCtx = (level, o) => ctxItem(level, Object.assign({ rules:["sine", "sineA", "cosS", "cosA", "area", "right"] }, o || {}), "ar-ctx");
/* ---------- the area is known: a side ---------- */
function arBack(level, o){
  o = o || {};
  const L = LVI_[level], dp = o.dp || 1, g = genA(3, { dp, obt:L >= 2, letters:"mix" }); if(!g) return null;
  const R = g.R, G = R.g, a = G.aL, base = G.sT, area = rd(R.area, R.area > 60 ? 0 : 1), x = 2 * area / (base * sinD(a));
  if(edgy(x, dp) || Math.abs(x - G.sR) > 1.5) return null;
  const seg = true, X = "R", u = R.u;
  const q = `Triangle ${IL(triName(R))} has an area of ${vs(area)} ${u}². ${sNm(R, "T", seg)} = ${AU(R, base)} and ∠${IL(R.N("L"))} = ${vs(a)}°. Find ${sNm(R, X, seg)}, ${dpWords(dp)}.`;
  const why = () => `∠${R.N("L")} is between ${segOf(R, "T")} and ${segOf(R, "R")}, so Area = ½ × ${segOf(R, "T")} × ${segOf(R, "R")} × sin ${vs(a)}°: ${vs(area)} = ½ × ${vs(base)} × ${segOf(R, "R")} × sin ${vs(a)}°. Divide both sides by ½ × ${vs(base)} × sin ${vs(a)}°: ${segOf(R, "R")} = 2 × ${vs(area)} ÷ (${vs(base)} × sin ${vs(a)}°) ≈ ${fx(x, dp)} ${u}.`;
  return ONE(Object.assign({ cat:"ar-back", q, pic:L <= 2 ? triPic(Object.assign({}, R, { g:{ aL:a, sT:base }, f:"sR" }), { areaLab:`Area = ${vs(area)} ${u}²` }) : "",
    ans:rd(x, dp), dp, unit:u, pre:`${segOf(R, X)} ≈`,
    slips:[{ x:area / (base * sinD(a)), msg:"Don't lose the ½: multiply the area by 2 before you divide." }, { x:2 * area / base, msg:"Divide by sin of the angle as well: the area rule has × sin C in it." },
      { x:2 * area / (base * cosD(a)), msg:"The area rule uses sin, not cos." }, { x:2 * area * sinD(a) / base, msg:"sin C is multiplied in the rule, so divide by it to undo it." }],
    nudges:[{ x:2 * area / (base * Math.sin(a)), msg:RADMSG }], why }, L === 3 ? {} : modelOther(3, { obt:false }, "rule", "The area rule: half of base × height (another triangle)")));
}
/* ---------- spot the mistake ---------- */
function arMis(level){
  const g = genA(3, { dp:1, obt:true }); if(!g) return null;
  const R = g.R, G = R.g, [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], a = G.aL, who = pick(NAMESP), u = R.u;
  const aR = Math.round(R.t.a.R), R2 = Object.assign({}, R, { g:{ aL:a, aR, sT:G.sT, sR:G.sR }, f:"" });
  const W = { half:"Forgot the ½", other:"Used an angle that isn't between the two sides", cos:"Used cos instead of sin", rad:"The calculator was in radians", nosin:"Left out the sin of the angle" };
  /* the radian slip only when it gives a believable area (a negative one would give itself away) */
  const right = pick((cosD(a) > .05 ? ["half", "other", "cos"] : ["half", "other"]).concat(Math.sin(a) > .25 ? ["rad"] : []));
  const val = { half:sp * sw * sinD(a), other:.5 * sp * sw * sinD(aR), cos:.5 * sp * sw * cosD(a), rad:.5 * sp * sw * Math.sin(a) }[right];
  const ang = right === "other" ? aR : a, f = right === "cos" ? "cos" : "sin", hf = right === "half" ? "" : "½ × ";
  const work = `Area = ${hf}${vs(sp)} × ${vs(sw)} × ${f} ${vs(ang)}° ≈ ${fx(val, 1)} ${u}²`;
  const opts = [W[right]].concat(shuffle(Object.keys(W).filter(k => k !== right)).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"ar-mis", q:`${who} found the area of this triangle. ${who}'s working: <span class="wk">${work}</span>What went wrong?`, pic:triPic(R2), opts, two:true,
    why:() => ruleWork(R, 1, "deg", false) }, level === "medium" ? modelAT(g, "The area rule: half of base × height", "rule") : {}));
}
