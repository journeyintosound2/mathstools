
/* =====================================================================
   A PLANE IN THE CARD: the graphs of the two sides, to read and to click on
   ===================================================================== */
const STEPS_N = [1, 2, 5, 10, 20, 25, 50, 100, 200];
function planeGeom(pl){
  const V = pl.view, x0 = V.x0, x1 = V.x1, y0 = V.y0, y1 = V.y1;
  const L = 38, R = 14, T = 12, Bm = 28, maxW = pl.maxW || 470, maxH = pl.maxH || 228;
  const ux = (maxW - L - R) / (x1 - x0), uy = (maxH - T - Bm) / (y1 - y0);
  const W = L + R + ux * (x1 - x0), H = T + Bm + uy * (y1 - y0);
  const xs = ux >= 24 ? 1 : ux >= 12 ? 2 : 5, ys = STEPS_N.find(st => st * uy >= 19) || 500;
  return { x0, x1, y0, y1, ux, uy, W, H, L, T, xs, ys, X:x => L + (x - x0) * ux, Y:y => T + (y1 - y) * uy, ix:px => x0 + (px - L) / ux, iy:py => y1 - (py - T) / uy };
}
const fmtA = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r); };
const CCOL = { e1:"#1d4ed8", e2:"#15803d" };
function planeSVG(pl, o){
  o = o || {};
  const g = planeGeom(pl), out = [], add = s => out.push(s);
  const PW = (g.x1 - g.x0) * g.ux, PH = (g.y1 - g.y0) * g.uy;
  add(`<rect x="${g.L}" y="${g.T}" width="${PW}" height="${PH}" fill="#fff"/>`);
  if(pl.minor){ for(let v = Math.ceil(g.x0 / pl.minor) * pl.minor; v <= g.x1 + 1e-9; v += pl.minor) add(`<line x1="${g.X(v)}" y1="${g.T}" x2="${g.X(v)}" y2="${g.Y(g.y0)}" stroke="#eef2f7" stroke-width="1"/>`); }
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x) add(`<line x1="${g.X(x)}" y1="${g.T}" x2="${g.X(x)}" y2="${g.Y(g.y0)}" stroke="${x % g.xs === 0 ? "#d5deea" : "#eef2f7"}" stroke-width="1"/>`);
  if(g.ys === 2) for(let y = Math.ceil(g.y0); y <= g.y1; y++) if(y % 2) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="#eef2f7" stroke-width="1"/>`);
  for(let y = Math.ceil(g.y0 / g.ys) * g.ys; y <= g.y1; y += g.ys) if(y) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="#d5deea" stroke-width="1"/>`);
  if(g.x0 <= 0 && g.x1 >= 0) add(`<line x1="${g.X(0)}" y1="${g.T}" x2="${g.X(0)}" y2="${g.Y(g.y0)}" stroke="#334155" stroke-width="1.8"/>`);
  if(g.y0 <= 0 && g.y1 >= 0) add(`<line x1="${g.L}" y1="${g.Y(0)}" x2="${g.X(g.x1)}" y2="${g.Y(0)}" stroke="#334155" stroke-width="1.8"/>`);
  const fs = 12.5;
  const ay = g.y0 <= 0 && g.y1 >= 0 ? g.Y(0) : g.Y(g.y0);
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x % g.xs === 0 && x !== 0 && x > g.x0 && x < g.x1) add(`<text x="${g.X(x)}" y="${Math.min(ay + fs + 4, g.Y(g.y0) + fs + 6)}" text-anchor="middle" font-size="${fs}" class="ax">${fmtA(x)}</text>`);
  const axx = g.x0 <= 0 && g.x1 >= 0 ? g.X(0) : g.L;
  const zy = g.y0 <= 0 && g.y1 >= 0 ? g.Y(0) : null;
  for(let y = Math.ceil(g.y0 / g.ys) * g.ys; y <= g.y1; y += g.ys) if(y !== 0 && !(zy != null && y < 0 && g.Y(y) - zy < fs * 1.5)) add(`<text x="${Math.max(axx - 5, g.L - 4)}" y="${g.Y(y) + fs * .35}" text-anchor="end" font-size="${fs}" class="ax">${fmtA(y)}</text>`);
  if(g.x0 <= 0 && g.x1 >= 0 && g.y0 <= 0 && g.y1 >= 0) add(`<text x="${g.X(0) - 5}" y="${g.Y(0) + fs + 2}" text-anchor="end" font-size="${fs}" class="ax">0</text>`);
  add(`<text x="${g.X(g.x1) - 3}" y="${ay - 6}" text-anchor="end" font-size="${fs + 2}" class="axL">x</text><text x="${axx + 6}" y="${g.T + fs + 2}" font-size="${fs + 2}" class="axL">y</text>`);
  add(`<clipPath id="cpc${o.id || 0}"><rect x="${g.L}" y="${g.T}" width="${PW}" height="${PH}"/></clipPath><g clip-path="url(#cpc${o.id || 0})">`);
  const span = g.y1 - g.y0;
  pl.curves.forEach((c, ci) => {
    const n = c.s.fn ? 260 : 2, pts = [];
    for(let i = 0; i <= n; i++){ const x = g.x0 + (g.x1 - g.x0) * i / n, y = spV(c.s, x); pts.push(y > g.y1 + span || y < g.y0 - span ? null : [g.X(x), g.Y(y)]); }
    let d = "", pen = false;
    pts.forEach(p => { if(!p){ pen = false; return; } d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); pen = true; });
    const wide = pl.curves.length === 2 && pl.curves[1].dash && ci === 0;
    add(`<path d="${d}" fill="none" stroke="${CCOL[c.col]}" stroke-width="${wide ? 7 : 3}" stroke-linecap="round" stroke-linejoin="round"${c.dash ? ' stroke-dasharray="9 7"' : ""} opacity="${wide ? .5 : 1}"/>`);
  });
  add(`</g>`);
  /* the answers, once settled */
  (o.ans || []).forEach(a => { const ax = g.X(a.x), ayy = g.Y(a.y); add(`<circle cx="${ax}" cy="${ayy}" r="9" fill="none" stroke="#16a34a" stroke-width="3"/><circle cx="${ax}" cy="${ayy}" r="3.5" fill="#16a34a"/>`); });
  /* the point picked */
  if(o.sel){ const sx = g.X(o.sel.x), sy = g.Y(o.sel.y), col = o.mark === true ? "#16a34a" : o.mark === false ? "#dc2626" : "#7c3aed";
    add(`<circle cx="${sx}" cy="${sy}" r="8" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.6"/><circle cx="${sx}" cy="${sy}" r="3.2" fill="${col}"/>`);
    const tx = sx + (sx > g.W - 90 ? -12 : 12), anc = sx > g.W - 90 ? "end" : "start";
    add(`<text x="${tx}" y="${sy - 10}" text-anchor="${anc}" font-size="14" class="selL" fill="${col}">(${fmtA(o.sel.x)}, ${fmtA(o.sel.y)})</text>`); }
  if(o.click) add(`<rect class="cpHit" x="${g.L}" y="${g.T}" width="${PW}" height="${PH}" fill="transparent"/>`);
  const aria = o.click ? ` role="application" tabindex="${o.locked ? -1 : 0}" aria-label="A grid: click a point, or use the arrow keys and Enter"` : ` role="img" aria-label="The graphs of the two sides"`;
  const leg = `<div class="cpLeg">${pl.curves.map(c => `<span class="lg ${c.col}"><i class="sw"></i><span class="nw">${LV("y")} = ${c.lab}</span></span>`).join("")}</div>`;
  return `<div class="cpBox"><svg class="cpSvg${o.click ? " click" : ""}" viewBox="0 0 ${g.W.toFixed(1)} ${g.H.toFixed(1)}" width="${g.W.toFixed(0)}" style="max-width:100%;height:auto"${aria}>${out.join("")}</svg>${leg}</div>`;
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const QZ = { levelKey:null, items:[], i:0 };
const cur = () => QZ.items[QZ.i];
const lv = () => LEVELS[QZ.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${it.hintText || (it.example ? "A worked example on other numbers is beside this: press Show me." : "Use the model if it helps: press Show me.")}</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  if(f.t === "num") return `<input class="cell ans${f.est ? " est" : ""}${m}" data-v="${f.base}" inputmode="${f.int ? "numeric" : "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="Your answer">`;
  if(f.t === "set"){
    const none = s.vals[f.base] === NONE_V;
    return `<span class="setWrap${m}"><input class="cell setIn${m}" data-v="${f.base}" data-set="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${none ? "No solution" : f.mode === "est" ? "like 1.4 or −2.6" : "like 3 or −3"}" value="${none ? "" : val(f.base)}"${ro || (none ? " readonly" : "")} aria-label="Every answer, in one box"><button type="button" class="noneB${none ? " on" : ""}" data-none="${f.base}"${locked ? " disabled" : ""} aria-pressed="${none}">No solution</button></span>`;
  }
  if(f.t === "iq"){
    const v = s.vals[f.base] || {}, R = [["lt", "&lt;"], ["le", "≤"], ["gt", "&gt;"], ["ge", "≥"]];
    const sg = R.map(([k, h]) => `<button type="button" class="iqB${v.rel === k ? " on" : ""}${locked && f.rel === k ? " right" : ""}" data-iq="${f.base}" data-r="${k}"${locked ? " disabled" : ""} aria-label="${RELW[k]}">${h}</button>`).join("");
    return `<span class="iqWrap${m}"><i class="lv">x</i><span class="iqS" role="group" aria-label="The sign">${sg}</span><input class="cell ans iqN${m}" data-v="${f.base}" data-iqn="1" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v.txt == null ? "" : esc(v.txt)}"${ro} aria-label="The number"></span>`;
  }
  if(f.t === "yn"){
    const b = (k, w) => `<button class="ynB${s.vals[f.base] === k ? " on" : ""}${s.marks && s.vals[f.base] === k ? (s.marks[i] ? " right" : " wrong") : ""}${locked && f.ans === k ? " right" : ""}" type="button" data-yn="${f.base}" data-k="${k}"${locked ? " disabled" : ""}>${w}</button>`;
    return `<span class="yn">${b("yes", "Yes")}${b("no", "No")}</span>`;
  }
  if(f.t === "cp"){
    const mk = s.marks ? s.marks[i] : null, showAns = locked && f.ans && !f.any;
    return `<span class="cpWrap${m}" data-cp="${f.base}">${planeSVG(f.plane, { click:!locked, locked, sel:s.vals[f.base], mark:mk, ans:showAns ? f.ans : null, id:"c" + f.base })}</span>`;
  }
  return "";
}
const fillF = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}${it.mcGrid ? " grid2" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  const cpF = s.fields.find(f => f.t === "cp");
  let h = it.lines.filter(L => !(cpF && L.trim() === `@F${cpF.base}@`)).map(L => `<div class="eqLine">${fillF(L, s)}</div>`).join("");
  s.fields.filter(f => f.t === "set").forEach(f => { h += `<div class="pvRow" data-pv="${f.base}"></div>`; });
  const locked = s.last || s.skipped;
  if(!locked){
    const sf = s.fields.find(f => f.t === "set");
    if(sf){
      h += `<div class="keys">` + [["±", "±"], ["√", "√"], ["∛", "∛"], ["or", " or "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}" aria-label="${k === "√" ? "square root" : k === "∛" ? "cube root" : k}">${k === "√" ? RAD("&#8202;&nbsp;") : k === "∛" ? RAD("&#8202;&nbsp;", 3) : k}</button>`).join("") + `</div>`;
      h += sf.mode === "est" ? `<div class="typeHint">Every answer, to 1 decimal place, like <span class="nw">1.4 or −2.6</span>.</div>`
        : sf.mode === "dec2" ? `<div class="typeHint">Every answer in one box, to 2 decimal places, like <span class="nw">2.65 or −2.65</span> (or <span class="nw">±2.65</span>).</div>`
        : `<div class="typeHint">Every answer in one box, like <span class="nw">3 or −3</span>, <span class="nw">±5</span>, <span class="nw">2 ± ${RAD("3")}</span> or <span class="nw">${RAD("10", 3)}</span>.</div>`;
    }
    else if(s.fields.some(f => f.t === "iq")) h += `<div class="typeHint">Choose the sign, then type the number: like <span class="nw">${LV("x")} &lt; 3</span>.</div>`;
    else if(s.fields.some(f => f.t === "cp")) h += `<div class="typeHint">Click a point where the grid lines meet (or use the arrow keys, then Enter).</div>`;
    else if(s.fields.some(f => f.t === "num")) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
  }
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${QZ.i + 1} / ${QZ.items.length}`;
  $("progressFill").style.width = (QZ.items.filter(x => x.settled).length / QZ.items.length * 100) + "%";
  const s = it.steps[0];
  const cpF = s.t === "fields" ? s.fields.find(f => f.t === "cp") : null;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.plane || it.story || /tvals|stWork/.test(it.working || "") ? " sm" : ""}">`;
  if(it.story) h += `<div class="storyBox">${it.story}</div>`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.plane){
    const right = cpF ? fieldHTML(s, cpF, s.fields.indexOf(cpF)) : `<div class="planeBox">${planeSVG(it.plane, { ans:(s.last || s.skipped) ? meetPts(it.own) : null, id:"v" })}</div>`;
    h += `<div class="planeRow"><div class="working">${it.working || ""}</div><div class="planeSide">${right}</div></div>`;
  }
  else if(it.working) h += `<div class="working">${it.working}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = clamp(it.mStep0 || 1, 1, limitStep()); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPlane(it);
  $("prevBtn").disabled = QZ.i === 0;
  $("nextBtn").innerHTML = QZ.i === QZ.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* the graph in the card gives way, so the whole card fits the screen (desktop only) */
function fitPlane(it){
  if(!it.plane || window.innerWidth <= 980 || fitPlane.busy) return;
  const over = document.documentElement.scrollHeight - window.innerHeight;
  const cur0 = it.plane.maxH || 228;
  let want = cur0;
  if(over > 0) want = Math.max(128, cur0 - over - 4);
  else if(cur0 < 228 && over < -24) want = Math.min(228, cur0 - over - 8);
  if(Math.abs(want - cur0) < 3) return;
  it.plane.maxH = want;
  fitPlane.busy = true; try { paint(); } finally { fitPlane.busy = false; }
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 55%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine:not(.cpLine), .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".eqC, .tvals, .stWork")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readSet(raw); el.innerHTML = r.err ? `<span class="pvE">${prettySet(raw)}</span>` : `reads as <span class="nw">${prettySet(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => {
      const j = +inp.dataset.v;
      if(inp.dataset.iqn) s.vals[j] = Object.assign({}, s.vals[j], { txt:inp.value }); else s.vals[j] = inp.value;
      inp.classList.remove("right", "wrong"); if(inp.dataset.set) pv(inp);
    });
    if(inp.dataset.set) pv(inp);
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-ins]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const inp = lastInput && !lastInput.readOnly && lastInput.dataset.set ? lastInput : card.querySelector("input[data-set]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
  card.querySelectorAll("[data-none]").forEach(b => b.addEventListener("click", () => {
    const j = +b.dataset.none, on = s.vals[j] === NONE_V;
    s.vals[j] = on ? "" : NONE_V;
    paint(); const inp = $("qCard").querySelector("input[data-set]:not([readonly])"); if(inp) inp.focus({ preventScroll:true });
  }));
  card.querySelectorAll("[data-iq]").forEach(b => b.addEventListener("click", () => {
    const j = +b.dataset.iq; s.vals[j] = Object.assign({}, s.vals[j], { rel:b.dataset.r });
    b.parentNode.querySelectorAll(".iqB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
    const inp = b.closest(".iqWrap").querySelector("input"); if(inp && !inp.value) inp.focus({ preventScroll:true });
  }));
  card.querySelectorAll("[data-yn]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.yn] = b.dataset.k;
    b.parentNode.querySelectorAll(".ynB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
  card.querySelectorAll("[data-cp]").forEach(w => {
    const j = +w.dataset.cp, f = s.fields[j];
    const redraw = focus => { w.classList.remove("right", "wrong"); w.innerHTML = planeSVG(f.plane, { click:true, sel:s.vals[j], id:"c" + j }); bindCp(); if(focus){ const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); } };
    const set = (x, y, focus) => { const g = planeGeom(f.plane); x = clamp(x, Math.ceil(g.x0), Math.floor(g.x1)); y = clamp(y, Math.ceil(g.y0), Math.floor(g.y1)); s.vals[j] = { x, y }; redraw(focus); };
    function bindCp(){
      const sv = w.querySelector("svg"); if(!sv) return;
      sv.addEventListener("click", e => {
        if(s.last || s.skipped) return;
        const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const m = sv.getScreenCTM(); if(!m) return;
        const p = pt.matrixTransform(m.inverse()), g = planeGeom(f.plane);
        set(Math.round(g.ix(p.x)), Math.round(g.iy(p.y)), true);
      });
      sv.addEventListener("keydown", e => {
        if(s.last || s.skipped) return;
        const g = planeGeom(f.plane), v = s.vals[j] || { x:Math.round((g.x0 + g.x1) / 2), y:Math.round((g.y0 + g.y1) / 2) };
        const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key];
        if(d){ e.preventDefault(); set(s.vals[j] ? v.x + d[0] : v.x, s.vals[j] ? v.y + d[1] : v.y, true); return; }
        if(e.key === "Enter"){ e.preventDefault(); check(); }
      });
    }
    bindCp();
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;     /* or the next paint restarts a model that was gated at Medium */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  let keep = S.step;
  /* a worked example on other numbers becomes this question's own board */
  if(it.real){ it.mq = it.real; it.R = it.real._R || derive(it.real); it.real = null; it.example = false; it.stop = "last"; it.mStep = 1; keep = 1; }
  loadModel(it, true);
  if(ok){ S.step = clamp(keep, 1, lastStep()); S.pr = 1; }
  else { S.step = lastStep(); S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }     /* a wrong first answer: the whole story */
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(QZ.i < QZ.items.length - 1){ QZ.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}
