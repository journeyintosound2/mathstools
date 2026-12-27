/* =====================================================================
   FIND IT AND SAY WHY (fd) — a size and its reason, one line at a time;
   the proofs of 180°, 360° and the exterior angle; what must stay true;
   which line goes wrong; x in the angles (Spicy only). From Must It Be?
   NESA dot points 9 to 12.
   ===================================================================== */
const FAM = MB.FAM, LTF = ["PQRSTN", "EFGHJK", "KLMNPR", "RSTUVW", "FGHJKL"];
const rsn = (r, rp) => `<span class="rsn">(${rzW(r, rp || {})})</span>`;
/* numbers for a figure: any that it allows. st: in steps of */
function genP(f, st, bad){
  const A = FAM[f]; for(let i = 0; i < 500; i++){ const p = {}; Object.keys(A.par).forEach(k => { const [lo, hi, , s0] = A.par[k], s = s0 || st || 1, a = Math.ceil(lo / s), b = Math.floor(hi / s); p[k] = s * rnd(a, b); }); if(A.ok && !A.ok(p)) continue; const b0 = A.build(p, x => x), l = b0.links[b0.links.length - 1]; if(!isInt(r6(l.v)) || l.v === 90 && f !== "rP" || l.v === 60 && ["apex", "base", "isoX", "twoI", "reX", "rhB"].includes(f) || (l.vw || []).filter(z => z[0] > 0 && z[0] !== l.v).length < 1 || bad && bad(p, b0)) continue; return p; }
  return A.make();
}
/* the tool's question for a figure, with its numbers and letters */
const figMQ = (f, level, o) => { o = o || {}; const L = level === "sweet" ? "" : pick(LTF), d = o.up || level === "sweet" ? 0 : half() ? 0 : pick(TRN); return { tab:4, l:LVE[level], kind:FAM[f].lv === 1 ? "one" : "chain", f, p:o.p || genP(f, level === "sweet" ? 5 : 1, o.bad), d, L }; };
const bOf = mq => { const m = MB.mapL(mq.L); return { m, b:MB.fixK(mq.f, mq.p, FAM[mq.f].build(mq.p, m)) }; };
const uOf = b => b.x.u || "°", fldOf = (b, l, k) => { const u = uOf(b), L = (l.vw || []).filter(z => z[0] > 0 && z[0] !== l.v); return u === "°" ? Fd(l.v, L) : Fc(l.v, L); };
/* the lines of the working, each with its reason */
const solB = b => SOL(...b.links.map(l => `${nwm(plainT(MB.lineOf(l, uOf(b))))} ${rsn(l.r, l.rp)}`));
const CATF = { tri:"fd-tri", iso1:"fd-iso", isoS:"fd-iso", equi:"fd-iso", ex1:"fd-ext", xtri:"fd-ext", pA:"fd-spec", pC:"fd-spec", kA:"fd-spec", rP:"fd-spec", pS:"fd-side", pD:"fd-side", reD:"fd-side", rS:"fd-side", quad:"fd-quad" };

/* ---------- one line ---------- */
const askX = b => uOf(b) === "°" ? `How big is ${X_}, and why?` : `How long is ${X_}, and why?`;
function oneOf(F0, o){ o = o || {}; return level => {
  const f = pick(F0), mq = figMQ(f, level, o); if(f === "xtri") mq.kind = "one"; const { b } = bOf(mq), l = b.links[0], n = level === "sweet" ? 2 : 3, W = l.w.slice(0, n), no = Object.fromEntries(l.w), bank = shuffle([l.r].concat(W.map(z => z[0])));
  return SAYQ({ cat:CATF[f], key:f, q:`${b.giv}<br><b>${askX(b)}</b>`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"v0", full:lowL(level), why:() => `${RZ[l.r].full} ${solB(b)}` }, [{ lhs:nwm("x ="), field:fldOf(b, l), r:l.r, no }], bank);
}; }
const fdTri = oneOf(["tri"]), fdQuad = oneOf(["quad"]), fdIso = oneOf(["iso1", "isoS"]), fdEqu = oneOf(["equi"]), fdExt = oneOf(["ex1"]), fdBack = oneOf(["xtri"]), fdPar = oneOf(["pA", "pC"]), fdSpe = oneOf(["kA", "rP", "rS", "reD"]), fdSid = oneOf(["pS", "pD", "reD", "rS"]), fdKit = oneOf(["kA", "pC"]);

/* ---------- two or three lines, with one bank of reasons ---------- */
const TOT = { tri:180, line:180, coint:180, quad:360, point:360 }, LEN = new Set(["isoS", "pS", "pD", "reD", "rS"]), PRL = new Set(["alt", "corr", "coint"]);
/* why a reason doesn't give this line, when the figure's own list doesn't say */
function whyR(b, i, k){
  const l = b.links[i], own = l.w.find(z => z[0] === k), r = l.r, st = plainT(l.st), par = !!(b.F.ar && Object.keys(b.F.ar).length), rh = /rhombus/.test(b.giv), sp = ["pA", "pS", "pD"].includes(k), rx = r === "triExt"; if(own) return own[1];
  const tot = !!TOT[r] || rx;
  if(k === "equi") return "Nothing says that three sides are equal."; if(k === "rP") return rh ? "That is about where the diagonals cross." : "Nothing says that it is a rhombus."; if(k === "rB" || k === "rS") return rh ? "That is about the rhombus. This line is about one of its triangles." : "Nothing says that it is a rhombus.";
  if(k === "reD" && !/rectangle/.test(b.giv)) return "Nothing says that it is a rectangle."; if(k === "kA") return "It isn’t about those two corners."; if((PRL.has(k) || sp) && !par && !rh && !/rectangle|parallelogram/.test(b.giv)) return "No sides are marked as parallel.";
  if(!tot && (TOT[k] || k === "triExt")) return "This line says that two sizes match. That fact is about a total.";
  if(LEN.has(k)) return LEN.has(r) ? "Those aren’t the lengths in this line." : "That is about lengths. This line is about angles."; if(LEN.has(r)) return "That is about angles. This line is about lengths.";
  if(rx) return "This line is about the angle outside and the two far angles."; if(k === "triExt") return r === "line" ? "These two angles make a straight line." : "This line doesn’t use an angle outside.";
  if(TOT[k] && TOT[r]) return TOT[k] !== TOT[r] ? `That is a total of ${TOT[k]}°. This line starts from ${TOT[r]}°.` : r === "line" ? "The two angles in this line make a straight line. They aren’t the corners of a triangle." : k === "line" ? "The angles in this line are the three corners of a triangle. They don’t sit on one line." : "Those two angles would have to be between parallel lines, on the same side.";
  if(tot) return "That says that two angles match. This line uses a total."; if(PRL.has(k)) return "Those two angles don’t sit like that on the parallel lines."; if(k === "vert") return "They aren’t opposite each other where two lines cross."; void st; return k === "iso" ? "Those two angles aren’t opposite the equal sides of one triangle." : "That isn’t about the two angles in this line.";
}
/* a line without its answer: "∠ABC =" and a box, or a statement that is finished */
function lineF(b, l, last, sl){
  const st = plainT(MB.lineOf(l, uOf(b))), m = /^(.*?)=\s*([^=]*)$/.exec(st); if(last) return { lhs:nwm("x ="), field:fldOf(b, l) };
  const v = l.st && /=\s*([\d.]+)\s*°$/.exec(st); if(!v) return { st:nwm(st) }; const h = st.split("=")[0].trim(); void m; return { lhs:nwm(`${h} =`), field:Fd(+v[1], sl || []) };
}
/* usual wrong sizes for the lines before the last */
const midW = (f, i, p) => ({ isoX:[[[p.e, "That is the angle outside. The two make a straight line."], [360 - p.e, "A straight line is 180°, not 360°."]], [[p.e, "That is the angle outside."], [180 - 2 * (180 - p.e), "That is the angle at the top."]]], base:[[[180 - 2 * p.b, "That is the angle between the equal sides."], [180 - p.b, "The two angles match. Nothing is taken away."]]], twoI:[[[180 - p.b, "That is the angle beside it."], [180 - 2 * p.b, "That is the angle between the equal sides."]]], pTri:[[[p.c, "That is {BAC}. No sides are marked as equal here."], [p.b, "That is {B}."], [180 - p.b, "Take away the other angle as well."]]], rhX:[[[p.a, "That is {A}."]]], reX:[[], [[180 - 2 * p.a, "That is the angle at the crossing."], [90 - p.a, "That is the other part of the corner."]]], kiX:[[[180 - p.b, "Nothing says that they add to 180°."], [p.a, "The equal angles of a kite are between the unequal sides."]]], quX:[[[p.e, "That is the angle outside. The two make a straight line."], [360 - p.e, "A straight line is 180°, not 360°."]]], pIso:[[[180 - p.a, "That is the angle beside it. This one is across from it."]], [[180 - 2 * p.a, "That is the angle between the equal sides."], [180 - p.a, "The two angles match."]]] }[f] || [])[i] || [], ltrW = (L, m) => L.map(z => [z[0], z[1].replace(/\{([A-E]+)\}/g, (_, s) => nwm("∠" + m(s)))]);
function chainOf(F0, o){ o = o || {}; return level => {
  const f = pick(F0), mq = figMQ(f, level === "spicy" ? "medium" : level, o); mq.l = LVE[level]; const { b, m } = bOf(mq), n = b.links.length, right = [...new Set(b.links.map(l => l.r))], W = [...new Set(b.links.flatMap(l => l.w.map(z => z[0])))].filter(k => !right.includes(k)), bank = shuffle(right.concat(shuffle(W).slice(0, level === "mild" ? 2 : 3)));
  const lines = b.links.map((l, i) => Object.assign(lineF(b, l, i === n - 1, ltrW(midW(f, i, mq.p), m)), { r:l.r, no:Object.fromEntries(bank.filter(k => k !== l.r).map(k => [k, whyR(b, i, k)])) }));
  return SAYQ({ cat:n > 2 ? "fd-three" : "fd-two", key:f, q:`${b.giv}<br><b>Find ${X_}. Give a reason for every line.</b>`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"v" + (n - 1), calc:true, why:() => solB(b) }, lines, bank);
}; }
const fdTwoA = chainOf(["apex", "base", "rhX"]), fdTwoB = chainOf(["kiX", "quX", "pTri"]), fdThrA = chainOf(["isoX", "twoI"]), fdThrB = chainOf(["reX", "rhB", "pIso"]);

/* ---------- torn corners ---------- */
function fdTorn(level){
  const four = level !== "sweet" ? half() : Math.random() < .35, c = rnd(0, four ? MB.QA.length - 1 : MB.TR.length - 1), mq = four ? { tab:3, l:"sweet", kind:"four", c } : { tab:1, l:"sweet", kind:"tear", c }, z = four ? MB.QA[c] : MB.TR[c], G = four ? [z[0], z[1], z[3]] : z, tot = four ? 360 : 180, v = tot - G.reduce((a, x) => a + x, 0), s = G.reduce((a, x) => a + x, 0);
  return NUMQ({ cat:four ? "fd-quad" : "fd-tri", key:"torn", q:`The ${four ? "four" : "three"} corners of ${four ? nwm("ABCD") : tri_("ABC")} are torn off, and their points are put together. ${eqN("∠A", G[0] + "°")}${four ? `, ${eqN("∠B", G[1] + "°")} and ${eqN("∠D", G[2] + "°")}` : ` and ${eqN("∠B", G[1] + "°")}`}. How big is ${an1("C")}?`, pic:ePic("mb", mq, "tear"), eng:"mb", mq, start:"tear", stop:"half", land:"find", calc:false, why:() => `${four ? "They go all the way round, so they add to 360°." : "They make a straight line, so they add to 180°."} ${SOL(nwm(`${tot}° − ${G.map(x => x + "°").join(" − ")} = ${v}°`))}` }, [Fd(v, [[s, "That is the ones that we know, put together."], [(four ? 180 : 360) - s, four ? "They go all the way round. That is more than a straight line." : "They make a straight line, not a full turn."], [tot - G[0], "Take away the others as well."]])], `${nwm("∠C =")} @0@`);
}

/* ---------- could these be its angles? ---------- */
function fdCanB(level){
  const S5 = level === "sweet" ? 10 : 5, T = [], mk = (ok, four) => { const tot = four ? 360 : 180; for(let i = 0; i < 900; i++){ const n = four ? 4 : 3, a = upTo(n - 1).map(() => S5 * rnd(3, Math.floor((four ? 130 : 95) / S5))), s = a.reduce((x, y) => x + y, 0), z = tot + (ok ? 0 : pick([-S5, S5, -2 * S5, 2 * S5])) - s; if(z < 20 || z > (four ? 150 : 130) || z === 90 && a.includes(90) && !four) continue; const A = shuffle(a.concat([z])), k = A.join(); if(T.some(t => t[3] === k)) continue; return [A, ok, four, k]; } return null; };
  const kinds = level === "sweet" ? [[1, 0], [0, 0], [1, 0], [0, 0]] : [[1, 0], [0, 0], [1, 1], [0, 1]]; kinds.forEach(([ok, four]) => { const z = mk(!!ok, !!four); if(z) T.push(z); }); const L = shuffle(T), row = ([A, , four]) => `${level === "sweet" ? "" : four ? "Quadrilateral: " : "Triangle: "}${nwm(A.map(x => x + "°").join(", "))}`;
  return SORTQ({ cat:"fd-can", key:"canB", keep:true, q:level === "sweet" ? "Could these be the three angles of a triangle?" : "Could these be the angles of a triangle, or of a quadrilateral?", nudge:"Add them.", why:() => L.map(([A, ok, four]) => `${nwm(A.map(x => x + "°").join(" + "))} = ${A.reduce((x, y) => x + y, 0)}°${ok ? " ✓" : `, not ${four ? 360 : 180}°`}.`).join(" ") }, L.map(z => [row(z), z[1] ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}

/* ---------- is there enough? ---------- */
const CANW = {
  tri:["It only looks isosceles. Nothing is marked", ["No lengths are given", "Lengths would only make it bigger or smaller. Two marks for equal sides would be enough."], ["The two angles at the bottom are always equal", "Only when the sides opposite them are equal."], "Two of its sides are equal"],
  par:["It only looks like a parallelogram. Nothing is marked", ["No lengths are given", "Lengths alone wouldn’t fix it. Arrows for parallel sides would be enough."], ["Opposite angles are always equal", "Only in some quadrilaterals. This one isn’t marked as one."], "Its opposite sides are parallel"],
  kit:["The marks make it a kite", ["It looks the same on both sides", "Looking isn’t a reason. The marks are."], ["The four angles add to 360°", "That is true, but we only know one of them."], "The marks make it a kite"],
  tr2:["Two sides are marked as equal", ["It looks the same on both sides", "Looking isn’t a reason. The marks are."], ["The three angles add to 180°", "That is true, but we only know one of them."], "Two sides are marked as equal"]
};
function fdEnough(level){
  const c = rnd(0, MB.CAN.length - 1), k = MB.CAN[c], mq = { tab:4, l:LVE[level], kind:"can", c, d:level === "mild" ? 0 : pick(TRN) }, W = CANW[k.k], id = x => x, no = !!k.no;
  return FORMQ({ cat:"fd-enough", key:"en" + (no ? 0 : 1), q:`${k.giv(id)} Is there enough to work out ${X_}?`, pic:ePic("mb", mq, "call"), eng:"mb", mq, start:"call", stop:"call", land:no ? "show" : "v0", why:() => no ? `Pull a corner, and x changes. ${W[0]}, so there isn’t enough.` : `${W[0]}, so x can’t change: ${nwm(`x = ${k.v}°`)} ${rsn(k.r, k.rp(id))}.` },
    [rowOrd("Is there enough?", [["Yes", "Use only what is marked, not what it looks like."], ["No", "Look at the marks again. They hold x still."]], no ? 1 : 0), rowPick("Because…", [[W[0]], W[1], W[2]])]);
}

/* ---------- what must stay true? ---------- */
function fdKeep(level){
  const f = pick(level === "mild" ? ["iso1", "isoS", "ex1", "pA", "pC", "pS", "pD", "reD", "rS", "rP", "kA"] : ["apex", "base", "isoX", "twoI", "pTri", "rhB", "rhX", "reX", "kiX", "pIso"]); for(let i = 0; i < 30; i++){
    const mq = figMQ(f, level === "mild" ? "mild" : "medium", { up:true }), { b } = bOf(mq), k = b.keep; if(!k || /happen to x/.test(k.q)) continue; mq.l = LVE[level];
    return CH({ cat:"fd-keep", key:"keep" + f, q:`${b.giv}<br>${k.q}`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", stepT:{ f0:["Pull it", "Some things change when it is pulled. Some can’t."] }, set:{ what:true }, land:"keep", why:() => `${k.a[0]}: ${k.a[1]}` }, [[cap(k.a[0])]].concat(k.w.map(z => [cap(z[0]), z[1]])), 4);
  } return null;
}

/* ---------- finish the proof ---------- */
const PRF = {
  sum:level => { const c = rnd(0, MB.TR.length - 1), v = rnd(0, 2), L = level === "mild" ? "ABCDE" : pick(["PQRST", "KLMNP", "EFGHJ"]), mq = { tab:1, l:"med", kind:"fill", c, v, d:0, L }, m = MB.mapL(L), V = "CAB"[v], I = "ABC"[v], J = "BCA"[v], A = z => nwm(`∠${m(z)}`), prl = `${m("DE")} ∥ ${m(I + J)}`;
    return { mq, at:"r0", q:`${nwm(m("DE"))} is drawn through ${nwm(m(V))}, with ${nwm(prl)}. Finish the proof that the angles of △${nwm(m("ABC"))} add to 180°.`, land:"so", end:`Swap each one for the angle that it matches: ${nwm(`∠${m("A")} + ∠${m("B")} + ∠${m("C")} = 180°`)}.`,
      L:[[`${A("D" + V + I)} = ${A(V + I + J)}`, "alt"], [`${A(J + V + "E")} = ${A(V + J + I)}`, "alt"], [`${A("D" + V + I)} + ${A(I + V + J)} + ${A(J + V + "E")} = 180°`, "line"]], bank:["alt", "line", "tri", "corr"].concat(level === "mild" ? [] : ["coint", "point"]),
      no:{ tri:"That is what we are trying to prove, so we can’t use it yet.", corr:"They are on opposite sides of the line that crosses, so they aren’t corresponding.", coint:"Those two match. Co‑interior angles add to 180°.", point:"They only go halfway round: a straight line.", alt:"This line is a total. Alternate angles say that two angles match.", line:"This line says that two angles match. That fact is about a total." } }; },
  out:level => { const c = rnd(0, 3), mq = { tab:2, l:"mild", kind:"extp", c }, A = z => nwm(`∠${z}`); void level;
    return { mq, at:"line", q:`${nwm("AB")} is extended to ${nwm("D")}, and ${nwm("BE")} is drawn with ${nwm("BE ∥ AC")}. Finish the proof about the exterior angle ${nwm("∠CBD")}.`, land:"sum", end:`The two parts make ${nwm("∠CBD")}, so ${nwm("∠CBD = ∠A + ∠C")}.`,
      L:[[`${A("CBE")} = ${A("C")}`, "alt"], [`${A("EBD")} = ${A("A")}`, "corr"]], bank:["alt", "corr", "coint", "triExt"].concat(["line"]), no:{ triExt:"That is what we are trying to prove, so we can’t use it yet.", coint:"Those two match. Co‑interior angles add to 180°.", line:"The two angles are at different points.", alt:"They are on the same side of the line that crosses, so they aren’t alternate.", corr:"They are on opposite sides of the line that crosses, so they aren’t corresponding." } }; },
  out2:level => { const c = rnd(0, 3), mq = { tab:2, l:"mild", kind:"extp", c }, L = level === "medium" ? pick(["ABCD", "PQRS", "KLMN"]) : "ABCD", m = s => [...s].map(z => L["ABCD".indexOf(z)]).join(""), A = z => nwm(`∠${m(z)}`);
    return { mq:null, fig:() => { const [a, c0] = [rnd(44, 62), rnd(48, 74)], P = triAA(a, 180 - a - c0, c0, 8), F0 = triFig(P, { n:L }); F0.p.D = [P[1][0] + 3.6, P[1][1]]; if(F0.nm) F0.nm.D = L[3]; F0.seg.push("BD"); return figP(F0, { H:200 }); }, q:`${nwm(m("AB"))} is extended to ${nwm(m("D"))}. Here is another proof about ${A("CBD")}. Finish it.`, land:null, end:`Both make 180° with ${A("ABC")}, so ${nwm(`∠${m("CBD")} = ∠${m("A")} + ∠${m("C")}`)}.`,
      L:[[`${A("A")} + ${A("C")} + ${A("ABC")} = 180°`, "tri"], [`${A("CBD")} + ${A("ABC")} = 180°`, "line"]], bank:["tri", "line", "triExt", "vert", "quad"], no:{ triExt:"That is what we are trying to prove, so we can’t use it yet.", vert:"Vertically opposite angles match. This line is a total.", quad:"There are only three corners here, and a total of 180°.", tri:"One of these two angles is outside the triangle.", line:"These three are the corners of the triangle. They don’t sit on one line." } }; }
};
const proofOf = K => level => { const z = PRF[pick(K)](level), mk = l => ({ st:l[0], r:l[1], no:z.no }); return SAYQ(Object.assign({ cat:"fd-proof", key:"proof", q:z.q, pic:z.mq ? ePic("mb", z.mq, z.at, { vote:true }) : z.fig(), why:() => `${SOL(...z.L.map(l => `${l[0]} <span class="rsn">(${RZ[l[1]].t})</span>`))}${z.end}` }, z.mq ? { eng:"mb", mq:z.mq, start:z.at, stop:z.at, stepT:{ [z.at]:["The figure", "The line is there. Now say why each step works."] }, land:z.land } : {}), z.L.map(mk), shuffle(z.bank)); };
const fdProof = proofOf(["sum"]), fdProofX = proofOf(["out", "out2"]);

/* ---------- which one is the exterior angle? ---------- */
function fdExtW(level){
  const a = rnd(48, 66), c = rnd(44, 72), P = triAA(a, 180 - a - c, c, 7), B = P[1], d = level === "medium" ? pick([0, 0, 200, 140, 325]) : 0, up = FX.dirP(B, P[2]), pt = (x, y) => [B[0] + x, B[1] + y], pic = (seg, an, extra, px) => { const F0 = triFig(P, {}); F0.no = "ABCDEG"; Object.assign(F0.p, extra); F0.seg = F0.seg.concat(seg); F0.an = an; const R = spinF(F0, d); return figO(R, "a triangle with an angle marked", px); }, D = pt(3.2, 0), E = [B[0] - up[0] * 2.8, B[1] - up[1] * 2.8], mk = { c:CQ.x, f:.26 };
  const right = pic(["BD"], { CBD:mk }, { D }), full = pic([], { ABC:Object.assign({ rf:1 }, mk) }, {}, 28), ins = pic(["BD"], { ABC:mk }, { D }), vert = pic(["BD", "BE"], { DBE:mk }, { D, E }), off = pic(["BG"], { CBG:mk }, { G:pt(2.7, 1.55) });
  return CH({ cat:"fd-ext", key:"extW", gph:true, q:"In which picture is an <b>exterior angle</b> of the triangle marked?", eng:"mb", mq:{ tab:2, l:"med", kind:"back", c:rnd(0, 4), d:0 }, after:true, land:"how", why:() => "It is between a side of the triangle and the next side carried on. With the angle inside, it makes a straight line." }, [[right], [full, "That is everything outside, all the way round: a reflex angle."], [vert, "Both sides are carried on, and that angle is opposite the one inside. It is equal to it."], pick([[off, "That line isn’t a side carried on. It bends at the corner."], [ins, "That one is inside the triangle."]])], 4);
}
const spinF = (F0, d) => d ? FX.mapF(F0, p => turnP(p, d)) : F0;

/* ---------- a corner that points in ---------- */
function fdDart(level){
  const c = rnd(0, MB.DA.length - 1), z = MB.DA[c], inn = half(), ask = inn ? 2 : pick([0, 1, 3]), v = z[ask], K = [0, 1, 2, 3].filter(i => i !== ask), L = pick(LTF), m = MB.mapL(L), P0 = MB.quadF(z[0], z[1], z[3], z[4], z[5]), P = ["A", "B", "C", "D"].map(k => P0[k]), F0 = quaFig(spin(P, pick([0, 0, 25, 340])), { n:m("ABCD") }); Z4.forEach((t, i) => { F0.an[t] = Object.assign({ l:i === ask ? "x" : `${z[i]}°`, c:i === ask ? CQ.x : CQ.line }, i === ask ? { f:.16 } : {}, i === 2 ? { rf:1 } : {}); }); void level;
  const s = K.reduce((a, i) => a + z[i], 0), F2 = Object.assign({}, F0, { seg:F0.seg.concat([["AC", { c:"#1d4ed8", w:.85, d:1, z:1 }]]), an:Object.assign({}, F0.an, { [Z4[ask]]:Object.assign({}, F0.an[Z4[ask]], { l:v + "°", c:CQ.ok }) }) });
  return SAYQ({ cat:"fd-quad", key:"dart", q:`${nwm(m("ABCD"))} is a quadrilateral, and one corner points in. How big is ${X_}, and why?`, pic:figP(F0, { H:250 }), pic2:figP(F2, { H:250 }), calc:true, why:() => `One cut from the corner that points in makes two triangles, so it is still 360°. ${SOL(`${nwm(`x = 360° − ${K.map(i => z[i] + "°").join(" − ")} = ${v}°`)} ${rsn("quad", { q:m("ABCD") })}`)}` },
    [{ lhs:nwm("x ="), field:Fd(v, [[s, "That is the three angles that we know."], [360 - v, inn ? "That is the small angle outside. The one inside is more than 180°." : "That is the other three together."], [Math.abs(180 - s), "Four corners add to 360°."]]), r:"quad", no:{ tri:"This figure has four corners.", point:"x is one corner. The four angles don’t go round one point.", pA:"No sides are marked as parallel.", line:"The angles aren’t on a straight line.", kA:"No sides are marked as equal." } }], shuffle(["quad", "tri", "point", "pA"]));
}

/* ---------- somebody’s working: which line goes wrong, and why? ---------- */
const wkF = L => `<div class="wkQ">${L.map((t, i) => `<div><b>${i + 1}</b><span>${nwm(plainT(t[0]))}${t[1] ? ` <span class="rsn">(${t[1]})</span>` : ""}</span></div>`).join("")}</div>`;
/* { F the figure · giv · ln the lines · bad the first one that isn't true · why the choices · fix } */
const FLB = {
  top:() => { const a = 2 * rnd(18, 42), L = pick(["ABC", "PQR", "KLM"]), [A, B, C] = L; return { F:triFig(spin(triAA((180 - a) / 2, (180 - a) / 2, a, 7), pick([0, 30, 335])), { n:L, t:[1, 1, 0], al:["", "x", dgT(a)] }), giv:`${eqN(C + A, C + B)} and ${eqN("∠" + C, dgT(a))}.`, ln:[[`∠${A} = ∠${C} = ${a}°`, `base angles of isosceles △${L}`], [`x = 180° − ${a}° − ${a}°`, `angle sum of △${L}`], [`x = ${180 - 2 * a}°`]], bad:0, why:[[`${an1(C)} isn’t one of the equal angles: it is between the equal sides`], ["The triangle isn’t isosceles", "Two of its sides are marked as equal."], ["The angles should add to 360°", "A triangle has 180°."]], fix:`The equal angles are ${an1(A)} and ${an1(B)}, opposite the equal sides: ${nwm(`x = (180° − ${a}°) ÷ 2 = ${(180 - a) / 2}°`)}.` }; },
  look:() => { const c = rnd(52, 68), b0 = rnd(50, 70); if(Math.abs(b0 - (180 - b0 - c)) < 3) return null; const e = 180 - b0, L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, P = triAA(180 - b0 - c, b0, c, 7), F0 = triFig(P, { n:L.slice(0, 3), al:["x", "", dgT(c)] }); F0.p.D = [P[1][0] + 3.3, P[1][1]]; F0.nm.D = D; F0.seg.push("BD"); F0.an.CBD = { l:dgT(e), c:CQ.line }; return { F:F0, giv:`${nwm(A + B)} is extended to ${nwm(D)}.`, ln:[[`∠${A}${B}${C} = 180° − ${e}° = ${b0}°`, "angles on a straight line"], [`x = ∠${A}${B}${C}`, `base angles of isosceles △${A}${B}${C}`], [`x = ${b0}°`]], bad:1, why:[["No sides are marked as equal. It only looks isosceles"], [`${an1(A + B + C)} isn’t ${dgN(b0)}`, `It is: 180° − ${e}° = ${b0}°.`], ["The base angles of an isosceles triangle aren’t equal", "They are. But nothing says that this one is isosceles."]], fix:`Use the exterior angle: ${nwm(`x = ${e}° − ${c}° = ${e - c}°`)}.` }; },
  cut:() => { const b = rnd(104, 124), c = rnd(24, 40), d0 = 180 - b; if(Math.abs(c * 2 - d0) < 8 || b + c > 158) return null; const y = 180 - b - c, k = 6.4, bc = k * Math.sin(c * Math.PI / 180) / Math.sin(y * Math.PI / 180), L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, F0 = quaFig(paQ(k, bc, 180 - b), { n:L, ar:[1, 2, 1, 2] }); F0.seg.push(["AC", { c:"#1d4ed8", w:.85, z:1 }]); F0.an = { ABC:{ l:dgT(b), c:CQ.line }, BAC:{ l:dgT(c), c:CQ.line }, CAD:{ l:"x", c:CQ.x, f:.16 } }; return { F:F0, giv:`${nwm(L)} is a parallelogram.`, ln:[[`∠${D}${A}${B} = 180° − ${b}° = ${d0}°`, `co‑interior angles, ${A}${D} ∥ ${B}${C}`], [`x = ${d0}° ÷ 2`, `the diagonal ${A}${C} cuts the angle in half`], [`x = ${vs(d0 / 2)}°`]], bad:1, why:[["The diagonals of a parallelogram cut each other in half, not the angles"], [`${an1(D + A + B)} isn’t ${dgN(d0)}`, `It is: 180° − ${b}° = ${d0}°.`], [`${nwm(A + C)} isn’t a diagonal`, "It joins two opposite corners, so it is."]], fix:`The two parts make ${dgN(d0)}: ${nwm(`x = ${d0}° − ${c}° = ${d0 - c}°`)}.` }; },
  near:() => { const c = rnd(58, 80), b0 = rnd(42, 58); if(Math.abs(b0 - c) < 6) return null; const e = 180 - b0, L = pick(["ABCD", "PQRS", "KLMN"]), [A, B, C, D] = L, P = triAA(180 - b0 - c, b0, c, 7), F0 = triFig(P, { n:L.slice(0, 3), al:["x", "", dgT(c)] }); F0.p.D = [P[1][0] + 3.3, P[1][1]]; F0.nm.D = D; F0.seg.push("BD"); F0.an.CBD = { l:dgT(e), c:CQ.line }; return { F:F0, giv:`${nwm(A + B)} is extended to ${nwm(D)}.`, ln:[[`∠${A}${B}${C} = 180° − ${e}° = ${b0}°`, "angles on a straight line"], [`x = ${e}° − ${b0}°`, `exterior angle of △${A}${B}${C}`], [`x = ${e - b0}°`]], bad:1, why:[["The exterior angle equals the two far angles, not the one beside it"], [`${an1(A + B + C)} isn’t ${dgN(b0)}`, `It is: 180° − ${e}° = ${b0}°.`], [`${an1(C + B + D)} isn’t an exterior angle`, "It is: a side is carried on."]], fix:`The far angles are x and ${an1(C)}: ${nwm(`x = ${e}° − ${c}° = ${e - c}°`)}.` }; },
  opp:() => { const a = pick([[62, 78], [70, 64], [58, 75], [66, 80]]), L = pick(["PQRS", "KLMN", "EFGH"]), [A, B, C, D] = L, P = [[0, 0], [8, 0], null, null], h = 4, r = Math.PI / 180; P[3] = [h / Math.tan(a[0] * r), h]; P[2] = [8 - h / Math.tan(a[1] * r), h]; if(P[2][0] - P[3][0] < 1.6) return null; return { F:quaFig(P, { n:L, ar:[1, 0, 1, 0], al:[dgT(a[0]), "", "x", ""] }), giv:`${nwm(L)} is a trapezium, with ${prN(A + B, D + C)}. ${eqN("∠" + B, dgT(a[1]))}.`, ln:[[`x = ∠${A}`, `opposite angles of ${L}`], [`x = ${a[0]}°`]], bad:0, two:1, why:[["Opposite angles match in a parallelogram. Only one pair of sides is parallel here"], [`${an1(A)} isn’t opposite x`, "It is: they are across from each other."], ["The angles of a trapezium don’t add to 360°", "They do, in every quadrilateral."]], fix:`Use the parallel sides: ${nwm(`x = 180° − ${a[1]}° = ${180 - a[1]}°`)} (co‑interior angles).` }; }
};
const dgT = v => `${vs(v)}°`;
function flawQ(K, n){ return level => { let z = null, k = ""; for(let i = 0; i < 40 && !z; i++){ k = pick(K); z = FLB[k](); } if(!z) return null; const who = pick(PEOPLE);
  return FORMQ({ cat:"fd-flaw", key:"flaw" + k, q:`${z.giv} ${who} worked out x. One line is the first to go wrong.${wkF(z.ln)}`, pic:figP(z.F, { H:200 }), why:() => `Line ${z.bad + 1}: ${lc1(plainT(z.why[0][0]) === z.why[0][0] ? z.why[0][0] : z.why[0][0])}. ${z.fix}` },
    [rowOrd("Which line?", z.ln.map((t, i) => [`Line ${i + 1}`, i < z.bad ? `Line ${i + 1} is right.` : "It follows from a line that was wrong already."]), z.bad), rowPick("What is wrong with it?", z.why)]); }; }
const lc1 = s => /^(<|A |I |[A-Z]{2})/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const fdFlawA = flawQ(["top", "look"]), fdFlawB = flawQ(["cut", "near", "opp"]), fdFlaw = flawQ(["top", "look", "cut", "near", "opp"]);

/* ---------- does it show that it must be true? ---------- */
const PROOF_Y = [
  ["I drew a line through C parallel to AB. The alternate angles match, and the three make a straight line.", "It works for every triangle, whatever its angles are."],
  ["One diagonal cuts any quadrilateral into two triangles, and 2 × 180° = 360°.", "There is always a cut like that, and every triangle has 180°."],
  ["The exterior angle and the two far angles both make 180° with the angle beside it.", "It uses two facts that are true for every triangle."]
];
const PROOF_N = [
  ["I measured the angles of 50 triangles. They always came to about 180°.", "50 isn’t every triangle, and “about” isn’t exactly."],
  ["I tore off the corners, and they fitted along my ruler.", "It is one triangle, and 179° would look the same."],
  ["In an equilateral triangle, 60° + 60° + 60° = 180°.", "That is only one kind of triangle."],
  ["I pulled the corner on the screen, and the total never changed.", "The screen shows that it happens, not why it has to."],
  ["Our whole class cut out a triangle, and everyone got 180°.", "That is one triangle each. It isn’t a reason."],
  ["A square has four right angles, and 4 × 90° = 360°.", "That is only one kind of quadrilateral."]
];
function fdWho(level){ void level; const L = shuffle(shuffle(PROOF_Y).slice(0, 2).map(z => z.concat("y")).concat(shuffle(PROOF_N).slice(0, 2).map(z => z.concat("n")))); return SORTQ({ cat:"fd-proof", key:"who", keep:true, q:"Is it a proof, or is it only an example?", nudge:"Would it still work for a triangle that nobody has drawn yet?", why:() => whyL(L.map(z => z[1])) }, L.map((z, i) => [`${rwN(i)}“${z[0]}”`, z[2]]), [["y", "A proof"], ["n", "Not a proof"]]); }

/* ---------- always, sometimes, never ---------- */
const FD_AS = [
  ["An exterior angle of a triangle is bigger than each of the two far angles.", "a", "An exterior angle is the two far angles together, so it is bigger than each one."],
  ["An exterior angle of a triangle is obtuse.", "s", "An exterior angle is acute when the angle beside it is obtuse."],
  ["An exterior angle and the angle beside it add to 180°.", "a", "They make a straight line."],
  ["The angles of a big triangle add to more than those of a small one.", "n", "Every triangle has 180°, big or small."],
  ["Two angles of a triangle add to more than 90°.", "s", "In a right-angled triangle the two small ones add to exactly 90°."],
  ["The largest angle of a triangle is 60° or more.", "a", "If all three were less than 60°, they would add to less than 180°."],
  ["A triangle has two angles of 95°.", "n", "Two angles of 95° are more than 180° already."],
  ["A quadrilateral has four obtuse angles.", "n", "Four angles of more than 90° would add to more than 360°."],
  ["A quadrilateral has three obtuse angles.", "s", "100°, 100°, 100° and 60° add to 360°, and a square has none."],
  ["In a parallelogram, two angles next to each other add to 180°.", "a", "They are co‑interior angles on parallel lines."],
  ["The angles of a non-convex quadrilateral add to 360°.", "a", "One cut still makes two triangles."],
  ["Opposite angles of a kite are equal.", "s", "One pair always matches. Both pairs match only in a rhombus."],
  ["The equal angles of an isosceles triangle are 90° each.", "n", "Two of them would make 180°, with nothing left for the third."]
];
const fdAsn = level => asnQ({ cat:"fd-always", key:"asn", q:"Is it always true, sometimes true or never true?", nudge:"Think of a very thin one, and a very wide one." }, FD_AS, level === "spicy" ? 4 : 3);

/* ---------- 720° or 360°? ---------- */
function fdCross(level){
  void level; const c = rnd(0, 2), side = half(), mq = { tab:3, l:"spicy", kind:"cross", c };
  return side ? CH({ cat:"fd-proof", key:"cross", q:"A point on one side of a quadrilateral is joined to the other two corners. That makes 3 triangles, and <span class=\"nw\">3 × 180° = 540°</span>. What has to be taken away to get the four corners?", eng:"mb", mq, after:true, land:"side", why:() => "The three angles at the point make a straight line, and they aren’t corners. 540° − 180° = 360°." }, [["180°: the angles at the point make a straight line"], ["360°: the angles at the point make a full turn", "The point is on a side, so they only go halfway round."], ["Nothing: a quadrilateral like this has 540°", "Every quadrilateral has 360°."], ["90°: there is a right angle at the point", "Nothing says that there is."]])
    : CH({ cat:"fd-proof", key:"cross", q:`${CLAIM(pick(PEOPLE), "Both diagonals cut a quadrilateral into 4 triangles, and <span class=\"nw\">4 × 180° = 720°</span>. So its angles add to 720°.")}What is the mistake?`, pic:ePic("mb", mq, "call"), eng:"mb", mq, start:"call", stop:"call", stepT:{ call:["Four triangles", "Look for angles that aren’t corners of the shape."] }, land:"take", why:() => "The four angles where the diagonals cross make a full turn, 360°, and they aren’t corners. 720° − 360° = 360°." }, [["The four angles in the middle aren’t corners of the shape"], ["Those triangles don’t have 180° each", "Every triangle has 180°."], ["The diagonals make only two triangles", "Two cuts that cross make four."], ["It works, because it isn’t a square", "Every quadrilateral has the same total."]]);
}

/* ---------- another way to the same answer ---------- */
function fdWays(level){
  void level; const c = rnd(0, MB.WYS.length - 1), w = MB.WYS[c], id = x => x, b = FAM[w.f].build(w.p, id), two = w.two(w.p, id), mq = { tab:4, l:"spicy", kind:"ways", c }, right = [...new Set(two.map(t => t.r))], W = [...new Set(two.flatMap(t => t.w.map(z => z[0])))].filter(k => !right.includes(k)), extra = b.links.map(l => l.r).filter(k => !right.includes(k)), bank = shuffle(right.concat([...new Set(W.concat(extra))].slice(0, 3)));
  const own = (t, k) => { const z = t.w.find(y => y[0] === k); return z ? z[1] : b.links.some(l => l.r === k) ? `That is the first way. This one doesn’t use it.` : right.includes(k) ? "That is the reason for the other line." : "That fact doesn’t give this line."; };
  return SAYQ({ cat:"fd-ways", key:"ways", q:`${b.giv} ${w.who} found x like this:${wkF(b.links.map(l => [MB.lineOf(l, "°"), rzW(l.r, l.rp)]))}Here is another way${two.length > 1 ? "" : " for the last line"}. Give the reason${two.length > 1 ? "s" : ""}.`, pic:ePic("mb", mq, "one", { vote:true }), eng:"mb", mq, start:"one", stop:"one", stepT:{ one:["The first way", "The sizes in green were found the first way."] }, land:two.length > 1 ? "t1" : "t0", why:() => SOL(...two.map(t => `${t.st} ${rsn(t.r, t.rp)}`)) }, two.map(t => ({ st:t.st, r:t.r, no:Object.fromEntries(bank.filter(k => k !== t.r).map(k => [k, own(t, k)])) })), bank);
}

/* ---------- x in the angles: Spicy only (Jeff, 27 Dec) ---------- */
const algF = g => { const F0 = Object.assign({}, g.F, { an:{}, sl:{} }); g.S.forEach(([z, a, c]) => { const e = MB.exL(a, c); if(g.cm) F0.sl[z] = [`${MB.exT(a, c)} cm`, a ? CQ.x : null]; else F0.an[z] = { l:e, c:a ? CQ.x : CQ.line, f:a ? .1 : 0 }; }); return F0; };
const EQH = t => `<span class="eqn nb">${t.replace(/x/g, X_)}</span>`;
const algOf = L => level => {
  void level; const c = pick(L), g = MB.ALG[c], mq = { tab:g.t, l:"spicy", kind:"alg", c }, [bz, ba, bc] = g.S[g.big], V = ba * g.x + bc, un = g.cm ? "cm" : "°", id = x => x, who = g.cm ? nwm(bz) : bz === "ACB" || bz === "ABC" || bz === "BAC" ? an1(bz) : an1(bz);
  void id; return FORMQ({ cat:"fd-alg", key:"alg" + g.r, q:`${g.r === "triExt" ? `${nwm("AB")} is extended to ${nwm("D")}. ` : g.r === "pA" || g.r === "coint" || g.r === "pS" ? `${nwm("ABCD")} is a parallelogram. ` : g.r === "iso" ? `${eqN("CA", "CB")}. ` : ""}Choose the equation, solve it, and find ${who}.`, pic:ePic("mb", mq, "f0"), eng:"mb", mq, start:"f0", stop:"f0", land:"size", calc:true, why:() => `${RZ[g.r].full} ${SOL(EQH(g.eq), ...g.ls.map(EQH), nwm(g.chk))}` },
    [rowPick("Which equation?", [[EQH(g.eq)]].concat(g.ew.map(z => [EQH(z[0]), z[1]]))), rowF(EQH("x ="), Fn(g.x, g.xw.concat(V !== g.x ? [[V, "That is the size. x is what makes it."]] : []))), rowF(nwm(`${plainT(who)} =`), Object.assign(Fn(V, V !== g.x ? [[g.x, "That is x. Put it into the size."]] : []), { unit:un }))]);
};
const fdAlgA = algOf([0, 1, 2, 3, 4, 5, 6, 7]), fdAlgB = algOf([8, 9, 10, 11, 12]);

/* ---------- mistakes ---------- */
const FDMIS = {
  ext:() => { const a = rnd(40, 64), b = rnd(50, 75); return { q:`The angle inside is ${a}°, so the exterior angle is 360° − ${a}° = ${360 - a}°.`, L:[["An exterior angle makes a straight line with the angle inside, not a full turn"], [`It should be ${a}° too`, "They would match only if they were both 90°."], [`It should be 90° − ${a}°`, "Nothing here says 90°."]], w:`A side is carried on, so the two make 180°: ${nwm(`180° − ${a}° = ${180 - a}°`)}.`, b }; },
  bot:() => ({ q:"The equal angles of an isosceles triangle are always the two at the bottom.", L:[["They are opposite the equal sides, whichever way the triangle is turned"], ["They are always the two at the top", "Turn it round, and they move. The equal sides decide."], ["An isosceles triangle has no equal angles", "It has two. The equal sides decide which."]], w:"Turn the triangle, and the equal angles go with it. Each one is opposite one of the equal sides." }),
  half:() => { const a = 2 * rnd(20, 38); return { q:`The top angle of my isosceles triangle is ${a}°, so each of the others is ${a / 2}°.`, L:[[`Take ${a}° away from 180° first, then halve what is left`], [`They are ${a}° each`, "That is only true when all three sides are equal."], [`They are 180° − ${a}° = ${180 - a}° each`, "That is the two of them together."]], w:`${nwm(`(180° − ${a}°) ÷ 2 = ${(180 - a) / 2}°`)}. Check: ${nwm(`${a}° + ${(180 - a) / 2}° + ${(180 - a) / 2}° = 180°`)}.` }; },
  co:() => { const a = rnd(100, 128); return { q:`In my parallelogram ${nwm("∠A")} is ${a}°, so ${nwm("∠B")} is ${a}° too.`, L:[["Angles next to each other are co‑interior. They add to 180°"], ["All four angles add to 180°", "They add to 360°."], ["Angles next to each other add to 90°", "They are co‑interior angles on parallel lines."]], w:`${nwm(`∠B = 180° − ${a}° = ${180 - a}°`)}. The one that matches ${nwm("∠A")} is ${nwm("∠C")}, across from it.` }; },
  big:() => ({ q:"If I make every side of a triangle twice as long, its angles add to 360°.", L:[["Longer sides don’t change the angles. They still add to 180°"], ["They add to 180° × 3", "The angles stay as they were."], ["It isn’t a triangle any more", "It still has three straight sides."]], w:"Every triangle has 180°, whatever its size." })
};
const fdMis = misQ("fd-mis", FDMIS, { sweet:["bot", "big"], mild:["bot", "ext", "co", "big"], medium:["half", "ext", "co"], spicy:["half", "ext"] });

/* ---------- which two things could it be? ---------- */
function fdIso2(level){
  void level; const a = pick([40, 50, 70, 80, 36, 72, 44, 52, 64, 76]), p = 180 - 2 * a, q = (180 - a) / 2, L = pick(["ABC", "PQR", "KLM"]);
  return MAKEQ({ cat:"fd-two", key:"iso2", q:`One angle of an isosceles triangle is ${dgN(a)}. There are <b>two</b> different triangles that it could be. What are the other two angles in each one?`, eng:"mb", mq:{ tab:4, l:"med", kind:"chain", f:"apex", p:{ a }, d:0, L:"" }, after:true, land:"v1", calc:true, sig:String(a), why:() => `If ${dgN(a)} is one of the equal angles, the others are ${dgN(a)} and ${dgN(p)}. If it is between the equal sides, the others are ${dgN(q)} and ${dgN(q)}.` }, upTo(4).map(i => F([a, p, q, q][i], { unit:"°", al:"An angle" })), `<span class="tw">One triangle:</span> @0@ <span class="tw">and</span> @1@|<span class="tw">The other:</span> @2@ <span class="tw">and</span> @3@`, xs => {
    const A = xs.map(z => z.x), pr = [[A[0], A[1]], [A[2], A[3]]].map(z => z.slice().sort((x, y) => x - y)), W = [[Math.min(a, p), Math.max(a, p)], [q, q]], is = z => W.findIndex(w => eqv(w[0], z[0]) && eqv(w[1], z[1])), i = is(pr[0]), j = is(pr[1]); if(i >= 0 && j >= 0) return i !== j ? true : { nudge:"Both of yours are the same triangle. Find the other one." }; const k = i < 0 ? 0 : 1, s = pr[k][0] + pr[k][1]; void L; return !eqv(s + a, 180) ? `${nwm(`${a}° + ${vs(pr[k][0])}° + ${vs(pr[k][1])}° = ${vs(s + a)}°`)}, not 180°.` : "Two of the three angles have to be equal."; });
}
