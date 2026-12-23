/* =====================================================================
   TANGENTS — the makers (Just Touching's engine). Sweet and Mild stay
   with one circle: how many tangents, the radius and the tangent, the
   two tangents from a point, the kite, the isosceles triangle, the line
   from the centre. From Medium: lengths, circles that cross and circles
   that touch. Spicy: a tangent to two circles, a circle in a triangle,
   a line to draw in, lengths written with x.
   ===================================================================== */
const T_X = () => J.LV("x", "cUnk");
const ROT0 = { sweet:[0, 180], mild:[0, 180, 20, -20], medium:[0, 180, 20, -20, 160], spicy:[0, 180, 20, -20, 160, 200] };
const rotT = level => pick(ROT0[level]);
const segT = (a, b, c, o) => [a, b, Object.assign({ c }, o || {})];

/* how many tangents through P? P outside, on or inside the circle; after checking they are drawn */
function tHow(level, where){
  where = where || pick(["out", "on", "in"]);
  const t = pick([0, 180, 25, 155, -30, 205]), P = J.onC(t, where === "out" ? 1.85 : where === "on" ? 1 : .55), pts = { O:J.O0, P }, segs = [];
  if(where === "out"){ const [A, B] = J.tanPts(P); Object.assign(pts, { A, B }); segs.push(segT("P", "A", "tan", { at:0, e1:.45 }), segT("P", "B", "tan", { at:0, e1:.45 })); }
  if(where === "on"){ const v = J.mul2(J.tanV(t), 1.05); pts.U = J.add2(P, v); pts.W = J.sub2(P, v); segs.push(segT("U", "W", "tan", { at:0 }), segT("O", "P", "rad", { at:0 })); }
  if(where === "in"){ const [a, b] = [40, 125].map(h => { const c = J.dirV(t + h), k = J.dot2(P, c), w = Math.sqrt(1 - J.dot2(P, P) + k * k); return [J.sub2(P, J.mul2(c, k + w)), J.add2(P, J.mul2(c, w - k))]; }); Object.assign(pts, { U:a[0], W:a[1], X:b[0], Y:b[1] }); segs.push(segT("U", "W", "ink", { at:0, dash:1 }), segT("X", "Y", "ink", { at:0, dash:1 })); }
  const n = { out:2, on:1, in:0 }[where], say = { out:"P is outside the circle, so two lines through P touch the circle, one on each side.", on:"P is on the circle. Only one line touches the circle there: the line perpendicular to the radius OP.", in:"P is inside the circle. Every line through P cuts the circle twice, so none of them can be a tangent." }[where];
  const R = ownR({ tab:1, fig:{ r:1, pts, lab:["O", "P"], segs }, chain:[{ key:"n", name:"n", uses:[], title:["No tangents", "One tangent", "Two tangents"][n], lines:[say], tip:say }], words:"", ask:"" });
  return MC({ cat:"ta-how", eng:"jt", mq:ownQ(1), R, same:true, stop:"given", start:"given", q:"How many tangents to the circle can be drawn through the point P?", pic:ePic("jt", ownQ(1), R, "given", { H:280 }), opts:["none", "one", "two", "as many as you like"], right:n, keep:true, row:true, key:"how" + where, view:"Tangents through P", why:() => say });
}
/* which picture shows a tangent at A? */
function tPic(level){
  const t = pick(level === "sweet" ? [90, 270] : [90, 270, 20, 160, 215]), turn = pick([1, -1]) * rnd(15, 21), A = J.onC(t), k = 1.15;
  const fig = v => { const pts = { O:J.O0, A }; let segs = [segT("O", "A", "rad")];
    const line = (M, h) => { const d = J.mul2(J.dirV(h), k); pts.U = J.sub2(M, d); pts.W = J.add2(M, d); segs.push(segT("U", "W", "tan")); };
    if(v === "ok") line(A, t + 90); if(v === "cut") line(A, t + 90 + turn); if(v === "off") line(J.onC(t, 1.17), t + 90); if(v === "thru"){ line(J.onC(t, .15), t); segs = [segs[segs.length - 1]]; }
    return ownR({ tab:1, fig:{ r:1, pts, lab:["O", "A"], segs } }); };
  const why = { cut:"This line cuts the circle at a second point as well as A.", off:"This line doesn’t reach the circle at all.", thru:"This line cuts the circle twice: it goes through the centre." };
  const ks = ["ok", "cut", "off", "thru"];
  return MC({ cat:"ta-how", q:"In which picture is the line a tangent to the circle at A?", opts:ks.map(v => ePic("jt", ownQ(1), fig(v), "given", { W:330, H:270, u:15 })), whys:[null, why.cut, why.off, why.thru], pics:true, key:"pic", why:() => "A tangent touches the circle at one point only, and it is perpendicular to the radius there." });
}
/* PA and PB, one step */
function tEq1(level){
  const t = rnd(5, 18), r = Math.max(3, Math.round(t * (.42 + Math.random() * .3))), f0 = J.USE.len({ r, t, o:Math.hypot(r, t), rot:rotT(level), find:"OP" }).fig, sw = Math.random() < .5, [a, b] = sw ? ["PB", "PA"] : ["PA", "PB"];
  const L = (k, show) => ({ a:"P", b:k[1], away:"O", val:t, u:"cm", show, name:"x" });
  const fig = Object.assign({}, f0, { segs:J.tPair(), lab:["A", "B", "P"], tick:[], ra:[], fill:[], ang:{}, len:{ [a]:L(a, "given"), [b]:L(b, "x") } });
  const chain = [{ key:b, name:"x", val:t, u:"cm", r:"tanEq", uses:[a], title:"x", lines:[`${J.PT(b)} = ${J.PT(a)} = ${J.CM(t)}${J.WHY(J.reasonText("tanEq"))}`], tip:`PA and PB are the two tangents from P, so they are equal: x = ${t} cm.` }];
  return FINDT({ cat:"ta-eq", level, mq:ownQ(1), R:ownR({ tab:1, fig, chain, words:`${J.TWO} ${a} = ${t} cm.`, ask:`Find x, the length of ${b}.`, find:[b] }), key:"eq1", view:"The two tangents from P" });
}
/* one tangent and the line from the centre: a right-angled triangle */
function tRad2(level, find){
  find = find || pick(["O", "P"]);
  const v = rnd(24, 62), rot = rotT(level), up = pick([1, -1]), P = J.onC(rot, 1 / J.sinD(find === "O" ? v : 90 - v)), pr = J.tanPts(P), A = pr[up > 0 ? 0 : 1], p1 = { tri:"OAP" }, w = 90 - v;
  if(Math.hypot(P[0], P[1]) > 2.3) return tRad2(level, find);
  const [g, x] = find === "O" ? ["P", "O"] : ["O", "P"], aN = { P:["O", "A"], O:["A", "P"] };
  const ang = { [g]:{ v:g, a:aN[g][0], b:aN[g][1], val:v, show:"given" }, [x]:{ v:x, a:aN[x][0], b:aN[x][1], val:w, show:"x", name:"x" } };
  const fig = { r:1, pts:{ O:J.O0, A, P }, lab:["O", "A", "P"], segs:[segT("P", "A", "tan", { e1:.32 }), segT("O", "A", "rad"), segT("O", "P", "ink")], ra:[["A", "O", "P", 0]], tick:[], ang, len:{} };
  const chain = [J.st90("OAP"), { key:x, name:"x", val:w, u:"°", r:"tri", p:p1, uses:[g], title:"x", lines:[`${T_X()} = 180° − 90° − ${J.DG(v)} = ${J.DG(w)}${J.WHY(J.reasonText("tri", p1))}`], tip:`The angles of △OAP add to 180°: x = 180° − 90° − ${v}° = ${w}°.` }];
  return FINDT({ cat:"ta-rad", level, mq:ownQ(1), R:ownR({ tab:1, fig, chain, words:`${J.CEN} PA is a tangent, touching the circle at A. ${g === "P" ? "∠OPA" : "∠AOP"} = ${v}°.`, ask:"Find x.", find:[x] }), key:"rad2" + find, view:"A tangent and its radius",
    slips:{ [x]:[{ x:180 - v, msg:"Take off the right angle at A as well." }, { x:v, msg:"Those two angles aren’t equal. With the right angle at A they add to 180°." }] } });
}
/* the line from the centre, one step */
function tBis1(level){
  const h = rnd(18, 38), rot = rotT(level), f0 = J.USE.bis({ h, rot }), fig = Object.assign({}, f0.fig, { ang:{ APO:f0.fig.ang.APO, x:f0.fig.ang.x }, ra:[], tick:[], segs:J.tPair().concat([segT("O", "P", "ink")]) });
  return FINDT({ cat:"ta-bis", level, mq:ownQ(1), R:ownR({ tab:1, fig, chain:[f0.chain[0]], words:f0.words, ask:"Find x.", find:["x"] }), key:"bis1", view:"The line from the centre" });
}
/* the tool's own families */
const T_CAT = { kite:"ta-kite", pab:"ta-pab", oab:"ta-pab", bis:"ta-bis", len:"ta-len", tri:"ta-tri", rin:"ta-tri", com:"ta-com", comE:"ta-com", comA:"ta-com", tou:"ta-tou", tou3:"ta-tou", belt:"ta-belt", ttc:"ta-kite", alg:"ta-alg" };
const T_TAB = { kite:1, pab:1, oab:1, bis:1, len:1, tri:1, rin:5, com:3, comE:3, comA:3, tou:4, tou3:4, belt:4, ttc:5, alg:5 };
const T_VIEW = { kite:"The quadrilateral OAPB", pab:"The triangle PAB", oab:"The triangle PAB", bis:"The line from the centre", len:"The triangle OAP", tri:"A triangle round a circle", rin:"A circle in a triangle", com:"Two circles that cross", comE:"Two equal circles", comA:"Two circles that cross", tou:"Two circles that touch", tou3:"Three circles that touch", belt:"A tangent to two circles", ttc:"Draw in the radii", alg:"Using x" };
const PAIRS3 = "AF = AD, BD = BE and CE = CF";
function tUse(level, fam, want){
  const num = level === "spicy" ? "any" : "whole", ok = q => !want || Object.keys(want).every(k => q[k] === want[k]);
  let q; for(let i = 0; i < 500; i++){ q = J.makeUse(T_TAB[fam], fam, { num }); if(ok(q)) break; }
  if((level === "sweet" || level === "mild") && "rot" in q && fam !== "tou") q.rot = rotT(level);
  const R = J.derive(q), o = { cat:T_CAT[fam], level, mq:q, R, key:fam + (q.find || q.way || "") + (q.inn ? "in" : ""), view:T_VIEW[fam] };
  R.fam = fam;
  if(fam === "len"){ R.hypN = { PA:"OP" }; R.pyT = { PA:"△OAP has a right angle at A. Which side is its hypotenuse? You know two of its sides.", OP:"△OAP has a right angle at A. OP is opposite it. You know the other two sides." }; }
  if(fam === "tri"){
    if(q.find === "per") Object.assign(o, { only:["eq", "per"], names:{ eq:PAIRS3, per:"the perimeter" }, tail:" Say why the pairs of lengths are equal, then find the perimeter.", slips:{ per:[{ x:q.x + q.y + q.z, msg:"Each of those lengths is used twice: once on each side of the corner." }, { x:3 * (q.x + q.y + q.z), msg:"Go round the triangle once: AD, DB, BE, EC, CF, FA. Each length is used twice, not three times." }] } });
    else Object.assign(o, { only:["AF", "BC"], names:{ AF:"AF", BC:"x" }, tail:" Find AF first, with its reason.", slips:{ BC:[{ x:2 * q.x + q.y + q.z, msg:"That is AB and AC together. BC is made of what is left of each side: BE = BD and CE = CF." }, { x:q.y, msg:"That is only BE. Add CE as well." }, { x:q.z, msg:"That is only CE. Add BE as well." }] } });
  }
  if(fam === "com"){ R.hypN = { OM:"OA", PM:"PA" }; R.wholeOf = { OM:[Math.sqrt(Math.abs(q.r1 * q.r1 - 4 * q.h * q.h))], PM:[Math.sqrt(Math.abs(q.r2 * q.r2 - 4 * q.h * q.h))] }; R.pyT = { OM:"△OAM has a right angle at M. OA is its hypotenuse, and you know AM.", PM:"△PAM has a right angle at M. PA is its hypotenuse, and you know AM." }; Object.assign(o, { only:["M", "OM", "PM", "OP"], names:{ M:"AM", PM:"MP" }, slips:{ OP:[{ x:q.r1 + q.r2, msg:"That is the two radii added. The circles cross, so the centres are closer than that: OP = OM + MP." }] } }); }
  if(fam === "comE"){ R.hypN = { AM:"OA" }; R.pyT = { AM:"△OAM has a right angle at M. OA is its hypotenuse, and you know OM." }; const h = Math.sqrt(q.r * q.r - q.m * q.m); Object.assign(o, { only:["OM", "AM", "AB"], slips:{ AB:[{ x:rd(h, 2), msg:"That is AM. M is the midpoint of AB, so AB is twice as long." }], AM:[{ x:Math.sqrt(Math.abs(q.r * q.r - 4 * q.m * q.m)), msg:"It looks as if you used all of OP. The right-angled triangle has only half of it." }] } }); }
  if(fam === "tou"){ const { r1, r2, inn, find } = q, d = inn ? r1 - r2 : r1 + r2, S0 = [];
    if(find === "OP") S0.push(inn ? { x:r1 + r2, msg:"One circle is inside the other, so the radii overlap: take the small radius from the large one." } : { x:r1 - r2, msg:"One circle is outside the other, so the radii go end to end: add them." });
    else S0.push(inn ? { x:r1 + d, msg:"One circle is inside the other, so PT is what is left of OT." } : { x:d + r1, msg:"T is between O and P, so OP is the two radii together. Take OT away." });
    S0.push({ x:find === "OP" ? Math.hypot(r1, r2) : Math.sqrt(Math.abs(d * d - r1 * r1)), msg:"There is no right-angled triangle here. O, T and P are in a straight line." }); o.slips = { [find]:S0 }; }
  if(fam === "tou3") Object.assign(o, { only:["OP", "per"], names:{ per:"the perimeter" }, tail:" Find OP first, with its reason.", slips:{ per:[{ x:q.a + q.b + q.c, msg:"That is the three radii added once. Every radius is part of two sides of the triangle." }], OP:[{ x:Math.abs(q.a - q.b), msg:"The circles are side by side, so the radii go end to end: add them." }] } });
  if(fam === "belt"){ const { r1, r2, d } = q, touch = Math.abs(d - r1 - r2) < 1e-9; R.hypN = { PN:"OP" }; R.pyT = { PN:"△ONP has a right angle at N. OP is its hypotenuse, and you know ON." };
    Object.assign(o, { only:(touch ? ["OP"] : []).concat(["ON", "PN"]), names:{ PN:"x" }, pre:{ PN:"AB and NP are opposite sides of the rectangle ABPN, so x = NP." }, tail:" Choose what to draw in, then work one step at a time.", slips:{ PN:[{ x:d, msg:"That is the distance between the centres. It is the hypotenuse of △ONP, so x is shorter." }, { x:Math.sqrt(Math.abs(d * d - r1 * r1)), msg:"That uses the whole radius OA. The side of the right-angled triangle is ON, the difference of the radii." }] } }); }
  if(fam === "rin") Object.assign(o, { only:["sq", "eq", "r"], names:{ sq:"∠OEC = ∠OFC = 90°", eq:"AD = AF and BD = BE", r:"r" }, pre:{ r:`OECF is a square, so CE = CF = ${LT("r")}. Write AD and BD with ${LT("r")} as well.` }, tail:" Choose what to draw in. Then give two reasons, and find the radius.",
    slips:{ r:[{ x:q.a + q.b - q.c, msg:"That is 2r, the diameter. Halve it." }, { x:q.c / 2, msg:"That is half of the hypotenuse. It is the radius of the circle through A, B and C, not of the circle inside the triangle." }] } });
  if(fam === "alg"){ const [a, b] = q.e1, [c, d] = q.e2, eq = (A, B) => A ? B / A : NaN, S0 = [], add = (x, msg) => { if(isFinite(x) && x > 0 && Math.abs(x - q.x) > .03) S0.push({ x, msg }); };
    if(q.k === "kite"){ add(eq(a - c, d - b), "You made the two angles equal. The four angles of OAPB add to 360°, and two of them are 90°."); add(eq(a + c, 360 - b - d), "Take off the two right angles as well: these two angles add to 180°."); add(eq(a + c, 270 - b - d), "There are two right angles in OAPB, one at A and one at B."); }
    else { add(eq(a + c, 180 - b - d), "These are lengths, and the two tangents from a point are equal."); }
    R.algSlips = S0; Object.assign(o, { key:"alg" + q.k, only:["alg"], q:`${wq(R.words)} Find the value of ${LT("x")}. Give the reason you used for the equation.`, view:"Using x" }); }
  return FINDT(o);
}
const tKite = (level, find) => tUse(level, "kite", find ? { find } : null);
const tPab = (level, find) => tUse(level, "pab", find ? { find } : null);
const tAlg = (level, k) => tUse(level, "alg", { k:k || pick(["kite", "len"]) });
/* ---------------- always, sometimes or never ---------------- */
const TRUE_TA = [
  { t:"The two tangents to a circle from a point outside it are the same length.", a:0, y:"The two right-angled triangles made with the radii are congruent (RHS), so PA = PB.", tab:1, l:0 },
  { t:"A tangent to a circle is perpendicular to the radius at the point where it touches.", a:0, y:"A tangent is perpendicular to the radius at the point of contact.", l:0 },
  { t:"A tangent can be drawn to a circle from a point inside it.", a:2, y:"Every line through a point inside the circle cuts the circle twice.", l:0 },
  { t:"Two tangents to the same circle meet at a point.", a:1, y:"They don’t when they touch the circle at the two ends of a diameter: then they are parallel.", l:0 },
  { t:"PA and PB are tangents, touching the circle at A and B. △PAB is isosceles.", a:0, y:"PA = PB, because the two tangents from an external point are equal.", tab:1, l:1 },
  { t:"PA and PB are tangents, touching the circle at A and B. △PAB is equilateral.", a:1, y:"PA = PB for every point P. All three sides are equal only when ∠APB = 60°.", tab:1, l:1 },
  { t:"A line that is perpendicular to a radius of a circle is a tangent.", a:1, y:"Only when it meets the radius at the end that is on the circle. A line can cross a radius at right angles inside the circle, and then it cuts the circle twice.", l:1 },
  { t:"PA and PB are tangents to a circle, centre O. The line OP cuts ∠APB in half.", a:0, y:"△OAP and △OBP are congruent (RHS), so the two angles at P are equal.", tab:1, l:1 },
  { t:"PA and PB are tangents to a circle, centre O. ∠APB = ∠AOB.", a:1, y:"They add to 180°, so they are equal only when both of them are 90°. Then OAPB is a square.", l:2 },
  { t:"When two circles cross, the line through their centres cuts the common chord in half.", a:0, y:"The line of centres bisects the common chord at right angles.", tab:3, l:2 },
  { t:"Two circles, centres O and P, cross at A and B. The chord AB cuts OP in half.", a:1, y:"It does only when the two circles are the same size.", tab:3, l:2 },
  { t:"When two circles touch, the distance between their centres is the sum of their radii.", a:1, y:"It is when one circle is outside the other. When one is inside the other, it is the difference of the radii.", tab:4, l:2 },
  { t:"When two circles touch, their centres and the point of contact are in a straight line.", a:0, y:"The tangent at that point is perpendicular to both radii, so the two radii make one straight line.", tab:4, l:2 },
  { t:"Two circles have radii of 5 cm and 3 cm, and their centres are 6 cm apart. The circles touch.", a:2, y:"They touch when the centres are 5 + 3 = 8 cm apart, or 5 − 3 = 2 cm apart. At 6 cm they cross.", l:3 },
  { t:"PA and PB are tangents to a circle, centre O. The points O, A, P and B are all on one circle.", a:0, y:"∠OAP and ∠OBP are both 90°, so A and B are on the circle with diameter OP.", l:3 }
];
const tTrue = level => trueItem("ta-true", "jt", TRUE_TA, level);
/* ---------------- spot the mistake ---------------- */
const POOL_TA = { ra:"The two right angles, at A and at B, were left out", same:"The two angles were made equal, but they add to 180°", twice:"The angle at the centre rule was used, but P isn’t on the circle", base:"The wrong two angles of the isosceles triangle were made equal", hyp:"The squares were added, but OP is the hypotenuse", inn:"One circle is inside the other, so the radii shouldn’t be added", mid:"OP cuts the angle at P in half, and that was forgotten" };
function tMis(level){
  const k = pick(level === "mild" ? ["ra", "same", "twice", "base"] : ["ra", "twice", "base", "hyp", "inn", "ok"]);
  const use = (fam, want) => { let q; for(let i = 0; i < 400; i++){ q = J.makeUse(T_TAB[fam], fam, { num:"whole" }); if(Object.keys(want).every(z => q[z] === want[z])) break; } if(fam === "kite" || fam === "pab") q.rot = rotT(level); return [q, J.derive(q)]; };
  const o = { eng:"jt", right:k, pool:POOL_TA };
  if(["ra", "same", "twice", "ok"].includes(k)){
    let q, R; do { [q, R] = use("kite", { find:"O" }); } while(Math.abs(q.v - 60) < 4 || Math.abs(q.v - 90) < 4); const v = q.v;   /* at 60° and 90° the wrong rule gives the right answer */
    Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["mid", "hyp", "inn"], lines:k === "ra" ? [`x = 360° − ${v}° = ${360 - v}°`, "(angle sum of quadrilateral OAPB)"] : k === "same" ? [`x = ∠APB = ${v}°`, "(tangents from an external point)"] : k === "twice" ? [`x = 2 × ${v}° = ${2 * v}°`, "(angle at the centre is twice the angle at the circumference)"] : [`x = 360° − 90° − 90° − ${v}° = ${180 - v}°`, "(tangent ⊥ radius, and the angle sum of quadrilateral OAPB)"],
      why:k === "ra" ? "∠OAP and ∠OBP are 90° each, because a tangent is perpendicular to the radius. Take them off as well." : k === "same" ? "The four angles of OAPB add to 360°. Two of them are 90°, so the other two add to 180°." : k === "twice" ? "∠APB isn’t an angle at the circumference: P is outside the circle. Use the four angles of OAPB." : "" });
  }
  if(k === "base"){ let q, R; do { [q, R] = use("pab", { find:"A" }); } while(Math.abs(q.v - 60) < 4); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["hyp", "inn", "mid", "ra"], lines:[`x = ∠APB = ${q.v}°`, "(base angles of an isosceles triangle, PA = PB)"], why:"PA = PB is right. The equal angles are opposite the equal sides: they are at A and at B, not at P." }); }
  if(k === "hyp"){ let q, R; do { [q, R] = use("len", { find:"PB" }); } while(!Number.isInteger(q.o)); const s = q.o * q.o + q.r * q.r; Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["base", "inn", "mid"], lines:[`PA² = ${V(q.o)}² + ${V(q.r)}² = ${V(s)}`, `PB = PA ≈ ${V(rd(Math.sqrt(s), 2))} cm (tangents from an external point)`], why:"△OAP is right-angled at A, so OP is the hypotenuse. Take one square from the other." }); }
  if(k === "inn"){ const [q, R] = use("tou", { inn:true, find:"OP" }); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["base", "hyp", "mid", "ra", "same"], pool:Object.assign({}, POOL_TA, { twice:"The circles touch, so the centres are the same point", str:"O, P and T aren’t in a straight line" }), lines:[`x = ${q.r1} + ${q.r2} = ${q.r1 + q.r2} cm`, "(circles touch, so O, P and T are in a straight line)"], why:"The line is right: O, P and T are in a straight line. But P is between O and T, so OP is the large radius take away the small one." }); }
  return misItem("ta-mis", o, level);
}
