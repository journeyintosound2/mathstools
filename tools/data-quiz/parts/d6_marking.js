
/* =====================================================================
   MARKING — an answer is right when it equals the answer at the decimal
   places asked (dp null = exactly). A nudge (right, but not rounded as
   asked, or right by another method) and an unreadable answer are free;
   a slip that matches a known mistake says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp;
  if(f.int && !Number.isInteger(x)) return { invalid:"Type a whole number." };
  if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  }
  const al = (f.alt || []).find(o => eqv(x, o.x) || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(al) return { nudge:al.msg };
  const sl = (f.slips || []).find(o => eqv(x, o.x) || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && eqv(-x, f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a box plot: every handle has to be placed; each is marked on its own */
function markBox(f, s){
  if(!s.moved || s.moved.filter(Boolean).length < 5) return { invalid:"Drag every handle to its value first (a handle you haven't moved is hollow)." };
  const v = s.vals, F = f.ans;
  const marks = BXK.map((k, i) => eqv(v[i], F[k]));
  if(marks.every(Boolean)) return { ok:true, marks };
  if(f.alt && BXK.every((k, i) => eqv(v[i], f.alt[k]))) return { nudge:f.altMsg };
  const wrong = BXK.filter((k, i) => !marks[i]).map(k => BXL[k]);
  const swapped = eqv(v[1], F.min) && eqv(v[0], F.q1) || eqv(v[3], F.max) && eqv(v[4], F.q3);
  return { ok:false, marks, why:swapped ? "The box goes from Q₁ to Q₃; the whiskers go out to the min and the max." : `Check ${wrong.length === 1 ? "the " + wrong[0] : wrong.slice(0, -1).join(", ") + " and " + wrong[wrong.length - 1]}.` };
}
function markField(f, s){ return markNum(f, s.vals[f.base]); }
function markStep(it, s){
  if(s.t === "box"){
    const r = markBox(s.fields[0], s);
    if(r.invalid) return { invalid:r.invalid };
    if(r.nudge) return { nudge:r.nudge };
    return { ok:r.ok, marks:r.marks, fix:r.ok ? null : (r.why ? `${r.why} ` : "") + s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x))
        return { nudge:s.swapOk ? "Right numbers, the wrong way round: Q₁ is the lower quartile (the smaller one), Q₃ the upper." : "Right numbers, the wrong way round." };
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
