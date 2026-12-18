
/* =====================================================================
   EXACT VALUES — "derive and apply the exact ratios for 30°, 45° and
   60°" and "verify and use sin A = cos(90° − A) and cos A = sin(90° − A)".
   Half a square (1, 1, √2) gives 45°; half an equilateral triangle of
   side 2 (1, √3, 2) gives 30° and 60°; the axes give 0° and 90°; every
   other multiple of 30° or 45° is the related angle's value with the
   quadrant's sign. Sweet keeps to 0° to 90° (Jeff, 18 Dec 2026); the
   cards at Sweet and Mild, the maths box from Medium. The model is One
   Ratio, Two Angles: tab 1 (the special triangles), tab 2 (the
   reflection in y = x) or tab 3 (the stick, its quadrant and its
   related angle).
   ===================================================================== */
const COMP = { sin:"cos", cos:"sin", tan:"tan" };
/* the usual wrong values for f at a, each with its reason: the sign, the other ratio, the other special angle */
function exSlips(f, a){
  const e = exact(f, a), out = [], r = Math.round(related(a));
  if(!e) return out;
  if(e.sg) out.push({ e:{ k:e.k, sg:-e.sg }, msg:`Check the sign: ${signWhy(f, a).charAt(0).toLowerCase() + signWhy(f, a).slice(1)}` });
  if(f !== "tan"){ const g = COMP[f], e2 = exact(g, a); if(e2 && !exSame(e2, e)) out.push({ e:e2, msg:f === "sin" ? `That's cos ${D(mod360(a))}: sin is the up (the opposite side ÷ the hypotenuse).` : `That's sin ${D(mod360(a))}: cos is the across (the adjacent side ÷ the hypotenuse).` }); }
  else if(e.k !== "und" && e.k !== "0"){ const inv = { ir3:"r3", r3:"ir3", "1":"1" }[e.k]; if(inv && inv !== e.k) out.push({ e:{ k:inv, sg:e.sg }, msg:"That's the fraction upside down: tan is the opposite side ÷ the adjacent side (up ÷ across)." }); }
  if(r === 30 || r === 60){ const e3 = exact(f, inQuad(quadrant(a) || 1, 90 - r)); if(e3 && !exSame(e3, e)) out.push({ e:e3, msg:`That's the value for ${90 - r}°. The related angle here is ${r}°: ${quadrant(a) > 1 ? relCalc(a) + "." : "in half an equilateral triangle, 30° is at the top and 60° at the bottom."}` }); }
  if(e.k === "und") out.push({ e:{ k:"0", sg:0 }, msg:"At this angle across (cos) is 0, so tan = up ÷ across divides by 0: it is undefined, not 0." });
  return out;
}
/* the reason, for the feedback */
function exWhy(f, a){
  const m = mod360(a), qd = quadrant(m), r = Math.round(related(m)), e = exact(f, a);
  const pre = a < 0 || a > 360 ? `${D(a)} ends where ${D(m)} does. ` : "";
  if(!qd){
    const P = `(${exTxt(exact("cos", m))}, ${exTxt(exact("sin", m))})`;
    return `${pre}At ${D(m)} the point on the unit circle is ${P}: cos is across, sin is up${f === "tan" ? `, tan is up ÷ across${e.k === "und" ? ", and dividing by 0 is undefined" : ""}` : ""}. So ${f} ${D(a)} = ${exHQ(e)}.`;
  }
  if(qd === 1){
    const t = r === 45 ? "half a square (sides 1, 1 and √2)" : "half an equilateral triangle (sides 1, √3 and 2)";
    const RWd = { sin:"opposite ÷ hypotenuse", cos:"adjacent ÷ hypotenuse", tan:"opposite ÷ adjacent" };
    return `${pre}From ${t}: ${f} ${D(r)} = ${RWd[f]} = ${exHQ(e)}.`;
  }
  return `${pre}The related angle is ${relCalc(m)}, and ${f} ${D(r)} = ${exHQ(exact(f, r))}. ${cap(signWhy(f, m).replace(/\.$/, ""))}: ${f} ${D(a)} = ${exHQ(e)}.`;
}
/* the model for f at a: the special triangle (tab 1) at 30°, 45°, 60°; the stick (tab 3) elsewhere */
function exModel(f, a, stop3){
  if(a === 30 || a === 45 || a === 60) return modelO({ tab:1, tri:a === 45 ? "45" : "30", a, f }, "pyth", a === 45 ? "Half a square" : "Half an equilateral triangle");
  if(a < -360 || a > 360) return {};
  const ax = mod360(a) % 90 === 0;
  return modelO({ tab:3, f, a }, ax ? "turn" : stop3 || "rel", ax ? "The stick on an axis" : "The stick, its quadrant and its related angle");
}
/* ---------- the exact value of f at a ---------- */
function exVal1(level, o){
  const L = LVI_[level];
  let a, f = pick(FNS);
  if(L === 0) a = pick([30, 45, 60, 30, 45, 60, 0, 90]);
  else if(L === 1) a = o && o.axis ? pick([180, 270, 360, 90]) : inQuad(o && o.q || pick([2, 3, 4]), pick(SPEC));
  else if(L === 2) a = o && o.neg ? pick([-30, -45, -60, -120, -135, -150, -210, -225, -240, -300, -315, -330]) : o && o.axis ? pick([90, 180, 270]) : inQuad(o && o.q || pick([2, 3, 4]), pick(SPEC));
  else a = o && o.past ? pick([390, 405, 420, 480, 495, 510, 570, 600, 675, 690, 750]) : o && o.neg ? pick([-60, -120, -135, -150, -210, -240, -300, -315, -330, -405]) : inQuad(pick([2, 3, 4]), pick(SPEC));
  if(o && o.f) f = o.f;
  const e = exact(f, a);
  if(!e) return null;
  const base = { cat:"ex-val", q:`Find the exact value of ${FA(f, a)}.`, pre:`${FA(f, a)} =`, e, slips:exSlips(f, a), why:() => exWhy(f, a), hideNums:[exTxt(e)].filter(t => t.length > 1), chk:{ f, a } };
  if(L <= 1) return EXC(Object.assign(base, { sign:L === 1 }, exModel(f, a, "rel")));
  return EXS(Object.assign(base, L === 2 ? exModel(f, a, "rel") : {}));
}
/* ---------- read it off the special triangle ---------- */
function exTri(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 0 ? "diag" : "height");
  if(kind === "diag" || kind === "height"){
    const d = kind === "diag";
    const pic = PD.half({ tri:d ? "45" : "30", whole:true, sides:d ? { a:"1", b:"1", h:"?" } : { a:"1", b:"?", h:"2" }, ang:d ? { bl:"45°" } : { bl:"60°", top:"30°" }, aria:d ? "Half a square with sides of 1" : "Half an equilateral triangle with sides of 2" });
    const right = d ? RT("2") : RT("3");
    const opts = d ? [right, "2", "1", RT("3")] : [right, RT("5"), "1", "3"];
    return MC(Object.assign({ cat:"ex-tri", q:d ? "A square with sides of 1 is cut along its diagonal. How long is the diagonal?" : "An equilateral triangle with sides of 2 is cut in half from the top. How tall is it?",
      pic, opts, row:true, msgs:d ? ["", "1 + 1 = 2 is the diagonal squared: take the square root.", "", "That's the height of half an equilateral triangle."] : ["", "2² + 1² = 5: the hypotenuse is 2, so take 1² away from 2², not add it.", "", "3 is the height squared: take the square root."],
      why:() => d ? `Pythagoras: diagonal² = 1² + 1² = 2, so the diagonal is √2.` : `Half of the base is 1 and the hypotenuse is 2: height² = 2² − 1² = 3, so the height is √3.` },
      modelO({ tab:1, tri:d ? "45" : "30", a:d ? 45 : 60, f:"sin" }, "angles", d ? "Half a square" : "Half an equilateral triangle")));
  }
  /* read a ratio off the triangle */
  const tri = pick(["45", "30", "30"]), a = tri === "45" ? 45 : pick([30, 60]), f = pick(FNS), e = exact(f, a);
  const pic = PD.half({ tri, sides:tri === "45" ? { a:"1", b:"1", h:"√2" } : { a:"1", b:"√3", h:"2" }, ang:tri === "45" ? { bl:"45°" } : a === 60 ? { bl:"60°" } : { top:"30°" }, aria:`A special triangle with the ${a}° angle marked` });
  return EXC(Object.assign({ cat:"ex-tri", q:`Use the triangle to find the exact value of ${FA(f, a)}.`, pic, pre:`${FA(f, a)} =`, e, sign:false, slips:exSlips(f, a), why:() => exWhy(f, a), hideNums:[exTxt(e)].filter(t => t.length > 1), chk:{ f, a } },
    modelO({ tab:1, tri, a, f }, "pyth", tri === "45" ? "Half a square" : "Half an equilateral triangle")));
}
/* ---------- the angle from its exact value ---------- */
function exAng(level){
  const L = LVI_[level], f = pick(FNS), a = pick(SPEC), e = exact(f, a);
  const other = f === "tan" ? 90 - a : 90 - a;
  /* no model before the answer: every special triangle shows its own angles, and this question asks for one of them */
  return ONE(Object.assign({ cat:"ex-ang", q:`${TH} is acute and ${FW(f)} ${TH} = ${exHQ(e)}. Find ${TH}.`, ans:a, dp:null, int:true, unit:"°", pre:`${TH} =`,
    slips:a === 45 ? [] : [{ x:other, msg:f === "tan" ? `That's the angle where tan is ${exTxt(exact("tan", other))}: tan grows as the angle grows, so tan 30° is the smaller one.` : `That's the angle where ${COMP[f]} ${TH} = ${exTxt(e)}: in the 30°-60° triangle, ${f === "sin" ? "the side opposite 30° is the short one (1)" : "the side next to 60° is the short one (1)"}.` }],
    why:() => `${f} ${D(a)} = ${exHQ(e)}, from ${a === 45 ? "half a square" : "half an equilateral triangle"}.`, noCalc:true }));
}
/* ---------- complementary angles: sin A = cos(90° − A) ---------- */
function exComp(level){
  const L = LVI_[level], A = pick([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80].filter(x => L > 0 || x % 10 === 0)), B = 90 - A;
  if(L === 0){
    const f = pick(["sin", "cos"]), a = pick([30, 60]), g = COMP[f];
    return ONE(Object.assign({ cat:"ex-comp", q:`Complete: ${FA(f, a)} = ${FW(g)} __°.`, ans:90 - a, dp:null, int:true, unit:"°", pre:`${FA(f, a)} = ${FW(g)}`,
      slips:[{ x:a, msg:`${FW(f)} ${D(a)} and ${FW(g)} ${D(a)} are different: the partner angle is 90° − ${D(a)}.` }, { x:180 - a, msg:"Complementary angles add to 90°, not 180°." }],
      why:() => `In a right triangle the other two angles add to 90°. The side opposite ${D(a)} is next to ${D(90 - a)}, so ${f} ${D(a)} = ${g} ${D(90 - a)}.`, noCalc:true },
      modelO({ tab:2, kind:"comp", f, A:a, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  if(L === 1){
    const f = pick(["sin", "cos"]), g = COMP[f];
    return ONE(Object.assign({ cat:"ex-comp", q:`${IL("x")} is acute and ${FW(g)} ${IL("x")} = ${FA(f, A)}. Find ${IL("x")}.`, ans:B, dp:null, int:true, unit:"°", pre:`${IL("x")} =`,
      slips:[{ x:A, msg:`${g} ${D(A)} isn't ${f} ${D(A)}: the angle with the same value is the complement, 90° − ${D(A)}.` }, { x:180 - A, msg:"Complementary angles add to 90°, not 180°." }],
      why:() => `${f} ${D(A)} = ${g}(90° − ${D(A)}) = ${g} ${D(B)}, so ${IL("x")} = ${D(B)}.`, noCalc:true },
      modelO({ tab:2, kind:"comp", f, A, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  if(L === 2){
    const f = pick(["sin", "cos"]), g = COMP[f];
    return MC(Object.assign({ cat:"ex-comp", q:`Write ${FA(f, A)} as ${g === "sin" ? "the sine" : "the cosine"} of an acute angle.`, opts:[`${FW(g)} ${D(B)}`, `${FW(g)} ${D(A)}`, `${MINUS}${FW(g)} ${D(B)}`, `${FW(g)} ${D(180 - A)}`], two:true,
      msgs:["", "Different ratios of the same angle aren't equal (except at 45°).", "Both are positive: an acute angle is in the first quadrant.", "Complementary angles add to 90°, not 180°."],
      why:() => `${f} A = ${g}(90° − A): ${f} ${D(A)} = ${g} ${D(B)}.`, noCalc:true }, modelO({ tab:2, kind:"comp", f, A, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  /* Spicy: reasoning with a value */
  const v = pick([.6, .8, .28, .96, .35, .45]), f = pick(["sin", "cos"]), g = COMP[f];
  return ONE({ cat:"ex-comp", q:`${TH} is acute and ${FW(f)} ${TH} = ${V(v)}. What is ${FW(g)}(90° − ${TH})?`, ans:v, dp:null, tol:.0005, pre:`${FW(g)}(90° − ${TH}) =`,
    slips:[{ x:rd(Math.sqrt(1 - v * v), 4), msg:`That's ${g} ${TH}. The partner angle 90° − ${TH} swaps sin and cos back: ${g}(90° − ${TH}) = ${f} ${TH}.` }],
    why:() => `${g}(90° − ${TH}) = ${f} ${TH}: the side opposite one acute angle of a right triangle is next to the other. So it is ${V(v)}, with no calculator.`, noCalc:true });
}
/* ---------- an expression of exact values (Spicy) ---------- */
const EXPRS = [
  { h:`${FW("sin")} 30° + ${FW("cos")} 60°`, x:1, w:"½ + ½ = 1" },
  { h:`${FW("sin")}<sup>2</sup> 45° + ${FW("cos")}<sup>2</sup> 45°`, x:1, w:"(1/√2)² + (1/√2)² = ½ + ½ = 1" },
  { h:`2 ${FW("sin")} 30° ${FW("cos")} 30°`, x:Math.sqrt(3) / 2, w:"2 × ½ × √3/2 = √3/2" },
  { h:`${FW("tan")} 60° × ${FW("tan")} 30°`, x:1, w:"√3 × 1/√3 = 1" },
  { h:`${FW("cos")}<sup>2</sup> 30° − ${FW("sin")}<sup>2</sup> 30°`, x:.5, w:"¾ − ¼ = ½" },
  { h:`${FW("sin")} 60° ÷ ${FW("cos")} 60°`, x:Math.sqrt(3), w:"(√3/2) ÷ ½ = √3 (it is tan 60°)" },
  { h:`2 ${FW("sin")} 45° ${FW("cos")} 45°`, x:1, w:"2 × 1/√2 × 1/√2 = 2 × ½ = 1" },
  { h:`${FW("sin")} 150° + ${FW("cos")} 240°`, x:0, w:"½ + (−½) = 0" },
  { h:`${FW("tan")} 225° − ${FW("sin")} 270°`, x:2, w:"1 − (−1) = 2" },
  { h:`${FW("cos")} 300° × ${FW("sin")} 330°`, x:-.25, w:"½ × (−½) = −¼" },
  { h:`${FW("cos")} 180° + ${FW("sin")} 210°`, x:-1.5, w:"−1 + (−½) = −3/2" },
  { h:`${FW("tan")} 135° × ${FW("tan")} 315°`, x:1, w:"(−1) × (−1) = 1" }
];
function exExpr(level){
  const E = pick(EXPRS);
  return EXS({ cat:"ex-expr", q:`Find the exact value of ${E.h}.`, pre:`${E.h} =`, e:null, x:E.x, why:() => `${E.w}.`, chk:{ expr:E.h } });
}
/* ---------- spot the mistake ---------- */
function exMis(level){
  const nm = pick(NAMESP), kind = pick(["sign", "rel", "tan"]);
  if(kind === "sign"){
    const f = pick(["sin", "cos"]), qd = pick(QUADS[f]["-1"]), r = pick(SPEC), a = inQuad(qd, r), e = exact(f, a);
    return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA(f, a)} = ${exHQ({ k:e.k, sg:1 })}. What went wrong?`,
      opts:[`The sign: ${f} is negative in ${QWORD(qd)}, so it is ${exHQ(e)}`, `The value: ${f} ${D(r)} is ${exHQ({ k:exact(f, r === 45 ? 60 : 90 - r).k, sg:1 })}, from the other special angle`, `The ratio: in ${QWORD(qd)} it becomes ${COMP[f]}, so it is ${COMP[f]} ${D(r)}`, `Nothing: the related angle is ${D(r)}, so the value is ${exHQ({ k:e.k, sg:1 })}`],
      why:() => exWhy(f, a), noCalc:true }, exModel(f, a, "turn")));
  }
  if(kind === "rel"){
    const f = pick(["sin", "cos"]), qd = pick([2, 3, 4]), r = pick([30, 60]), a = inQuad(qd, r), e = exact(f, a), bad = exact(f, inQuad(qd, 90 - r));
    return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA(f, a)} = ${exHQ(bad)}. What went wrong?`,
      opts:[`The angle: the related angle is ${relCalc(a)}, so the value is ${exHQ(e)}`, `The sign: in ${QWORD(qd)} ${f} has the other sign, so it is ${exHQ({ k:bad.k, sg:-bad.sg })}`, `The ratio: it should be ${FW(COMP[f])} ${D(r)}, the partner ratio`, `Nothing: the related angle is ${D(90 - r)}, so the value is right`],
      why:() => exWhy(f, a), noCalc:true }, exModel(f, a, "quad")));
  }
  const a = pick([135, 315, 120, 300]), e = exact("tan", a);
  return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA("tan", a)} = ${exHQ({ k:e.k, sg:1 })}. What went wrong?`,
    opts:[`The sign: tan is negative in ${QWORD(quadrant(a))}, so it is ${exHQ(e)}`, `The value: tan ${D(related(a))} is ${exHQ({ k:e.k === "1" ? "r2" : "h", sg:1 })}, not ${exHQ({ k:e.k, sg:1 })}`, `The angle: tan is undefined at ${D(a)}, so it has no value`, `Nothing: the related angle is ${D(related(a))}, so it is ${exHQ({ k:e.k, sg:1 })}`],
    why:() => exWhy("tan", a), noCalc:true }, exModel("tan", a, "quad")));
}
