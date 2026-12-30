/* =====================================================================
   A SET SQUARE TO SLIDE (bd sq). One edge of it stays on the blue side, and
   the class slides it until the upright edge shows the height: through the
   opposite corner of a triangle, or anywhere that reaches the opposite side
   of a parallelogram. Dragged, tapped, with the buttons or the arrow keys.
     SQQ(o, { P, i, rot, un })    P in cm, i the blue side, rot the page turned
   ===================================================================== */
const sqG = z => {      // where everything is: worked out once
  if(z.G) return z.G; const P = z.P, s = sdQ(P, z.i), h = htQ(P, z.i), L = s.L, bL = Math.min(h * .62, L * .5), up = h * 1.16, W = 430, R = p => roQ(p, z.rot || 0), at = (x, y) => [s.p[0] + s.d[0] * x + s.n[0] * y, s.p[1] + s.d[1] * x + s.n[1] * y], f = ftQ(P, z.i), lo = Math.min(0, f) - L * .06, hi = Math.max(L, f) + L * .06;
  const E = P.concat([at(lo, 0), at(hi + bL, 0), at(lo, up), at(hi, up)]).map(R), X = E.map(p => p[0]), Y = E.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), m = 24, S = Math.min((W - 2 * m) / (x1 - x0), 262 / (y1 - y0)), M = p => { const q = R(p); return [m + (q[0] - x0) * S + (W - 2 * m - (x1 - x0) * S) / 2, m + (y1 - q[1]) * S]; }, H = (y1 - y0) * S + 2 * m, inv = q => { const u = [(q[0] - m - (W - 2 * m - (x1 - x0) * S) / 2) / S + x0, y1 - (q[1] - m) / S], b = roQ(u, -(z.rot || 0)); return alQ(P, z.i, b); };
  /* where the upright edge would be right: one place, or a stretch of them */
  const ok = P.length === 3 ? [f, f] : [alQ(P, z.i, P[(z.i + 3) % 4]), alQ(P, z.i, P[(z.i + 2) % 4])].sort((a, b) => a - b), step = Math.max(.1, Math.round(L * .4) / 20), tol = Math.max(.24, L * .032); return z.G = { s, h, L, bL, up, W, H, S, M, at, lo, hi, inv, ok, f, step, tol };
};
/* it starts at an end of the side where the upright edge isn’t the height */
const SQQ = (o, z) => { const g = sqG(z), v0 = z.P.length === 3 ? g.hi : sqOK(z, g.hi) ? g.lo : g.hi; return BDQ(Object.assign({ sig:"sq" + z.P.flat().map(v => v.toFixed(2)).join() + z.i + (z.rot || 0) }, o), Object.assign({ mode:"sq", z, v:v0, moved:false }, {})); };
const sqOK = (z, v) => { const g = sqG(z); return v >= g.ok[0] - g.tol && v <= g.ok[1] + g.tol; };
function sqBody(z, v){      // the set square with its upright edge at v
  const g = sqG(z), Q = [[v, 0], [v + g.bL, 0], [v, g.up]].map(p => g.M(g.at(p[0], p[1]))), k = [[v + g.bL * .2, g.up * .13], [v + g.bL * .56, g.up * .13], [v + g.bL * .2, g.up * .5]].map(p => g.M(g.at(p[0], p[1]))), a = g.M(g.at(v, 0)), b = g.M(g.at(v, g.up)), P2 = L => L.map(p => p.map(pxQ).join(" ")).join("L");
  let t = ""; for(let i = 1; i < g.up; i++){ const e = g.M(g.at(v, i)), f = g.M(g.at(v + 5 / g.S * (i % 5 ? 1 : 1.7), i)); if(g.up > 26 && i % 5) continue; t += `M${e.map(pxQ).join(" ")}L${f.map(pxQ).join(" ")}`; }
  return `<path d="M${P2(Q)}ZM${P2(k)}Z" fill="#fde68a" fill-opacity=".55" fill-rule="evenodd" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><path d="${t}" stroke="#b45309" stroke-width="1.4" fill="none"/><path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>`;
}
function sqInner(s){
  const z = s.z, g = sqG(z), done = isDone(s), mid = (g.ok[0] + g.ok[1]) / 2, at = done ? (sqOK(z, s.v) && s.moved ? clamp(s.v, g.ok[0], g.ok[1]) : z.P.length === 3 ? g.f : mid) : s.v; let h = sqBody(z, at);
  if(done){ const a = g.M(g.at(at, 0)), b = g.M(g.at(at, g.h)), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [g.s.d[0], g.s.d[1]], q = roQ(n, z.rot || 0), t = `${nLen(g.h)}\u00a0${z.un || "cm"}`, w = wLab(t, 19); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><rect x="${pxQ(c[0] - q[0] * (w / 2 + 16) - w / 2 - 6)}" y="${pxQ(c[1] + q[1] * (w / 2 + 16) - 14)}" width="${pxQ(w + 12)}" height="28" rx="8" fill="#fff" stroke="#15803d" stroke-width="1.6"/><text x="${pxQ(c[0] - q[0] * (w / 2 + 16))}" y="${pxQ(c[1] + q[1] * (w / 2 + 16) + 6.5)}" font-size="19" text-anchor="middle" fill="#15803d" class="mtx">${t}</text>`; }
  return h;
}
function sqSvg(s){
  const z = s.z, g = sqG(z), done = isDone(s), a = g.M(g.at(g.lo, 0)), b = g.M(g.at(g.hi + g.bL, 0)), p = g.M(g.s.p), q = g.M(g.s.q), L = v => v.map(pxQ).join(" ");
  return `<svg class="sqS" id="sqS" viewBox="0 0 ${g.W} ${pxQ(g.H)}" role="${done ? "img" : "slider"}"${done ? "" : ` tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${sqPc(s)}" aria-valuetext="${sqSay(s)}"`} aria-label="A ${z.P.length === 3 ? "triangle" : "parallelogram"} with one blue side, and a set square that slides along that side"><path d="M${L(a)}L${L(b)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/><polygon points="${z.P.map(c => g.M(c).map(pxQ).join(",")).join(" ")}" fill="#dcfce7" stroke="#14532d" stroke-width="2.6" stroke-linejoin="round"/><path d="M${L(p)}L${L(q)}" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/><g id="sqM">${sqInner(s)}</g></svg>`;
}
const sqPc = s => { const g = sqG(s.z); return Math.round((s.v - g.lo) / (g.hi - g.lo) * 100); }, sqSay = s => { const z = s.z, g = sqG(z); return z.P.length === 3 ? Math.abs(s.v - g.f) <= g.tol ? "The upright edge goes through the opposite corner" : `The upright edge is ${s.v < g.f ? "before" : "past"} the opposite corner` : sqOK(z, s.v) ? "The upright edge reaches the opposite side" : "The upright edge misses the opposite side"; };
const sqHTML = (it, s) => `<div class="plotQ sqQ${isDone(s) ? " done" : ""}" id="sqQ">${sqSvg(s)}${isDone(s) ? "" : `<div class="chB"><button type="button" class="chT" data-sq="-1" aria-label="Slide it one way">−</button><span>Slide the set square</span><button type="button" class="chT" data-sq="1" aria-label="Slide it the other way">+</button></div>`}</div>`;
function bindSq(it, s){
  if(isDone(s)) return; const box = $("sqQ"), svg = $("sqS"), MV_ = $("sqM"), z = s.z, g = sqG(z); let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = g.W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }, hit = p => { const x = g.inv(p); return x > s.v - 34 / g.S && x < s.v + g.bL + 22 / g.S; };
  const to = v => { v = r6(Math.round(clamp(v, g.lo, g.hi) * 20) / 20); if(v === s.v && s.moved) return; s.v = v; s.moved = true; MV_.innerHTML = sqInner(s); svg.setAttribute("aria-valuenow", sqPc(s)); svg.setAttribute("aria-valuetext", sqSay(s)); }, clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e), x = g.inv(p); D = { p, h:hit(p), d:s.v - x, mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(q){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) > 3) D.mv = true; if(D.mv) to(g.inv(p) + D.d); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv && !D.h){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < 10) to(g.inv(p)); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1, PageUp:6, PageDown:-6 }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to(s.v + k * g.step); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-sq]"); if(b){ to(s.v + g.step * b.dataset.sq); clr(); } });
}
function markSq(it, s){
  if(!s.moved) return { invalid:"Slide the set square along the blue side first." }; const z = s.z; if(sqOK(z, s.v)) return { ok:true, marks:[true] };
  return { ok:false, marks:[false], fix:`${z.P.length === 3 ? "There, the upright edge doesn’t go through the opposite corner." : "There, the upright edge doesn’t reach the opposite side."} ${s.why()}` };
}
