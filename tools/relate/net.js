  /* ================= relate/net.js: networks (the Networks series) =================
     After stage.js and steps.js. A network is { n, E:[[a, b, bend?], …] }: vertices are 0, 1, 2 …; a loop is [a, a]; two edges between the same vertices are two entries.
       words      NT("ABCD", "AB AB BC DD") reads one written with letters · joinsH(N, nm) A–B, A–C as HTML · LET the letters
       what is so degN every degree (a loop counts twice) · oddN the odd ones · inc(N, v) its edges [i, the other end, side] · piecesN which piece each vertex is in ({ p, c }) · dropN(N, v) without that vertex's edges
                  walkN(N) "circuit", "trail" or "" (every edge once?) · routeN(N, s) one such walk, as edges · bestN(N) the longest walk that uses no edge twice · sameN(A, B) a matching, or null · sigN
       places     a place is [x, y] from 0 to 1. ringP(n), spots: SPOTS[n] ways to set out n vertices · okLay(N, P) no vertex sits on an edge · crossN(N, P) how many crossings · layN(N, o) a good way to set it out, laidOut(N, P) a different one
                  fitP(P, box) onto the board
       pictures   edgeP(N, P, i) the 25 points of an edge from its first vertex to its second (a loop is a small ring; edges between the same two vertices bend apart)
                  netS(sp, key, N, P, o) draws it · endS(sp, key, N, P, v, t, o) counts the edge ends at a vertex · tagS a number beside a vertex · miniN(N, P, o) a small one to choose from
                  nearV, nearE what is under the finger
       questions  askD(q, [[words, reason], …]) the first is right · Yes · netAdd(add, q) wraps the kit's add: the choices are mixed
     ================= */
  const LET = "ABCDEFGHIJ", LET2 = "PQRSTUVW";
  function NT(names, s){ const id = c => names.indexOf(c); return { n:names.length, E:s.split(/\s+/).filter(Boolean).map(e => [id(e[0]), id(e[1])]) }; }
  const cpN = N => ({ n:N.n, E:N.E.map(e => e.slice()) });
  const degN = N => { const d = new Array(N.n).fill(0); N.E.forEach(([a, b]) => { d[a]++; d[b]++; }); return d; };
  const oddN = N => degN(N).map((d, i) => d % 2 ? i : -1).filter(i => i >= 0);
  const inc = (N, v) => { const L = []; N.E.forEach(([a, b], i) => { if(a === v) L.push([i, b, 0]); if(b === v) L.push([i, a, 1]); }); return L; };
  const joined = (N, a, b) => N.E.filter(e => e[0] === a && e[1] === b || e[0] === b && e[1] === a).length;
  function piecesN(N, skip){ const p = new Array(N.n).fill(-1); let c = 0; for(let s = 0; s < N.n; s++){ if(p[s] >= 0 || skip && skip.has(s)) continue; const Q_ = [s]; p[s] = c; while(Q_.length){ const v = Q_.pop(); inc(N, v).forEach(([, w]) => { if(p[w] < 0 && !(skip && skip.has(w))){ p[w] = c; Q_.push(w); } }); } c++; } return { p, c }; }
  const dropN = (N, v) => ({ n:N.n, E:N.E.filter(e => e[0] !== v && e[1] !== v) });
  /* every edge once? All the edges in one piece, and no odd vertices (back to the start) or two (from one of them to the other) */
  function walkN(N){ const d = degN(N), P = piecesN(N), S_ = new Set(P.p.filter((c, i) => d[i])); if(S_.size > 1) return ""; const o = oddN(N).length; return o === 0 ? "circuit" : o === 2 ? "trail" : ""; }
  function routeN(N, s){
    if(!walkN(N)) return null; const o = oddN(N); if(s == null) s = o.length ? o[0] : N.E[0][0]; if(o.length && !o.includes(s)) return null;
    const used = new Set(), st = [[s, -1]], out = []; while(st.length){ const [v, e] = st[st.length - 1], nx = inc(N, v).find(([i]) => !used.has(i)); if(nx){ used.add(nx[0]); st.push([nx[1], nx[0]]); } else { st.pop(); if(e >= 0) out.push(e); } }
    out.reverse(); return { s, e:out };
  }
  /* the longest walk with no edge twice, by trying them all (small networks only) */
  function bestN(N){ let best = { s:0, e:[] }; const go = (s, v, L, U) => { if(L.length > best.e.length) best = { s, e:L.slice() }; if(best.e.length === N.E.length) return; const seen = new Set(); inc(N, v).forEach(([i, w]) => { if(U.has(i) || seen.has(w)) return; seen.add(w); U.add(i); L.push(i); go(s, w, L, U); L.pop(); U.delete(i); }); }; for(let s = 0; s < N.n && best.e.length < N.E.length; s++) go(s, s, [], new Set()); return best; }
  const matN = N => { const M = [...Array(N.n)].map(() => new Array(N.n).fill(0)); N.E.forEach(([a, b]) => { M[a][b]++; if(a !== b) M[b][a]++; }); return M; };
  /* a matching m (vertex v of A goes with m[v] of B), or null. all:true gives every one */
  function sameN(A, B, all){
    if(A.n !== B.n || A.E.length !== B.E.length) return all ? [] : null; const a = degN(A), b = degN(B), MA = matN(A), MB = matN(B), m = [], used = new Set(), out = [];
    const go = i => { if(i === A.n){ out.push(m.slice()); return !all; } for(let j = 0; j < B.n; j++){ if(used.has(j) || a[i] !== b[j] || MA[i][i] !== MB[j][j]) continue; let ok = true; for(let k = 0; k < i && ok; k++) ok = MA[i][k] === MB[j][m[k]]; if(!ok) continue; used.add(j); m[i] = j; if(go(i + 1)) return true; used.delete(j); } return false; };
    go(0); return all ? out : out[0] || null;
  }
  const sortD = d => d.slice().sort((x, y) => y - x), sigN = N => N.n + ":" + N.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])].join("-")).sort().join(",");
  const permN = (N, m) => ({ n:N.n, E:N.E.map(e => [m[e[0]], m[e[1]]].concat(e.slice(2))) });
  const joinsH = (N, nm) => N.E.map(e => [e[0], e[1]].sort((x, y) => x - y)).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([a, b]) => `<span class="nw">${esc(nm[a])}–${esc(nm[b])}</span>`).join(", ");

  /* ---------------- where the vertices go ---------------- */
  const ringP = (n, r0, k) => [...Array(n).keys()].map(i => { const a = (r0 == null ? -90 : r0) * Math.PI / 180 + i * 2 * Math.PI / n; return [.5 + (k || .5) * Math.cos(a), .5 + (k || .5) * Math.sin(a)]; });
  const SPOTS = {
    1:[[[.5, .5]]], 2:[[[.1, .5], [.9, .5]]], 3:[ringP(3), [[0, .9], [.5, .2], [1, .8]]],
    4:[[[0, 0], [1, 0], [1, 1], [0, 1]], [[.5, 0], [1, .55], [.5, 1], [0, .45]], [[.5, 0], [1, 1], [0, 1], [.5, .6]], [[0, .2], [.36, .95], [.66, .05], [1, .8]]],
    5:[ringP(5), [[0, 0], [1, 0], [1, 1], [0, 1], [.5, .46]], [[.5, 0], [1, .4], [1, 1], [0, 1], [0, .4]], [[0, .1], [.25, .95], [.5, .15], [.75, .9], [1, .2]], [[0, .5], [.34, 0], [.38, 1], [.72, .36], [1, .86]]],
    6:[ringP(6, 0), [[0, .06], [.5, 0], [1, .06], [0, .94], [.5, 1], [1, .94]], [[.5, 0], [1, 1], [0, 1], [.5, .42], [.68, .76], [.32, .76]], ringP(5).concat([[.5, .53]]), [[0, .3], [.3, 1], [.36, 0], [.68, .92], [.72, .12], [1, .66]]],
    7:[ringP(7), ringP(6, 0).concat([[.52, .47]]), [[0, .5], [.26, 0], [.28, 1], [.56, .44], [.76, 0], [.8, 1], [1, .5]]],
    8:[ringP(8, -67.5), ringP(7).concat([[.5, .52]]), [[0, 0], [.34, .1], [.68, 0], [1, .12], [0, 1], [.33, .88], [.66, 1], [1, .86]]]
  };
  /* no vertex sits on (or close to) an edge that isn't its own */
  function okLay(N, P, m){ m = m || .11; for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) if(dist(P[i], P[j]) < .22) return false; return N.E.every(([a, b]) => a === b || P.every((p, v) => v === a || v === b || dSegU(p, P[a], P[b]) >= m)); }
  const dSegU = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const sideU = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const crossU = (a, b, c, d) => sideU(a, b, c) * sideU(a, b, d) < -1e-9 && sideU(c, d, a) * sideU(c, d, b) < -1e-9;
  function crossN(N, P){ let n = 0; N.E.forEach(([a, b], i) => { if(a === b) return; for(let j = 0; j < i; j++){ const [c, d] = N.E[j]; if(c === d || a === c || a === d || b === c || b === d) continue; if(crossU(P[a], P[b], P[c], P[d])) n++; } }); return n; }
  /* o.R a random source, o.not places it must not look like (o.notN: the network there, if it is numbered another way), o.many: as tangled as it can be, o.top how many tries. The fewest crossings win, unless many */
  function layN(N, o){
    o = o || {}; const R = o.R || Math.random, T = SPOTS[N.n] || [ringP(N.n)]; let best = null, bs = 1e9;
    for(let i = 0; i < (o.top || 260); i++){
      const S_ = T[Math.floor(R() * T.length)], p = [...S_.keys()]; for(let j = p.length - 1; j > 0; j--){ const k = Math.floor(R() * (j + 1)); [p[j], p[k]] = [p[k], p[j]]; }
      const P = p.map(j => S_[j].slice()); if(!okLay(N, P)) continue; if(o.not && !unlike(o.notN || N, o.not, N, P)) continue;
      const c = crossN(N, P), s = (o.many ? Math.abs(c - o.many) : c) + R() * .5; if(s < bs){ bs = s; best = P; } if(s < .5 && i > 30) break;
    }
    return best || ringP(N.n);
  }
  /* do two drawings look different? The places, and which places are joined, whoever is at each one. Turned over or upside down is still the same picture */
  function unlike(N, P, M, Q_){ const key = (N_, P_, fx, fy) => N_.E.map(([a, b]) => [a, b].map(v => [Math.round((fx ? 1 - P_[v][0] : P_[v][0]) * 5), Math.round((fy ? 1 - P_[v][1] : P_[v][1]) * 5)].join()).sort().join(">")).sort().join("|"), k = key(M, Q_); return ![[0, 0], [1, 0], [0, 1], [1, 1]].some(([x, y]) => key(N, P, x, y) === k) && !nearL(N, P, M, Q_, .2); }
  /* could every dot stay close to where it is? L: how close */
  function nearL(N, P, M, Q_, L){ return sameN(N, M, true).some(m => [[0, 0], [1, 0], [0, 1], [1, 1]].some(([x, y]) => P.every((p, v) => Math.hypot((x ? 1 - p[0] : p[0]) - Q_[m[v]][0], (y ? 1 - p[1] : p[1]) - Q_[m[v]][1]) < L))); }
  /* the places, in a box on the board: stretched to fit, but never more than top times as wide as it is tall */
  function fitP(P, b, top){ let w = b.w, h = b.h; const m = top || 1.7; if(w > h * m) w = h * m; if(h > w * 1.25) h = w * 1.25; const x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2; return P.map(p => [x + p[0] * w, y + p[1] * h]); }

  /* ---------------- the picture ---------------- */
  const NSEG = 24, qBez = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; }, cBez = (a, c, d, b, t) => { const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t; return [p * a[0] + q * c[0] + r * d[0] + s * b[0], p * a[1] + q * c[1] + r * d[1] + s * b[1]]; };
  const vR = () => G.u * .92;
  function edgeP(N, P, i, o){
    const [a, b, bend] = N.E[i], T = [...Array(NSEG + 1).keys()].map(t => t / NSEG), gap = (o && o.gap) || G.u * 1.25;
    if(a === b){   // a loop leans away from the middle, and from the other edges
      const c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], nth = N.E.slice(0, i).filter(e => e[0] === a && e[1] === a).length, p = P[a];
      let g = bend != null ? bend : dist(c, p) < 2 ? -Math.PI / 2 : Math.atan2(p[1] - c[1], p[0] - c[0]); g += nth * 1.25;
      const L = G.u * 4.1 * ((o && o.lk) || 1), s = .56, c1 = [p[0] + L * Math.cos(g - s), p[1] + L * Math.sin(g - s)], c2 = [p[0] + L * Math.cos(g + s), p[1] + L * Math.sin(g + s)]; return T.map(t => cBez(p, c1, c2, p, t));
    }
    const lo = Math.min(a, b), hi = Math.max(a, b), same = [...N.E.keys()].filter(j => Math.min(...N.E[j].slice(0, 2)) === lo && Math.max(...N.E[j].slice(0, 2)) === hi), k = same.indexOf(i), p = P[lo], q = P[hi], d = dist(p, q) || 1;
    const off = (k - (same.length - 1) / 2) * Math.min(gap, d * .3) * 2 + (bend || 0) * d, n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d], m = [(p[0] + q[0]) / 2 + 2 * off * n[0], (p[1] + q[1]) / 2 + 2 * off * n[1]], L = T.map(t => qBez(p, m, q, t));
    return a === lo ? L : L.reverse();
  }
  /* the point on an edge that is r from where it starts, and the middle of it */
  function alongP(pts, r){ for(let i = 1; i < pts.length; i++) if(dist(pts[i], pts[0]) >= r){ const a = dist(pts[i - 1], pts[0]), b = dist(pts[i], pts[0]); return lerp2(pts[i - 1], pts[i], clamp((r - a) / (b - a || 1), 0, 1)); } return pts[pts.length >> 1]; }
  const midP = pts => pts[pts.length >> 1], partP = (pts, a, b) => { const n = pts.length - 1, at = t => { const x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return lerp2(pts[i], pts[i + 1], x - i); }, L = [at(a)]; for(let i = 0; i <= n; i++) if(i / n > a + 1e-6 && i / n < b - 1e-6) L.push(pts[i]); L.push(at(b)); return L; };
  /* o: nm the names in the vertices (none: plain dots) · r how big · o opacity · vo(v), eo(i) one vertex or edge · vc(v), vf(v) its edge and fill · ec(i), ew(i) an edge's colour and thickness · part f: only the two ends of every edge, up to f of the way · z the layer of the edges */
  function netS(sp, key, N, P, o){
    o = o || {}; const u = G.u, r = o.r || (o.nm ? vR() : u * .42), op = o.o == null ? 1 : o.o; if(op <= .003) return;
    N.E.forEach((e, i) => {
      const a = op * (o.eo ? o.eo(i) : 1), c = o.ec && o.ec(i) || COL.line, sw = (o.ew && o.ew(i) || 1) * Math.max(2.6, u * .19), pts = edgeP(N, P, i, o); if(a <= .003) return;
      if(o.part != null && o.part < .5){ sp.push(plS(key + "e" + i, partP(pts, 0, o.part), c, { sw, z:o.z || 1, o:a, soft:o.soft }), plS(key + "f" + i, partP(pts, 1 - o.part, 1), c, { sw, z:o.z || 1, o:a, soft:o.soft })); return; }
      sp.push(plS(key + "e" + i, pts, c, { sw, z:o.z || 1, o:a, soft:o.soft }));
    });
    P.forEach((p, v) => {
      const a = op * (o.vo ? o.vo(v) : 1); if(a <= .003 || v >= N.n) return; const c = o.vc && o.vc(v) || COL.tealD, f = o.vf && o.vf(v) || (o.nm ? "#fff" : c);
      sp.push({ t:"cir", k:key + "v" + v, x:p[0], y:p[1], r, c, fill:f, sw:Math.max(2, u * .15), o:a, z:3, keep:a > .3 ? { x0:p[0] - r, x1:p[0] + r, y0:p[1] - r, y1:p[1] + r } : null });
      if(o.nm && o.nm[v] != null) sp.push(txS(key + "n" + v, p[0], p[1] + r * .4, o.nm[v], { fs:r * 1.16, cls:"ui", c:o.nc && o.nc(v) || COL.ink, fix:true, halo:false, z:4, o:a, own:true }));
    });
  }
  /* the edge ends at vertex v, numbered one after the other as t goes from 0 to 1, clockwise from the top */
  function endsAt(N, P, v, o){
    const r = (o && o.r || vR()) + G.u * .95, u = G.u, L = inc(N, v).map(([i, , s]) => { const e = edgeP(N, P, i, o), pts = s ? e.slice().reverse() : e, p = alongP(pts, r); return { i, s, p, pts, a:(Math.atan2(p[0] - P[v][0], -(p[1] - P[v][1])) + 2 * Math.PI) % (2 * Math.PI) }; }).sort((x, y) => x.a - y.a);
    L.forEach((z, j) => { for(let k = 0, q = r; k < 14 && L.slice(0, j).some(w => dist(w.p, z.p) < u * 1.32); k++){ q += u * .3; const p = alongP(z.pts, q); if(dist(p, P[v]) < q - u * .1) break; z.p = p; } }); return L;   // edges that leave close together: the numbers step outwards
  }
  function endS(sp, key, N, P, v, t, o){ const L = endsAt(N, P, v, o), u = G.u; L.forEach((z, j) => { const f = seg(t * L.length, j, j + .7); if(f <= 0) return; const r = u * .62 * (.5 + .5 * f); sp.push({ t:"cir", k:key + "c" + j, x:z.p[0], y:z.p[1], r, c:"#fff", fill:COL.step, sw:1.6, o:f * ((o && o.o) == null ? 1 : o.o), z:4, keep:{ x0:z.p[0] - r, x1:z.p[0] + r, y0:z.p[1] - r, y1:z.p[1] + r } }, txS(key + "t" + j, z.p[0], z.p[1] + u * .27, String(j + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:f * ((o && o.o) == null ? 1 : o.o) })); }); }
  /* a number beside a vertex: outside the network if it can be */
  function tagS(sp, key, N, P, v, h, o){
    o = o || {}; const u = G.u, r = o.r || vR(), c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], p = P[v], fs = o.fs || u * .95, D = r + fs * .85;
    const A = inc(N, v).map(([i, , s]) => { const pts = edgeP(N, P, i, o), q = alongP(s ? pts.slice().reverse() : pts, D); return Math.atan2(q[1] - p[1], q[0] - p[0]); }), out = Math.atan2(p[1] - c[1], p[0] - c[0]);
    const dA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }, sc = g => (A.length ? Math.min(1.3, ...A.map(a => dA(a, g))) : 1.3) - (dist(c, p) > 2 ? dA(g, out) * .1 : 0);
    const G_ = [...Array(16).keys()].map(i => i * Math.PI / 8).sort((x, y) => sc(y) - sc(x)), wd = Math.max(D * 1.06, r + fs * .3 + txW(h, fs, "ui") / 2), at = g => ({ x:p[0] + wd * Math.cos(g), y:p[1] + D * Math.sin(g) + fs * .34 });
    sp.push(txS(key, at(G_[0]).x, at(G_[0]).y, h, Object.assign({ fs, cls:"ui", c:COL.times, z:4, pri:6, alts:G_.slice(1, 7).map(at) }, o.t || {})));
  }
  /* a small network to choose from */
  function miniN(N, P, o){ o = o || {}; const sv = { u:G.u }, W = o.W || 120, H = o.H || 82; G.u = o.u || 9; let s = ""; try { const Q_ = fitP(P, { x:16, y:14, w:W - 32, h:H - 28 }, 2), r = o.nm ? 8 : 4.6; N.E.forEach((e, i) => { s += `<path d="M${edgeP(N, Q_, i, { gap:9, lk:.8 }).map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`; }); Q_.forEach((p, v) => { s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${o.nm ? "#fff" : COL.tealD}" stroke="${COL.tealD}" stroke-width="2"/>${o.nm ? `<text x="${f1(p[0])}" y="${f1(p[1] + 3.6)}" font-size="10" text-anchor="middle" class="ui" fill="${COL.ink}">${esc(o.nm[v])}</text>` : ""}`; }); } finally { G.u = sv.u; } return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`; }
  const nearV = (P, p, r) => P.map((q, v) => [v, dist(p, q)]).filter(z => z[1] <= (r || Math.max(vR() * 1.5, 24))).sort((x, y) => x[1] - y[1]).map(z => z[0])[0];
  const nearE = (N, P, p, r, o) => N.E.map((e, i) => { const pts = edgeP(N, P, i, o); return [i, Math.min(...pts.slice(1).map((q, j) => dSeg(p, pts[j], q)))]; }).filter(z => z[1] <= (r || 18)).sort((x, y) => x[1] - y[1]).map(z => z[0])[0];

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsN(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsN(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  function netAdd(add0, q){ return (id, t, tip, o) => { if(o && o.ask && !o.ask.keep) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); }; }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){ let b; if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
     else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7))); G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b; }
  const insetB = (b, x, y) => ({ x:b.x + x, y:b.y + y, w:Math.max(40, b.w - 2 * x), h:Math.max(40, b.h - 2 * y) });
