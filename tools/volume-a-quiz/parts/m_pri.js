/* =====================================================================
   PRISMS, CYLINDERS AND SECTORS (scope pri) — Layer by Layer (ENG.lbl).
   One layer, then the height; the area of the uniform face, then the
   length; click the uniform face and slice it; cut the face your own way;
   cylinders, half and quarter cylinders, sectors; same base, same height;
   what doubling does; spot the mistake; and back from a volume to a
   length, a radius or an angle (the tool doesn't teach that: the steps
   come after the question is checked).
   ===================================================================== */
const LB = ENG.lbl;
const lDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .2 : .35);
const lGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
const lU = R => R.u + "³", lU2 = R => R.u + "²";
const lSet = { num:"whole", giv:"r", s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix" };
function lQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 700; t++){
    const q = LB.makeQ(tab, Object.assign({}, lSet, { num:lDec(level) ? "dec" : "whole", giv:lGiv(level) }, o.set || {}));
    if(o.u) q.u = o.u;
    if(!LB.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
function lCtx(c, giv){ for(let t = 0; t < 300; t++){ const q = LB.fin5(Object.assign({ tab:5, c }, LB.CTX[c].mk()), { giv:giv || "r" }); if(LB.okQ(q).ok && (c !== "pipe" || q.h / q.R <= 4.1)) return q; } return null; }
const kindOf = q => q.c || q.b || q.f || (q.s && q.s.k) || "th" + q.th;
const lModel = (q, R, stop, start, o) => modelOf("lbl", q, R, stop, start, "Layer by Layer", Object.assign({ key:"lb:" + q.tab + kindOf(q), show:q.tab === 5 ? ["miss"] : null }, o || {}));
const lPic = (q, step, o) => ePic("lbl", q, (o || {}).set || {}, step || "solid", Object.assign({ aria:"The solid for this question", H:240, u:15 }, o || {}));
/* a sum goes in brackets before it is multiplied */
const br = t => / [+−] /.test(t) ? `(${t})` : t;
const rT = q => q.giv === "d" && LB.derive(q).r != null ? `r = ${vsL(2 * LB.derive(q).r)} ÷ 2 = ${vsL(LB.derive(q).r)} ${q.u}. ` : "";
const eq2 = (a, b) => a === b ? a : `${a} = ${b}`;
/* the working, in words */
function lWork(q, R){
  const u2 = lU2(R), u3 = lU(R), A = () => exT(R.A), end = !R.A ? "" : `V = ${br(exT(R.A))} × ${vsL(R.L)} = ${exT(R.V)} ${u3}.`;
  if(q.tab === 1) return `${rT(q)}Area of the ${R.B.sh}: ${R.aT} = ${A()} ${u2}. ${end}`;
  if(q.tab === 2){
    const W = R.W, G = LB.groupsOf(W), miss = distinct((W.miss || []).map(m => `${m.how} = ${vsL(m.v)}`));
    return `${miss.length ? `Missing length${miss.length > 1 ? "s" : ""}: ${miss.join(", ")}. ` : ""}${G.length > 1 ? `The face: ${G.map(g => `${g.nm} = ${g.p.fm} = ${exT(g.p.area)}`).join(", ")}, so A = ${G.map(g => (g.on.length > 1 ? `${g.on.length} × ` : "") + exT(g.p.area)).join(" + ")} = ${A()} ${u2}` : `The face: ${G[0].on.length > 1 ? `${G[0].on.length} × ` : ""}${G[0].p.fm} = ${A()} ${u2}`}. ${end}`;
  }
  if(q.tab === 3) return `${rT(q)}The ${faceN(q.th)}: ${R.aT} = ${A()} ${u2}. ${end}`;
  if(R.wV) return `${cap(q.tab === 5 ? "outside" : "solid " + R.D.wh)}: ${eq2(R.wT, exT(R.wV))}. Hole: ${eq2(R.hT, exT(R.hV))}. V = ${exT(R.wV)} − ${exT(R.hV)}${`${exT(R.wV)} − ${exT(R.hV)}` === exT(R.V) ? "" : " = " + exT(R.V)} ${u3}.`;
  if(R.lV) return `${cap(R.D.low)}: ${eq2(R.lT, exT(R.lV))}. ${cap(R.D.up)}: ${eq2(R.uT, exT(R.uV))}. V = ${`${exT(R.lV)} + ${exT(R.uV)}` === exT(R.V) ? "" : `${exT(R.lV)} + ${exT(R.uV)} = `}${exT(R.V)} ${u3}.`;
  const m = R.m;
  return `${rT(q)}${m && m.level ? m.level[0] + " " : ""}The uniform face: ${R.aT} = ${A()} ${u2}. ${end}`;
}
const faceN = th => th === 180 ? "semicircle" : th === 90 ? "quarter circle" : "sector";
const frOf = th => { const g = gcdN(th, 360); return [th / g, 360 / g]; };
const frW = th => ({ 180:"half", 90:"a quarter", 270:"three quarters", 120:"a third", 240:"two thirds" })[th] || frOf(th).join("/");
/* wrong volumes that come from a known mistake */
function lSlips(q, R){
  const out = [], add = (a, b, msg) => out.push({ e:EXq(a, b), msg }), A = R.A, V0 = R.V, p = q.p || {}, s = R.s;
  if(A && q.tab < 4){ add(A.a, A.b, "That is the area of the uniform face: one layer. How many layers are there?"); add(V0.a * .5, V0.b * .5, "Did you halve twice?"); }
  if(q.tab === 1){
    if(q.b === "rect"){ const S0 = 2 * (p.w * p.d + p.w * q.h + p.d * q.h); add(S0, 0, "That is the surface area: what covers it. Volume is what fills it."); add(p.w + p.d + q.h, 0, "Multiply the three lengths, don’t add them."); }
    if(q.b === "tri"){ add(p.w * p.d * q.h, 0, "The base is a triangle: half of base × height."); }
    if(q.b === "trap"){ add(p.w * p.d * q.h, 0, "The base isn’t a rectangle: use both of the parallel sides."); add((p.w + p.a) * p.d * q.h, 0, "Did you halve? A trapezium is half of the two parallel sides added, times the height between them."); }
    if(q.b === "circ"){ const r = p.r; add(0, 2 * r * q.h, "2 × π × r is the distance around the circle. The area is π × r²."); add(0, 4 * r * r * q.h, `That uses the diameter. The radius is ${vsL(r)}.`); add(0, r * q.h, "Square the radius: π × r²."); add(0, 2 * r * r * q.h, "The area of a circle is π × r². There is no 2 in front."); add(0, 2 * r * q.h + 2 * r * r, "That is the surface area. Volume is what fills it."); }
  }
  if(q.tab === 2){ const B = R.B; add(B.W * B.H * q.L, 0, "That fills the whole box around it. Cut the face into shapes you know first."); }
  if(q.tab === 3){
    const r = q.r, h = q.h; add(0, r * r * h, `That is the whole cylinder. This is only ${frW(q.th)} of it.`); add(0, 4 * r * r * q.th / 360 * h, `That uses the diameter. The radius is ${vsL(r)}.`); add(0, 2 * r * q.th / 360 * h, "The area of a circle is π × r², not 2 × π × r.");
    if(q.th !== 180) add(0, r * r * h / 2, `It isn’t half of a cylinder: the angle is ${q.th}° out of 360°.`); add(0, r * r * h * q.th / 180, "A full turn is 360°, not 180°."); if(q.th > 180) add(0, r * r * h * (360 - q.th) / 360, "That is the part that is missing.");
  }
  if(q.tab === 4 && !R.D.hole){
    const L = R.lV, U = R.uV; add(L.a, L.b, `That is only the ${R.D.low}.`); add(U.a, U.b, `That is only the ${R.D.up}.`);
    if(s.k === "hb"){ add(L.a, L.b + 2 * U.b, "The top is half of a cylinder."); add(L.a, L.b + 4 * U.b, `${vsL(s.w)} is the diameter of the curved top: its radius is ${vsL(s.w / 2)}.`); add(L.a, 8 * U.b, `${vsL(s.w)} is the diameter: the radius is ${vsL(s.w / 2)}, and the top is only half of a cylinder.`); }
    if(s.k === "tb") add(L.a + 2 * U.a, 0, "The front of the top piece is a triangle: half of base × height.");
    if(s.k === "cb" || s.k === "cc"){ const t = s.r * s.r; add(L.a, L.b + U.b - 2 * t, "Nothing is hidden when we measure space: volumes just add."); add(L.a, L.b + 2 * s.r * s.h, "The area of a circle is π × r², not 2 × π × r."); if(s.k === "cb") add(L.a, s.r * s.r * (s.H + s.h), "The cylinder starts at the top of the box, so its height is only the part above it."); else add(0, s.R * s.R * s.H + s.r * s.r * (s.H + s.h), "The small cylinder’s height is only the part above the big one."); }
  }
  if(q.tab === 4 && R.D.hole){
    add(R.wV.a, R.wV.b, "That is the solid before the hole. Take the hole away."); add(R.hV.a, R.hV.b, "That is the piece taken out. What is left?"); add(R.wV.a + R.hV.a, R.wV.b + R.hV.b, "The hole takes some of it away: subtract, don’t add.");
    if(s.k === "pipe"){ add(0, (s.R - s.r) * (s.R - s.r) * s.h, "Square each radius first, then take away: (R − r)² isn’t the same as R² − r²."); add(0, 2 * (s.R - s.r) * s.h, "The area of a circle is π × r², not 2 × π × r."); }
    else add(R.wV.a, -2 * s.r * s.h, "The area of a circle is π × r², not 2 × π × r.");
  }
  return out.filter(x => x.msg && (Math.abs(x.e.a) > 1e-9 || Math.abs(x.e.b) > 1e-9));
}
/* a volume to find: the picture on the card, the model beside, the working after */
const VQ = (cat, level, q, text, o) => { const R = LB.derive(q); return AREA(lModel(q, R, "<ans", "solid", Object.assign({ cat, level, e:R.V, unit:lU(R), pre:"Volume =", q:text, pic:lPic(q, null, { scn:o && o.scn }), slips:lSlips(q, R), why:() => lWork(q, R), exact0:true }, o || {}))); };
const SHADED = { scn:{ shade:true } };
/* ---------- one layer, then the height (Sweet) ---------- */
function vLay(level, b0){
  const b = b0 || pick(["rect", "tri"]), q = lQ(1, "sweet", { u:"cm", set:{ s1:b }, ok:x => x.p.w * x.p.d % 2 === 0 && x.p.w * x.p.d >= 6 }); if(!q) return null; const R = LB.derive(q), A = R.A.a, h = q.h, u = "cm³";
  return MULTI(lModel(q, R, "stack", "solid", { cat:"vp-lay", ans:[A, h, A * h], labs:["Cubes in one layer:", "Layers:", "Volume ="], units:["", "", u], dp:null, q:`Fill this ${R.B.nm} with centimetre cubes: cover the base, then stack the layers.${b === "tri" ? " (Two halves of a cube count as one.)" : ""}`, pic:lPic(q),
    slips:[b === "tri" ? [{ x:2 * A, msg:"The base is a triangle, so it is only half of that." }] : [{ x:q.p.w + q.p.d, msg:"Rows of cubes: multiply the two lengths of the base." }], [], [{ x:A + h, msg:`There are ${h} layers of ${vsL(A)}: multiply.` }]], why:() => `The base has an area of ${R.aT} = ${vsL(A)} cm², so one layer holds ${vsL(A)} cubes. It is ${h} cm high: ${h} layers. ${vsL(A)} × ${h} = ${vsL(A * h)} cm³.` }));
}
/* ---------- the area of the face is given ---------- */
function vGiven(level){
  const lying = Math.random() < .7, q = lying ? lQ(2, level, { set:{ s2:level === "sweet" ? "easy" : "mix" }, ok:x => x.f !== "arrow" }) : lQ(1, level, { set:{ s1:pick(["tri", "trap"]) } }); if(!q) return null; const R = LB.derive(q), A = R.A.a, L = R.L, u = lU(R), wd = lying ? "long" : "high";
  return ONE(lModel(q, R, "<ans", "solid", { cat:"vp-given", key:"given" + (lying ? 1 : 0), only:lying ? ["solid", "slice", "tip", "ans"] : ["solid", "stack", "ans"], scn:{ shade:`${vsL(A)} ${lU2(R)}`, skip:["Lc*", "Lb*", "tk*"] }, unit:u, pre:"Volume =", ans:R.V.a, dp:null, show:["A"],
    q:`The shaded face of this solid has an area of ${vsL(A)} ${lU2(R)}, and it is the same all the way through. The solid is ${vsL(L)} ${R.u} ${wd}. What is its volume?`, pic:lPic(q, null, { scn:{ shade:`${vsL(A)} ${lU2(R)}`, skip:["Lc*", "Lb*", "tk*"] } }),
    slips:[{ x:A + L, msg:`Each 1 ${R.u} of length holds ${vsL(A)} ${u}: multiply, don’t add.` }, { x:A * L / 2, msg:"There is nothing to halve: the area is worked out already." }, { x:A * A, msg:"Multiply by the length, not by the area again." }, { x:2 * A * L, msg:"The two ends match, but the volume only uses the area once." }], why:() => `V = area × length = ${vsL(A)} × ${vsL(L)} = ${vsL(R.V.a)} ${u}.` }));
}
/* ---------- click the uniform face ---------- */
function vFace(level){
  const q = lQ(2, level, { set:{ s2:level === "sweet" || level === "mild" ? "easy" : "hard" } }); if(!q) return null; const R = LB.derive(q);
  return BOARDQ(lModel(q, R, "faceq", "faceq", { cat:"vp-face", key:"face" + q.f + q.fr, only:["solid", "faceq", "slice"], keepLive:["faceq"], set:{ pred:true }, scn:{ skip:["L*", "tk*"] }, view:"Slice it and see", q:`Which face of this solid is <b>uniform</b>: the same all the way through? Click it on the board, then check.`,
    why:() => `Slices ${q.fr === "front" ? "from the front" : "from the side"} are all the same shape and size, so V = the area of that face × ${vsL(R.L)} ${R.u}.` }), "face", {});
}
/* ---------- volume of a prism: standing up, and lying down ---------- */
function vPrism(level, b0){
  const b = b0 || pick(level === "sweet" ? ["rect", "tri"] : ["tri", "trap", "trap"]), q = lQ(1, level, { set:{ s1:b } }); if(!q) return null; const R = LB.derive(q), sw = level === "sweet";
  return VQ("vp-prism", level, q, `Find the volume of this ${R.B.nm}.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
function vLie(level){
  const q = lQ(2, level, { set:{ s2:level === "sweet" || level === "mild" ? "easy" : "hard" } }); if(!q) return null; const sw = level === "sweet";
  return VQ("vp-prism", level, q, `Find the volume of this solid.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- cut the face your own way ---------- */
function vCut(level){
  const q = lQ(2, level, { set:{ s2:level === "mild" ? "easy" : "hard" }, ok:x => x.f !== "house" || level === "mild" }); if(!q) return null; const R = LB.derive(q), w = level === "sweet" || level === "mild";
  const it = ONE(lModel(q, R, w ? "<ans" : ["cut"], "cut", { cat:"vp-cut", key:"cut" + q.f, work:true, keepLive:["cut"], unit:lU(R), pre:"Volume =", ans:R.V.a, dp:null, view:"Cut it your way",
    q:`Here is the uniform face of this solid. Click the dotted lines to cut it into shapes you know, then find the <b>volume of the solid</b>.`, slips:lSlips(q, R), why:() => lWork(q, it.R) }));
  return it;
}
/* ---------- cylinders ---------- */
function vCyl(level){
  const q = lQ(1, level, { set:{ s1:"circ" } }); if(!q) return null; const sw = level === "sweet";
  return VQ("vp-cyl", level, q, `Find the volume of this cylinder.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- half, quarter and any other part of a cylinder ---------- */
function vPart(level, k0){
  const k = k0 || pick(level === "sweet" ? ["half"] : level === "mild" ? ["half", "quarter"] : ["sector", "sector", "half"]), q = lQ(3, level, { set:{ s3:k }, ok:x => (k !== "sector" || (x.th !== 180 && x.th !== 90)) && x.th <= (level === "spicy" ? 270 : 180) && (level !== "mild" || Number.isInteger(x.r)) }); if(!q) return null;
  const nm = q.th === 180 ? "half cylinder" : q.th === 90 ? "quarter cylinder" : "part of a cylinder", sw = level === "sweet";
  return VQ("vp-part", level, q, `Find the volume of this ${nm}.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- a fraction of the whole cylinder ---------- */
function vOf(level){
  const th = pick(level === "sweet" ? [90, 180] : level === "mild" ? [60, 90, 120, 45] : [40, 72, 135, 150, 240, 300]), f = frOf(th), k = rnd(3, 12) * (f[1] >= 8 ? 5 : 10), whole = f[1] * k, ans = f[0] * k, q = lQ(3, "sweet", { u:"cm", set:{ s3:"mix", giv:"r" }, ok:x => x.r >= 5 }); if(!q || whole > 3000) return null;
  q.th = th; if(!LB.okQ(q).ok) return null; const R = LB.derive(q), scn = { skip:["Lr*", "Lh"] };
  return ONE(lModel(q, R, "whole", "solid", { cat:"vp-part", key:"of" + th, only:["solid", "whole"], scn, unit:"cm³", pre:"Volume =", ans, dp:null, q:`A whole cylinder holds ${vsL(whole)} cm³. This piece was cut from it${th === 90 ? " with a right angle at the centre" : th === 180 ? " straight through the middle" : ` with an angle of ${th}° at the centre`}. What is the volume of the piece?`, pic:lPic(q, null, { scn }),
    slips:[{ x:whole - ans, msg:"That is the rest of the cylinder." }, { x:whole / 2, msg:`It isn’t half: the angle is ${th}° out of 360°.` }, { x:whole * th / 180, msg:"A full turn is 360°, not 180°." }, { x:whole / f[1], msg:`That is 1/${f[1]} of it. How many of those are there?` }], why:() => `${th}° out of 360° is ${frOf(th).join("/")} of a turn, so it is ${frOf(th).join("/")} of the cylinder: ${whole} ÷ ${f[1]}${f[0] > 1 ? ` × ${f[0]}` : ""} = ${vsL(ans)} cm³.` }));
}
/* ---------- which working gives the volume? ---------- */
function vWhich(level){
  const k = pick(level === "sweet" ? ["tri", "circ"] : level === "mild" ? ["tri", "circ", "trap", "half"] : ["trap", "half", "house", "sec"]), n = vsL;
  if(k === "house"){ const q = lQ(2, "sweet", { set:{ s2:"easy" }, ok:x => x.f === "house" }); if(!q) return null; const R = LB.derive(q), p = q.p, t = p.H - p.h, L = n(q.L), a = `${n(p.W)} × ${n(p.h)}`;
    return MC(lModel(q, R, "tip", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:"Which working gives the volume of this solid?", pic:lPic(q), opts:[`(${a} + ½ × ${n(p.W)} × ${n(t)}) × ${L}`, `${a} + ½ × ${n(p.W)} × ${n(t)} × ${L}`, `(${a} + ${n(p.W)} × ${n(t)}) × ${L}`, `(${a} + ½ × ${n(p.W)} × ${n(p.H)}) × ${L}`],
      whys:[null, "The brackets are missing: only the triangle is multiplied by the length.", "A triangle is half of base × height.", `${n(p.H)} is the height of the whole face, not of the triangle.`], why:() => lWork(q, R) })); }
  if(k === "half" || k === "sec"){ const q = lQ(3, "sweet", { set:{ s3:k === "half" ? "half" : "sector" }, ok:x => k === "half" || (x.th < 180 && x.th !== 90) }); if(!q) return null; const R = LB.derive(q), r = n(q.r), h = n(q.h), F = LB.derive(q).aT.split(" × ")[0];
    return MC(lModel(q, R, "whole", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:"Which working gives the volume of this part of a cylinder?", pic:lPic(q), opts:[`${F} × π × ${r}² × ${h}`, `π × ${r}² × ${h}`, `${F} × 2 × π × ${r} × ${h}`, k === "half" ? `½ × π × ${n(2 * q.r)}² × ${h}` : `½ × π × ${r}² × ${h}`],
      whys:[null, `That is a whole cylinder. This is ${frW(q.th)} of one.`, "2 × π × r is the distance around a circle, not its area.", k === "half" ? `${n(2 * q.r)} is the diameter.` : `It isn’t half: the angle is ${q.th}° out of 360°.`], why:() => lWork(q, R) })); }
  const q = lQ(1, "sweet", { set:{ s1:k } }); if(!q) return null; const R = LB.derive(q), p = q.p, h = n(q.h);
  const D = { tri:{ o:[`½ × ${n(p.w)} × ${n(p.d)} × ${h}`, `${n(p.w)} × ${n(p.d)} × ${h}`, `½ × (${n(p.w)} + ${n(p.d)}) × ${h}`, `½ × ${n(p.w)} × ${n(p.d)}`], y:[null, "That is a rectangular prism: the base is a triangle.", "That adds the two lengths of the triangle. Multiply them.", "That is only one layer."] },
    trap:{ o:[`½ × (${n(p.w)} + ${n(p.a)}) × ${n(p.d)} × ${h}`, `(${n(p.w)} + ${n(p.a)}) × ${n(p.d)} × ${h}`, `${n(p.w)} × ${n(p.d)} × ${h}`, `½ × ${n(p.w)} × ${n(p.a)} × ${h}`], y:[null, "Halve the two parallel sides added together.", "That is a rectangular prism.", "The height between the parallel sides is missing."] },
    circ:{ o:[`π × ${n(p.r)}² × ${h}`, `2 × π × ${n(p.r)} × ${h}`, `π × ${n(2 * p.r)}² × ${h}`, `π × ${n(p.r)} × ${h}`], y:[null, "2 × π × r is the distance around the circle: that is the label, not what fills it.", `${n(2 * p.r)} is the diameter.`, "Square the radius."] } }[k];
  return MC(lModel(q, R, "lay", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:`Which working gives the volume of this ${R.B.nm}?`, pic:lPic(q), opts:D.o, whys:D.y, why:() => lWork(q, R) }));
}
/* ---------- same base area, same height ---------- */
function vSame(level){
  const q = lQ(1, "sweet", { u:"cm", set:{ s1:pick(["rect", "tri"]) }, ok:x => x.p.w * x.p.d % 2 === 0 }); if(!q) return null; const R = LB.derive(q), A = R.A.a;
  return MC(lModel(q, R, "solid", "same", { cat:"vp-same", key:"same", after:true, only:["same"], view:"One layer at a time", q:`These three solids are all ${q.h} cm high, and each base has an area of ${vsL(A)} cm². Which one holds the most?`, pic:lPic(q, "sameq", { set:{ pred:true }, W:560, H:230, u:13, wide:true, aria:"Three solids with the same height and different bases" }),
    opts:[q.b].concat(["circ", "tri", "rect", "L"].filter(x => x !== q.b)).slice(0, 3).map(x => ({ rect:"The box", tri:"The triangular prism", circ:"The cylinder", L:"The L-shaped prism" })[x]).concat("They all hold the same"), right:3, keep:true, two:true, whys:["Compare one layer of each: how many cubes?", "Compare one layer of each: how many cubes?", "Compare one layer of each: how many cubes?", null], why:() => `One layer of each holds ${vsL(A)} cm³, and there are ${q.h} layers: ${vsL(A)} × ${q.h} = ${vsL(A * q.h)} cm³ every time. The shape of the base doesn’t matter.` }));
}
/* ---------- double it ---------- */
function vDbl(level){
  const k = pick(level === "sweet" || level === "mild" ? ["four", "prism"] : level === "medium" ? ["four", "both", "prism3"] : ["both", "third", "trip", "prism3"]), q = lQ(1, "sweet", { u:"cm", set:{ s1:k.startsWith("prism") ? "rect" : "circ" }, ok:x => !x.p.r || x.p.r >= 2 }); if(!q) return null; const R = LB.derive(q), V0 = exT(R.V), n = vsL, b = R.V.b || R.V.a, pi = R.V.b ? "π" : "", T = f => `${n(b * f)}${pi} cm³`;
  const base = o => MC(lModel(q, R, "solid", "ans", Object.assign({ cat:"vp-dbl", key:"dbl:" + k, after:true, only:["solid", "lay", "stack", "ans"], pic:lPic(q), two:true }, o)));
  if(k === "four") return base({ q:"Which change makes the volume of this cylinder 4 times as big?", opts:["Double the radius", "Double the height", "Double the radius and the height", "Add 4 cm to the height"], whys:[null, "That gives twice as many layers: 2 times as big.", "That is 4 times for the radius, then 2 times for the height: 8 times as big.", "Adding isn’t the same as multiplying."], why:() => `The radius is squared, so doubling it makes each layer 2² = 4 times as big: from ${V0} cm³ to ${T(4)}.` });
  if(k === "prism") return base({ q:"The base of this box stays the same, but its height is doubled. What happens to the volume?", opts:["It is 2 times as big", "It is 4 times as big", "It is 8 times as big", "It goes up by 2 cm³"], whys:[null, "The layers don’t change: only how many there are.", "Only one of the three lengths is doubled.", "Doubling multiplies."], why:() => `Every layer is the same, and there are twice as many: from ${V0} cm³ to ${T(2)}.` });
  if(k === "prism3") return base({ q:"All three lengths of this box are doubled. What happens to the volume?", opts:["It is 8 times as big", "It is 2 times as big", "It is 4 times as big", "It is 6 times as big"], whys:[null, "Each length is doubled, one after the other: 2 × 2 × 2.", "That is what happens to the area of each face.", "Doubling three times multiplies: 2 × 2 × 2, not 2 + 2 + 2."], why:() => `2 × 2 × 2 = 8: from ${V0} cm³ to ${T(8)}.` });
  if(k === "both") return base({ q:"The radius of this cylinder is doubled and its height is halved. What happens to the volume?", opts:["It is 2 times as big", "It stays the same", "It is 4 times as big", "It is half as big"], whys:[null, "The radius is squared, so it counts twice.", "That is only the radius. The height is halved too.", "Doubling the radius does more than halving the height."], why:() => `The radius makes it 2² = 4 times as big, and the height halves it: 4 ÷ 2 = 2. From ${V0} cm³ to ${T(2)}.` });
  if(k === "trip") return base({ q:"The radius of this cylinder is 3 times as long and its height stays the same. What happens to the volume?", opts:["It is 9 times as big", "It is 3 times as big", "It is 6 times as big", "It is 27 times as big"], whys:[null, "The radius is squared.", "3² is 3 × 3, not 3 × 2.", "Only the radius changes, and it is squared, not cubed."], why:() => `The radius is squared: 3² = 9. From ${V0} cm³ to ${T(9)}.` });
  return base({ q:"The radius of this cylinder is halved. What could you do to the height to keep the volume the same?", opts:["Make it 4 times as high", "Make it twice as high", "Keep it the same", "Make it 8 times as high"], whys:[null, "Half the radius makes each layer a quarter of the size, not half.", "Then it would hold less.", "Then it would hold more."], why:() => `Half the radius makes each layer (½)² = ¼ of the size, so it needs 4 times as many layers.` });
}
/* ---------- spot the mistake ---------- */
function vMis(level){
  const who = pick(NAMESP), n = vsL, k = pick(level === "sweet" ? ["tri", "circ"] : level === "mild" ? ["diam", "circ", "tri", "half"] : level === "medium" ? ["face", "sec", "diam", "trap"] : ["face", "sec", "slant", "trap"]);
  const MM = (q, R, text, opts, stop, why) => MC(lModel(q, R, stop, "solid", { cat:"vp-mis", key:"m:" + k, two:true, q:text, pic:lPic(q), opts, why:() => why || lWork(q, R) }));
  if(k === "face" || k === "slant"){ const q = lQ(2, "sweet", { set:{ s2:k === "face" ? "mix" : "easy" }, ok:x => k === "face" ? ["house", "corner", "barn", "arrow", "T"].includes(x.f) : x.f === "house" }); if(!q) return null; const R = LB.derive(q), u = lU(R);
    if(k === "face"){ const bt = R.f.out.filter(p => Math.abs(p[1] - R.B.H * 0) < 1e-6).map(p => p[0]), w = Math.max(...bt) - Math.min(...bt); if(!(w > 0) || Math.abs(w * R.B.H - R.A.a) < 1e-6) return null;
      return MM(q, R, `${who} finds the area of the bottom of this solid, ${n(w)} × ${n(q.L)} = ${n(rd(w * q.L, 4))} ${lU2(R)}, then multiplies by the height, ${n(R.B.H)}. What went wrong?`, ["The bottom isn’t uniform: slices from above change", "Nothing: that is right", "The bottom’s area should be halved", "The height should be squared"], "slice"); }
    const p = q.p, t = p.H - p.h, bad = p.W * p.h * q.L + p.W * p.H / 2 * q.L;
    return MM(q, R, `For the triangle at the top of the front, ${who} writes ½ × ${n(p.W)} × ${n(p.H)}. What went wrong?`, [`The triangle is only ${n(t)} ${R.u} high`, "Nothing: that is right", "A triangle isn’t halved", `It should be ½ × ${n(p.W)} × ${n(q.L)}`], "tip"); }
  if(k === "half" || k === "sec"){ const q = lQ(3, "sweet", { set:{ s3:k === "half" ? "half" : "sector" }, ok:x => k === "half" || (x.th < 180 && x.th !== 90) }); if(!q) return null; const R = LB.derive(q), r = n(q.r), h = n(q.h);
    if(k === "half") return MM(q, R, `${who} says the volume of this half cylinder is π × ${r}² × ${h} = ${exT(R.whole)} ${lU(R)}. What went wrong?`, ["That is the whole cylinder: halve it", "Nothing: that is right", `It should be 2 × π × ${r} × ${h}`, "The height should be halved as well"], "whole");
    return MM(q, R, `The angle of this piece is ${q.th}°. ${who} says it is ${frOf(q.th * 2 > 360 ? q.th : q.th * 2).join("/")} of a cylinder, because ${q.th} ÷ 180 = ${frOf(q.th * 2).join("/")}. What went wrong?`, ["A full turn is 360°, not 180°", "Nothing: that is right", "It should be 180 ÷ " + q.th, "The angle doesn’t matter, only the radius"], "solid", `${q.th} out of 360 is ${frOf(q.th).join("/")}. ${lWork(q, R)}`); }
  const b = k === "diam" ? "circ" : k, q = lQ(1, "sweet", { set:{ s1:b, giv:k === "diam" ? "d" : "r" } }); if(!q) return null; const R = LB.derive(q), p = q.p, h = n(q.h), u = lU(R);
  if(k === "tri") return MM(q, R, `${who} says the volume of this prism is ${n(p.w)} × ${n(p.d)} × ${h} = ${n(p.w * p.d * q.h)} ${u}. What went wrong?`, ["The base is a triangle, so its area should be halved", "Nothing: that is right", "The three lengths should be added", "The height should be squared"], "solid");
  if(k === "trap") return MM(q, R, `For the base of this prism, ${who} writes ${n(p.w)} × ${n(p.d)} = ${n(rd(p.w * p.d, 4))} ${lU2(R)}. What went wrong?`, [`The base is a trapezium: the other parallel side is only ${n(p.a)} ${R.u}`, "Nothing: that is right", "It should be ½ × " + n(p.w) + " × " + n(p.d), `It should be multiplied by ${n(p.a)} as well`], "solid");
  if(k === "circ") return MM(q, R, `${who} says the volume of this cylinder is 2 × π × ${n(p.r)} × ${h}. What went wrong?`, [`2 × π × ${n(p.r)} is the distance around the circle, not its area`, "Nothing: that is right", "The 2 should be a ½", "The height should be squared"], "solid");
  return MM(q, R, `${who} says the volume of this cylinder is π × ${n(2 * p.r)}² × ${h}. What went wrong?`, [`${n(2 * p.r)} is the diameter: the radius is ${n(p.r)}`, "Nothing: that is right", `It should be 2 × π × ${n(2 * p.r)} × ${h}`, "The height should be halved"], "solid");
}
/* ---------- back from a volume ---------- */
const backM = (q, R, say, o) => lModel(q, R, "solid", "solid", Object.assign({ cat:"vp-back", after:true, view:"Check it forwards", pic:lPic(q, null, { scn:Object.assign({ say }, (o || {}).pscn || {}) }), dp:null }, o || {}));
function vBack(level, k0){
  const k = k0 || pick(level === "medium" ? ["len", "cylh", "boxh", "len"] : ["cylr", "trih", "ang", "cylh", "cylr"]), n = vsL;
  if(k === "len"){ const q = lQ(2, "mild", {}); if(!q) return null; const R = LB.derive(q), A = R.A.a, V0 = R.V.a, u = lU(R), sh = { shade:`${n(A)} ${lU2(R)}`, skip:["Lc*", "tk*"] };
    return ONE(backM(q, R, { Lh:"?" }, { key:"b:len", scn:sh, pscn:sh, only:["solid", "slice", "tip", "ans"], unit:R.u, pre:"Length =", ans:q.L, q:`The shaded face of this solid has an area of ${n(A)} ${lU2(R)}, and it is the same all the way through. The volume is ${n(V0)} ${u}. How long is the solid?`, slips:[{ x:V0 * A, msg:"Volume = area × length, so divide to go back." }, { x:V0 - A, msg:"Undo multiplying by dividing, not by taking away." }, { x:A / V0, msg:"Divide the volume by the area." }], why:() => `${n(A)} × length = ${n(V0)}, so the length is ${n(V0)} ÷ ${n(A)} = ${n(q.L)} ${R.u}.` })); }
  if(k === "boxh"){ const q = lQ(1, "mild", { set:{ s1:"rect" } }); if(!q) return null; const R = LB.derive(q), A = R.A.a, V0 = R.V.a;
    return ONE(backM(q, R, { Lh:"?" }, { key:"b:boxh", unit:R.u, pre:"Height =", ans:q.h, q:`This box has a volume of ${n(V0)} ${lU(R)}. How high is it?`, slips:[{ x:A, msg:"That is the area of the base. How many layers make the volume?" }, { x:V0 / q.p.w, msg:"Divide by the width of the base as well." }, { x:V0 / q.p.d, msg:"Divide by the length of the base as well." }, { x:V0 / (q.p.w + q.p.d), msg:"Multiply the two lengths of the base, then divide." }], why:() => `The base is ${R.aT} = ${n(A)} ${lU2(R)}, and ${n(V0)} ÷ ${n(A)} = ${n(q.h)} ${R.u}.` })); }
  if(k === "cylh" || k === "cylr"){ const q = lQ(1, "sweet", { set:{ s1:"circ" }, ok:x => x.p.r >= 2 && x.p.r !== x.h }); if(!q) return null; const R = LB.derive(q), r = q.p.r, h = q.h, V0 = exT(R.V), u = R.u;
    if(k === "cylh") return ONE(backM(q, R, { Lh:"?" }, { key:"b:cylh", unit:u, pre:"Height =", ans:h, q:`This cylinder has a volume of exactly ${V0} ${lU(R)}. How high is it?`, slips:[{ x:r * r * h / (2 * r), msg:"That divides by the distance around the circle. Divide by its area, π × r²." }, { x:r * h, msg:"Square the radius, then divide." }, { x:r * r, msg:"That is the area of the base, without the π. How many layers make the volume?" }], why:() => `The base is π × ${n(r)}² = ${exT(R.A)} ${lU2(R)}, and ${V0} ÷ ${exT(R.A)} = ${n(h)} ${u}.` }));
    return ONE(backM(q, R, { Lr:"r = ?" }, { key:"b:cylr", unit:u, pre:"Radius =", ans:r, q:`This cylinder is ${n(h)} ${u} high and has a volume of exactly ${V0} ${lU(R)}. What is its radius?`, slips:[{ x:r * r, msg:"That is r². Take the square root." }, { x:r * r / 2, msg:"r² = that × 2. Undo a square with a square root, not by halving." }, { x:2 * r, msg:"That is the diameter." }, { x:r * r * h, msg:"Divide by the height first." }], why:() => `π × r² × ${n(h)} = ${V0}, so r² = ${n(r * r * h)} ÷ ${n(h)} = ${n(r * r)} and r = √${n(r * r)} = ${n(r)} ${u}.` })); }
  if(k === "trih"){ const q = lQ(1, "sweet", { set:{ s1:"tri" }, ok:x => x.p.w !== x.p.d }); if(!q) return null; const R = LB.derive(q), p = q.p, V0 = R.V.a, u = R.u;
    return ONE(backM(q, R, { Lb1:"?" }, { key:"b:trih", unit:u, pre:"Length =", ans:p.d, q:`This triangular prism has a volume of ${n(V0)} ${lU(R)}. One side of its base is marked <b class="cUnk">?</b>. How long is it?`, slips:[{ x:V0 / (p.w * q.h), msg:"The base is a triangle, half of base × height: double before you divide." }, { x:V0 / q.h, msg:"That is the area of the triangle. Now find its other side." }, { x:p.d * 4, msg:"Double once, to undo the half." }], why:() => `The triangle’s area is ${n(V0)} ÷ ${n(q.h)} = ${n(R.A.a)} ${lU2(R)}. ½ × ${n(p.w)} × ? = ${n(R.A.a)}, so ? = 2 × ${n(R.A.a)} ÷ ${n(p.w)} = ${n(p.d)} ${u}.` })); }
  const q = lQ(3, "sweet", { set:{ s3:"mix" }, ok:x => x.r >= 3 && x.th !== 180 && x.th !== 90 && x.th < 200 && LB.piCo(LB.derive(x).V.b).dec != null }); if(!q) return null; const R = LB.derive(q), W = exT(R.whole), V0 = exT(R.V), f = frOf(q.th);
  return ONE(backM(q, R, { angt:"?" }, { key:"b:ang", unit:"°", pre:"Angle =", ans:q.th, hint:"Type the angle in degrees.", q:`This piece of a cylinder has a volume of exactly ${V0} ${lU(R)}. What is the angle at its centre?`, slips:[{ x:360 - q.th, msg:"That is the part that is missing." }, { x:q.th / 2, msg:"A full turn is 360°, not 180°." }, { x:360 * f[1] / f[0], msg:"Divide the piece by the whole, not the whole by the piece." }], why:() => `The whole cylinder is π × ${n(q.r)}² × ${n(q.h)} = ${W} ${lU(R)}. The piece is ${V0} out of ${W}, which is ${f.join("/")} of it, and ${f.join("/")} of 360° is ${q.th}°.` }));
}
