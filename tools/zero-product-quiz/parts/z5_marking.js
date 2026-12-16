
/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:NUM_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg, v:r.v };
  return { ok:false, v:r.v };
}
/* every answer of an equation, typed in one box */
const NONE_V = "__none__";
const r2 = v => Math.round(v * 100) / 100;
const sameNums = (A, B, eq) => A.length === B.length && A.every(a => B.some(b => eq(a, b))) && B.every(b => A.some(a => eq(a, b)));
function markSet(f, raw){
  if(empty(raw)) return { invalid:SET_MSG.empty };
  const r = raw === NONE_V ? { vals:[], none:true } : readSet(raw);
  if(r.err) return { invalid:SET_MSG[r.err] || SET_MSG.read };
  const A = f.ans, T = r.vals;
  if(r.all) return { ok:false, why:A.length ? `Not every number works: try one, like ${LV("x")} = 0, in the equation.` : "" };
  if(!A.length) return r.none ? { ok:true } : { ok:false, why:f.noneMsg || "There is no answer." };
  if(r.none) return { ok:false, why:`There ${A.length === 1 ? "is an answer" : "are answers"}: put one into the equation to see.` };
  const close = (t, a, d) => Math.abs(t - a) < d;
  /* the form: exact, or 2 decimal places (free nudges) */
  if(f.mode === "exact" && r.dec && !A.every(a => Math.abs(a - Math.round(a)) < 1e-9) && sameNums(T, A, (t, a) => close(t, a, .051)))
    return { nudge:`Those are decimals. Give the exact answers: a fraction like 3/2, or a surd like 2 ± ${RAD("7")} (use the keys).` };
  if(f.mode === "dec2"){
    if(!r.dec && r.rad && sameNums(T, A, (t, a) => close(t, a, 1e-6))) return { nudge:"Those are exact. Now give each answer as a decimal, to 2 decimal places." };
    if(r.dec && r.dp !== 2 && !sameNums(T, A, (t, a) => Math.abs(t - r2(a)) < 1e-6) && sameNums(T, A, (t, a) => close(t, a, .051))) return { nudge:"Round each answer to 2 decimal places, like 2.65." };
  }
  const eq = f.mode === "est" ? (t, a) => Math.abs(t - a) <= (f.tol || .2) + 1e-9 : f.mode === "dec2" ? (t, a) => Math.abs(t - r2(a)) < 1e-6 || (Math.abs(a - Math.round(a)) < 1e-9 && Math.abs(t - a) < 1e-9) : (t, a) => Math.abs(t - a) < 1e-6;
  const got = A.map(a => T.some(t => eq(t, a))), extra = T.filter(t => !A.some(a => eq(t, a)));
  if(got.every(Boolean) && !extra.length) return { ok:true };
  const sl = (f.slips || []).find(s => sameNums(T, s.vals, (a, b) => Math.abs(a - b) < 1e-6));
  if(sl) return { ok:false, why:sl.msg };
  if(f.mode === "dec2" && sameNums(T, A, (t, a) => close(t, a, .0101))) return { ok:false, why:`Round, don't cut off: ${A.map(a => fix2(a)).join(" and ")}.` };
  if(!extra.length && got.some(Boolean)) return { ok:false, why:f.oneMsg || "One of the answers is missing." };
  if(got.every(Boolean) && extra.length) return { ok:false, why:A.length === 1 && extra.length === 1 && eq(-extra[0], A[0]) ? f.extraMsg : `One of those doesn't work: put it into the equation.` };
  if(f.negCube && T.length === 1 && eq(-T[0], A[0])) return { ok:false, why:"The cube is negative, so the answer is negative: a negative number cubed is negative." };
  return { ok:false };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "set") return markSet(f, raw);
  if(f.t === "pr") return markPr(f, s);
  if(f.t === "fx") return markFx(f, raw);
  if(f.t === "eqf") return markEqf(f, raw);
  if(f.t === "abc") return markAbc(f, s);
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* two numbers, in either order */
function markPr(f, s){
  const raw = [s.vals[f.base], s.vals[f.base + 1]];
  if(raw.some(empty)) return { invalid:"Type both numbers." };
  const r = raw.map(readNum);
  const bad = r.find(x => x.err); if(bad) return { invalid:NUM_MSG[bad.err] || NUM_MSG.read };
  const [u, v] = r.map(x => qv(x.v)), [a, b] = f.ans;
  if((Math.abs(u - a) < 1e-9 && Math.abs(v - b) < 1e-9) || (Math.abs(u - b) < 1e-9 && Math.abs(v - a) < 1e-9)) return { ok:true };
  const pr = u * v, sm = u + v;
  if(Math.abs(pr - f.c) < 1e-9) return { ok:false, why:`Those multiply to ${mN(f.c)}, but they add to ${mN(sm)}, not ${mN(f.b)}.` };
  if(Math.abs(sm - f.b) < 1e-9) return { ok:false, why:`Those add to ${mN(f.b)}, but they multiply to ${mN(pr)}, not ${mN(f.c)}.` };
  if(Math.abs(pr + f.c) < 1e-9 || Math.abs(sm + f.b) < 1e-9) return { ok:false, why:"Check the signs: two negatives multiply to a positive." };
  return { ok:false, why:`${pN(u)} × ${pN(v)} = ${mN(pr)} and ${pN(u)} + ${pN(v)} = ${mN(sm)}.` };
}
/* a polynomial as maths, from its coefficients [c0, c1, c2] */
function arrH(c){
  const P = { a:c[2] || 0, b:c[1] || 0, c:c[0] || 0 };
  if([P.a, P.b, P.c].every(Number.isInteger) && c.length <= 3) return polyH(P);
  return c.map((v, i) => [v, i]).filter(([v]) => v).reverse().map(([v, i], j) => (j ? (v < 0 ? " − " : " + ") : (v < 0 ? "−" : "")) + (i && Math.abs(v) === 1 ? "" : String(Math.round(Math.abs(v) * 1000) / 1000)) + (i ? LV(VX) + (i > 1 ? `<sup>${i}</sup>` : "") : "")).join("") || "0";
}
const sameC = (A, B) => { const n = Math.max(A.length, B.length); for(let i = 0; i < n; i++) if(Math.abs((A[i] || 0) - (B[i] || 0)) > 1e-9) return false; return true; };
/* a factorised expression: equal to the target AND a product of brackets */
function markFx(f, raw){
  if(empty(raw)) return { invalid:POLY_MSG.empty };
  const r = readPoly(raw);
  if(r.err) return { invalid:POLY_MSG[r.err] || POLY_MSG.read };
  if(sameC(r.c, f.poly)){
    if(!r.fact) return { nudge:/\(/.test(raw) ? "That's equal, but not fully factorised: a bracket can still be factorised." : "That's equal, but it isn't factorised: write it as a product of brackets." };
    if(r.frac) return { nudge:"That's equal, but write the brackets with whole numbers." };
    if(!r.fully) return { nudge:"That's equal, but not fully factorised: a bracket still has a common factor. Take it out in front." };
    return { ok:true };
  }
  const neg = sameC(r.c.map(x => -x), f.poly);
  if(neg) return { ok:false, why:"That's the negative of it: check the signs." };
  if(r.c.length === 3 && Math.abs(r.c[2] - f.poly[2]) < 1e-9 && Math.abs(r.c[0] - f.poly[0]) < 1e-9) return { ok:false, why:`Expand yours: ${M(arrH(r.c))}. The ${LV(VX)}<sup>2</sup> and the number are right, but the middle should be ${M(arrH([0, f.poly[1]]))}: check the signs.` };
  return { ok:false, why:`Expand yours: ${M(arrH(r.c))}. It should come to ${M(arrH(f.poly))}.` };
}
/* an equation with given answers: L = R with L − R a (non-zero) multiple of the target */
function markEqf(f, raw){
  if(empty(raw)) return { invalid:"Type an equation, like (x − 3)(x + 5) = 0." };
  if(/\bor\b|,/.test(raw)) return { invalid:"Write one equation, like (x − 3)(x + 5) = 0, not the answers." };
  const parts = String(raw).split("=");
  if(parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return { invalid:"Write it as an equation, with one = sign: like (x − 3)(x + 5) = 0." };
  const L = readPoly(parts[0]), R = readPoly(parts[1]);
  const e = L.err || R.err; if(e) return { invalid:POLY_MSG[e] || POLY_MSG.read };
  const n = Math.max(L.c.length, R.c.length), P = [];
  for(let i = 0; i < n; i++) P[i] = (L.c[i] || 0) - (R.c[i] || 0);
  while(P.length > 1 && Math.abs(P[P.length - 1]) < 1e-12) P.pop();
  if(P.length !== 3) return { ok:false, why:P.length > 3 ? "That has more answers than asked for: a quadratic has an x² and nothing higher." : "That isn't a quadratic: it needs an x² term." };
  const k = P[2] / f.poly[2];
  if(sameC(P, f.poly.map(x => x * k))) return { ok:true };
  const roots = f.roots || [];
  const val = x => P[0] + P[1] * x + P[2] * x * x;
  const bad = roots.filter(x => Math.abs(val(x)) > 1e-9);
  if(bad.length && roots.every(x => Math.abs(val(-x)) < 1e-9)) return { ok:false, why:`Check the signs: ${LV(VX)} = ${mN(bad[0])} makes ${fH({ a:1, b:-bad[0] })} = 0, not ${fH({ a:1, b:bad[0] })}.` };
  return { ok:false, why:bad.length ? `Put ${LV(VX)} = ${mN(Math.round(bad[0] * 1000) / 1000)} into yours: it doesn't make the equation true.` : "That has another answer as well: check it is a quadratic with exactly these answers." };
}
/* a, b and c (or all three with the other sign) */
function markAbc(f, s){
  const raw = [0, 1, 2].map(j => s.vals[f.base + j]);
  if(raw.some(empty)) return { invalid:"Type all three numbers." };
  const r = raw.map(readNum); const bad = r.find(x => x.err); if(bad) return { invalid:NUM_MSG[bad.err] || NUM_MSG.read };
  const v = r.map(x => qv(x.v)), A = f.ans;
  if(v.every((x, j) => Math.abs(x - A[j]) < 1e-9) || v.every((x, j) => Math.abs(x + A[j]) < 1e-9)) return { ok:true };
  const wrong = v.map((x, j) => Math.abs(x - A[j]) > 1e-9);
  if(wrong.filter(Boolean).length === 1 && Math.abs(v[wrong.indexOf(true)] + A[wrong.indexOf(true)]) < 1e-9) return { ok:false, why:`Check the sign of ${LV("abc"[wrong.indexOf(true)])}: a term that moves across the = changes its sign.` };
  return { ok:false };
}
