
/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked; an exact value when it is the same number (1/√2 and √2/2
   both), written simply; a set of angles when it is exactly the set
   (0° and 360° are both in 0° ≤ θ ≤ 360°). A nudge and an unreadable or
   unfinished answer are free: a decimal for an exact value, √12 or 2/4
   not simplified, the calculator in radians, an angle outside 0° to
   360°, an angle not rounded to the nearest degree. A slip that matches a
   known mistake (the sign, sin for cos, the other special angle, one
   angle of two, the wrong quadrants) says so.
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
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* ---------- an exact value from the cards ---------- */
const cardVal = (s, i) => { const c = CARDS[i]; if(!c) return null; return c.k === "0" ? { k:"0", sg:0 } : c.k === "und" ? { k:"und", sg:1 } : { k:c.k, sg:s.sign ? s.sg : 1 }; };
function markExc(s){
  if(s.sel == null) return { invalid:"Choose a card." };
  const c = CARDS[s.sel];
  if(s.sign && c.k !== "0" && c.k !== "und" && s.sg == null) return { invalid:"Choose the sign too: is it positive or negative?" };
  const v = cardVal(s, s.sel), ok = exSame(v, s.e);
  if(ok) return { ok:true, marks:{ ok:true } };
  const sl = (s.slips || []).find(o => exSame(o.e, v));
  return { ok:false, marks:{ ok:false }, fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* ---------- an exact value typed ---------- */
function markExs(s){
  const r = readExact(s.vals[0], s.vals[1], s.und), x = s.x, und = s.e && s.e.k === "und";
  if(r.err) return { invalid:r.err === "empty" ? "Type your answer first (or press undefined)." : EX_MSG[r.err] || EX_MSG.read };
  if(r.und) return und ? { ok:true, marks:{ ok:true } } : { ok:false, marks:{ ok:false }, fix:"It has a value: the point isn't on the y-axis, so nothing is divided by 0. " + s.why() };
  if(und){ return { ok:false, marks:{ ok:false }, fix:"At this angle the point is on the y-axis: across (cos) is 0, and tan = up ÷ across divides by 0. Press undefined. " + s.why() }; }
  if(r.dec){
    if(Math.abs(r.x - x) < .006) return { nudge:"That's the decimal from the calculator. Give the EXACT value: a fraction, and the √ key for a root (like √3 over 2)." };
    if(Math.abs(r.x + x) < .006) return { ok:false, marks:{ ok:false }, fix:"Check the sign. And give the exact value, not a decimal. " + s.why() };
    return { ok:false, marks:{ ok:false }, fix:s.why() };
  }
  if(Math.abs(r.x - x) < 1e-9){
    const I = r.info;
    if(I.terms > 1) return { nudge:"Right value: now write it as one number, worked out." };
    if(I.prod) return { nudge:"Right value: now multiply it out (√2 × √2 = 2)." };
    if(I.wholeRoot.length) return { nudge:`Right value: √${I.wholeRoot[0]} is a whole number, so write it without the root.` };
    if(I.unsimp.length){ const p = sqPart(I.unsimp[0]); return { nudge:`Right value: simplify √${I.unsimp[0]} = ${p.k}√${p.m} first.` }; }
    if(I.sameRoot) return { nudge:"Right value: the same root is on the top and the bottom, so it cancels. Simplify it." };
    if(I.fracSimp) return { nudge:`Right value: simplify the fraction (divide the top and the bottom by ${I.fracSimp}).` };
    return { ok:true, marks:{ ok:true } };
  }
  const sl = (s.slips || []).find(o => o.e && Math.abs(exVal(o.e) - r.x) < 1e-9);
  if(Math.abs(r.x + x) < 1e-9 && !sl) return { ok:false, marks:{ ok:false }, fix:"Check the sign. " + s.why() };
  return { ok:false, marks:{ ok:false }, fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* ---------- click every solution ---------- */
function markPts(s){
  const sel = new Set(s.sel);
  if(!sel.size) return { invalid:"Click the points on the circle where it is true (every one)." };
  const right = new Set(s.pts), miss = s.pts.filter(a => !sel.has(a)), extra = [...sel].filter(a => !right.has(a));
  const marks = {};
  sel.forEach(a => { marks[a] = right.has(a) ? "ok" : "bad"; });
  if(!miss.length && !extra.length) return { ok:true, marks:{ ok:true, pts:marks } };
  miss.forEach(a => { marks[a] = "miss"; });
  let msg = "";
  if(extra.length){ const a = extra[0], e = exact(s.f, a); msg = `${a}° isn't a solution: ${s.f} ${a}° = ${e ? exTxt(e) : V(rd(FN[s.f](a), 3))}. `; }
  else if(miss.length) msg = s.pts.length === 2 ? `That's one of them. One ratio, two angles: ${s.f} is ${s.k > 0 ? "positive" : s.k < 0 ? "negative" : "0"} at two points on the circle. ` : `There's more than one: look for every point. `;
  return { ok:false, marks:{ ok:false, pts:marks }, fix:msg + s.why() };
}
/* ---------- a list of angles typed ---------- */
function markAngs(s){
  const T = s.sols.map(x => s.dp === 0 ? Math.round(x) : Math.round(x * 1e6) / 1e6);
  if(s.noneOn){
    if(!T.length) return { ok:true, marks:[true] };
    return { ok:false, marks:[false], fix:`There are solutions. ${s.why()}` };
  }
  if(empty(s.vals[0])) return { invalid:"Type every angle, with commas between them (or press No solutions)." };
  const r = readAngles(s.vals[0]);
  if(r.err) return { invalid:"Type the angles as numbers with commas between them, like 30, 150." };
  const list = [...new Set(r.list)];
  const [lo, hi] = s.range;
  const out = list.find(v => v < lo - 1e-9 || v > hi + 1e-9);
  if(out != null){
    if(hi === 180) return { nudge:`An angle in a triangle is between 0° and 180°: ${V(out)}° can't be one.` };
    const m = ((out % 360) + 360) % 360;
    return { nudge:`Every angle must be from 0° to 360°: ${V(out)}° ends in the same place as ${V(rd(m, 2))}°.` };
  }
  if(s.rad != null && list.some(v => Math.abs(v - s.rad) < .02 || Math.abs(v - rd(s.rad, 1)) < .051)) return { nudge:RADMSG };
  if(s.dp === 0 && r.dpMax > 0){
    const rr = list.map(v => Math.round(v));
    if(rr.every(v => T.some(t => Math.abs(t - v) < 1e-9)) || list.some(v => !Number.isInteger(v) && T.some(t => Math.abs(Math.round(v) - t) < 1e-9))) return { nudge:"Give the angles to the nearest degree." };
  }
  if(!T.length) return { ok:false, marks:[false], fix:s.why() };
  const has = v => list.some(x => Math.abs(x - v) < 1e-6), inT = v => T.some(t => Math.abs(t - v) < 1e-6);
  const miss = T.filter(t => !has(t)), extra = list.filter(v => !inT(v));
  if(!miss.length && !extra.length) return { ok:true, marks:[true] };
  const same = L => L.length === list.length && L.every(v => has(v));
  const sl = s.slips.find(o => same(o.list.map(v => s.dp === 0 ? Math.round(v) : Math.round(v * 1e6) / 1e6)));
  if(sl) return { ok:false, marks:[false], fix:sl.msg + " " + s.why() };
  let msg = "";
  if(!extra.length && miss.length){
    if(miss.length === 1 && Math.abs(miss[0] - 360) < 1e-9 && has(0)) msg = "0° and 360° are the same point on the circle, but both are from 0° to 360°: include both. ";
    else if(miss.length === 1 && Math.abs(miss[0]) < 1e-9 && has(360)) msg = "0° and 360° are the same point on the circle, but both are from 0° to 360°: include both. ";
    else msg = `That's ${list.length === 1 ? "one of them" : "some of them"}: there ${miss.length === 1 ? "is one more" : "are more"}. `;
  } else if(extra.length) msg = `${V(extra[0])}° isn't one. `;
  return { ok:false, marks:[false], fix:msg + s.why() };
}
function markStep(it, s){
  if(s.t === "exc") return markExc(s);
  if(s.t === "exs") return markExs(s);
  if(s.t === "pts") return markPts(s);
  if(s.t === "angs") return markAngs(s);
  if(s.t === "fields"){
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok, msg = s.opts[s.sel].msg;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : (msg ? msg + " " : "") + s.why() };
}
