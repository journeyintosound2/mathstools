/* =====================================================================
   COMPOSITE SOLIDS AND CAPACITY (scope com) — Layer by Layer (ENG.lbl),
   tabs 4 and 5. Two solids joined: volumes just add; a hole taken away;
   which working; cover or fill, three jobs to sort; mL, L and kL; how
   many litres; concrete, soil and air, and what they cost; the depth of
   the water; half as deep isn't always half full; spot the mistake; and
   back from a volume to a height, a radius or a depth.
   ===================================================================== */
const JOINS = { cb:["box", "cylinder"], cc:["big cylinder", "small cylinder"], hb:["box", "half cylinder"], tb:["box", "triangular prism"] };
/* nothing too thin for its labels */
const fitS = s => s.k === "pipe" ? s.h / s.R <= 2.4 && s.r / s.R >= .4 : s.k === "bh" ? s.r >= 1.5 && 2 * s.r / Math.min(s.w, s.d) >= .4 : s.k === "cb" || s.k === "cc" ? s.h / s.r <= 2.7 : true;
function jQ(level, pool, o){ const k = pick(pool); return lQ(4, level, Object.assign({ set:{ s4:["pipe", "bh"].includes(k) ? "hole" : "join" }, ok:x => x.s.k === k && fitS(x.s) }, o || {})); }
/* ---------- two solids joined ---------- */
function kAdd(level, k0){
  const k = k0 || pick(level === "sweet" ? ["tb", "cb"] : level === "mild" ? ["cb", "cc", "tb", "hb"] : level === "medium" ? ["hb", "cb", "cc"] : ["hb", "cc", "cb"]), q = jQ(level, [k]); if(!q) return null;
  const R = LB.derive(q), u = lU(R), nm = `${/^[aeiou]/i.test(R.D.nm) ? "an" : "a"} ${R.D.nm}`;
  if(level === "sweet"){
    const e = [R.lV, R.uV, R.V], pi = R.pi;
    return MULTI(lModel(q, R, "<ans", "solid", { cat:"vc-add", ans:e.map(exV), e, labs:[cap(R.D.low) + " =", cap(R.D.up) + " =", "Volume ="], units:[u, u, u], dp:pi ? 1 : null, set:{ ans:"both", dp:1 }, q:`This solid is ${nm}. Find each volume, then add them.${pi ? " Give each answer to 1 decimal place." : ""}`, pic:lPic(q),
      slips:[[{ e:R.uV, msg:`That is the ${R.D.up}.` }], [{ e:R.lV, msg:`That is the ${R.D.low}.` }, { e:EXq(2 * R.uV.a, 2 * R.uV.b), msg:k === "tb" ? "The front of it is a triangle: half of base × height." : "" }, k === "cb" ? { e:EXq(0, 2 * q.s.r * q.s.h), msg:"The area of a circle is π × r²." } : { x:-1 }].filter(x => x.msg), lSlips(q, R)],
      why:() => lWork(q, R) + (pi ? ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${LB.fx(exV(x), 1)}`).join(", ")}.` : "") }));
  }
  return VQ("vc-add", level, q, `This solid is ${nm}. Find its volume.`);
}
/* the two volumes are given: is anything lost where they touch? */
function kGiven(level){
  const k = pick(["cb", "cc"]), q = jQ(level === "sweet" ? "sweet" : "mild", [k]); if(!q) return null; const R = LB.derive(q), u = lU(R), a = rd(exV(R.lV), 1), b = rd(exV(R.uV), 1), c = rd(PIN * q.s.r * q.s.r, 1), ans = rd(a + b, 1);
  return ONE(lModel(q, R, "apart", "solid", { cat:"vc-add", key:"given" + k, unit:u, pre:"Volume =", ans, dp:null, q:`On its own, the ${R.D.low} holds ${vsL(a)} ${u} and the ${R.D.up} holds ${vsL(b)} ${u}. They are joined, and the circle where they touch has an area of ${vsL(c)} ${lU2(R)}. What is the volume of the new solid?`, pic:lPic(q),
    slips:[{ x:rd(a + b - 2 * c, 1), msg:"That is for a surface area. Nothing is hidden when we measure space, so volumes just add." }, { x:rd(a + b - c, 1), msg:"No space is lost where they touch: volumes just add." }, { x:rd(Math.abs(a - b), 1), msg:"Joined together, they hold both amounts." }], why:() => `No space is lost where they touch, so the volumes just add: ${vsL(a)} + ${vsL(b)} = ${vsL(ans)} ${u}. (The hidden circles only matter for surface area.)` }));
}
/* ---------- a hole taken away ---------- */
function kHole(level, k0){
  const k = k0 || pick(["pipe", "bh"]), q = jQ(level, [k], { u:"cm" }); if(!q) return null; const R = LB.derive(q), u = lU(R);
  if(level === "sweet"){ const e = [R.wV, R.hV, R.V];
    return MULTI(lModel(q, R, "<ans", "solid", { cat:"vc-hole", ans:e.map(exV), e, labs:["Before the hole =", "The hole =", "What is left ="], units:[u, u, u], dp:1, set:{ ans:"both", dp:1 }, q:`A hole goes right through this ${R.D.wh}. Find the volume before the hole, the volume of the hole, then what is left. Give each answer to 1 decimal place.`, pic:lPic(q),
      slips:[[{ e:R.hV, msg:"That is the hole." }], [{ e:R.wV, msg:"That is the whole solid." }], lSlips(q, R)], why:() => lWork(q, R) + ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${LB.fx(exV(x), 1)}`).join(", ")}.` })); }
  return VQ("vc-hole", level, q, k === "pipe" ? "How much plastic is in this pipe? Find the volume of the part that isn’t hollow." : "A round hole goes right through this wooden block. What volume of wood is left?");
}
/* ---------- which working? ---------- */
function kWhich(level){
  const k = pick(level === "sweet" ? ["cb", "tb"] : level === "mild" ? ["cb", "pipe", "tb"] : ["hb", "pipe", "bh"]), q = jQ("sweet", [k]); if(!q) return null; const R = LB.derive(q), s = q.s, n = vsL, B = s.w ? `${n(s.w)} × ${n(s.d)} × ${n(s.H || s.h)}` : "", C = (r, h) => `π × ${n(r)}² × ${n(h)}`, r2 = (r, h) => `2 × π × ${n(r)} × ${n(h)}`;
  const D = {
    cb:{ o:[`${B} + ${C(s.r, s.h)}`, `${B} + ${C(s.r, s.h)} − 2 × π × ${n(s.r)}²`, `${B} + ${C(s.r, s.h + s.H)}`, `${B} + ${r2(s.r, s.h)}`], y:[null, "Nothing is taken away where they touch: that is only for surface area.", "The cylinder starts at the top of the box.", "The area of a circle is π × r²."] },
    tb:{ o:[`${B} + ½ × ${n(s.w)} × ${n(s.t)} × ${n(s.d)}`, `${B} + ${n(s.w)} × ${n(s.t)} × ${n(s.d)}`, `${B} + ½ × ${n(s.w)} × ${n(s.t + s.H)} × ${n(s.d)}`, `${n(s.w)} × ${n(s.d)} × ${n(s.H + (s.t || 0))}`], y:[null, "The front of the top piece is a triangle: half of base × height.", "The triangle’s height is only the part above the box.", "That fills the whole box around it."] },
    hb:{ o:[`${B} + ½ × ${C(s.w / 2, s.d)}`, `${B} + ${C(s.w / 2, s.d)}`, `${B} + ½ × ${C(s.w, s.d)}`, `${B} + ½ × ${r2(s.w / 2, s.d)}`], y:[null, "The top is half of a cylinder.", `${n(s.w)} is the diameter of the curved top.`, "The area of a circle is π × r²."] },
    pipe:{ o:[`${C(s.R, s.h)} − ${C(s.r, s.h)}`, `π × (${n(s.R)} − ${n(s.r)})² × ${n(s.h)}`, `${C(s.R, s.h)} + ${C(s.r, s.h)}`, `${r2(s.R, s.h)} − ${r2(s.r, s.h)}`], y:[null, "Square each radius first, then take away.", "The hole is empty: take it away.", "The area of a circle is π × r²."] },
    bh:{ o:[`${B} − ${C(s.r, s.h)}`, `${B} + ${C(s.r, s.h)}`, `${B} − ${r2(s.r, s.h)}`, `${B} − π × ${n(s.r)}²`], y:[null, "The hole is empty: take it away.", "The area of a circle is π × r².", "That takes away an area. The hole goes all the way through, so it is a volume."] } }[k];
  return MC(lModel(q, R, R.D.hole ? "solid" : "apart", "solid", { cat:"vc-which", key:"which" + k, calc:true, two:true, q:`Which working gives the volume of this ${R.D.nm}?`, pic:lPic(q), opts:D.o, whys:D.y, why:() => lWork(q, R) }));
}
/* ---------- cover or fill? three jobs to sort ---------- */
const THING = { pool:"a swimming pool", tank:"a rainwater tank", fish:"a fish tank", trough:"a water trough", feed:"a horse trough", skip:"a skip bin", steps:"two concrete steps", pipe:"a concrete pipe", stand:"a stand for a statue", shed:"a shed", cheese:"a wedge of cheese" };
function kSort(level){
  const c = pick({ sweet:["fish", "tank", "trough"], mild:["pool", "feed", "shed", "skip"], medium:["steps", "pipe", "skip", "stand"], spicy:["pipe", "stand", "cheese", "steps"] }[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, F = C.cf.filter(x => x[1] === "f").map(x => lc(x[0])), K = C.cf.filter(x => x[1] === "c").map(x => lc(x[0]));
  return SORTQ(lModel(q, R, "solid", "solid", { cat:"vc-sort", key:"sort" + c, only:["solid", "cover"], view:"Cover or fill?", scn:{ skip:["L*"] }, pic:lPic(q, null, { scn:{ skip:["L*"] } }), q:`This is ${THING[c]}. Here are three jobs to do with it. Does each one <b>cover</b> a surface, or <b>fill</b> a space?`,
    why:() => `Covering is an area, in ${lU2(R)}: ${andJ(K)}. Filling is a volume, in ${lU(R)}: ${andJ(F)}.` }), C.cf);
}
/* ---------- mL, L and kL ---------- */
function kUnit(level){
  const n = vsL, T = {
    a:() => { const v = 50 * rnd(5, 19); return { q:`A glass jug holds ${n(v)} cm³ of water. How many millilitres is that?`, a:v, u:"mL", s:[[v / 1000, "That is how many litres."], [v * 10, "1 cm³ holds exactly 1 mL."], [v / 10, "1 cm³ holds exactly 1 mL."]], w:`1 cm³ holds 1 mL, so ${n(v)} cm³ holds ${n(v)} mL.` }; },
    b:() => { const v = 250 * rnd(3, 19); return { q:`A vase holds ${n(v)} cm³ of water. How many litres is that?`, a:v / 1000, u:"L", s:[[v, "That is how many millilitres."], [v / 100, "1000 cm³ make 1 litre, not 100."], [v / 10, "1000 cm³ make 1 litre."], [v / 1e6, "Divide by 1000 once."]], w:`1000 cm³ make 1 litre: ${n(v)} ÷ 1000 = ${n(v / 1000)} L.` }; },
    c:() => { const v = pick([1.5, 2.4, 3.5, 4.5, 12, 7.5, 2.25]); return { q:`A water tank holds ${n(v)} m³. How many litres is that?`, a:v * 1000, u:"L", s:[[v * 10, "A cubic metre holds much more than that: 10 layers, with 100 litres in each."], [v * 100, "100 litres is only one layer of a cubic metre. There are 10 layers."], [v / 1000, "A litre is much smaller than a cubic metre, so there are more of them: multiply."], [v * 1e6, "That is how many millilitres."]], w:`1 m³ holds 1000 litres: ${n(v)} × 1000 = ${n(v * 1000)} L.` }; },
    d:() => { const v = pick([500, 1200, 2500, 3600, 18000, 45000, 750]); return { q:`A tank holds ${n(v)} litres. How many cubic metres is that?`, a:v / 1000, u:"m³", s:[[v * 1000, "A cubic metre is bigger than a litre, so there are fewer of them: divide."], [v / 100, "1 m³ holds 1000 litres, not 100."], [v / 10, "1 m³ holds 1000 litres, not 10."], [v / 1e6, "Divide by 1000 once."]], w:`1 m³ holds 1000 litres: ${n(v)} ÷ 1000 = ${n(v / 1000)} m³.` }; },
    e:() => { const v = pick([32000, 48000, 56000, 75000, 28500, 90000]); return { q:`A swimming pool holds ${n(v)} litres. How many kilolitres is that?`, a:v / 1000, u:"kL", s:[[v * 1000, "A kilolitre is 1000 litres, so there are fewer of them: divide."], [v / 100, "1 kL is 1000 L."], [v, "Kilo means 1000: 1 kL is 1000 L."]], w:`1 kL is 1000 L: ${n(v)} ÷ 1000 = ${n(v / 1000)} kL. That is also ${n(v / 1000)} m³.` }; },
    f:() => { const v = pick([1.25, 1.5, 2, .6, .75, 3.2]); return { q:`A bottle holds ${n(v)} litres. How many cubic centimetres is that?`, a:v * 1000, u:"cm³", s:[[v * 100, "1 litre is 1000 cm³, not 100."], [v * 10, "1 litre is 1000 cm³."], [v / 1000, "A cubic centimetre is much smaller than a litre: multiply."]], w:`1 litre is 1000 cm³: ${n(v)} × 1000 = ${n(v * 1000)} cm³.` }; },
    g:() => { const v = pick([2, 3, 4, .5, 1.5, 2.5]); return { q:`A box has a volume of ${n(v)} m³. How many cubic centimetres is that?`, a:v * 1e6, u:"cm³", s:[[v * 100, "1 m is 100 cm, but a cubic metre is 100 cm long, wide and high."], [v * 1000, "That is how many litres."], [v * 10000, "That is for square metres: a cubic metre is 100 × 100 × 100."]], w:`1 m³ is 100 × 100 × 100 = ${n(1e6)} cm³: ${n(v)} × ${n(1e6)} = ${n(v * 1e6)} cm³.` }; },
    h:() => { const m = 250 * rnd(1, 3), k = pick([4, 6, 8, 12]); return { q:`A tank in a kitchen holds ${n(k * m)} cm³ of water. How many ${m} mL glasses can it fill?`, a:k, u:"", s:[[k * m / 1000, "That is how many litres. How many glasses is it?"], [k * 1000, "1 cm³ is 1 mL already."]], w:`${n(k * m)} cm³ is ${n(k * m)} mL, and ${n(k * m)} ÷ ${m} = ${k} glasses.` }; }
  };
  const k = pick({ sweet:["a", "b", "c", "f"], mild:["b", "c", "d", "f"], medium:["d", "e", "g", "h"], spicy:["g", "e", "d", "h"] }[level]), D = T[k](), ans = rd(D.a, 6);
  return ONE({ cat:"vc-unit", key:"unit" + k, unit:D.u, pre:D.u ? "" : "Glasses =", ans, dp:null, q:D.q, slips:D.s.map(([x, msg]) => ({ x, msg })), why:() => D.w });
}
/* ---------- how many litres? ---------- */
const litOf = R => R.val / (R.u === "cm" ? 1000 : 1 / 1000);
function holdSlips(q, R){
  const f = R.u === "cm" ? 1 / 1000 : 1000, L = litOf(R), out = [{ x:R.val, msg:`That is the volume in ${lU(R)}. Now change it to litres.` }], add = (x, msg) => out.push({ x, msg });
  if(R.u === "m"){ add(R.val * 10, "1 m³ holds 1000 litres, not 10."); add(R.val * 100, "1 m³ holds 1000 litres, not 100."); } else { add(R.val / 100, "1000 cm³ make 1 litre, not 100."); add(R.val / 10, "1000 cm³ make 1 litre, not 10."); }
  if(q.c === "pool"){ add((q.a + q.D) / 2 * q.l * q.w * f, `The water is ${vsL(q.g)} m below the top, so it isn’t that deep.`); add((q.D - q.g) * q.l * q.w * f, "The floor slopes, so it isn’t that deep all the way along."); add((q.a - q.g) * q.l * q.w * f, "The floor slopes: it is deeper at the other end."); add(2 * R.val * f, "Did you halve? The face is a trapezium."); }
  if(q.c === "fish") add(q.w * q.d * q.h * f, `It is only filled to ${q.g} cm below the top.`);
  if(q.c === "feed"){ add(q.a * q.h * q.d * f, "The end is a trapezium, not a rectangle."); add(2 * R.val * f, "Did you halve? The end is a trapezium."); }
  if(q.c === "trough"){ add(2 * L, "It is half of a cylinder."); add(4 * L, `That uses the diameter. The radius is ${vsL(R.r)}.`); }
  if(q.c === "tank"){ add(4 * L, `That uses the diameter. The radius is ${vsL(R.r)}.`); add(2 * PIN * R.r * q.h * f, "The area of a circle is π × r²."); }
  return out;
}
function kHold(level, c0){
  const c = c0 || pick({ sweet:["fish", "tank"], mild:["fish", "tank", "trough", "feed"], medium:["trough", "feed", "tank", "pool"], spicy:["pool", "trough", "pool"] }[level]), q = lCtx(c, lGiv(level)); if(!q) return null;
  const R = LB.derive(q), C = R.C, D = q.giv === "d" ? `a diameter of ${vsL(2 * R.r)} ${R.u}` : `a radius of ${vsL(R.r || 0)} ${R.u}`, L = litOf(R), dp = R.pi ? R.u === "m" ? 0 : 1 : null, cv = R.u === "cm" ? `÷ 1000` : `× 1000`;
  return ONE(lModel(q, R, "cube", "solid", { cat:"vc-hold", key:"hold" + c, ans:L, dp, e:null, unit:"litres", pre:"It holds", hint:dp === 0 ? "Give your answer to the nearest litre." : null, set:{ ans:"both", dp:1 }, q:C.ask(q, D) + (dp === 0 ? " Answer to the nearest litre." : dp === 1 ? " Answer to 1 decimal place." : ""), pic:lPic(q),
    slips:holdSlips(q, R), why:() => `${lWork(q, R)} In litres: ${br(exT(R.V))} ${cv} ${R.pi ? "≈" : "="} ${dp == null ? vsL(L) : LB.fx(L, dp)} L.` }));
}
/* ---------- concrete, soil and air ---------- */
function kMake(level, c0){
  const c = c0 || pick({ sweet:["skip", "cheese"], mild:["skip", "steps", "shed", "cheese"], medium:["pipe", "steps", "stand", "cheese", "shed"], spicy:["stand", "pipe", "stand"] }[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, m = LB.money, sl = lSlips2(q, R);
  if(q.rate) return ONE(lModel(q, R, "<ans", "solid", { cat:"vc-make", key:"make" + c, money:true, ans:R.cost, dp:2, pre:"Cost =", unit:"", post:"", set:{ ans:"both", dp:1 }, q:C.ask(q) + " Answer to the nearest cent.", pic:lPic(q, null, c === "pipe" ? { scn:{ skip:["Lr", "LR"] } } : {}),
    slips:sl.map(x => ({ x:exV(x.e) * q.rate, msg:x.msg })).concat([{ x:R.val, msg:"That is the volume. Now find what it costs." }]), why:() => `${lWork(q, R)} Cost: ${br(exT(R.V))} × ${m(q.rate)} ${R.pi ? "≈" : "="} ${m(R.cost)}.` }));
  return AREA(lModel(q, R, "<ans", "solid", { cat:"vc-make", key:"make" + c, level, e:R.V, unit:lU(R), pre:"Volume =", q:C.ask(q), pic:lPic(q), slips:sl, why:() => lWork(q, R), exact0:true }));
}
function lSlips2(q, R){
  const out = [], add = (a, b, msg) => out.push({ e:EXq(a, b), msg }), A = R.A, s = R.s;
  if(A) add(A.a, A.b, "That is the area of the uniform face. Now multiply by the length.");
  if(q.c === "skip"){ add(q.a * q.h * q.d, 0, "The side is a trapezium, not a rectangle."); add(2 * R.V.a, 0, "Did you halve? The side is a trapezium."); }
  if(q.c === "steps"){ add(4 * q.w * q.h * q.d, 0, "That fills the empty corner above the bottom step too."); add(2 * q.w * q.h * q.d, 0, "The top step goes all the way down to the ground."); }
  if(q.c === "shed"){ add(q.w * q.h * q.d, 0, "Don’t forget the space under the roof."); add((q.w * q.h + q.w * q.t) * q.d, 0, "The top of the front is a triangle: half of base × height."); add((q.w * q.h + q.w * (q.h + q.t) / 2) * q.d, 0, "The triangle’s height is only the part above the walls."); }
  if(q.c === "cheese"){ add(0, q.r * q.r * q.h, `That is the whole cheese. The wedge is ${q.th}° out of 360°.`); add(0, q.r * q.r * q.h * q.th / 180, "A full turn is 360°, not 180°."); }
  if(q.c === "pipe"){ add(0, q.R * q.R * q.h, "The inside is empty: take it away."); add(0, (q.R - q.r) * (q.R - q.r) * q.h, "Square each radius first, then take away."); add(0, (q.R * q.R + q.r * q.r) * q.h, "The inside is empty: take it away, don’t add it."); }
  if(q.c === "stand"){ add(R.lV.a, R.lV.b, "That is only the box."); add(R.uV.a, R.uV.b, "That is only the cylinder."); add(R.lV.a, R.uV.b * (s.h + s.H) / s.h, "The cylinder starts at the top of the box."); }
  return out;
}
/* ---------- the depth of the water ---------- */
/* a fish tank with its water at a depth to find: the picture is to scale */
function tankQ(w, d, h, dep){ const q = { tab:5, c:"fish", w, d, h, g:h - dep, u:"cm", giv:"r", ord:[0, 1, 2] }; return LB.okQ(q).ok ? q : null; }
const wPic = (q, o) => lPic(q, "level", Object.assign({ hide:{}, aria:"A tank with water in it" }, o || {}));
function kDepth(level){
  const n = vsL, k = pick(level === "spicy" ? ["cyl", "rise", "move"] : ["pour", "rise", "pour"]);
  if(k === "cyl" || k === "move"){
    const r = pick([5, 6, 8, 10, 12]);
    if(k === "cyl"){ const L = pick([1, 2, 3, 5]), v = L * 1000, h = v / (PIN * r * r); if(h < 3 || h > 40) return null;
      return ONE({ cat:"vc-depth", key:"cyl", unit:"cm", pre:"Depth =", ans:h, dp:1, q:`${L === 1 ? "1 litre" : L + " litres"} of water ${L === 1 ? "is" : "are"} poured into a cylinder with a radius of ${r} cm. How deep is the water? Answer to 1 decimal place.`, slips:[{ x:L / (PIN * r * r), msg:"Change the litres to cm³ first: 1 L is 1000 cm³." }, { x:v / (2 * PIN * r), msg:"Divide by the area of the circle, π × r²." }, { x:v / (r * r), msg:"The area of the circle is π × r²: the π is missing." }, { x:v / (PIN * 4 * r * r), msg:`${r} cm is the radius already.` }], why:() => `${L} L is ${n(v)} cm³. The base is π × ${r}² = ${r * r}π cm², so the depth is ${n(v)} ÷ (${r * r} × π) ≈ ${n(rd(h, 1))} cm.` }); }
    const h = rnd(6, 20), w = pick([20, 25, 30]), d = pick([15, 20]), x = PIN * r * r * h / (w * d); if(x < 1.5 || x > 25) return null;
    return ONE({ cat:"vc-depth", key:"move", unit:"cm", pre:"Depth =", ans:x, dp:1, q:`A cylinder with a radius of ${r} cm is filled with water to a depth of ${h} cm. All of the water is poured into an empty tank with a base ${w} cm by ${d} cm. How deep is the water in the tank? Answer to 1 decimal place.`, slips:[{ x:r * r * h / (w * d), msg:"The area of the circle is π × r²: the π is missing." }, { x:2 * PIN * r * h / (w * d), msg:"The area of a circle is π × r², not 2 × π × r." }, { x:h, msg:"The tank’s base isn’t the same size, so the water isn’t as deep." }], why:() => `The water: π × ${r}² × ${h} = ${r * r * h}π cm³. It doesn’t change when it is poured. The tank’s base is ${w} × ${d} = ${n(w * d)} cm², so the depth is ${r * r * h}π ÷ ${n(w * d)} ≈ ${n(rd(x, 1))} cm.` });
  }
  const w = pick([40, 50, 60, 80]), d = pick([20, 25, 30, 40]), h = pick([30, 35, 40, 45]);
  if(k === "pour"){ const dep = pick([10, 15, 20, 25, 12, 18]), v = w * d * dep, L = v / 1000; if(dep >= h - 3 || !Number.isInteger(rd(L * 10, 6))) return null; const q = tankQ(w, d, h, dep); if(!q) return null; const R = LB.derive(q);
    return ONE(lModel(q, R, "solid", "area", { cat:"vc-depth", key:"pour", show:["miss"], after:true, only:["area", "ans", "cube", "conv"], view:"Check it forwards", unit:"cm", pre:"Depth =", ans:dep, dp:null, q:`This tank is ${w} cm long and ${d} cm wide. ${n(L)} litres of water are poured in. How deep is the water?`, pic:wPic(q),
      slips:[{ x:L / (w * d), msg:"Change the litres to cm³ first: 1 L is 1000 cm³." }, { x:v / w, msg:"Divide by the width as well: the base is an area." }, { x:v / d, msg:"Divide by the length as well: the base is an area." }, { x:L * 100 / (w * d), msg:"1 litre is 1000 cm³, not 100." }, { x:v / (w + d), msg:"The base is length × width." }], why:() => `${n(L)} L is ${n(v)} cm³. The base is ${w} × ${d} = ${n(w * d)} cm², so the depth is ${n(v)} ÷ ${n(w * d)} = ${dep} cm.` })); }
  const rise = pick([2, 3, 4, 5, 1.5, 2.5]), v = w * d * rise, dep = pick([15, 20]), q = tankQ(w, d, h, dep); if(!q) return null;
  return ONE({ cat:"vc-depth", key:"rise", unit:"cm³", pre:"Volume =", ans:v, dp:null, q:`This tank is ${w} cm long and ${d} cm wide, and it has some water in it. A rock is lowered in until it is under the water, and the water rises ${n(rise)} cm. What is the volume of the rock?`, pic:lPic(q, "level", { scn:{ skip:["Lh*"] }, aria:"A tank with water in it" }),
    slips:[{ x:v / 1000, msg:"That is in litres. The rock’s volume is in cm³." }, { x:w * d, msg:`That is the area of the base. The water went up ${n(rise)} cm.` }, { x:2 * (w + d) * rise, msg:"The water that moved is a flat box: length × width × rise." }], why:() => `The rock takes up as much space as the water it lifts: a flat box ${w} cm by ${d} cm and ${n(rise)} cm high. ${w} × ${d} × ${n(rise)} = ${n(v)} cm³.` });
}
/* ---------- half as deep: is it half full? ---------- */
function kHalf(level){
  const c = pick(level === "sweet" ? ["tank", "trough"] : ["pool", "trough", "feed", "tank"]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, nm = c === "pool" ? "pool" : c === "tank" ? "tank" : "trough", full = C.at(q, R.m.max), pc = Math.round(C.at(q, R.m.max / 2) / full * 100), keys = ["less", "same", "more"], sh = { pool:"The floor of this pool slopes.", trough:"This trough is half of a cylinder.", feed:"The ends of this trough are trapeziums.", tank:"This tank is a cylinder standing up." }[c];
  return MC(lModel(q, R, "drag", "drag", { cat:"vc-half", key:"half" + c, after:true, only:["drag"], view:"Fill it and empty it", q:`${sh} The water is half as deep${c === "pool" ? " at the deep end" : ""} as the ${nm}. Is the ${nm} half full?`, pic:lPic(q, "halfq", { set:{ pred:true }, aria:`A ${nm} with water in it to half of its depth` }),
    opts:["It is less than half full", "It is exactly half full", "It is more than half full"], right:keys.indexOf(C.half), keep:true, whys:[c === "tank" ? "Every layer of a cylinder is the same size." : null, c === "tank" ? null : "The layers aren’t all the same size: the ones at the bottom are smaller.", c === "tank" ? "Every layer of a cylinder is the same size." : "The layers at the bottom are the small ones."], why:() => `${C.hw}${C.half === "same" ? "" : ` It is only ${pc}% full.`}` }));
}
/* ---------- how long does it take to fill? ---------- */
function kFill(level){
  const w = pick([40, 50, 60, 80, 100]), d = pick([30, 40, 50]), h = pick([30, 40, 50]), L = w * d * h / 1000, rate = pick([4, 5, 6, 8, 10, 12]); if(L % rate) return null; const q = tankQ(w, d, h, h - 5); if(!q) return null;
  return ONE({ cat:"vc-hold", key:"fill", unit:"minutes", pre:"Time =", ans:L / rate, dp:null, q:`This tank is ${w} cm long, ${d} cm wide and ${h} cm high. A hose pours in ${rate} litres every minute. How many minutes does it take to fill the empty tank to the top?`, pic:lPic(q, "solid"),
    slips:[{ x:w * d * h / rate, msg:"Change the volume to litres first: 1000 cm³ make 1 litre." }, { x:L, msg:`That is how many litres. The hose gives ${rate} litres a minute.` }, { x:L * rate, msg:"Divide by the litres each minute, don’t multiply." }, { x:w * d * h / 100 / rate, msg:"1000 cm³ make 1 litre, not 100." }], why:() => `${w} × ${d} × ${h} = ${vsL(w * d * h)} cm³, which is ${vsL(L)} litres. ${vsL(L)} ÷ ${rate} = ${vsL(L / rate)} minutes.` });
}
/* ---------- spot the mistake ---------- */
function kMis(level){
  const who = pick(NAMESP), n = vsL, k = pick(level === "sweet" ? ["touch", "unit"] : level === "mild" ? ["touch", "unit", "start", "add"] : level === "medium" ? ["ring", "half", "start", "deep"] : ["ring", "half", "deep", "litre"]);
  if(k === "unit" || k === "litre"){ const c = k === "unit" ? "tank" : "trough", q = lCtx(c); if(!q) return null; const R = LB.derive(q), v = rd(R.val, k === "unit" ? 2 : 0), bad = k === "unit" ? v * 100 : v / 100;
    return MC(lModel(q, R, "cube", "cube", { cat:"vc-mis", key:"m:" + k, after:true, only:["cube1", "cube"], two:true, view:"How much is a litre?", q:k === "unit" ? `A tank has a volume of ${vsL(v)} m³. ${who} says that it holds ${vsL(rd(bad, 2))} litres. What went wrong?` : `A trough has a volume of ${vsL(v)} cm³. ${who} says that it holds ${vsL(rd(bad, 2))} litres. What went wrong?`,
      opts:k === "unit" ? ["1 m³ holds 1000 litres, not 100", "Nothing: that is right", "1 m³ holds 10 litres, not 100", "It should be divided by 100"] : ["1 litre is 1000 cm³, not 100 cm³", "Nothing: that is right", "It should be multiplied by 100", "1 litre is 10 cm³"], why:() => k === "unit" ? `10 × 10 × 10 = 1000 litres in a cubic metre: ${vsL(v)} × 1000 = ${vsL(rd(v * 1000, 0))} L.` : `10 × 10 × 10 = 1000 cm³ in a litre: ${vsL(v)} ÷ 1000 = ${vsL(rd(v / 1000, 3))} L.` })); }
  if(k === "deep"){ const q = lCtx("pool"); if(!q) return null; const R = LB.derive(q);
    return MC(lModel(q, R, "area", "solid", { cat:"vc-mis", key:"m:" + k, two:true, q:`The floor of this pool slopes. ${who} says it holds ${n(q.l)} × ${n(q.w)} × ${n(q.D)} = ${n(rd(q.l * q.w * q.D, 4))} m³ when it is full to the top. What went wrong?`, pic:lPic(q), opts:[`It is only ${n(q.D)} m deep at one end: the side is a trapezium`, "Nothing: that is right", "It should be halved", `It should use ${n(q.a)} m instead of ${n(q.D)} m`], why:() => `Full to the top: ½ × (${n(q.a)} + ${n(q.D)}) × ${n(q.l)} × ${n(q.w)} = ${n(rd((q.a + q.D) / 2 * q.l * q.w, 4))} m³.` })); }
  const kk = k === "ring" ? "pipe" : k === "half" ? "hb" : k === "add" ? "bh" : pick(["cb", "cc"]), q = jQ("sweet", [kk]); if(!q) return null; const R = LB.derive(q), s = q.s, u = lU(R), M = (text, opts, why, stop) => MC(lModel(q, R, stop || "solid", "solid", { cat:"vc-mis", key:"m:" + k, two:true, q:text, pic:lPic(q), opts, why:() => (why ? why + " " : "") + lWork(q, R) }));
  if(k === "touch") return M(`${who} adds the two volumes, then takes away the two circles where they touch, 2 × π × ${n(s.r)}². What went wrong?`, ["No space is lost where they touch: volumes just add", "Nothing: that is right", "Only one circle should be taken away", "The circles should be added on"], "Hidden faces only matter for surface area.", "apart");
  if(k === "start"){ const Hh = s.H + s.h; return M(`For the ${R.D.up}, ${who} writes π × ${n(s.r)}² × ${n(Hh)}. What went wrong?`, [`Its height is only ${n(s.h)} ${R.u}: it starts on top of the ${R.D.low}`, "Nothing: that is right", `It should be 2 × π × ${n(s.r)} × ${n(Hh)}`, `Its height is ${n(s.H)} ${R.u}`], "", "apart"); }
  if(k === "ring") return M(`For this pipe, ${who} writes π × (${n(s.R)} − ${n(s.r)})² × ${n(s.h)}. What went wrong?`, [`Each radius is squared first: ${n(s.R)}² − ${n(s.r)}²`, "Nothing: that is right", "The two radii should be added", "The hole should be added on"], `${n(s.R)}² − ${n(s.r)}² = ${n(rd(s.R * s.R - s.r * s.r, 4))}, but (${n(s.R)} − ${n(s.r)})² is only ${n(rd((s.R - s.r) * (s.R - s.r), 4))}.`);
  if(k === "half") return M(`For the curved top of this solid, ${who} writes ½ × π × ${n(s.w)}² × ${n(s.d)}. What went wrong?`, [`${n(s.w)} ${R.u} is the diameter: the radius is ${n(s.w / 2)} ${R.u}`, "Nothing: that is right", "It is a whole cylinder, so the ½ isn’t needed", `It should be multiplied by ${n(s.H)}, not ${n(s.d)}`]);
  return M(`${who} adds the volume of the hole to the volume of the box. What went wrong?`, ["The hole is empty: take it away", "Nothing: that is right", "The hole should be counted twice", "The hole doesn’t change the volume"]);
}
/* ---------- back from a volume ---------- */
function kBack(level){
  const k = pick(level === "medium" ? ["dep", "litcan", "dep", "tri"] : ["up", "hole", "litcan", "up", "hole", "need"]), n = vsL;
  if(k === "dep"){ const w = pick([40, 50, 60]), d = pick([20, 25, 30, 40]), h = pick([20, 25, 30, 35, 40, 45]), L = w * d * h / 1000; if(!Number.isInteger(rd(L * 10, 6))) return null;
    return ONE({ cat:"vc-back", key:"b:dep", unit:"cm", pre:"Height =", ans:h, dp:null, q:`A fish tank has to hold exactly ${vsL(L)} litres when it is full. Its base is ${w} cm by ${d} cm. How high must it be?`, slips:[{ x:L / (w * d), msg:"Change the litres to cm³ first." }, { x:L * 100 / (w * d), msg:"1 litre is 1000 cm³, not 100." }, { x:L * 1000 / w, msg:"Divide by the width of the base as well." }, { x:L * 1000 / (w + d), msg:"The base is length × width." }], why:() => `${vsL(L)} L is ${vsL(L * 1000)} cm³. The base is ${w} × ${d} = ${vsL(w * d)} cm², and ${vsL(L * 1000)} ÷ ${vsL(w * d)} = ${h} cm.` }); }
  if(k === "litcan"){ const r = pick([4, 5, 6, 7]), L = pick([1, 1, 2, .5]), v = L * 1000, h = v / (PIN * r * r); if(h < 4 || h > 32) return null;
    return ONE({ cat:"vc-back", key:"b:litcan", unit:"cm", pre:"Height =", ans:h, dp:1, q:`A can has to hold ${L === 1 ? "exactly 1 litre" : `exactly ${L} litres`}. Its radius is ${r} cm. How high must it be? Answer to 1 decimal place.`, slips:[{ x:L / (PIN * r * r), msg:"Change the litres to cm³ first." }, { x:v / (2 * PIN * r), msg:"Divide by the area of the circle, π × r²." }, { x:v / (r * r), msg:"The area of the circle is π × r²: the π is missing." }, { x:v / (PIN * r), msg:"Square the radius." }], why:() => `${L} L is ${vsL(v)} cm³. The base is π × ${r}² = ${r * r}π cm², and ${vsL(v)} ÷ (${r * r} × π) ≈ ${n(rd(h, 1))} cm.` }); }
  if(k === "need"){ const w = pick([2, 2.5, 3, 4]), l = pick([4, 5, 6]), v = pick([2, 3, 4, 6]), cm = v / (w * l) * 100; if(!Number.isInteger(rd(cm * 2, 6)) || cm > 40) return null;
    return ONE({ cat:"vc-back", key:"b:need", unit:"cm", pre:"Depth =", ans:cm, dp:null, q:`${v} m³ of concrete is poured to make a flat slab ${l} m long and ${n(w)} m wide. How thick is the slab, in <b>centimetres</b>?`, slips:[{ x:cm / 100, msg:"That is in metres. The question asks for centimetres." }, { x:v * l * w, msg:"Volume = area × thickness, so divide to go back." }, { x:cm * 10, msg:"1 m is 100 cm." }], why:() => `The slab covers ${l} × ${n(w)} = ${n(l * w)} m². ${v} ÷ ${n(l * w)} = ${n(rd(cm / 100, 5))} m, which is ${n(cm)} cm.` }); }
  if(k === "tri"){ const q = jQ("sweet", ["tb"]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = R.V.a, L = R.lV.a, A = rd(V0 / s.d, 6);
    return ONE(backM(q, R, { Lw:n(s.w) + " " + R.u, Ld:"?" }, { cat:"vc-back", key:"b:tri", only:["solid", "apart", "low", "up", "ans"], unit:R.u, pre:"Length =", ans:s.d, q:`The front of this solid is the same all the way through, and it has an area of ${n(A)} ${lU2(R)}. The volume is ${n(V0)} ${lU(R)}. How long is the solid?`, slips:[{ x:V0 * A, msg:"Volume = area × length, so divide to go back." }, { x:L / A, msg:"Use the whole volume, not only the box." }], why:() => `The front is one uniform face, so ${n(A)} × length = ${n(V0)}, and ${n(V0)} ÷ ${n(A)} = ${n(s.d)} ${R.u}.` })); }
  if(k === "up"){ const q = jQ("sweet", [pick(["cb", "cc"])]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = exT(R.V), u = R.u, cb = s.k === "cb";
    return ONE(backM(q, R, { Lh:"?" }, { cat:"vc-back", key:"b:up" + s.k, only:["solid", "apart", "low", "up", "ans"], unit:u, pre:"Height =", ans:s.h, q:`This ${R.D.nm} has a volume of exactly ${V0} ${lU(R)}. How high is the ${R.D.up}?`, slips:[{ x:cb ? R.uV.b / (2 * s.r) : R.V.b / (s.r * s.r), msg:cb ? "Divide by the area of the circle, π × r²." : "Take the big cylinder away first." }, { x:s.h + s.H, msg:`That is the height of the whole solid.` }, { x:s.h * s.r, msg:"Square the radius, then divide." }], why:() => `The ${R.D.low}: ${R.lT} = ${exT(R.lV)}. Take it away: ${exT(R.uV)} is left. The circle is π × ${n(s.r)}² = ${exT(EXq(0, s.r * s.r))}, so the height is ${exT(R.uV)} ÷ ${exT(EXq(0, s.r * s.r))} = ${n(s.h)} ${u}.` })); }
  const q = jQ("sweet", [pick(["pipe", "bh"])]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = exT(R.V), u = R.u;
  return ONE(backM(q, R, { Lr:"?" }, { cat:"vc-back", key:"b:hole" + s.k, only:["solid", "whole", "core", "ans"], unit:u, pre:"Radius =", ans:s.r, q:`A round hole goes right through this ${R.D.wh}. What is left has a volume of exactly ${V0} ${lU(R)}. What is the radius of the hole?`, slips:[{ x:s.r * s.r, msg:"That is r². Take the square root." }, { x:2 * s.r, msg:"That is the diameter." }, { x:s.r * s.r * s.h, msg:"That is the volume of the hole, without the π. Divide by its length, then take the square root." }], why:() => `Before the hole: ${eq2(R.wT, exT(R.wV))}. The hole is ${exT(R.hV)} ${lU(R)}. Divide by its length: ${exT(R.hV)} ÷ ${n(s.h)} = ${exT(EXq(0, s.r * s.r))}, so r² = ${n(s.r * s.r)} and r = ${n(s.r)} ${u}.` }));
}
