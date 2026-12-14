
/* =====================================================================
   A PLANE IN THE CARD: the two lines, to read, to click on, to estimate from
   ===================================================================== */
function planeGeom(pl){
  const V = pl.view, fine = !!V.fine;
  const x0 = fine ? V.x0 : Math.floor(V.x0), x1 = fine ? V.x1 : Math.ceil(V.x1), y0 = fine ? V.y0 : Math.floor(V.y0), y1 = fine ? V.y1 : Math.ceil(V.y1);
  const L = 34, R = 14, T = 12, Bm = 28, maxW = pl.maxW || 330, maxH = pl.maxH || 280;
  const u = Math.min((maxW - L - R) / (x1 - x0), (maxH - T - Bm) / (y1 - y0));
  const W = L + R + u * (x1 - x0), H = T + Bm + u * (y1 - y0);
  return { x0, x1, y0, y1, u, W, H, L, T, X:x => L + (x - x0) * u, Y:y => T + (y1 - y) * u, ix:px => x0 + (px - L) / u, iy:py => y1 - (py - T) / u, snap:pl.snap || 1 };
}
const fmtA = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? "−" : "") + Math.abs(r); };
function planeSVG(pl, o){
  o = o || {};
  const g = planeGeom(pl), out = [];
  const add = s => out.push(s);
  const lab = g.u >= 24 ? 1 : g.u >= 13 ? 2 : 5;
  add(`<rect x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}" fill="#fff"/>`);
  if(pl.minor){ for(let v = Math.ceil(g.x0 / pl.minor) * pl.minor; v <= g.x1 + 1e-9; v += pl.minor) add(`<line x1="${g.X(v)}" y1="${g.T}" x2="${g.X(v)}" y2="${g.Y(g.y0)}" stroke="#eef2f7" stroke-width="1"/>`);
    for(let v = Math.ceil(g.y0 / pl.minor) * pl.minor; v <= g.y1 + 1e-9; v += pl.minor) add(`<line x1="${g.L}" y1="${g.Y(v)}" x2="${g.X(g.x1)}" y2="${g.Y(v)}" stroke="#eef2f7" stroke-width="1"/>`); }
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) add(`<line x1="${g.X(x)}" y1="${g.T}" x2="${g.X(x)}" y2="${g.Y(g.y0)}" stroke="${x === 0 ? "#334155" : "#dbe3ee"}" stroke-width="${x === 0 ? 1.8 : 1}"/>`);
  for(let y = Math.ceil(g.y0); y <= g.y1; y++) add(`<line x1="${g.L}" y1="${g.Y(y)}" x2="${g.X(g.x1)}" y2="${g.Y(y)}" stroke="${y === 0 ? "#334155" : "#dbe3ee"}" stroke-width="${y === 0 ? 1.8 : 1}"/>`);
  const fs = clamp(g.u * .5, 11, 14);
  for(let x = Math.ceil(g.x0); x <= g.x1; x++) if(x % lab === 0) add(`<text x="${g.X(x)}" y="${g.Y(g.y0) + fs + 6}" text-anchor="middle" font-size="${fs}" class="ax">${fmtA(x)}</text>`);
  for(let y = Math.ceil(g.y0); y <= g.y1; y++) if(y % lab === 0) add(`<text x="${g.L - 6}" y="${g.Y(y) + fs * .35}" text-anchor="end" font-size="${fs}" class="ax">${fmtA(y)}</text>`);
  add(`<text x="${g.X(g.x1) - 2}" y="${g.Y(g.y0) - 6}" text-anchor="end" font-size="${fs + 2}" class="axL">x</text><text x="${g.L + 6}" y="${g.T + fs + 2}" font-size="${fs + 2}" class="axL">y</text>`);
  add(`<clipPath id="cpc${o.id || 0}"><rect x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}"/></clipPath><g clip-path="url(#cpc${o.id || 0})">`);
  const tags = [], mt = pl.lines.length === 2 ? meet(pl.lines[0].e, pl.lines[1].e) : {}, cx = mt.x ? [g.X(qv(mt.x)), g.Y(qv(mt.y))] : null;
  pl.lines.forEach((ln, li) => {
    const r = abcF(ln.e); let p1, p2;
    if(Math.abs(r.b) > 1e-12){ p1 = [g.x0 - 1, (r.c - r.a * (g.x0 - 1)) / r.b]; p2 = [g.x1 + 1, (r.c - r.a * (g.x1 + 1)) / r.b]; }
    else { const x = r.c / r.a; p1 = [x, g.y0 - 1]; p2 = [x, g.y1 + 1]; }
    const same = mt.all && li === 1, wide = mt.all && li === 0;
    add(`<line x1="${g.X(p1[0])}" y1="${g.Y(p1[1])}" x2="${g.X(p2[0])}" y2="${g.Y(p2[1])}" stroke="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="${wide ? 7 : 3}" stroke-linecap="round"${same ? ' stroke-dasharray="9 7"' : ""} opacity="${wide ? .55 : 1}"/>`);
    /* a tag where the line is inside the frame, away from the crossing and the other tag */
    let best = null;
    const cand = []; for(let t = .9; t >= .1; t -= .04) cand.push(t);
    for(const t of cand){
      const x = lerp(p1[0], p2[0], t), y = lerp(p1[1], p2[1], t), px = g.X(x), py = g.Y(y);
      if(px < g.L + 16 || px > g.X(g.x1) - 16 || py < g.T + 34 || py > g.Y(g.y0) - 8) continue;
      if(cx && Math.hypot(px - cx[0], py - cx[1]) < 56) continue;
      if(tags.some(q => Math.hypot(q[0] - px, q[1] - py) < 34)) continue;
      best = [px, py]; break;
    }
    if(best){ tags.push(best); }
    ln._tag = best;
  });
  add(`</g>`);
  pl.lines.forEach(ln => { if(ln._tag) add(`<g class="ltag"><circle cx="${ln._tag[0]}" cy="${ln._tag[1] - 15}" r="10.5" fill="#fff" stroke="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" stroke-width="1.6"/><text x="${ln._tag[0]}" y="${ln._tag[1] - 10.5}" text-anchor="middle" font-size="13" fill="${ln.col === "e1" ? "#1d4ed8" : "#15803d"}" font-weight="800">${ln.tag}</text></g>`); });
  /* the answer, once settled */
  if(o.ans && o.ans.x != null){ const ax = g.X(o.ans.x), ay = g.Y(o.ans.y); add(`<circle cx="${ax}" cy="${ay}" r="9" fill="none" stroke="#16a34a" stroke-width="3"/><circle cx="${ax}" cy="${ay}" r="3.5" fill="#16a34a"/>`); }
  /* the point picked */
  if(o.sel){ const sx = g.X(o.sel.x), sy = g.Y(o.sel.y), col = o.mark === true ? "#16a34a" : o.mark === false ? "#dc2626" : "#7c3aed";
    add(`<circle cx="${sx}" cy="${sy}" r="8" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.6"/><circle cx="${sx}" cy="${sy}" r="3.2" fill="${col}"/>`);
    const tx = sx + (sx > g.W - 90 ? -12 : 12), anc = sx > g.W - 90 ? "end" : "start";
    add(`<text x="${tx}" y="${sy - 10}" text-anchor="${anc}" font-size="14" class="selL" fill="${col}">(${fmtA(o.sel.x)}, ${fmtA(o.sel.y)})</text>`); }
  if(o.click) add(`<rect class="cpHit" x="${g.L}" y="${g.T}" width="${(g.x1 - g.x0) * g.u}" height="${(g.y1 - g.y0) * g.u}" fill="transparent"/>`);
  const aria = o.click ? ` role="application" tabindex="${o.locked ? -1 : 0}" aria-label="A grid: click a point, or use the arrow keys and Enter"` : ` role="img" aria-label="The graphs of the two equations"`;
  return `<svg class="cpSvg${o.click ? " click" : ""}" viewBox="0 0 ${g.W.toFixed(1)} ${g.H.toFixed(1)}" width="${g.W.toFixed(0)}" style="max-width:100%;height:auto"${aria}>${out.join("")}</svg>`;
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
  if(f.t === "eq2") return `<span class="eqWrap"><input class="cell eqIn${m}" data-v="${f.base}" data-eq="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="like ${f.form === "x" ? "x = 7 − 2y" : f.form ? "y = 7 − 3x" : "2x + 3y = 12"}" value="${val(f.base)}"${ro} aria-label="An equation in x and y"><span class="pv" data-pv="${f.base}"></span></span>`;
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
  const locked = s.last || s.skipped;
  if(!locked){
    if(s.fields.some(f => f.t === "eq2")){
      h += `<div class="keys">` + [["x", "x"], ["y", "y"], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "], ["=", " = "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${/^[xy]$/.test(k) ? `<i>${k}</i>` : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type it like <span class="nw">2x + 3y = 12</span> or <span class="nw">y = 7 − 3x</span>. A fraction: <span class="nw">(7 − 3x)/2</span>.</div>`;
    } else if(s.fields.some(f => f.t === "cp")) h += `<div class="typeHint">Click a point where the grid lines meet (or use the arrow keys, then Enter).</div>`;
    else if(s.fields.some(f => f.est)) h += `<div class="typeHint">To one decimal place, like <span class="nw">1.4</span> or <span class="nw">−2.6</span>.</div>`;
    else if(s.fields.some(f => f.t === "num" && !f.int)) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.plane || it.story || /tvals|stWork|rcpts/.test(it.working || "") ? " sm" : ""}">`;
  if(it.story) h += `<div class="storyBox">${it.story}</div>`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.plane){
    const right = cpF ? fieldHTML(s, cpF, s.fields.indexOf(cpF)) : `<div class="planeBox">${planeSVG(it.plane, { ans:(s.last || s.skipped) && it.pair ? { x:qv(it.pair.X), y:qv(it.pair.Y) } : null, id:"v" })}</div>`;
    h += `<div class="planeRow"><div class="working">${it.working || ""}</div><div class="planeSide">${right}</div></div>`;
  }
  else if(it.working) h += `<div class="working">${it.working}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`) + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; S.step = 1; S.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  $("prevBtn").disabled = QZ.i === 0;
  $("nextBtn").innerHTML = QZ.i === QZ.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 55%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine:not(.cpLine), .working").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".pairEq, .tvals, .stWork")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readEq2(raw); el.innerHTML = r.err ? `<span class="pvE">${prettyLine(raw)}</span>` : `reads as <span class="nw">${prettyLine(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); if(inp.dataset.eq) pv(inp); });
    if(inp.dataset.eq) pv(inp);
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
      const inp = lastInput && !lastInput.readOnly ? lastInput : card.querySelector("input[data-eq]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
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
  const keep = S.step;
  loadModel(it, true);
  if(it.example){ S.step = clamp(keep, 1, limitStep()); S.pr = 1; return; }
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
