
/* =====================================================================
   THE CARD — one question, one answer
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
  if(f.t === "surd") return `<input class="cell ans surd${m}" data-v="${f.base}" data-ty="surd" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer, exactly">`
    + (locked ? "" : `<button class="rtKey" type="button" data-rt="${f.base}" title="Type a square root sign" aria-label="Square root sign">√</button>`);
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
/* the triangle that IS the answer: pick a side */
function triHTML(s){
  const locked = s.last || s.skipped;
  return PY.tri(Object.assign({}, s.tri, { pick:true, sel:s.sel, bad:s.badSel, right:locked ? s.ans : null, aria:"A right-angled triangle: click a side" }));
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "pick"){
    const locked = s.last || s.skipped;
    return `<div class="triIn${locked ? " locked" : ""}">${triHTML(s)}</div>` + (locked ? "" : `<div class="typeHint">Click the side (or tab to it and press Enter).</div>`);
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(s.surd) h += `<div class="typeHint">Give the exact value with a square root sign: press the √ key (or type sqrt), then the number.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `: ${dpWord(f0.dp)} where it says ≈` : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  h = `<div class="ansBlock">${h}</div>`;
  return h;
}
/* the puzzle: drawn from the tool's own pieces, each moved by its offset (px of the drawing) */
const puzOpts = it => ({ labels:it.puzLabels, aria:"The squares on the sides of a right-angled triangle. Drag the pieces into the purple square." });
function puzHTML(it){
  const P = it.puz, G = it.puzG || (it.puzG = PY.puzGeo(P.a, P.b, 460, 340));
  const n = P.placed.filter(Boolean).length;
  if(P.done) return `<div class="qPic puzDone">${PY.puzSVG(G, null, Object.assign(puzOpts(it), { key:true }))}</div>`;
  return `<div class="puzIn">${PY.puzSVG(G, P, puzOpts(it))}</div>`
    + `<div class="puzBar"><span class="puzCount"><b>${n}</b> of 5 in place</span><button class="puzHelp" type="button" data-puzhelp>Do it for me</button></div>`
    + `<div class="typeHint">Each piece slides without turning: its square corner goes into a corner of the purple square, and the small square fills the middle. Keyboard: Tab to a piece, then Enter.</div>`;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const puzOn = !!(it.puz && !it.puz.done);
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const triA = s.t === "pick";
  let h = `<div class="qBody${s.t === "mc" && !puzOn ? " isMC" : ""}${qLen > 130 ? " long" : ""}${triA ? " triAns" : ""}${it.pic || triA || it.puz ? " withPic" : ""}${puzOn ? " puzzle" : ""}">`;
  if(puzOn){
    h += `<div class="qText">${it.qPuz}</div>` + puzHTML(it) + `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  } else {
    if(it.q) h += `<div class="qText">${it.q}</div>`;
    if(it.puz) h += puzHTML(it);
    else if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
    h += answerHTML(it, s);
    h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
      + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
    h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  }
  $("qCard").innerHTML = h;
  if(puzOn) setPrompt(it.puz.msg || "", it.puz.msg ? "hint" : ""); else feedback(it);
  bindCard();
  if(puzOn) bindPuz();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* ---------- the puzzle: drag (or Tab and Enter) each piece into the square on the hypotenuse ---------- */
function puzRedraw(){
  const it = cur(), box = $("qCard").querySelector(".puzIn"); if(!box) return;
  box.innerHTML = PY.puzSVG(it.puzG, it.puz, puzOpts(it));
  const c = $("qCard").querySelector(".puzCount"); if(c) c.innerHTML = `<b>${it.puz.placed.filter(Boolean).length}</b> of 5 in place`;
  bindPuz();
}
function puzFinish(it){
  const P = it.puz;
  P.done = true; P.msg = null;
  if(!P.helped && !P.keyed) confetti(.45);
  paint();
  setPrompt(P.helped ? "The pieces fill the square on the hypotenuse. Now the question." : "<b>It fits!</b> No gaps, no overlaps. Now the question.", P.helped ? "hint" : "good");
  focusAnswer();
}
function puzPlace(i, force){
  const it = cur(), P = it.puz, G = it.puzG, T = G.pieces[i].T, o = P.off[i];
  const d = Math.hypot(o[0] - T[0], o[1] - T[1]);
  if(force || d <= G.tol){
    P.off[i] = T.slice(); P.placed[i] = true; if(force) P.keyed = true;
    P.msg = null;
  } else {
    /* near another corner of the purple square? it isn't the right one for this piece */
    const near = G.pieces.some((pc, j) => j !== i && Math.hypot(o[0] - (pc.T[0] + pc.pts[0][0] - G.pieces[i].pts[0][0]), o[1] - (pc.T[1] + pc.pts[0][1] - G.pieces[i].pts[0][1])) < G.tol * 2);
    P.msg = near ? "That corner is shaped for a different piece. Try another corner: the pieces never turn." : null;
  }
  if(P.placed.every(Boolean)){ puzFinish(it); return; }
  puzRedraw();
  setPrompt(P.msg || "", P.msg ? "hint" : "");
}
function bindPuz(){
  const it = cur(), P = it && it.puz, box = $("qCard").querySelector(".puzIn"); if(!box || !P || P.done) return;
  const svg = box.querySelector("svg"), G = it.puzG;
  const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x:0, y:0 }; };
  const clampOff = (i, o) => {
    const c = G.pieces[i].pts.reduce((a, p) => [a[0] + p[0] / G.pieces[i].pts.length, a[1] + p[1] / G.pieces[i].pts.length], [0, 0]);
    return [clamp(c[0] + o[0], 4, G.W - 4) - c[0], clamp(c[1] + o[1], 4, G.H - 4) - c[1]];
  };
  let drag = null;
  svg.querySelectorAll(".pzP:not(.placed)").forEach(g => {
    const i = +g.dataset.i;
    g.addEventListener("pointerdown", e => {
      e.preventDefault();
      const p = toSvg(e); drag = { i, x0:p.x, y0:p.y, o0:P.off[i].slice() };
      try{ g.setPointerCapture(e.pointerId); } catch(err){}
      g.classList.add("drag"); svg.appendChild(g);
    });
    g.addEventListener("pointermove", e => {
      if(!drag || drag.i !== i) return;
      const p = toSvg(e); P.off[i] = clampOff(i, [drag.o0[0] + p.x - drag.x0, drag.o0[1] + p.y - drag.y0]);
      g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`);
    });
    const up = () => { if(!drag || drag.i !== i) return; drag = null; g.classList.remove("drag"); puzPlace(i); };
    g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    g.addEventListener("keydown", e => {
      const st = 6, mv = { ArrowLeft:[-st, 0], ArrowRight:[st, 0], ArrowUp:[0, -st], ArrowDown:[0, st] }[e.key];
      if(mv){ e.preventDefault(); P.off[i] = clampOff(i, [P.off[i][0] + mv[0], P.off[i][1] + mv[1]]); g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`); return; }
      if(e.key === "Enter" || e.key === " "){
        e.preventDefault(); puzPlace(i, true);
        const nx = $("qCard").querySelector(".pzP:not(.placed)"); if(nx) nx.focus({ preventScroll:true });
      }
    });
  });
  const hb = $("qCard").querySelector("[data-puzhelp]");
  if(hb) hb.addEventListener("click", () => puzAuto(it));
}
/* "Do it for me": every piece left slides home */
function puzAuto(it){
  const P = it.puz, G = it.puzG; if(P.done || P.anim) return;
  P.helped = true; P.anim = true;
  const from = P.off.map(o => o.slice()), t0 = performance.now(), dur = reduceMotion ? 0 : 1100;
  const box = $("qCard").querySelector(".puzIn");
  (function step(now){
    const k = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    G.pieces.forEach((pc, i) => { if(!P.placed[i]) P.off[i] = [from[i][0] + (pc.T[0] - from[i][0]) * e, from[i][1] + (pc.T[1] - from[i][1]) * e]; });
    if(box && document.contains(box)) box.querySelectorAll(".pzP").forEach(g => { const i = +g.dataset.i; g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`); });
    if(k < 1 && cur() === it){ requestAnimationFrame(step); return; }
    P.anim = false; P.placed = P.placed.map(() => true); P.off = G.pieces.map(pc => pc.T.slice());
    if(cur() === it) puzFinish(it); else P.done = true;
  })(t0);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its graph gives up the room (never below 200px) */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit, .triIn > svg, .puzIn > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  const rep = [...card.querySelectorAll(".qPic .pcRep, .qPic .pcTab")].find(e => e.getClientRects().length);
  if(rep) rep.style.removeProperty("--rf");
  if(window.innerWidth <= 980) return;
  /* a report or a table shrinks its type first (down to 11px): the graph inside a report shrinks with it */
  if(rep) for(let f = 14; f >= 11 && document.documentElement.scrollHeight - window.innerHeight > 0; f--) rep.style.setProperty("--rf", f + "px");
  /* the cards stretch to the same row height, so what counts is what is inside them: both must end where the page allows */
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(120, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && pic && pic.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  /* still a few pixels over (long choices on a plain card): tighter type, then tighter again */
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
  card.querySelectorAll("[data-rt]").forEach(btn => {
    btn.addEventListener("mousedown", e => e.preventDefault());
    btn.addEventListener("click", () => {
      const inp = card.querySelector(`input[data-v="${btn.dataset.rt}"]`); if(!inp || inp.readOnly) return;
      const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a;
      inp.value = inp.value.slice(0, a) + "√" + inp.value.slice(b); s.vals[+inp.dataset.v] = inp.value;
      inp.focus(); try{ inp.setSelectionRange(a + 1, a + 1); } catch(e){}
      inp.classList.remove("right", "wrong");
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  bindTri();
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function bindTri(focusG){
  const it = cur(), s = it.steps[0], box = $("qCard").querySelector(".triIn");
  if(!box || s.last || s.skipped) return;
  const redraw = g => { box.innerHTML = triHTML(s); bindTri(g); };
  box.querySelectorAll(".tSide").forEach(el => {
    const g = el.dataset.g;
    const act = () => { s.sel = g; s.badSel = null; s.nudgeText = null; redraw(g); setPrompt("", ""); };
    el.addEventListener("click", act);
    el.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); act(); } });
  });
  if(focusG){ const el = box.querySelector(`.tSide[data-g="${focusG}"]`); if(el) el.focus({ preventScroll:true }); }
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .triIn .tSide");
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
  if(s.last || s.skipped || (it.puz && !it.puz.done)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "pick" && !res.ok) s.badSel = s.sel;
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
  if(it.puz && !it.puz.done){ it.puz.done = true; it.puz.helped = true; it.puz.placed = it.puz.placed.map(() => true); if(it.puzG) it.puz.off = it.puzG.pieces.map(pc => pc.T.slice()); }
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
