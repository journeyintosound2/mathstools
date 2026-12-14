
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
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "mv") return markMove(f, raw);
  if(f.t === "eq") return markEq(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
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
