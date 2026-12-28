  /* =====================================================================
     COMMISSION, PIECEWORK AND ROYALTIES — WORKSHEET CREATOR: the question
     bank (2026-12-07). MA5-FIN-C-01, built beside the teaching tool
     (interactive-tools/stage-5/number/commission-piecework-royalties/) and
     its Student Quiz. Money is kept in CENTS throughout; rates are percent.

     The tool's idea runs through the paper: every one of these is a RATE
     TIMES AN AMOUNT. Commission and royalties on sales are a percentage of a
     whole (100% pairs with the sales); piecework and royalties paid each time
     are a count (one item pairs with its rate). A retainer starts the pay
     higher; a sliding scale changes the rate part way.

     Every key reason is written as checkable equations: eq()/eqm() wrap each
     one in <span class="eqn">, and the automated check re-evaluates every one
     of them, so the key cannot carry a wrong sum. Every question is built
     from its answer's parts, never searched for.
     ===================================================================== */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const MINUS = "−", X = "×", DV = "÷";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const fc = c => Math.abs(c - Math.round(c)) > 1e-6;          /* has a part of a cent */
  function $c(c){ const neg = c < -1e-9; c = Math.abs(Math.round(c)); const d = Math.floor(c / 100), r = c % 100;
    return (neg ? MINUS : "") + "$" + d.toLocaleString("en-AU") + (r ? "." + String(r).padStart(2, "0") : ""); }
  const ansM = c => $c(c) + (fc(c) ? ' <small class="nc">to the nearest cent</small>' : "");
  const FR = { 0.25:"¼", 0.5:"½", 0.75:"¾" };
  function fh(h){ const w = Math.floor(h + 1e-9), f = Math.round((h - w) * 1000) / 1000; if(!f) return String(w); if(FR[f]) return (w ? w : "") + FR[f]; return String(Math.round(h * 1000) / 1000); }
  const nf = n => (Math.round(n * 1000) / 1000).toLocaleString("en-AU");     /* a count, with thousands separators */
  const pct = p => String(Math.round(p * 1000) / 1000) + "%";
  const dc = r => String(+(r / 100).toFixed(6));                /* 6% as 0.06 */
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqa = (lhs, v) => { const r = Math.round(v * 1000) / 1000; return eqn(`${lhs} ${Math.abs(r - v) > 1e-9 ? "≈" : "="} ${fh(r)}`); };   /* a count that may not divide exactly */
  const eqm = (lhs, c) => eqn(`${lhs} ${fc(c) ? "≈" : "="} ${$c(c)}`);    /* money: ≈ when it rounds to the cent */
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const U = (n, u) => `${nf(n)} ${n === 1 ? u.one : u.many}`;
  const UN = (one, many) => ({ one, many:many || one + "s" });

  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){
    if(!used.names || !used.names.length) used.names = shuffle(NAMES);
    return used.names.pop();
  }
  /* commission: lo/hi are a period's sales in thousands of dollars; Rs whole-percent rates, Rm half-percent rates; ret a retainer range in dollars */
  const COM = [
    { who:"sells cars", act:"sells cars worth", per:"week", lo:40, hi:150, Rs:[2, 3, 4], Rm:[1.5, 2.5, 3.5], ret:[400, 700] },
    { who:"sells furniture", act:"makes sales of", per:"week", lo:8, hi:30, Rs:[4, 5, 6, 8, 10], Rm:[4.5, 5.5, 7.5], ret:[350, 600] },
    { who:"sells phones and plans", act:"makes sales of", per:"week", lo:5, hi:16, Rs:[5, 6, 8, 10], Rm:[6.5, 7.5, 8.5], ret:[300, 500] },
    { who:"sells solar panels", act:"makes sales of", per:"month", lo:30, hi:95, Rs:[3, 4, 5, 6], Rm:[3.5, 4.5, 5.5], ret:[1600, 2600] },
    { who:"is a travel agent", act:"books holidays worth", per:"month", lo:35, hi:120, Rs:[2, 3, 4, 5], Rm:[2.5, 3.5, 4.5], ret:[1800, 2800] },
    { who:"sells software to businesses", act:"makes sales of", per:"month", lo:40, hi:150, Rs:[4, 5, 6, 8], Rm:[4.5, 5.5, 6.5], ret:[2000, 3200] }
  ];
  const ANY_R = [1.25, 1.75, 2.25, 2.75, 3.2, 3.4, 3.75, 4.6, 5.25, 6.4, 7.2, 8.75];
  function comNums(L, o){
    o = o || {};
    for(let t = 0; t < 400; t++){
      const c = o.c || pick(o.ret ? COM : COM);
      let S, r;
      if(L === "sweet"){ S = 100000 * R(c.lo, c.hi); r = pick(c.Rs); }
      else if(L === "mild"){ S = 10000 * R(c.lo * 10, c.hi * 10); r = pick(c.Rm.concat(c.Rs)); }
      else { S = 1000 * R(c.lo * 100, c.hi * 100); r = pick(ANY_R.concat(c.Rm)); }
      const C = S * r / 100;
      if((L === "sweet" || L === "mild") && fc(C)) continue;
      if(L === "sweet" && C % 100) continue;
      const ret = 100 * (L === "sweet" ? 50 * R(c.ret[0] / 50, c.ret[1] / 50) : L === "mild" ? 10 * R(c.ret[0] / 10, c.ret[1] / 10) : R(c.ret[0], c.ret[1]));
      return { c, S, r, C, ret, pay:ret + C };
    }
    return { c:COM[1], S:2000000, r:5, C:100000, ret:45000, pay:145000 };
  }
  const soldS = (N, n) => `${n.c.per ? `This ${n.c.per} ` : ""}${N} ${n.c.act} <b>${$c(n.S)}</b>`;
  /* piecework: r in cents (lo, hi, step); N a count; b = the size of a lot when the rate is for every 100 or 1,000 */
  const PIE = [
    { who:"picks apples", pay:"for each bin picked", u:UN("bin"), r:[3200, 4600, 100], N:[8, 30], v:"picks", v1:"pick", pace:[1, 2] },
    { who:"picks strawberries", pay:"for each tray picked", u:UN("tray"), r:[350, 620, 10], N:[30, 90], v:"picks", v1:"pick", pace:[6, 11] },
    { who:"sews shirts", pay:"for each shirt sewn", u:UN("shirt"), r:[280, 540, 10], N:[40, 180], v:"sews", v1:"sew", pace:[4, 7] },
    { who:"shears sheep", pay:"for each sheep shorn", u:UN("sheep", "sheep"), r:[380, 520, 10], N:[90, 190], v:"shears", v1:"shear", pace:[9, 13] },
    { who:"delivers parcels", pay:"for each parcel delivered", u:UN("parcel"), r:[160, 320, 10], N:[60, 160], v:"delivers", v1:"deliver", pace:[12, 18] },
    { who:"washes cars", pay:"for each car washed", u:UN("car"), r:[900, 1600, 50], N:[12, 36], v:"washes", v1:"wash", pace:[2, 4] }
  ];
  const PIEB = [
    { who:"delivers leaflets", pay:"for every 100 leaflets delivered", u:UN("leaflet"), b:100, r:[420, 780, 20], N:[12, 85], v:"delivers" },
    { who:"packs seedlings", pay:"for every 100 seedlings packed", u:UN("seedling"), b:100, r:[650, 1200, 50], N:[8, 46], v:"packs" },
    { who:"lays bricks", pay:"for every 1,000 bricks laid", u:UN("brick"), b:1000, r:[90000, 125000, 5000], N:[2, 9], v:"lays" },
    { who:"types up interviews", pay:"for every 1,000 words typed", u:UN("word"), b:1000, r:[2200, 3600, 100], N:[4, 26], v:"types" }
  ];
  const stepped = a => a[2] * R(Math.ceil(a[0] / a[2]), Math.floor(a[1] / a[2]));
  function pieNums(L, o){
    o = o || {};
    const c = o.c || pick(PIE);
    let r = stepped(c.r), N = R(c.N[0], c.N[1]);
    if(L === "sweet"){ r = 100 * Math.max(1, Math.round(r / 100)) + (c.r[1] < 1000 && Math.random() < .5 ? 50 : 0); if(N > 40) N = 5 * Math.round(N / 5); }
    else if(L === "mild"){ if(N > 40) N = 5 * Math.round(N / 5); }
    else if(L === "spicy" && r % 10 === 0) r += pick([0, 5, 2, 8]);
    return { c, r, N, pay:r * N };
  }
  /* royalties */
  const ROYC = [
    { who:"wrote a novel", item:"book", u:UN("copy", "copies"), price:[18, 40], R:[8, 10, 12, 12.5, 15], N:[800, 9500] },
    { who:"recorded an album", item:"album", u:UN("copy", "copies"), price:[12, 25], R:[10, 12, 15, 20], N:[1500, 20000] },
    { who:"designed a board game", item:"game", u:UN("copy", "copies"), price:[40, 80], R:[5, 6, 8, 10], N:[600, 5000] },
    { who:"sells prints of a photo", item:"print", u:UN("print"), price:[60, 150], R:[20, 25, 30, 40], N:[30, 200] }
  ];
  const ROYF = [
    { who:"records a song", pay:"for every 1,000 streams", u:UN("stream"), b:1000, r:[300, 600, 20], N:[40, 900] },
    { who:"takes photos for a picture library", pay:"each time a photo is downloaded", u:UN("download"), b:1, r:[80, 250, 10], N:[120, 950] },
    { who:"wrote a play", pay:"for each show", u:UN("show"), b:1, r:[8500, 22000, 500], N:[6, 48] },
    { who:"wrote a song", pay:"each time it is played on the radio", u:UN("play"), b:1, r:[120, 350, 10], N:[150, 2400] }
  ];
  const ROYS = [
    { who:"invented a camping stove", lo:80, hi:600, R:[3, 4, 5, 6] },
    { who:"wrote a textbook", lo:40, hi:260, R:[8, 10, 12, 15] },
    { who:"designed a range of T-shirts", lo:12, hi:90, R:[5, 6, 8, 10] },
    { who:"wrote the music for a film", lo:150, hi:900, R:[1.5, 2, 2.5, 3] }
  ];
  function copyNums(L, o){
    o = o || {};
    for(let t = 0; t < 400; t++){
      const c = o.c || pick(ROYC), r = pick(c.R);
      const price = 100 * R(c.price[0], c.price[1]) - (L === "sweet" || L === "mild" ? 0 : pick([0, 5, 1, 50]));
      let N = R(c.N[0], c.N[1]); N = L === "sweet" ? 100 * Math.round(N / 100) || 100 : L === "mild" ? 10 * Math.round(N / 10) || 10 : N;
      const r1 = price * r / 100;
      if(fc(r1)) continue;
      if((L === "sweet" || L === "mild") && r1 % 5) continue;
      return { c, r, price, N, r1, pay:r1 * N };
    }
    return { c:ROYC[0], r:10, price:3000, N:2000, r1:300, pay:600000 };
  }

  /* one percentage: from 10%, 5% and 1% (the tool's first number line) */
  function benchWhy(P, r){
    const v = p => $c(P * p / 100), w = Math.floor(r + 1e-9), half = r % 1 !== 0, out = [];
    const ten = () => out.push(`10%: ${eq(`${$c(P)} ${DV} 10`, v(10))}`), one = () => out.push(`1%: ${eq(`${$c(P)} ${DV} 100`, v(1))}`);
    const five = () => out.push(`5% is half of 10%: ${eq(`${v(10)} ${DV} 2`, v(5))}`);
    const k1 = k => k > 1 ? `${k} ${X} ${v(1)}` : v(1);
    if(fc(P / 100) || (half && Math.abs(r * 2 - Math.round(r * 2)) > 1e-9)) return `${eqm(`${dc(r)} ${X} ${$c(P)}`, P * r / 100)}.`;
    if(w === 10){ ten(); }
    else if(w === 20){ ten(); out.push(`20%: ${eq(`2 ${X} ${v(10)}`, v(20))}`); }
    else if(w === 15){ ten(); five(); out.push(`15%: ${eq(`${v(10)} + ${v(5)}`, v(15))}`); }
    else if(w === 12 || w === 11 || w === 13){ ten(); one(); out.push(`${w}%: ${eq(`${v(10)} + ${k1(w - 10)}`, v(w))}`); }
    else if(w === 5){ ten(); five(); }
    else if(w >= 1 && w <= 4){ one(); if(w > 1) out.push(`${w}%: ${eq(`${w} ${X} ${v(1)}`, v(w))}`); }
    else if(w === 6 || w === 7){ ten(); five(); one(); out.push(`${w}%: ${eq(`${v(5)} + ${k1(w - 5)}`, v(w))}`); }
    else if(w === 8 || w === 9){ ten(); one(); out.push(`${w}%: ${eq(`${v(10)} ${MINUS} ${k1(10 - w)}`, v(w))}`); }
    else return `${eqm(`${dc(r)} ${X} ${$c(P)}`, P * r / 100)}.`;
    if(half){ if(!out.some(s => s.startsWith("1%"))) one(); if(w === 0) out.push(`${pct(r)}: ${eq(`${v(1)} ${DV} 2`, v(r))}`); else out.push(`${pct(r)}: ${eq(`${v(w)} + ${v(1)} ${DV} 2`, v(r))}`); }
    return out.join("; ") + ".";
  }
  const pcOf = (o, P, r) => o.pc === "dec" ? `${eqm(`${dc(r)} ${X} ${$c(P)}`, P * r / 100)}.` : benchWhy(P, r);

  /* ---------------------------------------------------------- tables (student: blanks; key: green) */
  const B = (ans) => ({ blank:true, ans });
  function tableHTML(rows, opts, key, cls){
    return `<table class="tbl ${cls || ""}">` + rows.map((r, ri) => "<tr>" + r.map((c, ci) => {
      const tag = ri === 0 || ci === 0 ? "th" : "td";
      if(c && c.blank) return key ? `<td class="k">${c.ans}</td>` : '<td class="b"></td>';
      if(c && c.html) return `<${tag}${c.cls ? ` class="${c.cls}"` : ""}>${c.html}</${tag}>`;
      return `<${tag}>${c == null ? "" : c}</${tag}>`;
    }).join("") + "</tr>").join("") + "</table>";
  }

  /* ---------------------------------------------------------- the double number line (mm), like the teaching tool: one line, the first amount above it and the second below it. With three amounts the middle one is written on the line */
  const COL = { pay:"#1d4ed8", hrs:"#0f766e", wk:"#475569", pct:"#b45309", key:"#15803d", tick:"#111827", guide:"#cbd5e1" };
  function nlSVG(o, opts, key, wmm){
    const W = Math.min(wmm, o.w || 172), rows = o.rows, n = rows.length, three = n > 2, end = three ? 10 : 6;
    const padL = 25, padR = 9, x0 = padL, x1 = W - padR, d = three ? 6.7 : 4.9, y0 = d + 3.3;
    const vmax = o.vmax || Math.max(...o.marks.map(m => m.v));
    let xs = o.marks.map(m => x0 + (m.v / vmax) * (x1 - x0 - end));
    const order = o.marks.map((m, i) => i).sort((a, b) => o.marks[a].v - o.marks[b].v);
    let scaled = true;
    for(let k = 1; k < order.length; k++) if(xs[order[k]] - xs[order[k - 1]] < (o.minGap || 17)) scaled = false;
    if(!scaled){ order.forEach((i, k) => { xs[i] = x0 + k / (order.length - 1) * (x1 - x0 - end); }); }
    const H = y0 + d + 3.3 + (three && !scaled ? 2 : 0);
    const bw = opts.bw, cOf = c => bw ? "#111827" : (COL[c] || "#111827");
    const n2 = v => v.toFixed(2);
    let g = "";
    const T = (x, y, s, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 3.6)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${s}</text>`;
    const yOf = r => three ? y0 + (r - 1) * d : y0 + (r ? d : -d);
    g += `<line x1="${n2(x0)}" y1="${n2(y0)}" x2="${n2(x1 + 1)}" y2="${n2(y0)}" stroke="${COL.tick}" stroke-width="0.6"/><polygon points="${n2(x1 + 3)},${n2(y0)} ${n2(x1 + .4)},${n2(y0 - 1.3)} ${n2(x1 + .4)},${n2(y0 + 1.3)}" fill="${COL.tick}"/>`;
    order.forEach(i => { const e = three ? d - 2.6 : 2; g += `<line x1="${n2(xs[i])}" y1="${n2(y0 - e)}" x2="${n2(xs[i])}" y2="${n2(y0 + e)}" stroke="${COL.tick}" stroke-width="0.5"/>`; });
    rows.forEach((r, ri) => {
      const y = yOf(ri);
      g += T(2, y, r.name, cOf(r.c), 2.6, 900, "start");
      o.marks.forEach((m, i) => {
        const lab = m.t[ri]; if(lab == null || lab === "") return;
        const words = lab.blank ? lab.ans : lab, on = three && ri === 1 && (key || !lab.blank) ? `<rect x="${n2(xs[i] - String(words).length * 3.3 * .31 - .8)}" y="${n2(y - 2.4)}" width="${n2(String(words).length * 3.3 * .62 + 1.6)}" height="4.8" fill="#fff"/>` : "";      /* a word on the line has a white patch behind it */
        if(lab.blank){
          if(key) g += on + T(xs[i], y, esc(lab.ans), COL.key, 3.3, 800);
          else g += `<rect x="${n2(xs[i] - 8.5)}" y="${n2(y - 2.9)}" width="17" height="5.8" rx="1" fill="#fff" stroke="#111827" stroke-width="0.35"/>`;
        } else g += on + T(xs[i], y, esc(lab), cOf(r.c), 3.3, 700);
      });
    });
    if(!scaled) g += three ? T(x1 + 3, H - 1.3, "not to scale", "#94a3b8", 2.2, 800, "end") : T(2, y0, "not to scale", "#94a3b8", 2.2, 800, "start");
    return `<svg class="nl" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }
  const twoLines = (a, b, c1, c2) => (op, key, w) => `<div class="nl2"><div class="nlCap c1">1&nbsp; ${c1}</div>${nlSVG(a, op, key, w)}<div class="nlCap c2">2&nbsp; ${c2}</div>${nlSVG(b, op, key, w)}</div>`;

  /* ---------------------------------------------------------- graphs (mm): squares, labelled axes, lines */
  function graphSVG(o, opts, key){
    const cols = Math.round(o.xMax / o.xUnit), rows = Math.round(o.yMax / o.yUnit);
    const padL = 15, padB = 11, padT = 6, padR = 4;
    const s = Math.min((o.wmm - padL - padR) / cols, (o.hmm - padB - padT) / rows);
    const W = padL + cols * s + padR, H = padT + rows * s + padB;
    const X0 = padL, Y0 = padT + rows * s;
    const xm = v => X0 + v / o.xUnit * s, ym = v => Y0 - v / o.yUnit * s;
    const n2 = v => v.toFixed(2), bw = opts.bw;
    let g = "";
    const T = (x, y, str, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 2.7)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${str}</text>`;
    for(let i = 0; i <= cols; i++){ const major = i % (o.xEvery || 1) === 0; g += `<line x1="${n2(X0 + i * s)}" y1="${n2(padT)}" x2="${n2(X0 + i * s)}" y2="${n2(Y0)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    for(let j = 0; j <= rows; j++){ const major = j % (o.yEvery || 1) === 0; g += `<line x1="${n2(X0)}" y1="${n2(Y0 - j * s)}" x2="${n2(X0 + cols * s)}" y2="${n2(Y0 - j * s)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0 + cols * s + 2)}" y2="${n2(Y0)}" stroke="#111827" stroke-width="0.5"/>`;
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0)}" y2="${n2(padT - 2)}" stroke="#111827" stroke-width="0.5"/>`;
    for(let i = (o.xEvery || 1); i <= cols; i += (o.xEvery || 1)) g += T(X0 + i * s, Y0 + 2.6, (o.fx || String)(i * o.xUnit), "#111827", 2.5, 700);
    for(let j = (o.yEvery || 1); j <= rows; j += (o.yEvery || 1)) g += T(X0 - 1.2, Y0 - j * s, (o.fy || String)(j * o.yUnit), "#111827", 2.5, 700, "end");
    g += T(X0 - 1.2, Y0, "0", "#111827", 2.5, 700, "end");
    g += T(X0 + cols * s / 2, Y0 + 7, o.xName, "#374151", 2.8, 900);
    g += T(X0 + 1, padT - 3.4, o.yName, "#374151", 2.8, 900, "start");
    (o.lines || []).forEach(L => {
      if(L.keyOnly && !key) return;
      const col = L.keyOnly ? COL.key : bw ? "#111827" : (L.col || COL.pay);
      g += `<polyline points="${L.pts.map(p => n2(xm(p[0])) + "," + n2(ym(p[1]))).join(" ")}" fill="none" stroke="${col}" stroke-width="${L.w || .7}"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.name){ const [lx, ly] = L.nameAt; g += T(xm(lx), ym(ly), L.name, col, 2.7, 900, L.anchor || "middle"); }
    });
    (o.dots || []).forEach(d => { if(d.keyOnly && !key) return; g += `<circle cx="${n2(xm(d[0]))}" cy="${n2(ym(d[1]))}" r="0.9" fill="${d.keyOnly ? COL.key : "#111827"}"/>`; });
    return `<svg class="graph" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }
  const fy$ = v => "$" + v.toLocaleString("en-AU");
  const fk$ = v => v >= 1000 ? "$" + (v / 1000).toLocaleString("en-AU") + "k" : "$" + v.toLocaleString("en-AU");

  /* ---------------------------------------------------------- parts */
  const P$ = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(c), why, val:c, vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${nf(v)} ${unit}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, r, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"%", ans:pct(r), why, val:r, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = `(${labs[i]})`; }); else parts[0].lab = ""; return parts; }
  const one = (text, part) => ({ text, parts:withLabs([part]) });

  /* =====================================================================
     A  COMMISSION — a percentage of the sales
     ===================================================================== */
  function qCom(L, i, o, used){
    const N = person(used), n = comNums(L), head = `${N} ${n.c.who} and is paid <b>${pct(n.r)}</b> commission on sales. ${soldS(N, n)}.`;
    if(L === "sweet"){
      if(o.pc === "dec") return { full:true, pc:2, text:head, parts:withLabs([
        PN("", `Write ${pct(n.r)} as a decimal.`, n.r / 100, "", eq(`${n.r} ${DV} 100`, dc(n.r)), { ans:dc(n.r), unit:"" }),
        P$("", `How much commission does ${N} earn?`, n.C, eqm(`${dc(n.r)} ${X} ${$c(n.S)}`, n.C)) ]) };
      return { full:true, pc:3, text:head, parts:withLabs([
        P$("", `Find <b>10%</b> of ${$c(n.S)}.`, n.S / 10, eq(`${$c(n.S)} ${DV} 10`, $c(n.S / 10))),
        P$("", `Find <b>1%</b> of ${$c(n.S)}.`, n.S / 100, eq(`${$c(n.S)} ${DV} 100`, $c(n.S / 100))),
        P$("", `Find the commission: <b>${pct(n.r)}</b>.`, n.C, benchWhy(n.S, n.r)) ]) };
    }
    if(L === "mild"){
      const k = pick([2, 3]);
      return { full:true, pc:2, text:head, parts:withLabs([
        P$("", `How much commission does ${N} earn?`, n.C, pcOf(o, n.S, n.r)),
        P$("", `Next ${n.c.per} ${N} sells ${k} times as much. What is the commission then?`, k * n.C, `${k} times the sales, ${k} times the commission: ${eq(`${k} ${X} ${$c(n.C)}`, $c(k * n.C))}.`) ]) };
    }
    if(L === "medium") return one(`${head} How much commission does ${N} earn?`,
      P$("", "", n.C, `${pct(n.r)} is ${eq(`${n.r} ${DV} 100`, dc(n.r))}: ${eqm(`${dc(n.r)} ${X} ${$c(n.S)}`, n.C)}.`, { ansLab:"Commission =", work:2 }));
    if(i % 2 === 1){
      /* spicy: several sales, then the commission on the total */
      const k = 3, ss = [], c = n.c;
      for(let j = 0; j < k; j++) ss.push(1000 * R(Math.round(c.lo * 100 / k), Math.round(c.hi * 100 / k)));
      const S = ss[0] + ss[1] + ss[2], C = S * n.r / 100, e = 1000 * R(Math.round(c.lo * 100 / k), Math.round(c.hi * 100 / k)), ec = e * n.r / 100;
      return { full:true, pc:3, text:`${N} ${c.who} and is paid <b>${pct(n.r)}</b> commission on sales. This ${c.per} ${N} makes three sales: <b>${$c(ss[0])}</b>, <b>${$c(ss[1])}</b> and <b>${$c(ss[2])}</b>.`,
        parts:withLabs([ P$("", "What are the total sales?", S, eq(`${$c(ss[0])} + ${$c(ss[1])} + ${$c(ss[2])}`, $c(S))),
          P$("", `How much commission does ${N} earn?`, C, eqm(`${dc(n.r)} ${X} ${$c(S)}`, C)),
          P$("", `A fourth sale of ${$c(e)} comes in. How much more commission is that?`, ec, eqm(`${dc(n.r)} ${X} ${$c(e)}`, ec)) ]) };
    }
    /* spicy: a real estate agent's commission, shared with the agency */
    for(let t = 0; t < 200; t++){
      const price = 1000 * 100 * R(420, 1650), r = pick([1.5, 1.8, 2, 2.2, 2.5, 2.75, 3]), share = pick([30, 35, 40, 45, 50]);
      const C = price * r / 100, mine = C * share / 100;
      if(fc(C) || fc(mine)) continue;
      return { full:true, pc:2, text:`${N} is a real estate agent. The agency charges <b>${pct(r)}</b> commission on the sale price of a house, and ${N} keeps <b>${share}%</b> of that commission. ${N} sells a house for <b>${$c(price)}</b>.`,
        parts:withLabs([ P$("", "How much commission does the agency charge?", C, eqm(`${dc(r)} ${X} ${$c(price)}`, C)),
          P$("", `How much does ${N} keep?`, mine, eqm(`${dc(share)} ${X} ${$c(C)}`, mine)) ]) };
    }
    return qCom("medium", i, o, used);
  }

  /* =====================================================================
     B  THE NUMBER LINES — the tool's lines, to fill in
     ===================================================================== */
  const ROWS_P = [{ name:"DOLLARS", c:"pay" }, { name:"PERCENT", c:"pct" }];
  function pctMarks(P, r, give){
    const w = Math.floor(r + 1e-9), set = new Set([0, 100, r]);
    if([5, 6, 7, 15].includes(w)){ set.add(10); set.add(5); }
    else if(w >= 8 || w === 10) set.add(10);
    if((w >= 1 && w <= 4) || [6, 7, 8, 9, 11, 12, 13].includes(w) || r % 1) set.add(1);
    return [...set].sort((a, b) => a - b).map(p => ({ v:p, t:[p === 0 ? "$0" : p === 100 ? $c(P) : (give && give.includes(p) ? $c(P * p / 100) : B($c(P * p / 100))), p === 0 ? "0" : pct(p)] }));
  }
  /* counting up: 1 lot (given), then the place-value stones the tool uses */
  function cntStones(Nl){ const s = new Set([1, Nl]); if(Nl > 10) s.add(10); if(Nl > 100) s.add(100); if(Nl > 10 && Nl % 10) s.add(10 * Math.floor(Nl / 10)); return [...s].sort((a, b) => a - b); }
  function qLines(L, i, o, used){
    const N = person(used);
    if(L === "sweet" || L === "mild"){
      const n = comNums(L, { c:pick(COM) });
      if(fc(n.S / 100)) return qLines(L, i, o, used);
      return { full:true, pc:2, text:`${N} ${n.c.who} and is paid <b>${pct(n.r)}</b> commission. ${soldS(N, n)}. The sales are the whole amount: 100% pairs with ${$c(n.S)}.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS_P, marks:pctMarks(n.S, n.r), w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes. Do the same above and below the line each time.", pctMarks(n.S, n.r).filter(m => m.t[0].blank).map(m => `${pct(m.v)} → ${m.t[0].ans}`).join("; "), benchWhy(n.S, n.r), { lines:0 }),
          P$("", "What is the commission?", n.C, `${pct(n.r)} of ${$c(n.S)} is ${$c(n.C)}.`, { work:0 }) ]) };
    }
    if(L === "medium"){
      /* piecework: one item pairs with its rate; count up with the stones */
      const n = pieNums("mild"), u = n.c.u, st = cntStones(n.N);
      if(n.N < 12) return qLines(L, i, o, used);
      const marks = [{ v:0, t:["$0", "0"] }].concat(st.map(v => ({ v, t:[v === 1 ? $c(n.r) : B($c(v * n.r)), v === 1 ? `1 ${u.one}` : nf(v)] })));
      const ROWS = [{ name:"PAY", c:"pay" }, { name:u.many.toUpperCase(), c:"hrs" }];
      return { full:true, pc:2, text:`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. This week ${N} ${n.c.v} <b>${U(n.N, u)}</b>. One ${u.one} pairs with ${$c(n.r)}.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS, marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes on the pay line.", st.filter(v => v > 1).map(v => `${nf(v)} → ${$c(v * n.r)}`).join("; "), st.filter(v => v > 1).map(v => eq(`${nf(v)} ${X} ${$c(n.r)}`, $c(v * n.r))).join("; ") + ".", { lines:0 }),
          PT("", `How did you get from 10 to ${nf(n.N)}?`, n.N % 10 ? `Add ${U(n.N % 10, u)}'s pay (or work from ${nf(10 * Math.ceil(n.N / 10))} back).` : `Multiply by ${n.N / 10}.`, eq(`${nf(n.N)} ${X} ${$c(n.r)}`, $c(n.pay)) + ".", { lines:1 }) ]) };
    }
    /* spicy: royalties on each copy — a percentage of the price, then the same for every copy */
    const n = copyNums("mild"), u = n.c.u;
    const pm = pctMarks(n.price, n.r);
    const Nl = n.N, st = [1, 10, 100, 1000].filter(v => v <= Nl).concat([Nl]);
    const cm = [{ v:0, t:["$0", "0"] }].concat([...new Set(st)].sort((a, b) => a - b).map(v => ({ v, t:[B($c(v * n.r1)), v === 1 ? `1 ${u.one}` : nf(v)] })));
    return { full:true, pc:2, text:`${N} ${n.c.who} and is paid a royalty of <b>${pct(n.r)}</b> of the price of each ${n.c.item}. It sells for <b>${$c(n.price)}</b>, and <b>${U(n.N, u)}</b> are sold.`,
      fig:twoLines({ rows:ROWS_P, marks:pm, w:172 }, { rows:[{ name:"ROYALTIES", c:"pay" }, { name:u.many.toUpperCase(), c:"hrs" }], marks:cm, w:172, minGap:12 }, `A percentage of the price`, `The same for every ${u.one}`),
      parts:withLabs([ P$("", `Fill in the first line: the royalty on one ${n.c.item}.`, n.r1, benchWhy(n.price, n.r), { work:0 }),
        P$("", `Fill in the second line. How much does ${N} earn in royalties?`, n.pay, [...new Set(st)].filter(v => v > 1).map(v => eq(`${nf(v)} ${X} ${$c(n.r1)}`, $c(v * n.r1))).join("; ") + ".", { work:0 }) ]) };
  }

  /* =====================================================================
     C  RETAINER PLUS COMMISSION
     ===================================================================== */
  function qRet(L, i, o, used){
    const N = person(used), n = comNums(L), c = n.c;
    const head = `${N} ${c.who} and is paid a retainer of <b>${$c(n.ret)}</b> a ${c.per} plus <b>${pct(n.r)}</b> commission on sales.`;
    if(L === "sweet") return { full:true, pc:2, text:`${head} ${soldS(N, n)}.`, parts:withLabs([
      P$("", "How much commission does " + N + " earn?", n.C, pcOf(o, n.S, n.r)),
      P$("", `What is ${N}'s pay for the ${c.per}?`, n.pay, eq(`${$c(n.ret)} + ${$c(n.C)}`, $c(n.pay))) ]) };
    if(L === "mild"){
      const extra = 100 * 1000 * pick([2, 4, 5, 10]), more = extra * n.r / 100;
      return { full:true, pc:2, text:`${head} ${soldS(N, n)}.`, parts:withLabs([
        P$("", `What is ${N}'s pay for the ${c.per}?`, n.pay, `Commission: ${eqm(`${dc(n.r)} ${X} ${$c(n.S)}`, n.C)}. Pay: ${eqm(`${$c(n.ret)} + ${$c(n.C)}`, n.pay)}.`),
        P$("", `How much more would ${N} earn by selling another ${$c(extra)}?`, more, `Only the commission changes: ${eqm(`${dc(n.r)} ${X} ${$c(extra)}`, more)}.`) ]) };
    }
    /* medium and spicy: several periods in a table */
    const k = L === "medium" ? 2 : 4, rows = [["", "Sales", "Commission", "Pay"]], why = [];
    let tot = 0;
    for(let w = 0; w < k; w++){
      const m = comNums(L, { c }); const C = m.S * n.r / 100, P = n.ret + C;
      tot += Math.round(P);
      rows.push([`${cap(c.per)} ${w + 1}`, $c(m.S), B($c(C)), B($c(P))]);
      why.push(`${cap(c.per)} ${w + 1}: ${eqm(`${dc(n.r)} ${X} ${$c(m.S)}`, C)}, ${eqm(`${$c(n.ret)} + ${$c(C)}`, P)}`);
    }
    const parts = [ PT("", "Complete the table, to the nearest cent.", "", why.join("; ") + ".", { lines:0, ansLab:null }),
      P$("", `What is ${N}'s total pay for the ${k} ${c.per}s?`, tot, `Add the pay column: ${$c(tot)}.`) ];
    if(L === "spicy") parts.push(P$("", `What is ${N}'s average pay a ${c.per}?`, tot / k, eqm(`${$c(tot)} ${DV} ${k}`, tot / k)));
    return { full:true, pc:L === "spicy" ? 3 : 2, text:head, fig:(op, key) => tableHTML(rows, op, key, "jobs"), parts:withLabs(parts) };
  }

  /* =====================================================================
     D  A SLIDING SCALE — one rate on the first part of the sales, another on the rest
     ===================================================================== */
  function qTier(L, i, o, used){
    const N = person(used);
    if(L === "medium"){
      /* three bands in a table */
      for(let t = 0; t < 300; t++){
        const X1 = 100 * 1000 * pick([5, 10, 20]), X2 = X1 * pick([2, 3]), r = [pick([2, 3, 4]), 0, 0]; r[1] = r[0] + pick([1, 2]); r[2] = r[1] + pick([1, 2]);
        const S = 100 * 10 * R(X2 / 1000 + 50, X2 / 1000 * 2 + 200);
        const b = [X1, X2 - X1, S - X2], c = b.map((v, k) => v * r[k] / 100), C = c[0] + c[1] + c[2];
        if(c.some(fc)) continue;
        const rows = [["Sales band", "Rate", "Sales in the band", "Commission"],
          [`the first ${$c(X1)}`, pct(r[0]), B($c(b[0])), B($c(c[0]))], [`${$c(X1)} to ${$c(X2)}`, pct(r[1]), B($c(b[1])), B($c(c[1]))], [`over ${$c(X2)}`, pct(r[2]), B($c(b[2])), B($c(c[2]))]];
        const cx = pick(COM.slice(1, 4));
        return { full:true, pc:2, text:`${N} ${cx.who}. The commission is on a sliding scale, shown in the table. This ${cx.per} ${N} ${cx.act} <b>${$c(S)}</b>.`,
          fig:(op, key) => tableHTML(rows, op, key, "jobs"),
          parts:withLabs([ PT("", "Complete the table.", "", `${eq(`${$c(X2)} ${MINUS} ${$c(X1)}`, $c(b[1]))}; ${eq(`${$c(S)} ${MINUS} ${$c(X2)}`, $c(b[2]))}; ${eq(`${dc(r[0])} ${X} ${$c(b[0])}`, $c(c[0]))}; ${eq(`${dc(r[1])} ${X} ${$c(b[1])}`, $c(c[1]))}; ${eq(`${dc(r[2])} ${X} ${$c(b[2])}`, $c(c[2]))}.`, { lines:0, ansLab:null }),
            P$("", "What is the total commission?", C, eq(`${$c(c[0])} + ${$c(c[1])} + ${$c(c[2])}`, $c(C))) ]) };
      }
    }
    const re = L === "spicy";
    for(let t = 0; t < 300; t++){
      let X0, S, r1, r2, ctx;
      if(re){ X0 = 100 * 1000 * pick([400, 500, 600]); S = 100 * 1000 * R(X0 / 100000 + 60, 1600); [r1, r2] = pick([[3, 1.5], [2.5, 1.5], [3, 2], [2.5, 1.25], [3.5, 2]]); ctx = "re"; }
      else { const c = pick(COM); X0 = 100 * 1000 * pick(L === "sweet" ? [10, 20, 50] : [10, 20, 25, 40]); S = 100 * (L === "sweet" ? 1000 * R(X0 / 100000 + 5, X0 / 100000 * 3) : 100 * R(X0 / 10000 + 30, X0 / 10000 * 3)); r1 = pick(L === "sweet" ? [2, 3, 4, 5] : [2, 2.5, 3, 4]); r2 = r1 + pick(L === "sweet" ? [1, 2, 3] : [1, 1.5, 2, 2.5]); ctx = c; }
      const rest = S - X0, c1 = X0 * r1 / 100, c2 = rest * r2 / 100, C = c1 + c2;
      if(fc(c1) || fc(c2) || rest <= 0) continue;
      const text = re ? `${N} is a real estate agent. The commission is <b>${pct(r1)}</b> of the first <b>${$c(X0)}</b> of the sale price and <b>${pct(r2)}</b> of the rest. ${N} sells a house for <b>${$c(S)}</b>.`
        : `${N} ${ctx.who}. The commission is <b>${pct(r1)}</b> of the first <b>${$c(X0)}</b> of sales and <b>${pct(r2)}</b> of the rest. This ${ctx.per} ${N} ${ctx.act} <b>${$c(S)}</b>.`;
      const parts = [ P$("", `Find the commission on the first ${$c(X0)}.`, c1, eq(`${dc(r1)} ${X} ${$c(X0)}`, $c(c1))),
        P$("", `How much of the ${re ? "price" : "sales"} is above ${$c(X0)}?`, rest, eq(`${$c(S)} ${MINUS} ${$c(X0)}`, $c(rest))),
        P$("", `Find the commission on the rest.`, c2, eq(`${dc(r2)} ${X} ${$c(rest)}`, $c(c2))),
        P$("", "What is the total commission?", C, eq(`${$c(c1)} + ${$c(c2)}`, $c(C))) ];
      if(re){
        /* and backwards: another house */
        const S2 = 100 * 1000 * R(X0 / 100000 + 80, 1400), C2 = c1 + (S2 - X0) * r2 / 100;
        if(fc(C2)) continue;
        parts.push(P$("", `Another house earns <b>${$c(C2)}</b> commission. What did it sell for?`, S2, `The first ${$c(X0)} earns ${$c(c1)}; ${eq(`${$c(C2)} ${MINUS} ${$c(c1)}`, $c(C2 - c1))} is ${pct(r2)} of the rest: ${eq(`${$c(C2 - c1)} ${DV} ${dc(r2)}`, $c(S2 - X0))}; ${eq(`${$c(X0)} + ${$c(S2 - X0)}`, $c(S2))}.`, { work:2 }));
      }
      return { full:true, pc:L === "sweet" ? 2 : re ? 3 : 2, text, parts:withLabs(L === "mild" ? [parts[0], parts[2], parts[3]] : parts) };
    }
    return qTier("sweet", i, o, used);
  }

  /* =====================================================================
     E  PIECEWORK — a rate for each item made or done
     ===================================================================== */
  function qPie(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const n = pieNums("sweet"), u = n.c.u;
      return one(`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. Today ${N} ${n.c.v} <b>${U(n.N, u)}</b>. How much does ${N} earn?`,
        P$("", "", n.pay, eq(`${nf(n.N)} ${X} ${$c(n.r)}`, $c(n.pay)), { ansLab:"Pay =" }));
    }
    if(L === "mild"){
      if(i % 2 === 0){
        /* a rate for every 100 or 1,000 */
        const c = pick(PIEB), r = stepped(c.r), lots = R(c.N[0], c.N[1]), cnt = lots * c.b, pay = r * lots;
        return { full:true, pc:2, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. This week ${N} ${c.v} <b>${U(cnt, c.u)}</b>.`,
          parts:withLabs([ PN("", `How many lots of ${nf(c.b)} is that?`, lots, "lots", eq(`${nf(cnt)} ${DV} ${nf(c.b)}`, nf(lots))),
            P$("", `How much does ${N} earn?`, pay, eq(`${nf(lots)} ${X} ${$c(r)}`, $c(pay))) ]) };
      }
      /* two piece rates */
      const pr = pick([[0, 1], [1, 0], [4, 5], [5, 4]]), a = pieNums("mild", { c:PIE[pr[0]] }), b = pieNums("mild", { c:PIE[pr[1]] });
      return { full:true, pc:3, text:`${N} works two piecework jobs this month: <b>${$c(a.r)}</b> ${a.c.pay}, and <b>${$c(b.r)}</b> ${b.c.pay}. ${N} ${a.c.v} <b>${U(a.N, a.c.u)}</b> and ${b.c.v} <b>${U(b.N, b.c.u)}</b>.`,
        parts:withLabs([ P$("", `Pay for the ${a.c.u.many}:`, a.pay, eq(`${nf(a.N)} ${X} ${$c(a.r)}`, $c(a.pay))),
          P$("", `Pay for the ${b.c.u.many}:`, b.pay, eq(`${nf(b.N)} ${X} ${$c(b.r)}`, $c(b.pay))),
          P$("", "Total pay:", a.pay + b.pay, eq(`${$c(a.pay)} + ${$c(b.pay)}`, $c(a.pay + b.pay))) ]) };
    }
    if(L === "medium"){
      /* a week's tally to complete */
      const n = pieNums("mild"), u = n.c.u, days = ["Mon", "Tue", "Wed", "Thu", "Fri"], counts = days.map(() => Math.max(1, Math.round(n.N / 5 * (.75 + Math.random() * .5))));
      const tot = counts.reduce((a, b) => a + b, 0), pay = tot * n.r;
      const rows = [[""].concat(days, ["Total"]), [cap(u.many)].concat(counts.map(String), [B(nf(tot))])];
      return { full:true, pc:2, text:`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. The table shows ${N}'s week.`,
        fig:(op, key) => tableHTML(rows, op, key, "sheet"),
        parts:withLabs([ PN("", "Complete the total.", tot, u.many, eq(counts.join(" + "), nf(tot)), { work:0 }),
          P$("", `How much does ${N} earn for the week?`, pay, eq(`${nf(tot)} ${X} ${$c(n.r)}`, $c(pay))) ]) };
    }
    /* spicy: a higher rate past a target, or a top-up to a guaranteed minimum */
    if(i % 2 === 0){
      for(let t = 0; t < 200; t++){
        const n = pieNums("spicy"), u = n.c.u, T0 = 10 * Math.round(n.N * .6 / 10) || 10, r2 = n.r + pick([40, 50, 60, 80, 100]);
        if(n.N <= T0 + 2) continue;
        const p1 = T0 * n.r, p2 = (n.N - T0) * r2, pay = p1 + p2;
        return { full:true, pc:3, text:`${N} ${n.c.who}. The rate is <b>${$c(n.r)}</b> each for the first <b>${U(T0, u)}</b> in a day, and <b>${$c(r2)}</b> each after that. Today ${N} ${n.c.v} <b>${U(n.N, u)}</b>.`,
          parts:withLabs([ P$("", `Pay for the first ${U(T0, u)}:`, p1, eq(`${nf(T0)} ${X} ${$c(n.r)}`, $c(p1))),
            P$("", "Pay for the rest:", p2, `${eq(`${nf(n.N)} ${MINUS} ${nf(T0)}`, nf(n.N - T0))}; ${eq(`${nf(n.N - T0)} ${X} ${$c(r2)}`, $c(p2))}.`),
            P$("", "Total pay for the day:", pay, eq(`${$c(p1)} + ${$c(p2)}`, $c(pay))) ]) };
      }
    }
    for(let t = 0; t < 300; t++){
      const n = pieNums("mild", { c:pick(PIE) }), u = n.c.u, H = pick([6, 7, 7.5, 8]), N0 = Math.round(n.N * .7);
      const pay = N0 * n.r, min = 100 * pick([26, 27, 28, 29, 30]) + pick([0, 50]), floor = min * H, top = floor - pay;
      if(fc(floor) || top <= 500 || top > 9000) continue;
      return { full:true, pc:3, text:`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. The job also guarantees at least <b>${$c(min)}</b> for every hour worked. On a slow day ${N} works <b>${fh(H)} hours</b> and ${n.c.v} <b>${U(N0, u)}</b>.`,
        parts:withLabs([ P$("", "What do the pieces earn?", pay, eq(`${nf(N0)} ${X} ${$c(n.r)}`, $c(pay))),
          P$("", "What is the guaranteed minimum for the day?", floor, eq(`${fh(H)} ${X} ${$c(min)}`, $c(floor))),
          P$("", `How much is ${N}'s pay topped up by?`, top, eq(`${$c(floor)} ${MINUS} ${$c(pay)}`, $c(top))) ]) };
    }
    return qPie("medium", i, o, used);
  }

  /* =====================================================================
     F  PIECEWORK AS AN HOURLY RATE
     ===================================================================== */
  function qHourly(L, i, o, used){
    const N = person(used);
    for(let t = 0; t < 400; t++){
      const c = pick(PIE), u = c.u, r = L === "sweet" ? 100 * Math.round(stepped(c.r) / 100) || 100 : stepped(c.r), H = pick(L === "sweet" ? [5, 8, 10] : [6, 7, 7.5, 8, 9]);
      const pace = R(c.pace[0], c.pace[1]), Nn = pace * H;
      if(Math.abs(Nn - Math.round(Nn)) > 1e-9) continue;
      const pay = r * Nn, rate = pay / H;
      if(L === "sweet" || L === "mild"){
        if(fc(rate)) continue;
        return { full:true, pc:2, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. In <b>${fh(H)} hours</b> ${N} ${c.v} <b>${U(Nn, u)}</b>.`,
          parts:withLabs([ P$("", `How much does ${N} earn?`, pay, eq(`${nf(Nn)} ${X} ${$c(r)}`, $c(pay))),
            P$("", "What is that as an hourly rate?", rate, eq(`${$c(pay)} ${DV} ${fh(H)}`, $c(rate)), { unit:"an hour" }) ]) };
      }
      const w = 100 * pick([27, 28, 29, 30, 31, 32, 33, 34, 35]) + pick([0, 50]);
      if(L === "medium"){
        const more = rate > w ? "piecework" : "the wage", d = Math.abs(rate - w) * H;
        if(d < 100) continue;
        return { full:true, pc:3, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}, at about <b>${U(pace, u)}</b> an hour. Another job pays a wage of <b>${$c(w)}</b> an hour.`,
          parts:withLabs([ P$("", "What does the piecework earn in an hour?", pace * r, eq(`${pace} ${X} ${$c(r)}`, $c(pace * r)), { unit:"an hour" }),
            P$("", `Over a ${fh(H)}-hour day, how much does each job pay?`, pay, `Piecework: ${eq(`${fh(H)} ${X} ${$c(pace * r)}`, $c(pay))}; wage: ${eq(`${fh(H)} ${X} ${$c(w)}`, $c(w * H))}.`, { ans:`Piecework ${$c(pay)}; wage ${$c(w * H)}`, lines:1, ansLab:null }),
            P$("", "Which pays more for the day, and by how much?", d, `${cap(more)}: ${eq(`${$c(Math.max(pay, w * H))} ${MINUS} ${$c(Math.min(pay, w * H))}`, $c(d))}.`, { ans:`${cap(more)}, by ${$c(d)}` }) ]) };
      }
      /* spicy: how many an hour to match the wage */
      const need = w / r, up = Math.ceil(need - 1e-9);
      if(Math.abs(need - up) < 1e-9) continue;
      return { full:true, pc:2, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. A job in town pays a wage of <b>${$c(w)}</b> an hour.`,
        parts:withLabs([ PN("", `How many ${u.many} an hour must ${N} ${c.v1} to earn at least as much as the wage?`, up, u.many, `${eqa(`${$c(w)} ${DV} ${$c(r)}`, need)}, so round up: ${U(up, u)} (${eq(`${up} ${X} ${$c(r)}`, $c(up * r))}).`, { work:2, round:1 }),
          PT("", "Give one reason someone might still choose piecework, and one reason they might not.", "Faster workers can earn more; a slow day or bad weather earns less.", "", { lines:2 }) ]) };
    }
    return qHourly("mild", i, o, used);
  }

  /* =====================================================================
     G  ROYALTIES — a percentage of each sale, of total sales, or an amount each time
     ===================================================================== */
  function qRoy(L, i, o, used){
    const N = person(used), k = i % 3;
    if(L === "spicy" && i % 2 === 0){
      /* an advance against royalties */
      for(let t = 0; t < 300; t++){
        const n = copyNums("medium", { c:pick(ROYC.slice(0, 3)) }), adv = 100 * 1000 * R(3, 15), earned = n.pay, extra = earned - adv, back = Math.ceil(adv / n.r1 - 1e-9);
        if(extra <= 0 || extra > adv * 3 || Math.abs(adv / n.r1 - back) < 1e-9) continue;
        return { full:true, pc:2, text:`${N} ${n.c.who} and was paid an <b>advance</b> of <b>${$c(adv)}</b>. The royalty is <b>${pct(n.r)}</b> of the <b>${$c(n.price)}</b> price of each ${n.c.item}, and no more is paid until the royalties earned pass the advance. <b>${U(n.N, n.c.u)}</b> are sold.`,
          parts:withLabs([ P$("", `What is the royalty on one ${n.c.item}?`, n.r1, eqm(`${dc(n.r)} ${X} ${$c(n.price)}`, n.r1)),
            P$("", `How much do the ${nf(n.N)} ${n.c.u.many} earn in royalties?`, earned, eqm(`${nf(n.N)} ${X} ${$c(n.r1)}`, earned)),
            P$("", `How much is ${N} paid on top of the advance?`, extra, eqm(`${$c(earned)} ${MINUS} ${$c(adv)}`, extra)),
            PN("", "How many copies had to be sold to earn back the advance?", back, n.c.u.many, `${eqa(`${$c(adv)} ${DV} ${$c(n.r1)}`, adv / n.r1)}, so ${U(back, n.c.u)}.`, { round:1 }) ]) };
      }
    }
    if(k === 0 || L === "sweet" && k === 2){
      /* an amount each time */
      const c = pick(ROYF.filter(c => L !== "sweet" || c.b === 1)), r = L === "sweet" ? 100 * Math.max(1, Math.round(stepped(c.r) / 100)) : stepped(c.r);
      let n0 = R(c.N[0], c.N[1]); if(L === "sweet") n0 = 10 * Math.round(n0 / 10) || 10;
      const cnt = n0 * c.b, pay = r * n0;
      return c.b > 1 ? { full:true, pc:2, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. This year it has <b>${U(cnt, c.u)}</b>.`,
          parts:withLabs([ PN("", `How many lots of ${nf(c.b)}?`, n0, "lots", eq(`${nf(cnt)} ${DV} ${nf(c.b)}`, nf(n0))), P$("", "How much does it earn in royalties?", pay, eq(`${nf(n0)} ${X} ${$c(r)}`, $c(pay))) ]) }
        : one(`${N} ${c.who} and is paid a royalty of <b>${$c(r)}</b> ${c.pay}. This year there are <b>${U(cnt, c.u)}</b>. How much does ${N} earn in royalties?`,
          P$("", "", pay, eq(`${nf(cnt)} ${X} ${$c(r)}`, $c(pay)), { ansLab:"Royalties =" }));
    }
    if(k === 1){
      /* a percentage of total sales */
      const c = pick(ROYS), r = L === "sweet" ? pick(c.R.filter(x => x % 1 === 0)) || 5 : pick(c.R) + (L === "medium" || L === "spicy" ? pick([0, 0, .5]) : 0);
      const S = L === "sweet" ? 100 * 1000 * R(c.lo, c.hi) : L === "mild" ? 100 * 100 * R(c.lo * 10, c.hi * 10) : 100 * 10 * R(c.lo * 100, c.hi * 100), roy = S * r / 100;
      return one(`${N} ${c.who} and is paid a royalty of <b>${pct(r)}</b> of sales. This year the sales are <b>${$c(S)}</b>. How much does ${N} earn in royalties?`,
        P$("", "", roy, L === "sweet" ? pcOf(o, S, r) : `${eqm(`${dc(r)} ${X} ${$c(S)}`, roy)}.`, { ansLab:"Royalties =" }));
    }
    /* a percentage of the price of each one sold */
    const n = copyNums(L === "sweet" ? "sweet" : L), u = n.c.u;
    return { full:true, pc:2, text:`${N} ${n.c.who} and is paid a royalty of <b>${pct(n.r)}</b> of the price of each ${n.c.item} sold. It sells for <b>${$c(n.price)}</b>, and <b>${U(n.N, u)}</b> are sold.`,
      parts:withLabs([ P$("", `How much does ${N} earn for each ${n.c.item}?`, n.r1, L === "sweet" || L === "mild" ? pcOf(o, n.price, n.r) : `${eqm(`${dc(n.r)} ${X} ${$c(n.price)}`, n.r1)}.`),
        P$("", "How much does " + N + " earn in royalties?", n.pay, eqm(`${nf(n.N)} ${X} ${$c(n.r1)}`, n.pay)) ]) };
  }

  /* =====================================================================
     H  PAY AS A LINEAR GRAPH — the rate is the gradient
     Every value asked for sits on a grid line, or is stated.
     ===================================================================== */
  const GW = 98, GH = 78;
  function qGraph(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      /* commission against sales, through the origin */
      const r = pick([2, 4, 5, 10]), Sx = pick([10000, 20000, 50000]), yU = Sx * r / 100, h1 = pick([3, 4, 6, 7, 9]), h2 = pick([2, 5, 8].filter(v => v !== h1));
      const g = { xMax:10 * Sx, xUnit:Sx, yMax:10 * yU, yUnit:yU, yEvery:2, xEvery:2, xName:"Sales ($)", yName:"Commission ($)", fx:fk$, fy:fy$, wmm:GW, hmm:GH, lines:[{ pts:[[0, 0], [10 * Sx, 10 * yU]] }] };
      return { full:true, side:true, text:`The graph shows the commission ${N} earns for different amounts of sales.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `What commission is earned on ${fy$(h1 * Sx)} of sales?`, 100 * h1 * yU, `Read up from ${fy$(h1 * Sx)}: ${eq(`${h1} ${X} ${fy$(yU)}`, fy$(h1 * yU))}.`),
          P$("", `What sales earn ${fy$(h2 * yU)} commission?`, 100 * h2 * Sx, `Read across from ${fy$(h2 * yU)}: ${eq(`${fy$(h2 * yU)} ${DV} ${fy$(yU)} ${X} ${fy$(Sx)}`, fy$(h2 * Sx))}.`),
          PR("", "What is the commission rate?", r, `${fy$(yU)} out of every ${fy$(Sx)}: ${eq(`${yU} ${DV} ${Sx} ${X} 100`, String(r))}, so ${r}%.`) ]) };
    }
    if(L === "mild"){
      /* piecework: complete a table, plot P = rn */
      const c = pick(PIE.filter(c => c.r[1] < 2000)), r = pick([2, 3, 4, 5, 6]) * 100 + pick([0, 50]), xs = [0, 10, 20, 30, 40];
      const g = { xMax:50, xUnit:5, xEvery:2, yMax:50 * r / 100, yUnit:10 * r / 100, yEvery:1, xName:`${cap(c.u.many)}, n`, yName:"Pay, P ($)", fy:fy$, wmm:GW, hmm:GH,
        lines:[{ pts:[[0, 0], [50, 50 * r / 100]], keyOnly:true }], dots:xs.map(x => Object.assign([x, x * r / 100], { keyOnly:true })) };
      return { full:true, side:true, text:`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. The pay for <i>n</i> ${c.u.many} is <i>P</i> = ${String(r / 100)}<i>n</i>.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["<i>n</i>"].concat(xs.map(String)), ["<i>P</i>"].concat(xs.map(x => x === 0 ? "$0" : B($c(x * r))))], op, key),
        parts:withLabs([ PT("", "Complete the table, then plot the points and draw the line.", xs.map(x => `${x} → ${$c(x * r)}`).join(", "), xs.slice(1).map(x => eq(`${x} ${X} ${$c(r)}`, $c(x * r))).join("; ") + ".", { lines:0 }),
          P$("", "What is the gradient of the line? What does it mean?", r, `${eq(`${fy$(40 * r / 100)} ${DV} 40`, $c(r))}: each ${c.u.one} adds ${$c(r)} to the pay.`, { ans:`${$c(r)} per ${c.u.one}: the piece rate`, lines:1 }) ]) };
    }
    if(L === "medium"){
      /* a retainer: the line starts higher */
      const [ret, r, Sx] = pick([[400, 5, 2000], [500, 4, 2500], [300, 10, 1000], [600, 5, 2000], [500, 2, 5000]]), yU = 100, top = ret + 10 * Sx * r / 100;
      const yMax = Math.ceil(top / yU / 2) * 2 * yU, h = pick([2, 4, 6, 8]);
      const g = { xMax:10 * Sx, xUnit:Sx, xEvery:2, yMax, yUnit:yU, yEvery:Math.max(1, Math.round(yMax / yU / 8)), xName:"Sales ($)", yName:"Weekly pay ($)", fx:fk$, fy:fy$, wmm:GW, hmm:GH + 6,
        lines:[{ pts:[[0, ret], [10 * Sx, top]], col:"#a21caf" }] };
      return { full:true, side:true, text:`The graph shows ${N}'s weekly pay: a retainer plus commission on sales.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", "What is the retainer? (Where does the line start?)", 100 * ret, `At $0 of sales the pay is ${fy$(ret)}.`),
          P$("", `What is the pay for ${fy$(h * Sx)} of sales?`, 100 * (ret + h * Sx * r / 100), eq(`${fy$(ret)} + ${dc(r)} ${X} ${fy$(h * Sx)}`, fy$(ret + h * Sx * r / 100))),
          PR("", "What is the commission rate?", r, `The pay rises ${eq(`${fy$(top)} ${MINUS} ${fy$(ret)}`, fy$(top - ret))} over ${fy$(10 * Sx)} of sales: ${eq(`${top - ret} ${DV} ${10 * Sx} ${X} 100`, String(r))}, so ${r}%.`),
          PT("", "Write a rule for the weekly pay <i>P</i> for sales of <i>s</i> dollars.", `P = ${ret} + ${dc(r)}s`, "Start at the retainer; the rate is the gradient.", { lines:1 }) ]) };
    }
    /* spicy: two offers cross — the break-even sales (built so the crossing sits on a grid line) */
    let ret, rA, rB, Sx, be;
    for(let t = 0; t < 500; t++){
      Sx = pick([1000, 2000, 4000, 5000]); const d = pick([2, 3, 4, 5, 6]); rB = pick([2, 3, 4, 5]); rA = rB + d; ret = 100 * R(2, 9); be = ret * 100 / d;
      if(rA <= 12 && be % Sx === 0 && be >= 3 * Sx && be <= 8 * Sx) break;
      ret = 0;
    }
    if(!ret){ ret = 500; rA = 8; rB = 3; Sx = 2000; be = 10000; }
    const topA = 10 * Sx * rA / 100, topB = ret + 10 * Sx * rB / 100, top = Math.max(topA, topB);
    const yU = [100, 200, 250, 500, 1000, 2000].find(u => top / u <= 16), yMax = Math.ceil(top / yU) * yU;
    const g = { xMax:10 * Sx, xUnit:Sx, xEvery:2, yMax, yUnit:yU, yEvery:yMax / yU > 10 ? 2 : 1, xName:"Weekly sales ($)", yName:"Weekly pay ($)", fx:fk$, fy:fy$, wmm:GW, hmm:GH + 6,
      lines:[{ pts:[[0, 0], [10 * Sx, topA]], col:"#b45309", name:"A", nameAt:[9.5 * Sx, topA + yU * .55] }, { pts:[[0, ret], [10 * Sx, topB]], col:COL.pay, name:"B", nameAt:[9.5 * Sx, topB - yU * .55 - (topB - ret) / 20] }] };
    const atBe = be * rA / 100;
    return { full:true, side:true, text:`${N} is offered two ways to be paid. <b>Offer A</b>: ${pct(rA)} commission on sales. <b>Offer B</b>: <b>${fy$(ret)}</b> a week plus ${pct(rB)} commission. The graph shows both.`,
      fig:(op, key) => graphSVG(g, op, key),
      parts:withLabs([ P$("", "At what weekly sales do the two offers pay the same?", 100 * be, `The lines cross at ${fy$(be)}. Check: A pays ${eq(`${dc(rA)} ${X} ${fy$(be)}`, fy$(atBe))} and B pays ${eq(`${fy$(ret)} + ${dc(rB)} ${X} ${fy$(be)}`, fy$(atBe))}.`, { round:1 }),
        PT("", "Which offer is better for sales above that amount? Explain.", "Offer A: its line is steeper, so it earns more for each extra dollar sold.", `A earns ${pct(rA)} of every extra dollar; B earns ${pct(rB)}.`, { lines:2 }),
        PT("", "Write a rule for each offer's weekly pay <i>P</i> for sales of <i>s</i> dollars. Solve the two rules together to check (a).", `A: P = ${dc(rA)}s; B: P = ${ret} + ${dc(rB)}s; s = ${nf(be)}`, `${dc(rA)}s = ${ret} + ${dc(rB)}s, so ${dc(rA - rB)}s = ${ret}: ${eq(`${ret} ${DV} ${dc(rA - rB)}`, nf(be))}.`, { lines:3 }) ]) };
  }

  /* =====================================================================
     I  WORK BACKWARDS
     ===================================================================== */
  function qBack(L, i, o, used){
    const N = person(used);
    const kinds = { sweet:["items", "sales"], mild:["sales", "rate", "copies", "items"], medium:["sales", "atLeast", "pace", "rate"], spicy:["retTarget", "tierBack", "atLeast", "salesAny"] }[L];
    const k = kinds[i % kinds.length];
    if(k === "items" || k === "atLeast"){
      const n = pieNums(L === "sweet" ? "sweet" : "mild"), u = n.c.u;
      if(k === "items") return one(`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. How many ${u.many} must ${N} ${n.c.v1} to earn <b>${$c(n.pay)}</b>?`,
        PN("", "", n.N, u.many, `How many lots of ${$c(n.r)} make ${$c(n.pay)}? ${eq(`${$c(n.pay)} ${DV} ${$c(n.r)}`, nf(n.N))}.`, { ansLab:"Number =", work:2 }));
      for(let t = 0; t < 200; t++){
        const T = 100 * 10 * R(Math.ceil(n.pay / 1000) - 5, Math.ceil(n.pay / 1000) + 5), x = T / n.r, up = Math.ceil(x - 1e-9);
        if(T <= n.r || Math.abs(x - up) < 1e-9) continue;
        return one(`${N} ${n.c.who} and is paid <b>${$c(n.r)}</b> ${n.c.pay}. How many ${u.many} must ${N} ${n.c.v1} to earn <b>at least ${$c(T)}</b>?`,
          PN("", "", up, u.many, `${eqa(`${$c(T)} ${DV} ${$c(n.r)}`, x)}. A part of a ${u.one} earns nothing, so round up: ${U(up, u)} earn ${$c(up * n.r)}.`, { ansLab:"Number =", work:2, round:1 }));
      }
    }
    if(k === "sales" || k === "salesAny"){
      const n = comNums(L === "sweet" ? "sweet" : L === "mild" ? "mild" : "medium");
      if(L === "sweet" && ![5, 10, 2, 4].includes(n.r)) return qBack(L, i, o, used);
      if(fc(n.C)) return qBack(L, i, o, used);
      return one(`${N} ${n.c.who} and is paid <b>${pct(n.r)}</b> commission on sales. ${N} wants to earn <b>${$c(n.C)}</b> in commission this ${n.c.per}. What must ${N}'s sales be?`,
        P$("", "", n.S, `${pct(n.r)} of the sales is ${$c(n.C)}, so 1% is ${eqm(`${$c(n.C)} ${DV} ${String(n.r)}`, n.C / n.r)} and 100% is ${eq(`100 ${X} ${$c(n.C / n.r)}`, $c(n.S))}.`, { ansLab:"Sales =", work:2 }));
    }
    if(k === "rate"){
      const n = comNums("mild");
      return one(`${N} ${n.c.who}. This ${n.c.per} ${N} sold <b>${$c(n.S)}</b> and earned <b>${$c(n.C)}</b> commission. What is the commission rate?`,
        PR("", "", n.r, `${eq(`${$c(n.C)} ${DV} ${$c(n.S)} ${X} 100`, String(n.r))}, so ${pct(n.r)}.`, { ansLab:"Rate =", work:2 }));
    }
    if(k === "copies"){
      const c = pick(ROYF.filter(c => c.b === 1)), r = stepped(c.r), n0 = R(c.N[0], c.N[1]), pay = r * n0;
      return one(`${N} ${c.who} and is paid a royalty of <b>${$c(r)}</b> ${c.pay}. How many ${c.u.many} would earn ${N} <b>${$c(pay)}</b>?`,
        PN("", "", n0, c.u.many, eq(`${$c(pay)} ${DV} ${$c(r)}`, nf(n0)) + ".", { ansLab:"Number =", work:2 }));
    }
    if(k === "pace"){
      const c = pick(PIE), r = stepped(c.r), w = 100 * pick([28, 30, 32, 34, 36]) + pick([0, 50]), up = Math.ceil(w / r - 1e-9);
      if(Math.abs(w / r - up) < 1e-9) return qBack(L, i, o, used);
      return one(`${N} ${c.who} and is paid <b>${$c(r)}</b> ${c.pay}. How many ${c.u.many} an hour must ${N} ${c.v1} to earn at least <b>${$c(w)}</b> an hour?`,
        PN("", "", up, c.u.many, `${eqa(`${$c(w)} ${DV} ${$c(r)}`, w / r)}; round up to ${U(up, c.u)} an hour.`, { ansLab:"Number =", work:2, round:1 }));
    }
    if(k === "retTarget"){
      const n = comNums("medium"), T = 100 * 100 * Math.ceil((n.pay / 100 + 50) / 100), C = T - n.ret, S = C / n.r * 100;
      if(fc(S) || fc(C / n.r)) return qBack(L, i, o, used);
      return one(`${N} ${n.c.who} and is paid a retainer of <b>${$c(n.ret)}</b> a ${n.c.per} plus <b>${pct(n.r)}</b> commission. What sales give ${N} a pay of <b>${$c(T)}</b> for the ${n.c.per}?`,
        P$("", "", S, `Take off the retainer: ${eq(`${$c(T)} ${MINUS} ${$c(n.ret)}`, $c(C))} is commission. 1% of the sales: ${eqm(`${$c(C)} ${DV} ${String(n.r)}`, C / n.r)}; 100%: ${eqm(`100 ${X} ${$c(C / n.r)}`, S)}.`, { ansLab:"Sales =", work:3 }));
    }
    /* tierBack: the sales from a sliding-scale commission */
    for(let t = 0; t < 200; t++){
      const X0 = 100 * 1000 * pick([10, 20, 50]), r1 = pick([2, 3, 4]), r2 = r1 + pick([1, 2, 3]), S = X0 + 100 * 1000 * R(2, 60), c1 = X0 * r1 / 100, C = c1 + (S - X0) * r2 / 100;
      if(fc(C)) continue;
      return one(`${N} is paid <b>${pct(r1)}</b> commission on the first <b>${$c(X0)}</b> of sales each month and <b>${pct(r2)}</b> on the rest. Last month ${N} earned <b>${$c(C)}</b> commission. What were the sales?`,
        P$("", "", S, `The first ${$c(X0)} earns ${eq(`${dc(r1)} ${X} ${$c(X0)}`, $c(c1))}. The rest: ${eq(`${$c(C)} ${MINUS} ${$c(c1)}`, $c(C - c1))} at ${pct(r2)}: ${eq(`${$c(C - c1)} ${DV} ${dc(r2)}`, $c(S - X0))}. Sales: ${eq(`${$c(X0)} + ${$c(S - X0)}`, $c(S))}.`, { ansLab:"Sales =", work:3 }));
    }
    return qBack("medium", i, o, used);
  }

  /* =====================================================================
     J  COMPARE OFFERS — which pays more, and the break-even sales
     ===================================================================== */
  function qCompare(L, i, o, used){
    const N = person(used), c = pick(COM), lv = L === "sweet" ? "sweet" : L === "mild" ? "mild" : "medium", unit = c.per === "week" ? 1000 : 5000;
    for(let t = 0; t < 600; t++){
      /* the break-even sales are a round figure; the retainer is what the extra rate makes up there */
      const rB = pick(L === "sweet" ? c.Rs : c.Rs.concat(c.Rm)), d = pick(L === "sweet" ? [2, 3, 4, 5] : L === "mild" ? [1, 2, 3, 4] : [1.5, 2, 2.5, 3, 4]), rA = rB + d;
      const be = 100 * unit * R(Math.ceil(c.lo * 1000 / unit), Math.floor(c.hi * 1000 / unit)), ret = be * d / 100;
      if(fc(ret) || ret % (L === "sweet" ? 5000 : L === "mild" ? 1000 : 100)) continue;
      if(ret < c.ret[0] * 60 || ret > c.ret[1] * 160) continue;
      const S = comNums(lv, { c }).S, A = S * rA / 100, Bv = ret + S * rB / 100;
      if(Math.abs(S - be) < be * .12) continue;
      if((L === "sweet" || L === "mild") && (fc(A) || fc(Bv))) continue;
      const tbl = (op, key) => tableHTML([["", "Offer A", "Offer B"], ["Retainer", "none", `${$c(ret)} a ${c.per}`], ["Commission", pct(rA), pct(rB)]], op, key, "jobs");
      const more = A > Bv ? "Offer A" : "Offer B", dd = Math.abs(A - Bv);
      const parts = [ P$("", "Find the pay under Offer A.", A, eqm(`${dc(rA)} ${X} ${$c(S)}`, A)),
        P$("", "Find the pay under Offer B.", Bv, eqm(`${$c(ret)} + ${dc(rB)} ${X} ${$c(S)}`, Bv)),
        P$("", "Which pays more, and by how much?", dd, `${more}: ${eqm(`${$c(Math.max(A, Bv))} ${MINUS} ${$c(Math.min(A, Bv))}`, dd)}.`, { ans:`${more}, by ${ansM(dd)}` }) ];
      if(L === "medium" || L === "spicy") parts.push(P$("", `At what ${c.per === "week" ? "weekly" : "monthly"} sales do the two offers pay the same?`, be, `A earns ${eq(`${pct(rA)} ${MINUS} ${pct(rB)}`, pct(d))} more of the sales, which must make up the ${$c(ret)}: ${eqm(`${$c(ret)} ${DV} ${dc(d)}`, be)}.`, { work:2 }));
      if(L === "spicy"){
        const lo = Math.round(be * .6 / (100 * unit)) * 100 * unit, hi = Math.round(be * 1.5 / (100 * unit)) * 100 * unit;
        parts.push(PT("", `${N}'s sales are usually between ${$c(lo)} and ${$c(hi)} a ${c.per}. Which offer would you advise, and why?`, `It depends on the sales: below ${$c(be)} Offer B pays more; above it, Offer A. Most of that range is above ${$c(be)}, so Offer A, unless ${N} wants a safe minimum.`, "", { lines:2 }));
      }
      return { full:true, pc:2, text:`${N} ${c.who} and is offered two ways to be paid. This ${c.per} ${N} sells <b>${$c(S)}</b>.`, fig:tbl, parts:withLabs(parts) };
    }
    return qCompare("mild", i, o, used);
  }

  /* =====================================================================
     K  SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["decimal", 0], ["lot", 0], ["retainer", 1], ["copy", 1], ["tiered", 2], ["hourly", 2], ["back", 3], ["atLeast", 3], ["advance", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const N = person(used), lv = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lv).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lv).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let intro, work, fix, right;
    if(k === "decimal"){
      const n = comNums("sweet");
      intro = `${N} ${n.c.who} and is paid ${pct(n.r)} commission. ${N} sold ${$c(n.S)} and worked out:`;
      work = `${pct(n.r)} = ${dc(n.r * 10)}<br>${dc(n.r * 10)} ${X} ${$c(n.S)} = ${$c(n.C * 10)}`;
      fix = `${pct(n.r)} is ${n.r} out of 100: ${dc(n.r)}, not ${dc(n.r * 10)}. (The answer is 10 times too big.)`;
      right = P$("", "Find the correct commission.", n.C, eq(`${dc(n.r)} ${X} ${$c(n.S)}`, $c(n.C)));
    } else if(k === "lot"){
      const c = pick(PIEB.filter(c => c.b === 100)), r = stepped(c.r), lots = R(c.N[0], c.N[1]), cnt = lots * 100;
      intro = `${N} ${c.who} and is paid ${$c(r)} ${c.pay}. ${N} ${c.v} ${U(cnt, c.u)} and worked out:`;
      work = `${nf(cnt)} ${X} ${$c(r)} = ${$c(cnt * r)}`;
      fix = `The rate is for every 100, not for each one: ${nf(cnt)} is ${nf(lots)} lots of 100.`;
      right = P$("", "Find the correct pay.", lots * r, eq(`${nf(lots)} ${X} ${$c(r)}`, $c(lots * r)));
    } else if(k === "retainer"){
      const n = comNums("mild");
      intro = `${N} ${n.c.who} and is paid ${$c(n.ret)} a ${n.c.per} plus ${pct(n.r)} commission. ${N} sold ${$c(n.S)} and wrote:`;
      work = `${dc(n.r)} ${X} ${$c(n.S)} = ${$c(n.C)}<br>Pay = ${$c(n.C)}`;
      fix = `That is only the commission. The retainer is paid as well, whatever is sold.`;
      right = P$("", "Find the correct pay.", n.pay, eq(`${$c(n.ret)} + ${$c(n.C)}`, $c(n.pay)));
    } else if(k === "copy"){
      const n = copyNums("mild");
      intro = `${N} ${n.c.who} and is paid ${pct(n.r)} of the ${$c(n.price)} price of each ${n.c.item}. ${U(n.N, n.c.u)} are sold. ${N} wrote:`;
      work = `${dc(n.r)} ${X} ${$c(n.price)} = ${$c(n.r1)}<br>Royalties = ${$c(n.r1)}`;
      fix = `That is the royalty on one ${n.c.item}. Every one of the ${nf(n.N)} ${n.c.u.many} earns it.`;
      right = P$("", "Find the correct royalties.", n.pay, eq(`${nf(n.N)} ${X} ${$c(n.r1)}`, $c(n.pay)));
    } else if(k === "tiered"){
      const X0 = 100 * 1000 * pick([10, 20]), r1 = pick([2, 3]), r2 = r1 + pick([1, 2]), S = X0 + 100 * 1000 * R(5, 40), c1 = X0 * r1 / 100, c2 = (S - X0) * r2 / 100;
      intro = `${N} is paid ${pct(r1)} on the first ${$c(X0)} of sales and ${pct(r2)} on the rest. ${N} sold ${$c(S)} and wrote:`;
      work = `${dc(r2)} ${X} ${$c(S)} = ${$c(S * r2 / 100)}`;
      fix = `Only the sales after the first ${$c(X0)} earn ${pct(r2)}. Split the sales into the two parts.`;
      right = P$("", "Find the correct commission.", c1 + c2, `${eq(`${dc(r1)} ${X} ${$c(X0)}`, $c(c1))}; ${eq(`${dc(r2)} ${X} ${$c(S - X0)}`, $c(c2))}; ${eq(`${$c(c1)} + ${$c(c2)}`, $c(c1 + c2))}.`);
    } else if(k === "hourly"){
      const c = pick(PIE), r = stepped(c.r), H = pick([6, 8]), pace = R(c.pace[0], c.pace[1]), Nn = pace * H, pay = r * Nn;
      intro = `${N} ${c.who} and is paid ${$c(r)} ${c.pay}. In ${H} hours ${N} ${c.v} ${U(Nn, c.u)}, and worked out the hourly rate:`;
      work = `${nf(Nn)} ${X} ${$c(r)} = ${$c(pay)}<br>${$c(pay)} ${DV} ${nf(Nn)} = ${$c(r)} an hour`;
      fix = `Dividing by the ${c.u.many} gives the piece rate back. An hourly rate shares the pay over the ${H} hours.`;
      right = P$("", "Find the correct hourly rate.", pay / H, eqm(`${$c(pay)} ${DV} ${H}`, pay / H), { unit:"an hour" });
    } else if(k === "back"){
      const n = comNums("sweet"); if(n.r === 10) return qMistake(L, i, o, used);
      intro = `${N} is paid ${pct(n.r)} commission and wants to earn ${$c(n.C)} this ${n.c.per}. To find the sales needed, ${N} wrote:`;
      work = `${pct(n.r)} of ${$c(n.C)} = ${$c(n.C * n.r / 100)}<br>Sales = ${$c(n.C * n.r / 100)}`;
      fix = `The commission is ${pct(n.r)} of the sales, not the other way round: ${$c(n.C)} is the ${pct(n.r)}, and the sales are 100%.`;
      right = P$("", "Find the correct sales.", n.S, `1%: ${eq(`${$c(n.C)} ${DV} ${n.r}`, $c(n.C / n.r))}; 100%: ${eq(`100 ${X} ${$c(n.C / n.r)}`, $c(n.S))}.`);
    } else if(k === "atLeast"){
      const c = pick(PIE), r = stepped(c.r); let T = 0, x = 0;
      for(let t = 0; t < 100; t++){ T = 100 * 10 * R(20, 60); x = T / r; if(Math.abs(x - Math.round(x)) > .05 && x - Math.floor(x) < .5) break; }
      const lo = Math.floor(x), hi = Math.ceil(x);
      intro = `${N} ${c.who} and is paid ${$c(r)} ${c.pay}. To earn at least ${$c(T)}, ${N} worked out:`;
      work = `${$c(T)} ${DV} ${$c(r)} = ${fh(+x.toFixed(3))}<br>So ${U(lo, c.u)}`;
      fix = `${U(lo, c.u)} earns only ${$c(lo * r)}, less than ${$c(T)}. A part of a ${c.u.one} earns nothing, so round up.`;
      right = PN("", `How many must ${N} ${c.v1}?`, hi, c.u.many, `${eqa(`${$c(T)} ${DV} ${$c(r)}`, x)}, so round up to ${nf(hi)}: ${eq(`${hi} ${X} ${$c(r)}`, $c(hi * r))}, at least ${$c(T)}.`, { round:1 });
    } else {
      const n = copyNums("mild"), adv = 100 * 1000 * R(2, 6);
      if(n.pay <= adv) return qMistake(L, i, o, used);
      intro = `${N} ${n.c.who}, was paid an advance of ${$c(adv)}, and earns ${$c(n.r1)} royalty on each ${n.c.item}, paid only once the royalties pass the advance. ${U(n.N, n.c.u)} are sold. ${N} expects:`;
      work = `${nf(n.N)} ${X} ${$c(n.r1)} = ${$c(n.pay)}<br>Paid now: ${$c(n.pay)}`;
      fix = `The first ${$c(adv)} of royalties was already paid as the advance. Only the royalties past it are still to come.`;
      right = P$("", "How much is still to be paid?", n.pay - adv, eq(`${$c(n.pay)} ${MINUS} ${$c(adv)}`, $c(n.pay - adv)));
    }
    return { full:true, pc:2, said:{ intro, work }, mk:k, parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     L  FLUENCY — bare calculations, no working space
     ===================================================================== */
  const FKINDS = ["com", "ret", "pie", "lot", "hr", "roy", "copy", "sales", "count"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), lv = L === "spicy" ? "medium" : L;
    const F = (expr, v, kind, why, ans) => ({ expr, val:v, vk:kind, ans:ans || (kind === "$" ? ansM(v) : nf(v)), why });
    if(k === "com"){ const n = comNums(lv); return F(`${pct(n.r)} commission on ${$c(n.S)}`, n.C, "$", eqm(`${dc(n.r)} ${X} ${$c(n.S)}`, n.C)); }
    if(k === "ret"){ const n = comNums(lv); return F(`${$c(n.ret)} + ${pct(n.r)} of ${$c(n.S)}`, n.pay, "$", eqm(`${$c(n.ret)} + ${dc(n.r)} ${X} ${$c(n.S)}`, n.pay)); }
    if(k === "pie"){ const n = pieNums(lv); return F(`${U(n.N, n.c.u)} at ${$c(n.r)} each`, n.pay, "$", eq(`${nf(n.N)} ${X} ${$c(n.r)}`, $c(n.pay))); }
    if(k === "lot"){ const c = pick(PIEB), r = stepped(c.r), lots = R(c.N[0], c.N[1]); return F(`${U(lots * c.b, c.u)} at ${$c(r)} per ${nf(c.b)}`, lots * r, "$", eq(`${nf(lots)} ${X} ${$c(r)}`, $c(lots * r))); }
    if(k === "hr"){ const c = pick(PIE), r = stepped(c.r), H = pick([4, 5, 8]), Nn = R(c.pace[0], c.pace[1]) * H; return F(`${$c(Nn * r)} for ${H} hours, per hour`, Nn * r / H, "$", eqm(`${$c(Nn * r)} ${DV} ${H}`, Nn * r / H)); }
    if(k === "roy"){ const c = pick(ROYS), r = pick(c.R), S = 100 * 1000 * R(c.lo, c.hi); return F(`${pct(r)} royalty on ${$c(S)}`, S * r / 100, "$", eqm(`${dc(r)} ${X} ${$c(S)}`, S * r / 100)); }
    if(k === "copy"){ const n = copyNums(lv === "medium" ? "mild" : lv); return F(`${U(n.N, n.c.u)} at ${pct(n.r)} of ${$c(n.price)}`, n.pay, "$", `${eq(`${dc(n.r)} ${X} ${$c(n.price)}`, $c(n.r1))}; ${eq(`${nf(n.N)} ${X} ${$c(n.r1)}`, $c(n.pay))}`); }
    if(k === "sales"){ const n = comNums("sweet"); return F(`sales that earn ${$c(n.C)} at ${pct(n.r)}`, n.S, "$", eq(`${$c(n.C)} ${DV} ${dc(n.r)}`, $c(n.S))); }
    const n = pieNums("mild"); return F(`how many at ${$c(n.r)} make ${$c(n.pay)}`, n.N, "n", eq(`${$c(n.pay)} ${DV} ${$c(n.r)}`, nf(n.N)), nf(n.N));
  }
