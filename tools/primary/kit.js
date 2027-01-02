/* The engine for the Stage 2 and 3 look (1 Jan 2027): an opening, then one question at a time. Rules: README.md beside this file.
   PK.start({ id, name, lead, hero, parts:[{id,name,small,icon}], levels:{sweet:"…"}, screens(part, level) -> [screen], talk:{part:{level:"…"}}, check:[…], quiz:{…} })
   A screen: { lay:"side"|"wide"|"solo", pic(st) -> html, q:html, say:text, opts:[{h, ok, r, n, say}], col, yes:html, pad:{ans, r(v)}, help:true, cat }
   pad.ok(v): many answers are right, ans is one of them. seq:[2, 0, 1]: the choices are pressed in this order, hint(i, want) says what to look at (st.done is what has been pressed)
   Something to press in a picture: data-tap="x" calls tap(st, "x"), then pic(st, "tap") draws it. live(st) -> html under the question, and box:{label, n, max, mode(st), now(st)}
   for a number to type (tap(st, "num:" + value), which may return a message). fit(el) in PK.start is called each time a picture is drawn. line:true in PK.start: pictures are number lines, with room kept for them. own:"name" adds a page for the teacher's own number (part "own").
   make:true: the answer is made by pressing things. tap() returns { ok, r, y } to mark it (r: what was made, y: an extra word when it is right), and once st.shown pic draws the answer. live then needs no box.
   pad.dp(v) -> "0.045": decimals, and a point key. Every v is then in ten-thousandths (450), so that no sum is ever out by a hair. data-say="3 over 10" on an element is what is read aloud for it.
   boards:[BD.page(…)] in PK.start: the tool opens on a board that is worked by hand, with the questions as the last tab. board:true in a screen (BD.ask): the answer is made on a board, then Check.
   st is what this screen remembers: { tried:[], ok, typed, help, n, go, shown }. pic(st) is pure, so Back shows a screen as it was left. */
var PK = (function(){
"use strict";
const $ = (s, r) => (r || document).querySelector(s), SP = "\u202f", still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---- numbers: spaces as NESA writes them (1000, 10 000), and in words */
const fmt = n => { const s = String(n); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, SP); };
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function w3(n){ const h = Math.floor(n / 100), r = n % 100, t = r < 20 ? (r ? ONES[r] : "") : TENS[Math.floor(r / 10)] + (r % 10 ? "-" + ONES[r % 10] : ""); return h ? ONES[h] + " hundred" + (t ? " and " + t : "") : t; }
function groups(n){ return [[Math.floor(n / 1e9), " billion"], [Math.floor(n / 1e6) % 1000, " million"], [Math.floor(n / 1000) % 1000, " thousand"], [n % 1000, ""]]; }
function name(n, f){ if(!n) return f(0); const g = groups(n).filter(x => x[0]); return g.map((x, i) => (i ? (i === g.length - 1 && !x[1] && x[0] < 100 ? " and " : ", ") : "") + f(x[0]) + x[1]).join(""); }
const words = n => name(n, x => x ? w3(x) : "zero"), half = n => name(n, String);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[R(0, a.length - 1)];
function mix(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const ICO = {
  bk:'<path d="M15 5l-7 7 7 7"/>', nx:'<path d="M9 5l7 7-7 7"/>', rd:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2"/>',
  set:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>', eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>' };
const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z" fill="${on ? "#f59e0b" : "#e2e9f3"}" stroke="${on ? "#b45309" : "#b9c7dc"}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
/* what a question is about, the same in every place value quiz, so the teacher's reports can add them up (portal/teacher/analytics.js) */
const SKILLS = { "pv-make":"Make the number", "pv-name":"Say the number", "pv-write":"Write the number", "pv-compare":"Compare numbers", "pv-order":"Put numbers in order", "pv-count":"Count on and back", "pv-rename":"Other names for a number", "pv-times":"10, 100 or 1000 times as large", "pv-line":"Read a number line", "pv-round":"Round a number" };
const LV = [["sweet", "Sweet"], ["mild", "Mild"], ["medium", "Medium"], ["spicy", "Spicy"]], lvName = k => LV.find(x => x[0] === k)[1];

/* what this device remembers: text size and reading aloud only */
const KEY = "mmt.primary.v1"; let set = { big:false, auto:false };
try{ Object.assign(set, JSON.parse(localStorage.getItem(KEY) || "{}")); }catch(e){}
const pref = (k, v) => { if(v !== undefined){ set[k] = v; keep(); } return set[k]; };   /* a teacher's choice for one tool: boards/board.js */
const keep = () => { try{ localStorage.setItem(KEY, JSON.stringify(set)); }catch(e){} };

let C, S = { at:"open", part:"", level:"sweet", i:0, list:[], st:[] }, timers = [], app, main, foot;
const later = (f, ms) => timers.push(setTimeout(f, ms)), quiet = () => { timers.forEach(clearTimeout); timers = []; };

/* ---- reading aloud: the question, then the choices */
const canRead = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let voice = null, reading = false;
function pickVoice(){ if(!canRead) return; const v = speechSynthesis.getVoices(); voice = v.find(x => /en[-_]AU/i.test(x.lang)) || v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; }
if(canRead){ pickVoice(); try{ speechSynthesis.addEventListener("voiceschanged", pickVoice); }catch(e){} }
const plain = h => { const d = document.createElement("div"); d.innerHTML = String(h).replace(/<br\s*\/?>|<span class="big">/g, " $&"); d.querySelectorAll("[data-say]").forEach(x => { x.textContent = x.dataset.say; }); return d.textContent.replace(/(\d)[\u202f\u00a0 ](?=\d{3}(\D|$|[\u202f\u00a0 ]))/g, "$1").replace(/×/g, " times ").replace(/\s+/g, " ").trim(); };
function sayText(){
  if(S.at === "board") return S.bd.say(); if(S.at === "open") return C.name + ". " + plain(C.lead) + " " + C.parts.map(p => p.name + ": " + plain(p.small)).join(" ");
  const s = S.list[S.i], st = S.st[S.i]; if(S.at !== "ask" || !s) return plain(main.querySelector(".ask") ? main.querySelector(".ask").innerHTML : "");
  if(st.shown && st.reply) return plain(st.reply);
  return (s.say || plain(s.q)) + (s.opts && !s.mute ? " " + s.opts.map(o => (o.say || plain(o.h)).replace(/\.$/, "") + ".").join(" ") : "");
}
function hush(){ if(canRead) try{ speechSynthesis.cancel(); }catch(e){} reading = false; paintRead(); }
function read(){ if(!canRead) return; if(reading){ hush(); return; } try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sayText()); if(voice) u.voice = voice; u.lang = voice ? voice.lang : "en-AU"; u.rate = .9; u.onend = u.onerror = () => { reading = false; paintRead(); }; reading = true; speechSynthesis.speak(u); }catch(e){ reading = false; } paintRead(); }
function paintRead(){ const b = $("#pkRead"); if(b){ b.setAttribute("aria-pressed", reading); b.querySelector("span").textContent = reading ? "Stop" : "Read it to me"; } }

/* ---- the opening */
function open_(){
  quiet(); hush(); offBoard(); S.at = "open"; document.body.dataset.at = "open"; tabs("ask");
  main.className = "first";
  main.innerHTML = `<div class="hero">${C.hero()}</div><div class="go"><h1>${C.name}</h1><p class="lead">${C.lead}</p>
    <p class="lvH" id="pkLvH"></p><div class="lv" role="group" aria-label="How much help">${LV.map(l => `<button type="button" class="lvB lvl ${l[0]}" data-lv="${l[0]}">${l[1]}</button>`).join("")}</div>
    <div class="parts">${C.parts.map(p => `<button type="button" class="partB" data-part="${p.id}">${p.icon}<span>${p.name}<small>${p.small}</small></span></button>`).join("")}</div>${C.quiz ? '<div id="pkSlot"></div>' : ""}</div>`;
  foot.hidden = true; lvPaint();
  if(C.quiz) $("#pkSlot").appendChild($("#mmtAuthSlot"));
}
function lvPaint(){ document.querySelectorAll("[data-lv]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lv === S.level)); const h = $("#pkLvH"); if(h) h.innerHTML = `<b class="lvl ${S.level}">${lvName(S.level)}:</b> ${C.levels[S.level]}`; }

/* ---- a board worked by hand (boards/board.js) */
function tabs(id){ document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id)); }
function offBoard(){ if(S.bd){ S.bd.leave(); S.bd = null; } main.onclick = null; const st = S.at === "ask" && S.st[S.i]; if(st && st.b){ st.b.stop && st.b.stop(); st.b = null; } }
function board(id){ quiet(); hush(); shut(); offBoard(); S.at = "board"; S.bd = C.boards.find(b => b.id === id) || C.boards[0]; document.body.dataset.at = "board"; main.className = "bdM bd-" + S.bd.id; foot.hidden = true; S.bd.mount(main, S.level); tabs(S.bd.id); scrollTo(0, 0); }
/* ---- a set of questions */
function begin(part, level, at){
  quiet(); hush(); shut(); offBoard(); tabs("ask"); S.part = part; S.level = level || S.level; S.at = "ask"; S.i = at || 0; S.saved = false; S.list = C.screens(part, S.level);
  S.st = S.list.map(() => ({ tried:[], ok:false, typed:"", help:false, n:0, go:0, shown:false, first:null }));
  if(C.quiz && window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  foot.hidden = false; document.body.dataset.at = "ask"; $("#pkNext").classList.remove("ghost"); show();
}
function show(){
  quiet(); hush(); S.st.forEach(x => { if(x.b){ x.b.stop && x.b.stop(); x.b = null; } }); const s = S.list[S.i], st = S.st[S.i]; st.go = 0;
  foot.classList.toggle("ownF", !!s.own);
  const noPic = !s.pic && !s.help && !s.board, lay = noPic ? "solo" : s.lay || "side";
  main.className = "stage" + (lay === "side" ? "" : " " + lay) + (s.col ? " tall" : "") + (s.board ? " brd" : "");
  main.innerHTML = (noPic ? "" : s.board ? `<div class="bdBoard" id="pkBrd"><div class="bdHost"></div></div>` : `<div class="pic" id="pkPic"></div>`) + `<div class="ask"><h2 class="q" id="pkQ" tabindex="-1">${s.q}</h2>` +
    (s.live ? (s.box ? `<div class="own${s.box.max > 20 ? " long" : ""}"><label>${s.box.label} <input id="pkNum" type="text" inputmode="${s.box.im || (s.box.show ? "decimal" : "numeric")}" autocomplete="off" maxlength="${s.box.max}" value="${(s.box.show || fmt)(s.box.n)}"></label><span class="row" id="pkMode" role="group" aria-label="What to do"></span></div>` : "") + `<div class="live" id="pkLive"></div>` : "") +
    (s.pad ? `<div class="typed" id="pkTyped" aria-live="polite"></div><div class="padRow"><div class="pad${s.pad.dp ? " dp" : ""}" role="group" aria-label="Number pad">${[1,2,3,4,5,6,7,8,9,0].map(d => `<button type="button" data-d="${d}">${d}</button>`).join("")}${s.pad.dp ? '<button type="button" class="pt" data-d="." aria-label="Decimal point">.</button>' : ""}</div><div class="padB"><button type="button" class="act" data-d="ok">Check</button><button type="button" class="fb" data-d="x" aria-label="Rub out the last digit">Rub out</button></div></div>`
           : s.board ? `<p class="seeN" id="pkSee"></p><div class="acts"><button type="button" class="act" data-brd="1">Check</button></div>` : !s.opts ? "" : `<div class="acts${s.col ? " col" : ""}${!C.quiz && s.opts.length > 1 && !s.opts.every(o => /^[A-Z]$/.test(plain(o.h))) ? " abc" : ""}" role="group" aria-label="Choices">${s.opts.map((o, i) => `<button type="button" class="opt" data-o="${i}">${o.h}</button>`).join("")}</div>`) +
    `<p class="reply" id="pkReply" aria-live="polite" aria-atomic="true"></p></div>`;
  if(s.board){ const b = s.make(main.querySelector(".bdHost"), (t, x) => { if(!st.b) return; if(t !== "move"){ st.bs = x.state(); if(t === "full" || t === "none"){ st.reply = s.msg ? s.msg(t, x) : ""; } else if(!st.shown) st.reply = ""; paint(); } else see(); }); st.b = b; b.load(st.bs || s.start); if(s.cards) b.only(s.cards); }
  paint(st.seen ? false : "in"); st.seen = true; dots();
  if(!C.quiet) try{ $("#pkQ").focus({ preventScroll:true }); }catch(e){}
  if(innerWidth <= 900) scrollTo(0, 0);
  if(set.auto) later(read, 350);
}
/* a question on a board: the number so far (Sweet), or only when it is marked */
function see(){ const s = S.list[S.i], st = S.st[S.i], e = $("#pkSee"); if(e) e.innerHTML = s.see || (st.shown && s.lay !== "wide") ? s.digits(st.b) : "";   /* digit cards: the number is in the houses, and the reply says it */ }
function markBoard(){
  const s = S.list[S.i], st = S.st[S.i], b = st.b; if(!b || st.shown) return; quiet(); hush(); const e = s.empty && s.empty(b); if(e){ st.reply = e; paint("tap"); return; }
  const ok = s.want(b), y = () => typeof s.yes === "function" ? s.yes(b) : s.yes; settle(ok); st.miss = (st.miss || 0) + (ok ? 0 : 1); if(ok){ st.ok = st.shown = true; st.reply = "<strong>Yes.</strong> " + y(); } else{ st.reply = "<strong>Not yet.</strong> " + s.r(b); if(st.miss > 1){ st.shown = true; b.load(s.answer, "add"); st.bs = b.state(); st.reply = "<strong>Here it is.</strong> " + y(); } }
  paint("tap"); dots(); submitPaint();
}
function paint(move){
  const s = S.list[S.i], st = S.st[S.i], p = $("#pkPic"); if(s.board && st.b){ st.b.lock(st.shown); see(); $("[data-brd]").disabled = st.shown; }
  if(p){ const hid = !!s.help && !st.help && !st.shown; p.classList.toggle("wait", hid); p.classList.toggle("lp", !!C.line); if(hid) p.innerHTML = `<button type="button" class="act" data-help>${ico("eye")}Show me a picture</button>`; else{ p.innerHTML = s.pic(st, move); if(C.fit) C.fit(p); } }
  document.querySelectorAll(".opt").forEach((b, i) => { const o = s.opts[i]; if(s.seq){ const k = st.shown ? s.seq.indexOf(i) : (st.done || []).indexOf(i); b.classList.toggle("yes", k >= 0); if(k >= 0) b.dataset.n = k + 1; b.classList.toggle("shk", !st.shown && st.bad === i); b.disabled = st.shown || k >= 0; return; } const t = st.tried.includes(i) || (st.shown && !!o.ok); b.classList.toggle("yes", t && !!o.ok); b.classList.toggle("no", t && !o.ok); b.disabled = st.shown || (t && !o.ok); });
  const ty = $("#pkTyped"); if(ty){ const w = s.pad.dp ? st.typed : st.typed && fmt(+st.typed); ty.innerHTML = w || "&nbsp;"; ty.setAttribute("aria-label", w || "Nothing typed yet"); document.querySelectorAll("[data-d]").forEach(b => b.disabled = st.shown || ((b.dataset.d === "ok" || b.dataset.d === "x") && !st.typed)); }
  const lv = $("#pkLive"); if(lv){ lv.innerHTML = s.live(st); if(s.box) $("#pkMode").innerHTML = s.box.mode(st); }
  const r = $("#pkReply"), was = r.textContent; r.innerHTML = st.reply || ""; r.className = "reply " + (st.reply ? ((st.shown && st.ok) || /^<strong>Yes/.test(st.reply) ? "ok" : "go") : "");
  if(st.reply && r.textContent !== was && innerWidth <= 900){ const over = r.getBoundingClientRect().bottom + 8 - foot.getBoundingClientRect().top; if(over > 0) scrollBy({ top:over, behavior:still() ? "auto" : "smooth" }); }      /* on a phone, bring the reply out from under the buttons */
  $("#pkNext").classList.toggle("quiet", !st.shown && !!(s.opts || s.pad || s.make)); $("#pkBack").disabled = false;
}
function dots(){ $("#pkDots").innerHTML = `<span class="sr">Question ${S.i + 1} of ${S.list.length}</span>` + S.list.map((x, i) => `<i class="${i === S.i ? "on" : ""} ${S.st[i].shown ? (C.quiz ? (S.st[i].first ? "star" : "half") : "done") : ""}"></i>`).join(""); }
/* the picture counts up: n goes 1, 2, … to the answer, unless the person asked for less movement */
function climb(to){ const st = S.st[S.i], s = S.list[S.i], p = $("#pkPic"); if(!to || !p) return; if(still() || to < 2){ st.n = to; paint(true); return; } const step = Math.max(70, 900 / to); for(let k = 1; k <= to; k++) later(() => { st.n = k; $("#pkPic").innerHTML = s.pic(st, true); }, k * step); }
function settle(ok){ const st = S.st[S.i]; if(st.first === null) st.first = ok; }
/* what a typed answer is worth, and how one is shown: decimals are in ten-thousandths */
const worth = (s, st) => s.pad.dp ? Math.round(+st.typed * 1e4) : +st.typed, seen = (s, v) => s.pad.dp ? s.pad.dp(v) : fmt(v), put = (s, st) => { st.typed = s.pad.dp ? s.pad.dp(s.pad.ans) : String(s.pad.ans); };
/* choices pressed in order: the last one goes in by itself */
function inOrder(s, st, i){
  st.done = st.done || []; if(st.done.includes(i)) return; quiet(); hush(); const want = s.seq[st.done.length]; st.bad = null;
  if(i === want){ st.done.push(i); if(st.done.length >= s.opts.length - 1){ settle(true); st.ok = st.shown = true; st.reply = "<strong>Yes.</strong> " + s.yes; } else st.reply = "<strong>Yes.</strong> Now the next one."; }
  else{ settle(false); st.bad = i; st.miss = (st.miss || 0) + 1; st.reply = "<strong>Not yet.</strong> " + s.hint(i, want); if(C.quiz && st.miss > 2){ st.shown = true; st.reply = "<strong>Here it is.</strong> " + s.yes; } }
  paint("tap"); dots(); submitPaint(); if(!st.shown && document.activeElement === document.body){ const b = document.querySelector(".opt:not([disabled])"); if(b) b.focus({ preventScroll:true }); }
}
function choose(i){
  const s = S.list[S.i], st = S.st[S.i], o = s.opts && s.opts[i]; if(o && s.seq && !st.shown){ inOrder(s, st, i); return; } if(!o || st.shown || st.tried.includes(i)) return;
  quiet(); hush(); st.tried.push(i); st.pick = o.v; settle(!!o.ok);
  if(o.ok){ st.ok = st.shown = true; st.reply = "<strong>Yes.</strong> " + s.yes; }
  else{ const last = st.tried.length >= s.opts.length - 1; st.reply = "<strong>Not yet.</strong> " + o.r; if(last && C.quiz && s.opts.length > 2){ st.shown = true; st.reply += " " + s.yes; } }
  if(o.ok && s.to && !still()) st.n = 1;
  paint(true); dots(); if(o.ok && s.to) climb(s.to); submitPaint();
}
function pad(d){
  const s = S.list[S.i], st = S.st[S.i]; if(!s.pad || st.shown) return;
  if(d === "x") st.typed = st.typed.slice(0, -1);
  else if(d === "ok"){ if(!st.typed) return; const v = worth(s, st), ok = s.pad.ok ? s.pad.ok(v) : v === s.pad.ans; settle(ok); st.tries = (st.tries || 0) + 1;
    if(ok){ st.ok = st.shown = true; st.reply = "<strong>Yes.</strong> " + s.yes; }
    else if(st.tries >= (C.quiz ? 2 : 3)){ st.shown = true; st.reply = `<strong>${s.pad.ok ? "It could be" : "It is"} ${seen(s, s.pad.ans)}.</strong> ` + s.yes; put(s, st); }
    else st.reply = "<strong>Not yet.</strong> " + s.pad.r(v);
    dots(); submitPaint(); }
  else if(s.pad.dp){ if(st.typed.length < (s.pad.max || 6) && !(d === "." && st.typed.includes("."))){ st.typed = d === "." ? (st.typed || "0") + "." : st.typed === "0" ? d : st.typed + d; if(st.reply) st.reply = ""; } }
  else if(st.typed.length < (s.pad.max || 9)){ st.typed = String(+(st.typed + d)); if(st.reply) st.reply = ""; if(st.typed === "0") st.typed = ""; }
  paint(true);
}
/* something in the picture was pressed, or a number typed; the button pressed keeps the focus after the picture is drawn again */
function tap(v, t){ const s = S.list[S.i], st = S.st[S.i]; if(S.at !== "ask" || !s || !s.tap || (s.make && st.shown)) return; const box = t && t.id === "pkNum", a = s.tap(st, v) || "";
  if(a.r || a.ok){ quiet(); hush(); settle(!!a.ok); if(a.ok){ st.ok = st.shown = true; st.reply = "<strong>Yes.</strong> " + (a.y ? a.y + " " : "") + s.yes; } else{ st.miss = (st.miss || 0) + 1; st.shown = !!C.quiz && st.miss > 1; st.reply = `<strong>Not yet.</strong> ${a.r}` + (st.shown ? " " + s.yes : ""); } dots(); submitPaint(); } else st.reply = a; paint("tap"); if(!box && t && !document.contains(t)){ const b = [...document.querySelectorAll("[data-tap]")].find(x => x.dataset.tap === v && !x.disabled) || $("#pkQ"); if(b) try{ b.focus({ preventScroll:true }); }catch(e){} } }
function next(){
  if(S.at === "open" || S.at === "board"){ return; } if(S.part === "own"){ open_(); return; } if(S.at === "end"){ open_(); return; }
  if(C.quiz && !S.st[S.i].shown){ const st = S.st[S.i], s = S.list[S.i]; if(!st.asked){ st.asked = true; st.reply = "<strong>Have a go first.</strong> Or press Next again to see the answer."; paint(true); return; } settle(false); st.shown = true; if(s.board){ st.b.load(s.answer, "add"); st.bs = st.b.state(); } const Y = typeof s.yes === "function" ? s.yes(st.b) : s.yes; st.reply = (s.pad ? `<strong>${s.pad.ok ? "It could be" : "It is"} ${seen(s, s.pad.ans)}.</strong> ` : "<strong>Here it is.</strong> ") + Y; if(s.pad) put(s, st); paint(true); dots(); submitPaint(); return; }
  if(S.i < S.list.length - 1){ S.i++; show(); } else end();
}
function back(){ if(S.at === "open" || S.at === "board") return; if(S.at === "end" && !C.quiz){ S.at = "ask"; document.body.dataset.at = "ask"; $("#pkNext").classList.remove("ghost"); show(); return; } if(S.at === "ask" && S.i){ S.i--; show(); } else open_(); }

/* a code to scan, so students can open this board on their own devices: no sign-in, nothing saved */
/* ---- a code to scan, large enough for a class: what({ t, url, lv }) — lv offers a level of its own for each group */
const SITE = "https://millsmathstools.au";   /* a code is for another device, so it is always the live address, wherever this page was opened from */
function code(w){
  const V = $("#pkQr"), from = document.activeElement; let l = ""; hush(); V.hidden = false; V._from = from;
  const draw = () => {
    const u = new URL(w.url); if(l) u.searchParams.set("level", l);
    V.innerHTML = `<div class="qrC"><h2 id="pkQrH">${w.t}<button class="x" type="button" data-qx aria-label="Close">&times;</button></h2><div class="qrP"></div><div class="qrS">${w.lv ? `<h3>Level</h3><div class="qrL" role="group" aria-label="Level"><button type="button" data-ql="" aria-pressed="${!l}">Students choose</button>${LV.map(x => `<button type="button" class="lvl ${x[0]}" data-ql="${x[0]}" aria-pressed="${l === x[0]}">${x[1]}</button>`).join("")}</div>` : ""}<p class="qrU">${u.host + u.pathname + u.search}</p><button type="button" class="shB" data-qc>Copy the link</button><p>${w.p}</p></div></div>`;
    import("/mmt-screen/widgets/vendor/qrcodegen.js").then(m => { const Q = (m.default || m.qrcodegen).QrCode, c = Q.encodeText(u.href, Q.Ecc.MEDIUM), n = c.size; let d = ""; for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) if(c.getModule(x, y)) d += `M${x + 3} ${y + 3}h1v1h-1z`; const p = V.querySelector(".qrP"); if(p) p.innerHTML = `<svg viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="Code to scan" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path d="${d}" fill="#10233f"/></svg>`; }).catch(() => { const p = V.querySelector(".qrP"); if(p) p.textContent = "The code can't be drawn just now. Use the address."; });
  };
  V.onclick = e => { const t = e.target.closest("button"); e.stopPropagation(); if(e.target === V || (t && t.dataset.qx !== undefined)) uncode(); else if(t && t.dataset.ql !== undefined){ l = t.dataset.ql; draw(); V.querySelector(`[data-ql="${l}"]`).focus(); } else if(t && t.dataset.qc !== undefined){ const u = new URL(w.url); if(l) u.searchParams.set("level", l); (navigator.clipboard ? navigator.clipboard.writeText(u.href) : Promise.reject()).then(() => { t.textContent = "Copied"; }, () => { const r = document.createRange(); r.selectNodeContents(V.querySelector(".qrU")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); t.textContent = "Selected: copy it now"; }); } };
  draw(); V.querySelector("[data-qx]").focus();
}
function uncode(){ const V = $("#pkQr"); if(!V || V.hidden) return false; V.hidden = true; V.innerHTML = ""; if(V._from && V._from.isConnected) V._from.focus(); return true; }
/* the board on the screen, for a student's own device: no panels, no menus */
function qr(){ const u = new URL(SITE + location.pathname), sp = u.searchParams; if(C.stage2) sp.set("stage", "2"); sp.set("board", S.bd.id); sp.set("level", S.level); sp.set("solo", "1"); code({ t:"This board, on student devices", url:u.href, p:"No sign-in, and nothing is saved." }); }
/* ---- the end: say it to a partner, then what next */
function end(){
  quiet(); hush(); offBoard(); S.at = "end"; $("#pkNext").classList.add("ghost"); document.body.dataset.at = "end"; main.className = "stage solo"; const k = LV.findIndex(x => x[0] === S.level), nx = LV[k + 1], other = C.parts.find(p => p.id !== S.part), P = C.parts.find(p => p.id === S.part);
  if(C.quiz){ quizEnd(nx); return; }
  if(S.part === "check"){ main.innerHTML = C.check.end(); $("#pkDots").innerHTML = ""; return; }
  main.innerHTML = `<div class="ask"><h2 class="q">${C.talk[S.part][S.level]}</h2><p class="reply" style="min-height:0">Tell a partner.</p>
    <div class="endB">${nx ? `<button type="button" class="act lvl ${nx[0]}" data-go="${S.part}:${nx[0]}">${P.name}: ${nx[1]}</button>` : ""}<button type="button" class="act" data-go="${other.id}:${S.level}">${other.name}</button><button type="button" class="act" data-go="${S.part}:${S.level}">Again</button>${C.own ? `<button type="button" class="act" data-part="own">${C.own}</button>` : ""}</div></div>`;
  $("#pkDots").innerHTML = "";
}
/* ---- practice: marks the first go, saves marks and counts only */
function tally(){ const all = S.st.map((st, i) => ({ st, s:S.list[i] })), did = all.filter(x => x.st.shown); return { all, did, score:did.filter(x => x.st.first).length }; }
function submitPaint(){ if(C.quiz && window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh(); }
function quizEnd(nx){
  shut(); const t = tally(), part = window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial(), tot = part ? t.did.length : S.list.length, pct = tot ? Math.round(100 * t.score / tot) : 0;
  const lock = new URLSearchParams(location.search).get("assignment") === "1";
  main.innerHTML = `<div class="ask"><h2 class="q">${t.score} right the first time, out of ${tot}</h2><div class="stars" role="img" aria-label="${t.score} stars out of ${tot}">${Array.from({ length:tot }, (x, i) => star(i < t.score)).join("")}</div><p class="reply certSub" style="min-height:0"></p>
    <div class="endB"><button type="button" class="act" data-go="${S.part}:${S.level}">Again</button>${nx && !lock ? `<button type="button" class="act lvl ${nx[0]}" data-go="${S.part}:${nx[0]}">${nx[1]}</button>` : ""}${C.quiz.tool ? `<a class="act" style="text-decoration:none" href="${C.quiz.tool}">See how it works</a>` : ""}</div></div>`;
  $("#pkDots").innerHTML = "";
  const by = {}; (part ? t.did : t.all).forEach(x => { const c = x.s.cat; by[c] = by[c] || [0, 0]; by[c][1]++; if(x.st.first) by[c][0]++; });
  const types = Object.keys(by).map(c => ({ typeId:c, label:C.quiz.cats[c], correct:by[c][0], total:by[c][1] })); types.push("level:" + S.level); if(C.stage2) types.push("stage:2");
  const pics = t.all.filter(x => x.s.help && x.st.help).length, could = t.all.filter(x => x.s.help).length; if(could) types.push("model:" + pics + "/" + could);
  if(!S.saved){ S.saved = true; if(window.MMTSave) window.MMTSave(Object.assign({ tool:C.quiz.save, topic:C.quiz.topic, level:lvName(S.level), levelKey:S.level, score:t.score, total:tot, percent:pct, masteryTopic:C.quiz.mastery, types, certificateText:C.name + ": " + lvName(S.level) + ", " + t.score + "/" + tot }, window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})); }
}

/* ---- the sheet: the Teacher button (Menu in the practice) */
const PAN = [["pkSheet", "pkSet"], ["pkTools", "pkTb"]], openP = () => PAN.find(p => $("#" + p[0]) && !$("#" + p[0]).hidden);
function sheet(id){
  const p = PAN.find(x => x[0] === (id || "pkSheet")), o = openP(); if(o) shut(true); hush(); $("#" + p[0]).hidden = $("#pkBackdrop").hidden = false; $("#" + p[1]).setAttribute("aria-expanded", "true"); p[0] === "pkTools" ? paintTools() : paintSheet(); $("#" + p[0] + " .x").focus();
}
function shut(quietly){ const p = openP(); if(p){ $("#" + p[0]).hidden = $("#pkBackdrop").hidden = true; $("#" + p[1]).setAttribute("aria-expanded", "false"); if(quietly !== true) $("#" + p[1]).focus(); } }
/* ---- Tools: what students do on their own. The rows are the ones tools/build-links.mjs writes; here they are put in order and the two main ones are made large */
const ICQ = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="8" width="30" height="35" rx="5" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.6"/><rect x="17" y="4" width="14" height="8" rx="3" fill="#1d4ed8"/><path d="M15.500 21.500l3 3 5-6M15.500 33l3 3 5-6" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 22.500h6M28 34h6" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/></svg>', ICW = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 5h20l8 8v30H10z" fill="#ffedd5" stroke="#b45309" stroke-width="2.600" stroke-linejoin="round"/><path d="M30 5v8h8" fill="none" stroke="#b45309" stroke-width="2.600" stroke-linejoin="round"/><path d="M16 20h16M16 27h16M16 34h7" stroke="#b45309" stroke-width="3" stroke-linecap="round"/><path d="M27 39l1.200-5L39 23.200l3.800 3.800L32 37.800z" fill="#fff" stroke="#b45309" stroke-width="2.400" stroke-linejoin="round"/></svg>';
let TL = null;
function toolsInit(){
  const P = $("#practiseMenu"); if(!P || !$("#pkTools")) return; const at = `/stage-${C.stage2 ? 2 : 3}/`, rows = [...P.querySelectorAll(".mmtlRow")].map(r => ({ r, a:r.querySelector("a") })).filter(x => x.a), has = (x, s) => x.a.getAttribute("href").includes(s), quiz = rows.find(x => has(x, "/online-quizzes/") && has(x, at)) || rows.find(x => has(x, "/online-quizzes/")), ws = rows.find(x => has(x, "/worksheet-creators/"));
  P.querySelectorAll(".mmtlHead,.menuRule").forEach(x => x.remove()); rows.forEach(x => { x.a.target = "_blank"; x.a.rel = "noopener"; });
  const big = (x, name, ic) => { const T = x.a.querySelector(".mmtlT"), sm = T.querySelector("small"), act = x.r.querySelector(".mmtlActs"), row = document.createElement("div"); x.r.classList.add("big"); row.className = "gvA"; if(act) row.append(act); x.r.append(row); x.a.insertAdjacentHTML("afterbegin", ic); const s = sm ? sm.textContent : ""; T.innerHTML = `<b>${name}</b><small></small>`; T.querySelector("small").textContent = s; return row; };
  const sign = P.querySelector(".mmtlSignIn");
  if(quiz){ const row = big(quiz, "Student quiz", ICQ), b = document.createElement("button"); b.type = "button"; b.className = "mmtlAct"; b.id = "pkQq"; b.textContent = "Code to scan"; b.addEventListener("click", e => { e.stopPropagation(); code({ t:"Student quiz: " + C.name, url:SITE + quiz.a.getAttribute("href"), lv:true, p:"Students who sign in have their result saved." }); }); row.append(b); P.append(quiz.r); }
  if(ws){ big(ws, "Worksheet creator", ICW); P.append(ws.r); }
  if(sign) P.append(sign);
  const rest = rows.filter(x => x !== quiz && x !== ws); if(rest.length){ P.insertAdjacentHTML("beforeend", "<h3>More practice</h3>"); rest.forEach(x => P.append(x.r)); }
  const wrap = P.closest(".mmtlWrap"); wrap.insertAdjacentHTML("afterend", '<div id="pkThis" hidden><h3>This board</h3><button type="button" class="shB" id="bdQr">On student devices <span>Code to scan</span></button><a class="shB" id="bdPrint" target="_blank" rel="noopener">Print this board</a></div><h3>For the lesson</h3>');
  const les = document.querySelector('#toolsMenu a[href*="lesson-plan"]'); if(les) document.querySelector("#toolsMenu").closest(".mmtlWrap").insertAdjacentHTML("beforebegin", `<a class="shB" id="pkLes" target="_blank" rel="noopener" href="${les.getAttribute("href")}${C.stage2 ? "?stage=2" : ""}">Hands-on lesson <span>To print</span></a>`);
  if(les){ const h = les.previousElementSibling, r = les.nextElementSibling; if(h && h.matches(".mmtlHead") && (!r || r.matches(".menuRule"))){ h.remove(); if(r) r.remove(); } les.remove(); }   /* it has its own button, so not in Explore more as well */
  const bm = $("#besideMenu"); if(bm) bm.addEventListener("click", e => { if(e.target.closest("[data-beside]")) setTimeout(shut, 0); }, true);   /* the calculator opens beside the board, so the panel gets out of its way */
  TL = { quiz, ws, href:ws && ws.a.getAttribute("href") };
}
function paintTools(){
  if(!TL) return; const q = (C.stage2 ? "stage=2&" : "") + "level=" + S.level; if(TL.ws) TL.ws.a.href = TL.href + "?" + q; const on = S.at === "board" && !!TL.ws; $("#pkThis").hidden = !on; if(on) $("#bdPrint").href = TL.href + "?" + q + "&" + S.bd.print();
}
function paintSheet(){ lvPaint(); const bs = $("#pkBd"); if(bs){ bs.hidden = S.at !== "board"; bs.innerHTML = S.at === "board" ? S.bd.sheet() : ""; } const nw = $("#pkNew"); if(nw) nw.hidden = S.at === "board"; if(C.boards && $("#pkHome")) $("#pkHome").hidden = true; document.querySelectorAll("#pkSheet [data-stage]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.stage === "2") === !!C.stage2)); document.querySelectorAll("#pkSheet [data-big]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.big === "1") === set.big)); document.querySelectorAll("#pkSheet [data-auto]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.auto === "1") === set.auto)); document.documentElement.classList.toggle("bigT", set.big); const f = $("#pkFs span"); if(f) f.textContent = document.fullscreenElement ? "On" : "Off"; }
function full(){ const d = document, e = d.documentElement; if(d.fullscreenElement) d.exitFullscreen(); else if(e.requestFullscreen) e.requestFullscreen().catch(() => {}); }

function start(cfg){
  C = cfg; $("#pkTitle").textContent = C.name; app = $(".app"); main = $("#pkMain"); foot = $("#pkFoot"); const q = new URLSearchParams(location.search);
  if(q.get("assignment") === "1") document.documentElement.classList.add("lock");
  if(LV.some(l => l[0] === q.get("level"))) S.level = q.get("level");
  document.addEventListener("click", e => {
    const t = e.target.closest("button,[data-help]"); if(!t) return; const d = t.dataset;
    if(d.tab){ d.tab === "ask" ? open_() : board(d.tab); } else if(d.bcov !== undefined){ S.bd.covers(d.bcov === "1"); paintSheet(); } else if(d.brd) markBoard(); else if(d.bput !== undefined){ const r = S.bd.put(d.bput || $("#bdNum").value, d.bkind); if(r === false) $("#bdNumMsg").textContent = "That number doesn't fit on this board."; else shut(); } else if(t.id === "bdQr") qr();
    else if(d.tap !== undefined) tap(d.tap, t); else if(d.o !== undefined) choose(+d.o); else if(d.d !== undefined) pad(d.d); else if(d.help !== undefined){ S.st[S.i].help = true; paint(true); }
    else if(d.part) begin(d.part); else if(d.go){ const g = d.go.split(":"); S.level = g[1]; begin(g[0], g[1], +g[2] || 0); }
    else if(d.lv){ S.level = d.lv; lvPaint(); if(S.at === "board") S.bd.level(d.lv); else if(S.at !== "open") begin(C.parts.some(p => p.id === S.part) ? S.part : C.parts[0].id, d.lv); }
    else if(d.big){ set.big = d.big === "1"; keep(); paintSheet(); dispatchEvent(new Event("resize")); /* a board measures itself again only when its size changes, so change it for a moment */ document.querySelectorAll(".bdHost").forEach(h => { h.style.marginRight = "1px"; requestAnimationFrame(() => requestAnimationFrame(() => { h.style.marginRight = ""; })); }); } else if(d.auto){ set.auto = d.auto === "1"; keep(); paintSheet(); }
    else if(d.menu){ const m = document.getElementById(d.menu), was = m.classList.contains("open"); if(C.quiz){ m.classList.toggle("open", !was); t.setAttribute("aria-expanded", !was); } }
    else if(t.id === "pkNext") next(); else if(t.id === "pkBack") back(); else if(t.id === "pkRead") read(); else if(t.id === "pkSet") $("#pkSheet").hidden ? sheet() : shut(); else if(t.id === "pkTb") $("#pkTools").hidden ? sheet("pkTools") : shut(); else if(t.id === "pkX" || t.id === "pkTx") shut(); else if(t.id === "pkHome"){ shut(); open_(); } else if(t.id === "pkNew"){ begin(S.part || C.parts[0].id, S.level); } else if(t.id === "pkCheck") begin("check"); else if(t.id === "pkFs") full(); else if(d.stage){ const u = new URLSearchParams(location.search); d.stage === "2" ? u.set("stage", "2") : u.delete("stage"); u.set("level", S.level); location.search = u; }
  });
  document.addEventListener("input", e => { if(e.target.id === "pkNum" && e.target.value.trim()) tap("num:" + e.target.value, e.target); });
  document.addEventListener("change", e => { if(e.target.id === "pkNum"){ const s = S.list[S.i]; if(!s || !s.box) return; e.target.value = (s.box.show || fmt)(s.box.now(S.st[S.i])); } });
  $("#pkBackdrop").addEventListener("click", shut); document.addEventListener("fullscreenchange", paintSheet);
  if(C.fit){ const f = () => { const p = $("#pkPic"); if(p) C.fit(p); }; addEventListener("resize", f); if(document.fonts && document.fonts.ready) document.fonts.ready.then(f); }
  document.addEventListener("keydown", e => {
    if(e.key === "Escape"){ if(!uncode()) shut(); return; } if(e.ctrlKey || e.metaKey || e.altKey || openP() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""))) return;
    const s = S.at === "ask" && S.list[S.i], on = e.target.closest && e.target.closest("button,a"); if(document.getElementById("mmtLoginOverlay") && document.getElementById("mmtLoginOverlay").style.display !== "none") return;
    if(s && s.pad){ if(/^\d$/.test(e.key) || (e.key === "." && s.pad.dp)){ pad(e.key); e.preventDefault(); return; } if(e.key === "Backspace"){ pad("x"); e.preventDefault(); return; } if(e.key === "Enter" && !on && !S.st[S.i].shown){ pad("ok"); e.preventDefault(); return; } }
    else if(s && /^[1-4]$/.test(e.key)){ choose(+e.key - 1); return; }
    if(S.at === "board"){ if(e.key === "r" || e.key === "R") read(); else if(e.key === "f" || e.key === "F") full(); else if(/^g$/i.test(e.key)){ const g = main.querySelector(".bdGoal"); if(g) g.click(); } else if(/^u$/i.test(e.key)) S.bd.undo(); return; }
    if(e.key === "ArrowRight"){ if(S.at !== "open") next(); } else if(e.key === "ArrowLeft") back(); else if(e.key === "r" || e.key === "R") read(); else if(e.key === "f" || e.key === "F") full();
  });
  if(!canRead) $("#pkRead").classList.add("ghost");
  toolsInit(); paintSheet(); if(C.quiz) $("#pkSheet").querySelectorAll("[data-t]").forEach(x => x.remove());
  if(C.boards){ document.documentElement.classList.add("tabbed"); const nav = $("#pkTabs"); nav.innerHTML = C.boards.map(b => `<button type="button" data-tab="${b.id}">${b.name}</button>`).join("") + '<button type="button" data-tab="ask">Questions</button>'; if(q.get("solo") === "1") document.documentElement.classList.add("solo"); }
  const p = q.get("part"); if(C.parts.some(x => x.id === p) || (p === "check" && C.check) || (p === "own" && C.own)) begin(p); else if(C.quiz && q.get("level") && C.parts.length === 1) begin(C.parts[0].id); else if(C.boards && p !== "ask") board(q.get("board")); else open_();
  if(C.quiz) import("/portal/shared/earlySubmit.js").then(m => { window.MMTSubmit = m.MMTSubmit; m.MMTSubmit.register({ progress:() => { const t = S.at === "ask" ? tally() : { did:[], score:0 }; return { attempted:t.did.length, correct:t.score, quizLength:S.list.length || 1 }; }, finish:() => end() }); }).catch(() => {});
}
return { SKILLS, pref, start, fmt, words, half, R, one, mix, SP, get S(){ return S; }, choose, pad, next, back, begin, sayText, open:open_, plain, read, board, markBoard };
})();
