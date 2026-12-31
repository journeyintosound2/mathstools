/* =====================================================================
   ANSWERS THAT ARE MADE ON A PICTURE
     gr  squares, dots or sticks to put on a grid (click, or drag across)
     pk  pieces of a figure to click
   What is made is compared as a shape, wherever it is on the grid.
   s.g = { k:"sq" | "dot" | "stick", x0, x1, y0, y1 }, s.on = a Set of
   places, s.ans = the pieces of a right answer (the library’s pieces).
   ===================================================================== */
const rk = (x, y) => `${Math.round(x)},${Math.round(y)}`;
/* the place that a piece of the library stands on: a square’s corner, a dot, or the middle of a stick (in half units) */
const siteOf = e => { if(e.t === "stick"){ const c = VP.elCentre(e); return `${Math.round(c[0] * 2)},${Math.round(c[1] * 2)}`; } return rk(e.x, e.y); };
const okGrid = f => f.filter(e => e.count !== false).every(e => e.t === "sq" || e.t === "dot" ? Math.abs(e.x - Math.round(e.x)) < 1e-6 && Math.abs(e.y - Math.round(e.y)) < 1e-6 : e.t === "stick" && Math.abs(e.L - 1) < 1e-6 && Math.abs(Math.round(e.a / 90) * 90 - e.a) < 1e-6 && Math.abs(e.x - Math.round(e.x)) < 1e-6 && Math.abs(e.y - Math.round(e.y)) < 1e-6);
const sitesP = (p, n) => (VP.figure(p, n) || []).filter(e => e.count !== false).map(siteOf);
/* a shape, moved to the corner: two are the same when these are. Sticks are in half units, so a move is an even number of them */
const normS = (L, half) => { if(!L.length) return ""; const P = L.map(z => z.split(",").map(Number)), fl = v => half ? v - Math.abs(v % 2) : v, x = fl(Math.min(...P.map(p => p[0]))), y = fl(Math.min(...P.map(p => p[1]))); return P.map(p => `${p[0] - x},${p[1] - y}`).sort().join(" "); };
const turnS = (L, k) => L.map(z => { let [x, y] = z.split(",").map(Number); if(k >= 4) x = -x; for(let i = 0; i < k % 4; i++) [x, y] = [-y, x]; return `${x},${y}`; });
const sameS = (A, B, h) => A.length === B.length && normS(A, h) === normS(B, h), likeS = (A, B, h) => A.length === B.length && upTo(8).some(k => normS(turnS(A, k), h) === normS(B, h));
const gridFor = (L, k, m) => { const P = L.map(z => z.split(",").map(Number)), X = P.map(p => p[0]), Y = P.map(p => p[1]), d = k === "stick" ? 2 : 1; return { k, x0:Math.floor(Math.min(...X) / d) - m, x1:Math.ceil(Math.max(...X) / d) + m, y0:Math.floor(Math.min(...Y) / d) - m, y1:Math.ceil(Math.max(...Y) / d) + m }; };
const COLG = { on:["#8b5cf6", "#5b21b6"], ok:["#4ade80", "#15803d"], bad:["#fca5a5", "#b91c1c"], ans:["#bbf7d0", "#15803d"] };
function grIn(s){
  const g = s.g, u = 40, m = 14, done = isDone(s), nx = g.x1 - g.x0, ny = g.y1 - g.y0, sq = g.k === "sq", W = (nx + (sq ? 1 : 0)) * u + 2 * m, H = (ny + (sq ? 1 : 0)) * u + 2 * m, X = x => m + (x - g.x0) * u, Y = y => m + (y - g.y0) * u;
  const on = done && !s.last ? new Set(s.sol) : s.on, c = done ? s.last ? COLG.ok : COLG.ans : s.mk === false ? COLG.bad : COLG.on; let h = "", hit = "";
  if(sq){ let d = ""; for(let i = 0; i <= nx + 1; i++) d += `M${m + i * u} ${m}V${H - m}`; for(let j = 0; j <= ny + 1; j++) d += `M${m} ${m + j * u}H${W - m}`; h += `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" fill="#fff"/><path d="${d}" stroke="#cbd5e1" stroke-width="1.4" fill="none"/>`; for(let y = g.y0; y <= g.y1; y++) for(let x = g.x0; x <= g.x1; x++){ const k = `${x},${y}`; if(on.has(k)) h += `<rect x="${X(x) + 2}" y="${Y(y) + 2}" width="${u - 4}" height="${u - 4}" rx="5" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/>`; } }
  else { for(let y = g.y0; y <= g.y1; y++) for(let x = g.x0; x <= g.x1; x++){ const k = `${x},${y}`; if(g.k === "dot" && on.has(k)) h += `<circle cx="${X(x)}" cy="${Y(y)}" r="13" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/>`; else h += `<circle cx="${X(x)}" cy="${Y(y)}" r="${g.k === "dot" ? 4.4 : 3.6}" fill="#94a3b8"/>`; }
    if(g.k === "stick") sitesG(g).forEach(([k, x, y]) => { const up = x % 2 === 0, cx = m + (x / 2 - g.x0) * u, cy = m + (y / 2 - g.y0) * u, a = u / 2 - 3.5; if(on.has(k)) h += `<path d="M${up ? cx : cx - a} ${up ? cy - a : cy}${up ? `V${cy + a}` : `H${cx + a}`}" stroke="${c[1]}" stroke-width="10" stroke-linecap="round"/><path d="M${up ? cx : cx - a} ${up ? cy - a : cy}${up ? `V${cy + a}` : `H${cx + a}`}" stroke="${c[0]}" stroke-width="5.6" stroke-linecap="round"/>`; }); }
  if(s.cur && !done){ const [x, y] = s.cur.split(",").map(Number), px = g.k === "stick" ? m + (x / 2 - g.x0) * u : sq ? X(x) + u / 2 : X(x), py = g.k === "stick" ? m + (y / 2 - g.y0) * u : sq ? Y(y) + u / 2 : Y(y); hit = `<rect x="${px - 17}" y="${py - 17}" width="34" height="34" rx="8" fill="none" stroke="#f59e0b" stroke-width="3"/>`; }
  return `<svg class="grS" id="grS" viewBox="0 0 ${W} ${H}" style="--gw:${Math.round(W * (s.zoom || 1))}px" tabindex="${done ? -1 : 0}" role="application" aria-label="A grid to build on. Use the arrow keys to move, and the space bar to put a piece in or take it out.">${h}${hit}</svg>`;
}
const sitesG = g => { const L = []; for(let y = g.y0 * 2; y <= g.y1 * 2; y++) for(let x = g.x0 * 2; x <= g.x1 * 2; x++) if((x + y) % 2 !== 0) L.push([`${x},${y}`, x, y]); return L; };
const grMsg = s => `${s.on.size} ${s.on.size === 1 ? s.noun[0] : s.noun[1]}`;
const grHTML = (it, s) => { const d = isDone(s); return `<div class="plotQ grQ${d ? " done" : ""}" id="grQ"><div id="grB">${grIn(s)}</div>${d ? "" : `<div class="plotF"><span id="grM" aria-live="polite">${grMsg(s)}</span><span class="grBt">${s.st0 && s.st0.length ? `<button type="button" class="plotX" data-g="st">${s.stT || "Start again"}</button>` : ""}<button type="button" class="plotX" data-g="cl">Clear</button></span></div>`}</div>`; };
function bindGr(it, s){
  const box = $("grQ"), g = s.g; let mode = null, lastK = null;
  const draw = () => { $("grB").innerHTML = grIn(s); const m = $("grM"); if(m) m.textContent = grMsg(s); };
  const at = e => { const v = $("grS"), r = v.getBoundingClientRect(), b = v.viewBox.baseVal, z = Math.min(r.width / b.width, r.height / b.height), x = (e.clientX - r.left - (r.width - b.width * z) / 2) / z, y = (e.clientY - r.top - (r.height - b.height * z) / 2) / z, u = 40, m = 14; let X = (x - m) / u + g.x0, Y = (y - m) / u + g.y0;
    if(g.k === "sq"){ X = Math.floor(X); Y = Math.floor(Y); } else if(g.k === "dot"){ X = Math.round(X); Y = Math.round(Y); } else { let best = null; sitesG(g).forEach(([k, a, c]) => { const d = Math.hypot(a / 2 - X, c / 2 - Y); if(!best || d < best[0]) best = [d, k]; }); return best && best[0] < .5 ? best[1] : null; }
    return X < g.x0 || X > g.x1 || Y < g.y0 || Y > g.y1 ? null : `${X},${Y}`; };
  const put = (k, on) => { s.mk = null; if(on) s.on.add(k); else s.on.delete(k); };
  $("grB").addEventListener("pointerdown", e => { if(isDone(s)) return; const k = at(e); if(!k) return; e.preventDefault(); mode = !s.on.has(k); lastK = k; s.cur = null; put(k, mode); draw(); try{ $("grB").setPointerCapture(e.pointerId); } catch(x){} });
  $("grB").addEventListener("pointermove", e => { if(mode == null) return; const k = at(e); if(!k || k === lastK) return; lastK = k; if(s.on.has(k) !== mode){ put(k, mode); draw(); } });
  ["pointerup", "pointercancel"].forEach(t => $("grB").addEventListener(t, () => { mode = null; lastK = null; }));
  $("grB").addEventListener("keydown", e => {
    if(isDone(s)) return; const D = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
    if(D){ e.preventDefault(); if(!s.cur) s.cur = g.k === "stick" ? `${g.x0 * 2 + 1},${g.y0 * 2}` : `${g.x0},${g.y0}`; else { let [x, y] = s.cur.split(",").map(Number); if(g.k === "stick"){ x += D[0]; y += D[1]; if((x + y) % 2 === 0){ if(D[0]) y += y < g.y1 * 2 ? 1 : -1; else x += x < g.x1 * 2 ? 1 : -1; } if(x < g.x0 * 2 || x > g.x1 * 2 || y < g.y0 * 2 || y > g.y1 * 2) return; } else { x = clamp(x + D[0], g.x0, g.x1); y = clamp(y + D[1], g.y0, g.y1); } s.cur = `${x},${y}`; } draw(); $("grS").focus({ preventScroll:true }); }
    else if(e.key === " " && s.cur){ e.preventDefault(); put(s.cur, !s.on.has(s.cur)); draw(); $("grS").focus({ preventScroll:true }); }
    else if(e.key === "Enter"){ e.preventDefault(); check(); }
  });
  box.addEventListener("click", e => { const b = e.target.closest("[data-g]"); if(!b) return; s.mk = null; s.on = new Set(b.dataset.g === "st" ? s.st0 : []); s.cur = null; draw(); });
}
function markGr(it, s){
  const L = [...s.on], hf = s.g.k === "stick"; if(!L.length) return { invalid:"Build it on the grid first." };
  if(s.st0 && s.st0.length && sameS(L, s.st0, hf)) return { invalid:s.same || "That is where you started. Now build the next figure." };
  if(sameS(L, s.sol, hf)) return { ok:true, marks:[true] };
  if(likeS(L, s.sol, hf)) return { nudge:"That is the right shape, turned round or flipped. Make it face the same way as the other figures." };
  const o = (s.oth || []).find(z => sameS(L, z[0], hf)); s.mk = false; const d = L.length - s.sol.length, w = Math.abs(d) === 1 ? s.noun[0] : s.noun[1];
  return { ok:false, marks:[false], fix:`${o ? o[1] : d ? `You have ${absI(d)} ${w} too ${d > 0 ? "many" : "few"}.`.replace(/^You have (\d+) (\S+) too few/, "You are $1 $2 short") : `You have the right number of ${s.noun[1]}, but one part is in another place.`} ${s.why()}` };
}
/* ---------- pieces to click ---------- */
const pkIn = s => { const p = s.p, f = VP.figure(p, s.n), b = VP.boxOf(f), u = 40, m = 12, W = b.w * u + 2 * m, H = b.h * u + 2 * m, done = isDone(s), sol = done && !s.last ? new Set(s.solI) : s.on; s.dims = { b, u, m };
  return `<svg class="grS pkS" id="pkS" viewBox="0 0 ${f2(W)} ${f2(H)}" style="--gw:${Math.round(W * (s.zoom || 1))}px" role="group" aria-label="Figure ${s.n}">${f.slice().sort((x, y) => zOf(x) - zOf(y)).map(e => { const on = sol.has(e.id), col = on ? done ? s.last ? "B" : "B" : s.mk === false ? "E" : "N" : p.base, c = VP.elCentre(e); return `<g transform="translate(${f2(m + (e.x - b.minX) * u)} ${f2(m + (e.y - b.minY) * u)}) scale(${u})" data-pk="${e.id}"${e.count === false ? "" : ` class="pkP${on ? " on" : ""}" tabindex="${done ? -1 : 0}" role="checkbox" aria-checked="${on}" aria-label="${esc(p.noun[0])} ${f2(c[0])}, ${f2(-c[1])}"`}${on && s.tk ? ' opacity=".38"' : ""}>${pieceH(e, col)}${e.t === "stick" ? `<rect x="0" y="-.25" width="${e.L}" height=".5" transform="rotate(${e.a})" fill="transparent"/>` : e.t === "dot" ? '<circle r=".46" fill="transparent"/>' : ""}</g>`; }).join("")}</svg>`; };
const pkMsg = s => `${s.on.size} ${s.tk ? "taken away" : "chosen"}`;
const pkHTML = (it, s) => { const d = isDone(s); return `<div class="plotQ grQ${d ? " done" : ""}" id="pkQ"><div id="pkB">${pkIn(s)}</div>${d ? "" : `<div class="plotF"><span id="pkM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" data-g="cl">Clear</button></div>`}</div>`; };
function bindPk(it, s){
  const box = $("pkQ"), draw = f => { $("pkB").innerHTML = pkIn(s); $("pkM").textContent = pkMsg(s); if(f){ const e = box.querySelector(`[data-pk="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const flip = id => { s.mk = null; if(s.on.has(id)) s.on.delete(id); else s.on.add(id); };
  box.addEventListener("click", e => { if(isDone(s)) return; if(e.target.closest("[data-g]")){ s.on = new Set(); s.mk = null; draw(); return; } const g = e.target.closest(".pkP"); if(g){ flip(g.dataset.pk); draw(); } });
  box.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".pkP"); if(!g || isDone(s)) return; if(e.key === " "){ e.preventDefault(); flip(g.dataset.pk); draw(g.dataset.pk); } else if(e.key === "Enter"){ e.preventDefault(); check(); } });
}
/* what is left has to be the figure before: any choice that leaves it is right */
const fineS = e => { const c = e.t === "stick" ? VP.elCentre(e) : [e.x, e.y]; return `${Math.round(c[0] * 100)},${Math.round(c[1] * 100)}`; };
const nearS = (A, B) => { if(A.length !== B.length) return false; const f = L => { const P = L.map(z => z.split(",").map(Number)), x = Math.min(...P.map(p => p[0])), y = Math.min(...P.map(p => p[1])); return P.map(p => [p[0] - x, p[1] - y]); }; const a = f(A), b = f(B); return a.every(p => b.some(q => Math.abs(p[0] - q[0]) < 3 && Math.abs(p[1] - q[1]) < 3)); };
const leftOK = (p, n, gone) => { const L = VP.figure(p, n).filter(e => e.count !== false && !gone.has(e.id)).map(fineS), B = (VP.figure(p, n - 1) || []).filter(e => e.count !== false).map(fineS); return !B.length ? !L.length : L.length > 0 && nearS(L, B); };
const canPk = (p, n) => { const f = VP.figure(p, n), nw = isNewP(p, n); return !!f && !!VP.figure(p, n - 1) && f.every(e => e.t !== "seat" && e.t !== "cube" && e.count !== false) && leftOK(p, n, new Set(f.filter(e => nw(e.id)).map(e => e.id))); };
function markPk(it, s){
  if(!s.on.size) return { invalid:s.tk ? "Click the pieces to take away first." : "Click the pieces that are new first." }; if(leftOK(s.p, s.n, s.on)) return { ok:true, marks:[true] };
  s.mk = false; const w = cntP(s.p, s.n) - cntP(s.p, s.n - 1), d = s.on.size - w, z = k => k === 1 ? s.p.noun[0] : s.p.noun[1];
  return { ok:false, marks:[false], fix:`${d > 0 ? `That is ${d} ${z(d)} too many.` : d < 0 ? `There ${-d === 1 ? "is 1 more" : `are ${-d} more`}.` : `${cap(wordN(w))} is right, but what is left isn’t figure ${s.n - 1}.`} ${s.why()}` };
}
/* =====================================================================
   A NUMBER SENTENCE TO WRITE. s.src: the one that says it. A sentence that
   says the same thing is right; one that makes the same amount in another
   way gets a look again, for nothing; s.chk takes over when any sentence
   that fits will do.
   ===================================================================== */
const canO = n => { if(n.t === "grp") return canO(n.e); if(n.t === "num") return String(n.v); if(n.op === "+" || n.op === "-"){ const L = []; (function f(m, s){ if(m.t === "grp") return f(m.e, s); if(m.t === "op" && (m.op === "+" || m.op === "-")){ f(m.a, s); f(m.b, m.op === "-" ? -s : s); } else L.push((s < 0 ? "-" : "+") + canO(m)); })(n, 1); return `(${L.sort().join("")})`; } if(n.op === "*"){ const c = n.cnt === "a" ? n.a : n.b, x = n.cnt === "a" ? n.b : n.a; return `${canO(c)}g${canO(x)}`; } return `${canO(n.b)}f${canO(n.a)}`; };
const flipX = n => n.t === "grp" ? flipX(n.e) : n.t === "num" ? String(n.v) : n.op === "*" ? `[${[flipX(n.a), flipX(n.b)].sort().join("*")}]` : n.op === "/" ? `${flipX(n.b)}f${flipX(n.a)}` : `(${sumsX(n).sort().join("")})`;
const sumsX = n => { const L = []; (function f(m, s){ if(m.t === "grp") return f(m.e, s); if(m.t === "op" && (m.op === "+" || m.op === "-")){ f(m.a, s); f(m.b, m.op === "-" ? -s : s); } else L.push((s < 0 ? "-" : "+") + flipX(m)); })(n, 1); return L; };
/* what a typed sentence makes: parts that aren’t whole tiles are allowed here, only the picture needs whole ones */
const valF = n => n.t === "grp" ? valF(n.e) : n.t === "num" ? n.v : (a => (b => n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : b === 0 ? NaN : a / b)(valF(n.b)))(valF(n.a));
const readO = t => { try{ const r = OO.parse(String(t).replace(/=.*$/, "").replace(/\$|°\s*C?/g, "")); if(isNaN(valF(r))) return { err:"Nothing can be divided by 0." }; return { r }; } catch(e){ const m = noDash(e.message || "Check your number sentence."); return { err:/the tiles can show/.test(m) ? `${m.replace(/ is not .*/, "")} doesn’t belong in it. Use numbers, + − × ÷ and brackets.` : /^Powers/.test(m) ? "No powers here. Use numbers, + − × ÷ and brackets." : /^Type an/.test(m) ? "Write your number sentence first." : m }; } };
const SENQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "sen", Object.assign({ why:o.why, vals:[""], ops:["+", "-", "*", "/"], br:true, neg:false }, z))); it.calc = false; it.sig = o.sig || z.src || ""; return it; };
const OPG = { "+":"+", "-":MINUS, "*":"×", "/":"÷" };
function senHTML(it, s){
  const lock = isDone(s), m = s.marks ? s.marks[0] ? " right" : " wrong" : "", k = (v, t, c) => `<button type="button" class="wkB ${c || ""}" data-sk="${v}"${v === "del" ? ' aria-label="delete"' : ""}>${t}</button>`;
  return `<div class="senQ"><div class="eqLine"><input class="cell ans rowI${m}" id="senI" data-v="0" inputmode="none" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${lock ? " readonly" : ""} aria-label="Your number sentence"></div>${lock ? s.last ? "" : `<div class="rwS">${s.one || "One that says it"}: ${SY(s.src)}</div>` : `<div class="wkP">${[7, 8, 9, 4, 5, 6, 1, 2, 3, 0].map(v => k("d" + v, v, "n")).join("")}${s.br ? k("(", "(", "p") + k(")", ")", "p") : ""}${s.ops.map(o => k(o, OPG[o], "o")).join("")}${k("del", "⌫")}</div>`}</div>`;
}
function bindSen(it, s){
  const i = $("senI"), P = document.querySelector("#qCard .wkP"); if(!P) return; let pos = i.value.length; i.addEventListener("focusout", () => { pos = i.selectionStart; });
  P.addEventListener("pointerdown", () => { if(document.activeElement === i) pos = i.selectionStart; });
  P.addEventListener("click", e => {
    const b = e.target.closest("[data-sk]"); if(!b) return; const v = b.dataset.sk; let t = i.value, a = Math.min(document.activeElement === i ? i.selectionStart : pos, t.length), z = document.activeElement === i && i.selectionEnd > a ? i.selectionEnd : a;
    if(v === "del"){ if(a === z){ const c = t.slice(0, a).replace(/( [-+\u2212×÷] |.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { const L = t.slice(0, a); let h = v[0] === "d" ? v.slice(1) : v === "(" || v === ")" ? v : v === "-" && (!L.trim() || /[-+\u2212×÷(]\s*$/.test(L)) ? MINUS : ` ${OPG[v]} `; if(h[0] === " " && !L.trim()) h = h.trimStart(); t = L + h + t.slice(z); a += h.length; }
    i.value = t; s.vals[0] = t; pos = a; i.classList.remove("right", "wrong"); i.focus({ preventScroll:true }); i.setSelectionRange(a, a);
  });
}
function markSen(it, s){
  const raw = String(s.vals[0] || ""); if(empty(raw)) return { invalid:"Write your number sentence first." }; const R = readO(raw); if(R.err) return { invalid:R.err };
  if(R.r.t === "num") return { nudge:"Write the whole number sentence, not only the answer." };
  if(s.chk){ const c = s.chk(R.r, valF(R.r), raw); if(c === true) return { ok:true, marks:[true] }; if(c && (c.nudge || c.invalid)) return c; return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` }; }
  const T0 = rootO(s.src), w = OO.wordsPlain(R.r, { div:"frac" }); if(canO(R.r) === canO(T0)) return { ok:true, marks:[true] };
  if(flipX(R.r) === flipX(T0) && !s.oops){ s.oops = true; return { nudge:`That makes the same amount, but it says “${w}”. Write it the way that it is said.` }; }
  if(flipX(R.r) === flipX(T0)) return { ok:true, marks:[true] };
  return { ok:false, marks:[false], fix:`${symH(OO.symText(R.r, true, { noAuto:true }))} says “${w}”${near(valF(R.r), OO.val(T0)) ? ". It makes the same number, but it is another picture." : "."} ${s.why()}` };
}
