/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked. A nudge and an unreadable or unfinished answer are free
   (not rounded yet, a square root where a decimal was asked, a decimal
   where the exact value was asked); a slip that matches a known mistake
   (added the sides, took away instead of adding, forgot the square root,
   doubled instead of squared, cut the digits off) says so. An exact
   answer is right as √n, √(n), sqrt(n) or k√m with the same value.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err === "surd"){
    const sr = readSurd(raw);
    if(!sr.err && f.rootN != null && eqv(sr.n, f.rootN)) return { nudge:`That's the exact value. Now give it as a decimal, ${f.dp != null ? dpWord(f.dp) : "as the question asks"}: press √ on the calculator.` };
    return { invalid:PARSE_MSG.surd };
  }
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x)) return { invalid:"Type a whole number." };
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
    /* more places than asked, and close: round it (6.325 for 6.32) */
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  /* a slip or a nudge matches at the places the student typed, or at the places asked */
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* an exact square root */
function markSurd(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readSurd(raw);
  if(r.err) return { invalid:"Type the exact value with a square root, like √41 (the √ key is beside the box)." };
  if(!r.plain){
    if(eqv(r.n, f.n)) return { ok:true };
    const sl = (f.slips || []).find(o => eqv(r.x, o.x));
    return sl ? { ok:false, why:sl.msg } : { ok:false };
  }
  /* a plain number: right if √n is a whole number; a decimal that rounds √n is a nudge */
  if(eqv(r.x, f.ans)) return { ok:true };
  if(Math.abs(r.x - f.ans) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) + 1e-9 && (r.dpW || 0) >= 1) return { nudge:"That's a decimal, rounded. The question asks for the exact value: write it with the √ sign (the √ key is beside the box)." };
  const sl = (f.slips || []).find(o => Math.abs(r.x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) + 1e-9);
  return sl ? { ok:false, why:sl.msg } : { ok:false };
}
function markStep(it, s){
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a side first." };
    const ok = s.sel === s.ans;
    return { ok, marks:null, fix:ok ? null : s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f2 => f2.t === "surd" ? markSurd(f2, s.vals[f2.base]) : markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok) && !s.noSwap){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x)) return { nudge:"Right numbers, the wrong way round." };
    }
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
