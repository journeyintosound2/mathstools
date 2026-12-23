/* =====================================================================
   CYCLIC QUADRILATERALS — the makers (Follow the Arc's engine): is it
   cyclic?, opposite angles, the exterior angle, the centre as well, the
   test (do the opposite angles add to 180°?), several steps and algebra.
   ===================================================================== */
const quadFig = (pts, o) => ownR({ tab:4, fig:Object.assign({ r:1, pts, lab:["A", "B", "C", "D"], segs:[["A", "B", { c:"ch" }], ["B", "C", { c:"ch" }], ["C", "D", { c:"ch" }], ["D", "A", { c:"ch" }]], noO:true }, o || {}) });
const picQ = R => ePic("fta", ownQ(4), R, "given", { W:240, H:200, u:15, pad:5 });
/* four quadrilaterals: which one is cyclic (or isn't)? */
function yIs(level){
  const turn = () => rnd(0, 359), four = () => { const w = F2.arcs4(50, 130), r = turn(); return F2.ring(F2.fourAt(w, r)); };
  const bad = {
    cen:() => { const v = 2 * rnd(50, 70), r = turn(), P = F2.ring({ A:r, B:r + v / 2, C:r + v }); return { pts:{ A:P.A, B:P.B, C:P.C, D:[0, 0], O:[0, 0] }, o:{ lab:["A", "B", "C", "D"] }, why:"In that one a corner is at the centre. The centre isn’t on the circle." }; },
    ins:() => { const P = four(); P.D = F2.mul2(P.D, .62); return { pts:P, o:{}, why:"In that one D is inside the circle." }; },
    out:() => { const P = four(); P.C = F2.mul2(P.C, 1.34); return { pts:P, o:{}, why:"In that one C is outside the circle." }; }
  };
  const mkBad = k => { const b = bad[k](); return { h:picQ(quadFig(b.pts, b.o)), why:b.why }; }, mkOk = () => ({ h:picQ(quadFig(four())), why:"All four corners of that one are on the circle, so it is cyclic." });
  const flip = level !== "sweet" && Math.random() < .5, list = flip ? [mkBad(pick(["cen", "cen", "ins", "out"])), mkOk(), mkOk(), mkOk()] : [mkOk(), mkBad("cen"), mkBad("ins"), mkBad("out")];
  return MC({ cat:"cy-is", q:flip ? "Which one is <b>not</b> a cyclic quadrilateral?" : "Which one is a cyclic quadrilateral?", opts:list.map(x => x.h), whys:list.map((x, i) => i ? x.why : null), pics:true, key:"is" + flip,
    why:() => `A cyclic quadrilateral has <b>all four</b> corners on the circle.${flip ? " " + list[0].why : ""}` });
}
/* one step: opposite angles, or the exterior angle */
function yOpp1(level){
  const q = F2.makeUse(4, "opp", {}), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig;
  return FIND({ cat:"cy-opp", eng:"fta", level, mq:q, R:ownR({ tab:4, fig:Object.assign({}, f, { ang:{ A:f.ang.A, x:f.ang.x } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. ∠BAD = ${V(a.A)}°.`, ask:"Find x.", find:["x"] }), key:"opp1", view:"Opposite angles" });
}
function yExt1(level){
  const q = F2.makeUse(4, "ext", {}); if(level === "sweet") q.find = "E";
  const R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, back = q.find === "B";
  return FIND({ cat:"cy-ext", eng:"fta", level, mq:q, R:ownR({ tab:4, fig:Object.assign({}, f, { ang:{ E:f.ang.E, B:f.ang.B } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. CDE is a straight line. ${back ? "∠ADE" : "∠ABC"} = ${V(a.B)}°.`, ask:"Find x.", find:[back ? "B" : "E"] }), key:"ext1" + q.find, view:"An exterior angle" });
}
const Y_CAT = { opp:"cy-opp", ext:"cy-ext", cenq:"cy-cen", diaq:"cy-chain", isoq:"cy-chain" };
const Y_VIEW = { opp:"Opposite angles", ext:"An exterior angle", cenq:"The centre and the quadrilateral", diaq:"A diameter and the quadrilateral", isoq:"Equal sides in the quadrilateral" };
function yUse(level, fam, find){
  const q = F2.makeUse(fam === "diaq" || fam === "isoq" ? 5 : 4, fam, {}); if(find) q.find = find;
  return FIND({ cat:Y_CAT[fam], eng:"fta", level, mq:q, R:F2.derive(q), key:fam + (q.find || ""), view:Y_VIEW[fam] });
}
const yAlg = level => algItem("cy-alg", level, "cyc");
/* ---------------- the test: are the four points on a circle? ---------------- */
/* a quadrilateral with these four angles, drawn to scale */
function quadPic(an){
  const D = Math.PI / 180, dir = a => [Math.cos(a * D), Math.sin(a * D)], best = { s:-1 };
  for(let t = .55; t < 1.7; t += .05){
    /* A at the origin, B along the bottom; BC has length t; C and D follow from the angles */
    const A = [0, 0], B = [1.25, 0], bc = dir(180 - an[1]), C = [B[0] + bc[0] * t, B[1] + bc[1] * t], ad = dir(an[0]), cd = dir(180 - an[1] + 180 - an[2]);
    const det = ad[0] * -cd[1] + ad[1] * cd[0]; if(Math.abs(det) < 1e-6) continue;
    const u = ((C[0]) * -cd[1] + C[1] * cd[0]) / det, w = (ad[0] * C[1] - ad[1] * C[0]) / det; if(u < .3 || w < .3 || u > 2.4 || w > 2.4) continue;
    const L = [1.25, t, w, u], s = Math.min(...L) / Math.max(...L); if(s > best.s) Object.assign(best, { s, P:[A, B, C, [ad[0] * u, ad[1] * u]] });
  }
  if(!best.P) return null;
  const P = best.P, xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(250 / (Math.max(...xs) - x0), 165 / (Math.max(...ys) - y0)), Q = P.map(p => [40 + (p[0] - x0) * k, 200 - (p[1] - y0) * k]);
  const cx = Q.reduce((a, p) => a + p[0], 0) / 4, cy = Q.reduce((a, p) => a + p[1], 0) / 4, W = 80 + (Math.max(...xs) - x0) * k;
  const lab = Q.map((p, i) => { const d = Math.hypot(p[0] - cx, p[1] - cy), ox = (p[0] - cx) / d, oy = (p[1] - cy) / d, a = Q[(i + 1) % 4], b = Q[(i + 3) % 4], n = (v, o) => { const m = Math.hypot(v[0] - o[0], v[1] - o[1]); return [(v[0] - o[0]) / m, (v[1] - o[1]) / m]; }, u1 = n(a, p), u2 = n(b, p), m = [u1[0] + u2[0], u1[1] + u2[1]], ml = Math.hypot(m[0], m[1]) || 1;
    return `<text class="mt" x="${(p[0] + ox * 17).toFixed(1)}" y="${(p[1] + oy * 17 + 6).toFixed(1)}" text-anchor="middle" font-size="18" fill="#0f172a">${"ABCD"[i]}</text><text class="mt" x="${(p[0] + m[0] / ml * 31).toFixed(1)}" y="${(p[1] + m[1] / ml * 27 + 5).toFixed(1)}" text-anchor="middle" font-size="15.5" fill="#334155">${V(an[i])}°</text>`; }).join("");
  return `<svg class="pcPic ePic efta" viewBox="0 0 ${W.toFixed(0)} 232" data-vw="${W.toFixed(0)}" data-vh="232" role="img" aria-label="The quadrilateral ABCD with its four angles"><polygon points="${Q.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="rgba(124,58,237,.07)" stroke="#7c3aed" stroke-width="3" stroke-linejoin="round"/>${lab}</svg>`;
}
function yTest(level){
  const yes = Math.random() < .5; let an, pic = null;
  for(let i = 0; i < 60 && !pic; i++){
    const a = rnd(68, 112), b = rnd(70, 110), e = yes ? 0 : pick([-24, -18, -14, 14, 18, 24]), c = 180 - a + e; an = [a, b, c, 360 - a - b - c];
    if(an.some(x => x < 60 || x > 128) || Math.abs(a - b) < 4 || Math.abs(a - 90) < 3 || (!yes && (a === c || b === an[3])) || Math.abs(a + b - 180) < 4) continue;
    pic = quadPic(an);
  }
  if(!pic) return null;
  const [a, b, c, d] = an;
  return MC({ cat:"cy-test", sideBy:true, q:"Are the points A, B, C and D on one circle? Use the angles, not your eye.", pic, two:false, key:"test" + yes,
    opts:[yes ? "Yes: the opposite angles add to 180°" : "No: the opposite angles don’t add to 180°", yes ? "Yes: the four angles add to 360°" : "Yes: the four angles add to 360°", yes ? "No: the opposite angles aren’t equal" : "Yes: the opposite angles add to 180°", yes ? "No: the four sides aren’t equal" : "No: the opposite angles aren’t equal"],
    whys:[null, "The angles of every quadrilateral add to 360°, so that doesn’t tell us.", yes ? "Opposite angles of a cyclic quadrilateral add to 180°. They don’t have to be equal." : `∠A + ∠C = ${a} + ${c} = ${a + c}°, not 180°.`, yes ? "The sides of a cyclic quadrilateral can be any lengths." : "The right idea is that they don’t add to 180°. Opposite angles don’t have to be equal."],
    why:() => `∠A + ∠C = ${a}° + ${c}° = ${a + c}° and ∠B + ∠D = ${b}° + ${d}° = ${b + d}°. ${yes ? "Both pairs of opposite angles add to 180°, so ABCD is cyclic." : "Opposite angles of a cyclic quadrilateral add to 180°, so ABCD isn’t cyclic."}` });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_CY = [
  { t:"The opposite angles of a cyclic quadrilateral add to 180°.", a:0, y:"The two angles at the centre make a full turn, 360°. Each opposite angle is half of one of them, so together they are 180°.", tab:4, l:0 },
  { t:"The opposite angles of a cyclic quadrilateral are equal.", a:1, y:"They add to 180°, so they are equal only when both are 90°. A rectangle is one example.", tab:4, l:1 },
  { t:"A rectangle is a cyclic quadrilateral.", a:0, y:"Its opposite angles are 90° + 90° = 180°. The centre of the circle is where the diagonals cross.", l:0 },
  { t:"A parallelogram is a cyclic quadrilateral.", a:1, y:"Its opposite angles are equal. For them to add to 180° each must be 90°, so only a rectangle works.", l:2 },
  { t:"A quadrilateral with one corner at the centre and three on the circle is cyclic.", a:2, y:"All four corners must be on the circle. The centre isn’t.", l:0 },
  { t:"Two adjacent angles of a cyclic quadrilateral add to 180°.", a:1, y:"It is the opposite angles that must add to 180°. Adjacent angles do only when a pair of sides is parallel.", tab:4, l:2 },
  { t:"An exterior angle of a cyclic quadrilateral is equal to the interior angle at the opposite corner.", a:0, y:"Both of them make 180° with the angle beside the exterior angle.", tab:4, l:1 },
  { t:"A kite is a cyclic quadrilateral.", a:1, y:"Only when the two equal opposite angles are both right angles.", l:3 },
  { t:"An isosceles trapezium is a cyclic quadrilateral.", a:0, y:"Its base angles are equal in pairs, and the parallel sides make adjacent angles add to 180°. So the opposite angles add to 180° too.", l:3 },
  { t:"A quadrilateral with angles of 80°, 95°, 100° and 85°, in that order, is cyclic.", a:0, y:"80 + 100 = 180 and 95 + 85 = 180: both pairs of opposite angles add to 180°.", l:1 }
];
const yTrue = level => trueItem("cy-true", "fta", TRUE_CY, level);
/* ---------------- spot the mistake ---------------- */
const POOL_CY = { eq:"The opposite angles were made equal, but they add to 180°", adj:"The angle next door was used, not the opposite one", cen:"One corner is the centre, so the quadrilateral isn’t cyclic", ext:"The exterior angle was taken from 180°, but it equals the interior opposite angle", turn:"The angles were taken from 360° instead of 180°" };
function yMis(level){
  const kinds = level === "mild" ? ["eq", "adj", "cen", "ext"] : ["eq", "adj", "cen", "cen", "ext", "ok"], k = pick(kinds), o = { eng:"fta", right:k, pool:POOL_CY };
  if(k === "cen"){
    const q = Object.assign(F2.makeUse(2, "refl", {}), { find:"C" }), R = F2.derive(q), v = q.v;
    Object.assign(o, { mq:q, R, words:`O is the centre of the circle. A, B and C are on the circle and ∠AOB = ${v}°. Find x.`, lines:[`x = 180° − ${v}° = ${180 - v}°`, "(opposite angles of a cyclic quadrilateral)"], not:["turn"], why:"O is the centre, not a point on the circle, so AOBC isn’t a cyclic quadrilateral. x stands on the major arc AB: use the reflex angle at the centre." });
  } else if(k === "ext"){
    const q = Object.assign(F2.makeUse(4, "ext", {}), { find:"E" }), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, R = ownR({ tab:4, fig:Object.assign({}, f, { ang:{ E:f.ang.E, B:f.ang.B } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. CDE is a straight line. ∠ABC = ${V(a.B)}°.`, find:["E"] });
    Object.assign(o, { mq:q, R, words:R.words + " Find x.", lines:[`x = 180° − ${V(a.B)}° = ${V(180 - a.B)}°`, "(exterior angle of a cyclic quadrilateral)"], not:["cen", "eq"], why:"180° − ∠ABC gives ∠ADC, the angle inside. The exterior angle ∠ADE is equal to the interior angle at the opposite corner, ∠ABC." });
  } else {
    const q = F2.makeUse(4, "opp", {}), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, two = k === "adj" || k === "ok", R = ownR({ tab:4, fig:Object.assign({}, f, { ang:Object.assign({ A:f.ang.A, x:f.ang.x }, two ? { B:f.ang.B } : {}) }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. ∠BAD = ${V(a.A)}°${two ? ` and ∠ABC = ${V(a.B)}°` : ""}.`, find:["x"] });
    const L = { eq:`x = ∠BAD = ${V(a.A)}°`, adj:`x = 180° − ${V(a.B)}° = ${V(180 - a.B)}°`, ok:`x = 180° − ${V(a.A)}° = ${V(a.C)}°` }[k];
    Object.assign(o, { mq:q, R, words:R.words + " Find x.", lines:[L, "(opposite angles of a cyclic quadrilateral)"], not:["ext"], why:{ eq:"Opposite angles of a cyclic quadrilateral are supplementary: they add to 180°.", adj:"x is at C. The corner opposite C is A, not B.", ok:"" }[k] });
  }
  return misItem("cy-mis", o, level);
}
