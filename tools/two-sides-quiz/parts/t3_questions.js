
/* =====================================================================
   THE QUESTIONS
   Every equation comes from the tool's own makers (makeQ for lines and
   quadratics, the power maker below), so the board can always draw it, with
   a filter for the level. Every item is one question and one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
  return null;
}
const qKeyOf = q => q.tab + ":" + (q.tab === 2 || q.tab === 4 ? JSON.stringify(q.p) : eqT(q.eq));
const intQ = v => v.d === 1;
/* a question from the tool's maker: tab, kind(s), answers (pos | neg | frac), and a filter */
function toolQ(tab, kind, ans, ok){
  return fresh(() => {
    S.set.ans = ans;
    const q = makeQ(tab, Array.isArray(kind) ? pick(kind) : kind);
    if(!q || (ok && !ok(q))) return null;
    const R = derive(q); if(!R) return null;
    q._R = R; return q;
  }, qKeyOf);
}
/* a power equation a(x − h)ⁿ + c = k with a(x − h)ⁿ = a·t: built here so the level controls the numbers exactly */
function powQ1(n, a, h, c, t, kind){
  const p = { n, a, h, c, k:a * t + c };
  const sol = powSol(p);
  if(sol.xs.some(x => Math.abs(x) > 12)) return null;
  const q = { tab:2, kind:kind || "own", p, sol };
  q._R = derive(q);
  return q._R ? q : null;
}

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null }, o, { steps:[s] });
  return it;
}
const why = h => () => h;
/* the model: the question's own board (stop = where it stops before checking), or a worked example on other numbers
   (o.example = the example's question; after checking, the model becomes this question's own board) */
function withModel(it, mq, stop, view, o){
  o = o || {};
  const own = mq;
  const shown = o.example || own;
  if(!shown) return it;
  if(!shown._R) shown._R = derive(shown);
  if(!shown._R) return it;
  if(own && !own._R) own._R = derive(own);
  const st0 = o.start ? shown._R.ST.findIndex(x => x.kind === o.start) : -1;
  return Object.assign(it, { mq:shown, R:shown._R, own, stop:o.example ? "last" : (stop || "answer"), view:view || "graph", lockGraph:!!o.lock,
    example:!!o.example, real:o.example ? own : null, realStop:stop || "last", mStep0:st0 > 0 ? st0 : 1, mStep:st0 > 0 ? st0 : 1 });
}
/* a worked example: the same maker, other numbers (never the same equation) */
function exampleOf(make, q){
  for(let t = 0; t < 60; t++){ const e = make(); if(e && qKeyOf(e) !== qKeyOf(q)) return e; }
  return null;
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
/* every answer, in one box: mode exact | dec2 | est (tol) */
const setF = (xs, o) => Object.assign({ t:"set", ans:xs, mode:"exact", slips:[] }, o || {});
/* an inequality: a sign and a number */
const iqF = (rel, x, o) => Object.assign({ t:"iq", rel, x }, o || {});
const X_IS = `${LV("x")} = @F0@`;
const XS_ARE = `@F0@`;

/* ---- the card's plane: the two sides' graphs ---- */
const sprL = q => q.tab === 2 ? fnS(fnPow(q.p)) : q.tab === 4 ? fnS(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c })) : fnS(fnLin(q.eq.L));
const sprR = q => q.tab === 2 ? fnS(flat(toQ(q.p.k))) : q.tab === 4 ? fnS(flat(toQ(q.p.k))) : fnS(fnLin(q.eq.R));
const labL = q => q.tab === 2 ? pwH(q.p) : q.tab === 4 ? qdH(q.p) : sideH(q.eq.L);
const labR = q => q.tab === 2 || q.tab === 4 ? numH(toQ(q.p.k)) : sideH(q.eq.R);
function planeOf(q, o){
  o = o || {};
  const L = sprL(q), R = sprR(q);
  let xs = [0];
  if(q.tab === 2) xs = xs.concat(q.sol.xs.map(x => x - 1.5), q.sol.xs.map(x => x + 1.5), [qv(toQ(q.p.h)) - 3, qv(toQ(q.p.h)) + 3]);
  else if(q.tab === 4){ const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); xs = xs.concat([H - r - 1.5, H + r + 1.5, H - 2.5, H + 2.5]); }
  else if(q.X) xs = xs.concat([qv(q.X) - 3, qv(q.X) + 3]);
  else xs = xs.concat([-3, 5]);
  let x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  while(x1 - x0 < (o.minX || 8)){ x0--; if(x1 - x0 < (o.minX || 8)) x1++; }
  const ys = [0];
  for(let i = 0; i <= 40; i++){ const x = x0 + (x1 - x0) * i / 40; ys.push(spV(L, x), spV(R, x)); }
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if(q.tab === 2 || q.tab === 4){
    const k = qv(toQ(q.p.k)), vy = q.tab === 4 ? qv(fnQ(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c }), q.H)) : qv(toQ(q.p.c)), up = (q.tab === 4 ? q.p.a : q.p.a) > 0 ? 1 : -1;
    const span = Math.max(Math.abs(k - vy), 4) * 1.6;
    if(q.p.n === 3){ lo = Math.max(lo, Math.min(k, 0) - span); hi = Math.min(hi, Math.max(k, 0) + span); }
    else if(up > 0){ lo = Math.min(0, k, vy) - 2; hi = Math.min(hi, Math.max(k, vy, 0) + span * .7 + 2); }
    else { hi = Math.max(0, k, vy) + 2; lo = Math.max(lo, Math.min(k, vy, 0) - span * .7 - 2); }
  }
  const pad = Math.max(1, (hi - lo) * .08);
  return Object.assign({ curves:[{ s:L, col:"e1", lab:labL(q) }, { s:R, col:"e2", lab:labR(q), dash:q.all ? 1 : 0 }],
    view:{ x0, x1, y0:Math.floor(lo - pad), y1:Math.ceil(hi + pad) } }, o);
}

/* where the two sides meet: green rings on the card's graph once the question is settled */
function meetPts(q){
  if(!q) return null;
  if(q.tab === 2) return q.sol.xs.map(x => ({ x, y:qv(toQ(q.p.k)) }));
  if(q.tab === 4) return roots4(q).map(x => ({ x, y:qv(toQ(q.p.k)) }));
  if(q.X) return [{ x:qv(q.X), y:qv(q.Y) }];
  return null;
}

/* =====================================================================
   SOLVE BY GRAPHING
   ===================================================================== */
const LANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
const smallLin = q => !q.X || (Math.abs(qv(q.X)) <= 7 && Math.abs(qv(q.Y)) <= 16);
const linT = (lv, kinds, ok, tab) => toolQ(tab || 1, kinds, LANS[lv], q => smallLin(q) && (!q.X || intQ(q.X)) && (!ok || ok(q)));
const LKIND = { sweet:["num", "both"], mild:["both", "brk", "neg", "num"], medium:["both", "brk", "neg"], spicy:["both", "brk", "neg"] };
const tryXs = q => { const X0 = qv(q.X); return [Math.floor(X0) - 2, Math.ceil(X0) + 2]; };
const sideAt = (ts, x) => valAt(ts, qOf(x));
const subLine = (q, x) => `${LV("x")} = ${numH(qOf(x))}: left ${subSideH(q.eq.L, qOf(x))} = ${numH(sideAt(q.eq.L, x))}, right ${subSideH(q.eq.R, qOf(x))} = ${numH(sideAt(q.eq.R, x))}`;

/* each side is a rule: its value at an x */
function gValues(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), avoid = new Set([X0, ...tryXs(q)]);
  const cands = [0, 1, 2, 3, 4, 5, 6].concat(LVI[lv] >= 2 ? [-1, -2, -3] : []).filter(x => !avoid.has(x));
  const a = pick(cands), vL = sideAt(q.eq.L, a), vR = sideAt(q.eq.R, a);
  const it = item({ cat:"ts-values", q:`Each side of this equation is a rule: put in an ${LV("x")} and it gives a number. What does each side give when ${LV("x")} = ${a < 0 ? "−" + -a : a}?`,
    working:M(linC(q.eq)), lines:[`<span class="sideLab sL">left side</span> @F0@<span class="sideGap"></span><span class="sideLab sR">right side</span> @F1@`],
    fields:[num(vL, { slips:[{ v:vR, msg:"That's the right side's value." }] }), num(vR, { slips:[{ v:vL, msg:"That's the left side's value." }] })],
    why:why(`Put ${LV("x")} = ${numH(qOf(a))} into each side. Left: ${subSideH(q.eq.L, qOf(a))} = ${numH(vL)}. Right: ${subSideH(q.eq.R, qOf(a))} = ${numH(vR)}. ${qeq(vL, vR) ? "Equal!" : "Not equal, so " + LV("x") + " = " + numH(qOf(a)) + " is not the answer."}`) });
  return withModel(it, q, "answer", "graph");
}
/* is x = a a solution? */
function gIsSol(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), yes = Math.random() < .5, a = yes ? X0 : X0 + pick([-2, -1, 1, 2]);
  const vL = sideAt(q.eq.L, a), vR = sideAt(q.eq.R, a);
  const it = item({ cat:"ts-values", q:`Is ${M(`${LV("x")} = ${numH(qOf(a))}`)} a solution of this equation?`, working:M(linC(q.eq)), lines:[`@F0@`], fields:[yn(yes ? "yes" : "no")],
    why:why(`A solution makes the two sides equal. At ${LV("x")} = ${numH(qOf(a))} the left side is ${numH(vL)} and the right side is ${numH(vR)}: ${yes ? "equal, so yes. The graphs meet there." : "not equal, so no."}`) });
  return withModel(it, q, "answer", "graph");
}
/* the graphs are drawn: solve */
function gReadX(lv, kinds){
  const q = linT(lv, kinds || LKIND[lv], q => intQ(q.Y)); if(!q) return null;
  const it = item({ cat:"ts-read", q:`The graphs of ${M(`${LV("y")} = ${sideH(q.eq.L)}`)} (blue) and ${M(`${LV("y")} = ${sideH(q.eq.R)}`)} (green) are drawn. Use them to solve the equation.`,
    working:M(linC(q.eq)), plane:planeOf(q), lines:[X_IS],
    fields:[num(q.X, { slips:[{ v:q.Y, msg:`That's how high the graphs are where they meet. The answer is the ${LV("x")}-value there.` }] })],
    why:why(`The graphs meet at ${M(`(${numH(q.X)}, ${numH(q.Y)})`)}: at ${LV("x")} = ${numH(q.X)} both sides are ${numH(q.Y)}. So ${LV("x")} = ${numH(q.X)}.`) });
  return withModel(it, q, "answer", "graph");
}
/* click where the two sides are equal */
function gClickMeet(lv){
  const q = linT(lv, LKIND[lv], q => intQ(q.Y) && planeGeom(planeOf(q)).ys <= 2 && qv(q.Y) % planeGeom(planeOf(q)).ys === 0); if(!q) return null;
  const X0 = qv(q.X), Y0 = qv(q.Y);
  const onL = (x, y) => Math.abs(spV(sprL(q), x) - y) < 1e-6, onR = (x, y) => Math.abs(spV(sprR(q), x) - y) < 1e-6;
  const it = item({ cat:"ts-read", q:`<b>Click the point</b> where the two sides of this equation are equal.`, working:M(linC(q.eq)),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", ans:[{ x:X0, y:Y0 }], test:(x, y) => Math.abs(x - X0) < 1e-6 && Math.abs(y - Y0) < 1e-6,
      hint:(x, y) => onL(x, y) ? `That point is on the blue graph (the left side), but the green graph isn't there.` : onR(x, y) ? `That point is on the green graph (the right side), but the blue graph isn't there.` : `Both sides are equal where the blue and green graphs meet.` }],
    why:why(`The graphs meet at (${numH(q.X)}, ${numH(q.Y)}): at ${LV("x")} = ${numH(q.X)} both sides are ${numH(q.Y)}. The solution is ${LV("x")} = ${numH(q.X)}.`) });
  return withModel(it, q, "answer", "graph");
}
/* a table of values: which x makes them equal? */
function tableH(eq, xs){
  const r = (lab, f, cls) => `<tr class="${cls || ""}"><th>${lab}</th>${xs.map(x => `<td>${f(x)}</td>`).join("")}</tr>`;
  return `<table class="tvals">${r(LV("x"), x => numH(qOf(x)))}${r(`left <small>${sideH(eq.L)}</small>`, x => numH(sideAt(eq.L, x)), "e1")}${r(`right <small>${sideH(eq.R)}</small>`, x => numH(sideAt(eq.R, x)), "e2")}</table>`;
}
function gTable(lv){
  const q = linT(lv, LKIND[lv]); if(!q) return null;
  const X0 = qv(q.X), s0 = X0 - rnd(1, 3), xs = [0, 1, 2, 3, 4].map(i => s0 + i);
  const it = item({ cat:"ts-values", q:`The table shows what each side gives. Which ${LV("x")} solves the equation?`, working:M(linC(q.eq)) + tableH(q.eq, xs), lines:[X_IS],
    fields:[num(q.X, { slips:[{ v:q.Y, msg:`That's what each side gives. The answer is the ${LV("x")} that makes them equal.` }] })],
    why:why(`At ${LV("x")} = ${numH(q.X)} both sides give ${numH(q.Y)}: the only column where they match.`) });
  return withModel(it, q, "answer", "graph");
}
/* the answer is between two whole numbers */
function gBetween(lv){
  const q = toolQ(1, LKIND[lv], "frac", q => q.X && !intQ(q.X) && Math.abs(qv(q.X)) <= 6 && (LVI[lv] >= 2 || qv(q.X) > 0)); if(!q) return null;
  const X0 = qv(q.X), f = Math.floor(X0), xs = [f - 1, f, f + 1, f + 2];
  const btw = (a) => `Between ${numH(Q(a))} and ${numH(Q(a + 1))}`;
  const it = item({ cat:"ts-values", q:`No whole number in the table makes the two sides equal. Where is the answer?`, working:M(linC(q.eq)) + tableH(q.eq, xs),
    mc:mcOf(btw(f), [btw(f - 1), btw(f + 1), "There is no answer"]), mcGrid:true,
    why:why(`At ${LV("x")} = ${f} the left side is ${qv(sideAt(q.eq.L, f)) < qv(sideAt(q.eq.R, f)) ? "smaller" : "bigger"}; at ${LV("x")} = ${f + 1} it is ${qv(sideAt(q.eq.L, f + 1)) < qv(sideAt(q.eq.R, f + 1)) ? "smaller" : "bigger"}. It changes over in between, so the graphs meet between ${f} and ${f + 1}. (Exactly: ${LV("x")} = ${numH(q.X)}.)`) });
  return withModel(it, q, "answer", "graph");
}
/* how many solutions, from the picture */
const HOWL = { one:"One solution", none:"No solution", all:"Every number is a solution" };
function gHowManyLin(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? linT(lv, ["both", "brk"]) : toolQ(1, k, "pos");
  if(!q) return null;
  const it = item({ cat:"ts-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(linC(q.eq)), plane:planeOf(q),
    mc:mcFixed([[HOWL.one, k === "one"], [HOWL.none, k === "none"], [HOWL.all, k === "all"]]), mcRow:true,
    why:why(k === "one" ? `The graphs cross once, at ${LV("x")} = ${numH(q.X)}: one solution.` : k === "none" ? `The graphs are parallel: they never meet, so no ${LV("x")} makes the two sides equal.` : `The two graphs are the same line: every ${LV("x")} makes the two sides equal.`) });
  return withModel(it, q, "answer", "graph");
}
/* how many solutions, from the equation alone */
function gHowManyLinEq(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? linT(lv, ["both"]) : toolQ(1, k, "pos");
  if(!q) return null;
  const R1 = "One: the two sides have different x-terms, so their graphs cross once", R0 = "None: the same x-term but different numbers, so the graphs are parallel", RA = "Every number: the two sides are the same rule, so the graphs are one line";
  const it = item({ cat:"ts-howmany", q:`Without solving: how many solutions does this equation have?`, working:M(linC(q.eq)),
    mc:mcOf(k === "one" ? R1 : k === "none" ? R0 : RA, [R1, R0, RA, "Two: one for each side of the equation"]),
    why:why(k === "one" ? `Different x-terms: the graphs have different steepness, so they cross once.` : k === "none" ? `Expand and tidy each side: the x-terms match but the numbers don't. Parallel graphs never meet.` : `Expand and tidy each side: they are the same. Every ${LV("x")} works.`) });
  const ex = exampleOf(() => toolQ(1, pick(["none", "all", "both"]), "pos"), q);
  return withModel(it, q, "last", "graph", { example:ex });
}
/* inequalities from the graphs */
const ineqAns = q => { const ss = solveSet(q.eq); return { rel:ss.rel, x:ss.x }; };
function ineqT(lv, kinds, ok){ return toolQ(3, kinds, LANS[lv], q => q.X && intQ(q.X) && intQ(q.Y) && smallLin(q) && (!ok || ok(q))); }
function iqSlips(q){
  const a = ineqAns(q), below = q.eq.rel === "lt" || q.eq.rel === "le";
  return { flip:`Look again at which way: the answers are where the blue graph is ${below ? "below" : "above"} the green one${q.eq.rel === "le" || q.eq.rel === "ge" ? " (or meets it)" : ""}.`,
    incl:a.rel === "le" || a.rel === "ge" ? `At ${LV("x")} = ${numH(a.x)} the two sides are equal, and the question allows equal (${RELS[q.eq.rel]}), so ${numH(a.x)} is included: use ${RELS[a.rel]}.` : `At ${LV("x")} = ${numH(a.x)} the two sides are equal, but the question asks for ${RELW[q.eq.rel]}, so ${numH(a.x)} is not included: use ${RELS[a.rel]}.` };
}
function gIneqRead(lv, kinds){
  const q = ineqT(lv, kinds || ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), below = q.eq.rel === "lt" || q.eq.rel === "le";
  const it = item({ cat:"ts-ineq", q:`The graphs of both sides are drawn. Use them to solve the inequality.`, working:M(linC(q.eq)), plane:planeOf(q), lines:[`@F0@`],
    fields:[iqF(a.rel, a.x, { slips:iqSlips(q) })],
    why:why(`The graphs meet at ${LV("x")} = ${numH(a.x)}. The blue graph is ${below ? "below" : "above"} the green one ${a.rel === "lt" || a.rel === "le" ? "to the left" : "to the right"} of that${a.rel === "le" || a.rel === "ge" ? ", and they are equal at it" : ""}: ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}. Infinitely many answers.`) });
  return withModel(it, q, "answer", "graph");
}
/* is a number a solution of the inequality? (the boundary is the trap) */
function gIneqTrue(lv){
  const q = ineqT(lv, ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), X0 = qv(a.x), w = pick(["edge", "edge", "in", "out"]);
  const dir = a.rel === "lt" || a.rel === "le" ? -1 : 1;
  const c = w === "edge" ? X0 : w === "in" ? X0 + dir * rnd(1, 3) : X0 - dir * rnd(1, 3);
  const vL = sideAt(q.eq.L, c), vR = sideAt(q.eq.R, c), ok = relHolds(vL, q.eq.rel, vR);
  const it = item({ cat:"ts-ineq", q:`Is ${M(`${LV("x")} = ${numH(qOf(c))}`)} a solution of this inequality?`, working:M(linC(q.eq)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`At ${LV("x")} = ${numH(qOf(c))}: ${numH(vL)} ${RELH[q.eq.rel]} ${numH(vR)}? ${ok ? "Yes, true." : "No, false."}${w === "edge" ? ` That is the boundary: there the two sides are equal, so it ${q.eq.rel === "le" || q.eq.rel === "ge" ? "counts (the sign allows equal)" : "doesn't count (the sign doesn't allow equal)"}.` : ""}`) });
  return withModel(it, q, "answer", "graph");
}
/* which number line shows the solutions? */
function nlSVG(x, rel, w){
  w = w || 230; const H = 46, L = 14, R = w - 14, lo = x - 4, hi = x + 4, X = v => L + (v - lo) / (hi - lo) * (R - L), y = 20;
  const dir = rel === "lt" || rel === "le" ? -1 : 1, closed = rel === "le" || rel === "ge";
  let s = `<line x1="${L - 6}" y1="${y}" x2="${R + 6}" y2="${y}" stroke="#334155" stroke-width="1.6"/>`;
  for(let v = lo; v <= hi; v++) s += `<line x1="${X(v)}" y1="${y - 5}" x2="${X(v)}" y2="${y + 5}" stroke="#334155" stroke-width="1.3"/><text x="${X(v)}" y="${y + 19}" text-anchor="middle" font-size="12" class="nlT">${v < 0 ? "−" + -v : v}</text>`;
  const ex = dir < 0 ? L - 4 : R + 4;
  s += `<line x1="${X(x)}" y1="${y}" x2="${ex}" y2="${y}" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/><path d="M${ex + dir * 6},${y} l${-dir * 9},-6 v12z" fill="#7c3aed"/>`;
  s += `<circle cx="${X(x)}" cy="${y}" r="6.2" fill="${closed ? "#7c3aed" : "#fff"}" stroke="#7c3aed" stroke-width="2.6"/>`;
  return `<svg class="nlSvg" viewBox="0 0 ${w} ${H}" width="${w}" role="img" aria-label="${closed ? "closed" : "open"} circle at ${x}, arrow to the ${dir < 0 ? "left" : "right"}">${s}</svg>`;
}
function gIneqLine(lv, kinds){
  const q = ineqT(lv, kinds || ["num", "both"]); if(!q) return null;
  const a = ineqAns(q), X0 = qv(a.x);
  const flipD = { lt:"gt", le:"ge", gt:"lt", ge:"le" }, flipI = { lt:"le", le:"lt", gt:"ge", ge:"gt" };
  const opts = [[a.rel, true], [flipD[a.rel], false], [flipI[a.rel], false], [flipI[flipD[a.rel]], false]].map(([r, ok]) => ({ h:nlSVG(X0, r), ok }));
  const it = item({ cat:"ts-ineq", q:`Which number line shows every solution of this inequality?`, working:M(linC(q.eq)), mc:shuffle(opts), mcGrid:true, mcPic:true,
    why:why(`The solutions are ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}: ${a.rel === "le" || a.rel === "ge" ? "a closed circle (it is included)" : "an open circle (it is not included)"} at ${numH(a.x)}, and an arrow to the ${a.rel === "lt" || a.rel === "le" ? "left" : "right"}, because there are infinitely many.`) });
  return withModel(it, q, "answer", "graph");
}
/* solve it: × or ÷ by a negative turns the sign round */
function gIneqSolve(lv){
  const q = ineqT(lv, ["flip"], q => { const P = pathOf(q.eq); return P.moves.some(isFlip); }); if(!q) return null;
  const a = ineqAns(q);
  const unflip = { lt:"gt", le:"ge", gt:"lt", ge:"le" }[a.rel];
  const it = item({ cat:"ts-ineq", q:`Solve the inequality.`, working:M(linC(q.eq)), lines:[`@F0@`],
    fields:[iqF(a.rel, a.x, { slips:Object.assign(iqSlips(q), { flip:`The number is right, but the sign: when you multiply or divide both sides by a negative, every height turns over, so <b>the sign turns round</b>.` }), unflip })],
    why:why(`Keep it true: ${pathOf(q.eq).moves.filter(m => !isRewrite(m)).map(moveSay).join(", then ")}. Dividing (or multiplying) by a negative turns the sign round: ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)}.`) });
  return withModel(it, q, "answer", "work");
}
/* a move keeps the answer */
function gKeepMeet(lv){
  const okM = m => !isRewrite(m) && m.k === "add" && (LVI[lv] >= 2 || !m.x);
  const q = linT(lv, ["both", "num"], q => pathOf(q.eq).moves.some(okM)); if(!q) return null;
  const mv = pathOf(q.eq).moves.find(okM), say = moveSay(mv);
  const R = "At the same x as before: both graphs change in the same way";
  const it = item({ cat:"ts-moves", q:`To solve this equation, someone does this: <b>${say}</b>. Both graphs change. Where do the graphs meet now?`, working:M(linC(q.eq)),
    mc:mcOf(R, [`Further ${qv(mv.v) > 0 ? "right" : "left"}: the move shifts the meeting point`, `Further ${qv(mv.v) > 0 ? "left" : "right"}: the move shifts the meeting point`, "They don't meet any more: the graphs have moved"]),
    why:why(`${say}: every height on both graphs changes in exactly the same way, so the point where they meet only slides straight ${mv.x ? "up or down" : (qv(mv.v) > 0 ? "up" : "down")}. Its ${LV("x")} doesn't change: a move that keeps the equation true keeps the answer.`) });
  return withModel(it, q, "before:move", "graph");
}
/* the missing number: parallel or the same line */
function gKLin(lv){
  if(Math.random() < .55){
    const a = rnd(2, 6), b = rnd(-6, 9), d = b + pick([-5, -3, 2, 4, 7]);
    const it = item({ cat:"ts-howmany", q:`For which value of ${LV("k")} does this equation have <b>no solution</b>?`,
      working:M(eqC(sideH([X(a), N(b)]), "=", `${LV("k")}${LV("x")}<span class="op">${d < 0 ? "−" : "+"}</span>${Math.abs(d)}`)),
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(a), { slips:[{ v:Q(d), msg:"No solution means parallel graphs: the same x-term." }] })],
      why:why(`No solution means the graphs are parallel: the same x-term, and the numbers ${b} and ${d} are different. So ${LV("k")} = ${a}.`) });
    return it;
  }
  const k = rnd(2, 4), m = pick([-3, -2, -1, 1, 2, 3, 5]);
  const it = item({ cat:"ts-howmany", q:`For which value of ${LV("c")} is <b>every number</b> a solution?`,
    working:M(eqC(sideH([B(k, [X(1), N(m)])]), "=", `${k}${LV("x")}<span class="op">+</span>${LV("c")}`)),
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(k * m), { slips:[{ v:Q(m), msg:`Expand the bracket: ${k} times every term.` }] })],
    why:why(`Every number works when the two sides are the same rule. ${sideH([B(k, [X(1), N(m)])])} = ${sideH([X(k), N(k * m)])}, so ${LV("c")} = ${k * m}.`) });
  return it;
}
/* quadratics: how many times do the graphs meet? */
const HOWQ = { 2:"Two solutions", 1:"One solution", 0:"No solution" };
function quadT(kinds, ok){ return toolQ(4, kinds, "neg", q => (!ok || ok(q))); }
function gQuadCount(lv){
  const want = pick([2, 1, 0]);
  const q = quadT(want === 2 ? ["two", "moved"] : want === 1 ? ["one"] : ["none"]); if(!q) return null;
  const it = item({ cat:"ts-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(quadC(q.p)), plane:planeOf(q),
    mc:mcFixed([[HOWQ[2], q.nSol === 2], [HOWQ[1], q.nSol === 1], [HOWQ[0], q.nSol === 0]]), mcRow:true,
    why:why(q.nSol === 2 ? `The parabola crosses the flat line twice: two solutions.` : q.nSol === 1 ? `The flat line just touches the parabola at its turning point: one solution.` : `The parabola never reaches the flat line: no solution.`) });
  return withModel(it, q, "before:count", "graph");
}
const roots4 = q => { const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); return q.nSol === 2 ? [H - r, H + r] : q.nSol === 1 ? [H] : []; };
function gQuadRead(lv, kinds){
  const q = quadT(kinds || ["two", "moved"], q => roots4(q).every(x => Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(x) <= 6)); if(!q) return null;
  const xs = roots4(q);
  const it = item({ cat:"ts-read", q:`The graphs of both sides are drawn. Use them to solve the equation.`, working:M(quadC(q.p)), plane:planeOf(q), lines:[XS_ARE],
    fields:[setF(xs, { oneMsg:`The graphs meet ${q.nSol === 2 ? "twice: there are two solutions" : "once"}.` })],
    why:why(`The graphs meet at ${xs.map(x => `${LV("x")} = ${numH(Q(Math.round(x)))}`).join(" and ")}: ${q.nSol === 2 ? "two solutions" : "one solution"}.`) });
  return withModel(it, q, "before:count", "graph");
}
function gQuadEst(lv){
  const q = quadT(["surd"], q => Math.abs(qv(q.H)) <= 3); if(!q) return null;
  const xs = roots4(q), H = q.H, tI = qv(q.qq);
  const it = item({ cat:"ts-estimate", q:`The graphs meet between grid lines. <b>Estimate</b> each solution, to 1 decimal place.`, working:M(quadC(q.p)), plane:planeOf(q, { minor:.5 }), lines:[XS_ARE],
    fields:[setF(xs, { mode:"est", tol:.2, oneMsg:"The graphs meet twice: give both." })],
    why:why(`About ${decList(xs.map(x => Math.round(x * 10) / 10))}. Exactly, completing the square: ${M(`${LV("x")} = ${numH(H)}<span class="op">±</span>${rootH(tI, 2)}`)}.`) });
  return withModel(it, q, "before:count", "graph");
}
/* how many, from the completed square */
function gCsCount(lv){
  const q = quadT(pick([["two", "surd"], ["one"], ["none"]])); if(!q) return null;
  const cs = { n:2, a:1, h:q.H, c:qng(q.qq) };
  const Rt = "Two: the turning point is below the x-axis, so the parabola crosses it twice", R1 = "One: the turning point is on the x-axis", R0 = "None: the turning point is above the x-axis (a square is never negative)";
  const it = item({ cat:"ts-howmany", q:`Without drawing: how many solutions does this equation have?`, working:M(eqC(pwH(cs), "=", "0")),
    mc:mcOf(q.nSol === 2 ? Rt : q.nSol === 1 ? R1 : R0, [Rt, R1, R0]),
    why:why(`Move the number across: ${M(`${qz(q.H) ? LV("x") + "<sup>2</sup>" : "(" + xhH(q.H) + ")<sup>2</sup>"} = ${numH(q.qq)}`)}. ${q.nSol === 2 ? "A positive number has two square roots: two solutions." : q.nSol === 1 ? "Only 0 squares to 0: one solution." : "No square is negative: no solution."} The turning point is (${numH(q.H)}, ${numH(qng(q.qq))}).`) });
  const ex = exampleOf(() => quadT(pick([["two"], ["one"], ["none"]])), q);
  return withModel(it, q, "last", "graph", { example:ex });
}
