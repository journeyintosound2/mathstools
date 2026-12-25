  /* ================= relate/rings.js: circles, powers, hyperbolas and exponentials, and where a line meets a curve, exactly (Linear and Non-linear series, 25 Dec 2026) =================
     After util.js, bits.js, stage.js, graph.js, plane.js, lines.js, forms.js, steps.js and para.js.
     A curve is one of
       CIR(a, b, r2)      (x − a)² + (y − b)² = r2        POW(k, n, b, c)   y = k(x − b)ⁿ + c, n from 2
       HYP(k, b, c)       y = k/(x − b) + c                EXP(a, k, c, back) y = k × aˣ + c, or a⁻ˣ when back is true
       PAR(p)             a parabola from PQ in para.js    LIN(L)            a line from lines.js
     and
       valK(K, x) its height there (NaN when there is none) · fitsK(K, [x, y]) is the point on it · sumK(K, p) the left side of a circle's equation at a point
       cvH(K, o), cvT(K, o) its equation as HTML and for the board.  o = { col: centre blue, r² teal, k purple, c orange; flip: 5 − x; bare: only what y is equal to; pg:true x + y = 5 for a line; cf:true 4 − x² (or K.cf) }
       genCH(K), genCT(K) a circle multiplied out: x² + y² − 6x + 4y − 3 = 0, cirOf(D, E, F) back again
       rootH(n), rootT(n) the root of a number, simplest: 5, 2√5, √13 · rootW(n) "2√5, about 4.5"
       kindK(K) "circle" "parabola" "cubic" "power" "hyperbola" "exponential" "line" · KINDW its words · inBr(html) tall brackets round a fraction (needs the CSS for .bb)
       gridOn(K, w) its whole-number points in a window
       meetK(K, L) where a line meets a circle, parabola or hyperbola: { p the equation in x as PQ, n how many, r the x values or null, v as numbers, pts, sd }
       readK("(x − 3)² + (y + 2)² = 16") → { K } or { err }: circles (either form), lines, powers, parabolas, k/x and aˣ
     Drawing (F from planeF)
       curveK(sp, key, F, K, colour, o) only the part on the plane.  o = { t 0 to 1 how much is drawn, from: the x (or the angle, in turns) it grows from, a, b from where to where, sw, dash, o, z, off:true labels may cross it }
       labK(sp, key, F, K, words, colour, o) its equation beside it, where it covers no curve (o.avoid: other curves to keep off; it is left out when there is no clean place) · miniK(K, o) a small plane with the curve on it, as svg, to choose from */
  const nm_ = v => typeof v === "object" ? v.v : v;
  const CIR = (a, b, r2) => ({ t:"cir", a:nm_(a), b:nm_(b), r2:nm_(r2) }), POW = (k, n, b, c) => ({ t:"pow", k, n, b:b || 0, c:c || 0 }), HYP = (k, b, c) => ({ t:"hyp", k, b:b || 0, c:c || 0 }), EXP = (a, k, c, back) => ({ t:"exp", a, k:k == null ? 1 : k, c:c || 0, back:!!back }), PAR = p => ({ t:"par", p }), LIN = L => ({ t:"lin", L });
  const sameK = (A, B) => cvH(A) === cvH(B);
  function valK(K, x){
    switch(K.t){ case "pow": return r6(K.k * Math.pow(x - K.b, K.n) + K.c); case "hyp": return Math.abs(x - K.b) < 1e-12 ? NaN : r6(K.k / (x - K.b) + K.c); case "exp": return r6(K.k * Math.pow(K.a, K.back ? -x : x) + K.c); case "par": return numP(K.p, x); case "lin": return K.L.k ? NaN : yOf(K.L, x); } return NaN;
  }
  const sumK = (K, p) => r6((p[0] - K.a) * (p[0] - K.a) + (p[1] - K.b) * (p[1] - K.b)), fitsK = (K, p) => K.t === "cir" ? Math.abs(sumK(K, p) - K.r2) < 1e-6 : K.t === "lin" && K.L.k ? Math.abs(p[0] - K.L.k.v) < 1e-9 : K.t === "exp" ? Math.abs(K.k * Math.pow(K.a, K.back ? -p[0] : p[0]) + K.c - p[1]) < 1e-9 : Math.abs(valK(K, p[0]) - p[1]) < 1e-5;
  const kindK = K => K.t === "cir" ? "circle" : K.t === "par" ? "parabola" : K.t === "hyp" ? "hyperbola" : K.t === "exp" ? "exponential" : K.t === "lin" ? "line" : K.n === 2 ? "parabola" : K.n === 3 ? "cubic" : "power";
  const KINDW = { circle:"a circle", parabola:"a parabola", cubic:"a cubic curve", power:"a power curve", hyperbola:"a hyperbola", exponential:"an exponential curve", line:"a straight line" };

  /* ---------------- writing them ---------------- */
  PWr.H.te = s => `<span class="cT">${s}</span>`; PWr.T.te = s => `[t]${s}[/]`;
  /* brackets as tall as what is in them (the page needs .bb) */
  const inBr = h => /class="fr"/.test(h) ? `<span class="bb">(</span>${h}<span class="bb">)</span>` : `(${h})`;
  function cvW(K, o, key){
    o = o || {}; const { W, s, pu, or, bl, te } = PWr[key], H = key === "H", id = z => z, cp = o.col ? pu : id, co = o.col ? or : id, cb = o.col ? bl : id, ct = o.col ? te : id, X = W.v(o.x || "x"), Y = W.v(o.y || "y"), N = v => W.n(absR(toR(v))), S = v => v < 0 ? MINUS : "+", tail = (v, f) => v ? ` ${f(`${S(v)} ${N(v)}`)}` : "";
    const br = (V, a, f) => a ? inBr(`${V} ${a < 0 ? "+" : MINUS} ${f(N(a))}`) : V, y = z => o.bare ? z : `${Y} = ${z}`;
    if(K.t === "cir") return `${br(X, K.a, cb)}${s("2")} + ${br(Y, K.b, cb)}${s("2")} = ${ct((K.r2 < 0 ? MINUS : "") + N(K.r2))}`;
    if(K.t === "lin") return (o.pg || K.pg) && !K.L.k && Math.abs(K.L.m.v) === 1 ? `${X} ${K.L.m.v < 0 ? "+" : MINUS} ${Y} = ${(z => (z < 0 ? MINUS : "") + N(z))(K.L.m.v < 0 ? K.L.c.v : -K.L.c.v)}` : (z => o.bare ? z.slice(z.indexOf(" = ") + 3) : z)(eqParts(K.L, Object.assign({ flip:K.L.m && K.L.m.v < 0 && K.L.c.v > 0 }, o), W));
    const cf = (o.cf || K.cf) && (K.t === "par" ? K.p.a.n < 0 && !K.p.b.n && K.p.c.n > 0 : K.t === "pow" && K.k < 0 && K.c > 0 && !K.b), bk = v => Math.abs(v) === 1 ? "" : N(v);
    if(cf) return y(K.t === "par" ? `${N(K.p.c.v)} ${MINUS} ${bk(K.p.a.v)}${X}${s("2")}` : `${N(K.c)} ${MINUS} ${bk(K.k)}${X}${s(String(K.n))}`);
    if(K.t === "par") return y(gpW(K.p, o, key));
    if(K.t === "pow") return y(cp(coeW(toR(K.k), W)) + br(X, K.b, cb) + s(String(K.n)) + tail(K.c, co));
    if(K.t === "hyp"){ const d = br(X, K.b, cb).replace(/^(?:<span class="bb">)?\((?:<\/span>)?(.*?)(?:<span class="bb">)?\)(?:<\/span>)?$/, H ? "$1" : "($1)"), n = N(K.k); return y((K.k < 0 ? MINUS : "") + (H ? FR(cp(n), d) : `${cp(n)}/${d}`) + tail(K.c, co)); }
    const p = s((K.back ? MINUS : "") + (H ? X : (o.x || "x"))); return y((K.k === 1 ? "" : K.k === -1 ? MINUS : (K.k < 0 ? MINUS : "") + cp(N(K.k)) + " × ") + (toR(K.a).d === 1 ? N(K.a) : `(${N(K.a)})`) + p + tail(K.c, co));
  }
  const cvH = (K, o) => nwE(cvW(K, o, "H")), cvT = (K, o) => cvW(K, o, "T");
  /* a circle multiplied out, and back */
  const genD = K => [r6(-2 * K.a), r6(-2 * K.b), r6(K.a * K.a + K.b * K.b - K.r2)], cirOf = (D, E, F) => CIR(r6(-D / 2), r6(-E / 2), r6(D * D / 4 + E * E / 4 - F));
  function genKW(K, key, o){ o = o || {}; const { W, s } = PWr[key], [D, E, F] = genD(K), N = v => W.n(absR(toR(v))), X = W.v("x"), Y = W.v("y"), t = (v, z) => v ? ` ${v < 0 ? MINUS : "+"} ${z && Math.abs(v) === 1 ? "" : N(v)}${z}` : ""; return o.grp ? `${X}${s("2")}${t(D, X)} + ${Y}${s("2")}${t(E, Y)}${o.lhs ? "" : ` = ${F > 0 ? MINUS : ""}${N(F)}`}` : `${X}${s("2")} + ${Y}${s("2")}${t(D, X)}${t(E, Y)}${t(F, "")} = 0`; }
  const genCH = (K, o) => nwE(genKW(K, "H", o)), genCT = K => genKW(K, "T");
  /* a root in its simplest form */
  function rootP(n){ const r = toR(n), k = Math.round(Math.sqrt(r.n)), q = Math.round(Math.sqrt(r.d)); if(k * k === r.n && q * q === r.d) return { v:rat(k, q) }; if(q * q !== r.d) return { raw:r }; let s = 1, m = r.n; for(let i = 2; i * i <= m; i++) while(m % (i * i) === 0){ m /= i * i; s *= i; } return { s, m, d:q }; }
  const rootH = n => { const z = rootP(n); return z.v ? ratH(z.v) : z.raw ? RAD(ratT(z.raw)) : (t => z.d === 1 ? t : FR(t, z.d))((z.s === 1 ? "" : vs(z.s)) + RAD(vs(z.m))); };
  const rootT = n => { const z = rootP(n); return z.v ? ratT(z.v) : z.raw ? `√{${ratT(z.raw)}}` : (z.s === 1 ? "" : vs(z.s)) + `√{${vs(z.m)}}` + (z.d === 1 ? "" : "/" + z.d); }, niceR = n => !!rootP(n).v, aboutR = (n, d) => vs(Math.sqrt(nm_(n)), d == null ? 1 : d), rootW = n => niceR(n) ? rootH(n) : `${rootH(n)}, about ${aboutR(n)}`;
  /* whole-number points on it */
  function gridOn(K, w){
    const L = [], x0 = Math.ceil(w.x0), x1 = Math.floor(w.x1), y0 = Math.ceil(w.y0), y1 = Math.floor(w.y1); for(let x = x0; x <= x1; x++){ if(K.t === "cir"){ for(let y = y0; y <= y1; y++) if(fitsK(K, [x, y])) L.push([x, y]); } else { const y = valK(K, x); if(isFinite(y) && isInt(y) && fitsK(K, [x, Math.round(y)]) && y >= y0 && y <= y1) L.push([x, Math.round(y)]); } } return L;
  }

  /* ---------------- where a line meets it ---------------- */
  function meetK(K, L){
    const m = L.m, c = L.c, T = toR; let p; if(K.t === "cir"){ const a = T(K.a), d = subR(c, T(K.b)); p = { a:addR(T(1), mulR(m, m)), b:mulR(T(2), subR(mulR(m, d), a)), c:subR(addR(mulR(a, a), mulR(d, d)), T(K.r2)) }; } else if(K.t === "hyp") p = { a:m, b:c, c:T(-K.k) }; else { const q = K.t === "par" ? K.p : PQ(K.k, -2 * K.k * K.b, K.k * K.b * K.b + K.c); p = { a:q.a, b:subR(q.b, m), c:subR(q.c, c) }; }
    const z = zerP(p); return { p, n:z.n, r:z.r, v:z.v, sd:z.sd, pts:z.v.map(x => [r6(x), r6(m.v * x + c.v)]), D:discP(p) };
  }

  /* ---------------- reading one that has been typed ---------------- */
  function readK(t){
    const bad = { err:"Type an equation, such as x² + y² = 25, (x − 3)² + (y + 2)² = 16 or y = 2x³ − 1." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, d => "^" + [...d].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")).replace(/⁻ˣ/g, "^-x").replace(/ˣ/g, "^x").replace(/½/g, "(1/2)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/⅓/g, "(1/3)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/\s+/g, ""); if(!s) return bad;
    if(/[a-wz]/.test(s)) return { err:"Use x and y only." }; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return { err:"It needs an equals sign, such as x² + y² = 25." }; if(two[1] === "y"){ two.reverse(); s = two.join("="); }
    let m = s.match(/^y=(-?)(?:(\d+(?:\.\d+)?)(?:\*|(?=\()))?(\d+(?:\.\d+)?|\((?:1\/\d+|\d+(?:\.\d+)?)\))\^\(?(-?)x\)?([+-]\d+(?:\.\d+)?)?$/); if(m){ const z = m[3].replace(/[()]/g, "").split("/"), a = z[1] ? +z[0] / +z[1] : +z[0], k = (m[1] ? -1 : 1) * (m[2] == null ? 1 : +m[2]); return a > 0 && a !== 1 && k ? { K:EXP(a, k, m[5] ? +m[5] : 0, !!m[4]) } : { err:"The base has to be positive, and not 1." }; }
    m = s.match(/^y=(-?\d+(?:\.\d+)?)\/(?:x|\(x([+-]\d+(?:\.\d+)?)\))([+-]\d+(?:\.\d+)?)?$/); if(m) return +m[1] ? { K:HYP(+m[1], m[2] ? -m[2] : 0, m[3] ? +m[3] : 0) } : bad; m = s.match(/^(?:x\*?y|y\*?x)=(-?\d+(?:\.\d+)?)$/); if(m && +m[1]) return { K:HYP(+m[1]) };
    if(/\/\(?-?x|\/\(\d*x/.test(s)) return { err:"Type it as y = 6/x, y = 6/(x − 2) or y = 6/x + 1." };
    /* anything else is multiplied out: { "2,0": 1, "0,2": 1, "0,0": −25 } */
    let big = false; const mk = (v, k) => new Map([[k || "0,0", v]]), add = (A, B, g) => { const R = new Map(A); B.forEach((v, k) => R.set(k, addR(R.get(k) || toR(0), g < 0 ? negR(v) : v))); return R; }, mul = (A, B) => { const R = new Map(); A.forEach((v, k) => B.forEach((w, j) => { const [a, b] = k.split(",").map(Number), [c, d] = j.split(",").map(Number); if(a + c > 9 || b + d > 2) big = true; const z = [a + c, b + d].join(); R.set(z, addR(R.get(z) || toR(0), mulR(v, w))); })); return R; };
    const side = src => {
      const Q = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/^]/g); if(!Q || Q.join("") !== src) return null; let i = 0; const cst = M => [...M].every(([k, v]) => k === "0,0" || !v.n) ? M.get("0,0") || toR(0) : null;
      const expr = () => { let g = 1; while(Q[i] === "+" || Q[i] === "-"){ if(Q[i] === "-") g = -g; i++; } let v = term(); if(!v) return null; if(g < 0) v = add(new Map(), v, -1); while(Q[i] === "+" || Q[i] === "-"){ const o = Q[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = add(v, w, o); } return v; };
      const term = () => { let v = pow(); if(!v) return null; while(i < Q.length && !"+-)".includes(Q[i])){ let op = "*"; if(Q[i] === "*" || Q[i] === "/") op = Q[i++]; const w = pow(); if(!w) return null; if(op === "/"){ const d = cst(w); if(!d || !d.n) return null; v = mul(v, mk(rat(d.d, d.n))); } else v = mul(v, w); if(big) return null; } return v; };
      const pow = () => { let v = atom(); if(!v) return null; if(Q[i] === "^"){ i++; const n = +Q[i++]; if(!isInt(n) || n < 1 || n > 9) { big = big || n > 9; return null; } const b = v; for(let j = 1; j < n; j++){ v = mul(v, b); if(big) return null; } } return v; };
      const atom = () => { const t = Q[i]; if(t == null) return null; if(t === "-"){ i++; const v = pow(); return v && add(new Map(), v, -1); } if(t === "("){ i++; const v = expr(); if(!v || Q[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return mk(toR(1), t === "x" ? "1,0" : "0,1"); } if(/^[\d.]/.test(t)){ i++; if((t.split(".")[1] || "").length > 3) return null; return mk(rat(+t, 1)); } return null; };
      const v = expr(); return v && i === Q.length ? v : null;
    };
    const A = side(two[0]), B = A && side(two[1]); if(!A || !B) return big ? { err:"That goes past the powers this tool draws: up to x⁹, and up to y²." } : bad;
    const M = add(A, B, -1), g = (a, b) => M.get([a, b].join()) || toR(0), on = [...M].filter(([k, v]) => v.n).map(([k]) => k); if(!on.some(k => k !== "0,0")) return bad;
    if(g(0, 2).n){
      if(on.some(k => !["2,0", "0,2", "1,0", "0,1", "0,0"].includes(k))) return { err:"That has y² in it but it isn’t a circle: a circle has only x², y², x, y and a number." };
      if(!eqR(g(2, 0), g(0, 2))) return { err:"That isn’t a circle: x² and y² need the same number in front, with the same sign." };
      const k = g(0, 2), d = r => divR(r, k).v; return { K:cirOf(d(g(1, 0)), d(g(0, 1)), d(g(0, 0))), gen:/\(/.test(s) ? false : !!(g(1, 0).n || g(0, 1).n) };
    }
    if(on.some(k => k.endsWith(",1") && k !== "0,1")) return { err:"That has x and y multiplied together. Try y = 6/x." }; const k = g(0, 1); if(!k.n){ if(on.every(z => z === "1,0" || z === "0,0")) return { K:LIN(UP(negR(divR(g(0, 0), g(1, 0))))) }; return { err:"There is no y in that." }; }
    const c = [...Array(10).keys()].map(i => negR(divR(g(i, 0), k))), n = c.reduce((a, r, i) => r.n ? i : a, 0); if(n < 2) return { K:LIN({ m:c[1], c:c[0] }) }; if(n === 2 && !(c[1].n === 0) && !/\^2/.test(s.replace(/x\^2/g, ""))) return { K:PAR({ a:c[2], b:c[1], c:c[0] }) };
    /* is it k(x − b)ⁿ + c? */
    const K0 = c[n].v, b = -c[n - 1].v / (n * K0), q = POW(K0, n, r6(b), 0); q.c = r6(c[0].v - valK(q, 0)); if([-3, -2, -1, .5, 1, 2, 3].every(x => Math.abs(valK(q, x) - c.reduce((a, r, i) => a + r.v * Math.pow(x, i), 0)) < 1e-4)) return { K:q }; return n === 2 ? { K:PAR({ a:c[2], b:c[1], c:c[0] }) } : { err:"This tool draws powers such as y = 2x³ − 1 and y = (x − 2)⁴, but not a mixture of powers." };
  }

  /* ---------------- drawing them ---------------- */
  /* the parts of a curve that are on the plane, each a list of points [x, y] */
  function runsK(F, K, a0, b0, n){
    n = n || 96; if(K.t === "cir"){ const r = Math.sqrt(Math.max(0, K.r2)), N = n * 2, out = []; let cur = null; if(!r) return []; const s = a0 == null ? 0 : a0, e = b0 == null ? 1 : b0; for(let i = 0; i <= N; i++){ const w = lerp(s, e, i / N) * 2 * Math.PI, p = [K.a + r * Math.cos(w), K.b + r * Math.sin(w)]; if(p[0] > F.x0 && p[0] < F.x1 && p[1] > F.y0 && p[1] < F.y1){ if(!cur) out.push(cur = []); cur.push(p); } else cur = null; } return out.filter(c => c.length > 1); }
    if(K.t === "lin" && K.L.k){ const x = K.L.k.v; return x > F.x0 && x < F.x1 ? [[[x, F.y0], [x, F.y1]]] : []; }
    const f = x => valK(K, x), a = Math.max(F.x0, a0 == null ? -1e9 : a0), b = Math.min(F.x1, b0 == null ? 1e9 : b0), D = K.t === "hyp" && K.b > a && K.b < b ? [[a, K.b - 1e-6], [K.b + 1e-6, b]] : [[a, b]], ok = x => { const y = f(x); return isFinite(y) && y <= F.y1 && y >= F.y0; }, out = [];
    D.forEach(([p, q]) => { if(q - p < 1e-9) return; const N = 260, X = [...Array(N + 1).keys()].map(i => lerp(p, q, i / N)); let s = null; const edge = (i, o) => { let u = i, v = o; for(let j = 0; j < 30; j++){ const m = (u + v) / 2; if(ok(m)) u = m; else v = m; } return u; };
      for(let i = 0; i <= N; i++){ const y = ok(X[i]); if(y && s == null) s = i ? edge(X[i], X[i - 1]) : X[0]; if(s != null && (!y || i === N)){ const e = y ? X[i] : edge(X[i - 1], X[i]); if(e - s > 1e-9){ const P = []; for(let j = 0; j <= n; j++){ const x = lerp(s, e, j / n); P.push([x, f(x)]); } out.push(P); } s = null; } } });
    return out;
  }
  function curveK(sp, key, F, K, c, o){
    o = o || {}; const t = o.t == null ? 1 : o.t; if(t <= 0) return; const w = Object.assign({}, o); ["t", "a", "b", "from", "off"].forEach(k => delete w[k]); let a = o.a, b = o.b;
    if(t < 1){ if(K.t === "cir"){ a = o.from || 0; b = a + t; } else { const m = clamp(o.from == null ? 0 : o.from, F.x0, F.x1); a = lerp(m, Math.max(F.x0, a == null ? -1e9 : a), t); b = lerp(m, Math.min(F.x1, b == null ? 1e9 : b), t); } }
    runsK(F, K, a, b).forEach((R, j) => { const P = R.map(p => F.P(p)); sp.push(plS(j ? key + "~" + j : key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.off ? null : P.filter((q, i) => i % 6 === 0 || i === P.length - 1).map((q, i, A) => i ? { x1:A[i - 1][0], y1:A[i - 1][1], x2:q[0], y2:q[1] } : null).filter(Boolean) }, t < 1 ? { fi:[0, .01] } : {}, w))); });
  }
  /* the equation goes where it covers no curve (o.avoid: other curves to keep off). If there is no such place it is left out: the card and the working have it. */
  function labK(sp, key, F, K, h, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.08, w = txW(h, fs), R = runsK(F, K, o.a, o.b), C = []; if(!R.length) return; const cir = K.t === "cir", cc = cir && F.P([K.a, K.b]), { ax, ay } = axAt(F), Q = R.concat(...(o.avoid || []).map(k => runsK(F, k))).map(L => L.map(p => F.P(p))), g = u * .28;
    const hits = (x, y) => { const a = x - w / 2 - g, b = x + w / 2 + g, t = y - fs * .86 - g, d = y + fs * .26 + g; return Q.some(L => { for(let i = 1; i < L.length; i++){ const n = Math.max(1, Math.ceil(dist(L[i - 1], L[i]) / 6)); for(let k = 0; k <= n; k++){ const px = lerp(L[i - 1][0], L[i][0], k / n), py = lerp(L[i - 1][1], L[i][1], k / n); if(px > a && px < b && py > t && py < d) return true; } } return false; }); };
    R.forEach((L, j) => (cir ? [.12, .38, .88, .62, .2, .3, .7, .8, .04, .46, .16, .34, .84, .66, .92, .58] : [.94, .06, .84, .16, .72, .28, .6, .4, .89, .11, .78, .22]).forEach((z, i) => { const n = L.length - 1, k = clamp(Math.round(z * n), 1, n - 1), P = F.P(L[k]), A = F.P(L[k - 1]), B = F.P(L[k + 1]), d = dist(A, B) || 1, N = [-(B[1] - A[1]) / d, (B[0] - A[0]) / d];
      [1, -1].forEach(s => [0, .9].forEach(m => { const q = [N[0] * s, N[1] * s], r = Math.abs(q[0]) * w / 2 + Math.abs(q[1]) * fs * .45 + u * (.6 + m), x = P[0] + q[0] * r, y = P[1] + q[1] * r + fs * .33, inn = cir && dist([x, y], cc) < dist(P, cc); if(x - w / 2 < F.x + 3 || x + w / 2 > F.R - 3 || y - fs < F.y || y > F.B - 3 || hits(x, y)) return; C.push({ x, y, pen:i * 1.2 + j * 1.2 + m * 2 + (inn ? 5 : 0) + (ax > x - w / 2 - 2 && ax < x + w / 2 + 2 ? 4 : 0) + (ay > y - fs && ay < y + fs * 1.3 ? 4 : 0) }); })); }));
    if(!C.length) return; C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1, 14), z:3, drop:true }, o.fx || {})));
  }
  /* a small plane to choose from */
  function miniK(K, o){
    o = o || {}; const W = 150, H = 112, w = o.win || { x0:-6.7, x1:6.7, y0:-5, y1:5 }, F = plotF({ x:0, y:0, w:W, h:H }, w), n = v => v.toFixed(1); let g = ""; for(let x = Math.ceil(w.x0); x <= w.x1; x++) g += `M${n(F.X(x))} 0V${H}`; for(let y = Math.ceil(w.y0); y <= w.y1; y++) g += `M0 ${n(F.Y(y))}H${W}`;
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="#fff"/><path d="${g}" stroke="#eef2f7" stroke-width="1"/><path d="M0 ${n(F.Y(0))}H${W}M${n(F.X(0))} 0V${H}" stroke="${COL.soft}" stroke-width="1.4"/>${runsK(F, K, null, null, 60).map(R => `<path d="${R.map((p, i) => `${i ? "L" : "M"}${n(F.X(p[0]))} ${n(F.Y(p[1]))}`).join("")}" fill="none" stroke="${o.c || COL.tealD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`;
  }
