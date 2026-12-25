  /* =====================================================================
     THE PAPER, POLYNOMIALS (tools/polynomials-quiz/ws/pcom.js): what
     Polynomials: Operations and Division and Polynomials: Factors, Zeroes
     and Graphs share on paper: columns to add in, a grid to multiply or
     divide in, long division to finish, and an axis to sketch on. The
     card, the scaffolds and the answer key are the linear family's
     (tools/linear-quiz/ws/common.js) with the functions family's tables
     (tools/functions-quiz/ws/fcom.js).
     ===================================================================== */
  const mH_ = h => `<span class="nw">${h}</span>`, AX = `${X_}\u2011axis`, AY = `${Y_}\u2011axis`;
  /* a term, a polynomial or a number in the key's green */
  const gT = (v, n) => gK(mH_(v ? terH(v, n) : "0")), gP = c => gK(mH_(polH(c)));
  const DP = (c, n) => defP(c, n), divQ = z => `${sn(`(${polH(z.P)})`)} <span class="nw">÷ ${brS(z.D)}</span>`;
  /* a line to write on after some maths */
  const wLab = t => /[a-z]{3}/i.test(stripT(t)) ? W_(t) : t, ML = (l0, v, key, tail, lab) => (lab = wLab(l0), key) ? row(lab, /[a-z]{3}/i.test(stripT(v)) ? `<b class="gK wdK">${v}</b>` : gK(v)) : `<div class="stp ind">${lab}<span class="ln"></span>${tail || ""}</div>`;
  /* the cells of a grid: a line or a green answer. pre: printed already */
  const CEL = (v, n, key, pre, cls) => `<td class="${cls || ""}">${pre ? mH_(v ? terH(v, n) : "0") : key ? gT(v, n) : ""}</td>`;
  /* a grid to multiply in. o.pre(r, c): this cell is printed; o.bare: the sides are for the student too */
  function MGRID(a, b, key, o){
    o = o || {}; const A = terms(a), B = terms(b), pre = o.pre || (() => false), sd = (v, n) => o.bare && !key ? "" : o.bare ? gT(v, n) : mH_(terH(v, n));
    return `<table class="aG ind"><tr><th class="cn">×</th>${B.map(([v, n]) => `<th class="${o.bare ? "bl" : ""}">${sd(v, n)}</th>`).join("")}</tr>${A.map(([v, n], r) => `<tr><th class="sd${o.bare ? " bl" : ""}">${sd(v, n)}</th>${B.map(([w, m], c) => CEL(v * w, n + m, key, pre(r, c))).join("")}</tr>`).join("")}</table>`;
  }
  /* a grid to divide in: the quotient goes on top, a column at a time; what is left over has a box of its own */
  function DGRID(z, key, o){
    o = o || {}; const V = divP(z.P, z.D), R = V.rounds, pre = o.pre || (() => false), top = c => pre(0, c) && o.top !== false, L = z.D[1], b = cfAt(z.D, 0), r = cfAt(V.r, 0), side = (v, n) => o.bare && !key ? "" : o.bare ? gT(v, n) : mH_(terH(v, n));
    return `<table class="aG dG ind"><tr><th class="cn"></th>${R.map((q, c) => `<th class="tp">${top(c) ? mH_(q.t ? terH(q.t, q.n) : "0") : key ? gT(q.t, q.n) : ""}</th>`).join("")}<td class="gap" rowspan="2"></td><td class="rh" rowspan="2"><span>left over</span></td></tr><tr><th class="sd${o.bare ? " bl" : ""}">${side(L, 1)}</th>${R.map((q, c) => CEL(L * q.t, q.n + 1, key, pre(0, c))).join("")}</tr><tr><th class="sd${o.bare ? " bl" : ""}">${side(b, 0)}</th>${R.map((q, c) => CEL(b * q.t, q.n, key, pre(1, c))).join("")}<td class="gap"></td><td class="rm">${key ? gK(mH_(nu(r))) : ""}</td></tr></table>`;
  }
  /* long division. show 2: the first line of working is printed · 1: a line for each number · 0: room to set it out */
  function LDIV(z, key, show){
    const V = divP(z.P, z.D), R = V.rounds, d = degP(z.P), C = powsOf(d), L = z.D[1], b = cfAt(z.D, 0), em = (k, c) => `<td class="${c || ""}"></td>`.repeat(k), sg = (v, n, lead) => mH_((lead ? v < 0 ? MINUS : "" : v < 0 ? `${MINUS}&nbsp;` : "+&nbsp;") + (v ? terB(v, n, 1) : n ? `0${powH(n)}` : "0"));
    const cell = (v, n, lead, on, cls, tail) => `<td class="${cls || ""}">${on ? sg(v, n, lead) : key ? gK(sg(v, n, lead)) : show ? '<span class="ln ld"></span>' : ""}${tail || ""}</td>`, MB = `${MINUS}(`;
    let h = `<tr>${em(2)}${C.map(n => { const c = R.findIndex(q => q.n === n); return c < 0 ? em(1) : cell(R[c].t, n, !c, show === 2 && !c); }).join("")}</tr>`;
    h += `<tr class="p"><td class="dv" colspan="2">${mH_(polH(z.D))}</td>${C.map(n => `<td class="in">${cfAt(z.P, n) || show ? sg(cfAt(z.P, n), n, n === d) : key ? gK(sg(0, n)) : ""}</td>`).join("")}</tr>`;
    if(show || key) R.forEach((q, i) => { const on = show === 2 && !i, last = !q.n;
      h += `<tr class="t">${em(1)}<td class="mi">${C.indexOf(q.n + 1) === 0 ? MB : ""}</td>${C.map(n => { const k = C.indexOf(n), a = C.indexOf(q.n + 1); return n === q.n + 1 ? cell(L * q.t, n, true, on, "ul") : n === q.n ? cell(b * q.t, n, false, on, "ul", ")") : k === a - 1 ? `<td class="mi">${MB}</td>` : em(1); }).join("")}</tr>`;
      h += `<tr>${em(2)}${C.map(n => n === q.n ? cell(last ? cfAt(V.r, 0) : cfAt(q.left, n), n, true, on, last ? "rmd" : "") : !last && n === q.n - 1 ? cell(cfAt(z.P, n), n, false, on) : em(1)).join("")}</tr>`; });
    return `<table class="lD ind${show || key ? "" : " open"}">${h}</table>${show || key ? "" : `<div class="ldR" style="--n:${2 * R.length}"></div>`}`;
  }
  /* columns to add or take away in. rows [{ h, c: its coefficients, b: true for the student to fill in, pre }] */
  function COLT(rows, d, key, o){
    o = o || {}; const N = powsOf(d); return `<table class="cT ind"><tr><th></th>${N.map(n => `<th>${n ? EQ0(powH(n)) : "1"}</th>`).join("")}</tr>${rows.map(r => `<tr class="${r.sum ? "sum" : ""}"><th class="lab">${r.h}</th>${N.map(n => { const v = cfAt(r.c, n); return `<td>${r.b ? key ? gK(mH_(nu(v))) : "" : mH_(nu(v))}</td>`; }).join("")}</tr>`).join("")}</table>`;
  }
  /* ---------- an axis to sketch on ----------
     zeroes marked or not (o.mk); the key draws the graph. mid: the axis in the middle, so that its place gives nothing away. W × H in units; .2 mm to a unit */
  function SKA(cs, key, o){
    o = o || {}; const L = cs.map(c => Array.isArray(c) ? { c } : c), c0 = L[0].c, W = o.W || 370, H = o.H || 250, w0 = winP(c0, { also:L.slice(1).map(z => z.c), r:.2, x:o.x }), m0 = Math.max(-w0.y0, w0.y1), w = o.mid ? Object.assign({}, w0, { y0:-m0, y1:m0 }) : w0, X = x => 12 + (x - w.x0) / (w.x1 - w.x0) * (W - 24), Y = y => H - 10 - (y - w.y0) / (w.y1 - w.y0) * (H - 20), y0 = Y(0), A = "#334155", win = [w.x0, w.x1, w.y0, w.y1]; let h = `<path d="M6 ${f1q(y0)}H${W - 6}M${f1q(X(0))} ${H - 5}V5" stroke="${A}" stroke-width="1.7" fill="none"/>` + headQ([0, y0], [W - 4, y0], A, 8) + headQ([X(0), H], [X(0), 3], A, 8);
    for(let v = Math.ceil(w.x0 + .15); v <= w.x1 - .3; v++) h += `<path d="M${f1q(X(v))} ${f1q(y0 - 4)}v8" stroke="${A}" stroke-width="1.4"/>${v || o.y0 === 0 ? `<text x="${f1q(X(v))}" y="${f1q(y0 + 17)}" font-size="13" text-anchor="middle" fill="${A}" class="halo">${nu(v)}</text>` : ""}`;
    h += `<text x="${W - 9}" y="${f1q(y0 - 8)}" font-size="15" text-anchor="middle" fill="${A}"><tspan font-style="italic">x</tspan></text><text x="${f1q(X(0) + 12)}" y="13" font-size="15" text-anchor="middle" fill="${A}"><tspan font-style="italic">y</tspan></text>`;
    L.forEach((z, i) => { if(z.pre || key) h += curveS(X, Y, win, x => hornP(z.c, x), { c:z.pre ? "#475569" : PLN.green, sw:z.pre ? 2.2 : 3, dash:z.pre && !z.solid ? "7 5" : "", go:z.pre && !z.solid ? false : undefined }); });
    (o.mk || []).concat(key ? o.dots || [] : []).forEach(p => { const [x, y] = Array.isArray(p) ? p : [p, 0]; if(y < w.y0 || y > w.y1) return; h += `<circle cx="${f1q(X(x))}" cy="${f1q(Y(y))}" r="4.4" fill="${o.mk && o.mk.includes(p) ? A : PLN.green}" stroke="#fff" stroke-width="1.4"/>`; });
    if(key && o.yi != null && o.yi > w.y0 && o.yi < w.y1) h += `<text x="${f1q(X(0) + (o.yl ? -8 : 9))}" y="${f1q(Y(o.yi) + (o.yi > 0 ? -7 : 15))}" font-size="13.5" text-anchor="${o.yl ? "end" : "start"}" fill="${PLN.green}" class="halo">${nu(o.yi)}</text>`;
    return mmW(`<svg class="pcPic skA" viewBox="0 0 ${W} ${H}" role="img" aria-label="Axes to sketch on">${h}</svg>`, (o.mm || .2) * DK());
  }
  /* the signs of the factors in rows, on top of the axis; then the graph */
  function STRIPP(F, key, L, o){
    o = o || {}; const SR = signRow(F), n = SR.rows.length, N = SR.prod.length, lw = 74, W = 470, rh = 27, cw = (W - lw - 14) / N, A = "#334155", x = j => lw + j * cw, rows = SR.rows.map(r => [r.num ? cfT(r.c[0]) : polT(r.c), r.s]).concat([["~P~(~x~)", SR.prod]]); let h = "";
    rows.forEach(([t, s], i) => { const y = 4 + i * rh + (i === n ? 5 : 0); h += `<text x="${lw - 8}" y="${y + 17}" font-size="15.5" text-anchor="end" fill="#0f172a">${t.replace(/~([^~]+)~/g, '<tspan font-style="italic">$1</tspan>')}</text>`; s.forEach((v, j) => { const pre = L === 0 && i === 0; h += `<rect x="${f1q(x(j) + 1.5)}" y="${y}" width="${f1q(cw - 3)}" height="${rh - 4}" rx="4" fill="#fff" stroke="${i === n ? "#111827" : "#94a3b8"}" stroke-width="${i === n ? 1.7 : 1.2}"/>` + (key || pre ? `<text x="${f1q(x(j) + cw / 2)}" y="${y + 17.5}" font-size="18" text-anchor="middle" fill="${pre ? A : PLN.green}" font-weight="800">${v > 0 ? "+" : MINUS}</text>` : ""); }); });
    const top = 4 + (n + 1) * rh + 9, h2 = o.h || 96, y0 = top + h2 / 2, G = SR.cuts.map((c, j) => [j + 1, (gather(F).find(z => near0(z[0], c)) || [0, 1])[1]]), sg = SR.prod[N - 1], f = u => sg * G.reduce((p, [a, m]) => p * Math.pow(u - a, m), 1); let mx = 0; for(let q = 0; q <= 60; q++) mx = Math.max(mx, Math.abs(f(1 + (N - 2) * q / 60)));   /* its tallest hump fills the band */
    h += `<path d="M${lw - 4} ${f1q(y0)}H${W - 6}" stroke="${A}" stroke-width="1.7"/>` + headQ([0, y0], [W - 3, y0], A, 8) + `<text x="${W - 8}" y="${f1q(y0 - 8)}" font-size="15" text-anchor="middle" fill="${A}"><tspan font-style="italic">x</tspan></text>`;
    SR.cuts.forEach((c, j) => { h += `<path d="M${f1q(x(j + 1))} 4V${f1q(top + h2 - 4)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/><circle cx="${f1q(x(j + 1))}" cy="${f1q(y0)}" r="3.6" fill="${A}"/><text x="${f1q(x(j + 1) + 5)}" y="${f1q(y0 + 17)}" font-size="14" fill="${A}" class="halo">${nu(c)}</text>`; });
    if(key) h += curveS(x, v => y0 - v * (h2 / 2 - 5), [.1, N - .1, -1, 1], u => .82 * f(u) / mx, { c:PLN.green, sw:2.8 });
    return mmW(`<svg class="pcPic stS" viewBox="0 0 ${W} ${f1q(top + h2)}" role="img" aria-label="A row of boxes for the sign of each factor">${h}</svg>`, .215 * DK(), 150);
  }
  /* rows of a table with a small picture in the key */
  const KIP = m => `<span class="kiP">${kindI(m, "#15803d")}</span>`;
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
