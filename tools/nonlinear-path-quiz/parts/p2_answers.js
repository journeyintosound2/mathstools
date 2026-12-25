/* =====================================================================
   FIVE MORE KINDS OF ANSWER
     sketch  a parabola to sketch: the student places its points, and the
             curve goes through whatever has been placed, right or wrong
     circle  a circle to put in place: drag its centre, then its edge
     power   y = k(x − b)ⁿ + c from three points and its two ends
     eqn     the equation of any curve, in any form
     mt      a line and a curve: how many times they meet is marked first,
             and only then is the algebra asked for
   (The moving grid is the functions family's; the form, a choice and its
   reason, is the non-linear family's. build.py reads both.)
   ===================================================================== */

/* ---------- a parabola to sketch ---------- */
/* a curve through these points, sorted by x, that a hand could draw: each slope comes from the parabola through three points in a row, so a set that does fit a parabola gives exactly that parabola. V: the vertex; if it is the highest or lowest of its neighbours, the curve is level there */
function handF(P0, V){
  const P = []; P0.slice().sort((a, b) => a[0] - b[0]).forEach(p => { if(!P.length || Math.abs(P[P.length - 1][0] - p[0]) > 1e-9) P.push(p); });
  if(V && P.length === 2){ const o = P.find(p => !eqPt(p, V)); if(o){ P.push([2 * V[0] - o[0], o[1]]); P.sort((a, b) => a[0] - b[0]); } }
  if(P.length < 2) return null; if(P.length === 2){ const m = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]); return x => P[0][1] + m * (x - P[0][0]); }
  const n = P.length, s = i => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]), a = i => (s(i + 1) - s(i)) / (P[i + 2][0] - P[i][0]), M = P.map((p, i) => i === 0 ? s(0) - a(0) * (P[1][0] - P[0][0]) : i === n - 1 ? s(n - 2) + a(n - 3) * (P[n - 1][0] - P[n - 2][0]) : s(i - 1) + a(i - 1) * (P[i][0] - P[i - 1][0])), A = [a(0), a(n - 3)];
  if(V){ const j = P.findIndex(p => eqPt(p, V)); if(j === 0 || j === n - 1 || s(j - 1) * s(j) <= 0) M[j] = 0; if(j === 0) A[0] = s(0) / (P[1][0] - P[0][0]); if(j === n - 1) A[1] = -s(n - 2) / (P[n - 1][0] - P[n - 2][0]); }
  return x => {
    if(x <= P[0][0]){ const d = x - P[0][0]; return P[0][1] + M[0] * d + A[0] * d * d; } if(x >= P[n - 1][0]){ const d = x - P[n - 1][0]; return P[n - 1][1] + M[n - 1] * d + A[1] * d * d; }
    let i = 0; while(x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * M[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * M[i + 1];
  };
}
/* x-intercepts that are put to the nearest half: the parabola through the vertex and the points, if it misses no point by more than that */
function nearParab(P, V){
  if(!V) return null; const Q = P.filter(p => Math.abs(p[0] - V[0]) > 1e-9); if(!Q.length) return null; let u = 0, w = 0; Q.forEach(p => { const d = (p[0] - V[0]) ** 2; u += d * (p[1] - V[1]); w += d * d; }); const a = u / w; if(Math.abs(a) < 1e-9) return null;
  const f = x => V[1] + a * (x - V[0]) ** 2; return P.every(p => { if(Math.abs(f(p[0]) - p[1]) < 1e-6) return true; if(p[1] !== 0) return false; const z = -V[1] / a; if(z < 0) return false; const r = Math.sqrt(z); return Math.min(Math.abs(V[0] - r - p[0]), Math.abs(V[0] + r - p[0])) <= .26; }) ? f : null;
}
const SKC = { y:PLN.blue, z:"#c2410c", m:"#0e7490", v:PLN.purple }, SKN = { y:`${Y_}‑intercept`, z:`${X_}‑intercepts`, m:"Matching point", v:"Vertex" };
/* B the parabola (from PB) · spec: ask "how many x-intercepts?" too (cnt) · form how the equation is written · snap */
const skWant = (st, B, cnt) => { const n = cnt ? st.n : B.n; return n == null ? ["y"] : n === 2 ? ["y", "z", "v"] : ["y", "m", "v"]; };
const skHas = (st, k) => k === "z" ? st.z.length === 2 : st[k] != null;
const skPts = (st, W) => [].concat(W.includes("y") && st.y != null ? [[0, st.y]] : [], W.includes("z") ? st.z.map(x => [x, 0]) : [], W.includes("m") && st.m ? [st.m] : [], W.includes("v") && st.v ? [st.v] : []);
const skClash = P => P.some((p, i) => P.some((q, j) => j > i && Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) > 1e-9));
function SKETCHQ(o, B, spec){
  spec = spec || {}; const cnt = !!spec.cnt, win = winPB(B), d = spec.snap || 1, W = st => skWant(st, B, cnt), full = st => (!cnt || st.n != null) && W(st).every(k => skHas(st, k)), sx = x => snapQ(x, d, win[0], win[1]), sy = y => snapQ(y, d, win[2], win[3]);
  const nextOf = st => W(st).find(k => !skHas(st, k)) || st.cur, put = (st, k, x, y) => { if(k === "y") st.y = sy(y); else if(k === "z"){ const v = sx(x), i = st.z.findIndex(u => same1(u, v)); if(i >= 0) return st; if(st.z.length < 2) st.z.push(v); else st.z[Math.abs(st.z[0] - v) < Math.abs(st.z[1] - v) ? 0 : 1] = v; } else st[k] = [sx(x), sy(y)]; return st; };
  const ans = { y:B.c, z:B.n === 2 ? B.z.slice() : [], m:[2 * B.h, B.c], v:[B.h, B.k], n:B.n, cur:"" }, hsZ = i => ({ name:`x-intercept ${i + 1}`, dir:"x", c:SKC.z, step:[d, d], show:st => W(st).includes("z") && st.z.length > i, at:st => [st.z[i] || 0, 0], put:(st, x) => { const v = sx(x); if(!st.z.some((u, j) => j !== i && same1(u, v))) st.z[i] = v; return st; } });
  const draw = (st, g, how) => {
    const w = how === "ans" ? skWant(ans, B, false) : W(st), P = skPts(st, w), V = w.includes("v") ? st.v : null, col = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : "#0f766e"; let h = "";
    if(how === "ans") h += curveSv(g, win, { K:B.K, c:FCOL.ok, dash:"8 6" });
    else if(full(st) && !skClash(P)){ const f = nearParab(P, V) || handF(P, V); if(f) fnRuns({ fn:f }, win).forEach(R => { h += `<polyline points="${xyP(g, R)}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`; }); }
    if(how) P.forEach(p => { h += how === "ans" ? `<circle cx="${f1q(g.X(p[0]))}" cy="${f1q(g.Y(p[1]))}" r="7" fill="none" stroke="${FCOL.ok}" stroke-width="2.4"/>` : endQ(g.X(p[0]), g.Y(p[1]), "c", col, 5); });
    return h;
  };
  const tell = st => { if(cnt && st.n == null) return `First, how many times does it meet the ${xAx}?`; const k = nextOf(st), P = skPts(st, W(st)); if(!full(st)) return { y:`Click where it crosses the ${yAx}.`, z:st.z.length ? `Click the other place it crosses the ${xAx}.` : `Click the two places where it crosses the ${xAx}.`, m:`Click the point that is level with the ${Y_}‑intercept, on the other side.`, v:"Click the vertex." }[k]; return skClash(P) ? "Two of your points are one above the other. Can a parabola go through both?" : "That is the curve through your points. Drag a point to change it."; };
  const it = PADQ(o, { sk:true, B, plane:PLQ(win, { sq:Math.min(34, 360 / (win[1] - win[0]), 340 / (win[3] - win[2])), aria:"A grid to sketch on. Choose a point with the buttons, then click where it goes. Points that are placed can be dragged, or moved with the arrow keys." }), st:{ y:null, z:[], m:null, v:null, n:cnt ? null : B.n, cur:"y" }, ans,
    hs:[{ name:"The y-intercept", dir:"y", c:SKC.y, step:[d, d], show:st => st.y != null, at:st => [0, st.y || 0], put:(st, x, y) => { st.y = sy(y); return st; } }, hsZ(0), hsZ(1),
      { name:"The matching point", dir:"xy", c:SKC.m, step:[d, d], show:st => W(st).includes("m") && !!st.m, at:st => st.m || [0, 0], put:(st, x, y) => { st.m = [sx(x), sy(y)]; return st; } }, { name:"The vertex", dir:"xy", c:SKC.v, step:[d, d], show:st => W(st).includes("v") && !!st.v, at:st => st.v || [0, 0], put:(st, x, y) => { st.v = [sx(x), sy(y)]; return st; } }],
    pend:st => !(cnt && st.n == null) && !skHas(st, W(st).includes(st.cur) ? st.cur : nextOf(st)),
    draw, tap:(st, x, y) => { if(cnt && st.n == null) return null; const k = W(st).includes(st.cur) ? st.cur : nextOf(st); put(st, k, x, y); st.cur = skHas(st, k) ? nextOf(st) : k; return st; },
    btns:(st, s) => { if(isDone(s)) return []; const R = []; if(cnt) R.push({ lab:`Meets the ${xAx}`, k:"n", opts:[[0, "Never"], [1, "Once"], [2, "Twice"]].map(z => [String(z[0]), z[1]]) }); R.push({ hold:cnt && st.n == null, lab:"Place", k:"cur", cls:k => ` sk-${k}${skHas(st, k) ? " got" : ""}`, opts:W(st).map(k => [k, SKN[k]]) }); return R; },
    set:(st, k, v, kb) => { if(k === "n"){ st.n = v; st.cur = nextOf(Object.assign({}, st)); if(!W(st).includes(st.cur)) st.cur = W(st)[0]; return st; } st.cur = v; if(kb && !skHas(st, v)){ if(v === "z") while(st.z.length < 2) put(st, "z", st.z.length ? st.z[0] + d * 2 : d, 0); else put(st, v, v === "m" ? 2 * d : v === "v" ? d : 0, d); } return st; },
    need:st => cnt && st.n == null ? `First choose how many times it meets the ${xAx}.` : (k => k ? `Place the ${plainT(SKN[k]).toLowerCase()} first.` : "")(W(st).find(k => !skHas(st, k))),
    tell, chk:st => skMark(st, B, cnt, W(st), spec) });
  /* the buttons keep words, the state keeps numbers */
  const s = it.steps[0], set0 = s.set; s.set = (st, k, v, kb) => set0(st, k, k === "n" ? +v : v, kb); s.plane.snap = [d, d]; return it;
}
/* what is right, and what to look at */
function skMark(st, B, cnt, W, spec){
  const near = spec && spec.near, okZ = st.z.length === 2 && B.n === 2 && (z => Math.abs(z[0] - B.z[0]) <= (near || 1e-6) && Math.abs(z[1] - B.z[1]) <= (near || 1e-6))(st.z.slice().sort((a, b) => a - b)), bad = [], good = [];
  if(cnt && st.n !== B.n) return `It doesn’t meet the ${xAx} ${NTI[st.n]}: ${rootsSay(B).replace(/^It /, "it ")}.`;
  const T = (ok, w, m) => ok ? good.push(w) : bad.push(m);
  T(same1(st.y, B.c), `${Y_}‑intercept`, `The ${yAx} is where ${EQ0(`${X_} = 0`)}, so put 0 into the equation: ${EQ0(`${Y_} = ${vs(B.c)}`)}.`);
  if(W.includes("z")) T(okZ, `${X_}‑intercepts`, B.zr && st.z.every(z => B.z.some(u => same1(u, -z))) && !st.z.every(z => B.z.some(u => same1(u, z))) ? `The signs of the ${X_}‑intercepts are the other way round: a bracket is 0 at the number that makes it 0.` : `The ${X_}‑intercepts are where ${EQ0(`${Y_} = 0`)}: ${rootsSay(B).replace(/^It crosses the .*? at /, "")}.`);
  const vx = same1(st.v[0], B.h), vy = same1(st.v[1], B.k), zz = W.includes("z") && okZ;
  if(W.includes("m")) T(eqPt(st.m, [2 * B.h, B.c]), "matching point", same1(st.m[1], B.c) ? `The matching point is as far from the axis as the ${Y_}‑intercept is, on the other side.` : `The matching point is level with the ${Y_}‑intercept, so its height is ${vs(B.c)}.`);
  T(vx && vy, "vertex", vx ? `The vertex is the right distance across. For its height, put ${axE(B.h)} into the equation: ${EQ0(vs(B.k))}.` : zz ? `The vertex is halfway between the ${X_}‑intercepts, at ${axE(B.h)}.` : `The vertex is on the axis of symmetry, ${axE(B.h)}.`);
  return bad.length ? `${good.length ? `The ${listAnd(good)} ${good.length > 1 || /intercepts$/.test(plainT(good[0])) ? "are" : "is"} right. ` : ""}${bad[0]}` : true;
}

/* ---------- a circle to put in place ---------- */
function CIRCQ(o, C, spec){
  spec = spec || {}; const win = spec.win || W8, R0 = Object.assign({ side:1 }, spec.start || { a:0, b:0, r:2 }), T = { a:C.a, b:C.b, r:r6(Math.sqrt(C.r2)), side:1 }, lim = v => Math.min(v, 8);
  return PADQ(o, { plane:PLQ(win, SQ8({ aria:"A grid with a circle on it. Drag its centre, or the point on its edge. Or choose one with the Tab key and move it with the arrow keys." })), lay:spec.lay || [], st:Object.assign({}, R0), ans:T,
    hs:[{ name:"The centre of the circle", c:FCOL.in, dir:"xy", at:s => [s.a, s.b], put:(s, x, y) => { s.a = snapQ(x, 1, win[0], win[1]); s.b = snapQ(y, 1, win[2], win[3]); return s; } },
      { name:"The edge of the circle", c:FCOL.g, dir:"x", at:s => [s.a + s.r * s.side >= win[0] && s.a + s.r * s.side <= win[1] ? s.a + s.r * s.side : s.a - s.r * s.side, s.b], put:(s, x) => { const v = Math.abs(x - s.a); s.r = Math.max(1, Math.min(lim(win[1] - win[0]), Math.round(v))); s.side = x < s.a ? -1 : 1; return s; }, say:s => `radius ${vs(s.r)}` }],
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, e = s.a + s.r * (s.side || 1), x = e >= win[0] && e <= win[1] ? e : s.a - s.r * (s.side || 1), q = `<clipPath id="cpq${how || "n"}"><rect x="${f1q(g.X(win[0]))}" y="${f1q(g.Y(win[3]))}" width="${f1q(g.w)}" height="${f1q(g.h)}"/></clipPath>`; return `${q}<g clip-path="url(#cpq${how || "n"})"><circle cx="${f1q(g.X(s.a))}" cy="${f1q(g.Y(s.b))}" r="${f1q(s.r * g.s)}" fill="${c}" fill-opacity="${how === "ans" ? 0 : .08}" stroke="${c}" stroke-width="3.2"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/></g>${how === "ans" ? "" : `<path d="M${f1q(g.X(s.a))} ${f1q(g.Y(s.b))}H${f1q(g.X(x))}" stroke="${how ? c : FCOL.g}" stroke-width="2.2" stroke-dasharray="5 4"/>`}${how ? endQ(g.X(s.a), g.Y(s.b), "c", c, 4.4) : ""}`; },
    tell:s => `Centre ${PT0(s.a, s.b)}, radius ${EQ0(vs(s.r))}.`,
    chk:s => { const c = same1(s.a, C.a) && same1(s.b, C.b), r = same1(s.r, T.r); if(c && r) return true; if(!c && same1(s.a, -C.a) && same1(s.b, -C.b)) return `${r ? "The radius is right. " : ""}The signs of the centre are the other way round: ${EQ0(cvBr(C, "x"))} is 0 at ${axE(C.a)}.`; if(c) return `The centre is right. ${same1(s.r, C.r2) ? `${EQ0(vs(C.r2))} is the radius squared.` : `The radius is the square root of ${EQ0(vs(C.r2))}.`}`; return `${r ? "The radius is right. " : ""}The centre is where both brackets are 0.`; } });
}
/* (x − 3)², on its own */
const cvBr = (C, w) => { const v = w === "x" ? C.a : C.b, L = w === "x" ? X_ : Y_; return v ? `(${L} ${v < 0 ? "+" : MINUS} ${vs(Math.abs(v))})<sup>2</sup>` : `${L}<sup>2</sup>`; };

/* ---------- a power, from three points and its two ends ---------- */
/* K a POW · spec.mid: the middle point moves too. The points are at 1 to the left and 1 to the right of the middle one */
function POWQ(o, K, spec){
  spec = spec || {}; const T = { m:[K.b, K.c], l:valK(K, K.b - 1), r:valK(K, K.b + 1), L:K.k * (K.n % 2 ? -1 : 1) > 0 ? "u" : "d", R:K.k > 0 ? "u" : "d" }, ys = [T.l, T.r, K.c, 0], win = spec.win || (w => { while(w[3] - w[2] < 10) (w[3] <= -w[2] ? w[3]++ : w[2]--); return w; })([Math.min(-5, K.b - 3), Math.max(5, K.b + 3), Math.min(-4, ...ys) - 1, Math.max(4, ...ys) + 1]), d = spec.snap || 1;
  const sy = y => snapQ(y, d, win[2], win[3]), f = s => x => { const u = x - s.m[0], a = Math.abs(u), p = Math.pow(a, K.n), e = u < 0 ? s.l : s.r, dr = u < 0 ? s.L : s.R, D = e - s.m[1]; if(a <= 1) return s.m[1] + D * p; if(!dr) return NaN; return e + (dr === "u" ? 1 : -1) * Math.max(.5, Math.abs(D)) * (p - 1); };
  return PADQ(o, { plane:PLQ(win, { sq:Math.min(32, 330 / (win[1] - win[0]), 350 / (win[3] - win[2])), aria:"A grid with three points on it. Drag them, or choose one with the Tab key and move it with the arrow keys. Then choose which way each end goes." }), lay:spec.lay || [], st:{ m:spec.mid ? [0, 0] : [K.b, K.c], l:spec.mid ? 0 : K.c, r:spec.mid ? 0 : K.c, L:null, R:null }, ans:T,
    hs:[{ name:"The point 1 to the left", c:FCOL.out, dir:"y", step:[d, d], at:s => [s.m[0] - 1, s.l], put:(s, x, y) => { s.l = sy(y); return s; } }, { name:"The point 1 to the right", c:FCOL.g, dir:"y", step:[d, d], at:s => [s.m[0] + 1, s.r], put:(s, x, y) => { s.r = sy(y); return s; } }].concat(spec.mid ? [{ name:"The middle point", c:FCOL.in, dir:"xy", step:[1, d], at:s => s.m, put:(s, x, y) => { const q = [snapQ(x, 1, win[0] + 1, win[1] - 1), sy(y)], v = q[1] - s.m[1]; s.m = q; s.l = r6(clamp(s.l + v, win[2], win[3])); s.r = r6(clamp(s.r + v, win[2], win[3])); return s; } }] : []),
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f, F0 = f(s); return fnRuns({ fn:F0, from:Math.max(win[0], s.L ? -99 : s.m[0] - 1), to:Math.min(win[1], s.R ? 99 : s.m[0] + 1) }, win).map(P => `<polyline points="${xyP(g, P)}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>`).join("") + (how === "ans" ? "" : [[s.m[0] - 1, s.l], [s.m[0] + 1, s.r], s.m].map(p => how || !spec.mid && p === s.m ? endQ(g.X(p[0]), g.Y(p[1]), "c", how ? c : FCOL.in, 5) : "").join("")); },
    btns:(s, z) => [{ lab:"Far to the left, it goes", k:"L", opts:[["u", "Up"], ["d", "Down"]] }, { lab:"Far to the right, it goes", k:"R", opts:[["u", "Up"], ["d", "Down"]] }],
    need:s => s.L && s.R ? "" : "Choose which way each end goes first.",
    tell:s => `${spec.mid ? `The middle point is ${PTH(s.m)}. ` : ""}Your other two are ${PT0(s.m[0] - 1, s.l)} and ${PT0(s.m[0] + 1, s.r)}.`,
    chk:s => { if(!eqPt(s.m, T.m)) return `The middle point is where ${K.b ? `the bracket is 0, at ${axE(K.b)}` : axE(0)}: ${PTH(T.m)}.`; const bl = !same1(s.l, T.l), br = !same1(s.r, T.r); if(br) return `At ${axE(K.b + 1)}, ${powAt(K, K.b + 1)}.`; if(bl) return `${same1(s.l, T.r) && K.n % 2 ? `${NW(`(${MINUS}1)<sup>${K.n}</sup> = ${MINUS}1`)}, because ${K.n} is odd. ` : same1(s.l, 2 * K.c - T.r) && K.n % 2 === 0 ? `${NW(`(${MINUS}1)<sup>${K.n}</sup> = 1`)}, because ${K.n} is even. ` : ""}At ${axE(K.b - 1)}, ${powAt(K, K.b - 1)}.`; if(s.L !== T.L || s.R !== T.R) return `The three points are right. Keep going the same way: ${K.n % 2 ? "an odd power goes opposite ways at its two ends" : "an even power goes the same way at both ends"}.`; return true; } });
}
/* y = 2 × (−1)³ + 1 = −1 */
const powAt = (K, x) => { const u = x - K.b, k = K.k === 1 ? "" : K.k === -1 ? MINUS : `${ratH(toR(K.k))} × `; return NW(`${Y_} = ${k}${u < 0 ? `(${vs(u)})` : vs(u)}<sup>${K.n}</sup>${K.c ? ` ${K.c < 0 ? MINUS : "+"} ${vs(Math.abs(K.c))}` : ""} = ${vs(valK(K, x))}`); };

/* ---------- the equation of a curve, in any form ---------- */
const sameCv = (A, B) => { const t = K => K.t === "cir" ? "c" : K.t === "lin" && K.L.k ? "u" : "f"; if(t(A) !== t(B)) return false; if(A.t === "cir") return same1(A.a, B.a) && same1(A.b, B.b) && same1(A.r2, B.r2); if(t(A) === "u") return same1(A.L.k.v, B.L.k.v); return [-3.3, -2, -1.1, -.4, .3, .9, 1.7, 2.6, 4.1].every(x => { const a = valK(A, x), b = valK(B, x); return !isFinite(a) && !isFinite(b) || Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(a)); }); };
/* K the curve · slips [[curve, message]] · like an example of the form to type */
const CURVEQ = (o, K, spec) => itemOf(o, stepOf(o.cat, "eqn", Object.assign({ K, slips:[], vals:[""], why:o.why, lab:o.lab || "", keys:(K.t === "pow" && K.n > 3 ? ["²", "³", "⁴"] : K.t === "pow" ? ["²", "³"] : ["²"]).concat(["(", ")", "−"]), like:K.t === "cir" ? "(x − 1)² + (y + 4)² = 9" : "y = (x − 1)(x + 4)" }, spec || {}, { slips:((spec || {}).slips || []).filter(z => z && z[0] && z[1] && !sameCv(z[0], K)) })));
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readK(s.vals[0]); return r.err ? "" : `That reads ${prettyC(s.vals[0])}`; };
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", prettyC = raw => EQ0(String(raw).trim().replace(CLEAN_MINUS, MINUS).replace(/</g, "").replace(/\^\(?(\d+)\)?|([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, a, b) => `⟦${a || [...b].map(c => SUPS.indexOf(c)).join("")}⟧`).replace(/\(?(\d+)\s*\/\s*(\d+)\)?/g, (m, a, b) => FR(a, b)).replace(/\*/g, " × ").replace(/x/gi, X_).replace(/(^|[^a-z<="/])y/gi, (m, a) => a + Y_).replace(/\s*=\s*/g, " = ").replace(/([^\s(=−×])\s*([+−])\s*/g, "$1 $2 ").replace(/⟦(\d+)⟧/g, "<sup>$1</sup>"));
const eqnKeys = s => keyRow(s.keys, eqnSay(s), `Any form is right, such as ${NW(s.like.replace(/\bx\b/g, "x"))}. Or type ^2 for ².`);
function tidyEqn(inp, s){ const v = inp.value, p = inp.selectionStart, f = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => SUPS[d]).replace(/-/g, MINUS), n = f(v); if(n !== v){ const q = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(q, q); } catch(e){} } s.vals[0] = inp.value; const e = $("ekS"); if(e) e.innerHTML = eqnSay(s); }
function markCurve(it, s){
  const raw = s.vals[0]; if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readK(raw); if(r.err) return { invalid:r.err }; const A = s.K, B = r.K; if(sameCv(A, B)) return { ok:true, marks:[true] };
  const sl = s.slips.find(([K]) => K && sameCv(K, B)); let msg = sl ? sl[1] : "";
  if(!msg && kindK(A) !== kindK(B)) msg = `That is ${DF.KINDW[kindK(B)]}. This one is ${DF.KINDW[kindK(A)]}.`;
  if(!msg && A.t === "cir" && B.t === "cir"){ const c = same1(A.a, B.a) && same1(A.b, B.b); msg = c ? same1(B.r2, Math.sqrt(A.r2)) ? "The centre is right. The number on its own is the radius squared, not the radius." : "The centre is right. Look at the radius again." : same1(A.a, -B.a) && same1(A.b, -B.b) ? "The signs in the brackets are the other way round." : same1(A.r2, B.r2) ? "The radius is right. Look at the centre again." : ""; }
  if(!msg){ const P = (s.thru || []).find(p => !fitsK(B, p)); if(P) msg = `Yours doesn’t go through ${PTH(P)}.`; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* ---------- a line and a curve: how many times, then where ---------- */
/* n how many · q2 what is asked next · fields, tpl as in NUMQ · why0 why it is that many · stopB how far the model goes once the first part is marked */
const MEETQ = (o, n, spec) => { const it = itemOf(o, stepOf(o.cat, "mt", Object.assign({ cat0:"mt-count", n, pick:null, cOk:null, stage:1, why:o.why, ask:"How many times do they meet?" }, spec, { vals:spec.fields.map(() => "") }))); it.stopB = o.stopB || null; it.calc = false; return it; };
function mtHTML(it, s){
  const two = s.stage === 2, W = s.opts0 || NTIC;
  let h = `<div class="mtC${two ? " set" : ""}" role="group" aria-label="${esc(plainT(s.ask))}"><span class="mtA">${s.ask}</span><span class="mtB">${W.map((w, i) => { const m = two ? i === s.n ? " right" : i === s.pick ? " wrong" : "" : ""; return `<button type="button" class="cfB${s.pick === i ? " on" : ""}${m}" data-mt="${i}" aria-pressed="${s.pick === i}"${two ? " disabled" : ""}>${w}</button>`; }).join("")}</span></div>`;
  if(two) h += `<div class="mtQ">${NB(s.q2)}</div>${answerHTML(it, Object.assign({}, s, { t:s.mc ? "mc" : "num" }))}`; return h;
}
function bindMt(it, s){ if(s.stage === 1) $("qCard").querySelectorAll("[data-mt]").forEach(b => b.addEventListener("click", () => { s.pick = +b.dataset.mt; $("qCard").querySelectorAll("[data-mt]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); })); }
function mtCount(it, s){ if(s.pick == null) return setPrompt("Choose how many times they meet first.", "warn"); s.cOk = s.pick === s.n; s.stage = 2; if(it.stopB){ it.stop = it.stopB; hintKey = ""; } paint(); if(it.stopB && it.mq && !gated(it)) modelNext(); focusAnswer(); }
const markMt = (it, s) => markStep(it, Object.assign({}, s, { t:s.mc ? "mc" : "num" }));
function mtSays(it, s, arrow){
  if(s.stage === 1) return false; const w0 = (s.opts0 || NTIC)[s.n];
  if(s.first === null){ setPrompt(`${s.cOk ? `<b>✓ ${w0} is right.</b>` : `<b>Not quite: it is ${lc(w0)}.</b>`} ${NB(s.why0())}`, s.cOk ? "good" : "bad"); return true; }
  if(s.skipped || !s.last) return false; if(s.first && s.cOk === false){ setPrompt(`<b>✓ That part is right.</b> The number of meetings wasn’t, so this question isn’t counted. ${NB(s.why())}`, "fixed"); return true; } return false;
}
