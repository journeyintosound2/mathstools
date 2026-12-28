/* =====================================================================
   A TIMES TABLE CHART TO MARK (bd chart). A square with an area of N lies
   on the chart with a corner at 0. Where will its other corner land? The
   ring slides along the diagonal, by dragging it, by a tap, with the
   buttons or the arrow keys. It is right between the two square numbers;
   tight: it also has to be within 0.3 of the root.
     CHQ(o, { N, tight })     RX("√{20}")     rtS_(n, m)  "√{n}" or "∛{n}"
     chSvg(s)                 the chart. s.paper: in black, for a worksheet
   ===================================================================== */
const { rtV, rtW, flR } = HLD, RX = s => HLD.HX(s), rtS_ = (n, m) => `${m === 3 ? "∛" : "√"}{${typeof n === "number" ? nS(n) : n}}`, RQ = (n, m) => RX(rtS_(n, m));
const CK = 40, CH0 = 30, CHE = 12, chN = N => N > 81 ? 12 : 10, CHQ = (o, z) => BDQ(o, Object.assign({ mode:"chart", n:chN(z.N), v:1, moved:false }, z));
const chP = v => CH0 + v * CK;
function chGrid(n, c){
  c = c || {}; const W = CH0 + n * CK, ln = c.ln || "#b6c1d1", T = (x, y, h, f, k, w) => `<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" fill="${k}" font-weight="${w}">${h}</text>`; let h = `<rect x="${CH0}" y="${CH0}" width="${n * CK}" height="${n * CK}" fill="#fff"/>`;
  for(let i = 1; i <= n; i++) h += `<rect x="${chP(i - 1)}" y="${chP(i - 1)}" width="${CK}" height="${CK}" fill="${c.dg || "#bbf7d0"}"/>`;
  for(let i = 0; i <= n; i++) h += `<path d="M${chP(i)} ${CH0}V${W}M${CH0} ${chP(i)}H${W}" stroke="${ln}" stroke-width="1.4" fill="none"/>`;
  if(!c.sq) h += `<path d="M${CH0} ${CH0}L${chP(n)} ${chP(n)}" stroke="#db2777" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".6"/>`;
  for(let r = 1; r <= n; r++) for(let k = 1; k <= n; k++) h += T(chP(k) - CK / 2, chP(r) - CK / 2 + 5.5, r * k, r * k > 99 ? 15 : 16.5, r === k ? c.sq || "#14532d" : c.nm || "#334155", r === k ? 800 : 700);
  for(let i = 1; i <= n; i++) h += T(chP(i), CH0 - 8, i, 17, c.hd || "#1d4ed8", 800) + T(CH0 - 14, chP(i) + 6, i, 17, c.hd || "#1d4ed8", 800);
  return h + T(CH0 - 14, CH0 - 8, 0, 17, c.hd || "#1d4ed8", 800);
}
const chBox = (v, c, f, d) => `<rect x="${CH0}" y="${CH0}" width="${f1n(v * CK)}" height="${f1n(v * CK)}" fill="${f}" stroke="${c}" stroke-width="3"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
const chHand = s => `<g id="chH" transform="translate(${f1n(chP(s.v))} ${f1n(chP(s.v))})"><circle r="19" fill="#fdf2f8" fill-opacity=".55" stroke="#db2777" stroke-width="4"/><circle r="4" fill="#db2777"/></g>`;
function chInner(s){
  const done = isDone(s), v = rtV(s.N, 2); if(done) return `${chBox(v, "#7c3aed", "rgba(139,92,246,.20)")}<circle cx="${f1n(chP(v))}" cy="${f1n(chP(v))}" r="7" fill="#7c3aed"/>${s.moved && s.last === false ? `<g transform="translate(${f1n(chP(s.v))} ${f1n(chP(s.v))})"><circle r="13" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="4 4"/></g>` : ""}`;
  return `${s.moved ? chBox(s.v, "#db2777", "rgba(219,39,119,.10)", "7 5") : ""}${chHand(s)}`;
}
const chSvg = s => `<svg class="chS" id="chS" viewBox="0 0 ${CH0 + s.n * CK + CHE} ${CH0 + s.n * CK + 9}" role="${isDone(s) ? "img" : "slider"}"${isDone(s) ? "" : ` tabindex="0" aria-valuemin="0" aria-valuemax="${s.n}" aria-valuenow="${s.v}" aria-valuetext="${chSay(s)}"`} aria-label="A times table chart to ${s.n}. The corner of the square slides along the diagonal, where the square numbers are">${chGrid(s.n)}<g id="chM">${chInner(s)}</g></svg>`;
const chSay = s => isInt(s.v) ? `The corner is at ${s.v}` : `The corner is between ${Math.floor(s.v)} and ${Math.ceil(s.v)}`;
const chHTML = (it, s) => `<div class="plotQ chQ${isDone(s) ? " done" : ""}" id="chQ">${chSvg(s)}${isDone(s) ? "" : `<div class="chB"><button type="button" class="chT" data-ch="-1" aria-label="A little smaller">−</button><span>Drag the ring</span><button type="button" class="chT" data-ch="1" aria-label="A little larger">+</button></div>`}</div>`;
function bindCh(it, s){
  if(isDone(s)) return; const box = $("chQ"), svg = $("chS"), M = $("chM"); let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = (CH0 + s.n * CK + CHE) / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }, on = p => (p[0] + p[1] - 2 * CH0) / 2 / CK, hit = p => Math.hypot(p[0] - chP(s.v), p[1] - chP(s.v)) < 46;
  const to = v => { v = r6(Math.round(clamp(v, .2, s.n - .05) * 20) / 20); if(v === s.v && s.moved) return; s.v = v; s.moved = true; M.innerHTML = chInner(s); svg.setAttribute("aria-valuenow", v); svg.setAttribute("aria-valuetext", chSay(s)); };
  /* a message is cleared when the drag is over: if the card moved during the drag, the ring would jump */
  const clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); D = { p, h:hit(p), d:s.v - on(p), mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) > 3) D.mv = true; if(D.mv) to(on(p) + D.d); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < 10 && p[0] > CH0 && p[1] > CH0) to(on(p)); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:.1, ArrowDown:.1, ArrowLeft:-.1, ArrowUp:-.1, PageDown:1, PageUp:-1 }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to(s.v + k); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if(b){ to(s.v + .1 * b.dataset.ch); clr(); } });
}
function markCh(it, s){
  if(!s.moved) return { invalid:"Drag the ring along the diagonal first." }; const n = flR(s.N, 2), v = rtV(s.N, 2), x = s.v, A = r6(x * x), a = isInt(x) ? `A ${x} by ${x} square has an area of ${A}` : `A square that ends there has an area of about ${Math.round(A)}`;
  if(x > n && x < n + 1){ if(!s.tight || Math.abs(x - v) <= .3) return { ok:true, marks:[true] }; return { ok:false, marks:[false], fix:`It is between ${n} and ${n + 1}. But ${isInt(x) ? "" : "a square that ends there has an area of about "}${Math.round(A)}, and that is too ${x < v ? "small" : "large"}. ${s.why()}` }; }
  return { ok:false, marks:[false], fix:`${a}, and that is too ${x < v ? "small" : "large"}. ${s.why()}` };
}
