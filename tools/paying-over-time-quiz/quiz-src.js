/* =====================================================================
   PAYING OVER TIME — STUDENT QUIZ (2026-12-07)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/paying-over-time-quiz/quiz-src.js + the teaching tool's
   engine (tools/tool-shell/src/paying-over-time.html), joined by
   tools/paying-over-time-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Income Tax quiz's pattern: the card on the left is ONE question and
   ONE answer space, with the documents a student needs on it (the offer,
   in the tool's key-facts style: a store's terms, Quokka Pay's pay in 4,
   a Gecko Cash small loan, a Wombat Rentals lease, the ways to pay side by
   side); the panel on the right is THE MODEL — the teaching tool's own
   payment staircase for that question, every step (Show me ▸ / ◀), and a
   step can be hovered (or tapped) to read its date and amount. The model
   goes as far as the step that finds the answer, and the answer reads "?"
   until the question is settled; then the whole story is there.

   The ladder (MA5-FIN-C-01, spending money):
     Sweet   reading an offer in friendly numbers, one step at a time: each
             pay-in-4 payment, the total paid on terms and the extra, a $12
             late fee, a small loan's establishment and monthly fees, a
             year's rent, how long saving up takes, two offers compared.
     Mild    cents, fortnights and weeks, two steps: the extra as a
             percentage, the flat rate over 1 year, a late fee a week later
             and the 25% cap, a loan's total and each repayment, renting
             against buying, two plans compared, a mistake.
     Medium  rates and time: the flat rate over 2 or 3 years, repayments
             from a flat rate, an interest-free deal with fees, a monthly
             account fee, a small loan as a rate a year, the legal limit on
             renting, working backwards, three ways to pay compared, a mistake.
     Spicy   the rate on what is really owed, working back to the price and
             the amount borrowed, a quote checked against the law, paying
             more each month, and choosing for a person with conditions.

   Every date is from the day the quiz is opened, as in the teaching tool.
   The CALCULATOR is a switch in the top bar (or C); ?calc=0 takes it away.
   Marking as the other quizzes: only the FIRST check scores; Next on an
   unanswered question counts it as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"paying-over-time-student-quiz", title:"Paying Over Time", mastery:"paying-over-time" };
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const roundTo = (v, s) => Math.round(v / s) * s;
const near = (a, b) => Math.abs(a - b) < 1e-6;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:0, pr:1, tw:null, q:null, lastName:"", explore:false, lens:null, vote:{}, guess:null, hover:null,
  set:{ mode:"A", est:false, save:true, owe:true, askA:"mix", askB:"mix", askC:"mix", askD:"mix", friendly:false, work:true }
};
let MQ = null;          /* the question whose model is on the board */
const RECENT = [];      /* names used lately: no one twice in a paper */
let RAWTXT = false;     /* axis labels are drawn without the mask */
const fr = () => false;

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py): money and dates, the
   businesses and the rules, schedules, prep(), the steps and the staircase
   ===================================================================== */
/*@ENGINE@*/

function rawTxt(...a){ RAWTXT = true; try { const e = txt(...a); e.setAttribute("data-raw", "1"); return e; } finally { RAWTXT = false; } }
let UID = 0;
/* a name nobody else in the paper has */
function nm(avoid){
  let n, t = 0; do { n = pick(NAMES); } while((RECENT.includes(n) || (avoid && avoid.includes(n))) && ++t < 40);
  RECENT.unshift(n); RECENT.length = Math.min(RECENT.length, 16); return n;
}
const mk = q => { q.uid = ++UID; return prep(q); };
const sumSch = sch => r2(sch.reduce((s, e) => s + sumParts(e), 0));

/* =====================================================================
   HIDING THE ANSWER
   Every string the engine draws passes through MASK. Until the question
   is settled, the answer's tokens read "?".
   ===================================================================== */
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function compileTokens(it){ it.rx = (it.tokens || []).filter(Boolean).map(t => new RegExp("(^|[^0-9.,$])" + escRx(t) + "(?![0-9]|[.,][0-9])", "g")); }
function MASK(s){
  const it = MQ; s = String(s);
  if(!it || it.settled || !it.rx) return s;
  for(const r of it.rx) s = s.replace(r, "$1?");
  return s;
}
const tk = v => [...new Set([M(v), Mx(v), M2(v)])];
const tkP = v => [...new Set([pct1(v), pctR(v), pct0(v)])];
const tkN = (k, ...words) => words.map(w => `${k} ${w}`);

/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step, hover
   ===================================================================== */
const lastStep = () => !MQ || MQ.settled || MQ.lim == null ? ST.length - 1 : MQ.lim;
function buildModel(){
  const it = MQ, q = S.q;
  buildSteps();
  if(q.mode === "D"){
    /* the quiz has no desk to estimate on: the first step just draws the cash price */
    const o = ST.findIndex(s => s.key === "offers");
    if(o > 0) Object.assign(ST[o], { t:"The cash price", m:`Cash price ${M(q.P)}`, tip:"The dashed line marks the cash price: what each way to pay is compared with." });
  }
  if(it.drop) ST = ST.filter((s, i) => i === 0 || !it.drop.includes(s.key));
  if(it.m0) ST[0].m = it.m0;
  it.lim = ST.length - 1;
  if(it.upTo){
    const i = ST.findIndex((s, j) => j > 0 && s.key === it.upTo);
    if(i > 0) it.lim = i;
  }
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null; S.hover = null;
  S.q = it.mq; buildModel(); hintKey = "";
  S.step = clamp(it.mStep || 0, 0, lastStep()); S.pr = 1;
}
function drawModel(){
  if(!MQ) return;
  renderText(); renderGraph(); panelHead();
  MQ.mStep = S.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  const st = ST[S.step];
  S.tw = { dir, dur:st.dur || (S.step === 1 ? 1300 : 1450) };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= lastStep()) return;
  S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 0) return;
  S.pr = 1; startTw(-1);
}
function modelEnd(){ if(!MQ) return; S.tw = null; S.step = lastStep(); S.pr = 1; drawModel(); }

/* the step's words: the statement over the graph, and the hint under it (never blank, handed over between steps) */
let hintKey = "";
function fitHint(hint){
  const key = ST.map(s => s.t + (s.tip || "")).join("|") + "@" + hint.clientWidth + (MQ && MQ.settled ? "s" : "");
  if(key === hintKey) return;
  hintKey = key;
  const keep = hint.innerHTML; hint.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { hint.innerHTML = hintHTML(s, i); mx = Math.max(mx, hint.scrollHeight); });
  hint.innerHTML = keep;
  hint.style.minHeight = (mx + 1) + "px";
}
const hintHTML = (s, i) => i === 0 ? `<span><b>The model.</b>Press Show me to build the staircase of payments, step by step. Hover over a step (or tap it) to read its date and amount.</span>`
  : `<span><b>${i}. ${MASK(s.t)}</b>${MASK(s.tip || "")}</span>`;
function renderText(){
  const k = S.step, st = ST[k], prev = k >= 1 ? ST[k - 1] : null;
  const handing = !!(prev && S.pr < .42);
  const show = handing ? prev : st, n = handing ? k - 1 : k;
  const o = handing ? 1 - ease(seg(S.pr, .1, .42)) : ease(seg(S.pr, .5, .9));
  const s = $("stmt"), si = $("stmtIn"), html = MASK(show.m || "");
  const fk = html + "@" + s.clientWidth;
  if(s.dataset.sig !== fk){
    s.dataset.sig = fk; si.innerHTML = html; si.style.fontSize = "";
    const need = si.scrollWidth, room = s.clientWidth - 8;
    if(need > room && room > 0) si.style.fontSize = Math.max(.42, room / need).toFixed(3) + "em";
  }
  s.style.opacity = (k === 0 && !S.tw ? 1 : o).toFixed(3);
  const hint = $("bHint"), h = hintHTML(show, n);
  fitHint(hint);
  if(hint.dataset.sig !== h){ hint.innerHTML = h; hint.dataset.sig = h; }
  hint.style.opacity = (k === 0 && !S.tw ? 1 : o).toFixed(3);
}
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k];
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${MASK(st.t)}`;
  $("mBack").disabled = k <= 0 && !S.tw;
  $("mNext").disabled = k >= n && !S.tw;
  $("dragHint").classList.toggle("off", !!(MQ && MQ.hovered) || k === 0);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* hover (or tap) a step of a staircase: its date, the payment, and the total so far */
const bsvg = $("board");
function hoverAt(ev){
  if(!G || !MQ) return;
  const b = bsvg.getBoundingClientRect(), X = (ev.clientX - b.left) / b.width * G.W, Y = (ev.clientY - b.top) / b.height * G.H;
  let best = null, bd = ev.pointerType === "touch" ? 30 : 16;
  G.ris.forEach(r => { const d = Math.hypot(r.x - X, (r.y - Y) * .35); if(Math.abs(r.x - X) < bd && d < bd){ bd = d; best = r; } });
  const h = best ? { id:best.id, i:best.r.i } : null;
  if(h) MQ.hovered = true;
  if(JSON.stringify(h) !== JSON.stringify(S.hover)){ S.hover = h; drawModel(); }
}
bsvg.addEventListener("pointermove", hoverAt);
bsvg.addEventListener("pointerdown", hoverAt);
bsvg.addEventListener("pointerleave", () => { if(S.hover){ S.hover = null; drawModel(); } });
bsvg.addEventListener("keydown", e => {
  if(!G || !MQ || !G.ris.length) return;
  if(e.key !== "ArrowRight" && e.key !== "ArrowLeft"){ if(e.key === "Escape" && S.hover){ S.hover = null; drawModel(); } return; }
  const list = G.ris.slice().sort((a, b) => a.x - b.x), cur = S.hover ? list.findIndex(r => r.id === S.hover.id && r.r.i === S.hover.i) : -1;
  const nx = cur < 0 ? (e.key === "ArrowRight" ? 0 : list.length - 1) : clamp(cur + (e.key === "ArrowRight" ? 1 : -1), 0, list.length - 1);
  S.hover = { id:list[nx].id, i:list[nx].r.i }; MQ.hovered = true; drawModel(); e.preventDefault();
});

/* =====================================================================
   THE DOCUMENTS ON THE CARD
   Each offer in the teaching tool's key-facts style: who offers it, the
   item, then its terms line by line. A value the question asks for reads
   "?" until the question is settled, then shows in green.
   ===================================================================== */
const LN = (k, v, cls) => `<div class="ln ${cls || ""}"><span>${k}</span><b>${v}</b></div>`;
const QQ = (it, v) => it && it.settled ? `<span class="cA">${v}</span>` : `<span class="qm">?</span>`;
function docCard(o){
  return `<div class="tagCard ${o.cls || ""}" style="--tc:${o.tc || "var(--price)"}"><div class="who">${o.who}</div>${o.itm ? `<div class="itm">${o.itm}</div>` : ""}`
    + (o.body || "") + (o.rows || []).filter(Boolean).map(r => LN(...r)).join("") + (o.fine ? `<div class="fine">${o.fine}</div>` : "") + `</div>`;
}
const docs = (...cards) => `<div class="docs" style="--dc:${Math.min(cards.length, 3)}">${cards.join("")}</div>`;
const docs2 = (...cards) => `<div class="docs" style="--dc:2">${cards.join("")}</div>`;

/* buying on terms: { hideD, hideR, tot, who } */
function docTerms(q, o, it){
  o = o || {}; const per = PER[q.per], n = q.n;
  return docCard({ tc:o.tc || "var(--o-terms)", who:o.who || `${BIZ.store.n} · easy terms`, itm:cap(q.item), rows:[
    o.noPrice ? null : ["Cash price", M(q.P)],
    ["Deposit", o.hideD ? QQ(it, M(q.d)) : M(q.d)],
    [`${q.N} ${per.ly} repayments`, o.hideR ? QQ(it, Mx(n.R)) : Mx(n.R)],
    o.tot ? ["Total paid", Mx(n.tot)] : null ], fine:o.fine });
}
function docRepay(q, o){
  o = o || {}; const per = PER[q.per], n = q.n;
  return docCard({ tc:"var(--o-terms)", who:`${BIZ.store.n} · easy terms`, itm:cap(q.item), rows:[
    o.noPrice ? null : ["Cash price", M(q.P)], ["Deposit", M(q.d)], ["Interest", `${pctR(q.rate)} a year, flat`, "f"], ["Term", `${yrsW(n.yrs)}: ${q.N} ${per.ly} repayments`] ],
    fine:"Flat interest is charged on the amount borrowed (the price less the deposit), for the whole term." });
}
function docAd(q){
  const per = PER[q.per], n = q.n;
  return docCard({ tc:"var(--o-terms)", who:`${BIZ.store.n} · advertisement`, itm:`${cap(q.item)} for only ${Mx(n.R)} a ${per.w}*`, rows:[
    ["Deposit", M(q.d)], [`${q.N} ${per.ly} repayments`, Mx(n.R)], ["Interest", `${pctR(q.rate)} a year, flat`, "f"] ],
    fine:`*Flat interest on the amount borrowed (the cash price less the deposit), for the whole ${yrsW(n.yrs)}.` });
}
function docFree(q){
  const n = q.n;
  return docCard({ tc:"var(--o-terms)", who:`${BIZ.store.n} · interest free`, itm:cap(q.item), rows:[
    ["Price", M(q.P)], [`${q.N} monthly payments`, Mx(n.R0)], ["Establishment fee", M(q.est), "f"], ["Account fee", `${Mx(q.mf)} a month`, "f"] ],
    fine:`No interest for ${q.N} months. The account fee is charged every month. Anything still owed after ${q.N} months is charged interest.` });
}
/* pay in 4, with the record of what was paid when (late questions) */
function docQuokka(q, o, it){
  o = o || {}; const n = q.n, same = n.inst.every(v => near(v, n.inst[0]));
  let rec = "";
  if(q.type === "late" && !o.noRec){
    rec = `<table class="recT"><thead><tr><th>Payment</th><th>Due</th><th>Paid</th></tr></thead><tbody>` + n.inst.map((v, i) =>
      `<tr class="${i === q.miss ? "lt" : ""}"><td>${i + 1}${o.noInst ? "" : `: ${Mx(v)}`}</td><td>${fmtTc(n.due[i])}</td><td>${i === q.miss ? `${q.L} days late` : "on time"}</td></tr>`).join("") + `</tbody></table>`;
  }
  return docCard({ tc:"var(--o-bnpl)", who:`${BIZ.quokka.n} · pay in 4`, itm:cap(q.item), rows:[
    ["Price", Mx(q.P)], ["4 payments", o.noInst ? "a quarter of the price each" : o.hideInst ? QQ(it, Mx(n.inst[0]) + " each") : same ? Mx(n.inst[0]) + " each" : `${Mx(n.inst[0])} (last ${Mx(n.inst[3])})`],
    ["Due", "today, then every 2 weeks"], ["Interest", "none"], ["Late fee", "$12, then $6 more a week later", "f"] ],
    fine:"Late fees are never more than 25% of the price.", body:"" }) + rec;
}
function docLyre(q, R){
  return docCard({ tc:"var(--o-bnpl)", who:`${BIZ.lyre.n} · account`, itm:cap(q.item), rows:[
    ["Price", M(q.P)], ["Interest", "none"], ["Account fee", `${Mx(q.F)} a month`, "f"], ["Paying", `${M(R || q.R)} a month`] ],
    fine:"The account fee is added each month there is a balance owing, before the payment comes off." });
}
function docGecko(q, o){
  o = o || {}; const n = q.n;
  return docCard({ tc:"var(--o-loan)", who:`${BIZ.gecko.n} · small loan`, itm:`${o.hideA ? "A loan" : M(q.A)} for ${q.m} months`, rows:[
    ["Establishment fee", "20% of the loan", "f"], ["Monthly fee", "4% of the loan, each month", "f"],
    o.reps ? ["Repayments", `${n.count} ${PER[q.freq].ly}`] : null ],
    fine:"For a loan of $2,000 or less, the most the law allows." });
}
function docWombat(q, o){
  o = o || {}; const n = q.n;
  return docCard({ tc:"var(--cap)", who:`${BIZ.wombat.n} · rental`, itm:cap(q.item), rows:[
    ["Rent", `${Mx(q.X)} a week`], ["Term", o.weeks ? `${q.T} months (${n.count} weeks)` : `${q.T} months`], ["Price to buy it", M(q.P)], ["Yours at the end?", "No", "f"] ] });
}
/* the ways to pay as one compact table (choosing questions) */
function docTable(set){
  const NOTE = { bnpl:"If every payment is on time; a late payment costs a fee.", nils:"For essentials, for people on lower incomes. No interest or fees.", layby:"No interest. The store keeps it until the last payment." };
  return `<table class="optT"><tbody>` + set.map(o => `<tr style="--tc:${o.col}"><th>${o.name}</th><td>${o.terms}${NOTE[o.key] ? `<small>${NOTE[o.key]}</small>` : ""}</td></tr>`).join("") + `</tbody></table>`;
}
/* one way to pay, as on the teaching tool's Compare desk */
function docOpt(o, label){
  return `<div class="tagCard opt" style="--tc:${o.col}"><div class="who">${label ? label + " · " : ""}${o.who}</div><div class="itm">${o.name}</div><div class="terms">${o.terms}</div>${o.note ? `<div class="fine">${o.note}</div>` : ""}</div>`;
}

/* =====================================================================
   THE QUESTIONS
   Every question is one the tool could draw: a q in the tool's own shape,
   worked out by the tool's prep(), drawn by its own steps. The paper asks
   for one number (or a choice) from it, with slips named when they match.
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const eqH = s => `<span class="eq">${s}</span>`;
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:0, q:"", ask:"", extra:"", working:"", tokens:[] }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keepW = ws => { const seen = []; return ws.filter(w => { if(!w || w.on === false || !isFinite(w.v) || seen.some(v => Math.abs(v - w.v) < .005)) return false; seen.push(w.v); return true; }); };
const dropEq = (ans, o, tol) => { o = o || {}; if(o.wrongs) o.wrongs = o.wrongs.filter(w => Math.abs(w.v - ans) >= tol); return o; };
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans:r2(ans), pre:"$", unit:"" }, dropEq(r2(ans), o, .009));
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"%" }, dropEq(ans, o, .051));
const fInt = (lab, ans, unit, o) => Object.assign({ lab, mode:"int", ans, pre:"", unit }, dropEq(ans, o, .5));
const fChoice = (lab, opts, ans, wrongMsg) => ({ lab, mode:"choice", opts, ans, wrongMsg });
const toCent = v => hasC(v) ? " Give your answer to the nearest cent." : "";
const fresh = key => { if(USED.has(key)) return false; USED.add(key); return true; };
const pc1 = v => pct1(v / 100);       /* a percentage number (14.6) written as 14.6% */
const mcOpts = list => shuffle(list.map(o => ({ h:o.h, ok:!!o.ok, why:o.why })));
const OK_TERMS = [.12, .135, .149, .15, .169, .18, .199, .22];

/* ---------- the questions' shapes ---------- */
/* buying on terms: { L, yr1 (a 1-year term), yrs2 (2 or 3 years), month (monthly), type } */
function termsQ(L, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const it = pick(ITEMS_A);
    let per, N; const u = Math.random();
    if(L === "sweet" || o.month){ per = "month"; N = o.N || pick([12, 24]); }
    else if(o.yr1){ per = u < .6 ? "month" : u < .85 ? "fortnight" : "week"; N = PER[per].yr; }
    else if(o.yrs2){ if(u < .6){ per = "month"; N = pick([24, 36]); } else if(u < .85){ per = "fortnight"; N = 52; } else { per = "week"; N = 104; } }
    else { if(u < .55){ per = "month"; N = pick([12, 18, 24, 36]); } else if(u < .85){ per = "fortnight"; N = pick([26, 52]); } else { per = "week"; N = pick([52, 104]); } }
    const yrs = N / PER[per].yr, rate = pick(OK_TERMS);
    const P = L === "sweet" ? roundTo(rnd(it.lo, it.hi), 100) - 1 : priceIn(it);
    const d = L === "sweet" ? roundTo(P * pick([.1, .15, .2]), 50) : roundTo(P * pick([.1, .15, .2, .25]), 10);
    if(d < 50) continue;
    const raw = (P - d) * (1 + rate * yrs) / N;
    const R = L === "sweet" ? Math.ceil(raw / 5) * 5 : r2(Math.ceil(raw * 100 - 1e-6) / 100);
    if(L !== "sweet" && !hasC(R) && Math.random() < .75) continue;
    if(R < 15) continue;
    const q = mk({ mode:"A", type:o.type || "cost", P, d, R, N, per, item:it.n, name:"" });
    if(q.n.flat < .08 || q.n.flat > .3) continue;
    if(o.flatLo && q.n.flat < o.flatLo) continue;
    if(!fresh("t" + P + "|" + R)) continue;
    q.name = nm(); return q;
  }
  return mk({ mode:"A", type:o.type || "cost", P:1499, d:150, R:72, N:24, per:"month", item:"fridge", name:nm() });
}
/* the same item, a plan of the store's own: P, d, N, per, rate → q */
function planQ(P, d, N, per, rate, item, whole){
  const raw = (P - d) * (1 + rate * N / PER[per].yr) / N, R = whole ? Math.ceil(raw / 5) * 5 : r2(Math.ceil(raw * 100 - 1e-6) / 100);
  return mk({ mode:"A", type:"cost", P, d, R, N, per, item, name:"" });
}
/* repayments from a flat rate, with an exact repayment */
function repayQ(o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const it = pick(ITEMS_A), u = Math.random();
    let per, N;
    if(u < .6){ per = "month"; N = pick(o.yrs2 ? [24, 36] : [12, 24, 36]); } else { per = "fortnight"; N = pick(o.yrs2 ? [52] : [26, 52]); }
    const d = pick([100, 150, 200, 250, 300, 400, 500]);
    const B = roundTo(rnd(it.lo - d, it.hi - d), 100); if(B < 500) continue;
    const rate = pick([.1, .12, .15, .18, .2, .24]), yrs = N / PER[per].yr, TR = r2(B * (1 + rate * yrs));
    if(!exact(TR / N)) continue;
    if(!fresh("r" + B + "|" + N)) continue;
    return mk({ mode:"A", type:"repay", P:B + d, d, rate, yrs, per, N, item:it.n, name:nm() });
  }
  return mk({ mode:"A", type:"repay", P:1300, d:100, rate:.15, yrs:1, per:"month", N:12, item:"TV", name:nm() });
}
function freeQ(){
  for(let t = 0; t < 400; t++){
    const it = pick(ITEMS_A), N = pick([12, 24, 36]);
    const lo = Math.ceil(it.lo / N / 5), hi = Math.floor(it.hi / N / 5); if(lo > hi) continue;
    const P = N * rnd(lo, hi) * 5;
    if(!fresh("f" + P)) continue;
    return mk({ mode:"A", type:"free", P, N, est:pick([25, 39, 49, 55, 79, 99]), mf:pick([2.95, 3.95, 4.95, 5.95, 6.95, 9.95]), item:it.n, name:nm() });
  }
}
function planBQ(L){
  const it = pick(ITEMS_B), P = L === "sweet" ? 4 * rnd(Math.ceil(it.lo / 4), Math.floor(it.hi / 4)) : priceIn(it) + .95;
  return mk({ mode:"B", type:"plan", P, pay:roundTo(rnd(220, 520), 10), item:it.n, name:nm() });
}
function lateQ(L, cheap){
  for(let t = 0; t < 200; t++){
    const it = pick(cheap ? ITEMS_CHEAP : ITEMS_B);
    const P = cheap ? rnd(28, 69) + .95 : L === "sweet" ? 4 * rnd(Math.ceil(it.lo / 4), Math.floor(it.hi / 4)) : priceIn(it) + .95;
    const Lt = L === "sweet" ? rnd(3, 6) : rnd(7, 12);
    if(!fresh("l" + P)) continue;
    return mk({ mode:"B", type:"late", P, miss:rnd(1, 3), L:Lt, item:it.n, name:nm() });
  }
}
function acctQ(){
  for(let t = 0; t < 400; t++){
    const it = pick(ITEMS_ACCT), P = priceIn(it, 50), F = pick([6.95, 7.95, 8.95, 9.95]), R = pick([40, 50, 60, 80]);
    const R2 = pick([R * 2, R * 2.5, R * 3].filter(v => v % 10 === 0 && v <= 250));
    if(!R2 || P / (R - F) > 24 || P / (R - F) < 5 || P / (R2 - F) < 2.5) continue;
    if(!fresh("a" + P + "|" + R)) continue;
    const q = mk({ mode:"B", type:"acct", P, F, R, R2, item:it.n, name:nm() });
    if(q.n.K2 < q.n.K && q.n.K === Math.ceil(P / (R - F) - 1e-9)) return q;
  }
}
function loanQ(L, o){
  o = o || {};
  for(let t = 0; t < 600; t++){
    const A = L === "sweet" ? pick([300, 400, 500, 600, 800, 1000, 1200, 1500, 2000]) : roundTo(rnd(250, 2000), 50);
    const m = o.m || pick(L === "sweet" ? [3, 4, 6] : [3, 4, 6, 9, 12]);
    const freq = o.freq || (L === "sweet" || L === "mild" ? "month" : Math.random() < .5 ? "month" : "fortnight");
    const q = mk({ mode:"C", type:o.type || "cost", A, m, freq, purpose:pick(PURPOSE), name:"" });
    if(o.exactRep && !exact(q.n.TR / q.n.count)) continue;
    if(!fresh("c" + A + "|" + m)) continue;
    q.name = nm(); return q;
  }
}
function leaseQ(L, o){
  o = o || {};
  for(let t = 0; t < 600; t++){
    const it = pick(ITEMS_LEASE), P = priceIn(it, 100), T = o.T || pick(L === "sweet" ? [12] : L === "mild" ? [18, 24, 36] : [12, 18, 24, 36]);
    const count = Math.round(T * 52 / 12), capV = r2(P + P * LEASE_MON * T);
    const X = L === "sweet" ? Math.floor(capV / count * (.8 + Math.random() * .18)) : r2(Math.floor(capV / count * (.8 + Math.random() * .18) * 2) / 2);
    if(count * X > capV || count * X < 1.25 * P) continue;
    if(!fresh("w" + P + "|" + X)) continue;
    return mk({ mode:"C", type:"lease", P, T, X, item:it.n, name:nm() });
  }
}

/* ---------- buying on terms ---------- */
function kTermsTotal(L){
  const q = termsQ(L), n = q.n, per = PER[q.per];
  const wrongs = keepW([
    { v:n.paid, msg:`That is the ${q.N} repayments only. The ${M(q.d)} deposit is paid too.` },
    { v:q.P + n.paid, msg:`That adds the cash price as well. The deposit and the repayments are paid instead of the cash price.` },
    { v:q.d + n.R, msg:`That is the deposit and one repayment. There are ${q.N} repayments.` },
    { v:n.paid - q.d, msg:`The deposit is paid as well as the repayments: add it, don't take it away.` },
    { v:n.ext, msg:`That is how much more than the cash price. The question asks for everything paid.` } ]);
  return item({ kind:"kTermsTotal", mq:q, q:`${q.name} wants ${an(q.item)} with a cash price of ${qp("price", M(q.P))}. ${BIZ.store.n} offers easy terms:`,
    extra:() => docs(docTerms(q)), ask:`How much is ${qp("ask", "paid altogether")} on these terms?${toCent(n.tot)}`, upTo:"tot",
    steps:[ step("num", { cat:"pot-terms", fields:[ fMoney("Total paid =", n.tot, { wrongs }) ],
      why:() => `The deposit, then ${q.N} ${per.ly} repayments: ${eqH(`${M(q.d)} + ${q.N} × ${Mx(n.R)} = ${M(q.d)} + ${Mx(n.paid)} = ${Mx(n.tot)}`)}.` }) ],
    tokens:tk(n.tot) });
}
function kTermsExtra(L){
  const q = termsQ(L), n = q.n, per = PER[q.per];
  const wrongs = keepW([
    { v:n.tot, msg:`That is everything paid. Take away the ${M(q.P)} cash price to find how much more.` },
    { v:n.paid - q.P, msg:`The deposit is part of what is paid: the total is ${M(q.d)} + ${Mx(n.paid)}.` },
    { v:q.P - q.d, msg:`That is the amount borrowed: the cash price less the deposit.` },
    { v:n.paid, msg:`That is the repayments only. Add the deposit for the total, then take away the cash price.` } ]);
  return item({ kind:"kTermsExtra", mq:q, q:`${q.name} wants ${an(q.item)} with a cash price of ${qp("price", M(q.P))}. ${BIZ.store.n} offers easy terms:`,
    extra:() => docs(docTerms(q)), ask:`How much ${qp("ask", "more than the cash price")} is paid on these terms?${toCent(n.ext)}`, upTo:"ext",
    steps:[ step("num", { cat:"pot-terms", fields:[ fMoney("Extra =", n.ext, { wrongs }) ],
      why:() => `Total paid: ${eqH(`${M(q.d)} + ${q.N} × ${Mx(n.R)} = ${Mx(n.tot)}`)}. More than the cash price: ${eqH(`${Mx(n.tot)} − ${M(q.P)} = ${Mx(n.ext)}`)}.` }) ],
    tokens:tk(n.ext) });
}
function kExtraPct(){
  const q = termsQ("mild"), n = q.n, a = n.ext / q.P * 100;
  const wrongs = keepW([
    { v:n.ext / n.tot * 100, msg:`That divides by the total paid. Compare the extra with the cash price: ÷ ${M(q.P)}.` },
    { v:n.ext / n.B * 100, msg:`That compares the extra with the amount borrowed (${M(n.B)}). The question compares it with the cash price, ${M(q.P)}.` },
    { v:n.ext, on:n.ext < 100, msg:`That is the extra in dollars. As a percentage: ÷ ${M(q.P)} × 100.` },
    { v:n.tot / q.P * 100, msg:`That is the total as a percentage of the cash price. How much MORE: take away 100%, or use the extra.` } ]);
  return item({ kind:"kExtraPct", mq:q, q:`${q.name} wants ${an(q.item)} with a cash price of ${qp("price", M(q.P))}. ${BIZ.store.n} offers easy terms:`,
    extra:() => docs(docTerms(q)), ask:`How much more than the cash price is paid, ${qp("ask", "as a percentage of the cash price")}? Give it to 1 decimal place.`, upTo:"ext",
    steps:[ step("num", { cat:"pot-terms", fields:[ fPct("Extra =", a, { wrongs }) ],
      why:() => `Total: ${eqH(`${M(q.d)} + ${q.N} × ${Mx(n.R)} = ${Mx(n.tot)}`)}. Extra: ${eqH(`${Mx(n.tot)} − ${M(q.P)} = ${Mx(n.ext)}`)}. As a percentage: ${eqH(`${Mx(n.ext)} ÷ ${M(q.P)} × 100 ≈ ${pc1(a)}`)}.` }) ],
    tokens:tkP(n.ext / q.P) });
}
function kFlat1(){
  const q = termsQ("mild", { yr1:true, type:"rate" }), n = q.n, per = PER[q.per], a = n.flat * 100;
  const wrongs = keepW([
    { v:n.ext / q.P * 100, msg:`That is on the cash price. The deposit was paid on the day, so only ${M(n.B)} was borrowed: the interest is on that.` },
    { v:n.ext / n.tot * 100, msg:`Divide the interest by the amount borrowed, ${M(n.B)}, not by the total paid.` },
    { v:n.ext / n.B, on:n.ext / n.B < 1, msg:`As a percentage: × 100.` } ]);
  return item({ kind:"kFlat1", mq:q, q:`${q.name} buys ${an(q.item)} on terms over 1 year:`, extra:() => docs(docTerms(q)),
    ask:`What ${qp("ask", "flat rate of interest")} a year is charged on the amount borrowed? Give it to 1 decimal place.`, upTo:"flat",
    steps:[ step("num", { cat:"pot-rate", fields:[ fPct("Flat rate =", a, { wrongs }) ],
      why:() => `Borrowed: ${eqH(`${M(q.P)} − ${M(q.d)} = ${M(n.B)}`)}. Interest: ${eqH(`${M(q.d)} + ${q.N} × ${Mx(n.R)} − ${M(q.P)} = ${Mx(n.ext)}`)}. Over 1 year: ${eqH(`${Mx(n.ext)} ÷ ${M(n.B)} × 100 ≈ ${pc1(a)}`)} a year.` }) ],
    tokens:tkP(n.flat) });
}
function kFlatN(){
  const q = termsQ("medium", { yrs2:true, type:"rate" }), n = q.n, a = n.flat * 100, Y = yrsN(n.yrs);
  const wrongs = keepW([
    { v:n.pAll * 100, msg:`That is the interest for all ${yrsW(n.yrs)}. For a rate a year, ÷ ${Y}.` },
    { v:n.ext / q.P / n.yrs * 100, msg:`That is on the cash price. Only ${M(n.B)} was borrowed (the deposit was paid on the day): the interest is on that.` },
    { v:n.ext / q.P * 100, msg:`Divide the interest by the amount borrowed, ${M(n.B)}, then by the ${Y} years.` },
    { v:n.pAll * n.yrs * 100, msg:`÷ the years for a rate a year, don't ×.` } ]);
  return item({ kind:"kFlatN", mq:q, q:`${q.name} buys ${an(q.item)} on terms over ${yrsW(n.yrs)}:`, extra:() => docs(docTerms(q)),
    ask:`What ${qp("ask", "flat rate of interest a year")} is charged on the amount borrowed? Give it to 1 decimal place.`, upTo:"flat",
    steps:[ step("num", { cat:"pot-rate", fields:[ fPct("Flat rate =", a, { wrongs }) ],
      why:() => `Borrowed: ${eqH(`${M(q.P)} − ${M(q.d)} = ${M(n.B)}`)}. Interest: ${eqH(`${Mx(n.tot)} − ${M(q.P)} = ${Mx(n.ext)}`)}, which is ${eqH(`${Mx(n.ext)} ÷ ${M(n.B)} ≈ ${pct1(n.pAll)}`)} over ${yrsW(n.yrs)}. A year: ${eqH(`${pct1(n.pAll)} ÷ ${Y} ≈ ${pc1(a)}`)}.` }) ],
    tokens:tkP(n.flat) });
}
function kRepay(){
  const q = repayQ(), n = q.n, per = PER[q.per], B = n.B, Y = yrsN(n.yrs);
  const wrongs = keepW([
    { v:B / q.N, msg:`That shares out the amount borrowed with no interest. Add the interest first: ${M(B)} × ${pctR(q.rate)} × ${Y}.` },
    { v:(B + B * q.rate) / q.N, on:!near(n.yrs, 1), msg:`That adds one year's interest. The term is ${yrsW(n.yrs)}: × ${Y}.` },
    { v:q.P * (1 + q.rate * n.yrs) / q.N, msg:`That charges interest on the cash price, and repays it all. The ${M(q.d)} deposit is paid on the day: only ${M(B)} is borrowed.` },
    { v:(q.P + n.I) / q.N, msg:`The deposit is paid on the day, so only ${M(B)} is repaid with the interest.` },
    { v:n.I / q.N, msg:`That is the interest only. The ${M(B)} borrowed is repaid too.` } ]);
  return item({ kind:"kRepay", mq:q, q:`${q.name} buys ${an(q.item)} on terms:`, extra:() => docs(docRepay(q)),
    ask:`How much is ${qp("ask", "each repayment")}?${toCent(n.R)}`, upTo:"rep",
    steps:[ step("num", { cat:"pot-rate", fields:[ fMoney("Each repayment =", n.R, { wrongs }) ],
      why:() => `Borrowed: ${eqH(`${M(q.P)} − ${M(q.d)} = ${M(B)}`)}. Interest (I = Prn): ${eqH(`${M(B)} × ${pctR(q.rate)} × ${Y} = ${Mx(n.I)}`)}. Each repayment: ${eqH(`(${M(B)} + ${Mx(n.I)}) ÷ ${q.N} = ${Mx(n.R)}`)}.` }) ],
    tokens:tk(n.R) });
}
function kFreeTotal(){
  const q = freeQ(), n = q.n, mfT = r2(q.N * q.mf);
  const wrongs = keepW([
    { v:q.P, msg:`No interest, but there are fees: the ${M(q.est)} establishment fee and ${Mx(q.mf)} every month.` },
    { v:q.P + q.est, msg:`The account fee is charged every month too: ${q.N} × ${Mx(q.mf)}.` },
    { v:q.P + mfT, msg:`Add the ${M(q.est)} establishment fee as well.` },
    { v:q.P + q.est + q.mf, msg:`The account fee is every month: ${q.N} × ${Mx(q.mf)}, not just once.` },
    { v:n.fees, msg:`That is the fees. Add the ${M(q.P)} price.` } ]);
  return item({ kind:"kFreeTotal", mq:q, q:`${BIZ.store.n} advertises ${an(q.item)} ${qp("ask", "interest free")}:`, extra:() => docs(docFree(q)),
    ask:`How much does it ${qp("ask", "really cost altogether")}, paid over the ${q.N} months?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-terms", fields:[ fMoney("Total paid =", n.tot, { wrongs }) ],
      why:() => `The ${q.N} payments add up to the price, ${M(q.P)}. Fees: ${eqH(`${M(q.est)} + ${q.N} × ${Mx(q.mf)} = ${M(q.est)} + ${Mx(mfT)} = ${Mx(n.fees)}`)}. Total: ${eqH(`${M(q.P)} + ${Mx(n.fees)} = ${Mx(n.tot)}`)}.` }) ],
    tokens:tk(n.tot) });
}

/* ---------- buy now, pay later ---------- */
function kInst(){
  const q = planBQ("sweet"), n = q.n;
  return item({ kind:"kInst", mq:q, q:`${q.name} buys ${an(q.item)} for ${qp("price", Mx(q.P))} with ${BIZ.quokka.n}: 4 equal payments, the first one today.`,
    extra:it => docs(docQuokka(q, { hideInst:true }, it)), ask:`How much is ${qp("ask", "each payment")}?`, upTo:"p1",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fMoney("Each payment =", n.inst[0], { wrongs:keepW([
      { v:q.P / 3, msg:`There are 4 payments: today, then 3 more, every 2 weeks.` },
      { v:q.P / 2, msg:`Pay in 4: the price is shared into 4 payments.` },
      { v:q.P, msg:`That is the whole price. It is shared into 4 payments.` } ]) }) ],
      why:() => `${eqH(`${Mx(q.P)} ÷ 4 = ${Mx(n.inst[0])}`)}: one today, then one every 2 weeks.` }) ], tokens:tk(n.inst[0]) });
}
const lateFeeWords = (q, n) => n.capped ? `capped at 25% of the price, ${Mx(n.fee)}` : q.L >= 7 ? `${M(LATE1)} + ${M(LATE2)} = ${M(n.fee)}, as it was still unpaid a week later` : `${M(LATE1)}, as it was paid within a week`;
function kLate(L){
  const q = lateQ(L), n = q.n;
  const wrongs = keepW([
    { v:q.P, msg:`One payment was late, so a late fee is added to the price.` },
    { v:q.P + LATE1 + LATE2, on:q.L < 7, msg:`The extra ${M(LATE2)} is only added if the payment is still unpaid a week later. It was ${q.L} days late.` },
    { v:q.P + LATE1, on:q.L >= 7, msg:`It was ${q.L} days late: still unpaid a week later, so ${M(LATE2)} more is added.` },
    { v:q.P + 4 * n.fee, msg:`Only one payment was late, so there is one late fee.` },
    { v:n.fee, msg:`That is the late fee. Add the price.` } ]);
  return item({ kind:"kLate", mq:q, q:`${q.name} buys ${an(q.item)} for ${qp("price", Mx(q.P))} with ${BIZ.quokka.n}. One payment was ${qp("fee", `${q.L} days late`)}:`,
    extra:() => docs(docQuokka(q)), ask:`How much is ${qp("ask", "paid altogether")}?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fMoney("Total paid =", n.tot, { wrongs }) ],
      why:() => `The late fee: ${lateFeeWords(q, n)}. Total: ${eqH(`${Mx(q.P)} + ${Mx(n.fee)} = ${Mx(n.tot)}`)}.` }) ], tokens:tk(n.tot) });
}
function kLateCap(){
  const q = lateQ("mild", true), n = q.n;
  const wrongs = keepW([
    { v:LATE1 + LATE2, msg:`$12 + $6 is $18, but late fees are never more than 25% of the price.` },
    { v:LATE1, on:n.fee < LATE1, msg:`Late fees are never more than 25% of the price: 0.25 × ${Mx(q.P)}.` },
    { v:r2(.25 * q.P), on:!near(r2(.25 * q.P), n.fee), msg:`Never MORE than 25%: round down to the cent, not up.` },
    { v:n.tot, msg:`That is the total paid. The question asks for the late fee.` } ]);
  return item({ kind:"kLateCap", mq:q, q:`${q.name} buys ${an(q.item)} for ${qp("price", Mx(q.P))} with ${BIZ.quokka.n}. One payment was ${qp("fee", `${q.L} days late`)}:`,
    extra:() => docs(docQuokka(q, { noInst:true })), ask:`How much is ${qp("ask", "the late fee")}?`, upTo:"late",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fMoney("Late fee =", n.fee, { wrongs }) ],
      why:() => `Still unpaid a week later: ${M(LATE1)} + ${M(LATE2)} = $18. But late fees are never more than 25% of the price: ${eqH(`0.25 × ${Mx(q.P)} ≈ ${Mx(n.capV)}`)}, so the late fee is ${Mx(n.fee)}.` }) ], tokens:tk(n.fee) });
}
function kAcctMonths(){
  const q = acctQ(), n = q.n, off = r2(q.R - q.F);
  const wrongs = keepW([
    { v:Math.ceil(q.P / q.R - 1e-9), msg:`The ${Mx(q.F)} fee comes out of each ${M(q.R)} first, so only ${Mx(off)} a month pays off the ${theItem(q.item)}.` },
    { v:n.K - 1, msg:`Count the last payment too: it is smaller, but there is still something to pay.` },
    { v:Math.floor(q.P / off), on:Math.floor(q.P / off) !== n.K, msg:`Round up: after ${Math.floor(q.P / off)} payments a little is still owed.` } ]);
  return item({ kind:"kAcctMonths", mq:q, q:`${q.name} buys ${an(q.item)} on a ${BIZ.lyre.n} account:`, extra:() => docs(docLyre(q)),
    ask:`How many ${qp("ask", "monthly payments")} does it take to pay it off?`, upTo:"pays",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fInt("Payments =", n.K, "payments", { wrongs }) ],
      why:() => `Each month ${Mx(q.F)} of the ${M(q.R)} is the fee, so ${eqH(`${M(q.R)} − ${Mx(q.F)} = ${Mx(off)}`)} pays off the ${theItem(q.item)}. ${eqH(`${M(q.P)} ÷ ${Mx(off)} ≈ ${(q.P / off).toFixed(2)}`)}, so it takes ${n.K} payments (the last one smaller).` }) ],
    tokens:tkN(n.K, "payments", "months", "×") });
}
function kAcctFees(){
  const q = acctQ(), n = q.n, off = r2(q.R - q.F);
  const wrongs = keepW([
    { v:q.F * Math.ceil(q.P / q.R - 1e-9), msg:`Only ${Mx(off)} of each payment pays off the ${theItem(q.item)} (the fee comes out first), so it takes ${n.K} months, not ${Math.ceil(q.P / q.R - 1e-9)}.` },
    { v:q.F * 12, msg:`The fee is for each month a balance is owed: count the months it takes to pay off.` },
    { v:q.F, msg:`The fee is charged every month, not once.` },
    { v:n.tot, msg:`That is the total paid. The question asks for the fees.` } ]);
  return item({ kind:"kAcctFees", mq:q, q:`${q.name} buys ${an(q.item)} on a ${BIZ.lyre.n} account:`, extra:() => docs(docLyre(q)),
    ask:`How much is paid ${qp("ask", "in account fees")} altogether?`, upTo:"ext",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fMoney("Fees =", n.fees, { wrongs }) ],
      why:() => `${eqH(`${M(q.R)} − ${Mx(q.F)} = ${Mx(off)}`)} a month pays off the ${theItem(q.item)}: ${eqH(`${M(q.P)} ÷ ${Mx(off)} ≈ ${(q.P / off).toFixed(2)}`)}, so ${n.K} months. Fees: ${eqH(`${n.K} × ${Mx(q.F)} = ${Mx(n.fees)}`)}.` }) ],
    tokens:tk(n.fees) });
}
function kAcctSave(){
  const q = acctQ(), n = q.n, diff = r2(n.fees - n.fees2);
  const wrongs = keepW([
    { v:n.fees2, msg:`That is the fees when paying ${M(q.R2)} a month. How much LESS than at ${M(q.R)} a month?` },
    { v:n.fees, msg:`That is the fees at ${M(q.R)} a month. Work out the fees at ${M(q.R2)} too, and find the difference.` },
    { v:n.K - n.K2, msg:`That is how many fewer months. Each month saved is a ${Mx(q.F)} fee saved.` } ]);
  return item({ kind:"kAcctSave", mq:q, q:`${q.name} buys ${an(q.item)} on a ${BIZ.lyre.n} account and plans to pay ${qp("pay", M(q.R) + " a month")}:`, extra:() => docs(docLyre(q)),
    ask:`How much ${qp("ask", "less in fees")} would ${q.name} pay by paying ${M(q.R2)} a month instead?`, upTo:"alt",
    steps:[ step("num", { cat:"pot-bnpl", fields:[ fMoney("Less in fees =", diff, { wrongs }) ],
      why:() => `At ${M(q.R)}: ${Mx(r2(q.R - q.F))} a month off the price, so ${n.K} months and ${eqH(`${n.K} × ${Mx(q.F)} = ${Mx(n.fees)}`)}. At ${M(q.R2)}: ${Mx(r2(q.R2 - q.F))} a month, so ${n.K2} months and ${eqH(`${n.K2} × ${Mx(q.F)} = ${Mx(n.fees2)}`)}. Saved: ${eqH(`${Mx(n.fees)} − ${Mx(n.fees2)} = ${Mx(diff)}`)}.` }) ],
    tokens:tk(diff) });
}

/* ---------- small loans and renting ---------- */
const loanText = q => `${q.name} borrows ${qp("price", M(q.A))} from ${BIZ.gecko.n} for ${q.purpose}, over ${q.m} months:`;
function kEstFee(){
  const q = loanQ("sweet"), n = q.n;
  return item({ kind:"kEstFee", mq:q, q:loanText(q), extra:() => docs(docGecko(q)), ask:`How much is ${qp("ask", "the establishment fee")}?`, upTo:"est",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Establishment fee =", n.est, { wrongs:keepW([
      { v:.02 * q.A, msg:`20% is 0.2 (or 20 ÷ 100), not 0.02.` },
      { v:n.mf, msg:`That is 4%: the monthly fee. The establishment fee is 20%.` },
      { v:.24 * q.A, msg:`The establishment fee is 20% of the loan. The 4% is a separate fee each month.` },
      { v:q.A + n.est, msg:`That adds the loan. The question asks for the fee only.` } ]) }) ],
      why:() => `20% of the loan: ${eqH(`0.2 × ${M(q.A)} = ${M(n.est)}`)}. (10% is ${M(q.A / 10)}, so 20% is double.)` }) ], tokens:tk(n.est) });
}
function kMonFees(){
  const q = loanQ("sweet"), n = q.n;
  return item({ kind:"kMonFees", mq:q, q:loanText(q), extra:() => docs(docGecko(q)), ask:`How much are ${qp("ask", "the monthly fees altogether")}, over the ${q.m} months?`, upTo:"mf",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Monthly fees =", n.mfT, { wrongs:keepW([
      { v:n.mf, msg:`That is one month's fee. It is charged every month: × ${q.m}.` },
      { v:n.mf * 12, msg:`The loan is for ${q.m} months, not 12.` },
      { v:.4 * q.A * q.m, msg:`4% is 0.04, not 0.4.` },
      { v:n.est + n.mfT, msg:`That adds the establishment fee. The question asks for the monthly fees.` } ]) }) ],
      why:() => `4% of the loan each month: ${eqH(`0.04 × ${M(q.A)} = ${M(n.mf)}`)}. For ${q.m} months: ${eqH(`${q.m} × ${M(n.mf)} = ${M(n.mfT)}`)}.` }) ], tokens:tk(n.mfT) });
}
function kLoanTotal(){
  const q = loanQ("mild"), n = q.n;
  return item({ kind:"kLoanTotal", mq:q, q:loanText(q), extra:() => docs(docGecko(q)), ask:`How much does ${q.name} ${qp("ask", "repay altogether")}?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Total to repay =", n.TR, { wrongs:keepW([
      { v:q.A + n.est, msg:`Add the monthly fees too: 4% for each of the ${q.m} months.` },
      { v:q.A + n.mfT, msg:`Add the 20% establishment fee too.` },
      { v:q.A * 1.24, msg:`The 4% is charged every month: ${q.m} × ${M(n.mf)}, not once.` },
      { v:n.fees, msg:`That is the fees. The ${M(q.A)} borrowed is repaid too.` } ]) }) ],
      why:() => `${eqH(`${M(q.A)} + 0.2 × ${M(q.A)} + ${q.m} × 0.04 × ${M(q.A)} = ${M(q.A)} + ${M(n.est)} + ${M(n.mfT)} = ${M(n.TR)}`)}.` }) ], tokens:tk(n.TR) });
}
function kLoanRep(){
  const q = loanQ("mild", { freq:"month", exactRep:true }), n = q.n;
  return item({ kind:"kLoanRep", mq:q, q:loanText(q), extra:() => docs(docGecko(q, { reps:true })), ask:`How much is ${qp("ask", "each monthly repayment")}?${toCent(n.R)}`, upTo:"rep",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Each repayment =", n.R, { wrongs:keepW([
      { v:q.A / q.m, msg:`That repays the loan with no fees. Add the 20% establishment fee and 4% a month first.` },
      { v:(q.A + n.est) / q.m, msg:`Add the monthly fees too: ${q.m} × ${M(n.mf)}.` },
      { v:q.A * 1.24 / q.m, msg:`The 4% is charged every month, not once.` },
      { v:n.TR / 12, on:q.m !== 12, msg:`There are ${q.m} monthly repayments, not 12.` } ]) }) ],
      why:() => `Total to repay: ${eqH(`${M(q.A)} + ${M(n.est)} + ${q.m} × ${M(n.mf)} = ${M(n.TR)}`)}. Each: ${eqH(`${M(n.TR)} ÷ ${q.m} = ${Mx(n.R)}`)}.` }) ], tokens:tk(n.R) });
}
function kLoanRate(){
  const q = loanQ("medium", { type:"rate" }), n = q.n, a = n.flat * 100;
  return item({ kind:"kLoanRate", mq:q, q:loanText(q), extra:() => docs(docGecko(q)),
    ask:`The fees are like simple interest on the ${M(q.A)}. What is that ${qp("ask", "as a rate a year")}? Give it to 1 decimal place.`, upTo:"flat",
    steps:[ step("num", { cat:"pot-loan", fields:[ fPct("Rate a year =", a, { wrongs:keepW([
      { v:n.pAll * 100, on:q.m !== 12, msg:`That is the fees for ${q.m} months. For a year: × 12 ÷ ${q.m}.` },
      { v:24, msg:`20% + 4% is only one month's fee. Count every month's 4%, then make it a year.` },
      { v:48, msg:`4% × 12 is the monthly fee for a year, but the 20% establishment fee counts too, and the loan is ${q.m} months.` },
      { v:20 + 48, on:q.m !== 12, msg:`That is 20% + a year of 4%. The fees are for ${q.m} months: then × 12 ÷ ${q.m}.` } ]) }) ],
      why:() => `Fees: ${eqH(`${M(n.est)} + ${q.m} × ${M(n.mf)} = ${M(n.fees)}`)}, which is ${eqH(`${M(n.fees)} ÷ ${M(q.A)} = ${pctR(n.pAll)}`)} in ${q.m} months. A year: ${eqH(`${pctR(n.pAll)} × 12 ÷ ${q.m} ≈ ${pc1(a)}`)}.` }) ],
    tokens:tkP(n.flat) });
}
function kLoanLegal(){
  const A = roundTo(rnd(300, 2000), 50), m = pick([3, 4, 6, 9, 12]), legal = Math.random() < .5;
  let a, b;
  if(legal){ a = pick([.1, .15, .2]); b = pick([.03, .035, .04]); }
  else if(Math.random() < .5){ a = pick([.22, .25, .3]); b = pick([.03, .035, .04]); }
  else { a = pick([.15, .2]); b = pick([.045, .05, .06]); }
  const E = r2(a * A), F = r2(b * A), q = mk({ mode:"C", type:"cost", A, m, freq:"month", purpose:pick(PURPOSE), name:nm() }), n = q.n;
  const quoteTot = r2(A + E + m * F), badE = E > n.est + 1e-9, badF = F > n.mf + 1e-9;
  const quote = docCard({ tc:"var(--o-loan)", who:"Bandicoot Loans · quote", itm:`${M(A)} for ${m} months`, rows:[["Establishment fee", M(E), "f"], ["Monthly fee", `${Mx(F)} a month`, "f"]] });
  const law = docCard({ tc:"var(--line)", cls:"law", who:"The law · small loans", body:`<div class="terms">For a loan of $2,000 or less, for 16 days to 1 year, a lender can charge at most <b>20%</b> of the loan to set it up (the establishment fee), and <b>4%</b> of the loan each month.</div>` });
  const verdict = legal ? "within the law" : `not within the law: ${badE && badF ? "both fees are" : badE ? "the establishment fee is" : "the monthly fee is"} over the limit`;
  return item({ kind:"kLoanLegal", mq:q, q:`${q.name} needs ${qp("price", M(A))} for ${q.purpose}. Bandicoot Loans gives a quote:`,
    extra:() => docs2(quote, law), ask:`Is this quote ${qp("ask", "within the law")}? And what is the ${qp("ask", "most")} the law allows this loan to cost altogether, including the ${M(A)}?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-loan", fields:[
      fChoice("Within the law?", ["Yes", "No"], legal ? 0 : 1, legal ? `Check each fee against its own limit: ${M(E)} is no more than ${M(n.est)}, and ${Mx(F)} is no more than ${M(n.mf)}.` : `Check each fee against its own limit: the law allows ${M(n.est)} to set up and ${M(n.mf)} a month.`),
      fMoney("Most allowed =", n.TR, { wrongs:keepW([
        { v:quoteTot, msg:`That is the quote's total. The most ALLOWED uses the limits: 20% and 4% a month.` },
        { v:A * 1.24, msg:`The 4% is for every month: ${m} × ${M(n.mf)}.` },
        { v:n.fees, msg:`That is the most in fees. Add the ${M(A)} borrowed.` },
        { v:A * (1 + .2 + .04 * 12), on:m !== 12, msg:`The loan is for ${m} months, not 12.` } ]) }) ],
      why:() => `Limits: ${eqH(`0.2 × ${M(A)} = ${M(n.est)}`)} to set up, ${eqH(`0.04 × ${M(A)} = ${M(n.mf)}`)} a month. The quote (${M(E)} and ${Mx(F)} a month) is ${verdict}. Most allowed: ${eqH(`${M(A)} + ${M(n.est)} + ${m} × ${M(n.mf)} = ${M(n.TR)}`)}.` }) ],
    tokens:tk(n.TR) });
}
function kLease(){
  const q = leaseQ("sweet"), n = q.n;
  return item({ kind:"kLease", mq:q, q:`${q.name} rents ${an(q.item)} from ${BIZ.wombat.n} for ${qp("pay", `${Mx(q.X)} a week`)} for ${qp("when", "12 months (52 weeks)")}:`,
    extra:() => docs(docWombat(q, { weeks:true })), ask:`How much is ${qp("ask", "paid in rent altogether")}?`, upTo:"pays",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Total rent =", n.tot, { wrongs:keepW([
      { v:12 * q.X, msg:`The rent is paid every week, and 12 months is 52 weeks.` },
      { v:48 * q.X, msg:`A month is a bit more than 4 weeks: 12 months is 52 weeks, not 48.` },
      { v:n.tot - q.P, msg:`That is how much more than buying it. The question asks for the total rent.` } ]) }) ],
      why:() => `${eqH(`52 × ${Mx(q.X)} = ${Mx(n.tot)}`)}: ${Mx(n.ext)} more than the ${M(q.P)} price, and it still isn't ${q.name}'s at the end.` }) ], tokens:tk(n.tot) });
}
function kLeaseMore(){
  const q = leaseQ("mild"), n = q.n;
  return item({ kind:"kLeaseMore", mq:q, q:`${q.name} rents ${an(q.item)} from ${BIZ.wombat.n} for ${qp("pay", `${Mx(q.X)} a week`)} for ${qp("when", `${q.T} months (${n.count} weeks)`)}:`,
    extra:() => docs(docWombat(q, { weeks:true })), ask:`How much ${qp("ask", "more than the price to buy it")} is paid in rent?${toCent(n.ext)}`, upTo:"ext",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("More =", n.ext, { wrongs:keepW([
      { v:n.tot, msg:`That is the total rent. Take away the ${M(q.P)} price to buy it.` },
      { v:4 * q.T * q.X - q.P, msg:`A month is a bit more than 4 weeks: ${q.T} months is ${n.count} weeks.` },
      { v:q.T * q.X - q.P, msg:`The rent is weekly: ${n.count} payments, not ${q.T}.` } ]) }) ],
      why:() => `Rent: ${eqH(`${n.count} × ${Mx(q.X)} = ${Mx(n.tot)}`)}. More than buying it: ${eqH(`${Mx(n.tot)} − ${M(q.P)} = ${Mx(n.ext)}`)}.` }) ], tokens:tk(n.ext) });
}
function kLeaseCap(){
  const q = leaseQ("medium"), n = q.n;
  const law = docCard({ tc:"var(--line)", cls:"law", who:"The law · renting household goods", body:`<div class="terms">The rent can add up to at most the price, plus 4% of the price for each month (up to 48 months).</div>` });
  return item({ kind:"kLeaseCap", mq:q, q:`${q.name} rents ${an(q.item)} from ${BIZ.wombat.n}:`, extra:() => docs2(docWombat(q), law),
    ask:`What is the ${qp("ask", "most")} the law allows the rent to add up to over the ${q.T} months?`, upTo:"cap",
    steps:[ step("num", { cat:"pot-loan", fields:[ fMoney("Most allowed =", n.capV, { wrongs:keepW([
      { v:q.P * 1.04, msg:`4% for EACH month: ${q.T} × 4%.` },
      { v:.04 * q.P * q.T, msg:`That is the 4% a month part. Add the ${M(q.P)} price.` },
      { v:q.P + .04 * q.P * n.count, msg:`4% for each MONTH (${q.T}), not each week.` },
      { v:n.tot, msg:`That is what this rental costs. The question asks for the most the law allows.` } ]) }) ],
      why:() => `${eqH(`${M(q.P)} + 0.04 × ${M(q.P)} × ${q.T} = ${M(q.P)} + ${Mx(r2(.04 * q.P * q.T))} = ${Mx(n.capV)}`)}. This rental's ${Mx(n.tot)} is within it.` }) ], tokens:tk(n.capV) });
}

/* ---------- saving up instead ---------- */
function kSaveCount(L){
  const q = termsQ(L === "sweet" ? "sweet" : "mild", L === "sweet" ? {} : { cents:true }), n = q.n, per = PER[q.per];
  const sv = n.sch.save, k = sv.length - 1, t = endOf(sv), need = q.P - q.d;
  const wrongs = keepW([
    { v:Math.floor(need / n.R + 1e-9), on:!near(need / n.R, Math.round(need / n.R)), msg:`After ${Math.floor(need / n.R + 1e-9)} there isn't quite enough: one more ${per.w} tops it up.` },
    { v:Math.ceil(q.P / n.R - 1e-9), msg:`The ${M(q.d)} put aside today counts too: only ${M(need)} more is needed.` },
    { v:q.N, msg:`That is the number of repayments on terms. Saving up, less is needed: no interest.` } ]);
  return item({ kind:"kSaveCount", mq:q, q:`${q.name} could buy ${an(q.item)} on terms (cash price ${qp("price", M(q.P))}):`, extra:() => docs(docTerms(q)),
    ask:`Instead, ${q.name} puts aside the ${M(q.d)} today and ${Mx(n.R)} every ${per.w}. How many ${qp("ask", per.pl + " of saving")} does it take to have the cash price?`, upTo:"save",
    steps:[ step("num", { cat:"pot-save", fields:[ fInt(`${cap(per.pl)} =`, k, per.pl, { wrongs, wholeHint:"the last one tops it up, and it still counts." }) ],
      why:() => `Still needed after today: ${eqH(`${M(q.P)} − ${M(q.d)} = ${M(need)}`)}. ${eqH(`${M(need)} ÷ ${Mx(n.R)} ≈ ${(need / n.R).toFixed(2)}`)}, so ${k} ${per.pl}: ${fmtT(t)}. No interest, and ${Mx(n.ext)} less than on terms; but ${q.name} waits.` }) ],
    tokens:[...tkN(k, per.pl, "months", "fortnights", "weeks"), durW(t), fmtT(t)] });
}

/* ---------- comparing deals: the model is the tool's Compare with these ways to pay ---------- */
const optTerms = (q, key, name, col) => ({ key, name, who:BIZ.store.n, col, sch:q.n.sch.main, tot:q.n.tot, ext:q.n.ext, end:endOf(q.n.sch.main), get:0, lc:name, note:"Interest on the amount borrowed.",
  terms:`<b>${M(q.d)}</b> deposit, then ${q.N} ${PER[q.per].ly} payments of <b>${Mx(q.n.R)}</b>` });
const LC = { save:"saving up", layby:"lay-by", bnpl:"pay in 4", terms:"buying on terms", loan:"a small loan", nils:"a No Interest Loan" };
function cmpModel(P, item_, name, opts, type){
  opts.forEach(o => { if(!o.lc) o.lc = LC[o.key] || o.name; });
  const q = { mode:"D", type:type || "want", P, R:0, item:item_, name, why:"", uid:++UID }, n = { sch:{}, opts };
  opts.forEach(o => { n.sch[o.key] = o.sch; });
  const mn = Math.min(...opts.map(o => o.tot)), mx = Math.max(...opts.map(o => o.tot));
  n.least = opts.filter(o => near(o.tot, mn)); n.most = opts.filter(o => near(o.tot, mx));
  q.n = n; return q;
}
/* two plans from one store, or pay in 4 against terms: which costs less, and by how much */
function kCmp2(L, kind){
  const name = nm();
  if(kind === "bnpl"){
    for(let t = 0; t < 300; t++){
      const it = pick(ITEMS_ACCT), P = 4 * rnd(Math.ceil(it.lo / 4), Math.floor(it.hi / 4));
      const qB = mk({ mode:"B", type:"plan", P, pay:400, item:it.n, name }), qT = planQ(P, roundTo(P * .1, 10), 12, "month", TERMS_RATE, it.n, true);
      if(!fresh("cb" + P)) continue;
      const oB = { key:"bnpl", name:"Pay in 4", who:BIZ.quokka.n, col:"var(--o-bnpl)", sch:qB.n.sch.main, tot:P, ext:0, end:42, get:0, lc:"pay in 4", note:"If every payment is on time.",
        terms:`4 payments of <b>${Mx(qB.n.inst[0])}</b>, today and every 2 weeks` };
      const oT = optTerms(qT, "terms", "On terms", "var(--o-terms)");
      const diff = r2(oT.tot - P), mq = cmpModel(P, it.n, name, [oB, oT]);
      return item({ kind:"kCmp2", mq, q:`${name} wants ${an(it.n)} priced ${qp("price", M(P))}. Two ways to pay, both starting today:`,
        extra:() => docs2(docOpt(oB), docOpt(oT)), ask:`If every payment is on time, which ${qp("ask", "costs less altogether")}, and how much less?`, upTo:"terms",
        steps:[ step("num", { cat:"pot-compare", fields:[ fChoice("Costs less:", ["Pay in 4", "On terms"], 0, `Pay in 4 has no interest: on time, it costs only the ${M(P)} price.`),
          fMoney("Less by", diff, { wrongs:keepW([
            { v:oT.tot, msg:`That is the total on terms. Compare it with what pay in 4 costs.` },
            { v:r2(12 * qT.n.R - P), msg:`The deposit is paid on terms too: add it to the 12 payments.` },
            { v:r2(qT.n.R - qB.n.inst[0]), msg:`That compares one payment with one payment. Compare the totals.` } ]) }) ],
          why:() => `Pay in 4: ${eqH(`4 × ${Mx(qB.n.inst[0])} = ${M(P)}`)}. On terms: ${eqH(`${M(qT.d)} + 12 × ${Mx(qT.n.R)} = ${Mx(oT.tot)}`)}. Pay in 4 costs ${Mx(diff)} less, if every payment is on time; but its payments are much bigger.` }) ],
        tokens:tk(diff) });
    }
  }
  for(let t = 0; t < 900; t++){
    const it = pick(ITEMS_A), P = L === "sweet" ? roundTo(rnd(it.lo, it.hi), 100) - 1 : priceIn(it), whole = L === "sweet";
    const dA = roundTo(P * pick([.2, .25]), 50), dB = Math.max(50, roundTo(P * .05, 50));
    const perA = "month", NA = L === "sweet" ? 12 : pick([12, 18]);
    const perB = L === "spicy" ? "fortnight" : "month", NB = perB === "fortnight" ? pick([52, 78]) : pick([24, 36]);
    const rA = pick([.15, .169, .18, .199, .22]), rB = pick([.099, .12, .135, .149, .15]);
    const qA = planQ(P, dA, NA, perA, rA, it.n, whole), qB = planQ(P, dB, NB, perB, rB, it.n, whole);
    const diff = r2(Math.abs(qA.n.tot - qB.n.tot));
    if(diff < 20 || qA.n.R <= qB.n.R) continue;
    if(!fresh("cp" + P)) continue;
    const oA = optTerms(qA, "pa", "Plan A", "var(--o-terms)"), oB = optTerms(qB, "pb", "Plan B", "var(--o-alt)");
    oA.who = oB.who = "Easy terms";
    const cheap = qA.n.tot < qB.n.tot ? 0 : 1, C = [oA, oB][cheap], X = [oA, oB][1 - cheap], cq = [qA, qB][cheap], xq = [qA, qB][1 - cheap];
    const mq = cmpModel(P, it.n, name, [oA, oB]);
    const tot = (o, qq) => eqH(`${M(qq.d)} + ${qq.N} × ${Mx(qq.n.R)} = ${Mx(o.tot)}`);
    return item({ kind:"kCmp2", mq, q:`${BIZ.store.n} offers ${name} two plans for ${an(it.n)} with a cash price of ${qp("price", M(P))}:`,
      extra:() => docs2(docOpt(oA), docOpt(oB)), ask:`Which plan ${qp("ask", "costs less altogether")}, and how much less?${toCent(diff)}`, upTo:"pb",
      steps:[ step("num", { cat:"pot-compare", fields:[ fChoice("Costs less:", ["Plan A", "Plan B"], cheap, `Work out each plan's total: the deposit + all the payments.`),
        fMoney("Less by", diff, { wrongs:keepW([
          { v:Math.abs(r2(qA.n.paid - qB.n.paid)), msg:`Add each plan's deposit to its payments before comparing.` },
          { v:Math.abs(r2(qA.n.R - qB.n.R)), msg:`That compares one payment with one payment. Compare the totals.` },
          { v:C.tot, msg:`That is the cheaper plan's total. How much LESS is it than the other?` },
          { v:X.tot, msg:`That is a plan's total. Find the difference between the two totals.` } ]) }) ],
        why:() => `Plan A: ${tot(oA, qA)}. Plan B: ${tot(oB, qB)}. ${C.name} costs ${eqH(`${Mx(X.tot)} − ${Mx(C.tot)} = ${Mx(diff)}`)} less${cheap === 0 ? `, though its payments are bigger: fewer payments means less interest` : `: its rate is lower, so even more payments cost less`}.` }) ],
      tokens:tk(diff) });
  }
}
/* three of the ways to pay for one thing: the least, and how much more the most costs */
function kCmp3(){
  for(let t = 0; t < 500; t++){
    const type = Math.random() < .5 ? "ess" : "want", it = pick(type === "ess" ? ITEMS_ESS : ITEMS_WANT), P = priceIn(it, 50);
    const R = pick([80, 100, 120, 150].filter(r => P / r <= 14 && P / r >= 4)) || 100;
    const all = buildOptions({ mode:"D", type, P, R }), terms = all.find(o => o.key === "terms");
    const rest = shuffle(all.filter(o => o !== terms)).slice(0, 2), set = shuffle([terms, ...rest]);
    const tots = set.map(o => o.tot), mn = Math.min(...tots), mx = Math.max(...tots);
    if(set.filter(o => near(o.tot, mn)).length > 1 || set.filter(o => near(o.tot, mx)).length > 1) continue;
    if(!fresh("c3" + P + set.map(o => o.key).join())) continue;
    const name = nm(), least = set.find(o => near(o.tot, mn)), most = set.find(o => near(o.tot, mx)), diff = r2(mx - mn);
    const mq = cmpModel(P, it.n, name, set, type);
    const totW = o => o.key === "save" ? `${M(P)} (no fees)` : o.key === "bnpl" ? `${M(P)} on time` : o.key === "nils" ? `${M(P)} (no interest or fees)` : Mx(o.tot);
    return item({ kind:"kCmp3", mq, q:`${it.why} It costs ${qp("price", M(P))}, and ${name} can put aside ${qp("pay", `${M(R)} a fortnight`)}. Three ways to pay:`,
      extra:() => docs(...set.map(o => docOpt(o))), ask:`Which ${qp("ask", "costs the least")} altogether? And how much more does the most expensive cost than it?${toCent(diff)}`, upTo:set[set.length - 1].key,
      steps:[ step("num", { cat:"pot-compare", fields:[ fChoice("Least:", set.map(o => o.name), set.indexOf(least), `Work out each total: every payment and fee.`),
        fMoney("More by", diff, { wrongs:keepW([
          { v:most.tot, msg:`That is the most expensive total. How much MORE is it than the least?` },
          { v:most.ext, on:!near(most.ext, diff), msg:`That is how much more than the price. Compare with the cheapest way, which costs ${Mx(mn)}.` },
          { v:r2(mx - set.filter(o => o !== least && o !== most)[0].tot), msg:`Compare the most expensive with the LEAST expensive.` } ]) }) ],
        why:() => set.map(o => `${o.name}: ${totW(o)}.`).join(" ") + ` The least is ${least.lc}; the most is ${most.lc}: ${eqH(`${Mx(mx)} − ${Mx(mn)} = ${Mx(diff)}`)} more.` }) ],
      tokens:tk(diff) });
  }
}
/* choosing for a person with conditions: an essential needed now, a want that can wait, a want this week */
function kJudge(scn){
  for(let t = 0; t < 600; t++){
    const type = scn === "E" ? "ess" : "want", it = pick(type === "ess" ? ITEMS_ESS.filter(x => !x.svc) : ITEMS_WANT), P = priceIn(it, 50);
    const base = buildOptions({ mode:"D", type, P, R:100 }), bf = k => base.find(o => o.key === k);
    const inst = bf("bnpl").fort, tf = bf("terms").fort;
    let R;
    if(scn === "E") R = pick([60, 80, 100, 120].filter(r => r < inst - 10 && r >= bf("nils").fort + 5));
    else if(scn === "W") R = pick([60, 80, 100, 120, 150].filter(r => r < inst - 10 && P / r <= 16));
    else if(scn === "N") R = Math.ceil(inst / 10) * 10 + pick([0, 10, 20]);
    else { const lo = Math.ceil(tf / 10), hi = Math.floor((inst - 10) / 10); if(lo > hi) continue; R = rnd(lo, hi) * 10; }
    if(!R) continue;
    if(!fresh("j" + scn + P)) continue;
    const all = buildOptions({ mode:"D", type, P, R }), by = k => all.find(o => o.key === k);
    const save = by("save"), bnpl = by("bnpl"), terms = by("terms"), loan = by("loan"), nils = by("nils"), lay = by("layby");
    if(!loan || (scn === "E" && !nils) || (scn !== "E" && !lay)) continue;
    const name = nm(), wait = `${durW(save.get)} (${fmtT(save.get)})`, Rm = terms.sch[1] ? sumParts(terms.sch[1]) : 0, layEach = lay ? sumParts(lay.sch[1]) : 0;
    const tooMuch = `each payment is ${Mx(bnpl.fort)}, more than the ${M(R)} a fortnight ${name} can pay`;
    const F = (nmH, ...facts) => `<b>${nmH}</b>: ${facts.join(" · ")}`;
    let lead, set, opts;
    if(scn === "E"){
      lead = `${it.why} ${name} needs one this week, is on a low income, and can pay at most ${qp("pay", `${M(R)} a fortnight`)}.`;
      set = [nils, bnpl, save, loan];
      opts = [ { h:F("No Interest Loan", "has it today", `${Mx(nils.fort)} a fortnight`, "nothing extra"), ok:true },
        { h:F("Pay in 4", "has it today", "nothing extra", "paid off in 6 weeks"), why:tooMuch },
        { h:F("Save up first", "nothing extra", "no debt at all"), why:`saving takes ${wait}, and it is needed this week` },
        { h:F("Small loan", "has it today", "paid off in 6 months"), why:`it costs ${Mx(loan.ext)} extra (and ${Mx(loan.fort)} a fortnight), and the No Interest Loan is today too, for nothing extra` } ];
    } else if(scn === "W"){
      lead = `${it.why} ${name} is happy to wait, wants to pay as little as possible, and can put aside ${qp("pay", `${M(R)} a fortnight`)}.`;
      set = [save, lay, bnpl, terms];
      opts = [ { h:F("Save up first", "nothing extra", `has it ${fmtT(save.get)}`), ok:true },
        { h:F("Lay-by", "no interest", `has it ${fmtT(lay.get)}`), why:`the ${M(LAYBY_FEE)} fee makes it ${M(lay.tot)}, more than saving up` },
        { h:F("Pay in 4", "nothing extra", "has it today"), why:tooMuch },
        { h:F("On terms", `${Mx(Rm)} a month`, "has it today"), why:`it costs ${Mx(terms.ext)} extra, and there's no need to have it now` } ];
    } else if(scn === "N"){
      lead = `${it.why} ${name} wants it this week and can pay up to ${qp("pay", `${M(R)} a fortnight`)}.`;
      set = [bnpl, lay, terms, save];
      opts = [ { h:F("Pay in 4", "has it today", `${Mx(bnpl.fort)} a fortnight`, "nothing extra if paid on time"), ok:true },
        { h:F("Lay-by", "no interest", `${Mx(layEach)} a fortnight`), why:`the store keeps it for 12 weeks, and the ${M(LAYBY_FEE)} fee costs extra` },
        { h:F("On terms", "has it today", `${Mx(Rm)} a month`), why:`it costs ${Mx(terms.ext)} extra, and pay in 4's payments fit the budget` },
        { h:F("Save up first", "nothing extra", "no debt at all"), why:`saving takes ${wait}, and it's wanted this week` } ];
    } else {
      lead = `${it.why} ${name} wants it this week and can pay at most ${qp("pay", `${M(R)} a fortnight`)}.`;
      set = [terms, bnpl, loan, lay];
      opts = [ { h:F("On terms", "has it today", `${Mx(Rm)} a month (about ${Mx(terms.fort)} a fortnight)`, `${Mx(terms.ext)} extra`), ok:true },
        { h:F("Pay in 4", "has it today", "nothing extra"), why:tooMuch },
        { h:F("Small loan", "has it today", "paid off in 6 months"), why:`it costs ${Mx(loan.ext)} extra, much more than buying on terms` },
        { h:F("Lay-by", "no interest", `${Mx(layEach)} a fortnight`), why:`the store keeps it for 12 weeks, and it's wanted this week` } ];
    }
    const mq = cmpModel(P, it.n, name, set, type);
    const right = opts[0];
    return item({ kind:"kJudge", mq, q:`${lead} It costs ${qp("price", M(P))}. Four ways to pay:`,
      extra:() => docTable(set), ask:`Which way to pay ${qp("ask", `suits ${name} best`)}?`, upTo:set[set.length - 1].key,
      steps:[ step("mc", { cat:"pot-compare", opts:mcOpts(opts),
        why:() => `${right.h.replace(/<\/?b>/g, "")}: the only one that fits. ${opts.slice(1).map(o => `${o.h.replace(/<\/?b>/g, "").replace(/:.*$/, "")}: ${o.why}`).join(". ")}.` }) ],
      tokens:[] });
  }
}

/* ---------- working backwards ---------- */
function kBackRep(){
  const q = termsQ("mild"), n = q.n, per = PER[q.per];
  return item({ kind:"kBackRep", mq:q, q:`${q.name} paid ${qp("price", Mx(n.tot))} altogether for ${an(q.item)} on terms: a ${M(q.d)} deposit, then ${q.N} ${per.ly} repayments, all the same.`,
    extra:it => docs(docTerms(q, { hideR:true, tot:true }, it)), ask:`How much was ${qp("ask", "each repayment")}?`, upTo:"pays",
    steps:[ step("num", { cat:"pot-back", fields:[ fMoney("Each repayment =", n.R, { wrongs:keepW([
      { v:n.tot / q.N, msg:`Take off the ${M(q.d)} deposit first: it isn't part of the repayments.` },
      { v:(n.tot + q.d) / q.N, msg:`The deposit comes OFF the total, then share the rest.` },
      { v:q.P / q.N, msg:`That shares out the cash price. The repayments add up to the total paid less the deposit.` },
      { v:n.ext / q.N, msg:`That shares out the extra only.` } ]) }) ],
      why:() => `Repayments altogether: ${eqH(`${Mx(n.tot)} − ${M(q.d)} = ${Mx(n.paid)}`)}. Each: ${eqH(`${Mx(n.paid)} ÷ ${q.N} = ${Mx(n.R)}`)}.` }) ], tokens:tk(n.R) });
}
function kBackDep(){
  const q = termsQ("mild"), n = q.n, per = PER[q.per];
  return item({ kind:"kBackDep", mq:q, q:`${q.name} paid ${qp("price", Mx(n.tot))} altogether for ${an(q.item)} on terms: a deposit, then ${q.N} ${per.ly} repayments of ${Mx(n.R)}.`,
    extra:it => docs(docTerms(q, { hideD:true, tot:true }, it)), ask:`How much was ${qp("ask", "the deposit")}?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-back", fields:[ fMoney("Deposit =", q.d, { wrongs:keepW([
      { v:n.tot - n.R, msg:`Take off all ${q.N} repayments, not one.` },
      { v:q.P - n.paid, on:q.P > n.paid, msg:`Use the total paid, not the cash price.` },
      { v:n.paid, msg:`That is the repayments altogether. The deposit is what is left of the total.` },
      { v:n.ext, msg:`That is the extra over the cash price.` } ]) }) ],
      why:() => `Repayments: ${eqH(`${q.N} × ${Mx(n.R)} = ${Mx(n.paid)}`)}. Deposit: ${eqH(`${Mx(n.tot)} − ${Mx(n.paid)} = ${M(q.d)}`)}.` }) ], tokens:tk(q.d) });
}
function kBackPrice(){
  const q = repayQ({ yrs2:Math.random() < .5 }), n = q.n, per = PER[q.per], B = n.B, Y = yrsN(n.yrs), k = 1 + q.rate * n.yrs;
  return item({ kind:"kBackPrice", mq:q, q:`${BIZ.store.n} advertises ${an(q.item)}. The cash price isn't on the ad:`, extra:() => docs(docAd(q)),
    ask:`What is the ${qp("ask", "cash price")}?`, upTo:"rep",
    steps:[ step("num", { cat:"pot-back", fields:[ fMoney("Cash price =", q.P, { wrongs:keepW([
      { v:q.d + n.TR, msg:`That is everything paid. The repayments include interest: take it out first.` },
      { v:B, msg:`That is the amount borrowed. Add the ${M(q.d)} deposit.` },
      { v:q.d + n.TR * (1 - q.rate * n.yrs), msg:`The interest is ${pctR(q.rate * n.yrs)} OF the amount borrowed, so divide by ${+k.toFixed(4)}; taking ${pctR(q.rate * n.yrs)} off the repayments doesn't undo it.` },
      { v:q.d + n.TR / (1 + q.rate), on:!near(n.yrs, 1), msg:`The interest is for ${yrsW(n.yrs)}: ${pctR(q.rate)} × ${Y}.` } ]) }) ],
      why:() => `Repayments: ${eqH(`${q.N} × ${Mx(n.R)} = ${Mx(n.TR)}`)}: the amount borrowed plus ${pctR(q.rate)} × ${Y} = ${pctR(q.rate * n.yrs)} of it. Borrowed: ${eqH(`${Mx(n.TR)} ÷ ${+k.toFixed(4)} = ${M(B)}`)}. Cash price: ${eqH(`${M(B)} + ${M(q.d)} = ${M(q.P)}`)}.` }) ],
    tokens:[...tk(q.P), ...tk(B), ...tk(n.I)] });
}
function kBackLoan(){
  const q = loanQ("spicy", { freq:"month" }), n = q.n, k = r2(1 + SACC_EST + SACC_MON * q.m);
  return item({ kind:"kBackLoan", mq:q, q:`${q.name} repaid ${qp("price", M(n.TR))} altogether on a ${BIZ.gecko.n} loan over ${q.m} months: the amount borrowed, a 20% establishment fee and 4% a month.`,
    extra:() => docs(docGecko(q, { hideA:true })), ask:`How much did ${q.name} ${qp("ask", "borrow")}?`, upTo:"tot",
    steps:[ step("num", { cat:"pot-back", fields:[ fMoney("Borrowed =", q.A, { wrongs:keepW([
      { v:n.TR / 1.24, msg:`The 4% is charged every month: ${q.m} × 4% = ${q.m * 4}%.` },
      { v:n.TR * (1 - SACC_EST - SACC_MON * q.m), msg:`The fees are a percentage of the amount BORROWED, not of the total: divide by ${k}, don't take ${Math.round((k - 1) * 100)}% off.` },
      { v:n.TR / 1.2, msg:`Add the monthly fees too: ${q.m} × 4%.` },
      { v:n.TR / (1 + SACC_MON * q.m), msg:`Add the 20% establishment fee too.` } ]) }) ],
      why:() => `For each $1 borrowed: ${eqH(`$1 + $0.20 + ${q.m} × $0.04 = $${k.toFixed(2)}`)} to repay. Borrowed: ${eqH(`${M(n.TR)} ÷ ${k.toFixed(2)} = ${M(q.A)}`)}.` }) ],
    tokens:[...tk(q.A), ...tk(n.est), ...tk(n.mf), ...tk(n.mfT)] });
}

/* ---------- the rate on what is really owed ---------- */
function kReal(){
  const q = termsQ("medium", { yrs2:true, type:"rate", flatLo:.1 }), n = q.n, per = PER[q.per], av = r2(n.avg), AV = Number.isInteger(av) ? M(av) : Mx(av);
  const opts = [
    { h:`About <b>${pct1(n.real)}</b> a year: on average only about ${AV} is owed, but the interest was worked out on all ${M(n.B)}.`, ok:true },
    { h:`<b>${pct1(n.flat)}</b> a year: a flat rate is the rate on what is owed.` },
    { h:`About <b>${pct1(n.flat / 2)}</b> a year: only about half is owed, so the rate is about half.` },
    { h:`<b>${pct1(n.pAll)}</b> a year: the interest ÷ the amount borrowed.` } ];
  return item({ kind:"kReal", mq:q, q:`${q.name} buys ${an(q.item)} on terms over ${yrsW(n.yrs)}. The interest, ${Mx(n.ext)}, is a flat rate of ${qp("fee", pct1(n.flat) + " a year")} on the ${M(n.B)} borrowed. Each repayment pays back part of the loan, so on average only about ${qp("pay", M(av))} is owed.`,
    extra:() => docs(docTerms(q)), ask:`About what ${qp("ask", "rate a year")} is the interest on what is really owed?`, upTo:"real",
    steps:[ step("mc", { cat:"pot-rate", opts:mcOpts(opts),
      why:() => `${eqH(`${Mx(n.ext)} ÷ (${AV} × ${yrsN(n.yrs)}) ≈ ${pct1(n.real)}`)} a year: about double the flat rate (× ${q.N * 2} ÷ ${q.N + 1}). A flat rate makes borrowing sound cheaper than it is.` }) ],
    tokens:tkP(n.real) });
}

/* ---------- spot the mistake ---------- */
function kMistake(kind){
  let q, text, working = "", opts, tok, upTo = "tot", extra = "";
  if(kind === "deposit"){
    q = termsQ("mild"); const n = q.n, per = PER[q.per];
    text = `${q.name} bought ${an(q.item)} on terms: a ${M(q.d)} deposit, then ${q.N} ${per.ly} repayments of ${Mx(n.R)}. ${q.name} worked out the total paid like this:`;
    working = `${q.N} × ${Mx(n.R)} = ${Mx(n.paid)}`;
    opts = [ { h:`The ${M(q.d)} deposit is paid too: ${eqH(`${M(q.d)} + ${Mx(n.paid)} = ${Mx(n.tot)}`)}.`, ok:true },
      { h:`The total should be the cash price, ${M(q.P)}: the repayments just pay it off.` },
      { h:`The deposit comes off: ${eqH(`${Mx(n.paid)} − ${M(q.d)} = ${Mx(r2(n.paid - q.d))}`)}.` },
      { h:`Nothing: the total paid is ${Mx(n.paid)}.` } ];
    tok = tk(n.tot);
  } else if(kind === "once"){
    q = loanQ("mild"); const n = q.n;
    text = `${q.name} borrows ${M(q.A)} from ${BIZ.gecko.n} for ${q.m} months (20% establishment fee, 4% a month) and works out the total to repay like this:`;
    working = `20% + 4% = 24%<br>1.24 × ${M(q.A)} = ${Mx(r2(1.24 * q.A))}`;
    opts = [ { h:`The 4% is charged every month, ${q.m} times: ${eqH(`${M(q.A)} + ${M(n.est)} + ${q.m} × ${M(n.mf)} = ${M(n.TR)}`)}.`, ok:true },
      { h:`20% is a rate a year, so it should be 20% × ${q.m} ÷ 12.` },
      { h:`The fees are on what is still owed, so they get smaller: less than ${Mx(r2(1.24 * q.A))}.` },
      { h:`Nothing: the total is ${Mx(r2(1.24 * q.A))}.` } ];
    tok = tk(n.TR);
  } else if(kind === "price"){
    q = termsQ("medium", { yr1:true, type:"rate" }); const n = q.n;
    text = `${q.name} bought ${an(q.item)} on terms over 1 year and worked out the flat rate of interest like this:`;
    working = `Interest: ${Mx(n.tot)} − ${M(q.P)} = ${Mx(n.ext)}<br>${Mx(n.ext)} ÷ ${M(q.P)} × 100 ≈ ${pct1(n.ext / q.P)} a year`;
    opts = [ { h:`The interest is on the amount borrowed, ${eqH(`${M(q.P)} − ${M(q.d)} = ${M(n.B)}`)}: ${eqH(`${Mx(n.ext)} ÷ ${M(n.B)} × 100 ≈ ${pct1(n.flat)}`)} a year.`, ok:true },
      { h:`Divide by the total paid instead: about ${pct1(n.ext / n.tot)}.` },
      { h:`It should be × 12 for a rate a year: ${pct1(n.ext / q.P * 12)}.` },
      { h:`Nothing: the flat rate is ${pct1(n.ext / q.P)} a year.` } ];
    tok = tkP(n.flat); upTo = "flat"; extra = () => docs(docTerms(q));
  } else if(kind === "years"){
    q = termsQ("medium", { yrs2:true, type:"rate" }); const n = q.n, Y = yrsN(n.yrs);
    text = `${q.name} bought ${an(q.item)} on terms over ${yrsW(n.yrs)} and worked out the flat rate of interest like this:`;
    working = `Borrowed: ${M(q.P)} − ${M(q.d)} = ${M(n.B)}<br>${Mx(n.ext)} ÷ ${M(n.B)} × 100 ≈ ${pct1(n.pAll)} a year`;
    opts = [ { h:`That is the interest for all ${yrsW(n.yrs)}. A year: ${eqH(`${pct1(n.pAll)} ÷ ${Y} ≈ ${pct1(n.flat)}`)}.`, ok:true },
      { h:`The interest should be divided by the cash price, ${M(q.P)}.` },
      { h:`For a rate a year, × ${Y}: ${pct1(n.pAll * n.yrs)}.` },
      { h:`Nothing: the flat rate is ${pct1(n.pAll)} a year.` } ];
    tok = tkP(n.flat); upTo = "flat"; extra = () => docs(docTerms(q));
  } else if(kind === "weeks"){
    q = leaseQ("mild"); const n = q.n, w4 = 4 * q.T;
    text = `${q.name} rents ${an(q.item)} for ${Mx(q.X)} a week for ${q.T} months, and works out the total rent like this:`;
    working = `${q.T} months × 4 weeks = ${w4} weeks<br>${w4} × ${Mx(q.X)} = ${Mx(r2(w4 * q.X))}`;
    opts = [ { h:`A month is a bit more than 4 weeks: ${q.T} months is ${n.count} weeks, so ${eqH(`${n.count} × ${Mx(q.X)} = ${Mx(n.tot)}`)}.`, ok:true },
      { h:`The rent is monthly: ${eqH(`${q.T} × ${Mx(q.X)} = ${Mx(r2(q.T * q.X))}`)}.` },
      { h:`A month is exactly 4 weeks, but the price to buy it should be added.` },
      { h:`Nothing: the total rent is ${Mx(r2(w4 * q.X))}.` } ];
    tok = tk(n.tot); upTo = "pays";
  } else if(kind === "free"){
    q = freeQ(); const n = q.n;
    text = `${BIZ.store.n} sells ${an(q.item)} interest free over ${q.N} months, with a ${M(q.est)} establishment fee and a ${Mx(q.mf)} account fee each month. ${q.name} says: “It's interest free, so it costs just ${M(q.P)}.”`;
    opts = [ { h:`The fees cost money too: ${eqH(`${M(q.est)} + ${q.N} × ${Mx(q.mf)} = ${Mx(n.fees)}`)}, so it costs ${Mx(n.tot)}.`, ok:true },
      { h:`Interest free means it costs less than ${M(q.P)}: the store pays the interest.` },
      { h:`Only the establishment fee is extra: ${M(q.P + q.est)}.` },
      { h:`Nothing: it costs ${M(q.P)}.` } ];
    tok = tk(n.tot);
  } else if(kind === "cap"){
    q = lateQ("mild", true); const n = q.n;
    text = `${q.name} bought ${an(q.item)} for ${Mx(q.P)} with ${BIZ.quokka.n} and paid one payment ${q.L} days late. The late fee is $12, then $6 more a week later, but never more than 25% of the price. ${q.name} worked out the total paid like this:`;
    working = `Late fee: $12 + $6 = $18<br>${Mx(q.P)} + $18 = ${Mx(r2(q.P + 18))}`;
    opts = [ { h:`Late fees are never more than 25% of the price: ${eqH(`0.25 × ${Mx(q.P)} ≈ ${Mx(n.fee)}`)}, so the total is ${Mx(n.tot)}.`, ok:true },
      { h:`It was more than a week late, so another $6: ${Mx(r2(q.P + 24))}.` },
      { h:`Only $12: the $6 is for a second late payment.` },
      { h:`Nothing: the total is ${Mx(r2(q.P + 18))}.` } ];
    tok = tk(n.tot);
  } else {      /* real: a flat rate is not the rate on what is owed */
    q = termsQ("medium", { yrs2:true, type:"rate", flatLo:.1 }); const n = q.n, av = Math.round(n.avg);
    text = `${q.name} is buying ${an(q.item)} on terms at a flat rate of ${pct1(n.flat)} a year on the ${M(n.B)} borrowed, over ${yrsW(n.yrs)}. ${q.name} says: “So I'm paying ${pct1(n.flat)} a year on what I owe, like a bank loan.”`;
    opts = [ { h:`Each repayment pays back part of the loan, so on average only about ${M(av)} is owed, but the interest was worked out on all ${M(n.B)}: about ${pct1(n.real)} a year on what is owed.`, ok:true },
      { h:`It is less than ${pct1(n.flat)}: the deposit lowers the rate.` },
      { h:`It is ${pct1(n.flat * n.yrs)} a year: × the ${yrsN(n.yrs)} years.` },
      { h:`Nothing: a flat rate is the rate on what is owed.` } ];
    tok = tkP(n.real); upTo = "real"; extra = () => docs(docTerms(q));
  }
  const right = opts[0].h;
  return item({ kind:"kMistake", mq:q, q:text, working, extra, upTo, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"pot-mistake", opts:mcOpts(opts), why:() => right }) ], tokens:tok });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Reading an offer in friendly numbers: each pay-in-4 payment, the total paid on terms and the extra, a late fee, a small loan's fees, a year's rent, saving up instead, and two offers compared." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Cents, fortnights and weeks: the extra as a percentage, the flat rate over a year, late fees and the 25% cap, a small loan's total and repayments, renting against buying, two plans compared, and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Rates and time: the flat rate over 2 or 3 years, repayments from a flat rate, an interest-free deal with fees, an account fee each month, a small loan as a rate a year, the law on renting, working backwards, three ways to pay compared." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"The rate on what is really owed, working back to a cash price and to the amount borrowed, a loan quote checked against the law, paying more each month, and choosing the best way to pay for someone." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const strip0 = h => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
const extraOf = it => typeof it.extra === "function" ? it.extra(it) : (it.extra || "");
const plainQ = it => strip0(it.q + " " + it.ask + " " + extraOf(it) + " " + it.working);
function safe(f){ let it; for(let t = 0; t < 25; t++){ it = f(); if(!(it.rx || []).some(r => { r.lastIndex = 0; return r.test(plainQ(it)); })) return it; } return it; }
function buildPaper(level){ USED = new Set(); RECENT.length = 0; return paperFor(level).map(safe); }
function paperFor(level){
  if(level === "sweet") return [ kInst, () => kTermsTotal("sweet"), () => kTermsExtra("sweet"), () => kLate("sweet"), kEstFee, kMonFees, kLease,
    () => kSaveCount("sweet"), () => kCmp2("sweet", "bnpl"), () => kCmp2("sweet", "plans") ];
  if(level === "mild") return [ () => kTermsTotal("mild"), kExtraPct, kFlat1, () => kLate("mild"), kLateCap, kLoanTotal, kLoanRep, kLeaseMore,
    () => kCmp2("mild", "plans"), () => kMistake(pick(["deposit", "once"])) ];
  if(level === "medium") return [ kFlatN, kRepay, kFreeTotal, kAcctMonths, kAcctFees, kLoanRate, kLeaseCap, pick([kBackRep, kBackDep]), kCmp3,
    () => kMistake(pick(["price", "years", "weeks"])) ];
  const sc = shuffle(["E", "W", "N", "T"]);
  return [ kReal, kBackPrice, kBackLoan, kAcctSave, kLoanLegal, () => kSaveCount("spicy"), () => kJudge(sc[0]), () => kJudge(sc[1]),
    () => kCmp2("spicy", "plans"), () => kMistake(pick(["free", "cap", "real"])) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^\$\s*/, "").replace(/\s*(an|per|a|each)\s+(hour|hr|week|fortnight|month|year)\.?$/, "").replace(/\s*(%|percent|dollars?)\.?$/, "").replace(/\s*[a-z]+\.?$/, "")
    .replace(/,/g, "").replace(/\s+/g, " ").trim();
  if(!s) return NaN;
  if(/^-?\d*\.?\d+$/.test(s)) return parseFloat(s);
  return NaN;
}
const dpOf = raw => { const m = String(raw).match(/\.(\d+)/); return m ? m[1].length : 0; };
const empty = s => String(s == null ? "" : s).trim() === "";
function markField(f, raw, s){
  if(f.mode === "choice"){
    if(raw == null || raw === "") return { invalid:`Choose an answer for “${f.lab.replace(/[:=]\s*$/, "")}” first.` };
    return raw === f.ans ? { ok:true } : { ok:false, why:f.wrongMsg };
  }
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 1254.50." : f.mode === "int" ? "Type a whole number, like 12." : "Type the rate as a number, like 25.4." };
  if(f.mode === "int"){
    if(Math.abs(v - Math.round(v)) > 1e-9){
      if(Math.ceil(v) === f.ans || Math.floor(v) === f.ans) return { nudge:"Nearly — give a whole number: " + (f.wholeHint || "round up: the last one is smaller, but it still counts.") };
      return { ok:false, why:null };
    }
    if(Math.round(v) === f.ans) return { ok:true };
    const w = (f.wrongs || []).find(x => Math.abs(v - x.v) < 1e-9);
    return { ok:false, why:w ? w.msg : null };
  }
  if(f.mode === "money"){
    const c = v * 100, a = Math.round(f.ans * 100), tol = (s && s.tol) || .5;
    if(Math.abs(c - a) <= tol + 1e-6) return dpOf(raw) > 2 ? { nudge:"Nearly — give it to the nearest cent (2 decimal places)." } : { ok:true };
    if(dpOf(raw) > 2 && Math.abs(c - a) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(dpOf(raw) === 0 && a % 100 !== 0 && Math.abs(c - a) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).filter(x => Math.abs(c - x.v * 100) <= 1 + 1e-6).sort((x, y) => Math.abs(c - x.v * 100) - Math.abs(c - y.v * 100))[0];
    if(w && w.nudge) return { nudge:w.msg };
    return { ok:false, why:w ? w.msg : null };
  }
  /* a percentage to 1 decimal place */
  if(Math.abs(v - f.ans) <= .05 + 1e-9) return { ok:true };
  if(v > 0 && v < 1 && Math.abs(v * 100 - f.ans) <= .05 + 1e-9) return { nudge:"Give the rate as a percentage, like 25.4, not as a decimal." };
  const w = (f.wrongs || []).filter(x => Math.abs(v - x.v) <= .05 + 1e-9).sort((x, y) => Math.abs(v - x.v) - Math.abs(v - y.v))[0];
  if(w) return { ok:false, why:w.msg };
  if(Math.abs(v - f.ans) <= .16) return { nudge:"Nearly — check the rounding: give it to 1 decimal place." };
  return { ok:false, why:null };
}
function markStep(it, s){
  if(s.t === "num"){
    const res = s.fields.map((f, i) => markField(f, s.vals[i], s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean), slip = res.filter(r => r.why).map(r => r.why).join(" ");
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok, ch = s.opts[s.sel];
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : (ch.why ? `Not that one: ${ch.why}. ` : "") + s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const curItem = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the staircase if it helps: Show me, or hover over a step</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
function answerHTML(it, s){
  const locked = s.last || s.skipped;
  if(s.t === "num") return `<div class="answers">` + s.fields.map((f, i) => {
    const m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i];
    if(f.mode === "choice") return `<div class="ansRow"><span class="lab">${f.lab}</span><div class="seg" role="radiogroup" aria-label="${esc(f.lab)}">`
      + f.opts.map((o, j) => `<button type="button" role="radio" aria-checked="${v === j}" class="segB${v === j ? " on" + m : ""}" data-ch="${i}:${j}"${locked ? " disabled" : ""}>${o}</button>`).join("") + `</div></div>`;
    return `<label class="ansRow${f.mode === "int" ? " int" : ""}"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v == null ? "" : v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*[=:]\s*$/, ""))}${f.mode === "money" ? " in dollars" : ""}"><span class="unit">${f.unit}</span></label>`;
  }).join("") + `</div>`;
  return `<div class="mcList">` + s.opts.map((o, i) => {
    const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    const show = locked && o.ok ? " right" : "";
    return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
  }).join("") + `</div>`;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = curItem(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], ex = extraOf(it);
  let h = `<div class="qBody">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${it.working}</div>`;
  if(ex) h += ex;
  if(it.ask) h += `<div class="qText ask">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "num" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  drawModel();
  if(fitBoard()) drawModel();
  fitCard();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = curItem(), s = it.steps[0];
  lastInput = card.querySelector("input[data-i]:not([readonly])");
  card.querySelectorAll("input[data-i]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.i] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-ch]").forEach(b => b.addEventListener("click", () => {
    const [i, j] = b.dataset.ch.split(":").map(Number);
    s.vals[i] = j;
    b.parentNode.querySelectorAll(".segB").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-checked", String(on)); });
  }));
  card.querySelectorAll("[data-rv]").forEach(b => b.addEventListener("click", () => {
    const [i, v] = b.dataset.rv.split(":"); s.picks[+i] = v;
    const rc = b.closest(".rc"); rc.classList.remove("right", "wrong");
    rc.querySelectorAll(".rv button").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-i]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok;
  const keep = S.step;
  loadModel(it, true);
  S.step = ok ? clamp(keep, 0, lastStep()) : lastStep(); S.pr = 1;      /* a wrong first answer: the whole story */
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
}
function check(){
  const it = curItem(), s = it.steps[0];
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
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = curItem();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page (as the Area Model quizzes): the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 240, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
/* a long question (receipts, a table) is set a little smaller, so the card never scrolls on a laptop */
function fitCard(){
  const c = $("qCard"), w = $("work"); c.classList.remove("tight", "tighter", "top");
  /* the wider card is kept for the whole question, so checking an answer never makes the board jump */
  if(w.dataset.q !== String(Q.i)){ w.classList.remove("wide"); w.dataset.q = String(Q.i); }
  if(window.innerWidth <= 980) return;
  const over = () => c.scrollHeight > c.clientHeight + 1;
  if(over()){ c.classList.add("tight"); if(over()){ c.classList.add("tighter");
    if(over()){
      /* on a small laptop a long question takes more of the width before it is allowed to scroll */
      if(window.innerWidth <= 1180 && !w.classList.contains("wide")){ w.classList.add("wide"); fitCard(); return; }
      c.classList.add("top");
    } } }
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); fitCard(); drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.payingOverTimeQuiz.calc";
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["%", "%", "op"], ["=", "eq", "eq w3"]
  ];
  /* recursive descent: + − × ÷, brackets, Ans, % (÷ 100), implicit × (3(4)) — no eval */
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()%".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= unary(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } let v = prim(); while(peek() && peek().o === "%"){ take(); v /= 100; } return v; }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  const show = v => { if(Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-9 && v !== 0)) return v.toPrecision(8); return String(+v.toPrecision(11)); };
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = expr || "0";
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = !(shown != null || (() => { try{ evaluate(expr); return !!expr; } catch(e){ return false; } })()) || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷%]$/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = curItem(); if(!it) return; const s = it.steps[0];
    lastInput.value = show(v); s.vals[+lastInput.dataset.i] = lastInput.value; lastInput.classList.remove("right", "wrong");
    lastInput.focus({ preventScroll:true });
    lastInput.classList.add("flash"); setTimeout(() => lastInput && lastInput.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${lab === "⌫" ? "delete" : lab}">${lab}</button>`).join("")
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
      const inCalc = open && (document.activeElement === document.body || $("calc").contains(document.activeElement));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":".", "%":"%" };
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
  return { build, toggle, press, evaluate, value, paint, allowed, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "pot-terms":"Buying on terms", "pot-rate":"Flat interest rates", "pot-bnpl":"Buy now, pay later", "pot-loan":"Small loans and renting",
  "pot-save":"Saving up instead", "pot-compare":"Comparing deals", "pot-back":"Working backwards", "pot-mistake":"Spot the mistake" };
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
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.title} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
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
    .concat(["level:" + Q.levelKey, "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"number",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.title + " — " + L0.name + ": " + s.score + "/" + s.total,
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
function buildLevelList(){
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${L0.d}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; Q.calcUsed = Calc.open; MQ = null;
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
$("toolsBtn").addEventListener("click", e => {
  e.stopPropagation();
  const m = $("toolsMenu"), was = m.classList.contains("open");
  m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
});
document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });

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
window.__POTQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, MASK, drawModel, lastStep, extraOf, plainQ, TODAY, prep, buildOptions, M, Mx, M2, r2, pct1, PER, LATE1, LATE2,
  kInst, kTermsTotal, kTermsExtra, kExtraPct, kFlat1, kFlatN, kRepay, kFreeTotal, kLate, kLateCap, kAcctMonths, kAcctFees, kAcctSave,
  kEstFee, kMonFees, kLoanTotal, kLoanRep, kLoanRate, kLoanLegal, kLease, kLeaseMore, kLeaseCap, kSaveCount, kCmp2, kCmp3, kJudge,
  kBackRep, kBackDep, kBackPrice, kBackLoan, kReal, kMistake,
  get ST(){ return ST; }, get G(){ return G; }, get MQ(){ return MQ; } };
})();
