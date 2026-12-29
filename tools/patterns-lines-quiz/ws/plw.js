  /* =====================================================================
     THE PAPER, PATTERNS AND LINES (tools/patterns-lines-quiz/ws/plw.js):
     what Points and Patterns and Lines and Where They Meet share on paper:
     the words for a pencil, a grid with squares of a size in mm, a table,
     a number pattern and an equation to fill in, and figures of a pattern
     with a place to draw the next one at the same size. Colour is never
     the only clue: a line has its letter, and a start or a step has a word.
     ===================================================================== */
  PWORDS.push([/ Click two of its points\./, ""], [/^Click the start on this graph\./, "Mark the start on this graph."], [/^Click the point that is on both lines\./, "Mark the point that is on both lines. What are its coordinates?"], [/Tap the (pair|column) that shows/, "Ring the $1 that shows"], [/Tap the start/, "Ring the start"], [/Tap the square that it is in/, "Shade the square that it is in"], [/Tap them in order, starting/, "Write them in order, starting"], [/coloured/, "shaded"]);
  const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));          /* as in the quizzes' marking */
  const SYW = (f, t) => level => { const it = f(level); if(it && it.steps && it.steps[0].t === "mc" && li_(level) >= 2) it.sy = t; return it; };
  const PAGE = (k, f) => (level, i, o, used) => { if(used.has("pg" + k)) return null; used.add("pg" + k); return f(level, i, o, used); };
  const HD = t => `<div class="prfH ind">${t}</div>`, DIFF = t => row(`<b class="gK wdK">Answers will be different.${t ? " " + t : ""}</b>`), ONEOF = t => row(`<b class="gK wdK">${t}</b>`), p2L = L => `<div class="p2L">${L.map(t => PLINE(t)).join("")}</div>`;
  const BLT = (heads, rows, cls) => `<table class="tblP ind blT ${cls || ""}"><tr>${heads.map(t => `<th>${t}</th>`).join("")}</tr>${rows.map(r => `<tr>${heads.map((t, j) => j < r.length ? `<th class="rh">${r[j]}</th>` : "<td></td>").join("")}</tr>`).join("")}</table>`;
  const nw_ = h => `<span class="nw">${h}</span>`, low_ = l => li_(l) <= 1, OKC = COLF.ok;
  /* ---------- a grid: mm is the side of one square · FITM: as big as fits, 5.6 mm at most ---------- */
  const GRD = (W, mm, o, inner) => PLP(Object.assign({}, W, { sq:20, sqy:20, fs:12.5, max:null }, o || {}), mm || 5, inner), sqN = W => [Math.round((W.win[1] - W.win[0]) / (W.xg || 1)), Math.round((W.win[3] - W.win[2]) / (W.yg || 1))], FITM = (W, w, h, top) => { const [a, b] = sqN(W); return Math.min(top || 5.6, (w || 62) / a, (h || 70) / b); };
  const SEGL = (P, c, o) => Object.assign({ pts:P, c:c || PLN.ink, sw:2.6 }, o || {}), DOTS = (P, c, L) => P.map((p, i) => [p[0], p[1], L ? L[i] : "", c || PLN.ink]), LNZ = (z, c, o) => LP.ln(z, Object.assign({ c:c || LP.P.line, sw:2.8 }, o || {}));
  /* ---------- a cell to fill in is { a: its number } ---------- */
  const cellP = key => v => v && typeof v === "object" ? key ? gK(vs(v.a, 4)) : "" : v, TBP = (xs, ys, key, o) => LP.tab(xs.map(cellP(key)), ys.map(cellP(key)), Object.assign({ cls:"xyP" + ((o || {}).cls ? " " + o.cls : "") }, o || {}, { cls:"xyP" + ((o || {}).cls ? " " + o.cls : "") }));
  const TB2 = (xs, A, C, ha, hb, key, o) => LP.tab2(xs.map(cellP(key)), A.map(cellP(key)), C.map(cellP(key)), Object.assign({ ha, hb }, o || {})).replace('class="xyT two"', 'class="xyT xyP two"');
  const SQP_ = (L, key, o) => LP.seq(L.map(v => v && typeof v === "object" ? key ? gK(vs(v.a, 4)) : `<span class="ln sh sqL"></span>` : v), o);
  const tabP = (s, key) => `<div class="ind">${s.tpl.replace('class="xyT', 'class="xyT xyP').replace(/@(\d)@/g, (m, i) => key ? gK(ansH(s.fields[+i])) : "")}</div>`;
  /* a pair to write */
  const PRP = (p, key, lab) => key ? gK(`${lab ? `<span class="prL">${lab}</span>` : ""}${LP.pt(p)}`) : `<span class="prW">${lab ? `<span class="prL">${lab}</span>` : ""}(<span class="ln sh xs"></span>,<span class="ln sh xs"></span>)</span>`;
  const PRow = (p, key, lab, w) => `<div class="stp ind">${w ? WD0(w) : ""}${PRP(p, key, lab)}</div>`;
  /* the start and the step · an equation: boxes in their places first, then a line */
  const SSP = (m, b, key, w) => `<div class="stp ind ssP">${W_((w || ["Start", "Step"])[0] + ":")}${key ? gK(vs(b, 3)) : `<span class="ln sh sm_"></span>`}${W_((w || ["Start", "Step"])[1] + ":")}${key ? gK(sgn(m)) : `<span class="ln sh sm_"></span>`}</div>`;
  const EQP = (m, b, key, L, lab) => `<div class="stp ind">${lab ? W_(lab) : ""}${key ? gK(eqP(m, b)) : L <= 0 && m > 0 && b > 0 ? `<span class="nwf">${nw_(`${LP.Y} =`)}${BX("n1")}${nw_(`${LP.X} +`)}${BX("n1")}</span>` : `<span class="nwf">${nw_(`${LP.Y} =`)}</span>${LNF("w")}`}</div>`;
  /* ---------- a question from the quizzes, also when its answer is an equation or a point to mark ---------- */
  function fromQ(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = o || {}; if(s.t !== "eqn" && s.t !== "plot") return fromQ0(it, sig, o);
    const id = sig + stripT(it.q) + "|" + JSON.stringify(s.L || s.ans) + (it.pic || "").length, B = { ask:f.ask || pTx(it.q), why:f.why != null ? f.why : s.why(), full:!!f.full, side:!!f.side, cc:f.cc || "" };
    if(s.t === "eqn") return DRQ(id, Object.assign(B, { fig:f.fig != null ? f.fig : () => it.pic ? picS(it.pic) : "", steps:(L, key) => (key ? "" : wls(f.n != null ? f.n : L >= 2 ? 1 : 0)) + EQP(s.L.m, s.L.b, key, f.bx != null ? f.bx : 1, "") }));
    const W = s.plane, mm = () => FITM(W, 62, 66); return DRQ(id, Object.assign(B, { fig:() => GRD(W, mm()), figKey:() => GRD(W, mm(), { pts:(W.pts || []).concat(s.ans.map(p => [p[0], p[1], "", OKC])), lines:(W.lines || []).concat(f.join ? [SEGL(s.ans, OKC)] : []) }), steps:f.steps || ((L, key) => "") }));
  }
  /* somebody's mistake: choices at Sweet and Mild, a line to write from Medium */
  const MISQ = (used, F, level, sig) => { const wr = li_(level) >= 2 && OPTS.space !== "full" || OPTS.space === "lines"; let last = null; const q = qzQ(used, (Array.isArray(F) ? F : [F]).map(f => l => last = f(l)), level, sig, { n:0 }); if(!q || !wr) return q; const s = last.steps[0], ok = s.opts.find(z => z.ok).h; return Object.assign(q, { full:false, steps:(L, key) => key ? ONEOF(ok) : wls(2) }); };
  /* ---------- figures of a pattern in a row, and a place to draw one at the same size.
     L = [{ n, d: it is drawn by the student }] · unit: the size of one piece on the picture ---------- */
  const LATQ = { sq:"sq", matchSquares:"sd", panes:"sd", stairOutline:"sd", matchTriangles:"iso" }, latOf = id => { const t = ST.figP(id, 2).P[0].e.t; return LATQ[id] || (t === "sq" ? "sq" : t === "dot" ? "box" : ""); }, DRAWN_ = id => !!latOf(id);
  function figD(id, L, key, o){
    o = o || {}; const fs = o.fs || 17, gap = o.gap || 26, W0 = o.W || 940, kd = latOf(id), box = n => { const F = ST.figP(id, n), b = F && F.n ? F.box : null; return b || { minX:0, maxX:1, minY:-1, maxY:0, w:1, h:1 }; };
    const S = L.map(z => { const b = Object.assign({}, box(z.d && z.big ? z.big : z.n)); if(z.d){ const al = ST.PATS[id].align === "bottom", F = v => Math.floor(v + 1e-6), C = v => Math.ceil(v - 1e-6); b.minX = F(b.minX) - 1; b.maxX = C(b.maxX) + 1; b.minY = F(b.minY) - 1; b.maxY = al ? C(b.maxY) : C(b.maxY) + 1; b.w = b.maxX - b.minX; b.h = b.maxY - b.minY; } return { z, b, d:z.d }; });
    const mn = fs * 4.3, wide = s => S.reduce((a, q) => a + Math.max(mn, q.b.w * s), 0) + gap * (S.length - 1); let s = Math.min(o.unit || 30, (o.H || 190) / Math.max(...S.map(q => q.b.h))); while(wide(s) > W0 - 4 && s > 8) s *= .98;
    const H = Math.max(...S.map(q => q.b.h)) * s, y0 = 4 + H, W = Math.max(wide(s) + 4, 40); let x = 2, h = "";
    S.forEach(q => { const w = Math.max(mn, q.b.w * s), xc = x + w / 2, cx = (q.b.minX + q.b.maxX) / 2, X = u => xc + (u - cx) * s, Y = v => y0 - (q.b.maxY - v) * s, F = ST.figP(id, q.z.n), n0 = F ? F.n : 0;
      if(q.d){ const { minX:a, maxX:c, minY:e, maxY:g } = q.b; let p = ""; if(kd === "sq"){ for(let i = a; i <= c + 1e-6; i++) p += `M${f1n(X(i))} ${f1n(Y(e))}V${f1n(Y(g))}`; for(let j = e; j <= g + 1e-6; j++) p += `M${f1n(X(a))} ${f1n(Y(j))}H${f1n(X(c))}`; h += `<path d="${p}" fill="none" stroke="#a9b8cb" stroke-width="1.2"/>`; }
        else if(kd === "sd"){ for(let i = a; i <= c + 1e-6; i++) for(let j = e; j <= g + 1e-6; j++) h += `<circle cx="${f1n(X(i))}" cy="${f1n(Y(j))}" r="2.3" fill="#64748b"/>`; } else if(kd === "iso"){ const r = Math.sqrt(3) / 2; for(let j = 0; j * r <= g - e + 1e-6; j++) for(let i = a - 1; i <= c + 1; i++){ const u = i + (j % 2 ? .5 : 0); if(u >= a - 1e-6 && u <= c + 1e-6) h += `<circle cx="${f1n(X(u))}" cy="${f1n(Y(g - j * r))}" r="2.3" fill="#64748b"/>`; } }
        h += `<rect x="${f1n(X(a))}" y="${f1n(Y(e))}" width="${f1n((c - a) * s)}" height="${f1n((g - e) * s)}" fill="none" stroke="#64748b" stroke-width="1.6"${kd === "sq" ? "" : ' rx="6" stroke-dasharray="6 4"'}/>`; }
      if((!q.d || key) && n0){ const B = F.box; h += ST.figG(id, q.z.n, X((B.minX + B.maxX) / 2), Y((B.minY + B.maxY) / 2), s, q.d ? c => c.b === q.z.n && q.z.n > 1 ? ["#4ade80", "#14532d"] : ["#dcfce7", "#166534"] : LP.tintP(id, o)); }
      h += `<text class="ui" x="${f1n(xc)}" y="${f1n(y0 + fs * 1.4)}" font-size="${fs}" text-anchor="middle" fill="#334155">Figure ${q.z.n}</text>`; x += w + gap; });
    return { svg:svgQ(W, y0 + fs * 1.9, h, "figD", `${ST.PATS[id].name}: figures ${L.map(z => z.n).join(", ")}`), s };
  }
  const FGD = (id, L, key, o) => picS(figD(id, L, key, o).svg, (o || {}).k || .172, (o || {}).mx || 162);
  const FIGT = h => `<div class="figRow ind">${h}</div>`;
  /* the pieces of a pattern in words */
  const NOUN = (id, n) => nounN(id, n == null ? 2 : n), pickP = (used, level, sig, ok) => uq(used, () => patOf(level, ok), z => sig + z.id);
