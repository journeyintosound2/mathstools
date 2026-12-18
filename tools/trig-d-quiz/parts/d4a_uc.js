
/* =====================================================================
   THE UNIT CIRCLE AND GRAPHS — "use the unit circle to define the
   trigonometric functions and represent them graphically". The point P
   at θ is (cos θ, sin θ); the sign of a ratio is the sign of a
   coordinate; the related angle is the acute angle to the x-axis; the
   graphs repeat and reflect; sin(180° − A) = sin A, cos(180° − A) =
   −cos A, tan(180° − A) = −tan A; a line's gradient is m = tan θ. The
   model is One Ratio, Two Angles: tab 3 (turn the stick, its quadrant,
   its related angle), tab 2 (the reflection in the y-axis) or tab 4 (the
   line y = k across the circle and the graph).
   ===================================================================== */
const SPEC = [30, 45, 60];
/* an angle in quadrant q (1–4) with a special related angle */
const angIn = (q, rel) => inQuad(q, rel != null ? rel : pick(SPEC));
const sgnOf = (f, a) => { const v = FN[f](a); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; };
const posW = s => s > 0 ? "positive" : s < 0 ? "negative" : "zero";
/* the reason a ratio has its sign, in words */
function signWhy(f, a){
  const qd = quadrant(a), sx = sgnOf("cos", a), sy = sgnOf("sin", a);
  const where = `${D(mod360(a))} is in ${QWORD(qd)}: P is ${sx < 0 ? "left of" : "right of"} the y-axis and ${sy < 0 ? "below" : "above"} the x-axis`;
  if(f === "sin") return `${where}, so the up (sin) is ${posW(sy)}.`;
  if(f === "cos") return `${where}, so the across (cos) is ${posW(sx)}.`;
  return `${where}, so tan = up ÷ across is ${posW(sx * sy)}.`;
}
/* the related angle, worked: 180° − 150° = 30° */
function relCalc(a){
  const m = mod360(a), q = quadrant(m), r = related(m);
  return q === 2 ? `180° − ${D(m)} = ${D(r)}` : q === 3 ? `${D(m)} − 180° = ${D(r)}` : q === 4 ? `360° − ${D(m)} = ${D(r)}` : D(r);
}
/* ---------- read the point P: sin θ, cos θ or tan θ from its coordinates ---------- */
function ucPoint(level, o){
  const L = LVI_[level], f = o.f || (L === 0 ? pick(["sin", "cos"]) : "tan");
  const a = angIn(L === 0 ? pick([1, 2]) : pick([2, 3, 4]));
  const x = rd(cosD(a), 2), y = rd(sinD(a), 2), ans = f === "sin" ? y : f === "cos" ? x : rd(y / x, 2);
  const tanTrue = rd(tanD(a), 2);
  const pic = PD.circle({ th:a, px:V(x), py:V(y), lab:D(a), aria:`The unit circle: P at ${a}°, (${x}, ${y})` });
  const q = `P is the point on the unit circle at ${D(a)}: P(${V(x)}, ${V(y)}). What is ${FA(f, a)}?`;
  const slips = f === "sin" ? [{ x, msg:"That's the x-coordinate: cos θ is across, sin θ is up (the y-coordinate)." }]
    : f === "cos" ? [{ x:y, msg:"That's the y-coordinate: sin θ is up, cos θ is across (the x-coordinate)." }]
    : [{ x:rd(x / y, 2), msg:"tan θ is up ÷ across: the y-coordinate ÷ the x-coordinate." }, { x:Math.abs(ans), msg:"Check the sign: tan θ = y ÷ x, and here one of them is negative." }];
  return ONE(Object.assign({ cat:"uc-point", q, pic, ans, dp:2, tol:f === "tan" && Math.abs(tanTrue - ans) > 1e-9 ? Math.abs(tanTrue - ans) + .001 : null, slips, pre:`${FA(f, a)} =`,
    why:() => f === "sin" ? `sin θ is the y-coordinate of P: sin ${D(a)} = ${V(y)}.` : f === "cos" ? `cos θ is the x-coordinate of P: cos ${D(a)} = ${V(x)}.` : `tan θ = y ÷ x = ${V(y)} ÷ ${V(x)} ≈ ${V(ans)}.` },
    modelO({ tab:3, f, a }, "quad", "The stick and its quadrant")));
}
/* ---------- one coordinate given (Spicy): Pythagoras on the unit circle, x² + y² = 1 ---------- */
function ucPyth(level){
  const T = pick([[.6, .8], [.8, .6], [.28, .96], [.96, .28]]), qd = pick([2, 3, 4]);
  const x = (qd === 2 || qd === 3 ? -1 : 1) * T[0], y = (qd >= 3 ? -1 : 1) * T[1], giveX = Math.random() < .5;
  const want = giveX ? "y" : "x", ans = giveX ? y : x, other = giveX ? x : y;
  const q = `P is on the unit circle in ${QWORD(qd)}, and its ${giveX ? "x" : "y"}-coordinate is ${V(other)}. Find its ${want}-coordinate${giveX ? ", sin θ" : ", cos θ"}.`;
  return ONE({ cat:"uc-point", q, ans, dp:null, tol:.0005, pre:`${IL(want)} =`,
    slips:[{ x:-ans, msg:`Check the sign: in ${QWORD(qd)}, ${want === "x" ? (ans < 0 ? "P is left of the y-axis" : "P is right of the y-axis") : (ans < 0 ? "P is below the x-axis" : "P is above the x-axis")}.` }, { x:1 - Math.abs(other), msg:"x² + y² = 1: square the coordinate, take it from 1, then take the square root." }],
    why:() => `The radius is 1, so x² + y² = 1: ${want}² = 1 − ${V(other)}² = ${V(rd(1 - other * other, 4))}, so ${want} = ±${V(Math.abs(ans))}. In ${QWORD(qd)} it is ${posW(Math.sign(ans))}: ${want} = ${V(ans)}.` });
}
/* ---------- positive or negative? ---------- */
function ucSign(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS), qd = L === 0 ? pick([2, 2, 1]) : pick([2, 3, 4]);
  const a = angIn(qd), s = sgnOf(f, a);
  return MC(Object.assign({ cat:"uc-sign", q:`Is ${FA(f, a)} positive or negative?`, opts:["positive", "negative"], right:s > 0 ? 0 : 1, keep:true, row:true,
    why:() => signWhy(f, a) }, modelO({ tab:3, f, a }, "turn", "Turn the stick")));
}
/* ---------- which quadrant, from two signs ---------- */
function ucWhichQ(level){
  const qd = pick([2, 3, 4, 1]), a = angIn(qd), [f1, f2] = shuffle(FNS).slice(0, 2), s1 = sgnOf(f1, a), s2 = sgnOf(f2, a);
  const w = s => s > 0 ? "&gt; 0" : "&lt; 0";
  return MC({ cat:"uc-sign", q:`${FW(f1)} ${TH} ${w(s1)} and ${FW(f2)} ${TH} ${w(s2)}. Which quadrant is ${TH} in?`, opts:["1st (top right)", "2nd (top left)", "3rd (bottom left)", "4th (bottom right)"], right:qd - 1, keep:true, two:true,
    why:() => `${f1} is ${posW(s1)} in quadrants ${QUADS[f1][s1].join(" and ")}; ${f2} is ${posW(s2)} in quadrants ${QUADS[f2][s2].join(" and ")}. Both: ${QWORD(qd)}.` });
}
/* ---------- the related angle: sin 210° = −sin 30° ---------- */
function ucRel(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS);
  const qd = L === 0 ? 2 : L === 1 ? pick([3, 4]) : pick([2, 3, 4]);
  const r = L <= 1 ? pick([30, 60]) : pick([10, 20, 25, 35, 40, 50, 55, 65, 70, 80, 30, 60]), a = inQuad(qd, r), s = sgnOf(f, a);
  const st = (sg, g, ang) => `${sg < 0 ? MINUS : ""}${FW(g)} ${D(ang)}`;
  const right = st(s, f, r), wrongs = [st(-s, f, r), st(s, f, 90 - r), st(-s, f, 90 - r)];
  const opts = [right].concat(wrongs.filter((x, i, arr) => x !== right && arr.indexOf(x) === i)).slice(0, 4);
  const msgs = [""].concat(opts.slice(1).map(h => h.replace(/<[^>]+>/g, "").includes(`${90 - r}°`) ? "The related angle is measured to the x-axis, not the y-axis." : "Check the sign."));
  return MC(Object.assign({ cat:"uc-rel", q:`Write ${FA(f, a)} as ${f === "tan" ? "the tangent" : f === "sin" ? "the sine" : "the cosine"} of an acute angle, with its sign.`, opts, msgs, two:true,
    why:() => `The related angle is the acute angle to the x-axis: ${relCalc(a)}. ${cap(signWhy(f, a))} So ${FA(f, a)} = ${right}.` },
    isSpecial(a) ? modelO({ tab:3, f, a }, "quad", "The stick, its quadrant and the x-axis") : {}));
}
/* ---------- the same place: angles past 360° and negative angles ---------- */
function ucSame(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 2 ? "neg" : pick(["neg", "past"]));
  const base = angIn(pick([1, 2, 3, 4]));
  const a = kind === "neg" ? base - 360 : base + 360 * (L === 3 && Math.random() < .4 ? 2 : 1);
  const slips = kind === "neg" ? [{ x:-a, msg:`A negative angle turns clockwise: ${D(a)} ends where ${D(a)} + 360° does, not where ${D(-a)} does.` }, { x:a + 180, msg:"Add 360°, not 180°: one full turn is 360°." }]
    : [{ x:a - 180, msg:"Take away 360° (one full turn), not 180°." }];
  return ONE(Object.assign({ cat:"uc-same", q:`Which angle from 0° to 360° ends in the same place on the unit circle as ${D(a)}?`, ans:base, dp:null, int:true, unit:"°", slips,
    pre:`${TH} =`, why:() => kind === "neg" ? `${D(a)} turns ${D(-a)} clockwise; adding one full turn: ${D(a)} + 360° = ${D(base)}.` : `${D(a)} is ${a >= 720 ? "two full turns" : "one full turn"} and a bit more: ${D(a)} − ${a >= 720 ? "720°" : "360°"} = ${D(base)}.` },
    kind === "neg" && a >= -360 ? modelO({ tab:3, f:"sin", a }, "turn", "Turn the stick (clockwise for a negative angle)") : {}));
}
/* ---------- sin(−θ), cos(−θ) (Spicy) ---------- */
function ucNegF(level){
  const f = pick(FNS), A = pick([20, 30, 40, 50, 70]);
  const right = f === "cos" ? `${FW("cos")} ${D(A)}` : `${MINUS}${FW(f)} ${D(A)}`, other = f === "cos" ? `${MINUS}${FW("cos")} ${D(A)}` : `${FW(f)} ${D(A)}`;
  const g = f === "sin" ? "cos" : "sin";
  return MC({ cat:"uc-same", q:`Which is equal to ${FW(f)}(${D(-A)})?`, opts:[right, other, `${FW(g)} ${D(A)}`, `${MINUS}${FW(g)} ${D(A)}`], two:true,
    why:() => `${D(-A)} is ${D(A)} reflected in the x-axis: the across stays the same and the up changes sign. So cos(${D(-A)}) = cos ${D(A)}, sin(${D(-A)}) = −sin ${D(A)} and tan(${D(-A)}) = −tan ${D(A)}.` });
}
/* ---------- the graphs ---------- */
function ucGraph(level, o){
  const L = LVI_[level], kind = o && o.kind || ["read", "other", "count", "undef"][L];
  if(kind === "read"){
    const f = pick(["sin", "cos"]), a = f === "sin" ? pick([30, 150, 210, 330, 90, 270]) : pick([60, 120, 240, 300, 180, 0, 360]), v = rd(FN[f](a), 2);
    const pic = PD.graph({ f, pts:[{ a, lab:`(${a}°, ?)` }], fine:true, aria:`The graph of y = ${f} x with a point at ${a}°` });
    return ONE(Object.assign({ cat:"uc-graph", q:`Use the graph of ${IL("y")} = ${f} ${IL("x")}: what is ${FA(f, a)}?`, pic, ans:v, dp:null, tol:.04, pre:`${FA(f, a)} =`,
      slips:[{ x:-v, msg:`Read the height of the point: it is ${v < 0 ? "below" : "above"} the x-axis.` }],
      why:() => `The point at ${a}° on ${f === "sin" ? "the sine" : "the cosine"} graph is at height ${V(v)}${Math.abs(v) === .5 ? " (halfway to 1)" : ""}.` },
      modelO({ tab:3, f, a: a === 360 ? 360 : a }, "turn", "Turn the stick: the same angle on the circle")));
  }
  if(kind === "other"){
    const f = pick(["sin", "cos"]), a = pick([20, 35, 40, 50, 65, 70, 110, 130, 140, 160].filter(x => f === "cos" || x < 90)), k = rd(FN[f](a), 2);
    const ans = f === "sin" ? 180 - a : 360 - a;
    const pic = PD.graph({ f, k, kLab:`‹y› = ${V(k)}`, pts:[{ a, v:k, lab:`${a}°` }], aria:`The graph of y = ${f} x and the line y = ${k}` });
    const mq = { tab:4, f, kind:"calc", k, e:null };
    return ONE(Object.assign({ cat:"uc-graph", q:`${FA(f, a)} ≈ ${V(k)}. Use the graph: which other angle from 0° to 360° has ${FW(f)} ${TH} = ${V(k)}?`, pic, ans, dp:null, int:true, unit:"°", pre:`${TH} =`,
      slips:[{ x:f === "sin" ? 360 - a : 180 - a, msg:f === "sin" ? "The sine graph is symmetric about 90°: the other angle is 180° minus this one." : "The cosine graph is symmetric about 180°: the other angle is 360° minus this one." }, { x:a + 180, msg:"Adding 180° gives the opposite value. Look along the line for where it crosses the curve again." }],
      why:() => f === "sin" ? `The sine graph is symmetric about 90°: the line ${IL("y")} = ${V(k)} crosses it at ${a}° and at 180° − ${a}° = ${ans}°.` : `The cosine graph is symmetric about 180°: the line crosses it at ${a}° and at 360° − ${a}° = ${ans}°.`, hideNums:[ans + "°"] },
      modelO(mq, "count", "The line across the circle and the graph")));
  }
  if(kind === "count"){
    const f = pick(["sin", "cos", "tan"]), k = f === "tan" ? pick([-2.4, -1.3, 1.6, 2.7]) : pick([-.4, -.7, .3, .8, 1.3, -1.2]), n = solveT(f, k).sols.length;
    /* the line isn't drawn on the card: picture it from the axis (the model draws it on request) */
    const pic = PD.graph({ f, aria:`The graph of y = ${f} x` });
    return MC(Object.assign({ cat:"uc-graph", q:`How many times does the line ${IL("y")} = ${V(k)} cross ${IL("y")} = ${f} ${IL("x")} from 0° to 360°?`, pic, opts:["0", "1", "2", "3"], right:n, keep:true, row:true,
      why:() => Math.abs(k) > 1 && f !== "tan" ? `${f} ${IL("x")} is never ${k > 0 ? "more than 1" : "less than −1"}: the line misses the curve.` : `The line crosses the curve twice: one ratio, two angles.${f === "tan" ? " The tangent graph repeats every 180°." : ""}` },
      Math.abs(k) <= 1 || f === "tan" ? modelO({ tab:4, f, kind:"calc", k, e:null }, "line", "The line across the circle and the graph") : {}));
  }
  if(kind === "undef"){
    return MC({ cat:"uc-graph", q:`From 0° to 360°, where is tan ${IL("x")} undefined?`, pic:PD.graph({ f:"tan", aria:"The graph of y = tan x" }), opts:["90° and 270°", "0° and 180°", "45° and 225°", "180° and 360°"], two:true,
      why:() => `tan ${IL("x")} = sin ${IL("x")} ÷ cos ${IL("x")}, and cos ${IL("x")} = 0 at 90° and 270°: dividing by 0 has no answer. The graph has a dashed line (an asymptote) there.` });
  }
  /* both: where sin x = cos x */
  return MC({ cat:"uc-graph", q:`The graphs of ${IL("y")} = sin ${IL("x")} and ${IL("y")} = cos ${IL("x")}: from 0° to 360°, where is sin ${IL("x")} = cos ${IL("x")}?`, pic:PD.graph({ both:true, fine:true, aria:"The graphs of y = sin x and y = cos x" }),
    opts:["45° and 225°", "45° and 135°", "135° and 315°", "90° and 270°"], two:true,
    why:() => `The curves cross where the point on the unit circle has across = up: at 45° (both ${exTxt({ k:"r2", sg:1 })}) and 225° (both −${exTxt({ k:"r2", sg:1 })}).` });
}
/* ---------- partner angles: 180° − A ---------- */
function ucSupp(level){
  const L = LVI_[level], A = pick([20, 25, 35, 40, 50, 55, 65, 70, 75]), O2 = 180 - A;
  if(L === 0 || (L === 1 && Math.random() < .5)){
    /* from the acute angle to its obtuse partner: the model starts at the acute stick, so it never shows the answer early */
    const f = L === 0 ? "sin" : pick(["sin", "cos"]);
    const sg = f === "sin" ? "" : MINUS;
    return ONE(Object.assign({ cat:"uc-supp", q:`Complete with an obtuse angle: ${FA(f, A)} = ${sg}${FW(f)} __°.`, ans:O2, dp:null, int:true, unit:"°", pre:`${FA(f, A)} = ${sg}${FW(f)}`,
      slips:[{ x:90 + A, msg:"The partner angle is 180° − the angle, not 90° + the angle." }, { x:360 - A, msg:`${D(360 - A)} is the stick reflected in the x-axis (the fourth quadrant). The y-axis reflection is 180° − ${D(A)}.` }, { x:90 - A, msg:"Complementary angles (adding to 90°) swap sin and cos. Here the angles add to 180°." }],
      why:() => `Reflect the stick at ${D(A)} in the y-axis: it lands at 180° − ${D(A)} = ${D(O2)}. ${f === "sin" ? `The up stays the same: sin ${D(O2)} = sin ${D(A)}.` : `The across changes sign: cos ${D(O2)} = −cos ${D(A)}, so cos ${D(A)} = −cos ${D(O2)}.`}` },
      modelO({ tab:2, kind:"supp", f, A, ask:"write" }, "stick", "Reflect the stick in the y-axis")));
  }
  if(L === 1){
    const right = `${MINUS}${FW("tan")} ${D(A)}`;
    return MC(Object.assign({ cat:"uc-supp", q:`Which is equal to ${FA("tan", O2)}?`, opts:[right, `${FW("tan")} ${D(A)}`, `${MINUS}${FW("tan")} ${D(90 - A)}`, `${FW("tan")} ${D(90 - A)}`], two:true,
      msgs:["", "Check the sign: tan is negative in the second quadrant.", "The partner angle is 180° − the angle.", "The partner angle is 180° − the angle."],
      why:() => `tan = up ÷ across. Reflecting the stick in the y-axis keeps the up and changes the sign of the across, so tan(180° − A) = −tan A: ${FA("tan", O2)} = −tan ${D(A)}.` },
      modelO({ tab:2, kind:"supp", f:"tan", A, ask:"write" }, "stick", "Reflect the stick in the y-axis")));
  }
  /* find the obtuse angle */
  return ONE(Object.assign({ cat:"uc-supp", q:`${TH} is obtuse and ${FW("sin")} ${TH} = ${FA("sin", A)}. Find ${TH}.`, ans:O2, dp:null, int:true, unit:"°", pre:`${TH} =`,
    slips:[{ x:180 + A, msg:"An obtuse angle is between 90° and 180°: the same sine is at 180° − the angle." }, { x:90 + A, msg:"The same sine is at 180° − the angle, not 90° + the angle." }],
    why:() => `sin(180° − A) = sin A, so sin ${D(O2)} = sin ${D(A)}, and ${D(O2)} is obtuse.` },
    L <= 2 ? modelO({ tab:2, kind:"supp", f:"sin", A, ask:"find" }, "stick", "Reflect the stick in the y-axis") : {}));
}
/* ---------- the gradient of a line: m = tan θ ---------- */
function ucGrad(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 1 ? "m" : L === 2 ? "ang" : "neg");
  if(kind === "m"){
    const th = pick([25, 35, 40, 50, 55, 65, 70, 110, 130, 145].filter(x => L >= 2 || x < 90)), m = rd(tanD(th), 2);
    return ONE({ cat:"uc-grad", q:`A line makes an angle of ${D(th)} with the positive direction of the x-axis. Find its gradient, to 2 decimal places.`, pic:PD.incl({ th, aria:`A line at ${th}° to the x-axis` }),
      ans:m, dp:2, pre:`${IL("m")} =`, slips:[{ x:rd(tanD(90 - th), 2), msg:"Use the angle with the x-axis: m = tan θ." }, { x:rd(sinD(th), 2), msg:"The gradient is rise ÷ run, which is tan θ, not sin θ." }],
      nudges:[{ x:rd(Math.tan(th), 2), msg:RADMSG }],
      why:() => `The gradient is rise ÷ run, and on the unit circle that is up ÷ across = tan θ: m = tan ${D(th)} ≈ ${V(m)}.${th > 90 ? " The angle is obtuse, so the line slopes down: the gradient is negative." : ""}` });
  }
  const neg = kind === "neg", m = neg ? -pick([.4, .6, .8, 1.2, 1.5, 2.5, 3]) : pick([.3, .5, .7, 1.2, 1.5, 2, 2.4, 3]);
  const at = atanD(Math.abs(m)), ans = Math.round(neg ? 180 - at : at), th = neg ? 180 - at : at;
  if(Math.abs((neg ? 180 - at : at) % 1 - .5) < .06) return ucGrad(level, o);
  return ONE({ cat:"uc-grad", q:`A line has gradient ${V(m)}. Find the angle it makes with the positive direction of the x-axis, to the nearest degree.`, pic:PD.incl({ th, mLab:`‹m› = ${V(m)}`, lab:"θ", aria:`A line with gradient ${m}` }),
    ans, dp:0, unit:"°", pre:`${TH} ≈`,
    slips:neg ? [{ x:Math.round(-at), msg:"The calculator gives an angle below the x-axis. The angle of a line is measured anticlockwise from the positive x-axis, so it is from 0° to 180°: add 180°." }, { x:Math.round(at), msg:"A negative gradient slopes down: the angle is obtuse, 180° − the acute angle." }] : [{ x:Math.round(90 - at), msg:"tan θ = m gives the angle with the x-axis directly: θ = tan⁻¹ m." }],
    nudges:[{ x:Math.round(Math.atan(Math.abs(m)) * (neg ? -1 : 1)), msg:RADMSG }],
    why:() => neg ? `tan θ = ${V(m)}. The related angle is tan⁻¹ ${V(-m)} ≈ ${fx(at, 1)}°; a negative gradient means the line slopes down, so θ is obtuse: 180° − ${fx(at, 1)}° ≈ ${ans}°.` : `tan θ = m = ${V(m)}, so θ = tan⁻¹ ${V(m)} ≈ ${ans}°.` });
}
/* ---------- spot the mistake ---------- */
function ucMis(level){
  const nm = pick(NAMESP), kind = pick(["sign", "rel", "supp"]);
  if(kind === "sign"){
    const f = pick(["sin", "cos", "tan"]), qd = pick(QUADS[f]["-1"]), r = pick(SPEC), a = inQuad(qd, r);
    return MC(Object.assign({ cat:"uc-mis", q:`${nm} wrote ${FA(f, a)} = ${FW(f)} ${D(r)}. What went wrong?`, opts:[`The sign: ${f} is negative in ${QWORD(qd)}, so ${FA(f, a)} = ${MINUS}${FW(f)} ${D(r)}`,
      `The angle: the related angle is measured to the y-axis, so it is ${FW(f)} ${D(90 - r)}`, `The ratio: in ${QWORD(qd)} ${f} turns into ${f === "sin" ? "cos" : "sin"}, so it is ${FW(f === "sin" ? "cos" : "sin")} ${D(r)}`, `Nothing: both angles have the related angle ${D(r)}, so they are equal`],
      why:() => `The related angle, ${relCalc(a)}, is right, but ${signWhy(f, a).charAt(0).toLowerCase() + signWhy(f, a).slice(1)}` }, modelO({ tab:3, f, a }, "quad", "The stick and its quadrant")));
  }
  if(kind === "rel"){
    const f = pick(["sin", "cos"]), qd = pick([3, 4]), r = pick([20, 30, 40, 50, 60, 70].filter(x => x !== 45)), a = inQuad(qd, r), s = sgnOf(f, a);
    const bad = 90 - r;
    return MC(Object.assign({ cat:"uc-mis", q:`${nm} wrote ${FA(f, a)} = ${s < 0 ? MINUS : ""}${FW(f)} ${D(bad)}. What went wrong?`,
      opts:[`The angle: the related angle is measured to the x-axis: ${relCalc(a)}`, `The sign: ${f} is ${posW(-s)} in ${QWORD(qd)}, so the sign should change`, `The ratio: in ${QWORD(qd)} it should be ${FW(f === "sin" ? "cos" : "sin")} ${D(bad)}`, `Nothing: ${D(bad)} is the angle between the stick and the axis`],
      why:() => `The related angle is the acute angle between the stick and the x-axis: ${relCalc(a)}. So ${FA(f, a)} = ${s < 0 ? MINUS : ""}${FW(f)} ${D(r)}.` }, isSpecial(a) ? modelO({ tab:3, f, a }, "rel", "The stick and the x-axis") : {}));
  }
  const A = pick([25, 35, 40, 55, 70]), O2 = 180 - A;
  return MC({ cat:"uc-mis", q:`${nm} wrote ${FA("cos", O2)} = ${FW("cos")} ${D(A)}. What went wrong?`,
    opts:[`The sign: ${FW("cos")}(180° − A) = ${MINUS}${FW("cos")} A, so ${FA("cos", O2)} = ${MINUS}${FW("cos")} ${D(A)}`, `The angle: the partner is ${D(O2)} − 90°, so it should be ${FW("cos")} ${D(90 - A)}`, `The ratio: the y-axis reflection swaps ${FW("cos")} for ${FW("sin")}, so it is ${FW("sin")} ${D(A)}`, `Nothing: ${D(O2)} and ${D(A)} add to 180°, so their cosines are equal`],
    why:() => `Reflecting the stick in the y-axis keeps the up (sin) and changes the sign of the across (cos): cos ${D(O2)} = −cos ${D(A)}.` });
}
