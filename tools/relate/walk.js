  /* ================= relate/walk.js: walks on a network (the Networks series) =================
     After net.js. A walk is { s, e:[…] }: the vertex it starts from, and the edges it uses in order (their places in N.E).
       what is so  vsW(N, W) every vertex it goes to, in order · farE(N, e, v) the other end of an edge · dupsL(list) what is in it more than once
                   nameW(N, W) → { V, E2 the edges used more than once, V2 the vertices visited more than once (coming back to the start doesn't count), cl it ends where it starts, tr no edge twice,
                               best "walk" | "trail" | "circuit" | "path" | "cycle", all every name that fits, full every edge exactly once }
                   path and trail as in NESA's Mathematics Standard 11–12 glossary: a trail repeats no edge, a path repeats no vertex; a circuit and a cycle are the ones that come back
                   cutE(N) the edges that break it into more pieces when they are taken out · genW(N, type, lo, hi, ok) a random walk of one kind, or null
       pictures    walkS(sp, key, N, P, W, t, o) the walk so far (t edges of it): used edges thick and orange, numbered in order; an edge used twice has two numbers
                   posW(N, P, W, t) where the walker is · pinS(sp, key, p, o) the walker, its point at p · oddS(sp, key, N, P, t, o) rings the odd vertices
                   inkE(N, P, at, e, p) how far along edge e from vertex at a finger at p has gone: [part, distance from the edge]
     ================= */
  const farE = (N, e, v) => N.E[e][0] === v ? N.E[e][1] : N.E[e][0];
  const vsW = (N, W) => { const V = W.s == null ? [] : [W.s]; W.e.forEach(i => V.push(farE(N, i, V[V.length - 1]))); return V; };
  const dupsL = L => [...new Set(L.filter((x, i) => L.indexOf(x) !== i))];
  function nameW(N, W){
    const V = vsW(N, W), n = W.e.length, cl = n > 0 && V[0] === V[n], E2 = dupsL(W.e), V2 = dupsL(cl ? V.slice(0, -1) : V), tr = !E2.length;
    const best = !n ? "" : !tr ? "walk" : V2.length ? cl ? "circuit" : "trail" : cl ? "cycle" : "path", all = !n ? [] : ["walk"].concat(tr ? ["trail"] : [], tr && cl ? ["circuit"] : [], tr && !V2.length ? [cl ? "cycle" : "path"] : []);
    return { V, n, cl, tr, E2, V2, best, all, full:tr && n === N.E.length && n > 0 };
  }
  const cutE = N => { const c = piecesN(N).c; return N.E.map((e, i) => piecesN({ n:N.n, E:N.E.filter((x, j) => j !== i) }).c > c ? i : -1).filter(i => i >= 0); };
  function genW(N, type, lo, hi, ok){ for(let t = 0; t < 6000; t++){ const W = { s:rnd(0, N.n - 1), e:[] }, m = rnd(lo, hi); let at = W.s; for(let k = 0; k < m; k++){ const L = inc(N, at), z = pick(L); if(!z) break; W.e.push(z[0]); at = z[1]; } if(W.e.length !== m) continue; const w = nameW(N, W); if(w.best === type && (!ok || ok(w, W))) return W; } return null; }

  /* ---------------- pictures ---------------- */
  const PIN = "M0 14C-9 2-11-3-11-8a11 11 0 0 1 22 0C11-3 9 2 0 14z", pinS = (sp, key, p, o) => { const s = G.u * .085 * ((o && o.k) || 1); sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1] - 14 * s)}) scale(${s.toFixed(3)})"><path d="${PIN}" fill="${COL.times}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-10.500" r="3.200" fill="#fff"/><path d="M-5.200-1.500a5.200 4.600 0 0 1 10.400 0z" fill="#fff"/></g>`, { z:4, o:(o && o.o) == null ? 1 : o.o })); };
  /* the walker as a round counter on the vertex: for places whose names are beside them, where the pin would cover one */
  const discS = (sp, key, p, r, o) => { const s = r / 11; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})"><circle cx="0" cy="0" r="11" fill="${COL.times}" stroke="#fff" stroke-width="1.4"/><circle cx="0" cy="-3" r="3.300" fill="#fff"/><path d="M-5.500 6.200a5.500 5 0 0 1 11 0z" fill="#fff"/></g>`, { z:4, o:o == null ? 1 : o })); };
  /* the points of edge e from vertex v to its other end */
  const fromE = (N, P, e, v) => { const L = edgeP(N, P, e); return N.E[e][0] === v ? L : L.slice().reverse(); };
  const atPl = (pts, t) => { const n = pts.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return lerp2(pts[i], pts[i + 1], x - i); };
  function posW(N, P, W, t){ const V = vsW(N, W), k = Math.floor(t + 1e-9); return k >= W.e.length ? P[V[V.length - 1]] : atPl(fromE(N, P, W.e[k], V[k]), t - k); }
  /* where the number goes on edge e: its middle, or a place that is clear of the other edges if they cross there */
  function numAt(N, P, e){ const own = edgeP(N, P, e), oth = N.E.map((x, i) => i === e ? null : edgeP(N, P, i)).filter(Boolean), gap = t => { const p = atPl(own, t); return Math.min(1e6, ...oth.map(L => { let d = 1e6; for(let i = 1; i < L.length; i++){ const a = L[i - 1], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], q = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = Math.min(d, Math.hypot(p[0] - a[0] - q * dx, p[1] - a[1] - q * dy)); } return d; })); }; let b = .5, g = gap(.5); if(g < G.u * .8) [.4, .6, .33, .67, .27, .73].forEach(t => { const x = gap(t); if(x > g + G.u * .25 && g < G.u * .8){ g = x; b = t; } }); return b; }
  /* o: nums false for no numbers · pin false for no walker · disc the walker as a round counter on the vertex · c the colour · o opacity · r the radius of a vertex */
  function walkS(sp, key, N, P, W, t, o){
    o = o || {}; if(W.s == null) return; const u = G.u, V = vsW(N, W), c = o.c || COL.step, op = o.o == null ? 1 : o.o, m = W.e.length, cnt = {}, seen = {}, tt = t == null ? m : t; W.e.forEach(e => { cnt[e] = (cnt[e] || 0) + 1; });
    W.e.forEach((e, i) => {
      const f = clamp(tt - i, 0, 1); if(f <= 0) return; const k = seen[e] = (seen[e] || 0) + 1, pts = fromE(N, P, e, V[i]);
      sp.push(plS(key + "w" + i, f >= 1 ? pts : partP(pts, 0, f), c, { sw:Math.max(4.6, u * (cnt[e] > 1 && k > 1 ? .52 : .36)), z:1, o:op * (cnt[e] > 1 && k > 1 ? .55 : 1), soft:true }));
      if(o.nums === false || f < .55) return; const wh = cnt[e] === 1 ? numAt(N, P, e) : (k - .5) / cnt[e] * .7 + .15, own = fromE(N, P, e, N.E[e][0]), p = atPl(own, wh), g = seg(f, .55, 1), fs = Math.max(10.5, u * .78), r = fs * .8;
      sp.push({ t:"cir", k:key + "b" + i, x:p[0], y:p[1], r, c:"#fff", fill:c, sw:1.6, o:op * g, z:4 }, txS(key + "t" + i, p[0], p[1] + fs * .35, String(i + 1), { fs, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * g }));
    });
    if(o.pin !== false){ const p = posW(N, P, W, tt); if(o.disc) discS(sp, key + "p", p, (o.r || vR()) * 1.02, op); else pinS(sp, key + "p", [p[0], p[1] - (o.r || vR()) * .82], { o:op }); }
  }
  const oddS = (sp, key, N, P, t, o) => { const u = G.u; oddN(N).forEach((v, i) => { if(t > .003) sp.push({ t:"cir", k:key + v, x:P[v][0], y:P[v][1], r:((o && o.r) || vR()) + u * .34 * t, c:COL.step, sw:u * .24, o:t, z:2 }); }); };
  function inkE(N, P, at, e, p){ const L = fromE(N, P, e, at); let best = [0, 1e9], n = L.length - 1; for(let i = 0; i < n; i++){ const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); if(d < best[1]) best = [(i + t) / n, d]; } return best; }
