/* =====================================================================
   AN ANSWER MADE ON THE NETWORK ITSELF (net): one board, five ways
     tap   click every vertex that fits, or as many as are asked for
     edge  click one edge
     walk  click from vertex to vertex along the edges, or press and drag
     drag  move the vertices; the crossings are counted as they go
     join  click two vertices to join them; click an edge to take it out
   Whatever is made is tested (chk), never compared with ours: any right
   answer is right. sol is one that works, for when it is skipped.
   ===================================================================== */
const NETQ = (o, z) => { const s = stepOf(o.cat, "net", Object.assign({ nm:LTR, H:236, why:o.why, hist:[], mk:null, say:"", picks:[], pickE:null, moved:[], selV:null, mv:false }, z, { N:cpNet(z.N), P:z.P.map(p => p.slice()) })); s.N0 = cpNet(z.N); s.P0 = z.P.map(p => p.slice()); s.W = { s:z.from == null ? null : z.from, e:[] }; const it = itemOf(o, s); it.sideBy = false; return it; };
const NW_ = { W:460 }, netO = s => ({ nm:s.nm, W:NW_.W, H:s.H, r:s.nm && s.nm.some(x => String(x).length > 2) ? 15 : 16, top:s.top || 2.4, u:13, gap:17 });
const nBox = s => { const g = netGeo(s.N, s.P, netO(s)), [a, b] = fitP([[0, 0], [1, 1]], { x:g.px, y:g.py, w:g.W - 2 * g.px, h:g.H - 2 * g.py }, netO(s).top); return { g, a, b }; };
const endOfW = s => { let v = s.W.s; s.W.e.forEach(i => { v = s.N.E[i][0] === v ? s.N.E[i][1] : s.N.E[i][0]; }); return v; }, wayV = (N, W) => { const V = W.s == null ? [] : [W.s]; W.e.forEach(i => { const v = V[V.length - 1]; V.push(N.E[i][0] === v ? N.E[i][1] : N.E[i][0]); }); return V; };
/* what is drawn: the edges with their places to click, then what is on them, then the vertices */
function netG(s){
  const done = isDone(s), ok = !!s.last, N = done && !ok && s.sol && s.sol.N ? s.sol.N : s.N, P = done && !ok && s.sol && s.sol.P ? s.sol.P : s.P, g = netGeo(N, P, netO(s)), W = done && !ok && s.sol && s.sol.W ? s.sol.W : s.W, walk = s.mode === "walk", use = {}; if(walk) W.e.forEach((e, i) => { (use[e] = use[e] || []).push(i + 1); });
  const X = s.mode === "drag" && UT ? UT.xL(N, P) : [], hotE = new Set(X.flatMap(x => [x[0], x[1]])), baseN = s.base == null ? 1e9 : s.base; let h = "";
  const picks = done && !ok ? s.ans || [] : s.picks, eOk = done ? ok ? [s.pickE] : [s.okE && s.okE[0]] : [];
  N.E.forEach((e, i) => { const c = walk && use[i] ? done ? NCOL.ok : NCOL.hot : s.mode === "edge" && (done ? eOk.includes(i) : s.pickE === i) ? done ? NCOL.ok : s.mk ? NCOL.bad : NCOL.pick : s.mode === "drag" ? hotE.has(i) ? NCOL.hot : done || !X.length && s.moved.length ? NCOL.ok : NCOL.e : s.mode === "join" && i >= baseN || s.mode === "join" && s.base == null ? done ? NCOL.ok : NCOL.pick : NCOL.e, w = walk && use[i] || s.mode === "edge" && (done ? eOk.includes(i) : s.pickE === i) ? 5.2 : 3;
    h += `<path class="neL" data-l="${i}"${s.mode === "edge" && !done ? ` tabindex="0" role="button" aria-pressed="${s.pickE === i}" aria-label="Edge ${esc(plainT(eH(e, s.nm || LTR)))}"` : ""} d="${pthS(g.L[i])}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; });
  let k = ""; if(walk) Object.keys(use).forEach(i => { const L = g.L[i], n = use[i].length; use[i].forEach((m, j) => { k += numS(L[Math.round((n === 1 ? .5 : .32 + .36 * j / (n - 1)) * (L.length - 1))], m, done ? NCOL.ok : NCOL.hot); }); });
  const at = walk && W.s != null && !done ? endOfW(s) : null, vs1 = upTo(N.n).map(v => { const on = s.mode === "tap" && picks.includes(v), m = s.mk && !done ? s.mk[v] : null, z = on ? done ? { s:NCOL.ok, f:"#dcfce7", w:3.4 } : m === false ? { s:NCOL.bad, f:"#fee2e2", w:3.4 } : { s:NCOL.pick, f:"#ede9fe", w:3.4 } : at === v || s.selV === v ? { s:NCOL.pick, f:"#ede9fe", w:3.6 } : walk && W.s === v && !done ? { s:NCOL.hot, f:"#ffedd5" } : s.lit && s.lit.includes(v) ? { s:NCOL.hot, f:"#ffedd5" } : {};
    return vtxS(g, v, z, done ? "" : s.mode === "edge" ? "" : ` class="nv" data-v="${v}" tabindex="0" role="button" aria-label="${esc(vSay(s, v, on, at))}"`); }).join("");
  return `<g id="netE">${h}</g><g id="netX">${netXs(s, g, X)}</g>${k}<g id="netV">${vs1}</g><path id="netB" fill="none" stroke="${NCOL.pick}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`;
}
/* where the edges cross, while there are some */
const netXs = (s, g, X) => X.map(([i, j]) => { const e = s.N.E[i], f = s.N.E[j], A = g.Q[e[0]], B = g.Q[e[1]], C = g.Q[f[0]], D = g.Q[f[1]], d = (B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0]), t = ((C[0] - A[0]) * (D[1] - C[1]) - (C[1] - A[1]) * (D[0] - C[0])) / d; return `<circle cx="${f1n(A[0] + t * (B[0] - A[0]))}" cy="${f1n(A[1] + t * (B[1] - A[1]))}" r="6" fill="#fff" stroke="${NCOL.hot}" stroke-width="2.6"/>`; }).join("");
const vSay = (s, v, on, at) => `${s.nm ? s.nm[v] : `Vertex ${v + 1}`}${on ? ", chosen" : at === v ? ", you are here" : s.selV === v ? ", chosen, now choose the other end" : ""}`;
function netMsg(s){
  if(s.say) return `<b class="nSay">${s.say}</b>`; const nm = s.nm || LTR;
  if(s.mode === "tap"){ const k = s.picks.length; return s.max ? k < s.max ? `Click ${s.max === 1 ? "one vertex" : `${wordN(s.max)} vertices`}.` : "Click another one to change it." : k ? `${wN1(k, "vertex", "vertices")} chosen: ${vLst(s.picks.slice().sort((a, b) => a - b), nm)}.`.replace(/^./, c => c.toUpperCase()) : "Click every one that fits. Click it again to take it off."; }
  if(s.mode === "edge") return s.pickE == null ? "Click one edge." : `${eH(s.N.E[s.pickE], nm)}. Click another one to change it.`;
  if(s.mode === "walk"){ const m = s.W.e.length; return s.W.s == null ? "Click where to start." : `<span class="nb">${seqN(wayV(s.N, s.W), nm)}</span>${s.count && m ? `. ${cap(wordN(m))} of the ${s.N.E.length} edges` : ""}${m ? "." : ". Now click where to go."}`; }
  if(s.mode === "drag"){ const c = crossN(s.N, s.P), z = c || !UT ? null : UT.onL(s.N, s.P, .035)[0]; return c ? `<b>${c}</b> ${c === 1 ? "crossing" : "crossings"}. ${s.one ? s.moved.length ? "Only one vertex may move. Undo to try another one." : "Drag one vertex." : "Drag the vertices."}` : z ? `${nm[z[0]]} is sitting on an edge. Give it some room.` : s.moved.length ? "Nothing crosses now." : "Drag the vertices."; }
  const e = s.N.E.length - (s.base || 0); if(s.mv) return "Drag the vertices to move them."; return s.selV != null ? `${nm[s.selV]} to which one?` : s.live ? s.live(s.N, s.P) : s.maxNew === 1 ? e ? `${eH(s.N.E[s.N.E.length - 1], nm)}. Click two others to change it.` : "Click the two vertices to join." : e ? `${edgW(e)} so far. Click an edge to take it out.` : "Click two vertices to join them.";
}
const netCan = s => s.mode === "tap" ? s.picks.length : s.mode === "edge" ? s.pickE != null : s.hist.length;
const netHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ netQ m-${s.mode}${done ? " done" : ""}"><svg class="pcPic netS" id="netS" viewBox="0 0 ${NW_.W} ${s.H}" role="group" aria-label="${esc(`${netAria(s.N, s.nm)}. ${{ tap:"Click the vertices.", edge:"Click an edge.", walk:"Click from vertex to vertex.", drag:"Drag the vertices, or use the arrow keys.", join:"Click two vertices to join them." }[s.mode]}`)}"><g id="netG">${netG(s)}</g>${done ? "" : `<rect id="netHit" width="${NW_.W}" height="${s.H}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF netF"><span id="netM" aria-live="polite">${netMsg(s)}</span><span class="nBt">${s.canMove ? `<button type="button" class="plotX${s.mv ? " on" : ""}" id="netMv" aria-pressed="${s.mv}">Move vertices</button>` : ""}${["tap", "edge"].includes(s.mode) ? "" : `<button type="button" class="plotX" id="netU"${netCan(s) ? "" : " disabled"}>Undo</button>`}<button type="button" class="plotX" id="netC"${netCan(s) ? "" : " disabled"}>Clear</button></span></div>`}</div>`; };

function bindNet(s){
  const svg = $("netS"), G1 = $("netG"); let D = null;
  const paintN = keep => { G1.innerHTML = netG(s); $("netM").innerHTML = netMsg(s); const c = !netCan(s); if($("netU")) $("netU").disabled = c; $("netC").disabled = c; if($("netMv")){ $("netMv").classList.toggle("on", s.mv); $("netMv").setAttribute("aria-pressed", s.mv); } if(keep != null){ const e = G1.querySelector(`[data-v="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / NW_.W, r.height / s.H); return [(e.clientX - r.left - (r.width - NW_.W * z) / 2) / z, (e.clientY - r.top - (r.height - s.H * z) / 2) / z]; };
  const hitV = (p, rr) => { const g = netGeo(s.N, s.P, netO(s)); let b = null; g.Q.forEach((q, v) => { const w = g.long ? String(s.nm[v]).length * g.f * .3 + 12 : 0, d = g.long ? Math.max(Math.abs(p[0] - q[0]) - w, 0) + Math.max(Math.abs(p[1] - q[1]) - 13, 0) : Math.hypot(p[0] - q[0], p[1] - q[1]); if(d <= (g.long ? 9 : rr || 27) && (!b || d < b[1])) b = [v, d]; }); return b ? b[0] : null; };
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const hitE = p => { const g = netGeo(s.N, s.P, netO(s)); let b = null; g.L.forEach((L, i) => { let d = 1e9; for(let k = 1; k < L.length; k++) d = Math.min(d, segD(p, L[k - 1], L[k])); if(d < 15 && (!b || d < b[1])) b = [i, d]; }); return b ? b[0] : null; };
  const snap = () => { s.hist.push(JSON.stringify([s.N, s.P, s.W, s.moved])); if(s.hist.length > 80) s.hist.shift(); s.mk = null; s.say = ""; };
  const nm = s.nm || LTR;
  /* along edge i from where the walker is */
  const goE = i => { snap(); s.W.e.push(i); }, goV = (v, quiet, again) => { if(s.W.s == null){ snap(); s.W.s = v; return true; } const u = endOfW(s); if(u === v && !inc(s.N, u).some(z => z[1] === u)){ if(!s.W.e.length && s.from == null){ snap(); s.W.s = null; } return false; } const L = inc(s.N, u).filter(z => z[1] === v).map(z => z[0]); if(!L.length){ if(!s.W.e.length && s.from == null && !quiet){ snap(); s.W.s = v; return true; } if(!quiet) s.say = `There is no edge from ${nm[u]} to ${nm[v]}.`; return false; } const f = L.filter(i => !s.W.e.includes(i)); if(!f.length && quiet && !again) return false; goE(f.length ? f[0] : L[0]); return true; };
  function tapV(v){
    s.say = ""; if(s.mode === "tap"){ s.mk = null; const i = s.picks.indexOf(v); if(i >= 0) s.picks.splice(i, 1); else { if(s.max && s.picks.length >= s.max) s.picks.shift(); s.picks.push(v); } }
    else if(s.mode === "walk") goV(v); else if(s.mode === "join"){ if(s.mv) return; if(s.selV == null) s.selV = v; else if(s.selV === v) s.selV = null; else { const a = s.selV; s.selV = null; join(a, v); } }
  }
  function join(a, b){ const k = s.N.E.findIndex(e => e[0] === Math.min(a, b) && e[1] === Math.max(a, b)); if(k >= 0){ if(s.base != null && k < s.base){ s.say = `${nm[a]} and ${nm[b]} are joined already.`; return; } s.say = `${nm[a]} and ${nm[b]} are joined already. Click the edge to take it out.`; return; } snap(); if(s.maxNew && s.N.E.length - (s.base || 0) >= s.maxNew) s.N.E.pop(); if(s.N.E.length >= 20) return; s.N.E.push([Math.min(a, b), Math.max(a, b)]); }
  function tapE(i){ s.say = ""; if(s.mode === "edge"){ s.mk = null; s.pickE = s.pickE === i ? null : i; } else if(s.mode === "join"){ if(s.selV != null){ s.selV = null; return; } if(s.base != null && i < s.base){ s.say = "That edge has to stay."; return; } snap(); s.N.E.splice(i, 1); } else if(s.mode === "walk"){ if(s.W.s == null) return; const u = endOfW(s); if(s.N.E[i][0] === u || s.N.E[i][1] === u) goE(i); else s.say = `You are at ${nm[u]}. That edge doesn’t start there.`; } }
  const moves = () => s.mode === "drag" || s.mode === "join" && s.mv;
  /* a finger is always on the clear sheet over the picture (netHit), which is never drawn again, so a drag can’t be cut short */
  function slide(v, p){ const { a, b } = nBox(s); s.P[v] = [clamp((p[0] - a[0]) / (b[0] - a[0]), 0, 1), clamp((p[1] - a[1]) / (b[1] - a[1]), 0, 1)].map(r6); follow(v); }
  function follow(v){ const g = netGeo(s.N, s.P, netO(s)), X = s.mode === "drag" && UT ? UT.xL(s.N, s.P) : [], H = new Set(X.flatMap(x => [x[0], x[1]])); G1.querySelector(`[data-v="${v}"]`).setAttribute("transform", `translate(${f1n(g.Q[v][0])} ${f1n(g.Q[v][1])})`); G1.querySelectorAll("[data-l]").forEach(e => { const i = +e.dataset.l; e.setAttribute("d", pthS(g.L[i])); if(s.mode === "drag") e.setAttribute("stroke", H.has(i) ? NCOL.hot : X.length ? NCOL.e : NCOL.ok); }); $("netX").innerHTML = netXs(s, g, X); $("netM").innerHTML = netMsg(s); }
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), v = hitV(p); D = { v, p, from:p, on:false };
    if(v == null){ return; } if(moves()){ if(s.one && s.moved.length && !s.moved.includes(v)){ s.say = `Only one vertex may move, and you have moved ${nm[s.moved[0]]}. Undo to try another one.`; paintN(); D = null; e.preventDefault(); return; } const g = netGeo(s.N, s.P, netO(s)); D.off = [g.Q[v][0] - p[0], g.Q[v][1] - p[1]]; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); }
    else if(["walk", "join"].includes(s.mode)){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} }
  });
  svg.addEventListener("pointermove", e => {
    if(!D && e.pointerType === "mouse"){ const p = at(e), v = s.mode === "edge" ? null : hitV(p); svg.style.cursor = v != null ? moves() ? "grab" : "pointer" : ["edge", "walk", "join"].includes(s.mode) && !s.mv && hitE(p) != null ? "pointer" : ""; }
    if(!D || D.v == null) return; const p = at(e); if(!D.on && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 7) return;
    if(moves()){ if(!D.on){ D.on = true; snap(); if(!s.moved.includes(D.v)) s.moved.push(D.v); } slide(D.v, [p[0] + D.off[0], p[1] + D.off[1]]); return; }
    if(s.mode === "walk"){ if(!D.on){ D.on = true; if(s.W.s == null){ snap(); s.W.s = D.v; } else if(!s.W.e.length && s.from == null && s.W.s !== D.v){ snap(); s.W.s = D.v; } paintN(); } const v = hitV(p, 20); if(v != null && v !== endOfW(s) && goV(v, true, !D.k)){ D.k = 1; paintN(); } return; }
    if(s.mode === "join"){ D.on = true; const g = netGeo(s.N, s.P, netO(s)); D.p = p; $("netB").setAttribute("d", `M${f1n(g.Q[D.v][0])} ${f1n(g.Q[D.v][1])}L${f1n(p[0])} ${f1n(p[1])}`); }
  });
  const up = e => {
    const d = D; D = null; svg.classList.remove("drag"); if(!d) return; const p = e.type === "pointercancel" ? null : at(e);
    if(d.on){ if(s.mode === "join" && !s.mv){ const v = p && hitV(p); s.selV = null; if(v != null && v !== d.v) join(d.v, v); } paintN(); return; } if(!p) return;
    if(d.v != null){ if(moves()) return; tapV(d.v); paintN(); return; } if(Math.hypot(p[0] - d.from[0], p[1] - d.from[1]) > 9) return; const i = ["edge", "walk", "join"].includes(s.mode) && !s.mv ? hitE(p) : null; if(i != null) tapE(i); else if(s.selV != null) s.selV = null; else return; paintN();
  };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on a vertex works the network; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && s.mode !== "tap" && s.mode !== "edge" && hitV(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => {
    const y = e.target.closest && e.target.closest("[data-l][tabindex]"); if(y && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); const i = y.dataset.l; tapE(+i); paintN(); const f = G1.querySelector(`[data-l="${i}"]`); if(f) f.focus({ preventScroll:true }); return; }
    const z = e.target.closest && e.target.closest("[data-v]"); if(!z) return; const v = +z.dataset.v, k = { ArrowLeft:[-.05, 0], ArrowRight:[.05, 0], ArrowUp:[0, -.07], ArrowDown:[0, .07] }[e.key];
    if(k && moves()){ e.preventDefault(); if(s.one && s.moved.length && !s.moved.includes(v)){ s.say = `Only one vertex may move, and you have moved ${nm[s.moved[0]]}. Undo to try another one.`; paintN(v); return; } snap(); if(!s.moved.includes(v)) s.moved.push(v); s.P[v] = [clamp(s.P[v][0] + k[0], 0, 1), clamp(s.P[v][1] + k[1], 0, 1)].map(r6); paintN(v); }
    else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); if(!moves()){ tapV(v); paintN(v); } }
  });
  if($("netU")) $("netU").addEventListener("click", () => { const h = s.hist.pop(); if(h) [s.N, s.P, s.W, s.moved] = JSON.parse(h); s.selV = null; s.mk = null; s.say = ""; paintN(); });
  $("netC").addEventListener("click", () => { if(["tap", "edge"].includes(s.mode)){ s.picks = []; s.pickE = null; } else { snap(); s.N = cpNet(s.N0); s.P = s.P0.map(p => p.slice()); s.W = { s:s.from == null ? null : s.from, e:[] }; s.moved = []; if(s.mode === "drag" || s.one) s.hist = []; } s.selV = null; s.mk = null; s.say = ""; paintN(); });
  if($("netMv")) $("netMv").addEventListener("click", () => { s.mv = !s.mv; s.selV = null; s.say = ""; paintN(); });
}
function markNet(it, s){
  const nm = s.nm || LTR, bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "tap"){
    if(!s.picks.length) return { invalid:`Click ${s.max === 1 ? "a vertex" : "the vertices"} first.` }; if(s.max && s.picks.length < s.max) return { invalid:`Click ${wN1(s.max - s.picks.length, "more vertex", "more vertices")}.` };
    if(s.chk){ const c = s.chk(s.picks); return c === true ? { ok:true } : bad(c); }
    const ans = s.ans, wr = s.picks.filter(v => !ans.includes(v)), ms = ans.filter(v => !s.picks.includes(v)); s.mk = Object.fromEntries(s.picks.map(v => [v, ans.includes(v)])); if(!wr.length && !ms.length) return { ok:true };
    return bad(wr.length ? s.whyV ? s.whyV(wr[0]) : `${nm[wr[0]]} doesn’t fit.` : s.miss || `${ms.length === 1 ? "One is" : `${cap(wordN(ms.length))} are`} missing.`);
  }
  if(s.mode === "edge"){ if(s.pickE == null) return { invalid:"Click an edge first." }; if(s.okE.includes(s.pickE)) return { ok:true }; s.mk = {}; return bad(s.whyE ? s.whyE(s.pickE) : ""); }
  if(s.mode === "walk"){ if(!s.W.e.length) return { invalid:s.W.s == null ? "Click where to start, then where to go." : "Click where to go next." }; const c = s.chk(s.W, EB.nameW(s.N, s.W)); return c === true ? { ok:true } : c && c.invalid ? { invalid:c.invalid } : c && c.nudge ? { nudge:c.nudge } : bad(c); }
  if(s.mode === "drag"){ if(!s.moved.length) return { invalid:s.one ? "Drag one vertex first." : "Drag the vertices first." }; const c = crossN(s.N, s.P); if(c) return s.one ? bad(`There ${c === 1 ? "is still 1 crossing" : `are still ${c} crossings`}.`) : { invalid:`There ${c === 1 ? "is still 1 crossing" : `are still ${c} crossings`}. Keep going. Next shows one way.` }; const z = UT.onL(s.N, s.P, .035)[0]; if(z) return { invalid:`${nm[z[0]]} is sitting on an edge. Move it a little.` }; return { ok:true }; }
  if(s.N.E.length === (s.base || 0)) return { invalid:"Join some vertices first." }; const c = s.chk(s.N, s.P); return c === true ? { ok:true } : c && c.invalid ? { invalid:c.invalid } : c && c.nudge ? { nudge:c.nudge } : bad(c);
}
