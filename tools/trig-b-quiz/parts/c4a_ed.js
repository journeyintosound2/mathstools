/* =====================================================================
   ELEVATION AND DEPRESSION — "identify and describe angles of elevation
   and depression" and "solve practical problems". The sightings are the
   Look Up, Look Down tool's own (its contexts, its numbers, its keys).
   The model: the tool's tab 1 (up or down, from the horizontal, alternate
   angles) for ANOTHER sighting when the question is about naming the
   angle; the tool's tab 2 (sketch it, find the right triangle, move the
   angle in, lift it out, solve it) or tab 3 (two sightings) for THIS
   question, stopping before the answer, whose figures read "?".
   ===================================================================== */
const LUC = q => LU.CTX2I[q.ctx];
/* a sighting from the tool: o = { look, find, eye ("yes" | "no" | "mix"), ang ("deg" | "min"), dp, not:[ctx ids], only:[ctx ids], test(q, R) } */
function gen2(o){
  o = o || {};
  const set = luSet(2, { look:o.look || "mix", find:o.find || "mix", eye:o.eye || "mix", ang:o.ang || "deg", dp:o.dp || 1, ar:o.ar || "deg" });
  for(let t = 0; t < 300; t++){
    const q = LU.makeQ(2, set);
    if(!q || q.tab !== 2 || !LU.okQ(q).ok) continue;
    if(o.find && o.find !== "mix" && q.find !== o.find) continue;
    if(o.not && o.not.includes(q.ctx)) continue;
    if(o.only && !o.only.includes(q.ctx)) continue;
    if(o.eye === "yes" && !q.e) continue;
    if(o.eye === "no" && q.e) continue;
    const R = LU.derive(q);
    /* never an answer that is already a number in the words: it reads as an echo, and the model would show it */
    const ansS = q.find === "side" ? r10(R.ans, set.dp).toFixed(set.dp) : String(Math.round(R.ans));
    if(new RegExp("(^|[^\\d.])" + ansS.replace(".", "\\.") + "(?![\\d])").test(String(R.c.text(R)).replace(/<[^>]+>/g, " "))) continue;
    if(q.find === "side"){ if(edgy(R.ans, set.dp)) continue; if(R.ans >= 1000 && set.dp > 1) continue; }
    else if(set.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
const lookW = R => R.c.look === "up" ? "elevation" : "depression";
/* the picture of a sighting, from the tool's numbers: the known lengths, ? for what is asked, the angle or θ */
function sightOf(R, o){
  o = o || {};
  const up = R.c.look === "up", e = up ? (R.e || 0) : 0, T = R.T, lab = {}, u = R.u ? " " + R.u : "", kn = R.kn || {};
  Object.keys(kn).forEach(k => { lab[k] = vs(kn[k]) + u; });
  if(R.find === "side"){ lab[R.wq] = "?"; lab[R.wq + "c"] = PB.COL.unk; lab.ang = R.as; }
  else { lab.ang = "θ"; }
  if(e) lab.e = vs(e) + u;
  const obj = R.c.scene, target = { lighthouse:"ship", balcony:"car", plane:"runway", lookout:"tent" }[obj] || "boat";
  return PB.sight(Object.assign({ fs:18, look:R.c.look, obj, target, d:T.adj, H:up ? T.opp + e : T.opp, e, lab, angCol:o.wrong ? PB.COL.mark : null,
    aria:`A side view: ${up ? "looking up at" : "looking down at"} ${up ? R.c.top : "the " + R.c.tgt}, with the angle of ${lookW(R)}` }, o));
}
/* which side of the sighting's triangle is which, in words (the tool's) */
const sw = (R, r) => LU.sideWord(R, r);
/* ---------- the working, in words ---------- */
function edSideWhy(R, dp){
  const A = R.as, fn = R.fn, kT = vs(R.kvT), u = R.u ? " " + R.u : "", xr = fx(R.x, dp), down = R.c.look === "down", e = R.e;
  let t = "";
  if(R.subE) t += `The triangle starts at eye level: its vertical side is ${vs(R.kv)} − ${vs(e)} = ${kT}${u}. `;
  if(down) t += `The angle of depression moves down to the ${R.c.tgt} (alternate angles), inside the triangle. `;
  t += `From the ${A} angle, ${sw(R, R.kr)} (${kT}${u}) is the ${NAME[R.kr]} and ${sw(R, R.wr)} is the ${NAME[R.wr]}: ${ratioWords(fn)} is ${fn}. `;
  t += R.mode === "mul" ? `${fn} ${A} = x ÷ ${kT}, so x = ${kT} × ${fn} ${A} ≈ ${xr}${u}.` : `${fn} ${A} = ${kT} ÷ x, so x = ${kT} ÷ ${fn} ${A} ≈ ${xr}${u}.`;
  if(R.addE) t += ` That is the height above ${R.hand ? "the hand" : "eye level"}: add the ${vs(e)}${u} below it, ${fx(R.x, 2)} + ${vs(e)} ≈ ${fx(R.ans, dp)}${u}.`;
  return t;
}
function edAngWhy(R, ar){
  const fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), u = R.u ? " " + R.u : "", e = R.e;
  let t = "";
  if(R.subE){ const H = R.byR.opp; t += `The triangle starts at eye level: its vertical side is ${vs(H.v)} − ${vs(e)} = ${vs(H.t)}${u}. `; }
  t += `From θ, ${sw(R, R.top)} (${vt}${u}) is the ${NAME[R.top]} and ${sw(R, R.bot)} (${vb}${u}) is the ${NAME[R.bot]}, so ${fn} θ = ${vt} ÷ ${vb} and θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(R.ans, 2)}°`;
  t += ar === "min" ? `, which is ${angS(nearestMin(R.ans))} to the nearest minute.` : `, which is ${Math.round(R.ans)}° to the nearest degree.`;
  return t + ` The angle of ${lookW(R)} is measured from the horizontal.`;
}
/* ---------- the usual slips ---------- */
function edSideSlips(R){
  const a = R.av, kT = R.kvT, fn = R.fn, mul = R.mode === "mul", e = R.e || 0, add = R.addE ? e : 0, f = R.fv, A = R.as;
  const val = (ff, k) => (mul ? k * ff : k / ff) + add;
  const slips = [];
  slips.push({ x:val(FN[fn](90 - a), kT), msg:`That uses 90° − ${A}, the angle from the vertical. Angles of elevation and depression are measured from the horizontal.` });
  slips.push({ x:(mul ? kT / f : kT * f) + add, msg:mul ? `You divided. x is on top: ${fn} ${A} = x ÷ ${vs(kT)}, so multiply.` : `You multiplied. x is underneath: ${fn} ${A} = ${vs(kT)} ÷ x, so x = ${vs(kT)} ÷ ${fn} ${A}.` });
  slips.push({ x:f / kT + add, msg:`That's ${fn} ${A} ÷ ${vs(kT)}: the ratio upside down.` });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => slips.push({ x:val(FN[g](a), kT), msg:`That uses ${g}. From the ${A} angle the two sides here are the ${NAME[R.kr]} and the ${NAME[R.wr]}: that's ${fn}.` }));
  if(R.addE){ slips.push({ x:R.x, msg:`That's the height above ${R.hand ? "the hand" : "eye level"}. Add the ${vs(e)} m below it.` }); slips.push({ x:R.x - e, msg:`The ${R.hand ? "hand" : "eye"} height is added on, not taken away: the triangle sits on top of it.` }); }
  if(R.subE) slips.push({ x:val(f, R.kv), msg:`The triangle starts at eye level, so its vertical side is ${vs(R.kv)} − ${vs(e)} = ${vs(kT)} m, not ${vs(R.kv)} m.` });
  const nudges = [{ x:val(radV[fn](a), kT), msg:RADMSG }];
  const f2 = rd(f, 2); if(f2 > 0) nudges.push({ x:val(f2, kT), msg:EARLYMSG(`${fn} ${A}`) });
  return { slips, nudges };
}
function edAngSlips(R){
  const r = R.rv, fn = R.fn, th = R.ans, slips = [], nudges = [];
  slips.push({ x:90 - th, msg:"That's the angle from the vertical (90° − θ). Angles of elevation and depression are measured from the horizontal." });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => { if(g !== "tan" && r > 1) return; slips.push({ x:INV[g](r), msg:`That's ${g}⁻¹. The two sides you have are the ${NAME[R.top]} and the ${NAME[R.bot]}: that's ${fn}, so use ${fn}⁻¹.` }); });
  if(R.subE){ const B = R.byR, vt = B[R.top].q === "H" ? B[R.top].v : R.vt, vb = B[R.bot].q === "H" ? B[R.bot].v : R.vb;
    if(fn === "tan" || vt / vb <= 1) slips.push({ x:INV[fn](vt / vb), msg:`The triangle starts at eye level: take the eye height off the height first (${vs(B.opp.v)} − ${vs(R.e)} = ${vs(B.opp.t)} m).` }); }
  const rad = fn === "tan" ? Math.atan(r) : r <= 1 ? radInv[fn](r) : NaN;
  if(isFinite(rad)) nudges.push({ x:rad, msg:RADMSG });
  const r2 = rd(r, 2); if(r2 > 0 && (fn === "tan" || r2 <= 1)) nudges.push({ x:INV[fn](r2), msg:EARLYMSG(`${vs(R.vt)} ÷ ${vs(R.vb)}`) });
  return { slips, nudges };
}
/* the model for a sighting question */
const stopSide = level => level === "sweet" ? "calc" : "eq";
const modelED = (g, level, stop) => ({ eng:"lul", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, est:false }), stop:stop || stopSide(level),
  maskV:["x", "cres", "ans", "rA", "dms", "a1"], view:"Find the triangle, then solve it", ctx:g.q.ctx });
/* the model on ANOTHER sighting (tab 1: up or down, from the horizontal) */
/* tab 1's own angles must never be the question's answer, or the picture hands it over */
const modelTab1 = (stop, avoid) => { let q; for(let t = 0; t < 60; t++){ q = LU.makeQ(1, luSet(1)); const R0 = LU.derive(q);
    if(avoid == null || ([R0.up.a, R0.dn.a].every(v => Math.abs(Math.round(v) - avoid) >= 4)
      && ![R0.up.H, R0.up.d, R0.dn.h, R0.dn.d].some(v => Math.round(v) === avoid))) break; }
  return { eng:"lul", mq:q, R:LU.derive(q), set:luSet(1), stop:stop || "last", view:"Up or down: from the horizontal" }; };

/* ---------- which angle is it? (marked angles, letters) ---------- */
const UPOBJ = { tree:"tree", building:"building", flag:"flagpole" };
function edName(level){
  const up = level === "sweet" ? Math.random() < .7 : Math.random() < .5, P = pick(LU.PEOPLE), N = P[0];
  let pic, q, why, right;
  if(up){
    const obj = pick(["tree", "building", "flag"]), e = pick([1.5, 1.6, 1.7]), H = obj === "building" ? rnd(8, 11) : rnd(6, 9), d = rnd(Math.round(H * .9), Math.round(H * 1.4));
    const kinds = level === "sweet" ? ["elev", "vert", "top"] : ["elev", "vert", "top", "feet"];
    const L = {}, ls = "ABCD".slice(0, kinds.length).split(""), map = shuffle(ls); kinds.forEach((k, i) => { L[k] = map[i]; });
    pic = PB.sight({ look:"up", obj, d, H, e, lab:{}, marks:kinds.map(k => ({ k, lab:L[k] })), aria:`${N} looks up at the top of a ${UPOBJ[obj]}; angles ${ls.join(", ")} are marked` });
    q = `${N} looks up at the top of the ${UPOBJ[obj]}. Which angle is the angle of elevation?`;
    right = L.elev;
    why = `The angle of elevation is measured from the horizontal (the dashed line at eye level) up to the line of sight: angle ${L.elev}. Angle ${L.vert} is from the vertical; angle ${L.top} is at the top of the ${UPOBJ[obj]}${L.feet ? `; angle ${L.feet} starts at the ground, not at the eyes` : ""}.`;
    return MC(Object.assign({ cat:"ed-name", q, pic, opts:ls, right:ls.indexOf(right), keep:true, row:true, why:() => why }, level === "sweet" || level === "mild" ? modelTab1() : {}));
  }
  const obj = pick(["cliff", "lighthouse"]), H = rnd(30, 60), d = rnd(Math.round(H * 1.3), Math.round(H * 2.4)), tgt = obj === "cliff" ? "boat" : "ship";
  const kinds = ["dep", "face", "boat"], ls = ["A", "B", "C"], map = shuffle(ls), L = {}; kinds.forEach((k, i) => { L[k] = map[i]; });
  const fromBoat = level !== "sweet" && Math.random() < .45;
  pic = PB.sight({ look:"down", obj, d, H, lab:{}, marks:kinds.map(k => ({ k, lab:L[k] })), aria:`${N} looks down from a ${obj} at a ${tgt}; angles A, B and C are marked` });
  if(!fromBoat){
    q = `${N} looks down from the top of the ${obj} at a ${tgt}. Which angle is the angle of depression?`;
    right = L.dep;
    why = `The angle of depression is measured from the horizontal at the top down to the line of sight: angle ${L.dep}. Angle ${L.face} is from the vertical (the ${obj === "cliff" ? "cliff face" : "lighthouse wall"}); angle ${L.boat} is the angle of elevation from the ${tgt} (it is equal to the angle of depression, by alternate angles, but it is not the angle of depression).`;
  } else {
    q = `Someone on the ${tgt} looks up at ${N} on top of the ${obj}. Which angle is the angle of elevation?`;
    right = L.boat;
    why = `From the ${tgt}, the angle of elevation is measured from the horizontal there (the ${obj === "cliff" ? "sea" : "water"}) up to the line of sight: angle ${L.boat}. Angle ${L.dep} is ${N}'s angle of depression (the same size, by alternate angles); angle ${L.face} is from the vertical.`;
  }
  return MC(Object.assign({ cat:"ed-name", q, pic, opts:ls, right:ls.indexOf(right), keep:true, row:true, why:() => why }, level === "sweet" || level === "mild" ? modelTab1() : {}));
}
/* ---------- the angle of depression equals the angle of elevation from below ---------- */
function edEqual(level){
  const reason = level !== "sweet" && Math.random() < .5;
  const ctx = pick([
    { obj:"cliff", top:"the top of a cliff", tgt:"a boat", tgtT:"the boat", topT:"the top of the cliff", H:[25, 80] },
    { obj:"lighthouse", top:"the lamp room of a lighthouse", tgt:"a ship", tgtT:"the ship", topT:"the lamp room", H:[25, 55] },
    { obj:"balcony", top:"a balcony", tgt:"a parked car", tgtT:"the car", topT:"the balcony", H:[8, 30] },
    { obj:"lookout", top:"a lookout", tgt:"a tent", tgtT:"the tent", topT:"the lookout", H:[60, 200] }]);
  const a = rnd(12, 58), H = rnd(ctx.H[0], ctx.H[1]), d = H / tanD(a), dep = Math.random() < .6;
  const marks = [{ k:dep ? "boat" : "dep", lab:"?" }];
  const lab = dep ? { ang:`${a}°` } : {};
  const pic = PB.sight({ look:"down", obj:ctx.obj, d, H, lab:dep ? lab : {}, marks:dep ? marks : [{ k:"dep", lab:"?" }], aria:"A side view looking down from a height" });
  const pic2 = !dep ? PB.sight({ look:"down", obj:ctx.obj, d, H, lab:{}, marks:[{ k:"dep", lab:"?" }, { k:"boat", lab:`${a}°` }] }) : pic;
  if(reason){
    const pr = PB.sight({ look:"down", obj:ctx.obj, d, H, lab:{}, marks:[{ k:"dep", lab:"p" }, { k:"boat", lab:"q" }] });
    return MC(Object.assign({ cat:"ed-equal", q:`From ${ctx.top}, the angle of depression of ${ctx.tgt} is p. From ${ctx.tgtT}, the angle of elevation of ${ctx.topT} is q. Why is p = q?`, pic:pr,
      opts:["Alternate angles: the two horizontals are parallel", "Vertically opposite angles", "Corresponding angles on the two verticals", "The angles in a triangle add to 180°"], two:true,
      why:() => "The horizontal at the top and the horizontal at the bottom are parallel. The line of sight crosses both, in a Z, so p and q are alternate angles, and alternate angles on parallel lines are equal." }, modelTab1("swap")));
  }
  const q = dep ? `From ${ctx.top}, the angle of depression of ${ctx.tgt} is ${a}°. What is the angle of elevation of ${ctx.topT} from ${ctx.tgtT}?`
    : `From ${ctx.tgt}, the angle of elevation of ${ctx.top} is ${a}°. What is the angle of depression of ${ctx.tgtT} from ${ctx.topT}?`;
  return ONE(Object.assign({ cat:"ed-equal", q, pic:level === "sweet" || level === "mild" ? (dep ? pic : pic2) : "", ans:a, dp:0, int:true, unit:"°",
    slips:[{ x:90 - a, msg:`That's 90° − ${a}°, the angle from the vertical. Both angles are measured from a horizontal.` }, { x:180 - a, msg:`That's 180° − ${a}°. The two horizontals are parallel, so the angles are alternate angles: equal.` }],
    why:() => `The two horizontals are parallel and the line of sight crosses both, so the angle of depression and the angle of elevation are alternate angles: equal, ${a}°.` }, modelTab1("swap", a)));
}
/* ---------- which sketch matches the words? ---------- */
function edSketch(level){
  const up = Math.random() < .55, g = gen2({ look:up ? "up" : "down", find:"mix", eye:up ? (level === "sweet" ? "no" : "mix") : "mix", not:["plane"] }), R = g.R;
  const words = R.c.text(R);
  const base = { W:300, Hh:200, fs:20 };
  const opts = [sightOf(R, base)], kinds = up ? (R.e ? ["vert", "ground", "top"] : ["vert", "top"]) : ["vert", "boatv"];
  kinds.forEach(k => opts.push(sightOf(R, Object.assign({ variant:k }, base))));
  const at = R.hand ? "hand" : "eyes";
  const what = up ? (R.e ? `at the ${at}, between the dashed horizontal and the line of sight` : "on the ground, between the horizontal and the line of sight")
    : `at the top, between the horizontal and the line of sight down to the ${R.c.tgt}`;
  const other = gen2({ look:R.c.look, find:"side", eye:R.e ? "yes" : "no", not:[R.c.id] }) || g;
  return MC(Object.assign({ cat:"ed-sketch", q:`Which sketch matches the words? <span class="qCtx">“${words}”</span>`, opts, pics:true, two:true,
    why:() => `The angle of ${lookW(R)} is ${what}${R.e ? `. The triangle starts at the ${at}, with the ${R.hand ? "hand" : "eye"} height underneath` : ""}. Never from the vertical.` },
    level === "sweet" || level === "mild" ? Object.assign(modelED(other, level, "lift"), { view:"Sketch it first (another sighting)" }) : {}));
}
/* ---------- find a height or a distance ---------- */
function edSide(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen2({ find:"side", look:o.look, eye:o.eye, ang:o.ang || "deg", dp, not:o.not }), R = g.R, sl = edSideSlips(R);
  const showPic = o.pic != null ? o.pic : level === "sweet";
  return ONE(Object.assign({ cat:R.subE || R.addE ? "ed-eye" : "ed-side", q:`${R.c.text(R)} Give your answer ${dpWords(dp)}.`, pic:showPic ? sightOf(R) : "",
    ans:rd(R.ans, dp), dp, unit:R.u, slips:sl.slips, nudges:sl.nudges, why:() => edSideWhy(R, dp) }, modelED(g, level)));
}
/* ---------- find the angle ---------- */
function edAng(level, o){
  o = o || {};
  const ar = o.ar || "deg", g = gen2({ find:"ang", look:o.look, eye:o.eye, ar, not:o.not }), R = g.R, sl = edAngSlips(R);
  const showPic = o.pic != null ? o.pic : level === "sweet";
  const q = `${R.c.text(R)} Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.`;
  const base = Object.assign({ cat:"ed-ang", q, pic:showPic ? sightOf(R) : "", slips:sl.slips, nudges:sl.nudges, why:() => edAngWhy(R, ar) }, modelED(g, level, level === "sweet" ? "inv" : "ratio"));
  if(ar === "min") return DMS(Object.assign(base, { v:R.ans, pre:`angle of ${lookW(R)} ≈` }));
  return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:`angle of ${lookW(R)} ≈` }));
}
/* ---------- which equation finds x? ---------- */
function edEq(level){
  const g = gen2({ find:"side", eye:"no", look:level === "sweet" ? "up" : "mix" }), R = g.R, A = R.as, kT = vs(R.kvT), fn = R.fn, comp = { d:90 - R.a.d - (R.a.m ? 1 : 0), m:R.a.m ? 60 - R.a.m : 0 };
  const E = (op, f, aS) => M(`<i>x</i> = ${op === "×" ? `${kT} × ${f} ${aS}` : op === "÷" ? `${kT} ÷ ${f} ${aS}` : `${f} ${aS} ÷ ${kT}`}`);
  const mul = R.mode === "mul", other = pick(["sin", "cos", "tan"].filter(x => x !== fn));
  const opts = distinct([E(mul ? "×" : "÷", fn, A), E(mul ? "×" : "÷", fn, angS(comp)), E(mul ? "÷" : "×", fn, A), E(mul ? "×" : "÷", other, A)]);
  return MC(Object.assign({ cat:"ed-eq", q:`${R.c.text(R)} Which equation finds the answer, x?`, pic:level === "sweet" || level === "mild" ? sightOf(R) : "", opts, two:true,
    why:() => edSideWhy(R, 1) + ` (${angS(comp)} would be the angle from the vertical.)` }, modelED(g, level, "name")));
}
/* ---------- two sightings that share a side ---------- */
function luCard(q, R, dp){ LU.S.q = q; LU.S.R = R; LU.S.set.dp = dp; return LU.cardParts().slot; }
function edTwo(level, o){
  o = o || {};
  const dp = o.dp || 1, ang = o.ang || "deg";
  let q, R;
  for(let t = 0; t < 200; t++){
    q = LU.makeQ(3, luSet(3, { kind:o.kind || "mix", ang })); R = LU.derive(q);
    if(LU.okQ(q).ok && !edgy(R.ans, dp) && (!o.kind || q.kind === o.kind)) break;
  }
  const set = luSet(3, { kind:q.kind, ang, dp }), u = " m", v = R.vals, slips = [];
  if(q.kind === "walk"){
    slips.push({ x:R.h, msg:"That's the height of the tower, from triangle A. Now use it in triangle B, then take B's distance from A's." });
    slips.push({ x:R.xB, msg:"That's B's distance from the tower. A to B is A's distance take away B's." });
    slips.push({ x:R.D + R.xB, msg:"B is between A and the tower: take B's distance away from A's, don't add it." });
    const h1 = rd(R.h, 1), x1 = h1 / tanD(angV(q.a2)); slips.push({ x:R.D - x1, msg:`You rounded the height to ${V(h1)} before using it again, and that moves the answer. Keep it in the calculator (Ans).` });
  } else if(q.kind === "boats"){
    slips.push({ x:R.d1, msg:"That's the nearer boat's distance from the cliff. Find the further boat's too, then take one from the other." });
    slips.push({ x:R.d2, msg:"That's the further boat's distance from the cliff. The gap between the boats is the difference of the two distances." });
    slips.push({ x:R.d1 + R.d2, msg:"The boats are on the same side of the cliff: the gap is the difference of their distances, not the sum." });
    slips.push({ x:rd(R.d2, 1) - rd(R.d1, 1), msg:"You rounded each distance first, and that moves the answer. Do it in one line, or keep the full values." });
  } else {
    slips.push({ x:R.up, msg:"That's only the part of the second building above the horizontal. Add the first building's height (the part below)." });
    slips.push({ x:R.H1 - R.up, msg:"The top of the second building is above the horizontal: add the part above, don't take it away." });
    slips.push({ x:R.d, msg:"That's the width of the street, from the lower triangle. Use it in the upper triangle next." });
    const d1 = rd(R.d, 1); slips.push({ x:R.H1 + d1 * tanD(angV(q.a2)), msg:`You rounded the street's width to ${V(d1)} before using it again, and that moves the answer. Keep it in the calculator (Ans).` });
  }
  const why = q.kind === "walk" ? `Triangle A: h = ${vs(R.D)} × tan ${R.a1s} ≈ ${fx(R.h, 2)} m. Triangle B: x = h ÷ tan ${R.a2s} ≈ ${fx(R.xB, 2)} m. AB = ${vs(R.D)} − x ≈ ${fx(R.ans, dp)} m.`
    : q.kind === "boats" ? `Each angle of depression moves down to its boat (alternate angles). d₁ = ${vs(R.H)} ÷ tan ${R.a1s} ≈ ${fx(R.d1, 2)} m and d₂ = ${vs(R.H)} ÷ tan ${R.a2s} ≈ ${fx(R.d2, 2)} m, so the boats are d₂ − d₁ ≈ ${fx(R.ans, dp)} m apart.`
    : `Lower triangle: d = ${vs(R.H1)} ÷ tan ${R.a1s} ≈ ${fx(R.d, 2)} m. Upper triangle: h = d × tan ${R.a2s} ≈ ${fx(R.up, 2)} m. The second building is ${vs(R.H1)} + h ≈ ${fx(R.ans, dp)} m tall.`;
  return ONE({ cat:"ed-two", q:`${luCard(q, R, dp)} Give your answer ${dpWords(dp)}.`, pic:"", ans:rd(R.ans, dp), dp, unit:"m", slips, nudges:[], why:() => why,
    eng:"lul", mq:q, R, set, stop:"t2", maskV:["h1", "h2", "c1", "c2", "c3", "ans"], view:"Two right triangles that share a side" });
}
/* ---------- spot the mistake ---------- */
function edMis(level){
  const g = gen2({ find:"side", eye:"mix", dp:1 }), R = g.R, A = R.as, fn = R.fn, kT = vs(R.kvT), mul = R.mode === "mul", who = pick(NAMESP), u = R.u ? " " + R.u : "", e = R.e;
  const kinds = ["vert", "upside", "rad"].concat(R.addE || R.subE ? ["eye", "eye"] : [], level === "spicy" ? ["op"] : []);
  const kind = pick(kinds), comp = angS({ d:90 - R.a.d - (R.a.m ? 1 : 0), m:R.a.m ? 60 - R.a.m : 0 });
  const add = R.addE ? e : 0, ok = mul ? `${kT} × ${fn} ${A}` : `${kT} ÷ ${fn} ${A}`;
  let work;
  if(kind === "vert"){ const v = (mul ? R.kvT * FN[fn](90 - R.av) : R.kvT / FN[fn](90 - R.av)) + add; work = `x = ${mul ? `${kT} × ${fn} ${comp}` : `${kT} ÷ ${fn} ${comp}`}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(kind === "upside"){ const v = R.fv / R.kvT + add; work = `x = ${fn} ${A} ÷ ${kT}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 3)}${u}`; }
  else if(kind === "rad"){ const v = (mul ? R.kvT * radV[fn](R.av) : R.kvT / radV[fn](R.av)) + add; work = `x = ${ok}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(kind === "op"){ const v = (mul ? R.kvT / R.fv : R.kvT * R.fv) + add; work = `x = ${mul ? `${kT} ÷ ${fn} ${A}` : `${kT} × ${fn} ${A}`}${add ? ` + ${vs(e)}` : ""} ≈ ${fx(v, 1)}${u}`; }
  else if(R.addE) work = `x = ${ok} ≈ ${fx(R.x, 1)}${u}, so the answer is ${fx(R.x, 1)}${u}`;
  else { const v = mul ? R.kv * R.fv : R.kv / R.fv; work = `x = ${mul ? `${vs(R.kv)} × ${fn} ${A}` : `${vs(R.kv)} ÷ ${fn} ${A}`} ≈ ${fx(v, 1)}${u}`; }
  const W = { vert:"The angle was measured from the vertical, not the horizontal", upside:"The ratio is upside down", rad:"The calculator was in radians, not degrees",
    eye:R.addE ? "The eye height was left off" : "The eye height wasn't taken off the height first", op:"Multiplying where it should divide (or the other way round)" };
  const pool = ["vert", "upside", "rad", "op"].concat(R.addE || R.subE ? ["eye"] : []).filter(k => k !== kind);
  const opts = [W[kind]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"ed-mis", q:`${who} answered this question: <span class="qCtx">“${R.c.text(R)}”</span> ${who}'s working: <span class="wk">${work}</span>. What went wrong?`, pic:"", opts,
    why:() => edSideWhy(R, 1) }, level === "medium" ? modelED(g, level, "eq") : {}));
}
