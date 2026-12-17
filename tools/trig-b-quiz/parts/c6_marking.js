
/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked. A nudge and an unreadable or unfinished answer are free
   (the calculator in radians, a ratio rounded too early, decimal degrees
   where minutes were asked, minutes not rounded, a bearing without its
   three digits); a slip that matches a known mistake (from the vertical,
   the eye height left off, anticlockwise, from east, not turned around,
   the angle in the triangle given as the bearing) says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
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
  }
  /* a slip or a nudge matches at the places the student typed, or at the places asked */
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
const LBL_FIX = (tags, right) => {
  const g = Object.keys(right), hypG = g.find(k => right[k] === "hyp");
  if(tags[hypG] !== "hyp") return "The hypotenuse faces the right angle: it's the longest side. ";
  return "The opposite side is across from the angle (it doesn't touch it); the adjacent side touches the angle and isn't the hypotenuse. ";
};
function markFrac(s){
  const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
  if(a.err === "empty" || b.err === "empty") return { invalid:"Fill in both boxes: the top and the bottom of the fraction." };
  if(a.err || b.err) return { invalid:"Type a number in each box." };
  if(b.x === 0) return { invalid:"The bottom of a fraction can't be 0." };
  const v = a.x / b.x, F = s.frac;
  if(eqv(v, F.n / F.d)) return { ok:true, marks:[true, true] };
  const sl = (F.slips || []).find(o => eqv(v, o.n / o.d));
  return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
}
function markDms(s){
  const D0 = s.dms;
  let rawD = s.vals[0], rawM = s.vals[1];
  const sp = splitDMS(rawD); if(sp && empty(rawM)){ rawD = String(sp.d); rawM = String(sp.m); }
  const D = readNum(rawD), Mi = readNum(rawM);
  if(D.err === "empty" && Mi.err === "empty") return { invalid:"Type the degrees and the minutes." };
  if(D.err) return { invalid:D.err === "empty" ? "Type the degrees too." : "Type a number of degrees, like 38." };
  if(!Number.isInteger(D.x)){
    if(Mi.err === "empty" || Mi.x === 0){
      if(Math.abs(D.x - D0.v) < Math.max(.006, Math.pow(10, -D.dpW) * .6)) return { nudge:`That's the angle in decimal degrees. Write it in degrees and minutes: ${Math.floor(D0.v)}° and ${V(rd(D0.v - Math.floor(D0.v), 4))} of a degree, and a degree has 60 minutes.` };
      const nd = (D0.nudges || []).find(o => Math.abs(D.x - o.x) < .006); if(nd) return { nudge:nd.msg };
      const sl = (D0.slips || []).find(o => Math.abs(D.x - o.x) < .006);
      return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
    }
    return { invalid:"Type a whole number of degrees, then the minutes in the second box." };
  }
  if(Mi.err === "empty") return { invalid:"Type the minutes too (0 if there are none)." };
  if(Mi.err) return { invalid:"Type a number of minutes, like 41." };
  if(Mi.x < 0 || Mi.x >= 60) return { invalid:"The minutes must be from 0 to 59: a degree has 60 minutes." };
  const sv = D.x + Mi.x / 60, near = nearestMin(sv);
  if(!Number.isInteger(Mi.x)){
    if(near.d === D0.d && near.m === D0.m) return { nudge:"Nearly: round the minutes to a whole number." };
  }
  if(D.x === D0.d && Mi.x === D0.m) return { ok:true, marks:[true, true] };
  const same = o => { const n = nearestMin(o.x); return n.d === near.d && n.m === near.m; };
  const nd = (D0.nudges || []).find(same); if(nd) return { nudge:nd.msg };
  const sl = (D0.slips || []).find(same);
  const trunc = D.x === D0.d && Number.isInteger(Mi.x) && Mi.x === Math.floor((D0.v - D0.d) * 60 + 1e-9) && Mi.x !== D0.m;
  const msg = sl ? sl.msg : trunc ? `Round the minutes, don't just cut them off: ${V(rd((D0.v - D0.d) * 60, 2))}′ rounds to ${D0.m}′.` : "";
  return { ok:false, marks:[D.x === D0.d, Mi.x === D0.m], fix:(msg ? msg + " " : "") + s.why() };
}
/* a true bearing, typed (060, 60°, 060T) or set with the pointer */
function readBear(raw){
  const s = String(raw == null ? "" : raw).trim().replace(/[°\s]/g, "").replace(/T$/i, "");
  if(!s) return { err:"empty" };
  if(!/^\d{1,3}(\.\d+)?$/.test(s)) return { err:"num" };
  return { x:parseFloat(s), digits:s.split(".")[0].length };
}
function markBear(s){
  const raw = s.roseOnly ? (s.ptr == null ? "" : String(s.ptr)) : s.vals[0];
  if(empty(raw)) return { invalid:s.roseOnly ? "Drag the pointer first (or click the rose and use the arrow keys)." : "Type the bearing, or drag the pointer." };
  const r = readBear(raw);
  if(r.err) return { invalid:"Type a bearing as three digits, like 060 or 235." };
  if(r.x === 360) return { nudge:"360° points the same way as 000°: write north as 000°." };
  if(r.x > 360) return { invalid:"A true bearing is from 000° to 359°." };
  const near = x => bDiff(r.x, x) <= Math.max(s.tol || 0, .5);
  if(near(s.ans)){
    if(!Number.isInteger(r.x)) return { nudge:"Nearly: give the bearing to the nearest degree." };
    if(!s.roseOnly && r.digits < 3) return { nudge:`Write a true bearing with three digits: ${tb(s.ans)}, not ${Math.round(r.x)}°.` };
    return { ok:true, marks:[true] };
  }
  const sl = s.slips.find(o => near(o.x));
  return { ok:false, marks:[false], fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* a compass bearing: N or S, the angle, E or W */
function markComp(s){
  const v = s.cv;
  if(!v.f || !v.t || empty(v.a)) return { invalid:"Choose N or S, type the angle, and choose E or W." };
  const r = readNum(v.a);
  if(r.err) return { invalid:"Type the angle as a number of degrees, like 50." };
  const ok = v.f === s.cf && v.t === s.ct && Math.abs(r.x - s.ca) < .5;
  if(ok && !Number.isInteger(r.x)) return { nudge:"Nearly: give the angle to the nearest degree." };
  const marks = [v.f === s.cf, Math.abs(r.x - s.ca) < .5, v.t === s.ct];
  if(ok) return { ok:true, marks };
  const sl = s.slips.find(o => o.f === v.f && o.t === v.t && Math.abs(r.x - o.a) < .5);
  const big = r.x > 90 ? "A compass angle is never more than 90°: start from north or south, whichever is nearer. " : "";
  return { ok:false, marks, fix:(sl ? sl.msg + " " : big) + s.why() };
}
function markStep(it, s){
  if(s.t === "bear") return markBear(s);
  if(s.t === "comp") return markComp(s);
  if(s.t === "label"){
    const t = s.tags, gs = Object.keys(s.right);
    if(gs.some(g => !t[g])) return { invalid:"Name all three sides first: click a side to change its name." };
    if(new Set(gs.map(g => t[g])).size < 3) return { nudge:"Each side has a different name: one hypotenuse, one opposite and one adjacent." };
    const marks = {}; gs.forEach(g => { marks[g] = t[g] === s.right[g]; });
    const ok = gs.every(g => marks[g]);
    return { ok, marks, fix:ok ? null : LBL_FIX(t, s.right) + s.why() };
  }
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a side first." };
    const ok = s.sel === s.ans;
    return { ok, marks:null, fix:ok ? null : s.why() };
  }
  if(s.frac) return markFrac(s);
  if(s.dms) return markDms(s);
  if(s.t === "gaps"){
    if(s.gaps.some((g, j) => s.vals[j] == null || s.vals[j] === "")) return { invalid:"Choose a word for every gap." };
    const marks = s.gaps.map((g, j) => g.opts[+s.vals[j]] === g.ok), ok = marks.every(Boolean);
    return { ok, marks, fix:ok ? null : s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x)) return { nudge:"Right numbers, the wrong way round." };
    }
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(s.sum != null){ const tot = s.fields.reduce((t, f2) => t + (readNum(s.vals[f2.base]).x || 0), 0); if(Math.abs(tot - s.sum) > 1e-9 && !res.every(r => r.ok)) return { nudge:`Your shares add up to ${V(tot)}, not ${s.sum}: the shares must add up to the whole sample.` }; }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
