/* =====================================================================
   AN ANSWER THAT IS MADE
     bd line   put integers on a number line
     bd pick   choose every integer that fits, from a row of them
     bd ord    click cards in order, the least first
     row       write a number sentence or a row: typed, or with the keys
     brk       put brackets in, from one number to another
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:520 }, z))), s = it.steps[0]; if(s.mode === "line") s.at = s.X.map(() => null); if(s.mode === "ord") s.seq = []; if(s.mode === "pick") s.on = []; s.sel1 = null; it.calc = false; it.sig = o.sig || (s.X ? s.X.map(x => x.v).join() : s.L ? s.L.map(x => x.v + plainM(x.h)).join() : [s.a, s.b].join()); return it; };
const lineB = s => { const y = 148, H = 192, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 28] }; };
/* where the labels stand: on the line above their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:28, w:chW(z.t || vs(z.v), 21) + 22 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => absI(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 58 : 104; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"], ["#9d174d", "#fdf2f8"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last, g = lineB(s), at = done && !ok ? s.X.map(z => z.v) : s.at, P = lineSpots(s, at); let h = lineGI({ a:s.a, b:s.b, st:s.st, nb:s.nb, lab:s.lab }, s.W, g.y).s;
  const cOf = i => done ? [COLI.ok, "#f0fdf4"] : s.mk && s.mk[i] === false ? [COLI.bad, "#fef2f2"] : PCOL[i % 5];
  P.forEach(p => { if(p.on){ const c = cOf(p.i); h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; } });
  P.forEach(p => { const z = s.X[p.i], c = cOf(p.i), t = z.t || vs(z.v); h += `<g class="bdH" data-h="${p.i}" tabindex="0" role="slider" aria-label="${esc(t)}${at[p.i] == null ? "" : `, at ${vs(at[p.i])}`}" aria-valuenow="${at[p.i] == null ? s.a : at[p.i]}" aria-valuemin="${s.a}" aria-valuemax="${s.b}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${s.sel1 === p.i ? 3.4 : 2.2}"/>${txG(0, 7.5, t, 21, c[0])}</g>`; });
  return h;
}
const bdMsg = s => { if(s.say) return `<span class="nSay">${s.say}</span>`; const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; };
/* cards in order: the ones not used yet, then the row they make */
const cdH = z => z.h || IN(z.v);
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainT(cdH(s.L[i])))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${cdH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${cdH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">&lt;</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? "least" : k === s.L.length - 1 ? "greatest" : ""}</span>`)).join("")}</div>`;
}
/* every integer that fits: a row of numbers to click */
function pickHTML(s){ const done = isDone(s), ok = !!s.last, on = done && !ok ? s.sol : s.on; return `<div class="pkR" role="group" aria-label="Integers from ${vs(s.a)} to ${vs(s.b)}">${upTo(s.b - s.a + 1).map(i => { const v = s.a + i, z = on.includes(v), c = done ? z ? " right" : "" : z ? s.mk && s.mk[v] === false ? " on wrong" : " on" : ""; return `<button type="button" class="pkB${v === 0 ? " zr" : ""}${c}" data-pk="${v}" aria-pressed="${z}"${done ? " disabled" : ""}>${vs(v)}</button>`; }).join("")}</div>`; }
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`; if(s.mode === "pick") return `<div class="plotQ pkQ${done ? " done" : ""}" id="pkQ">${pickHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-line${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(lineB(s).H)}" role="group" aria-label="A number line. Drag each number onto it, or use the arrow keys."><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(lineB(s).H)}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  if(s.mode === "pick"){ const box = $("pkQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-pk]"); if(!b) return; const v = +b.dataset.pk, k = s.on.indexOf(v); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(v); box.innerHTML = pickHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-pk="${v}"]`); if(f) f.focus({ preventScroll:true }); } });
    box.addEventListener("keydown", e => { const b = e.target.closest("button[data-pk]"), d = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if(!b || !d) return; e.preventDefault(); e.stopPropagation(); const f = box.querySelector(`[data-pk="${+b.dataset.pk + d}"]`); if(f) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = lineB(s).H; let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { const dx = Math.max(absI(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(absI(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = pillAt(p); if(h == null){ if(s.sel1 != null && absI(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = ""; const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag");
  });
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = pillAt(p) != null ? "grab" : ""; return; }
    if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && pillAt(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:1, ArrowDown:-1 }[e.key], h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); e.stopPropagation(); s.mk = null; s.say = ""; const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? 0 : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); });
  $("bdC").addEventListener("click", () => { s.at = s.X.map(() => null); s.sel1 = null; s.mk = null; s.say = ""; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 ? "Drag it onto the line first." : "Put every number on the line first." };
    const mk = s.X.map((z, i) => absI(s.at[i] - z.v) <= (s.tol || 0) + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; return bad(s.whyX && s.whyX(w, s.at[w]) || `${s.X[w].t ? cap(s.X[w].t) : IN(s.X[w].v)} is further to the ${s.at[w] < s.X[w].v ? "right" : "left"}.`); }
  if(s.mode === "pick"){ if(!s.on.length) return { invalid:"Click every integer that fits first." }; const F0 = s.sol, ex = s.on.filter(v => !F0.includes(v)), ms = F0.filter(v => !s.on.includes(v)); if(!ex.length && !ms.length) return { ok:true };
    s.mk = {}; ex.forEach(v => { s.mk[v] = false; }); return bad(ex.length ? s.whyP(ex.slice().sort((a, b) => absI(a) - absI(b))[0]) : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  if(s.seq.length < s.L.length) return { invalid:"Click every card, the least first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v); if(k < 0) return { ok:true };
  if(sq.every((z, i) => !i || sq[i - 1].v >= z.v)) return { nudge:"That is from the greatest to the least. Turn it round: the least goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${cdH(sq[k - 1])} isn’t less than ${cdH(sq[k])}.`);
}

/* =====================================================================
   A ROW THAT IS WRITTEN. chk(E, values) → true, a message, or { nudge }.
   keys: the numbers on the keypad (null: the ten digits); ops, br: which
   signs, and whether there are brackets. sol: a row that is right.
   ===================================================================== */
const ROWQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "row", Object.assign({ why:o.why, vals:[""], ops:["+", "-", "*", "/"], br:true, lab:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.sol); return it; };
function rowHTML(it, s){
  const lock = isDone(s), m = s.marks ? s.marks[0] ? " right" : " wrong" : "", k = (v, t, c) => `<button type="button" class="wkB${c ? " " + c : ""}" data-wk="${v}"${v === "del" ? ' aria-label="delete"' : ""}>${t}</button>`;
  return `<div class="rowQ">${s.lab ? `<div class="rwL">${s.lab}</div>` : ""}<div class="eqLine"><input class="cell ans rowI${m}" id="rowI" data-v="0" inputmode="none" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${lock ? " readonly" : ""} aria-label="Your row">${s.tail ? `<span class="unitS">${s.tail}</span>` : ""}</div>${lock ? s.last ? "" : `<div class="rwS">One that works: ${RH(s.sol)}</div>` : `<div class="wkP${s.keys ? "" : " dg"}">${(s.keys ? s.keys.map(v => k("n" + v, vs(v), "n")) : [7, 8, 9, 4, 5, 6, 1, 2, 3, 0].map(v => k("d" + v, v, "n"))).join("")}${s.br ? k("(", "(", "p") + k(")", ")", "p") : ""}${s.ops.map(o => k(o, BK[o], "o")).join("")}${k("del", "⌫")}</div>`}</div>`;
}
function bindRow(s){
  const i = $("rowI"), P = document.querySelector("#qCard .wkP"); if(!P) return; let pos = i.value.length; i.addEventListener("focusout", () => { pos = i.selectionStart; });
  P.addEventListener("pointerdown", e => { if(document.activeElement === i) pos = i.selectionStart; }); 
  P.addEventListener("click", e => {
    const b = e.target.closest("[data-wk]"); if(!b) return; const v = b.dataset.wk; let t = i.value, a = Math.min(document.activeElement === i ? i.selectionStart : pos, t.length), z = document.activeElement === i && i.selectionEnd > a ? i.selectionEnd : a;
    if(v === "del"){ if(a === z){ const c0 = t.slice(0, a), m = c0.match(/(^|[-+*\/\u2212×÷x(]\s*)-\d+$/), c = s.keys && m ? c0.slice(0, m.index + m[1].length) : s.keys ? c0.replace(/( [-+\u2212×÷] |\([-\u2212]\d+\)|\u2212?\d+|.)$/, "") : c0.replace(/( [-+\u2212×÷] |.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { const L = t.slice(0, a), n = v[0] === "n" && v.length > 1; let h = n ? vs(+v.slice(1)) : v[0] === "d" ? v.slice(1) : v === "(" || v === ")" ? v : v === "-" && (!L.trim() || /[-+\u2212×÷(]\s*$/.test(L)) ? MINUS : ` ${BK[v]} `; if(n && +v.slice(1) < 0 && /[-+\u2212×÷]\s*$/.test(L)) h = `(${h})`; if(h[0] === " " && !L.trim()) h = h.trimStart(); t = L + h + t.slice(z); a += h.length; }
    i.value = t; s.vals[0] = t; pos = a; i.classList.remove("right", "wrong"); i.focus({ preventScroll:true }); i.setSelectionRange(a, a);
  });
}
function markRow(it, s){
  const raw = String(s.vals[0] || "").replace(/=.*$/, "").replace(/\$/g, ""); if(empty(raw)) return { invalid:"Write it first." }; const E0 = bkRead(raw); if(E0.err) return { invalid:E0.err };
  const c = s.chk(E0, bkV(E0)); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge }; return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   BRACKETS TO PUT IN: click the first number, then the last one. chk(B,
   the row with them, what it makes) → true or a message. mx pairs
   ===================================================================== */
const BRKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "brk", Object.assign({ why:o.why, B:[], mx:1, selN:null, say:"" }, z))); it.calc = false; it.sig = o.sig || bkT(z.E) + "|" + z.sol.join(";"); return it; };
function brkIn(s){
  const done = isDone(s), ok = !!s.last, B = done && !ok ? s.sol : s.B, E0 = bkOn(s.E, B), T = bkTok(E0), bad = !done && s.marks && !s.marks[0];
  const row = `<div class="bkQ${done ? " right" : bad ? " wrong" : ""}"><span class="bkG">${T.map(z => z.k === "n" ? `<button type="button" class="bkN${s.selN === z.i ? " on" : ""}" data-bn="${z.i}"${done ? " disabled" : ""} aria-pressed="${s.selN === z.i}">${z.t}</button>` : z.k === "o" ? `</span><span class="bkG"><i>${z.t}</i>` : `<b class="gb">${z.t}</b>`).join("")}</span></div>`;
  if(done) return row; const p = (b, i) => `<button type="button" class="plotX" data-br="${i}">✕ ${s.B.length > 1 ? `the pair round ${bkH(EX(s.E.N.slice(b[0], b[1] + 1), s.E.O.slice(b[0], b[1])))}` : "take the brackets off"}</button>`;
  return row + `<div class="plotF bkF"><span aria-live="polite">${s.say ? `<span class="nSay">${s.say}</span>` : s.selN == null ? s.B.length && s.B.length >= s.mx ? "Click two numbers to move them." : "Click the first number in the brackets." : "Now click the last number in the brackets."}</span><span class="bkX">${s.B.map(p).join("")}</span></div>`;
}
const brkHTML = (it, s) => `<div class="plotQ brkQ${isDone(s) ? " done" : ""}" id="brkQ">${brkIn(s)}</div>`;
function bindBrk(s){
  const box = $("brkQ"), draw = f => { box.innerHTML = brkIn(s); if(f != null){ const e = box.querySelector(`[data-bn="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-br]"), b = e.target.closest("[data-bn]"); if(!r && !b) return; s.marks = null; s.say = ""; if(r){ s.B.splice(+r.dataset.br, 1); draw(); return; }
    const i = +b.dataset.bn, n = s.E.N.length; if(s.selN == null) s.selN = i; else if(s.selN === i) s.selN = null; else {
      const p = [Math.min(i, s.selN), Math.max(i, s.selN)], k = s.B.findIndex(q => q[0] === p[0] && q[1] === p[1]); s.selN = null;
      if(k >= 0) s.B.splice(k, 1); else if(p[0] === 0 && p[1] === n - 1) s.say = "Brackets round everything don’t change anything."; else if(s.mx === 1) s.B = [p]; else if(s.B.some(q => bkX(q, p))) s.say = "Two pairs can’t cross. Take one off first."; else if(s.B.length >= s.mx) s.say = "That is enough brackets. Take a pair off first."; else s.B.push(p); }
    draw(e.detail === 0 ? i : null);
  });
}
function markBrk(it, s){
  if(!s.B.length && !s.none) return { invalid:"Put some brackets in first." }; const E0 = bkOn(s.E, s.B), v = bkV(E0), c = s.chk(s.B, E0, v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return { nudge:c.nudge };
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}
