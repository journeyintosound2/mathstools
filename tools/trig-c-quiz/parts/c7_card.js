
/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
/* a typed √ hangs below the line in most maths fonts: every one on the card is drawn as a tick and a bar over what it covers */
const RAD_RE = /√(\d[\d,]*(?:\.\d+)?|\([^()]*\)|[A-Za-z][A-Za-z0-9²]*)/g;
function radify(root){
  if(!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:n => n.nodeValue.includes("√") && !n.parentNode.closest("svg, .rt") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const nodes = []; while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; if(!RAD_RE.test(s)) return; RAD_RE.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while((m = RAD_RE.exec(s))){
      if(m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const r = document.createElement("span"); r.className = "rt";
      r.innerHTML = `<svg class="rtT" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.4 L3 10.6 L6.2 19 L10 0.9" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span class="rtV"></span>`;
      r.lastChild.textContent = m[1].replace(/^\((.*)\)$/, "$1");
      r.setAttribute("aria-label", "square root of " + m[1]);
      frag.appendChild(r); last = m.index + m[0].length;
    }
    if(last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    n.parentNode.replaceChild(frag, n);
  });
}
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; radify(f); }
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
/* 3D, Sweet and Mild: find the triangle first. The solid on the card has corners to click; three corners are judged at once (a
   right triangle that isn't the one we need is named and refused with the reason). Once found, the triangle stays shaded and
   the answer box appears. Recorded (td-find), but the question's mark is the answer's. */
const picking = s => !!(s.pick && !s.pick.done && !(s.last || s.skipped));
function pickHTML(s){
  const pk = s.pick, n = pk.picked.length;
  const msg = pk.msg ? `<div class="pickMsg bad">${pk.msg}</div>` : `<div class="typeHint">${n === 0 ? "Click a corner of the solid." : n === 1 ? "Two more corners…" : "One more corner…"} Click a corner again to take it back.</div>`;
  return `<div class="pickRow"><span class="pickSel" aria-live="polite">${n ? pk.picked.join(" ") : "&nbsp;"}</span>`
    + `<button class="pickBtn" type="button" data-pk="clear"${n ? "" : " disabled"}>Clear</button>`
    + (pk.tries ? `<button class="pickBtn go" type="button" data-pk="show">Show me the triangle</button>` : "") + `</div>` + msg;
}
function togglePick(s, c){
  const pk = s.pick; if(!pk || pk.done) return;
  if(pk.picked.length >= 3) pk.picked = [c];
  else if(pk.picked.includes(c)) pk.picked.splice(pk.picked.indexOf(c), 1);
  else pk.picked.push(c);
  pk.msg = "";
  if(pk.picked.length === 3){
    const r = judgePick(pk.R, pk.spec, pk.picked);
    if(r.ok){ pk.done = true; pk.tri = pk.picked.slice(); pk.ra = r.ra; pk.okMsg = r.msg; if(pk.first === null) pk.first = true; }
    else { pk.tries++; pk.msg = r.msg; if(pk.first === null) pk.first = false; }
  }
  paint();
  if(pk.done) focusAnswer();
  else { const el = $("qCard").querySelector(`.pkC[data-c="${c}"]`); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
}
function showPick(s){
  const pk = s.pick; if(!pk || pk.done) return;
  const r = judgePick(pk.R, pk.spec, pk.spec.tri);
  pk.picked = pk.spec.tri.slice(); pk.done = true; pk.tri = pk.picked.slice(); pk.ra = r.ra; pk.okMsg = "Here it is. " + r.msg.replace(/^Yes\. /, ""); pk.shown = true;
  if(pk.first === null) pk.first = false;
  paint(); focusAnswer();
}
/* 3D, Spicy: sketch it first. Four sketches; the right one goes on the card, a wrong one is named with the reason (td-sketch) */
const sketching = s => !!(s.sk && !s.sk.done && !(s.last || s.skipped));
function skHTML(s){
  const sk = s.sk;
  return `<div class="mcList pics skList">` + sk.opts.map((o, i) => {
    const bad = sk.bad.includes(i);
    return `<button class="mcOpt skOpt${bad ? " wrong" : ""}" type="button" data-sk="${i}"${bad ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
  }).join("") + `</div>` + (sk.msg ? `<div class="pickMsg bad">${sk.msg}</div>` : "")
    + (sk.tries ? `<div class="pickRow"><button class="pickBtn go" type="button" data-skshow>Show me the sketch</button></div>` : "");
}
function chooseSketch(s, i){
  const sk = s.sk; if(!sk || sk.done || sk.bad.includes(i)) return;
  const o = sk.opts[i];
  if(o.ok){ sk.done = true; sk.okMsg = sk.tries ? "That's the one. Now answer the question." : "Yes, that sketch matches the words. Now answer the question."; if(sk.first === null) sk.first = true; }
  else { sk.tries++; sk.bad.push(i); sk.msg = o.msg; if(sk.first === null) sk.first = false; }
  paint();
  if(sk.done) focusAnswer();
}
function showSketch(s){
  const sk = s.sk; if(!sk || sk.done) return;
  sk.done = true; sk.okMsg = "Here is the sketch that matches the words. Now answer the question."; if(sk.first === null) sk.first = false;
  paint(); focusAnswer();
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(picking(s)) return pickHTML(s);
  if(sketching(s)) return skHTML(s);
  let h = (s.pick && s.pick.done && !(s.last || s.skipped) ? `<div class="pickDone">✓ ${s.pick.okMsg}</div>` : "")
    + (s.sk && s.sk.done && !(s.last || s.skipped) ? `<div class="pickDone">✓ ${s.sk.okMsg}</div>` : "") + it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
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
  const pk = s.pick, pkOn = picking(s);
  if(it.solidO) it.pic = PC.solid(Object.assign({}, it.solidO, pkOn ? { pick:{ on:true, picked:pk.picked } } : {}, pk && pk.done && pk.tri ? { tri:{ pts:pk.tri, ra:pk.ra } } : {}));
  const skOn = sketching(s), showPic = it.pic && !skOn;
  let h = `<div class="qBody${s.t === "mc" || skOn ? " isMC" : ""}${qLen > 130 ? " long" : ""}${showPic ? " withPic" : ""}${pkOn ? " picking" : ""}${skOn ? " sketching" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(pkOn) h += `<div class="pickAsk">${pk.ask}</div>`;
  if(skOn) h += `<div class="pickAsk">${s.sk.ask}</div>`;
  if(showPic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped || pkOn || skOn ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && !pkOn && !skOn && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  radify($("qCard"));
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
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit")].find(e => e.getClientRects().length);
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
      /* once a question is settled the explanation matters more than the picture (the model shows the same thing larger) */
      const cur = Q.items[Q.i], floorH = cur && cur.settled ? 92 : 120;
      const h = svg.getBoundingClientRect().height, want = Math.max(floorH, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* sketches to choose from: they shrink together, never below 90px (the labels must still read) */
  /* (if shrinking them stops helping, something else is too tall: they go back to the size that helped last) */
  if(card.querySelector(".mcList.pics")){
    let prev = document.documentElement.scrollHeight - window.innerHeight, keep = null;
    for(let h = card.querySelector(".qBody.sketching") ? 240 : 160; h >= 90 && prev > 0; h -= 10){
      card.style.setProperty("--pcH", h + "px");
      const now = document.documentElement.scrollHeight - window.innerHeight;
      if(now >= prev){ if(keep) card.style.setProperty("--pcH", keep); else card.style.removeProperty("--pcH"); break; }
      prev = now; keep = h + "px";
    }
  }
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
  card.querySelectorAll(".pkC").forEach(g => {
    g.addEventListener("click", () => togglePick(s, g.dataset.c));
    g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); togglePick(s, g.dataset.c); } });
  });
  card.querySelectorAll("[data-pk]").forEach(b => b.addEventListener("click", () => {
    if(b.dataset.pk === "show") showPick(s);
    else { s.pick.picked = []; s.pick.msg = ""; paint(); }
  }));
  card.querySelectorAll("[data-sk]").forEach(b => b.addEventListener("click", () => chooseSketch(s, +b.dataset.sk)));
  card.querySelectorAll("[data-skshow]").forEach(b => b.addEventListener("click", () => showSketch(s)));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), select[data-g]:not([disabled]), .pkC, .skOpt:not([disabled])");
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
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } if(s.pick && s.pick.first === null) s.pick.first = false; if(s.sk && s.sk.first === null) s.sk.first = false; });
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
