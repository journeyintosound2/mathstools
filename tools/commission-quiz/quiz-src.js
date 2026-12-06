/* =====================================================================
   COMMISSION, PIECEWORK AND ROYALTIES — STUDENT QUIZ (2026-12-07)
                                                     built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/commission-quiz/quiz-src.js + the teaching tool's engine
   (tools/tool-shell/src/commission-piecework-royalties.html), joined by
   tools/commission-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   The Simple Interest quiz's pattern: the card on the left is ONE question
   and ONE answer space; the panel on the right is THE MODEL — the teaching
   tool's own number lines for that question (a percentage of the sales, a
   rate counted up, or both one after the other), every step (Show me ▸ / ◀),
   and a marker the student can DRAG along the lines. The model never shows
   the answer: wherever it would be drawn or written (a label, the step
   text, the record, the marker) it reads "?" until the question is settled.
   When the answer is the sales or a count, the marker hides that line.

   The ladder (MA5-FIN-C-01, earning money: commission, piecework, royalties):
     Sweet   one rate × one amount: commission, a rate for each item, a
             royalty each time or on sales. Friendly numbers.
     Mild    a retainer, two piece rates, a sliding scale, a rate for every
             100, royalties on each copy, a first "find the sales", a mistake.
     Medium  any numbers: piecework as an hourly rate, how many for a pay,
             the sales back, comparing two offers, a mistake.
     Spicy   break-even sales, a target pay with a retainer, how many to earn
             AT LEAST an amount (round up), piecework against a wage, a mistake.

   The CALCULATOR is a switch in the top bar (or C); "Put in answer" copies
   the result into the box. A task link with ?calc=0 takes it away.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge (not to the cent, cents for
   dollars) is free; Next on an unanswered question counts it as wrong. A
   wrong answer that matches a known slip gets its own message.
   Nothing typed is ever saved — marks and counts only.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"commission-piecework-royalties-student-quiz", title:"Commission, Piecework and Royalties", mastery:"commission-piecework-royalties" };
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
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const eqS = s => `<span class="eq">${s}</span>`;

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:1, pr:1, tw:null, q:null, lastName:"", hands:[], carries:[], sumIdx:-1, kept:[],
  probe:{ on:false, h:0, w:0, lc:null, vc:0, act:false, hover:null, drag:false, last:null },
  set:{ bench:true, strat:true, oneLine:true, friendly:true, com:"mix", pie:"mix", roy:"mix", mode:"com" }
};
let MQ = null;          /* the question whose model is on the board */
const RECENT = [];      /* names used lately: no one twice in a paper */
/* the quiz has no graph panel: the step builders still describe one, so these stand in for it */
const gPct = () => ({}), gCnt = () => ({}), kfmt = x => x, CH12 = [], graphScene = () => [cur(), 1];

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py): its question makers,
   step builders, number lines and record
   ===================================================================== */
/*@ENGINE@*/

/* =====================================================================
   HIDING THE ANSWER
   Every string the engine draws passes through MASK. Until the question
   is settled, the answer's tokens read "?". PH hides what the marker
   would give away.
   ===================================================================== */
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function compileTokens(it){ it.rx = (it.tokens || []).map(t => new RegExp("(^|[^0-9.,½¼¾⅓⅔])" + escRx(t) + "(?![0-9½¼¾⅓⅔]|[.,][0-9])", "g")); }
function MASK(s){
  const it = MQ; s = String(s);
  if(!it || it.settled || !it.rx) return s;
  for(const r of it.rx) s = s.replace(r, "$1?");
  return s;
}
function PH(row, s){
  const it = MQ, h = it && it.probeHide;
  if(!h || it.settled || cur().n !== h.sc) return s;
  return h.rows.includes(row) ? "?" : s;
}

/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step, drag
   ===================================================================== */
const GRAPH_WORDS = /\s*(On the graph|That is the gradient|A different rate is a different gradient|Each kind has its own straight line)[\s\S]*$/;
function buildModel(){
  const q = S.q;
  buildSteps();
  SC.forEach(sc => { sc.g = {}; });                                         /* no graph: the marker lives on the lines */
  ST.forEach(s => { if(s.tip) s.tip = s.tip.replace(GRAPH_WORDS, ""); });
  if(q.patch) q.patch();                                                    /* a question the tool does not ask: its own words */
  if(q.hideLast){
    /* the step that finds the answer writes it as a bare number: keep its words back until the question is settled */
    let last = -1; ST.forEach((s, i) => { if(s.ph === "move") last = i; });
    if(last > 0) ST[last].hideAll = true;
    ST.forEach(s => { if(s.ph === "check") s.hideAll = true; });
  }
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  Object.assign(S.probe, { on:false, w:0, lc:null, vc:0, act:false, last:null, hover:null, drag:false });
  S.q = it.mq; buildModel(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, lastStep()); S.pr = 1;
}
function drawModel(){
  if(!MQ) return;
  renderText(); renderBoard(); renderChain(); panelHead();
  MQ.mStep = S.step;
}
const DUR = { one:1500, hand:2600, third:1400, move:1500, check:1300, sum:1400 };
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  const Pp = S.probe, tgt = Pp.on ? 1 : 0;
  const kw = reduceMotion ? 1 : 1 - Math.exp(-dt / 190);
  if(Pp.w !== tgt){ Pp.w += (tgt - Pp.w) * kw; if(Math.abs(tgt - Pp.w) < .003) Pp.w = tgt; else busy = true; }
  if(Pp.act){
    const tl = Math.log(Pp.on ? probeCamTarget() : sceneCam(cur()));
    if(reduceMotion){ Pp.lc = tl; Pp.vc = 0; }
    else {
      const om = 5.5, h = dt / 1000;
      Pp.vc += ((tl - Pp.lc) * om * om - 2 * om * Pp.vc) * h;
      Pp.lc += Pp.vc * h;
      if(Math.abs(tl - Pp.lc) < .002 && Math.abs(Pp.vc) < .01){ Pp.lc = tl; Pp.vc = 0; } else busy = true;
    }
    if(!Pp.on && Pp.vc === 0 && Math.abs(Pp.lc - Math.log(sceneCam(cur()))) < .003){ Pp.act = false; Pp.lc = null; }
  }
  if(Pp.w === 0 && !Pp.on) Pp.last = null;
  if(Pp.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
const dropProbe = () => Object.assign(S.probe, { on:false, w:0, lc:null, vc:0, act:false, last:null, hover:null, drag:false });
function startTw(dir){
  const st = ST[S.step];
  if(S.hands.includes(S.step)) dropProbe();                /* the marker belongs to one relationship */
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  S.tw = { dir, dur:st.dur || (st.late ? 2500 : DUR[st.ph]) || 1400 };
  wake();
}
function modelNext(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir > 0){ S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = 1; wake(); } return; }
  if(S.step >= lastStep()) return;
  clearProbe(); S.step++; S.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ) return;
  if(S.tw){ if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; drawModel(); } else { S.tw.dir = -1; wake(); } return; }
  if(S.step <= 1) return;
  clearProbe(); S.pr = 1; startTw(-1);
}
function modelEnd(){ if(!MQ) return; S.tw = null; S.step = lastStep(); S.pr = 1; dropProbe(); drawModel(); }
function linesShown(){ const sc = cur(); if(S.tw && S.hands.includes(S.step)) return false; return S.step > sc.i0 || (S.step === sc.i0 && S.pr >= .99); }
function panelHead(){
  const n = lastStep(), k = S.step, st = ST[k];
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${MASK(st.t)}`;
  $("mBack").disabled = k <= 1 && !S.tw;
  $("mNext").disabled = k >= n && !S.tw;
  $("probeX").hidden = !S.probe.on;
  $("dragHint").classList.toggle("off", !linesShown() || S.probe.on || !!(MQ && MQ.dragged));
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* the marker: drag along the lines (or ← → on the board). It snaps to a sensible unit for the view. */
function snapStep(){
  const sc = cur(), cam = DL ? DL.cam : sceneCam(sc);
  if(sc.type === "pct") return cam <= 3.5 ? .1 : cam <= 14 ? .5 : 1;
  const k = sc.scale || 1, raw = cam / 40;                                  /* about 40 steps across the view, in whole lots */
  return Math.max(k, Math.pow(10, Math.floor(Math.log10(raw / k))) * k);
}
const probeMax = () => cur().type === "pct" ? 100 : Math.max(12, Math.ceil(sceneCam(cur()) * 2.5));
function setProbe(h){
  const Pp = S.probe;
  if(!Pp.act){ Pp.lc = Math.log(sceneCam(cur())); Pp.vc = 0; Pp.act = true; }
  Pp.on = true; Pp.h = clamp(h, 0, probeMax()); Pp.last = Pp.h; wake();
}
function clearProbe(){ if(S.probe.on){ S.probe.on = false; wake(); } }
const bsvg = $("board");
function unitAt(ev){
  if(!DL) return 0;
  const b = bsvg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * DL.W;
  const p = Math.max(0, (x - DL.X0) / (DL.X1 - DL.X0) * DL.cam), st = snapStep();
  return Math.round(p / st) * st;
}
const DRAG_TXT = "Drag along the lines";
function lineMsg(){
  const n = $("dragHint"); n.textContent = "Wait for the new lines to be drawn"; n.classList.add("warn"); n.classList.remove("off");
  clearTimeout(lineMsg.t); lineMsg.t = setTimeout(() => { n.classList.remove("warn"); n.textContent = DRAG_TXT; panelHead(); }, 2200);
}
bsvg.addEventListener("pointerdown", ev => {
  if(!MQ) return;
  if(!linesShown()){ lineMsg(); return; }
  S.probe.drag = true; MQ.dragged = true;
  try { bsvg.setPointerCapture(ev.pointerId); } catch(e){}
  setProbe(unitAt(ev)); ev.preventDefault();
});
bsvg.addEventListener("pointermove", ev => { if(S.probe.drag){ const h = unitAt(ev); if(Math.abs(h - S.probe.h) > 1e-9) setProbe(h); } });
const endDrag = () => { S.probe.drag = false; };
bsvg.addEventListener("pointerup", endDrag); bsvg.addEventListener("pointercancel", endDrag);
bsvg.addEventListener("keydown", e => {
  if(!MQ || !linesShown()) return;
  if(e.key === "ArrowRight" || e.key === "ArrowLeft"){
    const st = snapStep(), d = e.key === "ArrowRight" ? st : -st, t = cur().target;
    const h0 = S.probe.on ? S.probe.h : Math.round((t ? t.p : 1) / 2 / st) * st || st;
    setProbe(Math.round((h0 + (S.probe.on ? d : 0)) / st) * st); MQ.dragged = true; e.preventDefault();
  } else if(e.key === "Escape"){ clearProbe(); }
});
$("probeX").addEventListener("click", clearProbe);

/* =====================================================================
   THE QUESTIONS
   The tool's own makers (makeCom, makePie, makeRoy) choose the numbers, so
   a question here is one the class could have met on the board. Each item
   adds the words, the answer, the known slips and the tokens to hide.
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const $p = v => qp("pay", fmt$(v)), pcp = R => qp("pct", pcS(R)), cp = (n, u) => qp("cnt", U(n, u));
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", extra:"", working:"", tokens:[], probeHide:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keepW = ws => ws.filter(w => w && w.on !== false && isFinite(w.v));
/* a slip that happens to equal the answer (a 10% rate, one rate double the other) is dropped */
const dropEq = (ans, o, tol) => { o = o || {}; if(o.wrongs) o.wrongs = o.wrongs.filter(w => Math.abs(w.v - ans) >= tol); return o; };
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, dropEq(ans, o, 1));
const fNum = (lab, ans, unit, o) => Object.assign({ lab, mode:"num", ans, pre:"", unit }, dropEq(ans, o, 1e-6));
const fracC = v => Math.abs(v - Math.round(v)) > 1e-6;   /* has a part of a cent */
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const res = v => `${fracC(v) ? "≈" : "="} ${r$(v)}`;      /* the end of a line of working, rounded when it has to be */
const mTok = v => [fmt$(v), r$(v)];
const MAKER = { com:makeCom, pie:makePie, roy:makeRoy };
const sigOf = q => [q.mode, q.kind, q.c && q.c.who, q.S, q.R, q.ret, q.r, q.N, q.price, q.r2, q.N2, q.H, q.X, q.R2].join("|");
/* the tool's maker, with the paper's own rules on top */
function gen(mode, kind, f, ok){
  S.set.friendly = f; S.set.mode = mode;
  let q;
  for(let t = 0; t < 400; t++){
    q = MAKER[mode](kind);
    if(ok && !ok(q)) continue;
    const k = sigOf(q);
    if(USED.has(k) && t < 300) continue;
    USED.add(k); return q;
  }
  return q;
}
const perOfW = c => c.per ? ` this ${c.per}` : "";
const onWord = c => c.on === "the sale price" ? "the price" : c.on;
const soldS = (q, v) => { const c = q.c, per = c.per ? `This ${c.per} ` : ""; return `${per}${q.name} ${c.act} ${$p(v == null ? q.S : v)}.`; };
const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;

/* ---- the words, the answer and the slips for each kind the tool asks ---- */
function itemFor(q, o){
  o = o || {};
  const c = q.c, n = q.name, k0 = c.b || 1;
  let text, ask, field, why, tokens, cat, ph = null, hideLast = false;
  if(q.mode === "com"){
    const head = `${n} ${c.who} and is paid a commission of ${pcp(q.R)} of ${c.on}.`;
    if(q.kind === "straight"){
      text = `${head} ${soldS(q)}`; ask = `How much commission does ${n} earn?${toCent(q.C)}`; cat = "cpr-commission";
      field = fMoney("Commission =", q.C, { wrongs:keepW([
        { v:q.S * q.R, msg:`That multiplies by ${dec(q.R)}. ${pcS(q.R)} means ${dec(q.R)} out of every 100: multiply by ${dec(q.R / 100)}.` },
        { v:q.C * 10, msg:`That is 10 times too much. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}, not ${dec(q.R / 10)}.` },
        { v:q.C / 10, on:q.C >= 1000, msg:`That is 10 times too little. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}.` },
        { v:q.S + q.C, msg:`That adds the commission to the sales. ${n} is paid the commission only.` } ]) });
      why = () => `${pcS(q.R)} of ${fmt$(q.S)}: ${eqS(`${dec(q.R / 100)} × ${n$(q.S)} ${res(q.C)}`)}.`;
      tokens = mTok(q.C);
    } else if(q.kind === "retainer"){
      text = `${n} ${c.who} and is paid a retainer of ${qp("ret", fmt$(q.ret))} a ${c.per} plus a commission of ${pcp(q.R)} of ${c.on}. ${soldS(q)}`;
      ask = `What is ${n}'s pay for the ${c.per}?${toCent(q.pay)}`; cat = "cpr-retainer";
      field = fMoney("Pay =", q.pay, { wrongs:keepW([
        { v:q.C, msg:`That is the commission only. The retainer of ${fmt$(q.ret)} is paid as well.` },
        { v:(q.S + q.ret) * q.R / 100, msg:`That takes ${pcS(q.R)} of the sales and the retainer together. The commission is on the sales only; the retainer is added on.` },
        { v:q.ret + q.S * q.R, msg:`That multiplies by ${dec(q.R)}. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}.` } ]) });
      why = () => `Commission: ${eqS(`${dec(q.R / 100)} × ${n$(q.S)} ${res(q.C)}`)}. Pay: ${eqS(`${fmt$(q.ret)} + ${r$(q.C)} ${res(q.pay)}`)}.`;
      tokens = mTok(q.pay);
    } else if(q.kind === "tiered"){
      text = `${n} ${c.who}. The commission is ${pcp(q.R)} of the first ${$p(q.X)} of ${onWord(c)} and ${pcp(q.R2)} of the rest. ${soldS(q)}`;
      ask = `How much commission does ${n} earn?${toCent(q.C)}`; cat = "cpr-tiered";
      field = fMoney("Commission =", q.C, { wrongs:keepW([
        { v:q.S * q.R2 / 100, msg:`That uses ${pcS(q.R2)} on all of it. ${pcS(q.R2)} is only for the sales after the first ${fmt$(q.X)}.` },
        { v:q.S * q.R / 100, msg:`That uses ${pcS(q.R)} on all of it. ${pcS(q.R)} is only for the first ${fmt$(q.X)}.` },
        { v:q.C1 + q.S * q.R2 / 100, msg:`The second rate is on the rest of the sales, ${fmt$(q.S)} − ${fmt$(q.X)} = ${fmt$(q.rest)}, not on all ${fmt$(q.S)}.` },
        { v:q.C1, msg:`That is the commission on the first ${fmt$(q.X)} only. The rest earns ${pcS(q.R2)} as well.` },
        { v:q.C2, msg:`That is the commission on the rest only. The first ${fmt$(q.X)} earns ${pcS(q.R)} as well.` } ]) });
      why = () => `First ${fmt$(q.X)}: ${eqS(`${dec(q.R / 100)} × ${n$(q.X)} ${res(q.C1)}`)}. The rest: ${eqS(`${fmt$(q.S)} − ${fmt$(q.X)} = ${fmt$(q.rest)}`)}, and ${eqS(`${dec(q.R2 / 100)} × ${n$(q.rest)} ${res(q.C2)}`)}. Together: ${eqS(`${r$(q.C1)} + ${r$(q.C2)} ${res(q.C)}`)}.`;
      tokens = mTok(q.C);
    } else {      /* back: the sales for a commission wanted */
      text = `${head} ${n} wants to earn ${$p(q.C)} in commission${perOfW(c)}.`;
      ask = `What must ${c.onThe} be?`; cat = "cpr-back";
      field = fMoney(cap(c.onThe.replace(/^the /, "")) + " =", q.S, { wrongs:keepW([
        { v:q.C * q.R / 100, msg:`That is ${pcS(q.R)} of the commission. The commission is ${pcS(q.R)} of the sales: ${fmt$(q.C)} is the ${pcS(q.R)}, and the sales are the 100%.` },
        { v:q.C / q.R, msg:`That is 1% of the sales. The sales are 100%: multiply by 100.` },
        { v:q.C * q.R, msg:`That multiplies by ${dec(q.R)}. Here ${fmt$(q.C)} is ${pcS(q.R)} of the sales: divide by ${dec(q.R)} for 1%, then multiply by 100.` } ]) });
      why = () => `${pcS(q.R)} of the sales is ${fmt$(q.C)}. 1%: ${eqS(`${fmt$(q.C)} ÷ ${dec(q.R)} = ${fmt$(q.C / q.R)}`)}. 100%: ${eqS(`100 × ${fmt$(q.C / q.R)} = ${fmt$(q.S)}`)}.`;
      tokens = [fmt$(q.S)]; ph = { sc:0, rows:"t" };
    }
  } else if(q.mode === "pie"){
    const head = `${n} ${c.who} and is paid ${$p(q.r)} ${c.pay}.`;
    if(q.kind === "two"){
      const ua = c.a.u, ub = c.b2.u;
      text = `${n} ${c.who} and is paid ${$p(q.r)} for each ${ua.one} and ${$p(q.r2)} for each ${ub.one}. ${c.per} ${n} ${c.v} ${cp(q.N, ua)} and ${cp(q.N2, ub)}.`;
      ask = `How much does ${n} earn?`; cat = "cpr-two";
      field = fMoney("Pay =", q.pay, { wrongs:keepW([
        { v:q.payA, msg:`That is the pay for the ${ua.many} only. The ${ub.many} are paid as well.` },
        { v:q.payB, msg:`That is the pay for the ${ub.many} only. The ${ua.many} are paid as well.` },
        { v:(q.r + q.r2) * (q.N + q.N2), msg:`That pays every one at both rates. Each kind has its own rate: ${ua.many} at ${fmt$(q.r)}, ${ub.many} at ${fmt$(q.r2)}.` },
        { v:q.r * q.N2 + q.r2 * q.N, msg:`The rates are swapped: ${ua.many} earn ${fmt$(q.r)} each and ${ub.many} ${fmt$(q.r2)}.` } ]) });
      why = () => `${eqS(`${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(q.payA)}`)} and ${eqS(`${cnt(q.N2)} × ${fmt$(q.r2)} = ${fmt$(q.payB)}`)}. Together: ${eqS(`${fmt$(q.payA)} + ${fmt$(q.payB)} = ${fmt$(q.pay)}`)}.`;
      tokens = mTok(q.pay);
    } else if(q.kind === "hourly"){
      text = `${head} ${c.per} ${n} ${c.v} ${cp(q.N, c.u)} in ${qp("mon", U(q.H, HOUR))}.`;
      ask = `As an hourly rate, how much is that for ${qp("ask", "each hour")}?${toCent(q.rate)}`; cat = "cpr-hourly";
      field = fMoney("Hourly rate =", q.rate, { unit:"an hour", wrongs:keepW([
        { v:q.pay, msg:`That is the pay for all ${U(q.H, HOUR)}. Share it over the hours.` },
        { v:q.pay / q.N, msg:`That shares the pay over the ${c.u.many}, which gives ${fmt$(q.r)} again. Share it over the ${U(q.H, HOUR)}.` },
        { v:q.r * q.H, msg:`That multiplies the rate by the hours. Find the pay first: ${cnt(q.N)} × ${fmt$(q.r)}, then share it over the hours.` } ]) });
      why = () => `Pay: ${eqS(`${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(q.pay)}`)}. Over ${U(q.H, HOUR)}: ${eqS(`${fmt$(q.pay)} ÷ ${q.H} ${res(q.rate)}`)} an hour.`;
      tokens = mTok(q.rate); ph = { sc:1, rows:"t" };
    } else if(q.kind === "back"){
      const T = o.atLeast ? o.atLeast : q.T, need = o.atLeast ? Math.ceil(T / q.r - 1e-9) : q.N;
      text = head;
      ask = `How many ${qp("ask", c.u.many)} must ${n} ${c.v1} to earn ${o.atLeast ? "at least " : ""}${$p(T)}?`; cat = "cpr-back";
      field = fNum(cap(c.u.many) + " =", need, c.u.many, { wrongs:keepW([
        { v:T * q.r / 10000, msg:`That multiplies the pay by the rate. How many lots of ${fmt$(q.r)} make ${fmt$(T)}? Divide.` },
        { v:Math.floor(T / q.r + 1e-9), on:!!o.atLeast, msg:`${U(Math.floor(T / q.r + 1e-9), c.u)} earns ${fmt$(Math.floor(T / q.r + 1e-9) * q.r)}, which is not quite ${fmt$(T)}. A part of a ${c.u.one} earns nothing, so round up.` },
        { v:Math.round(T / q.r * 100) / 100, on:!!o.atLeast && !isInt(T / q.r * 100), msg:`The count has to be a whole number of ${c.u.many}: round up.` } ]) });
      why = () => o.atLeast
        ? `${eqS(`${fmt$(T)} ÷ ${fmt$(q.r)} = ${dec(T / q.r)}`)}. ${U(need - 1, c.u)} earns ${fmt$((need - 1) * q.r)}, not enough, so ${n} must ${c.v1} ${U(need, c.u)} (${fmt$(need * q.r)}).`
        : `How many lots of ${fmt$(q.r)} make ${fmt$(T)}? ${eqS(`${fmt$(T)} ÷ ${fmt$(q.r)} = ${cnt(q.N)}`)} ${c.u.many}.`;
      tokens = [U(need, c.u), cnt(need), `×${cnt(need)}`].concat(o.atLeast ? [cnt(q.N), U(q.N, c.u), `×${cnt(q.N)}`] : []);
      ph = { sc:0, rows:"h" }; hideLast = true;
    } else {      /* items, batch */
      const N = q.N * k0;
      text = `${head} ${c.per} ${n} ${c.v} ${cp(N, c.u)}.`;
      ask = `How much does ${n} earn?`; cat = "cpr-piece";
      field = fMoney("Pay =", q.pay, { wrongs:keepW([
        { v:q.r * N, on:k0 > 1, msg:`That pays ${fmt$(q.r)} for every ${c.u.one}. The rate is ${c.pay.replace(/ delivered| packed| laid| typed/, "")}: ${U(N, c.u)} is ${cnt(q.N)} lots of ${cnt(k0)}.` },
        { v:q.r * N / 1000, on:k0 === 100, msg:`That divides by 1,000. The rate is for every 100: ${U(N, c.u)} is ${cnt(q.N)} lots of 100.` },
        { v:q.r + N * 100, msg:`That adds. Each ${k0 > 1 ? "lot" : c.u.one} earns ${fmt$(q.r)}: multiply.` } ]) });
      why = () => k0 > 1 ? `${U(N, c.u)} is ${cnt(q.N)} lots of ${cnt(k0)}: ${eqS(`${cnt(q.N)} × ${fmt$(q.r)} ${res(q.pay)}`)}.` : `${eqS(`${cnt(q.N)} × ${fmt$(q.r)} ${res(q.pay)}`)}.`;
      tokens = mTok(q.pay);
    }
  } else {      /* royalties */
    const tail = `How much does ${n} earn in royalties?`;
    if(q.kind === "copy"){
      text = `${n} ${c.who} and is paid a royalty of ${pcp(q.R)} of the price of each ${c.item} sold. The ${c.item} sells for ${$p(q.price)} and ${cp(q.N, c.u)} are sold.`;
      ask = tail + toCent(q.pay); cat = "cpr-royalty";
      field = fMoney("Royalties =", q.pay, { wrongs:keepW([
        { v:q.r1, msg:`That is the royalty on one ${c.item}. Every ${c.u.one} sold earns it: multiply by ${cnt(q.N)}.` },
        { v:q.price * q.N, msg:`That is the total sales. The royalty is ${pcS(q.R)} of it.` },
        { v:q.price * q.R * q.N, msg:`That multiplies by ${dec(q.R)}. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}.` } ]) });
      why = () => `Each ${c.item}: ${eqS(`${dec(q.R / 100)} × ${n$(q.price)} = ${fmt$(q.r1)}`)}. All of them: ${eqS(`${cnt(q.N)} × ${fmt$(q.r1)} ${res(q.pay)}`)}.`;
      tokens = mTok(q.pay);
    } else if(q.kind === "sales"){
      text = `${n} ${c.who} and is paid a royalty of ${pcp(q.R)} of sales. This year the sales are ${$p(q.S)}.`;
      ask = tail + toCent(q.C); cat = "cpr-royalty";
      field = fMoney("Royalties =", q.C, { wrongs:keepW([
        { v:q.S * q.R, msg:`That multiplies by ${dec(q.R)}. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}.` },
        { v:q.C * 10, msg:`That is 10 times too much. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}, not ${dec(q.R / 10)}.` } ]) });
      why = () => `${pcS(q.R)} of ${fmt$(q.S)}: ${eqS(`${dec(q.R / 100)} × ${n$(q.S)} ${res(q.C)}`)}.`;
      tokens = mTok(q.C);
    } else if(q.kind === "back"){
      text = `${n} ${c.who} and is paid a royalty of ${$p(q.r)} ${c.pay}.`;
      ask = `How many ${qp("ask", c.u.many)} would earn ${n} ${$p(q.T)}?`; cat = "cpr-back";
      field = fNum(cap(c.u.many) + " =", q.N, c.u.many, { wrongs:keepW([
        { v:q.T * q.r / 10000, msg:`That multiplies the royalties by the rate. How many lots of ${fmt$(q.r)} make ${fmt$(q.T)}? Divide.` } ]) });
      why = () => `How many lots of ${fmt$(q.r)} make ${fmt$(q.T)}? ${eqS(`${fmt$(q.T)} ÷ ${fmt$(q.r)} = ${cnt(q.N)}`)} ${c.u.many}.`;
      tokens = [U(q.N, c.u), cnt(q.N), `×${cnt(q.N)}`]; ph = { sc:0, rows:"h" }; hideLast = true;
    } else {      /* flat: an amount each time */
      const N = q.N * k0;
      text = `${n} ${c.who} and is paid a royalty of ${$p(q.r)} ${c.pay}. This year there are ${cp(N, c.u)}.`;
      ask = tail; cat = "cpr-royalty";
      field = fMoney("Royalties =", q.pay, { wrongs:keepW([
        { v:q.r * N, on:k0 > 1, msg:`That pays ${fmt$(q.r)} for every ${c.u.one}. The rate is for every ${cnt(k0)}: ${U(N, c.u)} is ${cnt(q.N)} lots of ${cnt(k0)}.` } ]) });
      why = () => k0 > 1 ? `${U(N, c.u)} is ${cnt(q.N)} lots of ${cnt(k0)}: ${eqS(`${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(q.pay)}`)}.` : `${eqS(`${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(q.pay)}`)}.`;
      tokens = mTok(q.pay);
    }
  }
  return item({ mq:q, q:o.text || text, ask:o.ask || ask, probeHide:ph, extra:o.extra || "",
    steps:[ step("num", { cat:o.cat || cat, fields:[ o.field || field ], why:o.why || why }) ], tokens:(o.tokens || tokens) });
}
function qF(mode, kind, f, ok, o){ const q = gen(mode, kind, f, ok); const it = itemFor(q, o); if(q.kind === "back") it.mq.hideLast = true; return it; }

/* ---- what the tool does not ask ---- */
const ROY_B = ROY_F.filter(c => !c.b).map(c => Object.assign({ v1:"have" }, c));
/* royalties back: how many plays, shows or downloads for an amount */
function qRoyBack(){
  let q;
  for(let t = 0; t < 300; t++){
    const c = pick(ROY_B), w = who();
    q = prep({ mode:"roy", kind:"back", ...w, c, r:stepped(c.r), N:count(c.N, true) });
    if(!USED.has(sigOf(q))) break;
  }
  USED.add(sigOf(q)); q.hideLast = true;
  return itemFor(q);
}
/* a target pay with a retainer: the retainer comes off first, then it is the commission-back model */
function qRetBack(){
  let base;
  for(let t = 0; t < 400; t++){ base = gen("com", "retainer", t < 200, q => cents(q.C) && whole$(q.S)); if(cents(base.C)) break; }
  const c = base.c, q = prep({ mode:"com", kind:"back", name:base.name, c, S:base.S, R:base.R });
  const T = base.pay, ret = base.ret;
  q.hideLast = false;
  q.patch = () => {
    ST[1].t = `The commission must be ${fmt$(q.C)}`;
    ST[1].tip = `The retainer is paid whatever is sold, so take it off first: ${fmt$(T)} − ${fmt$(ret)} = ${fmt$(q.C)} must come from commission. That is ${pcS(q.R)} of the sales, so ${pcS(q.R)} pairs with ${fmt$(q.C)}.`;
    const ck = ST.find(s => s.ph === "check"); if(ck) ck.tip = `Put the answer back in: ${fmt$(ret)} + ${pcS(q.R)} of ${fmt$(q.S)} = ${fmt$(ret)} + ${fmt$(q.C)} = ${fmt$(T)}.`;
  };
  return item({ mq:q, probeHide:{ sc:0, rows:"t" },
    q:`${q.name} ${c.who} and is paid a retainer of ${qp("ret", fmt$(ret))} a ${c.per} plus a commission of ${pcp(q.R)} of ${c.on}.`,
    ask:`What must ${c.onThe} be for ${q.name}'s pay${perOfW(c)} to be ${$p(T)}?`,
    steps:[ step("num", { cat:"cpr-back", fields:[ fMoney(cap(c.onThe.replace(/^the /, "")) + " =", q.S, { wrongs:keepW([
        { v:T * 100 / q.R, msg:`That treats all ${fmt$(T)} as commission. The retainer is part of the pay: take it off first.` },
        { v:(T + ret) * 100 / q.R, msg:`That adds the retainer. Take it off: ${fmt$(T)} − ${fmt$(ret)} is the commission.` } ]) }) ],
      why:() => `Commission needed: ${eqS(`${fmt$(T)} − ${fmt$(ret)} = ${fmt$(q.C)}`)}. That is ${pcS(q.R)} of the sales: 1% is ${eqS(`${fmt$(q.C)} ÷ ${dec(q.R)} = ${fmt$(q.C / q.R)}`)}, and 100% is ${eqS(`100 × ${fmt$(q.C / q.R)} = ${fmt$(q.S)}`)}.` }) ],
    tokens:[fmt$(q.S)] });
}
/* break-even: a higher rate alone against a retainer and a lower rate */
function qBreakEven(){
  const c = pick(COM.filter(c => c.ret)), w = who();
  let ret, d, Sb, R2, R1;
  for(let t = 0; t < 400; t++){
    ret = 100 * stepped(c.ret); d = pick([1, 2, 2.5, 4, 5]); R2 = pick(c.R); R1 = R2 + d;
    Sb = ret * 100 / d;
    if(whole$(Sb) && Sb / 100 >= c.lo * 500 && Sb / 100 <= c.hi * 2000 && !USED.has("be" + ret + "|" + d)) break;
  }
  USED.add("be" + ret + "|" + d);
  const q = prep({ mode:"com", kind:"back", ...w, c, S:Sb, R:d });
  q.patch = () => {
    ST[1].t = `${pcS(d)} of the sales is ${fmt$(ret)}`;
    ST[1].tip = `Offer A pays ${pcS(R1)} of the sales and Offer B ${pcS(R2)}, so A earns ${pcS(d)} more of every dollar sold. They pay the same when that extra ${pcS(d)} makes up B's retainer: ${pcS(d)} of the sales pairs with ${fmt$(ret)}.`;
    const last = ST.length - 1 - (ST[ST.length - 1].ph === "check" ? 1 : 0);
    ST[last].tip = `The sales are 100 lots of 1%. Multiply both lines by 100: at ${fmt$(q.S)} of sales the two offers pay the same.`;
    const ck = ST.find(s => s.ph === "check");
    if(ck){ ck.t = "Check it"; ck.tip = `Offer A: ${pcS(R1)} of ${fmt$(q.S)} = ${fmt$(q.S * R1 / 100)}. Offer B: ${fmt$(ret)} + ${pcS(R2)} of ${fmt$(q.S)} = ${fmt$(ret + q.S * R2 / 100)}. The same.`; }
  };
  return item({ mq:q, probeHide:{ sc:0, rows:"t" },
    q:`${w.name} ${c.who} and is offered two ways to be paid.`,
    extra:`<div class="offers"><div class="offer"><b>Offer A</b>${pcp(R1)} of ${c.on}</div><div class="offer"><b>Offer B</b>${qp("ret", fmt$(ret))} a ${c.per} plus ${pcp(R2)} of ${c.on}</div></div>`,
    ask:`For what ${c.per === "week" ? "weekly" : "monthly"} ${c.on} do the two offers ${qp("ask", "pay the same")}?`,
    steps:[ step("num", { cat:"cpr-compare", fields:[ fMoney(cap(c.on) + " =", q.S, { wrongs:keepW([
        { v:ret * 100 / R1, msg:`That is where ${pcS(R1)} of the sales would equal the retainer alone. Offer B also earns ${pcS(R2)}: compare the difference, ${pcS(d)}.` },
        { v:ret * 100 / R2, msg:`That is where ${pcS(R2)} of the sales equals the retainer. The offers differ by ${pcS(R1)} − ${pcS(R2)} = ${pcS(d)} of the sales.` },
        { v:ret * d / 100, msg:`That is ${pcS(d)} of the retainer. The retainer is ${pcS(d)} of the sales: divide by ${dec(d)}, then multiply by 100.` } ]) }) ],
      why:() => `Offer A earns ${eqS(`${pcS(R1)} − ${pcS(R2)} = ${pcS(d)}`)} more of the sales. That extra must equal the ${fmt$(ret)} retainer: 1% is ${eqS(`${fmt$(ret)} ÷ ${dec(d)} = ${fmt$(ret / d)}`)}, so the sales are ${eqS(`100 × ${fmt$(ret / d)} = ${fmt$(q.S)}`)}.` }) ],
    tokens:[fmt$(q.S)] });
}
const sayBy = d => Math.abs(d) < .5 ? "They pay the same" : `Offer ${d > 0 ? "A" : "B"}, by ${r$(Math.abs(d))}`;
function mcOpts(right, wrongs){
  const opts = [{ h:right, ok:true }];
  for(const h of wrongs) if(opts.length < 4 && !opts.some(o => o.h === h)) opts.push({ h, ok:false });
  return shuffle(opts);
}
/* two commission offers at a given level of sales */
function qCompareCom(){
  let base, R1, IA, diff;
  for(let t = 0; t < 400; t++){
    base = gen("com", "retainer", true, q => whole$(q.C));
    R1 = base.R + pick([1, 2, 3, 4, 5]); IA = base.S * R1 / 100; diff = IA - base.pay;
    if(Math.abs(diff) >= 2000 && whole$(IA)) break;
  }
  const q = base, c = q.c;
  return item({ mq:q,
    q:`${q.name} ${c.who} and is offered two ways to be paid. ${soldS(q)}`,
    extra:`<div class="offers"><div class="offer"><b>Offer A</b>${pcp(R1)} of ${c.on}</div><div class="offer"><b>Offer B</b>${qp("ret", fmt$(q.ret))} a ${c.per} plus ${pcp(q.R)} of ${c.on}</div></div>`,
    ask:`Which offer pays more${perOfW(c)}, and by how much?`,
    steps:[ step("mc", { cat:"cpr-compare", opts:mcOpts(sayBy(diff), [sayBy(-diff), sayBy(IA - q.C), "They pay the same", sayBy(diff * 2), sayBy(-(IA - q.C))]),
      why:() => `Offer A: ${eqS(`${dec(R1 / 100)} × ${n$(q.S)} = ${fmt$(IA)}`)}. Offer B: ${eqS(`${fmt$(q.ret)} + ${dec(q.R / 100)} × ${n$(q.S)} = ${fmt$(q.pay)}`)}. ${sayBy(diff)}.` }) ],
    tokens:[fmt$(q.pay), r$(Math.abs(diff)), fmt$(IA)] });
}
/* piecework or a wage */
const PIE_PACE = [
  { c:0, pace:[1, 2], wage:[3200, 4200] }, { c:1, pace:[6, 12], wage:[2800, 3800] }, { c:2, pace:[4, 7], wage:[2600, 3400] },
  { c:3, pace:[8, 12], wage:[3800, 5000] }, { c:5, pace:[2, 4], wage:[3000, 4200] }, { c:6, pace:[5, 9], wage:[2800, 3800] }
];
function qComparePie(){
  let q, w, H, pace, PA, PB, diff;
  for(let t = 0; t < 400; t++){
    const P = pick(PIE_PACE), c = PIE[P.c];
    pace = rnd(P.pace[0], P.pace[1]); H = pick([7, 7.5, 8]); w = 50 * rnd(P.wage[0] / 50, P.wage[1] / 50);
    const N = pace * H; if(!isInt(N)) continue;
    q = prep({ mode:"pie", kind:"items", ...who(), c, r:stepped(c.r), N });
    PA = q.pay; PB = w * H; diff = PA - PB;
    if(Math.abs(diff) >= 500 && Math.abs(diff) <= 9000 && !USED.has(sigOf(q))) break;
  }
  USED.add(sigOf(q));
  const c = q.c, say = d => Math.abs(d) < .5 ? "They pay the same" : `${d > 0 ? "Piecework" : "The wage"}, by ${r$(Math.abs(d))}`;
  return item({ mq:q,
    q:`${q.name} ${c.who} and is paid ${$p(q.r)} ${c.pay}, at about ${cp(pace, c.u)} an hour. Another job pays a wage of ${$p(w)} an hour.`,
    ask:`Over a ${qp("mon", fn(H) + "-hour")} day, which pays more, and by how much?`,
    steps:[ step("mc", { cat:"cpr-compare", opts:mcOpts(say(diff), [say(-diff), say(q.r * pace - w), say(q.r * H - PB), "They pay the same"]),
      why:() => `In ${U(H, HOUR)} ${q.name} ${c.v} ${eqS(`${pace} × ${fn(H)} = ${cnt(q.N)}`)} ${c.u.many}: ${eqS(`${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(PA)}`)}. The wage: ${eqS(`${fn(H)} × ${fmt$(w)} = ${fmt$(PB)}`)}. ${say(diff)}.` }) ],
    tokens:[fmt$(PA), r$(Math.abs(diff))] });
}

/* ---- spot the mistake ---- */
function qMistake(kind){
  let q, text, working, opts;
  if(kind === "decimal"){
    q = gen("com", "straight", true, q => isInt(q.R) && q.R <= 9);
    const wrong = q.S * q.R / 10;
    text = `${q.name} ${q.c.who} and is paid ${pcS(q.R)} commission. ${soldS(q).replace(/<[^>]+>/g, "")} ${q.name} worked out the commission like this:`;
    working = `${pcS(q.R)} = ${dec(q.R / 10)}<br>${dec(q.R / 10)} × ${n$(q.S)} = ${fmt$(wrong)}`;
    opts = [ { h:`${pcS(q.R)} is ${dec(q.R / 100)}, not ${dec(q.R / 10)}, so the commission is ${fmt$(q.C)}.`, ok:true },
             { h:`The sales should be divided by ${q.R}: ${fmt$(q.S / q.R)}.` },
             { h:`The commission should be added to the sales: ${fmt$(q.S + wrong)}.` },
             { h:`Nothing: the commission is ${fmt$(wrong)}.` } ];
  } else if(kind === "retainer"){
    q = gen("com", "retainer", true);
    text = `${q.name} ${q.c.who} and is paid ${fmt$(q.ret)} a ${q.c.per} plus ${pcS(q.R)} of ${q.c.on}. ${soldS(q).replace(/<[^>]+>/g, "")} ${q.name} wrote:`;
    working = `${dec(q.R / 100)} × ${n$(q.S)} = ${fmt$(q.C)}<br>Pay = ${fmt$(q.C)}`;
    opts = [ { h:`That is only the commission. The retainer is paid too: ${fmt$(q.pay)}.`, ok:true },
             { h:`The commission is on the sales and the retainer: ${fmt$((q.S + q.ret) * q.R / 100)}.` },
             { h:`The retainer comes off the commission: ${fmt$(q.C - q.ret)}.` },
             { h:`Nothing: the pay for the ${q.c.per} is ${fmt$(q.C)}.` } ];
  } else if(kind === "lot"){
    q = gen("pie", "batch", true, q => q.c.b === 100 && isInt(q.N));
    const N = q.N * 100, wrong = N * q.r;
    text = `${q.name} ${q.c.who} and is paid ${fmt$(q.r)} ${q.c.pay}. ${q.c.per} ${q.name} ${q.c.v} ${U(N, q.c.u)}, and worked out the pay like this:`;
    working = `${cnt(N)} × ${fmt$(q.r)} = ${fmt$(wrong)}`;
    opts = [ { h:`The rate is for every 100, and ${cnt(N)} is ${cnt(q.N)} lots of 100: ${fmt$(q.pay)}.`, ok:true },
             { h:`The rate should be shared over the ${cnt(N)}: ${fmt$(q.r / N)}.` },
             { h:`It should be divided by 1,000: ${fmt$(wrong / 1000)}.` },
             { h:`Nothing: the pay is ${fmt$(wrong)}.` } ];
  } else if(kind === "tiered" || kind === "tiered2"){
    q = gen("com", "tiered", true);
    const wrong = kind === "tiered" ? q.S * q.R2 / 100 : q.C1 + q.S * q.R2 / 100;
    text = `${q.name} ${q.c.who}. The commission is ${pcS(q.R)} of the first ${fmt$(q.X)} and ${pcS(q.R2)} of the rest. ${soldS(q).replace(/<[^>]+>/g, "")} ${q.name} worked it out like this:`;
    working = kind === "tiered" ? `${dec(q.R2 / 100)} × ${n$(q.S)} = ${fmt$(wrong)}`
      : `${dec(q.R / 100)} × ${n$(q.X)} = ${fmt$(q.C1)}<br>${dec(q.R2 / 100)} × ${n$(q.S)} = ${fmt$(q.S * q.R2 / 100)}<br>${fmt$(q.C1)} + ${fmt$(q.S * q.R2 / 100)} = ${fmt$(wrong)}`;
    opts = kind === "tiered"
      ? [ { h:`Only the sales after the first ${fmt$(q.X)} earn ${pcS(q.R2)}. Split the sales: ${fmt$(q.C)}.`, ok:true },
          { h:`It should use ${pcS(q.R)} on all of it: ${fmt$(q.S * q.R / 100)}.` },
          { h:`The two rates should be added: ${pcS(q.R + q.R2)} of ${fmt$(q.S)}.` },
          { h:`Nothing: the commission is ${fmt$(wrong)}.` } ]
      : [ { h:`The ${pcS(q.R2)} is on the rest, ${fmt$(q.rest)}, not on all ${fmt$(q.S)}: ${fmt$(q.C)}.`, ok:true },
          { h:`The first part should use ${pcS(q.R2)} as well: ${fmt$(q.S * q.R2 / 100 + q.X * q.R2 / 100)}.` },
          { h:`The two parts should be taken away, not added: ${fmt$(Math.abs(q.S * q.R2 / 100 - q.C1))}.` },
          { h:`Nothing: the commission is ${fmt$(wrong)}.` } ];
  } else if(kind === "hourly"){
    q = gen("pie", "hourly", true);
    text = `${q.name} ${q.c.who} and is paid ${fmt$(q.r)} ${q.c.pay}. ${q.c.per} ${q.name} ${q.c.v} ${U(q.N, q.c.u)} in ${U(q.H, HOUR)}. To find the hourly rate, ${q.name} wrote:`;
    working = `${cnt(q.N)} × ${fmt$(q.r)} = ${fmt$(q.pay)}<br>${fmt$(q.pay)} ÷ ${cnt(q.N)} = ${fmt$(q.r)} an hour`;
    opts = [ { h:`An hourly rate shares the pay over the ${U(q.H, HOUR)}, not the ${q.c.u.many}: ${r$(q.rate)}.`, ok:true },
             { h:`The pay should be multiplied by ${q.H}: ${fmt$(q.pay * q.H)} an hour.` },
             { h:`The rate per ${q.c.u.one} should be divided by ${q.H}: ${r$(q.r / q.H)} an hour.` },
             { h:`Nothing: the hourly rate is ${fmt$(q.r)}.` } ];
  } else if(kind === "copy"){
    q = gen("roy", "copy", true);
    text = `${q.name} ${q.c.who} and is paid ${pcS(q.R)} of the price of each ${q.c.item} sold. It sells for ${fmt$(q.price)} and ${U(q.N, q.c.u)} are sold. ${q.name} wrote:`;
    working = `${dec(q.R / 100)} × ${n$(q.price)} = ${fmt$(q.r1)}<br>Royalties = ${fmt$(q.r1)}`;
    opts = [ { h:`That is the royalty on one ${q.c.item}. All ${cnt(q.N)} earn it: ${fmt$(q.pay)}.`, ok:true },
             { h:`It should be ${pcS(q.R)} of ${fmt$(q.price)} plus the price: ${fmt$(q.price + q.r1)}.` },
             { h:`The ${pcS(q.R)} should be ${dec(q.R / 10)}: ${fmt$(q.r1 * 10)}.` },
             { h:`Nothing: the royalties are ${fmt$(q.r1)}.` } ];
  } else if(kind === "back"){
    q = gen("com", "back", true, q => isInt(q.R) && q.R >= 2);
    const wrong = q.C * q.R / 100;
    text = `${q.name} ${q.c.who} and is paid ${pcS(q.R)} of ${q.c.on}. ${q.name} wants ${fmt$(q.C)} in commission${perOfW(q.c)}, and worked out the sales needed like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.C)} = ${fmt$(wrong)}<br>Sales = ${fmt$(wrong)}`;
    opts = [ { h:`${fmt$(q.C)} is ${pcS(q.R)} of the sales, so the sales are ${fmt$(q.C)} ÷ ${dec(q.R)} × 100 = ${fmt$(q.S)}.`, ok:true },
             { h:`The commission should be multiplied by ${q.R}: ${fmt$(q.C * q.R)}.` },
             { h:`It should be ${pcS(q.R)} of ${fmt$(q.C)} added on: ${fmt$(q.C + wrong)}.` },
             { h:`Nothing: the sales must be ${fmt$(wrong)}.` } ];
  } else {      /* atLeast: a part of an item earns nothing */
    let T;
    for(let t = 0; t < 400; t++){ q = gen("pie", "back", true); T = 1000 * Math.floor(q.T / 1000) + pick([500, 0]); if(T > q.r && !isInt(T / q.r)) break; }
    const x = T / q.r, lo = Math.floor(x), hi = Math.ceil(x);
    q = prep({ mode:"pie", kind:"back", name:q.name, c:q.c, r:q.r, N:x });
    text = `${q.name} ${q.c.who} and is paid ${fmt$(q.r)} ${q.c.pay}. To earn at least ${fmt$(T)}, ${q.name} worked out:`;
    working = `${fmt$(T)} ÷ ${fmt$(q.r)} = ${dec(+x.toFixed(4))}<br>So ${U(lo, q.c.u)}`;
    opts = [ { h:`${U(lo, q.c.u)} earns only ${fmt$(lo * q.r)}. Round up: ${U(hi, q.c.u)}.`, ok:true },
             { h:`It should be ${fmt$(T)} × ${fmt$(q.r)}: ${cnt(T * q.r / 10000)} ${q.c.u.many}.` },
             { h:`Round to the nearest ${q.c.u.one}: ${U(Math.round(x), q.c.u)}.` },
             { h:`Nothing: ${U(lo, q.c.u)} is enough.` } ];
    q.hideLast = true;
    const right = opts[0].h;
    return item({ mq:q, q:text, working, ask:`What went wrong?`, probeHide:{ sc:0, rows:"h" },
      steps:[ step("mc", { cat:"cpr-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ],
      tokens:[U(hi, q.c.u), cnt(hi), fmt$(hi * q.r)] });
  }
  const right = opts[0].h;
  return item({ mq:q, q:text, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"cpr-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ],
    tokens:mTok(q.ans) });
}
/* a count back where the pay does not divide exactly: at least, so round up */
function qAtLeast(){
  let base, T;
  for(let t = 0; t < 400; t++){ base = gen("pie", "back", t < 250); T = 1000 * Math.floor(base.T / 1000) + pick([500, 0]); if(T > base.r * 6 && !isInt(T / base.r)) break; }
  const q = prep({ mode:"pie", kind:"back", name:base.name, c:base.c, r:base.r, N:T / base.r });
  q.hideLast = true;
  q.patch = () => {
    const mv = ST.find(s => s.ph === "move");
    if(mv) mv.tip = `How many lots of ${fmt$(q.r)} make ${fmt$(T)}? ${num(T)} ÷ ${num(q.r)} = ${cnt(q.N)}. A part of a ${q.c.u.one} earns nothing, so ${q.name} must ${q.c.v1} ${U(Math.ceil(q.N), q.c.u)}.`;
    const ck = ST.find(s => s.ph === "check");
    if(ck){ ck.m = `<span class="cA">${cnt(Math.ceil(q.N))}</span> × ${P$(q.r)} = ${P$(Math.ceil(q.N) * q.r)}`; ck.tip = `${U(Math.ceil(q.N), q.c.u)} earns ${fmt$(Math.ceil(q.N) * q.r)}: at least ${fmt$(T)}. One fewer earns ${fmt$((Math.ceil(q.N) - 1) * q.r)}, not enough.`; }
  };
  return itemFor(q, { atLeast:T });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Commission as a percentage of sales, a rate for each item made, and royalties. One rate times one amount, friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"A retainer plus commission, two piece rates, a sliding scale, a rate for every 100, royalties on each copy, and a first look at working back to the sales." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Any numbers: piecework as an hourly rate, how many items for a pay, working back to the sales, and comparing two offers." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Break-even sales, a target pay with a retainer, how many to earn at least an amount, piecework against a wage, and mistakes to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const halfR = q => isInt(q.R * 2);
/* a question whose answer also appears in its own words is made again (the model would hide a number the question gives) */
const plainQ = it => strip0(it.q + " " + it.ask + " " + it.extra + " " + it.working);
const strip0 = h => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
function safe(f){ let it; for(let t = 0; t < 25; t++){ it = f(); if(!(it.rx || []).some(r => { r.lastIndex = 0; return r.test(plainQ(it)); })) return it; } return it; }
function buildPaper(level){ USED = new Set(); RECENT.length = 0; return paperFor(level).map(safe); }
function paperFor(level){
  if(level === "sweet") return [
    () => qF("com", "straight", true, q => isInt(q.R)), () => qF("pie", "items", true), () => qF("roy", "flat", true, q => !q.c.b),
    () => qF("com", "straight", true, q => q.c === COM[0]), () => qF("pie", "batch", true, q => isInt(q.N)), () => qF("roy", "sales", true),
    () => qF("com", "straight", true, q => q.c !== COM[0]), () => qF("pie", "items", true), () => qF("roy", "copy", true), () => qF("com", "retainer", true) ];
  if(level === "mild") return [
    () => qF("com", "retainer", true), () => qF("pie", "two", true), () => qF("roy", "copy", true),
    () => qF("com", "straight", false, q => halfR(q) && !isInt(q.R) && whole$(q.S)), () => qF("pie", "batch", false), () => qF("com", "tiered", true),
    () => qF("roy", "flat", false), () => qF("com", "back", true), () => qF("roy", "sales", false, halfR), () => qMistake(pick(["decimal", "retainer", "lot"])) ];
  if(level === "medium") return [
    () => qF("com", "straight", false), () => qF("pie", "hourly", false), () => qF("com", "tiered", false),
    () => qF("roy", "copy", false), () => qF("pie", "back", true), () => qF("com", "retainer", false),
    () => qCompareCom(), () => qF("pie", "two", false), () => qF("com", "back", false, q => cents(q.C)), () => qMistake(pick(["tiered", "hourly", "copy"])) ];
  return [
    () => qBreakEven(), () => qRetBack(), () => qRoyBack(), () => qComparePie(), () => qF("com", "tiered", false, q => q.c === COM[0] || Math.random() < .5),
    () => qF("pie", "hourly", false), () => qF("roy", "copy", false), () => qAtLeast(), () => qF("com", "retainer", false), () => qMistake(pick(["back", "tiered2", "atLeast"])) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^\$\s*/, "").replace(/\s*(an|per|a|each)\s+(hour|hr|week|month)\.?$/, "").replace(/\s*(%|percent|dollars?)\.?$/, "").replace(/\s*[a-z]+\.?$/, "")
    .replace(/,/g, "").replace(/\s+/g, " ").trim();
  if(!s) return NaN;
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").trim();
  let m;
  if((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return +m[3] ? +m[1] + m[2] / m[3] : NaN;
  if((m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
  if(/^\d*\.?\d+$/.test(s)) return parseFloat(s);
  return NaN;
}
const dpOf = raw => { const m = String(raw).match(/\.(\d+)/); return m ? m[1].length : 0; };
const empty = s => String(s == null ? "" : s).trim() === "";
function moneyOK(c, ans){ return Math.abs(c - Math.round(ans)) < .5 + 1e-6 || (fracC(ans) && (Math.abs(c - Math.floor(ans)) < 1e-6 || Math.abs(c - Math.ceil(ans)) < 1e-6)); }
function markField(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 385.50." : "Type a number, like 45." };
  if(f.mode === "money"){
    const c = v * 100;
    if(dpOf(raw) > 2 && Math.abs(c - f.ans) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(moneyOK(c, f.ans)) return { ok:true };
    if(f.ans >= 1000 && Math.abs(v - Math.round(f.ans)) < .5) return { nudge:"That looks like the answer in cents. Give it in dollars, like 1254.50." };
    if(dpOf(raw) === 0 && Math.round(f.ans) % 100 !== 0 && Math.abs(c - f.ans) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).find(x => Math.abs(c - x.v) < 1);
    return { ok:false, why:w ? w.msg : null };
  }
  if(Math.abs(v - f.ans) < 1e-6) return { ok:true };
  const w = (f.wrongs || []).find(x => Math.abs(v - x.v) < 1e-6);
  return { ok:false, why:w ? w.msg : null };
}
function markStep(it, s){
  if(s.t === "num"){
    const res = s.fields.map((f, i) => markField(f, s.vals[i]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean), slip = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (slip ? `${slip} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the number lines if they help: Show me, or drag along them</span>`, "hint");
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
    const m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : s.vals[i];
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*=\s*$/, ""))}${f.mode === "money" ? " in dollars" : ""}"><span class="unit">${f.unit}</span></label>`;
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
  const s = it.steps[0];
  let h = `<div class="qBody">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.extra) h += it.extra;
  if(it.working) h += `<div class="working">${it.working}</div>`;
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
  it.mq.revealed = true;
  const keep = S.step;
  loadModel(it, true);
  S.step = ok ? clamp(keep, 1, lastStep()) : lastStep(); S.pr = 1;      /* a wrong first answer: the whole story */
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
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 220, 560));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
/* a long question (a mistake to spot, two offers) is set a little smaller, so the card never scrolls on a laptop */
function fitCard(){
  const c = $("qCard"); c.classList.remove("tight", "tighter", "top");
  if(window.innerWidth <= 980) return;
  const over = () => c.scrollHeight > c.clientHeight + 1;
  if(over()){ c.classList.add("tight"); if(over()){ c.classList.add("tighter"); if(over()) c.classList.add("top"); } }
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); fitCard(); drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.commissionQuiz.calc";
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
const CAT_NAMES = { "cpr-commission":"Commission", "cpr-retainer":"Retainer plus commission", "cpr-tiered":"A sliding scale",
  "cpr-piece":"Piecework", "cpr-two":"Two piece rates", "cpr-hourly":"Piecework as an hourly rate", "cpr-royalty":"Royalties",
  "cpr-back":"Working backwards", "cpr-compare":"Comparing offers", "cpr-mistake":"Spot the mistake" };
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
window.__CPRQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, snapStep, get ST(){ return ST; }, get SC(){ return SC; }, get DL(){ return DL; },
  cur, fmt$, r$, fn, pcS, cnt, U, prep, gen, itemFor, qF, qRoyBack, qRetBack, qBreakEven, qCompareCom, qComparePie, qMistake, qAtLeast, get MQ(){ return MQ; } };
})();
