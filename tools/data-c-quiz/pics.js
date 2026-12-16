/* =====================================================================
   PICTURES ON THE CARD (tools/data-c-quiz/pics.js; shared with the
   worksheet): 100 surveys of each size as dot plots, a report as the
   tool draws it, a graph, a table. A picture marked data-same is the
   model's own first view: beside the model the card points to it
   instead of drawing it twice.
   ===================================================================== */
const PC = (() => {
  const SAME = (on, what) => on ? ` data-same="1" data-what="${what}"` : "";
  const BIN = [10, 2.5, 2.5];
  /* R: the tool's derive of a tab 3 question. o: { same, order:[row indexes], labels:[…], m90 (brackets), mm (paper width) } */
  function dots(R, o){
    o = o || {};
    const order = o.order || [0, 1, 2], W = 560, L = o.labels ? 58 : 128, Rt = 16, rh = 62, top = 8, axH = 40, H = top + order.length * rh + axH;
    const X = v => L + (W - L - Rt) * v / 100;
    const counts = order.map(j => { const c = {}; R.runs[j].forEach(v => { const b = Math.round(v / BIN[j]); c[b] = (c[b] || 0) + 1; }); return c; });
    let d = 10;
    const fits = dd => order.every((j, r) => { const binPx = (W - L - Rt) * BIN[j] / 100, cpb = Math.max(1, Math.min(3, Math.floor(binPx * .92 / dd))); return Math.ceil(Math.max(...Object.values(counts[r])) / cpb) * dd <= rh - 14; });
    while(d > 2.2 && !fits(d)) d -= .2;
    const size = o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : "";
    let h = `<svg class="pcPic pcFit pcDots" viewBox="0 0 ${W} ${H}"${size}${SAME(o.same, "The dot plot")} role="img" aria-label="Dot plots: 100 surveys of each size, the percentage saying yes in each">`;
    order.forEach((j, r) => {
      const y0 = top + (r + 1) * rh - 6, binPx = (W - L - Rt) * BIN[j] / 100, cpb = Math.max(1, Math.min(3, Math.floor(binPx * .92 / d))), cnt = {};
      h += `<line x1="${L}" x2="${W - Rt}" y1="${y0 + d * .55}" y2="${y0 + d * .55}" stroke="#e2e8f0"/>`;
      const lab = o.labels ? o.labels[r] : `Samples of ${R.sizes[j]}`;
      h += `<text x="${o.labels ? 18 : 6}" y="${(y0 - rh / 2 + 10).toFixed(1)}" font-size="${o.labels ? 22 : 14}" font-weight="900" fill="#0f172a">${lab}</text>`;
      R.runs[j].forEach(v => {
        const b = Math.round(v / BIN[j]), c0 = cnt[b] || 0; cnt[b] = c0 + 1;
        const col = c0 % cpb, row = Math.floor(c0 / cpb), x = X(b * BIN[j]) + (col - (cpb - 1) / 2) * d, y = y0 - row * d;
        h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(d * .42).toFixed(2)}" fill="#2563eb"/>`;
      });
      if(o.m90){
        const [a, b] = R.m90[j], yb = y0 - rh + 20;
        h += `<line x1="${X(a).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="${yb}" y2="${yb}" stroke="#7c3aed" stroke-width="2.4"/><line x1="${X(a).toFixed(1)}" x2="${X(a).toFixed(1)}" y1="${yb - 5}" y2="${yb + 5}" stroke="#7c3aed" stroke-width="2"/><line x1="${X(b).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="${yb - 5}" y2="${yb + 5}" stroke="#7c3aed" stroke-width="2"/>`;
      }
    });
    const yAx = top + order.length * rh + 4;
    h += `<line x1="${L}" x2="${W - Rt}" y1="${yAx}" y2="${yAx}" stroke="#334155" stroke-width="1.4"/>`;
    for(let v = 0; v <= 100; v += 10) h += `<line x1="${X(v)}" x2="${X(v)}" y1="${yAx}" y2="${yAx + 5}" stroke="#334155"/>` + (v % 20 === 0 ? `<text x="${X(v)}" y="${yAx + 19}" font-size="12.5" text-anchor="middle" fill="#475569">${v}%</text>` : "");
    h += `<text x="${W - Rt}" y="${yAx + 35}" font-size="12" text-anchor="end" fill="#64748b">said yes, in each survey (one dot = one survey)</text></svg>`;
    return h;
  }
  /* a report as the tool draws it, before it is checked */
  function report(rp, o){
    o = o || {};
    const body = rp.body.replace(/\[(\w+):([^\]]*)\]/g, "$2");
    return `<div class="pcRep"${SAME(o.same, "The report")}><article class="rep"><div class="repTop"><b>${rp.outlet}</b><span>${rp.tag}</span></div><h3 class="repH">${rp.head}</h3>`
      + `<p class="repB">${body}</p><figure class="repG">${SS.graphSVG(rp.graph, null)}</figure></article></div>`;
  }
  /* a bar graph from y0 (any size of numbers): nice steps of 1, 2 or 5 of something, a break mark when y0 isn't 0 */
  function barsSVG(g){
    const W = 300, H = 170, L = 46, B = 34, T = 14, Rt = 10, pw = W - L - Rt, ph = H - T - B, y0 = g.y0 || 0, mx = Math.max(...g.vals), n = g.vals.length;
    const span = mx - y0, raw = span / 5, p10 = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 5, 10].map(k => k * p10).find(v => v >= raw) || 10 * p10;
    const top = y0 + Math.ceil(span * 1.08 / step) * step, Y = v => T + ph - (v - y0) / (top - y0) * ph;
    let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph: ${g.unit}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    for(let v = y0; v <= top + 1e-9; v += step) h += `<line x1="${L}" x2="${W - Rt}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e2e8f0"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#64748b">${thou(v)}</text>`;
    const bw = pw / n * .5;
    g.vals.forEach((v, i) => { const cx = L + pw * (i + .5) / n; h += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(y0) - Y(v)).toFixed(1)}" fill="${i ? "#94a3b8" : "#2563eb"}" rx="2"/><text x="${cx.toFixed(1)}" y="${(H - B + 16).toFixed(1)}" font-size="12" text-anchor="middle" fill="#334155" font-weight="700">${g.cats[i]}</text>`; });
    h += `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}" stroke="#334155"/><line x1="${L}" x2="${W - Rt}" y1="${T + ph}" y2="${T + ph}" stroke="#334155"/>`;
    if(y0 > 0) h += `<path d="M${L - 5} ${T + ph - 3} l5 -4 l5 4" fill="none" stroke="#334155"/>`;
    return h + `<text x="${W / 2}" y="${H - 4}" font-size="10.5" text-anchor="middle" fill="#64748b">${g.unit}</text></svg>`;
  }
  function graph(g, o){
    o = o || {};
    const svg = g.type === "bar" && Math.max(...g.vals) > 100 ? barsSVG(g) : SS.graphSVG(g, null);
    return `<figure class="pcGraph"${SAME(o.same, "The graph")}>${o.title ? `<figcaption>${o.title}</figcaption>` : ""}${svg}</figure>`;
  }
  function table(cols, rows, o){
    o = o || {};
    return `<div class="pcTab"${SAME(o.same, "The table")}>${o.ask ? `<p class="pcAsk">${o.ask}</p>` : ""}<table class="dTab"><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
  }
  return { dots, report, graph, table, barsSVG };
})();
