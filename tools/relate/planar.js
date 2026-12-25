  /* ================= relate/planar.js: crossings, faces and planar drawings (the Networks series) =================
     After net.js and netmake.js. Places are [x, y], from 0 to 1 or on the board; a drawing with bends has one list of points for each edge.
       crossings  xL(N, P) every crossing of a drawing with straight edges [[i, j, point], …] · onL(N, P, m) vertices that sit on an edge they don't belong to · cleanP(N, P) nothing crosses and nothing touches
       planar?    isPlanar(N) could it be drawn with no crossings? (true or false, exact: it looks for the five towns or the three houses inside it) · flatP(N) places with no crossings, or null · fewP(N) as few crossings as it finds
                  genPl(n, m, o) a random planar network in one piece { N, P } · tangP(N, P, k, lo, hi) the same network with k vertices moved, and from lo to hi crossings
       faces      linesP(N, P) its edges as lists of points · facesD(n, E, C) → { f how many, L:[{ pts, area, he, V }], outer, comp, pieces } the regions, with the outside last · faceAt(F, p) the one under a finger · facePath(F, i, box) its outline, to be painted
                  spotF(F, i, C, box) the roomiest place in it, for a number
       by hand    tidyL(pts, a, b, r) a line that was drawn, from vertex to vertex, with its loops taken out · hitL(L, C, ends, r) where it crosses the others · routeL(a, b, P, C, ends, o) a way through that crosses nothing, or null
       a ball     ballS(sp, key, C, F, o) the drawing wrapped round a ball and turned
     ================= */
  const segX = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if(Math.abs(k) < 1e-14) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k; return t < 0 || t > 1 || u < 0 || u > 1 ? null : [a[0] + t * r[0], a[1] + t * r[1]]; };
  const apart = (e, f) => e[0] !== f[0] && e[0] !== f[1] && e[1] !== f[0] && e[1] !== f[1];
  function xL(N, P){ const L = []; N.E.forEach((e, i) => { if(e[0] === e[1]) return; for(let j = 0; j < i; j++){ const f = N.E[j]; if(f[0] === f[1] || !apart(e, f)) continue; if(crossU(P[e[0]], P[e[1]], P[f[0]], P[f[1]])) L.push([j, i, segX(P[e[0]], P[e[1]], P[f[0]], P[f[1]])]); } }); return L.filter(z => z[2]); }
  const onL = (N, P, m) => { const L = []; N.E.forEach((e, i) => { if(e[0] !== e[1]) P.forEach((p, v) => { if(v < N.n && v !== e[0] && v !== e[1] && dSegU(p, P[e[0]], P[e[1]]) < m) L.push([v, i]); }); }); return L; };
  const nearVV = (N, P, m) => { for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) if(dist(P[i], P[j]) < m) return [j, i]; return null; };
  const cleanP = (N, P, m) => !crossN(N, P) && !onL(N, P, m == null ? .035 : m).length && !nearVV(N, P, .08);

  /* ---------------- could it ever be drawn with no crossings? ----------------
     A network can't exactly when the five towns (all joined) or the three houses are inside it: take edges out, or shrink one to nothing, and you get there. */
  const PLM = new Map();
  function isPlanar(N){
    const simp = (n, E) => {   // no loops, no doubles, no loose ends; a vertex in the middle of a line goes
      let S_ = new Set(E.filter(e => e[0] !== e[1]).map(e => Math.min(e[0], e[1]) * 16 + Math.max(e[0], e[1])));
      for(;;){ const d = {}; S_.forEach(k => { const a = k >> 4, b = k & 15; (d[a] = d[a] || []).push(b); (d[b] = d[b] || []).push(a); }); const v = Object.keys(d).map(Number).find(x => d[x].length <= 2); if(v == null) return { S:S_, d }; const [p, q] = d[v]; S_ = new Set([...S_].filter(k => (k >> 4) !== v && (k & 15) !== v)); if(q != null) S_.add(Math.min(p, q) * 16 + Math.max(p, q)); }
    };
    const go = E => { const { S:S_, d } = simp(0, E), V = Object.keys(d).map(Number), n = V.length, m = S_.size; if(n <= 4) return true; if(m > 3 * n - 6) return false; if(m < 9) return true; const key = [...S_].sort((a, b) => a - b).join(); if(PLM.has(key)) return PLM.get(key);
      let ok = true; const L = [...S_].map(k => [k >> 4, k & 15]);
      if(n === 6 && m === 9 && V.every(v => d[v].length === 3)){ const A = d[V[0]], B = V.filter(v => !A.includes(v)); if(B.every(b => A.every(a => d[b].includes(a)))) ok = false; }
      if(ok) for(let i = 0; i < L.length && ok; i++){ const [a, b] = L[i], R = L.filter((x, j) => j !== i); if(!go(R)) ok = false; else if(!go(R.map(([x, y]) => [x === b ? a : x, y === b ? a : y]))) ok = false; }
      PLM.set(key, ok); return ok; };
    return go(N.E.map(e => [e[0], e[1]]));
  }

  /* ---------------- where to put the dots ---------------- */
  const roomP = (N, P) => { let q = 1; for(let i = 0; i < N.n; i++) for(let j = 0; j < i; j++) q = Math.min(q, dist(P[i], P[j]) * .62); N.E.forEach(e => { if(e[0] !== e[1]) for(let v = 0; v < N.n; v++) if(v !== e[0] && v !== e[1]) q = Math.min(q, dSegU(P[v], P[e[0]], P[e[1]])); }); return q; };
  /* move one dot at a time, and keep what is better: fewer crossings first, then more room */
  function easeP(N, P0, o){
    o = o || {}; const R = o.R || Math.random, T = o.top || 2600; let P = P0.map(p => p.slice()), c = crossN(N, P), q = roomP(N, P), best = [c, q, P.map(p => p.slice())];
    for(let t = 0; t < T; t++){ const v = Math.floor(R() * N.n), was = P[v], w = c ? 1 : .34 * (1 - t / T) + .03, p = c || R() < .1 ? [R(), R()] : [clamp(was[0] + (R() - .5) * w, 0, 1), clamp(was[1] + (R() - .5) * w, 0, 1)]; P[v] = p; const c2 = crossN(N, P), q2 = roomP(N, P); if(c2 < c || c2 === c && (q2 >= q || R() < (c ? .3 : .01)) || c2 === c + 1 && c && R() < .06){ c = c2; q = q2; if(c < best[0] || c === best[0] && q > best[1]) best = [c, q, P.map(x => x.slice())]; } else P[v] = was; if(o.stop && !best[0] && best[1] > o.stop) break; }
    return best;
  }
  function flatP(N, o){ if(!isPlanar(N)) return null; let b = null; for(let i = 0; i < 14; i++){ const z = easeP(N, i % 2 ? ringQ(N.n) : [...Array(N.n)].map(() => [Math.random(), Math.random()]), Object.assign({ top:3000, stop:.17 }, o || {})); if(!z[0] && (!b || z[1] > b[1])) b = z; if(b && b[1] > .1 && i > 1 || b && b[1] > .14) break; } return b ? spreadP(b[2]) : null; }
  function fewP(N){ let b = null; for(let i = 0; i < 6; i++){ const z = easeP(N, ringQ(N.n), { top:2200 }); if(!b || z[0] < b[0] || z[0] === b[0] && z[1] > b[1]) b = z; } return spreadP(b[2]); }
  /* use all the room: from 0 to 1 both ways (a line stays a line) */
  function spreadP(P){ const m = i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], X = m(0), Y = m(1), f = (v, [a, b]) => b - a < .05 ? .5 : (v - a) / (b - a); return P.map(p => [f(p[0], X), f(p[1], Y)]); }
  /* a planar network in one piece: dots first, then edges that cross nothing. o.loose: this many loose ends at least */
  function genPl(n, m, o){
    o = o || {}; for(let t = 0; t < 400; t++){
      const P = []; for(let k = 0; k < 400 && P.length < n; k++){ const p = [Math.random(), Math.random()]; if(P.every(q => dist(p, q) > (n > 6 ? .3 : .36))) P.push(p); } if(P.length < n) continue; const Q_ = spreadP(P), N = { n, E:[] }, prs = []; for(let a = 0; a < n; a++) for(let b = a + 1; b < n; b++) prs.push([a, b]);
      const ok = e => { const M = { n, E:N.E.concat([e]) }; return !crossN(M, Q_) && !onL({ n, E:[e] }, Q_, .13).length; };
      const near = prs.slice().sort((x, y) => dist(Q_[x[0]], Q_[x[1]]) - dist(Q_[y[0]], Q_[y[1]]) + (Math.random() - .5) * .3); near.forEach(e => { if(piecesN(N).p[e[0]] !== piecesN(N).p[e[1]] && ok(e)) N.E.push(e); }); if(N.E.length !== n - 1) continue;
      shuffle(prs).forEach(e => { if(N.E.length < m && !joined(N, e[0], e[1]) && ok(e)) N.E.push(e); }); if(N.E.length !== m) continue; const d = degN(N), l = d.filter(x => x === 1).length; if(o.loose != null && (o.loose ? l < o.loose : l > 0) || Math.max(...d) > (o.max || 5)) continue; if(roomP(N, Q_) < .1) continue;
      const p = shuffle([...Array(n).keys()]), R = []; p.forEach((w, v) => { R[w] = Q_[v]; }); const M = permN(N, p); M.E = M.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); return { N:M, P:r2(R) };
    } return null;
  }
  /* tangle it: k of the dots go somewhere else */
  function tangP(N, P, k, lo, hi){ for(let t = 0; t < 900; t++){ const V = shuffle([...Array(N.n).keys()]).slice(0, k), Q_ = P.map(p => p.slice()); if(k > 1 && t % 2){ V.forEach((v, i) => { Q_[v] = P[V[(i + 1) % k]].slice(); }); } else V.forEach(v => { Q_[v] = [Math.random(), Math.random()]; }); const c = crossN(N, Q_); if(c < lo || c > hi || onL(N, Q_, .1).length || nearVV(N, Q_, .26)) continue; const X = xL(N, Q_).map(z => z[2]); if(X.some((p, i) => X.slice(0, i).some(q => dist(p, q) < .085) || Q_.some(q => dist(p, q) < .11))) continue; return { P:r2(Q_), V:V.sort((a, b) => a - b), c }; } return null; }
  /* can it be untangled by moving only this one? Where to, or null */
  function oneP(N, P, v, m){ let b = null; for(let i = 0; i <= 28; i++) for(let j = 0; j <= 28; j++){ const Q_ = P.map(p => p.slice()); Q_[v] = [i / 28, j / 28]; if(crossN(N, Q_)) continue; const q = roomP(N, Q_); if(!b || q > b[1]) b = [Q_[v], q]; } return b && b[1] > (m || 0) ? b : null; }

  /* ---------------- faces ---------------- */
  const linesP = (N, P) => N.E.map(e => [P[e[0]], P[e[1]]]);
  const areaS = p => { let s = 0; for(let i = 0; i < p.length; i++){ const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const inPoly = (p, L) => { let c = false; for(let i = 0, j = L.length - 1; i < L.length; j = i++){ const a = L[i], b = L[j]; if((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /* go along an edge, and at each vertex turn into the next edge round: every edge is walked twice, once on each side */
  function facesD(n, E, C, P){
    const he = []; E.forEach((e, i) => { const p = C[i], q = p.slice().reverse(); he.push({ i, a:e[0], b:e[1], pts:p }, { i, a:e[1], b:e[0], pts:q }); });
    const L0 = Math.min(...C.map(p => p.reduce((s, x, k) => k ? s + dist(x, p[k - 1]) : 0, 0)), 1e9) * .12, dirA = p => { const q = alongP(p, L0); return Math.atan2(q[1] - p[0][1], q[0] - p[0][0]); }, out = [...Array(n)].map(() => []); he.forEach((h, k) => { h.g = dirA(h.pts); out[h.a].push(k); }); out.forEach(L => L.sort((x, y) => he[x].g - he[y].g));
    const nx = k => { const r = k ^ 1, L = out[he[r].a], j = L.indexOf(r); return L[(j + L.length - 1) % L.length]; }, seen = new Set(), cyc = [], cp = piecesN({ n, E });
    he.forEach((h, k) => { if(seen.has(k)) return; const H = []; let j = k; do { seen.add(j); H.push(j); j = nx(j); } while(j !== k); const pts = H.flatMap(x => he[x].pts.slice(0, -1)); cyc.push({ he:H, pts, area:areaS(pts), V:H.map(x => he[x].a), comp:cp.p[he[H[0]].a] }); });
    const inner = [], outs = {}; for(let c = 0; c < cp.c; c++){ const L = cyc.filter(z => z.comp === c); if(!L.length) continue; const o = L.reduce((a, b) => b.area < a.area ? b : a); outs[c] = o; L.forEach(z => { if(z !== o) inner.push(z); }); }
    inner.sort((a, b) => Math.min(...a.V) - Math.min(...b.V) || b.area - a.area); const at = p => { let b = -1; inner.forEach((z, i) => { if(inPoly(p, z.pts) && (b < 0 || z.area < inner[b].area)) b = i; }); return b; };
    /* a piece that sits inside a face of another one makes a hole in it */
    const holes = inner.map(() => []), free = []; Object.entries(outs).forEach(([c, o]) => { const v = o.V[0], p = P ? P[v] : he[o.he[0]].pts[0]; let b = -1; inner.forEach((z, i) => { if(z.comp !== +c && inPoly(p, z.pts) && (b < 0 || z.area < inner[b].area)) b = i; }); (b < 0 ? free : holes[b]).push(o); });
    const L = inner.map((z, i) => Object.assign(z, { holes:holes[i] })); L.push({ out:true, pts:[], holes:free, he:free.flatMap(o => o.he), V:[...new Set(free.flatMap(o => o.V))], area:0 }); return { f:L.length, L, outer:L.length - 1, comp:cp.p, pieces:cp.c, at };
  }
  const faceAt = (F, p) => { const i = F.at(p); return i < 0 ? F.outer : i; };
  const dOf = p => p.length ? "M" + p.map(q => f1(q[0]) + " " + f1(q[1])).join("L") + "Z" : "";
  const facePath = (F, i, b) => (F.L[i].out ? `M${f1(b.x)} ${f1(b.y)}H${f1(b.x + b.w)}V${f1(b.y + b.h)}H${f1(b.x)}Z` : dOf(F.L[i].pts)) + F.L[i].holes.map(o => dOf(o.pts)).join("");
  /* the roomiest place in a face */
  function spotF(F, i, C, b){
    const z = F.L[i], S_ = C.flatMap(p => p.slice(1).map((q, k) => [p[k], q])), x0 = z.out ? b.x : Math.min(...z.pts.map(p => p[0])), x1 = z.out ? b.x + b.w : Math.max(...z.pts.map(p => p[0])), y0 = z.out ? b.y : Math.min(...z.pts.map(p => p[1])), y1 = z.out ? b.y + b.h : Math.max(...z.pts.map(p => p[1])); let best = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, c = best;
    for(let r = 0; r < 3; r++){ const n = r ? 8 : 18; for(let s = 0; s <= n; s++) for(let t = 0; t <= n; t++){ const p = [c[0] - hx + 2 * hx * s / n, c[1] - hy + 2 * hy * t / n]; if(faceAt(F, p) !== i) continue; let d = Math.min(...S_.map(([a, q]) => dSegU(p, a, q))); if(z.out) d = Math.min(d, p[0] - b.x, b.x + b.w - p[0], p[1] - b.y, b.y + b.h - p[1]); if(d > bd){ bd = d; best = p; } } c = best; hx /= n / 2; hy /= n / 2; } return { p:best, r:bd };
  }

  /* ---------------- drawing an edge by hand ---------------- */
  const lenL = p => p.reduce((s, x, k) => k ? s + dist(x, p[k - 1]) : 0, 0);
  function evenL(p, n){ const L = lenL(p), out = [p[0].slice()]; let k = 1, d = 0; for(let i = 1; i < n; i++){ const w = L * i / n; while(k < p.length - 1 && d + dist(p[k], p[k - 1]) < w){ d += dist(p[k], p[k - 1]); k++; } const s = dist(p[k], p[k - 1]) || 1; out.push(lerp2(p[k - 1], p[k], clamp((w - d) / s, 0, 1))); } out.push(p[p.length - 1].slice()); return out; }
  function noLoops(p){ for(let g = 0; g < 40; g++){ let hit = false; for(let i = 0; i < p.length - 1 && !hit; i++) for(let j = p.length - 2; j > i + 1; j--){ const x = segX(p[i], p[i + 1], p[j], p[j + 1]); if(x){ p = p.slice(0, i + 1).concat([x], p.slice(j + 1)); hit = true; break; } } if(!hit) break; } return p; }
  /* the middle part of a line, outside the circles round its two ends */
  function coreL(p, a, b, r){ let i = 0; p.forEach((q, k) => { if(dist(q, a) < r) i = k + 1; }); let j = p.length - 1; for(let k = i; k < p.length; k++) if(dist(p[k], b) < r){ j = k - 1; break; } return p.slice(i, j + 1); }
  function tidyL(pts, a, b, r){ let c = coreL(pts, a, b, r); let p = noLoops([a].concat(c, [b])); if(p.length < 3) return [a.slice(), b.slice()]; p = evenL(p, 40); for(let g = 0; g < 3; g++) p = p.map((q, i) => i === 0 || i === p.length - 1 ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]); return noLoops(p); }
  /* where a line crosses the ones that are there. Two lines that share a vertex meet there, and that is not a crossing */
  function hitL(p, e, C, E, P, r){ const X = []; C.forEach((c, j) => { if(!c) return; const sh = [e[0], e[1]].filter(v => E[j].includes(v)).map(v => P[v]); for(let i = 1; i < p.length; i++) for(let k = 1; k < c.length; k++){ const x = segX(p[i - 1], p[i], c[k - 1], c[k]); if(x && sh.every(s => dist(s, x) > r)) X.push([j, x]); } }); return X; }
  const viaV = (p, e, P, r) => P.findIndex((q, v) => v !== e[0] && v !== e[1] && p.some((x, i) => i && dSegU(q, p[i - 1], x) < r));
  /* the best way through: over a grid, never across a line, and keeping clear of them. o: r round a vertex, b the box, cost: a crossing is allowed but costs this much, toll(p) extra for going this way (past a name, say) */
  function routeL(e, P, C, E, o){
    const { b, r } = o, nx = o.nx || 64, ny = Math.max(12, Math.round(nx * b.h / b.w)), hx = b.w / nx, hy = b.h / ny, id = (i, j) => j * (nx + 1) + i, pt = k => [b.x + (k % (nx + 1)) * hx, b.y + Math.floor(k / (nx + 1)) * hy], A = P[e[0]], B = P[e[1]], SG = []; C.forEach((c, j) => { if(c) for(let k = 1; k < c.length; k++) SG.push([c[k - 1], c[k], j]); });
    const near = q => { let d = 1e9; SG.forEach(s => { d = Math.min(d, dSegU(q, s[0], s[1])); }); return d; }, N_ = (nx + 1) * (ny + 1), D = new Float64Array(N_).fill(1e18), fr = new Int32Array(N_).fill(-1), nd = new Float64Array(N_).fill(-1), bad = new Int8Array(N_), done = new Uint8Array(N_), step = Math.hypot(hx, hy), sh = [A, B];
    const inf = k => { if(nd[k] < 0){ const q = pt(k); nd[k] = near(q); bad[k] = P.some((v, i) => i !== e[0] && i !== e[1] && dist(v, q) < r * 1.35) ? 1 : 0; } return nd[k]; };
    const xs = (p, q) => { let n = 0; SG.forEach(s => { const x = segX(p, q, s[0], s[1]); if(x){ const own = E[s[2]], c = [e[0], e[1]].filter(v => own.includes(v)).map(v => P[v]); if(c.every(v => dist(v, x) > r * .3)) n++; } }); return n; };
    const heap = [], push = (d, k) => { heap.push([d, k]); let i = heap.length - 1; while(i){ const p = (i - 1) >> 1; if(heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if(heap.length){ heap[0] = l; let i = 0; for(;;){ let c = 2 * i + 1; if(c >= heap.length) break; if(c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if(heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t; };
    for(let k = 0; k < N_; k++){ const q = pt(k), d = dist(q, A); if(d < r * 1.5 && d > r * .5){ if(xs(lerp2(A, q, .35), q)) continue; inf(k); if(bad[k]) continue; D[k] = d; push(d, k); } }
    let end = -1; while(heap.length){ const [d, k] = pop(); if(done[k]) continue; done[k] = 1; const q = pt(k), dB = dist(q, B); if(dB < r * 1.5 && dB > r * .3 && !xs(q, lerp2(B, q, .35))){ end = k; break; } const i0 = k % (nx + 1), j0 = Math.floor(k / (nx + 1));
      for(let di = -1; di <= 1; di++) for(let dj = -1; dj <= 1; dj++){ if(!di && !dj) continue; const i = i0 + di, j = j0 + dj; if(i < 0 || j < 0 || i > nx || j > ny) continue; const m = id(i, j); if(done[m]) continue; inf(m); if(bad[m]) continue; const p = pt(m), l = dist(p, q), at = sh.some(v => dist(v, p) < r * 2.6), c = nd[m] < step * 1.5 || nd[k] < step * 1.5 ? xs(q, p) : 0; if(c && !o.cost) continue; const w = d + l * (1 + (at ? .12 : .5) * Math.min(24, Math.pow(r * 1.2 / Math.max(nd[m], r * .12), 2)) + (o.toll ? o.toll(p) : 0)) + c * (o.cost || 0); if(w < D[m]){ D[m] = w; fr[m] = k; push(w, m); } } }
    if(end < 0) return null; const L = []; for(let k = end; k >= 0; k = fr[k]) L.push(pt(k)); L.reverse(); let p = [A].concat(L, [B]);
    const count = q => hitL(q, e, C, E, P, r * .3).length, base = count(p), smooth = (q, g) => { q = evenL(q, 44); for(let i = 0; i < g; i++) q = q.map((x, k) => k === 0 || k === q.length - 1 ? x : [(q[k - 1][0] + 2 * x[0] + q[k + 1][0]) / 4, (q[k - 1][1] + 2 * x[1] + q[k + 1][1]) / 4]); return q; };
    for(const g of [40, 22, 12, 6, 3, 1]){ const q = smooth(p, g); if(count(q) <= base && viaV(q, e, P, r * 1.1) < 0) return q; } return evenL(p, 44);
  }

  /* ---------------- round a ball ----------------
     The flat drawing is laid on a ball from its lowest point up, and the ball turns. m 0: flat, 1: a ball. o: { m, turn (degrees), c, R, C lines, F, col(i) a face's paint, o } */
  function ballS(sp, key, C, F, o){
    const { m, c, R } = o, D = o.D || R * 1.25, tr = (o.turn || 0) * Math.PI / 180, op = o.o == null ? 1 : o.o, ct = Math.cos(tr), st = Math.sin(tr);
    /* a point of the paper, d away from the middle, goes 2·atan(d ÷ D) round the ball from the front */
    const on = p => { const x = p[0] - c[0], y = p[1] - c[1], d = Math.hypot(x, y) || 1e-9, th = 2 * Math.atan(d / D) * m, k = m < .02 ? D / 2 * d / d : R, rr = m < .02 ? d : 0; if(m < .02) return [p[0], p[1], 1]; const Rm = lerp(D / 2 / Math.max(m, .02) , R, m), X = Rm * Math.sin(th) * x / d, Y = Rm * Math.sin(th) * y / d, Z = Rm * Math.cos(th); void k; void rr; const w = seg(m, 0, .35), g = w * w * (3 - 2 * w); return [lerp(p[0], c[0] + X * ct + Z * st, g), lerp(p[1], c[1] + Y, g), (Z * ct - X * st) / Rm]; };
    const fine = p => { const L = []; for(let i = 1; i < p.length; i++){ const n = Math.max(1, Math.ceil(dist(p[i - 1], p[i]) / (R * .06))); for(let k = 0; k < n; k++) L.push(lerp2(p[i - 1], p[i], k / n)); } L.push(p[p.length - 1]); return L; }, Rl = lerp(D / 2 / Math.max(m, .02), R, m), limb = q => { if(q[2] >= 0) return q; const x = q[0] - c[0], y = q[1] - c[1], d = Math.hypot(x, y) || 1; return [c[0] + x / d * Rl, c[1] + y / d * Rl, 0]; };
    if(m > .02) sp.push({ t:"cir", k:key + "ball", x:c[0], y:c[1], r:m > .9 ? Rl : lerp(R * 2.2, Rl, seg(m, .3, .62)), c:"#94a3b8", fill:o.col ? o.col(F.outer) : "#eef2f7", sw:2, o:op * seg(m, .35, .9), z:0 });
    /* what is behind goes out to the rim; a face with the very back of the ball in it is then everything but its outline */
    const bk = Math.abs(ct) > .99999 && ct > 0 ? null : [c[0] + D * Math.tan((Math.PI - tr) / 2 / m), c[1]];
    F.L.forEach((f, i) => { if(f.out || !o.col) return; const q = fine(f.pts.concat([f.pts[0]])).map(on); if(!q.some(x => x[2] > 0)) return; const L = []; q.map(limb).forEach((x, j) => { const y = L[L.length - 1]; if(j && x[2] <= 0 && y[2] <= 0){ const a0 = Math.atan2(y[1] - c[1], y[0] - c[0]); let d = Math.atan2(x[1] - c[1], x[0] - c[0]) - a0; if(d > Math.PI) d -= 2 * Math.PI; if(d < -Math.PI) d += 2 * Math.PI; const n = Math.ceil(Math.abs(d) / .06); for(let k = 1; k < n; k++) L.push([c[0] + Rl * Math.cos(a0 + d * k / n), c[1] + Rl * Math.sin(a0 + d * k / n), 0]); } L.push(x); });
      const all = bk && inPoly(bk, f.pts), R1 = f1(Rl); sp.push(rawS(key + "f" + i, `<path d="M${L.map(x => f1(x[0]) + " " + f1(x[1])).join("L")}Z${all ? `M${f1(c[0] - Rl)} ${f1(c[1])}a${R1} ${R1} 0 1 0 ${f1(2 * Rl)} 0a${R1} ${R1} 0 1 0 ${f1(-2 * Rl)} 0Z` : ""}" fill="${o.col(i)}" fill-rule="evenodd"/>`, { z:0, o:op })); });
    C.forEach((p, i) => { const q = fine(p).map(on); let run = [], n = 0; const cut = () => { if(run.length > 1) sp.push(plS(key + "e" + i + "_" + n++, run, COL.line, { sw:Math.max(2.4, G.u * .18), z:1, o:op, soft:true })); run = []; }; q.forEach(x => { if(x[2] >= -.01) run.push(x); else cut(); }); cut(); });
    return on;
  }
