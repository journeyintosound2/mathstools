/* ---------- a guide line to read with ----------
   Point at the graph (or touch it) and a line goes from one axis to the graph and on to the other axis, like a ruler on paper. Under the
   graph it starts from the bottom axis; above it, from the side. It never says a number. It works on the card and in the panel: one
   listener for the page. L: the lines on the graph, [gradient, start, colour] */
const GDT = "Point at the graph for a guide line";
function gdPic(P, pl, layers, L, aria){
  const g = planeGeo(pl), [x0, x1, y0, y1] = pl.win, D = { l:g.l, t:g.t, w:g.w, h:g.h, x0, x1, y0, y1, sx:pl.xg / 2, sy:pl.yg / 2, L };
  const tx = `<text class="ui gdT" x="${f1q(g.W - 14)}" y="${f1q(g.t - 12)}" text-anchor="end" font-size="${g.f - 1}" fill="#64748b">${GDT}</text><g class="gdG"></g>`;
  return planeSVG(Object.assign({}, pl, { cls:"gdP", aria:aria || "A conversion graph", svgA:` tabindex="0" data-gd="${esc(JSON.stringify(D))}"` }), layersS(g, pl.win, layers) + tx);
}
function gdDraw(svg, D, x, y, L, back){
  const X = v => D.l + (v - D.x0) / (D.x1 - D.x0) * D.w, Y = v => D.t + D.h - (v - D.y0) / (D.y1 - D.y0) * D.h, a = X(x), b = Y(y), x0 = X(D.x0), y0 = Y(D.y0), c = L[2] || CORA;
  const P = back ? [[x0, b], [a, b], [a, y0]] : [[a, y0], [a, b], [x0, b]], h = back ? `M${f1q(a)} ${f1q(y0)}l-5 -9h10z` : `M${f1q(x0)} ${f1q(b)}l9 -5v10z`;
  svg.querySelector(".gdG").innerHTML = `<path d="M${P.map(p => p.map(f1q).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.2"/><path d="${h}" fill="${c}"/><circle cx="${f1q(a)}" cy="${f1q(b)}" r="5" fill="${c}" stroke="#fff" stroke-width="1.8"/>`;
  svg.gdS = { x, y, L, back }; const t = svg.querySelector(".gdT"); if(t) t.style.display = "none";
}
/* the nearest line; then from the axis on the side of the line that the pointer is on */
function gdAt(svg, px, py){
  const D = JSON.parse(svg.dataset.gd), u = [D.x0 + (px - D.l) / D.w * (D.x1 - D.x0), D.y0 + (D.t + D.h - py) / D.h * (D.y1 - D.y0)], kx = D.w / (D.x1 - D.x0), ky = D.h / (D.y1 - D.y0);
  if(px < D.l - 34 || px > D.l + D.w + 12 || py < D.t - 6 || py > D.t + D.h + 30) return;
  const far = L => Math.abs(u[1] - L[1] - L[0] * u[0]) * ky / Math.hypot(1, L[0] * ky / kx), L = D.L.slice().sort((a, b) => far(a) - far(b))[0], back = u[1] > L[1] + L[0] * u[0];
  gdSet(svg, D, L, back, back ? u[1] : u[0]);
}
function gdSet(svg, D, L, back, v){
  const top = Math.min(D.y1, L[1] + L[0] * D.x1), x9 = Math.min(D.x1, (D.y1 - L[1]) / L[0]), s = back ? D.sy : D.sx, t = Math.round(v / s) * s;
  if(back){ const y = clamp(t, Math.max(D.y0, L[1]), top); gdDraw(svg, D, (y - L[1]) / L[0], y, L, true); } else { const x = clamp(t, D.x0, x9); gdDraw(svg, D, x, L[1] + L[0] * x, L, false); }
}
if(typeof document !== "undefined" && document.addEventListener){
  const at = e => { const s = e.target.closest && e.target.closest("svg.gdP"); if(!s) return; const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); gdAt(s, (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z); };
  document.addEventListener("pointerdown", at); document.addEventListener("pointermove", at);
  document.addEventListener("keydown", e => {
    const s = e.target.closest && e.target.closest("svg.gdP"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!s || !d) return; e.preventDefault(); e.stopPropagation();
    const D = JSON.parse(s.dataset.gd), G = s.gdS || { x:0, y:D.L[0][1], L:D.L[0] }; if(d[0]) gdSet(s, D, G.L, false, G.x + d[0] * D.sx); else gdSet(s, D, G.L, true, G.y + d[1] * D.sy);
  }, true);
}
