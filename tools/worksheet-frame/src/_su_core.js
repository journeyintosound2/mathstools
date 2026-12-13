  /* =====================================================================
     SURDS — THE WORKSHEET'S BANK (2026-12-13)
     The exact values (Σ c·√m) / d are the Surds quizzes' (tools/surds-quiz/
     parts/q2_values.js, copied verbatim: keep in step). After them: the maths
     as HTML on paper, radicals drawn in SVG for the pictures, the pictures in
     mm (the square cut into equal squares, lengths end to end, lengths make an
     area, the area model, a right-angled triangle) and one maker per section.
     The picture is the teaching tool's: √x is the side of a square of area x.
     ===================================================================== */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; };
  const isSquare = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  /* n = k²·m with m square-free */
  function sqPart(n){
    let k = 1, m = n;
    for(let p = 2; p * p <= m; p++) while(m % (p * p) === 0){ m /= p * p; k *= p; }
    return { k, m };
  }
  const sqFree = n => sqPart(n).k === 1;
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };

  /* ---------------- exact values (the quizzes', verbatim) ---------------- */
  function vNorm(v){
    const t = {};
    Object.keys(v.t).forEach(m => { if(v.t[m]) t[m] = v.t[m]; });
    let d = v.d;
    if(d < 0){ d = -d; Object.keys(t).forEach(m => { t[m] = -t[m]; }); }
    const ks = Object.keys(t);
    if(!ks.length) return { t:{}, d:1 };
    let g = d; ks.forEach(m => { g = gcd(g, t[m]); });
    if(g > 1){ ks.forEach(m => { t[m] /= g; }); d /= g; }
    return { t, d };
  }
  const vZ = () => ({ t:{}, d:1 });
  function vT(c, r, d){ if(r === 0 || c === 0) return vZ(); const p = sqPart(r); return vNorm({ t:{ [p.m]:c * p.k }, d:d || 1 }); }
  const vN = n => vT(n, 1);
  function vAdd(a, b){
    const t = {};
    Object.keys(a.t).forEach(m => { t[m] = (t[m] || 0) + a.t[m] * b.d; });
    Object.keys(b.t).forEach(m => { t[m] = (t[m] || 0) + b.t[m] * a.d; });
    return vNorm({ t, d:a.d * b.d });
  }
  const vNeg = a => vNorm({ t:Object.fromEntries(Object.keys(a.t).map(m => [m, -a.t[m]])), d:a.d });
  const vSub = (a, b) => vAdd(a, vNeg(b));
  function vMul(a, b){
    let out = { t:{}, d:a.d * b.d };
    Object.keys(a.t).forEach(ma => Object.keys(b.t).forEach(mb => {
      const p = sqPart(+ma * +mb);
      out.t[p.m] = (out.t[p.m] || 0) + a.t[ma] * b.t[mb] * p.k;
    }));
    return vNorm(out);
  }
  const vDiv = (a, k) => vNorm({ t:Object.assign({}, a.t), d:a.d * k });
  function vEq(a, b){
    a = vNorm(a); b = vNorm(b);
    if(a.d !== b.d) return false;
    const ka = Object.keys(a.t), kb = Object.keys(b.t);
    return ka.length === kb.length && ka.every(m => a.t[m] === b.t[m]);
  }
  const vSum = list => list.reduce((s, v) => vAdd(s, v), vZ());
  const vVal = v => Object.keys(v.t).reduce((s, m) => s + v.t[m] * Math.sqrt(+m), 0) / v.d;

  /* =====================================================================
     MATHS AS HTML, ON PAPER
     ===================================================================== */
  let OPTS = { space:"fade", work:["roots", "add", "mul", "exp"] };
  const LV = l => `<i class="lv">${l}</i>`;
  const hf = (n, d, cls) => `<span class="fr${cls ? " " + cls : ""}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const neg = s => String(s).replace(/^-/, "−");
  const OP = s => `<span class="opS">${s}</span>`;
  const EQ = `<span class="eqS">=</span>`;
  const TIMES = OP("×");
  /* c√m as written (m = 1: a whole number; c = 1: no 1) */
  const SH = (c, m) => m === 1 ? String(c) : c === 1 ? RAD(m) : `<span class="nw">${c}${RAD(m)}</span>`;
  /* a signed term in a sum: the first carries only a minus */
  const termH = (c, m, first) => (c < 0 ? (first ? "−" : OP("−")) : (first ? "" : OP("+"))) + SH(Math.abs(c), m);
  /* a value: the whole number first, then the surds smallest first; a sum never starts with a minus if a later term is positive */
  function vParts(v){
    v = vNorm(v);
    let ks = Object.keys(v.t).map(Number).sort((a, b) => a - b);
    if(ks.length > 1 && v.t[ks[0]] < 0){ const j = ks.findIndex(m => v.t[m] > 0); if(j > 0){ const m = ks.splice(j, 1)[0]; ks.unshift(m); } }
    return { v, ks };
  }
  function vH(v){
    const { v:w, ks } = vParts(v);
    if(!ks.length) return "0";
    const top = ks.map((m, i) => termH(w.t[m], m, i === 0)).join("");
    return w.d === 1 ? top : hf(top, String(w.d));
  }
  /* a written expression from terms [{c, n}] (n as written, not simplified) */
  const exprH = ts => ts.map((t, i) => termH(t.c, t.n, i === 0)).join("");
  const bracketH = ts => ts.length > 1 ? `(${exprH(ts)})` : exprH(ts);
  const bx = (cls, v) => `<span class="bx${cls ? " " + cls : ""}${v != null ? " k" : ""}">${v != null ? v : ""}</span>`;
  const RADB = (cls, v) => RAD(bx(cls, v));
  const MQ = h => `<span class="mq">${h}</span>`;

  /* =====================================================================
     RADICALS IN SVG (the pictures): text, a drawn tick and a vinculum.
     items: strings and { r:"radicand" } (and { s:"small" } for a raised ²).
     Widths are estimated from the maths font's digit width (.5em).
     ===================================================================== */
  const CW = ch => /[0-9]/.test(ch) ? .52 : ch === " " ? .26 : /[+−×=]/.test(ch) ? .78 : /[()]/.test(ch) ? .36 : ch === "?" ? .5 : /[a-z]/i.test(ch) ? .52 : .55;
  const tw = (s, fs) => [...String(s)].reduce((w, ch) => w + CW(ch) * fs, 0);
  function svW(items, fs){
    return items.reduce((w, it) => w + (typeof it === "string" ? tw(it, fs) : it.r != null ? .56 * fs + tw(it.r, fs) + .12 * fs : it.s != null ? tw(it.s, fs * .62) : 0), 0);
  }
  /* items for c√m, and a signed term */
  const svT = (c, m) => m === 1 ? [String(c)] : c === 1 ? [{ r:String(m) }] : [String(c), { r:String(m) }];
  const svTerm = (c, m, first) => (c < 0 ? [first ? "−" : " − "] : first ? [] : [" + "]).concat(svT(Math.abs(c), m));
  function svV(v){
    const { v:w, ks } = vParts(v);
    if(!ks.length) return ["0"];
    let out = []; ks.forEach((m, i) => { out = out.concat(svTerm(w.t[m], m, i === 0)); });
    return out;
  }
  function sv(x, y, items, fs, o){
    o = o || {};
    const W = svW(items, fs), anchor = o.anchor || "middle", fill = o.fill || "#111827", cls = o.cls || "svT";
    let cx = anchor === "middle" ? x - W / 2 : anchor === "end" ? x - W : x, s = "";
    if(o.bg) s += `<rect x="${(cx - .8).toFixed(2)}" y="${(y - fs * .95).toFixed(2)}" width="${(W + 1.6).toFixed(2)}" height="${(fs * 1.3).toFixed(2)}" rx=".8" fill="${o.bg}"/>`;
    items.forEach(it => {
      if(typeof it === "string"){
        if(it.trim()) s += `<text x="${cx.toFixed(2)}" y="${y.toFixed(2)}" font-size="${fs.toFixed(2)}" class="${cls}" fill="${fill}" xml:space="preserve">${it.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
        cx += tw(it, fs);
      } else if(it.r != null){
        const w = .5 * fs, top = y - fs * .86, h = fs * 1.08;
        const P = (px, py) => `${(cx + px / 10 * w).toFixed(2)},${(top + py / 24 * h).toFixed(2)}`;
        s += `<path d="M${P(.6, 14.5)} L${P(2.6, 13)} L${P(5.4, 22.5)} L${P(9.6, .9)}" fill="none" stroke="${fill}" stroke-width="${(fs * .065).toFixed(3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
        const rw = tw(it.r, fs) + .12 * fs, x0 = cx + w + .06 * fs;
        s += `<line x1="${(cx + w - .02).toFixed(2)}" y1="${(top + .02).toFixed(2)}" x2="${(x0 + rw).toFixed(2)}" y2="${(top + .02).toFixed(2)}" stroke="${fill}" stroke-width="${(fs * .065).toFixed(3)}"/>`;
        s += `<text x="${(x0 + .04 * fs).toFixed(2)}" y="${y.toFixed(2)}" font-size="${fs.toFixed(2)}" class="${cls}" fill="${fill}">${it.r}</text>`;
        cx = x0 + rw;
      } else if(it.s != null){
        s += `<text x="${cx.toFixed(2)}" y="${(y - fs * .42).toFixed(2)}" font-size="${(fs * .62).toFixed(2)}" class="${cls}" fill="${fill}">${it.s}</text>`;
        cx += tw(it.s, fs * .62);
      }
    });
    return s;
  }
  const svgOpen = (W, H, cls) => `<svg class="${cls || "pic"}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm" viewBox="0 0 ${W.toFixed(2)} ${H.toFixed(2)}" aria-hidden="true">`;
  /* the surd kinds' colours (the tool's): √2 blue, √3 purple, √5 teal, √6 orange, √7 pink */
  const KCOL = { 1:["#fde68a", "#b45309"], 2:["#dbeafe", "#1d4ed8"], 3:["#ede9fe", "#6d28d9"], 5:["#ccfbf1", "#0f766e"], 6:["#ffedd5", "#c2410c"], 7:["#fce7f3", "#be185d"], 10:["#e0f2fe", "#0369a1"], 11:["#f1f5f9", "#334155"] };
  const kcol = m => KCOL[m] || ["#f1f5f9", "#334155"];

  /* =====================================================================
     PICTURES IN MM
     ===================================================================== */
  /* the square of area n = k²·m, cut k by k into squares of area m (the tool's tab 2) */
  function squareSVG(k, m, o){
    o = o || {};
    const S = o.s || 26, fs = o.fs || 3.3, top = 6, left = o.key ? 10 : 3, W = left + S + 4, H = top + S + (o.key ? 8 : 3), c = S / k;
    let s = svgOpen(W, H, "pic sqp");
    s += `<rect x="${left}" y="${top}" width="${S}" height="${S}" fill="#f0fdf4" stroke="#15803d" stroke-width=".5"/>`;
    if(o.cut) for(let i = 1; i < k; i++){
      s += `<line x1="${left + i * c}" y1="${top}" x2="${left + i * c}" y2="${top + S}" stroke="#15803d" stroke-width=".28" stroke-dasharray="1 .7"/>`;
      s += `<line x1="${left}" y1="${top + i * c}" x2="${left + S}" y2="${top + i * c}" stroke="#15803d" stroke-width=".28" stroke-dasharray="1 .7"/>`;
    }
    if(o.cut && o.piece != null){
      s += `<rect x="${left + .5}" y="${top + .5}" width="${c - 1}" height="${c - 1}" fill="#bbf7d0" stroke="none"/>`;
      if(o.piece !== "") s += sv(left + c / 2, top + c / 2 + fs * .34, [String(o.piece)], Math.min(fs, c * .5), { fill:"#166534" });
    }
    s += sv(left + S / 2, top - 1.6, o.area || [], fs * .92, { cls:"svL", fill:"#475569" });
    if(o.key){
      s += sv(left + S / 2, top + S + 5.4, svT(k, m), fs, { fill:"#15803d" });
      s += sv(left - 1.6, top + S / 2 + 1.2, svT(k, m), fs * .9, { fill:"#15803d", anchor:"end" });
    }
    return s + `</svg>`;
  }
  /* lengths end to end: each term a rod of pieces of length √m along a number line (the tool's tab 3).
     terms [{c, n}] as written; a − term is taken away from the end (hatched). */
  function rodsSVG(terms, o){
    o = o || {};
    const W = o.w || 84, fs = 3.1, rh = 4.6, lineY = 15, P = terms.map(t => { const p = sqPart(t.n); return Object.assign({}, t, { k:p.k, m:p.m, L:Math.abs(t.c) * Math.sqrt(t.n) }); });
    const pos = P.filter(t => t.c > 0), tot = pos.reduce((a, t) => a + t.L, 0), negL = P.filter(t => t.c < 0).reduce((a, t) => a + t.L, 0);
    const units = Math.ceil(tot + .4), u = Math.min(9, (W - 8) / units), x0 = 3, X = v => x0 + v * u;
    const H = lineY + (negL ? 14 : 8);
    let s = svgOpen(W, H, "pic rods");
    s += `<defs><pattern id="hatch${o.id || ""}" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#dc2626" stroke-width=".5"/></pattern></defs>`;
    s += `<line x1="${X(0) - 1}" y1="${lineY}" x2="${X(units) + 1.4}" y2="${lineY}" stroke="#111827" stroke-width=".35"/>`;
    const step = units > 14 ? 2 : 1;
    for(let i = 0; i <= units; i++){
      s += `<line x1="${X(i).toFixed(2)}" y1="${lineY - .9}" x2="${X(i).toFixed(2)}" y2="${lineY + .9}" stroke="#94a3b8" stroke-width=".25"/>`;
      if(i % step === 0) s += `<text x="${X(i).toFixed(2)}" y="${lineY + 3.6}" text-anchor="middle" font-size="2.4" class="svL">${i}</text>`;
    }
    let at = 0;
    pos.forEach(t => {
      const [bg, st] = kcol(t.m), x = X(at), w = t.L * u, y = lineY - rh - .4;
      s += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${rh}" fill="${bg}" stroke="${st}" stroke-width=".35"/>`;
      if(o.cut){ const pc = Math.sqrt(t.m) * u; for(let j = 1; j < Math.abs(t.c) * t.k; j++) s += `<line x1="${(x + j * pc).toFixed(2)}" y1="${y}" x2="${(x + j * pc).toFixed(2)}" y2="${y + rh}" stroke="${st}" stroke-width=".3" stroke-dasharray=".8 .5"/>`; }
      s += sv(x + w / 2, y - 1.4, svT(t.c, t.n), fs);
      at += t.L;
    });
    let back = at;
    P.filter(t => t.c < 0).forEach(t => {
      const w = t.L * u, x = X(back) - w, y = lineY + 4.6;
      s += `<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${rh * .8}" fill="url(#hatch${o.id || ""})" stroke="#dc2626" stroke-width=".35"/>`;
      if(o.cut){ const pc = Math.sqrt(t.m) * u; for(let j = 1; j < Math.abs(t.c) * t.k; j++) s += `<line x1="${(x + j * pc).toFixed(2)}" y1="${y}" x2="${(x + j * pc).toFixed(2)}" y2="${y + rh * .8}" stroke="#dc2626" stroke-width=".3" stroke-dasharray=".8 .5"/>`; }
      s += sv(x + w / 2, y + rh * .8 + 3.4, ["take away "].concat(svT(-t.c, t.n)), fs * .85, { fill:"#b91c1c" });
      back -= t.L;
    });
    return s + `</svg>`;
  }
  /* lengths make an area: a rectangle a pieces of √p along by b pieces of √q up (the tool's tab 4), drawn to scale.
     o.cells: draw the cells; o.area: what is written inside; o.top / o.side: the side labels (items) */
  function rectSVG(a, p, b, q, o){
    o = o || {};
    const fs = 3.2, Lw = a * Math.sqrt(p), Lh = b * Math.sqrt(q), sc = Math.min(o.maxW / Lw || 9, (o.maxH || 30) / Lh, 10), w = Lw * sc, h = Lh * sc;
    const left = 4 + Math.max(svW(o.side || [], fs), 4), top = 7, W = left + w + 4, H = top + h + 3;
    let s = svgOpen(W, H, "pic rect");
    s += `<rect x="${left}" y="${top}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${o.fill || "#eff6ff"}" stroke="#1e3a8a" stroke-width=".45"/>`;
    if(o.cells){
      for(let i = 1; i < a; i++) s += `<line x1="${(left + i * w / a).toFixed(2)}" y1="${top}" x2="${(left + i * w / a).toFixed(2)}" y2="${(top + h).toFixed(2)}" stroke="#1e3a8a" stroke-width=".25" stroke-dasharray="1 .7"/>`;
      for(let i = 1; i < b; i++) s += `<line x1="${left}" y1="${(top + i * h / b).toFixed(2)}" x2="${(left + w).toFixed(2)}" y2="${(top + i * h / b).toFixed(2)}" stroke="#1e3a8a" stroke-width=".25" stroke-dasharray="1 .7"/>`;
    }
    s += sv(left + w / 2, top - 1.6, o.top || [], fs);
    s += sv(left - 1.4, top + h / 2 + fs * .34, o.side || [], fs, { anchor:"end" });
    if(o.area){
      const aw = svW(o.area, fs * .95), inside = aw + 3 < w && fs * 1.6 < h;
      if(inside) s += sv(left + w / 2, top + h / 2 + fs * .34, o.area, fs * .95, { fill:o.areaFill || "#1e3a8a", bg:"rgba(255,255,255,.85)" });
      else return s.replace(/height="[0-9.]+mm" viewBox="0 0 ([0-9.]+) ([0-9.]+)"/, (m0, ww, hh) => `height="${(+hh + 6).toFixed(1)}mm" viewBox="0 0 ${ww} ${(+hh + 6).toFixed(2)}"`) + sv(left + w / 2, top + h + 5.2, o.area, fs * .95, { fill:o.areaFill || "#1e3a8a" }) + `</svg>`;
    }
    return s + `</svg>`;
  }
  /* the area model for brackets (schematic, room to write): A along the top, B down the side; cells[i][j] items or null */
  function areaSVG(A, B, o){
    o = o || {};
    const fs = 3.2, cw = o.cw || 22, ch = o.ch || 11, left = 4 + Math.max(...B.map(t => svW(svTerm(t.c, t.n, true), fs)), 5), top = 7;
    const W = left + A.length * cw + 3, H = top + B.length * ch + 2;
    let s = svgOpen(W, H, "pic area");
    A.forEach((t, i) => { if(o.sides !== false) s += sv(left + (i + .5) * cw, top - 1.8, svTerm(t.c, t.n, true), fs, { fill:t.c < 0 ? "#b91c1c" : "#111827" }); });
    B.forEach((t, j) => { if(o.sides !== false) s += sv(left - 1.6, top + (j + .5) * ch + fs * .34, svTerm(t.c, t.n, true), fs, { anchor:"end", fill:t.c < 0 ? "#b91c1c" : "#111827" }); });
    A.forEach((ta, i) => B.forEach((tb, j) => {
      const negC = ta.c * tb.c < 0, x = left + i * cw, y = top + j * ch;
      s += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cw}" height="${ch}" fill="${o.key ? (negC ? "#fef2f2" : "#f0fdf4") : "#fff"}" stroke="${o.key && negC ? "#dc2626" : "#334155"}" stroke-width=".4"${o.key && negC ? ` stroke-dasharray="1.2 .7"` : ""}/>`;
      const c = o.cells && o.cells[i] && o.cells[i][j];
      if(c) s += sv(x + cw / 2, y + ch / 2 + fs * .34, c, Math.min(fs, (cw - 2) / Math.max(1, svW(c, 1)) ), { fill:negC ? "#b91c1c" : "#15803d" });
      if(o.cross && o.cross.some(([a, b]) => a === i && b === j)) s += `<line x1="${x + 2}" y1="${y + ch - 2}" x2="${x + cw - 2}" y2="${y + 2}" stroke="#dc2626" stroke-width=".45"/>`;
    }));
    return s + `</svg>`;
  }
  /* a right-angled triangle: legs a (along) and b (up), drawn to scale; labels as items */
  function triSVG(a, b, o){
    o = o || {};
    const fs = 3.2, sc = Math.min((o.maxW || 40) / a, (o.maxH || 26) / b), w = a * sc, h = b * sc;
    const left = 3 + Math.max(svW(o.lb || [], fs), 3) + 1.5, top = 4, W = left + w + Math.max(10, svW(o.lc || [], fs) * .6 + 6), H = top + h + 7;
    let s = svgOpen(W, H, "pic tri");
    const A = [left, top + h], B = [left + w, top + h], C = [left, top];
    s += `<path d="M${A[0]},${A[1]} L${B[0].toFixed(2)},${B[1].toFixed(2)} L${C[0]},${C[1]} Z" fill="#f8fafc" stroke="#111827" stroke-width=".45"/>`;
    s += `<path d="M${left},${top + h - 2.6} h2.6 v2.6" fill="none" stroke="#111827" stroke-width=".3"/>`;
    s += sv(left + w / 2, top + h + 4.6, o.la || [], fs);
    s += sv(left - 1.4, top + h / 2 + fs * .34, o.lb || [], fs, { anchor:"end" });
    const mx = left + w / 2, my = top + h / 2, nx = h, ny = -w, nl = Math.hypot(nx, ny);
    s += sv(mx + nx / nl * 3.2, my + ny / nl * 3.2 + fs * .34, o.lc || [], fs, { anchor:"start", fill:o.lcFill || "#111827" });
    return s + `</svg>`;
  }

  /* =====================================================================
     THE QUESTIONS (one maker per section; q.level is set by the frame)
     ===================================================================== */
  const NAMES = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco", "Chloe", "Jordan"];
  function fresh(used, make, keyOf){
    for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 400; t++){ const x = make(); if(x != null) return x; }
    return null;
  }
  const M5 = [2, 3, 5, 6, 7], M7 = [2, 3, 5, 6, 7, 10, 11], M10 = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
  const T = (c, n) => ({ c, n });
  const valOf = ts => vSum(ts.map(t => vT(t.c, t.n)));

  /* A: square roots (a table of four) */
  function qRoots(level, i, o, used){
    const L = LVI[level], rows = [];
    const kinds = L === 0 ? ["sq", "bt", "bt", "back"] : L === 1 ? ["sq", "bt", "back", "zero"] : L === 2 ? ["bt", "bt", "back2", "neg"] : ["bt", "bt", "back3", "neg"];
    shuffle(kinds).forEach(k => {
      const r = fresh(used, () => {
        if(k === "sq"){ const a = L === 0 ? rnd(2, 10) : rnd(9, 15); return { k, n:a * a, h:RAD(a * a), key:`${EQ}${a}`, surd:false, why:`${a} × ${a} = ${a * a}` }; }
        if(k === "bt"){ const lo = [2, 10, 50, 120][L], hi = [50, 120, 250, 600][L]; const n = rnd(lo, hi); if(isSquare(n)) return null; const a = Math.floor(Math.sqrt(n)); return { k, n, h:RAD(n), key:`between ${a} and ${a + 1}`, surd:true, why:`${a}² = ${a * a} &lt; ${n} &lt; ${(a + 1) ** 2} = ${a + 1}²` }; }
        if(k === "back"){ const n = pick([2, 3, 5, 6, 7, 10, 11, 13]); return { k, n, h:`(${RAD(n)})<sup>2</sup>`, key:`${EQ}${n}`, surd:false, why:`the square on ${RAD(n)} has area ${n}` }; }
        if(k === "back2"){ const a = rnd(3, 12); return { k, n:a, h:RAD(`${a}<sup>2</sup>`), key:`${EQ}${a}`, surd:false, why:`${RAD(a * a)} = ${a}: the positive root` }; }
        if(k === "back3"){ const c = rnd(2, 5), m = pick([2, 3, 5]); return { k, n:c * 10 + m, h:`(${SH(c, m)})<sup>2</sup>`, key:`${EQ}${c * c * m}`, surd:false, why:`${c}² × ${m} = ${c * c} × ${m}` }; }
        if(k === "zero") return { k, n:0, h:RAD(0), key:`${EQ}0`, surd:false, why:"a square of area 0 has side 0" };
        const a = rnd(2, 9); return { k, n:-a * a, h:RAD(`−${a * a}`), key:"no value", surd:null, why:`no square has area −${a * a}: undefined` };
      }, x => x.k === "bt" ? "robt" + Math.floor(Math.sqrt(x.n)) : "ro" + x.k + x.n);
      rows.push(r);
    });
    return { kind:"roots", rows };
  }
  /* B: simplify (the square cut into equal squares) */
  function qSimp(level, i, o, used){
    const L = LVI[level], entire = L >= 1 && i % 3 === 2;
    if(entire){
      const q = fresh(used, () => { const c = L === 1 ? rnd(2, 4) : L === 2 ? rnd(3, 6) : rnd(4, 9), m = pick(L <= 1 ? [2, 3, 5] : M7); return c * c * m > 800 ? null : { c, m }; }, x => "se" + x.c * x.c * x.m);
      return { kind:"entire", k:q.c, m:q.m, n:q.c * q.c * q.m };
    }
    const q = fresh(used, () => {
      const k = L === 0 ? rnd(2, 3) : L === 1 ? rnd(2, 5) : L === 2 ? rnd(3, 8) : rnd(5, 12), m = pick(L === 0 ? M5 : L === 1 ? M5.concat([10]) : L === 2 ? M7 : M10);
      const n = k * k * m; return n > [60, 150, 300, 700][L] ? null : { k, m, n };
    }, x => "ss" + x.n);
    return { kind:"simp", k:q.k, m:q.m, n:q.n };
  }
  /* C: add and subtract (lengths end to end) */
  function qAdd(level, i, o, used){
    const L = LVI[level];
    const make = () => {
      const m = pick(L <= 1 ? [2, 3, 5] : [2, 3, 5, 6, 7]);
      let ts, kind;
      if(L === 0){
        const a = rnd(1, 6), b = rnd(1, 5), sub = i % 2 === 1 && a > b; if(a === b) return null;
        ts = [T(a, m), T(sub ? -b : b, m)]; kind = "like";
      } else if(L === 1){
        const r = i % 3;
        if(r === 0){ const k1 = rnd(1, 3), k2 = rnd(2, 4); if(k1 === k2) return null; ts = shuffle([T(1, k1 * k1 * m), T(1, k2 * k2 * m)]); kind = "simp"; if(k1 === 1) ts = [T(rnd(2, 4), m), T(1, k2 * k2 * m)]; }
        else if(r === 1){ const a = rnd(2, 6), b = rnd(1, 4), c = rnd(1, a + b - 1); ts = [T(a, m), T(b, m), T(-c, m)]; kind = "three"; }
        else { const p = pick([2, 3, 5].filter(x => x !== m)), a = rnd(1, 4), b = rnd(1, 3), c = rnd(1, 4); ts = [T(a, m), T(b, p), T(c, m)]; kind = "part"; }
      } else if(L === 2){
        const r = i % 3;
        if(r === 2){ const p = pick([2, 3, 5].filter(x => x !== m)), k1 = rnd(2, 3), k2 = rnd(2, 4); if(k1 === k2) return null; ts = [T(1, k1 * k1 * m), T(rnd(1, 3), p), T(1, k2 * k2 * m)]; kind = "part"; }
        else { const ks = [rnd(1, 3), rnd(2, 4), rnd(1, 3)], cs = [1, rnd(1, 2), 1], sg = [1, 1, -1]; ts = ks.map((k, j) => T(sg[j] * cs[j], k * k * m)); kind = "simp3"; }
      } else {
        const p = pick([2, 3, 5, 6].filter(x => x !== m));
        ts = [T(1, rnd(2, 4) ** 2 * m), T(1, rnd(1, 3) ** 2 * p), T(rnd(1, 2), rnd(2, 3) ** 2 * m), T(-1, rnd(2, 4) ** 2 * p)];
        ts = [ts[0], ts[1], ts[2], ts[3]]; kind = "four";
      }
      const v = valOf(ts);
      if(vVal(v) <= 0.01) return null;
      if(ts.some(t => t.n > 200)) return null;
      return { sub:kind, ts, v };
    };
    const q = fresh(used, make, x => "ad" + x.ts.map(t => t.c + "r" + t.n).join(","));
    return Object.assign({ kind:"add" }, q);
  }
  /* D: multiply (lengths make an area) */
  function qMul(level, i, o, used){
    const L = LVI[level];
    const make = () => {
      const r = i % 3;
      if(L === 0){
        if(r === 2){ const k = rnd(2, 5), c = rnd(2, 4), m = pick([2, 3, 5, 7]); return { sub:"whole", a:[k, 1], b:[c, m] }; }
        if(r === 1){ const m = pick([2, 3, 5, 6, 7, 10]); return { sub:"same", a:[1, m], b:[1, m] }; }
        const ab = shuffle([2, 3, 5, 7]).slice(0, 2); return { sub:"plain", a:[1, ab[0]], b:[1, ab[1]] };
      }
      if(L === 1){
        if(r === 0){ const pair = pick([[6, 3], [2, 10], [3, 15], [2, 6], [5, 10], [2, 14], [3, 6], [8, 2], [12, 3], [5, 15], [7, 14], [3, 12]]); return { sub:"plain", a:[1, pair[0]], b:[1, pair[1]] }; }
        const ab = shuffle([2, 3, 5, 7]).slice(0, 2); return { sub:"coef", a:[rnd(2, 4), ab[0]], b:[rnd(2, 4), ab[1]] };
      }
      if(L === 2){
        if(r === 2){ const c = rnd(2, 5), m = pick([2, 3, 5, 6, 7]); return { sub:"sq", a:[c, m], b:[c, m] }; }
        if(r === 1){ const m = pick([2, 3, 5]); return { sub:"coef", a:[rnd(2, 4), m], b:[rnd(2, 5), m] }; }
        const pair = pick([[6, 2], [10, 2], [6, 3], [15, 3], [10, 5], [14, 2], [15, 5], [21, 3]]); return { sub:"coef", a:[rnd(2, 4), pair[0]], b:[rnd(2, 4), pair[1]] };
      }
      if(r === 2){ const tr = pick([[2, 3, 6], [2, 5, 10], [3, 5, 15], [2, 7, 14], [3, 6, 2], [5, 10, 2], [6, 10, 15]]); return { sub:"three", list:shuffle(tr).map(m => [1, m]) }; }
      if(r === 1){ const c = rnd(2, 5), m = pick([3, 5, 6, 7, 10]), d = rnd(2, 4), p = pick([2, 3, 5].filter(x => x !== m)); return { sub:"sqmul", a:[c, m], b:[d, p] }; }
      const pair = pick([[6, 10], [10, 15], [6, 15], [14, 21], [12, 18], [8, 12], [20, 30], [18, 24]]); return { sub:"coef", a:[rnd(2, 5), pair[0]], b:[rnd(2, 5), pair[1]] };
    };
    const q = fresh(used, make, x => "mu" + JSON.stringify(x));
    const fs = q.list || [q.a, q.b];
    q.v = q.sub === "sqmul" ? vMul(vMul(vT(q.a[0], q.a[1]), vT(q.a[0], q.a[1])), vT(q.b[0], q.b[1])) : fs.reduce((v, f) => vMul(v, vT(f[0], f[1])), vN(1));
    return Object.assign({ kind:"mul" }, q);
  }
  /* E: divide: the missing side of a rectangle */
  function qDiv(level, i, o, used){
    const L = LVI[level];
    const make = () => {
      if(L === 0){ const ab = shuffle([2, 3, 5, 7]).slice(0, 2); return { sub:"side", area:[1, ab[0] * ab[1]], side:[1, ab[1]] }; }
      if(L === 1){ const ab = shuffle([2, 3, 5, 7]).slice(0, 2), k = rnd(2, 4), m = rnd(1, 3); return i % 2 ? { sub:"coef", area:[k * m, ab[0] * ab[1]], side:[m, ab[1]] } : { sub:"side", area:[1, ab[0] * ab[1] * pick([1, 1, 4])], side:[1, ab[1]] }; }
      if(L === 2){ return i % 2 ? { sub:"whole", area:[pick([6, 10, 12, 14, 15]), 1], side:[1, pick([2, 3, 5, 6, 7])] } : { sub:"simp", area:[1, pick([96, 72, 150, 90, 120, 60, 80])], side:[1, pick([2, 3, 5, 6])] }; }
      return { sub:"whole", area:[pick([12, 15, 18, 20, 24, 30]), 1], side:[pick([2, 3, 4]), pick([2, 3, 5, 6, 7])] };
    };
    const q = fresh(used, () => {
      const x = make(), A = vT(x.area[0], x.area[1]);
      if(x.sub !== "whole" && x.area[1] % x.side[1]) return null;
      const ans = x.sub === "whole" ? vDiv(vMul(vN(x.area[0]), vT(1, x.side[1])), x.side[0] * x.side[1]) : vDiv(vT(x.area[0], x.area[1] / x.side[1]), x.side[0]);
      if(ans.d !== 1 && x.sub !== "whole") return null;
      if(x.sub === "whole" && (Object.keys(ans.t).length !== 1 || ans.d !== 1)) return null;
      return Object.assign(x, { A, v:ans });
    }, x => "dv" + JSON.stringify(x.area) + JSON.stringify(x.side));
    return Object.assign({ kind:"div" }, q);
  }
  /* F: rationalise the denominator */
  function qRat(level, i, o, used){
    const L = LVI[level];
    const make = () => {
      if(L === 0){ const b = pick([2, 3, 5, 7]), a = rnd(1, 6); if(a % b === 0) return null; return { sub:"unit", top:[a, 1], bot:[1, b] }; }
      if(L === 1){
        if(i % 2 === 0){ const b = pick([2, 3, 5, 7]), a = b * rnd(2, 4); return { sub:"div", top:[a, 1], bot:[1, b] }; }
        const b = pick([2, 3, 5, 7]), k = rnd(2, 3), a = rnd(1, 7); if(gcd(a, k * b) !== 1) return null; return { sub:"kb", top:[a, 1], bot:[k, b] };
      }
      if(L === 2){
        if(i % 2 === 0){ const b = pick([3, 5, 6, 7]), k = rnd(2, 4), a = rnd(2, 12); if(gcd(a, k * b) === 1) return null; return { sub:"kb", top:[a, 1], bot:[k, b] }; }
        const pair = pick([[2, 6], [3, 6], [2, 10], [5, 10], [3, 15], [2, 14], [7, 14], [6, 15], [10, 15]]); return { sub:"rr", top:[1, pair[0]], bot:[1, pair[1]] };
      }
      const a = rnd(2, 6), c = rnd(2, 5), pair = pick([[2, 10], [3, 6], [5, 10], [2, 6], [6, 3], [10, 2], [3, 15], [15, 5], [14, 7]]);
      return { sub:"gen", top:[a, pair[0]], bot:[c, pair[1]] };
    };
    const q = fresh(used, () => {
      const x = make(); if(!x) return null;
      const v = vDiv(vMul(vT(x.top[0], x.top[1]), vT(1, x.bot[1])), x.bot[0] * x.bot[1]);
      if(Object.keys(v.t).length !== 1) return null;
      if(Object.keys(v.t)[0] === "1" && x.sub !== "gen") return null;
      return Object.assign(x, { v });
    }, x => "ra" + JSON.stringify(x.top) + JSON.stringify(x.bot));
    return Object.assign({ kind:"rat" }, q);
  }
  /* G: expand (the area model) */
  const brOK = ts => vVal(valOf(ts)) > .05;
  function qExp(level, i, o, used){
    const L = LVI[level];
    const make = () => {
      const m = pick([2, 3, 5, 7]);
      let A, B, sub;
      if(L === 0){
        const r = i % 3;
        if(r === 0){ A = [T(1, m), T(pick([1, -1]) * rnd(1, 4), 1)]; B = [T(1, m)]; sub = "one"; }
        else if(r === 1){ A = [T(rnd(1, 5), 1), T(1, m)]; B = [T(rnd(2, 5), 1)]; sub = "one"; }
        else { const p = pick([2, 3, 5, 7].filter(x => x !== m && x * m < 36)); A = [T(1, p), T(rnd(1, 3), 1)]; B = [T(1, m)]; sub = "one"; }
      } else if(L === 1){
        if(i % 2 === 0){ A = [T(rnd(1, 4), 1), T(1, m)]; B = Math.random() < .5 ? [T(rnd(1, 4), 1), T(pick([1, -1]), m)] : [T(1, m), T(pick([1, -1]) * rnd(1, 2), 1)]; sub = "two"; }
        else { const pair = pick([[2, 6], [3, 6], [2, 10], [5, 10], [3, 15], [5, 15], [2, 14], [7, 14]]); A = [T(1, pair[1]), T(rnd(1, 3), pair[0])]; B = [T(1, pair[0])]; sub = "onesimp"; }
      } else if(L === 2){
        A = [T(rnd(1, 3), m), T(pick([1, -1]) * rnd(1, 3), 1)]; B = [T(1, m), T(pick([1, -1]) * rnd(1, 4), 1)]; sub = "two";
      } else {
        const p = pick([2, 3, 5, 6].filter(x => x !== m));
        A = [T(rnd(1, 3), m), T(pick([1, -1]) * rnd(1, 2), p)]; B = [T(rnd(1, 2), m), T(pick([1, -1]), p)]; sub = "twosurd";
      }
      if(!brOK(A) || !brOK(B)) return null;
      return { sub, A, B };
    };
    const q = fresh(used, make, x => "ex" + JSON.stringify([x.A, x.B]));
    q.v = vMul(valOf(q.A), valOf(q.B));
    return Object.assign({ kind:"exp" }, q);
  }
  /* H: perfect squares and the difference of two squares */
  function qSq(level, i, o, used){
    const L = LVI[level], dos = i % 2 === 1;
    const make = () => {
      let A, B, sub;
      if(L <= 1){
        const m = pick(dos ? [5, 7, 10, 11, 13] : [2, 3, 5, 7]), c = dos ? rnd(1, Math.floor(Math.sqrt(m))) : rnd(1, 3), s = !dos && L === 1 && Math.random() < .5 ? -1 : 1;
        if(dos){ A = [T(1, m), T(-c, 1)]; B = [T(1, m), T(c, 1)]; sub = "dos"; }
        else { A = [T(1, m), T(s * c, 1)]; B = A; sub = "psq"; }
      } else if(L === 2){
        const m = pick([2, 3, 5, 6, 7]), p = pick([2, 3, 5, 6, 7].filter(x => x !== m));
        if(dos){ const [a, b] = m > p ? [m, p] : [p, m]; A = [T(1, a), T(-1, b)]; B = [T(1, a), T(1, b)]; sub = "dos"; }
        else if(Math.random() < .5){ A = [T(1, m), T(1, p)]; B = A; sub = "psq"; }
        else { A = [T(rnd(2, 3), m), T(pick([1, -1]) * rnd(1, 3), 1)]; B = A; sub = "psq"; }
      } else {
        if(i % 4 === 3){ const c = rnd(2, 5), r = rnd(1, 9); return { sub:"findk", c, r, k:r + c * c }; }
        const m = pick([2, 3, 5]), p = pick([2, 3, 5, 7].filter(x => x !== m)), a = rnd(2, 3), b = rnd(1, 3);
        if(dos){ A = [T(a, m), T(-b, p)]; B = [T(a, m), T(b, p)]; sub = "dos"; }
        else { A = [T(a, m), T(-b, p)]; B = A; sub = "psq"; }
      }
      if(!brOK(A) || !brOK(B)) return null;
      return { sub, A, B };
    };
    const q = fresh(used, make, x => "sq" + JSON.stringify(x));
    if(q.sub !== "findk") q.v = vMul(valOf(q.A), valOf(q.B));
    return Object.assign({ kind:"sp" }, q);
  }
  /* I: spot the mistake (from the work ticked) */
  function misPool(L, o){
    const w = o.work, out = [];
    if(w.includes("roots")){
      out.push(() => { const k = rnd(2, 5), m = pick([2, 3, 5]), n = k * k * m; return { said:`${RAD(n)} = ${SH(k * k, m)}`, what:`${n} = ${k * k} × ${m}, and ${RAD(k * k)} = ${k}: the side of the square of area ${k * k} comes out, not the area.`, right:`${RAD(n)} = ${SH(k, m)}` }; });
      if(L >= 1) out.push(() => { const m = pick([2, 3]), n = 36 * m; return { said:`${RAD(n)} = ${SH(2, 9 * m)}`, what:`It isn't finished: ${9 * m} = 9 × ${m} has a square factor too. Take out the biggest square, 36, first.`, right:`${RAD(n)} = ${SH(6, m)}` }; });
      if(L >= 2) out.push(() => { const a = rnd(3, 9); return { said:`${RAD(`−${a * a}`)} = −${a}`, what:`(−${a})² = ${a * a}, not −${a * a}. No number squares to a negative: a square can't have area −${a * a}.`, right:`${RAD(`−${a * a}`)} is undefined` }; });
      out.push(() => { const n = pick([5, 6, 7, 10, 11]); return { said:`(${RAD(n)})<sup>2</sup> = ${n * n}`, what:`The square on ${RAD(n)} has area ${n}: ${RAD(n)} × ${RAD(n)} = ${n}.`, right:`(${RAD(n)})<sup>2</sup> = ${n}` }; });
    }
    if(w.includes("add")){
      out.push(() => { const [a, b] = pick([[2, 3], [2, 5], [3, 5], [2, 7]]); return { said:`${RAD(a)} + ${RAD(b)} = ${RAD(a + b)}`, what:`Lengths don't add under one root: ${RAD(a)} + ${RAD(b)} ≈ ${Math.sqrt(a).toFixed(2)} + ${Math.sqrt(b).toFixed(2)} = ${(Math.sqrt(a) + Math.sqrt(b)).toFixed(2)}, but ${RAD(a + b)} ≈ ${Math.sqrt(a + b).toFixed(2)}. Unlike surds stay apart.`, right:`${RAD(a)} + ${RAD(b)} can't be simplified` }; });
      out.push(() => { const m = pick([2, 3, 5, 7]), a = rnd(2, 5), b = rnd(2, 4); return { said:`${SH(a, m)} + ${SH(b, m)} = ${SH(a + b, 2 * m)}`, what:`${a} pieces of ${RAD(m)} and ${b} more is ${a + b} pieces of ${RAD(m)}: the ${RAD(m)} doesn't change, like ${a}${LV("x")} + ${b}${LV("x")} = ${a + b}${LV("x")}.`, right:SH(a + b, m) }; });
      if(L >= 1) out.push(() => { const m = pick([2, 3, 5]), k = rnd(2, 3); return { said:`${RAD(k * k * m)} + ${RAD(m)} = ${RAD(k * k * m + m)}`, what:`Simplify first: ${RAD(k * k * m)} = ${SH(k, m)}, so ${SH(k, m)} + ${RAD(m)} = ${SH(k + 1, m)}.`, right:SH(k + 1, m) }; });
      out.push(() => { const m = pick([3, 5, 7]), a = rnd(3, 6); return { said:`${SH(a, m)} − ${RAD(m)} = ${a}`, what:`${a} pieces of ${RAD(m)} take away one piece leaves ${a - 1} pieces: the ${RAD(m)} stays.`, right:SH(a - 1, m) }; });
    }
    if(w.includes("mul")){
      out.push(() => { const [a, b] = pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]); return { said:`${RAD(a)} × ${RAD(b)} = ${RAD(a + b)}`, what:`Multiply under the root: ${RAD(a)} × ${RAD(b)} = ${RAD(a * b)}, the area of a ${RAD(a)} by ${RAD(b)} rectangle.`, right:RAD(a * b) }; });
      out.push(() => { const [a, b] = pick([[3, 5], [2, 5], [2, 3], [3, 7]]), k = rnd(2, 4), m = rnd(2, 5); return { said:`${SH(k, a)} × ${SH(m, b)} = ${SH(k + m, a * b)}`, what:`The whole numbers multiply too: ${k} × ${m} = ${k * m} cells of ${RAD(a * b)}.`, right:SH(k * m, a * b) }; });
      if(L >= 1) out.push(() => { const m = pick([3, 5, 7]), k = rnd(2, 4), j = rnd(2, 4); return { said:`${SH(k, m)} × ${SH(j, m)} = ${SH(k * j, m)}`, what:`${RAD(m)} × ${RAD(m)} = ${m} (a square of area ${m}), so it is ${k} × ${j} × ${m}.`, right:String(k * j * m) }; });
      out.push(() => { const b = pick([2, 3, 5, 7]), a = rnd(1, 9); if(a % b === 0) return null; return { said:`${hf(a, RAD(b))} = ${SH(a, b)}`, what:`Multiply the top <b>and</b> the bottom by ${RAD(b)}: ${hf(RAD(b), RAD(b))} is 1, and the bottom becomes ${b}.`, right:hf(SH(a, b), b) }; });
      if(L >= 1) out.push(() => { const pr = pick([[10, 5, 2], [6, 3, 2], [15, 5, 3], [14, 7, 2], [21, 7, 3]]), k = rnd(2, 4), m = rnd(1, 2); return { said:`${SH(k * m, pr[0])} ÷ ${SH(m, pr[1])} = ${SH(k, pr[1])}`, what:`Divide under the root too: ${pr[0]} ÷ ${pr[1]} = ${pr[2]}.`, right:SH(k, pr[2]) }; });
    }
    if(w.includes("exp")){
      out.push(() => { const m = pick([2, 3, 5, 7]), c = rnd(1, 3); return { said:`(${RAD(m)} + ${c})<sup>2</sup> = ${m} + ${c * c}`, what:`Squaring a sum makes four cells, not two: the two middle cells, ${SH(c, m)} + ${SH(c, m)}, are missing.`, right:`${m + c * c} + ${SH(2 * c, m)}` }; });
      out.push(() => { const m = pick([2, 3, 5, 7]), c = rnd(2, 5); return { said:`${RAD(m)}(${RAD(m)} + ${c}) = ${m} + ${c}`, what:`Multiply every term in the bracket: ${RAD(m)} × ${c} = ${SH(c, m)}.`, right:`${m} + ${SH(c, m)}` }; });
      out.push(() => { const m = pick([7, 10, 11]), c = rnd(2, 3); return { said:`(${RAD(m)} − ${c})(${RAD(m)} + ${c}) = ${m} + ${c * c}`, what:`The last cell is −${c} × ${c} = −${c * c}. The two surd cells take away to 0.`, right:String(m - c * c) }; });
      if(L >= 2) out.push(() => { const [a, b] = pick([[5, 3], [7, 2], [5, 2], [6, 5]]); return { said:`(${RAD(a)} + ${RAD(b)})<sup>2</sup> = ${a + b}`, what:`The two middle cells are missing: ${RAD(a)} × ${RAD(b)} twice is ${SH(2, a * b)}.`, right:`${a + b} + ${SH(2, a * b)}` }; });
    }
    return out;
  }
  function qMis(level, i, o, used){
    const pool = misPool(LVI[level], o);
    const x = fresh(used, () => { const f = pick(pool); return f ? f() : null; }, x => "mi" + x.said);
    return Object.assign({ kind:"mis", who:pick(NAMES) }, x);
  }
  /* J: exact lengths */
  function qCtx(level, i, o, used){
    const L = LVI[level], w = o.work;
    const kinds = (L === 0 ? ["hyp", "sqA"] : L === 1 ? ["hyp", "sqA", "rectP"] : L === 2 ? ["leg", "rectP", "conj", "hyp"] : ["check", "leg2", "conj", "rectP"])
      .filter(k => !(k === "rectP" && !w.includes("add") && !w.includes("mul")) && !(k === "conj" && !w.includes("exp")));
    const k = kinds[i % kinds.length];
    const x = fresh(used, () => {
      if(k === "hyp"){ const a = rnd(1, L === 0 ? 4 : 7), b = rnd(1, L === 0 ? 4 : 7); const n = a * a + b * b; if(isSquare(n) || a < b) return null; return { k, a, b, n }; }
      if(k === "sqA"){ const kk = rnd(2, L === 0 ? 3 : 6), m = pick([2, 3, 5]); return { k, kk, m, n:kk * kk * m }; }
      if(k === "rectP"){ const m = pick([2, 3, 5]), a = rnd(1, 3), b = rnd(2, 4); if(a === b) return null; return { k, m, a, b, na:a * a * m, nb:b * b * m }; }
      if(k === "leg"){ const a = rnd(1, 5), b = rnd(2, 6), n = a * a + b * b; if(isSquare(b * b)){} return isSquare(n) ? null : { k, a, b, n }; }
      if(k === "leg2"){ const h = rnd(5, 9), a = rnd(2, h - 1), n = h * h - a * a; if(isSquare(n)) return null; return { k, h, a, n }; }
      if(k === "conj"){ const m = pick([7, 10, 11, 13, 15]), c = rnd(1, Math.floor(Math.sqrt(m - 1))); return { k, m, c }; }
      const tr = pick([[2, 3, 5, true], [3, 5, 8, true], [5, 6, 11, true], [2, 5, 7, true], [3, 5, 7, false], [2, 6, 7, false], [5, 7, 13, false], [6, 7, 13, true]]);
      return { k:"check", sides:tr.slice(0, 3), right:tr[3] };
    }, x => "cx" + JSON.stringify(x));
    return Object.assign({ kind:"ctx" }, x);
  }
  /* K: fluency (bare, from the work ticked) */
  function qFlu(level, i, o, used){
    const w = o.work, L = LVI[level], ks = [];
    if(w.includes("roots")) ks.push("simp");
    if(w.includes("add")) ks.push("add");
    if(w.includes("mul")) ks.push("mul", "rat");
    if(w.includes("exp")) ks.push("exp");
    const k = ks[i % ks.length];
    const x = fresh(used, () => {
      if(k === "simp"){ const kk = rnd(2, [3, 5, 8, 10][L]), m = pick(M5); return { k, E:RAD(kk * kk * m), v:vT(kk, m) }; }
      if(k === "add"){ const m = pick([2, 3, 5]), k1 = rnd(1, 3), k2 = rnd(2, 4); if(k1 === k2) return null; const sub = L >= 2 && Math.random() < .5, ts = sub ? [T(1, Math.max(k1, k2) ** 2 * m), T(-1, Math.min(k1, k2) ** 2 * m)] : [T(1, k1 * k1 * m), T(1, k2 * k2 * m)]; const v = valOf(ts); if(vVal(v) <= 0) return null; return { k, E:exprH(ts), v }; }
      if(k === "mul"){ const a = pick([2, 3, 5, 6]), b = pick([2, 3, 5, 6, 10]), c = rnd(1, 3), d = rnd(1, 3); return { k, E:`${SH(c, a)}${TIMES}${SH(d, b)}`, v:vMul(vT(c, a), vT(d, b)) }; }
      if(k === "rat"){ const b = pick([2, 3, 5, 7]), a = rnd(1, 9); if(a % b === 0) return null; return { k, E:hf(a, RAD(b)), v:vT(a, b, b) }; }
      const m = pick([2, 3, 5, 7]), A = [T(1, m), T(rnd(1, 3), 1)], B = [T(1, m), T(pick([1, -1]) * rnd(1, 3), 1)];
      if(!brOK(B)) return null;
      return { k, E:JSON.stringify(A) === JSON.stringify(B) ? `${bracketH(A)}<sup>2</sup>` : `${bracketH(A)}${bracketH(B)}`, v:vMul(valOf(A), valOf(B)) };
    }, x => "fl" + x.E);
    return Object.assign({ kind:"flu" }, x);
  }
