
/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:NUM_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg, v:r.v };
  return { ok:false, v:r.v };
}
/* a point clicked on the graph in the card */
function markCp(f, raw){
  if(!raw) return { invalid:"Click a point on the grid." };
  if(f.test(raw.x, raw.y)) return { ok:true };
  return { ok:false, why:f.hint ? f.hint(raw.x, raw.y) : "" };
}
/* every answer of an equation, typed in one box */
const NONE_V = "__none__";
const r2 = v => Math.round(v * 100) / 100;
const fix2 = v => (r2(v) < 0 ? "−" : "") + Math.abs(r2(v)).toFixed(2);
const sameNums = (A, B, eq) => A.length === B.length && A.every(a => B.some(b => eq(a, b))) && B.every(b => A.some(a => eq(a, b)));
function markSet(f, raw){
  if(empty(raw)) return { invalid:SET_MSG.empty };
  const r = raw === NONE_V ? { vals:[], none:true } : readSet(raw);
  if(r.err) return { invalid:SET_MSG[r.err] || SET_MSG.read };
  const A = f.ans, T = r.vals;
  if(r.all) return { ok:false, why:A.length ? `Not every number works: try one, like ${LV("x")} = 0, in the equation.` : "" };
  if(!A.length) return r.none ? { ok:true } : { ok:false, why:f.noneMsg || "There is no solution." };
  if(r.none) return { ok:false, why:f.p3 ? f.noneMsg : `There ${A.length === 1 ? "is a solution" : "are solutions"}: the two sides do meet.` };
  const close = (t, a, d) => Math.abs(t - a) < d;
  /* the form: exact, or 2 decimal places (free nudges) */
  if(f.mode === "exact" && r.dec && !A.every(a => Math.abs(a - Math.round(a)) < 1e-9) && sameNums(T, A, (t, a) => close(t, a, .051)))
    return { nudge:`Those are decimals. Give the exact answers: a surd like ${RAD("7")} or a cube root like ${RAD("10", 3)} (use the keys).` };
  if(f.mode === "dec2"){
    if(!r.dec && r.rad && sameNums(T, A, (t, a) => close(t, a, 1e-6))) return { nudge:"Those are exact. Now give each answer as a decimal, to 2 decimal places." };
    if(r.dec && r.dp !== 2 && !sameNums(T, A, (t, a) => Math.abs(t - r2(a)) < 1e-6) && sameNums(T, A, (t, a) => close(t, a, .051))) return { nudge:"Round each answer to 2 decimal places, like 2.65." };
  }
  const eq = f.mode === "est" ? (t, a) => Math.abs(t - a) <= (f.tol || .2) + 1e-9 : f.mode === "dec2" ? (t, a) => Math.abs(t - r2(a)) < 1e-6 || (Math.abs(a - Math.round(a)) < 1e-9 && Math.abs(t - a) < 1e-9) : (t, a) => Math.abs(t - a) < 1e-6;
  const got = A.map(a => T.some(t => eq(t, a))), extra = T.filter(t => !A.some(a => eq(t, a)));
  if(got.every(Boolean) && !extra.length) return { ok:true };
  const sl = (f.slips || []).find(s => sameNums(T, s.vals, (a, b) => Math.abs(a - b) < 1e-6));
  if(sl) return { ok:false, why:sl.msg };
  if(f.mode === "dec2" && sameNums(T, A, (t, a) => close(t, a, .0101))) return { ok:false, why:`Round, don't cut off: ${A.map(a => fix2(a)).join(" and ")}.` };
  if(!extra.length && got.some(Boolean)) return { ok:false, why:f.oneMsg || "One of the answers is missing." };
  if(got.every(Boolean) && extra.length) return { ok:false, why:A.length === 1 && extra.length === 1 && eq(-extra[0], A[0]) ? f.extraMsg : `One of those doesn't work: put it into the equation.` };
  if(f.negCube && T.length === 1 && eq(-T[0], A[0])) return { ok:false, why:"The cube is negative, so the answer is negative: a negative number cubed is negative." };
  return { ok:false };
}
/* an inequality: a sign and a number */
const DIRR = r => r === "lt" || r === "le" ? -1 : 1, INCL = r => r === "le" || r === "ge";
function markIq(f, raw){
  raw = raw || {};
  if(!raw.rel && empty(raw.txt)) return { invalid:"Choose a sign, then type the number." };
  if(!raw.rel) return { invalid:"Choose a sign: <, ≤, > or ≥." };
  if(empty(raw.txt)) return { invalid:"Type the number after the sign." };
  const r = readNum(raw.txt);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  const numOk = qeq(r.v, f.x);
  if(numOk && r.frac && !r.simp) return { nudge:"That's equal, but write the fraction in simplest form." };
  if(numOk && raw.rel === f.rel) return { ok:true };
  if(numOk && DIRR(raw.rel) !== DIRR(f.rel)) return { ok:false, why:f.slips.flip };
  if(numOk) return { ok:false, why:f.slips.incl };
  if(qeq(r.v, qng(f.x)) && !qz(f.x)) return { ok:false, why:"Check the sign of the number where the two sides meet." };
  return { ok:false };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "cp") return markCp(f, raw);
  if(f.t === "set") return markSet(f, raw);
  if(f.t === "iq") return markIq(f, raw);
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
