
/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked, or (a reading from a graph) within the grid's small
   step. A nudge and an unreadable or unfinished answer are free; a slip
   that matches a known mistake says so. A line of best fit is marked
   generously: it has to go the right way at about the right slope, and
   either fit almost as well as the best line or be balanced above and
   below and pass through the middle of the points.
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
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a line of best fit by eye: its verdict and what to fix */
function lineVerdict(f, Lc){
  const P = f.out >= 0 ? f.P.filter((p, i) => i !== f.out) : f.P, F = fitOf(P), n = P.length;
  const ys = P.map(p => p[1]), yr = (Math.max(...ys) - Math.min(...ys)) || 1;
  const sse = L => P.reduce((s, [x, y]) => s + Math.pow(y - yOn(L, x), 2), 0);
  const ratio = sse(Lc) / Math.max(sse(F), 1e-9), ab = aboveBelow(P, Lc);
  const str = strengthOf(F.r), win = { strong:[.7, 1.4], moderate:[.55, 1.75], weak:[.3, 2.6], none:[-1e9, 1e9] }[str];
  const rho = Math.abs(F.m) > 1e-12 ? Lc.m / F.m : 1;
  const sameWay = str === "none" || Math.sign(Lc.m) === Math.sign(F.m) && Math.abs(Lc.m) > 1e-12;
  const slopeOk = sameWay && rho >= win[0] && rho <= win[1];
  const bal = Math.abs(ab.a - ab.b) <= Math.max(2, Math.round(n * .25));
  const mid = Math.abs(yOn(Lc, F.mx) - F.my) <= yr * .12;
  const ok = slopeOk && (ratio <= 1.3 || (bal && mid));
  const c = f.c || { xs:"the across variable", ys:"the up variable" };
  let why = "";
  if(!ok){
    if(!sameWay) why = `Your line goes the wrong way: as the ${c.xs} increases, the points go ${F.m > 0 ? "up" : "down"}.`;
    else if(rho > win[1]) why = "Your line is too steep: compare it with how the points rise or fall from left to right.";
    else if(rho < win[0]) why = "Your line is too flat: tilt it to follow the trend of the points.";
    else if(!bal) why = `${ab.a} ${ab.a === 1 ? "point is" : "points are"} above your line and ${ab.b} below: move it ${ab.a > ab.b ? "up" : "down"} so they balance.`;
    else why = "Your line should pass through the middle of the points.";
  }
  return { ok, why, ab, ratio, rho, bal, mid };
}
function markStep(it, s){
  const f = s.fields && s.fields[0];
  if(s.t === "plot"){
    const need = f.P.length - f.given.length;
    if(s.vals.length < need) return { invalid:s.vals.length ? `Plot all ${need} pairs first: you have plotted ${s.vals.length}.` : "Click the grid to plot the pairs first." };
    const G = PX.geom({ fr:f.fr, mx:f.mx, my:f.my, fine:true, xn:f.xn, yn:f.yn });
    const same = (p, q) => Math.abs(p[0] - q[0]) <= G.mx * .4 && Math.abs(p[1] - q[1]) <= G.my * .4;
    const want = f.P.filter((p, i) => !f.given.includes(i));
    const marks = s.vals.map(p => want.some(q => same(p, q)));
    const ok = marks.every(Boolean) && want.every(q => s.vals.some(p => same(p, q)));
    if(ok) return { ok:true, marks };
    const bad = s.vals.filter((p, i) => !marks[i]), miss = want.filter(q => !s.vals.some(p => same(p, q)));
    let why = `${marks.filter(Boolean).length} of ${need} are in the right place. `;
    if(bad.some(p => miss.some(q => same([p[1], p[0]], q)))) why = "One pair is the wrong way round: the first number goes across, the second goes up. ";
    else if(bad.some(p => miss.some(q => Math.abs(p[0] - q[0]) <= G.mx * .4))) why = "Check how far up each dot goes. ";
    else if(bad.some(p => miss.some(q => Math.abs(p[1] - q[1]) <= G.my * .4))) why = "Check how far across each dot is. ";
    return { ok:false, marks, fix:why + s.why() };
  }
  if(s.t === "line"){
    if(!s.moved.some(Boolean)) return { invalid:"Drag the handles (or the line) first." };
    const Lc = lineThrough([f.xa, s.vals[0]], [f.xb, s.vals[1]]), v = lineVerdict(f, Lc);
    s.verdict = v;
    return { ok:v.ok, marks:[v.ok], fix:v.ok ? null : `${v.why} ${s.why()}` };
  }
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a point first." };
    const ok = s.sel === f.ans;
    return { ok, marks:[ok], fix:ok ? null : `That point follows the pattern well enough. ${s.why()}` };
  }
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
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
