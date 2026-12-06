/* =====================================================================
   LEAVE LOADING — STUDENT QUIZ (2026-12-07)         built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/leave-loading-quiz/quiz-src.js + the teaching tool's engine
   (tools/tool-shell/src/leave-loading.html), joined by
   tools/leave-loading-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   The Simple Interest quiz's pattern: the card on the left is ONE question
   and ONE answer space; the panel on the right is THE MODEL — the teaching
   tool's own number lines for that question (a normal week from the hourly
   rate, the normal pay for the weeks of leave, then a percentage of it),
   every step (Show me ▸ / ◀), and a marker the student can DRAG along the
   lines. The model never shows the answer until the question is settled.
   Working backwards has models of its own (buildBack), made from the same
   parts: a percentage back to 100%, a count shared back to one, how many.

   The ladder (MA5-FIN-C-01, earning money: leave loading):
     Sweet   a weekly pay, 4 weeks, 17.5%: the loading and the holiday pay.
     Mild    fortnightly pay, an hourly rate for a 38-hour week, a salary,
             other weeks, the year's income, a mistake to spot.
     Medium  any cents, other rates and hours, two jobs to compare, a first
             look at working back to the weekly pay, a mistake.
     Spicy   working back to the weekly pay (from the loading or the holiday
             pay), the hourly rate, the salary, the rate and the weeks.

   The CALCULATOR is a switch in the top bar (or C); ?calc=0 takes it away.
   Marking as the other quizzes: only the FIRST check scores; Next on an
   unanswered question counts it as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"leave-loading-student-quiz", title:"Leave Loading", mastery:"leave-loading" };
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
  set:{ bench:true, strat:true, oneLine:true, friendly:true, ask:"mix", weeks:"four", rate:"usual", pay:"week", mode:"wk" }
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
const GRAPH_WORDS = /\s*(On the graph|That is the gradient)[\s\S]*$/;
function buildModel(){
  const q = S.q;
  if(q.back) buildBack(q); else buildSteps();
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
   The tool's own maker (makeQ) chooses the numbers for every question that
   goes forwards, so a question here is one the class could have met on the
   board. Working backwards (to the pay, the hourly rate, the salary, the
   rate or the weeks) has its own model, built below from the same parts.
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
const $p = v => qp("pay", fmt$(v)), pcp = R => qp("pct", pcS(R)), wkp = W => qp("cnt", U(W, WEEK));
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:1, q:"", ask:"", extra:"", working:"", tokens:[], probeHide:null }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
const keepW = ws => ws.filter(w => w && w.on !== false && isFinite(w.v));
const dropEq = (ans, o, tol) => { o = o || {}; if(o.wrongs) o.wrongs = o.wrongs.filter(w => Math.abs(w.v - ans) >= tol); return o; };
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans, pre:"$", unit:"" }, dropEq(ans, o, 1));
const fNum = (lab, ans, unit, o) => Object.assign({ lab, mode:"num", ans, pre:"", unit }, dropEq(ans, o, 1e-6));
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"%" }, dropEq(ans, o, 1e-6));
const fracC = v => Math.abs(v - Math.round(v)) > 1e-6;
const toCent = c => fracC(c) ? " Give your answer to the nearest cent." : "";
const res = v => `${fracC(v) ? "≈" : "="} ${r$(v)}`;
const mTok = v => [fmt$(v), r$(v)];
const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
const sigOf = q => [q.per, q.pay, q.hrs, q.W, q.R, q.find].join("|");
/* the tool's maker, with the paper's own rules on top. o = { per, find, f, weeks, rate, ok } */
function gen(o){
  S.set.friendly = o.f !== false; S.set.mode = o.per === "year" ? "sal" : "wk";
  S.set.ask = o.find || "mix"; S.set.weeks = o.weeks || "four"; S.set.rate = o.rate || "usual";
  let q;
  for(let t = 0; t < 500; t++){
    q = makeQ(o.per || "week");
    if(o.find) { q.find = o.find; prep(q); }
    if(o.ok && !o.ok(q)) continue;
    const k = sigOf(q);
    if(USED.has(k) && t < 400) continue;
    USED.add(k); return q;
  }
  return q;
}
/* the pay as the question gives it */
const payWords = q => q.per === "year" ? `earns a salary of ${$p(q.pay)} a year`
  : q.per === "hour" ? `earns ${$p(q.pay)} an hour for a ${qp("hrs", cnt(q.hrs) + "-hour")} week`
  : `earns ${$p(q.pay)} a ${q.per}`;
const loadWords = q => `Leave loading is ${pcp(q.R)} of the normal pay for the leave.`;
const weeklyWhy = q => q.per === "week" ? "" : q.per === "fortnight" ? `A week: ${eqS(`${fmt$(q.pay)} ÷ 2 = ${fmt$(q.weekly)}`)}. `
  : q.per === "hour" ? `A week: ${eqS(`${cnt(q.hrs)} × ${fmt$(q.pay)} = ${fmt$(q.weekly)}`)}. ` : `A week: ${eqS(`${fmt$(q.pay)} ÷ 52 ${res(q.weekly)}`)}. `;
const leaveWhy = q => q.W === 1 ? "" : `Normal pay for the leave: ${eqS(`${q.W} × ${fmt$(q.weekly)} = ${fmt$(q.leave)}`)}. `;
const Lwhy = q => `${weeklyWhy(q)}${leaveWhy(q)}The loading: ${eqS(`${dec(q.R / 100)} × ${n$(q.leave)} ${res(q.L)}`)}.`;
const catOf = q => q.find === "Y" ? "ll-year" : q.per === "hour" ? "ll-hourly" : q.per === "year" ? "ll-salary" : q.find === "H" ? "ll-holiday" : "ll-loading";

/* ---- forwards: the loading, the holiday pay, the year's income ---- */
function itemFor(q){
  const n = q.name, wk = q.weekly, oneL = wk * q.R / 100;
  const text = `${n} ${payWords(q)} and takes ${wkp(q.W)} of annual leave. ${loadWords(q)}`;
  const commonL = [
    { v:oneL, on:q.W > 1, msg:`That is the loading for 1 week. ${n} takes ${U(q.W, WEEK)} of leave.` },
    { v:wk * q.W * q.R, msg:`That multiplies by ${dec(q.R)}. ${pcS(q.R)} as a decimal is ${dec(q.R / 100)}.` },
    { v:q.pay * q.W * q.R / 100, on:q.per === "fortnight", msg:`That uses the fortnightly pay as a week's pay. A fortnight is 2 weeks: a week's pay is ${fmt$(wk)}.` },
    { v:q.pay * q.W * q.R / 100, on:q.per === "hour", msg:`That uses the hourly rate as a week's pay. A week is ${cnt(q.hrs)} hours: ${fmt$(wk)}.` },
    { v:q.pay * q.R / 100, on:q.per === "year", msg:`That is ${pcS(q.R)} of the whole salary. The loading is only on the pay for the ${U(q.W, WEEK)} of leave.` },
    { v:q.pay / 48 * q.W * q.R / 100, on:q.per === "year", msg:`That takes a year as 48 weeks. There are 52 weeks in a year.` },
    { v:q.pay / 12 / 4 * q.W * q.R / 100, on:q.per === "year", msg:`That takes a month as 4 weeks. Use the 52 weeks in a year: ${fmt$(q.pay)} ÷ 52.` } ];
  let ask, field, why;
  if(q.find === "H"){
    ask = `What is ${n}'s ${qp("ask", "total holiday pay")}?${toCent(q.H)}`;
    field = fMoney("Holiday pay =", q.H, { wrongs:keepW([
      { v:q.L, msg:`That is the loading only. Holiday pay is the normal pay for the leave with the loading on top.` },
      { v:q.leave, msg:`That is the normal pay only. The loading goes on top.` },
      { v:q.leave + oneL, on:q.W > 1, msg:`That adds the loading for 1 week. The loading is on all ${U(q.W, WEEK)} of leave.` },
      { v:q.leave * (1 + q.R / 10), msg:`That multiplies by ${dec(1 + q.R / 10)}. ${pcS(100 + q.R)} as a decimal is ${dec(1 + q.R / 100)}.` },
      ...commonL.slice(2).map(w => Object.assign({}, w, { v:w.v * (100 + q.R) / q.R })) ]) });
    why = () => `${weeklyWhy(q)}${leaveWhy(q)}With the loading: ${eqS(`${dec(1 + q.R / 100)} × ${n$(q.leave)} ${res(q.H)}`)}. (Or ${fmt$(q.leave)} + ${r$(q.L)}.)`;
  } else if(q.find === "Y"){
    ask = `What is ${n}'s ${qp("ask", "income for the year")}, with the loading?${toCent(q.Y)}`;
    field = fMoney("Income =", q.Y, { wrongs:keepW([
      { v:q.L, msg:`That is the loading only. Add it to the salary.` },
      { v:q.pay * (1 + q.R / 100), msg:`That puts ${pcS(q.R)} on the whole salary. The loading is only on the pay for the ${U(q.W, WEEK)} of leave.` },
      { v:q.pay + q.leave + q.L, msg:`That adds the leave pay again. The weeks of leave are already part of the 52: only the loading is extra.` },
      { v:q.pay + oneL, on:q.W > 1, msg:`That adds the loading for 1 week. The loading is on all ${U(q.W, WEEK)}.` } ]) });
    why = () => `${Lwhy(q)} The year: ${eqS(`${fmt$(q.pay)} + ${r$(q.L)} ${res(q.Y)}`)}.`;
  } else {
    ask = `How much ${qp("ask", "leave loading")} is ${n} paid?${toCent(q.L)}`;
    field = fMoney("Loading =", q.L, { wrongs:keepW([
      { v:q.H, msg:`That is the holiday pay. The question asks for the loading only.` }, ...commonL ]) });
    why = () => Lwhy(q);
  }
  return item({ mq:q, q:text, ask, steps:[ step("num", { cat:catOf(q), fields:[ field ], why }) ], tokens:mTok(q.ans) });
}
function qF(o){ return itemFor(gen(o)); }

/* ---- backwards: models built from the engine's parts ---- */
/* a scene's first known point: p pairs with v (and sets the scene's rate) */
function startAt(sc, p, v, o){
  sc.rate = v / p; sc.i0 = ST.length; sc.gradIdx = sc.i0;
  const z = pt(sc, 0), a = pt(sc, p); z.sP = z.sH = sc.i0; a.sP = a.sH = sc.i0; a.anchor = !!o.anchor; a.rate = !!o.rate;
  ST.push({ sc:sc.n, ph:o.hand ? "hand" : "one", t:o.t, btn:o.btn || "Start", cam:o.cam, gx:sc.gx0, m:o.m || `${Mp(sc, p)}${AR}${P$(v)}`, tip:o.tip });
}
/* a percentage back to 100%: R% pairs with v, ÷R to 1%, ×100 to the whole */
function pctBack(sc, R, v, o){
  const camR = Math.max(MIN_CAM, R * 1.3), u = v / R;
  startAt(sc, R, v, { hand:o.hand, btn:o.btn, cam:camR, t:o.t, tip:o.tip, rate:true });
  sc.target = { p:100, ts:"?", hs:"100%", from:sc.i0 };
  if(R !== 1) pushMove(sc, { from:R, to:1, kind:"div", k:R }, { t:"1%", top:`÷${dec(R)}`, bot:`÷${dec(R)}`, cam:Math.max(MIN_CAM, R > 100 ? 2.7 : camR), late:R > 100,
    m:`${Mp(sc, 1)}${AR}${P$(v)} ÷ ${X(dec(R))} = ${P$(u)}`, tip:`${pcS(R)} shrinks to 1%, so divide both lines by ${dec(R)}: 1% is ${fmt$(u)}.` });
  pushMove(sc, { from:1, to:100, kind:"mul", k:100 }, { t:"100%", top:"×100", bot:"×100", cam:CAM_C,
    m:`${Mp(sc, 100)}${AR}${P$(u)} × ${X(100)} = ${o.green ? A$(u * 100) : P$(u * 100)}`, tip:`The whole is 100 lots of 1%. Multiply both lines by 100: ${o.what} is ${fmt$(u * 100)}.` });
  pt(sc, 100).ans = !!o.green; sc.ansP = 100;
}
/* a count shared back to one: N lots pair with v, ÷N to 1 lot */
function shareBack(sc, N, v, o){
  const cam = Math.max(sc.minCam, N * 1.18);
  startAt(sc, N, v, { hand:o.hand, btn:o.btn, cam, t:o.t, tip:o.tip, anchor:true });
  sc.target = { p:1, ts:"?", hs:sc.hl(1), from:sc.i0 };
  const one = v / N, late = N > 12;
  pushMove(sc, { from:N, to:1, kind:"div", k:N }, { t:`One ${sc.unit.one}`, top:`÷${cnt(N)}`, bot:`÷${cnt(N)}`, late, cam:late ? Math.max(sc.minCam, 2.7) : cam,
    m:`${Mp(sc, 1)}${AR}${P$(v)} ÷ ${X(cnt(N))} = ${o.green ? A$(one) : P$(one)}${o.green ? nc(one) : ""}`, tip:`${U(N, sc.unit)} shrink to 1 ${sc.unit.one}, so divide both lines by ${cnt(N)}: ${o.what} is ${fmt$(one)}.` });
  pt(sc, 1).ans = !!o.green; sc.ansP = 1;
}
/* how many lots make T: 1 lot pairs with r1, ×N to T (the answer is N, written when the question is settled) */
function howMany(sc, N, r1, T, o){
  startAt(sc, 1, r1, { hand:o.hand, btn:o.btn, cam:Math.max(sc.minCam, 2.7), t:o.t, tip:o.tip, rate:true });
  sc.target = { p:N, ts:fmt$(T), tsCol:"var(--pay)", hs:"?", from:sc.i0 };
  pushMove(sc, { from:1, to:N, kind:"mul", k:N }, { t:o.last, top:`×${cnt(N)}`, bot:`×${cnt(N)}`, cam:Math.max(sc.minCam, N * 1.18),
    m:`${Mp(sc, N)}${AR}${P$(r1)} × ${X(cnt(N))} = ${A$(T)}`, tip:o.lastTip });
  pt(sc, N).ans = true; sc.ansP = N;
}
const WEEKU = WEEK;
function buildBack(q){
  ST = [{ ph:"card", t:"The question", sc:0, cam:MIN_CAM }];
  SC = []; S.hands = []; S.carries = []; S.sumIdx = S.lineIdx = -1; S.kept = [];
  const R = q.R, W = q.W, b = q.back;
  if(b === "rate" || b === "weeks"){
    if(b === "rate"){
      /* the normal pay for the leave first, then: how many 1% make the loading? */
      const A = SC[0] = scene(0, { type:"cnt", unit:WEEKU, tag:"1 · Normal pay for the leave", gx0:niceX(Math.max(W, 3)) });
      const B = SC[1] = scene(1, { type:"pct", tag:"2 · What percentage is the loading?" });
      cntScene(A, { r1:q.weekly, N:W, green:false, t:"One week", tip:`${q.name}'s normal pay is ${fmt$(q.weekly)} a week, so 1 week pairs with ${fmt$(q.weekly)}.`, tail:v => ` So the normal pay for the leave is ${fmt$(v)}.` });
      const h = handOver({ pa:W, pb:100, v:q.leave, cap:"the whole: 100%" });
      startAt(B, 100, q.leave, { hand:true, btn:"100%", cam:CAM_C, t:"That pay is 100%", anchor:true, tip:`The loading is a percentage of that pay, so ${fmt$(q.leave)} is the whole: 100% pairs with it.` });
      B.target = { p:R, ts:fmt$(q.L), tsCol:"var(--pay)", hs:"?", from:B.i0 };
      pushMove(B, { from:100, to:1, kind:"div", k:100 }, { t:"1%", top:"÷100", bot:"÷100", late:true, cam:Math.max(2.7, R * 1.3),
        m:`${Mp(B, 1)}${AR}${P$(q.leave)} ÷ ${X(100)} = ${P$(q.leave / 100)}`, tip:`1% is one hundredth of 100%: ${fmt$(q.leave / 100)}.` });
      pushMove(B, { from:1, to:R, kind:"mul", k:R }, { t:"How many 1%?", top:`×${dec(R)}`, bot:`×${dec(R)}`, cam:Math.max(2.7, R * 1.3),
        m:`${Mp(B, R)}${AR}${P$(q.leave / 100)} × ${X(dec(R))} = ${A$(q.L)}`, tip:`How many lots of ${fmt$(q.leave / 100)} make ${fmt$(q.L)}? ${n$(q.L)} ÷ ${n$(q.leave / 100)} = ${dec(R)}, so the loading is ${pcS(R)}.` });
      pt(B, R).ans = true; B.ansP = R;
      keep(h, Mp(A, W), q.leave);
    } else {
      /* one week's loading first, then: how many weeks make the loading? */
      const A = SC[0] = scene(0, { type:"pct", tag:"1 · One week's loading" });
      const B = SC[1] = scene(1, { type:"cnt", unit:WEEKU, tag:"2 · How many weeks?", gx0:niceX(Math.max(W, 3)) });
      pctScene(A, { whole:q.weekly, R, green:false, t:"A week's pay is 100%", tip:`The loading on one week is ${pcS(R)} of a week's pay, so ${fmt$(q.weekly)} is the whole: 100% pairs with it.`, tail:v => ` So each week of leave earns ${fmt$(v)} of loading.` });
      const w1 = q.weekly * R / 100, h = handOver({ pa:R, pb:1, v:w1, cap:"every week" });
      howMany(B, W, w1, q.L, { hand:true, btn:"1 week", t:"That is one week", tip:`Every week of leave earns the same ${fmt$(w1)} of loading. 1 week pairs with ${fmt$(w1)}: weeks and loading stay in proportion.`,
        last:"How many weeks?", lastTip:`How many lots of ${fmt$(w1)} make ${fmt$(q.L)}? ${n$(q.L)} ÷ ${n$(w1)} = ${W}, so ${q.name} takes ${U(W, WEEKU)} of leave.` });
      keep(h, `<span class="cR">1 week's loading</span>`, w1);
    }
  } else {
    /* back to the normal pay for the leave (100%), then share it over the weeks (and the hours, or up to the year) */
    const fromH = b === "wkH", P0 = fromH ? 100 + R : R, V0 = fromH ? q.H : q.L;
    const A = SC[0] = scene(0, { type:"pct", tag:"1 · Back to the normal pay" });
    const B = SC[1] = scene(1, { type:"cnt", unit:WEEKU, tag:"2 · Shared over the weeks", gx0:niceX(Math.max(W, 3)) });
    pctBack(A, P0, V0, { t:fromH ? `${pcS(P0)} is ${fmt$(V0)}` : `${pcS(R)} is ${fmt$(V0)}`,
      tip:fromH ? `Holiday pay is the normal pay (100%) with the ${pcS(R)} loading on top: ${pcS(P0)} of the normal pay. So ${pcS(P0)} pairs with ${fmt$(V0)}.`
                : `The loading is ${pcS(R)} of the normal pay for the leave, so ${pcS(R)} pairs with ${fmt$(V0)}. The normal pay is the whole: 100%.`,
      what:"the normal pay for the leave" });
    const h = handOver({ pa:100, pb:W, v:q.leave, cap:`${U(W, WEEKU)} of leave` });
    keep(h, `<span class="cR">100%</span>`, q.leave);
    if(b === "sal"){
      startAt(B, W, q.leave, { hand:true, btn:U(W, WEEKU), cam:Math.max(B.minCam, W * 1.18), t:`That is ${U(W, WEEKU)}`, anchor:true,
        tip:`The normal pay for the leave is ${U(W, WEEKU)} of pay: ${U(W, WEEKU)} pair with ${fmt$(q.leave)}. A new proportional relationship, pay against weeks.` });
      B.target = { p:52, ts:"?", hs:"52 weeks", from:B.i0 };
      pushMove(B, { from:W, to:1, kind:"div", k:W }, { t:"One week", top:`÷${W}`, bot:`÷${W}`, cam:Math.max(B.minCam, W * 1.18),
        m:`${Mp(B, 1)}${AR}${P$(q.leave)} ÷ ${X(W)} = ${P$(q.weekly)}`, tip:`Divide both lines by ${W}: a week's pay is ${fmt$(q.weekly)}.` });
      pushMove(B, { from:1, to:52, kind:"mul", k:52 }, { t:"A year", top:"×52", bot:"×52", cam:61,
        m:`${Mp(B, 52)}${AR}${P$(q.weekly)} × ${X(52)} = ${A$(q.pay)}`, tip:`A year is 52 weeks. Multiply both lines by 52: the salary is ${fmt$(q.pay)}.` });
      pt(B, 52).ans = true; B.ansP = 52;
    } else if(b === "hr"){
      const C = SC[2] = scene(2, { type:"cnt", unit:HOUR, tag:"3 · Shared over the hours", gx0:niceX(q.hrs) });
      shareBack(B, W, q.leave, { hand:true, btn:U(W, WEEKU), t:`That is ${U(W, WEEKU)}`, what:"a week's pay",
        tip:`The normal pay for the leave is ${U(W, WEEKU)} of pay: ${U(W, WEEKU)} pair with ${fmt$(q.leave)}. A new proportional relationship, pay against weeks.` });
      const h2 = handOver({ pa:1, pb:q.hrs, v:q.weekly, cap:`${cnt(q.hrs)} hours` });
      keep(h2, Mp(B, 1), q.weekly);
      shareBack(C, q.hrs, q.weekly, { hand:true, btn:`${cnt(q.hrs)} hours`, t:`A week is ${cnt(q.hrs)} hours`, green:true, what:"the hourly rate",
        tip:`A normal week is ${cnt(q.hrs)} hours, so ${cnt(q.hrs)} hours pair with ${fmt$(q.weekly)}. A new proportional relationship, pay against hours.` });
    } else {
      shareBack(B, W, q.leave, { hand:true, btn:U(W, WEEKU), t:`That is ${U(W, WEEKU)}`, green:true, what:"a week's pay",
        tip:`The normal pay for the leave is ${U(W, WEEKU)} of pay: ${U(W, WEEKU)} pair with ${fmt$(q.leave)}. A new proportional relationship, pay against weeks.` });
    }
  }
  closeScenes();
  S.ans = q.ans;
}
/* the questions themselves: the numbers come forwards from the tool's maker, then the question asks for one of them */
function qBack(b, f){
  const per = b === "hr" ? "hour" : b === "sal" ? "year" : "week";
  const q = gen({ per, f, find:b === "wkH" ? "H" : "L", weeks:b === "weeks" || b === "rate" || !f ? "mix" : "four", rate:b === "rate" ? "mix" : (f ? "usual" : pick(["usual", "mix"])),
    ok:q => cents(q.L) && cents(q.H) && cents(q.weekly) && (b !== "weeks" || (cents(q.weekly * q.R / 100) && q.W >= 2)) && (b !== "rate" || (q.R !== 17.5 || Math.random() < .4)) });
  q.back = b; q.hideLast = b === "rate" || b === "weeks";
  const n = q.name, givenL = `${n}'s leave loading for ${wkp(q.W)} of annual leave is ${$p(q.L)}.`;
  let text, ask, field, why, tokens, ph;
  if(b === "wk" || b === "wkH"){
    text = b === "wkH" ? `${n} takes ${wkp(q.W)} of annual leave and is paid ${$p(q.H)} in holiday pay, which includes a leave loading of ${pcp(q.R)}.`
                      : `${givenL} The loading is ${pcp(q.R)} of the normal pay for the leave.`;
    ask = `What is ${n}'s ${qp("ask", "normal weekly pay")}?`;
    field = fMoney("Weekly pay =", q.weekly, { wrongs:keepW([
      { v:b === "wkH" ? q.H / q.W : q.L / q.W, msg:b === "wkH" ? `That shares the holiday pay over the weeks, but it includes the loading. Take the ${pcS(100 + q.R)} back to 100% first.` : `That is a week's share of the loading. The loading is ${pcS(q.R)} of the pay: go back to 100% first.` },
      { v:b === "wkH" ? q.H / (1 + q.R / 100) : q.L / q.R * 100, msg:`That is the normal pay for all ${U(q.W, WEEK)}. Share it over the weeks for one week's pay.` },
      { v:b === "wkH" ? (q.H - q.H * q.R / 100) / q.W : q.L * q.R / 100 / q.W, msg:b === "wkH" ? `Taking ${pcS(q.R)} of the holiday pay off is not the same as going back to 100%: the ${pcS(q.R)} was of the normal pay, not of the holiday pay.` : `That takes ${pcS(q.R)} of the loading. The loading is ${pcS(q.R)} of the pay: divide by ${dec(q.R)}, then multiply by 100.` } ]) });
    why = () => b === "wkH"
      ? `${pcS(100 + q.R)} is ${fmt$(q.H)}, so 1% is ${eqS(`${fmt$(q.H)} ÷ ${dec(100 + q.R)} = ${fmt$(q.leave / 100)}`)} and 100% is ${fmt$(q.leave)}. One week: ${eqS(`${fmt$(q.leave)} ÷ ${q.W} = ${fmt$(q.weekly)}`)}.`
      : `${pcS(q.R)} is ${fmt$(q.L)}, so 1% is ${eqS(`${fmt$(q.L)} ÷ ${dec(q.R)} = ${fmt$(q.leave / 100)}`)} and 100% is ${fmt$(q.leave)}. One week: ${eqS(`${fmt$(q.leave)} ÷ ${q.W} = ${fmt$(q.weekly)}`)}.`;
    tokens = mTok(q.weekly); ph = { sc:1, rows:"t" };
  } else if(b === "hr"){
    text = `${givenL} The loading is ${pcp(q.R)} of the normal pay, and a normal week is ${qp("hrs", cnt(q.hrs) + " hours")}.`;
    ask = `What is ${n}'s ${qp("ask", "hourly rate")}?`;
    field = fMoney("Hourly rate =", q.pay, { unit:"an hour", wrongs:keepW([
      { v:q.weekly, msg:`That is a week's pay. A week is ${cnt(q.hrs)} hours: share it over the hours.` },
      { v:q.leave / q.hrs, msg:`That shares all ${U(q.W, WEEK)} of pay over ${cnt(q.hrs)} hours. Find one week's pay first.` } ]) });
    why = () => `100%: ${eqS(`${fmt$(q.L)} ÷ ${dec(q.R)} × 100 = ${fmt$(q.leave)}`)}. One week: ${eqS(`${fmt$(q.leave)} ÷ ${q.W} = ${fmt$(q.weekly)}`)}. One hour: ${eqS(`${fmt$(q.weekly)} ÷ ${cnt(q.hrs)} = ${fmt$(q.pay)}`)}.`;
    tokens = mTok(q.pay); ph = { sc:2, rows:"t" };
  } else if(b === "sal"){
    text = `${givenL} The loading is ${pcp(q.R)} of the normal pay for the leave.`;
    ask = `What is ${n}'s ${qp("ask", "annual salary")}?`;
    field = fMoney("Salary =", q.pay, { wrongs:keepW([
      { v:q.weekly, msg:`That is a week's pay. A year is 52 weeks.` },
      { v:q.L / q.R * 100, msg:`That is the normal pay for the ${U(q.W, WEEK)} of leave. A year is 52 weeks: find one week, then multiply by 52.` },
      { v:q.weekly * 48, msg:`That takes a year as 48 weeks. There are 52 weeks in a year.` } ]) });
    why = () => `100%: ${eqS(`${fmt$(q.L)} ÷ ${dec(q.R)} × 100 = ${fmt$(q.leave)}`)}. One week: ${eqS(`${fmt$(q.leave)} ÷ ${q.W} = ${fmt$(q.weekly)}`)}. A year: ${eqS(`52 × ${fmt$(q.weekly)} = ${fmt$(q.pay)}`)}.`;
    tokens = mTok(q.pay); ph = { sc:1, rows:"t" };
  } else if(b === "rate"){
    text = `${n} earns ${$p(q.weekly)} a week and takes ${wkp(q.W)} of annual leave. ${n}'s leave loading is ${$p(q.L)}.`;
    ask = `What ${qp("ask", "percentage")} of the normal pay is the loading?`;
    field = fPct("Loading rate =", q.R, { wrongs:keepW([
      { v:q.L / q.weekly * 100, msg:`That compares the loading with ONE week's pay. The loading is on all ${U(q.W, WEEK)}: compare it with ${fmt$(q.leave)}.` },
      { v:q.L / (q.leave + q.L) * 100, msg:`That compares the loading with the holiday pay. Compare it with the normal pay, ${fmt$(q.leave)}.` } ]) });
    why = () => `Normal pay for the leave: ${eqS(`${q.W} × ${fmt$(q.weekly)} = ${fmt$(q.leave)}`)}. As a percentage: ${eqS(`${fmt$(q.L)} ÷ ${fmt$(q.leave)} × 100 = ${dec(q.R)}`)}, so ${pcS(q.R)}.`;
    tokens = [pcS(q.R), `×${dec(q.R)}`]; ph = { sc:1, rows:"h" };
  } else {      /* weeks */
    text = `${n} earns ${$p(q.weekly)} a week. Leave loading is ${pcp(q.R)} of the normal pay for the leave, and ${n}'s loading is ${$p(q.L)}.`;
    ask = `How many ${qp("ask", "weeks of leave")} is ${n} taking?`;
    field = fNum("Weeks =", q.W, "weeks", { wrongs:keepW([
      { v:q.L / q.weekly, msg:`That divides by a whole week's pay. Each week earns ${pcS(q.R)} of it as loading: ${fmt$(q.weekly * q.R / 100)}.` } ]) });
    why = () => `One week's loading: ${eqS(`${dec(q.R / 100)} × ${n$(q.weekly)} = ${fmt$(q.weekly * q.R / 100)}`)}. How many of those make ${fmt$(q.L)}? ${eqS(`${fmt$(q.L)} ÷ ${fmt$(q.weekly * q.R / 100)} = ${q.W}`)}.`;
    tokens = [U(q.W, WEEK), `×${q.W}`]; ph = { sc:1, rows:"h" };
  }
  return item({ mq:q, q:text, ask, probeHide:ph, steps:[ step("num", { cat:"ll-back", fields:[ field ], why }) ], tokens });
}

/* ---- two jobs: a salary with leave loading, or a higher salary without ---- */
const sayBy = d => Math.abs(d) < .5 ? "They pay the same" : `Job ${d > 0 ? "A" : "B"}, by ${r$(Math.abs(d))}`;
function mcOpts(right, wrongs){
  const opts = [{ h:right, ok:true }];
  for(const h of wrongs) if(opts.length < 4 && !opts.some(o => o.h === h)) opts.push({ h, ok:false });
  return shuffle(opts);
}
function qCompare(f){
  let q, B, diff;
  for(let t = 0; t < 300; t++){
    q = gen({ per:"year", f, find:"Y", ok:q => cents(q.L) });
    B = q.pay + 100 * pick(f ? [500, 600, 800, 1000, 1200, 1500] : [rnd(4, 18) * 100, rnd(300, 1600)]);
    diff = q.Y - B;
    if(Math.abs(diff) >= 2000) break;
  }
  return item({ mq:q, q:`${q.name} is choosing between two jobs. Both have ${wkp(q.W)} of annual leave.`,
    extra:`<div class="offers"><div class="offer"><b>Job A</b>${$p(q.pay)} a year, plus ${pcp(q.R)} leave loading</div><div class="offer"><b>Job B</b>${$p(B)} a year, no leave loading</div></div>`,
    ask:`Over a year, which job pays more, and by how much?`,
    steps:[ step("mc", { cat:"ll-compare", opts:mcOpts(sayBy(diff), [sayBy(-diff), sayBy(q.pay - B), sayBy(q.pay * (1 + q.R / 100) - B), "They pay the same"]),
      why:() => `Job A: ${Lwhy(q)} The year: ${eqS(`${fmt$(q.pay)} + ${r$(q.L)} ${res(q.Y)}`)}. Job B: ${fmt$(B)}. ${sayBy(diff)}.` }) ],
    tokens:mTok(q.Y).concat([r$(Math.abs(diff))]) });
}

/* ---- spot the mistake ---- */
function qMistake(kind){
  let q, text, working, opts, tok;
  const plain = s => s.replace(/<[^>]+>/g, "");
  if(kind === "oneWeek"){
    q = gen({ per:"week", f:true, find:"L", weeks:"mix", ok:q => q.W >= 2 });
    const one = q.weekly * q.R / 100;
    text = `${q.name} earns ${fmt$(q.weekly)} a week and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. ${q.name} worked out the loading like this:`;
    working = `${dec(q.R / 100)} × ${n$(q.weekly)} = ${fmt$(one)}<br>Loading = ${fmt$(one)}`;
    opts = [ { h:`That is the loading for 1 week. All ${U(q.W, WEEK)} earn it: ${fmt$(q.L)}.`, ok:true },
             { h:`${pcS(q.R)} should be ${dec(q.R / 10)}: ${fmt$(one * 10)}.` },
             { h:`The loading is ${pcS(q.R)} of a year's pay: ${fmt$(q.weekly * 52 * q.R / 100)}.` },
             { h:`Nothing: the loading is ${fmt$(one)}.` } ];
    tok = mTok(q.L);
  } else if(kind === "holiday" || kind === "decimal"){
    q = gen({ per:"week", f:true, find:"H" });
    const wrong = kind === "holiday" ? q.L : q.leave * (1 + q.R / 10);
    text = `${q.name} earns ${fmt$(q.weekly)} a week and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. Asked for the total holiday pay, ${q.name} wrote:`;
    working = kind === "holiday" ? `${q.W} × ${fmt$(q.weekly)} = ${fmt$(q.leave)}<br>${dec(q.R / 100)} × ${n$(q.leave)} = ${fmt$(q.L)}<br>Holiday pay = ${fmt$(q.L)}`
      : `${q.W} × ${fmt$(q.weekly)} = ${fmt$(q.leave)}<br>${dec(1 + q.R / 10)} × ${n$(q.leave)} = ${fmt$(wrong)}`;
    opts = kind === "holiday"
      ? [ { h:`That is only the loading. Holiday pay is the normal pay with the loading on top: ${fmt$(q.H)}.`, ok:true },
          { h:`The loading should be taken off the normal pay: ${fmt$(q.leave - q.L)}.` },
          { h:`The loading should be for 1 week only: ${fmt$(q.weekly * q.R / 100)}.` },
          { h:`Nothing: the holiday pay is ${fmt$(q.L)}.` } ]
      : [ { h:`${pcS(100 + q.R)} is ${dec(1 + q.R / 100)}, not ${dec(1 + q.R / 10)}: ${fmt$(q.H)}.`, ok:true },
          { h:`It should be ${dec(q.R / 100)} × ${n$(q.leave)}: ${fmt$(q.L)}.` },
          { h:`The normal pay should be for 1 week: ${fmt$(q.weekly * (1 + q.R / 10))}.` },
          { h:`Nothing: the holiday pay is ${fmt$(wrong)}.` } ];
    tok = mTok(q.H);
  } else if(kind === "salary"){
    q = gen({ per:"year", f:true, find:"L" });
    const wrong = q.pay * q.R / 100;
    text = `${q.name} earns ${fmt$(q.pay)} a year and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. ${q.name} worked out the loading like this:`;
    working = `${dec(q.R / 100)} × ${n$(q.pay)} = ${fmt$(wrong)}`;
    opts = [ { h:`The loading is on the pay for the ${U(q.W, WEEK)} of leave, not the year: ${fmt$(q.L)}.`, ok:true },
             { h:`It should be ${pcS(q.R)} of a month's pay: ${fmt$(q.pay / 12 * q.R / 100)}.` },
             { h:`The salary should be divided by ${q.W}: ${fmt$(q.pay / q.W * q.R / 100)}.` },
             { h:`Nothing: the loading is ${fmt$(wrong)}.` } ];
    tok = mTok(q.L);
  } else if(kind === "fortnight"){
    q = gen({ per:"fortnight", f:true, find:"L" });
    const wrong = q.pay * q.W * q.R / 100;
    text = `${q.name} earns ${fmt$(q.pay)} a fortnight and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. ${q.name} wrote:`;
    working = `${q.W} × ${fmt$(q.pay)} = ${fmt$(q.pay * q.W)}<br>${dec(q.R / 100)} × ${n$(q.pay * q.W)} = ${fmt$(wrong)}`;
    opts = [ { h:`${fmt$(q.pay)} is 2 weeks' pay. ${U(q.W, WEEK)} is ${fn(q.W / 2)} fortnight${q.W > 2 ? "s" : ""}: ${fmt$(q.L)}.`, ok:true },
             { h:`The fortnightly pay should be doubled first: ${fmt$(wrong * 2)}.` },
             { h:`The loading should be on one fortnight only: ${fmt$(q.pay * q.R / 100)}.` },
             { h:`Nothing: the loading is ${fmt$(wrong)}.` } ];
    tok = mTok(q.L);
  } else if(kind === "hours"){
    q = gen({ per:"hour", f:true, find:"L" });
    const wrong = q.pay * q.W * q.R / 100;
    text = `${q.name} earns ${fmt$(q.pay)} an hour for a ${cnt(q.hrs)}-hour week and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. ${q.name} wrote:`;
    working = `${q.W} × ${fmt$(q.pay)} = ${fmt$(q.pay * q.W)}<br>${dec(q.R / 100)} × ${n$(q.pay * q.W)} = ${fmt$(wrong)}`;
    opts = [ { h:`A week is ${cnt(q.hrs)} hours, not 1: a week's pay is ${fmt$(q.weekly)}, and the loading is ${fmt$(q.L)}.`, ok:true },
             { h:`The hourly rate should be multiplied by 52: ${fmt$(q.pay * 52 * q.R / 100)}.` },
             { h:`${pcS(q.R)} should be ${dec(q.R / 10)}: ${fmt$(wrong * 10)}.` },
             { h:`Nothing: the loading is ${fmt$(wrong)}.` } ];
    tok = mTok(q.L);
  } else {      /* year: the leave pay added again */
    q = gen({ per:"year", f:true, find:"Y" });
    const wrong = q.pay + q.leave + q.L;
    text = `${q.name} earns ${fmt$(q.pay)} a year and takes ${U(q.W, WEEK)} of leave, with a ${pcS(q.R)} leave loading. For the year's income ${q.name} wrote:`;
    working = `${fmt$(q.pay)} + ${fmt$(q.leave)} + ${fmt$(q.L)} = ${fmt$(wrong)}`;
    opts = [ { h:`The leave weeks are already in the 52 weeks of salary: only the loading is extra. ${fmt$(q.Y)}.`, ok:true },
             { h:`The loading should be on the whole salary: ${fmt$(q.pay * (1 + q.R / 100))}.` },
             { h:`The leave pay should be taken away: ${fmt$(q.pay - q.leave + q.L)}.` },
             { h:`Nothing: the income for the year is ${fmt$(wrong)}.` } ];
    tok = mTok(q.Y);
  }
  const right = opts[0].h;
  return item({ mq:q, q:text, working, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"ll-mistake", opts:shuffle(opts.map(o => ({ h:o.h, ok:!!o.ok }))), why:() => right }) ], tokens:tok });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"A weekly pay, four weeks of leave and 17.5%: the leave loading and the total holiday pay. Friendly numbers." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Fortnightly pay, an hourly rate for a 38-hour week, a salary, other numbers of weeks, the year's income, and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Any cents, other loading rates and hours in a week, the year's income, comparing two jobs, and a first look at working backwards." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Working backwards: the weekly pay, the hourly rate, the salary, the loading rate and the weeks of leave. Two jobs, and a mistake to spot." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const strip0 = h => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
const plainQ = it => strip0(it.q + " " + it.ask + " " + it.extra + " " + it.working);
function safe(f){ let it; for(let t = 0; t < 25; t++){ it = f(); if(!(it.rx || []).some(r => { r.lastIndex = 0; return r.test(plainQ(it)); })) return it; } return it; }
function buildPaper(level){ USED = new Set(); RECENT.length = 0; return paperFor(level).map(safe); }
const W2 = q => q.W !== 4;
function paperFor(level){
  if(level === "sweet") return [
    () => qF({ per:"week", find:"L" }), () => qF({ per:"week", find:"L" }), () => qF({ per:"week", find:"H" }),
    () => qF({ per:"week", find:"L" }), () => qF({ per:"week", find:"H" }), () => qF({ per:"week", find:"L", weeks:"mix", ok:q => q.W === 2 }),
    () => qF({ per:"week", find:"L" }), () => qF({ per:"week", find:"H" }), () => qF({ per:"week", find:"L", weeks:"mix", ok:W2 }), () => qF({ per:"week", find:"H", weeks:"mix", ok:W2 }) ];
  if(level === "mild") return [
    () => qF({ per:"fortnight", find:"L" }), () => qF({ per:"hour", find:"L" }), () => qF({ per:"year", find:"L" }),
    () => qF({ per:"week", find:"H", weeks:"mix", ok:W2 }), () => qF({ per:"fortnight", find:"H", weeks:"mix" }), () => qF({ per:"hour", find:"H" }),
    () => qF({ per:"year", find:"Y" }), () => qF({ per:"week", find:"L", weeks:"mix", ok:W2 }), () => qF({ per:"year", find:"H" }),
    () => qMistake(pick(["oneWeek", "holiday", "fortnight"])) ];
  if(level === "medium") return [
    () => qF({ per:"week", find:"L", f:false }), () => qF({ per:"week", find:"L", rate:"mix", ok:q => q.R !== 17.5 }), () => qF({ per:"hour", find:"H", f:false }),
    () => qF({ per:"year", find:"L", f:false }), () => qF({ per:"year", find:"Y", f:false }), () => qF({ per:"fortnight", find:"H", f:false, weeks:"mix" }),
    () => qBack("wk", true), () => qCompare(true), () => qF({ per:"hour", find:"L", f:false, weeks:"mix" }),
    () => qMistake(pick(["salary", "decimal", "hours"])) ];
  return [
    () => qBack("wk", false), () => qBack("wkH", true), () => qBack("hr", true), () => qBack("sal", true), () => qBack("rate", true),
    () => qBack("weeks", true), () => qF({ per:"year", find:"Y", f:false, rate:"mix", weeks:"mix" }), () => qCompare(false),
    () => qF({ per:"hour", find:"H", f:false, rate:"mix", weeks:"mix" }), () => qMistake(pick(["year", "decimal", "salary"])) ];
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
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 385.50." : f.mode === "pct" ? "Type the rate as a number, like 17.5." : "Type a number, like 4." };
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
  if(f.mode === "pct" && Math.abs(v * 100 - f.ans) < 1e-6) return { nudge:`Give the rate as a percentage, like 17.5, not as a decimal.` };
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
const CALC_KEY = "mmt.leaveLoadingQuiz.calc";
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
const CAT_NAMES = { "ll-loading":"The leave loading", "ll-holiday":"Holiday pay", "ll-hourly":"From an hourly rate", "ll-salary":"From a salary",
  "ll-year":"The year's income", "ll-back":"Working backwards", "ll-compare":"Comparing two jobs", "ll-mistake":"Spot the mistake" };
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
window.__LLQ__ = { S, Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, snapStep, get ST(){ return ST; }, get SC(){ return SC; }, get DL(){ return DL; },
  cur, fmt$, r$, fn, pcS, cnt, U, prep, gen, qF, qBack, qCompare, qMistake, get MQ(){ return MQ; } };
})();
