/* =====================================================================
   CHORDS AND THE CENTRE — the makers (Find the Centre's engine).
   One step: halve a chord, a midpoint, equal chords (angles, distances),
   a tangent and its radius. Several steps: Pythagoras' theorem in a
   circle, isosceles triangles on equal chords, a regular polygon, a
   tangent and a chord, a pipe, an arch, parallel chords. And: name the
   part, find the centre, always / sometimes / never, spot the mistake.
   ===================================================================== */
const F1 = ENG.ftc;
const Lg = (a, b, away, val, show, o) => Object.assign({ a, b, away, val, u:"cm", show, name:"x" }, o || {});
const cmN = v => `${V(v)} cm`;
/* a chord's half-length h and distance d from the centre, with the radius, all whole and not a sliver */
function tripC(max){ let t; do { t = F1.trip(max || 20); } while(t[0] / t[2] < .3 || t[1] / t[2] < .45); return { d:t[0], h:t[1], r:t[2] }; }
const TURNC = { sweet:[0, 0, 0, 10], mild:[0, 22, -30, 90, 160], medium:[35, -40, 90, 180, 130], spicy:[40, -65, 90, 180, 200] };
const turnC = level => pick(TURNC[level]);

/* one step: OM ⊥ AB (or M is the midpoint) */
function hHalf(level, k){
  k = k || pick(level === "sweet" ? ["AM", "AB"] : ["AM", "AB", "mid"]);
  const { d, h, r } = tripC(), W = 2 * h, pts = F1.chordPts(r, d, h, turnC(level)), PT = F1.PT, NUM = F1.NUM, un = F1.UN("cm");
  const fig = { r, pts, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }]], ra:k === "mid" ? [] : [["M", "O", "B"]], tick:[], ang:{}, len:{} };
  let chain, words, ask, find;
  if(k === "mid"){
    fig.tick = [["A", "M", 1], ["M", "B", 1]]; fig.ang.x = { v:"M", a:"O", b:"A", val:90, show:"x", name:"x", raOnly:true };
    chain = [{ key:"x", name:"x", val:90, u:"°", r:"midB", uses:[], title:"x", lines:[`${F1.LV("x", "cUnk")} = 90°${F1.WHY(F1.reasonText("midB"))}`], tip:"M is the midpoint of the chord, so the line from the centre to M is perpendicular to the chord: x = 90°." }];
    words = "O is the centre of the circle. M is the midpoint of the chord AB."; ask = "Find x, the size of ∠OMA."; find = ["x"];
  } else if(k === "AM"){
    fig.len = { AB:Lg("A", "B", "O", W, "given", { whole:true }), AM:Lg("A", "M", "in", h, "x") }; fig.tick = [["A", "M", 1, 0], ["M", "B", 1, 0]];
    chain = [{ key:"AM", name:"AM", val:h, u:"cm", r:"perpB", uses:["AB"], title:"AM", lines:[`${PT("AM")} = ${NUM(V(W))} ÷ 2 = ${NUM(V(h))}${un}${F1.WHY(F1.reasonText("perpB"))}`], tip:`OM is perpendicular to AB, so it cuts AB in half: AM = ${V(W)} ÷ 2 = ${V(h)} cm.` }];
    words = `O is the centre of the circle and OM ⊥ AB. AB = ${V(W)} cm.`; ask = "Find x, the length of AM."; find = ["AM"];
  } else {
    fig.len = { AM:Lg("A", "M", "in", h, "given"), AB:Lg("A", "B", "O", W, "x", { whole:true }) }; fig.tick = [["A", "M", 1, 0], ["M", "B", 1, 0]];
    chain = [{ key:"AB", name:"AB", val:W, u:"cm", r:"perpB", uses:["AM"], title:"AB", lines:[`${PT("AB")} = 2 × ${NUM(V(h))} = ${NUM(V(W))}${un}${F1.WHY(F1.reasonText("perpB"))}`], tip:`OM is perpendicular to AB, so it cuts AB in half. AB is twice AM: 2 × ${V(h)} = ${V(W)} cm.` }];
    words = `O is the centre of the circle and OM ⊥ AB. AM = ${V(h)} cm.`; ask = "Find x, the length of the chord AB."; find = ["AB"];
  }
  return FIND({ cat:"ch-half", eng:"ftc", level, mq:ownQ(2), R:ownR({ tab:2, fig, chain, words, ask, find }), key:"half" + k, view:"The chord and the centre" });
}
/* one step: equal chords */
function hEqual(level, k){
  k = k || pick(["ang", "dist", "ch"]);
  if(k === "ang"){
    const q = F1.makeUse(3, "ang", {}), R0 = F1.derive(q), v = q.v, ang = { AOB:R0.fig.ang.AOB, COD:Object.assign({}, R0.fig.ang.COD, { show:"x", name:"x" }) };
    const c = Object.assign({}, R0.chain[0], { key:"COD", name:"x", title:"x", lines:[`${F1.LV("x", "cUnk")} = ${F1.ANG("AOB")} = ${F1.DG(v)}${F1.WHY(F1.reasonText("eqAng"))}`], tip:`The chords are equal, so the angles they make at the centre are equal: x = ${v}°.` });
    return FIND({ cat:"ch-equal", eng:"ftc", level, mq:q, R:ownR({ tab:3, fig:Object.assign({}, R0.fig, { ang }), chain:[c], words:`O is the centre of the circle and AB = CD. ∠AOB = ${v}°.`, ask:"Find x.", find:["COD"] }), key:"eqang", view:"Equal chords" });
  }
  const q = F1.makeUse(3, "dist", {}), f0 = F1.derive(q).fig, d = q.d, W = 2 * q.h, PT = F1.PT, un = F1.UN("cm");
  const fig = Object.assign({}, f0, { segs:f0.segs.filter(s => s[1] !== "A" || s[0] !== "O"), fill:[], ang:{} });
  let chain, words, ask;
  if(k === "dist"){
    fig.tick = [["A", "B", 1], ["C", "D", 1]]; fig.len = { OM:Lg("O", "M", "A", d, "given"), ON:Lg("O", "N", "C", d, "x") };
    chain = [{ key:"ON", name:"ON", val:d, u:"cm", r:"eqDist", uses:["OM"], title:"ON", lines:[`${PT("ON")} = ${PT("OM")} = ${F1.NUM(V(d))}${un}${F1.WHY(F1.reasonText("eqDist"))}`], tip:`AB = CD, so the two chords are the same distance from the centre: ON = ${V(d)} cm.` }];
    words = `O is the centre of the circle and AB = CD. OM ⊥ AB, ON ⊥ CD and OM = ${V(d)} cm.`; ask = "Find x, the length of ON.";
  } else {
    fig.tick = [["O", "M", 1], ["O", "N", 1]]; fig.len = { AB:Lg("A", "B", "O", W, "given", { whole:true }), CD:Lg("C", "D", "O", W, "x", { whole:true }) };
    chain = [{ key:"CD", name:"CD", val:W, u:"cm", r:"distEq", uses:["AB"], title:"CD", lines:[`${PT("CD")} = ${PT("AB")} = ${F1.NUM(V(W))}${un}${F1.WHY(F1.reasonText("distEq"))}`], tip:`OM = ON, so the chords are the same distance from the centre. That makes them equal: CD = ${V(W)} cm.` }];
    words = `O is the centre of the circle. OM ⊥ AB, ON ⊥ CD and OM = ON. AB = ${V(W)} cm.`; ask = "Find x, the length of CD.";
  }
  return FIND({ cat:"ch-equal", eng:"ftc", level, mq:Object.assign({}, q, { fam:"own" }), R:ownR({ tab:3, fig, chain, words, ask, find:[chain[0].key] }), key:"eq" + k, view:"Equal chords" });
}
/* one step: a tangent is perpendicular to the radius */
function hTan1(level){
  const q = F1.makeUse(4, "tang", {}); if(level !== "sweet") q.ta = pick([90, 40, 150, 200, 320]);
  const f0 = F1.derive(q).fig, fig = Object.assign({}, f0, { segs:f0.segs.slice(0, 2), ang:{ T:Object.assign({}, f0.ang.T, { show:"x", name:"x" }) } });
  const chain = [{ key:"T", name:"x", val:90, u:"°", r:"tanR", uses:[], title:"x", lines:[`${F1.LV("x", "cUnk")} = 90°${F1.WHY(F1.reasonText("tanR"))}`], tip:"PT is a tangent and OT is the radius to the point of contact, so they meet at right angles: x = 90°." }];
  return FIND({ cat:"ch-tan", eng:"ftc", level, mq:Object.assign({}, q, { fam:"own" }), R:ownR({ tab:4, fig, chain, words:"O is the centre of the circle. PT touches the circle at one point, T.", ask:"Find x, the size of ∠OTP.", find:["T"] }), key:"tan1", view:"A tangent and its radius" });
}
/* several steps: chord, radius and distance */
function hPyth(level, find){
  let q; for(let i = 0; i < 200; i++){ q = F1.makeUse(2, "half", { num:level === "spicy" ? "any" : "whole" }); if(!find || q.find === find) break; }
  if(level === "sweet" || level === "mild") q.rot = pick([0, 0, 12, -14]); else q.rot = turnC(level);
  const R = F1.derive(q), W = 2 * q.h; R.ask = { chord:"Find x, the length of the chord AB.", dist:"Find x, the distance OM from the centre to the chord.", radius:"Find x, the radius OA." }[q.find]; R.wholeOf = q.find === "dist" ? { OM:[Math.sqrt(Math.abs(q.r * q.r - W * W))] } : q.find === "radius" ? { OA:[Math.sqrt(q.d * q.d + W * W)] } : {};
  return FIND({ cat:"ch-pyth", eng:"ftc", level, mq:q, R, key:"pyth" + q.find, view:"The chord and the centre" });
}
/* equal chords, a regular polygon */
const SLIP_POLY = n => ({ x:[{ x:180 - 360 / n, msg:"That is an interior angle of the polygon. x is at the centre: the equal chords share 360° between them." }, { x:180 / n, msg:"All the way round the centre is 360°, not 180°." }], y:[{ x:180 - 360 / n, msg:"That is the whole interior angle of the polygon. OA cuts it in half." }] });
function hChain(level, fam){
  fam = fam || pick(["ang", "base", "dist", "poly"]);
  const q = F1.makeUse(3, fam, {}), R = F1.derive(q), it = FIND({ cat:"ch-chain", eng:"ftc", level, mq:q, R:fam === "dist" ? Object.assign(R, { ask:"Find x, the length of CD." }) : R, key:"ch" + fam, view:fam === "poly" ? "A polygon in a circle" : "Equal chords" });
  if(fam === "poly"){ const s = SLIP_POLY(q.n); it.steps[0].rows.forEach(r => { r.slips = (s[r.key] || []).filter(x => Math.abs(x.x - r.ans) > .03); }); }
  return it;
}
/* a tangent, a radius and a third side, or a chord */
function hTan(level, fam){
  fam = fam || pick(["len", "tang", "tcho"]);
  const q = F1.makeUse(4, fam, { num:level === "spicy" ? "any" : "whole" }); if(level !== "mild") q.ta = pick([90, 72, 108, 250, 285, 200, 340]);
  const R = F1.derive(q); if(fam === "len") R.ask = q.find === "OT" ? "Find x, the radius OT." : `Find x, the length of ${q.find}.`;
  return FIND({ cat:"ch-tan", eng:"ftc", level, mq:q, R, key:"tan" + fam + (q.find || ""), view:"A tangent and its radius" });
}
/* in context: a pipe, an arch, two parallel chords */
function hCtx(level, fam){
  fam = fam || pick(["pipe", "arch", "par"]);
  const q = F1.makeUse(2, fam, {}); if(fam === "pipe" && level === "medium") q.over = false;
  const R = F1.derive(q);
  if(fam === "pipe") return FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, names:{ ME:"the depth" }, noReason:["ME"], key:"pipe" + (q.over ? "o" : ""), view:"Water in a pipe" });
  if(fam === "arch"){
    R.chain = R.chain.map(c => c.key === "OM" ? Object.assign({}, c, { noAsk:true }) : c);
    const it = FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, predraw:true, names:{ OA:"the radius" }, pre:{ OA:`Call the radius ${LT("r")}. Then OM = ${LT("r")} − ${V(q.r - q.d)}, and △OMA is right-angled.` }, key:"arch", view:"The arch" });
    const row = it.steps[0].rows.find(r => r.key === "OA"), H = q.r - q.d; row.slips = [{ x:Math.sqrt(q.h * q.h + H * H), msg:"The arch’s height isn’t a side of the right-angled triangle. The sides are AM and OM, and the radius is the hypotenuse." }, { x:2 * q.r, msg:"That is the diameter." }].filter(s => Math.abs(s.x - q.r) > .03);
    return it;
  }
  const it = FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, askToo:["MN", "MN2"], names:{ MN:"O between the chords: distance apart", MN2:"both chords on one side of O: distance apart" }, key:"par", view:"Two parallel chords",
    q:`${wq(R.words)} The chords could be on opposite sides of O or on the same side, so there are <b>two answers</b>. Find how far apart the chords are each time.` });
  return it;
}
/* ---------------- name the part ---------------- */
const PKEY = { sweet:["radius", "diameter", "chord", "tangent", "secant", "minArc", "majArc", "sector", "segment"], mild:["secant", "segment", "sector", "minArc", "majArc", "angC", "angP", "tangent", "chord"] };
function hPart(level, words){
  const P = F1.PARTS, k = pick(PKEY[level] || PKEY.mild), p = P[k], opts = [p.t].concat(shuffle(p.c));
  if(words) return MC({ cat:"ch-part", q:`Which part of a circle is this? “${p.def}”`, opts, two:true, key:"def" + k, why:() => `${cap(p.an)}: ${lc(p.def)}` });
  const mq = { tab:1, kind:"name", parts:[{ p:k, rot:rnd(0, 359), o:opts }] };
  return MC({ cat:"ch-part", q:"What is the pink part called?", pic:ePic("ftc", mq, null, "n0", { H:300 }), opts, two:true, key:"part" + k, why:() => `It is ${p.an}. ${p.def}` });
}
/* ---------------- find the centre ---------------- */
function hCen(level){
  const mk = [
    () => ({ k:"plate", mq:F1.make5("plate"), q:"You find a piece of a round plate. How can you find where its centre was?", opts:["Draw two chords of the rim, then the perpendicular bisector of each one", "Draw two chords of the rim, then join their midpoints", "Draw a tangent to the rim, then halve the piece", "Draw the longest line across the piece, then halve it"],
      whys:[null, "The line joining two midpoints doesn’t have to go near the centre.", "A tangent only touches the rim. It is the radius to that point that goes to the centre.", "The longest line across the piece isn’t a diameter: half of the plate is missing."],
      why:"The perpendicular bisector of any chord passes through the centre. Two of them cross at the centre." }),
    () => ({ k:"bis", mq:F1.proveQ(2), q:"AB is a chord of a circle. What must be on the perpendicular bisector of AB?", opts:["the centre of the circle", "the point A", "every point of the circle", "the midpoint of every other chord"],
      whys:[null, "The bisector cuts AB at its midpoint, not at its end.", "The bisector meets the circle at only two points.", "Other chords have midpoints in other places."], why:"The perpendicular bisector of a chord passes through the centre of the circle." }),
    () => ({ k:"three", mq:F1.make5("points"), q:"A, B and C are three points that aren’t in a straight line. How many circles go through all three?", opts:["exactly one", "none", "two", "as many as you like"],
      whys:[null, "The perpendicular bisectors of AB and BC cross, and that point is the centre of a circle through all three.", "The perpendicular bisectors of AB and BC cross only once, so there is only one centre.", "That is true for two points. A third point fixes the circle."], why:"The perpendicular bisectors of AB and BC cross at one point, and it is the same distance from A, B and C. So there is exactly one circle." }),
    () => ({ k:"place", mq:F1.make5("place"), q:"A water tank must be the same distance from three campsites, A, B and C. Where should it go?", opts:["where the perpendicular bisectors of AB and BC cross", "at the midpoint of AC", "where the lines AB and BC cross", "halfway between B and the midpoint of AC"],
      whys:[null, "That is the same distance from A and C, but not from B.", "AB and BC cross at B, one of the campsites.", "That looks central, but the three distances aren’t equal."], why:"Every point on the perpendicular bisector of AB is the same distance from A and B, and every point on the perpendicular bisector of BC is the same distance from B and C. Where they cross, all three distances are equal." })
  ];
  const m = (level === "sweet" ? pick([mk[1], mk[1], mk[2]]) : pick(mk))();
  return MC({ cat:"ch-cen", eng:"ftc", mq:m.mq, R:F1.derive(m.mq), after:true, q:m.q, opts:m.opts, whys:m.whys, key:"cen" + m.k, view:"Find the centre", why:() => m.why });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_CH = [
  { t:"A diameter is a chord of the circle.", a:0, y:"A chord joins two points on the circle, and a diameter does that. It is the longest chord.", l:0 },
  { t:"A radius is a chord of the circle.", a:2, y:"A chord joins two points on the circle. One end of a radius is the centre.", l:0 },
  { t:"Two radii of the same circle are the same length.", a:0, y:"Every point on the circle is the same distance from the centre.", l:0 },
  { t:"A line from the centre at right angles to a chord cuts the chord in half.", a:0, y:"The perpendicular from the centre of a circle to a chord bisects the chord.", tab:2, l:0 },
  { t:"A line from the centre to a point on a chord is perpendicular to the chord.", a:1, y:"Only when the point is the midpoint of the chord.", tab:2, l:1 },
  { t:"A line that cuts a chord in half goes through the centre.", a:1, y:"It does when it is perpendicular to the chord as well. Lots of other lines go through the midpoint and miss the centre.", tab:2, l:1 },
  { t:"The perpendicular bisector of a chord goes through the centre.", a:0, y:"The perpendicular bisector of a chord passes through the centre. It works for every chord.", tab:2, l:1 },
  { t:"Two equal chords of a circle are the same distance from the centre.", a:0, y:"Equal chords of a circle are equidistant from the centre.", tab:3, l:0 },
  { t:"The longer of two chords of a circle is further from the centre.", a:2, y:"It is the other way round: the longer chord is closer to the centre. The longest chord, the diameter, goes through it.", tab:3, l:1 },
  { t:"Two chords that make equal angles at the centre of a circle are equal.", a:0, y:"The triangles are congruent (SAS), so equal angles at the centre stand on equal chords.", tab:3, l:1 },
  { t:"A line through a point T on a circle is a tangent.", a:1, y:"Only when it is perpendicular to the radius OT. Every other line through T cuts the circle again.", tab:4, l:1 },
  { t:"A tangent is perpendicular to the radius at the point where it touches.", a:0, y:"A tangent is perpendicular to the radius at the point of contact.", tab:4, l:1 },
  { t:"There is a circle that goes through three points A, B and C.", a:1, y:"Only when the points aren’t in a straight line. If they are, the perpendicular bisectors are parallel and never cross.", tab:5, l:2 },
  { t:"Two chords that cut each other in half are both diameters.", a:0, y:"The line from the centre to the point where they cross would be perpendicular to both chords. That can’t happen, unless the point is the centre.", l:3 }
];
const hTrue = level => trueItem("ch-true", "ftc", TRUE_CH, level);
/* ---------------- spot the mistake ---------------- */
const POOL_CH = { whole:"The whole chord was used instead of half of it", add:"The squares were added, but the radius is the hypotenuse", dbl:"The last step is missing: that is only half of the chord", perp:"The line isn’t at right angles to the chord, so it doesn’t halve it", sq:"The lengths weren’t squared first" };
function hMis(level){
  const kinds = level === "mild" ? ["whole", "add", "dbl", "perp"] : ["whole", "add", "dbl", "perp", "ok"], k = pick(kinds);
  let q; const want = k === "whole" ? "radius" : k === "perp" ? "chord" : "chord";
  for(let i = 0; i < 200; i++){ q = F1.makeUse(2, "half", { num:"whole" }); if(q.find === want && q.r <= 20) break; }
  q.rot = pick([0, 12, -14, 180]);
  const R = F1.derive(q), { r, d, h } = q, W = 2 * h, sq = v => `${V(v)}²`;
  const o = { eng:"ftc", mq:q, R, words:R.words + " " + R.ask, right:k, pool:POOL_CH, step:"given" };
  if(k === "perp"){
    const pts = Object.assign({}, F1.chordPts(r, d, h, q.rot)), u = F1.norm(F1.sub2(pts.B, pts.A)); delete pts.M; pts.K = F1.add2(pts.A, F1.mul2(u, W * .32));
    const g = Math.round(F1.anglesOf([pts.K, pts.O, pts.B])[0]);
    const fig = { r, pts, lab:["O", "A", "B", "K"], segs:[["A", "B", { c:"ch" }], ["O", "K", { c:"dst" }]], ang:{ K:{ v:"K", a:"O", b:"B", val:g, show:"given" } }, len:{ AB:Lg("A", "B", "O", W, "given", { whole:true }) } };
    const R2 = ownR({ tab:2, fig, words:`O is the centre of the circle. OK meets the chord AB at K, and ∠OKB = ${g}°. AB = ${V(W)} cm.`, find:[] });
    return misItem("ch-mis", { eng:"ftc", mq:ownQ(2), R:R2, words:R2.words, lines:[`AK = ${V(W)} ÷ 2 = ${V(h)} cm`, "because a line from the centre bisects the chord"], right:"perp", pool:POOL_CH, why:`OK makes an angle of ${g}° with AB, not 90°. Only the perpendicular from the centre bisects a chord, so K isn’t the midpoint.` }, level);
  }
  if(k === "whole") Object.assign(o, { lines:[`OA² = ${sq(W)} + ${sq(d)} = ${V(W * W + d * d)}`, `OA ≈ ${V(rd(Math.sqrt(W * W + d * d), 2))} cm`], why:"The right-angled triangle has OM and AM as its short sides, and AM is half of the chord." });
  if(k === "add") Object.assign(o, { lines:[`AM² = ${sq(r)} + ${sq(d)} = ${V(r * r + d * d)}`, `AM ≈ ${V(rd(Math.sqrt(r * r + d * d), 2))} cm, so AB ≈ ${V(rd(2 * Math.sqrt(r * r + d * d), 2))} cm`], not:["sq"], why:"In △OMA the right angle is at M, so the radius OA is the hypotenuse. Take one square from the other." });
  if(k === "dbl") Object.assign(o, { lines:[`AM² = ${sq(r)} − ${sq(d)} = ${V(h * h)}`, `so the chord is ${V(h)} cm long`], why:`AM = ${V(h)} cm is right, but OM cuts AB in half, so AB is twice as long.` });
  if(k === "ok") Object.assign(o, { lines:[`AM² = ${sq(r)} − ${sq(d)} = ${V(h * h)}, so AM = ${V(h)} cm`, `AB = 2 × ${V(h)} = ${V(W)} cm`], why:"" });
  return misItem("ch-mis", o, level);
}
