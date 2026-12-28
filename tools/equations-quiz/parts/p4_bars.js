/* =====================================================================
   BAR MODELS on a card. Two rows of the same length: one amount, said in
   two ways. From What's the Equation? (its own rows, stories and reasons).
     barP(M, o)   a picture of two rows, to scale. o.cap [over, under]
     BARQ(o, Z)   build it: drag the boxes into the two rows, or click a
                  row and then the boxes. Any order in a row is right.
   ===================================================================== */
const BRC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], b:["#dbeafe", "#2563eb", "#1e3a8a"], c:["#e2e8f0", "#64748b", "#0f172a"], o:["#fff", "#94a3b8", "#64748b"], r:["#fee2e2", "#dc2626", "#991b1b"] };
const brT = t => { const s = plainT(String(t).replace(/\[\/?\w*\]/g, "")), it = /~/.test(s); return { s:s.replace(/~/g, ""), it }; };
/* the words on a piece: inside it when they fit, else over or under it */
function barP(M, o){
  o = o || {}; const W = o.w || 460, H = o.h || 42, cp = o.cap || ["", ""], len = r => M[r].reduce((a, p) => a + p.v, 0), L = Math.max(len("T"), len("B")), s = (W - 8) / L, fs = o.fs || 19, tw = (t, z) => chW(t, z || fs) + 5, fit = r => M[r].map(p => tw(brT(p.lab).s) <= p.v * s - 3), fT = fit("T"), fB = fit("B"), up = fT.some(z => !z) ? 21 : 0, dn = fB.some(z => !z) ? 21 : 0, c1 = cp[0] ? 20 : 0, c2 = cp[1] ? 21 : 0, yT = c1 + up + 3, yB = yT + H + 7, HH = yB + H + dn + c2 + 4; let h = "";
  const cap1 = (t, y) => t ? `<text x="4" y="${y}" font-size="14.5" font-weight="700" fill="#475569" style="font-family:Inter,system-ui,sans-serif">${esc(plainT(t))}</text>` : ""; h += cap1(cp[0], 14) + cap1(cp[1], HH - 6);
  [["T", yT, fT], ["B", yB, fB]].forEach(([r, y, F1]) => { let x = 4; M[r].forEach((p, i) => { const w = p.v * s, C = BRC[p.c] || BRC.b, l = brT(p.lab), z = l.it ? fs * 1.12 : fs; h += `<rect x="${f1n(x + 1)}" y="${y}" width="${f1n(Math.max(1, w - 2))}" height="${H}" rx="${Math.min(6, w * .2).toFixed(1)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="2"${p.c === "o" ? ' stroke-dasharray="6 4"' : ""}/>`; if(l.s) h += `<text x="${f1n(x + w / 2)}" y="${f1n(F1[i] ? y + H / 2 + z * .35 : r === "T" ? y - 6 : y + H + 17)}" font-size="${F1[i] ? z : Math.min(z, 17)}" font-weight="700" text-anchor="middle" fill="${C[2]}" font-family="Cambria Math, Cambria, serif"${l.it ? ' font-style="italic"' : ""}>${esc(l.s)}</text>`; x += w; }); });
  const say = r => M[r].map(p => brT(p.lab).s).filter(Boolean).join(", "); return `<svg class="pcPic fqP brP" viewBox="0 0 ${W} ${f1n(HH)}" role="img" aria-label="${esc(o.al || `A bar model. The top row: ${say("T")}. The bottom row: ${say("B")}. The rows are the same length.`)}">${h}</svg>`;
}
/* the rows of a story, as big as their numbers. seen: its captions as well */
const rowsZ = (Z, L) => WE.rowsL(L || Z.L, { u:Z.u }), barZ = (Z, o) => { const M = rowsZ(Z); return M ? barP(M, Object.assign({ cap:Z.caps }, o || {})) : ""; };
/* a small one to choose */
const barC = (M, Z) => ({ svg:barP(M, { w:430, h:34, fs:18, cap:null }).replace('class="pcPic fqP brP"', 'class="brP"'), name:plainT(["T", "B"].map(r => M[r].map(p => brT(p.lab).s).join(", ")).join(" over ")) });

/* ---------- build it ---------- */
function BARQ(o, Z, z){ const M = rowsZ(Z), len = M.len, tray = WE.trayOf(Z), x0 = len * (Z.v / len > .16 ? .11 : .2), it = BDQ(Object.assign({ sig:JSON.stringify([Z.k, Z.ctx, Z.n]) }, o), Object.assign({ mode:"bar", Z, M, tray, x0, len, T:[], B:[], at:"T", mk:null }, z || {})); return it; }
const brW = (s, p) => (p.t === "x" ? s.x0 : p.n) / (s.len * 1.02), brN = p => brT(p.lab).s;
/* a box: how long it is, and its words */
function brBox(s, p, r, i, lock){ const w = Math.max(.1, brW(s, p) * 100), t = brT(p.lab); return `<button type="button" class="brX c-${p.c}" data-br="${r}${i}" style="width:${w.toFixed(2)}%"${lock ? " disabled" : ""} aria-label="${esc(t.s)}${r === "Q" ? `. Put it in the ${s.at === "T" ? "top" : "bottom"} row` : `. Take it out of the ${r === "T" ? "top" : "bottom"} row`}"><span>${t.it ? `<i class="lv">${esc(t.s)}</i>` : esc(t.s)}</span></button>`; }
function brHTML(it, s){
  const done = isDone(s); if(done) return `<div class="plotQ brQ done">${barP(s.M, { cap:s.Z.caps, h:44 })}</div>`;
  const row = (r, c) => `<div class="brR${s.at === r ? " on" : ""}${s.mk === false ? " bad" : ""}" data-row="${r}"><button type="button" class="brC" data-at="${r}" aria-pressed="${s.at === r}">${c}</button><div class="brB">${s[r].map((p, i) => brBox(s, p, r, i)).join("") || `<span class="brE">Put the boxes here</span>`}</div></div>`;
  return `<div class="plotQ brQ" id="brQ">${row("T", "One way to say it")}${row("B", "The other way to say it")}<div class="brF"><span class="brL">The boxes</span><button type="button" class="plotX" id="brClr"${s.T.length || s.B.length ? "" : " disabled"}>Clear</button></div><div class="brY">${s.tray.map((p, i) => brBox(s, p, "Q", i)).join("")}</div><div class="typeHint">Drag a box into a row, or click a row and then the boxes. Click a box to take it out.</div></div>`;
}
function bindBr(it, s){
  const box = $("brQ"); if(!box) return; let D = null;
  const draw = f => { box.outerHTML = brHTML(it, s); bindBr(it, s); if(f){ const e = document.querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const put = (p, r) => { if(s[r].length >= 9) return false; s[r].push({ t:p.t, n:p.n, lab:p.lab, c:p.c }); s.at = r; s.mk = null; return true; };
  box.addEventListener("click", e => { if(D && D.gone) return; const a = e.target.closest("[data-at]"); if(a){ s.at = a.dataset.at; draw(`#brQ [data-at="${s.at}"]`); return; } if(e.target.closest("#brClr")){ s.T = []; s.B = []; s.at = "T"; s.mk = null; draw("#brQ .brY button"); return; } const b = e.target.closest("[data-br]"); if(!b){ const r = e.target.closest("[data-row]"); if(r && s.at !== r.dataset.row){ s.at = r.dataset.row; draw(); } return; } const r = b.dataset.br[0], i = +b.dataset.br.slice(1), kb = e.detail === 0; if(r === "Q") put(s.tray[i], s.at); else { s[r].splice(i, 1); s.mk = null; } draw(kb ? r === "Q" ? `#brQ .brY [data-br="Q${i}"]` : `#brQ [data-at="${r}"]` : null); });
  const rowAt = (x, y) => { for(const e of box.querySelectorAll("[data-row]")){ const q = e.getBoundingClientRect(); if(x > q.left - 20 && x < q.right + 20 && y > q.top - 4 && y < q.bottom + 4) return e.dataset.row; } return ""; };
  box.addEventListener("pointerdown", e => { const b = e.target.closest("[data-br]"); if(!b || e.button || D) return; const q = b.getBoundingClientRect(); D = { b, id:e.pointerId, x:e.clientX, y:e.clientY, q, mv:0, r:b.dataset.br[0], i:+b.dataset.br.slice(1) }; });
  const move = e => { if(!D || e.pointerId !== D.id) return; D.mv = Math.max(D.mv, Math.hypot(e.clientX - D.x, e.clientY - D.y)); if(D.mv < 7) return; if(!D.g){ try{ D.b.setPointerCapture(D.id); } catch(z){} const g = D.b.cloneNode(true); g.className += " brG"; g.removeAttribute("data-br"); g.style.width = D.q.width + "px"; g.style.height = D.q.height + "px"; document.body.appendChild(g); D.g = g; D.b.classList.add("gone"); } D.g.style.left = e.clientX - (D.x - D.q.left) + "px"; D.g.style.top = e.clientY - (D.y - D.q.top) + "px"; const r = rowAt(e.clientX, e.clientY); box.querySelectorAll("[data-row]").forEach(z => z.classList.toggle("over", z.dataset.row === r)); };
  const up = e => { const d = D; if(!d || e.pointerId !== d.id) return; if(!d.g){ D = null; return; } d.g.remove(); D = { gone:true }; setTimeout(() => { D = null; }, 0); const r = e.type === "pointercancel" ? d.r : rowAt(e.clientX, e.clientY); if(d.r === "Q"){ if(r && r !== "Q") put(s.tray[d.i], r); } else if(r !== d.r){ const p = s[d.r].splice(d.i, 1)[0]; s.mk = null; if(r) put(p, r); } draw(); };
  box.addEventListener("pointermove", move); box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  /* a finger on a box moves the box; anywhere else it scrolls the page */
  box.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && e.target.closest("[data-br]")) D && (D.touch = true); }, { passive:true }); box.addEventListener("touchmove", e => { if(D && !D.gone && e.cancelable) e.preventDefault(); }, { passive:false });
}
function markBr(it, s){
  if(!s.T.length && !s.B.length) return { invalid:"Put some boxes in the two rows first." }; const J = WE.judge(s.Z, { T:s.T, B:s.B }); if(J.ok) return { ok:true, marks:[true] }; if(!s.T.length || !s.B.length) return { invalid:J.msg };
  s.mk = false; return { ok:false, marks:[false], fix:`${J.msg} ${s.why()}` };
}
