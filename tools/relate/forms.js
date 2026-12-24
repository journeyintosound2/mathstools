  /* ================= relate/forms.js: a straight line in any form (shared by the Linear and Non-linear series) =================
     After lines.js. A line is { m, c } or { k }, as in lines.js; a general form is { a, b, c } for ax + by + c = 0, in whole numbers.
       sumH / sumT([[number, "x"], [number, "y"], [number, ""]])   a sum written properly: 3x − 2y + 5 (HTML, or for the board)
       genOf(L) → { a, b, c } with no common factor and a positive x-term (a positive y-term when there is no x)   lineOf(g) → the line   scaleG(g, k)
       genH / genT(g, { eq:true })   3x + 2y − 24 = 0, or with eq 3x + 2y = 24
       pgH / pgT(m, p, { raw, col })   the point–gradient form y − 14 = −2(x − 3).  raw keeps the brackets round a negative: y − (−2) = 3(x − (−1)).  col: the point purple, the gradient orange
       formH / formT(f, L, p, o)   the line in form f: "gi" y = mx + c, "pg" point–gradient from p, "gen" general
       tidyRows(m, p)   from the point–gradient form to y = mx + c, a line of working at a time (HTML)
       toGenRows(L)   from y = mx + c to general form · fromGenRows(g) from general form to y = mx + c
       perpR(m) the perpendicular gradient · thruL(m, p) the line through p · xIntOf(L), cR(L) its intercepts as fractions, or null
       readAny("3x + 2y = 24") → { L, g } or { err }   any form, brackets and fractions too: y − 1 = 2/3(x + 4), x = 3, (y − 1)/2 = x */
  /* on the board a fraction is one small slanted fraction, never a mixed number in front of x: ³⁄₂x, not 1½x */
  const SUPD = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079", digW = (n, S) => String(n).split("").map(d => S ? S[+d] : String.fromCharCode(0x2080 + +d)).join("");
  WT.n = r => r.d === 1 || r.d > 12 || asDec(r) ? numT(r) : VF[Math.abs(r.n) + "/" + r.d] || digW(Math.abs(r.n), SUPD) + "\u2044" + digW(r.d);
  const fracT = r => (r.n < 0 ? MINUS : "") + WT.n(absR(r));
  const mulR = (a, b) => rat(a.n * b.n, a.d * b.d), addR = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), negR = a => rat(-a.n, a.d), subR = (a, b) => addR(a, negR(b));
  const perpR = m => m.n === 0 ? null : rat(-m.d, m.n), thruL = (m, p) => ({ m, c:subR(toR(p[1]), mulR(m, toR(p[0]))) });
  const xIntOf = L => L.k ? L.k : L.m.n === 0 ? null : rat(-L.c.n * L.m.d, L.c.d * L.m.n), cR = L => L.k ? null : L.c;
  function sumW(T, W, o){
    o = o || {}; let h = "";
    T.forEach(([v, x], i) => { const r = toR(v); if(r.n === 0) return; const a = absR(r), t = (x && a.v === 1 ? "" : W.n(a)) + (x ? W.v(x) : ""), s = o.wrap && o.wrap[i] ? o.wrap[i](t) : t; h += h ? ` ${r.n < 0 ? MINUS : "+"} ${s}` : (r.n < 0 ? MINUS : "") + s; });
    return h || "0";
  }
  const nwE = h => `<span class="nw eqn">${h}</span>`, sumH = (T, o) => sumW(T, WH, o), sumT = (T, o) => sumW(T, WT, o);
  const lcm = (a, b) => a / gcd(a, b) * b;
  function genOf(L){
    let g; if(L.k) g = [L.k.d, 0, -L.k.n]; else { const D = lcm(L.m.d, L.c.d); g = [L.m.n * D / L.m.d, -D, L.c.n * D / L.c.d]; }
    const z = gcd(gcd(Math.abs(g[0]), Math.abs(g[1])), Math.abs(g[2])) || 1, s = g[0] < 0 || g[0] === 0 && g[1] < 0 ? -1 : 1, q = g.map(v => { const w = s * v / z; return w === 0 ? 0 : w; }); return { a:q[0], b:q[1], c:q[2] };
  }
  const lineOf = g => g.b === 0 ? { k:rat(-g.c, g.a) } : { m:rat(-g.a, g.b), c:rat(-g.c, g.b) }, scaleG = (g, k) => ({ a:g.a * k, b:g.b * k, c:g.c * k });
  const genW = (g, o, W) => o && o.eq ? sumW([[g.a, "x"], [g.b, "y"]], W) + " = " + ((-g.c < 0 ? MINUS : "") + W.n(absR(toR(g.c)))) : sumW([[g.a, "x"], [g.b, "y"], [g.c, ""]], W) + " = 0";
  const genH = (g, o) => nwE(genW(g, o, WH)), genT = (g, o) => genW(g, o, WT);
  /* the point–gradient form. P is the wrapper for the point's numbers (purple) */
  function pgW(m, p, o, W, P){
    o = o || {}; const pu = s => o.col ? P(s) : s, st = s => o.col ? W.step(s) : s, neg = m.n < 0, a = absR(m), X = W.v("x"), Y = W.v("y");
    const sh = (v, t) => { const r = toR(v); if(r.n === 0 && !o.raw) return t; return o.raw && r.n < 0 ? `${t} ${MINUS} (${pu(MINUS + W.n(absR(r)))})` : `${t} ${r.n < 0 ? "+" : MINUS} ${pu(W.n(absR(r)))}`; };
    const l = sh(p[1], Y), r = sh(p[0], X); if(m.n === 0) return `${l} = 0`; const k = a.v === 1 ? (neg ? st(MINUS) : "") : st((neg ? MINUS : "") + W.n(a));
    return `${l} = ${k}${r === X || !k ? r : `(${r})`}`;
  }
  const PWH = s => `<span class="cTimes">${s}</span>`, PWT = s => `[p]${s}[/]`, pgH = (m, p, o) => nwE(pgW(m, p, o, WH, PWH)), pgT = (m, p, o) => pgW(m, p, o, WT, PWT);
  const formH = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqH(L, o) : f === "pg" ? pgH(L.m, p, o) : genH(genOf(L), o), formT = (f, L, p, o) => f === "gi" || L.k && f !== "gen" ? eqT(L, o) : f === "pg" ? pgT(L.m, p, o) : genT(genOf(L), o);
  function tidyRows(m, p, o){
    const L = thruL(m, p), y0 = toR(p[1]), mx = negR(mulR(m, toR(p[0]))), R = [pgH(m, p, o)], left = sumH([[1, "y"], [negR(y0), ""]]);
    if(m.n !== 0 && y0.n !== 0 && mx.n !== 0 && Math.abs(m.v) !== 1 || m.v === -1 && y0.n !== 0 && mx.n !== 0) R.push(nwE(`${left} = ${sumH([[m, "x"], [mx, ""]])}`));
    R.push(eqH(L, { col:o && o.end })); return R;
  }
  function toGenRows(L){
    const g = genOf(L), R = [eqH(L)]; if(L.k){ R.push(genH(g)); return R; } const D = lcm(L.m.d, L.c.d); if(D > 1) R.push(nwE(`${sumH([[D, "y"]])} = ${sumH([[L.m.n * D / L.m.d, "x"], [L.c.n * D / L.c.d, ""]])}`)); R.push(genH(g)); return R;
  }
  function fromGenRows(g){
    const R = [genH(g)], s = g.b < 0 ? 1 : -1, b = Math.abs(g.b); if(!g.b){ R.push(eqH(lineOf(g))); return R; } if(b > 1) R.push(nwE(`${sumH([[b, "y"]])} = ${sumH([[s * g.a, "x"], [s * g.c, ""]])}`)); R.push(eqH(lineOf(g))); return R;
  }
  /* an equation typed by hand, in any form: each side becomes a·x + b·y + c */
  function readAny(t){
    const bad = { err:"Type an equation such as 3x + 2y = 24, or y − 1 = 2(x − 3)." }, pw = { err:"Use x and y only, with no powers." };
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/½/g, "(1/2)").replace(/⅓/g, "(1/3)").replace(/⅔/g, "(2/3)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/[[{]/g, "(").replace(/[\]}]/g, ")");
    if(/\d\s+\d/.test(s)) return bad; s = s.replace(/\s+/g, ""); if(!s) return bad; if(/[a-wz]|\^|²/.test(s)) return pw; if(!s.includes("=")){ if(s.includes("y")) return { err:"There is no = sign. Type an equation such as 3x + 2y = 24." }; s = "y=" + s; } const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    let powErr = false;
    const parse = src => {
      const K = src.match(/\d+\.?\d*|\.\d+|[xy()+\-*/]/g); if(!K || K.join("") !== src) return null; let i = 0;
      const expr = () => { let sg = 1; while(K[i] === "+" || K[i] === "-"){ if(K[i] === "-") sg = -sg; i++; } let v = term(); if(!v) return null; v = v.map(z => z * sg); while(K[i] === "+" || K[i] === "-"){ const o = K[i++] === "-" ? -1 : 1, w = term(); if(!w) return null; v = v.map((z, j) => z + o * w[j]); } return v; };
      const term = () => { let v = fac(); if(!v) return null; while(i < K.length && K[i] !== "+" && K[i] !== "-" && K[i] !== ")"){ let op = "*"; if(K[i] === "*" || K[i] === "/") op = K[i++]; const w = fac(); if(!w) return null; const kc = z => !z[0] && !z[1]; if(op === "/"){ if(!kc(w)){ powErr = true; return null; } if(!w[2]) return null; v = v.map(z => z / w[2]); } else if(kc(w)) v = v.map(z => z * w[2]); else if(kc(v)){ const q = v[2]; v = w.map(z => z * q); } else { powErr = true; return null; } } return v; };
      const fac = () => { const t = K[i]; if(t == null) return null; if(t === "-"){ i++; const v = fac(); return v && v.map(z => -z); } if(t === "("){ i++; const v = expr(); if(!v || K[i] !== ")") return null; i++; return v; } if(t === "x" || t === "y"){ i++; return t === "x" ? [1, 0, 0] : [0, 1, 0]; } if(/^[\d.]/.test(t)){ i++; return [0, 0, +t]; } return null; };
      const v = expr(); return v && i === K.length ? v : null;
    };
    const A = parse(two[0]), B = parse(two[1]); if(!A || !B) return powErr ? pw : bad;
    const a = r6(A[0] - B[0]), b = r6(A[1] - B[1]), c = r6(A[2] - B[2]), fx = v => { for(let d = 1; d <= 120; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-4 / 60 * d + 1e-9) return rat(Math.round(v * d), d); return rat(Math.round(v * 1000), 1000); };
    if(Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return { err:"That has no x and no y left in it. Type the equation of a line." };
    const L = Math.abs(b) < 1e-9 ? { k:fx(-(A[2] - B[2]) / (A[0] - B[0])) } : { m:fx(-(A[0] - B[0]) / (A[1] - B[1])), c:fx(-(A[2] - B[2]) / (A[1] - B[1])) };
    return { L, g:{ a, b, c } };
  }
