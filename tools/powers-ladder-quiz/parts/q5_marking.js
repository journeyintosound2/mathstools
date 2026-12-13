
/* =====================================================================
   MARKING
   ===================================================================== */
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const v = readInt(raw);
  if(v == null) return { invalid:f.neg ? "Type a whole number (it may be negative)." : "Type a whole number." };
  if(v === +f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => +x.v === v);
  if(w) return { ok:false, why:w.msg };
  if(v === -f.ans && f.ans) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a value: a fraction or a decimal */
function markVal(f, top, bot){
  const r = readVal(top, bot);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  if(rvEq(r.v, f.ans)){
    if(r.frac && r.botNeg) return { nudge:"That's equal, but put the − on the top (or nowhere, when it's more than 0), not the bottom." };
    if(r.frac && !r.lowest) return { nudge:"That's equal, but the fraction isn't in simplest form: divide the top and the bottom by the same number." };
    if(f.want === "dec" && !r.dec && !(f.ans.q === 1n)) return { nudge:"That's equal: now write it as a decimal, as the question asks." };
    if(f.want === "frac" && r.dec) return { nudge:"That's equal: now write it as a fraction, as the question asks." };
    return { ok:true };
  }
  if(r.dec && f.ans.q !== 1n && !decOf({ p:f.ans.p < 0n ? -f.ans.p : f.ans.p, q:f.ans.q }) && Math.abs(rvNum(r.v) - rvNum(f.ans)) < 0.01)
    return { nudge:"That's close, but this fraction's decimal never ends: write it as a fraction." };
  const sl = (f.slips || []).find(o => rvEq(r.v, o.v));
  if(sl) return { ok:false, why:sl.msg };
  if(rvEq(r.v, { p:-f.ans.p, q:f.ans.q })) return { ok:false, why:"Check the sign: every value on the ladder is more than 0." };
  return { ok:false };
}
/* an index that may be a fraction */
function markFid(f, top, bot){
  const r = readFid(top, bot);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.whole };
  const [a, b] = f.ans;
  if(r.e[0] * b === a * r.e[1]){
    if(r.botNeg) return { nudge:"That's equal, but put the − on the top of the fraction." };
    if(!r.lowest) return { nudge:"That's equal, but write the fraction in its lowest terms." };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.e[0] * r.e[1] === r.e[0] * o.e[1]);
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* a root: ⁿ√N (the same value as one root with the smallest index is the answer; an equal one is a nudge) */
function markRt(f, idx, rad){
  const r = readRt(f.fixN ? "" : idx, rad);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.whole };
  const A = f.ans;
  if(r.n === A.n && r.N === A.N) return { ok:true };
  if(r.N > 0 && pmEq(pmPow(r.N, [1, r.n]), pmPow(A.N, [1, A.n]))){
    const w = iroot(r.N, r.n);
    if(w) return { nudge:`That's equal to ${w}, a whole number: but the question asks for it in surd form.` };
    return { nudge:`That's equal, but use the ${ROOTW(A.n)} with a whole number under it: ${M(RADH("…", A.n))}.` };
  }
  const sl = (f.slips || []).find(o => o.n === r.n && o.N === r.N);
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* a power typed in the maths box */
function markPw(f, raw, s){
  const r = readPw(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.read };
  const pm = pmPow(r.b, r.e);
  if(pmEq(pm, f.target)){
    if(f.pb && r.b !== f.pb) return { nudge:`That's equal, but the question asks for a power of ${f.pb}.` };
    if(f.neg && r.e[0] >= 0) return { nudge:"That's equal, but the question asks for a negative index." };
    if(!r.lowest && !r.whole) return { nudge:"That's equal, but write the fraction in the index in its lowest terms." };
    if(r.e[1] === 1 && r.e[0] === 1 && f.neg) return { nudge:"That's equal, but the question asks for a negative index." };
    if(f.other != null){
      const o = readPw(s.vals[s.fields[f.other].base]);
      if(!o.err && o.b === r.b) return { nudge:"Both are the same way: use a different base for the second one." };
    }
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.pm && pmEq(o.pm, pm));
  if(sl) return { ok:false, why:sl.msg };
  if(f.pb && r.b !== f.pb) return { ok:false, why:`Use the base ${f.pb}, as the question asks.` };
  return { ok:false };
}
function markField(f, s){
  const v = s.vals, b = f.base;
  if(f.t === "num") return markNum(f, v[b]);
  if(f.t === "val") return markVal(f, v[b], v[b + 1]);
  if(f.t === "fid") return markFid(f, v[b], v[b + 1]);
  if(f.t === "rt") return markRt(f, v[b], v[b + 1]);
  return markPw(f, v[b], s);
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.pairSwap && !res.every(r => r.ok) && s.fields.length === 2){
      const a = readInt(s.vals[s.fields[0].base]), b = readInt(s.vals[s.fields[1].base]);
      if(a === +s.fields[1].ans && b === +s.fields[0].ans) return { nudge:"Right numbers: write the smaller one first." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
