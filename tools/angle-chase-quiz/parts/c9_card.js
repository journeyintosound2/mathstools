/* =====================================================================
   THE CARD — one question and one answer. Usually that is an angle and
   the reason for it: with one or two steps the reasons are buttons, with
   more they are a list to choose from beside each angle. Also a choice, a
   line of working, an angle to click, a name to write, or things to sort.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
/* the verdict on the answer and the verdict on the reason, side by side */
const verdict = s => {
  const vr = s.rows.filter(r => !r.st && !r.eq), vs = vr.length, rs = s.rows.filter((r, i) => r.r && s.rfirst[i] !== null).length, ang = vr.every(r => r.unit === "°") ? "angle" : "value";
  const chip = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
  return `<div class="vds">${s.efirst != null ? chip(s.efirst, "Equation") : ""}${vs ? chip(s.vfirst, vs > 1 ? cap(ang) + "s" : cap(ang)) : ""}${rs ? chip(s.rfirst.every(x => x !== false), rs > 1 ? "Reasons" : "Reason") : ""}</div>`;
};
function feedback(it){
  const s = it.steps[0], arrow = stacked() ? "↓" : "→";
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(it.tapG || !it.mq || it.after || figOnly(it) || !hasHelp(it)) return setPrompt("", "");
    if(s.t === "chain") return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> points out where to look.</span>`, "hint");
    return setPrompt("", "");
  }
  const work = s.t === "chain" ? s.why() : "";
  if(s.skipped) return setPrompt(s.cant && s.cant.no ? `<b>Skipped.</b> ${s.cant.why}` : s.t === "chain" ? `<b>Skipped.</b> Here is the working.${work}` : `<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.cant && s.cant.no){
    if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.cant.why}`, "good");
    if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b> ${s.cant.why}`, "fixed");
    return setPrompt(`<b>Not quite.</b> ${s.fixText || s.cant.why}`, "bad");
  }
  if(s.t === "chain"){
    if(s.last && s.vfirst && s.efirst !== false && s.rfirst.every(x => x !== false)) return setPrompt(`<b>Right first time!</b>${verdict(s)}${work}`, "good");
    if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>${work}`, "fixed");
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    return setPrompt(`${s.tries === 1 ? verdict(s) : ""}<div>${s.fixText || ""}</div>${work}`, "bad");
  }
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>`, "fixed");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
/* ---------- a value and a reason ---------- */
/* buttons while they are few and short enough to read at a glance; a list when there are several steps */
const chipReasons = s => { const n = s.rows.filter(r => r.r).length, most = Math.max(0, ...s.rows.map(r => r.opts ? r.opts.length : 0)); return n <= 1 || (n === 2 && most <= 2); };
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const reasonBtns = (s, r, i, rm, locked, nm) => `<div class="rBtns${r.opts.length === 2 ? " two" : ""}" role="radiogroup" aria-label="The reason for ${esc(plainT(nm))}">` + r.opts.map(o => { const k = o, on = s.rsel[i] === k; return `<button type="button" class="rBtn${on ? " on" + rm : ""}${locked && k === r.r && !(s.cant && s.cant.no) ? " right" : ""}${s.first !== null && k === r.r ? " isR" : ""}" role="radio" aria-checked="${on}" data-rb="${i}" data-k="${k}"${locked ? " disabled" : ""}>${RSN(k)}</button>`; }).join("") + `</div>`;
const reasonList = (s, r, i, rm, rk, locked) => `<span class="brk"><select class="chWhy${rm}" data-r="${i}"${locked ? " disabled" : ""} aria-label="The reason for ${esc(plainT(r.name))}"><option value="">Choose a reason…</option>` + r.opts.map(k => `<option value="${k}"${s.rsel[i] === k ? " selected" : ""}>${RSN(k)}</option>`).join("") + `</select></span>`
  + (locked && rk && rk[i] === false ? `<span class="chKey">${RSS(r.r)}</span>` : "");
/* what has to be chosen before the values are asked for */
const waitFor = s => s.rows[0].eq && !s.esel[0] ? "eq" : null;
function chainHTML(it, s){
  const locked = s.last || s.skipped, vk = s.vmarks, rk = s.rmarks, chips = chipReasons(s);
  /* a line to draw in, or an equation, is chosen first: the steps that use it come after */
  const wait = waitFor(s) && !locked;
  let h = `<div class="chain${locked ? " locked" : ""}${s.cantOn ? " cantOn" : ""}${chips ? " chips" : " lists"}${s.rows.length > 2 ? " many" : ""}">`;
  s.rows.forEach((r, i) => {
    if(wait && i) return;
    const vm = vk && vk[i] != null ? (vk[i] ? " right" : " wrong") : "", rm = rk && r.r && rk[i] != null ? (rk[i] ? " right" : " wrong") : "", val = s.vals[i] == null ? "" : esc(s.vals[i]);
    if(r.pre) h += `<div class="chPre">${r.pre}</div>`;
    /* the equation, and the reason for it: then the length has a line of its own */
    if(r.eq){
      const em = s.emarks ? (s.emarks[i] ? " right" : " wrong") : "";
      h += `<div class="chRow eqRow"><div class="eqH">${r.ask}</div><div class="eqBtns n${r.eopts.length}" role="radiogroup" aria-label="${esc(r.ask)}">` + r.eopts.map(o => { const on = s.esel[i] === o[0];
        return `<button type="button" class="eqBtn${on ? " on" + em : ""}${locked && o[0] === r.eok ? " right" : ""}" role="radio" aria-checked="${on}" data-eb="${i}" data-k="${o[0]}"${locked ? " disabled" : ""}>${o[1]}</button>`; }).join("") + `</div>`
        + (s.esel[i] || locked ? `<span class="chBec">because</span>${reasonBtns(s, r, i, rm, locked, "the equation")}` : "") + `</div>`;
      return;
    }
    if(r.st){ h += `<div class="chRow stRow"><span class="chName">${r.name}</span><span class="chBec">because</span>${chips ? reasonBtns(s, r, i, rm, locked, r.name) : reasonList(s, r, i, rm, rk, locked)}</div>`; return; }
    const nm = /^[a-z]$/.test(r.name) || r.name.startsWith("∠") ? NAMEQ(r.name) : r.name;
    const why = r.opts ? (chips
      ? reasonBtns(s, r, i, rm, locked, r.name) : reasonList(s, r, i, rm, rk, locked)) : "";
    h += `<div class="chRow${r.opts ? "" : " noR"}${plainT(r.name).length > 8 ? " longN" : ""}"><span class="chName">${cap0(nm, r.name)}</span><span class="chEq">=</span>`
      + `<span class="chVal"><input class="cell ans dec${vm}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val}"${locked ? " readonly" : ""} aria-label="${esc(plainT(r.name))}: your value"><span class="unitS">${r.unit}</span></span>`
      + (why ? `<span class="chBec">because</span>${why}` : "") + `</div>`;
  });
  if(s.cant){
    const on = s.cantOn, m = on && s.last ? " right" : on && s.vmarks ? " wrong" : locked && s.cant.no ? " right" : "";
    h += `<button type="button" class="cantB${on ? " on" : ""}${m}" data-cant aria-pressed="${!!on}"${locked ? " disabled" : ""}><span>${LT("x")} can’t be found</span></button>`;
  }
  return h + `</div>`;
}
const cap0 = (h, name) => plainT(name).length > 8 && !name.startsWith("∠") ? cap(h) : h;
function answerHTML(it, s){
  if(s.t === "name"){
    const lock = s.last || s.skipped, m = s.marked ? (s.last ? " right" : " wrong") : "";
    return `<div class="nameQ"><div class="nameL"><span class="angS">∠</span><input class="cell ans nameI${m}" id="nameI" maxlength="12" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(s.val)}"${lock ? " readonly" : ""} aria-label="The angle’s name, three letters"></div>`
      + (lock ? "" : `<div class="ltrs" role="group" aria-label="Letters on the figure">${Object.keys(s.fig.pts).sort().map(l => `<button type="button" class="ltr" data-l="${l}">${l}</button>`).join("")}<button type="button" class="ltr del" data-l="" aria-label="Delete the last letter">⌫</button></div><div class="typeHint">Type three letters, or press them.</div>`) + `</div>`;
  }
  if(s.t === "cf"){
    const lock = s.last || s.skipped, B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const locked = s.last || s.skipped, key = i => s.lines ? (i < s.opts.length - 1 ? i + 1 : "✓") : "ABCDEFGH"[i];
    if(it.tapG) return `<div class="mcNums" role="group" aria-label="The numbers on the figure">` + s.opts.map((o, i) => { const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : ""; return `<button class="mcOpt num${s.sel === i ? " on" : ""}${st || (locked && o.ok ? " right" : "")}" type="button" data-opt="${i}"${locked ? " disabled" : ""}>${o.h}</button>`; }).join("") + `</div>`;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${s.lines ? " lines" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${key(i)}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  const wait = waitFor(s), nV = s.rows.filter(r => !r.st && !r.eq).length;
  return chainHTML(it, s) + (s.last || s.skipped ? "" : `<div class="typeHint">${wait === "eq" ? "First choose the equation. Then solve it." : s.rows[0].eq ? "Now solve it." : s.rows.length > 1 && nV ? "Type each angle, then choose the reason for it." : ""}</div>`);
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "chain" ? " isChain" : ""}${s.t === "name" ? " isName" : ""}${it.tapG ? " isTap" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "chain" && s.rows.some(r => !r.st && !r.eq) && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
  document.body.classList.remove("tall");
  const svg = [...card.querySelectorAll(".qPic > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(body0 && body0.classList.contains("isChain") ? 112 : 150, Math.floor(h - (cN - T) - 2));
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
  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);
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
  /* the angles of a question that is done: the right one green */
  if(it.tapG) card.querySelectorAll(".qPic [data-tap]").forEach(g => { const i = +g.dataset.tap; g.classList.toggle("on", !it.settled && s.sel === i); g.classList.toggle("right", it.settled && s.opts[i].ok); g.classList.toggle("wrong", it.settled && s.sel === i && !s.opts[i].ok); });
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); uncant(card, s); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      if(s.t === "chain"){
        /* a value done: its reason next, then the next value */
        const sel = card.querySelector(`select[data-r="${inp.dataset.v}"], [data-rb="${inp.dataset.v}"]`);
        if(sel && !s.rsel[+inp.dataset.v]){ sel.focus(); return; }
      }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll(".qPic [data-tap]").forEach(g => g.addEventListener("click", () => pickOpt(+g.dataset.tap)));
  if(it.tapG && !it.settled) card.querySelectorAll("[data-opt]").forEach(b => { const hov = on => document.querySelectorAll(`[data-tap="${b.dataset.opt}"]`).forEach(g => g.classList.toggle("hov", on)); b.addEventListener("mouseenter", () => hov(true)); b.addEventListener("mouseleave", () => hov(false)); });
  const ni = $("nameI");
  if(ni && !ni.readOnly){
    const put = v => { s.val = v; ni.value = v; ni.classList.remove("right", "wrong"); };
    ni.addEventListener("input", () => { s.val = ni.value; ni.classList.remove("right", "wrong"); });
    ni.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); check(); } });
    card.querySelectorAll(".ltr").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const n = readName(s.val); put(b.dataset.l ? (n.length >= 3 ? b.dataset.l : n + b.dataset.l) : n.slice(0, -1)); }); });
  }
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.cf[0]; s.picks[i] = b.dataset.cf.slice(1); b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  /* "x can't be found": instead of an angle and a reason */
  card.querySelectorAll("[data-cant]").forEach(b => b.addEventListener("click", () => { s.cantOn = !s.cantOn; b.classList.remove("right", "wrong"); b.classList.toggle("on", s.cantOn); b.setAttribute("aria-pressed", String(s.cantOn)); b.closest(".chain").classList.toggle("cantOn", s.cantOn); }));
  card.querySelectorAll("[data-rb]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.rb; s.rsel[i] = b.dataset.k; uncant(card, s);
    b.parentNode.querySelectorAll(".rBtn").forEach(x => { x.classList.remove("right", "wrong"); x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
  }));
  card.querySelectorAll("[data-eb]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.eb, first = !s.esel[i]; s.esel[i] = b.dataset.k; if(s.emarks) s.emarks = null;
    if(first){ paint(); const f = $("qCard").querySelector(".rBtn"); if(f) f.focus({ preventScroll:true }); return; }
    b.parentNode.querySelectorAll(".eqBtn").forEach(x => { x.classList.remove("right", "wrong"); x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
  }));
  card.querySelectorAll(".rBtns, .eqBtns").forEach(g => g.addEventListener("keydown", e => {
    const a = [...g.querySelectorAll(".rBtn, .eqBtn")], k = a.indexOf(document.activeElement), d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key];
    if(d && k >= 0){ e.preventDefault(); a[(k + d + a.length) % a.length].focus(); }
  }));
  card.querySelectorAll("select[data-r]").forEach(sel => {
    sel.addEventListener("change", () => { s.rsel[+sel.dataset.r] = sel.value || null; sel.classList.remove("right", "wrong"); uncant(card, s); });
    sel.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      const nx = [...card.querySelectorAll("input[data-v]:not([readonly])")].find(x => +x.dataset.v > +sel.dataset.r && empty(s.vals[+x.dataset.v]));
      if(nx){ nx.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
/* typing an angle or choosing a reason takes back "can't be found" */
function uncant(card, s){ if(!s.cantOn) return; s.cantOn = false; const b = card.querySelector("[data-cant]"); if(b){ b.classList.remove("on", "right", "wrong"); b.setAttribute("aria-pressed", "false"); b.closest(".chain").classList.remove("cantOn"); } }
/* a choice: the button, the angle on the card and the angle on the board all choose the same thing */
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || s.last || s.skipped) return;
  s.sel = i;
  $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
  document.querySelectorAll("[data-tap]").forEach(g => g.classList.toggle("on", +g.dataset.tap === i));
  $("tapLayer").dataset.sig = "";
}
$("tapLayer").addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g) pickOpt(+g.dataset.tap); });
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), #nameI:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step, all = ok && (it.steps[0].t !== "chain" || it.steps[0].last);
  loadModel(it, true);
  if(it.after){ MS.step = 1; MS.pr = 1; }
  else if(all){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1; s.marked = true;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "chain"){ s.vmarks = res.vmarks; s.rmarks = res.rmarks; s.emarks = res.emarks; }
  if(s.first === null){
    /* the answer and the reasons are scored apart: this question's mark is for the answer */
    s.first = s.t === "chain" && s.rows.some(r => !r.st && !r.eq) ? res.vOK : res.ok;
    if(s.t === "chain"){ s.vfirst = res.vOK; s.rfirst = res.rmarks; s.efirst = s.rows.some(r => r.eq) ? res.eOK : null; }
    settle(it, s.first);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else if(s.t !== "chain" || !res.vOK) focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; if(s.t === "chain"){ s.vfirst = false; s.rfirst = s.rows.map(r => r.r && !(s.cant && s.cant.no) ? false : null); s.efirst = s.rows.some(r => r.eq) ? false : null; } } }
function next(){
  const it = cur();
  if(!it.settled){ it.steps.forEach(skipStep); settle(it, false); }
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
