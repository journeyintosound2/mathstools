
/* =====================================================================
   THE CARD — one question, one answer: a choice, boxes to type in, a
   point to click on a grid, a similarity statement to build, and at
   Sweet and Mild a plan with a ruler to drag.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).replace(/^The /, "").replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model: ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.frac ? "text" : f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));

/* ---------- a point to click on a grid ---------- */
function gridHTML(it, s){
  const locked = s.last || s.skipped;
  const o = Object.assign({}, s.gridO, { sel:s.sel, selBad:s.marked && s.sel && !(s.sel[0] === s.ans[0] && s.sel[1] === s.ans[1]), right:locked ? s.ans : null, cursor:locked ? null : s.cur,
    pick:!locked, aria:`A grid: click where ${s.gridO.L[s.gridO.ask]}′ goes` });
  if(locked){ o.image = true; o.imageDash = true; }
  return GF.grid(o).svg;
}
/* ---------- a similarity statement: △ABC ~ △[ ][ ][ ] ---------- */
function stmtHTML(it, s){
  const locked = s.last || s.skipped, sym = s.tri ? "△" : "";
  const slot = i => { const l = s.sel[i], mk = s.marks ? (s.marks[i] ? " right" : " wrong") : "";
    return `<button class="sSlot${l ? " full" : ""}${i === s.sel.findIndex(x => !x) || (!s.sel.some(x => !x) && i === s.sel.length && !l) ? " next" : ""}${mk}" type="button" data-slot="${i}"${locked ? " disabled" : ""} aria-label="Corner ${i + 1} of the second figure${l ? ": " + l : ""}">${l || ""}</button>`; };
  while(s.sel.length < s.ans.length) s.sel.push(null);
  let h = `<div class="stmtRow" tabindex="${locked ? -1 : 0}" aria-label="The similarity statement: type the letters, or click them">`
    + `<span class="sFirst">${sym}${PTN(s.fname)}</span><span class="sSim">~</span><span class="sSecond">${sym}${s.ans.map((_, i) => slot(i)).join("")}</span></div>`;
  if(!locked){
    const used = new Set(s.sel.filter(Boolean));
    h += `<div class="sChips">` + s.letters.map(l => `<button class="sChip${used.has(l) ? " used" : ""}" type="button" data-chip="${l}"${used.has(l) ? " disabled" : ""}>${l}</button>`).join("")
      + `<button class="sClear" type="button" data-sclear title="Clear the statement">Clear</button></div>`
      + `<div class="typeHint">Click the letters in order (or type them). Click a corner of the statement to take its letter out.</div>`;
  } else if(!s.first) h += `<div class="sKey">${sym}${PTN(s.fname)} ~ ${sym}${PTN(s.ans.join(""))}</div>`;
  return h;
}
/* ---------- a plan with a ruler to drag ---------- */
function rulerHTML(it){
  const R0 = it.ruler, P = PLANS[R0.pid], s = it.steps[0], locked = s.last || s.skipped;
  return GF.plan({ plan:P, n:R0.n, edge:R0.e, scale:true, bar:true, scaleText:ratioText(R0.n), barLab:R0.bar, s:38, ruler:R0.r, rulerOn:!locked, answer:locked && s.first,
    lenLabel:locked ? `${vs(Math.round(Math.hypot(R0.e.b[0] - R0.e.a[0], R0.e.b[1] - R0.e.a[1]) * 10) / 10)} cm` : null, aria:`${P.title}, with a ruler to drag` }).svg;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "pt"){
    const locked = s.last || s.skipped;
    return `<div class="gridIn${locked ? " locked" : ""}" tabindex="${locked ? -1 : 0}" aria-label="The grid: click a point, or use the arrow keys and Enter">${gridHTML(it, s)}</div>`
      + (locked ? "" : `<div class="typeHint">Click a point where the grid lines cross (or use the arrow keys, then Enter). Then Check.</div>`);
  }
  if(s.t === "stmt") return stmtHTML(it, s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(it.ruler) h += `<div class="typeHint">Drag the ruler; turn it with the round handle (or R). Arrow keys move it 1 mm. Put its 0 on one end of the pink line.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${s.fields.some(f => f.frac) ? " (a scale factor can be a fraction, like 3/2)" : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else if(f0.frac) h += `<div class="typeHint">A whole number, a decimal or a fraction (like 3/2).</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return `<div class="ansBlock">${h}</div>`;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const gridA = s.t === "pt";
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${gridA ? " gridAns" : ""}${it.ruler ? " rulerQ" : ""}${it.pic || gridA || it.ruler ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.ruler) h += `<div class="qPic planIn">${rulerHTML(it)}</div>`;
  else if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  const svg = [...card.querySelectorAll(".qPic > svg, .gridIn > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(150, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall: the choices go beside the picture */
  if(!side && body0 && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && svg && svg.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
}
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "pt") bindGrid();
  if(s.t === "stmt") bindStmt();
  if(it.ruler) bindRuler();
}
/* ---------- the grid: click a lattice point, or move a cursor with the arrow keys ---------- */
function bindGrid(focus){
  const it = cur(), s = it.steps[0], box = $("qCard").querySelector(".gridIn");
  if(!box || s.last || s.skipped) return;
  const svg = box.querySelector("svg"), g = GF.gridGeo(s.gridO);
  const redraw = () => { box.innerHTML = gridHTML(it, s); bindGrid(true); };
  const toPt = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); const q = m ? pt.matrixTransform(m.inverse()) : { x:0, y:0 }; return g.inv(q.x, q.y); };
  const inB = p => p[0] >= g.i0 && p[0] <= g.i1 && p[1] >= g.j0 && p[1] <= g.j1;
  svg.addEventListener("click", e => { const p = toPt(e); if(!inB(p)) return; s.sel = p; s.cur = p; s.nudgeText = null; s.marked = false; redraw(); setPrompt("", ""); });
  svg.addEventListener("pointermove", e => { if(e.pointerType !== "mouse") return; const p = toPt(e); const c = svg.querySelector(".gHov");
    if(!inB(p)){ if(c) c.remove(); return; }
    const x = g.X(p[0]), y = g.Y(p[1]);
    if(c){ c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); }
    else svg.insertAdjacentHTML("beforeend", `<circle class="gHov" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="rgba(13,148,136,.25)" stroke="#0d9488" stroke-width="1.5" pointer-events="none"/>`); });
  svg.addEventListener("pointerleave", () => { const c = svg.querySelector(".gHov"); if(c) c.remove(); });
  box.onkeydown = e => {
    const mv = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key];
    if(mv){ e.preventDefault(); const c = s.cur || [0, 0]; const p = [clamp(c[0] + mv[0], g.i0, g.i1), clamp(c[1] + mv[1], g.j0, g.j1)]; s.cur = p; redraw(); return; }
    if(e.key === "Enter" || e.key === " "){
      e.preventDefault();
      if(s.cur && !(s.sel && s.sel[0] === s.cur[0] && s.sel[1] === s.cur[1])){ s.sel = s.cur.slice(); s.marked = false; s.nudgeText = null; redraw(); setPrompt("", ""); }
      else if(s.sel) check();
    }
  };
  if(focus) box.focus({ preventScroll:true });
}
/* ---------- the statement: click (or type) the letters in order ---------- */
function bindStmt(){
  const it = cur(), s = it.steps[0], card = $("qCard");
  if(s.last || s.skipped) return;
  const redraw = () => { const row = card.querySelector(".stmtRow"), had = document.activeElement === row;
    const wrap = document.createElement("div"); wrap.innerHTML = stmtHTML(it, s);
    const old = [...card.querySelectorAll(".stmtRow, .sChips, .typeHint")];
    old[0].insertAdjacentHTML("beforebegin", wrap.innerHTML); old.forEach(el => el.remove());
    bindStmt(); if(had) card.querySelector(".stmtRow").focus({ preventScroll:true }); };
  const put = l => { const i = s.sel.findIndex(x => !x); if(i < 0 || s.sel.includes(l)) return; s.sel[i] = l; s.marks = null; s.nudgeText = null; redraw(); setPrompt("", ""); };
  card.querySelectorAll("[data-chip]").forEach(b => b.addEventListener("click", () => put(b.dataset.chip)));
  card.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => { s.sel[+b.dataset.slot] = null; s.marks = null; redraw(); }));
  const cl = card.querySelector("[data-sclear]"); if(cl) cl.addEventListener("click", () => { s.sel = s.sel.map(() => null); s.marks = null; redraw(); });
  const row = card.querySelector(".stmtRow");
  row.onkeydown = e => {
    const L = e.key.length === 1 ? e.key.toUpperCase() : "";
    if(L && s.letters.includes(L)){ e.preventDefault(); put(L); return; }
    if(e.key === "Backspace"){ e.preventDefault(); let i = s.sel.length - 1; while(i >= 0 && !s.sel[i]) i--; if(i >= 0){ s.sel[i] = null; s.marks = null; redraw(); } return; }
    if(e.key === "Enter"){ e.preventDefault(); check(); }
  };
}
/* ---------- the ruler: drag it, turn it, snap its 0 to the ends of the pink line ---------- */
function bindRuler(){
  const it = cur(), s = it.steps[0], box = $("qCard").querySelector(".planIn");
  if(!box || s.last || s.skipped) return;
  const R0 = it.ruler, P = PLANS[R0.pid], svg = box.querySelector("svg"), g = GF.planGeo({ plan:P, scale:true, bar:true, s:38, ruler:R0.r });
  const rg = () => svg.querySelector(".ruler");
  const setT = () => { const r = R0.r, el = rg(); if(el) el.setAttribute("transform", `translate(${g.X(r.x).toFixed(1)} ${g.Y(r.y).toFixed(1)}) rotate(${(-r.a).toFixed(1)})`); };
  const toCm = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); const q = m ? pt.matrixTransform(m.inverse()) : { x:0, y:0 }; return g.toCm(q.x, q.y); };
  const E2 = R0.e, ends = [E2.a, E2.b];
  const norm = a => ((a % 360) + 360) % 360;
  function snap(){
    const r = R0.r;
    /* the 0 near an end of the pink line: on it */
    for(let i = 0; i < 2; i++){ const p = ends[i]; if(Math.hypot(r.x - p[0], r.y - p[1]) < .28){ r.x = p[0]; r.y = p[1];
      /* and pointing along the line: along it */
      const q = ends[1 - i], dir = norm(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI);
      if(Math.abs(((norm(r.a) - dir + 540) % 360) - 180) < 9) r.a = dir;
      return; } }
    /* otherwise the angle snaps to a quarter turn when it is close */
    const q4 = Math.round(norm(r.a) / 90) * 90; if(Math.abs(norm(r.a) - q4) < 5) r.a = q4 % 360;
  }
  const keepIn = () => { const r = R0.r; r.x = clamp(r.x, -1, P.w + 2); r.y = clamp(r.y, -4, P.h + .5); };
  let dg = null;
  svg.addEventListener("pointerdown", e => {
    const el = rg(); if(!el || !el.contains(e.target)) return;
    e.preventDefault();
    const c = toCm(e), turn = !!e.target.closest(".rTurn");
    dg = turn ? { turn:true } : { dx:c[0] - R0.r.x, dy:c[1] - R0.r.y };
    try{ svg.setPointerCapture(e.pointerId); } catch(err){}
    el.classList.add("drag");
  });
  svg.addEventListener("pointermove", e => {
    if(!dg) return;
    const c = toCm(e), r = R0.r;
    if(dg.turn) r.a = norm(Math.atan2(c[1] - r.y, c[0] - r.x) * 180 / Math.PI);
    else { r.x = c[0] - dg.dx; r.y = c[1] - dg.dy; }
    keepIn(); snap(); setT();
  });
  const up = () => { if(!dg) return; dg = null; const el = rg(); if(el) el.classList.remove("drag"); snap(); setT(); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  const el = rg();
  if(el) el.addEventListener("keydown", e => {
    const st = e.shiftKey ? 1 : .1, r = R0.r, mv = { ArrowLeft:[-st, 0], ArrowRight:[st, 0], ArrowUp:[0, st], ArrowDown:[0, -st] }[e.key];
    if(mv){ e.preventDefault(); r.x = Math.round((r.x + mv[0]) * 10) / 10; r.y = Math.round((r.y + mv[1]) * 10) / 10; keepIn(); setT(); return; }
    if(e.key === "r" || e.key === "R"){ e.preventDefault(); e.stopPropagation(); /* clockwise: a ruler lying flat turns to point down the page, where there is room */ r.a = norm(Math.round(r.a / 90) * 90 + (e.shiftKey ? 90 : -90)); setT(); }
  });
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .gridIn[tabindex='0'], .stmtRow[tabindex='0']");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq || Q.levelKey === "spicy") return;
  const keep = MS.step;
  loadModel(it, true);
  if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.marked = true;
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
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height && window.innerWidth > 700) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
