  /* =====================================================================
     THE WORKSHEET'S OWN BANK (tools/two-sides-quiz/ws_paper.js; put after
     the tool's maths, sides as graphs and steps by tools/two-sides-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
    return null;
  };
  const wKey = q => (q.tab || 0) + ":" + (q.tab === 2 || q.tab === 4 ? JSON.stringify(q.p) : eqT(q.eq));
  const intQ = v => v.d === 1;
  const wSet = () => { S.set.tryv = false; S.set.cases = false; S.set.moves = true; S.set.chk = true; S.set.disc = false; };
  /* a question from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ans, ok){
    return wFresh(used, () => {
      S.set.ans = ans; wSet();
      const q = makeQ(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; return q;
    }, wKey);
  }
  /* a(x − h)ⁿ + c = k with a(x − h)ⁿ = a·t */
  function wpow(n, a, h, c, t){
    const p = { n, a, h, c, k:a * t + c }, sol = powSol(p);
    if(sol.xs.some(x => Math.abs(x) > 12)) return null;
    const q = { tab:2, kind:"own", p, sol }; wSet(); q._R = derive(q);
    return q._R ? q : null;
  }
  const nz = a => a.filter(v => v !== 0);
  const SQP = [4, 9, 16, 25, 36, 49, 64, 81, 100], SQS = [2, 3, 5, 6, 7, 10, 11, 13, 15, 17], SQM = [8, 12, 18, 20, 24, 27, 28, 32, 45, 50];
  const CUP = [8, 27, 64, 125, -8, -27, -64, -125, 1000], CUN = [2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 50, -2, -5, -10, -20];
  const ANSL = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
  const smallL = q => !q.X || (Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 9);
  const valsOK = (q, xs) => xs.every(x => [q.eq.L, q.eq.R].every(ts => Math.abs(qv(valAt(ts, Q(x)))) <= 40));
  const roots4 = q => { const H = qv(q.H), r = Math.sqrt(Math.max(0, qv(q.qq))); return q.nSol === 2 ? [H - r, H + r] : q.nSol === 1 ? [H] : []; };

  /* ---------------------------------------------------------- the makers */
  const RK = { sweet:["num", "both"], mild:["both", "brk"], medium:["both", "neg", "brk"], spicy:["neg", "brk", "both"] };
  function wRule(level, i, o, used){
    for(let g = 0; g < 30; g++){
      const q = wq(used, 1, RK[level], ANSL[level], q => q.X && intQ(q.X) && smallL(q)); if(!q) return null;
      const X0 = qv(q.X), s0 = LVI[level] === 0 ? Math.max(0, X0 - rnd(1, 3)) : X0 - rnd(1, 3), xs = [0, 1, 2, 3, 4].map(k => s0 + k);
      if(valsOK(q, xs)) return { q, xs };
    }
    return null;
  }
  function wRead(level, i, o, used){
    const kinds = level === "sweet" ? ["num"] : level === "mild" ? ["num", "both"] : ["both", "neg", "brk"];
    const q = wq(used, 1, kinds, ANSL[level], q => q.X && intQ(q.X) && intQ(q.Y) && smallL(q) && Math.abs(qv(lin(q.eq.L).a)) <= 3 && Math.abs(qv(lin(q.eq.R).a)) <= 3 && Math.abs(qv(lin(q.eq.L).b)) <= 9 && Math.abs(qv(lin(q.eq.R).b)) <= 9);
    return q && { q };
  }
  function wMany(level, i, o, used){
    const k = ["none", "all", "one"][(i + MSEED) % 3];
    const q = k === "one" ? wq(used, 1, ["both", "brk"], "pos", q => smallL(q) && intQ(q.X)) : wq(used, 1, k, "pos");
    return q && { q, k };
  }
  function wIneq(level, i, o, used){
    const graph = LVI[level] <= 1;
    const kinds = graph ? ["num", "both"] : level === "medium" ? ["both", "num"] : ["flip"];
    const q = wq(used, 3, kinds, graph ? "pos" : "neg", q => q.X && intQ(q.X) && smallL(q) && (!graph || (intQ(q.Y) && Math.abs(qv(lin(q.eq.L).a)) <= 3 && Math.abs(qv(lin(q.eq.R).a)) <= 3 && Math.abs(qv(lin(q.eq.L).b)) <= 9 && Math.abs(qv(lin(q.eq.R).b)) <= 9)) && (kinds[0] !== "flip" || pathOf(q.eq).moves.some(isFlip)));
    return q && { q, graph };
  }
  const SQF = { sweet:[["sq", "p"]], mild:[["asq", "p"], ["sqc", "p"], ["sq", "s"]], medium:[["hsq", "p"], ["sqc", "m"], ["hsq", "s"], ["asq", "s"]], spicy:[["ahsq", "p"], ["asqc", "s"], ["hsq", "m"], ["sqc", "n"]] };
  function sqOf(form, rt){
    const t = rt === "p" ? pick(SQP) : rt === "s" ? pick(SQS) : rt === "m" ? pick(SQM) : -pick([1, 2, 3, 4, 6, 9]);
    const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1, h = /h/.test(form) ? pick(nz([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) : 0;
    const c = /c$/.test(form) || form === "ahsq" ? pick(nz([-9, -7, -5, -3, 2, 3, 4, 5, 6, 8, 11])) : 0;
    if(a * t + c > 200 || a * t + c < -60) return null;
    return wpow(2, a, h, c, t);
  }
  function wSq(level, i, o, used){
    const L = SQF[level], [form, rt] = L[(i + MSEED) % L.length];
    const q = wFresh(used, () => sqOf(form, rt), wKey);
    return q && { q, dec:rt === "s" || rt === "m" };
  }
  const CUF = { sweet:[["cube", "p"]], mild:[["acube", "p"], ["cube", "n"]], medium:[["acubec", "p"], ["cube", "n"], ["acube", "n"]], spicy:[["acubec", "n"], ["hcube", "p"], ["hcube", "n"]] };
  function cuOf(form, rt){
    const t = rt === "p" ? pick(CUP) : pick(CUN);
    const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1, h = /h/.test(form) ? pick(nz([-4, -3, -2, -1, 1, 2, 3, 4])) : 0;
    const c = /c$/.test(form) ? pick(nz([-9, -6, -4, -3, 2, 3, 5, 7, 10])) : 0;
    if(Math.abs(a * t + c) > 600) return null;
    return wpow(3, a, h, c, t);
  }
  function wCube(level, i, o, used){
    const L = CUF[level], [form, rt] = L[(i + MSEED) % L.length];
    const q = wFresh(used, () => cuOf(form, rt), wKey);
    return q && { q, dec:rt === "n" };
  }
  function wPara(level, i, o, used){
    const w = ["two", "one", "none"][(i + MSEED) % 3];
    if(LVI[level] <= 1){
      const q = wq(used, 4, w === "two" ? ["two", "moved"] : [w], "neg", q => roots4(q).every(x => Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(x) <= 6) && Math.abs(qv(q.H)) <= 4);
      return q && { q, graph:true };
    }
    if(level === "medium"){ const q = wq(used, 4, w === "two" ? ["two", "surd"] : [w], "neg"); return q && { q, cs:true }; }
    const q = wq(used, 4, ["surd", "two", "nonmonic", "moved"], "neg"); return q && { q };
  }
  function wEst(level, i, o, used){ const q = wq(used, 4, "surd", "neg", q => Math.abs(qv(q.H)) <= 3); return q && { q }; }
  function wMis(level, i, o, used){
    const TS = LVI[level] <= 1 ? ["pm", "cpm"] : ["sum", "flip", "pm", "cpm"], type = TS[(i + MSEED) % TS.length];
    if(type === "pm"){ const q = wFresh(used, () => Math.random() < .5 ? sqOf("sq", "p") : sqOf("hsq", "p"), wKey); return q && { q, type }; }
    if(type === "cpm"){ const q = wFresh(used, () => { const t = pick([8, 27, 64, 125, -8, -27, -64, -125]); return wpow(3, 1, 0, 0, t); }, wKey); return q && { q, type }; }
    if(type === "sum"){ const [r, c] = pick([[4, 9], [3, 16], [8, 36], [6, 64], [12, 25]]); const q = wFresh(used, () => wpow(2, 1, 0, c, r * r), wKey); return q && { q, type }; }
    const q = wq(used, 3, ["flip"], "neg", q => q.X && intQ(q.X) && pathOf(q.eq).moves.some(isFlip)); return q && { q, type };
  }
  function wFlu(level, i, o, used){
    const k = i % 3;
    if(k === 0) return wSq(level, i, o, used);
    if(k === 1) return wCube(level, i, o, used);
    const q = wq(used, 1, RK[level], ANSL[level], q => q.X && smallL(q)); return q && { q };
  }

  /* ---------------------------------------------------------- the answers */
  function powAnsW(p){
    const sol = powSol(p), t = sol.t, tI = isInt(t) ? qv(t) : null, h = toQ(p.h);
    let exact = [], pm = null;
    if(p.n === 3){ exact = [tI != null && isCube(tI) ? numH(Q(Math.round(sol.xs[0]))) : cubeAt(h, tI)]; }
    else if(sol.n === 2){ if(isSq(tI)) exact = sol.xs.map(x => numH(Q(Math.round(x)))); else { pm = (qz(h) ? "±" : numH(h) + `<span class="op">±</span>`) + rootH(tI, 2); exact = [-1, 1].map(s => (qz(h) ? (s < 0 ? "−" : "") : numH(h) + `<span class="op">${s < 0 ? "−" : "+"}</span>`) + rootH(tI, 2)); } }
    else if(sol.n === 1) exact = [numH(h)];
    const whole = sol.xs.every(x => Math.abs(x - Math.round(x)) < 1e-9);
    return { xs:sol.xs, n:sol.n, exact, pm, whole, t, tI };
  }
  const f2 = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(2); };
  const f1 = v => { const r = Math.round(v * 10) / 10; return (r < 0 ? "−" : "") + Math.abs(r).toFixed(1); };
  const orJ = a => a.join(` <span class="orW">or</span> `);

  /* ---------------------------------------------------------- the working, as the tool sets it out (= under =) */
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "one": return d("c1", "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, r.E || "=") + d(`cR ${cls}`, r.R) + d("cM", "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "chk": return d("c1", "") + d("chk", r.h, ' style="grid-column:2 / -1"');
    }
    return "";
  }
  /* the algebra half of the tool's working: from "Solve it, keeping it true" on */
  function kWork(q, o){
    o = o || {};
    const W = q._R.WR, i = W.findIndex(r => r.t === "note" && /meth/.test(r.cls || ""));
    const rows = (i >= 0 ? W.slice(i + 1) : W).filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /disc/.test(r.cls || "")) && (o.chk !== false || r.t !== "chk"));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }

  /* ---------------------------------------------------------- the graphs, in mm */
  const NSTEP = [1, 2, 5, 10, 20, 25, 50, 100, 200];
  const sprL = q => q.tab === 2 ? fnS(fnPow(q.p)) : q.tab === 4 ? fnS(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c })) : fnS(fnLin(q.eq.L));
  const sprR = q => q.tab === 2 || q.tab === 4 ? fnS(flat(toQ(q.p.k))) : fnS(fnLin(q.eq.R));
  const labL = q => q.tab === 2 ? pwH(q.p) : q.tab === 4 ? qdH(q.p) : sideH(q.eq.L);
  const labR = q => q.tab === 2 || q.tab === 4 ? numH(toQ(q.p.k)) : sideH(q.eq.R);
  /* lines: a square grid round the meeting point; curves: the turning point and the answers, y stepped */
  function gViewW(q, o){
    o = o || {};
    if(q.tab === 1 || q.tab === 3){
      const P = q.X ? [qv(q.X), qv(q.Y)] : [0, 0];
      let x0 = Math.min(0, P[0]) - 3, x1 = Math.max(0, P[0]) + 3, y0 = Math.min(0, P[1]) - 3, y1 = Math.max(0, P[1]) + 3;
      x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
      const n = Math.max(o.min || 10, x1 - x0, y1 - y0);
      while(x1 - x0 < n){ if(x0 > -10 && (x1 - x0) % 2 === 0) x0--; else x1++; }
      while(y1 - y0 < n){ if(y0 > -10 && (y1 - y0) % 2 === 0) y0--; else y1++; }
      return { x0, x1, y0, y1, sq:true };
    }
    const xs = q.tab === 4 ? roots4(q).concat([qv(q.H) - 2.5, qv(q.H) + 2.5]) : q.sol.xs.concat([qv(toQ(q.p.h)) - 2.5, qv(toQ(q.p.h)) + 2.5]);
    let x0 = Math.floor(Math.min(0, ...xs) - 1), x1 = Math.ceil(Math.max(0, ...xs) + 1);
    if(o.zoom){ const r = roots4(q); x0 = Math.floor(Math.min(...r) - .6); x1 = Math.ceil(Math.max(...r) + .6); }
    const k = qv(toQ(q.p.k)), vy = q.tab === 4 ? qv(fnQ(fnQuad({ a:q.p.a, b:q.p.b, c:q.p.c }), q.H)) : qv(toQ(q.p.c)), a = q.p.a;
    let y0, y1;
    if(q.tab === 2 && q.p.n === 3){ const L = sprL(q); const ys = [0, k]; for(let i = 0; i <= 30; i++) ys.push(spV(L, x0 + (x1 - x0) * i / 30)); y0 = Math.min(...ys); y1 = Math.max(...ys); }
    else { const sp = Math.max(Math.abs(k - vy), 3); if(a > 0){ y0 = Math.min(0, k, vy) - 1; y1 = Math.max(0, k, vy) + sp * .9 + 1; } else { y1 = Math.max(0, k, vy) + 1; y0 = Math.min(0, k, vy) - sp * .9 - 1; } }
    if(o.zoom){ y0 = Math.min(k, 0) - 2; y1 = Math.max(k, 0) + 2; }
    const ys = NSTEP.find(s => (y1 - y0) / s <= 12) || 500;
    return { x0, x1, y0:Math.floor(y0 / ys) * ys, y1:Math.ceil(y1 / ys) * ys, ys, minor:o.minor };
  }
  function gridC(V, curves, o){
    o = o || {};
    const nx = V.x1 - V.x0, ys = V.ys || 1, ny = (V.y1 - V.y0) / ys;
    let sx = (o.w || 66) / nx, sy = (o.h || 60) / ny;
    if(V.sq){ const s = Math.min(sx, sy); sx = sy = s; }
    const W = nx * sx + 9, H = ny * sy + 8, X = x => 7 + (x - V.x0) * sx, Y = y => 1 + (V.y1 - y) / ys * sy, id = "gc" + (PICN++), out = [];
    const fs = Math.max(2.2, Math.min(2.9, Math.min(sx, sy) * .56)), labx = sx >= 5.5 ? 1 : 2, laby = sy >= 5.5 ? 1 : 2;
    if(V.minor){ for(let v = Math.ceil(V.x0 / V.minor) * V.minor; v <= V.x1 + 1e-9; v += V.minor) out.push(`<line x1="${X(v)}" y1="${Y(V.y0)}" x2="${X(v)}" y2="${Y(V.y1)}" stroke="#e2e8f0" stroke-width=".18"/>`); }
    for(let x = V.x0; x <= V.x1; x++) out.push(`<line x1="${X(x)}" y1="${Y(V.y0)}" x2="${X(x)}" y2="${Y(V.y1)}" stroke="${x === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${x === 0 ? .45 : .22}"/>`);
    for(let y = V.y0; y <= V.y1 + 1e-9; y += ys) out.push(`<line x1="${X(V.x0)}" y1="${Y(y)}" x2="${X(V.x1)}" y2="${Y(y)}" stroke="${Math.abs(y) < 1e-9 ? "#111827" : "#cbd5e1"}" stroke-width="${Math.abs(y) < 1e-9 ? .45 : .22}"/>`);
    const halo = ' paint-order="stroke" stroke="#fff" stroke-width=".9" stroke-linejoin="round"';
    const ax = Math.min(Math.max(0, V.y0), V.y1), ay = Math.min(Math.max(0, V.x0), V.x1);
    const nm = v => v < 0 ? "−" + -v : String(v);
    for(let x = V.x0 + 1; x < V.x1; x++){ if(!x || x === -1 || x % labx) continue; out.push(`<text x="${X(x)}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="middle" class="svT" fill="#475569"${halo}>${nm(x)}</text>`); }
    for(let y = V.y0 + ys; y < V.y1; y += ys){ if(Math.abs(y) < 1e-9 || Math.abs(y + ys) < 1e-9 || Math.round(y / ys) % laby) continue; out.push(`<text x="${X(ay) - 1}" y="${Y(y) + fs * .35}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>${nm(y)}</text>`); }
    out.push(`<text x="${X(ay) - 1}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>0</text>`);
    out.push(`<text x="${X(V.x1) - .5}" y="${Y(ax) - 1}" font-size="${fs * 1.15}" text-anchor="end" class="svT" font-style="italic"${halo}>x</text>`);
    out.push(`<text x="${X(ay) + 1}" y="${Y(V.y1) + fs * 1.1}" font-size="${fs * 1.15}" class="svT" font-style="italic"${halo}>y</text>`);
    out.push(`<clipPath id="${id}"><rect x="${X(V.x0)}" y="${Y(V.y1)}" width="${nx * sx}" height="${ny * sy}"/></clipPath><g clip-path="url(#${id})">`);
    (curves || []).forEach(c => {
      const n = c.s.fn ? 160 : 60, span = V.y1 - V.y0, pts = [];
      for(let i = 0; i <= n; i++){ const x = V.x0 + nx * i / n, y = spV(c.s, x); pts.push(y > V.y1 + span || y < V.y0 - span ? null : X(x).toFixed(2) + "," + Y(y).toFixed(2)); }
      let d = "", pen = false; pts.forEach(p => { if(!p){ pen = false; return; } d += (pen ? "L" : "M") + p; pen = true; });
      out.push(`<path d="${d}" fill="none" stroke="${c.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="${c.wide ? 1.3 : .7}"${c.dash ? ' stroke-dasharray="1.6 1.2"' : ""}${c.wide ? ' opacity=".5"' : ""} class="${c.col === "e1" ? "ln1" : "ln2"}" stroke-linecap="round"/>`);
    });
    out.push(`</g>`);
    (o.pts || []).forEach(p => out.push(`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="1.4" fill="none" stroke="#7c3aed" stroke-width=".5"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r=".55" fill="#7c3aed"/>`));
    return `<svg class="pic grid" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm">${out.join("")}</svg>`;
  }
  const legW = curves => `<div class="legW">${curves.map(c => `<span class="lg ${c.col}"><i class="sw${c.dash ? " d" : ""}"></i><span class="nw">${LV("y")} = ${c.lab}</span></span>`).join("")}</div>`;
  const bothC = q => [{ s:sprL(q), col:"e1", lab:labL(q) }, { s:sprR(q), col:"e2", lab:labR(q), dash:!!q.all }];
  const meetW = q => q.tab === 2 ? q.sol.xs.map(x => [x, qv(toQ(q.p.k))]) : q.tab === 4 ? roots4(q).map(x => [x, qv(toQ(q.p.k))]) : q.X ? [[qv(q.X), qv(q.Y)]] : [];
  /* a number line to draw an inequality on (the key draws it) */
  function nlW(x, rel, key, w){
    w = w || 64; const H = 11, L = 4, R = w - 4, lo = x - 5, hi = x + 5, X = v => L + (v - lo) / (hi - lo) * (R - L), y = 4.5, out = [];
    out.push(`<line x1="${L - 2}" y1="${y}" x2="${R + 2}" y2="${y}" stroke="#111827" stroke-width=".35"/><path d="M${R + 3},${y} l-1.8,-1.1 v2.2z" fill="#111827"/><path d="M${L - 3},${y} l1.8,-1.1 v2.2z" fill="#111827"/>`);
    for(let v = lo; v <= hi; v++) out.push(`<line x1="${X(v)}" y1="${y - 1.3}" x2="${X(v)}" y2="${y + 1.3}" stroke="#111827" stroke-width=".3"/><text x="${X(v)}" y="${y + 5}" font-size="2.6" text-anchor="middle" class="svT" fill="#334155">${v < 0 ? "−" + -v : v}</text>`);
    if(key){
      const dir = rel === "lt" || rel === "le" ? -1 : 1, closed = rel === "le" || rel === "ge", ex = dir < 0 ? L - .5 : R + .5;
      out.push(`<line x1="${X(x)}" y1="${y}" x2="${ex}" y2="${y}" stroke="#7c3aed" stroke-width="1.1" stroke-linecap="round" class="nlR"/><path d="M${ex + dir * 1.6},${y} l${-dir * 2.4},-1.5 v3z" fill="#7c3aed" class="nlA"/>`);
      out.push(`<circle cx="${X(x)}" cy="${y}" r="1.4" fill="${closed ? "#7c3aed" : "#fff"}" stroke="#7c3aed" stroke-width=".55" class="nlC${closed ? " cl" : ""}"/>`);
    }
    return `<svg class="pic nl" viewBox="0 0 ${w} ${H}" width="${w}mm" height="${H}mm">${out.join("")}</svg>`;
  }
