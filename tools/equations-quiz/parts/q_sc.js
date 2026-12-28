/* =====================================================================
   SOLVING ON THE SCALES (sc) — make the moves on the scales at Sweet and
   Mild, write each line of working from Medium. One move, two moves, x on
   both sides: two moves at most. From Keep It Level. NESA dot point 4.
   ===================================================================== */
/* the shortest way, a move at a time: [{ m, l, r }] with each line as text */
const pathK = eq => { let L = mkL(eq), out = []; for(let i = 0; i < 6 && !solved(L); i++){ const m = bestMv(L); L = mvL(L, m); const [l, r] = lT(L); out.push({ m, l, r, L }); } return out; };
const bestS = eq => { const P = pathK(eq), [l, r] = QEQ(eq), R = [[l, r, mvH(P[0].m)]]; P.forEach((p, i) => R.push([p.l, p.r, P[i + 1] ? mvH(P[i + 1].m) : ""])); return R; }, bestW = eq => pathK(eq).map(p => [p.l, p.r, mvH(p.m)]);
const SOLVE = eq => LNS(bestS(eq), { cls:"why" }), vOf = eq => solX(mkL(eq)), TW_ = n => n === 1 ? "one move" : `${wordN(n)} moves`;
/* both sides, with the number put back */
const chkS = (eq, v) => { const [l, r] = QEQ(eq), L = letE(l).size > 0, R = letE(r).size > 0; return L && R ? `Check: ${WK(l, v)}, and ${WK(r, v)}.` : `Check: ${WK(L ? l : r, v)}.`; };
/* Spicy is working only: there the scales come back as the check (the makers pass a Spicy question on as "med", so that −x bags and parts can be drawn) */
let LVNOW = ""; const klQ = (eq, tab, l, sty, o) => Object.assign({ eng:"kl", view:VIEW.kl, mq:{ tab, l, s:eq, sty } }, o || {}, LVNOW === "spicy" ? { after:true } : {});
/* one of the tool’s own equations at this level. ok(v, line, q) */
const eqK = (tab, l, ok) => { const f = KL["mk" + tab]; return tryQ(() => f(l), q => { const L = mkL(q.s); return !L.err && (!ok || ok(solX(L), L, q)); }, 900); };
const simpleS = L => [L.l, L.r].every(z => !(z.k > 1) && !(z.q > 1)), tabOf = L => L.l.a && L.r.a ? 3 : nMv(L) > 1 ? 2 : 1;

/* ---------- read the scales ---------- */
function scRead(level){
  const sw = level === "sweet", a = rnd(2, 3), v = rnd(2, 5), b = rnd(2, 5), c = sw ? 0 : pick([0, 1]), neg = !sw && !c && half(.5); if(c && a === 1) return null;
  let l, r; if(c){ const d = (a - c) * v + b; l = axb(a, b, "x"); r = axb(c, d, "x"); if(d > 14) return null; } else { l = axb(a, neg ? -b : b, "x"); r = String(a * v + (neg ? -b : b)); if(+r < 1 || +r > 16) return null; }
  const eq = `${l} = ${r}`, T = QEQ(eq); if(vOf(eq) == null) return null; const pic = scPicQ(eq, v); if(!pic) return null;
  const no = c ? [[`${axb(a + c, b, "x")} = ${readX(r).b}`, "The bags on the right have been put with the ones on the left. Each side of the = is one pan."], [`${a + b}x = ${r}`, "A bag and a tile aren’t the same thing, so they can’t be added together."]] : [[`${a + b}x = ${r}`, "A bag and a tile aren’t the same thing, so they can’t be counted together."], neg ? [`${a}x + ${b} = ${r}`, `Those are −1 tiles. Each one makes the left side 1 less.`] : [`${b}x + ${a} = ${r}`, `There ${a === 1 ? "is one bag" : `are ${wordN(a)} bags`}, and ${b} ${b === 1 ? "tile" : "tiles"}.`], [`${a}x = ${+r}`, `That leaves out the ${neg ? "−1 " : ""}tiles on the left.`]];
  return CH({ cat:"sc-read", key:"read", q:"The scales are level. Which equation do they show?", pic, sig:eq, why:() => `The left pan has ${a} bags of ${LX()} and ${neg ? `${b} −1 tiles, which is ${EX(T[0])}` : `${b} more, which is ${EX(T[0])}`}. The right pan has ${c ? `${EX(T[1])}` : VN(+r)}. Level means they are the same: ${EQ(eq)}.` }, [[EQ(eq)], ...no.map(z => [EQ(z[0]), z[1]])], 3);
}
/* a picture of the scales with nothing written under them */
const scPicQ = (eq, v) => { const [l, r] = QEQ(eq), s = { v }, P = { l:panOf(l), r:panOf(r) }, st = stP(s, P, { eq:false }); useD("p"); const h = scDraw(st, st, 1); return h ? `<svg class="pcPic fqP scP" viewBox="0 8 ${SCW} ${SCH - 30}" role="img" aria-label="A pair of scales, level">${h}</svg>` : ""; };

/* ---------- make the moves on the scales ---------- */
const PADS = {
  add:{ sweet:() => { const b = rnd(2, 5), v = rnd(2, 6); return b === v ? null : [axb(1, b, "x"), String(v + b)]; }, mild:() => { const b = rnd(2, 5), r = rnd(1, 6); return [axb(1, -b, "x"), String(r)]; } },
  mul:{ sweet:() => { const a = rnd(2, 4), v = rnd(2, a > 3 ? 4 : 5); return a === v ? null : [`${a}x`, String(a * v)]; }, mild:() => { const k = rnd(2, 4), r = rnd(2, 5); return k === r || k * r > 16 ? null : [`x/${k}`, String(r)]; } },
  two:{ sweet:() => { const a = rnd(2, 3), b = rnd(1, 4), v = rnd(2, 5); return a * v + b > 15 || a === v ? null : [axb(a, b, "x"), String(a * v + b)]; }, mild:() => { const a = rnd(2, 3), b = rnd(2, 4), v = rnd(2, 5), r = a * v - b; return r < 1 || r > 10 || a === v ? null : [axb(a, -b, "x"), String(r)]; } },
  both:{ sweet:() => { const c = 1, a = rnd(3, 4), v = rnd(2, 4); return a === v ? null : [`${a}x`, axb(c, (a - c) * v, "x")]; }, mild:() => { const c = rnd(1, 2), a = c + 1, b = rnd(1, 4), v = rnd(2, 6); return b === v ? null : [axb(a, b, "x"), axb(c, b + v, "x")]; } }
};
const PADO = { add:{ sweet:["-1", "+1", "-x", "/2"], mild:["-1", "+1", "/2", "*2"] }, mul:{ sweet:["-1", "+1", "/2", "/3", "/4"], mild:["-1", "+1", "/2", "*2", "*3", "*4"] }, two:{ sweet:["-1", "+1", "-x", "/2", "/3"], mild:["-1", "+1", "-x", "/2", "/3"] }, both:{ sweet:["-1", "+1", "-x", "/2", "/3"], mild:["-1", "+1", "-x", "/2", "/3"] } };
const PADC = { add:"sc-one", mul:"sc-one", two:"sc-two", both:"sc-both" };
const scPad = kind => function scPad(level){
  const z = PADS[kind][level](); if(!z) return null; const [l, r] = half(.24) && kind !== "both" ? [z[1], z[0]] : z, eq = `${l} = ${r}`, v = vOf(eq); if(!(v > 0) || !isInt(v)) return null; const n = nMv(mkL(eq));
  return SCQ({ cat:PADC[kind], q:`Solve ${EQ(eq)} on the scales. Get one bag by itself, and be fair to both sides.`, why:() => chkS(eq, v) }, { eq, v, ops:PADO[kind][level], best:bestS(eq), end:(p => ({ l:panOf(p.l), r:panOf(p.r) }))(pathK(eq).pop()), key:"pad" + kind, n });
};
const scPadA = scPad("add"), scPadM = scPad("mul"), scPadT = scPad("two"), scPadB = scPad("both");

/* ---------- choosing a move ---------- */
function moveOpts(eq, page, n){ const L = mkL(eq), O = optM(L, { page, pic:!page, n:n || 4 }), g = O[0]; /* a move that leaves fewer moves to make is closer, even when the numbers get awkward: never offered as "no closer" */ const far = z => z.k !== "a" || !!z.L2 && nMv(z.L2) >= nMv(L) && ![[z.L2.l, z.L2.r], [z.L2.r, z.L2.l]].some(([p, r]) => p.a === -1 && !p.b && !r.a); return { L, O:O.filter(far), g, no:O.filter(z => z.k !== "g" && far(z)) }; }
/* why a move is fair but no use, without saying again that it is fair */
const noUse = w => cap(noGo(w).replace(/^(Both sides are still the same|The scales stay level), so it is allowed\. (But )?/, "").replace(/^Yes, you can: /, "It says the same thing: "));
const cutYes = w => cap(String(w || "").replace(/^Yes(, you can)?: /, "")), noGo = w => String(w || "").replace(/ Carry on from here, or choose again\./, "");
function scMoveQ(level){ LVNOW = level;
  const lo = lowL(level), l = LVE[level], tab = pick(lo ? [1, 2] : [2, 2, 3]), q = eqK(tab, l, (v, L) => simpleS(L) || level !== "spicy"); if(!q) return null; const eq = q.s, page = q.sty === "page" || !lo, { L, O, g, no } = moveOpts(eq, page, 4), n = nMv(L); if(no.length < 2) return null;
  return CH(Object.assign({ cat:"sc-move", key:"move" + tab, q:`${EQ(eq)}. Which move ${n === 1 ? `gets ${LX()} by itself` : "gets you closer to the answer"}?`, sig:eq, why:() => `${mvH(g.m)} on both sides gives ${lH(g.L2)}. ${cutYes(g.w)}` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), [[g.t], ...shuffle(no).slice(0, 3).map(z => [z.t, noGo(z.w)])], lo ? 3 : 4);
}
/* three moves for one equation: closer, allowed but no closer, not allowed */
function scKinds(level){ LVNOW = level;
  const l = LVE[level], tab = pick(level === "mild" ? [1, 2] : [2, 3]), q = eqK(tab, l, (v, L) => simpleS(L)); if(!q) return null; const eq = q.s, { L, O, g } = moveOpts(eq, true, 9), A = O.filter(z => z.k === "a"), X = O.filter(z => z.k === "x"); if(!A.length || !X.length) return null; const T = [[g, "g"], [pick(A), "a"], [pick(X), "x"]], n = z => cutYes(noGo(z.w));
  return SORTQ(Object.assign({ cat:"sc-move", key:"kinds", q:`${EQ(eq)}. What does each move do?`, sig:eq, nudge:"Is it the same on both sides? Then is it any closer?", why:() => T.map(z => `<span class="kL"><b>${z[0].t}</b> ${z[1] === "g" ? `gets closer. ${n(z[0])}` : z[1] === "a" ? `is fair, but no closer. ${noUse(z[0].w)}` : "isn’t fair. Only one side changes."}</span>`).join("") }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), T.map(z => [z[0].t, z[1]]), [["g", "Gets closer"], ["a", "Fair, but no closer"], ["x", "Not fair"]]);
}

/* ---------- the next line of working ---------- */
const slipOf = (eq, q) => { const L = mkL(eq); if(L.err) return ""; const xi = X_IS(q), ng = [[L.l, L.r], [L.r, L.l]].find(([p, r]) => p.a === -1 && !p.b && !r.a); if(xi && ng && near(xi.v, ng[1].b)) return `${EX("-x")} is ${VN(ng[1].b)}, so ${LX()} is ${VN(-ng[1].b)}.`; for(const z of optM(L, { page:true, n:9 })){ if(z.k === "x") continue; const W = wrongL(L, z.m, z.L2) || []; for(const w of W){ const R = readQ(lE(w.L).replace(/ /g, "")); if(!R.err && sameEq(R, q)) return w.w; } } return ""; };
function scLine(level){ LVNOW = level;
  const typed = !lowL(level), l = LVE[level], tab = pick(level === "mild" ? [1, 2, 2] : [2, 2, 3]), q = eqK(tab, l, (v, L) => level === "spicy" || simpleS(L) || half(.6)); if(!q) return null; const eq = q.s, L = mkL(eq), m = bestMv(L), L2 = mvL(L, m); if(m[0] === "w") return null; const W = (wrongL(L, m, L2) || []).slice(0, 3); if(W.length < 2) return null;
  const n1 = QEQ(eq), o = Object.assign({ cat:"sc-line", key:"line" + tab, sig:eq, why:() => `${mvH(m)} on both sides of ${EQ(eq)} gives ${lH(L2)}.` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" }));
  if(!typed) return CH(Object.assign(o, { q:`${EQ(eq)}. The move is ${mvH(m)} on both sides. What is the next line?` }), [[lH(L2)], ...W.map(z => [lH(z.L), z.w])], 3);
  const R2 = readQ(lE(L2).replace(/ /g, "")), v = solX(L);
  return MBQ(Object.assign(o, { q:`${EQ(eq)}. The move is ${mvH(m)} on both sides. Write the next line.` }), [{ al:"The next line", letters:"x" }], "@0@", ([z]) => {
    if(sameEq(z, R2)) return tidyS(z.l) && tidyS(z.r) ? true : { nudge:"That is right so far. Now work out each side." }; const s = slipOf1(L, m, L2, z); if(s) return s;
    if(sameEq(z, readQ(eq.replace(/ /g, "")))) return { nudge:"That is the line you started with. Now make the move." }; if(typeof z.v === "number" && near(z.v, v)) return X_IS(z) ? { nudge:`That is the answer. Write the line that comes straight after ${mvH(m)}.` } : { nudge:`That is true, but it isn’t what ${mvH(m)} on both sides gives.` }; return ""; }, { sol:lE(L2) });
}
const slipOf1 = (L, m, L2, q) => { for(const w of wrongL(L, m, L2) || []){ const R = readQ(lE(w.L).replace(/ /g, "")); if(!R.err && sameEq(R, q)) return w.w; } return ""; };
/* working with gaps in it */
function scMiss(level){ LVNOW = level;
  const l = LVE[level], tab = level === "sweet" ? pick([1, 2]) : pick([2, 3]), q = eqK(tab, l, (v, L) => simpleS(L) && isInt(v)); if(!q) return null; const eq = q.s, P = pathK(eq), v = vOf(eq); if(P.some(p => p.m[0] === "w") || P.length !== (tab === 1 ? 1 : 2)) return null;
  const num = p => { const L = p.L; return L.r.a === 0 ? "r" : "l"; }, F0 = [], rows = P.map((p, i) => { const sd = num(p), ans = p.L[sd].b, was = i ? P[i - 1].L : mkL(eq); if(was[sd].a !== 0) { const o = p.L[sd]; if(o.a !== 0) return null; } const L0 = was, wr = (wrongL(L0, p.m, p.L) || []).filter(z => z.L[sd].a === 0 && !near(z.L[sd].b, ans)).map(z => [z.L[sd].b, z.w]); F0.push(Fr_(ans, wr, { al:`Line ${i + 2}` })); return sd === "r" ? [exH0(p.l), `@${i}@`] : [`@${i}@`, exH0(p.r)]; }); if(rows.some(z => !z)) return null;
  const [a, b] = QEQ(eq), tpl = `<div class="lnS gap"><span class="lL">${exH0(a)}</span><span class="lE">=</span><span class="lR">${exH0(b)}</span>${rows.map((z, i) => `<span class="lL pw">${MV(mvH(P[i].m))}</span><i></i><span class="lR pw">${MV(mvH(P[i].m))}</span><span class="lL">${z[0]}</span><span class="lE">=</span><span class="lR">${z[1]}</span>`).join("")}</div>`;
  return NUMQ(Object.assign({ cat:"sc-line", key:"miss" + tab, q:`Fill in the ${P.length > 1 ? "gaps" : "gap"} in the working for ${EQ(eq)}.`, sig:eq, calc:false, why:() => `${P.map((p, i) => `${mvH(p.m)} on both sides gives ${EQ(`${p.l} = ${p.r}`)}.`).join(" ")} ${chkS(eq, v)}` }, klQ(eq, tab, l, q.sty, { start:"pans", stop:P.length > 1 ? (level === "sweet" ? "m1" : "m1") : "pans", help:["m1"] })), F0, tpl);
}

/* ---------- solve it, and write the working ---------- */
const WKK = { one:[1, "sc-one", 1], two:[2, "sc-two", 2], both:[3, "sc-both", 2], br:[2, "sc-two", 2] };
const scWrk = kind => function scWrk(level){ LVNOW = level;
  const [tab, cat, min] = WKK[kind], l = LVE[level], q = eqK(tab, l, (v, L) => (kind === "br") === !simpleS(L) && (kind !== "one" || !isInt(v) || v < 0 || absI(v) > 9)); if(!q) return null; const eq = q.s, v = vOf(eq), n = nMv(mkL(eq));
  return WKQ(Object.assign({ cat, key:"wk" + kind, q:`Solve ${EQ(eq)}. Write a line of working for ${min === 1 ? "the" : "each"} move.`, why:() => chkS(eq, v) }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"m1", help:["m1"] })), { eq, v, min, best:bestW(eq), whyW:() => `${SOLVE(eq)}${chkS(eq, v)}`, slip:(b, z) => slipOf(`${b.l} = ${b.r}`, z), n });
};
const scWork1 = scWrk("one"), scWork2 = scWrk("two"), scWorkB = scWrk("both"), scWorkBr = scWrk("br");
/* solve it, any way: only the answer */
function scAns(level){ LVNOW = level;
  const l = LVE[level], tab = pick(level === "sweet" ? [1, 2, 3] : [1, 2, 2, 3]), q = eqK(tab, l, (v, L) => simpleS(L)); if(!q) return null; const eq = q.s, v = vOf(eq), L = mkL(eq), X = L.l.a ? L.l : L.r, t = (L.l.a ? L.r : L.l).b, W = L.l.a && L.r.a ? [] : [[X.b ? (t + X.b) / X.a : null, X.b ? `${X.b > 0 ? "Take" : "Add"} the ${vs(absI(X.b))} ${X.b > 0 ? "away from" : "to"} both sides.` : ""], [X.b ? t - X.b : t - X.a, X.b ? `That is what ${EX(cT(X.a))} is. How much is one ${LX()}?` : `That takes ${vs(X.a)} away. ${EX(cT(X.a))} means ${vs(X.a)} × x.`], [t / X.a - X.b, X.b ? `The ${vs(absI(X.b))} would have to be shared too.` : ""]].filter(z => z[1]);
  return NUMQ(Object.assign({ cat:["", "sc-one", "sc-two", "sc-both"][tab], key:"ans" + tab, q:`Solve ${EQ(eq)}.`, sig:eq, calc:false, why:() => `${SOLVE(eq)}${chkS(eq, v)}` }, klQ(eq, tab, l, q.sty, { start:"pans", stop:"m1", help:["m1"] })), [Fr_(v, W, { al:"What x is" })], `<span class="ansW">${LX()} =</span> @0@`);
}

/* ---------- check it ---------- */
function scChk(level){ LVNOW = level;
  const l = LVE[level], tab = level === "sweet" ? 2 : pick([2, 3]), q = eqK(tab, l, (v, L) => (simpleS(L) || !lowL(level)) && (level !== "sweet" || isInt(v))); if(!q) return null; const eq = q.s, v = vOf(eq), ok = half(.4), t = ok ? v : r6(v + pick([-2, -1, 1, 2])), [a, b] = QEQ(eq), who = pick(PEOPLE); if(t === 0 || (t < 0) !== (v < 0)) return null; const A = valE(a, t), B = valE(b, t), X = z => letE(z).size > 0; if(!isInt(r6(A * 100)) || !isInt(r6(B * 100))) return null;
  const slip = (e, x) => { const p = readX(e), L = []; if(!X(e)) return L; if(isInt(p.a) && absI(p.a) > 1 && isInt(x) && x > 0 && x < 10) L.push([+`${absI(p.a)}${x}` * Math.sign(p.a) + p.b, `${EX(cT(p.a))} means ${vs(p.a)} × x, not the digits side by side.`]); if(isInt(p.a) && absI(p.a) > 1) L.push([p.a + x + p.b, `${EX(cT(p.a))} means ${vs(p.a)} × x, not ${vs(p.a)} + x.`]); L.push([p.a * x, `That leaves out the ${vs(absI(p.b))}.`]); return L; };
  const rows = [[a, A], [b, B]].filter(z => X(z[0]) || X(a) && X(b)).map(z => rowF(`${EX(z[0])} is`, Fr_(z[1], slip(z[0], t), {})));
  return FORMQ(Object.assign({ cat:"sc-chk", key:"chk", q:`${who} solves ${EQ(eq)} and gets ${XV(t)}. Put ${VN(t)} back into the equation. Is ${who} right?`, sig:eq + t, why:() => `${X(a) && X(b) ? `${WK(a, t)}, and ${WK(b, t)}` : WK(X(a) ? a : b, t)}. ${ok ? `Both sides are ${VN(A)}, so ${who} is right.` : `${X(a) && X(b) ? `${VN(A)} and ${VN(B)} aren’t the same` : `It should be ${VN(X(a) ? B : A)}`}, so ${XV(t)} isn’t the answer. It is ${XV(v)}.`}` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), rows.concat([rowYN(`Is ${who} right?`, ok, "", "Yes", "No")]));
}
/* which equation has the same answer? */
function scSame(level){
  const l = LVE[level], q = eqK(2, level === "medium" ? "mild" : l, (v, L) => simpleS(L) && isInt(v) && v !== 1 && [L.l, L.r].every(z => isInt(z.a) && isInt(z.b))); if(!q) return null; const eq = q.s, L = mkL(eq), v = solX(L), X = L.l.a ? "l" : "r", O1 = X === "l" ? "r" : "l", c = rnd(2, 6), kind = pick(level === "medium" ? ["+", "x"] : ["x", "*"]), G = kind === "+" ? mvL(L, ["+", c]) : kind === "x" ? mvL(L, ["x", rnd(1, 3)]) : (k => ({ l:{ a:L.l.a * k, b:L.l.b * k }, r:{ a:L.r.a * k, b:L.r.b * k } }))(rnd(2, 3)); if(!isInt(G.l.a) || !isInt(G.r.a)) return null;
  const say = kind === "+" ? (() => { const d = r6(G.l.b - L.l.b); return `${vs(d)} has been added to both sides`; })() : kind === "x" ? "the same number of x has been added to both sides" : "both sides have been multiplied by the same number";
  const bad = [[{ [X]:{ a:L[X].a, b:r6(L[X].b + c) }, [O1]:L[O1] }, `Only one side has ${c} more, so the sides aren’t the same any more.`], [{ [X]:{ a:L[X].a, b:r6(L[X].b + c) }, [O1]:{ a:0, b:r6(L[O1].b - c) } }, `One side has ${c} more, and the other has ${c} less.`], [{ [X]:{ a:r6(L[X].a + 1), b:L[X].b }, [O1]:L[O1] }, "One side has another x, and the other side doesn’t."]].filter(z => { const s = solX(z[0]); return s != null && !near(s, v) && isInt(r6(s * 60)); }); if(bad.length < 2) return null;
  return CH({ cat:"sc-same", key:"same", q:`Which equation has the same answer as ${EQ(eq)}?`, sig:eq, why:() => `In ${lH(G)}, ${say}, so what was true is still true. Both are true when ${XV(v)}.` }, [[lH(G)], ...shuffle(bad).map(z => [lH(z[0]), z[1]])], 3);
}
/* make one */
const MAKK = [["two", v => `Make an equation that takes <b>two</b> moves to solve, and has the answer ${XV(v)}.`, (z, v, L) => { const n = nMv(L); return n === 2 ? true : n < 2 ? { nudge:`That is true for ${XV(v)}, but it only takes ${n === 1 ? "one move" : "no moves"}. Make it take two.` } : { nudge:`That is true for ${XV(v)}, but it takes ${wordN(n)} moves. Make one that takes two.` }; }, v => `${2}x + 3 = ${2 * v + 3}`, v => `Start from ${XV(v)}, and do two things to both sides. × 2, then + 3, makes ${EQ(`2x + 3 = ${2 * v + 3}`)}. Solving it undoes them.`],
  ["both", v => `Make an equation with ${LX()} on <b>both</b> sides that has the answer ${XV(v)}.`, (z, v) => z.A.L.length && z.B.L.length ? true : { nudge:`That is true for ${XV(v)}, but ${LX()} is only on one side. Put some on both.` }, v => `3x = ${axb(1, 2 * v, "x")}`, v => `Start from ${XV(v)}. × 2 makes ${EQ(`2x = ${2 * v}`)}. Then put one more ${LX()} on both sides: ${EQ(`3x = ${axb(1, 2 * v, "x")}`)}.`]];
function scMake(level){
  const k = pick(level === "medium" ? [0] : [0, 1, 1]), v = k ? pick([3, 4, 5, 6, -2]) : pick(level === "medium" ? [3, 4, 5, 6] : [-3, -2, 2.5, 4]), [id, q, ok, sol, why] = MAKK[k];
  return MBQ({ cat:"sc-make", key:"mk" + id, q:q(v), sig:id + v, why:() => why(v) }, [{ al:"Your equation", letters:"x" }], "@0@", ([z]) => {
    if(!z.L.length) return { nudge:`Put ${LX()} in it.` }; if(z.v === "all") return { nudge:"That is true for every number. Make one that is true for only one." }; const L = mkL(`${z.l} = ${z.r}`); if(typeof z.v !== "number" || L.err) return "No number makes that one true."; const l = WK(z.l, v), r = WK(z.r, v); return near(z.v, v) ? ok(z, v, L) : `Put ${VN(v)} in: the left side is ${l} and the right side is ${r}, so it isn’t true for ${XV(v)}.`; }, { sol:sol(v) });
}

/* ---------- what went wrong? ---------- */
const MSK = {
  move:l => { const q = eqK(2, LVE[l] === "spicy" ? "med" : LVE[l], (v, L) => simpleS(L) && isInt(v) && L.l.a > 1 && L.l.b > 0 && !L.r.a); if(!q) return null; const L = mkL(q.s), b = L.l.b, t = L.r.b, a = L.l.a; return { lines:LNS([[`${cT(a)} + ${b}`, String(t), ""], [cT(a), String(t + b), ""]], { cls:"mini" }), L:[[`The ${b} went across, instead of coming off both sides`], [`${vs(t)} + ${b} isn’t ${vs(t + b)}`, "That sum is right. It is the wrong thing to do."], [`You can’t start with the ${b}`, `You can: ${MINUS} ${b} on both sides is a good first move.`]], w:`${mvH(["-", b])} on both sides gives ${EQ(`${cT(a)} = ${t - b}`)}. Moving the ${b} across makes one side ${b} less and the other ${b} more.` }; },
  minus:l => { const a = rnd(2, 6), v = rnd(3, 9), t = a * v; if(a === v) return null; return { lines:LNS([[`${a}x`, String(t), ""], ["x", String(t - a), ""]], { cls:"mini" }), L:[[`${EX(`${a}x`)} is ${a} lots of ${LX()}, so share into ${a}`], [`${t} ${MINUS} ${a} isn’t ${t - a}`, "That sum is right. It is the wrong thing to do."], ["You can’t take away from both sides", `You can. It is fair, but it doesn’t leave ${LX()} by itself.`]], w:`${EX(`${a}x`)} means ${a} × x, so ÷ ${a} undoes it: ${XV(v)}. Check: ${a} × ${v} = ${t}.` }; },
  one:l => { const a = rnd(2, 5), b = rnd(2, 8), v = rnd(3, 8), t = a * v + b; if(t % a === 0) return null; const w = r6(t / a); if(!isInt(r6(w * 100))) return null; return { lines:LNS([[`${a}x + ${b}`, String(t), ""], [`x + ${b}`, nT(t / a), ""]], { cls:"mini" }), L:[[`The ${b} wasn’t divided by ${a}`], [`${t} ÷ ${a} isn’t ${plainM(vN0(w))}`, "That sum is right. Look at the left side."], ["You can’t divide first", `You can, if everything on both sides is divided.`]], w:`÷ ${a} has to share everything on the left: ${EQ(`x + ${nT(b / a)} = ${nT(t / a)}`)}. It is easier to take the ${b} off first.` }; },
  half:l => { const k = rnd(2, 5), r = k * rnd(1, 4); return { lines:LNS([[`x/${k}`, String(r), ""], ["x", String(r / k), ""]], { cls:"mini" }), L:[[`${LX()} has been divided by ${k}, so multiply to undo it`], [`${r} ÷ ${k} isn’t ${r / k}`, "That sum is right. It is the wrong thing to do."], ["Nothing", `Check it: ${r / k} ÷ ${k} isn’t ${r}.`]], w:`${EX(`x/${k}`)} is one part of ${LX()}. × ${k} puts ${wordN(k)} parts together: ${XV(r * k)}.` }; },
  side:l => { const c = rnd(1, 3), a = c + rnd(2, 3), v = rnd(3, 7), d = (a - c) * v; return { lines:LNS([[`${a}x`, axb(c, d, "x"), ""], [cT(a + c), String(d), ""]], { cls:"mini" }), L:[[`${EX(cT(c))} came off one side and went onto the other`], [`${EX(`${a}x`)} + ${EX(cT(c))} isn’t ${EX(cT(a + c))}`, "That is right. It is the wrong thing to do."], [`You can’t take ${EX(cT(c))} away until you know ${LX()}`, `You can. Every ${LX()} is the same number, so the same comes off both sides.`]], w:`Take ${EX(cT(c))} off both sides: ${EQ(`${cT(a - c)} = ${d}`)}, so ${XV(v)}.` }; },
  neg:l => { const b = rnd(5, 9), r = rnd(1, 3), v = r - b; if(b - r === r) return null; return { lines:LNS([[`x + ${b}`, String(r), ""], ["x", String(b - r), ""]], { cls:"mini" }), L:[[`${r} ${MINUS} ${b} is less than 0`], [`It should be ${b} + ${r}`, `Adding ${b} doesn’t undo + ${b}.`], ["There is no answer", `There is: ${LX()} can be less than 0.`]], w:`${mvH(["-", b])} on both sides gives ${nbH(`${r} ${MINUS} ${b} = ${vs(v)}`)}, so ${XV(v)}. Check: ${nbH(`${vs(v)} + ${b} = ${r}`)}.` }; },
  br:l => { const k = rnd(2, 4), b = rnd(2, 6), v = rnd(3, 8), t = k * (v + b); return { lines:LNS([[`${k}(x + ${b})`, String(t), ""], [`${k}x + ${b}`, String(t), ""]], { cls:"mini" }), L:[[`There are ${k} lots of the ${b} as well`], [`${t} should be divided by ${k}`, "Not yet. This line only writes the brackets out."], ["Brackets can’t be written out in an equation", "They can, if every part is multiplied."]], w:`${k} lots of ${EX(`x + ${b}`)} is ${EX(`${k}x + ${k * b}`)}. Or ÷ ${k} first: ${EQ(`x + ${b} = ${v + b}`)}.` }; },
  sub:l => { const b = rnd(9, 15), r = rnd(3, 7), v = b - r; if(v === r) return null; return { lines:LNS([[`${b} - x`, String(r), ""], ["x", String(r - b), ""]], { cls:"mini" }), L:[[`Taking ${b} from ${EX(`${b} - x`)} leaves ${EX("-x")}, not ${LX()}`], [`${r} ${MINUS} ${b} isn’t ${vs(r - b)}`, "That sum is right. Look at the left side."], [`You can’t take ${b} away, because ${r} is smaller`, "You can. The answer is just less than 0."]], w:`${mvH(["-", b])} gives ${EQ(`-x = ${r - b}`)}, so ${XV(v)}. Check: ${nbH(`${b} ${MINUS} ${v} = ${r}`)}.` }; }
};
const scMis = misQ("sc-mis", MSK, { sweet:["move", "minus"], mild:["move", "minus", "half", "side"], medium:["one", "neg", "side", "br"], spicy:["sub", "one", "br", "neg"] });
