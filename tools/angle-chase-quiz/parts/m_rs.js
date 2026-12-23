/* =====================================================================
   REASON IT OUT — the tool's tab 6: a chain of angles with a reason for
   every step, the reasons for someone else's working, the line with the
   mistake, and (only at Spicy) angles written with x: the equation and
   its reason first, then x, then the angle.
   ===================================================================== */
/* a question of one of the tool's families, with numbers that suit the level */
const FAMOK = {
  perp:q => q.a >= 24 && q.a <= 66 && q.a !== 45, three:q => { const x = 180 - q.a - q.b; return q.a !== q.b && x >= 28 && x <= 95 && x !== q.a && x !== q.b; }, bis:q => q.x >= 28 && q.x <= 68 && q.x !== 45 && q.x !== 60, two:q => q.T >= 48 && q.T <= 132 && Math.abs(q.T - 90) >= 8,
  fan:q => { const x = 180 - q.f - q.g; return q.f !== q.g && q.f >= 38 && q.g >= 38 && x >= 38 && x !== q.f && x !== q.g; }, bend:q => q.a !== q.b && q.a >= 28 && q.b >= 28 && q.a + q.b !== 90, mid:q => q.a !== q.b && q.a >= 28 && q.b >= 28 && q.a + q.b !== 90,
  out:q => q.a !== q.b && q.a >= 105 && q.b >= 105 && q.a <= 150 && q.b <= 150, pgram:q => q.a >= 52 && q.a <= 128 && Math.abs(q.a - 90) >= 10, trap:q => q.e >= 48 && q.e <= 78
};
const TURNS = level => lvAt(level, [0, rnd(-10, 10), pick([-1, 1]) * rnd(10, 30), pick([-1, 1]) * rnd(12, 40)]);
function famQ(fam, level){
  return tryQ(() => { const q = AC.makeFam(fam); if(!q) return null; if(level === "sweet") ["a", "b", "x", "f", "g", "T", "e"].forEach(k => { if(typeof q[k] === "number") q[k] = Math.round(q[k] / 5) * 5; }); q.rot = TURNS(level); if(level === "sweet") q.m = false; return q; }, q => !FAMOK[fam] || FAMOK[fam](q));
}
/* an extra line through a bend is in the figure from the start: the question names the angles it makes */
const AUX = { bend:1, out:1 };
function fixAux(R){
  if(!AUX[R.fam]) return R;
  /* the line EF is already drawn in the picture, so it is described in the question and not asked for */
  R.words = `${R.words} EF is drawn through E, parallel to them.`; R.chain.forEach(c => { if(c.pre && /^Draw/.test(c.pre)) c.pre = null; }); return R;
}
function rFam(level, fam){
  const q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q));
  return CHAINQ({ cat:R.chain.length > 2 ? "ao-three" : "ao-two", mq:q, R, level, key:fam === "two" ? "two" + q.i : fam, aux:!!AUX[fam] });
}
/* ---------- the reasons only: the working is there ---------- */
function rReas(level, fam){
  const q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q)), who = pick(NAMESP);
  const rows = R.chain.map(c => ({ key:c.k, name:`${AC.NAMEH(c.name)} = ${c.expr ? c.expr + " = " : ""}${c.val}°`, st:true, r:c.r, p:c.p, avoid:c.avoid, pre:c.pre && !c.also ? wq(c.pre) : "" }));
  /* the working is given, so the figure shows the angles it finds */
  const it = CH({ cat:"ao-reas", level, noPar:!R.chain.some(c => cl(c.r)), mq:q, R, rows, start:"chain", stop:"chain", scn:{ skip:["ar*"] }, view:"Reason it out", key:"reas" + fam, aux:!!AUX[fam], tail:"", q:`${wq(R.words)} Here is ${who}’s working. Choose the reason for each line.`, pic:ePic(q, R, "chain", { aux:!!AUX[fam], H:290, scn:{ skip:["ar*"] } }), why:() => linesOf(R) });
  it.chainR = R; return it;
}
/* ---------- which line has the mistake? ---------- */
const plainR = (r, p) => AC.reasonText(r, p);
function rFlaw(level, fam0){
  const fam = fam0 || pick(lvAt(level, [["perp", "two", "trap"], ["two", "fan", "trap", "three"], ["fan", "two", "mid", "trap", "pgram"], ["fan", "mid", "bend", "two", "out", "trap"]])), q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q)), ang = R.fig.ang, C = R.chain, n = C.length, who = pick(NAMESP), line = (c, o) => { o = o || {}; const e = o.expr != null ? o.expr : c.expr, v = o.val != null ? o.val : c.val; return `${AC.NAMEH(c.name)} = ${e ? e + " = " : ""}${v}°${WHYQ(plainR(o.r || c.r, c.p || { par:R.fig.par[0] ? `${R.fig.par[0][0]}${R.fig.par[0][1]} ∥ ${R.fig.par[1][0]}${R.fig.par[1][1]}` : PARAB }))}`; };
  const usesPar = C.findIndex(c => cl(c.r)), kinds = ["reason", "value", "none"]; /* only where one line uses the parallel lines: then only that line is wrong */
  if(level !== "sweet" && C.filter(c => cl(c.r)).length === 1 && ["two", "trap"].includes(fam)) kinds.push("nopar");
  const k = pick(kinds.concat(level === "sweet" ? ["reason", "value"] : ["reason", "value", "nopar"].filter(z => kinds.includes(z)))), L = C.map(c => line(c)); let bad = n, why;
  if(k === "reason"){
    bad = rnd(0, n - 1); const c = C[bad], pool = QCONF[c.r].filter(r => A_RS[r] && !(c.avoid || []).includes(r) && r !== c.r); if(!pool.length) return null;
    /* a wrong reason that is tempting here: a parallel-line reason only when there are parallel lines */
    const par = R.fig.par.length > 0, r = pool.find(z => !!PARR[z] === !!PARR[c.r]) || pool.find(z => !PARR[z] || par); if(!r) return null;
    L[bad] = line(c, { r }); why = `The angle is right, but the reason isn’t. “${cap(RSS(r))}” ${USEIT[r].replace(/^it /, "")}. The reason should be ${plainR(c.r, c.p)}.`;
  } else if(k === "value"){
    bad = n - 1; const c = C[bad], u = c.uses.map(z => ang[z].val); let e, v;
    if(["alt", "corr", "vert"].includes(c.r)){ v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `${cap(EQUALS[c.r].split(":")[0].replace(/^./, m => m.toLowerCase()))}, so ${AC.NAMEH(c.name)} = ${c.val}°.`; }
    else if(c.r === "coint"){ v = u[0]; e = ""; why = `Co-interior angles on parallel lines add to 180°. They aren’t equal: ${AC.NAMEH(c.name)} = 180° − ${u[0]}° = ${c.val}°.`; }
    else if(c.r === "adj"){ const a = Math.max(...u), b = Math.min(...u); v = a - b; e = `${a}° − ${b}°`; why = `The two angles are side by side and make ${AC.NAMEH(c.name)} together, so they are added: ${c.val}°.`; }
    else if(c.also){ v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `That is both of the equal angles together: ${AC.NAMEH(c.name)} is half of it, ${c.val}°.`; }
    else if(u.length === 1){ v = u[0]; e = ""; const T = c.r === "right" ? 90 : 180; why = `The angles add to ${T}°. They aren’t equal: ${AC.NAMEH(c.name)} = ${T}° − ${u[0]}° = ${c.val}°.`; }
    else { v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `${u[1]}° has to be taken away as well: ${AC.NAMEH(c.name)} = ${c.val}°.`; }
    if(v === c.val || v <= 0) return null; L[bad] = line(c, { expr:e, val:v });
  } else if(k === "nopar"){ bad = usesPar; const c = C[bad]; why = `Nothing on the figure says that ${NB(c.p.par)}. ${c.r === "coint" ? "Co-interior angles add to 180°" : `${cap(PN(c.r))} angles are equal`} only when the lines are parallel.`; }
  else why = "Every angle and every reason is right.";
  const R2 = k === "nopar" ? Object.assign({}, R, { fig:Object.assign({}, R.fig, { par:[] }) }) : R;
  if(k === "nopar" && AUX[fam]) return null;
  /* the lines aren't said to be parallel in words either */
  const words = k === "nopar" ? { two:"EF crosses AB and CD at P and Q.", fan:"AB and CD are straight lines.", trap:"BC is extended to E.", mid:"", pgram:"" }[fam] || "" : R.words, clean = /∥/.test(words) && k === "nopar" ? "" : words;
  return MC({ cat:"ao-flaw", mq:q, R:R2, same:true, start:"given", stop:"given", only:k === "nopar" ? ["given"] : null, view:"Reason it out", key:"flaw" + k + fam, aux:!!AUX[fam], lines:true, pic:ePic(q, R2, "given", { aux:!!AUX[fam], H:290 }), q:`${wq(clean)}${clean ? " " : ""}Which line of ${who}’s working has a mistake?`,
    opts:L.concat(["There is no mistake"]), right:bad, keep:true, whys:L.map((h, i) => i === bad ? null : bad === n ? "That line is right." : `Line ${i + 1} ${i > bad ? "follows from the line with the mistake" : "is right"}.`).concat([bad === n ? null : "Check every angle, and every reason. Then check the marks on the figure."]), why:() => why });
}
/* ---------- with an equation: only at Spicy ---------- */
function rEqn(level, fam){
  const q = famQ(fam, level); if(!q || q.c < 2) return null; q.rot = fam === "eqa" || fam === "eqc" ? TURNS(level) : rnd(-12, 12);
  const R = AC.derive(q), E0 = R.eqn, c = R.chain[0], a = AC.ALG, two = q.c2 != null, l = AC.lin(q.c, q.d), l2 = two ? AC.lin(q.c2, 0) : null, g = two ? null : R.fig.ang.g.val, x = q.x, v1 = q.c * x + q.d, sup = c.r === "line" || c.r === "coint", O = (h, X, why, ok) => ({ h, X, why, ok });
  let L;
  if(two){ const s = q.c + q.c2, df = Math.abs(q.c - q.c2); L = [O(`${l} + ${l2} = 180`, x, null, true), df ? O(`${l} = ${l2}`, null, "That says the two angles are equal. Look at where they are.") : null, O(`${l} + ${l2} = 360`, 360 / s, "360° is a full turn. What do these two angles make?"), O(`${l} + ${l2} = 90`, 90 / s, "90° is a right angle. What do these two angles make?")]; }
  else if(sup) L = [O(`${l} + ${g} = 180`, x, null, true), O(`${l} = ${g}`, (g - q.d) / q.c, "That says the two angles are equal. Look at where they are."), O(`${l} + ${g} = 360`, (360 - g - q.d) / q.c, "360° is a full turn. What do these two angles make?"), O(`${l} + ${g} = 90`, (90 - g - q.d) / q.c, "90° is a right angle. What do these two angles make?")];
  else L = [O(`${l} = ${g}`, x, null, true), O(`${l} + ${g} = 180`, (180 - g - q.d) / q.c, "That says the two angles add to 180°. Look at where they are."), O(`${l} + ${g} = 360`, (360 - g - q.d) / q.c, "That says the two angles add to 360°. Look at where they are."), O(`${l} + ${g} = 90`, (90 - g - q.d) / q.c, "That says the two angles add to 90°. Look at where they are.")];
  L = L.filter(Boolean).slice(0, 4); const eopts = shuffle(L.map((z, i) => ["e" + i, a(z.h), z.X, z.why])), nmA = AC.linA(q.c, q.d), nmH = `<span class="nw">${a(nmA)}</span>`;
  const reasonAvoid = [];
  const rows = [{ eq:true, key:"eq", name:"the equation", ask:"Which equation is right?", eopts, eok:"e0", r:c.r, avoid:reasonAvoid },
    { key:"x", name:"x", unit:"", ans:x, slips:sup && !two ? [{ x:v1 / q.c, msg:q.d ? "Deal with the number that is added or taken away before you divide." : "" }].filter(s => s.msg) : [], hint:`Solve the equation one step at a time. Then put your value of ${LT("x")} back in to check it.` },
    { key:"v", name:nmH, ans:v1, slips:[{ x, msg:`That is the value of ${LT("x")}. Put it into ${a(l)} to get the angle.` }, two ? { x:180 - v1, msg:"That is the other angle." } : { x:g === v1 ? -1 : g, msg:"That is the angle you were given." }], hint:`Put your value of ${LT("x")} into ${a(l)}.` }];
  const ang = R.fig.ang, maskV = {}; Object.keys(ang).forEach(k => { if(ang[k].show !== "given") maskV[k] = a ? ang[k].name : ""; });
  const it = CH({ cat:"ao-eqn", level, noPar:!cl(c.r), mq:q, R, rows, maskV, start:"given", stop:"given", view:"Reason it out", key:fam + (two ? 2 : ""), tail:"", pic:ePic(q, R, "given", { H:290 }), q:`${wq(R.words)} Find ${LT("x")}, and the size of the angle marked ${nmH}.`,
    why:() => linesOf(R).concat([`${AC.ALG(nmA)} = ${AC.DG(v1)}`]) });
  it.chainR = R; return it;
}
