
/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0 };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the ladder.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the ladder if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const inp = (cls, j, ty, label, mode) => `<input class="cell ${cls}${m}" data-v="${j}" data-ty="${ty}" inputmode="${mode || "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(j)}"${ro} aria-label="${label}">`;
  const b = f.base;
  if(f.t === "num") return inp("ans", b, "num", "Your answer", f.neg ? "text" : "numeric");
  if(f.t === "val") return `<span class="fIn">${inp("vT", b, "vt", "The top of the answer (or a decimal)")}<span class="bar"></span>${inp("vB", b + 1, "vb", "The bottom of the answer, empty if it isn't a fraction", "numeric")}</span>`;
  if(f.t === "fid") return `<span class="fIn fi">${inp("fT", b, "ft", "The top of the index")}<span class="bar"></span>${inp("fB", b + 1, "fb", "The bottom of the index", "numeric")}</span>`;
  if(f.t === "rt") return `<span class="rtF">${f.fixN ? "" : `<span class="rtI">${inp("rI", b, "ri", "The small number on the root, empty for a square root", "numeric")}</span>`}${RSV}<span class="rtX">${inp("rN", b + 1, "rn", "The number under the root", "numeric")}</span></span>`;
  return `<span class="cell me pwI${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${b}" data-ty="pw" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="Your answer as a power. Type the base, then ^ to go up into the index, then the right arrow to come back down"></span>`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcMath ? " math" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(locked) return h;
  const ts = new Set(s.fields.map(f => f.t));
  if(ts.has("pw")){
    h += `<div class="preview" id="pv"></div>`;
    h += `<div class="keys"><button type="button" class="kb pw" data-ins="^" title="Up into the index (^)" aria-label="Up into the index">${PW_ICON}</button>`
      + `<button type="button" class="kb" data-ins="−" title="Minus">−</button><button type="button" class="kb" data-ins="/" title="A fraction in the index (/)" aria-label="Fraction">${FR_ICON}</button>`
      + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back down from the index)" aria-label="Move right">${ARROW_R}</button></div>`;
    h += `<div class="typeHint"><kbd class="ui">^</kbd> goes up into the index, <kbd class="ui">→</kbd> comes back down: <span class="nw">2 ^ −5 is ${M(powH(2, -5, true))}</span>, and <span class="nw">8 ^ 2/3 is ${M(pow4H(8, 2, 3))}</span></div>`;
  }
  else if(ts.has("val")) h += `<div class="typeHint">A fraction: the top and the bottom. A whole number or a decimal: the top box only.</div>`;
  else if(ts.has("fid")) h += `<div class="typeHint">Type the top and the bottom of the fraction. A minus goes on the top.</div>`;
  else if(ts.has("rt")) h += `<div class="typeHint">${s.fields.some(f => !f.fixN) ? "Type the small number on the root (2 for a square root) and the number under it." : "Type the number under the root."}</div>`;
  else if(ts.has("num")) h += `<div class="typeHint">${s.fields.some(f => f.neg) ? "Type a whole number (it may be negative)." : "Type a whole number" + (s.fields.length > 1 ? " in each box." : ".")}</div>`;
  return h;
}
/* what is typed in the maths box, set out as maths */
function preview(){
  const pv = $("pv"); if(!pv) return;
  const it = cur(), s = it.steps[0];
  const f = s.fields.find(x => x.t === "pw"); if(!f) return;
  const parts = s.fields.filter(x => x.t === "pw").map(x => {
    const raw = s.vals[x.base];
    if(empty(raw)) return `<span class="pvE muted">…</span>`;
    const r = readPw(raw);
    if(r.err) return `<span class="pvE bad">${r.err === "empty" ? "…" : "?"}</span>`;
    return `<span class="pvE">${M(r.e[1] === 1 ? powH(r.b, r.e[0], true) : pow4H(r.b, r.e[0], r.e[1]))}</span>`;
  });
  pv.innerHTML = `<span class="pvL">Reads as</span>` + parts.join(`<span class="pvSep">and</span>`);
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  preview();
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 60%), and only then wraps */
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
    inp.addEventListener("focus", () => { lastInput = inp; });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty && nextEmpty.dataset.ty !== "vb" && nextEmpty.dataset.ty !== "ri"){ nextEmpty.focus(); return; }
      check();
    });
  });
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.dataset.ty === "pw" ? lastInput : card.querySelector("input[data-ty='pw']:not([readonly])"); return inp ? ME.get(inp) : null; };
  card.querySelectorAll("[data-ins], [data-mv]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const bx = boxNow(); if(!bx) return;
      if(b.dataset.mv) bx.move(+b.dataset.mv); else bx.insert(b.dataset.ins);
      bx.focus(); bx.draw();
    });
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
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}
