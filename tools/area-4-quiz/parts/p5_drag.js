/* =====================================================================
   A CORNER TO DRAG ON A GRID (bd dg). Each square is 1 cm by 1 cm.
     DGQ(o, { n, m, mk:v → corners, v0, lim:[[x0, x1], [y0, y1]], ax "x" "y" or "xy", chk:v → true, a message or { nudge }, sol, base, words, more:v → extra lines [[p, q, colour]] })
   v is where the ring is: it moves from one grid corner to the next.
   ===================================================================== */
const DGQ = (o, z) => BDQ(Object.assign({ sig:"dg" + JSON.stringify([z.n, z.m, z.v0, z.sol, z.ax]) }, o), { mode:"dg", z, v:z.v0.slice(), moved:false });
const dgC = 32, dgM = 14, dgP = (z, p) => [dgM + p[0] * dgC, dgM + (z.m - p[1]) * dgC];
function dgInner(s){
  const z = s.z, done = isDone(s), v = done && !s.last ? z.sol : s.v, P = z.mk(v), L = Q => Q.map(p => dgP(z, p).map(pxQ).join(",")).join(" "), c = dgP(z, v), good = done; let h = `<polygon points="${L(P)}" fill="${good ? "#bbf7d0" : "#ddd6fe"}" fill-opacity=".72" stroke="${good ? "#15803d" : "#6d28d9"}" stroke-width="3" stroke-linejoin="round"/>`;
  (z.more ? z.more(v) : []).forEach(q => { const a = dgP(z, q[0]), b = dgP(z, q[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="${q[2] || "#c2410c"}" stroke-width="2.6" stroke-dasharray="6 5" fill="none"/>`; });
  if(z.base){ const a = dgP(z, z.base[0]), b = dgP(z, z.base[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/>`; }
  return done ? h : h + `<g id="dgH"><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="15" fill="#fdf2f8" fill-opacity=".7" stroke="#db2777" stroke-width="4"/><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="4" fill="#db2777"/></g>`;
}
function dgSvg(s){
  const z = s.z, W = z.n * dgC + 2 * dgM, H = z.m * dgC + 2 * dgM; let d = ""; for(let i = 0; i <= z.n; i++) d += `M${dgM + i * dgC} ${dgM}V${H - dgM}`; for(let j = 0; j <= z.m; j++) d += `M${dgM} ${dgM + j * dgC}H${W - dgM}`;
  return `<svg class="dgS" id="dgS" viewBox="0 0 ${W} ${H}" style="--w:${W}" role="group" ${isDone(s) ? "" : 'tabindex="0" '}aria-label="${esc(z.words)}. Each square is 1 cm by 1 cm. ${isDone(s) ? "" : "Use the arrow keys to move the pink ring."}"><rect x="${dgM}" y="${dgM}" width="${W - 2 * dgM}" height="${H - 2 * dgM}" fill="#fff"/><path d="${d}" stroke="#cbd5e1" stroke-width="1.3" fill="none"/><g id="dgG">${dgInner(s)}</g></svg>`;
}
const DGA = { x:[["-1,0", "←", "Left"], ["1,0", "→", "Right"]], y:[["0,-1", "↓", "Down"], ["0,1", "↑", "Up"]] };
const dgHTML = (it, s) => { const z = s.z, A = (z.ax === "xy" ? DGA.x.concat(DGA.y) : DGA[z.ax]); return `<div class="plotQ dgQ${isDone(s) ? " done" : ""}" id="dgQ">${dgSvg(s)}${isDone(s) ? "" : `<div class="chB">${A.slice(0, A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}<span>Drag the ring</span>${A.slice(A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}</div>`}</div>`; };
function bindDg(it, s){
  if(isDone(s)) return; const box = $("dgQ"), svg = $("dgS"), GG = $("dgG"), z = s.z; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = (z.n * dgC + 2 * dgM) / r.width; return [((e.clientX - r.left) * k - dgM) / dgC, z.m - ((e.clientY - r.top) * k - dgM) / dgC]; }, hit = p => Math.hypot(p[0] - s.v[0], p[1] - s.v[1]) < 1.35, lim = v => [z.ax === "y" ? z.v0[0] : clamp(Math.round(v[0]), z.lim[0][0], z.lim[0][1]), z.ax === "x" ? z.v0[1] : clamp(Math.round(v[1]), z.lim[1][0], z.lim[1][1])];
  const to = v => { v = lim(v); if(v[0] === s.v[0] && v[1] === s.v[1]) return; s.v = v; s.moved = true; GG.innerHTML = dgInner(s); }, clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); D = { p, h:hit(p), d:[s.v[0] - p[0], s.v[1] - p[1]], mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(q){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); D.mv = true; to([p[0] + D.d[0], p[1] + D.d[1]]); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv && !D.h){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < .4) to(p); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:[1, 0], ArrowLeft:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-dg]"); if(b){ const k = b.dataset.dg.split(",").map(Number); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); } });
}
function markDg(it, s){
  if(!s.moved) return { invalid:"Drag the pink ring first." }; const c = s.z.chk(s.v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return c;
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}
