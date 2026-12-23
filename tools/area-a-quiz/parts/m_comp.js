/* =====================================================================
   COMPOSITE AREAS (scope comp) — Cut It Up (ENG.ciu). Missing lengths;
   which working; cut a shape your own way on the board, then find its
   area; add the parts or take a part away; parts of circles; shapes with
   curves; shaded areas and paths; plans and costs; spot the mistake; and
   back from an area to a length.
   ===================================================================== */
const CU = ENG.ciu;
const cuDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .25 : .4);
const EASY1 = ["L", "T", "U", "house"], HARD1 = ["step", "corner", "barn", "arrow", "L2"];
function cuS(level, pool, o){
  o = o || {};
  for(let t = 0; t < 500; t++){
    const f0 = pick(pool), f = f0 === "L2" ? "L" : f0, p = CU.parS(f, o.dec != null ? o.dec : cuDec(level)); if(f0 === "L2") p.g = pick([1, 2]);
    const q = { tab:1, f, p, o:{ x:Math.random() < .5, y:!CU.FAM[f].up && f !== "arrow" && Math.random() < .5 }, u:pick(["cm", "m", "m"]), wd:rnd(0, 2) };
    if(!CU.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
function cuC(tab, level, f, o){
  o = o || {};
  for(let t = 0; t < 400; t++){
    const p = tab === 2 ? CU.parC(f, cuDec(level)) : CU.parT(f, cuDec(level)), q = { tab, f, p, u:pick(["cm", "m", "cm"]) };
    if(!CU.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
const U2q = R => R.u + "²";
/* the working, in words: the missing lengths, each part, then the parts put together */
function cuWork(R, w){
  const W = w || R.M.ways[0], G = CU.groupsOf(W), many = W.parts.length > 1, miss = distinct((W.miss || []).map(m => `${m.how} = ${vsN(m.v)}`));
  const parts = G.map(g => `${g.nm} = ${g.t} = ${exT(g.each ? W.parts[g.on[0]].area : g.area)}`), s = CU.sumOf(W), t = exT(W.tot);
  return (miss.length ? `Missing length${miss.length > 1 ? "s" : ""}: ${miss.join(", ")}. ` : "") + (many ? `${cap(parts.join(", "))}. ${s === t ? `Together: ${t}` : `${s} = ${t}`} ${U2q(R)}.` : `${CU.fmT(W.parts[0]) || W.parts[0].fm} = ${t} ${U2q(R)}.`);
}
const cuModel = (q, R, o) => modelOf("ciu", q, R, "<ans", null, "Cut It Up", Object.assign({ key:"cu:" + (q.f || q.c) + (q.tab || "") }, o || {}));
const cuPic = (q, o, step) => ePic("ciu", q, (o || {}).set, step || "shape", Object.assign({ aria:"The shape for this question", H:240, u:15 }, o || {}));
/* wrong areas that come from a known mistake */
function cuSlips(q, R){
  const W = R.M.ways[0], P = W.parts, out = [], add = (e, msg) => { if(e) out.push({ e, msg }); };
  if(q.tab === 1){
    const p = q.p, B = R.M.B, box = B.W * B.H;
    if(q.f === "L") add(EXq(p.w * p.H + p.W * p.h), "That counts the corner twice: the two rectangles overlap. Cut the shape first, then use each piece’s own length.");
    if(q.f === "T") add(EXq(p.W * p.t + p.s * p.H), "That counts one part twice: the stem stops where the top bar starts.");
    if(q.f === "house"){ add(EXq(p.W * p.h + p.W * (p.H - p.h)), "A triangle is half of base × height."); add(EXq(p.W * p.h + p.W * p.H / 2), `The triangle’s height isn’t ${vsN(p.H)}: that is the height of the whole shape.`); }
    if(q.f === "barn") add(EXq(p.W * p.h + (p.W + p.t) / 2 * p.H), `The trapezium’s height isn’t ${vsN(p.H)}: that is the height of the whole shape.`);
    add(EXq(box), "That is the whole rectangle around the shape. Some of it is empty.");
    add(EXq(P.reduce((s, x) => s + x.area.a, 0)), "Is every part added, or is one of them taken away?");
    if(P.length > 1) P.forEach(x => add(x.area, "That is only one of the parts."));
  } else {
    const r = R.M.r, d = R.M.diam, c = P.find(x => x.th != null);
    if(d && c){ const k = P.reduce((s, x) => s + (x.th != null ? x.sg * x.th / 360 : 0), 0), s0 = P.reduce((s, x) => s + (x.th != null ? 0 : x.sg * x.area.a), 0); add(EXq(s0, k * d * d), `That uses the diameter. The radius is half of it: ${vsN(d)} ÷ 2 = ${vsN(r)}.`); }
    if(q.tab === 2 && P.length === 1){ add(EXq(0, r * r), "That is the whole circle. What fraction of a circle is this?"); add(EXq(0, 2 * r * c.th / 360), "That is the length of the curve (2πr). An area is π × radius²."); add(EXq(0, r * r / 2), c.th === 90 ? "That is half of a circle. This is a quarter." : "Is it half of a circle?"); }
    else {
      const all = P.reduce((s, x) => EXq(s.a + x.area.a, s.b + x.area.b), EXq(0, 0));
      if(P.some(x => x.sg < 0)){ add(all, "That adds the hole. The hole isn’t shaded, so take it away."); add(P[0].area, "That is the whole shape. Take the unshaded part away."); add(P.filter(x => x.sg < 0).reduce((s, x) => EXq(s.a + x.area.a, s.b + x.area.b), EXq(0, 0)), "That is only the part that isn’t shaded."); }
      else P.forEach(x => add(x.area, "That is only one of the parts."));
      if(c && !(q.f === "path")){ const w = P.reduce((s, x) => EXq(s.a + x.sg * x.area.a, s.b + (x.th != null ? x.sg * x.r * x.r : 0)), EXq(0, 0)); add(w, "That uses a whole circle. Look at what part of a circle is there."); }
      if(q.f === "path"){ const g = q.p; if(!g.outer) add(EXq((g.l + g.w) * (g.b + g.w) - g.l * g.b), "The path is on both sides, so add its width twice."); else add(EXq((g.l + 2 * g.w) * (g.b + 2 * g.w) - (g.l + g.w) * (g.b + g.w)), "The path is on both sides, so take its width away twice."); }
    }
  }
  return out;
}
/* ---------- a length that isn't marked ---------- */
function cMiss(level){
  const q = cuS(level, level === "sweet" ? ["L", "T", "U"] : ["L", "step", "T", "U"], { ok:q0 => { const R = CU.derive(q0), W = R.M.ways[0], u0 = distinct(W.miss.map(m => m.how)); return u0.length === 1 && !W.miss[0].half; } }); if(!q) return null;
  const R = CU.derive(q), m = R.M.ways[0].miss[0], N = (m.how.match(/[\d.]+/g) || []).map(Number), up = m.ax === "y";
  return ONE(cuModel(q, R, { cat:"ca-miss", stop:"miss", start:"apart", unit:R.u, pre:"Length =", ans:m.v, dp:null, view:"Cut into pieces",
    q:`This shape has been cut into pieces. How long is the edge marked <b class="cUnk">?</b> on the board?`, same:false, pic:cuPic(q, { H:210, u:17 }),
    slips:[{ x:N.reduce((a, b) => a + b, 0), msg:"Is this edge longer than the whole side, or a part of it?" }, { x:Math.max(...N), msg:`That is the whole ${up ? "height" : "width"}. This edge is only part of it.` }].concat(N.filter(n => n !== Math.max(...N)).map(n => ({ x:n, msg:"That is the other part of the side." }))),
    why:() => `Look at the lengths that line up with it: ${m.how} = ${vsN(m.v)} ${R.u}.` }));
}
/* ---------- which working gives the area? ---------- */
function cWork(level){
  const kind = pick(level === "sweet" ? ["L", "house"] : ["L", "house", "path", "ring"]);
  if(kind === "L"){
    const q = cuS(level, ["L"], { dec:false, ok:x => !x.p.g }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, n = vsN;
    const ok = [`${n(p.w)} × ${n(p.H)} + ${n(p.W - p.w)} × ${n(p.h)}`, `${n(p.W)} × ${n(p.h)} + ${n(p.w)} × ${n(p.H - p.h)}`, `${n(p.W)} × ${n(p.H)} − ${n(p.W - p.w)} × ${n(p.H - p.h)}`];
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"Which working gives the area of this shape?", pic:cuPic(q), two:true,
      opts:[pick(ok), `${n(p.w)} × ${n(p.H)} + ${n(p.W)} × ${n(p.h)}`, `${n(p.W)} × ${n(p.H)} − ${n(p.w)} × ${n(p.h)}`, `${n(p.w)} × ${n(p.h)} + ${n(p.W - p.w)} × ${n(p.H - p.h)}`],
      whys:[null, "The two rectangles overlap, so the corner is counted twice.", "The empty corner isn’t that size.", "Those aren’t the lengths of the pieces."], why:() => cuWork(R) }));
  }
  if(kind === "house"){
    const q = cuS(level, ["house"], { dec:false }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, n = vsN, t = p.H - p.h;
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"Which working gives the area of this shape?", pic:cuPic(q), two:true,
      opts:[`${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(t)}`, `${n(p.W)} × ${n(p.h)} + ${n(p.W)} × ${n(t)}`, `${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(p.H)}`, `½ × ${n(p.W)} × ${n(p.H)}`],
      whys:[null, "A triangle is half of base × height.", `The triangle’s height isn’t ${n(p.H)}: that is the height of the whole shape.`, "The bottom part is a rectangle, not part of a triangle."], why:() => cuWork(R) }));
  }
  if(kind === "path"){
    const q = cuC(3, level, "path", { ok:x => !x.p.outer }); if(!q) return null; const R = CU.derive(q), p = q.p, n = vsN;
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"A path goes all the way round a rectangle. Which working gives the area of the path?", pic:cuPic(q), two:true,
      opts:[`${n(p.l + 2 * p.w)} × ${n(p.b + 2 * p.w)} − ${n(p.l)} × ${n(p.b)}`, `${n(p.l + p.w)} × ${n(p.b + p.w)} − ${n(p.l)} × ${n(p.b)}`, `${n(p.l + 2 * p.w)} × ${n(p.b + 2 * p.w)}`, `(${n(2 * p.l)} + ${n(2 * p.b)}) × ${n(p.w)}`],
      whys:[null, "The path is on both sides, so add its width twice.", "That is the path and the inside together.", "That leaves out the four corners of the path."], why:() => cuWork(R) }));
  }
  const q = cuC(3, level, "ring"); if(!q) return null; const R = CU.derive(q), p = q.p, n = vsN;
  return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"shape", start:"shape", q:"Which working gives the shaded area?", pic:cuPic(q), two:true,
    opts:[`π × ${n(p.R)}² − π × ${n(p.r)}²`, `π × ${n(p.R - p.r)}²`, `2 × π × ${n(p.R)} − 2 × π × ${n(p.r)}`, `π × ${n(p.R)}² + π × ${n(p.r)}²`],
    whys:[null, "Square each radius first, then take away.", "Those are the distances around the circles.", "The small circle isn’t shaded, so take it away."], why:() => cuWork(R) }));
}
/* ---------- cut it your own way on the board, then find its area ---------- */
function cCut(level){
  const q = cuS(level, level === "sweet" ? ["L", "T", "house"] : level === "mild" ? ["U", "step", "L", "corner"] : ["step", "corner", "barn", "L2"]); if(!q) return null;
  const R = CU.derive(q), w = level === "sweet" || level === "mild";
  const it = ONE(cuModel(q, R, { cat:"ca-cut", work:true, keepLive:["cut"], start:"cut", stop:w ? "<ans" : ["cut", "apart"], unit:U2q(R), pre:"Area =", ans:R.tot.a, dp:null, view:"Cut it your way",
    q:`Cut this shape into pieces you know: click the dotted lines on the board. Then find its area.`, slips:cuSlips(q, R), why:() => cuWork(it.R) }));
  return it;
}
/* ---------- a straight-sided shape: with a frame at Sweet ---------- */
function cAdd(level){
  const q = cuS(level, level === "sweet" ? ["L", "house", "T"] : level === "spicy" ? ["corner", "barn", "arrow"] : HARD1.concat(level === "mild" ? ["U"] : [])); if(!q) return null;
  const R = CU.derive(q), W = R.M.ways[0], u = U2q(R);
  if(level === "sweet" && W.parts.length === 2 && !W.box){
    const A = W.parts.map(x => x.area.a);
    return MULTI(cuModel(q, R, { cat:"ca-add", start:"apart", ans:A.concat(R.tot.a), labs:["A₁ =", "A₂ =", "Area ="], units:[u, u, u], dp:null,
      q:"This shape has been cut into two pieces. Find the area of each piece, then the area of the whole shape.", same:false, pic:cuPic(q, { H:210, u:17 }),
      slips:[[{ x:A[1], msg:"That is the other piece." }], [{ x:A[0], msg:"That is the other piece." }, { x:W.parts[1].k === "tri" ? 2 * A[1] : -1, msg:"A triangle is half of base × height." }], cuSlips(q, R).map(s => ({ x:exV(s.e), msg:s.msg }))], why:() => cuWork(R) }));
  }
  return AREA(cuModel(q, R, { cat:"ca-add", level, e:R.tot, unit:u, q:"Find the area of this shape.", pic:cuPic(q), slips:cuSlips(q, R), why:() => cuWork(R) }));
}
/* ---------- parts of circles, and shapes with curves ---------- */
function cPart(level, f0){
  const f = f0 || pick(level === "sweet" ? ["semi", "quad"] : level === "mild" ? ["sector", "semi", "quad"] : ["sector"]), q = cuC(2, level, f); if(!q) return null;
  const R = CU.derive(q);
  return AREA(cuModel(q, R, { cat:"ca-part", level, e:R.tot, unit:U2q(R), start:"shape", q:f === "semi" ? "Find the area of this semicircle." : f === "quad" ? "Find the area of this quarter circle." : `Find the area of this sector. Its angle is ${q.p.th}°.`, pic:cuPic(q), slips:cuSlips(q, R),
    why:() => f === "sector" ? `${q.p.th}° out of 360° is ${R.M.ways[0].parts[0].fr.join("/")} of a circle. ${cuWork(R)}` : f === "semi" ? `The radius is ${vsN(q.p.d)} ÷ 2 = ${vsN(q.p.d / 2)} ${R.u}. ${cuWork(R)}` : cuWork(R) }));
}
function cCurve(level, f0){
  const f = f0 || pick(level === "sweet" ? ["window", "slice"] : level === "mild" ? ["window", "stadium", "slice"] : level === "medium" ? ["stadium", "cone", "slice", "window"] : ["flower", "three", "cone", "stadium"]);
  const q = cuC(2, level, f, { ok:x => f !== "window" || (level === "sweet" ? !x.p.tot : true) }); if(!q) return null;
  const R = CU.derive(q);
  return AREA(cuModel(q, R, { cat:"ca-curve", level, e:R.tot, unit:U2q(R), q:`Find the area of ${CU.CIR[f].nm.replace(/^an? /, "this shape: a ").replace(/^three/, "this shape: three")}.`, pic:cuPic(q), slips:cuSlips(q, R), why:() => cuWork(R) }));
}
/* ---------- shaded areas ---------- */
const TAKELV = { sweet:["csq", "ring"], mild:["ring", "csq", "corners", "tris"], medium:["corners", "ring", "bites", "tris", "sqc"], spicy:["leaf", "sqc", "bites", "corners"] };
function cTake(level, f0){
  const f = f0 || pick(TAKELV[level]), q = cuC(3, level, f); if(!q) return null;
  const R = CU.derive(q), ask = f === "leaf" ? "Both curves of the leaf are quarter circles with their centres at two corners of the square. Find the area of the leaf." : f === "path" ? `A path, the same width everywhere, goes all the way round a rectangle. Find the area of the path.` : `${CU.TAKE[f].say} Find the shaded area.`;
  const sl = f === "leaf" ? [{ e:EXq(0, q.p.s * q.p.s / 4), msg:"That is one of the quarter circles." }, { e:EXq(q.p.s * q.p.s, -q.p.s * q.p.s / 4), msg:"That is one of the parts beside the leaf." }, { e:EXq(0, q.p.s * q.p.s / 2), msg:"The two quarter circles cover the leaf twice. Take the square away." }] : cuSlips(q, R);
  return AREA(cuModel(q, R, { cat:f === "path" ? "ca-path" : "ca-take", level, e:R.tot, unit:U2q(R), start:"shape", q:ask, pic:cuPic(q), slips:sl,
    why:() => f === "leaf" ? `Two quarter circles cover the square and one more leaf: 2 × ${exT(EXq(0, q.p.s * q.p.s / 4))} − ${vsN(q.p.s * q.p.s)} = ${exT(R.tot)} ${U2q(R)}.` : cuWork(R) }));
}
const cPath = level => cTake(level, "path");
/* the bump that fills the bite: no π at all */
function cWave(level){
  const q = cuC(3, level, "wave"); if(!q) return null; const R = CU.derive(q), p = q.p, hs = p.r * p.r / 2;
  return ONE(cuModel(q, R, { cat:"ca-take", stop:"shape", start:"shape", unit:U2q(R), pre:"Area =", ans:R.tot.a, dp:null, pic:cuPic(q), view:"Move a piece",
    q:"The bite and the bump are the same size: both are semicircles. Find the area of this shape. (Look before you calculate.)",
    slips:[{ e:EXq(R.tot.a, hs), msg:"That adds the bump but forgets the bite." }, { e:EXq(R.tot.a, -hs), msg:"That takes the bite away but forgets the bump." }],
    why:() => `The bump fits the bite exactly, so the area is a rectangle: ${vsN(p.W)} × ${vsN(p.H)} = ${vsN(R.tot.a)} ${U2q(R)}. No π needed.` }));
}
/* ---------- plans and costs ---------- */
const cuText = q => { const m = CU.money, n = vsN; return {
  turf:() => `Here is the plan of a backyard, in metres. Turf costs ${m(q.rate)} for each square metre. How much does it cost to turf the whole backyard?`,
  tiles:() => `Here is the plan of a kitchen floor, in metres. One box of tiles covers ${n(q.cover)} m². How many boxes are needed?`,
  paint:() => `A wall is ${n(q.W)} m long and ${n(q.H)} m high. It has a door ${n(q.door[0])} m by ${n(q.door[1])} m and a window ${n(q.win[0])} m by ${n(q.win[1])} m. It needs two coats of paint. One litre covers ${n(q.cover)} m² and costs ${m(q.price)}, and it is sold in whole litres. How much does the paint cost?`,
  pool:() => `A pool is ${n(q.p.l)} m long and ${n(q.p.b)} m wide. A paved path ${n(q.p.w)} m wide goes all the way round it. Paving costs ${m(q.rate)} for each square metre. How much does the path cost?`,
  glass:() => `A window is a rectangle ${q.w} cm wide and ${q.h} cm high, with a semicircle on top. Glass costs ${m(q.rate)} for each square metre. How much does the glass cost, to the nearest cent?`,
  stage:() => `A stage is a rectangle ${n(q.p.w)} m long and ${n(q.p.h)} m deep, with a semicircle on one of its ${n(q.p.w)} m sides. A tin of varnish covers ${n(q.cover)} m². How many tins are needed?`,
  lawn:() => `A lawn is a rectangle ${n(q.p.l)} m long and ${n(q.p.d)} m wide, with a semicircle on each of its ${n(q.p.d)} m ends. A packet of lawn seed covers ${n(q.cover)} m² and costs ${m(q.price)}. How much does the seed cost?` }[q.c](); };
const CTXLV = { sweet:["turf"], mild:["turf", "tiles", "pool"], medium:["pool", "glass", "tiles", "stage"], spicy:["paint", "lawn", "glass", "stage"] };
function cCtx(level, c0){
  let q = null;
  for(let t = 0; t < 600; t++){ const x = CU.makeQ(4, { num:"whole", s4:"mix" }); if(!(c0 ? [c0] : CTXLV[level]).includes(x.c)) continue; if(level === "sweet" && x.f !== "L") continue; if(CU.okQ(x).ok){ q = x; break; } }
  if(!q) return null;
  const R = CU.derive(q), plan = q.c === "turf" || q.c === "tiles", box = q.c === "tiles" || q.c === "stage", cost = !box, n = vsN, m = CU.money, pk = { tiles:["box", "boxes"], stage:["tin", "tins"], paint:["litre", "litres"], lawn:["packet", "packets"] }[q.c];
  const at = exT(R.tot), need = q.coats ? R.need : R.val;
  const why = () => cuWork(R) + (q.coats ? ` Two coats: 2 × ${at} = ${n(R.need)} m².` : "") + (q.cover ? ` ${hasPi(R.tot) ? "(" + at + ")" : n(need)} ÷ ${n(q.cover)} ${isWhole(R.packs * 100) ? "=" : "≈"} ${n(R.packs)}, so ${R.buy} ${pk[1]}.` : "") + (cost ? ` Cost: ${q.cover ? `${R.buy} × ${m(q.price)}` : `${hasPi(R.tot) ? "(" + at + ")" : at} × ${m(q.rate)}`} ${q.cover || isWhole(R.val * q.rate * 100) ? "=" : "≈"} ${m(R.cost)}.` : "");
  const sl = q.cover ? (cost ? [{ x:Math.floor(R.packs) * q.price, msg:`${Math.floor(R.packs)} ${pk[1]} isn’t enough: round up.` }, { x:R.packs * q.price, msg:`They are sold whole, so round the number of ${pk[1]} up first.` }, { x:R.buy, msg:"That is how many to buy. What do they cost?" }, q.coats ? { x:Math.ceil(R.val / q.cover - 1e-9) * q.price, msg:"It needs two coats." } : { x:-1 }]
      : [{ x:Math.floor(R.packs), msg:`${Math.floor(R.packs)} ${pk[1]} isn’t enough: some of it would be left bare. Round up.` }, { x:R.packs, msg:`You can only buy whole ${pk[1]}: round up.` }, { x:R.val, msg:"That is the area. How many does it take to cover it?" }])
    : [{ x:R.val, msg:"That is the area. Now find what it costs." }].concat(q.c === "glass" ? [{ x:R.val * q.rate * 100, msg:"Change to metres first: 1 m = 100 cm." }, { x:R.val * q.rate * 10000, msg:"Change to metres first: the price is for a square metre." }] : [], cuSlips(q.c === "pool" ? { tab:3, f:"path", p:q.p } : q.f ? { tab:1, f:q.f, p:q.p } : q, Object.assign({}, R)).map(s => ({ x:exV(s.e) * q.rate, msg:s.msg })));
  return ONE(cuModel(q, R, { cat:"ca-ctx", stop:"<ans", start:"shape", ans:cost ? R.cost : R.buy, dp:cost ? 2 : null, int:!cost, money:cost, pre:cost ? "Cost =" : pk[1] === "tins" ? "Tins =" : "Boxes =", unit:"", post:"", q:cuText(q), pic:plan ? cuPic(q) : "", slips:sl, why, set:{ ans:"both", dp:2 } }));
}
const isWhole = v => Math.abs(v - Math.round(v)) < 1e-7;
/* ---------- spot the mistake ---------- */
function cMis(level){
  const who = pick(NAMESP), k = pick(level === "mild" ? ["corner", "tri", "path", "diam"] : level === "medium" ? ["diam", "path", "ring", "pack"] : ["ring", "sector", "pack", "path"]), n = vsN;
  if(k === "corner"){ const q = cuS(level, ["L"], { dec:false, ok:x => !x.p.g }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, bad = p.w * p.H + p.W * p.h;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Area = ${n(p.w)} × ${n(p.H)} + ${n(p.W)} × ${n(p.h)} = ${n(bad)} ${U2q(R)}. What went wrong?`, pic:cuPic(q), two:true,
      opts:["The corner where the rectangles overlap is counted twice", "Nothing: that is right", "They should be multiplied, not added", "A missing length should be added on"], why:() => `One of the rectangles stops where the other starts. ${cuWork(R)}` }); }
  if(k === "tri"){ const q = cuS(level, ["house"], { dec:false }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Area = ${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(p.H)}. What went wrong?`, pic:cuPic(q), two:true,
      opts:[`The triangle’s height is ${n(p.H - p.h)}, not ${n(p.H)}`, "Nothing: that is right", "The triangle shouldn’t be halved", `The rectangle’s height is ${n(p.H)}`], why:() => `${n(p.H)} is the height of the whole shape, so the triangle is ${n(p.H)} − ${n(p.h)} = ${n(p.H - p.h)} high. ${cuWork(R)}` }); }
  if(k === "path"){ const q = cuC(3, level, "path", { ok:x => !x.p.outer }); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`A path ${n(p.w)} ${R.u} wide goes all the way round a rectangle ${n(p.l)} ${R.u} by ${n(p.b)} ${R.u}. ${who} says the outside rectangle is ${n(p.l + p.w)} ${R.u} by ${n(p.b + p.w)} ${R.u}. What went wrong?`, pic:cuPic(q), two:true,
      opts:[`The path is on both sides, so it is ${n(p.l + 2 * p.w)} by ${n(p.b + 2 * p.w)}`, "Nothing: that is right", `The path’s width should be multiplied, so it is ${n(p.l * p.w)} by ${n(p.b * p.w)}`, "The outside rectangle is the same size as the inside one"], why:() => cuWork(R) }); }
  if(k === "diam"){ const f = pick(["semi", "window"]), q = cuC(2, level, f, { ok:x => !x.p.tot }); if(!q) return null; const R = CU.derive(q), d = R.M.diam;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`For the semicircle, ${who} writes: ½ × π × ${n(d)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:[`${n(d)} is the diameter: the radius is ${n(d / 2)}`, "Nothing: that is right", "A semicircle doesn’t need the ½", `It should be ½ × 2 × π × ${n(d)}`], why:() => cuWork(R) }); }
  if(k === "ring"){ const q = cuC(3, level, "ring"); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Shaded area = π × (${n(p.R)} − ${n(p.r)})² = π × ${n(p.R - p.r)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:[`Find each circle’s area first: π × ${n(p.R)}² − π × ${n(p.r)}²`, "Nothing: that is right", "The radii should be added", "Rings don’t use π"], why:() => cuWork(R) }); }
  if(k === "sector"){ const q = cuC(2, level, "sector", { ok:x => x.p.th < 180 }); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`A sector has a radius of ${n(p.r)} ${R.u} and an angle of ${p.th}°. ${who} writes: ${p.th}/180 × π × ${n(p.r)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:["A whole circle is 360°, so divide by 360", "Nothing: that is right", "The angle should be squared", `It should be ${p.th}/360 × 2 × π × ${n(p.r)}`], why:() => cuWork(R) }); }
  const cover = pick([4, 5, 6, 8]), full = rnd(3, 8), area = cover * full + pick([1, 1.5, 2]), pr = pick([28, 34, 45]);
  return MC({ cat:"ca-mis", key:"m:" + k, q:`A floor is ${n(area)} m². One tin of paint covers ${cover} m². ${who} works out ${n(area)} ÷ ${cover} = ${n(rd(area / cover, 2))} and buys ${full} tins. What went wrong?`, two:true,
    opts:[`${full} tins only cover ${cover * full} m²: buy ${full + 1}`, "Nothing: that is right", `Multiply instead: ${n(area)} × ${cover}`, `Buy ${n(rd(area / cover, 2))} tins`], why:() => `${full} × ${cover} = ${cover * full} m², which leaves ${n(area - cover * full)} m² bare. Round up: ${full + 1} tins.` });
}
/* ---------- back from an area to a length ---------- */
function cBack(level){
  const k = pick(level === "medium" ? ["semi", "house", "ring"] : ["ring", "window", "sector", "path1", "semi"]), n = vsN, u = pick(["cm", "m"]), U = u + "²";
  if(k === "semi"){ const r = rnd(2, 9); return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Diameter =", ans:2 * r, dp:null, q:`A semicircle has an area of exactly ${exT(EXq(0, r * r / 2))} ${U}. How long is its diameter?`,
    slips:[{ x:r, msg:"That is the radius. The diameter is twice as long." }, { x:r * r, msg:"That is the radius squared: take the square root, then double." }, { x:r * r / 2, msg:"Double it for the whole circle first." }], why:() => `The whole circle is 2 × ${exT(EXq(0, r * r / 2))} = ${exT(EXq(0, r * r))}, so r² = ${r * r} and r = ${r} ${u}. The diameter is ${2 * r} ${u}.` }); }
  if(k === "ring"){ for(;;){ const R0 = rnd(5, 13), r = rnd(2, R0 - 2); const e = EXq(0, R0 * R0 - r * r), pic = cuPicX({ tab:3, f:"ring", p:{ R:R0, r }, u }, r);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Inside radius =", ans:r, dp:null, q:`The area of a ring is exactly ${exT(e)} ${U}. Its outside radius is ${R0} ${u}. How long is the inside radius?`, pic,
      slips:[{ x:r * r, msg:"That is the inside radius squared: take the square root." }, { x:R0 * R0 - r * r, msg:"That is the number in front of π in the ring’s area." }, { x:Math.sqrt(R0 * R0 - r * r), msg:"Take the ring away from the big circle first: what is left is the hole." }], why:() => `The big circle is π × ${R0}² = ${exT(EXq(0, R0 * R0))}. The hole is ${exT(EXq(0, R0 * R0))} − ${exT(e)} = ${exT(EXq(0, r * r))}, so r² = ${r * r} and r = ${r} ${u}.` }); } }
  if(k === "house"){ const w = pick([6, 8, 10, 12]), h = rnd(3, 7), t = rnd(2, 6), A = w * h + w * t / 2;
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Triangle’s height =", ans:t, dp:null, q:`A shape is a rectangle ${w} ${u} wide and ${h} ${u} high, with a triangle on top that is as wide as the rectangle. Its total area is ${n(A)} ${U}. How high is the triangle?`,
      slips:[{ x:w * t / 2, msg:"That is the triangle’s area. Now find its height." }, { x:t / 2, msg:"A triangle is HALF of base × height, so double before you divide." }, { x:h + t, msg:"That is the height of the whole shape." }], why:() => `The rectangle is ${w} × ${h} = ${w * h}, so the triangle is ${n(A)} − ${w * h} = ${n(w * t / 2)} ${U}. ½ × ${w} × height = ${n(w * t / 2)}, so the height is ${n(w * t / 2)} ÷ ${w / 2} = ${t} ${u}.` }); }
  if(k === "window"){ const w = pick([4, 6, 8, 10]), h = rnd(Math.ceil(w / 2) + 1, w + 4), r = w / 2, e = EXq(w * h, r * r / 2);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Rectangle’s height =", ans:h, dp:null, q:`A window is a rectangle ${w} ${u} wide with a semicircle on top. Its area is exactly ${exT(e)} ${U}. How high is the rectangle?`,
      slips:[{ x:w * h, msg:"That is the rectangle’s area. Now find its height." }, { x:h + r, msg:"That is the height of the whole window." }], why:() => `The semicircle is ½ × π × ${r}² = ${exT(EXq(0, r * r / 2))}, so the rectangle is ${n(w * h)} ${U}. ${n(w * h)} ÷ ${w} = ${h} ${u}.` }); }
  if(k === "sector"){ let r, th; do { r = rnd(3, 12); th = pick([30, 40, 45, 60, 72, 90, 120, 135, 150]); } while(!isWhole(r * r * th / 360 * 2)); const e = EXq(0, r * r * th / 360);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:"°", pre:"Angle =", ans:th, dp:null, q:`A sector of a circle has a radius of ${r} ${u} and an area of exactly ${exT(e)} ${U}. What is its angle?`,
      slips:[{ x:th / 2, msg:"A whole circle is 360°, not 180°." }, { x:360 - th, msg:"That is the rest of the circle." }], why:() => `The whole circle is π × ${r}² = ${exT(EXq(0, r * r))}. The sector is ${n(r * r * th / 360)}/${r * r} of it, and ${n(r * r * th / 360)}/${r * r} × 360° = ${th}°.` }); }
  const l = rnd(6, 12), b = rnd(3, l - 1), w = pick([1, 1.5, 2, 3]), tot = (l + 2 * w) * (b + 2 * w);
  return ONE({ cat:"ca-back", key:"b:" + k, unit:"m", pre:"Path =", ans:w, dp:null, q:`A garden ${l} m by ${b} m has a path of the same width all the way round it. The garden and the path together are ${n(l + 2 * w)} m long. How wide is the path?`,
    slips:[{ x:2 * w, msg:"The path is at both ends: share that between two sides." }, { x:l + 2 * w, msg:"That is the whole length." }], why:() => `${n(l + 2 * w)} − ${l} = ${n(2 * w)} m is for both ends, so the path is ${n(2 * w)} ÷ 2 = ${n(w)} m wide.` });
}
/* a ring whose small radius isn't known */
function cuPicX(q, r){ return ePic("ciu", q, null, "shape", { H:260, aria:"A ring: the inside radius is marked with a question mark", sub:h => h.replace(new RegExp(`>${r} (cm|m)<`), ">?<") }); }
