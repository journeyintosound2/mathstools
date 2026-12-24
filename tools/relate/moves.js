  /* ================= relate/moves.js: slides, flips and turns of points and shapes (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. (Whole graphs, y = kf(a(x − b)) + c, are in graphmove.js.)
       a move      SL(4, -3) slide 4 right and 3 down · FL("x") flip in the x‑axis, FL("y", 2) in the upright line x = 2 · TN(90) turn 90° anticlockwise about the origin, TN(-90, [2, 1]) clockwise about (2, 1)
       moAt(m, p)  where p lands, exact · moPart(m, p, t) where it is on the way (t from 0 to 1): a slide goes across, then up or down; a flip turns over towards you; a turn goes round · moInv(m) the move that undoes it
       MAT(m)      any chain of moves as one: thenM(A, B) does A, then B · mAt(M, p) · moOf(M) the single move it is (a slide, a flip in a level or upright line, a turn through 90°, 180° or 270°), or null · turnsOver(M) back to front?
       words       wayW([4, -3]) "4 right and 3 down" · pathW([5, 2]) "right 5, up 2" · turnW(90) "90° anticlockwise" · turnO(90) the same turn named the other way, "270° clockwise" · moSay(m) "slide 4 right and 3 down"
       rules       moRule(m) as HTML, (x, y) → (x + 4, y − 3), for a slide, or a flip or a turn about the axes and the origin
       pieces      joinP(A, B) the outline of two pieces pushed together along an edge: { P } or { over } they overlap, { gap } they don't meet along an edge · nameP(P) its name (needs shapes.js)
       symmetry    symOf(P) for a polygon → { n how many times it fits in a full turn, L:[{ p, a }] its lines of symmetry (a point on each, and its angle in degrees), c its centre } */
  const SL = (a, b) => ({ t:"s", v:[a, b] }), FL = (ax, k) => ({ t:"f", ax, k:k || 0 }), TN = (d, c) => ({ t:"r", d, c:c || [0, 0] });
  const z0 = v => { const r = r6(v); return r === 0 ? 0 : r; }, COS4 = d => [1, 0, -1, 0][(((d / 90) % 4) + 4) % 4], SIN4 = d => [0, 1, 0, -1][(((d / 90) % 4) + 4) % 4];
  function moAt(m, p){
    if(m.t === "s") return [z0(p[0] + m.v[0]), z0(p[1] + m.v[1])];
    if(m.t === "f") return m.ax === "x" ? [z0(p[0]), z0(2 * m.k - p[1])] : [z0(2 * m.k - p[0]), z0(p[1])];
    const dx = p[0] - m.c[0], dy = p[1] - m.c[1], q = m.d % 90 === 0, c = q ? COS4(m.d) : Math.cos(m.d * Math.PI / 180), s = q ? SIN4(m.d) : Math.sin(m.d * Math.PI / 180);
    return [z0(m.c[0] + dx * c - dy * s), z0(m.c[1] + dx * s + dy * c)];
  }
  /* on the way. The sheet that turns over comes up towards you, so the near half looks a little bigger */
  function moPart(m, p, t){
    if(t <= 0) return p.slice(); if(t >= 1) return moAt(m, p);
    if(m.t === "s"){ const [a, b] = m.v, both = a && b, x = both ? ease(seg(t, 0, .5)) : ease(t), y = both ? ease(seg(t, .5, 1)) : ease(t); return [p[0] + a * x, p[1] + b * y]; }
    if(m.t === "f"){
      const w = Math.PI * ease(t), i = m.ax === "x" ? 1 : 0, d = p[i] - m.k, z = d * Math.sin(w), f = 26 / (26 - z), o = m.o || 0; const r = [0, 0]; r[i] = m.k + d * Math.cos(w) * f; r[1 - i] = o + (p[1 - i] - o) * f; return r;
    }
    return moAt({ t:"r", d:m.d * ease(t) + 1e-7, c:m.c }, p);
  }
  const moInv = m => m.t === "s" ? SL(-m.v[0], -m.v[1]) : m.t === "f" ? m : TN(-m.d, m.c);
  /* as a table of numbers: x′ = ax + by + e, y′ = cx + dy + f */
  function MAT(m){ const O = moAt(m, [0, 0]), X = moAt(m, [1, 0]), Y = moAt(m, [0, 1]); return { a:z0(X[0] - O[0]), b:z0(Y[0] - O[0]), c:z0(X[1] - O[1]), d:z0(Y[1] - O[1]), e:O[0], f:O[1] }; }
  const IDM = { a:1, b:0, c:0, d:1, e:0, f:0 }, mAt = (M, p) => [z0(M.a * p[0] + M.b * p[1] + M.e), z0(M.c * p[0] + M.d * p[1] + M.f)];
  const thenM = (A, B) => ({ a:z0(B.a * A.a + B.b * A.c), b:z0(B.a * A.b + B.b * A.d), c:z0(B.c * A.a + B.d * A.c), d:z0(B.c * A.b + B.d * A.d), e:z0(B.a * A.e + B.b * A.f + B.e), f:z0(B.c * A.e + B.d * A.f + B.f) });
  const sameM = (A, B) => ["a", "b", "c", "d", "e", "f"].every(k => Math.abs(A[k] - B[k]) < 1e-6), turnsOver = M => M.a * M.d - M.b * M.c < 0;
  function moOf(M){
    const { a, b, c, d, e, f } = M;
    if(turnsOver(M)){ if(a === 1 && d === -1 && !b && !c) return e ? null : FL("x", f / 2); if(a === -1 && d === 1 && !b && !c) return f ? null : FL("y", e / 2); return null; }
    if(a === 1 && d === 1) return SL(e, f);
    const deg = a === -1 ? 180 : c === 1 ? 90 : -90, C = COS4(deg), Z = SIN4(deg), k = 2 - 2 * C;   // the point that stays where it is
    return TN(deg, [z0((e * (1 - C) - f * Z) / k), z0((e * Z + f * (1 - C)) / k)]);
  }
  const wayW = v => { const L = []; if(v[0]) L.push(`${vs(Math.abs(v[0]))}\u00a0${v[0] > 0 ? "right" : "left"}`); if(v[1]) L.push(`${vs(Math.abs(v[1]))}\u00a0${v[1] > 0 ? "up" : "down"}`); return L.join(" and ") || "nowhere"; };
  const pathW = v => { const L = []; if(v[0]) L.push(`${v[0] > 0 ? "right" : "left"}\u00a0${vs(Math.abs(v[0]))}`); if(v[1]) L.push(`${v[1] > 0 ? "up" : "down"}\u00a0${vs(Math.abs(v[1]))}`); return L.join(", ") || "nowhere"; };
  /* the path after a turn, in the order it is walked: right 5, up 2 becomes up 5, left 2 */
  const pathT = (v, d) => { const A = moAt(TN(d), [v[0], 0]), B = moAt(TN(d), [0, v[1]]); return [A, B].filter(p => p[0] || p[1]).map(pathW).join(", "); };
  const turnW = d => `${vs(Math.abs(d))}°${Math.abs(d) % 360 === 180 || Math.abs(d) % 360 === 0 ? "" : d > 0 ? " anticlockwise" : " clockwise"}`;
  const turnO = d => { const a = Math.abs(d) % 360, o = 360 - a; return a === 180 ? "180° either way" : `${vs(o)}° ${d > 0 ? "clockwise" : "anticlockwise"}`; };
  const axN = m => m.k ? (m.ax === "x" ? `the line y\u00a0=\u00a0${vs(m.k)}` : `the line x\u00a0=\u00a0${vs(m.k)}`) : `the ${m.ax}‑axis`, cenN = c => c[0] || c[1] ? PT(c) : "the origin";
  const moSay = m => m.t === "s" ? `slide ${wayW(m.v)}` : m.t === "f" ? `flip in ${axN(m)}` : `turn ${turnW(m.d)} about ${cenN(m.c)}`;
  const xyI = (s, v) => `${s < 0 ? MINUS : ""}${LV(v)}`, addI = (v, n) => n ? `${LV(v)} ${n < 0 ? MINUS : "+"} ${vs(Math.abs(n))}` : LV(v), arrR = `<span class="arR">\u2192</span>`, pairI = (a, b) => `<span class="nw">(${a},\u00a0${b})</span>`;
  function moRule(m, one){
    let r; if(m.t === "s") r = pairI(addI("x", m.v[0]), addI("y", m.v[1])); else if(m.t === "f") r = m.ax === "x" ? pairI(LV("x"), xyI(-1, "y")) : pairI(xyI(-1, "x"), LV("y"));
    else { const c = COS4(m.d), s = SIN4(m.d); r = c ? pairI(xyI(c, "x"), xyI(c, "y")) : pairI(xyI(-s, "y"), xyI(s, "x")); }
    return one ? r : `<span class="nw eqn">${pairI(LV("x"), LV("y"))} ${arrR} ${r}</span>`;
  }

  /* ---------------- symmetry of a polygon ---------------- */
  const reflA = (p, L) => { const w = 2 * L.a * Math.PI / 180, dx = p[0] - L.p[0], dy = p[1] - L.p[1]; return [L.p[0] + dx * Math.cos(w) + dy * Math.sin(w), L.p[1] + dx * Math.sin(w) - dy * Math.cos(w)]; };
  const rotA = (p, c, deg) => { const w = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(w) - dy * Math.sin(w), c[1] + dx * Math.sin(w) + dy * Math.cos(w)]; };
  /* does this list of corners make the same shape: the same corners joined in the same order, either way round */
  function sameP(P, Q, tol){ const n = P.length, e = tol || 1e-4, near = (a, b) => dist(a, b) < e; if(Q.length !== n) return false; for(let s = 0; s < n; s++){ if(!near(P[0], Q[s])) continue; if(P.every((p, i) => near(p, Q[(s + i) % n])) || P.every((p, i) => near(p, Q[(s - i + 2 * n) % n]))) return true; } return false; }
  function symOf(P){
    const c = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; let n = 1; for(let k = P.length; k > 1; k--) if(P.length % k === 0 && sameP(P, P.map(p => rotA(p, c, 360 / k)))){ n = k; break; }
    const A = []; P.forEach((p, i) => { [p, lerp2(p, P[(i + 1) % P.length], .5)].forEach(q => { if(dist(q, c) < 1e-6) return; const a = r6(((Math.atan2(q[1] - c[1], q[0] - c[0]) * 180 / Math.PI) % 180 + 180) % 180); if(!A.some(b => Math.abs(b - a) < 1e-4 || Math.abs(Math.abs(b - a) - 180) < 1e-4)) A.push(a); }); });
    return { n, c, L:A.filter(a => sameP(P, P.map(p => reflA(p, { p:c, a })))).sort((a, b) => a - b).map(a => ({ p:c, a })) };
  }

  /* ---------------- two pieces pushed together ---------------- */
  const areaP = P => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, ccw = P => areaP(P) < 0 ? P.slice().reverse() : P;
  const insideP = (P, x, y) => { let c = false; P.forEach((a, i) => { const b = P[(i + P.length - 1) % P.length]; if((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  function joinP(A, B){
    A = ccw(A); B = ccw(B); const e = 1e-6, near = (p, q) => dist(p, q) < 1e-4, X = P => P.map(p => p[0]), Y = P => P.map(p => p[1]);
    const x0 = Math.max(Math.min(...X(A)), Math.min(...X(B))), x1 = Math.min(Math.max(...X(A)), Math.max(...X(B))), y0 = Math.max(Math.min(...Y(A)), Math.min(...Y(B))), y1 = Math.min(Math.max(...Y(A)), Math.max(...Y(B)));
    let n = 0; for(let i = 0; i < 26; i++) for(let j = 0; j < 26; j++){ const x = x0 + (x1 - x0) * (i + .53) / 26, y = y0 + (y1 - y0) * (j + .47) / 26; if(x1 - x0 > e && y1 - y0 > e && insideP(A, x, y) && insideP(B, x, y)) n++; } if(n > 2) return { over:true };
    /* every edge, cut wherever a corner of either piece sits on it */
    const V = A.concat(B), cut = P => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], L = dist(a, b), on = V.filter(v => Math.abs(dist(a, v) + dist(v, b) - L) < 1e-6 && !near(v, a) && !near(v, b)).sort((p, q) => dist(a, p) - dist(a, q)), S2 = [a]; on.forEach(v => { if(!near(v, S2[S2.length - 1])) S2.push(v); }); S2.push(b); return S2.slice(1).map((q, k) => [S2[k], q]); });
    let EA = cut(A), EB = cut(B), m = 0; EA = EA.filter(a => { const j = EB.findIndex(b => near(a[0], b[1]) && near(a[1], b[0])); if(j < 0) return true; EB.splice(j, 1); m++; return false; }); if(!m) return { gap:true };
    const E2 = EA.concat(EB), P = [E2[0][0]]; let at = E2[0][1]; E2.splice(0, 1); while(E2.length && !near(at, P[0])){ P.push(at); const j = E2.findIndex(x => near(x[0], at)); if(j < 0) return { gap:true }; at = E2[j][1]; E2.splice(j, 1); } if(E2.length) return { gap:true, hole:true };
    const k = P.length, out = P.filter((p, i) => { const a = P[(i + k - 1) % k], b = P[(i + 1) % k]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-6; }); return { P:out };
  }
  function nameP(P){
    P = ccw(P); const n = P.length, bent = P.some((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) < 0; });
    if(n === 3){ const T = trueNames({ A:P[0], B:P[1], C:P[2] }); return T.includes("equilateral") ? "an equilateral triangle" : T.includes("isosceles") ? "an isosceles triangle" : T.includes("right") ? "a right-angled triangle" : "a triangle"; }
    if(n === 4 && !bent){ const s = special(trueNames({ A:P[0], B:P[1], C:P[2], D:P[3] })); return s ? `a ${s}` : "a quadrilateral"; }
    return n === 4 ? "an arrowhead (a quadrilateral with one corner pushed in)" : `a shape with ${n} sides`;
  }
