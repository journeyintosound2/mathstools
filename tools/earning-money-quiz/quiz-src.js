/* =====================================================================
   EARNING MONEY — STUDENT QUIZ (2026-12-06)        built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/earning-money-quiz/quiz-src.js + the teaching tool's
   number-line engine (tools/tool-shell/src/earning-money.html), joined by
   tools/earning-money-quiz/build.py. Fix the engine in the tool, then
   re-run build.py so the quiz draws exactly what the class saw.

   The Area of a Trapezium quiz's pattern: the card on the left is ONE
   question and ONE answer space; the panel on the right is THE MODEL —
   the teaching tool's own number lines for that question, every step of
   the strategy (Show me ▸ / ◀), and a marker the student can DRAG along
   the lines. The model never shows the answer: wherever the answer would
   be drawn or written (a label, the step text, the record, the marker) it
   reads "?" until the question is settled. Where the answer is a rate (per
   hour, per week) or the hours being found, the marker hides that
   quantity everywhere — in a proportional model, any other point would
   make the question a single division.

   The ladder (MA5-FIN-C-01, earning money):
     Sweet   hourly pay for a shift or a week; a salary as weekly,
             fortnightly or yearly pay. Friendly numbers.
     Mild    weekend and public holiday rates, paid hours, a penalty
             hourly rate, monthly pay, working back to the hours, a first
             overtime week, a mistake to spot.
     Medium  overtime weeks (one with TWO TIERS), timesheets, why a month
             is not 4 weeks, finding the hourly rate. Any cents.
     Spicy   two-tier overtime, salary or wage, working backwards from the
             pay (hours, the ordinary rate), and a mistake to spot.

   The CALCULATOR is a switch in the top bar (or C); "Put in answer" copies
   the result into the box. A task link with ?calc=0 takes it away.

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge (not to the cent, cents for
   dollars) is free; Next on an unanswered question counts it as wrong. A
   wrong answer that matches a known slip gets its own message. Nothing
   typed is ever saved — marks and counts only.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"earning-money-student-quiz", title:"Earning Money", mastery:"earning-money" };
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const R = rnd;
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
  step:1, pr:1, tw:null, q:null, lastName:"",
  probe:{ on:false, h:0, w:0, lc:null, vc:0, act:false, hover:null, drag:false, last:null },
  set:{ strat:true, hours:"any", friendly:true, kind:"mix", family:false, mode:"wage", tiers:1, sal:"mix" }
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
function compileTokens(it){ it.rx = (it.tokens || []).map(t => new RegExp("(^|[^0-9.,½])" + escRx(t) + "(?![0-9½])", "g")); }
const NO_GRAPH = /\s*(?:On the graph,?[^.]*|Drag along the graph[^.]*)\.(?=\s|$|<)/g;   /* the quiz has no graph panel */
function MASK(s){
  const it = MQ; s = String(s).replace(NO_GRAPH, "");
  if(!it || it.settled || !it.rx) return s;
  for(const r of it.rx) s = s.replace(r, "$1?");
  return s;
}
function PH(row, s){
  const it = MQ; if(!it || it.settled || !it.probeHide) return s;
  return it.probeHide === "p" ? (row === "t" ? "?" : s) : (row === "t" ? s : "?");
}

/* =====================================================================
   MODELS THE TOOL DOES NOT HAVE: working backwards
   ===================================================================== */
function resetModel(){
  ST = [{ ph:"card", t:"The question", cam:MIN_CAM, gx:52 }]; PT = new Map();
  S.oneIdx = S.penIdx = S.salIdx = S.cmpIdx = S.crossIdx = S.not4Idx = S.gradIdx = -1;
  S.colStep = {}; S.tierStep = []; S.bands = [];
}
const CUSTOM = {
  /* 1 h ↔ the rate; the pay is marked; how many hours? */
  backHours(){
    const q = S.q, r = q.rateC, H = q.W, pay = q.payC;
    S.oneIdx = 1;
    const z = pt(0); z.sP = z.sH = 1;
    const one = pt(1); one.sP = one.sH = 1;
    ST.push({ ph:"one", t:"One hour", cam:MIN_CAM, m:`${Hp(1)}${AR}${P$(r)}`,
      tip:`The hourly rate pairs 1 hour with ${fmt$(r)}. Every hour earns the same, so the lines stay in proportion.` });
    const a = pt(H); a.sP = 2; a.sH = 3;
    ST.push({ ph:"find", t:`Find ${fmt$(pay)}`, cam:H * 1.3, m:`${P$(pay)}${AR}<span class="cQ">? hours</span>`,
      tip:`${fmt$(pay)} is marked on the pay line. How many lots of ${fmt$(r)} make ${fmt$(pay)}?` });
    ST.push({ ph:"ans", t:"The hours", line:"pay", hideAll:true, mv:{ from:1, to:H, kind:"mul", k:H }, top:`×${H}`, bot:`×${H}`, cam:H * 1.3,
      m:`${P$(pay)} ÷ ${P$(r)} = <span class="cH">${H}&nbsp;h</span>`, tip:`${fmt$(pay)} ÷ ${fmt$(r)} = ${H}, so ${H} hours: the arc multiplies both lines by ${H}.` });
    S.P = H; S.ans = pay; S.target = { p:H, hs:"?", ws:null, from:2 };
  },
  /* H hours ↔ the pay; divide both lines by H for one hour */
  backRate(){
    const q = S.q, r = q.rateC, H = q.W, pay = q.payC;
    S.oneIdx = 1;
    const z = pt(0); z.sP = z.sH = 1;
    const a = pt(H); a.sP = a.sH = 1; a.anchor = true;
    ST.push({ ph:"one", t:`${H} hours`, cam:H * 1.18, m:`${Hp(H)}${AR}${P$(pay)}`,
      tip:`${q.name} was paid ${fmt$(pay)} for ${H} hours. Every hour earns the same.` });
    const o = pt(1); o.sP = o.sH = 2; o.ans = true;
    ST.push({ ph:"move", line:"pay", late:true, mv:{ from:H, to:1, kind:"div", k:H }, top:`÷${H}`, bot:`÷${H}`, t:"One hour", cam:MIN_CAM,
      m:`${Hp(1)}${AR}${P$(pay)} ÷ ${X(H)} = ${A(r)}`, tip:`${H} hours shrink to 1 hour, so divide both lines by ${H}. The hourly rate is ${fmt$(r)}.` });
    S.P = 1; S.ans = r; S.target = { p:1, hs:"1 h", ws:null, from:1 };
  },
  /* W hours on a penalty day ↔ P paid hours ↔ the pay; divide by the PAID hours */
  backPen(){
    const q = S.q, d = DAYS[q.day], m = d.m, r = q.rateC, W = q.W, P = W * m, pay = q.payC;
    S.oneIdx = S.penIdx = 1;
    const z = pt(0); z.sP = z.sH = z.sW = 1; z.w = 0;
    const a = pt(P); a.w = W; a.sP = a.sH = a.sW = 1; a.anchor = true;
    ST.push({ ph:"pen", t:`${hrsW(W)} ${onA(q.day)}`, cam:P * 1.18, m:`${Hw(W)}${AR}${Hp(P)}${AR}${P$(pay)}`,
      tip:`${d.plural} pay ${d.word}: each hour worked is paid as ${mStr(m)} hours, so ${W} hours worked are ${fh(P)} paid hours.` });
    const o = pt(1); o.sP = o.sH = 2; o.ans = true;
    ST.push({ ph:"move", line:"pay", late:true, mv:{ from:P, to:1, kind:"div", k:P }, top:`÷${fh(P)}`, bot:`÷${fh(P)}`, t:"One paid hour", cam:MIN_CAM,
      m:`${Hp(1)}${AR}${P$(pay)} ÷ ${X(fh(P))} = ${A(r)}`, tip:`Divide by the paid hours, not the hours worked: one paid hour is the ordinary rate, ${fmt$(r)}.` });
    S.P = 1; S.ans = r; S.target = { p:1, hs:"1 h", ws:null, from:1 };
  },
  /* an overtime week: the pay (or the salary each week) is marked; how many hours were worked? */
  backOT(){
    const q = S.q, r = q.rateC, base = q.base, W = q.W, P = paidOf(W), pay = q.payC, camF = Math.max(MIN_CAM, P * 1.16);
    S.oneIdx = 1; S.penIdx = 2;
    const z = pt(0); z.sP = z.sH = 1; z.w = 0; z.sW = 2;
    const one = pt(1); one.sP = one.sH = 1;
    ST.push({ ph:"one", t:"One paid hour", cam:MIN_CAM, m:`${Hp(1)}${AR}${P$(r)}`,
      tip:`The hourly rate: 1 paid hour earns ${fmt$(r)}. An hour of overtime is paid as more than 1 hour.` });
    const b = pt(base); b.w = base; b.sP = b.sH = b.sW = 2;
    ST.push({ ph:"pen", t:`The first ${base} hours`, cam:camF, m:`${Hw(base)}${AR}${Hp(base)}${AR}${P$(base * r)}`,
      tip:`Up to ${base} hours a week, each hour worked is 1 paid hour: ${base} × ${fmt$(r)} = ${fmt$(base * r)}.` });
    const g = pt(P); g.w = W; g.sP = 3; g.sH = 4; g.sW = 5;
    ST.push({ ph:"find", t:q.equal ? "The salary, each week" : `${fmt$(pay)} for the week`, cam:camF,
      m:`${q.equal ? `${SL(q.salaryC)} ÷ ${X(52)} = ` : ""}${P$(pay)}${AR}<span class="cW">? h worked</span>`,
      tip:q.equal ? `The salary pays ${fmt$(pay)} every week. Where does the wage reach ${fmt$(pay)}?` : `${fmt$(pay)} is marked on the pay line. How much of it is overtime?` });
    const rest = pay - base * r;
    ST.push({ ph:"extra", t:"The pay past the ordinary hours", line:"pay", mv:{ from:base, to:P, kind:"add" }, top:`+${fmt$(rest)}`, bot:`+${fh(P - base)} h`, cam:camF,
      m:`${P$(pay)} − ${P$(base * r)} = ${X(fmt$(rest))}${AR}<span class="cH">${fh(P - base)}&nbsp;paid&nbsp;h</span>`,
      tip:`${fmt$(rest)} is earned past ${base} hours. At ${fmt$(r)} a paid hour that is ${fmt$(rest)} ÷ ${fmt$(r)} = ${fh(P - base)} more paid hours.` });
    const idx = ST.length; let wAt = base, pAt = base, left = W - base;
    q.tiers.forEach(tr => {
      const n = Math.min(left, tr.n); if(n <= 0) return; left -= n;
      S.bands.push({ row:"w", wa:wAt, wb:wAt + n, pa:pAt, pb:pAt + n * tr.m, col:(tr.m === 2 ? DAYS.sun : DAYS.sat).col, idx:q.revealed ? idx : Infinity, ticks:true });
      wAt += n; pAt += n * tr.m;
    });
    ST.push({ ph:"ans", t:"The hours worked", hideAll:true, cam:camF,
      m:`<span class="cH">${fh(P - base)}&nbsp;paid&nbsp;h</span>${AR}<span class="cW">${W - base}&nbsp;h&nbsp;overtime</span>${AR}<span class="cW">${W}&nbsp;h&nbsp;worked</span>`,
      tip:q.tiers.length > 1 ? `The first ${q.tiers[0].n} overtime hours are ${fh(q.tiers[0].n * 1.5)} paid hours; the rest, at double time, count 2 each. That is ${W - base} hours of overtime: ${W} hours worked.`
        : `Each overtime hour is 1½ paid hours: ${fh(P - base)} ÷ 1½ = ${W - base} hours of overtime, so ${W} hours worked.` });
    S.P = P; S.ans = pay; S.target = { p:P, hs:"?", ws:"?", from:3 };
  }
};
function buildSteps(){
  const c = S.q.custom;
  if(c && CUSTOM[c]){ resetModel(); CUSTOM[c](); return; }
  toolBuildSteps();
  if(c === "paidOnly"){
    /* stop once the hours worked are paid hours: the pay is not asked */
    let last = 1; ST.forEach((s, i) => { if(s.ph === "pen" || s.line === "hrs") last = i; });
    ST.length = last + 1;
  }
}

/* =====================================================================
   THE MODEL ON THE BOARD: load, step, drag
   ===================================================================== */
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  Object.assign(S.probe, { on:false, w:0, lc:null, vc:0, act:false, last:null, hover:null, drag:false });
  S.q = it.mq; buildSteps(); hintKey = "";
  S.step = clamp(it.mStep || 1, 1, lastStep()); S.pr = 1;
}
function drawModel(){
  if(!MQ) return;
  renderSheet(); renderText(); renderDNL(); renderChain(); panelHead();
  MQ.mStep = S.step;
}
const DUR = { one:1500, pen:1400, move:1500, check:1300, sheet:1300, col:1100, total:1100, salw:1300, cmp:1200, cross:1300, not4:1300, find:1200, extra:1400, ans:1400 };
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
    const tl = Math.log(Pp.on ? probeCamTarget() : stepCam());
    if(reduceMotion){ Pp.lc = tl; Pp.vc = 0; }
    else {
      const om = 5.5, h = dt / 1000;
      Pp.vc += ((tl - Pp.lc) * om * om - 2 * om * Pp.vc) * h;
      Pp.lc += Pp.vc * h;
      if(Math.abs(tl - Pp.lc) < .002 && Math.abs(Pp.vc) < .01){ Pp.lc = tl; Pp.vc = 0; } else busy = true;
    }
    if(!Pp.on && Pp.vc === 0 && Math.abs(Pp.lc - Math.log(stepCam())) < .003){ Pp.act = false; Pp.lc = null; }
  }
  if(Pp.w === 0 && !Pp.on) Pp.last = null;
  if(Pp.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = ST[S.step];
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
function modelEnd(){ if(!MQ) return; S.tw = null; S.step = lastStep(); S.pr = 1; clearProbe(); drawModel(); }
function linesShown(){ return S.step > S.oneIdx || (S.step === S.oneIdx && S.pr >= .99); }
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

/* the marker: drag along the lines (or ← → on the board) */
function invPaid(p){
  const q = S.q;
  if(q.kind === "day") return p / DAYS[q.day].m;
  if(q.kind !== "ot" || p <= q.base) return p;
  let w = q.base, rem = p - q.base;
  for(const t of q.tiers){ const n = Math.min(t.n, rem / t.m); w += n; rem -= n * t.m; if(rem <= 1e-9) break; }
  return w;
}
const probeUnit = p => isSheet() || isSal() ? p : invPaid(p);
const probeMax = () => isSal() ? 52 : Math.max(60, Math.ceil(probeUnit(S.P) * 2));
function setProbe(h){
  const Pp = S.probe;
  if(!Pp.act){ Pp.lc = Math.log(stepCam()); Pp.vc = 0; Pp.act = true; }
  Pp.on = true; Pp.h = clamp(h, 0, probeMax()); Pp.last = Pp.h; wake();
}
function clearProbe(){ if(S.probe.on){ S.probe.on = false; wake(); } }
const bsvg = $("board");
function unitAt(ev){
  if(!DL) return 0;
  const b = bsvg.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * DL.W;
  const p = Math.max(0, (x - DL.X0) / (DL.X1 - DL.X0) * DL.cam);
  return Math.round(probeUnit(p));
}
function lineMsg(){
  const n = $("dragHint"); n.textContent = "The lines come in at a later step: press Show me"; n.classList.add("warn"); n.classList.remove("off");
  clearTimeout(lineMsg.t); lineMsg.t = setTimeout(() => { n.classList.remove("warn"); n.textContent = DRAG_TXT; panelHead(); }, 2200);
}
const DRAG_TXT = "Drag along the lines";
bsvg.addEventListener("pointerdown", ev => {
  if(!MQ) return;
  if(!linesShown()){ lineMsg(); return; }
  S.probe.drag = true; MQ.dragged = true;
  try { bsvg.setPointerCapture(ev.pointerId); } catch(e){}
  setProbe(unitAt(ev)); ev.preventDefault();
});
bsvg.addEventListener("pointermove", ev => { if(S.probe.drag){ const h = unitAt(ev); if(h !== S.probe.h) setProbe(h); } });
const endDrag = () => { S.probe.drag = false; };
bsvg.addEventListener("pointerup", endDrag); bsvg.addEventListener("pointercancel", endDrag);
bsvg.addEventListener("keydown", e => {
  if(!MQ || !linesShown()) return;
  if(e.key === "ArrowRight" || e.key === "ArrowLeft"){
    const d = e.key === "ArrowRight" ? 1 : -1, h0 = S.probe.on ? S.probe.h : Math.round(probeUnit(S.P / 2));
    setProbe(h0 + (S.probe.on ? d : 0)); MQ.dragged = true; e.preventDefault();
  } else if(e.key === "Escape"){ clearProbe(); }
});
$("probeX").addEventListener("click", clearProbe);

/* =====================================================================
   THE QUESTIONS
   ===================================================================== */
const aN = n => /^(8|11|18)(\D|$)/.test(String(n)) ? "an" : "a";
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const lastNames = [];
function who(sal){
  let n; do { n = pick(NAMES); } while(lastNames.includes(n));
  lastNames.unshift(n); lastNames.length = Math.min(lastNames.length, 5);
  return { name:n, job:pick(sal ? JOBS_SAL : JOBS) };
}
let USED = new Set();
function uniq(tag, make){ for(let t = 0; t < 200; t++){ const v = make(); const k = tag + ":" + JSON.stringify(v); if(!USED.has(k) || t > 150){ USED.add(k); return v; } } return make(); }
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", table:false, working:"", tokens:[], probeHide:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, o || {});
const fHours = (lab, ans, unit, o) => Object.assign({ lab, mode:"hours", ans, unit:unit || "hours" }, o || {});
const tokMoney = c => [fmt$(c)];
const tokHours = h => { const f = fh(h); return [`${f} h`, `${f}&nbsp;h`, `${f} paid`, `${f}&nbsp;paid`, `×${f}`, `${f} hours`]; };
const rateW = () => 100 * R(22, 40);            /* whole dollars */
const rateF = () => 50 * R(44, 90);             /* ends in .00 or .50 */
const rateE = () => 2 * R(1100, 2400);          /* any even number of cents */
const fracC = v => Math.abs(v - Math.round(v)) > 1e-6;   /* has a part of a cent */
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const TIER1 = () => [{ n:Infinity, m:1.5 }];
const TIER2 = n1 => [{ n:n1, m:1.5 }, { n:Infinity, m:2 }];
const otRule = (base, tiers) => tiers.length > 1
  ? `After ${base} hours, the first ${tiers[0].n} hours of overtime pay ${qp("sat", "time-and-a-half")}, then ${qp("sun", "double time")}.`
  : `Overtime after ${base} hours pays ${qp("sat", "time-and-a-half")}.`;
const dayShift = (day, W) => day === "ph" ? `${hrsW(W)} on a public holiday` : `${aN(W)} ${W}-hour ${DAYS[day].name} shift`;

/* --- hourly pay --- */
function qHourly(lv, len, o){
  o = o || {};
  const p = who(), r = o.rate || (lv === "sweet" ? (Math.random() < .65 ? rateW() : rateF()) : rateF());
  const W = len === "shift" ? uniq("hs", () => R(3, 9)) : uniq("hw", () => pick(lv === "sweet" ? [20, 24, 25, 30, 32, 35, 36, 40] : [35, 36, 37, 38, 39]));
  const ans = r * W;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day:"wk", W },
    q:`${p.name} works as ${an(p.job)} and earns ${qp("pay", fmt$(r))} an hour.`,
    ask:`How much does ${p.name} earn for ${qp("hrs", len === "shift" ? `${aN(W)} ${W}-hour shift` : `${aN(W)} ${W}-hour week`)}?`,
    steps:[ step("num", { cat:"em-hourly", fields:[ fMoney("Pay =", ans) ],
      why:() => `Every hour earns ${fmt$(r)}: ${eqS(`${W} × ${fmt$(r)} = ${fmt$(ans)}`)}.` }) ],
    tokens:tokMoney(ans) });
}

/* --- salary and pay periods: 1 year = 52 weeks --- */
function qSal(lv, type, friendly){
  const p = who(true);
  let salaryC, wk;
  const fromWeek = type === "w2y" || type === "w2m" || type === "w2f" || type === "diff";
  if(friendly){ wk = uniq("wk", () => 6000 * R(16, 40)); salaryC = wk * 52; }
  else if(fromWeek){ wk = 50 * R(1700, 3600); salaryC = wk * 52; }
  else { salaryC = 100 * uniq("sal", () => R(52000, 125000)); wk = salaryC / 52; }
  const mtype = type === "diff" ? "w2m" : type;
  const mq = { name:p.name, job:p.job, kind:"sal", type:mtype, salaryC, rateC:wk, months:["month", "all", "w2m"].includes(mtype) };
  const month = salaryC / 12;
  const A0 = { week:wk, fort:2 * wk, month, w2y:salaryC, w2f:2 * wk, w2m:month, diff:month - 4 * wk }[type];
  const ask = {
    week:`What is ${p.name}'s ${qp("hrs", "weekly pay")}?`, fort:`What is ${p.name}'s ${qp("hrs", "fortnightly pay")}?`,
    month:`What is ${p.name}'s ${qp("mon", "monthly pay")}?`, w2y:`What is ${p.name}'s ${qp("hrs", "salary for the year")}?`,
    w2f:`What is ${p.name}'s ${qp("hrs", "fortnightly pay")}?`, w2m:`What is ${p.name}'s ${qp("mon", "monthly pay")}?`,
    diff:`How much more is ${p.name} paid in a ${qp("mon", "month")} than in ${qp("hrs", "4 weeks")}?`
  }[type] + toCent(A0);
  const q = fromWeek ? `${p.name} is ${an(p.job)} and is paid ${qp("pay", fmt$(wk))} a week.` : `${p.name} is ${an(p.job)} on a salary of ${qp("pay", fmt$(salaryC))} a year.`;
  const why = {
    week:() => `A year is 52 weeks: ${eqS(`${fmt$(salaryC)} ÷ 52 = ${fmt$(wk)}`)}.`,
    fort:() => `${eqS(`${fmt$(salaryC)} ÷ 52 = ${fmt$(wk)}`)} a week, and a fortnight is 2 weeks: ${eqS(`2 × ${fmt$(wk)} = ${fmt$(2 * wk)}`)}. (Or ${fmt$(salaryC)} ÷ 26.)`,
    month:() => `A year is 12 months: ${eqS(`${fmt$(salaryC)} ÷ 12 = ${fmt$(month)}`)}.`,
    w2y:() => `A year is 52 weeks: ${eqS(`52 × ${fmt$(wk)} = ${fmt$(salaryC)}`)}.`,
    w2f:() => `A fortnight is 2 weeks: ${eqS(`2 × ${fmt$(wk)} = ${fmt$(2 * wk)}`)}.`,
    w2m:() => `Find the year first: ${eqS(`52 × ${fmt$(wk)} = ${fmt$(salaryC)}`)}. Then ${eqS(`${fmt$(salaryC)} ÷ 12 = ${fmt$(month)}`)}. Not 4 × the weekly pay: a month is more than 4 weeks.`,
    diff:() => `A month is 52 ÷ 12 = 4⅓ weeks. A month: ${eqS(`52 × ${fmt$(wk)} ÷ 12 = ${fmt$(month)}`)}. 4 weeks: ${eqS(`4 × ${fmt$(wk)} = ${fmt$(4 * wk)}`)}. The difference is ${fmt$(A0)}: a third of a week's pay.`
  }[type];
  const wrongs = [];
  if(type === "w2m") wrongs.push({ v:4 * wk, msg:"That is 4 weeks' pay. A month is a little more than 4 weeks: find the year (× 52), then ÷ 12." });
  if(type === "week") wrongs.push({ v:salaryC / 48, msg:"That divides by 48 (12 × 4). A year is 52 weeks: divide by 52." });
  if(type === "month") wrongs.push({ v:4 * wk, msg:"That is 4 weeks' pay. A month is a twelfth of the year: divide by 12." });
  const cat = type === "diff" || type === "w2m" ? "em-month" : "em-period";
  const unitRate = type === "week" || type === "fort" || type === "month" || type === "diff" || type === "w2m" || type === "w2f";
  return item({ mq, q, ask, probeHide:unitRate ? "p" : null,
    steps:[ step("num", { cat, fields:[ fMoney(type === "diff" ? "Difference =" : type === "w2y" ? "Salary =" : "Pay =", A0, { wrongs }) ], why }) ],
    tokens:tokMoney(A0).concat(type === "diff" || type === "w2m" ? [fmt$(month), fmt$(month - 4 * wk)] : []) });
}

/* --- penalty rates --- */
function penW(day, friendly){ const m = DAYS[day].m; return friendly && m % 1 ? 2 * R(2, 5) : R(3, 10); }
function qPen(lv, day, friendly){
  const p = who(), d = DAYS[day], m = d.m, r = friendly ? rateF() : rateE(), W = uniq("pw" + day, () => penW(day, friendly)), P = W * m, ans = r * P;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day, W },
    q:`${p.name} works as ${an(p.job)} and earns ${qp("pay", fmt$(r))} an hour. ${d.plural} pay ${qp(d.cls, d.word)}.`,
    ask:`How much does ${p.name} earn for ${qp("hrs", dayShift(day, W))}?`,
    steps:[ step("num", { cat:"em-penalty", fields:[ fMoney("Pay =", ans, { wrongs:[
        { v:W * r, msg:`That is ${W} hours at the ordinary rate. ${d.plural} pay ${d.word}: each hour counts as ${mStr(m)} paid hours.` },
        { v:(W + m) * r, msg:`${d.word[0].toUpperCase() + d.word.slice(1)} multiplies the hours by ${mStr(m)}; it does not add ${mStr(m)}.` } ] }) ],
      why:() => `${d.word[0].toUpperCase() + d.word.slice(1)}: ${eqS(`${W} × ${mStr(m)} = ${fh(P)}`)} paid hours, and ${eqS(`${fh(P)} × ${fmt$(r)} = ${fmt$(ans)}`)}.` }) ],
    tokens:tokMoney(ans) });
}
function qPaid(lv, day){
  const p = who(), d = DAYS[day], m = d.m, W = uniq("pd" + day, () => penW(day, true)), P = W * m;
  return item({ mq:{ name:p.name, job:p.job, rateC:rateF(), kind:"day", day, W, custom:"paidOnly" },
    q:`${d.plural} pay ${qp(d.cls, d.word)}. ${p.name} works ${qp("hrs", dayShift(day, W))}.`,
    ask:`How many paid hours is that?`,
    steps:[ step("num", { cat:"em-paid", fields:[ fHours("Paid hours =", P, "hours", { wrongs:[{ v:W + m, msg:`${d.word[0].toUpperCase() + d.word.slice(1)} multiplies the hours by ${mStr(m)}; it does not add ${mStr(m)}.` }] }) ],
      why:() => `Each hour worked counts as ${mStr(m)} paid hours: ${eqS(`${W} × ${mStr(m)} = ${fh(P)}`)} paid hours.` }) ],
    tokens:tokHours(P) });
}
function qPenRate(lv, day){
  const p = who(), d = DAYS[day], m = d.m, r = rateF(), ans = r * m;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day, W:1 }, probeHide:"p",
    q:`${p.name} works as ${an(p.job)} and earns ${qp("pay", fmt$(r))} an hour. ${d.plural} pay ${qp(d.cls, d.word)}.`,
    ask:`How much does ${p.name} earn for ${qp("hrs", `1 hour ${onA(day)}`)}?`,
    steps:[ step("num", { cat:"em-penalty", fields:[ fMoney("Pay =", ans, { unit:"an hour", wrongs:[{ v:r + m * 100, msg:`${d.word[0].toUpperCase() + d.word.slice(1)} multiplies the hourly rate by ${mStr(m)}; it does not add $${mStr(m)}.` }] }) ],
      why:() => `${d.word[0].toUpperCase() + d.word.slice(1)}: ${eqS(`${mStr(m)} × ${fmt$(r)} = ${fmt$(ans)}`)} an hour.` }) ],
    tokens:tokMoney(ans) });
}

/* --- overtime --- */
function otWhy(base, tiers, W, r){
  const parts = [`${base} ordinary hours: ${eqS(`${base} × ${fmt$(r)} = ${fmt$(base * r)}`)}`];
  let left = W - base, tot = base * r;
  tiers.forEach(t => { const n = Math.min(left, t.n); if(n <= 0) return; left -= n; tot += n * r * t.m;
    parts.push(`${hrsW(n)} at ${t.m === 2 ? "double time" : "time-and-a-half"} (${fmt$(r * t.m)}): ${eqS(`${n} × ${fmt$(r * t.m)} = ${fmt$(n * r * t.m)}`)}`); });
  return parts.join(". ") + `. Altogether ${fmt$(tot)}.`;
}
function qOT(lv, o){
  o = o || {};
  const p = who(), base = o.base || 38, tiers = o.n1 ? TIER2(o.n1) : TIER1();
  const r = o.friendly ? rateF() : rateE();
  const e = o.n1 ? o.n1 + R(1, 4) : o.friendly ? 2 * R(1, 3) : R(1, 7), W = base + e;
  const mq = { name:p.name, job:p.job, rateC:r, kind:"ot", base, tiers, W };
  const P = paidOfQ(mq, W), ans = P * r;
  const wrongs = [ { v:W * r, msg:`That pays every hour at the ordinary rate. The ${e} hours after ${base} are overtime.` },
                   { v:W * r * 1.5, msg:`That pays every hour at time-and-a-half. Only the hours after ${base} are overtime.` } ];
  if(o.n1) wrongs.push({ v:base * r + e * r * 2, msg:`That pays all ${e} overtime hours at double time. The first ${o.n1} are time-and-a-half.` },
                       { v:base * r + e * r * 1.5, msg:`That pays all ${e} overtime hours at time-and-a-half. After the first ${o.n1}, overtime is double time.` });
  return item({ mq,
    q:`${p.name} works as ${an(p.job)} and earns ${qp("pay", fmt$(r))} an hour. ${otRule(base, tiers)}`,
    ask:`How much does ${p.name} earn for ${qp("hrs", `${aN(W)} ${W}-hour week`)}?`,
    steps:[ step("num", { cat:o.n1 ? "em-overtime2" : "em-overtime", fields:[ fMoney("Pay =", ans, { wrongs }) ], why:() => otWhy(base, tiers, W, r) }) ],
    tokens:tokMoney(ans) });
}

/* --- timesheets --- */
function makeRows(friendly, wantPH){
  const WD = ["Mon", "Tue", "Wed", "Thu", "Fri"], nW = R(2, 3);
  const days = shuffle(WD).slice(0, nW).sort((a, b) => WD.indexOf(a) - WD.indexOf(b));
  const rows = days.map(d => ({ d, type:"wk", w:R(4, 8) }));
  let sat = Math.random() < .75, sun = Math.random() < .5, ph = wantPH || Math.random() < .3;
  if(!sat && !sun && !ph) sat = true;
  if(ph){ rows[0].type = "ph"; rows[0].w = friendly ? pick([4, 6, 8]) : R(4, 8); }
  if(sat) rows.push({ d:"Sat", type:"sat", w:friendly ? pick([4, 6]) : R(3, 6) });
  if(sun) rows.push({ d:"Sun", type:"sun", w:R(3, 5) });
  return rows;
}
function qSheet(lv, friendly, wantPH){
  const p = who(), r = friendly ? rateF() : rateE(), rows = makeRows(friendly, wantPH);
  const P = rows.reduce((s, x) => s + x.w * DAYS[x.type].m, 0), sumW = rows.reduce((s, x) => s + x.w, 0), ans = P * r;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"sheet", rows }, table:true,
    q:`${p.name} works as ${an(p.job)} and earns ${qp("pay", fmt$(r))} an hour. Penalty rates apply on weekends and public holidays.`,
    ask:`What is ${p.name}'s pay for this week?`,
    steps:[ step("num", { cat:"em-sheet", fields:[ fMoney("Pay =", ans, { wrongs:[{ v:sumW * r, msg:`That is the hours worked × the rate. Turn each day into paid hours first: weekends and public holidays count for more.` }] }) ],
      why:() => `Paid hours: ${rows.map(x => fh(x.w * DAYS[x.type].m)).join(" + ")} = ${fh(P)}. Then ${eqS(`${fh(P)} × ${fmt$(r)} = ${fmt$(ans)}`)}.` }) ],
    tokens:tokMoney(ans) });
}

/* --- working backwards --- */
function qBackHours(lv){
  const p = who(), r = rateF(), H = uniq("bh", () => R(6, 22)), pay = r * H;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day:"wk", W:H, payC:pay, custom:"backHours" }, probeHide:"h",
    q:`${p.name} earns ${qp("pay", fmt$(r))} an hour. Last week ${p.name} was paid ${qp("pay", fmt$(pay))}.`,
    ask:`How many hours did ${p.name} work last week?`,
    steps:[ step("num", { cat:"em-back", fields:[ fHours("Hours =", H) ],
      why:() => `${eqS(`${fmt$(pay)} ÷ ${fmt$(r)} = ${H}`)} hours. Check: ${eqS(`${H} × ${fmt$(r)} = ${fmt$(pay)}`)}.` }) ],
    tokens:tokHours(H) });
}
function qBackRate(lv){
  const p = who(), r = rateE(), H = pick([30, 32, 35, 36, 37, 38, 40]), pay = r * H;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day:"wk", W:H, payC:pay, custom:"backRate" }, probeHide:"p",
    q:`${p.name} was paid ${qp("pay", fmt$(pay))} for ${qp("hrs", `${H} hours`)} of work.`,
    ask:`What is ${p.name}'s hourly rate?`,
    steps:[ step("num", { cat:"em-back", fields:[ fMoney("Rate =", r, { unit:"an hour" }) ],
      why:() => `${eqS(`${fmt$(pay)} ÷ ${H} = ${fmt$(r)}`)} an hour.` }) ],
    tokens:tokMoney(r) });
}
function qBackPen(lv){
  const p = who(), day = pick(["sat", "sun", "ph"]), d = DAYS[day], m = d.m, W = 2 * R(2, 4), P = W * m, r = rateF(), pay = r * P;
  return item({ mq:{ name:p.name, job:p.job, rateC:r, kind:"day", day, W, payC:pay, custom:"backPen" }, probeHide:"p",
    q:`${d.plural} pay ${qp(d.cls, d.word)}. ${p.name} was paid ${qp("pay", fmt$(pay))} for ${qp("hrs", dayShift(day, W))}.`,
    ask:`What is ${p.name}'s ordinary hourly rate?`,
    steps:[ step("num", { cat:"em-back", fields:[ fMoney("Rate =", r, { unit:"an hour", wrongs:[{ v:pay / W, msg:`That divides by the ${W} hours worked, which gives the ${d.word} rate. Divide by the ${fh(P)} PAID hours for the ordinary rate.` }] }) ],
      why:() => `${W} hours at ${d.word} are ${eqS(`${W} × ${mStr(m)} = ${fh(P)}`)} paid hours. ${eqS(`${fmt$(pay)} ÷ ${fh(P)} = ${fmt$(r)}`)} an hour.` }) ],
    tokens:tokMoney(r) });
}
function backOTWhy(q, P){
  const r = q.rateC, base = q.base, rest = q.payC - base * r, W = q.W;
  let s = q.equal ? `The salary pays ${eqS(`${fmt$(q.salaryC)} ÷ 52 = ${fmt$(q.payC)}`)} a week. ` : "";
  s += `The first ${base} hours earn ${eqS(`${base} × ${fmt$(r)} = ${fmt$(base * r)}`)}. That leaves ${eqS(`${fmt$(q.payC)} − ${fmt$(base * r)} = ${fmt$(rest)}`)}, which is ${eqS(`${fmt$(rest)} ÷ ${fmt$(r)} = ${fh(P - base)}`)} paid hours. `;
  if(q.tiers.length > 1){ const n1 = q.tiers[0].n; s += `The first ${n1} overtime hours give ${fh(n1 * 1.5)} paid hours; the other ${fh(P - base - n1 * 1.5)} paid hours at double time are ${W - base - n1} hours. So ${base} + ${n1} + ${W - base - n1} = ${W} hours.`; }
  else s += `Each overtime hour is 1½ paid hours: ${eqS(`${fh(P - base)} ÷ 1½ = ${W - base}`)}. So ${base} + ${W - base} = ${W} hours.`;
  return s;
}
function qBackOT(lv, equal){
  const p = who(), base = 38, tiers = equal && Math.random() < .45 ? TIER2(2) : TIER1(), r = equal ? 200 * R(12, 24) : rateF();
  const e = tiers.length > 1 ? 2 + R(1, 4) : 2 * R(1, 4), W = base + e;
  const mq = { name:p.name, job:p.job, rateC:r, kind:"ot", base, tiers, W, custom:"backOT", equal:!!equal };
  const P = paidOfQ(mq, W); mq.payC = r * P;
  if(equal) mq.salaryC = 52 * mq.payC;
  const q = equal
    ? `${p.name} is offered a salary of ${qp("salp", fmt$(mq.salaryC))} a year, or a wage of ${qp("pay", fmt$(r))} an hour. ${otRule(base, tiers)}`
    : `${p.name} earns ${qp("pay", fmt$(r))} an hour. ${otRule(base, tiers)} Last week ${p.name} was paid ${qp("pay", fmt$(mq.payC))}.`;
  return item({ mq, q, probeHide:"h",
    ask:equal ? `How many hours would ${p.name} need to work in a week for the wage to pay the same as the salary?` : `How many hours did ${p.name} work last week?`,
    steps:[ step("num", { cat:equal ? "em-compare" : "em-back", fields:[ fHours("Hours worked =", W, "hours", { wrongs:[{ v:P, msg:`That is the PAID hours (pay ÷ rate). Overtime hours count for more than 1 paid hour, so fewer hours were worked.` }] }) ],
      why:() => backOTWhy(mq, P) }) ],
    tokens:tokHours(W) });
}

/* --- salary or wage: which pays more, and by how much? --- */
function qCompare(lv){
  const p = who(), base = 38, r = 200 * R(12, 26), tiers = TIER1();
  const mq = { name:p.name, job:p.job, rateC:r, kind:"ot", base, tiers };
  let cross, W;
  do { cross = base + R(2, 8); W = base + R(1, 10); } while(W === cross);
  mq.W = W; mq.cross = cross; mq.salaryC = Math.round(52 * r * paidOfQ(mq, cross));
  const sw = mq.salaryC / 52, wage = r * paidOfQ(mq, W), diff = wage - sw;
  const say = d => Math.abs(d) < .5 ? "They pay the same" : `The ${d > 0 ? "wage" : "salary"}, by ${fmt$(Math.abs(d))}`;
  const cand = [ say(diff), say(-diff), say(W * r - sw), say(W * r * 1.5 - sw), say(wage - mq.salaryC / 48), say(diff > 0 ? diff + r : diff - r) ];
  const opts = [{ h:cand[0], ok:true }];
  for(const c of cand.slice(1)) if(opts.length < 4 && !opts.some(o => o.h === c)) opts.push({ h:c, ok:false });
  return item({ mq,
    q:`${p.name} is offered a salary of ${qp("salp", fmt$(mq.salaryC))} a year, or a wage of ${qp("pay", fmt$(r))} an hour. ${otRule(base, tiers)}`,
    ask:`In ${qp("hrs", `${aN(W)} ${W}-hour week`)}, which job pays more, and by how much?`,
    steps:[ step("mc", { cat:"em-compare", opts:shuffle(opts),
      why:() => `The salary pays ${eqS(`${fmt$(mq.salaryC)} ÷ 52 = ${fmt$(sw)}`)} a week. The wage: ${otWhy(base, tiers, W, r)} ${say(diff)}.` }) ],
    tokens:[fmt$(Math.abs(diff)), fmt$(wage), "more for the wage", "more for the salary"] });
}

/* --- spot the mistake --- */
function qMistake(lv, kind){
  const p = who(kind === "sal48"), n = p.name;
  let mq, q, working, opts, cat = "em-mistake";
  if(kind === "sunAdd"){
    const W = R(4, 8), r = rateF();
    mq = { name:n, job:p.job, rateC:r, kind:"day", day:"sun", W };
    q = `${n} worked ${qp("hrs", `${W} hours on a Sunday`)}. Sundays pay ${qp("sun", "double time")} and the ordinary rate is ${qp("pay", fmt$(r))} an hour. ${n} worked out the pay like this:`;
    working = `${W} + 2 = ${W + 2} hours<br>${W + 2} × ${fmt$(r)} = ${fmt$((W + 2) * r)}`;
    opts = [ { h:`Double time doubles the hours: ${W} hours are ${2 * W} paid hours, not ${W + 2}.`, ok:true },
             { h:`Double time means adding $2 to the hourly rate.` },
             { h:`${n} should have done ${W} × ${fmt$(r)} only.` },
             { h:`Nothing: ${fmt$((W + 2) * r)} is right.` } ];
  } else if(kind === "otAll"){
    const base = 38, e = R(2, 5), W = base + e, r = rateF();
    mq = { name:n, job:p.job, rateC:r, kind:"ot", base, tiers:TIER1(), W };
    q = `${n} earns ${qp("pay", fmt$(r))} an hour. Overtime after ${base} hours pays ${qp("sat", "time-and-a-half")}. For a ${W}-hour week, ${n} wrote:`;
    working = `${fmt$(r)} × 1½ = ${fmt$(r * 1.5)}<br>${W} × ${fmt$(r * 1.5)} = ${fmt$(W * r * 1.5)}`;
    opts = [ { h:`Only the ${e} hours after ${base} are overtime. The first ${base} hours are paid at ${fmt$(r)}.`, ok:true },
             { h:`Overtime should be double time, not time-and-a-half.` },
             { h:`${n} should have added ${fmt$(r * 1.5)} once, for the overtime.` },
             { h:`Nothing: in an overtime week every hour is paid at time-and-a-half.` } ];
  } else if(kind === "month4"){
    const wk = 6000 * R(16, 40), sal = wk * 52;
    mq = { name:n, job:p.job, kind:"sal", type:"w2m", salaryC:sal, rateC:wk, months:true };
    q = `${n} is paid ${qp("pay", fmt$(wk))} a week. ${n} worked out the monthly pay like this:`;
    working = `4 × ${fmt$(wk)} = ${fmt$(4 * wk)} a month`;
    opts = [ { h:`A month is more than 4 weeks (52 ÷ 12 = 4⅓). Find the year, 52 × ${fmt$(wk)}, then divide by 12.`, ok:true },
             { h:`A month is 5 weeks, so it should be 5 × ${fmt$(wk)}.` },
             { h:`${n} should have divided ${fmt$(wk)} by 4.` },
             { h:`Nothing: a month is exactly 4 weeks.` } ];
  } else if(kind === "tier2"){
    const base = 38, n1 = 2, e = n1 + R(1, 3), W = base + e, r = rateF();
    mq = { name:n, job:p.job, rateC:r, kind:"ot", base, tiers:TIER2(n1), W };
    q = `${n} earns ${qp("pay", fmt$(r))} an hour. ${otRule(base, TIER2(n1))} For a ${W}-hour week, ${n} wrote:`;
    working = `${base} × ${fmt$(r)} = ${fmt$(base * r)}<br>${e} × ${fmt$(r * 2)} = ${fmt$(e * r * 2)}<br>Pay = ${fmt$(base * r + e * r * 2)}`;
    opts = [ { h:`Only the overtime after the first ${n1} hours is double time. The first ${n1} overtime hours are paid at ${fmt$(r * 1.5)}.`, ok:true },
             { h:`All ${W} hours should be paid at double time.` },
             { h:`The first ${base} hours should be paid at time-and-a-half.` },
             { h:`Nothing: all overtime is double time.` } ];
  } else {
    const wk = 6000 * R(16, 40), sal = wk * 52;
    mq = { name:n, job:p.job, kind:"sal", type:"week", salaryC:sal, rateC:wk, months:false };
    q = `${n} is ${an(p.job)} on a salary of ${qp("pay", fmt$(sal))} a year. ${n} worked out the weekly pay like this:`;
    working = `12 × 4 = 48 weeks in a year<br>${fmt$(sal)} ÷ 48 = ${fmt$(sal / 48)} a week`;
    opts = [ { h:`A year is 52 weeks, not 12 × 4 = 48. Divide by 52.`, ok:true },
             { h:`${n} should have divided by 12, not 48.` },
             { h:`${n} should have divided by 365.` },
             { h:`Nothing: 48 weeks is right.` } ];
  }
  const right = opts[0].h;
  return item({ mq, q, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat, opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ] });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Pay for a shift or a week at an hourly rate, and a salary as weekly, fortnightly or yearly pay. Friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Saturdays, Sundays and public holidays: paid hours and penalty rates. Monthly pay, working back to the hours, and a first overtime week." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Overtime weeks (one with two tiers), timesheets, why a month is not 4 weeks, and finding the hourly rate. Any cents." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Two-tier overtime, salary or wage, working backwards from the pay, and a mistake to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
function buildPaper(level){
  USED = new Set();
  const L = level;
  if(level === "sweet") return [ qHourly(L, "shift"), qHourly(L, "week"), qSal(L, "w2f", true), qHourly(L, "shift"), qSal(L, "week", true),
    qHourly(L, "week"), qSal(L, "w2y", true), qHourly(L, "shift", { rate:rateF() }), qSal(L, "fort", true), qHourly(L, "week") ];
  if(level === "mild"){
    const pd = shuffle(["sat", "sun", "ph"]);
    return [ qPen(L, "sat", true), qPaid(L, pick(["sat", "sun"])), qPen(L, "sun", true), qPenRate(L, pd[0]), qSal(L, "month", true),
      qBackHours(L), qPen(L, "ph", true), qOT(L, { friendly:true }), qSal(L, "w2m", true), qMistake(L, "sunAdd") ];
  }
  if(level === "medium") return [ qOT(L, {}), qSheet(L, true), qPen(L, pick(["sat", "ph"]), false), qSal(L, "diff", true), qBackRate(L),
    qOT(L, { base:40 }), qSheet(L, false), qSal(L, "fort", false), qOT(L, { n1:2 }), qMistake(L, pick(["otAll", "month4"])) ];
  return [ qOT(L, { n1:2 }), qBackPen(L), qSheet(L, false, true), qCompare(L), qSal(L, "diff", false),
    qBackOT(L, false), qOT(L, { n1:3 }), qBackOT(L, true), qSal(L, "w2m", false), qMistake(L, pick(["tier2", "sal48"])) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
function parseNum(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase()
    .replace(/^\$\s*/, "").replace(/\s*(paid hours?|hours?|hrs?|h|dollars?|an hour|per hour|\/h|a week|weeks?)\.?$/, "")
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
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 385.50." : "Type a number of hours, like 15." };
  if(f.mode === "money"){
    const c = v * 100;
    if(dpOf(raw) > 2 && Math.abs(c - f.ans) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(moneyOK(c, f.ans)) return { ok:true };
    if(f.ans >= 1000 && Math.abs(v - Math.round(f.ans)) < .5) return { nudge:"That looks like cents. Give the answer in dollars, like 1254.50." };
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
const cur = () => Q.items[Q.i];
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
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*=\s*$/, ""))}${f.mode === "money" ? " in dollars" : " in hours"}"><span class="unit">${f.unit}</span></label>`;
  }).join("") + `</div>`;
  return `<div class="mcList">` + s.opts.map((o, i) => {
    const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    const show = locked && o.ok ? " right" : "";
    return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
  }).join("") + `</div>`;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.table) h += `<div class="sheetBox">${sheetHTML()}</div>`;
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
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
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
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); drawModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.earningMoneyQuiz.calc";
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["=", "eq", "eq full"]
  ];
  /* recursive descent: + − × ÷, brackets, Ans, implicit × (3(4)) — no eval */
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= prim(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } return prim(); }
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
      if(shown != null){ expr = /^[+−×÷]$/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(){
    const v = value(); if(v == null || !lastInput || lastInput.readOnly) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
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
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":"." };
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
const CAT_NAMES = { "em-hourly":"Pay at an hourly rate", "em-period":"Pay periods (52 weeks in a year)", "em-month":"A month is not 4 weeks",
  "em-penalty":"Penalty rates", "em-paid":"Paid hours", "em-overtime":"Overtime", "em-overtime2":"Overtime with two tiers", "em-sheet":"Timesheets",
  "em-back":"Working backwards", "em-compare":"Salary or wage", "em-mistake":"Spot the mistake" };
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
window.__EMQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, get ST(){ return ST; }, get PT(){ return ptList(); }, get DL(){ return DL; },
  paidOfQ, fmt$, fh, get MQ(){ return MQ; } };
})();
