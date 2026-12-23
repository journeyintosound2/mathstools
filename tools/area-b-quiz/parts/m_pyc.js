/* =====================================================================
   PYRAMIDS AND CONES (scope pyc) — Slant Heights (ENG.slh), tabs 2, 3
   and 5. One triangle; a square pyramid; its net; half of the perimeter
   times the slant height; the curved surface of a cone, closed and open;
   the sector it opens into; which working; tents, hats and roofs; spot
   the mistake; doubling; and back from an area to a length. Rectangular
   pyramids at Spicy only.
   At Sweet the slant height is given beside the perpendicular height, so
   the student has to choose; from Mild it has to be found first.
   ===================================================================== */
const pyQ = (level, o) => sQ(2, level, Object.assign({ set:{ s2:"sq", slg:level === "sweet" ? "l" : "h" } }, o || {}));
const coQ = (level, cl, o) => sQ(3, level, Object.assign({ set:{ s3:cl ? "cl" : "op", slg:level === "sweet" ? "l" : "h" } }, o || {}));
/* the solid with both of its heights on it, or only the one the question gives */
const bothV = { v:{ ln:{ h:1, l:1 } } };
const pPic = (q, o) => sPic(q, "solid", Object.assign({}, q.sl === "l" ? bothV : {}, o || {}));
/* the height comes first */
const preTri = q => preL(false, "l", "Click the <b>height of a triangle</b> on the pyramid.", `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height. It is inside the pyramid, so it isn’t the height of any triangle.", e:"That is the slant edge. It goes to a corner, so it isn’t at right angles to the bottom of the triangle." });
const preCone = q => preL(true, "l", `The curved surface is π × ${IT("r")} × ${IT("l")}. Click <b>${IT("l")}</b> on the cone.`, `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height, inside the cone. The curved surface is on the outside.", e:"That is the radius, r. The other length in the formula goes down the outside." });
/* ---------- the working, in words ---------- */
const lVal = (L, dp) => L.ex ? sN(L.v) : `√${SH.vq(L.sq)}`;
const lFind = (h, b, L, u) => `Slant height² = ${sN(h)}² + ${sN(b)}² = ${SH.vq(L.sq)}, so it is ${L.ex ? sN(L.v) : `√${SH.vq(L.sq)} ≈ ${SH.fx(L.v, 2)}`} ${u}. `;
function pWork(q, R, dp){
  const u2 = sU(R), u = R.u, w = sN(R.w), d = sN(R.d), a = lVal(R.l1), b = lVal(R.l2), V = x => R.sur ? SH.fx(x, dp || 1) : sN(x), eq = R.sur ? "≈" : "=";
  if(R.sq) return `${q.sl === "h" ? lFind(q.h, R.w / 2, R.l1, u) : ""}Base: ${w} × ${w} = ${sN(R.B)} ${u2}. Four triangles: 4 × ½ × ${w} × ${a} ${eq} ${V(R.lat)} ${u2}. Total ${eq} ${V(R.val)} ${u2}.`;
  return `Slant heights: √(${sN(q.h)}² + ${sN(R.d / 2)}²) = ${a} ${u} on the ${w} ${u} edges, and √(${sN(q.h)}² + ${sN(R.w / 2)}²) = ${b} ${u} on the ${d} ${u} edges. Area = ${w} × ${d} + 2 × ½ × ${w} × ${a} + 2 × ½ × ${d} × ${b} ${eq} ${V(R.val)} ${u2}.`;
}
function cWork(q, R, dp){
  const u2 = sU(R), r = sN(q.r), l = lVal(R.l), rt = q.giv === "d" ? `r = ${sN(2 * q.r)} ÷ 2 = ${r} ${R.u}. ` : "", V = SH.fx(R.val, dp || 1);
  const cur = `Curved surface: π × ${r} × ${l}${R.C ? ` = ${exT(R.C)} ${u2}` : ""}. `;
  return rt + (q.sl === "h" ? lFind(q.h, q.r, R.l, R.u) : "") + cur + (q.cl ? `Base: π × ${r}² = ${exT(R.B)} ${u2}. ` : "") + (R.V ? q.cl ? `Total: ${exT(R.C)} + ${exT(R.B)} = ${exT(R.V)} ${u2}.` : "" : `On the calculator: ≈ ${V} ${u2}.`);
}
/* the early-rounding nudge: a slant height rounded before the end */
const EARLY = "Very close: did you round the slant height before the end? Keep its square root in the calculator, and round only the answer.";
/* wrong areas that come from a known mistake */
function pSlips(q, R){
  const out = [], add = (x, msg) => { if(x > 0) out.push({ x, msg }); }, w = R.w, d = R.d, h = q.h, a = R.l1.v, b = R.l2.v, B = w * d;
  if(R.sq){
    add(B + 2 * w * h, `${sN(h)} ${R.u} is the perpendicular height, inside the pyramid. The height of a triangle is the slant height.`); add(R.lat, "That is the four triangles. Don’t forget the base."); add(B + 4 * w * a, "Each face is a triangle: half of base × height."); add(B + w * a / 2, "There are four triangles, not one."); add(w * a / 2, "That is one triangle. The pyramid has four, and a base."); add(4 * w * a, "Each face is a triangle: half of base × height. And don’t forget the base."); add(B, "That is only the base."); add(2 * w * h, "That uses the perpendicular height, and leaves out the base."); add(B * h / 3, "That is a volume. Add the areas of the faces."); add(B * h, "Add the areas of the faces: that multiplies three lengths."); add(B + w * a, "There are four triangles: count them on the pyramid."); const e = Math.hypot(a, w / 2); add(B + 2 * w * e, "That uses the slant edge. The height of a triangle goes down its middle."); const L = Math.hypot(h, w); add(B + 2 * w * L, "To find the slant height, use half of the side: the triangle inside only goes to the middle.");
  } else {
    const one = "The two pairs of triangles have different slant heights. Find both."; add(B + w * a + d * a, one); add(B + w * b + d * b, one); add(B + w * b + d * a, "The two slant heights are the other way round. For the triangles on one pair of edges, go across half of the other side."); add(B + (w + d) * h, "That uses the perpendicular height. Each triangle needs a slant height."); add(R.lat, "That is the four triangles. Don’t forget the base."); add(B + 2 * R.lat, "Each face is a triangle: half of base × height."); add(B + R.lat / 2, "There are two of each triangle."); add(B + w * Math.hypot(h, d) + d * Math.hypot(h, w), "To find each slant height, use half of a side: the triangle inside only goes to the middle.");
  }
  return out;
}
function cSlips(q, R){
  const out = [], P = PIN, r = q.r, h = q.h, l = R.l.v, B = P * r * r, C = P * r * l, add = (x, msg) => { if(x > 0) out.push({ x, msg }); }, b = q.cl ? 1 : 0;
  add(P * r * h + b * B, `${sN(h)} ${R.u} is the perpendicular height, inside the cone. The curved surface uses the slant height.`); add(2 * C + b * B, "2 × π × r × l would be the side of a can. A cone comes to a point, so it has half as much: π × r × l.");
  if(q.cl){ add(C, "That is only the curved surface. The cone is closed, so add the circle."); add(B, "That is only the circle."); add(C + 2 * P * r, "The area of a circle is π × r²."); add(C + 2 * B, "A cone has only one circle."); } else { add(C + B, "The cone is open, so there is no circle to add."); add(B, "That is a circle. The curved surface is π × r × l."); }
  if(q.giv === "d"){ add(4 * b * B + 2 * C, `${sN(2 * r)} ${R.u} is the diameter. The radius is ${sN(r)} ${R.u}.`); add(P * 2 * r * Math.hypot(h, 2 * r) + 4 * b * B, `${sN(2 * r)} ${R.u} is the diameter. Halve it first.`); }
  add(C / P + b * r * r, "Don’t forget the π."); add(P * r * r * h / 3, "That is a volume. Add the areas of the surfaces."); add(P * (r + l), "Multiply the radius and the slant height."); return out;
}
/* a surface area to find: exact, in terms of π, or as a decimal */
function SAQ(o, R, unitV){
  const val = unitV == null ? R.val : unitV, e = o.e !== undefined ? o.e : R.V || null;
  if(e) return AREA(Object.assign({ level:o.level, unit:sU(R), exact0:true }, o, { e }));
  const dp = R.sur ? dpFor(o.level, true) : null;
  return ONE(Object.assign({ unit:sU(R), pre:"Area =" }, o, { ans:val, dp, pk:o.pk || null, q:o.q + dpQ(dp), set:Object.assign({ ans:"both", dp:dp || 1 }, o.set || {}), why:() => NBQ(o.why(dp)) }));
}
const earlyN = f => l0 => [rd(l0, 1), rd(l0, 2), rd(l0, 0)].map(l => ({ x:f(l), msg:EARLY }));
/* ---------- one triangle of a square pyramid ---------- */
function pTri(level){
  const q = pyQ(level === "mild" ? pick(["sweet", "mild"]) : level, { set:{ s2:"sq", slg:level === "sweet" ? "l" : "h", num:level === "sweet" ? "whole" : pick(["whole", "dec"]) } }); if(!q) return null; const R = SH.derive(q), w = R.w, a = R.l1.v;
  return ONE(sModel(q, R, "<t1", "solid", Object.assign({ cat:"pc-tri", key:"tri", only:["solid", "tri", "sl", "net", "t1"], unit:sU(R), pre:"One triangle =", ans:w * a / 2, dp:null, q:`Find the area of <b>one triangle</b> of this square pyramid. Each side of its base is ${sN(w)} ${R.u}.`, pic:pPic(q),
    slips:[{ x:w * q.h / 2, msg:"That uses the perpendicular height, inside the pyramid. The height of a triangle is the slant height." }, { x:w * a, msg:"A triangle is half of base × height." }, { x:2 * w * a, msg:"That is all four triangles." }, { x:w * w, msg:"That is the base." }, { x:w * a / 4, msg:"Did you halve twice?" }, { x:w * Math.hypot(a, w / 2) / 2, msg:"That uses the slant edge. The height of a triangle goes down its middle." }],
    why:() => `${q.sl === "h" ? lFind(q.h, w / 2, R.l1, R.u) : ""}Half of base × height: ½ × ${sN(w)} × ${sN(a)} = ${sN(w * a / 2)} ${sU(R)}.` }, first(level) ? preTri(q) : {})));
}
/* ---------- the surface area of a square pyramid ---------- */
function pSA(level, num){
  const q = pyQ(level, { set:Object.assign({ s2:"sq", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q), w = R.w, a = R.l1.v, u2 = sU(R), P = first(level) ? preTri(q) : {};
  if(level === "sweet") return MULTI(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-sa", key:"sa", ans:[R.B, w * a / 2, R.val], labs:["Base =", "One triangle =", "Surface area ="], units:[u2, u2, u2], dp:null, q:"Find the area of the base, the area of one triangle, then the <b>surface area</b> of this square pyramid.", pic:pPic(q),
    slips:[[{ x:4 * w, msg:"That is the perimeter of the base." }, { x:2 * w, msg:"The base is a square: side × side." }], [{ x:w * q.h / 2, msg:"That uses the perpendicular height. The height of a triangle is the slant height." }, { x:w * a, msg:"A triangle is half of base × height." }], [{ x:R.B + w * a / 2, msg:"There are four triangles, not one." }].concat(pSlips(q, R))], why:() => pWork(q, R) }, P)));
  return SAQ(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-sa", key:"sa", level, pre:"Surface area =", q:"Find the surface area of this square pyramid.", pic:pPic(q), slips:pSlips(q, R), nudges:R.sur ? earlyN(l => R.B + 2 * w * l)(a) : [], why:dp => pWork(q, R, dp) }, P)), R);
}
/* ---------- from its net ---------- */
function pNet(level){
  const q = pyQ("sweet", { set:{ s2:"sq", slg:"l", num:level === "sweet" ? "whole" : "dec" } }); if(!q) return null; const R = SH.derive(q);
  return ONE(sModel(q, R, "<ans", "net", { cat:"pc-net", key:"net", only:["solid", "net", "base", "t1", "ans"], unit:sU(R), pre:"Surface area =", ans:R.val, dp:null, q:"This net folds up into a square pyramid. Find its surface area.", pic:sPic(q, "net", { H:300 }), slips:pSlips(q, R), why:() => pWork(q, R) }));
}
/* ---------- half of the perimeter times the slant height ---------- */
/* the slant height of a many-sided pyramid, and one side of its base, labelled clear of the solid */
const manyLab = (s, l, u0) => (sp, E0) => { const u = E0.G.u, L = sp.find(z => z.k === "Ll"), V = sp.find(z => z.k === "Vl"); if(!L || !V) return; const fa = sp.filter(z => z.t === "fa"), xs = []; fa.forEach(z => { const M = E0.qMat(z.q); z.pts.forEach(p => xs.push(z.x + (M[0][0] * p[0] + M[0][1] * p[1]) * z.s)); }); const X = Math.max(...xs), p = [L.x1 + (L.x2 - L.x1) * .4, L.y1 + (L.y2 - L.y1) * .4], y = p[1] - u * .6; sp.push({ t:"ln", k:"Vln", x1:p[0], y1:p[1], x2:X - u * .1, y2:y, c:E0.LC.l, sw:1.5, o:1, z:3 }); Object.assign(V, { x:X + u * .25, y:y + u * .32, a:"start", h:`${sN(l)} ${u0}`, cls:"mt", fs:u * 1.02 }); };
const NGON = { 5:"pentagon", 6:"hexagon", 8:"octagon" };
function pRow(level){
  const n = pick([5, 6, 8]), s = pick(level === "mild" ? [4, 5, 6, 8, 10] : [2.5, 3.5, 4.5, 6, 7.5]), l = pick([8, 9, 10, 12, 14, 15]), u = "cm", A = n * s * l / 2, k = pick(["area", "area", "per"]); if(l / s < 1.2 || l / s > 4.5) return null;
  const q0 = { tab:2, k:"sq", w:10, d:10, h:12, sl:"h", u }, pic = sPic(q0, "many", { live:{ n }, set:{ alt:true }, fix:manyLab(s, l, u), aria:`A pyramid with ${an1(NGON[n])} for a base` });
  if(k === "per" && level !== "mild"){ const P = n * s; return ONE({ cat:"pc-row", key:"row:p", unit:"cm²", pre:"Triangles =", ans:P * l / 2, dp:null, q:`The base of a right pyramid is a regular ${NGON[n]} with a perimeter of ${sN(P)} cm. Its slant height is ${l} cm. Find the total area of its ${wordN(n)} triangles.`, pic, slips:[{ x:P * l, msg:"Together the triangles fill only half of a rectangle: ½ × perimeter × slant height." }, { x:n * P * l / 2, msg:"The perimeter already goes past all of the triangles." }, { x:P * l / 2 / n, msg:"That is one triangle." }], why:() => `The triangles in a row: ½ × perimeter × slant height = ½ × ${sN(P)} × ${l} = ${sN(P * l / 2)} cm².` }); }
  return ONE({ cat:"pc-row", key:"row", unit:"cm²", pre:"Triangles =", ans:A, dp:null, q:`The base of this right pyramid is a regular ${NGON[n]}. Each side is ${sN(s)} cm long, and the slant height is ${l} cm. Find the total area of its ${wordN(n)} triangles.`, pic, slips:[{ x:2 * A, msg:"Each face is a triangle: half of base × height." }, { x:s * l / 2, msg:`That is one triangle. There are ${wordN(n)}.` }, { x:s * l * 2, msg:`Count the triangles: ${an1(NGON[n])} has ${wordN(n)} sides.` }], why:() => `One triangle: ½ × ${sN(s)} × ${l} = ${sN(s * l / 2)} cm². ${cap(wordN(n))} of them: ${n} × ${sN(s * l / 2)} = ${sN(A)} cm². (Or ½ × perimeter × slant height: ½ × ${sN(n * s)} × ${l}.)` });
}
/* ---------- the curved surface of a cone ---------- */
const pkC = (q, R) => R.V ? null : R.val / PIN;
function cCur(level, num){
  const q = coQ(level, false, { set:Object.assign({ s3:"op", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q);
  return SAQ(sModel(q, R, level === "sweet" ? "cur" : "<cur", "solid", Object.assign({ cat:"pc-cur", key:"cur", level, only:["solid", "rad", "tri", "sl", "open", "cur", "dec"], pre:"Curved surface =", q:"Find the area of the <b>curved surface</b> of this cone.", pic:pPic(q), slips:cSlips(q, R), nudges:R.sur ? earlyN(l => PIN * q.r * l)(R.l.v) : [], pk:pkC(q, R), why:dp => cWork(q, R, dp) }, first(level) ? preCone(q) : {})), R);
}
/* ---------- a closed cone ---------- */
function cSA(level, num){
  const q = coQ(level, true, { set:Object.assign({ s3:"cl", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q), u2 = sU(R), P = first(level) ? preCone(q) : {}, on = ["solid", "rad", "tri", "sl", "open", "cur", "ans", "dec"];
  if(level === "sweet"){ const e = [R.C, R.B, R.V]; return MULTI(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-cone", key:"cone", only:on, ans:e.map(exV), e, dp:1, set:{ ans:"both", dp:1 }, labs:["Curved surface =", "Circle =", "Surface area ="], units:[u2, u2, u2], q:"This cone is closed. Find the area of its curved surface, the area of its circle, then its <b>surface area</b>. Give each answer to 1 decimal place.", pic:pPic(q),
    slips:[[{ x:PIN * q.r * q.h, msg:"That uses the perpendicular height, inside the cone. Use the slant height." }, { x:2 * exV(R.C), msg:"That would be the side of a can. A cone has half as much: π × r × l." }], [{ x:2 * PIN * q.r, msg:"The area of a circle is π × r²." }], cSlips(q, R)], why:() => cWork(q, R) + ` On the calculator, ${e.map(x => `${exT(x)} ≈ ${SH.fx(exV(x), 1)}`).join(", ")}.` }, P))); }
  return SAQ(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-cone", key:"cone", level, only:on, pre:"Surface area =", q:"Find the surface area of this <b>closed</b> cone.", pic:pPic(q), slips:cSlips(q, R), nudges:R.sur ? earlyN(l => PIN * q.r * l + PIN * q.r * q.r)(R.l.v) : [], pk:pkC(q, R), why:dp => cWork(q, R, dp) }, P)), R);
}
/* ---------- the sector a cone opens into ---------- */
const SECT = [[3, 4, 5], [6, 8, 10], [4.5, 6, 7.5], [9, 12, 15], [12, 9, 15], [12, 16, 20], [8, 6, 10], [4, 3, 5]];            /* r, h, l with a whole number of degrees */
function secQ(cl){ const [r, h] = pick(SECT), q = { tab:3, r, h, sl:"l", giv:"r", cl:!!cl, u:"cm" }; return SH.okQ(q).ok ? q : null; }
function cSec(level, k0){
  const k = k0 || pick(level === "sweet" ? ["rad"] : level === "mild" ? ["rad", "arc"] : level === "medium" ? ["ang", "arc"] : ["back", "backh"]), n = sN, on = ["solid", "open", "arc", "frac"];
  if(k === "back" || k === "backh"){
    const [r, l, th] = pick([[3, 12, 90], [5, 20, 90], [4, 12, 120], [6, 18, 120], [6, 12, 180], [5, 10, 180], [9, 12, 270], [6, 8, 270], [4, 6, 240], [8, 12, 240], [6, 10, 216], [9, 15, 216], [12, 15, 288], [8, 10, 288]]), h = Math.sqrt(l * l - r * r), ex = SH.dpOf(rd(h, 8)) <= 2 && Math.abs(rd(h, 2) - h) < 1e-9;
    const t = `A sector of a circle has a radius of ${l} cm and an angle of ${th}°. It is rolled up into a cone, with no overlap.`, wr = `The curved edge of the sector is ${th}/360 × 2 × π × ${l} = ${n(2 * r)}π cm long. It goes once around the base, so 2 × π × r = ${n(2 * r)}π and r = ${n(r)} cm.`;
    if(k === "back") return ONE({ cat:"pc-sec", key:"sec:back", unit:"cm", pre:"Radius =", ans:r, dp:null, q:`${t} What is the radius of the cone’s base?`, slips:[{ x:l, msg:"That is the radius of the sector. In the cone it is the slant height." }, { x:2 * r, msg:"That is the diameter of the base." }, { x:2 * PIN * r, msg:"That is the length of the curved edge. It goes once around the base." }, { x:l - r, msg:"That is the part of the circle that is missing." }], why:() => wr });
    return ONE({ cat:"pc-sec", key:"sec:backh", unit:"cm", pre:"Height =", ans:h, dp:ex ? null : 1, q:`${t} How high is the cone?${ex ? "" : dpQ(1)}`, slips:[{ x:l, msg:"That is the slant height. The perpendicular height is shorter." }, { x:r, msg:"That is the radius of the base. Now use Pythagoras’ theorem." }, { x:Math.hypot(l, r), msg:"The slant height is the longest side, so take away." }, { x:Math.sqrt(Math.max(0, l * l - 4 * r * r)), msg:`${n(2 * r)} cm is the diameter of the base. Use the radius.` }], why:() => `${wr} The slant height is ${l} cm, so height² = ${l}² − ${n(r)}² = ${n(l * l - r * r)}, and the height is ${ex ? n(h) : `√${n(l * l - r * r)} ≈ ${SH.fx(h, 1)}`} cm.` });
  }
  const q = secQ(level === "medium" && k === "arc"); if(!q) return null; if(level !== "sweet" && k !== "rad") q.giv = pick(["r", "d"]); const R = SH.derive(q), r = q.r, l = R.l.v, both = `This cone is cut in a straight line from its edge to its point, then opened out flat. It makes a <b>sector</b>.`;
  if(k === "rad") return ONE(sModel(q, R, "solid", "solid", { cat:"pc-sec", key:"sec:rad", only:on, unit:"cm", pre:"Radius =", ans:l, dp:null, q:`${both} What is the radius of the sector?`, pic:pPic(q), slips:[{ x:r, msg:"That is the radius of the cone’s base. The sector’s radius is a line from its point to its edge." }, { x:q.h, msg:"That is the perpendicular height, inside the cone." }, { x:2 * r, msg:"That is the diameter of the cone’s base." }], why:() => `Nothing stretches, so every line from the point to the edge is still ${n(l)} cm long. The radius of the sector is the slant height.` }));
  if(k === "arc") return AREA(sModel(q, R, "open", "solid", { cat:"pc-sec", key:"sec:arc", level, only:q.giv === "d" ? ["solid", "rad", "open", "arc", "frac"] : on, unit:"cm", e:EXq(0, 2 * r), pre:"Curved edge =", q:`${both} How long is the curved edge of the sector?`, pic:pPic(q), slips:[{ x:2 * PIN * l, msg:"That is the whole circle with the slant height for a radius. The curved edge only went once around the base of the cone." }, { x:PIN * r, msg:"The distance around a circle is 2 × π × r." }, { x:PIN * r * r, msg:"That is an area. The curved edge is a length." }, { x:PIN * r * l, msg:"That is the area of the sector." }, { x:4 * PIN * r, msg:"That uses the diameter." }], why:() => `The curved edge went once around the base: 2 × π × ${n(r)} = ${n(2 * r)}π cm.`, exact0:true }));
  const th = 360 * r / l; if(Math.abs(th - Math.round(th)) > 1e-6) return null;
  return ONE(sModel(q, R, "arc", "solid", { cat:"pc-sec", key:"sec:ang", only:q.giv === "d" ? ["solid", "rad", "open", "arc", "frac"] : on, unit:"°", pre:"Angle =", ans:th, dp:null, q:`${both} What is the angle of the sector?`, pic:pPic(q), slips:[{ x:180 * r / l, msg:"A full turn is 360°." }, { x:360 - th, msg:"That is the part of the circle that is missing." }, { x:360 * q.h / l, msg:"Use the radius of the base, not the perpendicular height." }, { x:720 * r / l, msg:"That uses the diameter. Halve it first." }, { x:360 * r / q.h, msg:"The radius of the sector is the slant height." }], why:() => `The sector is ${n(r)}/${n(l)} of a whole circle: the radius divided by the slant height. ${n(r)} ÷ ${n(l)} × 360° = ${n(th)}°.` }));
}
/* ---------- which working? ---------- */
function pWhich(level){
  const k = pick(level === "sweet" ? ["sq"] : level === "mild" ? ["op", "sq", "cl"] : ["cl", "op", "sq"]), n = sN;
  if(k === "sq"){ const q = pyQ("sweet"); if(!q) return null; const R = SH.derive(q), w = n(R.w), a = n(R.l1.v), h = n(q.h);
    return MC(sModel(q, R, "net", "solid", { cat:"pc-which", key:"which:sq", calc:true, two:true, q:"Which working gives the surface area of this square pyramid?", pic:pPic(q), opts:[`${w}² + 4 × ½ × ${w} × ${a}`, `${w}² + 4 × ½ × ${w} × ${h}`, `${w}² + 4 × ${w} × ${a}`, `4 × ½ × ${w} × ${a}`], whys:[null, `${h} ${R.u} is the perpendicular height. The triangles use the slant height.`, "Each face is a triangle: half of base × height.", "That leaves out the base."], why:() => pWork(q, R) })); }
  const q = coQ("sweet", k === "cl"); if(!q) return null; const R = SH.derive(q), r = n(q.r), l = n(R.l.v), h = n(q.h);
  return k === "cl" ? MC(sModel(q, R, "open", "solid", { cat:"pc-which", key:"which:cl", calc:true, two:true, only:["solid", "open", "cur", "ans"], q:"Which working gives the surface area of this <b>closed</b> cone?", pic:pPic(q), opts:[`π × ${r} × ${l} + π × ${r}²`, `π × ${r} × ${h} + π × ${r}²`, `2 × π × ${r} × ${l} + π × ${r}²`, `π × ${r} × ${l}`], whys:[null, `${h} ${R.u} is the perpendicular height. The curved surface uses the slant height.`, "2 × π × r × l would be the side of a can.", "The cone is closed, so it has a circle as well."], why:() => cWork(q, R) }))
    : MC(sModel(q, R, "open", "solid", { cat:"pc-which", key:"which:op", calc:true, two:true, only:["solid", "open", "cur"], q:"Which working gives the area of the <b>curved surface</b> of this cone?", pic:pPic(q), opts:[`π × ${r} × ${l}`, `π × ${r} × ${h}`, `2 × π × ${r} × ${l}`, `π × ${r}² × ${l}`], whys:[null, `${h} ${R.u} is the perpendicular height, inside the cone.`, "That would be the side of a can. A cone has half as much.", "That multiplies three lengths, so it is a volume."], why:() => cWork(q, R) }));
}
/* ---------- in context: a tent, a hat, a roof ---------- */
function sCtx(c, level, o){
  o = o || {}; const C = SH.CTX[c], g = C.gv ? o.sl || (level === "sweet" ? "l" : "h") : "h";
  for(let t = 0; t < 300; t++){ const q = Object.assign({ tab:5, c, u:C.u, giv:o.giv || sGiv(level), sl:g }, C.mk()); if(o.noRate) delete q.rate; q.ord = C.sf(q).map((x, i) => i); if(!SH.okQ(q).ok || (o.ok && !o.ok(q))) continue; return q; }
  return null;
}
const sayD = (q, R) => q.giv === "d" ? `a diameter of ${sN(2 * R.r)} ${R.u}` : `a radius of ${sN(R.r)} ${R.u}`;
const saySl = (q, R, th) => q.sl === "l" ? th === "it" ? `its slant height is ${sN(R.l.v)} ${R.u}` : `the slant height of ${th} is ${sN(R.l.v)} ${R.u}` : `${th} is ${sN(q.h)} ${R.u} high`;
const CTQ = {
  tent:(q, R) => `A tent is a square pyramid. Each side of its floor is ${sN(q.b)} m long, and ${saySl(q, R, "the tent")}. The four sides are canvas, and the floor is a separate sheet. How much canvas is in the tent?`,
  hat:(q, R) => `A party hat is a cone with ${sayD(q, R)}, and ${saySl(q, R, "it")}. It is made from one piece of card, with no overlap. How much card is in the hat?`,
  roof:(q, R) => `The roof of a hut is a rectangular pyramid. Its base is ${sN(q.w)} m by ${sN(q.d)} m, and its top is ${sN(q.h)} m above the middle of the base. It is covered with tiles. What area is tiled?`,
  silo:(q, R) => `A grain silo is a cylinder with a cone on top. The wall is ${sN(q.H)} m high with ${sayD(q, R)}, and ${saySl(q, R, "the cone")}. It stands on a concrete slab, and the outside is painted. What area is painted?`,
  dome:(q, R) => `A greenhouse is half of a sphere, with ${sayD(q, R)}. It is made of glass and stands on the ground. How much glass is in it?`,
  gas:(q, R) => `A gas tank is a cylinder with half of a sphere on each end. The cylinder is ${sN(q.H)} m long with ${sayD(q, R)}. The outside is painted. What area is painted?`,
  buoy:(q, R) => `A buoy is a cone on top of half of a sphere. They both have ${sayD(q, R)}, and ${saySl(q, R, "the cone")}. The outside is painted. What area is painted?`,
  gem:(q, R) => `A glass bead is two square pyramids joined at their bases. Each side of the square is ${sN(q.b)} mm long, and ${saySl(q, R, "each pyramid")}. The whole outside is polished. What area is polished?`,
  post:(q, R) => `A wooden trophy base is a square prism with a square pyramid on top. The prism is ${sN(q.b)} cm by ${sN(q.b)} cm and ${sN(q.H)} cm high, and ${saySl(q, R, "the pyramid")}. All of the outside is varnished, even the bottom. What area is varnished?`
};
/* its working: a line for each surface that counts */
function xWork(q, R, dp){
  const u2 = sU(R), n = sN, rt = q.giv === "d" && R.r != null ? `r = ${n(2 * R.r)} ÷ 2 = ${n(R.r)} ${R.u}. ` : "", L = q.sl === "h" && R.TT ? R.TT.length > 1 ? `Slant heights: √(${n(q.h)}² + ${n(R.d / 2)}²) = ${lVal(R.l1)} ${R.u} and √(${n(q.h)}² + ${n(R.w / 2)}²) = ${lVal(R.l2)} ${R.u}. ` : lFind(q.h, R.r != null ? R.r : R.w / 2, R.l, R.u) : "";
  return `${rt}${L}${R.on.map(s => `${s.nm}: ${s.t} = ${exT(s.a)}`).join(". ")}${R.on.length > 1 ? `. Total: ${exT(R.V)} ${u2}.` : ` ${u2}.`}`;
}
function xSlips(q, R){
  const out = [], add = (e, msg) => { if(exV(e) > 1e-9) out.push({ e, msg }); }, A = (p, s, k) => EXq(p.a + (k || 1) * s.a, p.b + (k || 1) * s.b), r = R.r, V0 = R.V, on = R.on;
  R.sf.filter(s => !s.on).forEach(s => { add(A(V0, s.a), s.id === "join" ? s.f === "circ2" ? "The two circles where the pieces join are inside, so they don’t count." : `${s.nm} is inside, so it doesn’t count.` : `${s.nm} doesn’t count here.`); if(s.id === "join" && s.f !== "circ2") add(A(V0, s.a, 2), `${s.nm} is inside, so it doesn’t count.`); });
  const off = R.sf.filter(s => !s.on); if(off.length > 1) add(off.reduce((e, s) => A(e, s.a), V0), "Some of those surfaces don’t count: one is inside, and one is on the slab.");
  if(on.length > 1) on.forEach(s => { add(s.a, `That is only one part: ${lc(s.nm)}.`); add(A(V0, s.a, -1), `Don’t forget ${lc(s.nm)}.`); });
  const c = on.find(s => s.f === "cone"), t = on.find(s => s.f === "tri4" || s.f === "tri8");
  if(c && q.h != null){ add(A(A(V0, c.a, -1), EXq(0, r * q.h)), `${sN(q.h)} ${R.u} is the perpendicular height. The cone’s curved surface uses its slant height.`); add(A(V0, c.a), "2 × π × r × l would be the side of a can. A cone is π × r × l."); }
  if(t){ add(A(A(V0, t.a, -1), EXq(t.f === "tri8" ? 4 * q.b * q.h : 2 * q.b * q.h, 0)), `${sN(q.h)} ${R.u} is the perpendicular height. The triangles use the slant height.`); add(A(V0, t.a), "Each face is a triangle: half of base × height."); if(t.f === "tri8") add(EXq(t.a.a / 2, 0), "That is one pyramid. There are two."); else add(A(V0, t.a, -.75), "There are four triangles, not one."); }
  const w = on.find(s => s.f === "cyl"); if(w) add(A(V0, w.a, -.5), "The side of the cylinder is 2 × π × r × h.");
  const b = on.find(s => s.f === "ball"), hf = on.find(s => s.f === "half"); if(b){ add(A(V0, b.a, -.5), "Two half spheres make one whole sphere: 4 × π × r²."); add(A(V0, b.a), "Two half spheres make one whole sphere, not two."); } if(hf){ add(A(V0, hf.a), "Half of a sphere is 2 × π × r²."); add(A(V0, hf.a, -.5), "Half of a sphere is 2 × π × r², not π × r²."); }
  if(q.giv === "d" && r){ const E = on.reduce((e, s) => A(e, s.a, { cone:2, cyl:2, half:4, ball:4, circ:4 }[s.f] || 1), EXq(0, 0)); add(E, `${sN(2 * r)} ${R.u} is the diameter. The radius is ${sN(r)} ${R.u}.`); }
  if(R.C.rect){ const a = R.l1.v, d = R.l2.v; add(EXq((q.w + q.d) * a, 0), "The two pairs of triangles have different slant heights. Find both."); add(EXq((q.w + q.d) * d, 0), "The two pairs of triangles have different slant heights. Find both."); add(EXq(q.w * d + q.d * a, 0), "The two slant heights are the other way round. For the triangles on one pair of edges, go across half of the other side."); add(EXq((q.w + q.d) * q.h, 0), "That uses the perpendicular height. Each triangle needs a slant height."); }
  return out;
}
const preX = q => { const co = SH.CTX[q.c].rect || q.b != null ? false : true, D = { tent:"the height of one of the canvas triangles", hat:"the length you need for the area of the card", silo:"the length you need for the curved surface of the cone", buoy:"the length you need for the curved surface of the cone", gem:"the height of one of the triangles", post:"the height of one of the triangles" }[q.c]; return preL(co, "l", `Click <b>${D}</b>.`, `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height, inside. The area is on the outside." }); };
const xPic = (q, o) => sPic(q, "solid", Object.assign({ H:270 }, q.sl === "l" && q.h != null ? bothV : {}, o || {}));
/* an area in context: which surfaces, which height, then add */
function xSA(cat, level, c, o){
  o = o || {}; const q = o.q || sCtx(c, level, { noRate:true, sl:o.sl }); if(!q) return null; const R = SH.derive(q), many = R.on.length > 1, preOn = first(level) && R.l && !R.C.rect && o.pre !== false;
  return SAQ(sModel(q, R, many ? "<ans" : "<a0", "solid", Object.assign({ cat, key:"x:" + c, level, pre:"Area =", q:(o.text || CTQ[c])(q, R), pic:xPic(q), slips:xSlips(q, R), why:dp => xWork(q, R, dp) }, preOn ? preX(q) : {})), R);
}
function pCtx(level, c0){
  const c = c0 || pick(level === "sweet" ? ["tent", "hat"] : level === "mild" ? ["tent", "hat"] : level === "medium" ? ["hat", "tent"] : ["roof", "hat"]);
  if((level === "medium" || level === "spicy") && Math.random() < .5) return pCost(level, c);
  return xSA("pc-ctx", level, c);
}
/* what it costs */
function pCost(level, c){
  const q = sCtx(c, level, { noRate:true }); if(!q || c === "hat") return xSA("pc-ctx", level, c); const R = SH.derive(q), p = c === "tent" ? pick([12.5, 14, 16.5, 18]) : pick([35, 42, 48.5, 55]), A = R.val, sl = xSlips(q, R), m = SH.money;
  return ONE(sModel(q, R, R.on.length > 1 ? "<ans" : "<a0", "solid", { cat:"pc-ctx", key:"cost:" + c, money:true, pre:"Cost =", post:"", ans:A * p, dp:2, q:CTQ[c](q, R).replace(/ (How much canvas is in the tent|What area is tiled)\?$/, "") + ` ${c === "tent" ? "Canvas" : "Tiling"} costs ${m(p)} a square metre. What does ${c === "tent" ? "the canvas" : "the tiling"} cost?`, pic:xPic(q), slips:sl.map(x => ({ x:exV(x.e) * p, msg:x.msg })).concat([{ x:A, msg:"That is the area. Now find what it costs." }]), why:() => `${xWork(q, R)} Cost: ${sN(rd(A, 4))} × ${m(p)} = ${m(rd(A * p, 2))}.` }));
}
/* ---------- a rectangular pyramid (Spicy only) ---------- */
function pRect(level){
  const q = reQ(); if(!q) return null; const R = SH.derive(q), e1 = [rd(R.l1.v, 1), rd(R.l2.v, 1)];
  return SAQ(sModel(q, R, "<ans", "solid", { cat:"pc-rect", key:"rect", level, pre:"Surface area =", q:"Find the surface area of this rectangular pyramid. Its two slant heights are different.", pic:pPic(q), slips:pSlips(q, R), nudges:R.sur ? [{ x:R.B + R.w * e1[0] + R.d * e1[1], msg:EARLY.replace("the slant height", "a slant height").replace("its square root", "the square roots") }] : [], why:dp => pWork(q, R, dp) }), R);
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(NAMESP), n = sN, k = pick(level === "sweet" ? ["perp", "half"] : level === "mild" ? ["perp", "can", "half", "cperp"] : level === "medium" ? ["can", "cperp", "open", "sqroot"] : ["same", "open", "cdia", "same"]);
  if(k === "same"){ const q = sQ(2, "spicy", { set:{ s2:"re", slg:"h", num:"whole" } }); if(!q) return null; const R = SH.derive(q), w = n(R.w), d = n(R.d), a = n(R.l1.v);
    return MC(sModel(q, R, "solid", "solid", { cat:"pc-mis", key:"m:same", two:true, q:`For the four triangles of this rectangular pyramid, ${who} finds one slant height, ${a} ${R.u}, then writes ½ × ${n(R.P)} × ${a}. What went wrong?`, pic:pPic(q), opts:["The other two triangles have a different slant height", "Nothing: that is right", "The perimeter should not be halved", "It should use the perpendicular height"], why:() => pWork(q, R) })); }
  if(k === "perp" || k === "half"){ const q = pyQ("sweet"); if(!q) return null; const R = SH.derive(q), w = n(R.w), a = n(R.l1.v), h = n(q.h);
    return MC(sModel(q, R, "net", "solid", { cat:"pc-mis", key:"m:" + k, two:true, q:k === "perp" ? `For each triangle of this pyramid, ${who} writes ½ × ${w} × ${h}. What went wrong?` : `For the four triangles of this pyramid, ${who} writes 4 × ${w} × ${a}. What went wrong?`, pic:pPic(q), opts:k === "perp" ? [`${h} ${R.u} is inside the pyramid: use the slant height`, "Nothing: that is right", "It should not be halved", `It should use half of ${w} ${R.u}`] : ["Each triangle is half of base × height", "Nothing: that is right", "There are only three triangles", `It should use ${h} ${R.u} instead of ${a} ${R.u}`], why:() => pWork(q, R) })); }
  if(k === "sqroot"){ const q = pyQ("medium", { set:{ s2:"sq", slg:"h", num:"any" } }); if(!q) return null; const R = SH.derive(q), w = n(R.w), l0 = SH.fx(R.l1.v, 0), bad = R.B + 2 * R.w * rd(R.l1.v, 0); if(Math.abs(rd(R.l1.v, 0) - R.l1.v) < .12) return null;
    return MC(sModel(q, R, "sl", "solid", { cat:"pc-mis", key:"m:round", two:true, q:`The slant height of this pyramid is √${SH.vq(R.l1.sq)} ${R.u}. ${who} rounds it to ${l0} ${R.u}, then finds a surface area of ${n(rd(bad, 1))} ${sU(R)}. The answer is really ${SH.fx(R.val, 1)} ${sU(R)}. What went wrong?`, pic:pPic(q), opts:["The slant height was rounded too early", "The base was left out", "It used the perpendicular height", "The triangles were not halved"], why:() => `Keep the square root in the calculator, and round only the answer. ${pWork(q, R)}` })); }
  const q = coQ("sweet", k === "cdia", { set:{ s3:k === "cdia" ? "cl" : "op", slg:"l", giv:k === "cdia" ? "d" : "r" } }); if(!q) return null; const R = SH.derive(q), r = n(q.r), l = n(R.l.v), h = n(q.h), M = (t, opts, on) => MC(sModel(q, R, "open", "solid", { cat:"pc-mis", key:"m:" + k, two:true, only:on || ["solid", "rad", "open", "cur", "ans"], q:t + " What went wrong?", pic:pPic(q), opts, why:() => cWork(q, R) }));
  if(k === "can") return M(`For the curved surface of this cone, ${who} writes 2 × π × ${r} × ${l}.`, ["That is the side of a can: a cone has half as much", "Nothing: that is right", `It should use ${h} ${R.u} instead of ${l} ${R.u}`, "The radius should be squared"]);
  if(k === "cperp") return M(`For the curved surface of this cone, ${who} writes π × ${r} × ${h}.`, [`${h} ${R.u} is inside the cone: use the slant height`, "Nothing: that is right", "It should be 2 × π", "The radius should be squared"]);
  if(k === "open") return M(`An ice-cream cone is open at the top. For the area of the wafer, ${who} writes π × ${r} × ${l} + π × ${r}².`, ["The top is open, so there is no circle to add", "Nothing: that is right", `It should use ${h} ${R.u} instead of ${l} ${R.u}`, "It should be 2 × π × " + r + " × " + l]);
  return M(`For this closed cone, ${who} writes π × ${n(2 * q.r)} × ${l} + π × ${n(2 * q.r)}².`, [`${n(2 * q.r)} ${R.u} is the diameter: halve it first`, "Nothing: that is right", "A cone has two circles", "The curved surface should be doubled"]);
}
/* ---------- what doubling does ---------- */
function pDbl(level){
  const k = pick(level === "medium" ? ["l", "all", "r"] : ["all", "both", "l"]), A = 10 * rnd(3, 12), T = {
    l:{ q:`Two cones have the same radius. The slant height of one is twice as long as the other’s. The curved surface of the smaller one is ${A} cm². What is the curved surface of the other one?`, a:2 * A, s:[[4 * A, "Only one of the two lengths is doubled."], [A, "π × r × l has the slant height in it, so the area changes."]], w:`π × r × l has one slant height in it. Twice as long makes twice the area: 2 × ${A} = ${2 * A} cm².` },
    r:{ q:`Two cones have the same slant height. The radius of one is 3 times as long as the other’s. The curved surface of the smaller one is ${A} cm². What is the curved surface of the other one?`, a:3 * A, s:[[9 * A, "In π × r × l the radius isn’t squared, so the area is only 3 times as big."], [A, "π × r × l has the radius in it, so the area changes."]], w:`π × r × l has the radius in it once. 3 times as long makes 3 times the area: 3 × ${A} = ${3 * A} cm².` },
    all:{ q:`Every length of a square pyramid is doubled. Its surface area was ${A} cm². What is it now?`, a:4 * A, s:[[2 * A, "Every area has two lengths in it, and both are doubled."], [8 * A, "That is for a volume. An area has two lengths in it."]], w:`Every area has two lengths in it, and both are doubled: 2 × 2 = 4 times as big. 4 × ${A} = ${4 * A} cm².` },
    both:{ q:`Every length of a closed cone is made 3 times as long. Its surface area was ${A} cm². What is it now?`, a:9 * A, s:[[3 * A, "Every area has two lengths in it, and both are 3 times as long."], [6 * A, "3 × 3 is 9, not 6."], [27 * A, "That is for a volume. An area has two lengths in it."]], w:`Every area has two lengths in it, and both are 3 times as long: 3 × 3 = 9 times as big. 9 × ${A} = ${9 * A} cm².` } }[k];
  return ONE({ cat:"pc-dbl", key:"dbl" + k, unit:"cm²", pre:"Area =", ans:T.a, dp:null, q:T.q, slips:T.s.map(([x, msg]) => ({ x, msg })), why:() => T.w });
}
/* ---------- back from an area to a length ---------- */
function pBack(level){
  const n = sN, k = pick(level === "medium" ? ["cl", "cr", "pl"] : ["pl2", "ch", "cd", "tri"]);
  if(k === "pl" || k === "pl2" || k === "tri"){
    const [a, h, l] = pick([[5, 12, 13], [6, 8, 10], [3, 4, 5], [8, 15, 17], [9, 12, 15], [8, 6, 10], [12, 9, 15], [7, 24, 25]]), w = 2 * a, S = w * w + 2 * w * l, u = pick(["cm", "cm", "m"]);
    if(k === "pl") return ONE({ cat:"pc-back", key:"b:pl", unit:u, pre:"Slant height =", ans:l, dp:null, q:`The surface area of a square pyramid is ${n(S)} ${u}². Each side of its base is ${w} ${u}. What is its slant height?`, slips:[{ x:(S - w * w) / w, msg:"Each face is a triangle, half of base × height, so double it." }, { x:(S - w * w) / 4 / w, msg:"Each triangle is half of base × height: double it before you divide." }, { x:S / (2 * w), msg:"Take away the base first." }, { x:h, msg:"That is the perpendicular height." }, { x:(S - w * w) / 4, msg:"That is the area of one triangle." }], why:() => `Take away the base: ${n(S)} − ${w}² = ${n(S - w * w)} ${u}². Each triangle is ${n(S - w * w)} ÷ 4 = ${n(w * l / 2)} ${u}², and ½ × ${w} × l = ${n(w * l / 2)}, so l = ${l} ${u}.` });
    if(k === "pl2") return ONE({ cat:"pc-back", key:"b:pl2", unit:u, pre:"Perpendicular height =", ans:h, dp:null, q:`The surface area of a square pyramid is ${n(S)} ${u}². Each side of its base is ${w} ${u}. What is its <b>perpendicular height</b>?`, slips:[{ x:l, msg:"That is the slant height. Now use the right triangle inside." }, { x:Math.hypot(l, a), msg:"The slant height is the longest side, so take away." }, { x:Math.sqrt(Math.abs(l * l - w * w)), msg:`Inside, use half of ${w} ${u}.` }], why:() => `Take away the base: ${n(S)} − ${w}² = ${n(S - w * w)} ${u}², so each triangle is ${n(w * l / 2)} ${u}² and the slant height is ${l} ${u}. Then ${l}² − ${a}² = ${n(h * h)}, so the perpendicular height is ${h} ${u}.` });
    return ONE({ cat:"pc-back", key:"b:tri", unit:u, pre:"Side =", ans:w, dp:null, q:`The four triangles of a square pyramid have a total area of ${n(2 * w * l)} ${u}². Its slant height is ${l} ${u}. How long is each side of its base?`, slips:[{ x:w / 2, msg:"Each triangle is half of base × height, so double before you divide." }, { x:2 * w, msg:"Share the area between four triangles first." }, { x:4 * w, msg:"That is the perimeter of the base." }], why:() => `One triangle: ${n(2 * w * l)} ÷ 4 = ${n(w * l / 2)} ${u}². Then ½ × side × ${l} = ${n(w * l / 2)}, so the side is 2 × ${n(w * l / 2)} ÷ ${l} = ${w} ${u}.` });
  }
  const [r, h, l] = pick([[5, 12, 13], [6, 8, 10], [3, 4, 5], [8, 15, 17], [9, 12, 15], [8, 6, 10], [4, 3, 5], [7, 24, 25]]), dec = level === "medium" && Math.random() < .4;
  if(k === "cl"){ const l1 = dec ? pick([8, 9, 11, 14]) : l, C = PIN * r * l1; return ONE({ cat:"pc-back", key:"b:cl", unit:"cm", pre:"Slant height =", ans:l1, dp:dec ? 1 : null, q:dec ? `The curved surface of a cone has an area of ${SH.fx(C, 1)} cm². Its radius is ${r} cm. What is its slant height? Give your answer to 1 decimal place.` : `The curved surface of a cone has an area of ${n(r * l1)}π cm². Its radius is ${r} cm. What is its slant height?`, slips:[{ x:C / r, msg:"Divide by π as well." }, { x:l1 / 2, msg:"The curved surface is π × r × l, with no 2." }, { x:l1 / r, msg:"The radius isn’t squared in π × r × l." }, { x:r * l1, msg:"Now divide by the radius." }], why:() => `π × ${r} × l = ${dec ? SH.fx(C, 1) : `${n(r * l1)}π`}, so l = ${dec ? `${SH.fx(C, 1)} ÷ (π × ${r})` : `${n(r * l1)} ÷ ${r}`} ${dec ? "≈" : "="} ${n(l1)} cm.` }); }
  if(k === "cr") return ONE({ cat:"pc-back", key:"b:cr", unit:"cm", pre:"Radius =", ans:r, dp:null, q:`A party hat is a cone made from ${n(r * l)}π cm² of card, with no overlap. Its slant height is ${l} cm. What is its radius?`, slips:[{ x:2 * r, msg:"That is the diameter." }, { x:r / 2, msg:"The curved surface is π × r × l, with no 2." }, { x:r * PIN, msg:"The π is on both sides, so it cancels." }], why:() => `π × r × ${l} = ${n(r * l)}π, so r = ${n(r * l)} ÷ ${l} = ${r} cm.` });
  if(k === "ch") return ONE({ cat:"pc-back", key:"b:ch", unit:"cm", pre:"Perpendicular height =", ans:h, dp:null, q:`The surface area of a closed cone is ${n(r * l + r * r)}π cm². Its radius is ${r} cm. What is its <b>perpendicular height</b>?`, slips:[{ x:l, msg:"That is the slant height. Now use the right triangle inside." }, { x:(r * l + r * r) / r, msg:"Take away the circle first." }, { x:Math.hypot(l, r), msg:"The slant height is the longest side, so take away." }], why:() => `Take away the circle: ${n(r * l + r * r)}π − ${r * r}π = ${n(r * l)}π, so the slant height is ${n(r * l)} ÷ ${r} = ${l} cm. Then ${l}² − ${r}² = ${n(h * h)}, so the perpendicular height is ${h} cm.` });
  const C2 = PIN * r * l; return ONE({ cat:"pc-back", key:"b:cd", unit:"cm", pre:"Diameter =", ans:2 * r, dp:null, q:`The curved surface of a cone has an area of ${n(r * l)}π cm², and its slant height is ${l} cm. What is the <b>diameter</b> of its base?`, slips:[{ x:r, msg:"That is the radius. The diameter is twice as long." }, { x:4 * r, msg:"Did you double twice?" }], why:() => `π × r × ${l} = ${n(r * l)}π, so r = ${n(r * l)} ÷ ${l} = ${r} cm. The diameter is 2 × ${r} = ${2 * r} cm.` });
}
