/* =====================================================================
   MARKING — the value and the reason are marked separately. A nudge, and
   an unreadable or unfinished answer, are free. A wrong value that comes
   from a known mistake says so; a wrong reason says what that reason is
   for. "x can't be found" is right only when nothing on the figure says
   that the lines are parallel. An angle's name is right with its letters
   in either order, and with any letter that lies on the same arm.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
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
const nameQ = r => /^[a-z]$/.test(r.name) ? LT(r.name) : r.name.startsWith("∠") ? ANGN(r.name.slice(1)) : r.name;
/* an angle's name as typed: ∠PQR, pqr, "angle PQR"; the letters only */
const readName = raw => String(raw || "").toUpperCase().replace(/ANGLE|∠|[^A-Z]/g, "");
function markName(s){
  const n = readName(s.val), fig = s.fig, P = Object.keys(fig.pts), v = s.nm[1];
  if(!n) return { invalid:PARSE_MSG.name };
  const odd = [...n].find(l => !P.includes(l)); if(odd) return { invalid:`There is no ${PTN(odd)} on this figure.` };
  if(n.length === 1 && n === v) return { nudge:s.one ? `${ANGN(v)} is right, and here it is enough. Now write it with three letters.` : `${PTN(v)} is the corner, but more than one angle has its corner there. Use three letters.` };
  if(n.length !== 3 || new Set(n).size < 3) return { invalid:"Use three different letters: an arm, the corner, the other arm." };
  if(n[1] === v && AC.sameAngle(fig, n, s.nm)) return { ok:true };
  const why = n[1] !== v ? `The middle letter is the corner. The corner of the shaded angle is at ${PTN(v)}, not at ${PTN(n[1])}.` : `The corner is right. Now follow the two arms of the shaded angle: which letters are on them?`;
  return { ok:false, fix:`${why} ${s.why()}` };
}
function markStep(it, s){
  if(s.t === "name") return markName(s);
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = mk.filter(x => !x).length;
    return { ok:!bad, marks:mk, fix:bad ? `${bad === 1 ? "One of them isn’t" : bad === R0.length ? "None of them is" : `${cap(wordN(bad))} of them aren’t`} right. ${s.nudge || "Look again at each one."} Change ${bad === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "chain"){
    const isV = r => !r.st && !r.eq, need = s.rows.map((r, i) => isV(r) ? i : null).filter(i => i != null);
    /* "x can't be found" */
    if(s.cant && s.cantOn){ const ok = !!s.cant.no; return { ok, vOK:ok, rOK:ok, eOK:true, cantTried:true, vmarks:s.rows.map(() => null), rmarks:s.rows.map(r => r.r && !ok ? false : null), emarks:s.rows.map(() => null), marks:null, fix:ok ? null : s.cant.why }; }
    if(s.rows.some((r, i) => r.eq && !s.esel[i])) return { invalid:"Choose an equation first." };
    if(need.some(i => empty(s.vals[i]))) return { invalid:need.length > 1 ? PARSE_MSG.vals : s.cant ? "Type the angle, or choose “x can’t be found”." : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => !isV(r) ? { ok:true } : markNum({ ans:r.ans, dp:null, tol:null, int:false, slips:r.slips || [], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    if(s.rows.some((r, i) => r.r && !s.rsel[i])) return { invalid:need.length ? PARSE_MSG.reasons : PARSE_MSG.rsOnly };
    if(s.cant && s.cant.no) return { ok:false, vOK:false, rOK:true, eOK:true, vmarks:s.rows.map(() => false), rmarks:s.rows.map(() => null), emarks:s.rows.map(() => null), marks:null, fix:s.cant.why };
    const vm = res.map(x => !!x.ok), rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r : null), em = s.rows.map((r, i) => r.eq ? s.esel[i] === r.eok : null), eOK = em.every(x => x !== false);
    const vOK = vm.every(Boolean), rOK = rm.every(x => x !== false), many = s.rows.length > 1 && !s.rows.some(r => r.eq);
    let msg = "";
    /* the equation first: a value that follows from a wrong one was worked out correctly */
    if(!eOK){
      const k = em.indexOf(false), r = s.rows[k], o = r.eopts.find(x => x[0] === s.esel[k]), y = readNum(s.vals[need[0]]);
      msg += `The equation isn’t right. ${o[3]} ${!vOK && o[2] != null && !y.err && Math.abs(y.x - o[2]) < .06 ? "You solved it correctly, so start again from the equation." : ""} `;
    }
    if(!vOK && eOK){ const k = vm.indexOf(false), r = s.rows[k]; msg += (many ? `Look at ${nameQ(r)} first. ` : "") + itX(res[k].why || r.hint || "") + " "; }
    if(!rOK){
      const k = rm.indexOf(false), r = s.rows[k], u = USEIT[s.rsel[k]] || "it is for something else";
      msg += `${s.rows.length > 1 && !r.eq ? `For ${r.st ? r.name : nameQ(r)}, “${RSS(s.rsel[k])}` : `“${cap(RSS(s.rsel[k]))}`}” doesn’t fit: ${u}. `;
    }
    return { ok:vOK && rOK && eOK, vOK, rOK, eOK, vmarks:vm, rmarks:rm, emarks:em, marks:null, fix:vOK && rOK && eOK ? null : msg };
  }
  if(s.sel == null) return { invalid:s.lines ? "Choose a line first." : "Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
