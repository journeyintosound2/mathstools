
/* =====================================================================
   THE QUESTIONS
   Equations come from the tool's own makeQ (so the board can always draw
   them) with a filter for the level; a few are built here (fraction
   answers, three fractions). Every item is one question and one answer.
   ===================================================================== */
const PEOPLE = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan", "Ella", "Amira"];
let lastNames = [];
function who(){ let n; do { n = pick(PEOPLE); } while(lastNames.includes(n)); lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6); return n; }
let USED = new Set(), USED_SID = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const ANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const nMoves = q => pathOf(q.eq, null).moves.length;
const realMoves = q => pathOf(q.eq, null).moves.filter(m => !isRewrite(m)).length;
const intCoefs = e => e.L.concat(e.R).every(function ok(t){ if(t.t === "f") return false; if(t.t === "b") return isInt(t.k) && t.in.every(ok); return isInt(t.c); });
/* Sweet keeps it gentle: each side starts with a positive term, and no number in the working is over 60 */
const maxNum = q => { let m = 0; pathOf(q.eq, null).lines.forEach(e => e.L.concat(e.R).forEach(function w(t){ const c = t.t === "b" || t.t === "f" ? t.k : t.c; m = Math.max(m, Math.abs(qv(c))); (t.in || t.top || []).forEach(w); })); return m; };
const tame = q => !negT(q.eq.L[0]) && !negT(q.eq.R[0]) && maxNum(q) <= 60;
/* a question from the tool's maker, kept to the ones the item wants */
function toolQ(lv, tab, kind, ok){
  const k0 = Array.isArray(kind) ? null : kind;
  return fresh(() => {
    const kk = k0 || pick(kind);
    const q = makeQ(genSet({ ans:ANS[lv] }), tab, kk);
    if(q.kind !== kk) return null;
    if(!okQ(q).ok) return null;
    const R = derive(q);
    if(!R.x0 && kk !== "always") return null;
    if(lv === "sweet" && !tame(q)) return null;
    if(lv === "mild" && maxNum(q) > 99) return null;
    if(ok && !ok(q, R)) return null;
    return q;
  }, q => "t" + tab + qText(q));
}
/* a question built here (the tool's maker doesn't make these) */
function custQ(tab, kind, eq){ const q = { tab, kind, eq, v:"x" }; return okQ(q).ok ? q : null; }
const qFracTwo = () => fresh(() => { const a = rnd(2, 9); let p = 0; while(p === 0 || p % a === 0) p = (Math.random() < .5 ? -1 : 1) * rnd(1, 3 * a); const b = (Math.random() < .5 ? -1 : 1) * rnd(1, 15), c = qa(qm(Q(a), Q(p, a)), Q(b)); return custQ(1, "two", { L:[X(a), N(b)], R:[N(c)] }); }, q => "c" + qText(q));
const qFracBoth = () => fresh(() => { let a = rnd(2, 9), c = rnd(2, 9); while(Math.abs(a - c) < 2) c = rnd(2, 9); const k = a - c; let p = 0; while(p === 0 || p % k === 0) p = rnd(-12, 12); const b = (Math.random() < .5 ? -1 : 1) * rnd(1, 12), d = p + b; if(d === 0) return null; return custQ(1, "both", { L:[X(a), N(b)], R:[X(c), N(d)] }); }, q => "c" + qText(q));
const qFracBrk = () => fresh(() => { const a = rnd(2, 6); let b = 0; while(b === 0) b = (Math.random() < .5 ? -1 : 1) * rnd(1, 8); let c = 0; while(c === 0 || c % a === 0) c = rnd(-30, 40); return custQ(1, "brk", { L:[B(a, [X(1), N(b)])], R:[N(c)] }); }, q => "c" + qText(q));
const qThree = () => fresh(() => { const ds = shuffle([2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), L0 = ds.reduce(lcm, 1); if(L0 > 30) return null; const m = rnd(1, 3), x = L0 * m * (Math.random() < .25 ? -1 : 1); const c = ds.reduce((s, d) => s + x / d, 0); return custQ(2, "three", { L:ds.map(d => F(1, [X(1)], d)), R:[N(c)] }); }, q => "c" + qText(q));

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => {
    if(f.slips) f.slips = f.slips.filter(x => x.v && !qeq(x.v, f.ans));
    f.base = base; base += 1;
  });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  return Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null }, o, { steps:[s] });
}
const why = h => () => h;
/* the model for a question, and where it stops before the answer is checked */
function withModel(it, mq, stop){
  if(!mq || !okQ(mq).ok) return it;
  return Object.assign(it, { mq, stop:stop || "last" });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const xL = q => LV(q.v || "x");
const xIs = (q, v) => M(`${xL(q)} = ${numH(v)}`);

/* ---------------- slips: the usual wrong turns, each with its own message ---------------- */
function wrongLines(Lj, mv){
  const out = [], x = xL({ v:FMT.v });
  const one = applyMove(Lj, mv);
  const push = (eq, msg, kind) => { if(eqT(eq) !== eqT(one) && solveSet(eq).x !== undefined) out.push({ eq, msg, kind }); };
  if(mv.k === "add"){
    const cs = one.L.length < Lj.L.length ? "L" : one.R.length < Lj.R.length ? "R" : null;
    if(cs){
      const opp = applyMove(Lj, { k:"add", x:mv.x, v:qng(mv.v) });
      push(cs === "L" ? { L:one.L, R:opp.R } : { L:opp.L, R:one.R }, `${moveSay(mv)}: the <b>same</b> move on both sides. On one side ${MX(moveH({ k:"add", x:mv.x, v:qng(mv.v) }))} was done instead.`, "sign");
      push(cs === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one. A move done to one side only doesn't keep it true.`, "one");
    }
  }
  if(mv.k === "div"){
    const xs = isNumS(Lj.R) && Lj.L.length === 1 && Lj.L[0].t === "x" ? "L" : isNumS(Lj.L) && Lj.R.length === 1 && Lj.R[0].t === "x" ? "R" : null;
    if(xs){
      const c = (xs === "L" ? Lj.R : Lj.L)[0].c, a = (xs === "L" ? Lj.L : Lj.R)[0].c;
      push(xs === "L" ? { L:[X(1)], R:[N(qs(c, a))] } : { L:[N(qs(c, a))], R:[X(1)] }, `${MX(absXH(a))} means ${MX(numH(a) + " × " + x)}: undo it by dividing both sides by ${MX(numH(a))}, not by taking ${MX(numH(a))} away.`, "op");
    }
    const xsd = lin(Lj.L).a.n !== 0 ? "L" : "R";
    push(xsd === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one.`, "one");
  }
  if(mv.k === "mul"){
    const xsd = lin(Lj.L).a.n !== 0 ? "L" : "R";
    push(xsd === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: <b>both</b> sides, not just one.`, "one");
    const dv = applyMove(Lj, { k:"div", v:mv.v });
    push(dv, `${x} is divided by ${MX(numH(mv.v))}: undo it by <b>multiplying</b> by ${MX(numH(mv.v))}.`, "op");
  }
  if(mv.k === "exp"){
    const firstOnly = ts => tidyS(ts.flatMap(t => t.t === "b" ? [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT)) : [cloneT(t)]));
    push({ L:firstOnly(Lj.L), R:firstOnly(Lj.R) }, `Multiply <b>each</b> term in the bracket by the number in front: only the first term was multiplied.`, "exp");
  }
  if(mv.k === "lcd"){
    const fr = ts => tidyS(ts.flatMap(t => t.t === "f" || ((t.t === "x" || t.t === "n") && t.c.d > 1) ? mulTerm(t, mv.v) : [cloneT(t)]));
    push({ L:fr(Lj.L), R:fr(Lj.R) }, `Multiply <b>every</b> term by ${MX(numH(mv.v))}, the whole numbers too, or it isn't the same equation.`, "lcd");
  }
  if(mv.k === "col"){
    const bad = ts => { const xs = ts.filter(t => t.t === "x"); if(xs.length < 2 || !xs.some(t => qv(t.c) < 0)) return null; const out = []; let done = false; ts.forEach(t => { if(t.t === "x"){ if(!done){ out.push(X(xs.reduce((s, u) => qa(s, qab(u.c)), ZERO))); done = true; } } else out.push(cloneT(t)); }); return collectS(out); };
    const bl = bad(Lj.L), br = bad(Lj.R);
    if(bl || br) push({ L:bl || one.L, R:br || one.R }, `Collect with the signs: a taken-away ${x}-term is taken away.`, "col");
  }
  return out.filter(w => solveSet(w.eq).x && !trueAt(w.eq, solveSet(Lj).x || ZERO));
}
function slipsOf(q){
  fmt(q);
  const P = pathOf(q.eq, null), out = [];
  P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => { const s = solveSet(w.eq); if(s.x) out.push({ v:s.x, msg:w.msg }); }));
  return out;
}

/* ================= SOLVE ================= */
function solveWhy(q, extra){
  fmt(q);
  const x0 = solveSet(q.eq).x;
  return `Do the same to both sides each time:${solHTML(q)}${extra || `Check: put ${xIs(q, x0)} into the first equation and both sides come to ${MX(numH(valAt(q.eq.L, x0)))}.`}`;
}
function gSolve(lv, q, cat){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const it = item({ cat:cat || (q.tab === 2 ? "kt-frac" : "kt-solve"), q:`Solve.`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(x0, { slips:slipsOf(q) })], why:why(solveWhy(q)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}

/* ================= WHAT WAS DONE? (a move between two lines) ================= */
function moveWrongs(Lj, mv){
  const c = [], a = mv.v ? qab(mv.v) : ONE, x = Lj.L.concat(Lj.R);
  if(mv.k === "add"){
    c.push({ k:"add", x:mv.x, v:qng(mv.v) });
    if(isInt(a) && a.n > 1) c.push({ k:"div", v:a }, { k:"mul", v:a });
    c.push({ k:"add", x:!mv.x, v:mv.v }, { k:"add", x:mv.x, v:qm(mv.v, Q(2)) });
  }
  if(mv.k === "div" || mv.k === "mul" || mv.k === "lcd"){
    c.push({ k:mv.k === "div" ? "mul" : "div", v:a }, { k:"add", v:qng(a) }, { k:"add", v:a });
    x.forEach(t => { if(t.t === "n" && isInt(t.c) && Math.abs(t.c.n) > 1 && !qeq(qab(t.c), a)) c.push({ k:mv.k === "lcd" ? "mul" : mv.k, v:qab(t.c) }); });
  }
  if(mv.k === "exp" || mv.k === "col") c.push({ k:mv.k === "exp" ? "col" : "exp" }, { k:"swap" });
  const target = eqT(applyMove(Lj, mv));
  const seen = [];
  return c.filter(m => { if(sameMove(m, mv) || seen.some(s => sameMove(s, m))) return false; if(m.k !== "exp" && m.k !== "col" && m.k !== "swap" && eqT(applyMove(Lj, m)) === target) return false; seen.push(m); return true; });
}
const moveWords = mv => mv.k === "lcd" ? `Multiply every term by ${numT(mv.v)}` : moveSay(mv);
function gMove(lv, q, j, typed){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  if(j == null) j = P.moves.findIndex(m => !isRewrite(m));
  const mv = P.moves[j]; if(!mv) return null;
  const Lj = P.lines[j], Lk = P.lines[j + 1], x = xL(q);
  const say = `${moveWords(mv)}: ${MX(eqH(Lj))} becomes ${MX(eqH(Lk))}.`;
  const base = { cat:"kt-move", working:workGrid([Lj, Lk], [mv], { blank:0 }), why:why(say + (isRewrite(mv) ? " It is written another way: nothing changes but how it looks." : " The same move on both sides keeps it true.")) };
  let it;
  if(!typed || isRewrite(mv)){
    const wr = moveWrongs(Lj, mv).map(moveWords);
    it = item(Object.assign(base, { q:`What was done to both sides?`, mc:mcOf(moveWords(mv), shuffle(wr)) }));
  } else {
    it = item(Object.assign(base, { q:`What was done to both sides? Type the move.`, lines:[`<span class="whenL">The move:</span>@F0@`],
      fields:[{ t:"mv", from:Lj, to:Lk, mv, letter:q.v || "x" }] }));
  }
  return withModel(it, q, { before:j });
}

/* ================= THE NEXT LINE ================= */
/* a side as boxes: the signs between terms printed, a box for each number */
function frameSide(ts, fields){
  let h = "";
  ts.forEach((t, i) => {
    const neg = negT(t), op = i ? `<span class="op">${neg ? "−" : "+"}</span>` : "";
    const box = v => { fields.push(num(v, { frame:true })); return `@F${fields.length - 1}@`; };
    if(t.t === "n") h += op + box(i ? qab(t.c) : t.c);
    else if(t.t === "x"){
      const a = qab(t.c);
      if(qeq(a, ONE)) h += (i ? op : neg ? "−" : "") + LV(FMT.v);
      else h += op + box(i ? a : t.c) + LV(FMT.v);
    }
    else if(t.t === "b") h += op + box(i ? qab(t.k) : t.k) + `(${sideH(t.in)})`;
  });
  return h;
}
function frameOK(e){ return e.L.concat(e.R).every(t => (t.t === "n" || t.t === "x") ? isInt(t.c) : t.t === "b" && isInt(t.k) && t.in.every(u => isInt(u.c))); }
function gNext(lv, q, j, typed){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  if(j == null) j = 0;
  const mv = P.moves[j]; if(!mv) return null;
  const Lj = P.lines[j], Lk = P.lines[j + 1];
  if(!typed && !frameOK(Lk)) typed = true;
  const c = changedSides(Lj, Lk, mv), pill = pillH(mv);
  const mvRow = `<div class="cL mvR">${c.L ? pill : ""}</div><div class="cE mvR">${c.E ? pill : ""}</div><div class="cR mvR">${c.R ? pill : ""}</div>`;
  const ask = mv.k === "exp" ? "Expand the brackets. Write the new line." : mv.k === "col" ? "Collect like terms. Write the new line." : mv.k === "lcd" ? `Multiply every term by ${MX(numH(mv.v))}. Write the new line.` : `${moveSay(mv)}. Write the new line.`;
  const fields = [];
  let ansRow;
  if(typed){ fields.push({ t:"eq", to:Lk, mv, from:Lj, letter:q.v || "x" }); ansRow = `<div class="cAll">@F0@</div>`; }
  else ansRow = `<div class="cL">${frameSide(Lk.L, fields)}</div><div class="cE">=</div><div class="cR">${frameSide(Lk.R, fields)}</div>`;
  const grid = `<div class="wgrid ans">${`<div class="cL">${sideH(Lj.L)}</div><div class="cE">=</div><div class="cR">${sideH(Lj.R)}</div>`}${mvRow}${ansRow}</div>`;
  const it = item({ cat:"kt-next", q:ask, lines:[grid], fields, typedLine:typed,
    why:why(`${moveWords(mv)}: ${MX(eqH(Lj))} becomes ${MX(eqH(Lk))}.` + (mv.k === "lcd" ? ` Each bottom divides into ${numH(mv.v)}, so the fractions are gone.` : "")) });
  return withModel(it, q, { before:j });
}

/* ================= STILL TRUE? (put a number in) ================= */
function gCheck(lv, q){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const cands = [x0, x0, qa(x0, ONE), qs(x0, ONE), qa(x0, Q(2))].concat(slipsOf(q).map(s => s.v)).filter(v => isInt(v) && Math.abs(v.n) <= 20);
  const ints = cands.filter(v => isInt(valAt(q.eq.L, v)) && isInt(valAt(q.eq.R, v)));
  const right = Math.random() < .5;
  const v = right && ints.some(c => qeq(c, x0)) ? x0 : pick(ints.filter(c => !qeq(c, x0))) || x0;
  const l = valAt(q.eq.L, v), r = valAt(q.eq.R, v), yes = qeq(l, r), x = xL(q);
  const lx = lin(q.eq.L).a.n !== 0, rx = lin(q.eq.R).a.n !== 0;
  return item({ cat:"kt-check", q:`Is ${xIs(q, v)} the answer? Put ${xIs(q, v)} into both sides.`, working:BIG(eqH(q.eq)),
    lines:[`<span class="whenL">Left side</span>@F0@`, `<span class="whenL">Right side</span>@F1@`, `<span class="whenL">So is ${xIs(q, v)} the answer?</span>@F2@`],
    fields:[num(l, { side:true }), num(r, { side:true }), { t:"yn", ans:yes ? "yes" : "no" }],
    why:why(`${lx ? MX(subSideH(q.eq.L, v) + " = " + numH(l)) : MX(numH(l))} and ${rx ? MX(subSideH(q.eq.R, v) + " = " + numH(r)) : MX(numH(r))}. ` +
      (yes ? `Both sides are ${MX(numH(l))}, so it is true: ${xIs(q, v)} is the answer.` : `${MX(numH(l))} ≠ ${MX(numH(r))}, so it isn't true: ${xIs(q, v)} isn't the answer (the answer is ${xIs(q, x0)}).`)) });
}

/* ================= HOW MANY ANSWERS? ================= */
const ALW = [["Exactly one number", "one"], ["Every number", "all"], ["No number", "none"]];
function gAlways(lv, q){
  if(!q) return null;
  fmt(q);
  const st = solveSet(q.eq), key = st.all ? "all" : st.none ? "none" : "one";
  const P = pathOf(q.eq, null), end = P.lines[P.lines.length - 1];
  const tail = st.all ? `It ends with ${MX(eqH(end))}: true, with no ${xL(q)} left, so <b>every</b> number makes it true.` : st.none ? `It ends with ${MX(eqH(end))}: false, with no ${xL(q)} left, so <b>no</b> number makes it true.` : `It ends with ${MX(eqH(end))}: exactly one number.`;
  const it = item({ cat:"kt-always", q:`How many numbers make this true?`, working:BIG(eqH(q.eq)), mc:mcFixed(ALW.map(([h, k]) => [h, k === key])), mcRow:true,
    why:why(`Solve it and see what is left:${solHTML(q)}${tail}`) });
  return withModel(it, q, "ans");
}
/* k so that it is true for every number */
function gK(lv){
  const a = rnd(2, 7); let b = 0; while(b === 0) b = (Math.random() < .5 ? -1 : 1) * rnd(1, 9);
  const k = a * b, p = Math.random() < .5 ? rnd(1, 4) : 0;
  const eq = { L:p ? [B(a, [X(1), N(b)]), X(p)] : [B(a, [X(1), N(b)])], R:[X(a + p), N(9999)] };
  FMT.v = "x"; FMT.dec = false;
  const h = eqH(eq).replace("9999", `<i class="lv">k</i>`);
  return item({ cat:"kt-always", q:`What must ${LV("k")} be for this to be true for <b>every</b> number ${LV("x")}?`, working:BIG(h), lines:[`${M(LV("k"))}${EQ}@F0@`],
    fields:[num(Q(k), { slips:[{ v:Q(b), msg:`Expand: ${MX(`${a}(${LV("x")} ${b < 0 ? "−" : "+"} ${Math.abs(b)})`)} gives ${MX(`${a}${LV("x")} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`)}: the number is multiplied too.` }] })],
    why:why(`Expand the left side: ${MX(sideH(collectS(expandS(eq.L))))}. The ${LV("x")}-terms already match, so the numbers must match too: ${MX(LV("k") + " = " + k)}. Then both sides are the same for every ${LV("x")}.`) });
}

/* ================= SPOT THE MISTAKE ================= */
function mistakeOf(q, prefer){
  fmt(q);
  const P = pathOf(q.eq, null), x0 = solveSet(q.eq).x, c = [];
  P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => c.push({ j, w })));
  const ok = c.filter(o => { const W = pathOf(o.w.eq, null); return W.ok && solveSet(o.w.eq).x && W.moves.length <= 6 && !(prefer && !prefer.includes(o.w.kind)); });
  if(!ok.length) return null;
  const o = pick(ok), W = pathOf(o.w.eq, null);
  return { j:o.j, w:o.w, lines:P.lines.slice(0, o.j + 1).concat(W.lines), moves:P.moves.slice(0, o.j + 1).concat(W.moves), bad:o.j + 1, x0, wx:solveSet(o.w.eq).x };
}
function gMistake(lv, q, prefer){
  if(!q) return null;
  const m = mistakeOf(q, prefer); if(!m) return null;
  fmt(q);
  const n = m.lines.length, name = who();
  const lines = []; for(let i = 1; i < n; i++) lines.push(i);
  let opts = lines.map(i => [`Line ${i + 1}`, i === m.bad]);
  if(opts.length > 4){ const lo = clamp(m.bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  const it = item({ cat:"kt-mistake", q:`${name} solved ${M(eqH(q.eq))} and got ${xIs(q, m.wx)}. Which line has the mistake?`,
    working:workGrid(m.lines, m.moves, { num:true }), mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${m.bad + 1}: ${m.w.msg} The working should go:${solHTML(q)}`) });
  return withModel(it, q, { before:m.j });
}

/* ================= MANY PATHS, ONE ANSWER ================= */
function gPaths(lv, q){
  if(!q) return null;
  fmt(q);
  const R = derive(q); if(!R.alt) return null;
  fmt(q);
  const A = R.plan, B0 = R.alt.path, [na, nb] = [who(), who()];
  const bad = Math.random() < .4 ? (Math.random() < .5 ? "A" : "B") : null;
  const spoil = (P0, at) => {
    const ws = wrongLines(P0.lines[at], P0.moves[at]).filter(w => w.kind === "one" || w.kind === "sign" || w.kind === "exp" || w.kind === "lcd");
    if(!ws.length) return null;
    const w = pick(ws), W = pathOf(w.eq, null); if(!W.ok || !solveSet(w.eq).x) return null;
    return { lines:P0.lines.slice(0, at + 1).concat(W.lines), moves:P0.moves.slice(0, at + 1).concat(W.moves), msg:w.msg, x:solveSet(w.eq).x };
  };
  let PA = A, PB = B0, sp = null;
  if(bad === "A"){ sp = spoil(A, 0); if(sp) PA = sp; }
  if(bad === "B"){ sp = spoil(B0, R.alt.at); if(sp) PB = sp; }
  const real = sp ? bad : null;
  const col = (nm, P) => `<div class="pathCol"><div class="pathWho">${nm}</div>${workGrid(P.lines, P.moves, { small:true })}</div>`;
  const right = real === "A" ? `Only ${nb}` : real === "B" ? `Only ${na}` : `Both of them`;
  const opts = [[`Both of them`, !real], [`Only ${na}`, real === "B"], [`Only ${nb}`, real === "A"], [`Neither of them`, false]];
  const firstA = moveWords(PA.moves[0]), firstB = moveWords(PB.moves[R.alt.at] || PB.moves[0]);
  const it = item({ cat:"kt-paths", q:`${na} and ${nb} both solved ${M(eqH(q.eq))}. Who is right?`, working:`<div class="paths">${col(na, PA)}${col(nb, PB)}</div>`,
    mc:mcFixed(opts), mcRow:true,
    why:why(real ? `${right}. ${sp.msg} So that working ends on the wrong answer.` : `Both. ${na} started with “${firstA}” and ${nb} with “${firstB}”: different moves, but every move was done to both sides, so every line stayed true. Many paths, one answer: ${xIs(q, R.x0)}.`) });
  return it;
}

/* ================= WORK BACKWARDS: the missing number ================= */
function gBack(lv, q){
  if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const spots = [];
  ["L", "R"].forEach(sd => q.eq[sd].forEach((t, i) => {
    if(t.t === "n" && isInt(t.c) && Math.abs(t.c.n) > 0) spots.push({ sd, i, ans:qab(t.c) });
    if(t.t === "b"){ if(!qz(qa(x0, t.in.find(u => u.t === "n") ? t.in.find(u => u.t === "n").c : ZERO))) spots.push({ sd, i, br:true, ans:qab(t.k) }); }
  }));
  if(!spots.length) return null;
  const sp = pick(spots), e = cloneE(q.eq), t = e[sp.sd][sp.i];
  if(sp.br) t.k = Q(qv(t.k) < 0 ? -9999 : 9999); else t.c = Q(qv(t.c) < 0 ? -9999 : 9999);
  const h = eqH(e).replace("9999", "@F0@");
  if(!h.includes("@F0@")) return null;
  return item({ cat:"kt-back", q:`${xIs(q, x0)} is the answer. What number goes in the box?`, lines:[`<div class="bigEq">${h}</div>`],
    fields:[num(sp.ans, { int:true })],
    why:why(`Put ${xIs(q, x0)} in: with ${MX(numH(sp.ans))} in the box it reads ${MX(eqH(q.eq))}, and both sides come to ${MX(numH(valAt(q.eq.L, x0)))}.`) });
}

/* ================= THE LOWEST COMMON DENOMINATOR ================= */
function gLcd(lv, q){
  if(!q) return null;
  fmt(q);
  const L0 = lcdOf(q.eq), ds = [...new Set(denomsOf(q.eq))].sort((a, b) => a - b);
  const prod = ds.reduce((a, b) => a * b, 1);
  const it = item({ cat:"kt-lcd", q:`Clear the fractions: what is the smallest number to multiply <b>every</b> term by?`, working:BIG(eqH(q.eq)), lines:[`<span class="whenL">Multiply every term by</span>@F0@`],
    fields:[num(Q(L0), { int:true, lcd:L0, slips:ds.length > 1 ? [{ v:Q(ds.reduce((a, b) => a + b, 0)), msg:`Don't add the bottoms: find the smallest number that ${listAnd(ds.map(String))} all divide into.` }] : [] })],
    why:why(`The bottoms are ${listAnd(ds.map(String))}. The smallest number they all divide into is ${L0}${ds.length > 1 && prod !== L0 ? ` (${prod} works too, but the numbers get bigger)` : ""}. × ${L0} every term and the fractions are gone.`) });
  return withModel(it, q, { beforeLcd:true });
}

/* ================= WORDS: the equation and the answer ================= */
function storyQ(sid){
  for(let t = 0; t < 60; t++){
    const st = STORIES[sid](), q = { tab:3, kind:"words", sid, st, eq:st.eq, v:"x" };
    if(okQ(q).ok && !USED.has("s" + qText(q))){ USED.add("s" + qText(q)); return q; }
  }
  return null;
}
function storyWrongs(q){
  const e = q.eq, L = e.L, R = e.R, c = t => t.c, nR = R[0] && R[0].t === "n" ? R[0].c : ZERO;
  const W = {
    think:() => { const a = c(L[0]), b = qab(c(L[1])); return [{ L:[X(a), N(b)], R:[N(nR)] }, { L:[B(a, [X(1), N(qng(b))])], R:[N(nR)] }, { L:[X(1), N(qng(b))], R:[N(nR)] }]; },
    thinkB:() => { const a = L[0].k, b = L[0].in[1].c; return [{ L:[X(a), N(b)], R:[N(nR)] }, { L:[B(a, [X(1), N(qng(b))])], R:[N(nR)] }, { L:[X(1), N(b)], R:[N(nR)] }]; },
    consec:() => [{ L:[X(3)], R:[N(nR)] }, { L:[X(1), X(2), X(3)], R:[N(nR)] }, { L:[X(1), B(1, [X(1), N(2)]), B(1, [X(1), N(4)])], R:[N(nR)] }],
    ages:() => { const k = c(L[1]); return [{ L:[X(k)], R:[N(nR)] }, { L:[X(1), N(k)], R:[N(nR)] }, { L:[X(1), B(1, [X(1), N(k)])], R:[N(nR)] }]; },
    share:() => { const d = L[1].in[1].c; return [{ L:[X(1), N(d)], R:[N(nR)] }, { L:[X(2)], R:[N(qa(nR, d))] }, { L:[X(1), B(1, [X(1), N(qng(d))])], R:[N(nR)] }]; },
    perim:() => { const d = L[1].in[1].c; return [{ L:[X(1), B(1, [X(1), N(d)])], R:[N(nR)] }, { L:[X(3), N(d)], R:[N(nR)] }, { L:[X(4), N(d)], R:[N(nR)] }]; },
    fee:() => { const f = c(L[0]), w = c(L[1]); return [{ L:[X(qa(f, w))], R:[N(nR)] }, { L:[X(f), N(w)], R:[N(nR)] }, { L:[N(f), X(1)], R:[N(nR)] }]; },
    tickets:() => { const na = L[0].k, d = L[0].in[1].c, nc = c(L[1]); return [{ L:[X(na), N(d), X(nc)], R:[N(nR)] }, { L:[B(qa(na, nc), [X(1), N(d)])], R:[N(nR)] }, { L:[B(na, [X(1), N(qng(d))]), X(nc)], R:[N(nR)] }]; },
    plans:() => { const a = c(L[0]), p = c(L[1]), b = c(R[0]), qq = c(R[1]); return [{ L:[N(a), X(qq)], R:[N(b), X(p)] }, { L:[X(a), N(p)], R:[X(b), N(qq)] }, { L:[N(a), X(p)], R:[X(qq)] }]; }
  };
  const right = solveSet(e), seen = new Set([eqT(e)]);
  return (W[q.sid] ? W[q.sid]() : []).filter(w => { const k = eqT(w); if(seen.has(k)) return false; seen.add(k); const s = solveSet(w); return !(s.x && right.x && qeq(s.x, right.x)); });
}
const storyAsk = q => `<p class="story">${q.st.text}</p>`;
function gStoryEq(lv, sid){
  const q = storyQ(sid); if(!q) return null;
  fmt(q);
  const wr = storyWrongs(q).map(w => M(eqH(w)));
  const it = item({ cat:"kt-write", q:`${storyAsk(q)}Let ${xL(q)} be ${q.st.let}. Which equation matches the story?`, mc:mcOf(M(eqH(q.eq)), wr), mcMath:true,
    why:why(`Let ${xL(q)} be ${q.st.let}. The story says ${M(eqH(q.eq))}. Check with the answer, ${xIs(q, solveSet(q.eq).x)}: ${itH(q.st.check(qv(solveSet(q.eq).x)))}.`) });
  return withModel(it, q, "bar");
}
function gStory(lv, sid){
  const q = storyQ(sid); if(!q) return null;
  fmt(q);
  const x0 = solveSet(q.eq).x;
  const it = item({ cat:"kt-story", q:`${storyAsk(q)}Let ${xL(q)} be ${q.st.let}. Write an equation and solve it: what is ${xL(q)}?`, lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(x0, { slips:slipsOf(q) })],
    why:why(`The equation is ${M(eqH(q.eq))}.${solHTML(q)}${q.st.ans(qv(x0))} Check: ${itH(q.st.check(qv(x0)))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "eqline");
}
function formulaQ(fid){
  for(let t = 0; t < 60; t++){
    const fo = FORMULAS[fid](), q = { tab:3, kind:"formula", fid, fo, eq:fo.eq, v:fo.letter, dec:!!fo.dec };
    if(okQ(q).ok && !USED.has("f" + qText(q))){ USED.add("f" + qText(q)); return q; }
  }
  return null;
}
function gFormula(lv, fid){
  const q = formulaQ(fid); if(!q) return null;
  fmt(q);
  const fo = q.fo, x0 = solveSet(q.eq).x, L = LV(fo.letter);
  const ans = fo.pct ? qm(x0, Q(100)) : x0;
  const it = item({ cat:"kt-formula", q:`<div class="bigEq">${fpH(fo.f.L)}<span class="op">=</span>${fpH(fo.f.R)}</div>${itH(fo.given.replace(/-(?=\d)/g, "−"))}. Find ${L}, ${fo.what.replace(/\bx\b/g, LV("x"))}${fo.pct ? ", as a percentage" : ""}.`,
    lines:[`${M(L)}${EQ}@F0@${fo.pct ? `<span class="unitW">%</span>` : fo.unit ? `<span class="unitW">${fo.unit}</span>` : ""}`],
    fields:[num(ans, { pct:!!fo.pct, dec:!!fo.dec, slips:fo.pct ? [] : slipsOf(q) })],
    why:why(`Substitute: ${MX(fpH(fo.sub.L))} = ${MX(fpH(fo.sub.R))}. Then solve:${solHTML(q)}${fo.pct ? `${M(L + " = " + numH(x0))}, which is ${+(qv(x0) * 100).toFixed(4)}%.` : ""} Check: ${itH(fo.check(qv(x0) === Math.round(qv(x0)) ? qv(x0) : x0))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "eqline");
}

/* ================= THE TEN QUESTIONS FOR A PAGE AND LEVEL ================= */
const T1 = (lv, kind, ok) => toolQ(lv, 1, kind, ok);
const T2 = (lv, kind, ok) => toolQ(lv, 2, kind, ok);
const short = max => (q, R) => R.plan.moves.length <= max;
const firstReal = q => pathOf(q.eq, null).moves.findIndex(m => !isRewrite(m));
const moveAt = k => q => pathOf(q.eq, null).moves.findIndex(m => m.k === k);
const PLANS = {
  moves:{
    sweet:[lv => gMove(lv, T1(lv, "two"), 0), lv => gSolve(lv, T1(lv, "two")), lv => gNext(lv, T1(lv, "two"), 0), lv => gSolve(lv, T1(lv, "neg")), lv => gCheck(lv, T1(lv, ["two", "both"])),
      lv => { const q = T1(lv, "brk", short(3)); return gMove(lv, q, q && firstReal(q)); }, lv => gSolve(lv, T1(lv, "brk", short(3))), lv => gNext(lv, T1(lv, "both"), 0), lv => gSolve(lv, T1(lv, "both")), lv => gMistake(lv, T1(lv, ["two", "brk"]), ["one", "sign", "op"])],
    mild:[lv => gMove(lv, T1(lv, "both"), 0, true), lv => gSolve(lv, T1(lv, "brk")), lv => { const q = T1(lv, "bbrk", q0 => moveAt("exp")(q0) >= 0 && frameOK(pathOf(q0.eq, null).lines[moveAt("exp")(q0) + 1])); return gNext(lv, q, q && moveAt("exp")(q)); }, lv => gSolve(lv, T1(lv, "both")), lv => gAlways(lv, T1(lv, Math.random() < .7 ? "always" : "both")),
      lv => gSolve(lv, T1(lv, "bbrk")), lv => gCheck(lv, T1(lv, ["brk", "both"])), lv => gMistake(lv, T1(lv, ["brk", "bbrk"]), ["exp", "sign", "one"]), lv => gSolve(lv, T1(lv, "neg")), lv => gBack(lv, T1(lv, ["two", "brk", "both"]))],
    medium:[lv => gSolve(lv, T1(lv, "both")), lv => gNext(lv, T1(lv, "both"), 0, true), lv => gSolve(lv, T1(lv, "bbrk")), lv => { const q = T1(lv, "bbrk"); return gMove(lv, q, q && firstReal(q), true); }, lv => gAlways(lv, T1(lv, Math.random() < .7 ? "always" : "bbrk")),
      lv => gMistake(lv, T1(lv, ["bbrk", "both"])), lv => gPaths(lv, T1(lv, ["brk", "both"], (q, R) => !!R.alt)), lv => gSolve(lv, T1(lv, "neg")), lv => gBack(lv, T1(lv, ["both", "bbrk"])), lv => gSolve(lv, T1(lv, "brk"))],
    spicy:[lv => gSolve(lv, qFracTwo()), lv => gSolve(lv, T1(lv, "bbrk")), lv => gSolve(lv, qFracBoth()), lv => { const q = T1(lv, "bbrk", q0 => moveAt("exp")(q0) >= 0); return gNext(lv, q, q && moveAt("exp")(q), true); }, lv => gMistake(lv, T1(lv, "bbrk")),
      lv => gPaths(lv, T1(lv, ["bbrk", "both"], (q, R) => !!R.alt)), lv => gK(lv), lv => gAlways(lv, T1(lv, Math.random() < .75 ? "always" : "bbrk")), lv => gBack(lv, T1(lv, "bbrk")), lv => gSolve(lv, qFracBrk())]
  },
  fractions:{
    sweet:[lv => gLcd(lv, T2(lv, "over")), lv => gNext(lv, T2(lv, "over"), 0), lv => gSolve(lv, T2(lv, "over")), lv => gLcd(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "one"), 0),
      lv => gSolve(lv, T2(lv, "one")), lv => gCheck(lv, T2(lv, "one")), lv => gSolve(lv, T2(lv, "over")), lv => gMistake(lv, T2(lv, "one", q => q.eq.L.length + q.eq.R.length > 2), ["lcd", "one", "sign"]), lv => gSolve(lv, T2(lv, "one"))],
    mild:[lv => gLcd(lv, T2(lv, "cross")), lv => gSolve(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "cross"), 0), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "one"), ["lcd", "sign", "one"]),
      lv => gSolve(lv, T2(lv, "over")), lv => gCheck(lv, T2(lv, "cross")), lv => gMove(lv, T2(lv, "one"), 0, true), lv => gSolve(lv, T2(lv, "two")), lv => gPaths(lv, T2(lv, "one", (q, R) => !!R.alt))],
    medium:[lv => gLcd(lv, T2(lv, "two")), lv => gNext(lv, T2(lv, "two"), 0), lv => gSolve(lv, T2(lv, "two")), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "two"), ["lcd", "exp", "sign"]),
      lv => gPaths(lv, T2(lv, ["one", "over"], (q, R) => !!R.alt)), lv => gBack(lv, T2(lv, "one", q => q.eq.L.concat(q.eq.R).some(t => t.t === "n"))), lv => gSolve(lv, T2(lv, "one")), lv => gNext(lv, T2(lv, "cross"), 0, true), lv => gSolve(lv, T2(lv, "two"))],
    spicy:[lv => gSolve(lv, T2(lv, "two", q => q.eq.L.some(t => t.t === "f" && qv(t.k) < 0))), lv => gNext(lv, T2(lv, "two"), 0, true), lv => gSolve(lv, T2(lv, "cross")), lv => gMistake(lv, T2(lv, "two")), lv => gPaths(lv, T2(lv, ["two", "one"], (q, R) => !!R.alt)),
      lv => gLcd(lv, qThree()), lv => gSolve(lv, qThree()), lv => gBack(lv, T2(lv, ["one", "two"], q => q.eq.L.concat(q.eq.R).some(t => t.t === "n"))), lv => gSolve(lv, T2(lv, "two")), lv => gCheck(lv, T2(lv, ["two", "cross"]))]
  },
  words:{
    sweet:[lv => gStoryEq(lv, "think"), lv => gStory(lv, "think"), lv => gStoryEq(lv, "consec"), lv => gStory(lv, "consec"), lv => gFormula(lv, "vuat"),
      lv => gFormula(lv, "line"), lv => gStoryEq(lv, "ages"), lv => gStory(lv, "ages"), lv => gFormula(lv, "perim2"), lv => gStory(lv, "fee")],
    mild:[lv => gStoryEq(lv, "share"), lv => gStory(lv, "share"), lv => gStoryEq(lv, "thinkB"), lv => gStory(lv, "thinkB"), lv => gFormula(lv, "perim"),
      lv => gFormula(lv, "trap"), lv => gStory(lv, "perim"), lv => gStoryEq(lv, "fee"), lv => gFormula(lv, "vuat"), lv => gStory(lv, "ages")],
    medium:[lv => gStoryEq(lv, "tickets"), lv => gStory(lv, "tickets"), lv => gStoryEq(lv, "perim"), lv => gStory(lv, "perim"), lv => gFormula(lv, "temp"),
      lv => gFormula(lv, "dist"), lv => gStory(lv, "plans"), lv => gStoryEq(lv, "plans"), lv => gFormula(lv, "trap"), lv => gStory(lv, "thinkB")],
    spicy:[lv => gStory(lv, "plans"), lv => gStory(lv, "tickets"), lv => gStoryEq(lv, "plans"), lv => gFormula(lv, "interest"), lv => gFormula(lv, "tempF"),
      lv => gFormula(lv, "temp"), lv => gStory(lv, "perim"), lv => gStoryEq(lv, "tickets"), lv => gStory(lv, "share"), lv => gFormula(lv, "dist")]
  }
};
/* Mixed: two from each of the five pages */
const MIXP = { sweet:{ moves:[1, 8], fractions:[0, 5], words:[1, 4], ineq:[1, 5], subject:[2, 1] }, mild:{ moves:[0, 7], fractions:[3, 4], words:[1, 6], ineq:[0, 3], subject:[1, 5] },
  medium:{ moves:[4, 6], fractions:[2, 4], words:[1, 4], ineq:[1, 2], subject:[0, 4] }, spicy:{ moves:[3, 5], fractions:[0, 6], words:[0, 3], ineq:[1, 3], subject:[1, 2] } };
const MIX_ORDER = ["moves", "fractions", "words", "ineq", "subject"];
function buildPaper(lv){
  USED = new Set(); lastNames = [];
  const plan = CFG.scope === "mix" ? MIX_ORDER.flatMap(sc => MIXP[lv][sc].map(i => PLANS[sc][lv][i])) : PLANS[CFG.scope][lv];
  const out = [];
  plan.forEach(g => {
    let it = null;
    for(let t = 0; t < 12 && !it; t++){ try { it = g(lv); } catch(e){ it = null; if(window.__KITQ_DEBUG__) console.error(e); } }
    if(!it){ for(let t = 0; t < 12 && !it; t++){ try { it = CFG.scope === "ineq" ? gIqSolve(lv, T4(lv, "two")) : CFG.scope === "subject" ? gCsSolve(lv, T5(["one", "two"])) : gSolve(lv, CFG.scope === "fractions" ? T2(lv, "one") : CFG.scope === "words" ? storyQ(pick(STORY_KEYS)) : T1(lv, "two")); } catch(e){ it = null; } } }
    if(it) out.push(it);
  });
  return out;
}
