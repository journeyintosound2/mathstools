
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
/* ---------- an exact value from the cards (Sweet and Mild): the eight cards of One Ratio, Two Angles, and the sign at Mild ---------- */
function excHTML(it, s){
  const locked = s.last || s.skipped, chosen = s.sel != null ? cardVal(s, s.sel) : null;
  const slot = chosen ? exHQ(chosen.k === "0" || chosen.k === "und" || !s.sign ? chosen : (s.sg == null ? { k:chosen.k, sg:1 } : chosen)) : `<span class="exQ">?</span>`;
  const signPend = s.sign && chosen && chosen.k !== "0" && chosen.k !== "und" && s.sg == null;
  let h = `<div class="eqLine exLine"><span class="ansW">${s.pre}</span> <span class="exSlot${s.marks ? (s.marks.ok ? " right" : " wrong") : ""}${signPend ? " pend" : ""}">${signPend ? `<span class="exQ">±</span>` : ""}${slot}</span></div>`;
  if(s.sign){
    const sb = (v, t) => `<button type="button" class="sgnBtn${s.sg === v ? " on" : ""}" data-sg="${v}"${locked || (chosen && (chosen.k === "0" || chosen.k === "und")) ? " disabled" : ""}>${t}</button>`;
    h += `<div class="sgnRow"><span class="sgnLab">Sign</span>${sb(1, "+ positive")}${sb(-1, `${MINUS} negative`)}</div>`;
  }
  h += `<div class="exCards" role="group" aria-label="Exact value cards">` + CARDS.map((c, i) => {
    const on = s.sel === i, done = s.first !== null, isRight = exSame({ k:c.k, sg:c.k === "0" ? 0 : 1 }, { k:s.e.k, sg:s.e.k === "0" ? 0 : 1 });
    const cls = (on ? " on" : "") + (done && on ? (s.marks && s.marks.ok ? " ok" : " no") : "") + (done && !(s.marks && s.marks.ok) && isRight && (s.last || it.settled) ? " right" : "");
    return `<button type="button" class="exCard${cls}" data-card="${i}"${locked ? " disabled" : ""} aria-pressed="${on}">${exHQ({ k:c.k, sg:c.k === "0" ? 0 : 1 })}</button>`;
  }).join("") + `</div>`;
  if(!locked) h += `<div class="typeHint">${s.sign ? "Choose the card for the size of the value, and its sign." : "Choose the card."} No calculator: use the special triangles.</div>`;
  return h;
}
/* ---------- an exact value typed (Medium and Spicy): the Surds family's maths box, top over bottom ---------- */
function exsHTML(it, s){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks.ok ? " right" : " wrong") : "";
  const box = (j, ty, label) => `<span class="cell me ${ty === "top" ? "num" : "den"}${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${j}" data-ty="${ty}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="${label}"></span>`;
  let h = `<div class="eqLine exLine"><span class="ansW">${s.pre}</span> <span class="fIn exsIn${s.und ? " isUnd" : ""}">${box(0, "top", "The top of your answer. Type r for a square root")}<span class="bar"></span>${box(1, "bot", "The bottom of your answer, empty if it isn't a fraction")}</span>`
    + `<span class="undWord${s.und ? " on" : ""}${m}">undefined</span></div>`;
  if(locked) return h;
  h += `<div class="keys">`
    + `<button type="button" class="kb rt" data-ins="√" title="A square root (r)" aria-label="Square root">${ROOT_KEY}</button>`
    + `<button type="button" class="kb" data-ins="−" title="Minus">−</button>`
    + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back out of the root)" aria-label="Move right">${ARROW_R}</button>`
    + `<span class="kbGap"></span><button type="button" class="kb undK${s.und ? " on" : ""}" data-und aria-pressed="${!!s.und}" title="The value doesn't exist">undefined</button></div>`;
  h += `<div class="typeHint"><kbd class="ui">r</kbd> starts a square root, <kbd class="ui">→</kbd> comes back out. Leave the bottom empty if it isn't a fraction. No calculator: the exact value, not a decimal.</div>`;
  return h;
}
/* ---------- click every solution on the unit circle (Sweet and Mild) ---------- */
function ptsHTML(it, s){
  const locked = s.last || s.skipped || it.settled && s.first === false && false;
  const marks = s.marks && s.marks.pts ? s.marks.pts : null;
  const pic = PD.pick({ f:s.f, k:s.k, kLab:s.kLab, line:s.line, sel:s.sel, marks, labels:s.labels, locked:s.last || s.skipped, aria:"The unit circle: click every solution" });
  const listed = s.sel.slice().sort((a, b) => a - b).map(a => a + "°");
  let h = `<div class="qPic pickPic">${pic}</div>`;
  h += `<div class="pickRow"><span class="pickSel" aria-live="polite">${TH} = ${listed.length ? listed.join(", ") : "…"}</span>`
    + (s.last || s.skipped ? "" : `<button class="pickBtn" type="button" data-pc="clear"${s.sel.length ? "" : " disabled"}>Clear</button>`) + `</div>`;
  if(!(s.last || s.skipped)) h += `<div class="typeHint">Click every solution on the circle (click one again to take it back)${s.pts.includes(0) ? ". The point at 0° is also 360°" : ""}.</div>`;
  return h;
}
/* ---------- every angle, typed as a list (Medium and Spicy) ---------- */
function angsHTML(it, s){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks[0] ? " right" : " wrong") : "", ro = locked ? " readonly" : "";
  let h = `<div class="eqLine angLine"><span class="ansW">${s.pre}</span> <input class="cell ans angs${m}${s.noneOn ? " off" : ""}" data-v="0" data-ty="angs" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${ro} aria-label="Every angle, with commas between them"> <span class="unitS">°</span></div>`;
  h += `<div class="pickRow"><button class="pickBtn noneBtn${s.noneOn ? " on" : ""}" type="button" data-none aria-pressed="${s.noneOn}"${locked ? " disabled" : ""}>${s.range[1] === 180 ? "No triangle" : "No solutions"}</button></div>`;
  if(!locked) h += `<div class="typeHint">Type every angle${s.range[1] === 180 ? "" : ` from 0° to 360°`}, with commas between them${s.dp === 0 ? ", each to the nearest degree" : ""}.${it.noCalc ? " Exact angles: no calculator needed." : ""}</div>`;
  return h;
}

function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "exc") return excHTML(it, s);
  if(s.t === "exs") return exsHTML(it, s);
  if(s.t === "pts") return ptsHTML(it, s);
  if(s.t === "angs") return angsHTML(it, s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(f0.dp === 0 && /°/.test(it.lines[0])) h += `<div class="typeHint">Give the angle to the nearest degree.</div>`;
  else if(f0.int) h += `<div class="typeHint">Type a whole number${/°/.test(it.lines[0]) ? " of degrees" : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number.</div>`;
  return h;
}

function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const showPic = !!it.pic;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "exc" ? " isCards" : ""}${s.t === "pts" ? " isPts" : ""}${qLen > 130 ? " long" : ""}${showPic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(showPic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  const calcHere = (s.t === "fields" || s.t === "angs") && !(s.last || s.skipped) && Calc.allowed && !it.noCalc;
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (calcHere ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
    const isBox = inp.classList.contains("meIn");
    if(isBox) makeBox(inp, s);
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); if(s.t === "angs" && s.noneOn){ s.noneOn = false; inp.classList.remove("off"); const nb = card.querySelector("[data-none]"); if(nb){ nb.classList.remove("on"); nb.setAttribute("aria-pressed", "false"); } } });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty && nextEmpty.dataset.ty !== "bot"){ nextEmpty.focus(); return; }
      check();
    });
  });
  /* the maths box's keys */
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.classList.contains("meIn") ? lastInput : card.querySelector("input.meIn:not([readonly])"); return inp ? ME.get(inp) : null; };
  card.querySelectorAll("[data-ins], [data-mv]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const bx = boxNow(); if(!bx) return;
      if(b.dataset.mv) bx.move(+b.dataset.mv); else bx.insert(b.dataset.ins);
      bx.focus(); bx.draw();
    });
  });
  card.querySelectorAll("[data-und]").forEach(b => b.addEventListener("click", () => {
    s.und = !s.und;
    if(s.und) card.querySelectorAll("input.meIn").forEach(inp => { const bx = ME.get(inp); if(bx) bx.clear(); });
    s.marks = null;
    paint();
  }));
  /* the cards and the sign */
  card.querySelectorAll("[data-card]").forEach(b => b.addEventListener("click", () => { s.sel = +b.dataset.card; s.marks = null; const c = CARDS[s.sel]; if(c.k === "0" || c.k === "und") s.sg = null; paint(); const nb = $("qCard").querySelector(`[data-card="${s.sel}"]`); if(nb && !("ontouchstart" in window)) nb.focus({ preventScroll:true }); }));
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => { s.sg = +b.dataset.sg; s.marks = null; paint(); }));
  /* the points on the circle */
  card.querySelectorAll(".pkA").forEach(g => {
    const tog = () => { if(s.last || s.skipped) return; const a = +g.dataset.a, i = s.sel.indexOf(a); if(i < 0) s.sel.push(a); else s.sel.splice(i, 1); s.marks = null; paint(); const ng = $("qCard").querySelector(`.pkA[data-a="${a}"]`); if(ng && !("ontouchstart" in window)) ng.focus({ preventScroll:true }); };
    g.addEventListener("click", tog);
    g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); tog(); } });
  });
  card.querySelectorAll("[data-pc]").forEach(b => b.addEventListener("click", () => { s.sel = []; s.marks = null; paint(); }));
  /* no solutions */
  card.querySelectorAll("[data-none]").forEach(b => b.addEventListener("click", () => { s.noneOn = !s.noneOn; if(s.noneOn){ s.vals[0] = ""; } s.marks = null; paint(); }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}

function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .exCard:not([disabled]), .pkA:not(.locked)");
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
