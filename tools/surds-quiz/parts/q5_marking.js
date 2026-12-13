
/* =====================================================================
   MARKING
   ===================================================================== */
/* a surd answer (one maths box, or a top and a bottom) */
function markSx(f, top, bot){
  if(empty(top) && empty(bot)) return { invalid:"Type your answer first." };
  if(empty(top)) return { invalid:"Fill in the top too." };
  const r = readAns(top, bot);
  if(r.err) return { invalid:r.err === "empty" ? "Type your answer first." : PARSE_MSG[r.err] || PARSE_MSG.read };
  const I = r.info;
  if(vEq(r.v, f.ans)){
    if(f.form === "any") return { ok:true };
    if(f.form === "entire"){
      const t = I.one;
      if(t && t.s > 0 && t.c === 1 && t.nn <= 1 && t.nr === 1) return { ok:true };
      return { nudge:`That's equal, but write it as <b>one</b> square root, like ${M(RAD(45))}: the number in front goes under the root as its square.` };
    }
    if(I.rootBot) return { nudge:`That's equal, but there's still a surd on the bottom. Rationalise it: multiply the top and the bottom by that surd.` };
    if(I.wholeRoot.length) return { nudge:`That's equal, but ${M(RAD(I.wholeRoot[0]))} is a whole number: write it as ${sqrtOf(I.wholeRoot[0])}.` };
    if(I.unsimp.length){ const n = I.unsimp[0], p = sqPart(n); return { nudge:`That's equal, but ${M(RAD(n))} isn't simplified yet: ${M(`${n} = ${p.k * p.k} × ${p.m}`)}.` }; }
    if(I.prod) return { nudge:`That's equal, but multiply it out into single terms.` };
    if(I.dup) return { nudge:`That's equal, but collect the like terms: one whole number and one of each surd.` };
    if(I.fracSimp) return { nudge:`That's equal, but the fraction isn't in simplest form: the top and the bottom can both be divided by ${I.fracSimp}.` };
    if(r.bot && I.botWhole === 1) return { ok:true };
    if(r.bot && I.botWhole < 0) return { nudge:`That's equal, but put the − on the top, not the bottom.` };
    return { ok:true };
  }
  const sl = (f.slips || []).find(o => o.v && vEq(r.v, o.v));
  if(sl) return { ok:false, why:sl.msg };
  if(vEq(r.v, vNeg(f.ans))) return { ok:false, why:"Check the sign." };
  if(I.rootBot) return { ok:false, why:"Rationalise by multiplying the top <b>and</b> the bottom by the same surd: that is multiplying by 1." };
  return { ok:false };
}
function readInt(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[−–—]/g, "-").replace(/\s+/g, "");
  return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
}
function markNum(f, raw){
  if(empty(raw)) return { invalid:"Fill in every box." };
  const v = readInt(raw);
  if(v == null) return { invalid:"Type a whole number." };
  if(v === +f.ans) return { ok:true };
  const w = (f.wrongs || []).find(x => +x.v === v);
  if(w) return { ok:false, why:w.msg };
  return { ok:false };
}
function markField(f, s){
  if(f.t === "num") return markNum(f, s.vals[f.base]);
  if(f.t === "sxf") return markSx(f, s.vals[f.base], s.vals[f.base + 1]);
  return markSx(f, s.vals[f.base], "");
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
