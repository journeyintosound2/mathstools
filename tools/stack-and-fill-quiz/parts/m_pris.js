/* =====================================================================
   PRISMS (scope vp) — Stack and Fill, tab 2. Layers of cubes, which
   solids slice evenly, the area of the cross-section given, boxes, other
   prisms, which working, spot the mistake, and doubled lengths.
   At Sweet and Mild the student clicks the cross-section first.
   ===================================================================== */
/* the face comes first */
const faceAsk = { face:() => "Click the cross-section", next:() => MQ && MQ.preOK ? `<span class="cG">✓ The cross-section</span>` : "Not that face. Choose again." };
const SHN = q => SF.PF[q.c].sh;
const sideNo = q => `That side is a rectangle. If we sliced the prism that way, the slices would not all be the same ${q.c === "ell" ? "shape" : "size"}.`;
function pFace(q, ask){ const no = {}; for(let i = 0; i < 12; i++) no["s" + i] = q.c === "para" ? "That side is a rectangle. The slices that are all the same parallelogram start at the front." : sideNo(q);
  return { asks:faceAsk, hf:{ want:"cap", ask:ask || "Click the face that is the same all the way through the prism.", ok:`That is the cross-section: ${an2(SHN(q))}. Every slice is the same as it.`, no }, keepLive:["faceq"], start:"faceq" }; }
const an2 = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;
const pLen = q => q.fr === "front" ? "long" : "long";
/* ---------- the working, in words ---------- */
const pWork = (q, R) => `The cross-section is ${an2(SHN(q))}: ${R.aT} = ${n1(R.A)} ${u2S(R)}. Volume: ${n1(R.A)} × ${n1(q.L)} = ${n1(R.V)} ${u3S(R)}.`;
/* wrong volumes that come from a known mistake */
function pSlips(q, R){
  const p = q.p, L = q.L, out = [], add = (x, msg) => { if(x > 0 && isFinite(x)) out.push({ x, msg }); };
  if(q.c === "tri"){ add(p.b * p.h * L, "A triangle is half of a rectangle, so take ½ of the base × height."); add(p.b * p.h * L / 3, "A prism isn’t a pyramid: there is no third."); add(R.V / 2, "The triangle is halved only once."); }
  if(q.c === "trap"){ add((p.a + p.b) * p.h * L, "Don’t forget the ½ in the area of a trapezium."); add(p.a * p.h * L, `That is a rectangle ${n1(p.a)} ${R.u} long. The top side is shorter.`); add(p.b * p.h * L, `That is a rectangle ${n1(p.b)} ${R.u} long. The bottom side is longer.`); add(p.a * p.b * p.h * L, "Add the two parallel sides. Don’t multiply them."); }
  if(q.c === "para"){ add(p.b * p.s * L, `${n1(p.s)} ${R.u} is the sloping side. Use the perpendicular height, ${n1(p.h)} ${R.u}.`); add(p.b * p.h * L / 2, "A parallelogram isn’t halved: base × perpendicular height."); }
  if(q.c === "ell"){ add(p.w * p.h * L, "That is the whole rectangle around the L. A corner is missing."); add((p.a * p.h + p.w * p.b) * L, "The two rectangles overlap, so one part is counted twice."); add((p.w - p.a) * (p.h - p.b) * L, "That is the corner that is missing."); add((p.a * p.h + (p.w - p.a) * p.b) * L * 2, "Each part is counted once."); add((p.a * p.h + (p.w - p.a) * p.h) * L, "That is the whole rectangle around the L."); }
  add(R.A, "That is only the area of the cross-section. Multiply by the length as well."); add(R.A + L, "Multiply the area by the length. Don’t add it."); return out;
}
/* ---------- a box of cubes, one layer at a time ---------- */
function pLayer(level){
  const q = sQ(2, { set:{ s2:"bx" }, u:"cm", ok:x => x.w * x.d * x.h <= 72 }); if(!q) return null; const R = SF.derive(q), A = R.A, V = R.V, o = sModel(q, R, "<ans", "solid", { cat:"sp-layer", key:"layer", dp:null, pic:sPic(q, "solid", { aria:"A box made of cubes" }) });
  return MULTI(Object.assign(o, { ans:[A, V], int:[true, true], labs:["Cubes in one layer =", "Cubes in the box ="], units:["", ""], q:`This box is made of cubes that are 1 cm long. How many cubes are in the bottom layer? How many are in the whole box?`,
    slips:[[{ x:q.w * q.h, msg:"That is the front of the box. A layer is flat, like a floor." }, { x:q.w + q.d, msg:"A layer has rows. Multiply the cubes in a row by the number of rows." }, { x:V, msg:"That is the whole box. One layer is only 1 cube high." }],
      [{ x:q.w * q.d + q.w * q.h + q.d * q.h, msg:"Those are the squares we can see on the faces. Most of the cubes are inside." }, { x:A + q.h, msg:"Each layer has the same number of cubes, so multiply by the number of layers." }, { x:2 * (q.w * q.d + q.w * q.h + q.d * q.h), msg:"That is the surface area: the squares on the outside." }]],
    why:() => `The bottom layer has ${q.d} rows of ${q.w} cubes: ${q.w} × ${q.d} = ${A}. There are ${q.h} layers: ${A} × ${q.h} = ${V}.` }));
}
/* ---------- which solids slice evenly? ---------- */
const SLW = { pyr:"The slices of a pyramid are squares that get smaller towards the top.", cone:"The slices of a cone are circles that get smaller towards the top.", tub:"This tub is wider at the top, so its slices get bigger on the way up." };
const slPic = c => ePic({ tab:2, k:"sl", c, u:"cm" }, "solid", { W:300, H:220, u:12, mbox:{ x:20, y:14, w:260, h:190 }, aria:SF.SL[c].nm });
function pSlice(level){
  const yes = shuffle(["tri", "hex", "cyl", "wedge"]), no = shuffle(["pyr", "cone", "tub"]), odd = level !== "sweet", O = odd ? [no[0]].concat(yes.slice(0, 3)) : [yes[0]].concat(no), a = O[0], q = { tab:2, k:"sl", c:a, u:"cm" }, R = SF.derive(q);
  return MC(sModel(q, R, "solid", "solid", { cat:"sp-slice", key:"slice", after:true, pics:true, same:false, only:["solid", "slice", "lay"], q:odd ? "Which solid does <b>not</b> have a uniform cross-section? That means: however we cut it, the slices are not all the same." : "Which solid can be cut into slices that are <b>all exactly the same</b>?", opts:O.map(slPic),
    whys:O.map((c, i) => !i ? null : odd ? `${cap(SF.SL[c].nm)} can be cut into slices that are all the same ${SF.SL[c].face}.` : SLW[c]), why:() => odd ? `${SLW[a]} The other three can be sliced so that every slice is the same.` : `${cap(SF.SL[a].nm)} can be cut into slices that are all the same ${SF.SL[a].face}. The slices of the others change size.` }));
}
/* ---------- the area of the cross-section is given ---------- */
function pBase(level, c0){
  const q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.L <= 10 && SF.isInt(R.A) && x.c !== "para" && (!c0 || x.c === c0) }); if(!q) return null; const R = SF.derive(q), u = R.u, A = R.A, V = R.V;
  return ONE(sModel(q, R, "slice", "solid", Object.assign({ cat:"sp-base", key:"base:" + q.c, unit:u3S(R), pre:"Volume =", ans:V, dp:null, scn:{ skip:["Lf*", "Lx*", "Lr*"] }, only:["solid", "slice", "ans"], tips:{ slice:(done, s) => done ? s : `Every slice is the same ${SHN(q)}, and each one is 1 ${u} thick. What is the volume of one slice? How many slices are there?` }, q:`This ${SF.PF[q.c].nm} is ${n1(q.L)} ${u} long. Its cross-section has an area of ${n1(A)} ${u}². Find its volume.`, pic:sPic(q, "solid", { scn:{ skip:["Lf*", "Lx*", "Lr*"] } }),
    slips:[{ x:A + q.L, msg:"Multiply the area by the length. Don’t add it." }, { x:A * q.L / 2, msg:"The area is already found, so there is nothing to halve." }, { x:A, msg:"That is only one slice, 1 " + u + " thick." }, { x:A * A * q.L, msg:"The area is used only once." }], why:() => `One slice, 1 ${u} thick, has a volume of ${n1(A)} ${u}³. There are ${n1(q.L)} slices: ${n1(A)} × ${n1(q.L)} = ${n1(V)} ${u}³.` }, sEarly(level) ? pFace(q) : {})));
}
/* ---------- boxes ---------- */
function pBox(level){
  let q = null; for(let t = 0; t < 60 && !q; t++){ const u = pick(["cm", "cm", "m", "mm"]), x = level === "sweet" ? { w:rnd(4, 9), d:rnd(2, 5), h:rnd(2, 6) } : { w:rnd(7, 12), d:rnd(3, 8), h:rnd(3, 9) }; Object.assign(x, { tab:2, k:"bx", u }); if(SF.okQ(x).ok && new Set([x.w, x.d, x.h]).size === 3) q = x; } if(!q) return null;
  const R = SF.derive(q), { w, d, h } = q, V = R.V;
  return ONE(sModel(q, R, "<ans", "solid", { cat:"sp-box", key:"box", unit:u3S(R), pre:"Volume =", ans:V, dp:null, q:"Find the volume of this rectangular prism.", pic:sPic(q, "solid", { scn:{ plain:true } }), same:false,
    slips:[{ x:w * d, msg:"That is only the area of the base. Multiply by the height as well." }, { x:w * h, msg:"That is only the area of the front. Multiply by the third length as well." }, { x:d * h, msg:"That is only the area of one side. Multiply by the third length as well." }, { x:w + d + h, msg:"Multiply the three lengths. Don’t add them." }, { x:2 * (w * d + w * h + d * h), msg:"That is the surface area. The volume is length × width × height." }, { x:V / 2, msg:"There is nothing to halve in a rectangular prism." }],
    why:() => `One layer has a volume of ${w} × ${d} = ${n1(R.A)}, and there are ${h} layers: ${n1(R.A)} × ${h} = ${n1(V)} ${u3S(R)}.` }));
}
/* ---------- other prisms ---------- */
function pPrism(level, c0, o){
  o = o || {}; const c = c0 || pick(level === "sweet" ? ["tri"] : level === "mild" ? ["tri", "trap", "ell"] : ["tri", "trap", "para", "ell"]), big = level === "medium" || level === "spicy";
  const q = sQ(2, { set:{ s2:"pr", num:big ? "dec" : "whole" }, ok:(x, R) => x.c === c && (big || SF.isInt(R.A)) && (level !== "spicy" || !SF.isInt(R.A) || x.c === "ell" || x.c === "para") }); if(!q) return null;
  const R = SF.derive(q), u = R.u, base = { cat:"sp-prism", key:"prism:" + q.c, pic:sPic(q, "solid"), dp:null, why:() => pWork(q, R) }, S = pSlips(q, R);
  if(sEarly(level)) return MULTI(sModel(q, R, "<ans", "solid", Object.assign(base, pFace(q), { ans:[R.A, R.V], labs:["Area of the cross-section =", "Volume ="], units:[u2S(R), u3S(R)], q:`Find the area of the cross-section, then the <b>volume</b> of this ${SF.PF[q.c].nm}.`, slips:[S.filter(z => !/cross-section|length/.test(z.msg)).map(z => ({ x:z.x / q.L, msg:z.msg })), S] })));
  return ONE(sModel(q, R, "<ans", "solid", Object.assign(base, { unit:u3S(R), pre:"Volume =", ans:R.V, q:`Find the volume of this ${SF.PF[q.c].nm}.`, slips:S })));
}
/* ---------- which working? ---------- */
function pWhich(level, c0){
  const c = c0 || pick(level === "mild" ? ["tri", "ell", "trap"] : ["trap", "para", "ell", "tri"]), q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.c === c && SF.isInt(R.A) }); if(!q) return null;
  const R = SF.derive(q), p = q.p, L = n1(q.L), v = n1, O = {
    tri:() => [[`½ × ${v(p.b)} × ${v(p.h)} × ${L}`, null], [`${v(p.b)} × ${v(p.h)} × ${L}`, "A triangle is half of a rectangle."], [`½ × ${v(p.b)} × ${v(p.h)} + ${L}`, "Multiply the area by the length. Don’t add it."], [`½ × (${v(p.b)} + ${v(p.h)}) × ${L}`, "The area of a triangle is ½ × base × height."]],
    trap:() => [[`½ × (${v(p.a)} + ${v(p.b)}) × ${v(p.h)} × ${L}`, null], [`(${v(p.a)} + ${v(p.b)}) × ${v(p.h)} × ${L}`, "The ½ is missing from the area of the trapezium."], [`½ × ${v(p.a)} × ${v(p.b)} × ${v(p.h)} × ${L}`, "Add the parallel sides. Don’t multiply them."], [`${v(p.a)} × ${v(p.h)} × ${L}`, "The two parallel sides aren’t the same length."]],
    para:() => [[`${v(p.b)} × ${v(p.h)} × ${L}`, null], [`${v(p.b)} × ${v(p.s)} × ${L}`, `${v(p.s)} ${R.u} is the sloping side, not the perpendicular height.`], [`½ × ${v(p.b)} × ${v(p.h)} × ${L}`, "A parallelogram isn’t halved."], [`${v(p.b)} × ${v(p.h)} × ${v(p.s)} × ${L}`, "The sloping side isn’t needed."]],
    ell:() => [[`(${v(p.a)} × ${v(p.h)} + ${v(p.w - p.a)} × ${v(p.b)}) × ${L}`, null], [`${v(p.w)} × ${v(p.h)} × ${L}`, "That fills in the missing corner."], [`(${v(p.a)} × ${v(p.h)} + ${v(p.w)} × ${v(p.b)}) × ${L}`, "The two rectangles overlap, so one part is counted twice."], [`(${v(p.a)} + ${v(p.h)} + ${v(p.w)} + ${v(p.b)}) × ${L}`, "Those are only some of the sides, added. Find the area of the L-shape."]]
  }[c]();
  return MC(sModel(q, R, "face", "solid", { cat:"sp-which", key:"which:" + c, calc:true, two:true, q:`Which working gives the volume of this ${SF.PF[c].nm}?`, pic:sPic(q, "solid"), opts:O.map(x => x[0]), whys:O.map(x => x[1]), why:() => pWork(q, R) }));
}
/* ---------- spot the mistake ---------- */
function pMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(level === "sweet" ? ["see", "half"] : level === "mild" ? ["see", "half", "area"] : level === "medium" ? ["slope", "half", "over"] : ["over", "slope", "trap"]);
  if(k === "see"){ const q = sQ(2, { set:{ s2:"bx" }, u:"cm", ok:x => x.w * x.d * x.h <= 90 }); if(!q) return null; const R = SF.derive(q), n = q.w * q.d + q.w * q.h + q.d * q.h;
    return MC(sModel(q, R, "layer", "solid", { cat:"sp-mis", key:"m:see", two:true, q:`${who} says that there are ${n} cubes in this box. What went wrong?`, pic:sPic(q, "solid"), opts:[`${who} counted the squares on the three faces we can see`, "Nothing: that is right", `${who} counted only the bottom layer`, `${who} added the three lengths`], why:() => `${q.w * q.d} + ${q.w * q.h} + ${q.d * q.h} = ${n} counts the squares on the faces. Count one layer and multiply: ${q.w} × ${q.d} × ${q.h} = ${R.V} cubes.` })); }
  const c = { half:"tri", area:"tri", slope:"para", over:"ell", trap:"trap" }[k], q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.c === c && SF.isInt(R.A) }); if(!q) return null; const R = SF.derive(q), p = q.p, L = n1(q.L), v = n1, u3 = u3S(R);
  const W = { half:[`${v(p.b)} × ${v(p.h)} × ${L} = ${v(p.b * p.h * q.L)}`, "The area of the triangle needs a ½", ["Nothing: that is right", "The lengths should be added", "It should be multiplied by ⅓"]],
    area:[`½ × ${v(p.b)} × ${v(p.h)} = ${v(R.A)}`, `That is only the area of the triangle: multiply by ${L}`, ["Nothing: that is right", "The ½ should not be there", `It should be ½ × ${v(p.b)} × ${v(p.h)} + ${L}`]],
    slope:[`${v(p.b)} × ${v(p.s)} × ${L} = ${v(p.b * p.s * q.L)}`, `${v(p.s)} ${R.u} is the sloping side: use ${v(p.h)} ${R.u}`, ["Nothing: that is right", "The area of a parallelogram needs a ½", "The lengths should be added"]],
    over:[`(${v(p.a)} × ${v(p.h)} + ${v(p.w)} × ${v(p.b)}) × ${L} = ${v((p.a * p.h + p.w * p.b) * q.L)}`, "One part of the L-shape is counted twice", ["Nothing: that is right", "A corner that isn’t there is counted", "The two areas should be multiplied"]],
    trap:[`${v(p.a)} × ${v(p.h)} × ${L} = ${v(p.a * p.h * q.L)}`, `That uses only the longer parallel side: use half of ${v(p.a)} + ${v(p.b)}`, ["Nothing: that is right", "The height should be the sloping side", `It should be ${v(p.a)} × ${v(p.b)} × ${L}`]] }[k];
  return MC(sModel(q, R, "face", "solid", { cat:"sp-mis", key:"m:" + k, two:true, q:`For the volume of this ${SF.PF[c].nm}, ${who} writes ${W[0]} ${u3}. What went wrong?`, pic:sPic(q, "solid"), opts:[W[1]].concat(W[2]), why:() => pWork(q, R) }));
}
/* ---------- doubled lengths ---------- */
function pDbl(level){
  const V0 = 4 * rnd(4, 25), T = { L:["The length of a prism is doubled, and its cross-section stays the same.", 2, [[4, "Only one length is doubled."], [8, "Only one length is doubled."]], "There are twice as many slices, so it is 2 times as big."],
    h3:["The height of a rectangular prism is made 3 times as big. Its length and its width stay the same.", 3, [[9, "Only one length changes."], [27, "Only one length changes."], [6, "Only one length changes."]], "There are 3 times as many layers, so it is 3 times as big."],
    two:["The length and the width of a rectangular prism are both doubled. Its height stays the same.", 4, [[2, "Two lengths are doubled."], [8, "The height stays the same."]], "The base is 2 × 2 = 4 times as big, and there are just as many layers."],
    all:["Every length of a rectangular prism is doubled.", 8, [[2, "All three lengths are doubled."], [4, "That is for an area. A volume has three lengths in it."], [6, "2 × 2 × 2 is 8, not 6."]], "All three lengths are doubled: 2 × 2 × 2 = 8 times as big."],
    half:["The length of a rectangular prism is doubled, and its width is halved. Its height stays the same.", 1, [[2, "The width changes as well."], [4, "One length is doubled and the other one is halved."], [.5, "The length changes as well."]], "Twice as long and half as wide: 2 × ½ = 1, so the volume doesn’t change."],
    all3:["Every length of a rectangular prism is made 3 times as long.", 27, [[3, "All three lengths change."], [9, "That is for an area. A volume has three lengths in it."]], "All three lengths change: 3 × 3 × 3 = 27 times as big."] };
  const k = pick(level === "medium" ? ["L", "h3", "two", "all"] : ["all", "half", "all3", "two"]), [t, m, sl, w] = T[k];
  return ONE({ cat:"sp-dbl", key:"dbl:" + k, unit:"cm³", pre:"Volume =", ans:V0 * m, dp:null, q:`${t} Its volume was ${V0} cm³. What is it now?`, slips:sl.map(([x, msg]) => ({ x:V0 * x, msg })).concat(m === 1 ? [] : [{ x:V0, msg:"A length has changed, so the volume changes." }]), why:() => `${w} ${n1(m)} × ${V0} = ${n1(V0 * m)} cm³.` });
}
