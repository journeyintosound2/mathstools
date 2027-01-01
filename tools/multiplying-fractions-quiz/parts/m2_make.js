/* =====================================================================
   AN ANSWER THAT IS MADE ON THE SQUARE (step type "sq")
     cut   the square is cut into columns and rows, and some are blue:
           what is blue both ways is dark. fix: "grid" the cuts are there
           already · "across" the columns are done · "" nothing is done
     pcs   small pieces of the blue part are made darker: any of them
   What is made is tested, never compared with ours. s.q is one that works.
   ===================================================================== */
const SQQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "sq", Object.assign({ why:o.why }, z))), s = it.steps[0], q = s.q; it.calc = false;
  if(s.mode === "cut"){ s.v = s.fix === "grid" ? { db:q.d, da:q.b, nb:0, na:0 } : s.fix === "across" ? { db:q.d, da:1, nb:q.c, na:0 } : { db:1, da:1, nb:0, na:0 }; } else s.on = new Set(); s.cur = null; return it; };
const SQW = 300, MAXC = 12;
const valsC = s => { const v = s.v; return { q:{ a:v.na, b:v.da, c:v.nb, d:v.db }, x:v.nb / v.db, y:v.na / v.da }; };
const COLOK = { lt:"#dcfce7", dk:"#4ade80", cut:"#15803d", deep:"#14532d" }, COLBAD = { lt:"#fee2e2", dk:"#fca5a5", cut:"#b91c1c", deep:"#7f1d1d" };
function sqIn(s){
  const done = isDone(s), ok = !!s.last, col = done ? COLOK : s.mk ? COLBAD : null, lab = done, l = 46, t = 56, S = SQW, W = l + S + 14, H = t + S + 8; let h = "";
  if(s.mode === "cut"){ const q = done && !ok ? s.q : valsC(s).q; h = sqG(q, { ac:1, dn:1, lb:lab ? 1 : 0 }, l, t, S, { col, noEdge:!q.a || !q.c, fs:23 }); }
  else { const q = s.q, on = done && !ok ? new Set(s.sol) : s.on, C = Object.assign({}, SQC, col || {}), cw = S / q.d, ch = S / q.b; h = sqG(q, { ac:1, dn:0, lb:1 }, l, t, S, { col:done ? { cut:"#2563eb" } : null, fs:23 });
    let g = ""; on.forEach(k => { const [i, j] = k.split(",").map(Number); g += `<rect x="${f2(l + i * cw + 1.5)}" y="${f2(t + j * ch + 1.5)}" width="${f2(cw - 3)}" height="${f2(ch - 3)}" rx="3" fill="${C.dk}" stroke="${C.deep}" stroke-width="2"/>`; });
    for(let j = 1; j < q.b; j++) g += `<path d="M${l} ${f2(t + j * ch)}h${S}" stroke="${SQC.cut}" stroke-width="1.8" opacity=".62"/>`; h += g; }
  if(s.cur && !done){ const n = s.mode === "cut" ? [s.v.db, s.v.da] : [s.q.d, s.q.b], cw = S / n[0], ch = S / n[1]; h += `<rect x="${f2(l + s.cur[0] * cw + 2)}" y="${f2(t + s.cur[1] * ch + 2)}" width="${f2(cw - 4)}" height="${f2(ch - 4)}" rx="4" fill="none" stroke="#f59e0b" stroke-width="3.4"/>`; }
  s.dim = { l, t, S, W, H }; const vx = lab || s.mode === "pcs" ? 0 : l - 8, vy = lab ? 0 : s.mode === "pcs" ? 0 : t - 8, vw = W - vx, vh = H - vy;
  return `<svg class="pcPic fqP mfP sqS" id="sqS" viewBox="${f2(vx)} ${f2(vy)} ${f2(vw)} ${f2(vh)}" tabindex="${done ? -1 : 0}" role="application" aria-label="${s.mode === "cut" ? "The square. Click a piece to shade up to it, or use the buttons below." : "The square. Use the arrow keys to move, and the space bar to shade a piece."}">${h}</svg>`;
}
const stp = (k, n, lo, hi, lab, c) => `<span class="sqSt ${c || ""}"><span class="sqL">${lab}</span><button type="button" class="sqB" data-st="${k}|-1" aria-label="One fewer: ${lab.toLowerCase()}"${n <= lo ? " disabled" : ""}>−</button><b class="sqN" aria-live="polite">${n}</b><button type="button" class="sqB" data-st="${k}|1" aria-label="One more: ${lab.toLowerCase()}"${n >= hi ? " disabled" : ""}>+</button></span>`;
function sqCt(s){
  if(isDone(s)) return ""; if(s.mode === "pcs") return `<div class="plotF"><span id="sqM" aria-live="polite">${s.on.size ? `${pcs(s.on.size)} shaded.` : "Click the pieces, or press and slide."}</span><button type="button" class="plotX" data-sqc>Clear</button></div>`;
  const v = s.v, C = [], R = []; if(!s.fix) C.push(stp("db", v.db, 1, MAXC, "Columns")); if(s.fix !== "grid") R.push(stp("da", v.da, 1, MAXC, "Rows")); if(s.fix !== "across") C.push(stp("nb", v.nb, 0, v.db, "Blue columns", "bl")); R.push(stp("na", v.na, 0, v.da, "Blue rows", "bl"));
  return `<div class="sqC">${[C, R].filter(z => z.length).map(z => `<div class="sqR">${z.join("")}</div>`).join("")}</div>`;
}
const sqHTML = (it, s) => `<div class="plotQ sqQ m-${s.mode}${isDone(s) ? " done" : ""}" id="sqQ"><div id="sqBx">${sqIn(s)}</div><div id="sqCx">${sqCt(s)}</div></div>`;
function bindSq(it, s){
  const box = $("sqQ"), draw = k => { $("sqBx").innerHTML = sqIn(s); $("sqCx").innerHTML = sqCt(s); if(k === "svg") $("sqS").focus({ preventScroll:true }); else if(k){ const e = box.querySelector(`[data-st="${k}"]`); if(e && !e.disabled) e.focus({ preventScroll:true }); else { const z = box.querySelector(`[data-st="${k.split("|")[0]}|${k.endsWith("-1") ? 1 : -1}"]`); if(z) z.focus({ preventScroll:true }); } } };
  const at = e => { const v = $("sqS"), r = v.getBoundingClientRect(), b = v.viewBox.baseVal, z = Math.min(r.width / b.width, r.height / b.height), { l, t, S } = s.dim, x = (e.clientX - r.left - (r.width - b.width * z) / 2) / z + b.x, y = (e.clientY - r.top - (r.height - b.height * z) / 2) / z + b.y, n = s.mode === "cut" ? [s.v.db, s.v.da] : [s.q.d, s.q.b]; return [Math.floor((x - l) / S * n[0]), Math.floor((y - t) / S * n[1]), n, x > l - 14 && x < l + S + 14 && y > t - 14 && y < t + S + 14]; };
  let D = null;
  const setCut = p => { const v = s.v; let ch = false; if(s.fix !== "across" && v.db > 1){ const n = clamp(p[0] + 1, 1, v.db); if(n !== v.nb){ v.nb = n; ch = true; } } if(v.da > 1){ const n = clamp(p[1] + 1, 1, v.da); if(n !== v.na){ v.na = n; ch = true; } } return ch; };
  const setP = (i, j, on) => { const k = `${i},${j}`; if(on) s.on.add(k); else s.on.delete(k); };
  const B = $("sqBx");
  B.addEventListener("pointerdown", e => { if(isDone(s) || e.button) return; const p = at(e), inn = p[0] >= 0 && p[1] >= 0 && p[0] < p[2][0] && p[1] < p[2][1]; if(!(s.mode === "cut" ? p[3] : inn)) return; e.preventDefault(); s.mk = null; s.cur = null; if(s.mode === "cut"){ D = {}; setCut(p); } else { D = { on:!s.on.has(`${p[0]},${p[1]}`), last:[p[0], p[1]] }; setP(p[0], p[1], D.on); } draw(); try{ B.setPointerCapture(e.pointerId); } catch(x){} });
  B.addEventListener("pointermove", e => { if(!D) return; const p = at(e); if(s.mode === "cut"){ if(setCut(p)) draw(); return; } const i = clamp(p[0], 0, p[2][0] - 1), j = clamp(p[1], 0, p[2][1] - 1); if(i === D.last[0] && j === D.last[1]) return; D.last = [i, j]; if(s.on.has(`${i},${j}`) !== D.on){ setP(i, j, D.on); draw(); } });
  ["pointerup", "pointercancel"].forEach(t => B.addEventListener(t, () => { D = null; }));
  /* a finger on the square works the square (touch-action in extra.css); anywhere else it scrolls the page */
  B.addEventListener("keydown", e => { if(isDone(s)) return; const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key], n = s.mode === "cut" ? [s.v.db, s.v.da] : [s.q.d, s.q.b];
    if(d){ e.preventDefault(); s.mk = null; if(s.mode === "cut"){ const v = s.v; if(d[0] && s.fix !== "across") v.nb = clamp(v.nb + d[0], 0, v.db); if(d[1]) v.na = clamp(v.na + d[1], 0, v.da); } else s.cur = s.cur ? [clamp(s.cur[0] + d[0], 0, n[0] - 1), clamp(s.cur[1] + d[1], 0, n[1] - 1)] : [0, 0]; draw("svg"); }
    else if(e.key === " " && s.mode === "pcs" && s.cur){ e.preventDefault(); s.mk = null; setP(s.cur[0], s.cur[1], !s.on.has(s.cur.join())); draw("svg"); }
    else if(e.key === "Enter"){ e.preventDefault(); check(); } });
  $("sqCx").addEventListener("click", e => { if(isDone(s)) return; if(e.target.closest("[data-sqc]")){ s.on = new Set(); s.mk = null; s.cur = null; draw(); return; } const b = e.target.closest("[data-st]"); if(!b || b.disabled) return; const [k, d] = b.dataset.st.split("|"), v = s.v; s.mk = null; v[k] += +d; v.db = clamp(v.db, 1, MAXC); v.da = clamp(v.da, 1, MAXC); v.nb = clamp(v.nb, 0, v.db); v.na = clamp(v.na, 0, v.da); draw(b.dataset.st); });
}
function markSq(it, s){
  const bad = m => { s.mk = 1; return { ok:false, fix:`${m ? m + " " : ""}${s.why()}` }; }, q = s.q;
  if(s.mode === "pcs"){ if(!s.on.size) return { invalid:"Shade some pieces first." }; const out = [...s.on].filter(k => +k.split(",")[0] >= q.c).length, n = s.on.size, w = q.a * q.c; if(out) return bad(`${out === n ? "Those pieces aren’t" : `${out === 1 ? "One of those pieces isn’t" : "Some of those pieces aren’t"}`} in the blue part.`); if(n === w) return { ok:true, marks:[true] }; return bad(n === q.a * q.d ? `${pcs(n)} ${isA(n)} ${fH(q.a, q.b)} of the whole square. Here it is ${fH(q.a, q.b)} of the blue part.` : `You shaded ${pcs(n)}.`); }
  const v = s.v, z = valsC(s); if(!s.fix && v.db === 1 && v.da === 1) return { invalid:"Cut the square into columns and rows first." }; if(s.fix === "across" && v.da === 1) return { invalid:"Cut it into rows first." }; if(!v.nb || !v.na) return { invalid:!v.nb && !v.na ? "Shade some of it first." : `Now choose how many ${v.nb ? "rows" : "columns"} are blue.` };
  if(s.chk){ const c = s.chk(z, v); if(c === true) return { ok:true, marks:[true] }; return c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : bad(c); }
  if(sameP(q, z.q)) return { ok:true, marks:[true] };
  const say = `Your picture shows ${z.x === 1 || z.y === 1 ? z.x === 1 && z.y === 1 ? "the whole square" : `${z.x === 1 ? fH(v.na, v.da) : fH(v.nb, v.db)} of the whole square` : OFH(v.na, v.da, v.nb, v.db)}`;
  if(near1(z.x * z.y, vP(q).v)) return { nudge:`The dark part is the right size. ${say}, so change it to show ${OFq(q)}.` };
  return bad(`${say}.`);
}
const near1 = (a, b) => Math.abs(a - b) < 1e-9;
