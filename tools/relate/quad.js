  /* ================= relate/quad.js: parabolas y = kx² + c, and squares made of tiles (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, grow.js (gT, gH, fraOf), stage.js, graph.js and plane.js. A parabola is QD(k, c): the vertex is (0, c). dec:true keeps k a decimal (0.0064).
       valQ(p, x) its value · eqQH(p, o), eqQT(p, o) its equation as HTML and for the board  (o.col: k purple, c blue; o.y, o.x other letters; o.cf c first: y = 80 − 5x²) · exQH only what y is equal to · subQ(p, x) the equation with a number put in for x: 2 × (−3)² + 1
       kH, kT, kN  k as HTML, for the board, and as a number to multiply by · ptQ(p, x) a point (−2, 4), ptQT for the board
       feat(p) what there is to say about it: { up, v vertex, xi x-intercepts, n how many } · conW concave up or down
       readQ("y = 2x² − 8") → { k, c } or { err }   also y = −x^2 + 9, y = 9 − x², y = x²/2, y = 0.5x² + 3
       parS(sp, key, F, p, c, o) draws it on a plane, only the part on the plane.  o = { a, b from where to where (x), t 0 to 1 grows from the vertex, sw, dash, o }
       xAtY(p, y) how far from the axis it is at that height · eqAtS(sp, key, F, p, words, c, o) its equation near the end of one side
       tilesS(o) a square n tiles wide (n may be between two whole numbers: the next border is on its way) as svg: { x, y the bottom-left corner, s a tile, n, hi the border in orange } */
  const QD = (k, c, o) => Object.assign({ k, c:c || 0 }, o || {});
  const valQ = (p, x) => { const v = p.k * x * x + p.c; return Math.round(v * 1e8) / 1e8; };
  const kN = p => p.dec ? vs(p.k, 5) : gT(p.k), absK = p => Object.assign({}, p, { k:Math.abs(p.k) });
  const kH = (p, plain) => { const a = Math.abs(p.k), s = p.k < 0 ? MINUS : ""; return s + (a === 1 && !plain ? "" : p.dec ? vs(a, 5) : gH(a)); }, kT = (p, plain) => { const a = Math.abs(p.k), s = p.k < 0 ? MINUS : ""; return s + (a === 1 && !plain ? "" : p.dec ? vs(a, 5) : gT(a)); };
  const eqQH = (p, o) => { o = o || {}; if(o.cf && p.c && p.k) return `<span class="nw eqn">${LV(o.y || "y")} = ${o.col ? `<b class="cStart">${vs(p.c, 3)}</b>` : vs(p.c, 3)} ${p.k < 0 ? MINUS : "+"} ${o.col ? `<b class="cTimes">${kH(absK(p))}</b>` : kH(absK(p))}${LV(o.x || "x")}<sup>2</sup></span>`; const K = kH(p), C = p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""; return `<span class="nw eqn">${LV(o.y || "y")} = ${o.col && K ? `<b class="cTimes">${K}</b>` : K}${LV(o.x || "x")}<sup>2</sup>${o.col && C ? `<b class="cStart">${C}</b>` : C}</span>`; };
  /* only what y is equal to */
  const exQH = (p, o) => { const s = eqQH(p, o); return `<span class="nw eqn">` + s.slice(s.indexOf(" = ") + 3); };
  const eqQT = (p, o) => { o = o || {}; const K = kT(p), C = p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""; return `~${o.y || "y"}~ = ${o.col && K ? `[p]${K}[/]` : K}~${o.x || "x"}~^{2}${o.col && C ? `[b]${C}[/]` : C}`; };
  const subQ = (p, x) => { const a = Math.abs(p.k), t = x < 0 ? `(${vs(x)})` : vs(x); return `<span class="nw eqn">${p.k < 0 ? MINUS : ""}${a === 1 ? "" : `${p.dec ? vs(a, 5) : gH(a)} × `}${t}<sup>2</sup>${p.c ? ` ${p.c < 0 ? MINUS : "+"} ${vs(Math.abs(p.c), 3)}` : ""}</span>`; };
  /* a value with a half, a quarter or three quarters is written as one: 4½ */
  const mxT = v => { const a = Math.abs(v), w = Math.floor(a + 1e-9), f = FRA.find(z => Math.abs(z[0] - (a - w)) < 1e-6); return (v < -1e-9 ? MINUS : "") + (f ? (w ? vs(w) : "") + f[1] : vs(a, 3)); };
  const ptQ = (p, x) => `<span class="nw">(${mxT(x)}, ${mxT(valQ(p, x))})</span>`, ptQT = (p, x) => `(${mxT(x)}, ${mxT(valQ(p, x))})`;
  const xAtY = (p, y) => { const z = (y - p.c) / p.k; return z < -1e-12 ? null : Math.sqrt(Math.max(0, z)); };
  const feat = p => { const r = p.k ? xAtY(p, 0) : null; return { up:p.k > 0, v:[0, p.c], xi:r == null ? [] : r < 1e-9 ? [0] : [-r, r], n:r == null ? 0 : r < 1e-9 ? 1 : 2 }; }, conW = p => p.k > 0 ? "concave up" : "concave down";
  function readQ(t){
    let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\s|\*|×|·/g, "").replace(/²/g, "^2").replace(/½/g, "(1/2)").replace(/¼/g, "(1/4)").replace(/¾/g, "(3/4)").replace(/⅓/g, "(1/3)").replace(/^y=/, "").replace(/\((\d+\/\d+)\)/g, "$1"); const bad = { err:"Type an equation such as y = 2x² − 8." };
    if(/[a-wz]/.test(s)) return { err:"Use x and y only." }; if(!/x\^2/.test(s)) return /x/.test(s) ? { err:"It needs an x². For the 2, type x^2 or use ²." } : bad; const T = s.match(/[+-]?[^+-]+/g); if(!T || T.join("") !== s) return bad; let k = 0, c = 0, n = 0; const num = z => { const m = /^(\d*\.?\d+)(?:\/(\d+))?$/.exec(z); return m && (!m[2] || +m[2]) ? +m[1] / (m[2] ? +m[2] : 1) : null; };
    for(const q of T){ const g = q[0] === "-" ? -1 : 1, z = q.replace(/^[+-]/, ""), m = /^(.*?)x\^2(?:\/(\d+))?$/.exec(z); if(m){ const v = m[1] === "" ? 1 : num(m[1]); if(v == null || m[2] && !+m[2]) return bad; k += g * v / (m[2] ? +m[2] : 1); n++; } else if(/x/.test(z)) return { err:"Here the equation has an x² and a number, with no x on its own." }; else { const v = num(z); if(v == null) return bad; c += g * v; } }
    return n ? { k:Math.round(k * 1e8) / 1e8, c:r6(c) } : bad;
  }
  function parS(sp, key, F, p, c, o){
    o = o || {}; const lim = p.k > 0 ? F.y1 : F.y0, X = p.k ? xAtY(p, lim) : 1e9, t = o.t == null ? 1 : o.t; if(X == null || t <= 0) return; const far = Math.min(X, Math.max(Math.abs(F.x0), Math.abs(F.x1))), a = Math.max(F.x0, -far * t, o.a == null ? -1e9 : o.a), b = Math.min(F.x1, far * t, o.b == null ? 1e9 : o.b);
    /* the vertex is off the plane: two pieces, one each side of it */
    const z = p.k ? (p.k > 0 ? p.c < F.y0 - 1e-9 : p.c > F.y1 + 1e-9) ? xAtY(p, p.k > 0 ? F.y0 : F.y1) : 0 : 0, w0 = Object.assign({}, o); delete w0.t; delete w0.a; delete w0.b; delete w0.keepOff;
    (z ? [[a, Math.min(b, -z), key], [Math.max(a, z), b, key + "r"]] : [[a, b, key]]).forEach(([a, b, key]) => {
      if(b - a < 1e-9) return; const n = 96, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push([F.X(x), F.Y(clamp(p.k * x * x + p.c, F.y0, F.y1))]); }
      sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true, lines:o.keepOff === false ? null : P.slice(1).filter((q, i) => i % 6 === 5).map((q, i, A) => { const w = i ? A[i - 1] : P[0]; return { x1:w[0], y1:w[1], x2:q[0], y2:q[1] }; }) }, w0)));
    });
  }
  /* the equation beside one side of the curve, near its end. o.side 1 right, −1 left; o.at how far up (part of the way to the end) */
  function eqAtS(sp, key, F, p, words, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.15, w = txW(words, fs), sd = o.side || 1, pad = u * .9 / F.sy, lim = p.k > 0 ? F.y1 - pad : F.y0 + pad, X0 = Math.min(xAtY(p, lim) == null ? 0 : xAtY(p, lim), sd > 0 ? F.x1 : -F.x0), at = (f, s, out) => { const x = X0 * f, y = p.k * x * x + p.c, g = u * .55; return { x:F.X(s * x) + s * out * (g + w / 2), y:F.Y(y) + fs * .34 }; };
    const A = [at(.97, sd, 1), at(.86, sd, 1), at(.72, sd, 1), at(.97, -sd, 1), at(.86, -sd, 1), at(.72, -sd, 1), at(.97, sd, -1), at(.55, sd, 1), at(.55, -sd, 1)].map((q, i) => Object.assign(q, { pen:i * 2.5 }));
    sp.push(txS(key, A[0].x, A[0].y, words, Object.assign({ fs, c, pri:6, z:4, alts:A.slice(1) }, o.s || {})));
  }
  const TILE = { a:"#5eead4", b:"#99f6e4", hi:"#fb923c", new:"#fde047", start:"#93c5fd", line:"#0f766e" };
  /* the border from (j − 1) wide to j wide: up one side, round the corner and back along the top */
  const lay = (x, y, s, j, dx, dy) => { let d = ""; const q = (cx, cy) => { d += `M${f1(x + (cx + (dx || 0)) * s)} ${f1(y - (cy + 1 + (dy || 0)) * s)}h${s.toFixed(2)}v${s.toFixed(2)}h${(-s).toFixed(2)}z`; }; for(let i = 0; i < j; i++) q(j - 1, i); for(let i = 0; i < j - 1; i++) q(i, j - 1); return d; };
  function tilesS(o){
    const { x, y, s, n } = o, m = Math.floor(n + 1e-6), t = n - m, sw = Math.max(1, s * .055).toFixed(2); let h = "";
    if(m > 13){ let d = ""; for(let i = 1; i < m; i++) d += `M${f1(x + i * s)} ${f1(y)}v${f1(-m * s)}M${f1(x)} ${f1(y - i * s)}h${f1(m * s)}`; h += `<rect x="${f1(x)}" y="${f1(y - m * s)}" width="${f1(m * s)}" height="${f1(m * s)}" fill="${TILE.b}"/><path d="${d}" stroke="#fff" stroke-width="${sw}"/>`; }
    else for(let j = 1; j <= m; j++) h += `<path d="${lay(x, y, s, j)}" fill="${o.hi === j ? TILE.hi : j % 2 ? TILE.a : TILE.b}" stroke="#fff" stroke-width="${sw}"/>`;
    if(t > .001){ const e = ease(t), d = (1 - e) * 1.1; h += `<path d="${lay(x, y, s, m + 1, d, d)}" fill="${o.hi === m + 1 || o.hi === true ? TILE.hi : (m + 1) % 2 ? TILE.a : TILE.b}" stroke="#fff" stroke-width="${sw}" opacity="${clamp(e * 1.6, 0, 1).toFixed(2)}"/>`; }
    return h;
  }
  /* the record of a relationship with growing steps: rows [x, y] (words allowed: [x, y, x words, y words]), the step between two rows and, with o.ch, the change from one step to the next. o = { hx, hy, ch, on } */
  function recQ(rows, o){
    const d = rows.slice(1).map((r, i) => r6(r[1] - rows[i][1])), sg0 = v => (v < 0 ? `${MINUS} ` : "+ ") + mxT(Math.abs(v)), dd = d.slice(1).map((v, i) => r6(v - d[i]));
    return `<table class="rec${o.ch ? " recQ" : ""}"><tr><th>${o.hx}</th><th>${o.hy}</th><th>${rows.length > 1 ? "step" : ""}</th>${o.ch ? "<th>change</th>" : ""}</tr>` + rows.map((r, i) => `<tr class="${i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : mxT(r[0])}</td><td class="${o.start && r[0] === 0 ? "s0" : ""}">${r[3] != null ? r[3] : mxT(r[1])}</td><td class="st">${i ? `<span>${sg0(d[i - 1])}</span>` : ""}</td>${o.ch ? `<td class="ch">${i && i < rows.length - 1 ? `<span>${sg0(dd[i - 1])}</span>` : ""}</td>` : ""}</tr>`).join("") + `</table>`;
  }
