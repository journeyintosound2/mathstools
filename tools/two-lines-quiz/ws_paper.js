  /* =====================================================================
     THE WORKSHEET'S OWN BANK (tools/two-lines-quiz/ws_paper.js; put after
     the tool's maths, two letters and steps by tools/two-lines-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const WANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"frac" };
  let OPTS = { space:"fade" };
  let PICN = 0, MSEED = 0;
  const wFresh = (used, make, key) => {
    for(let t = 0; t < 500; t++){ const x = make(); if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 80; t++){ const x = make(); if(x != null) return x; }
    return null;
  };
  const wKey = q => (q.tab || 0) + ":" + eq2T(q.e1) + "|" + eq2T(q.e2);
  const wBig = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).map(t => Math.abs(qv(t.c))));
  const wCoef = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => t.v !== "n").map(t => Math.abs(qv(t.c))));
  const wTame = lv => q => q.none || q.all || (lv === "sweet" ? wCoef(q) <= 5 && wBig(q) <= 30 : lv === "mild" ? wCoef(q) <= 6 && wBig(q) <= 45 : wBig(q) <= 70);
  const wNeg = q => q.X && (qv(q.X) < 0 || qv(q.Y) < 0);
  const wFrac = q => q.X && (q.X.d > 1 || q.Y.d > 1);
  /* a pair from the tool's maker, with its working (derive) kept for the key */
  function wq(used, tab, kinds, ans, ok){
    return wFresh(used, () => {
      S.set.ans = ans;
      const q = makeQ1(tab, Array.isArray(kinds) ? pick(kinds) : kinds);
      if(!q || !okQ2(q) || (ok && !ok(q))) return null;
      const R = derive(q); if(!R) return null;
      q._R = R; return q;
    }, wKey);
  }
  const mkIdx = (lv, i) => i;

  /* ---------------------------------------------------------- the makers */
  function wPairs(level, i, o, used){
    const ok = (q, lo, hi) => { const X = qv(q.X); return q.X.d === 1 && X >= lo && X <= hi && [q.e1, q.e2].every(e => [0, 1, 2, 3, 4, 5].every(x => Math.abs(yAt(e, x)) <= 40)); };
    if(LVI[level] <= 1){ const q = wq(used, 1, level === "sweet" ? ["sum", "twox"] : ["sum", "twox", "yform"], "pos", q => ok(q, 1, 4)); return q && { q, xs:[0, 1, 2, 3, 4, 5] }; }
    const q = wq(used, 2, "y", "neg", q => q.X.d === 1 && [-1, 0, 1, 2].includes(qv(q.X)));
    return q && { q, xs:[-2, -1, 0, 1, 2, 3] };
  }
  function wGraph(level, i, o, used){
    const kinds = level === "sweet" ? ["y"] : level === "mild" ? ["y", "one", "s"] : ["y", "one", "s"];
    const q = wq(used, 2, kinds, level === "sweet" || level === "mild" ? "pos" : "neg", q => Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 7 && wTame(level)(q));
    return q && { q };
  }
  function wEst(level, i, o, used){ const q = wq(used, 2, "est", "neg"); return q && { q }; }
  const SUBK = { sweet:["yy", "into"], mild:["into", "brk", "yy"], medium:["brk", "subj", "into"], spicy:["yy", "into", "subj", "brk"] };
  function wSub(level, i, o, used){
    const want = level === "medium" ? (i % 2 ? wNeg : null) : level === "spicy" ? (i % 2 ? null : wFrac) : null;
    const kd = SUBK[level][i % SUBK[level].length];
    const q = wq(used, 3, kd, WANS[level], q => wTame(level)(q) && (!want || want(q))) || wq(used, 3, kd, WANS[level], wTame(level)) || wq(used, 3, SUBK[level], WANS[level], wTame(level));
    return q && { q };
  }
  function wRec(level, i, o, used){ const q = wq(used, 4, "rec", "pos", q => q.rec.b1 - q.rec.b2 <= (level === "sweet" ? 2 : 3)); return q && { q }; }
  const ELK = { sweet:["sub", "add"], mild:["scale1", "add", "sub"], medium:["scale2", "scale1", "sub"], spicy:["scale2", "scale1"] };
  function wElim(level, i, o, used){
    const gentle = q => level !== "sweet" || [q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => qv(t.c) < 0).length <= 1;
    const want = level === "medium" ? (i % 2 ? wNeg : null) : level === "spicy" ? (i % 2 ? null : wFrac) : null;
    const kd = ELK[level][i % ELK[level].length], base = q => wTame(level)(q) && gentle(q) && !!elimPlan(q);
    const q = wq(used, 4, kd, WANS[level], q => base(q) && (!want || want(q))) || wq(used, 4, kd, WANS[level], base);
    return q && { q };
  }
  function wMany(level, i, o, used){
    const k = ["none", "all", "one"][(i + MSEED) % 3];
    if(k === "one"){ const q = wq(used, 2, ["y", "one"], "pos"); return q && { q, k }; }
    const q = LVI[level] <= 1 ? wq(used, 2, k, "pos") : wq(used, 4, "special", "pos", q => k === "none" ? q.none : q.all);
    return q && { q, k };
  }
  const STK = { sweet:["sumdiff", "coins", "ages"], mild:["plans", "rect", "coins", "ages"], medium:["tickets", "plans", "rect"], spicy:["tickets", "plans", "rect", "coins"] };
  function wStory(level, i, o, used){ const q = wq(used, 5, STK[level][i % STK[level].length], "pos", q => level !== "sweet" || wBig(q) <= 60); return q && { q }; }
  function wMis(level, i, o, used){
    const type = ["br", "side", "neg"][i % 3];
    if(type === "br"){
      const q = wq(used, 3, ["into", "brk"], level === "sweet" || level === "mild" ? "pos" : "neg", q => { const s = wSubst(q); return s && s.br && qv(s.br.k) > 1 && s.br.in.length === 2 && s.br.in.every(u => !qz(u.c)); });
      return q && { q, type };
    }
    if(type === "side"){ const q = wq(used, 4, "scale1", "pos", q => { const p = elimPlan(q); return p && (p.m1 > 1) !== (p.m2 > 1) && wTame(level)(q); }); return q && { q, type }; }
    const q = wq(used, 4, "sub", "pos", q => { const C = wComb(q); return C && C.op === "−" && qv(abc(C.second)[C.keep === "x" ? "a" : "b"]) < 0; });
    return q && { q, type };
  }
  function wK(level, i, o, used){
    const t = i % 3;
    if(t === 0){ const m = pick([-3, -2, 2, 3, 4]), k1 = rnd(-6, 8), k2 = k1 + pick([-5, -3, 2, 4, 6]); return { k:"par", m, k1, k2, ans:Q(m) }; }
    if(t === 1){ for(let g = 0; g < 50; g++){ const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3]), c = rnd(-8, 12), s = pick([2, 3, 4]); if(gcd(a, Math.abs(b)) !== 1 || !c) continue; return { k:"same", a, b, c, s, ans:Q(c * s) }; } return null; }
    const q = wq(used, 2, "one", level === "sweet" || level === "mild" ? "pos" : "neg"); if(!q) return null;
    const ye = q.e1.f === "y" ? q.e1 : q.e2, se = ye === q.e1 ? q.e2 : q.e1, r = abc(ye);
    return { k:"pt", q, ye, se, m:qdv(qng(r.a), r.b), ans:qdv(r.c, r.b) };
  }
  function wFlu(level, i, o, used){
    const tab = i % 2 ? 3 : 4, kinds = tab === 3 ? SUBK[level] : ELK[level];
    const q = wq(used, tab, kinds, WANS[level], wTame(level)); return q && { q };
  }

  /* ---------------------------------------------------------- the substitution and combination, as the tool does them */
  function wSubst(q){
    const sp = subPlan(q); if(!sp || sp.k === "same" || sp.k === "subj") return null;
    const into = sp.from === 1 ? q.e2 : q.e1, fromE = sp.from === 1 ? q.e1 : q.e2;
    const eq = subInto(into, sp.l, { terms:toOne(fromE.R) }), br = eq.L.concat(eq.R).find(t => t.t === "b");
    return { eq, br, l:sp.l, ov:other(sp.l), fromI:sp.from, intoI:sp.from === 1 ? 2 : 1 };
  }
  function wComb(q){
    const pl = elimPlan(q); if(!pl || pl.m1 !== 1 || pl.m2 !== 1) return null;
    const keep = other(pl.l), op = pl.op;
    let first = q.e1, second = q.e2, fi = 1, si = 2;
    const R0 = combE(q.e1, q.e2, op); if(op === "−" && qv(keep === "x" ? R0.a : R0.b) < 0){ first = q.e2; second = q.e1; fi = 2; si = 1; }
    return { pl, keep, op, first, second, fi, si, R:combE(first, second, op) };
  }

  /* ---------------------------------------------------------- drawing: the working (the tool's rows), the pair, a grid */
  const tgC = t => t === "①" ? "t1" : t === "②" ? "t2" : t ? "t3" : "";
  const pillW = (h, rw) => h ? `<span class="pl${rw ? " rw" : ""}">${h}</span>` : "";
  function wRow(r){
    const d = (c, inner, x) => `<div class="${c}"${x || ""}>${inner}</div>`, cls = r.cls || "";
    switch(r.t){
      case "sys": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d(`cx ${cls}`, r.x) + d(`cy ${cls}`, r.y) + d(`cE ${cls}`, "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "one": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d(`cL ${cls}`, r.L) + d(`cE ${cls}`, "=") + d(`cR ${cls}`, r.R) + d("cM", r.mk || "");
      case "pill": return d("cL pR", pillW(r.L, r.rw)) + d("cE pR", "") + d("cR pR", pillW(r.R, r.rw));
      case "note": return d(`cS note ${cls}`, r.h);
      case "rule": return d("ruleOp", r.op) + d("rule", "") + d("cM", r.mk || "");
      case "chk": return d(`c1 ${tgC(r.tag)}`, r.tag || "") + d("chk", r.h, ' style="grid-column:2 / -1"');
    }
    return "";
  }
  /* the tool's own working for a question (first page; the story and the tables left out) */
  function kWork(q, o){
    o = o || {};
    const rows = q._R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && r.t !== "ans" && ((r.pg || 0) === (o.pg || 0)) && !(r.t === "note" && /meth/.test(r.cls || "")) && (!o.from || r.s >= o.from));
    return `<div class="wg kw">${rows.map(wRow).join("")}</div>`;
  }
  const PAIR = (e1, e2, o) => { o = o || {}; const row = (e, i) => `<span class="tg t${i}">${TAG[i]}</span><span class="L e${i}">${side2H(e.L)}</span><span class="E">=</span><span class="R e${i}">${side2H(e.R)}</span>`;
    return `<div class="pairW${o.sm ? " sm" : ""}">${row(e1, 1)}${row(e2, 2)}</div>`; };
  const XY = (X, Y) => `<span class="nw">${LV("x")} = ${numH(X)}, &nbsp;${LV("y")} = ${numH(Y)}</span>`;
  /* a grid in mm: the view, the lines (drawn, or not), the point */
  function gView(q, o){
    o = o || {};
    const P = q.X ? [qv(q.X), qv(q.Y)] : [0, 0];
    let x0 = Math.min(0, P[0]) - 2, x1 = Math.max(0, P[0]) + 2, y0 = Math.min(0, P[1]) - 2, y1 = Math.max(0, P[1]) + 2;
    /* the table points the student will plot, as long as the grid stays a sensible size */
    if(o.pts !== false) [q.e1, q.e2].forEach(e => { const d = drawPts(e); d.xs.forEach((x, j) => { const y = d.ys[j];
      if(Math.abs(x) > 9 || Math.abs(y) > 9) return;
      const nx0 = Math.min(x0, x - 1), nx1 = Math.max(x1, x + 1), ny0 = Math.min(y0, y - 1), ny1 = Math.max(y1, y + 1);
      if(nx1 - nx0 <= 14 && ny1 - ny0 <= 14){ x0 = nx0; x1 = nx1; y0 = ny0; y1 = ny1; } }); });
    x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
    /* square: grow the narrow way */
    const n = Math.max(o.min || 8, x1 - x0, y1 - y0);
    while(x1 - x0 < n){ if(x0 > -10 && (x1 - x0) % 2 === 0) x0--; else x1++; }
    while(y1 - y0 < n){ if(y0 > -10 && (y1 - y0) % 2 === 0) y0--; else y1++; }
    return { x0, x1, y0, y1 };
  }
  function gridSVG(V, lines, o){
    o = o || {};
    const nx = V.x1 - V.x0, ny = V.y1 - V.y0, s = Math.min((o.w || 70) / nx, (o.h || 70) / ny), W = nx * s + 8, H = ny * s + 7.5;
    const X = x => 6 + (x - V.x0) * s, Y = y => 1 + (V.y1 - y) * s, id = "gc" + (PICN++), out = [];
    const fs = Math.max(2.3, Math.min(3.2, s * .62)), lab = s >= 4.2 ? 1 : 2, minor = o.minor;
    if(minor){ for(let v = Math.ceil(V.x0 / minor) * minor; v <= V.x1 + 1e-9; v += minor) out.push(`<line x1="${X(v)}" y1="${Y(V.y0)}" x2="${X(v)}" y2="${Y(V.y1)}" stroke="#e2e8f0" stroke-width=".2"/>`);
      for(let v = Math.ceil(V.y0 / minor) * minor; v <= V.y1 + 1e-9; v += minor) out.push(`<line x1="${X(V.x0)}" y1="${Y(v)}" x2="${X(V.x1)}" y2="${Y(v)}" stroke="#e2e8f0" stroke-width=".2"/>`); }
    for(let x = V.x0; x <= V.x1; x++) out.push(`<line x1="${X(x)}" y1="${Y(V.y0)}" x2="${X(x)}" y2="${Y(V.y1)}" stroke="${x === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${x === 0 ? .45 : .22}"/>`);
    for(let y = V.y0; y <= V.y1; y++) out.push(`<line x1="${X(V.x0)}" y1="${Y(y)}" x2="${X(V.x1)}" y2="${Y(y)}" stroke="${y === 0 ? "#111827" : "#cbd5e1"}" stroke-width="${y === 0 ? .45 : .22}"/>`);
    const halo = ' paint-order="stroke" stroke="#fff" stroke-width=".9" stroke-linejoin="round"';
    const edgeX = V.y0 > 0 || V.y1 < 0, edgeY = V.x0 > 0 || V.x1 < 0;
    const ax = Math.min(Math.max(0, V.y0), V.y1), ay = Math.min(Math.max(0, V.x0), V.x1), tight = s < 7;
    const nm = v => v < 0 ? "−" + -v : String(v);
    for(let x = V.x0; x <= V.x1; x++){ if(!x && !edgeX) continue; if(x % lab) continue; if(!edgeX && !edgeY && tight && x === -1) continue;
      out.push(`<text x="${X(x)}" y="${edgeX ? Y(V.y0) + fs + .8 : Y(ax) + fs + .6}" font-size="${fs}" text-anchor="middle" class="svT" fill="#475569"${halo}>${nm(x)}</text>`); }
    for(let y = V.y0; y <= V.y1; y++){ if(!y && !edgeY) continue; if(y % lab) continue; if(!edgeX && !edgeY && tight && y === -1) continue;
      out.push(`<text x="${edgeY ? X(V.x0) - 1 : X(ay) - 1}" y="${Y(y) + fs * .35}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>${nm(y)}</text>`); }
    if(!edgeX && !edgeY) out.push(`<text x="${X(ay) - 1}" y="${Y(ax) + fs + .6}" font-size="${fs}" text-anchor="end" class="svT" fill="#475569"${halo}>0</text>`);
    if(!edgeX) out.push(`<text x="${X(V.x1) - .5}" y="${Y(ax) - 1}" font-size="${fs * 1.15}" text-anchor="end" class="svT" font-style="italic"${halo}>x</text>`);
    if(!edgeY) out.push(`<text x="${X(ay) + 1}" y="${Y(V.y1) + fs * 1.1}" font-size="${fs * 1.15}" class="svT" font-style="italic"${halo}>y</text>`);
    out.push(`<clipPath id="${id}"><rect x="${X(V.x0)}" y="${Y(V.y1)}" width="${nx * s}" height="${ny * s}"/></clipPath><g clip-path="url(#${id})">`);
    const tags = [];
    (lines || []).forEach(ln => {
      const r = abcF(ln.e); let p1, p2;
      if(Math.abs(r.b) > 1e-12){ p1 = [V.x0 - 1, (r.c - r.a * (V.x0 - 1)) / r.b]; p2 = [V.x1 + 1, (r.c - r.a * (V.x1 + 1)) / r.b]; } else { const x = r.c / r.a; p1 = [x, V.y0 - 1]; p2 = [x, V.y1 + 1]; }
      const col = ln.col === "e1" ? "#1d4ed8" : "#15803d";
      out.push(`<line x1="${X(p1[0])}" y1="${Y(p1[1])}" x2="${X(p2[0])}" y2="${Y(p2[1])}" stroke="${col}" stroke-width="${ln.wide ? 1.3 : .7}"${ln.dash ? ' stroke-dasharray="1.6 1.2"' : ""}${ln.wide ? ' opacity=".5"' : ""} class="${ln.col === "e1" ? "ln1" : "ln2"}"/>`);
      for(let t = .88; t >= .12; t -= .04){
        const x = lerp(p1[0], p2[0], t), y = lerp(p1[1], p2[1], t), px = X(x), py = Y(y);
        if(px < X(V.x0) + 3 || px > X(V.x1) - 3 || py < Y(V.y1) + 6 || py > Y(V.y0) - 2) continue;
        const av = o.pt || o.avoid; if(av && Math.hypot(px - X(av[0]), py - Y(av[1])) < 9) continue;
        if(tags.some(g => Math.hypot(g[0] - px, g[1] - py) < 7)) continue;
        tags.push([px, py, ln]); break;
      }
    });
    out.push(`</g>`);
    tags.forEach(([px, py, ln]) => { const col = ln.col === "e1" ? "#1d4ed8" : "#15803d"; out.push(`<circle cx="${px}" cy="${py - 3.2}" r="2.2" fill="#fff" stroke="${col}" stroke-width=".35"/><text x="${px}" y="${py - 2.1}" font-size="2.9" text-anchor="middle" fill="${col}" class="svL">${ln.tag}</text>`); });
    (o.dots || []).forEach(d => out.push(`<circle cx="${X(d[0])}" cy="${Y(d[1])}" r=".85" fill="${d[2] || "#1d4ed8"}"/>`));
    if(o.pt){ out.push(`<circle cx="${X(o.pt[0])}" cy="${Y(o.pt[1])}" r="1.5" fill="none" stroke="#7c3aed" stroke-width=".5"/><circle cx="${X(o.pt[0])}" cy="${Y(o.pt[1])}" r=".6" fill="#7c3aed"/>`);
      if(o.ptLab){ const right = X(o.pt[0]) < X(V.x1) - 14, up = Y(o.pt[1]) > Y(V.y1) + 5;
        out.push(`<text x="${X(o.pt[0]) + (right ? 2.2 : -2.2)}" y="${Y(o.pt[1]) + (up ? -1.6 : 4)}" font-size="3" class="svT" fill="#5b21b6" font-weight="700" text-anchor="${right ? "start" : "end"}"${halo}>${o.ptLab}</text>`); } }
    return `<svg class="pic grid" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm">${out.join("")}</svg>`;
  }
  /* the receipts as bars, in mm */
  function barsSVG(r, w){
    const n1 = r.a + Math.max(r.b1, r.b2), unit = Math.min(8, (w - 18) / n1), h = 6, out = [];
    const row = (y, b, c, tg, col) => {
      out.push(`<text x="0" y="${y - 1.2}" font-size="2.8" class="svL" fill="${col}">Receipt ${tg}</text>`);
      for(let i = 0; i < r.a; i++) out.push(`<rect class="bA" x="${i * unit}" y="${y}" width="${unit - .6}" height="${h}" rx=".8" fill="#fde68a" stroke="#b45309" stroke-width=".3"/>`);
      for(let i = 0; i < b; i++) out.push(`<rect class="bB" x="${(r.a + i) * unit}" y="${y}" width="${unit - .6}" height="${h}" rx=".8" fill="#99f6e4" stroke="#0f766e" stroke-width=".3"/>`);
      out.push(`<text x="${(r.a + b) * unit + 2}" y="${y + h / 2 + 1.3}" font-size="3.6" class="svT" fill="${col}" font-weight="700">$${c}</text>`);
    };
    row(4.5, r.b1, r.c1, TAG[1], "#1d4ed8"); row(17.5, r.b2, r.c2, TAG[2], "#15803d");
    const ly = 27.5;
    out.push(`<rect class="bA" x="0" y="${ly - 2.6}" width="3.4" height="3.4" rx=".6" fill="#fde68a" stroke="#b45309" stroke-width=".3"/><text x="4.6" y="${ly}" font-size="2.9" class="svL" fill="#334155">= one ${r.it[0]}</text>`);
    out.push(`<rect class="bB" x="${w * .42}" y="${ly - 2.6}" width="3.4" height="3.4" rx=".6" fill="#99f6e4" stroke="#0f766e" stroke-width=".3"/><text x="${w * .42 + 4.6}" y="${ly}" font-size="2.9" class="svL" fill="#334155">= one ${r.it[2]}</text>`);
    const W = Math.max(n1 * unit + 16, w * .42 + 34);
    return `<svg class="pic bars" viewBox="0 0 ${W.toFixed(1)} 30" width="${W.toFixed(1)}mm" height="30mm">${out.join("")}</svg>`;
  }
