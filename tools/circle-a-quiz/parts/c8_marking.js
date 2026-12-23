/* =====================================================================
   MARKING — the value and the reason are marked separately. A value is
   right when it equals the answer (a length that isn't whole: to 2
   decimal places, and a last digit out because a rounded length was used
   on the way is fine). A nudge, and an unreadable or unfinished answer,
   are free. A wrong value that comes from a known mistake says so; a
   wrong reason says what that reason is for.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
const endsF = kf => !kf || terminD(kf.d / gcdN(Math.round(kf.n), Math.round(kf.d)));
function markNum(f, raw, all){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x) && !eqv(x, Math.round(x))) return { invalid:"Type a whole number." };
  if(f.chk){ const c = f.chk(x, all || []); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; }
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
    /* a scale factor that doesn't end as a decimal, typed rounded */
    if(f.frac && !r.frac && !endsF(f.kf) && (r.dpW || 0) >= 1 && Math.abs(x - f.ans) <= .5 * Math.pow(10, -r.dpW) + 1e-9){
      if(f.round2 && r.dpW >= 2) return { ok:true };
      const n = Math.round(f.kf.n), d = Math.round(f.kf.d), g = gcdN(n, d);
      return { nudge:f.round2 ? `Give it to at least 2 decimal places (or as a fraction, ${n / g}/${d / g}).` : `That's rounded. ${vsN(f.ans)} doesn't end as a decimal: write it as a fraction, ${n / g}/${d / g}, so it's exact.` };
    }
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(f.tolX && (r.dpW || 0) >= dp && Math.abs(x - f.ans) <= f.tolX) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.frac ? 0 : 1) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(o => near(o) || (tol != null && Math.abs(x - o.x) <= tol / 2 + 1e-9));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
const nameQ = r => /^[a-z]$/.test(r.name) ? LT(r.name) : r.name;
function markStep(it, s){
  if(s.t === "chain"){
    const isV = r => !r.draw && !r.st && !r.eq, need = s.rows.map((r, i) => isV(r) ? i : null).filter(i => i != null);
    if(s.rows.some((r, i) => r.eq && !s.esel[i])) return { invalid:"Choose an equation first." };
    if(need.some(i => empty(s.vals[i]))) return { invalid:need.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => !isV(r) ? { ok:true } : markNum({ ans:r.ans, dp:r.dp, tolX:r.tolX, tol:null, int:false, slips:r.slips || [], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    if(s.rows.some((r, i) => r.r && !s.rsel[i])) return { invalid:PARSE_MSG.reasons };
    const nud = res.find(x => x.nudge); if(nud) return { nudge:nud.nudge };
    const vm = res.map(x => !!x.ok), rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r : null);
    const em = s.rows.map((r, i) => r.eq ? s.esel[i] === r.eok : null), eOK = em.every(x => x !== false);
    const vOK = vm.every(Boolean), rOK = rm.every(x => x !== false), many = s.rows.length > 1 && !s.rows.some(r => r.eq);
    let msg = "";
    /* the equation first: a length that follows from a wrong one was worked out correctly */
    if(!eOK){
      const k = em.indexOf(false), r = s.rows[k], o = r.eopts.find(x => x[0] === s.esel[k]), v = s.vals[need[need.length - 1]], y = readNum(v);
      msg += `The equation isn’t right. ${o[3]} ${!vOK && o[2] != null && !y.err && Math.abs(y.x - o[2]) < .06 ? "You solved it correctly, so start again from the equation." : ""} `;
    }
    if(!vOK && eOK){
      const k = vm.indexOf(false), r = s.rows[k]; msg += (many ? `Look at ${nameQ(r)} first. ` : "") + wq(res[k].why || r.hint || "") + " ";
    }
    if(!rOK){
      const k = rm.indexOf(false), r = s.rows[k];
      if(r.draw) msg += `Draw in ${r.opts.find(o => o[0] === r.r)[1]}: ${lc(wq(r.why || ""))} `;
      else if(r.st) msg += `For ${r.name}, “${RSN(s.rsel[k])}” doesn’t fit: ${USEIT[s.rsel[k]] || "it is for something else"}. `;
      else msg += `${many ? `For ${nameQ(r)}, “${RSN(s.rsel[k])}` : `“${cap(RSN(s.rsel[k]))}`}” doesn’t fit: ${USEIT[s.rsel[k]] || "it is for something else"}. `;
    }
    return { ok:vOK && rOK && eOK, vOK, rOK, eOK, vmarks:vm, rmarks:rm, emarks:em, marks:null, fix:vOK && rOK && eOK ? null : msg };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
