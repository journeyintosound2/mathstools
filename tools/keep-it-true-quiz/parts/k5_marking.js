
/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:f.frame || f.side ? "Fill in every box." : NUM_MSG.empty };
  const r = readNum(raw, { pct:f.pct });
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(f.pct && !r.pct && qeq(qm(r.v, Q(100)), f.ans) && !qeq(r.v, f.ans)) return { nudge:`That's the rate as a decimal: write it as a percentage (× 100).` };
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  if(f.lcd && isInt(r.v) && r.v.n > f.lcd && r.v.n % f.lcd === 0) return { nudge:`${r.v.n} clears the fractions too, but there is a smaller number they all divide into.` };
  if(f.int && !isInt(r.v)) return { ok:false };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg };
  if(!f.frame && !f.side && qeq(r.v, qng(f.ans)) && !qz(f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a move typed: −4, +3x, ×6, ÷2 */
function markMove(f, raw){
  if(empty(raw)) return { invalid:"Type the move, like −4, +3x, ×6 or ÷2." };
  FMT.v = f.letter;
  const r = parseMove(raw, f.letter);
  if(r.err) return { invalid:r.err };
  const got = applyMove(f.from, r.mv);
  if(linEqE(got, f.to) && !isRewrite(r.mv)) return { ok:true };
  const op = r.mv.k === "add" && f.mv.k === "add" && qeq(r.mv.v, qng(f.mv.v)) && !!r.mv.x === !!f.mv.x;
  return { ok:false, why:op ? "That's the opposite move: look at what changed from the first line to the second." : "" };
}
const linEqE = (a, b) => { const p = lin(a.L), q = lin(b.L), r = lin(a.R), s = lin(b.R); return qeq(p.a, q.a) && qeq(p.b, q.b) && qeq(r.a, s.a) && qeq(r.b, s.b); };
/* a whole line typed */
function markEq(f, raw){
  if(empty(raw)) return { invalid:"Type the new line, with = in it." };
  const r = readEq(raw, f.letter);
  if(r.err) return { invalid:LIN_MSG[r.err] || LIN_MSG.read };
  const okL = linEq(r.L, f.to.L), okR = linEq(r.R, f.to.R);
  if(okL && okR){
    if(f.mv.k === "exp" && (r.L.br || r.R.br)) return { nudge:"That's equal, but the brackets are still there: multiply each term in the bracket by the number in front." };
    if(f.mv.k === "lcd" && (r.L.fr || r.R.fr)) return { nudge:`That's equal, but there are still fractions: multiply every term by ${numT(f.mv.v)} and work each one out.` };
    if(f.mv.k === "col" && [r.L, r.R].some(x => x.nx > 1 || x.nn > 1)) return { nudge:"That's equal, but collect the like terms: one x-term and one number on each side." };
    if(f.mv.k !== "exp" && f.mv.k !== "lcd" && (r.L.n > f.to.L.length + 0 || r.R.n > f.to.R.length + 0) && (r.L.nx > 1 || r.L.nn > 1 || r.R.nx > 1 || r.R.nn > 1)) return { nudge:"That's right, now tidy each side: work out what can be worked out." };
    return { ok:true };
  }
  if(linEq(r.L, f.to.R) && linEq(r.R, f.to.L)) return { nudge:"Right, but keep the left side on the left, so the working lines up = under =." };
  const want = solveSet(f.to), got = { L:[X(r.L.a), N(r.L.b)], R:[X(r.R.a), N(r.R.b)] }, gs = solveSet(got);
  if(want.x && gs.x && qeq(want.x, gs.x)) return { nudge:"That's still true, but it isn't the line this move gives. Do just this one move to both sides." };
  if(okL && !okR) return { ok:false, why:"The left side is right. Do the same move to the right side." };
  if(okR && !okL) return { ok:false, why:"The right side is right. Do the same move to the left side." };
  return { ok:false };
}
/* an inequality's sign: < ≤ > ≥ */
function markSgn(f, raw){
  if(raw == null) return { invalid:"Choose the sign: <, ≤, > or ≥." };
  if(raw === f.ans) return { ok:true };
  if(f.flip && raw === FLIPR[f.ans]) return { ok:false, why:"Multiplying or dividing both sides by a negative turns the sign round." };
  if(!f.flip && f.swap && raw === FLIPR[f.ans]) return { ok:false, why:"The answer starts with x: swapping the sides turns the sign round too (5 < x is the same as x > 5)." };
  if(!f.flip && raw === FLIPR[f.ans]) return { ok:false, why:"The sign only turns round when you multiply or divide by a negative." };
  if(strictR(raw) !== strictR(f.ans)) return { ok:false, why:strictR(f.ans) ? "< and > don't include the number itself; ≤ and ≥ do. Look at the sign you started with." : "≤ and ≥ include the number itself; < and > don't. Look at the sign you started with." };
  return { ok:false };
}
/* a graph drawn on a number line: where the circle is, open or closed, and which way the arrow goes */
function markNl(f, raw){
  const v = raw || {};
  if(v.k == null) return { invalid:"Click the number line where the circle goes." };
  if(!v.c) return { invalid:"Choose an open or a closed circle." };
  if(!v.d) return { invalid:"Choose which way the arrow goes." };
  const okK = v.k === f.k, okC = v.c === f.c, okD = v.d === f.d;
  if(okK && okC && okD) return { ok:true };
  const n = f.k < 0 ? "−" + -f.k : String(f.k);
  const why = !okK ? `The circle goes at ${MX(n)}, where the run of numbers starts.` : !okC ? (f.c === "open" ? `${MX(n)} itself isn't included (< or >), so the circle is open.` : `${MX(n)} itself is included (≤ or ≥), so the circle is filled in.`)
    : (f.d === "L" ? "The numbers that work are smaller, so the arrow goes left." : "The numbers that work are bigger, so the arrow goes right.");
  return { ok:false, why };
}
/* a formula typed: right when it gives the subject's value at every set of numbers */
function markLit(f, raw){
  if(empty(raw)) return { invalid:`Type the formula for ${f.s}.` };
  const r = readLitAns(raw, f.s);
  if(r.pm) return { nudge:f.pos ? `${f.s} is a length or a speed, so it is positive: give just the positive square root (no ±).` : `Give just the positive square root here (no ±).` };
  if(r.err) return { invalid:r.err };
  const E = r.E;
  const bad = lletters(E).filter(l => !f.letters.includes(l));
  if(bad.length) return { invalid:`${bad.join(", ")} isn't in the formula: use its letters.` };
  if(lhas(E, f.s)) return { ok:false, why:`${f.s} is still on the right. The subject is on its own on one side and nowhere on the other.` };
  const all = g => f.envs.every(env => { const a = lfloat(E, env), b = g(env); return near(a, b); });
  if(all(env => env[f.s])) return { ok:true };
  const sl = f.slips.find(x => all(env => lfloat(x.e, env)));
  if(sl) return { ok:false, why:sl.msg };
  if(all(env => env[f.s] * env[f.s])) return { ok:false, why:`That is ${f.s}², not ${f.s}: take the square root of both sides.` };
  if(all(env => Math.sqrt(env[f.s]))) return { ok:false, why:`That is √${f.s}: square both sides to undo the square root.` };
  if(all(env => 1 / env[f.s])) return { ok:false, why:`That's upside down: the top and the bottom are the wrong way round.` };
  if(all(env => -env[f.s])) return { ok:false, why:"Check the signs." };
  return { ok:false };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "mv") return markMove(f, raw);
  if(f.t === "eq") return markEq(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "sgn") return markSgn(f, raw);
  if(f.t === "nl") return markNl(f, raw);
  if(f.t === "lit") return markLit(f, raw);
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
