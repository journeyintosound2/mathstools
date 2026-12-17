/* =====================================================================
   BEARINGS — "identify and interpret true bearings and compass
   bearings", "explain the difference and convert between them" and
   "solve practical problems". The journeys are the Which Way? tool's own
   (its contexts, its numbers, its keys). The model: the tool's tab 1
   (true and compass), tab 2 (turn around) or tab 3 (draw it from the
   words) for ANOTHER bearing in the same quarter when the question asks
   for a conversion, a back bearing or a sketch; the tool's tab 4 (solve
   it) for THIS journey, stopping before the answer, whose figures read
   "?".
   ===================================================================== */
const PPL = () => pick(WW.PEOPLE);
/* a whole-degree bearing in the same quarter as b, at least 10° away from it */
function sameQ(b, step){
  for(let t = 0; t < 200; t++){ let c = offAxis(8); if(step) c = Math.round(c / step) * step; if(QUART(c) === QUART(b) && bDiff(c, b) >= 10 && c % 90 !== 0) return c; }
  return n360(b + (b % 90 < 45 ? 20 : -20));
}
const bearIn = (lo, hi, step) => { for(;;){ const b = offAxis(lo); if(!step || b % step === 0) if(b % 90 <= 90 - lo) return b; } };
/* the model on ANOTHER bearing (tab 1: true and compass; tab 2: turn around) */
function modelConv(b, dir, otherQ){
  let b2 = sameQ(b); if(otherQ) for(let t = 0; t < 100; t++){ b2 = offAxis(10); if(QUART(b2) !== QUART(b)) break; }
  const q = { tab:1, dir, b:b2, c:rnd(0, WW.CTX1.length - 1), P:PPL() };
  return { eng:"wwb", mq:q, R:WW.derive(q), set:wwSet(1, { conv:dir, pred:false }), stop:"last", view:`True and compass: ${dir === "t2c" ? tb(b2) : compS(b2)} (another bearing)` };
}
function modelBk(b){
  let b2; for(let t = 0; t < 100; t++){ b2 = offAxis(8); if((b2 < 180) === (b < 180) && bDiff(b2, b) >= 15) break; }
  const q = { tab:2, b:b2, c:rnd(0, WW.CTX2.length - 1) };
  return { eng:"wwb", mq:q, R:WW.derive(q), set:wwSet(2, { pred:false }), stop:"last", view:`Turn around: ${tb(b2)} (another bearing)` };
}
/* a journey from the tool: o = { prob:"parts" | "legs", legs:"bear" | "comp" | "dir", find:"dist" | "bear" | "ret", tab, test } */
function gen34(o){
  const set = wwSet(o.tab || 4, { prob:o.prob, legs:o.legs || "bear", find:o.find || "dist", dp:o.dp || 1 });
  for(let t = 0; t < 300; t++){
    const q = WW.makeQ34(o.tab || 4, set);
    if(!q || q.kind !== o.prob || !WW.okQ(q).ok) continue;
    if(o.prob === "legs" && q.words !== set.legs) continue;
    const R = WW.derive(q);
    if(o.prob === "parts" && (edgy(R.east, set.dp) || edgy(R.north, set.dp) || R.al < 12 || R.al > 78)) continue;
    if(o.prob === "legs" && o.find === "dist" && edgy(R.dist, set.dp)) continue;
    if(o.prob === "legs" && (o.find === "bear" || o.find === "ret") && (edgy(R.bear, 0) || edgy(R.ret, 0))) continue;
    if(o.test && !o.test(q, R)) continue;
    /* no answer that is already a number in the words (it reads as an echo) */
    const words = WW.clauses(R).join("").replace(/<[^>]+>/g, " ");
    const echo = x => new RegExp("(^|[^\\d.])" + x.replace(".", "\\.") + "(?![\\d])").test(words);
    if(o.prob === "legs" && o.find === "dist" && (echo(String(Math.round(R.dist))) || echo(R.dist.toFixed(set.dp)))) continue;
    if(o.prob === "legs" && (o.find === "bear" || o.find === "ret") && [R.bear, R.ret].some(b => echo(String(Math.round(b)).padStart(3, "0")) || echo(String(Math.round(b))))) continue;
    if(o.prob === "parts" && [R.east, R.north].some(v => echo(v.toFixed(set.dp)))) continue;
    return { q, R, set };
  }
  return null;
}
const qText = R => WW.clauses(R).join("");
/* an arc for a leg's bearing on a plan: from north clockwise (true), or from north or south towards east or west (compass) */
function legArcOf(at, b, comp, col){
  if(!comp) return { at, b0:0, sw:b, lab:tb(b), col:col || PB.COL.tru };
  const c = compOf(b), sw = c.f === "N" ? (c.t === "E" ? c.a : -c.a) : (c.t === "E" ? -c.a : c.a);
  return { at, b0:c.f === "N" ? 0 : 180, sw, lab:compS(b), col:col || PB.COL.cmp };
}
/* the plan of a journey: o = { ask (the line back, dashed), askLab, arcs (false: none), parts (the east and north parts, dashed),
   bad: { b1, b2, arcs:[{ b0, sw }, …] } (a wrong sketch: the legs drawn on these bearings, each arc measured this way, labelled with the bearing given) } */
function planOf(R, o){
  o = o || {};
  const c = R.c, u = R.u ? " " + R.u : "", pts = {}, names = {}, segs = [], arcs = [], norths = [], rights = [], bad = o.bad || null;
  const lab = b => R.words === "comp" ? compS(b) : tb(b);
  const arcFor = (at, b, i) => { const A = legArcOf(at, b, R.words === "comp"); if(bad && bad.arcs && bad.arcs[i]){ A.b0 = bad.arcs[i].b0; A.sw = bad.arcs[i].sw; } return A; };
  if(R.kind === "parts"){
    const P = vecOf(bad ? bad.b1 : R.b, R.d);
    pts.S = [0, 0]; pts.P = P; names.S = c.S; names.P = c.E;
    segs.push({ a:"S", b:"P", lab:o.lens === false ? "" : `${vs(R.d)}${u}`, arrow:true });
    norths.push("S");
    if(o.arcs !== false){ const A = arcFor("S", bad ? bad.b1 : R.b, 0); A.lab = tb(R.b); arcs.push(A); }
    if(o.parts){ pts.F = [0, P[1]]; segs.push({ a:"S", b:"F", dash:"5 4", col:"#1d4ed8", w:2 }, { a:"F", b:"P", dash:"5 4", col:"#c2410c", w:2 }); rights.push(["F", "S", "P"]); }
    return PB.plan({ pts, names, segs, norths, arcs, rights, W:o.W || 380, Hh:o.Hh || 280, fs:o.fs || 14, grid:o.grid, tight:o.tight, nl:o.nl, aria:"A plan of the journey with a north line at the start" });
  }
  const b1 = bad ? bad.b1 : R.b1, b2 = bad ? bad.b2 : R.b2, M = vecOf(b1, R.d1), V2 = vecOf(b2, R.d2), E = [M[0] + V2[0], M[1] + V2[1]];
  pts.S = [0, 0]; pts.M = M; pts.E = E; names.S = c.S; names.M = c.M; names.E = c.E;
  const dir = R.words === "dir";
  segs.push({ a:"S", b:"M", lab:o.lens === false ? "" : `${vs(R.d1)}${u}`, arrow:true }, { a:"M", b:"E", lab:o.lens === false ? "" : `${vs(R.d2)}${u}`, arrow:true });
  if(o.ask) segs.push({ a:"E", b:"S", dash:"7 5", col:PB.COL.unk, lab:o.askLab || "", lc:PB.COL.unk });
  if(!dir){
    norths.push("S", "M");
    if(o.arcs !== false){ const A1 = arcFor("S", b1, 0), A2 = arcFor("M", b2, 1); A1.lab = lab(R.b1); A2.lab = lab(R.b2); arcs.push(A1, A2); }
  }
  if(o.right !== false && !bad) rights.push(["M", "S", "E"]);
  return PB.plan({ pts, names, segs, norths, arcs, rights, W:o.W || 380, Hh:o.Hh || 290, fs:o.fs || 14, grid:o.grid, tight:o.tight, nl:o.nl, aria:"A plan of the journey: two legs with a north line at each turn" });
}
/* ---------- read a bearing from a compass rose ---------- */
function brRead(level){
  const step = level === "sweet" ? 5 : 1, b = bearIn(level === "sweet" ? 10 : 6, 0, step), co = compOf(b);
  const fromEW = level !== "sweet" && Math.random() < .45;
  let arc, said;
  if(fromEW){ const toE = b < 180, b0 = toE ? 90 : 270, sw = b - b0, a = Math.abs(sw); arc = { b0, sw, lab:`${a}°`, col:PB.COL.cmp }; said = `${a}° from ${toE ? "east" : "west"}, towards ${sw > 0 ? (toE ? "south" : "north") : (toE ? "north" : "south")}`; }
  else { const a = Math.round(co.a), b0 = co.f === "N" ? 0 : 180, sw = co.f === "N" ? (co.t === "E" ? a : -a) : (co.t === "E" ? -a : a); arc = { b0, sw, lab:`${a}°`, col:PB.COL.cmp }; said = `${a}° from ${co.f === "N" ? "north" : "south"}, towards ${co.t === "E" ? "east" : "west"}`; }
  const pic = PB.rose({ r:96, ticks:level === "sweet" ? 10 : 30, ray:{ b, lab:"P" }, arc, aria:`A compass rose: P is ${said}` });
  const a = Math.abs(arc.sw);
  const slips = [{ x:a, msg:`That's only the angle marked, ${a}°. A true bearing is measured clockwise all the way from north.` }, { x:360 - b, msg:"That's measured anticlockwise from north. True bearings turn clockwise." },
    { x:backB(b), msg:"That's the opposite direction (180° away). Turn from north to P." }];
  return BEAR(Object.assign({ cat:"br-read", q:`What is the true bearing of P from O, the centre of the compass?`, pic, ans:b, slips, rose:false,
    why:() => `${cap(said)} is ${tb(b)} clockwise from north: ${eqC2T(b) ? (fromEW ? (b < 180 ? `90° ${arc.sw > 0 ? "+" : "−"} ${a}° = ${tb(b)}` : `270° ${arc.sw > 0 ? "+" : "−"} ${a}° = ${tb(b)}`) : eqC2T(b)) : tb(b)}.` }, level === "sweet" || level === "mild" ? modelConv(b, "c2t") : {}));
}
/* ---------- set the pointer to a bearing ---------- */
function brSet(level){
  const b = bearIn(10, 0, 5), comp = level !== "sweet" && Math.random() < .5;
  const given = comp ? CBH(b) : TBH(b);
  const slips = [{ x:360 - b, msg:"That's measured anticlockwise from north. Bearings turn clockwise from north." }, { x:backB(b), msg:"That points the opposite way, 180° round." }];
  if(comp){ const c = compOf(b); slips.push({ x:fromComp(c.f === "N" ? "S" : "N", c.a, c.t), msg:`Start from ${c.f === "N" ? "north" : "south"}: the first letter says where to start.` }, { x:fromComp(c.f, c.a, c.t === "E" ? "W" : "E"), msg:`Turn towards ${c.t === "E" ? "east" : "west"}: the last letter says which way.` }); }
  else slips.push({ x:n360(90 - b), msg:"That's measured from east, anticlockwise (as in maths class). Bearings start at north and turn clockwise." });
  return BEAR(Object.assign({ cat:"br-set", q:`Drag the pointer to show ${comp ? "the compass bearing" : "a bearing of"} ${given}.`, ans:b, slips, roseOnly:true, step:5,
    why:() => comp ? `${compS(b)}: face ${compOf(b).f === "N" ? "north" : "south"}, then turn ${Math.round(compOf(b).a)}° towards ${compOf(b).t === "E" ? "east" : "west"}. As a true bearing that is ${tb(b)}.` : `Face north, then turn clockwise ${b}°: ${b < 90 ? "between north and east" : b < 180 ? "past east, before south" : b < 270 ? "past south, before west" : "past west, before north"}.` },
    level === "sweet" || level === "mild" ? modelConv(b, "t2c", true) : {}));
}
/* ---------- true bearing to compass bearing, and back ---------- */
function brT2C(level){
  const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a), B = Math.round(b), P = PPL();
  const slips = [{ f:"N", a:B, t:"E", msg:"A compass angle is never more than 90°: start from north or south, whichever is nearer." },
    { f:co.f, a:90 - A, t:co.t, msg:`That's the angle from ${co.t === "E" ? "east" : "west"}. A compass bearing starts from north or south.` },
    { f:co.f === "N" ? "S" : "N", a:A, t:co.t, msg:`The angle is right but it starts from ${co.f === "N" ? "south" : "north"}. ${tb(b)} is nearer to ${co.f === "N" ? "north" : "south"}.` },
    { f:co.f, a:A, t:co.t === "E" ? "W" : "E", msg:`The angle is right but it turns towards ${co.t === "E" ? "west" : "east"}. ${tb(b)} is on the ${co.t === "E" ? "east" : "west"} side.` }];
  const pic = level === "sweet" ? PB.rose({ r:90, ticks:10, ray:{ b, lab:c.T }, arc:{ b0:0, sw:b, lab:tb(b), col:PB.COL.tru, r:30 }, aria:`A compass rose with a bearing of ${tb(b)}` }) : "";
  return COMP(Object.assign({ cat:"br-conv", q:`From ${c.at}, ${P[0]} sees ${c.tgt} on a bearing of ${TBH(b)}. What is its compass bearing?`, pic, b, slips,
    why:() => `${tb(b)} is ${({ NE:"between north and east", SE:"between east and south", SW:"between south and west", NW:"between west and north" })[QUART(b)]}: ${WW.ruleT2C(b)}, so ${compS(b)}.` },
    level === "sweet" || level === "mild" || level === "medium" ? modelConv(b, "t2c") : {}));
}
function brC2T(level){
  const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a);
  const slips = [{ x:A, msg:`That's only the compass angle, ${A}°, measured from ${co.f === "N" ? "north" : "south"}. A true bearing goes clockwise all the way from north.` },
    { x:360 - b, msg:"That's measured anticlockwise from north. True bearings turn clockwise." },
    { x:co.f === "S" ? (co.t === "E" ? 180 + A : 180 - A) : (co.t === "E" ? 360 - A : A), msg:`That turns the wrong way from ${co.f === "N" ? "north" : "south"}. ${compS(b)} turns towards ${co.t === "E" ? "east" : "west"}.` }];
  const pic = level === "sweet" ? PB.rose({ r:90, ticks:10, ray:{ b, lab:c.T }, arc:legArcOf(null, b, true), aria:`A compass rose with a compass bearing of ${compS(b)}` }) : "";
  return BEAR(Object.assign({ cat:"br-conv", q:`From ${c.at}, ${c.tgt} is on a compass bearing of ${CBH(b)}. What is its true bearing?`, pic, ans:b, slips,
    why:() => `${compS(b)}: ${eqC2T(b)}.` }, level === "sweet" || level === "mild" || level === "medium" ? modelConv(b, "c2t") : {}));
}
/* ---------- turn around: the back bearing ---------- */
function brBack(level, o){
  o = o || {};
  const drag = level === "sweet" || level === "mild";
  const b = drag ? bearIn(10, 0, 5) : bearIn(8), c = WW.CTX2[rnd(0, WW.CTX2.length - 1)], back = backB(b), comp = !!o.comp;
  const pic = !drag && level !== "spicy" ? PB.plan({ pts:{ A:[0, 0], B:vecOf(b, 1) }, names:{ A:c.La, B:c.Lb }, segs:[{ a:"A", b:"B", arrow:true }], norths:["A", "B"],
    arcs:[comp ? legArcOf("A", b, true) : { at:"A", b0:0, sw:b, lab:tb(b) }], W:340, Hh:260, fs:14, aria:`${c.Lb} on a bearing of ${tb(b)} from ${c.La}, with a north line at each` }) : "";
  const q = comp ? `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a compass bearing of ${CBH(b)}. What is the compass bearing of ${c.A} from the ${c.bn}?`
    : `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on a bearing of ${TBH(b)}. What is the bearing of ${c.A} from the ${c.bn}?`;
  const why = () => `Stand at ${c.Lb} and face north: the north lines at ${c.La} and ${c.Lb} are parallel, so the turn back is 180° different (alternate angles). ${tb(b)} ${b < 180 ? "+" : "−"} 180° = ${tb(back)}${comp ? `, and in compass form only the letters swap: ${compS(b)} becomes ${compS(back)}` : ""}.`;
  /* Sweet and Mild: turn round on the rose. The pointer's bearing shows as it turns (in compass form for a compass question);
     at Sweet a grey line already shows the way you face on arriving at the second place, so turning round is pointing straight back along it. */
  if(drag){
    const co = compOf(b), gv = comp ? CBH(b) : TBH(b), back$ = comp ? compS(back) : tb(back);
    const slips = [{ x:b, msg:`That's the way you were facing when you arrived at ${c.Lb} (${comp ? compS(b) : tb(b)}). Turn right round to look back at ${c.La}.` },
      { x:n360(b + 90), msg:"That's only a quarter turn. Looking back means turning right round: 180°." }, { x:n360(b - 90), msg:"That's only a quarter turn. Looking back means turning right round: 180°." },
      { x:360 - b, msg:"That's the bearing reflected in the north line. A back bearing points straight back, 180° round." }];
    if(comp) slips.unshift({ x:fromComp(co.f === "N" ? "S" : "N", Math.round(co.a), co.t), msg:"Only north and south swapped. Turning round swaps both: north ↔ south and east ↔ west." },
      { x:fromComp(co.f, Math.round(co.a), co.t === "E" ? "W" : "E"), msg:"Only east and west swapped. Turning round swaps both: north ↔ south and east ↔ west." });
    const qd = `From ${c.A} (${c.La}), ${c.B} (${c.Lb}) is on ${comp ? "a compass bearing" : "a bearing"} of ${gv}. Standing at ${c.Lb}, drag the pointer to show the ${comp ? "compass bearing" : "bearing"} of ${c.A}.`
      + (level === "sweet" ? ` The grey line is the way you face when you arrive at ${c.Lb}.` : "");
    /* no plan here: the rose is the picture of standing at the second place, drawn large (the model on the right has both north lines) */
    return BEAR(Object.assign({ cat:"br-back", q:qd, pic:"", ans:back, slips, why, roseOnly:true, step:5, readout:comp ? "comp" : "true", keyLab:back$,
      ref:level === "sweet" ? { b, lab:comp ? compS(b) : tb(b), col:"#94a3b8" } : null }, modelBk(b)));
  }
  if(comp){ const co = compOf(b);
    return COMP(Object.assign({ cat:"br-back", q, pic, b:back, slips:[{ f:co.f, a:Math.round(co.a), t:co.t, msg:"That's the same bearing, from the first place. Turn around: north swaps with south and east with west." },
      { f:co.f === "N" ? "S" : "N", a:Math.round(co.a), t:co.t, msg:"Swap both letters: north ↔ south and east ↔ west." }, { f:co.f, a:Math.round(co.a), t:co.t === "E" ? "W" : "E", msg:"Swap both letters: north ↔ south and east ↔ west." }], why },
      level !== "spicy" ? modelBk(b) : {})); }
  const slips = [{ x:b, msg:`That's the bearing of ${c.Lb} from ${c.La}. Stand at ${c.Lb} and look back.` }, { x:360 - b, msg:"That's 360° take away the bearing. A back bearing is 180° different." },
    { x:Math.abs(180 - b), msg:"That's the bearing taken from 180°. A back bearing is the bearing plus or minus 180°." }, { x:n360(b + 90), msg:"A back bearing points straight back: 180° different, not 90°." }];
  return BEAR(Object.assign({ cat:"br-back", q, pic, ans:back, slips, why }, level !== "spicy" ? modelBk(b) : {}));
}
/* ---------- which sketch matches the words? ---------- */
function brSketch(level){
  const two = level !== "sweet" && Math.random() < .6;
  const even = (q, R2) => R2.d2 / R2.d1 > .55 && R2.d2 / R2.d1 < 1.8;
  const g = two ? gen34({ prob:"legs", legs:"bear", find:"dist", tab:3, test:even }) : gen34({ prob:"parts", tab:3 }), R = g.R, base = { W:230, Hh:180, fs:16, tight:true, lens:false, right:false };
  let opts;
  const B = (b1, b2, arcs) => planOf(R, Object.assign({ bad:{ b1, b2, arcs } }, base));
  if(!two){ const b = R.b; opts = [planOf(R, base), B(n360(360 - b), 0, [{ b0:0, sw:-b }]), B(n360(90 - b), 0, [{ b0:90, sw:-b }]), B(n360(90 + b), 0, [{ b0:90, sw:b }])]; }
  else opts = [planOf(R, base), B(n360(360 - R.b1), n360(360 - R.b2), [{ b0:0, sw:-R.b1 }, { b0:0, sw:-R.b2 }]), B(R.b1, n360(360 - R.b2), [null, { b0:0, sw:-R.b2 }]),
    B(n360(90 - R.b1), n360(90 - R.b2), [{ b0:90, sw:-R.b1 }, { b0:90, sw:-R.b2 }])];
  opts = opts.filter((x, i, a) => a.indexOf(x) === i);
  const other = gen34({ prob:R.kind, legs:"bear", find:"dist", tab:3, test:(q, R2) => (R2.kind === "parts" ? QUART(R2.b) !== QUART(R.b) : true) }) || g;
  return MC(Object.assign({ cat:"br-sketch", q:`Which sketch matches the words? <span class="qCtx">“${qText(R)}”</span>`, opts, pics:true, two:true,
    why:() => two ? `Each leg starts with a north line at its own starting point and turns clockwise from north: ${tb(R.b1)} at ${R.c.S}, then ${tb(R.b2)} at ${R.c.M}.` : `The leg starts with a north line at ${R.c.S} and turns clockwise from north to ${tb(R.b)}.` },
    level === "sweet" || level === "mild" ? { eng:"wwb", mq:other.q, R:other.R, set:wwSet(3, { pred:false, legs:"bear" }), stop:"last", view:"Draw it from the words (another journey)" } : {}));
}
/* ---------- how far east and how far north ---------- */
function brParts(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen34({ prob:"parts", dp }), R = g.R, al = R.al, d = R.d;
  const sl = [[{ x:d * cosD(al), msg:`That's ${vs(d)} × cos ${Math.round(al)}°, the ${R.ns} part. The ${R.ew} part is opposite the angle: sin.` }, { x:d * sinD(R.b), msg:"Use the angle inside the triangle (from the north–south line), not the bearing." }],
    [{ x:d * sinD(al), msg:`That's ${vs(d)} × sin ${Math.round(al)}°, the ${R.ew} part. The ${R.ns} part is next to the angle: cos.` }, { x:d * cosD(R.b), msg:"Use the angle inside the triangle (from the north–south line), not the bearing." }]];
  const nu = [[{ x:d * Math.sin(al), msg:RADMSG }], [{ x:d * Math.cos(al), msg:RADMSG }]];
  const showPic = o.pic != null ? o.pic : level !== "medium" && level !== "spicy";
  return MULTI(Object.assign({ cat:"br-parts", q:`${qText(R)} Give each ${dpWords(dp)}.`, pic:showPic ? planOf(R, { parts:true }) : "", ans:[rd(R.east, dp), rd(R.north, dp)], dp,
    labs:[`${cap(R.ew)}:`, `${cap(R.ns)}:`], units:[R.u, R.u], slips:sl, nudges:nu,
    why:() => `The angle inside the triangle is measured from the north–south line: ${Math.round(al)}° (it is the angle in ${R.cs}). The leg (${vs(d)} ${R.u}) is the hypotenuse, so ${R.ew} = ${vs(d)} × sin ${Math.round(al)}° ≈ ${fx(R.east, dp)} ${R.u} and ${R.ns} = ${vs(d)} × cos ${Math.round(al)}° ≈ ${fx(R.north, dp)} ${R.u}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "north" : "name", maskV:["e", "n", "cE", "cN"], view:"Solve it: the leg split into two parts" }));
}
/* ---------- two legs at right angles: the distance, the bearing, the bearing back ---------- */
const legsWhyStart = R => R.words === "dir" ? `${cap(DIRW[R.b1])} and ${DIRW[R.b2]} are at right angles. ` : `${R.words === "comp" ? `As true bearings the legs are ${tb(R.b1)} and ${tb(R.b2)}. ` : ""}At ${R.c.M} the bearing back to ${R.c.S} is ${tb(backB(R.b1))} and the new leg is on ${tb(R.b2)}: they are 90° apart, so the turn is a right angle. `;
function brDist(level, o){
  o = o || {};
  const dp = o.dp || 1, g = gen34({ prob:"legs", legs:o.legs || "bear", find:"dist", dp }), R = g.R, d1 = R.d1, d2 = R.d2, exact = Math.abs(R.dist - Math.round(R.dist)) < 1e-9;
  const showPic = o.pic != null ? o.pic : level === "sweet";
  return ONE(Object.assign({ cat:"br-dist", q:`${qText(R)} Give your answer ${exact ? "exactly" : dpWords(dp)}.`, pic:showPic ? planOf(R, { ask:true, askLab:"?" }) : "",
    ans:exact ? R.dist : rd(R.dist, dp), dp:exact ? null : dp, unit:R.u,
    slips:[{ x:d1 + d2, msg:`That's the two legs added. ${R.c.S} to ${R.c.E} is a straight line: the hypotenuse of the right triangle (Pythagoras).` }, { x:Math.abs(d1 - d2), msg:"That's one leg take away the other. Use Pythagoras: the distance is the hypotenuse." },
      { x:d1 * d1 + d2 * d2, msg:"That's the square of the distance: take the square root." }],
    why:() => legsWhyStart(R) + `${R.c.S}${R.c.E}² = ${vs(d1)}² + ${vs(d2)}², so ${R.c.S}${R.c.E} = √(${vs(d1)}² + ${vs(d2)}²) ${exact ? "=" : "≈"} ${exact ? V(R.dist) : fx(R.dist, dp)} ${R.u}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "dist" : "tri", maskV:["dist", "cD"], view:"Solve it: Pythagoras for the distance" }));
}
function brBear(level, o){
  o = o || {};
  const g = gen34({ prob:"legs", legs:o.legs || "bear", find:"bear" }), R = g.R, th = R.beta, sg = R.turn > 0 ? "+" : "−";
  const showPic = o.pic != null ? o.pic : level === "sweet" || level === "mild";
  return BEAR(Object.assign({ cat:"br-bear", q:`${qText(R)} Give the bearing to the nearest degree.`, pic:showPic ? planOf(R, { ask:true }) : "", ans:Math.round(R.bear), rose:false,
    slips:[{ x:th, msg:`That's θ, the angle at ${R.c.S} inside the triangle. Turn it into a bearing: start from the first leg's bearing, ${tb(R.b1)}.` },
      { x:R.b1 - R.turn * th, msg:`That turns the wrong way from the first leg. ${R.c.E} is ${R.turn > 0 ? "clockwise" : "anticlockwise"} from ${R.c.M}, seen from ${R.c.S}.` },
      { x:R.b1 + R.turn * (90 - th), msg:`That uses the other angle of the triangle (90° − θ). The angle at ${R.c.S} is tan⁻¹(${vs(R.d2)} ÷ ${vs(R.d1)}).` },
      { x:R.ret, msg:`That's the bearing back from ${R.c.E} to ${R.c.S}. The question asks for the bearing of ${R.c.E} from ${R.c.S}.` }, { x:R.b2, msg:"That's the second leg's bearing." }],
    why:() => legsWhyStart(R) + `At ${R.c.S}, tan θ = ${vs(R.d2)} ÷ ${vs(R.d1)}, so θ ≈ ${fx(th, 2)}°. ${R.c.E} is ${R.turn > 0 ? "clockwise" : "anticlockwise"} from the first leg, so its bearing is ${tb(R.b1)} ${sg} ${fx(th, 2)}° ≈ ${tb(R.bear)}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:level === "sweet" ? "ang" : "tri", maskV:["a", "cA", "bear", "cB", "bearC"], view:"Solve it: tan, then turn the angle into a bearing" }));
}
function brRet(level, o){
  o = o || {};
  const g = gen34({ prob:"legs", legs:o.legs || "bear", find:"ret" }), R = g.R;
  return BEAR(Object.assign({ cat:"br-ret", q:`${qText(R)} Give the bearing to the nearest degree.`, pic:level === "mild" ? planOf(R, { ask:true }) : "", ans:Math.round(R.ret), rose:false,
    slips:[{ x:R.bear, msg:`That's the bearing of ${R.c.E} from ${R.c.S}. To go back, turn around: 180° different.` }, { x:backB(R.b1), msg:`That's the way back along the first leg only, from ${R.c.M}.` },
      { x:n360(R.bear + 90), msg:"Turning around is 180°, not 90°." }, { x:360 - R.bear, msg:"A back bearing is the bearing plus or minus 180°, not 360° take away the bearing." }],
    why:() => legsWhyStart(R) + `θ = tan⁻¹(${vs(R.d2)} ÷ ${vs(R.d1)}) ≈ ${fx(R.beta, 2)}°, so the bearing of ${R.c.E} from ${R.c.S} is ${tb(R.b1)} ${R.turn > 0 ? "+" : "−"} θ ≈ ${fx(R.bear, 2)}°. To go straight back, turn around: ${fx(R.bear, 2)}° ${R.bear < 180 ? "+" : "−"} 180° ≈ ${tb(R.ret)}.` },
    { eng:"wwb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop:"bear", maskV:["ret", "cR", "retC"], hideNums:[fx(R.ret, 2)], view:"Solve it: the bearing, then turn around" }));
}
/* ---------- spot the mistake ---------- */
function brMis(level){
  const who = pick(NAMESP), kind = pick(["anti", "east", "back", "comp", "parts"]);
  let q, opts, why;
  const W = { anti:"The bearing was measured anticlockwise", east:"The bearing was measured from east, not north", back:"The bearing wasn't turned around (± 180°)",
    comp:"A compass angle can't be more than 90°", parts:"The east and north parts were swapped (sin and cos)", noturn:"The angle in the triangle was given as the bearing" };
  if(kind === "anti" || kind === "east"){ const b = bearIn(8), c = WW.CTX1[rnd(0, WW.CTX1.length - 1)], co = compOf(b), A = Math.round(co.a), wrong = kind === "anti" ? n360(360 - b) : n360(90 - b);
    q = `From ${c.at}, ${c.tgt} is on a compass bearing of ${compS(b)}. ${who} says its true bearing is ${tb(wrong)}.`; why = `${compS(b)}: ${eqC2T(b)}. ${kind === "anti" ? `${tb(wrong)} is ${b}° measured anticlockwise.` : `${tb(wrong)} is measured from east, anticlockwise, as angles are in maths class.`} Bearings start at north and turn clockwise.`; }
  else if(kind === "back"){ const b = bearIn(8), c = WW.CTX2[rnd(0, WW.CTX2.length - 1)];
    q = `From ${c.A}, ${c.B} is on a bearing of ${tb(b)}. ${who} says the bearing of ${c.A} from the ${c.bn} is also ${tb(b)}.`; why = `Stand at ${c.Lb} and look back: the back bearing is 180° different, ${tb(b)} ${b < 180 ? "+" : "−"} 180° = ${tb(backB(b))}.`; }
  else if(kind === "comp"){ const b = bearIn(10, 0); let bb = b; if(b < 90) bb = n360(b + 90); const c = WW.CTX1[rnd(0, WW.CTX1.length - 1)];
    q = `From ${c.at}, ${c.tgt} is on a bearing of ${tb(bb)}. ${who} writes its compass bearing as N${Math.round(bb)}°E.`; why = `A compass bearing starts from north or south, whichever is nearer, so its angle is never more than 90°. ${tb(bb)} is ${compS(bb)}.`; }
  else { const g = gen34({ prob:"parts" }), R = g.R;
    q = `${qText(R)} ${who} works out: ${R.ew} = ${vs(R.d)} × cos ${Math.round(R.al)}° ≈ ${fx(R.d * cosD(R.al), 1)} ${R.u}, ${R.ns} = ${vs(R.d)} × sin ${Math.round(R.al)}° ≈ ${fx(R.d * sinD(R.al), 1)} ${R.u}.`;
    why = `The angle at ${R.c.S} is measured from the north–south line, so the ${R.ew} part is opposite it (sin) and the ${R.ns} part is next to it (cos): ${R.ew} ≈ ${fx(R.east, 1)} ${R.u}, ${R.ns} ≈ ${fx(R.north, 1)} ${R.u}.`; }
  const pool = ["anti", "east", "back", "comp", "parts", "noturn"].filter(k => k !== kind);
  opts = [W[kind]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC({ cat:"br-mis", q:`${q} What went wrong?`, pic:"", opts, why:() => why });
}
