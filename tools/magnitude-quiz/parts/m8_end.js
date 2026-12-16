
/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 260, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; × 10ⁿ for scientific
   notation; "Put in answer" copies the result into the box
   ===================================================================== */
const CALC_KEY = "mmt.magnitudeQuiz.calc";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const SUPN = n => String(n).replace("-", "⁻").replace(/\d/g, d => SUPS[+d]);
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["×10ˣ", "×10^", "op"], ["xʸ", "^", "op"], ["=", "eq", "eq w2"]
  ];
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()^".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= unary(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } let v = prim(); if(peek() && peek().o === "^"){ take(); v = Math.pow(v, unary()); } return v; }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  /* a result: an ordinary number, or front × 10ⁿ when it is very big or very small */
  function show(v){
    if(v !== 0 && (Math.abs(v) >= 1e10 || Math.abs(v) < 1e-4)){ const p = Math.floor(Math.log10(Math.abs(v))); let f = +(v / Math.pow(10, p)).toPrecision(9); return `${f} × 10${SUPN(p)}`; }
    return String(+v.toPrecision(11));
  }
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = (expr || "0").replace(/×10\^/g, "×10^");
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = value() == null || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.endsWith("×10^") ? expr.slice(0, -4) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷^]/.test(k) && k !== "×10^" ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
    if(lastInput.classList.contains("meIn")){
      const p = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v))), f = +(v / Math.pow(10, p)).toPrecision(9);
      const bx = ME.get(lastInput); if(bx) bx.set(`${f}×10^(${p})`);
    } else { lastInput.value = String(+v.toPrecision(11)); s.vals[+lastInput.dataset.v] = lastInput.value; lastInput.classList.remove("right", "wrong"); }
    lastInput.focus({ preventScroll:true });
    const cell = lastInput.closest(".cell") || lastInput;
    cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${lab === "⌫" ? "delete" : lab === "×10ˣ" ? "times ten to the power" : lab}">${lab}</button>`).join("")
      + `<button type="button" class="ck put" data-k="put" title="Copy the result into the answer box">Put in answer &#8629;</button>`;
    $("calcKeys").addEventListener("mousedown", e => { if(e.target.closest(".ck")) e.preventDefault(); });
    $("calcKeys").addEventListener("click", e => { const b = e.target.closest(".ck"); if(b) press(b.dataset.k); });
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      const ae = document.activeElement, inCalc = open && (!ae || ae === document.body || ae === $("calcBtn") || $("calc").contains(ae));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":".", "^":"^", "e":"×10^", "E":"×10^" };
      if(/^[0-9]$/.test(e.key)) press(e.key);
      else if(map[e.key]) press(map[e.key]);
      else if(e.key === "Enter" || e.key === "="){ press("eq"); }
      else if(e.key === "Backspace") press("back");
      else if(e.key === "Escape") toggle(false);
      else if(e.key === "Delete") press("clear");
      else return;
      e.preventDefault();
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ place(); paint(); }
  }
  return { build, toggle, press, evaluate, value, paint, show, allowed, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = {
  "sn-pre":"Changing the prefix", "sn-pmean":"What a prefix means", "sn-write":"Writing in scientific notation", "sn-dec":"Back to a decimal", "sn-calc":"A calculator display",
  "sn-order":"Putting numbers in order", "sn-calcn":"Multiplying and dividing", "sn-est":"Estimating", "sn-ctx":"In context", "sn-cmp":"How many times bigger?", "sn-mis":"Spot the mistake (scientific notation)",
  "rd-level":"Rounding to a level of accuracy", "rd-half":"Exactly halfway", "rd-carry":"Rounding that carries", "rd-lang":"The language of rounding", "sf-count":"Counting significant figures",
  "sf-round":"Rounding to significant figures", "sf-units":"The same measurement, three units", "rd-trunc":"Truncating or rounding", "rd-early":"Rounding during or at the end", "rd-mis":"Spot the mistake (rounding)",
  "er-prec":"Precision", "er-read":"Reading the instrument", "er-abs":"Absolute error", "er-lim":"Between which two values?", "er-pct":"Percentage error", "er-cmp":"Which is more accurate?",
  "er-more":"Which is more precise?", "er-back":"Working backwards", "er-mis":"Spot the mistake (error)"
};
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  sn:{ sweet:`km to m and other steps of three, writing 4 500 000 and 0.000 32 in scientific notation and back, a calculator display, the largest of four, multiply and divide. The size line beside.`,
    mild:`Prefixes like µ and n, a measurement with a prefix in scientific notation, the smallest of four (negative powers), tidying the answer, negative powers, spot the mistake. The size line beside.`,
    medium:`Bigger prefix steps, numbers in order (some as decimals), multiplying and dividing with negative powers, estimating first, how many times bigger. The size line on request.`,
    spicy:`Real measurements in order, problems with light, cells and planets (3 significant figures, with the calculator), estimating, spot the mistake. No model.` },
  rsf:{ sweet:`The nearest 10, 100 and whole number, 1 decimal place, exactly halfway, a real measurement, counting significant figures, rounding to 1 or 2 significant figures, truncating. The number line beside.`,
    mild:`2 decimal places, numbers that carry (9.97 ≈ 10.0), zeros at the end that count, the same measurement in three units, truncating or rounding, spot the mistake. The number line beside.`,
    medium:`3 decimal places, zeros that count (0.0996 ≈ 0.10), significant figures with every kind of zero, rounding during or at the end (a real problem, with the calculator). The number line on request.`,
    spicy:`Carrying, zeros, significant figures in scientific notation, two problems rounded at the end, truncating, spot the mistake. No model.` },
  err:{ sweet:`The precision of a ruler, cylinder, scale and digital display, reading each one, the absolute error and the limits, which instrument is more precise. The instrument beside.`,
    mild:`Thermometers and digital displays, the absolute error and limits, your first percentage errors (they come out exactly), spot the mistake. The instrument beside.`,
    medium:`Instruments described in words, percentage errors to 2 decimal places, which measurement is more accurate, the precision from ±. The instrument on request.`,
    spicy:`Percentage errors, which is more accurate, the measurement from its percentage error, the shortest length for 1%, spot the mistake. No model.` },
  mix:{ sweet:`Scientific notation, rounding and error, three or four of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, in words. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { sn:"Ten questions on scientific notation and prefixes.", rsf:"Ten questions on rounding and significant figures.", err:"Ten questions on absolute and percentage error.", mix:"Ten questions on scientific notation, rounding and error." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. A <b>calculator</b> is in the top bar.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag core">Core</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);

/* a small surface for the automated checks; nothing in the page reads it */
window.__NMQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, readNum, readSci, readAny,
  modelNext, modelBack, limitStep, paintModel, modelTag, ME, loadModel, Calc, D, decStr, sameD, roundSig, roundAt, pow10, lead, sigs,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
