
/* =====================================================================
   MARKING — exact decimals. A nudge (equal, but in the wrong form) and an
   unreadable answer are free; a slip that matches a known mistake says so.
   ===================================================================== */
const near = (a, b) => Math.abs(toF(a) - toF(b)) <= Math.max(1e-9, Math.abs(toF(b)) * 2e-3);
function readAny(raw){
  const r = readNum(raw);
  if(r.err === "sciNum"){ const s = readSci(raw); if(!s.err) return { x:s.x, sci:true, s }; return { err:s.err === "plain" ? "num" : s.err }; }
  return r;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readAny(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  if(f.t === "int" && (r.sci || r.dpW)) return { invalid:"Type a whole number." };
  if(sameD(r.x, f.ans)){
    if(r.sci && f.dec) return { nudge:"That's right in scientific notation: now write it as a decimal, as the question asks." };
    if(f.form && f.form.dp != null && !r.sci && r.dpW !== f.form.dp){
      const dp = f.form.dp;
      if(dp === 0) return { nudge:"That's equal, but write it as a whole number, with no decimal places." };
      return { nudge:`That's the right value, but write it to ${wordN(dp)} decimal place${dp === 1 ? "" : "s"}: the ${r.dpW < dp ? "0 at the end shows the level of accuracy" : "level of accuracy decides how many digits"}.` };
    }
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => sameD(r.x, o.x));
  if(sl) return { ok:false, why:sl.msg };
  if(r.x.s < 0 && sameD(absD(r.x), f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
function markPct(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readAny(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const P = f.pct, v = r.x;
  if(sameD(v, P.v)) return { ok:true };
  if(!P.exact){
    const tiny = isZ(roundAt(P.x, -2));
    const rounded = tiny ? roundSig(v, 2) : roundAt(v, -2);
    if(sameD(rounded, P.v) && !sameD(v, rounded)) return { nudge:tiny ? "That's it, but give it to 2 significant figures." : "That's it, but round it to 2 decimal places." };
    if(!tiny && r.dpW < 2 && sameD(roundAt(P.x, -r.dpW), v)) return { nudge:"That's close, but give it to 2 decimal places." };
  }
  const sl = (f.slips || []).find(o => near(v, o.x) || sameD(roundAt(o.x, -2), roundAt(v, -2)));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
const frontSf = s => s.replace(/^-/, "").replace(".", "").replace(/^0+/, "").length;
function markSci(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readSci(raw);
  if(r.err === "enote") return { nudge:PARSE_MSG.enote };
  if(r.err === "plain"){
    if(sameD(r.x, f.ans) || (f.sf && sameD(roundSig(r.x, f.sf), f.ans))) return { nudge:"That's the right value as a decimal: now write it in scientific notation (a number from 1 up to 10, × a power of 10)." };
    const sl = (f.slips || []).find(o => sameD(r.x, o.x));
    return sl ? { ok:false, why:sl.msg } : { ok:false };
  }
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.read };
  if(sameD(r.x, f.ans)){
    if(!r.ok110) return { nudge:"That's equal, but it isn't scientific notation yet: the front number has to be at least 1 and less than 10." };
    if(f.sf && frontSf(r.fStr) < f.sf) return { nudge:`That's the right value: now show ${wordN(f.sf)} significant figures in the front number (a 0 at the end counts).` };
    return { ok:true };
  }
  if(f.sf && sigs(r.x) > f.sf && sameD(roundSig(r.x, f.sf), f.ans)) return { nudge:`Nearly: round the front number to ${wordN(f.sf)} significant figures.` };
  const sl = (f.slips || []).find(o => sameD(r.x, o.x) || (f.sf && sameD(roundSig(r.x, f.sf), roundSig(o.x, f.sf))));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
function markField(f, s){
  const v = s.vals[f.base];
  if(f.t === "sci") return markSci(f, v);
  if(f.t === "pct") return markPct(f, v);
  return markNum(f, v);
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readAny(s.vals[0]), b = readAny(s.vals[1]);
      if(!a.err && !b.err && sameD(a.x, s.fields[1].ans) && sameD(b.x, s.fields[0].ans)) return { nudge:"Right numbers: put the smaller one first." };
    }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
