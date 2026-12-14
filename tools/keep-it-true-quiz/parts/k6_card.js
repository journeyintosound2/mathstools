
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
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
  if(f.t === "num") return `<input class="cell ans${f.frame ? " fr" : ""}${m}" data-v="${f.base}" inputmode="${f.int ? "numeric" : "text"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val(f.base)}"${ro} aria-label="${f.frame ? "A number in the new line" : f.side ? "The value of this side" : "Your answer"}">`;
  if(f.t === "mv") return `<input class="cell mvIn${m}" data-v="${f.base}" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="like −4" value="${val(f.base)}"${ro} aria-label="The move, like −4, +3x, ×6 or ÷2">`;
  if(f.t === "eq") return `<span class="eqWrap"><input class="cell eqIn${m}" data-v="${f.base}" data-eq="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="the new line, like 3x = 15" value="${val(f.base)}"${ro} aria-label="The new line of working"><span class="pv" data-pv="${f.base}"></span></span>`;
  if(f.t === "lit") return `<span class="eqWrap litWrap"><input class="cell litIn${m}" data-v="${f.base}" data-lit="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="like (v − u)/a" value="${val(f.base)}"${ro} aria-label="The formula for ${f.s}"><span class="pv" data-pv="${f.base}"></span></span>`;
  if(f.t === "sgn"){
    const v = s.vals[f.base];
    return `<span class="relPick" role="group" aria-label="The sign">` + ["lt", "le", "gt", "ge"].map(k => {
      const st = s.marks && v === k ? (s.marks[i] ? " right" : " wrong") : locked && f.ans === k ? " right" : "";
      return `<button class="sgB${v === k ? " on" : ""}${st}" type="button" data-sg="${f.base}" data-k="${k}"${locked ? " disabled" : ""} aria-label="${{ lt:"less than", le:"less than or equal to", gt:"more than", ge:"more than or equal to" }[k]}">${RELH[k]}</button>`;
    }).join("") + `</span>`;
  }
  if(f.t === "nl") return `<span class="nlEd${m}" data-nl="${f.base}">${nlEdInner(f, s.vals[f.base] || {}, locked, s.marks ? s.marks[i] : null)}</span>`;
  if(f.t === "yn"){
    const b = (k, w) => `<button class="ynB${s.vals[f.base] === k ? " on" : ""}${s.marks && s.vals[f.base] === k ? (s.marks[i] ? " right" : " wrong") : ""}${locked && f.ans === k ? " right" : ""}" type="button" data-yn="${f.base}" data-k="${k}"${locked ? " disabled" : ""}>${w}</button>`;
    return `<span class="yn">${b("yes", "Yes")}${b("no", "No")}</span>`;
  }
  return "";
}
/* the number line to draw on: click a number for the circle; the two choices below set the circle and the arrow */
const NLW = 430, NLH = 82;
const nlX = (f, k) => 26 + (k - f.lo) * (NLW - 52) / (f.hi - f.lo);
function nlEdSVG(f, v, locked, mark){
  const y = 34, col = mark === true ? "#16a34a" : mark === false ? "#dc2626" : "#2563eb";
  let h = `<svg class="nlSvg" viewBox="0 0 ${NLW} ${NLH}" role="slider" tabindex="${locked ? -1 : 0}" aria-label="The number line: click a number, or use the arrow keys" aria-valuemin="${f.lo}" aria-valuemax="${f.hi}"${v.k != null ? ` aria-valuenow="${v.k}"` : ""}>`;
  h += `<line x1="6" y1="${y}" x2="${NLW - 6}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
  for(let k = f.lo; k <= f.hi; k++){
    const x = nlX(f, k);
    h += `<rect class="nlHit" x="${x - 18}" y="4" width="36" height="${NLH - 6}" fill="transparent" data-k="${k}"/>`;
    h += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" stroke="#334155" stroke-width="1.6" pointer-events="none"/><text x="${x}" y="${y + 31}" text-anchor="middle" font-size="19" fill="#475569" pointer-events="none" style="font-family:var(--mathFont)">${k < 0 ? "−" + -k : k}</text>`;
  }
  if(v.k != null){
    const xb = nlX(f, v.k);
    if(v.d){ const x1 = v.d === "L" ? 8 : NLW - 8; h += `<line x1="${xb}" y1="${y}" x2="${x1 + (v.d === "L" ? 9 : -9)}" y2="${y}" stroke="${col}" stroke-width="5" pointer-events="none"/><path d="M${x1} ${y}l${v.d === "L" ? 13 : -13} -8.5v17z" fill="${col}" pointer-events="none"/>`; }
    h += `<circle cx="${xb}" cy="${y}" r="9" fill="${v.c === "closed" ? col : "#fff"}" stroke="${col}" stroke-width="3" stroke-dasharray="${v.c ? "" : "3 3"}" pointer-events="none"/>`;
  }
  return h + `</svg>`;
}
function nlEdInner(f, v, locked, mark){
  const b = (attr, k, w) => `<button class="nlB${v[attr] === k ? " on" : ""}" type="button" data-nl${attr}="${k}"${locked ? " disabled" : ""}>${w}</button>`;
  return nlEdSVG(f, v, locked, mark) + `<span class="nlBtns"><span class="nlG">${b("c", "open", "○ Open circle")}${b("c", "closed", "● Closed circle")}</span><span class="nlG">${b("d", "L", "← Arrow left")}${b("d", "R", "Arrow right →")}</span></span>`;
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
  let h = it.lines.map(L => /^<div class="(wgrid|bigEq|nlField)/.test(L) ? fill(L, s) : `<div class="eqLine">${fill(L, s)}</div>`).join("");
  const locked = s.last || s.skipped;
  if(!locked){
    if(s.fields.some(f => f.t === "eq")){
      h += `<div class="keys">` + [["x", FMT_LETTER(it)], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "], ["=", " = "]].map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${k === "x" ? `<i>${FMT_LETTER(it)}</i>` : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type the whole line, like <span class="nw">3x + 4 = 19</span>. A fraction: <span class="nw">(x + 2)/3</span>.</div>`;
    } else if(s.fields.some(f => f.t === "lit")){
      const f = s.fields.find(x => x.t === "lit"), ls = f.letters.slice().sort((a, b) => (a === f.s) - (b === f.s) || a.localeCompare(b));
      h += `<div class="keys">` + ls.filter(l => l !== f.s).map(l => [l, l]).concat([["π", "π"], ["²", "²"], ["√", "√("], ["(", "("], [")", ")"], ["/", "/"], ["+", " + "], ["−", " − "]])
        .map(([k, ins]) => `<button type="button" class="kb" data-ins="${esc(ins)}">${/^[a-zA-Z]$/.test(k) ? `<i>${k}</i>` : k === "√" ? RTH("&ensp;") : k}</button>`).join("") + `</div>`;
      h += `<div class="typeHint">Type what ${f.s} equals, like <span class="nw">(v − u)/a</span>. Squared: <span class="nw">r²</span> or r^2. A square root: the ${RTH("&ensp;")} key, or sqrt( ), with what goes under it in brackets.</div>`;
    } else if(s.fields.some(f => f.t === "mv")) h += `<div class="typeHint">Type the move done to both sides: <span class="nw">−4</span>, <span class="nw">+3x</span>, <span class="nw">×6</span> (or *6), <span class="nw">÷2</span> (or /2).</div>`;
    else if(s.fields.some(f => f.t === "num" && !f.int && !f.frame && !f.side)) h += `<div class="typeHint">A number: <span class="nw">7</span>, <span class="nw">−3</span>, or a fraction like <span class="nw">7/2</span>.</div>`;
  }
  return h;
}
const FMT_LETTER = it => (it.steps[0].fields.find(f => f.letter) || {}).letter || "x";
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${QZ.i + 1} / ${QZ.items.length}`;
  $("progressFill").style.width = (QZ.items.filter(x => x.settled).length / QZ.items.length * 100) + "%";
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
  $("prevBtn").disabled = QZ.i === 0;
  $("nextBtn").innerHTML = QZ.i === QZ.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* a line of maths stays on one row: it is set smaller until it fits (no smaller than 55%), and only then wraps */
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine, .bigEq, .working, .qBody > .wgrid").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const room = () => el.classList.contains("working") || el.classList.contains("wgrid") ? el.parentElement.clientWidth : el.clientWidth;
    const over = () => Math.max(el.scrollWidth, ...[...el.querySelectorAll(".wgrid, .paths")].map(g => g.scrollWidth)) > room() + 1;
    while(over() && f > base * .55 && guard++ < 24){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  const pv = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const f = s.fields[+inp.dataset.v]; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; } const r = readEq(raw, f.letter); el.innerHTML = r.err ? `<span class="pvE">${prettyLine(raw, f.letter)}</span>` : `reads as <span class="nw">${prettyLine(raw, f.letter)}</span>`; };
  const pvL = inp => { const el = card.querySelector(`[data-pv="${inp.dataset.v}"]`); if(!el) return; const f = s.fields[+inp.dataset.v]; const raw = inp.value; if(!raw.trim()){ el.innerHTML = ""; return; }
    const r = readLitAns(raw, f.s); fmt5({ s:f.s }); el.innerHTML = r.E ? `reads as <span class="nw">${sbjH(f.s)} = ${lH(r.E, LOs(f.s))}</span>` : r.pm ? `<span class="pvE">±</span>` : `<span class="pvE">${esc(raw)}</span>`; };
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); if(inp.dataset.eq) pv(inp); if(inp.dataset.lit) pvL(inp); });
    if(inp.dataset.eq) pv(inp);
    if(inp.dataset.lit) pvL(inp);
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
      const inp = lastInput && !lastInput.readOnly ? lastInput : card.querySelector("input[data-eq]:not([readonly]), input[data-lit]:not([readonly])"); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.ins + inp.value.slice(z);
      const c = a + b.dataset.ins.length; inp.focus(); try { inp.setSelectionRange(c, c); } catch(e){}
      inp.dispatchEvent(new Event("input"));
    });
  });
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.sg] = b.dataset.k;
    b.parentNode.querySelectorAll(".sgB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
  card.querySelectorAll("[data-nl]").forEach(w => {
    const j = +w.dataset.nl, f = s.fields[j];
    const redraw = () => { const v = s.vals[j] || {}; w.classList.remove("right", "wrong"); w.innerHTML = nlEdInner(f, v, false, null); };
    const set = (k, x) => { const v = Object.assign({}, s.vals[j] || {}); v[k] = x; s.vals[j] = v; redraw(); };
    w.addEventListener("click", e => {
      if(s.last || s.skipped) return;
      const hit = e.target.closest("[data-k]"), bc = e.target.closest("[data-nlc]"), bd = e.target.closest("[data-nld]");
      if(bc) return set("c", bc.dataset.nlc);
      if(bd) return set("d", bd.dataset.nld);
      if(hit){ set("k", +hit.dataset.k); const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); }
    });
    w.addEventListener("keydown", e => {
      if(s.last || s.skipped || !e.target.closest("svg")) return;
      const v = s.vals[j] || {}, k0 = v.k != null ? v.k : Math.round((f.lo + f.hi) / 2);
      let k = null;
      if(e.key === "ArrowLeft" || e.key === "ArrowDown") k = Math.max(f.lo, v.k != null ? k0 - 1 : k0);
      else if(e.key === "ArrowRight" || e.key === "ArrowUp") k = Math.min(f.hi, v.k != null ? k0 + 1 : k0);
      else if(e.key === "o" || e.key === "O") return set("c", "open");
      else if(e.key === "c" || e.key === "C") return set("c", "closed");
      else if(e.key === "Enter"){ e.preventDefault(); check(); return; }
      if(k == null) return;
      e.preventDefault(); set("k", k); const sv = w.querySelector("svg"); if(sv) sv.focus({ preventScroll:true });
    });
  });
  card.querySelectorAll("[data-yn]").forEach(b => b.addEventListener("click", () => {
    s.vals[+b.dataset.yn] = b.dataset.k;
    b.parentNode.querySelectorAll(".ynB").forEach(x => { x.classList.toggle("on", x === b); x.classList.remove("right", "wrong"); });
  }));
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
  if(QZ.i < QZ.items.length - 1){ QZ.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}
