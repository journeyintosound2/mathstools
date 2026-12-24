  /* ================= relate/graphmove.js: y = f(x) and its moves, y = kf(a(x − b)) + c, for any graph (24 Dec 2026, Functions series) =================
     (Not relate/moves.js, which is for points and shapes.)
     After rule.js and curve.js. A graph is a list of pieces that have fx (FP in rule.js makes them; zigP and drawnP here make them from corners or from a line drawn by hand).
       a move     MV({ c, b, k, a }) what is left out does nothing: c up · b right · k each height times k · a each x divided by a. MV({ b:-3 }) is y = f(x + 3)
                  mvIs(V, W) the same move? · mvName(V) "c" | "b" | "k" | "a" | "" (none) | "+" (more than one)
                  mvMap(V, p) where a point goes · mvFrom(V, q) where it came from · mvBack(V, x) the x to look back to: a(x − b) · mvFn(V, f) the new function
                  mvMix(V, W, t) part of the way from one move to another: use it to glide · mvPcs(pieces, V) the moved pieces, for gpS · mvSet(V, set, i) the domain (0) or the range (1) after the move
       graphs     zigP([[x, y] …]) pieces from corners · drawnP(strokes) from lines drawn by hand (test them with firstBad first) → { pcs, pts the ends and the turns }
       writing    mvH(V, o) "f(x − 3) + 2" as HTML, the number inside in blue and the one outside in orange · mvT(V, o) the same as a label · o.f another letter
                  mvRH(rule, V) the new rule as HTML, (x − 3)² + 2, brackets only where they are needed · mvRB(rule, V, size, o) the same drawn on the board (exB)
                  mvWord(V) "up 2", "left 3", "each height × 2", "each x ÷ 2" · mvDoes(V) the same as a sentence about the graph · mvEqual(f, V, W, from, to) do two moves give the same graph?
       pictures   mvArrS(sp, key, F, points, V, t, o) an arrow from each point to its new place: orange up or down, blue across; a ring where a point stays still
                  mvLabS(sp, key, F, pieces, words, colour, o) a name beside a graph, clear of the other one · miniM({ win, old, now }) a small plane to choose from ================= */
  const MV = o => Object.assign({ c:0, b:0, k:1, a:1 }, o || {}), mvKey = V => [r6(V.c), r6(V.b), r6(V.k), r6(V.a)].join(), mvIs = (V, W) => mvKey(V) === mvKey(W);
  const mvName = V => { const n = (V.c ? "c" : "") + (V.b ? "b" : "") + (V.k !== 1 ? "k" : "") + (V.a !== 1 ? "a" : ""); return n.length > 1 ? "+" : n; };
  const z0 = v => { const r = r6(v); return r === 0 ? 0 : r; };
  const mvMap = (V, p) => [z0(p[0] / V.a + V.b), z0(V.k * p[1] + V.c)], mvFrom = (V, q) => [z0(V.a * (q[0] - V.b)), z0((q[1] - V.c) / V.k)], mvBack = (V, x) => z0(V.a * (x - V.b)), mvFn = (V, f) => x => V.k * f(V.a * (x - V.b)) + V.c;
  /* part of the way: the width (1 ÷ a) changes evenly, so every point travels at a steady speed */
  const mvMix = (V, W, t) => { if(t <= 0) return V; if(t >= 1) return W; let s = lerp(1 / V.a, 1 / W.a, t); if(Math.abs(s) < 2e-3) s = s < 0 ? -2e-3 : 2e-3; let k = lerp(V.k, W.k, t); return { c:lerp(V.c, W.c, t), b:lerp(V.b, W.b, t), k, a:1 / s }; };
  function mvPcs(pcs, V){
    if(mvIs(V, MV())) return pcs; const s = 1 / V.a, flip = s < 0;
    return pcs.map(pc => { const g = x => V.k * pc.fx(clamp(V.a * (x - V.b), pc.a, pc.b)) + V.c, A = pc.a * s + V.b, B = pc.b * s + V.b; return { p:x => [x, g(x)], fx:g, a:flip ? B : A, b:flip ? A : B, ea:flip ? pc.eb : pc.ea, eb:flip ? pc.ea : pc.eb, at:pc.at && pc.at.map(x => x * s + V.b).sort((p, q) => p - q) }; });
  }
  function mvSet(V, S0, i){
    const m = i ? V.k : 1 / V.a, d = i ? V.c : V.b, T = v => Math.abs(v) === INF ? v * Math.sign(m) : z0(m * v + d); if(S0.set) return SETV(S0.set.map(T)); if(S0.not != null) return NOT(T(S0.not));
    return m > 0 ? IV(T(S0.lo), T(S0.hi), S0.lc, S0.hc) : IV(T(S0.hi), T(S0.lo), S0.hc, S0.lc);
  }
  /* graphs made of straight pieces, or drawn by hand */
  const zigP = z => { const f = zigF(z); return [{ p:x => [x, f(x)], fx:f, a:z[0][0], b:z[z.length - 1][0], ea:"c", eb:"c", at:z.map(p => p[0]) }]; };
  function drawnP(st){
    const L = st.map(s => { const P = (s[0][0] <= s[s.length - 1][0] ? s : s.slice().reverse()).map(p => p.slice()), Q = []; P.forEach(p => { if(!Q.length || p[0] > Q[Q.length - 1][0] + .04) Q.push(p); }); return Q; }).filter(q => q.length > 1).sort((p, q) => p[0][0] - q[0][0]);
    /* one line drawn after another that starts where the last one stopped (or goes over a bit of it) carries on from it */
    const R = []; L.forEach(q => { const r = R[R.length - 1]; if(r){ const e = r[r.length - 1]; q = q.filter(p => p[0] > e[0] + .04); if(q.length < 1) return; if(dist(q[0], e) < .8){ r.push(...q); return; } } if(q.length > 1) R.push(q); });
    const pts = []; R.forEach(q => { const n = q.length, E = [0], tol = .35; let dir = 0, ext = 0; for(let i = 1; i < n; i++){ if(dir >= 0 && q[i][1] > q[ext][1] || dir <= 0 && q[i][1] < q[ext][1]){ if(!dir && Math.abs(q[i][1] - q[0][1]) > tol) dir = Math.sign(q[i][1] - q[0][1]); if(dir) ext = i; } else if(dir && Math.abs(q[i][1] - q[ext][1]) > tol){ E.push(ext); dir = -dir; ext = i; } } E.push(n - 1); E.forEach(i => { if(!pts.some(p => dist(p, q[i]) < .7)) pts.push(q[i]); }); });
    return { pcs:R.map(q => { const f = zigF(q); return { p:x => [x, f(x)], fx:f, a:q[0][0], b:q[q.length - 1][0], ea:"c", eb:"c", at:q.map(p => p[0]) }; }), pts:pts.slice(0, 7) };
  }

  /* ---------------- how it is written ---------------- */
  const mvBuild = (V, W) => {
    const { c, b, k, a } = V, sb = b ? ` ${b > 0 ? MINUS : "+"} ${nv(Math.abs(b))}` : "", sa = a === 1 ? "" : a === -1 ? MINUS : nv(a), sk = k === 1 ? "" : k === -1 ? MINUS : nv(k), X = W.x, inn = a === 1 ? X + (sb && W.i(sb)) : W.i(sa) + (sb ? `(${X}${W.i(sb)})` : X);
    return W.eq((sk && W.o(sk)) + W.f + "(" + inn + ")" + (c ? W.o(` ${c > 0 ? "+" : MINUS} ${nv(Math.abs(c))}`) : ""));
  };
  const mvH = (V, o) => mvBuild(V, { x:x_, f:LV((o && o.f) || "f"), i:t => `<b class="cStart">${t}</b>`, o:t => `<b class="cStep">${t}</b>`, eq:EQ0 }), mvT = (V, o) => mvBuild(V, { x:"~x~", f:`~${(o && o.f) || "f"}~`, i:t => `[b]${t}[/]`, o:t => `[o]${t}[/]`, eq:t => t });
  /* what goes in the place of x: x − 3, 2x, ½x, −x, 2(x − 3) */
  const mvIn = (V, X, W) => { const { b, a } = V, sb = b ? ` ${b > 0 ? MINUS : "+"} ${nv(Math.abs(b))}` : "", sa = a === 1 ? "" : a === -1 ? MINUS : nv(a); return !sa && !sb ? null : a === 1 ? X + W(sb) : W(sa) + (sb ? `(${X}${W(sb)})` : X); };
  const sum_ = a => ["+", "-", "neg"].includes(a[0]), dig_ = a => a[0] === "n" || (a[0] === "*" || a[0] === "^") && dig_(a[1]) || a[0] === "/";
  function mvRH(r, V, o){
    const W = t => o && o.plain ? t : `<b class="cStart">${t}</b>`, WO_ = t => o && o.plain ? t : `<b class="cStep">${t}</b>`, sx = mvIn(V, "~x~", W), h = exH(r.a, sx ? { sx } : {}), k = V.k, m = k !== 1 && sum_(r.a);
    return EQ0((k === 1 ? "" : WO_(k === -1 ? MINUS : nv(k) + (dig_(r.a) ? " × " : ""))) + (m ? `(${h})` : h) + (V.c ? WO_(` ${V.c > 0 ? "+" : MINUS} ${nv(Math.abs(V.c))}`) : ""));
  }
  function mvRB(r, V, fs, o){
    const sx = mvIn(V, "~x~", t => `[b]${t}[/]`), k = V.k, m = k !== 1 && sum_(r.a), L = []; if(o && o.pre) L.push(["txt", o.pre]); if(k !== 1) L.push(["txt", `[o]${k === -1 ? MINUS : nv(k) + (dig_(r.a) ? " × " : "")}[/]`]); if(m) L.push(["txt", "("]); L.push(r.a); if(m) L.push(["txt", ")"]); if(V.c) L.push(["txt", `[o] ${V.c > 0 ? "+" : MINUS} ${nv(Math.abs(V.c))}[/]`]);
    return exB(["row", L], fs, Object.assign({}, o, sx ? { sx } : {}));
  }
  const mvWord = V => [V.k !== 1 && (V.k === -1 ? "flipped over the x-axis" : `each height × ${nb(V.k)}`), V.a !== 1 && (V.a === -1 ? "flipped over the y-axis" : Math.abs(V.a) < 1 ? `each x × ${nb(r6(1 / V.a))}` : `each x ÷ ${nb(V.a)}`), V.b && `${V.b > 0 ? "right" : "left"} ${nv(Math.abs(V.b))}`, V.c && `${V.c > 0 ? "up" : "down"} ${nv(Math.abs(V.c))}`].filter(Boolean).join(", ") || "no move";
  const TIMES_ = { 2:"twice", 3:"three times", 4:"four times", .5:"half", .25:"a quarter" };
  const mvDoes = V => { const n = mvName(V), k = V.k, a = V.a; return n === "" ? "Every point stays where it is." : n === "c" ? `Every point goes ${V.c > 0 ? "up" : "down"} ${nv(Math.abs(V.c))}.` : n === "b" ? `Every point goes ${V.b > 0 ? "right" : "left"} ${nv(Math.abs(V.b))}.` : n === "k" ? (k === -1 ? "Every height changes sign: the graph flips over the x-axis." : k < 0 ? `Every height is multiplied by ${nv(k)}: it flips over the x-axis as well.` : TIMES_[k] ? `Every point is ${TIMES_[k]} as far from the x-axis.` : `Every height is multiplied by ${nv(k)}.`) : n === "a" ? (a === -1 ? "Every x changes sign: the graph flips over the y-axis." : a < 0 ? `Every x is divided by ${nv(a)}: it flips over the y-axis as well.` : TIMES_[r6(1 / a)] ? `Every point is ${TIMES_[r6(1 / a)]} as far from the y-axis.` : a === 3 ? "Every point is a third as far from the y-axis." : `Every x is divided by ${nv(a)}.`) : cap(mvWord(V)) + "."; };
  const mvEqual = (f, V, W, lo, hi) => { const g = mvFn(V, f), h = mvFn(W, f); let n = 0; for(let i = 0; i <= 80; i++){ const x = lerp(lo == null ? -7.13 : lo, hi == null ? 7.31 : hi, i / 80), p = g(x), q = h(x); if(isFinite(p) !== isFinite(q)) return false; if(isFinite(p)){ n++; if(Math.abs(p - q) > 1e-6) return false; } } return n > 3; };

  /* ---------------- pictures ---------------- */
  /* o = { o, lab:"+ 2" words beside the longest arrow, r room left at each end } */
  function mvArrS(sp, key, F, P, V, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, r = o.r == null ? u * .5 : o.r, inn = q => q[0] > F.x - 2 && q[0] < F.R + 2 && q[1] > F.y - 2 && q[1] < F.B + 2;
    P.forEach((p, i) => {
      const n = P.length, z = o.together ? t : seg(t, i / n * .5, i / n * .5 + .5), q = mvMap(V, p), A = F.P(p), B = F.P(q), C = [B[0], A[1]]; if(z <= 0 || !inn(A)) return;
      if(dist(A, B) < 1){ if(o.still !== false) sp.push(rawS(key + i, `<circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="${f1(u * .82)}" fill="none" stroke="${COL.ans}" stroke-width="2.6" stroke-dasharray="5 4"/>`, { z:3, o:op * z })); return; }
      const legs = [[A, C, CI], [C, B, CO]].filter(l => dist(l[0], l[1]) > 1); legs.forEach(([a, b, c], j) => {
        const zz = seg(z, j / legs.length, (j + 1) / legs.length); if(zz <= 0) return; let E = lerp2(a, b, zz); const L = dist(a, b), d = unit2(a, b), g0 = j ? 0 : Math.min(r, L * .3), g1 = j < legs.length - 1 ? 0 : Math.min(r, L * .3); E = [clamp(E[0], F.x + 3, F.R - 3), clamp(E[1], F.y + 3, F.B - 3)];
        const a0 = [a[0] + d[0] * g0, a[1] + d[1] * g0], e0 = [E[0] - d[0] * g1 * zz, E[1] - d[1] * g1 * zz]; if(dist(a, E) > g0 + 3) sp.push(linS(key + i + "_" + j, a0, e0, c, { sw:Math.max(2.6, u * .18), z:3, o:op, own:true }));
        if(o.lab && i === (o.li || 0) && j === legs.length - 1){ const m = lerp2(a, b, .5), up = Math.abs(d[1]) > .5, w = txW(o.lab, u * 1.02), at = up ? [[u * .5 + w / 2, u * .35], [-u * .5 - w / 2, u * .35]] : [[0, -u * .55], [0, u * 1.25]]; sp.push(txS(key + "lab", m[0] + at[0][0], m[1] + at[0][1], o.lab, { fs:u * 1.02, c, o:op * seg(z, .6, 1), z:4, pri:6, alts:[{ x:m[0] + at[1][0], y:m[1] + at[1][1], pen:1 }].concat(up ? [.2, .8, -.35, 1.35].flatMap(z => [0, 1].map(j2 => { const e = lerp2(a, b, z); return { x:e[0] + at[j2][0], y:e[1] + at[j2][1], pen:3 }; })) : []) })); }
      });
    });
  }
  /* beside a graph: places near its ends and along it, the first one that is clear. o = { o, on: other pieces to keep off, pts: points whose own names need room } */
  function mvLabS(sp, key, F, pcs, words, c, o){
    o = o || {}; const u = G.u, fs = o.fs || u * 1.08, w = txW(words, fs, o.cls), R = pcs.flatMap(pc => runsOf(F, pc)).map(r => r.P.map(p => F.P(p))), O2 = (o.on || []).flatMap(pc => runsOf(F, pc)).flatMap(r => r.P.map(p => F.P(p))), C = [], own = R.flat(), K = (o.pts || []).map(p => F.P(p)); if(!own.length) return;
    const cost = (x, y) => { const b = { x0:x - w / 2 - u * .4, x1:x + w / 2 + u * .4, y0:y - fs * .95, y1:y + fs * .35 }; let s = 0; K.forEach(p => { const dx = Math.max(b.x0 - p[0], 0, p[0] - b.x1), dy = Math.max(b.y0 - p[1], 0, p[1] - b.y1); if(Math.hypot(dx, dy) < u * .9) s += 13; }); if(b.x0 < F.x + 3 || b.x1 > F.R - 3 || b.y0 < F.y + 3 || b.y1 > F.B - 3) s += 400; const ax = axAt(F); if(F.pl && (b.y0 < ax.ay && b.y1 > ax.ay || b.x0 < ax.ax && b.x1 > ax.ax)) s += 22; const hit = p => p[0] > b.x0 && p[0] < b.x1 && p[1] > b.y0 && p[1] < b.y1; if(own.some(hit)) s += 90; if(O2.some(hit)) s += 80; const cx = clamp(x, F.x, F.R), cy = y - fs * .3; let d1 = 1e9, d2 = 1e9; own.forEach(p => { d1 = Math.min(d1, Math.hypot(p[0] - cx, p[1] - cy)); }); O2.forEach(p => { d2 = Math.min(d2, Math.hypot(p[0] - cx, p[1] - cy)); }); if(d2 < d1) s += 30; else s += clamp(14 - (d2 - d1) * .25, 0, 14); return s; };
    R.forEach(P => { const n = P.length; [1, .86, .7, .5, .3, .14, 0].forEach((t, j) => { const p = P[Math.round(t * (n - 1))]; [[1, -.5], [-1, -.5], [1, .9], [-1, .9], [0, -1.1], [0, 1.7], [1, 1.9], [-1, 1.9], [1.35, -.5], [-1.35, -.5]].forEach(d => { const x = p[0] + d[0] * (w / 2 + u * .75), y = p[1] + d[1] * u * .8 + fs * .1; C.push({ x, y, pen:cost(x, y) + j * .8 }); }); }); });
    C.sort((a, b) => a.pen - b.pen); const B = C[0]; if(!B) return; sp.push(txS(key, B.x, B.y, words, { fs, c, cls:o.cls || "mt", o:o.o == null ? 1 : o.o, z:4, pri:o.pri || 5, alts:C.slice(1, 14) }));
  }
  /* a small plane: o = { win, old pieces, now pieces, c } */
  function miniM(o){
    const W = 134, H = 88, w = o.win, l = 5, X = x => l + (W - 2 * l) * (x - w.x0) / (w.x1 - w.x0), Y = y => H - l - (H - 2 * l) * (y - w.y0) / (w.y1 - w.y0), ax = clamp(X(0), l, W - l), ay = clamp(Y(0), l, H - l);
    const run = (pcs, c, sw, dash) => pcs.map(pc => { const n = 60, a = Math.max(pc.a, w.x0), b = Math.min(pc.b, w.x1), T = [...Array(n + 1).keys()].map(i => lerp(a, b, i / n)).concat((pc.at || []).filter(x => x > a && x < b)).sort((p, q) => p - q); let d = "", on = false; if(b > a) T.forEach(x => { const y = pc.fx(x), ok = isFinite(y) && y > w.y0 - (w.y1 - w.y0) * .02 && y < w.y1 + (w.y1 - w.y0) * .02; if(ok) d += `${on ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; }); return d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="${dash ? "butt" : "round"}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` : ""; }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${l} ${ay.toFixed(1)}H${W - l}M${ax.toFixed(1)} ${H - l}V${l}" stroke="#94a3b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>${o.old ? run(o.old, CT, 2.6, "5 4") : ""}${o.now ? run(o.now, o.c || CP, 3.4) : ""}</svg>`;
  }
