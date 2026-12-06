/* =====================================================================
   SIMPLE INTEREST — STUDENT QUIZ (2026-12-06)        built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/simple-interest-quiz/quiz-src.js + the teaching tool's
   number-line engine (tools/tool-shell/src/simple-interest.html), joined by
   tools/simple-interest-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Earning Money quiz's pattern: the card on the left is ONE question
   and ONE answer space; the panel on the right is THE MODEL — the teaching
   tool's own number lines for that question (a percentage of the principal,
   then the interest over time), every step of the strategy (Show me ▸ / ◀),
   and a marker the student can DRAG along the lines. The model never shows
   the answer: wherever the answer would be drawn or written (a label, the
   step text, the record, the marker) it reads "?" until the question is
   settled. Where the answer is the rate, the time or the principal, the
   marker hides that quantity everywhere on its own line — in a proportional
   model, any other point would make the question a single division.

   The ladder (MA5-FIN-C-01, simple interest):
     Sweet   a percentage of the principal (one year's interest), interest
             over whole years, the total. Friendly numbers.
     Mild    half-percent rates, months and part years, monthly rates, the
             total, a first "find the time" and "find the rate", a mistake.
     Medium  any numbers: months, quarterly rates, repayments, the rate, the
             time and the principal, a mistake to spot.
     Spicy   working backwards from a total or from the repayments, doubling
             time, comparing two offers, and a mistake to spot.

   The CALCULATOR is a switch in the top bar (or C); "Put in answer" copies
   the result into the box. A task link with ?calc=0 takes it away.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge (not to the cent, a decimal
   for a percentage) is free; Next on an unanswered question counts it as
   wrong. A wrong answer that matches a known slip gets its own message.
   Nothing typed is ever saved — marks and counts only.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"simple-interest-student-quiz", title:"Simple Interest", mastery:"simple-interest" };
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
  step:1, pr:1, tw:null, q:null, lastName:"", hIdx:-1, sumIdx:-1, carry:null,
  probe:{ on:false, h:0, w:0, lc:null, vc:0, act:false, hover:null, drag:false, last:null },
  set:{ bench:true, strat:true, formula:true, friendly:true, total:false, mode:"int" }
};
let MQ = null;          /* the question whose model is on the board */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py)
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
  if(!h || it.settled || cur().type !== h.type) return s;
  return h.rows.includes(row) ? "?" : s;
}

/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step, drag
   ===================================================================== */
function buildModel(){
  const q = S.q;
  buildSteps();
  ST.forEach(s => { if(s.tip) s.tip = s.tip.replace(/\s*On the graph[\s\S]*$/, ""); });      /* the quiz has no graph panel */
  if(q.custom === "pctOnly"){
    /* one year's interest is the whole question: stop before the hand-over */
    ST.length = S.hIdx; SC[0].i1 = ST.length - 1; SC[1].i0 = SC[1].i1 = 0; S.hIdx = Infinity; S.sumIdx = -1;
  }
  if(q.find === "R" || q.find === "T"){
    /* the step that finds the answer writes it as a bare number: keep its words back until the question is settled */
    let last = -1; ST.forEach((s, i) => { if(s.ph === "move") last = i; });
    if(last > 0) ST[last].hideAll = true;
    if(q.find === "T") ST.forEach(s => { if(s.ph === "check") s.hideAll = true; });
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
  if(S.step === S.hIdx) dropProbe();                      /* the marker belongs to one relationship */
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
function linesShown(){ const sc = cur(); if(S.tw && S.step === S.hIdx) return false; return S.step > sc.i0 || (S.step === sc.i0 && S.pr >= .99); }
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
  if(sc.third && sc.third.ratio > 1) return cam * sc.third.ratio <= 80 ? 1 / sc.third.ratio : 1;
  return cam <= 4.5 && !sc.third ? .5 : 1;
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
    const h0 = S.probe.on ? S.probe.h : Math.round((t ? t.p : 1) / 2 / st) * st;
    setProbe(Math.round((h0 + (S.probe.on ? d : 0)) / st) * st); MQ.dragged = true; e.preventDefault();
  } else if(e.key === "Escape"){ clearProbe(); }
});
$("probeX").addEventListener("click", clearProbe);

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const lastNames = [];
function who(ctx){
  let n; do { n = pick(NAMES); } while(lastNames.includes(n));
  lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 6);
  return { name:n, ctx:ctx || (Math.random() < .5 ? "inv" : "loan") };
}
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", extra:"", working:"", tokens:[], probeHide:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keep = ws => ws.filter(w => w && w.on !== false && isFinite(w.v));
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, o || {});
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"% p.a." }, o || {});
const fNum = (lab, ans, unit, o) => Object.assign({ lab, mode:"num", ans, pre:"", unit }, o || {});
const fracC = v => Math.abs(v - Math.round(v)) > 1e-6;   /* has a part of a cent */
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const tokTime = (n, u) => { const f = fn(n), us = u + (n > 1 + 1e-9 ? "s" : ""); return [`${f} ${us}`, `${f}&nbsp;${us}`, `×${f}`]; };

const P_S = [500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000];
const R_S = [2, 3, 4, 5, 6, 8, 10], R_M = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 7, 9, 12];
const anyP = () => 50 * rnd(12, 480), anyR = () => rnd(15, 125) / 10, loanR = () => rnd(45, 139) / 10;
/* a question's numbers: friendly ones keep every step of the model in whole dollars */
function fwd(o){
  const w = o.who || who(o.ctx);
  let q = null;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.P ? (typeof o.P === "function" ? o.P() : pick(o.P)) : pick(P_F));
    const R = typeof o.R === "function" ? o.R() : pick(o.R), T = typeof o.T === "function" ? o.T() : pick(o.T);
    q = derive({ ...w, P, R, per:o.per || "year", T, tUnit:o.tUnit || "year", find:o.find || "I" });
    const k = `${P}|${R}|${q.per}|${T}|${q.tUnit}`;
    if(USED.has(k) && t < 400) continue;
    if(o.ok && !o.ok(q)) continue;
    if(Math.abs(q.I - Math.floor(q.I) - .5) < .01 && t < 590) continue;      /* exactly half a cent: the interest and the total could round different ways */
    if(o.friendly ? whole$(q.I1) && whole$(q.I) && pctPlan(R, true).every(mv => whole$(mv.to * P / 100)) : cents(q.I1)){ USED.add(k); return q; }
  }
  return q;
}
const invests = q => q.ctx === "inv" ? "invests" : "borrows";
const earn = q => q.ctx === "inv" ? "earn" : "pay";
const head = (q, noTime) => `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} at ${qp("pct", `${pcS(q.R)} ${PERW[q.per]}`)} simple interest${noTime ? "" : ` for ${qp("hrs", timeWords(q))}`}.`;
const rDec = q => dec(q.R / 100);
/* how the time becomes a number of rate periods */
const partOfYear = q => fr(q.N) ? (q.N > 1 ? `${fn(q.N)} years` : `${fn(q.N)} of a year`) : `${nText(q)} of a year`;
function convWhy(q){
  if(q.tUnit === q.per) return "";
  if(q.per === "year") return `${timeWords(q)} is ${partOfYear(q)}. `;
  return `The rate is ${PERW[q.per]}, and ${timeWords(q)} is ${fn(q.N)} ${q.per}s. `;
}
const whyI = q => `${pcS(q.R)} of ${fmt$(q.P)} is ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)} each ${q.per}. ${convWhy(q)}${eqS(`${nText(q)} × ${fmt$(q.I1)} ${fracC(q.I) ? "≈" : "="} ${fmt$(q.I)}`)}.`;
function benchWhy(q){
  const plan = pctPlan(q.R, true), u = q.P / 100;
  const path = plan.length > 1 ? plan.map(mv => `${pcS(mv.to)} is ${fmt$(mv.to * u)}`).join(", ") + ". " : "";
  return `${path}In one step: ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)}.`;
}
function slipTime(q){
  if(q.tUnit === q.per) return null;
  return q.per === "year"
    ? { v:q.I1 * q.T, msg:`That uses ${q.T} as a number of years. ${timeWords(q)} is ${partOfYear(q)}.` }
    : { v:q.I1 * q.T, msg:`That uses ${q.T} ${q.per}s. The rate is ${PERW[q.per]}, and ${timeWords(q)} is ${fn(q.N)} ${q.per}s.` };
}
const catOf = q => q.per !== "year" ? "si-period" : q.tUnit !== "year" || q.T % 1 ? "si-part" : "si-interest";

/* --- a percentage of the principal: one year's interest --- */
function qPct(rates){
  const q = fwd({ R:rates, T:[1], friendly:true, P:P_S }); q.custom = "pctOnly";
  return item({ mq:q, q:head(q, true),
    ask:`How much interest does ${q.name} ${earn(q)} in ${qp("hrs", "one year")}?`,
    steps:[ step("num", { cat:"si-percent", fields:[ fMoney("Interest =", q.I1, { wrongs:keep([
        { v:q.P + q.I1, msg:`That is the principal plus the interest. The question asks for the interest only.` } ]) }) ],
      why:() => `${pcS(q.R)} of ${fmt$(q.P)}: ${benchWhy(q)}` }) ],
    tokens:[fmt$(q.I1)] });
}
/* --- the interest: years, months and part years, monthly and quarterly rates --- */
function qInt(o){
  const q = fwd(o);
  return item({ mq:q, q:head(q),
    ask:`How much interest does ${q.name} ${earn(q)}?${toCent(q.I)}`,
    steps:[ step("num", { cat:catOf(q), fields:[ fMoney("Interest =", q.I, { wrongs:keep([
        { v:q.I1, on:q.N !== 1, msg:`That is the interest for 1 ${q.per}. The ${q.ctx === "inv" ? "investment" : "loan"} runs for ${timeWords(q)}.` },
        { v:q.A, msg:`That is the total. The question asks for the interest only: take away the ${fmt$(q.P)}.` },
        slipTime(q) ]) }) ],
      why:() => whyI(q) }) ],
    tokens:[fmt$(q.I)] });
}
/* --- the total: the principal plus its interest --- */
function qTotal(o){
  const q = fwd(Object.assign({ find:"A" }, o)), inv = q.ctx === "inv";
  return item({ mq:q, q:head(q),
    ask:(inv ? `What is the investment ${qp("tot", "worth at the end")}?` : `How much does ${q.name} ${qp("tot", "repay altogether")}?`) + toCent(q.A),
    steps:[ step("num", { cat:"si-total", fields:[ fMoney("Total =", q.A, { wrongs:keep([
        { v:q.I, msg:`That is the interest. The total is the ${fmt$(q.P)} plus the interest.` },
        { v:q.P + q.I1, on:q.N !== 1, msg:`That adds only 1 ${q.per}'s interest. There are ${fn(q.N)} ${q.per}s of interest to add.` },
        slipTime(q) && { v:q.P + slipTime(q).v, msg:slipTime(q).msg } ]) }) ],
      why:() => `${whyI(q)} Total: ${eqS(`${fmt$(q.P)} + ${fmt$(q.I)} = ${fmt$(q.A)}`)}.` }) ],
    tokens:[fmt$(q.A), fmt$(q.I)] });
}
/* --- repayments: the total shared over the months, fortnights or weeks --- */
const FREQ = { month:[12, "monthly"], fortnight:[26, "fortnightly"], week:[52, "weekly"] };
function qRepay(o){
  const f = o.freq || "month", [ppy, word] = FREQ[f];
  const cnt = q => Math.round(q.N * PPY.year / PPY[q.per] * ppy);          /* q.N periods → years → repayments */
  const q = fwd(Object.assign({ find:"A", ctx:"loan", ok:q => { const n = q.N / PPY[q.per] * ppy; return Math.abs(n - Math.round(n)) < 1e-9 && (!o.exact || cents(q.A / Math.round(n))); } }, o));
  const n = cnt(q), rep = q.A / n;
  return item({ mq:q, q:`${head(q)} The loan and its interest are repaid in ${qp("hrs", `${n} equal ${word} repayments`)}.`,
    ask:`How much is each repayment?${toCent(rep)}`,
    steps:[ step("num", { cat:"si-repay", fields:[ fMoney("Repayment =", rep, { wrongs:keep([
        { v:q.A, msg:`That is the total to repay. Share it over the ${n} repayments.` },
        { v:q.I / n, msg:`That shares out only the interest. The ${fmt$(q.P)} borrowed has to be repaid too.` },
        { v:q.P / n, msg:`That repays the ${fmt$(q.P)} with no interest. Add the interest first.` },
        { v:q.A / (q.N / PPY[q.per]), on:q.N / PPY[q.per] !== n, msg:`That is a repayment for each year. There are ${n} ${word} repayments.` } ]) }) ],
      why:() => `${whyI(q)} Total to repay: ${eqS(`${fmt$(q.P)} + ${fmt$(q.I)} = ${fmt$(q.A)}`)}. Each repayment: ${eqS(`${fmt$(q.A)} ÷ ${n} ${fracC(rep) ? "≈" : "="} ${fmt$(rep)}`)}.` }) ],
    tokens:[fmt$(q.A), fmt$(q.I), fmt$(rep)] });
}

/* --- working backwards: the rate --- */
function qRate(o){
  o = o || {};
  const w = who(o.ctx), inv = w.ctx === "inv";
  let q, n = 0, rep = 0;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly ? pick(P_F) : anyP()), R = o.friendly ? pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 2.5, 4.5, 7.5]) : anyR();
    const T = o.repay ? pick([1.5, 2, 2.5, 3, 4]) : o.friendly ? rnd(2, 8) : pick([2, 3, 4, 5, 6, 7, 8, 1.5, 2.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"R" });
    if(!(o.friendly ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(o.repay){ n = Math.round(T * 12); rep = q.A / n; if(!cents(rep)) continue; }
    if(USED.has("r" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("r" + P + "|" + R + "|" + T); break;
  }
  const pT = qp("hrs", timeWords(q));
  let text, pre = "";
  if(o.repay){
    text = `${q.name} borrows ${qp("pay", fmt$(q.P))} and repays it, with simple interest, in ${qp("hrs", `${n} monthly repayments`)} of ${qp("pay", fmt$(rep))}.`;
    pre = `Total repaid: ${eqS(`${n} × ${fmt$(rep)} = ${fmt$(q.A)}`)}, so the interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)} over ${timeWords(q)} (${n} months). `;
  } else if(o.total){
    text = inv ? `${q.name} invests ${qp("pay", fmt$(q.P))}. After ${pT} of simple interest it is worth ${qp("tot", fmt$(q.A))}.`
               : `${q.name} borrows ${qp("pay", fmt$(q.P))} and, after ${pT} of simple interest, repays ${qp("tot", fmt$(q.A))} altogether.`;
    pre = `The interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)}. `;
  } else text = `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} for ${pT} and ${earn(q)}s ${qp("pay", fmt$(q.I))} simple interest.`;
  const whole = q.I / q.P * 100;
  return item({ mq:q, q:text, probeHide:{ type:"pct", rows:"h" },
    ask:`What is the ${qp("pct", "interest rate")} per annum?`,
    steps:[ step("num", { cat:"si-rate", fields:[ fPct("Rate =", q.R, { wrongs:keep([
        { v:whole, on:q.N !== 1, msg:`That is the interest as a percentage of the principal for all ${fn(q.N)} years. Share it over the years for the rate per year.` } ]) }) ],
      why:() => `${pre}One year's interest: ${eqS(`${fmt$(q.I)} ÷ ${fn(q.N)} = ${fmt$(q.I1)}`)}. As a percentage of the principal: ${eqS(`${fmt$(q.I1)} ÷ ${fmt$(q.P)} × 100 = ${dec(q.R)}`)}, so ${pcS(q.R)} p.a.` }) ],
    tokens:[pcS(q.R), `×${dec(q.R)}`] });
}
/* --- working backwards: the time --- */
function qTime(o){
  o = o || {};
  const w = who(o.double ? "inv" : o.ctx), inv = w.ctx === "inv";
  let q;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly || o.double ? pick(P_F) : anyP());
    const R = o.double ? pick([4, 5, 8, 10, 12.5, 2.5, 20]) : o.friendly ? pick(R_S.concat([7, 9, 12])) : anyR();
    const T = o.double ? 100 / R : o.friendly ? rnd(2, 9) : pick([2, 3, 4, 5, 6, 7, 8, 9, 2.5, 3.5, 4.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"T" });
    if(!(o.friendly || o.double ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(USED.has("t" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("t" + P + "|" + R + "|" + T); break;
  }
  const pR = qp("pct", `${pcS(q.R)} p.a.`);
  let text, ask, pre = "";
  if(o.double){
    text = `${q.name} invests ${qp("pay", fmt$(q.P))} at ${pR} simple interest.`;
    ask = `How many years will it take for the investment to ${qp("tot", "double in value")}?`;
    pre = `To double, the interest must equal the principal: ${fmt$(q.I)}. `;
  } else if(o.total){
    text = inv ? `${q.name} invests ${qp("pay", fmt$(q.P))} at ${pR} simple interest.` : `${q.name} borrows ${qp("pay", fmt$(q.P))} at ${pR} simple interest and repays ${qp("tot", fmt$(q.A))} altogether.`;
    ask = inv ? `How many years until the investment is worth ${qp("tot", fmt$(q.A))}?` : `For how many years was the loan?`;
    pre = `The interest is ${eqS(`${fmt$(q.A)} − ${fmt$(q.P)} = ${fmt$(q.I)}`)}. `;
  } else {
    text = `${q.name} ${invests(q)} ${qp("pay", fmt$(q.P))} at ${pR} simple interest and ${earn(q)}s ${qp("pay", fmt$(q.I))} interest.`;
    ask = inv ? `For how many years is the money invested?` : `For how many years is the loan?`;
  }
  return item({ mq:q, q:text, ask, probeHide:{ type:"time", rows:"hw" },
    steps:[ step("num", { cat:"si-time", fields:[ fNum("Time =", q.N, "years", { wrongs:keep([
        { v:q.N * 12, msg:`That is the number of months. Give the time in years.` },
        { v:q.I / q.P * 100, on:Math.abs(q.I / q.P * 100 - q.N) > 1e-6, msg:`That is the interest as a percentage of the principal. Find one year's interest first, then see how many of them make ${fmt$(q.I)}.` } ]) }) ],
      why:() => `${pre}One year's interest: ${eqS(`${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}`)}. How many of those make ${fmt$(q.I)}? ${eqS(`${fmt$(q.I)} ÷ ${fmt$(q.I1)} = ${fn(q.N)}`)} years.` }) ],
    tokens:tokTime(q.N, "year") });
}
/* --- working backwards: the principal --- */
function qPrincipal(o){
  o = o || {};
  const w = who(o.ctx), inv = w.ctx === "inv";
  let q;
  for(let t = 0; t < 600; t++){
    const P = 100 * (o.friendly ? pick(P_F) : 100 * rnd(8, 240)), R = o.friendly ? pick(R_S.concat([2.5, 4.5, 7.5])) : pick([rnd(3, 24) / 2, rnd(2, 12)]);
    const T = o.friendly ? rnd(2, 6) : pick([2, 3, 4, 5, 6, 8, 2.5]);
    q = derive({ ...w, P, R, per:"year", T, tUnit:"year", find:"P" });
    if(!(o.friendly ? whole$(q.I1) && whole$(q.I) : cents(q.I1) && cents(q.I))) continue;
    if(USED.has("p" + P + "|" + R + "|" + T) && t < 400) continue;
    USED.add("p" + P + "|" + R + "|" + T); break;
  }
  return item({ mq:q, probeHide:{ type:"pct", rows:"t" },
    q:`${q.name} ${earn(q)}s ${qp("pay", fmt$(q.I))} simple interest in ${qp("hrs", timeWords(q))} at ${qp("pct", `${pcS(q.R)} p.a.`)}.`,
    ask:`How much did ${q.name} ${inv ? "invest" : "borrow"}?`,
    steps:[ step("num", { cat:"si-principal", fields:[ fMoney(inv ? "Invested =" : "Borrowed =", q.P, { wrongs:keep([
        { v:q.I1, msg:`That is one year's interest. It is ${pcS(q.R)} of the principal: divide by ${dec(q.R)} for 1%, then multiply by 100.` },
        { v:q.I / q.R * 100, on:q.N !== 1, msg:`That treats the ${fmt$(q.I)} as one year's interest. Share it over the ${fn(q.N)} years first.` } ]) }) ],
      why:() => `One year's interest: ${eqS(`${fmt$(q.I)} ÷ ${fn(q.N)} = ${fmt$(q.I1)}`)}. That is ${pcS(q.R)} of the principal, so 1% is ${eqS(`${fmt$(q.I1)} ÷ ${dec(q.R)} = ${fmt$(q.P / 100)}`)} and 100% is ${eqS(`100 × ${fmt$(q.P / 100)} = ${fmt$(q.P)}`)}.` }) ],
    tokens:[fmt$(q.P)] });
}

/* --- two offers: a yearly rate against a monthly one --- */
function qCompare(){
  const w = who("inv"), P = 100 * pick([2000, 4000, 5000, 6000, 8000, 10000, 12000]), T = rnd(2, 4);
  let r, RA;
  do { r = pick([.35, .4, .45, .5, .55, .6, .65]); RA = +(12 * r + pick([-.9, -.6, -.3, .3, .6, .9])).toFixed(2); } while(USED.has("c" + r + "|" + RA));
  USED.add("c" + r + "|" + RA);
  const q = derive({ ...w, P, R:r, per:"month", T, tUnit:"year", find:"I" });
  const IA = P * RA / 100 * T, IB = q.I, diff = IA - IB;
  const say = d => Math.abs(d) < .5 ? "They earn the same" : `Offer ${d > 0 ? "A" : "B"}, by ${fmt$(Math.abs(d))}`;
  const cand = [ say(diff), say(-diff), say(IA - P * r / 100 * T), say(diff / T), "They earn the same", say(diff * 2) ];
  const opts = [{ h:cand[0], ok:true }];
  for(const c of cand.slice(1)) if(opts.length < 4 && !opts.some(x => x.h === c)) opts.push({ h:c, ok:false });
  return item({ mq:q, q:`${q.name} has ${qp("pay", fmt$(P))} to invest for ${qp("hrs", tW(T, "year"))} and is comparing two simple interest offers.`,
    extra:`<div class="offers"><div class="offer"><b>Offer A</b>${qp("pct", `${pcS(RA)} p.a.`)}</div><div class="offer"><b>Offer B</b>${qp("pct", `${pcS(r)} per month`)}</div></div>`,
    ask:`Which offer earns more interest, and by how much?`,
    steps:[ step("mc", { cat:"si-compare", opts:shuffle(opts),
      why:() => `Offer A: ${eqS(`${dec(RA / 100)} × ${fmt$(P)} × ${T} = ${fmt$(IA)}`)}. Offer B is per month, and ${T} years is ${12 * T} months: ${eqS(`${dec(r / 100)} × ${fmt$(P)} × ${12 * T} = ${fmt$(IB)}`)}. ${say(diff)}. (${pcS(r)} a month is ${pcS(+(12 * r).toFixed(2))} a year.)` }) ],
    tokens:[fmt$(Math.abs(diff)), fmt$(IA), fmt$(IB)] });
}

/* --- spot the mistake --- */
function qMistake(kind){
  let q, text, working, opts;
  const nm = () => q.name;
  if(kind === "oneYear"){
    q = fwd({ R:R_S, T:[3, 4, 5, 6], friendly:true, P:P_S });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>Interest = ${fmt$(q.I1)}`;
    opts = [ { h:`That is one year's interest. Over ${q.T} years it is ${q.T} × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`The interest should be worked out on ${fmt$(q.A)}, not on ${fmt$(q.P)}.` },
             { h:`Nothing: the interest for ${q.T} years is ${fmt$(q.I1)}.` } ];
  } else if(kind === "pct6"){
    q = fwd({ R:[3, 4, 5, 6, 7, 8], T:[2, 3, 4, 5], friendly:true, P:P_S });
    text = `${head(q)} ${nm()} used the formula like this:`;
    working = `<i>I</i> = <i>PRN</i><br>= ${fmt$(q.P)} × ${dec(q.R)} × ${q.T}<br>= ${fmt$(q.P * q.R * q.T)}`;
    opts = [ { h:`${pcS(q.R)} means ${dec(q.R)} ÷ 100, so R is ${rDec(q)}: the interest is ${fmt$(q.I)}.`, ok:true },
             { h:`The ${q.T} years should divide, not multiply: ${fmt$(q.P * q.R / q.T)}.` },
             { h:`The principal should be added at the end: ${fmt$(q.P * q.R * q.T + q.P)}.` },
             { h:`Nothing: ${fmt$(q.P * q.R * q.T)} is the interest.` } ];
  } else if(kind === "months"){
    q = fwd({ R:R_S.concat([4.5, 7.5]), T:[18, 6, 30, 9, 15], tUnit:"month", friendly:true });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)} a year<br>${fmt$(q.I1)} × ${q.T} = ${fmt$(q.I1 * q.T)}`;
    const yrs = fn(q.N) + (q.N > 1 ? " years" : " of a year");
    opts = [ { h:`${q.T} months is ${yrs}, so multiply by ${fn(q.N)}, not ${q.T}: ${fmt$(q.I)}.`, ok:true },
             { h:`${q.T} months should be rounded to ${Math.max(1, Math.round(q.N + .01))} year${Math.round(q.N + .01) > 1 ? "s" : ""}: ${fmt$(q.I1 * Math.max(1, Math.round(q.N + .01)))}.` },
             { h:`The yearly interest should be divided by ${q.T}: ${fmt$(q.I1 / q.T)}.` },
             { h:`Nothing: ${fmt$(q.I1 * q.T)} is the interest.` } ];
  } else if(kind === "perMonth"){
    q = fwd({ per:"month", R:[.5, 1, 1.5, 2], T:[2, 3, 4], tUnit:"year", friendly:true });
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>${fmt$(q.I1)} × ${q.T} = ${fmt$(q.I1 * q.T)}`;
    opts = [ { h:`The rate is per month, and ${q.T} years is ${q.N} months: ${q.N} × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`A monthly rate must be divided by 12 first: ${fmt$(q.I1 / 12 * q.T)}.` },
             { h:`${pcS(q.R)} of ${fmt$(q.P)} is not ${fmt$(q.I1)}: the percentage is wrong.` },
             { h:`Nothing: ${fmt$(q.I1 * q.T)} is the interest.` } ];
  } else if(kind === "total"){
    q = fwd({ R:R_M.concat(R_S), T:[2, 3, 4, 5], friendly:true, ctx:"loan", find:"A" });
    text = `${head(q)} Asked for the total to repay, ${nm()} wrote:`;
    working = `${rDec(q)} × ${fmt$(q.P)} × ${q.T} = ${fmt$(q.I)}<br>Total to repay = ${fmt$(q.I)}`;
    opts = [ { h:`That is only the interest. The total adds the amount borrowed: ${fmt$(q.A)}.`, ok:true },
             { h:`The interest is wrong: it should be ${rDec(q)} × ${fmt$(q.P)} = ${fmt$(q.I1)}.` },
             { h:`The total takes the interest off the loan: ${fmt$(q.P - q.I)}.` },
             { h:`Nothing: the total to repay is ${fmt$(q.I)}.` } ];
  } else {      /* compound: interest worked out on a growing balance */
    q = fwd({ R:[5, 10, 4, 8], T:[2], friendly:true, ctx:"inv", P:[1000, 2000, 5000, 10000, 4000] });
    const i2 = (q.P + q.I1) * q.R / 100;
    text = `${head(q)} ${nm()} worked out the interest like this:`;
    working = `Year 1: ${pcS(q.R)} of ${fmt$(q.P)} = ${fmt$(q.I1)}<br>Year 2: ${pcS(q.R)} of ${fmt$(q.P + q.I1)} = ${fmt$(i2)}<br>Interest = ${fmt$(q.I1 + i2)}`;
    opts = [ { h:`Simple interest uses the original ${fmt$(q.P)} every year: 2 × ${fmt$(q.I1)} = ${fmt$(q.I)}.`, ok:true },
             { h:`Year 2 should use ${pcS(2 * q.R)}, because it is the second year.` },
             { h:`Only the second year counts, so the interest is ${fmt$(i2)}.` },
             { h:`Nothing: ${fmt$(q.I1 + i2)} is the simple interest.` } ];
  }
  const right = opts[0].h;
  return item({ mq:q, q:text, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"si-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ],
    tokens:[fmt$(q.I), fmt$(q.A)] });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"One year's interest as a percentage of the principal, the interest over whole years, and the total. Friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Half-percent rates, months and part years, monthly rates, the total, and a first look at finding the time and the rate." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Any numbers: months, quarterly rates, repayments on a loan, and working back to the rate, the time and the principal." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Working backwards from a total or from the repayments, doubling time, comparing two offers, and a mistake to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const yrs = (a, b) => () => rnd(a, b);
function buildPaper(level){
  USED = new Set();
  if(level === "sweet") return [
    qPct([10, 5]), qInt({ R:[10, 5], T:yrs(2, 4), friendly:true, P:P_S }), qPct([2, 3, 4]), qInt({ R:R_S, T:yrs(2, 6), friendly:true, P:P_S }),
    qTotal({ R:[10, 5, 4], T:yrs(2, 5), friendly:true, P:P_S }), qPct([6, 8]), qInt({ R:R_S, T:[5, 10, 8], friendly:true, P:P_S, ctx:"loan" }),
    qTotal({ R:R_S, T:yrs(2, 6), friendly:true, P:P_S }), qInt({ R:[3, 4, 6, 8], T:yrs(3, 9), friendly:true }), qInt({ R:[2.5, 4.5, 7.5], T:[2, 4], friendly:true, P:[2000, 4000, 6000, 8000, 10000] }) ];
  if(level === "mild") return [
    qInt({ R:R_M, T:yrs(2, 8), friendly:true }), qInt({ R:R_S.concat([4.5]), T:[6, 18, 30], tUnit:"month", friendly:true }),
    qTotal({ R:R_M, T:yrs(2, 6), friendly:true }), qInt({ per:"month", R:[.5, 1, 1.5, 2], T:[3, 4, 5, 6, 8, 9, 10], tUnit:"month", friendly:true }),
    qTime({ friendly:true }), qInt({ R:R_S.concat([12]), T:[3, 9, 4, 8, 15], tUnit:"month", friendly:true }),
    qInt({ per:"month", R:[.5, 1, 1.5], T:[2, 3], tUnit:"year", friendly:true }), qTotal({ R:R_S, T:[1.5, 2.5, 3.5, 4.5], friendly:true }),
    qRate({ friendly:true }), qMistake(pick(["oneYear", "pct6"])) ];
  if(level === "medium") return [
    qInt({ P:anyP, R:anyR, T:yrs(2, 9) }), qInt({ P:anyP, R:anyR, T:[7, 10, 5, 14, 20, 11], tUnit:"month" }),
    qRepay({ P:() => 100 * rnd(15, 120), R:[5, 6, 7.5, 8, 9, 10, 12], T:[1, 2, 3, 4], exact:true }), qRate({}),
    qInt({ per:"quarter", P:anyP, R:() => rnd(8, 30) / 10, T:yrs(3, 10), tUnit:"quarter" }), qTotal({ P:anyP, R:anyR, T:yrs(2, 7) }),
    qPrincipal({ friendly:true }), qTime({}), qTotal({ P:anyP, R:anyR, T:[8, 9, 15, 18, 30], tUnit:"month" }), qMistake(pick(["months", "total"])) ];
  return [
    qRate({ total:true }), qRepay({ P:() => 50 * rnd(40, 400), R:loanR, T:[18, 30, 24, 36, 42], tUnit:"month" }), qCompare(), qTime({ total:true }),
    qPrincipal({}), qTime({ double:true }), qInt({ per:pick(["month", "quarter"]), P:anyP, R:() => rnd(6, 22) / 10, T:yrs(2, 4), tUnit:"year" }),
    qRate({ repay:true, ctx:"loan" }), qRepay({ P:() => 100 * rnd(30, 250), R:loanR, T:[2, 3, 4, 5], freq:pick(["fortnight", "week"]) }), qMistake(pick(["perMonth", "compound"])) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^\$\s*/, "").replace(/\s*(%\s*)?(p\.?a\.?|per annum|per year|a year)\.?$/, "").replace(/\s*(%|percent|years?|yrs?|months?|dollars?)\.?$/, "")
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
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 385.50." : f.mode === "pct" ? "Type the rate as a number, like 6.5." : "Type a number of years, like 4 or 2.5." };
  if(f.mode === "money"){
    const c = v * 100;
    if(dpOf(raw) > 2 && Math.abs(c - f.ans) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(moneyOK(c, f.ans)) return { ok:true };
    if(f.ans >= 1000 && Math.abs(v - Math.round(f.ans)) < .5) return { nudge:"That is 100 times too big. A rate like 6% means 6 ÷ 100 = 0.06. Give the answer in dollars, like 1254.50." };
    if(dpOf(raw) === 0 && Math.round(f.ans) % 100 !== 0 && Math.abs(c - f.ans) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).find(x => Math.abs(c - x.v) < 1);
    return { ok:false, why:w ? w.msg : null };
  }
  if(Math.abs(v - f.ans) < 1e-6) return { ok:true };
  if(f.mode === "pct" && Math.abs(v * 100 - f.ans) < 1e-6) return { nudge:`Give the rate as a percentage, like 6.5, not as a decimal.` };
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
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*=\s*$/, ""))}${f.mode === "money" ? " in dollars" : f.mode === "pct" ? " as a percentage" : " in years"}"><span class="unit">${f.unit}</span></label>`;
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
const CALC_KEY = "mmt.simpleInterestQuiz.calc";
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
const CAT_NAMES = { "si-percent":"A percentage of the principal", "si-interest":"Simple interest over years", "si-part":"Months and part years",
  "si-period":"Monthly and quarterly rates", "si-total":"The total value", "si-repay":"Repayments", "si-rate":"Find the rate", "si-time":"Find the time",
  "si-principal":"Find the principal", "si-compare":"Compare two offers", "si-mistake":"Spot the mistake" };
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
window.__SIQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, snapStep, get ST(){ return ST; }, get SC(){ return SC; }, get DL(){ return DL; },
  cur, fmt$, fn, pcS, derive, qPct, qInt, qTotal, qRepay, qRate, qTime, qPrincipal, qCompare, qMistake, get MQ(){ return MQ; } };
})();