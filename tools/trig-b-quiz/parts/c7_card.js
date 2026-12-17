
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
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function gapsHTML(s){
  const locked = s.last || s.skipped;
  return `<div class="gapS">` + s.tpl.split(/@G(\d+)@/).map((part, k) => {
    if(k % 2 === 0) return part;
    const j = +part, g = s.gaps[j], v = s.vals[j], m = markCls(s, j);
    return `<select class="gapSel${m}${v == null || v === "" ? " empty" : ""}" data-g="${j}" aria-label="gap ${j + 1}"${locked ? " disabled" : ""}><option value="">choose…</option>${g.opts.map((o, i) => `<option value="${i}"${String(v) === String(i) ? " selected" : ""}>${o}</option>`).join("")}</select>`;
  }).join("") + `</div>`;
}
/* a true bearing: the compass rose to drag (and the box to type three digits); once settled, the answer in green */
const roseSVG = (s, o) => PB.rose(Object.assign({ r:100, ticks:10, step5:s.snap === 5, ray:s.ref, aria:"A compass rose to set a bearing" }, o || {}));
/* the pointer's bearing in words, for the readout under the rose: true (three digits) or compass form; due north, east, south and west by name */
const ptrWords = (s, v) => v == null ? "–" : v % 90 === 0 ? `due ${["north", "east", "south", "west"][v / 90]} (${tb(v)})` : s.readout === "comp" ? compS(v) : tb(v);
const readHTML = s => s.readout && !(s.last || s.skipped) ? `<div class="roseRead" aria-live="polite">your pointer: <b>${ptrWords(s, s.ptr)}</b></div>` : "";
function bearHTML(s){
  const locked = s.last || s.skipped, ok = s.first === true || s.last;
  let h = `<div class="bearIn${s.rose ? "" : " noRose"}${locked ? " locked" : ""}">`;
  if(s.rose) h += `<div class="roseBox" tabindex="${locked ? -1 : 0}" role="slider" aria-label="Compass rose: drag the pointer, or use the arrow keys" aria-valuemin="0" aria-valuemax="359" aria-valuenow="${s.ptr == null ? 0 : s.ptr}">`
    + roseSVG(s, { live:!locked, ptr:s.ptr, key:locked ? { b:s.ans, lab:s.keyLab || tb(s.ans), arc:false } : null, ptrCol:locked && !ok ? PB.COL.bad : null })
    + (locked && s.ptr != null && !ok ? `<span class="roseYours">your pointer: ${s.readout ? ptrWords(s, s.ptr) : tb(s.ptr)}</span>` : "") + `</div>` + readHTML(s);
  if(!s.roseOnly){
    const m = s.marks ? (s.marks[0] ? " right" : " wrong") : "";
    h += `<div class="eqLine bearLine"><span class="ansW">${s.pre || "bearing ="}</span> <input class="cell ans dec bearBox${m}" data-v="0" data-bear inputmode="numeric" maxlength="6" autocomplete="off" value="${s.vals[0] == null ? "" : esc(s.vals[0])}"${locked ? " readonly" : ""} aria-label="The true bearing, three digits"><span class="unitS">°</span></div>`;
  } else if(!locked) h += `<div class="typeHint">Drag the pointer (it moves in steps of ${s.snap}°), or click the rose and use the arrow keys.</div>`;
  return h + `</div>`;
}
/* a compass bearing: N or S, the angle, E or W */
function compHTML(s){
  const locked = s.last || s.skipped, v = s.cv, mk = i => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
  const sel = (key, a, b, i) => `<select class="gapSel compSel${mk(i)}${v[key] ? "" : " empty"}" data-comp="${key}"${locked ? " disabled" : ""} aria-label="${a} or ${b}"><option value="">${a}/${b}</option><option value="${a}"${v[key] === a ? " selected" : ""}>${a}</option><option value="${b}"${v[key] === b ? " selected" : ""}>${b}</option></select>`;
  return `<div class="eqLine compIn"><span class="ansW">compass bearing:</span> ${sel("f", "N", "S", 0)}<input class="cell ans short${mk(1)}" data-comp="a" inputmode="numeric" autocomplete="off" value="${esc(v.a || "")}"${locked ? " readonly" : ""} aria-label="The angle in degrees"><span class="dU">°</span>${sel("t", "E", "W", 2)}</div>`
    + (locked ? "" : `<div class="typeHint">Start from north or south, the angle (never more than 90°), then towards east or west: like S50°E.</div>`);
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "bear") return bearHTML(s);
  if(s.t === "comp") return compHTML(s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(s.frac) h += `<div class="typeHint">Type the top and the bottom of the fraction.</div>`;
  else if(s.dms) h += `<div class="typeHint">Degrees in the first box, minutes in the second. On the calculator, °′″ turns a decimal angle into degrees, minutes and seconds.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `: ${dpWord(f0.dp)} where it says ≈` : ""}.</div>`;
  else if(f0.dp === 0 && /°/.test(it.lines[0])) h += `<div class="typeHint">Give the angle to the nearest degree.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const triA = s.t === "bear" && s.rose;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${triA ? " triAns" : ""}${it.pic || triA ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + ((s.t === "fields" || (s.t === "bear" && !s.roseOnly)) && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its graph gives up the room (never below 200px) */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  if(!side) $("qCard").classList.remove("fbTight");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit, .triIn > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin"); card.style.removeProperty("--pcH");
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
  /* sketches to choose from: they shrink together, never below 90px (the labels must still read) */
  if(card.querySelector(".mcList.pics")) for(let h = 160; h >= 90 && document.documentElement.scrollHeight - window.innerHeight > 0; h -= 10) card.style.setProperty("--pcH", h + "px");
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && body0.classList.contains("isMC") && pic && pic.getClientRects().length
     && ![...body0.querySelectorAll(".mcOpt")].some(o => o.textContent.trim().length > 44)
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  /* still a few pixels over (long choices on a plain card): tighter type, then tighter again */
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  /* last: a long explanation after checking is set a little smaller */
  if(document.documentElement.scrollHeight - window.innerHeight > 2) card.classList.add("fbTight");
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
  card.querySelectorAll("select[data-g]").forEach(sel => sel.addEventListener("change", () => {
    s.vals[+sel.dataset.g] = sel.value; sel.classList.toggle("empty", sel.value === ""); sel.classList.remove("right", "wrong");
  }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  bindBear(); bindComp();
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
/* the compass rose: drag the pointer (pointer capture on the box, so redrawing the rose doesn't drop it), or the arrow keys */
function setBear(s, v, typed){
  v = ((Math.round(v / s.snap) * s.snap) % 360 + 360) % 360;
  s.ptr = v; s.marks = null; s.nudgeText = null;
  if(!s.roseOnly && !typed){ s.vals[0] = String(v).padStart(3, "0"); const inp = $("qCard").querySelector("input[data-bear]"); if(inp){ inp.value = s.vals[0]; inp.classList.remove("right", "wrong"); } }
  const box = $("qCard").querySelector(".roseBox");
  if(box){ box.innerHTML = roseSVG(s, { live:true, ptr:s.ptr }); box.setAttribute("aria-valuenow", String(v)); box.setAttribute("aria-valuetext", ptrWords(s, v)); }
  const rd = $("qCard").querySelector(".roseRead b"); if(rd) rd.textContent = ptrWords(s, v);
}
function bindBear(){
  const it = cur(), s = it.steps[0];
  if(s.t !== "bear" || s.last || s.skipped) return;
  const box = $("qCard").querySelector(".roseBox"), inp = $("qCard").querySelector("input[data-bear]");
  if(box){
    let drag = false;
    const at = e => { const svg = box.querySelector("svg"); if(svg) setBear(s, PB.roseBearing(svg, e.clientX, e.clientY)); };
    box.addEventListener("pointerdown", e => { drag = true; box.setPointerCapture(e.pointerId); at(e); e.preventDefault(); box.focus({ preventScroll:true }); });
    box.addEventListener("pointermove", e => { if(drag) at(e); });
    const end = () => { drag = false; setPrompt("", ""); };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    box.addEventListener("keydown", e => {
      const k = e.key, st = (e.shiftKey ? 10 : 1) * (s.snap === 5 ? 5 : 1);
      if(k === "ArrowUp" || k === "ArrowRight"){ setBear(s, (s.ptr == null ? 0 : s.ptr) + st); e.preventDefault(); }
      else if(k === "ArrowDown" || k === "ArrowLeft"){ setBear(s, (s.ptr == null ? 0 : s.ptr) - st); e.preventDefault(); }
      else if(k === "Enter"){ e.preventDefault(); check(); }
    });
  }
  if(inp) inp.addEventListener("input", () => {
    s.vals[0] = inp.value; inp.classList.remove("right", "wrong");
    const r = readBear(inp.value);
    if(!r.err && r.x < 360 && box){ s.ptr = r.x; box.innerHTML = roseSVG(s, { live:true, ptr:r.x }); }
  });
}
function bindComp(){
  const it = cur(), s = it.steps[0];
  if(s.t !== "comp" || s.last || s.skipped) return;
  $("qCard").querySelectorAll("[data-comp]").forEach(el => {
    const ev = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(ev, () => { s.cv[el.dataset.comp] = el.value; el.classList.remove("right", "wrong"); if(el.tagName === "SELECT") el.classList.toggle("empty", !el.value); s.marks = null; });
    if(el.tagName === "INPUT") el.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); check(); } });
  });
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), select[data-g]:not([disabled]), select[data-comp]:not([disabled]), .roseBox[tabindex=\"0\"]");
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
