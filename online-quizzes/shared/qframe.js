/* =====================================================================
   MMT STUDENT QUIZ FRAME (2026-12-01)
   ---------------------------------------------------------------------
   The Area of a Trapezium quiz, taken apart so any single-topic student
   quiz can stand on it. A quiz supplies its levels, its questions and
   (optionally) a model to draw beside them; the frame does the rest:

     topbar (brand, title, sign-in chip, language, level chip, Tools ▾,
     Change level) · progress strip · "Question n / N" · ONE question and
     ONE answer per card · a model on the right (Sweet/Mild usually) that
     the student steps through with Show me ▸ / ◂ — never marked, and a
     wrong first answer runs it to its last step · Previous / Next ·
     Finish & submit · the certificate with a line per kind of question ·
     MMTSave (marks and counts only, never what was typed) · confetti.

   Marking (as every MMT quiz): only the FIRST check scores; Check again
   lets them fix it; an empty or unreadable answer is free; a "nudge" (the
   right value in the wrong form) is free too; Next on an unanswered
   question counts it as wrong.

     QuizFrame({
       tool, title, mastery, topic, n,
       levels:{ key:{ name, ico, d } }, order:[keys], levelSub,
       buildPaper(levelKey) -> [item],
       cats:{ id:name },                         // in the order the certificate lists them
       lang:{ key:"mmt-x-lang", codes:["en","ar","fa"] },   // optional
       board:{ show(it), tag(it), steps(it)->[caption], dur(it,k), draw(ctx,it,k,t),
               seg:{ opts:[{v,label,title}], get(it), set(it,v) }, note(it) },   // optional
       hint(it), started(levelKey)
     })

   An item: { q, working, ask, pic, step, model }. q / ask / captions may be a string
   or { en, ar, fa }. A step:
     { t:"num",  cat, why(), fields:[{ lab, ans, unit, pre, kind:"num"|"frac"|"text",
                                       mixed, simplest, tol, check(raw)->{ok}|{nudge}|{invalid}, keys }] }
                                       (a "frac" field's check gets the read fraction {value,n,d,w})
     { t:"mc",   cat, why(), opts:[{ h, ok }], two }
     { t:"pick", cat, why(), lab, ans, tol, fmt(v), check(v) }   // the value is chosen on the board: QF.pick(v)
   ===================================================================== */
(function(){
"use strict";
const SVGNS = "http://www.w3.org/2000/svg";
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* ---------------------------------------------------------- words the frame itself says */
const UI = {
  check:      { en:"Check", ar:"تحقّق", fa:"بررسی" },
  again:      { en:"Check again", ar:"تحقّق مرة أخرى", fa:"دوباره بررسی کن" },
  right:      { en:"✓ Right first time!", ar:"✓ صحيح من أول مرة!", fa:"✓ از همان بار اول درست!" },
  fixed:      { en:"✓ Fixed — well done.", ar:"✓ تم التصحيح — أحسنت.", fa:"✓ درست شد — آفرین." },
  notQuite:   { en:"Not quite.", ar:"ليس تمامًا.", fa:"نه کاملاً." },
  skipped:    { en:"Skipped.", ar:"تم التخطي.", fa:"رد شد." },
  typeFirst:  { en:"Type your answer first.", ar:"اكتب إجابتك أولًا.", fa:"اول پاسخت را بنویس." },
  typeNum:    { en:"Type a number.", ar:"اكتب عددًا.", fa:"یک عدد بنویس." },
  typeFrac:   { en:"Type a whole number on top and on the bottom.", ar:"اكتب عددًا صحيحًا في الأعلى وفي الأسفل.", fa:"بالا و پایین یک عدد صحیح بنویس." },
  choose:     { en:"Choose an answer first.", ar:"اختر إجابة أولًا.", fa:"اول یک پاسخ انتخاب کن." },
  pickFirst:  { en:"Choose your answer on the picture first.", ar:"اختر إجابتك على الرسم أولًا.", fa:"اول پاسخت را روی شکل انتخاب کن." },
  useModel:   { en:"Use the model if it helps", ar:"استخدم النموذج إن ساعدك", fa:"اگر کمک می‌کند از مدل استفاده کن" },
  question:   { en:"Question", ar:"السؤال", fa:"سؤال" },
  next:       { en:"Next →", ar:"التالي ←", fa:"بعدی ←" },
  finish:     { en:"Finish →", ar:"إنهاء ←", fa:"پایان ←" },
  prev:       { en:"← Previous", ar:"→ السابق", fa:"→ قبلی" },
  chooseLvl:  { en:"Choose your level", ar:"اختر مستواك", fa:"سطحت را انتخاب کن" },
  changeLvl:  { en:"Change level", ar:"غيّر المستوى", fa:"تغییر سطح" },
  tryAgain:   { en:"Try again", ar:"حاول مرة أخرى", fa:"دوباره تلاش کن" },
  copy:       { en:"Copy my result", ar:"انسخ نتيجتي", fa:"نتیجه‌ام را کپی کن" },
  finished:   { en:"Finished", ar:"انتهيت", fa:"تمام شد" },
  showMe:     { en:"Show me ▸", ar:"أرني ▸", fa:"نشانم بده ▸" },
  model:      { en:"Model", ar:"النموذج", fa:"مدل" },
  yourAnswer: { en:"Your answer", ar:"إجابتك", fa:"پاسخ تو" }
};

window.QuizFrame = function(cfg){
  const QUIZ_N = cfg.n || 10;
  const LV = cfg.levels, ORDER = cfg.order || Object.keys(LV);
  const CATS = Object.keys(cfg.cats || {});
  const B = cfg.board || null;
  const S = { levelKey:null, items:[], i:0, lang:"en" };
  const cur = () => S.items[S.i];
  const lv = () => LV[S.levelKey];
  const stacked = () => window.innerWidth <= 980;

  /* ---------------------------------------------------------- language */
  const LANGS = cfg.lang ? cfg.lang.codes : ["en"];
  try{ const s = cfg.lang && localStorage.getItem(cfg.lang.key); if(s && LANGS.includes(s)) S.lang = s; }catch(e){}
  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  /* a sentence: the chosen language on top, English beneath */
  function L(x){
    if(typeof x === "function") x = x(S.lang);
    if(!isObj(x)) return x == null ? "" : String(x);
    if(S.lang === "en" || !x[S.lang]) return x.en;
    return `<span class="tl" dir="rtl">${x[S.lang]}</span><span class="el">${x.en}</span>`;
  }
  /* a label: one language only */
  function L1(x){
    if(typeof x === "function") x = x(S.lang);
    if(!isObj(x)) return x == null ? "" : String(x);
    return x[S.lang] || x.en;
  }
  const U = k => L1(UI[k]);
  const UL = k => L(UI[k]);

  /* ---------------------------------------------------------- reading numbers */
  /* whole numbers, decimals, negatives (− or -), ½, 2 1/2, 5/2; units and commas ignored */
  function num(raw){
    let s = String(raw == null ? "" : raw).trim().toLowerCase().replace(/[−–—]/g, "-").replace(/,/g, "").replace(/\$/g, "");
    s = s.replace(/[a-z²³°%]+$/g, "").trim();
    if(!s) return NaN;
    s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").replace(/\s+/g, " ").trim();
    let m, sign = 1;
    if(s[0] === "-"){ sign = -1; s = s.slice(1).trim(); }
    if((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return +m[3] ? sign * (+m[1] + m[2] / m[3]) : NaN;
    if((m = s.match(/^(\d+)\/(\d+)$/))) return +m[2] ? sign * (m[1] / m[2]) : NaN;
    if(/^\d*\.?\d+$/.test(s)) return sign * parseFloat(s);
    return NaN;
  }
  const empty = s => String(s == null ? "" : s).trim() === "";
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };

  /* ---------------------------------------------------------- marking */
  function readFrac(f, v){
    v = v || {};
    const w = empty(v.w) ? 0 : num(v.w), n = num(v.n), d = num(v.d);
    if(empty(v.n) && empty(v.d) && !empty(v.w) && f.mixed) return { value:w, n:0, d:1, w, whole:true };
    if(empty(v.n) || empty(v.d)) return { invalid:UL("typeFrac") };
    if([w, n, d].some(x => isNaN(x) || Math.round(x) !== x) || d === 0) return { invalid:UL("typeFrac") };
    const sgn = (w < 0 || n < 0) ? -1 : 1;
    return { value:sgn * (Math.abs(w) + Math.abs(n) / Math.abs(d)), n:Math.abs(n), d:Math.abs(d), w:Math.abs(w) };
  }
  function markStep(it, s){
    if(s.t === "num"){
      const res = s.fields.map((f, i) => {
        const raw = s.vals[i];
        if(f.kind === "frac"){
          const r = readFrac(f, raw); if(r.invalid) return r;
          if(f.check){ const c = f.check(r, S.lang); if(c === true) return { ok:true }; if(c === false) return { ok:false }; if(c) return c; }
          if(Math.abs(r.value - f.ans) > (f.tol || 1e-9)) return { ok:false };
          if(f.simplest && !r.whole && gcd(r.n, r.d) > 1) return { nudge:L(f.simplestMsg || { en:"That is right, but it can be simplified. Write it in simplest form.", ar:"هذا صحيح، لكن يمكن تبسيطه. اكتبه في أبسط صورة.", fa:"درست است، اما می‌شود ساده‌اش کرد. به ساده‌ترین شکل بنویس." }) };
          if(f.properMixed && !r.whole && r.n >= r.d) return { nudge:L({ en:"That is right — now write it as a mixed number.", ar:"هذا صحيح — اكتبه الآن عددًا كسريًا.", fa:"درست است — حالا آن را به صورت عدد مخلوط بنویس." }) };
          return { ok:true };
        }
        if(empty(raw)) return { invalid:UL("typeFirst") };
        if(f.check){ const r = f.check(raw, S.lang); return r === true ? { ok:true } : r === false ? { ok:false } : r; }
        if(f.kind === "text") return { ok:String(raw).trim().toLowerCase() === String(f.ans).trim().toLowerCase() };
        const v = num(raw);
        if(isNaN(v)) return { invalid:L(f.badMsg || UI.typeNum) };
        if(f.nudge){ const m = f.nudge(raw, v); if(m) return { nudge:L(m) }; }
        return { ok:Math.abs(v - f.ans) <= (f.tol || 1e-9) };
      });
      const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
      const nud = res.find(r => r.nudge); if(nud) return { invalid:nud.nudge, nudge:true };
      const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
      return { ok, marks, fix:ok ? null : s.why() };
    }
    if(s.t === "pick"){
      if(s.val == null) return { invalid:UL("pickFirst") };
      const ok = s.check ? !!s.check(s.val) : Math.abs(s.val - s.ans) <= (s.tol || 1e-9);
      return { ok, marks:[ok], fix:ok ? null : s.why() };
    }
    if(s.sel == null) return { invalid:UL("choose") };
    const ok = !!s.opts[s.sel].ok;
    return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
  }

  /* ---------------------------------------------------------- the card */
  const hasModel = it => !!(B && (it.model !== false) && B.show(it));
  function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
  const gated = it => !!(it.gate && !it.gatePassed && it.step.first === null && !it.step.skipped);
  function feedback(it){
    const s = it.step;
    if(s.first === null){
      if(s.warn) return setPrompt(s.warn, "warn");
      if(gated(it)) return it.gate.hint ? setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${L(it.gate.hint)}</span>`, "hint") : setPrompt("", "");
      if(it.gateMsg) return setPrompt(`<span>${L(it.gateMsg)}</span>`, "hint");
      const h = cfg.hint ? cfg.hint(it) : (hasModel(it) ? UI.useModel : null);
      return h ? setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${L(h)}</span>`, "hint") : setPrompt("", "");
    }
    if(s.skipped) return setPrompt(`<b>${U("skipped")}</b> ${L(s.why())}`, "bad");
    if(s.first) return setPrompt(`<b>${U("right")}</b>`, "good");
    if(s.last) return setPrompt(`<b>${U("fixed")}</b>`, "fixed");
    if(s.warn) return setPrompt(s.warn, "warn");
    setPrompt(`<b>${U("notQuite")}</b> ${L(s.fixText || s.why())}`, "bad");
  }
  function fieldHTML(f, i, s, locked){
    const m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i];
    const ro = locked ? " readonly" : "";
    if(f.kind === "frac"){
      const o = v || {};
      const im = f.neg ? "text" : "numeric";
      return `<span class="fracIn" dir="ltr">` + (f.mixed ? `<input class="cell whole${m}" data-i="${i}" data-p="w" inputmode="${im}" autocomplete="off" value="${esc(o.w)}"${ro} aria-label="whole number">` : "") +
        `<span class="stack"><input class="cell${m}" data-i="${i}" data-p="n" inputmode="${im}" autocomplete="off" value="${esc(o.n)}"${ro} aria-label="numerator"><span class="bar"></span>` +
        `<input class="cell${m}" data-i="${i}" data-p="d" inputmode="numeric" autocomplete="off" value="${esc(o.d)}"${ro} aria-label="denominator"></span></span>`;
    }
    /* a numerator to find over a printed denominator: 7/10 = [ ]/20 written as a real fraction */
    if(f.over != null) return `<span class="fracIn over" dir="ltr"><span class="stack"><input class="cell${m}" data-i="${i}" inputmode="${f.neg ? "text" : "decimal"}" autocomplete="off" spellcheck="false" value="${esc(v == null ? "" : v)}"${ro} aria-label="numerator"><span class="bar"></span><span class="den">${f.over}</span></span></span>`;
    const txt = f.kind === "text" ? " txt" : "";
    return `<input class="cell ans${txt}${m}" data-i="${i}" inputmode="${f.kind === "text" ? "text" : (f.neg ? "text" : "decimal")}" autocomplete="off" spellcheck="false" dir="ltr" value="${esc(v == null ? "" : v)}"${ro} aria-label="${esc(L1(f.lab) || U("yourAnswer"))}">`;
  }
  function answerHTML(it, s){
    const locked = s.last || s.skipped;
    if(s.t === "num") return `<div class="answers">` + s.fields.map((f, i) =>
      `<label class="ansRow${f.big ? " big" : ""}">${f.lab ? `<span class="lab">${L(f.lab)}</span>` : ""}${f.pre ? `<span class="pre">${f.pre}</span>` : ""}${fieldHTML(f, i, s, locked)}${f.unit ? `<span class="unit">${f.unit}</span>` : ""}</label>` +
      (f.keys && !locked ? `<div class="keyBar" data-keys="${i}">` + f.keys.map(k => `<button type="button" data-key="${esc(k)}">${esc(k)}</button>`).join("") + `</div>` : "")
    ).join("") + `</div>`;
    if(s.t === "pick"){
      const st = s.marks ? (s.marks[0] ? " right" : " wrong") : "";
      return `<div class="pickShow"><span>${L(s.lab || UI.yourAnswer)}</span><span class="val${st}">${s.val == null ? "?" : (s.fmt ? s.fmt(s.val) : s.val)}</span>${s.unit ? `<span class="unit">${s.unit}</span>` : ""}</div>`;
    }
    /* four sentence-length choices on a card of their own sit two by two, so the question fits the screen at full size */
    const plainLen = o => String(L1(o.h) || "").replace(/<[^>]*>/g, "").replace(/&[a-z]+;/g, "x").length;
    const auto2 = !s.two && !s.pics && s.opts.length >= 4 && s.opts.length % 2 === 0 && Math.max(...s.opts.map(plainLen)) <= 64;
    return `<div class="mcList${s.two ? " two" : ""}${auto2 ? " auto2" : ""}${s.pics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
      const show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.pics ? " pic" : ""}${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}>${s.pics ? "" : `<span class="key">${"ABCDEF"[i]}</span>`}<span>${L(o.h)}</span></button>`;
    }).join("") + `</div>`;
  }
  function paint(){
    const it = cur(); if(!it) return;
    $("qCounter").textContent = `${U("question")} ${S.i + 1} / ${S.items.length}`;
    $("progressFill").style.width = (S.items.filter(x => x.settled).length / S.items.length * 100) + "%";
    const s = it.step, model = hasModel(it);
    $("work").classList.toggle("noModel", !model);
    let h = `<div class="qBody">`;
    if(it.q) h += `<div class="qText">${L(it.q)}</div>`;
    if(it.show) h += `<div class="qShow">${L(it.show)}</div>`;
    if(it.pic) h += `<div class="qPic">${typeof it.pic === "function" ? it.pic(S.lang) : it.pic}</div>`;
    if(it.working) h += `<div class="working">${L(it.working)}</div>`;
    if(it.ask) h += `<div class="qText">${L(it.ask)}</div>`;
    if(gated(it)) h += `<div class="checkRow"><button class="checkBtn gateBtn" type="button" data-gate="1"${it.gate.ready && !it.gate.ready(it) ? " disabled" : ""}>${L1(it.gate.btn)}</button></div>`;
    else {
      h += answerHTML(it, s);
      h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? U("check") : U("again")}</button>`) + `</div>`;
    }
    h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
    $("qCard").innerHTML = h;
    feedback(it);
    bindCard();
    if(model){ $("qCard").style.removeProperty("--pk"); panelHead(it); fitBig(); drawBoard(); if(fitBoard()) drawBoard(); }
    else { $("qCard").style.maxHeight = ""; fitPlain(); }
    $("prevBtn").disabled = S.i === 0;
    $("prevBtn").textContent = U("prev");
    $("nextBtn").innerHTML = S.i === S.items.length - 1 ? U("finish") : U("next");
    $("nextBtn").classList.toggle("ready", !!it.settled);
    if(cfg.painted) cfg.painted(it, S);
  }
  function bindCard(){
    const card = $("qCard"), it = cur(), s = it.step;
    card.querySelectorAll("input[data-i]").forEach(inp => {
      inp.addEventListener("input", () => {
        const i = +inp.dataset.i;
        if(inp.dataset.p){ s.vals[i] = s.vals[i] || {}; s.vals[i][inp.dataset.p] = inp.value; card.querySelectorAll(`input[data-i="${i}"]`).forEach(x => x.classList.remove("right", "wrong")); }
        else { s.vals[i] = inp.value; inp.classList.remove("right", "wrong"); }
        s.warn = null;
      });
      inp.addEventListener("keydown", e => {
        if(e.key !== "Enter") return;
        e.preventDefault();
        if(s.last || s.skipped){ next(); return; }
        check();
      });
    });
    card.querySelectorAll("[data-key]").forEach(b => b.addEventListener("click", () => {
      const i = +b.parentNode.dataset.keys, inp = card.querySelector(`input[data-i="${i}"]`); if(!inp) return;
      const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + b.dataset.key + inp.value.slice(z);
      s.vals[i] = inp.value; inp.focus(); const p = a + b.dataset.key.length; try{ inp.setSelectionRange(p, p); }catch(e){}
    }));
    card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
      s.sel = +b.dataset.opt; s.warn = null;
      b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
    }));
    card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
    card.querySelectorAll("[data-gate]").forEach(b => b.addEventListener("click", () => passGate(it)));
  }
  /* the unscored first move (an estimate): the answer box appears once it is made */
  function passGate(it){
    if(!gated(it) || (it.gate.ready && !it.gate.ready(it))) return;
    it.gatePassed = true;
    if(it.gate.done) it.gate.done(it);
    paint(); focusAnswer();
    if(it.gate.advance && hasModel(it)) modelNext();
  }
  function focusAnswer(){
    const el = $("qCard").querySelector('input[data-p="n"]:not([readonly])') || $("qCard").querySelector("input[data-i]:not([readonly])");
    if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
  }
  function check(){
    const it = cur(), s = it.step;
    if(s.last || s.skipped) return;
    const res = markStep(it, s);
    if(res.invalid){ s.warn = res.invalid; setPrompt(res.invalid, "warn"); const c = $("qCard").querySelector(".answers,.mcList,.pickShow"); if(c && !reduceMotion){ c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); } return; }
    s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.warn = null;
    if(s.first === null){
      s.first = res.ok; it.settled = true; it.correct = res.ok;
      /* a wrong first answer: the model plays to its end, so the student sees why */
      if(!res.ok && hasModel(it)){ stopAnim(); it.mStep = B.steps(it).length - 1; }
      if(res.ok) confetti(1);
      if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
    }
    paint();
    if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
  }
  function next(){
    const it = cur();
    if(!it.settled){
      const s = it.step;
      if(s.first === null){ s.first = false; s.last = false; s.skipped = true; }
      it.settled = true; it.correct = false;
      if(hasModel(it)) it.mStep = B.steps(it).length - 1;
      if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
    }
    stopAnim();
    if(S.i < S.items.length - 1){ S.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
    else finish();
  }
  /* an answer made on the board */
  function pick(v){
    const it = cur(); if(!it || it.step.t !== "pick" || it.step.last || it.step.skipped) return;
    it.step.val = v; it.step.marks = null; it.step.warn = null;
    const box = $("qCard").querySelector(".pickShow .val");
    if(box){ box.textContent = it.step.fmt ? it.step.fmt(v) : v; box.classList.remove("right", "wrong"); }
    if(B && B.picked) B.picked(it, v);
    drawBoard();
  }

  /* ---------------------------------------------------------- the model */
  let ANIM = null, raf = 0;
  function ctxFor(){
    const svg = $("board"), w = Math.max(10, $("boardWrap").clientWidth), h = Math.max(10, $("boardWrap").clientHeight);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    const el = (tag, attrs, parent) => { const e = document.createElementNS(SVGNS, tag); for(const k in attrs || {}) if(attrs[k] != null) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
    const txt = (x, y, s, fs, fill, g, extra) => { const t = el("text", Object.assign({ x, y, "font-size":fs, fill:fill || "#0f172a", "text-anchor":"middle", "dominant-baseline":"central" }, extra || {}), g); t.textContent = s; return t; };
    const pill = (x, y, s, fs, o, g) => {
      o = o || {};
      const gg = el("g", { opacity:o.op == null ? 1 : o.op }, g);
      const t = txt(x, y, s, fs, o.color || "#0f172a", gg, { "font-weight":o.fw || 700 });
      let bw = s.length * fs * .58 + fs * .9;
      try{ bw = t.getComputedTextLength() + fs * .9; }catch(e){}
      const r = el("rect", { x:x - bw / 2, y:y - fs * .78, width:bw, height:fs * 1.56, rx:fs * .78, fill:o.bg || "#fff", stroke:o.stroke || "#cbd5e1", "stroke-width":o.sw || 1.6 }, gg);
      gg.insertBefore(r, t);
      return gg;
    };
    const gateReady = () => { const b = $("qCard").querySelector("[data-gate]"); if(b) b.disabled = false; };
    return { svg, w, h, el, txt, pill, lang:S.lang, L1, pick, reduceMotion, gateReady, gated:gated(cur()), redraw:drawBoard };
  }
  function drawBoard(){
    const it = cur(); if(!it || !hasModel(it)) return;
    if(it.mStep == null) it.mStep = 0;
    const k = ANIM ? ANIM.k : it.mStep, t = ANIM ? ANIM.t : 1;
    B.draw(ctxFor(), it, k, t);
    declutter();
    const note = $("boardNote");
    if(note){ const h0 = note.offsetHeight, html = B.note ? L(B.note(it, k)) : ""; if(note.innerHTML !== html){ note.innerHTML = html; if(note.offsetHeight !== h0 && !ANIM && fitBoard()){ B.draw(ctxFor(), it, k, t); declutter(); } } }
  }
  /* a tick label (class "tk") gives way to any other label it would sit on: the start, the answer, a pill */
  function declutter(){
    const svg = $("board"), all = [...svg.querySelectorAll("text")];
    if(!all.some(t => t.classList.contains("tk"))) return;
    const box = t => t.getBoundingClientRect();
    const hits = (r, o) => r.left < o.right + 2 && r.right > o.left - 2 && r.top < o.bottom - 1 && r.bottom > o.top + 1;
    const fixed = all.filter(t => !t.classList.contains("tk") && t.textContent.trim()).map(box).filter(r => r.width);
    const kept = [];
    all.filter(t => t.classList.contains("tk")).forEach(t => { const r = box(t); if(fixed.some(o => hits(r, o)) || kept.some(o => hits(r, o))) t.setAttribute("display", "none"); else kept.push(r); });
  }
  function panelHead(it){
    const steps = B.steps(it), n = steps.length;
    $("viewTag").textContent = B.tag ? L1(B.tag(it)) : U("model");
    const seg = $("methSeg");
    if(B.seg && (!B.seg.show || B.seg.show(it))){
      seg.hidden = false;
      seg.innerHTML = B.seg.opts.map(o => `<button type="button" data-m="${o.v}" title="${esc(L1(o.title || ""))}">${L1(o.label)}</button>`).join("");
      seg.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b.dataset.m === B.seg.get(it)); b.addEventListener("click", () => { stopAnim(); B.seg.set(it, b.dataset.m); it.mStep = 0; panelHead(it); drawBoard(); }); });
    } else seg.hidden = true;
    const box = $("stepBox");
    box.hidden = n <= 1 || gated(it);
    const k = ANIM ? ANIM.k : (it.mStep || 0);
    $("stepCap").innerHTML = n > 1 ? `<b>${k + 1}/${n}</b> ${L1(steps[k])}` : "";
    $("mBack").disabled = k <= 0 && !ANIM;
    $("mNext").disabled = k >= n - 1;
    $("mNext").textContent = U("showMe");
  }
  function animate(it, k0, k1){
    stopAnim();
    const forward = k1 > k0, k = forward ? k1 : k0;
    const dur = reduceMotion ? 0 : (B.dur ? B.dur(it, k) : 1100);
    if(!dur){ it.mStep = k1; panelHead(it); drawBoard(); return; }
    const t0 = performance.now();
    ANIM = { k, t:forward ? 0 : 1, end:() => { it.mStep = k1; } };
    panelHead(it);
    const tick = now => {
      if(!ANIM) return;
      const u = clamp((now - t0) / dur, 0, 1);
      ANIM.t = forward ? u : 1 - u;
      drawBoard();
      if(u < 1) raf = requestAnimationFrame(tick);
      else { const e = ANIM.end; ANIM = null; e(); panelHead(it); drawBoard(); }
    };
    raf = requestAnimationFrame(tick);
  }
  function stopAnim(){ if(ANIM){ cancelAnimationFrame(raf); const e = ANIM.end; ANIM = null; e && e(); } }
  /* a press during an animation finishes it first; a press at either end just redraws */
  function modelNext(){ const it = cur(); if(!it || !hasModel(it)) return; stopAnim(); const n = B.steps(it).length; if((it.mStep || 0) < n - 1) animate(it, it.mStep || 0, (it.mStep || 0) + 1); else { panelHead(it); drawBoard(); } }
  function modelBack(){ const it = cur(); if(!it || !hasModel(it)) return; stopAnim(); if((it.mStep || 0) > 0) animate(it, it.mStep, it.mStep - 1); else { panelHead(it); drawBoard(); } }

  /* the panel is sized to the real page: the board gets what is left */
  /* everything on the page that is not the work area: the board (or a plain card) gets the rest */
  function outsideH(){
    const work = $("work"), wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
    const lay = getComputedStyle(document.querySelector(".layout"));
    return (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  }
  /* a question with no model keeps the same card height, so Next never jumps about */
  function fitPlain(){
    const card = $("qCard"), it = cur();
    card.style.setProperty("--pk", 1);
    fitBig();
    if(window.innerWidth <= 980){ card.style.minHeight = ""; return; }
    const avail = Math.round(clamp(window.innerHeight - outsideH() - 2, 300, 760));
    card.style.minHeight = avail + "px";
    /* a long question (a story, a worked mistake and four choices) is set a little smaller, never past the
       screen. It is sized ONCE, with room for the longest feedback it can get, so it never changes size
       when Check is pressed (and never grows again on a right answer). */
    const key = innerWidth + "x" + innerHeight;
    let k = it && it.fitK && it.fitK.key === key ? it.fitK.k : 1;
    card.style.setProperty("--pk", k.toFixed(2));
    const s = it && it.step, f = $("fb");
    const probe = !!(s && s.first === null && !gated(it) && typeof s.why === "function" && f);
    const saved = probe ? [f.className, f.innerHTML] : null;
    if(probe){ try{ setPrompt(`<b>${U("notQuite")}</b> ${L(s.why())}`, "bad"); }catch(e){} }
    while(card.scrollHeight > avail + 1 && k > .7){ k -= .03; card.style.setProperty("--pk", k.toFixed(2)); }
    if(probe){ f.className = saved[0]; f.innerHTML = saved[1]; }
    if(it) it.fitK = { key, k };
    if(k < 1) fitBig();
  }
  /* a big answer row ("−8 + 11 = [  ]") stays on one line: it shrinks rather than wrap */
  function fitBig(){
    $("qCard").querySelectorAll(".ansRow.big").forEach(r => {
      r.style.setProperty("--bk", 1);
      let k = 1;
      while(r.scrollWidth > r.clientWidth + 1 && k > .45){ k -= .05; r.style.setProperty("--bk", k.toFixed(2)); }
    });
  }
  function fitBoard(){
    const wrap = $("boardWrap");
    $("qCard").style.minHeight = "";
    if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
    const card = $("boardCard");
    const outside = outsideH();
    const extra = card.offsetHeight - wrap.offsetHeight;
    const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 260, 620));
    const moved = Math.abs(wrap.offsetHeight - want) > 1;
    if(moved) wrap.style.height = want + "px";
    $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
    return moved;
  }
  let rz = 0;
  const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { const it = cur(); if(it && hasModel(it)){ fitBig(); fitBoard(); drawBoard(); } else if(it) fitPlain(); }); };
  window.addEventListener("resize", onResize);

  /* ---------------------------------------------------------- scores, certificate, save */
  function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
  function scores(){
    const counted = isPartial() ? S.items.filter(x => x.settled) : S.items;
    const score = counted.filter(x => x.correct).length;
    const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : S.items.length;
    const cats = {};
    counted.forEach(it => { const c = it.step.cat || "q"; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(it.step.first === true) cats[c][0]++; });
    return { score, total, counted:counted.length, cats };
  }
  const catOrder = s => CATS.filter(c => s.cats[c]).concat(Object.keys(s.cats).filter(c => !CATS.includes(c)));
  function renderCert(){
    const s = scores(), L0 = lv();
    const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
    $("certTitle").textContent = U("finished");
    $("certScore").textContent = `${s.score} / ${s.total}`;
    $("certLine").innerHTML = `${esc(cfg.title)} &middot; ${L1(L0.name)} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
    $("certBreak").innerHTML = catOrder(s).map(c => `${L1(cfg.cats && cfg.cats[c] || c)}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
    $("againBtn").textContent = U("tryAgain"); $("changeLvlBtn").textContent = U("changeLvl"); $("copyBtn").textContent = U("copy");
    return { s, pct };
  }
  function finish(){
    stopAnim();
    if(!isPartial()) S.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; if(it.step.first === null) it.step.first = false; } });
    const { s, pct } = renderCert(), L0 = lv();
    $("progressFill").style.width = "100%";
    $("certModal").classList.add("open");
    if(s.total && s.score === s.total) confetti(1.6);
    /* No typed answer is ever in the payload — only marks and counts. */
    const types = catOrder(s).map(c => c + ":" + s.cats[c][0] + "/" + s.cats[c][1]).concat(["level:" + S.levelKey]);
    if(S.lang !== "en") types.push("lang:" + S.lang);
    if(cfg.facets) cfg.facets(S).forEach(t => { if(!types.includes(t)) types.push(t); });
    if(window.MMTSave) window.MMTSave(Object.assign({
      tool:cfg.tool, topic:cfg.topic,
      level:LV[S.levelKey].name.en || LV[S.levelKey].name, levelKey:S.levelKey,
      score:s.score, total:s.total, percent:pct,
      masteryTopic:cfg.mastery,
      types,
      certificateText:cfg.title + " — " + (LV[S.levelKey].name.en || LV[S.levelKey].name) + ": " + s.score + "/" + s.total
    }, cfg.extraSave ? cfg.extraSave(S) : {}, window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {}));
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

  /* ---------------------------------------------------------- levels, language, wiring */
  function buildLevelList(){
    $("lvlTitle").textContent = U("chooseLvl");
    $("lvlSub").innerHTML = L(cfg.levelSub || "");
    $("lvlList").innerHTML = ORDER.map(k => { const L0 = LV[k];
      return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico || ""}</span><strong>${L1(L0.name)}</strong><span class="d">${L(L0.d)}</span><span class="go">&rsaquo;</span></button>`; }).join("");
    $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
  }
  function openLevels(){ stopAnim(); $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
  function startLevel(k){
    stopAnim();
    S.levelKey = k; S.i = 0;
    S.items = cfg.buildPaper(k).map(it => {
      const s = it.step;
      Object.assign(s, { first:null, last:false, marks:null, fixText:null, sel:null, val:null, warn:null, skipped:false });
      s.vals = s.vals || [];
      return Object.assign(it, { settled:false, correct:false, mStep:it.mStep || 0, gatePassed:false, gateMsg:null });
    });
    $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
    const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = L1(LV[k].name);
    if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
    if(cfg.started) cfg.started(k, S);
    paint(); focusAnswer();
  }
  function setLang(l){
    S.lang = l;
    try{ if(cfg.lang) localStorage.setItem(cfg.lang.key, l); }catch(e){}
    document.querySelectorAll("#langSeg button").forEach(b => b.classList.toggle("on", b.dataset.l === l));
    $("menuBtn").textContent = U("changeLvl");
    buildLevelList();
    if($("certModal").classList.contains("open")) renderCert();
    if(cur()){ const chip = $("levelChip"); chip.textContent = L1(LV[S.levelKey].name); paint(); }
  }
  if(cfg.lang && $("langSeg")){
    $("langSeg").hidden = false;
    $("langSeg").innerHTML = LANGS.map(l => `<button type="button" data-l="${l}" title="${{ en:"English", ar:"العربية", fa:"فارسی" }[l]}">${{ en:"EN", ar:"ع", fa:"فا" }[l]}</button>`).join("");
    $("langSeg").querySelectorAll("button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
  }

  $("nextBtn").addEventListener("click", next);
  $("prevBtn").addEventListener("click", () => { if(S.i > 0){ stopAnim(); S.i--; paint(); } });
  $("menuBtn").addEventListener("click", openLevels);
  $("changeLvlBtn").addEventListener("click", openLevels);
  $("againBtn").addEventListener("click", () => startLevel(S.levelKey));
  $("mNext").addEventListener("click", modelNext);
  $("mBack").addEventListener("click", modelBack);
  $("copyBtn").addEventListener("click", async () => {
    const s = scores();
    const line = "\u{1F3C6} Mills Maths Tools — " + cfg.title + "\n" + `${L1(lv().name)}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
    try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
    setTimeout(() => { $("copyBtn").textContent = U("copy"); }, 1800);
  });
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => {
    if(e.key === "Escape") $("toolsMenu").classList.remove("open");
    /* → steps the model when nothing is being typed */
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if(tag === "INPUT" || $("levelModal").classList.contains("open") || $("certModal").classList.contains("open")) return;
    if(e.key === "ArrowRight" && cur() && hasModel(cur())){ e.preventDefault(); modelNext(); }
    if(e.key === "ArrowLeft" && cur() && hasModel(cur())){ e.preventDefault(); modelBack(); }
  });
  if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); ro.observe(document.querySelector(".boardHead")); }

  import("/portal/shared/earlySubmit.js").then(m => {
    window.MMTSubmit = m.MMTSubmit;
    m.MMTSubmit.register({
      progress: () => ({ attempted:S.items.filter(x => x.settled).length, correct:S.items.filter(x => x.correct).length, quizLength:S.items.length || QUIZ_N }),
      finish: () => finish()
    });
  }).catch(() => {});

  $("menuBtn").textContent = U("changeLvl");
  buildLevelList();
  /* ?level=mild opens straight into that level (a teacher's link) */
  let startK = null; try{ startK = new URLSearchParams(location.search).get("level"); }catch(e){}
  if(startK && LV[startK]) startLevel(startK); else openLevels();

  /* a small surface for the automated checks; nothing in the page reads it */
  const api = { S, cfg, LV, ORDER, startLevel, scores, finish, next, check, paint, markStep, num, pick, modelNext, modelBack, setLang, L, L1, drawBoard, passGate, gated,
    get ANIM(){ return ANIM; } };
  window.__QF__ = api;
  return api;
};
})();
