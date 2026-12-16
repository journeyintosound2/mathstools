
/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "").replace(/^\$/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };

/* =====================================================================
   INPUTS DRAWN ON A SCATTER PLOT — the same geometry as the picture
   (PX.geom), so a click lands where the eye says it does.
   PLOT: click the grid to put a point at the nearest crossing of the
     small squares; click a point to take it off. The arrow keys move a
     cursor and Enter or Space plots there.
   LINE: drag either handle up or down, or drag the line itself; the
     arrow keys move a handle (Shift moves further).
   PICK: click a point (or use the arrow keys, then Enter).
   ===================================================================== */
const SVW = new WeakMap();
/* screen to drawing: through the svg's own matrix, so a graph drawn smaller than its box (letterboxed) still lands right */
const svgPt = (svg, e, G) => {
  const m = svg.getScreenCTM && svg.getScreenCTM();
  if(m){ const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; }
  const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G.W, (e.clientY - r.top) / r.height * G.H];
};
const near = (a, b, t) => Math.abs(a - b) <= t;
function plotInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, aria:"a grid to plot the pairs on" };
  const G = PX.geom(base), fr = f.fr;
  const given = (f.given || []).map(i => f.P[i]);
  let hov = null, cur = null, msg = "";
  const snap = (x, y) => [r10(clamp(Math.round((x - fr.x0) / G.mx) * G.mx + fr.x0, fr.x0, fr.x1)), r10(clamp(Math.round((y - fr.y0) / G.my) * G.my + fr.y0, fr.y0, fr.y1))];
  const same = (p, q) => near(p[0], q[0], G.mx * .4) && near(p[1], q[1], G.my * .4);
  const need = f.P.length - given.length;
  function draw(){
    const pts = given.concat(s.vals), cols = given.map(() => "#64748b").concat(s.vals.map((p, i) => s.marks ? (s.marks[i] ? "#16a34a" : "#dc2626") : "#2563eb"));
    const o = Object.assign({}, base, { P:pts, cols, big:true });
    if(locked && f.showRight) o.hollow = f.P.filter(p => !pts.some(q => same(p, q))).map(p => ({ x:p[0], y:p[1], c:"#15803d", dash:true }));
    const at = hov || cur;
    if(at && !locked){ o.hollow = (o.hollow || []).concat([{ x:at[0], y:at[1], c:"#7c3aed", dash:true }]); if(f.readout) o.guides = [{ x:at[0], y:at[1], c:"#a78bfa", lab:false }]; }
    let h = PX.scatter(o).replace('<svg class="pxPic sxPic"', `<svg class="pxPic sxPic sxIn" tabindex="${locked ? -1 : 0}"`);
    const left = need - s.vals.length;
    h += `<div class="sxBar"><span class="sxCt${left ? "" : " done"}">${s.vals.length} of ${need} plotted</span>`
      + (at && !locked && (f.readout || cur) ? `<span class="sxRead${f.readout ? "" : " sxSr"}" aria-live="polite">(${V(at[0])}, ${V(at[1])})</span>` : "")
      + (msg ? `<span class="sxMsg">${msg}</span>` : "")
      + (locked || !s.vals.length ? "" : `<button type="button" class="sxClr" data-clr>Clear</button>`) + `</div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    svg.addEventListener("pointermove", e => { const [px, py] = svgPt(svg, e, G); if(px < G.bx - 6 || px > G.bx + G.bw + 6 || py < G.by - 6 || py > G.by + G.bh + 6){ if(hov){ hov = null; draw(); } return; }
      const p = snap(G.ix(px), G.iy(py)); if(!hov || !same(hov, p)){ hov = p; draw(); } });
    svg.addEventListener("pointerleave", () => { if(hov){ hov = null; draw(); } });
    svg.addEventListener("pointerdown", e => { const [px, py] = svgPt(svg, e, G); if(px < G.bx - 8 || px > G.bx + G.bw + 8 || py < G.by - 8 || py > G.by + G.bh + 8) return; e.preventDefault(); toggle(snap(G.ix(px), G.iy(py))); });
    svg.addEventListener("keydown", e => {
      const big = e.shiftKey ? 5 : 1, d = { ArrowRight:[1, 0], ArrowLeft:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key];
      if(!cur) cur = snap((fr.x0 + fr.x1) / 2, (fr.y0 + fr.y1) / 2);
      if(d){ e.preventDefault(); cur = snap(cur[0] + d[0] * big * G.mx, cur[1] + d[1] * big * G.my); draw(); refocus(); return; }
      if(e.key === "Enter" || e.key === " "){ e.preventDefault(); toggle(cur); refocus(); }
    });
    svg.addEventListener("focus", () => { if(!cur){ cur = snap((fr.x0 + fr.x1) / 2, (fr.y0 + fr.y1) / 2); draw(); refocus(); } });
    svg.addEventListener("blur", () => { setTimeout(() => { if(!host.contains(document.activeElement) && cur){ cur = null; draw(); } }, 0); });
    const clr = host.querySelector("[data-clr]"); if(clr) clr.addEventListener("click", () => { s.vals = []; s.marks = null; msg = ""; draw(); });
  }
  const refocus = () => { const sv = host.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); };
  function toggle(p){
    msg = "";
    if(given.some(q => same(p, q))){ msg = "That one was plotted for you."; draw(); return; }
    const i = s.vals.findIndex(q => same(p, q));
    if(i >= 0) s.vals.splice(i, 1);
    else if(s.vals.length >= need) msg = `All ${need} are plotted: click one to take it off.`;
    else s.vals.push(p);
    s.marks = null; s.moved = [true];
    draw();
  }
  draw();
  const api = { draw, toggle, G, snap };
  SVW.set(host, api);
  return api;
}
function lineInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, aria:"a scatter plot: drag the handles to draw a line of best fit" };
  const G = PX.geom(base), fr = f.fr, yr = fr.y1 - fr.y0;
  if(s.vals.length !== 2){ const m0 = f.my0 != null ? f.my0 : (fr.y0 + fr.y1) / 2; s.vals = [m0, m0]; s.moved = [false, false]; }
  let drag = -1, from = null, sel = -1;
  const L = () => lineThrough([f.xa, s.vals[0]], [f.xb, s.vals[1]]);
  function draw(){
    const Lc = L(), o = Object.assign({}, base, { P:f.P, lines:[] });
    if(locked && f.best) o.lines.push({ m:f.best.m, b:f.best.b, c:"#c2410c", w:3.2, lab:"a line of best fit" });
    o.lines.push({ m:Lc.m, b:Lc.b, c:"#db2777", w:3, dash:locked ? "7 5" : "", lab:locked ? "yours" : "" });
    let h = PX.scatter(o);
    /* the two handles, on top */
    const hs = [0, 1].map(i => { const x = G.X(i ? f.xb : f.xa), y = G.Y(s.vals[i]);
      return `<g class="lnH${s.moved[i] ? "" : " fresh"}${sel === i ? " sel" : ""}" data-h="${i}" tabindex="${locked ? -1 : 0}" role="slider" aria-label="${i ? "right" : "left"} handle of the line" aria-valuenow="${V(rd(s.vals[i], 2))}"><circle class="lnHit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16"/><circle class="lnKnob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/></g>`; }).join("");
    if(!locked){
      const cl = PX.clipLine(G, Lc.m, Lc.b);
      const body = cl ? `<line class="lnBody" x1="${G.X(cl[0]).toFixed(1)}" y1="${G.Y(cl[1]).toFixed(1)}" x2="${G.X(cl[2]).toFixed(1)}" y2="${G.Y(cl[3]).toFixed(1)}"/>` : "";
      h = h.replace(/<\/svg>$/, body + hs + "</svg>");
    }
    h = h.replace('<svg class="pxPic sxPic"', '<svg class="pxPic sxPic sxIn"');
    const ab = aboveBelow(f.P, Lc);
    h += `<div class="sxBar">` + (f.count || locked ? `<span class="sxCt">Above the line: <b>${ab.a}</b> &middot; below: <b>${ab.b}</b>${ab.on ? ` &middot; on it: <b>${ab.on}</b>` : ""}</span>` : "")
      + (locked ? "" : `<button type="button" class="sxClr" data-clr>Start again</button>`) + `</div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    host.querySelectorAll(".lnH").forEach(g => {
      const i = +g.dataset.h;
      g.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); drag = i; sel = i; from = null; start(e); });
      g.addEventListener("keydown", e => { const d = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key]; if(!d) return; e.preventDefault(); setV(i, s.vals[i] + d * (e.shiftKey ? 5 : 1) * yr / 80); });
      g.addEventListener("focus", () => { if(sel !== i){ sel = i; g.classList.add("sel"); } });
    });
    const bd = svg.querySelector(".lnBody");
    if(bd) bd.addEventListener("pointerdown", e => { e.preventDefault(); drag = 2; const [px, py] = svgPt(svg, e, G); from = { y:G.iy(py), v:s.vals.slice() }; start(e); });
    host.querySelector("[data-clr]").addEventListener("click", () => { const m0 = f.my0 != null ? f.my0 : (fr.y0 + fr.y1) / 2; s.vals = [m0, m0]; s.moved = [false, false]; s.marks = null; draw(); });
  }
  function start(e){ window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp, { once:true }); window.addEventListener("pointercancel", onUp, { once:true }); onMove(e); }
  function onMove(e){
    if(drag < 0) return;
    const svg = host.querySelector("svg"); if(!svg) return;
    const [px, py] = svgPt(svg, e, G), y = G.iy(py);
    if(drag === 2 && from){ const d = y - from.y; s.vals = from.v.map(v => clamp(v + d, fr.y0, fr.y1)); s.moved = [true, true]; }
    else if(drag < 2){ s.vals[drag] = clamp(y, fr.y0, fr.y1); s.moved[drag] = true; }
    s.marks = null; draw();
  }
  function onUp(){ const was = drag; drag = -1; window.removeEventListener("pointermove", onMove); if(was >= 0 && was < 2){ const el = host.querySelector(`.lnH[data-h="${was}"]`); if(el) el.focus({ preventScroll:true }); } }
  function setV(i, v){ s.vals[i] = clamp(v, fr.y0, fr.y1); s.moved[i] = true; s.marks = null; sel = i; draw(); const el = host.querySelector(`.lnH[data-h="${i}"]`); if(el) el.focus({ preventScroll:true }); }
  draw();
  const api = { draw, setV, G, line:L };
  SVW.set(host, api);
  return api;
}
function pickInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, aria:"a scatter plot: click the point that doesn't fit" };
  const G = PX.geom(base);
  const order = f.P.map((p, i) => i).sort((a, b) => f.P[a][0] - f.P[b][0] || f.P[a][1] - f.P[b][1]);
  let kc = -1;
  function draw(){
    const o = Object.assign({}, base, { P:f.P, big:true });
    const sel = s.sel;
    if(sel != null) o.ring = { i:sel, c:s.marks ? (s.marks[0] ? "#16a34a" : "#dc2626") : "#db2777" };
    if(locked && s.marks && !s.marks[0]) o.hollow = [{ x:f.P[f.ans][0], y:f.P[f.ans][1], c:"#15803d" }];
    if(kc >= 0 && !locked && kc !== sel) o.hollow = (o.hollow || []).concat([{ x:f.P[kc][0], y:f.P[kc][1], c:"#7c3aed", dash:true }]);
    let h = PX.scatter(o).replace('<svg class="pxPic sxPic"', `<svg class="pxPic sxPic sxIn sxPick" tabindex="${locked ? -1 : 0}"`);
    h += `<div class="sxBar"><span class="sxCt">${sel == null ? "No point chosen yet." : `You chose (${V(f.P[sel][0])}, ${V(f.P[sel][1])}).`}</span></div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    svg.addEventListener("pointerdown", e => {
      const [px, py] = svgPt(svg, e, G); let best = -1, bd = 22;
      f.P.forEach((p, i) => { const d = Math.hypot(G.X(p[0]) - px, G.Y(p[1]) - py); if(d < bd){ bd = d; best = i; } });
      if(best >= 0){ e.preventDefault(); s.sel = best; s.marks = null; draw(); }
    });
    svg.addEventListener("keydown", e => {
      const d = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key];
      if(d){ e.preventDefault(); const j = order.indexOf(kc); kc = order[(j < 0 ? (d > 0 ? 0 : order.length - 1) : (j + d + order.length) % order.length)]; draw(); host.querySelector("svg").focus({ preventScroll:true }); return; }
      if((e.key === "Enter" || e.key === " ") && kc >= 0){ e.preventDefault(); s.sel = kc; s.marks = null; draw(); host.querySelector("svg").focus({ preventScroll:true }); }
    });
  }
  draw();
  const api = { draw, G };
  SVW.set(host, api);
  return api;
}
