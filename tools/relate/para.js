  /* ================= relate/para.js: any parabola, y = ax² + bx + c, exact and in three forms (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, lines.js, forms.js and steps.js. (quad.js is only for y = kx² + c.)
     A parabola is PQ(a, b, c), three fractions from rat(). A product of two lines is { k, f:[[m, n], [m, n]] } for k(mx + n)(mx + n); sf:true writes 5 + x, not x + 5.
       valP(p, x) its height as a fraction · numP(p, x) as a number · hxP(p) the axis, x = −b/2a · vtP(p) the vertex [x, y], two fractions
       zerP(p) where it meets the x-axis: { n: 0, 1 or 2, r:[fractions] or null, v:[numbers], sd: the surd (h ± s√m)/d }
       mulF(f) multiplies a product out · facP(p) the product, whole numbers in the brackets, or null · zerF(f) where each bracket is 0
       gpH/gpT(p, o) y = ax² + bx + c · fpH/fpT(f, o) the product · vpH/vpT(p, o) y = a(x − h)² + k     H as HTML, T for the board
            o = { y, x other letters, col colours: c blue, the two brackets purple and orange, a and the vertex purple; bare: only what y is equal to }
       brH(f, i) one bracket's line without its brackets: 10 − x · surdH(sd) 3 ± √5, one of them with a sign
       subP(p, x) the equation with a number put in: 2 × 3² − 6 × 3 + 5 · subW(p, x, end, first) the same, able to wrap between its terms · subF(f, x) (3 − 1)(3 − 5)
       ptR([x, y]) a point of fractions as HTML, ptRT for the board
       readP("y = 2(x − 3)² − 4") → { p, form:"gen" "fac" or "ver", f } or { err }   any form
       cupS(sp, key, F, p, c, o) draws it on a plot, only the part on the plot.  o = { a, b from where to where, t 0 to 1 grows from o.from, sw, dash, o, z }
       cupLab(sp, key, F, p, words, c, o) its equation beside one arm · axisS(sp, key, F, h, o) the axis of symmetry with its equation
       halfS(sp, key, F, x1, x2, y, o) two equal arrows from the middle out to x1 and x2 */
  const PQ = (a, b, c) => ({ a:toR(a), b:toR(b), c:toR(c) });
  const valP = (p, x) => { const X = toR(x); return addR(mulR(addR(mulR(p.a, X), p.b), X), p.c); }, numP = (p, x) => r6((p.a.v * x + p.b.v) * x + p.c.v);
  const divR = (a, b) => rat(a.n * b.d, a.d * b.n), hxP = p => divR(negR(p.b), mulR(toR(2), p.a)), vtP = p => { const h = hxP(p); return [h, valP(p, h)]; };
  const eqPar = (p, q) => eqR(p.a, q.a) && eqR(p.b, q.b) && eqR(p.c, q.c), wholeP = p => { const D = lcm(lcm(p.a.d, p.b.d), p.c.d); return [p.a, p.b, p.c].map(r => r.n * D / r.d); };
  const discP = p => subR(mulR(p.b, p.b), mulR(toR(4), mulR(p.a, p.c)));
  function zerP(p){
    const [a, b, c] = wholeP(p), D = b * b - 4 * a * c; if(D < 0) return { n:0, r:[], v:[] }; if(D === 0){ const h = rat(-b, 2 * a); return { n:1, r:[h], v:[h.v] }; }
    const q = Math.round(Math.sqrt(D)); if(q * q === D){ const r = [rat(-b - q, 2 * a), rat(-b + q, 2 * a)].sort((x, y) => x.v - y.v); return { n:2, r, v:r.map(z => z.v) }; }
    let s = 1, m = D; for(let i = 2; i * i <= m; i++) while(m % (i * i) === 0){ m /= i * i; s *= i; } const d = 2 * Math.abs(a), h = a < 0 ? b : -b, g = gcd(gcd(Math.abs(h), s), d) || 1, sd = { h:h / g, s:s / g, m, d:d / g }, z = Math.sqrt(m) * sd.s; return { n:2, r:null, v:[(sd.h - z) / sd.d, (sd.h + z) / sd.d], sd };
  }
  const surdH = (z, sg) => { const g = sg == null ? "±" : sg > 0 ? "+" : MINUS, t = (z.h ? `${vs(z.h)} ${g} ` : sg == null ? "±" : sg > 0 ? "" : MINUS) + (z.s === 1 ? "" : vs(z.s)) + RAD(vs(z.m)); return `<span class="nw eqn">${z.d === 1 ? t : FR(t, vs(z.d))}</span>`; };
  const mulF = f => { const [[m, n], [u, v]] = f.f, k = f.k; return { a:mulR(k, toR(m * u)), b:mulR(k, toR(m * v + n * u)), c:mulR(k, toR(n * v)) }; };
  const FT = (k, a, b) => ({ k:toR(k), f:[a, b] }), zerF = f => f.f.map(([m, n]) => rat(-n, m));
  function facP(p){ const z = zerP(p); if(!z.n || !z.r) return null; const r = z.n === 1 ? [z.r[0], z.r[0]] : z.r, F = r.map(q => q.n === 0 ? [1, 0] : [q.d, -q.n]); return { k:divR(p.a, toR(F[0][0] * F[1][0])), f:F }; }

  /* ---------------- writing it ---------------- */
  const PWr = { H:{ W:WH, s:h => `<sup>${h}</sup>`, pu:s => `<span class="cTimes">${s}</span>`, or:s => `<span class="cStep">${s}</span>`, bl:s => `<span class="cStart">${s}</span>` }, T:{ W:WT, s:h => `^{${h}}`, pu:s => `[p]${s}[/]`, or:s => `[o]${s}[/]`, bl:s => `[b]${s}[/]` } };
  const coeW = (r, W) => r.v === 1 ? "" : r.v === -1 ? MINUS : (r.n < 0 ? MINUS : "") + W.n(absR(r));
  function gpW(p, o, K){
    o = o || {}; const { W } = PWr[K], X = W.v(o.x || "x"), P = PWr[K], T = [[p.a, X + P.s("2")], [p.b, X], [p.c, ""]]; let h = "";
    T.forEach(([r, x], i) => { if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + x, sg = h ? ` ${r.n < 0 ? MINUS : "+"} ` : r.n < 0 ? MINUS : ""; h += o.col && i === 2 ? P.bl(sg + t) : sg + t; }); return h || "0";
  }
  /* a line on its own: 10 − x is written that way round, not −x + 10 */
  const brW = (m, n, X, W, sf) => { const mx = coeW(toR(m), W) + X; return n === 0 ? mx : sf && m > 0 && n > 0 ? `${W.n(toR(n))} + ${mx}` : m < 0 && n > 0 ? `${W.n(toR(n))} ${MINUS} ${coeW(toR(-m), W)}${X}` : `${mx} ${n < 0 ? MINUS : "+"} ${W.n(absR(toR(n)))}`; };
  function fpW(f, o, K){
    o = o || {}; const { W, s, pu, or } = PWr[K], X = W.v(o.x || "x"), [A, B] = f.f, k = coeW(f.k, W), one = z => z[1] === 0 && z[0] > 0, br = z => one(z) ? brW(z[0], z[1], X, W) : `(${brW(z[0], z[1], X, W, f.sf)})`, cp = o.col ? pu : z => z, co = o.col ? or : z => z;
    if(A[0] === B[0] && A[1] === B[1]) return A[1] === 0 ? `${coeW(mulR(f.k, toR(A[0] * A[0])), W)}${X}${s("2")}` : `${k}${br(A)}${s("2")}`; if(one(B) && !one(A)) return k + co(br(B)) + cp(br(A)); return k + cp(br(A)) + co(br(B));
  }
  function vpW(p, o, K){
    o = o || {}; const { W, s, pu } = PWr[K], X = W.v(o.x || "x"), [h, k] = vtP(p), c = o.col ? pu : z => z, a = coeW(p.a, W), t = (h.n === 0 ? X : `(${X} ${h.n < 0 ? "+" : MINUS} ${c(W.n(absR(h)))})`) + s("2"); return a + t + (k.n === 0 ? "" : ` ${c(`${k.n < 0 ? MINUS : "+"} ${W.n(absR(k))}`)}`);
  }
  const wrP = (body, K, o) => { const y = o && o.bare ? "" : PWr[K].W.v(o && o.y || "y") + " = "; return K === "H" ? nwE(y + body) : y + body; };
  const gpH = (p, o) => wrP(gpW(p, o, "H"), "H", o), gpT = (p, o) => wrP(gpW(p, o, "T"), "T", o), fpH = (f, o) => wrP(fpW(f, o, "H"), "H", o), fpT = (f, o) => wrP(fpW(f, o, "T"), "T", o), vpH = (p, o) => wrP(vpW(p, o, "H"), "H", o), vpT = (p, o) => wrP(vpW(p, o, "T"), "T", o);
  const brH = (f, i, x) => nwE(brW(f.f[i][0], f.f[i][1], LV(x || "x"), WH, f.sf)), brT = (f, i, x) => brW(f.f[i][0], f.f[i][1], `~${x || "x"}~`, WT, f.sf);
  /* a number put in place of x: in brackets when it is negative or a fraction */
  const numIn = r => r.n < 0 || r.d !== 1 && !asDec(r) ? `(${ratH(r)})` : ratH(r);
  function subT(p, x){
    const X = toR(x), t = numIn(X), co = (r, z) => { const a = absR(r); return a.v === 1 ? z : `${ratH(a)} × ${z}`; }, T = [(p.a.n < 0 ? MINUS : "") + co(p.a, (p.a.v === -1 && X.n >= 0 ? `(${ratH(X)})` : t) + "<sup>2</sup>")];
    if(p.b.n) T.push(`${p.b.n < 0 ? MINUS : "+"} ${co(p.b, t)}`); if(p.c.n) T.push(`${p.c.n < 0 ? MINUS : "+"} ${ratH(absR(p.c))}`); return T;
  }
  const subP = (p, x) => `<span class="eqn">${subT(p, x).join(" ")}</span>`;
  /* the same on a narrow card: it can only wrap between terms. `end` is what comes after it, "= 5." */
  const subW = (p, x, end, first) => (first ? [first] : []).concat(subT(p, x), end ? [end] : []).map((t, i, A) => nwE(first && i === 0 ? `${t} ${A[1]}` : t)).filter((t, i) => !(first && i === 1)).join(" ");
  function subBr(z, x){ const [m, n] = z, r = toR(x), a = Math.abs(m), t = a === 1 ? (m < 0 && r.n < 0 ? `(${ratH(r)})` : ratH(r)) : `${vs(a)} × ${numIn(r)}`; return n === 0 ? (m < 0 ? MINUS : "") + t : m < 0 ? n > 0 ? `${vs(n)} ${MINUS} ${t}` : `${MINUS}${t} ${MINUS} ${vs(-n)}` : `${t} ${n < 0 ? MINUS : "+"} ${vs(Math.abs(n))}`; }
  const subF = (f, x) => nwE(`${coeW(f.k, WH)}(${subBr(f.f[0], x)})(${subBr(f.f[1], x)})`), brAt = (f, i, x) => addR(mulR(toR(f.f[i][0]), toR(x)), toR(f.f[i][1]));
  const ptR = q => `<span class="nw">(${ratT(q[0])},\u00a0${ratT(q[1])})</span>`, ptRT = q => `(${ratT(q[0])}, ${ratT(q[1])})`, nP = q => [q[0].v, q[1].v];

  /* ---------------- reading one that has been typed ---------------- */
  function readP(t){
    const bad = { err:"Type an equation such as y = x² − 6x + 5, y = (x − 1)(x − 5) or y = (x − 3)² − 4." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, "").replace(/^y=/, "").replace(/=y$/, "");
    if(!s) return bad; if(/[a-wyz]/.test(s)) return { err:"Use x and y only, with y on its own on one side." }; if(/=/.test(s)) return { err:"Type it as y = …, with y on its own." };
    const K = s.match(/\d+\.?\d*|\.\d+|[x()+\-*/^]/g); if(!K || K.join("") !== s) return bad; let i = 0, big = false; const Z = [toR(0), toR(0), toR(0)], add = (u, v, g) => u.map((r, j) => addR(r, g < 0 ? negR(v[j]) : v[j]));
    const mul = (u, v) => { const o = [0, 0, 0, 0, 0].map(() => toR(0)); u.forEach((r, a) => v.forEach((q, b) => { o[a + b] = addR(o[a + b], mulR(r, q)); })); if(o[3].n || o[4].n){ big = true; return null; } return o.slice(0, 3); }, dec = n => { const d = (n.split(".")[1] || "").length; return d > 3 ? null : rat(+n, 1); };
    const expr = () => { let g = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") g = -g; i++; } let v = term(); if(!v) return null; if(g < 0) v = add(Z, v, -1); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = add(v, w, o); } return v; };
    const term = () => { let v = pow(); if(!v) return null; while(i < K.length && !"+-)".includes(K[i])){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = pow(); if(!w) return null; if(op === "/"){ if(w[1].n || w[2].n || !w[0].n) return null; v = v.map(r => divR(r, w[0])); } else v = mul(v, w); if(!v) return null; } return v; };
    const pow = () => { let v = atom(); if(!v) return null; if(K[i] === "^"){ i++; const n = K[i++]; if(n === "1") return v; if(n !== "2"){ big = big || /^\d+$/.test(n || ""); return null; } v = mul(v, v); } return v; };
    const atom = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = pow(); return v && add(Z, v, -1); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x"){ i++; return [toR(0), toR(1), toR(0)]; } if(/^[\d.]/.test(t)){ const r = dec(t); if(!r) return null; i++; return [r, toR(0), toR(0)]; } return null; };
    const v = expr(); if(!v || i !== K.length) return big ? { err:"That has a power bigger than 2. A parabola has x² and nothing higher." } : bad; if(!v[2].n) return { err:"There is no x² in that, so it isn’t a parabola." };
    const p = { a:v[2], b:v[1], c:v[0] }, two = (s.match(/\(/g) || []).length, form = /\)\^2/.test(s) ? "ver" : /x\(|\)\(|\)\*\(|\)x|\)\*x|x\*\(/.test(s) ? "fac" : "gen"; return { p, form, f:form === "fac" ? facP(p) : null, two };
  }

  /* ---------------- drawing it ---------------- */
  /* the parts of it that are on the plot: [[x, x], …] */
  function cupOn(F, p, a0, b0){
    const h = -p.b.v / (2 * p.a.v), k = p.c.v - p.b.v * p.b.v / (4 * p.a.v), at = y => { const z = (y - k) / p.a.v; return z < 0 ? null : Math.sqrt(z); }, far = at(p.a.v > 0 ? F.y1 : F.y0), near = at(p.a.v > 0 ? F.y0 : F.y1), a = Math.max(F.x0, a0 == null ? -1e9 : a0), b = Math.min(F.x1, b0 == null ? 1e9 : b0); if(far == null) return [];
    return (near ? [[h - far, h - near], [h + near, h + far]] : [[h - far, h + far]]).map(z => [Math.max(z[0], a), Math.min(z[1], b)]).filter(z => z[1] - z[0] > 1e-9);
  }
  function cupS(sp, key, F, p, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= 0) return; const h = o.from == null ? hxP(p).v : o.from, w = Object.assign({}, o); ["t", "a", "b", "from", "keepOff"].forEach(k => delete w[k]);
    cupOn(F, p, o.a, o.b).forEach(([a, b], j) => {
      if(t < 1){ const m = clamp(h, a, b); a = lerp(m, a, t); b = lerp(m, b, t); } if(b - a < 1e-9) return; const n = 90, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push([F.X(x), F.Y((p.a.v * x + p.b.v) * x + p.c.v)]); }
      sp.push(plS(j ? key + "r" : key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.keepOff === false ? null : P.filter((q, i) => i % 6 === 0).map((q, i, A) => i ? { x1:A[i - 1][0], y1:A[i - 1][1], x2:q[0], y2:q[1] } : null).filter(Boolean) }, w)));
    });
  }
  function cupLab(sp, key, F, p, h, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.1, w = txW(h, fs), Z = cupOn(F, p, o.a, o.b); if(!Z.length) return; const L = Z[0], R = Z[Z.length - 1], m = hxP(p).v, ends = [[R[1], 1], [L[0], -1]], C = [], up = p.a.v > 0 ? 1 : -1;
    if(o.side < 0) ends.reverse(); ends.forEach(([x1, s], j) => [.96, .86, .74, .6, .46].forEach((z, i) => { const x = lerp(m, x1, z), y = (p.a.v * x + p.b.v) * x + p.c.v, Y = F.Y(y), X = F.X(x) + s * (u * .55 + w / 2), yy = Y + fs * .34, pen = j * 1.2 + i * 1.6 + (X - w / 2 < F.x + 3 || X + w / 2 > F.R - 3 || yy - fs < F.y || yy > F.B - 3 ? 60 : 0); C.push({ x:X, y:yy, pen }, { x:F.X(x) - s * (u * .7 + w / 2), y:yy, pen:pen + 5 }); }));
    /* or over the turn of the curve, on its outside */
    const vy = numP(p, m), V = F.P([m, vy]); C.push({ x:V[0], y:V[1] + up * u * 1.7 + fs * .3, pen:9 + (vy < F.y0 || vy > F.y1 ? 90 : 0) }); C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  const axisS = (sp, key, F, h, o) => { o = o || {}; const L = UP(typeof h === "number" ? rat(h, 1) : h), c = o.c || COL.times; lineS(sp, key, F, L, c, { dash:"8 6", sw:Math.max(2.4, G.u * .15), t:o.t, from:o.from == null ? 0 : o.from, o:o.o, z:1 }); if(o.lab !== false && (o.t == null || o.t >= .9)) eqLabS(sp, key + "l", F, L, o.lab || `~${o.x || "x"}~ = ${ratT(L.k)}`, c, { at:o.at || [.95, .05, .86, .14, .74, .26], pri:o.pri || 7, o:o.o }); };
  function halfS(sp, key, F, x1, x2, y, o){
    /* a number under the x-axis would look like one of the axis numbers, so on the axis it always goes above */
    o = o || {}; if(y === 0 && !o.dy) o = Object.assign({}, o, { up:true }); const u = G.u, c = o.c || COL.times, m = (x1 + x2) / 2, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, dy = (o.dy || 0) * u, Y = F.Y(y) + dy, M = F.X(m), w = Math.abs(F.X(x2) - F.X(x1)) / 2, fs = o.fs || u * .98, d = o.h == null ? null : o.h; if(t <= 0 || w < 3) return;
    [-1, 1].forEach((s, i) => { sp.push(linS(key + i, [M, Y], [M + s * w * t, Y], c, { sw:Math.max(2.2, u * .14), o:op, h0:false, h1:w * t > u * .8, z:3 })); if(d && t >= .9 && w > txW(d, fs) + u * .7){ const x = M + s * w / 2, up = o.up ? -1 : 1, W = txW(d, fs); sp.push(txS(key + "t" + i, x, Y + (up > 0 ? fs * 1.05 : -fs * .42), d, { fs, c, o:op * seg(t, .9, 1), pri:6, alts:[{ x, y:Y + (up > 0 ? -fs * .42 : fs * 1.05), pen:y === 0 && !o.dy ? 9 : 2 }, { x, y:Y + (up > 0 ? fs * 2 : -fs * 1.4), pen:4 }, { x:x + s * W * .6, y:Y + (up > 0 ? fs * 1.05 : -fs * .42), pen:4 }] })); } });
  }
