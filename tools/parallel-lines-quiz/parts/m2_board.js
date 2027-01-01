/* =====================================================================
   AN ANSWER THAT IS MADE ON THE FIGURE (step type "an")
     trace  a tracing of the blue angle: slide it (drag it, or press Slide),
            give it a half-turn about M, or turn it on the spot. goal:
            "on" exactly on x · "by" beside x, to make a straight line ·
            null: it is there to try things with, and isn’t marked
     tap    choose corners: s.sol is the set that is right
     turn   turn the transversal, or the lower line, a degree at a time
   A step can have lines under it as well (rows: a choice, or a number),
   as in a form. What is made is tested, never compared with ours.
   ===================================================================== */
const ANW = 440, ANH = 272;
const ANQ = (o, z) => {
  const it = itemOf(o, stepOf(o.cat, "an", Object.assign({ why:o.why, rows:[], picks:{}, H:ANH, tip:o.tip || "" }, z))), s = it.steps[0]; s.fields = s.rows.map(r => r.field || null); s.vals = s.rows.map(() => ""); it.calc = false;
  if(s.mode === "trace") Object.assign(s, { at:s.q.g[0], rot:0, xy:null, moved:false }); if(s.mode === "tap") s.on = new Set(); if(s.mode === "turn") s.v0 = s.v; return it;
};
/* the figure of a “turn” question, as it is now */
const figNow = (s, v) => Object.assign({}, s.q, { fix:true }, s.what === "line" ? { tilt:v } : { th:v });
const whereT = s => s.at ? mvK(s.q.g, s.at, s.rot) : null;
function anIn(s){
  const done = isDone(s), ok = !!s.last, bad = !done && s.mk, W = ANW, H = s.H; let h = "", q = s.q;
  if(s.mode === "trace"){
    const g = apGeo(q, W, H, { pad:16 }); s.geo = g; const P = z => g[z === "p" ? "P" : "Q"], end = done && !ok && s.goal ? s.end : null;
    h = apG(q, { m:s.noM ? 0 : 1, an:done && s.goal ? 1 : 0 }, W, H, { pad:16, trace:{ at:end ? P(end[0]) : s.xy || P(s.at), turn:end ? 180 * end[1] : 180 * s.rot + (s.tw || 0), op:done ? .7 : 1, on:s.focus && !done } });
  } else if(s.mode === "tap"){
    const g = apGeo(q, W, H, { pad:16 }); s.geo = g; const W1 = K8.filter(k => k !== q.g).map(k => { const on = s.on.has(k), sol = s.sol.has(k); return { k, id:1, t:done && sol && !s.noT ? DGR(Math.round(sizeK(q, k))) : "", c:done ? sol ? "ok" : "tap" : on ? bad && !sol ? "bad" : "pu" : "tap", r:1.12 }; });
    h = apG(Object.assign({}, q, { W:W1 }), {}, W, H, { pad:16 }); if(s.cur && !done) h += wedG(q, g, { k:s.cur, c:"cur", r:1.5 });
  } else {
    const v = done && !ok ? s.end : s.v, q1 = figNow(s, v), g = apGeo(q1, W, H, { pad:10 }); s.geo = g; q = q1;
    h = apG(Object.assign({}, q1, { W:(s.W || []).map(z => Object.assign({}, z, { live:z.live || done })) }), { an:done ? 1 : 0 }, W, H, { pad:10 });
    if(!done){ const a = s.what === "line" ? v + g.rot : v + g.rot, c = s.what === "line" ? g.Q : g.M, hp = s.what === "line" ? atA(c, a, g.S * 3.05) : g.E; s.hp = hp; h += `<circle cx="${f2(hp[0])}" cy="${f2(hp[1])}" r="13" fill="#fff" stroke="${s.focus ? "#f59e0b" : APC.blue}" stroke-width="3.4" class="hdlT"/><path d="M${f2(hp[0] - 6)} ${f2(hp[1])}h12M${f2(hp[0] - 3)} ${f2(hp[1] - 3.5)}l-3.500 3.500l3.500 3.500M${f2(hp[0] + 3)} ${f2(hp[1] - 3.5)}l3.500 3.500l-3.500 3.500" fill="none" stroke="${APC.blue}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${f2(-(a - 90))} ${f2(hp[0])} ${f2(hp[1])})"/>`; }
  }
  const al = { trace:"The figure, with a tracing of the blue angle on it. Use the buttons below to move it. The arrow keys slide it, and the space bar turns it on the spot.", tap:"The figure. Use the arrow keys to move from one angle to the next, and the space bar to choose it.", turn:"The figure. Use the left and right arrow keys to turn the line." }[s.mode];
  return `<svg class="pcPic apP anS m-${s.mode}" id="anS" viewBox="0 0 ${W} ${H}" tabindex="${done ? -1 : 0}" role="application" aria-label="${al}">${h}</svg>`;
}
const anB = (k, t, ico, off) => `<button type="button" class="anB" data-an="${k}"${off ? " disabled" : ""}>${ico ? `<span class="anI" aria-hidden="true">${ico}</span>` : ""}<span>${t}</span></button>`;
const ICM = { slide:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M17 4L7 20M17 4l-5.500 1.200M17 4l1.200 5.500M7 20l-1.200-5.500M7 20l5.500-1.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`, half:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M5 15a7.500 7.500 0 0 1 14-3M19 5v7h-7" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="17.500" r="2.300" fill="currentColor"/></svg>`, spot:`<svg viewBox="0 0 24 24" width="19" height="19"><path d="M6.200 17a8 8 0 1 1 11.600 0M17.800 17v-5.200M17.800 17h-5.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>` };
const MVN = { slide:"slide", half:"half-turn about M", spot:"half-turn on the spot" };
function anCt(s){
  if(isDone(s)) return s.mode === "trace" && !s.goal ? "" : "";
  if(s.mode === "trace"){ const L = (s.log || []), m = L.length ? `${L.map(k => MVN[k]).join(", then ")}` : s.goal ? "Drag the tracing, or use the buttons." : "Try it: drag the tracing, or use the buttons."; return `<div class="anR">${anB("slide", "Slide it", ICM.slide)}${s.noM ? "" : anB("half", "Half-turn about M", ICM.half)}${s.noS ? "" : anB("spot", "Turn on the spot", ICM.spot)}${anB("home", "Start again", "", !s.moved)}</div><div class="anM" aria-live="polite">${L.length ? "Your moves: " : ""}${m}${L.length ? "." : ""}</div>`; }
  if(s.mode === "tap") return `<div class="plotF"><span id="anMs" aria-live="polite">${s.on.size ? `${s.on.size} chosen.` : "Click the angles. Click again to take one away."}</span><button type="button" class="plotX" data-an="clear"${s.on.size ? "" : " disabled"}>Clear</button></div>`;
  const st = (d, t) => `<button type="button" class="anT" data-an="t${d}" aria-label="${d < 0 ? "Turn it to the right" : "Turn it to the left"}, ${Math.abs(d)} degree${Math.abs(d) === 1 ? "" : "s"}">${t}</button>`;
  return `<div class="anR tn">${st(5, "↺ 5°")}${st(1, "↺ 1°")}<span class="anL">${s.what === "line" ? "Turn the lower line" : "Turn the transversal"}</span>${st(-1, "1° ↻")}${st(-5, "5° ↻")}</div>`;
}
const anHTML = (it, s) => `<div class="plotQ anQ m-${s.mode}${isDone(s) ? " done" : ""}${s.rows.length ? " wR" : ""}" id="anQ"><div id="anBx">${anIn(s)}</div><div id="anCx">${anCt(s)}</div></div>${s.rows.length ? formHTML(it, s) : ""}`;
function bindAn(it, s){
  const box = $("anQ"), draw = (k, svgOnly) => { $("anBx").innerHTML = anIn(s); if(!svgOnly) $("anCx").innerHTML = anCt(s); if(k === "svg") $("anS").focus({ preventScroll:true }); else if(k){ const e = box.querySelector(`[data-an="${k}"]`); if(e && !e.disabled) e.focus({ preventScroll:true }); } };
  const at = e => { const v = $("anS"), r = v.getBoundingClientRect(), b = v.viewBox.baseVal, z = Math.min(r.width / b.width, r.height / b.height); return [(e.clientX - r.left - (r.width - b.width * z) / 2) / z, (e.clientY - r.top - (r.height - b.height * z) / 2) / z, z]; };
  const PT_ = v => s.geo[v === "p" ? "P" : "Q"], near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), B = $("anBx"), log = k => { s.log = (s.log || []).concat(k).slice(-4); s.moved = true; };
  let D = null, raf1 = 0;
  const glide = (from, to, tn, fin) => { cancelAnimationFrame(raf1); if(reduceMotion){ fin(); return; } const t0 = performance.now(), M_ = s.geo.M; s.busy = true; const go = now => { if(!document.body.contains(box)) return; const t = clamp((now - t0) / (tn ? 900 : 620), 0, 1), e = easeM(t); if(tn === "M"){ const v = [from[0] - M_[0], from[1] - M_[1]], b = -Math.PI * e, c = Math.cos(b), z = Math.sin(b); s.xy = [M_[0] + v[0] * c - v[1] * z, M_[1] + v[0] * z + v[1] * c]; s.tw = 180 * e; } else { s.xy = [lpM(from[0], to[0], e), lpM(from[1], to[1], e)]; s.tw = tn ? 180 * e : 0; } if(t < 1){ draw(null, true); raf1 = requestAnimationFrame(go); } else { s.busy = false; s.tw = 0; fin(); } }; raf1 = requestAnimationFrame(go); };
  const land = (v, rot, k) => { s.at = v; s.rot = rot; s.xy = null; s.tw = 0; draw(k); };
  const move = (k, foc) => { if(s.busy || isDone(s)) return; s.mk = null; const v = s.at || (near(s.xy, PT_("p")) < near(s.xy, PT_("q")) ? "p" : "q"), from = s.xy || PT_(v); if(k === "home"){ s.log = []; s.moved = false; land(s.q.g[0], 0, foc ? "slide" : null); return; } log(k); $("anCx").innerHTML = anCt(s); const f = foc === "svg" ? "svg" : foc ? k : null; s.xy = from.slice(); s.at = null; if(k === "slide") glide(from, PT_(oV(v)), 0, () => land(oV(v), s.rot, f)); else if(k === "half") glide(from, null, "M", () => land(oV(v), 1 - s.rot, f)); else glide(from, from, 1, () => land(v, 1 - s.rot, f)); };
  const setV = v => { const [a, b] = s.lim, n = clamp(Math.round(v), a, b); if(n === s.v) return; s.v = n; s.mk = null; draw(null, true); };
  const tapK = k => { s.mk = null; if(s.on.has(k)) s.on.delete(k); else s.on.add(k); };
  B.addEventListener("pointerdown", e => {
    if(isDone(s) || e.button || s.busy) return; const p = at(e), g = s.geo; s.focus = false;
    if(s.mode === "trace"){ const c = s.xy || PT_(s.at); if(near(p, c) > g.rt + 12) return; e.preventDefault(); s.mk = null; D = { o:[c[0] - p[0], c[1] - p[1]], from:s.at, go:false, p0:p }; }
    else if(s.mode === "tap"){ let best = null; K8.forEach(k => { if(k === s.q.g) return; const [a, z] = secK(s.q, k), V = g[k[0] === "p" ? "P" : "Q"], n = near(p, V), b = Math.atan2(V[1] - p[1], p[0] - V[0]) / D2R, f = ((b - a - g.rot) % 360 + 360) % 360; if(n > 3 && n < g.r * 2.1 && f < z && (!best || n < best[1])) best = [k, n]; }); if(!best) return; e.preventDefault(); s.cur = null; tapK(best[0]); draw(); return; }
    else { if(near(p, s.hp) > 40) return; e.preventDefault(); D = { turn:true }; }
    try{ B.setPointerCapture(e.pointerId); } catch(x){}
  });
  B.addEventListener("pointermove", e => {
    if(!D) return; const p = at(e), g = s.geo;
    if(D.turn){ const c = s.what === "line" ? g.Q : g.M; let a = Math.atan2(c[1] - p[1], p[0] - c[0]) / D2R - g.rot; a = ((a % 360) + 360) % 360; if(s.what === "line"){ if(a > 180) a -= 360; } else if(a > 270) a -= 360; setV(a); return; }
    if(!D.go && near(p, D.p0) < 3) return; D.go = true; const c = [p[0] + D.o[0], p[1] + D.o[1]], v = near(c, g.P) < 15 ? "p" : near(c, g.Q) < 15 ? "q" : null; s.moved = true; if(v){ s.at = v; s.xy = null; } else { s.at = null; s.xy = [clamp(c[0], 6, ANW - 6), clamp(c[1], 6, s.H - 6)]; } draw(null, true);
  });
  const up = () => { if(!D) return; const d = D; D = null; if(d.turn){ draw(); return; } if(!d.go) return; if(!s.at){ const v = near(s.xy, s.geo.P) < near(s.xy, s.geo.Q) ? "p" : "q"; if(near(s.xy, PT_(v)) < 46){ s.at = v; s.xy = null; } } if(s.at && s.at !== d.from) log("slide"); draw(); };
  ["pointerup", "pointercancel"].forEach(t => B.addEventListener(t, up));
  B.addEventListener("focusin", () => { if(!s.focus && $("anS").matches(":focus-visible")){ s.focus = true; } });
  B.addEventListener("keydown", e => {
    if(isDone(s)) return; const ar = { ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1 }[e.key];
    if(e.key === "Enter"){ e.preventDefault(); check(); return; }
    if(s.mode === "trace"){ if(ar){ e.preventDefault(); s.focus = true; move("slide", "svg"); } else if(e.key === " " && !s.noS){ e.preventDefault(); s.focus = true; move("spot", "svg"); } }
    else if(s.mode === "tap"){ const L = K8.filter(k => k !== s.q.g); if(ar){ e.preventDefault(); const i = L.indexOf(s.cur); s.cur = L[i < 0 ? 0 : (i + ar + L.length) % L.length]; draw("svg"); } else if(e.key === " " && s.cur){ e.preventDefault(); tapK(s.cur); draw("svg"); } }
    else if(ar){ e.preventDefault(); s.focus = true; setV(s.v - ar); $("anS").focus({ preventScroll:true }); }
  });
  $("anCx").addEventListener("click", e => { const b = e.target.closest("[data-an]"); if(!b || b.disabled || isDone(s)) return; const k = b.dataset.an; if(k === "clear"){ s.on = new Set(); s.cur = null; s.mk = null; draw(); } else if(k[0] === "t" && s.mode === "turn"){ setV(s.v + +k.slice(1)); draw(k); } else move(k, true); });
}
const typL = L => L.length > 1 ? `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}` : L[0];
function markAn(it, s){
  const bad = m => { s.mk = 1; return { ok:false, fix:`${m ? m + " " : ""}${s.why()}` }; }, q = s.q; let mb = null;
  if(s.busy) return { invalid:"Wait for the tracing to land." };
  if(s.mode === "trace" && s.must && !s.moved) return { invalid:`Move the tracing to ${XB} first, and look along its arms.` };
  if(s.mode === "trace" && s.goal){
    if(!s.at) return { invalid:"Put the corner of the tracing on one of the crossings first." };
    if(!s.moved) return { invalid:"Move the tracing first." }; const k = whereT(s), v = Math.round(sizeK(q, q.g));
    if(s.goal === "on"){ if(k !== q.x){ const r = pairK(k, q.x); mb = k === q.g ? `The tracing is back where it started.` : k[0] !== q.x[0] ? `The tracing isn’t at the crossing where ${XB} is yet.` : r === "vert" ? `The tracing is on the angle opposite ${XB}.` : `The tracing is beside ${XB}, not on it.`; } }
    else { if(k[0] !== q.x[0]) mb = `The tracing isn’t at the crossing where ${XB} is yet.`; else if(pairK(k, q.x) !== "line") mb = `The tracing isn’t beside ${XB}.`; }
  }
  if(s.mode === "tap"){ if(!s.on.size) return { invalid:"Choose an angle first." }; const more = [...s.on].filter(k => !s.sol.has(k)), less = [...s.sol].filter(k => !s.on.has(k)); if(more.length || less.length) mb = s.say ? s.say(more, less) : more.length ? `${more.length === 1 ? "One of those isn’t" : `${cap(wordN(more.length))} of those aren’t`} right.` : `Those are right, but there ${less.length === 1 ? "is one more" : `are ${wordN(less.length)} more`}.`; }
  if(s.mode === "turn"){ if(s.v === s.v0) return { invalid:`Turn ${s.what === "line" ? "the lower line" : "the transversal"} first: drag the white handle, or use the buttons.` }; const c = s.chk(s.v); if(c !== true) mb = c || " "; }
  if(!s.rows.length) return mb ? bad(mb.trim()) : { ok:true, marks:[true] };
  const f = markForm(it, s); if(f.invalid || f.nudge && !mb) return f; if(mb){ s.mk = 1; return { ok:false, marks:f.marks, fix:`${mb.trim()} ${s.why()}` }; } return f;
}
