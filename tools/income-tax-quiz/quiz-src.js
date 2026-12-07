/* =====================================================================
   INCOME TAX AND TAKE-HOME PAY — STUDENT QUIZ (2026-12-07)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/income-tax-quiz/quiz-src.js + the teaching tool's engine
   (tools/tool-shell/src/income-tax.html), joined by
   tools/income-tax-quiz/build.py. Fix the engine in the tool, then re-run
   build.py so the quiz draws exactly what the class saw.

   The Leave Loading quiz's pattern: the card on the left is ONE question
   and ONE answer space, with the tables a student needs on it (the ATO's
   resident tax rates, an extract of the weekly tax table, the receipts);
   the panel on the right is THE MODEL — the teaching tool's own graph of
   tax against income for that question, every step (Show me ▸ / ◀), the
   camera's zooms, and a marker the student can DRAG along the line. The
   model goes as far as the step that finds the answer, and the answer
   reads "?" until the question is settled; then the whole story is there.

   The ladder (MA5-FIN-C-01, earning money: PAYG tax, taxable income, net pay):
     Sweet   reading the tax rates in friendly numbers (how much is over a
             threshold, the tax in the first two rows, the tax-free
             threshold), the Medicare levy, taxable income from a total,
             a week's pay, the weekly tax table and take-home pay.
     Mild    any row of the rates, the average rate, sorting receipts,
             taxable income from receipts, a fortnight's PAYG and net pay,
             a pay rise (the extra tax and what is kept), a mistake.
     Medium  any dollars, working back from the tax to the income, the
             $1,000 standard deduction, what a deduction saves, a month's
             PAYG and net pay, tax + Medicare levy, refund or bill, a mistake.
     Spicy   working backwards to the cent, a pay rise across a threshold,
             one donation saving two people different amounts, a refund or
             bill, estimating PAYG from the line, the tax cut between years,
             a deduction across a threshold, and the bracket myth.

   The year is the tax year the quiz is taken in (2026–27 from 1 July 2026),
   so the rates, the tables and the standard deduction match the calendar.
   The CALCULATOR is a switch in the top bar (or C); ?calc=0 takes it away.
   Marking as the other quizzes: only the FIRST check scores; Next on an
   unanswered question counts it as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"income-tax-student-quiz", title:"Income Tax and Take-home Pay", mastery:"income-tax" };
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
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const eqS = s => `<span class="eq">${s}</span>`;

/* the model's state: the shape the teaching tool's engine expects */
const S = {
  step:0, pr:1, tw:null, q:null, lastName:"", explore:false, hov:-1, guess:{}, lens:null, speed:1,
  probe:{ on:false, x:0, w:0, drag:false, byY:false, hover:null, last:null },
  set:{ mode:"A", year:"2026-27", cmp:"", slices:true, avg:false, myth:false, askA:"mix", askB:"mix", askC:"mix", friendly:true, work:true }
};
let MQ = null;          /* the question whose model is on the board */
const RECENT = [];      /* names used lately: no one twice in a paper */
let RAWTXT = false;     /* tick labels are drawn without the mask */

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied by build.py): the tax rates and the
   weekly tax table, people, receipts, prep(), the steps and the graph
   ===================================================================== */
/*@ENGINE@*/

function rawTxt(...a){ RAWTXT = true; try { const e = txt(...a); e.setAttribute("data-raw", "1"); return e; } finally { RAWTXT = false; } }
/* deductions given as one total use these "receipts" (as the tool's Your own) */
EXP.workT = { n:"Work expenses", k:"work", lo:0, hi:0, why:"Used to earn the income" };
EXP.unionT = { n:"Union fees", k:"extra", lo:0, hi:0, why:"Claimed as well as work expenses" };
EXP.donateT = { n:"Donations to registered charities", k:"extra", lo:0, hi:0, why:"Gifts to registered charities" };

/* the tax year the quiz is taken in (the rates, the tax table and the standard deduction follow it) */
const QY = (() => {
  const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1, k = `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
  if(YRS[k] && YRS[k].payg) return k;
  const ks = Object.keys(YRS).filter(x => YRS[x].payg);
  return ks.filter(x => x <= k).pop() || ks[0];
})();
S.set.year = QY;
const YL = YRS[QY].lab;
const PREV = (() => { const ks = Object.keys(YRS), i = ks.indexOf(QY); return i > 0 ? ks[i - 1] : null; })();

/* =====================================================================
   HIDING THE ANSWER
   Every string the engine draws passes through MASK. Until the question
   is settled, the answer's tokens read "?".
   ===================================================================== */
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function compileTokens(it){ it.rx = (it.tokens || []).filter(Boolean).map(t => new RegExp("(^|[^0-9.,])" + escRx(t) + "(?![0-9]|[.,][0-9])", "g")); }
function MASK(s){
  const it = MQ; s = String(s);
  if(!it || it.settled || !it.rx) return s;
  for(const r of it.rx) s = s.replace(r, "$1?");
  return s;
}
const tk = v => [...new Set([M(v), Mx(v), M2(v)])];

/* =====================================================================
   THE MODEL ON THE BOARD: build, load, step, drag
   ===================================================================== */
const lastStep = () => !MQ || MQ.settled || MQ.lim == null ? ST.length - 1 : MQ.lim;
function buildModel(){
  const it = MQ, q = S.q;
  S.set.cmp = q.cmp || ""; S.set.avg = !!q.avgOn; S.set.myth = false;
  if(q.custom) q.custom(); else buildSteps();
  if(q.dropDesk){
    /* deductions given as a total: no receipts to sort, so the desk steps go */
    ST = ST.filter((s, i) => i === 0 || !(s.panel && s.panel.desk >= 1));
  }
  if(q.drop){
    const keys = q.drop;
    ST = ST.filter((s, i) => i === 0 || !keys.includes(s.key));
    ST.forEach(s => { s.sc = s.sc.filter(o => !(q.dropK || []).includes(o.k)); });
  }
  if(q.patch) q.patch();
  if(q.m0) ST[0].m = q.m0;
  ST.forEach(s => { if(s.tip) s.tip = s.tip.replace("Click Claim or Can't claim on each receipt, then lock it in.", "Decide on each receipt on the card.")
    .replace(/ Click the table[^.]*\./, ""); });
  it.lim = ST.length - 1;
  if(it.upTo){
    const i = ST.findIndex((s, j) => j > 0 && (s.key === it.upTo || (s.t && s.t.indexOf(it.upTo) === 0)));
    if(i > 0) it.lim = i;
  }
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; S.tw = null;
  Object.assign(S.probe, { on:false, w:0, last:null, hover:null, drag:false, byY:false });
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
  const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
  let busy = false;
  if(S.tw){
    S.pr += S.tw.dir * dt / S.tw.dur;
    if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; }
    else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
    else busy = true;
  }
  const Pp = S.probe, tgt = Pp.on ? 1 : 0, kw = reduceMotion ? 1 : 1 - Math.exp(-dt / 160);
  if(Pp.w !== tgt){ Pp.w += (tgt - Pp.w) * kw; if(Math.abs(tgt - Pp.w) < .003) Pp.w = tgt; else busy = true; }
  if(Pp.w === 0 && !Pp.on) Pp.last = null;
  if(Pp.drag) busy = true;
  drawModel();
  if(busy) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  if(reduceMotion){ if(dir > 0) S.pr = 1; else { S.step--; S.pr = 1; } S.tw = null; drawModel(); return; }
  const st = ST[S.step], pv = ST[S.step - 1] || st;
  S.tw = { dir, dur:st.dur || ((st.zoom || null) !== (pv.zoom || null) ? 2600 : S.step === 1 ? 1500 : st.wk !== pv.wk ? 2200 : 1450) };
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
  const key = ST.map(s => s.t + (s.tip || "")).join("|") + "@" + hint.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = hint.innerHTML; hint.style.minHeight = "";
  let mx = 0;
  ST.forEach((s, i) => { hint.innerHTML = hintHTML(s, i); mx = Math.max(mx, hint.scrollHeight); });
  hint.innerHTML = keep;
  hint.style.minHeight = (mx + 1) + "px";
}
const hintHTML = (s, i) => i === 0 ? `<span><b>The model.</b>Press Show me to step through the working, or drag along the graph to read the tax on any income.</span>`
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
  $("probeX").hidden = !S.probe.on;
  $("dragHint").classList.toggle("off", S.probe.on || !!(MQ && MQ.dragged));
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* the marker: drag along the graph (or up the tax axis), or ← → on the board */
const bsvg = $("board");
bsvg.addEventListener("pointerdown", ev => {
  if(!MQ) return;
  S.probe.drag = true; S.probe.byY = false; MQ.dragged = true;
  try { bsvg.setPointerCapture(ev.pointerId); } catch(e){}
  const x = probeAt(ev); if(x != null) setProbe(x); ev.preventDefault();
});
bsvg.addEventListener("pointermove", ev => { if(S.probe.drag){ const x = probeAt(ev); if(x != null && x !== S.probe.x) setProbe(x); } });
const endDrag = () => { S.probe.drag = false; S.probe.byY = false; };
bsvg.addEventListener("pointerup", endDrag); bsvg.addEventListener("pointercancel", endDrag);
bsvg.addEventListener("keydown", e => {
  if(!MQ || !G) return;
  if(e.key === "ArrowRight" || e.key === "ArrowLeft"){
    const st = G.wk > .5 ? G.per : niceStep((G.xb - G.xa) / 40, 1), d = e.key === "ArrowRight" ? st : -st;
    const x0 = S.probe.on ? S.probe.x : roundTo((G.xa + G.xb) / 2, st);
    setProbe(clamp(roundTo(x0 + (S.probe.on ? d : 0), st), G.xa, G.xb)); MQ.dragged = true; e.preventDefault();
  } else if(e.key === "Escape"){ clearProbe(); }
});
$("probeX").addEventListener("click", clearProbe);

/* =====================================================================
   THE TABLES ON THE CARD
   The ATO's resident tax rates, an extract of the weekly tax table and the
   receipts: given, as in a test. Once the question is settled, the row used
   is lit and every receipt says whether it can be claimed.
   ===================================================================== */
const nf = v => Math.round(v).toLocaleString("en-AU");
function ratesHTML(it, hiRow){
  const R = rows(QY), lit = it && it.settled && hiRow != null;
  return `<div class="tbox"><div class="tHead">Resident tax rates ${YL}</div><table class="rtab"><thead><tr><th>Taxable income</th><th>Tax on this income</th></tr></thead><tbody>`
    + R.map(r => `<tr class="${lit && (Array.isArray(hiRow) ? hiRow.includes(r.i) : r.i === hiRow) ? "on" : ""}"><td>${rowRange(r)}</td><td>${rowRule(r)}</td></tr>`).join("")
    + `</tbody></table><div class="tNote">The above rates do not include the Medicare levy of 2%.</div></div>`;
}
const PER_W = { 52:"week", 26:"fortnight", 12:"month" };
function atoHTML(it, q){
  const n = q.n, E0 = n.E0, N = q.tabN || 7, a = q.tabA != null ? q.tabA : (q.tabA = rnd(N > 5 ? 2 : 1, N - 3)), lit = it && it.settled;
  const rowsH = []; for(let e = E0 - a; e <= E0 + N - 1 - a; e++) rowsH.push(`<tr class="${lit && e === E0 ? "on" : ""}"><td>${nf(e)}</td><td>${nf(wk(e, QY))}</td></tr>`);
  const how = q.per === 26 ? "Fortnightly pay: halve it, use the weekly table, then double the amount."
    : q.per === 12 ? "Monthly pay: × 3 ÷ 13 for a week, use the weekly table, then × 13 ÷ 3 and round to the nearest dollar." : "";
  return `<div class="tbox"><div class="tHead">Weekly tax table ${YL} <small>Extract · claiming the tax-free threshold · includes the Medicare levy</small></div>`
    + `<table class="atab"><thead><tr><th>Weekly earnings ($)</th><th>Amount to withhold ($)</th></tr></thead><tbody>${rowsH.join("")}</tbody></table>`
    + `<div class="tNote">Ignore any cents in the weekly earnings.${how ? " " + how : ""}</div></div>`;
}
function receiptsHTML(it, q, s){
  const y0 = +QY.slice(0, 4), N = q.chips.length, cols = N <= 3 ? N : N === 4 ? 2 : 3;
  return `<div class="rcps" style="--cols:${cols}">` + q.chips.map((c, i) => {
    const X = EXP[c.e], yes = X.k !== "no", d = new Date(y0, 6, 1 + (c.day || 0));
    const pickV = s && s.picks ? s.picks[i] : null, mark = s && s.marks ? (s.marks[i] ? " right" : " wrong") : "";
    const vote = s ? `<div class="rv"><button type="button" class="y${pickV === "y" ? " on" : ""}" data-rv="${i}:y"${it.settled && s.last ? " disabled" : ""}>&#10003; Claim</button><button type="button" class="n${pickV === "n" ? " on" : ""}" data-rv="${i}:n"${it.settled && s.last ? " disabled" : ""}>&#10007; Can't claim</button></div>` : "";
    const verd = it.settled ? `<span class="vb ${yes ? "ok" : "no"}" title="${esc(X.why)}">${yes ? "Can claim" : "Can't claim"}</span>` : "";
    return `<div class="rc${mark}"><div class="pw"><div class="paper"><div class="shop">${SHOP[c.e] || X.n}</div><div class="sub">${SHOPSUB[c.e] || "Tax invoice"}</div><div class="sub">${dd(d)}</div>`
      + `<div class="it">${X.n}</div><div class="tot"><span>TOTAL</span><b>${M2(c.v)}</b></div></div>${verd}</div>${vote}</div>`;
  }).join("") + `</div>`;
}

/* =====================================================================
   THE QUESTIONS
   Every question is one the tool could ask: a q in the tool's own shape,
   worked out by the tool's prep(), drawn by its own steps. The paper asks
   for one number from it (or a choice), with slips named when they match.
   ===================================================================== */
const qp = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
let USED = new Set();
function item(o){ const it = Object.assign({ settled:false, correct:false, mStep:0, q:"", ask:"", extra:"", working:"", tokens:[] }, o); compileTokens(it); return it; }
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0, picks:{} }, o); }
const keepW = ws => ws.filter(w => w && w.on !== false && isFinite(w.v));
const dropEq = (ans, o, tol) => { o = o || {}; if(o.wrongs) o.wrongs = o.wrongs.filter(w => Math.abs(w.v - ans) >= tol); return o; };
const fMoney = (lab, ans, o) => Object.assign({ lab, mode:"money", ans:r2(ans), pre:"$", unit:"" }, dropEq(r2(ans), o, .009));
const fPct = (lab, ans, o) => Object.assign({ lab, mode:"pct", ans, pre:"", unit:"%" }, dropEq(ans, o, .051));
const fChoice = (lab, opts, ans, wrongMsg) => ({ lab, mode:"choice", opts, ans, wrongMsg });
const hasCents = v => Math.abs(r2(v) * 100 - Math.round(r2(v)) * 100) > .5;
const toCent = v => hasCents(v) ? " Give your answer to the nearest cent." : "";
const uniq = f => { let v; for(let t = 0; t < 60; t++){ v = f(); if(!USED.has(v)) break; } USED.add(v); return v; };
const ROWX = { 0:[8000, 17800], 1:[20000, 44500], 2:[46000, 134000], 3:[136000, 189000], 4:[192000, 360000] };
const incomeRow = (i, st) => { const [a, b] = ROWX[i]; return rnd(Math.ceil(a / st), Math.floor(b / st)) * st; };
const jobBit = q => q.job ? `, ${q.job},` : "";
const taxQ = (X, o) => prep(Object.assign({ mode:"A", type:"tax", X }, who(X), o || {}));
const rowCalcV = (R, over) => R.i === 0 ? "$0" : R.base ? `${M(R.base)} + ${dec(R.r)} × ${M(over)}` : `${dec(R.r)} × ${M(over)}`;
const taxWhy = (X, n) => {
  const R = n.R;
  if(R.i === 0) return `${M(X)} is in the first row, 0 – $18,200: Nil. The first $18,200 of income is tax-free.`;
  return `${M(X)} is in the row ${rowRange(R)}: ${rowRule(R)}. Over ${M(R.lo)}: ${eqS(`${M(X)} − ${M(R.lo)} = ${M(n.over)}`)}. Tax: ${eqS(`${rowCalcV(R, n.over)} = ${Mx(n.T)}`)}.`;
};
const answerStep = R => R.i === 0 ? "Read its row" : R.i === 1 ? "Tax on the part over" : "Add the two parts";

/* ---- tax on a year from the rates ---- */
function kTax(row, st){
  const X = uniq(() => incomeRow(row, st)), q = taxQ(X), n = q.n, R = n.R, P = rows(QY)[R.i - 1];
  const wrongs = keepW([
    { v:R.r * X, on:R.i >= 1, msg:R.i === 1 ? `That taxes all ${M(X)}. The first $18,200 is tax-free: only the ${M(n.over)} over it is taxed at 15c.` : `That taxes all ${M(X)} at ${cts(R.r)}. Only the dollars over ${M(R.lo)} are taxed at ${cts(R.r)}; the ${M(R.base)} covers the first ${M(R.lo)}.` },
    { v:R.r * n.over, on:R.i >= 2, msg:`That is the tax on the ${M(n.over)} over ${M(R.lo)} only. Add the ${M(R.base)} of tax on the first ${M(R.lo)}.` },
    { v:R.base + R.r * X, on:R.i >= 2, msg:`That taxes all ${M(X)} at ${cts(R.r)} on top of the ${M(R.base)}. Only the ${M(n.over)} over ${M(R.lo)} is taxed at ${cts(R.r)}.` },
    { v:R.base, on:R.i >= 2, msg:`That is the tax on the first ${M(R.lo)} only. Add ${cts(R.r)} for each $1 over it.` },
    { v:n.T + MEDI * X, msg:`That adds the 2% Medicare levy. The question asks for the income tax: the rates don't include the levy.` },
    { v:R.base + R.r / 10 * n.over, on:R.i >= 1, msg:`${cts(R.r)} in the dollar is ${dec(R.r)} of each dollar, not ${(R.r / 10).toFixed(3)}.` },
    { v:P ? P.base + P.r * (X - P.lo) : NaN, on:R.i >= 2, msg:P ? `That uses the row ${rowRange(P)}. ${M(X)} is over ${M(R.lo)}, so use the next row.` : "" } ]);
  return item({ kind:"kTax", mq:q, q:`${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} for ${YL}.`, ask:`How much ${qp("ask", "income tax")} does ${q.name} pay?${toCent(n.T)}`,
    extra:it => ratesHTML(it, R.i), upTo:answerStep(R),
    steps:[ step("num", { cat:"it-rates", fields:[ fMoney("Tax =", n.T, { wrongs }) ], why:() => taxWhy(X, n) }) ], tokens:tk(n.T) });
}
function kTaxFree(){
  const X = uniq(() => incomeRow(0, 100)), q = taxQ(X), n = q.n;
  return item({ kind:"kTaxFree", mq:q, q:`${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} for ${YL}.`, ask:`How much ${qp("ask", "income tax")} does ${q.name} pay?`,
    extra:it => ratesHTML(it, 0), upTo:"Read its row",
    steps:[ step("num", { cat:"it-rates", fields:[ fMoney("Tax =", 0, { wrongs:keepW([
      { v:.15 * X, msg:`That taxes it at 15c. The 15c row starts at $18,201: the first $18,200 is tax-free.` },
      { v:.02 * X, msg:`That is 2%, the Medicare levy. The question asks for the income tax.` },
      { v:.15 * (18200 - X), msg:`${M(X)} is below $18,200, so none of it is over the threshold.` } ]) }) ],
      why:() => `${M(X)} is in the first row, 0 – $18,200: Nil. The first $18,200 of taxable income is tax-free, so the tax is $0.` }) ], tokens:["$0"] });
}
/* how many dollars are taxed at the row's rate (reading the table) */
function kOver(row, st){
  const X = uniq(() => incomeRow(row, st)), q = taxQ(X), n = q.n, R = n.R;
  return item({ kind:"kOver", mq:q, q:`${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} for ${YL}.`,
    ask:`How many dollars of ${q.name}'s income are taxed at ${qp("ask", cts(R.r) + " in the dollar")}?`,
    extra:it => ratesHTML(it, R.i), upTo:"How much is over",
    steps:[ step("num", { cat:"it-rates", fields:[ fMoney("Taxed at " + cts(R.r) + ":", n.over, { wrongs:keepW([
      { v:X - 18200, on:R.i >= 2, msg:`That counts every dollar over $18,200. The ${cts(R.r)} rate is only on the dollars over ${M(R.lo)}.` },
      { v:X, msg:`That is all of the income. Only the part over ${M(R.lo)} is taxed at ${cts(R.r)}.` },
      { v:R.r * n.over, msg:`That is the tax on those dollars. The question asks how many dollars are taxed at ${cts(R.r)}.` } ]) }) ],
      why:() => `The row ${rowRange(R)} says ${cts(R.r)} for each $1 over ${M(R.lo)}: ${eqS(`${M(X)} − ${M(R.lo)} = ${M(n.over)}`)}.` }) ], tokens:tk(n.over) });
}
/* the average rate: all the tax ÷ all the income */
function kAvg(row, st){
  const X = uniq(() => incomeRow(row, st)), q = taxQ(X, { avgOn:true }), n = q.n, R = n.R, a = n.T / X * 100, a1 = String(+a.toFixed(1));
  q.avgOn = true;
  return item({ kind:"kAvg", mq:q, q:`${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} for ${YL}.`,
    ask:`What is ${q.name}'s ${qp("ask", "average tax rate")}: the tax as a percentage of the taxable income? Give it to 1 decimal place.`,
    extra:it => ratesHTML(it, R.i), upTo:"The average rate",
    steps:[ step("num", { cat:"it-avg", fields:[ fPct("Average rate =", a, { wrongs:keepW([
      { v:R.r * 100, msg:`That is the marginal rate: the tax on the next $1. The average rate is all the tax ÷ all the income.` },
      { v:n.over / X * 100 * R.r * 100 / 100, on:R.i >= 2, msg:`That leaves out the ${M(R.base)} of tax on the first ${M(R.lo)}.` },
      { v:n.T / n.over * 100, on:R.i >= 1, msg:`Divide by the whole income, ${M(X)}, not by the part over ${M(R.lo)}.` } ]) }) ],
      why:() => `Tax: ${eqS(`${rowCalcV(R, n.over)} = ${Mx(n.T)}`)}. Average: ${eqS(`${Mx(n.T)} ÷ ${M(X)} × 100 ≈ ${a1}%`)}: ${a1}c in each dollar, though the next dollar is taxed ${cts(R.r)}.` }) ],
    tokens:[a1 + "%", a1 + "c"] });
}
/* working backwards: the income from the tax */
function kBack(rowsOK, st){
  const X = uniq(() => incomeRow(pick(rowsOK), st)), q = prep(Object.assign({ mode:"A", type:"back", X }, who(X))), n = q.n, R = n.R;
  const nxt = rows(QY)[R.i + 1];
  return item({ kind:"kBack", mq:q, q:`${q.name}${jobBit(q)} paid ${qp("tax", Mx(n.T))} in income tax for ${YL}.`, ask:`What was ${q.name}'s ${qp("ask", "taxable income")}?`,
    extra:it => ratesHTML(it, R.i), upTo:"Add to the start of the row",
    steps:[ step("num", { cat:"it-back", fields:[ fMoney("Taxable income =", X, { wrongs:keepW([
      { v:n.T / R.r, on:R.i >= 2, msg:`That divides all the tax by ${dec(R.r)}. First take off the ${M(R.base)} of tax on the first ${M(R.lo)}.` },
      { v:n.over, msg:`That is how much is over ${M(R.lo)}. Add the ${M(R.lo)} at the start of the row.` },
      { v:n.T / R.r + R.lo, on:R.i >= 2, msg:`Take off the ${M(R.base)} first: only ${Mx(n.part)} of the tax came from the dollars over ${M(R.lo)}.` },
      { v:n.part * R.r + R.lo, msg:`Undo the rate by dividing by ${dec(R.r)}, not multiplying.` },
      { v:n.T / R.r, on:R.i === 1, msg:`That is how much is over $18,200. Add the $18,200 that is tax-free.` } ]) }) ],
      why:() => `${Mx(n.T)} is ${nxt ? `between ${M(R.base)} and ${M(nxt.base)}` : `more than ${M(R.base)}`}, so the income is in the row ${rowRange(R)}. `
        + (R.base ? `Tax on the part over: ${eqS(`${Mx(n.T)} − ${M(R.base)} = ${Mx(n.part)}`)}. ` : "")
        + `Dollars over: ${eqS(`${Mx(n.part)} ÷ ${dec(R.r)} = ${M(n.over)}`)}. Income: ${eqS(`${M(R.lo)} + ${M(n.over)} = ${M(X)}`)}.` }) ], tokens:tk(X) });
}
/* a pay rise: the extra tax, or what is kept (cross = across a threshold) */
function riseQ(cross, st){
  for(let t = 0; t < 300; t++){
    let X, D;
    if(cross){
      const th = pick([45000, 45000, 135000]); D = pick([2000, 3000, 4000, 5000, 6000]);
      X = th - roundTo(D * (.25 + Math.random() * .5), 100);
    } else {
      const band = pick([[24000, 40000], [48000, 70000], [70000, 125000], [140000, 180000]]);
      D = pick([1000, 2000, 2500, 3000, 4000, 5000]); X = rnd(Math.ceil(band[0] / st), Math.floor((band[1] - D) / st)) * st;
    }
    if(USED.has(X)) continue;
    const q = prep(Object.assign({ mode:"A", type:"rise", X, D }, who(X)));
    if((q.n.pc.length > 1) !== cross) continue;
    USED.add(X); return q;
  }
  if(USED.size){ USED = new Set(); return riseQ(cross, st); }
}
function kRise(cross, find, st){
  const q = riseQ(cross, st || 1000), n = q.n, D = q.D, two = n.pc.length > 1, pc = two ? n.pc : [n.pc[0], n.pc[0]];
  const text = `${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(q.X))} and gets a pay rise of ${qp("inc", M(D))} a year.`;
  const why = () => (two
    ? `The rise crosses ${M(pc[1].a)}: ${M(pc[0].d)} of it is taxed ${cts(pc[0].r)} and ${M(pc[1].d)} is taxed ${cts(pc[1].r)}. Extra tax: ${eqS(`${M(pc[0].d)} × ${dec(pc[0].r)} + ${M(pc[1].d)} × ${dec(pc[1].r)} = ${Mx(pc[0].t)} + ${Mx(pc[1].t)} = ${Mx(n.extra)}`)}.`
    : `The rise stays in the row ${rowRange(n.R1)}, so every extra $1 is taxed ${cts(n.R1.r)}: ${eqS(`${M(D)} × ${dec(n.R1.r)} = ${Mx(n.extra)}`)}.`)
    + (find === "keep" ? ` Kept: ${eqS(`${M(D)} − ${Mx(n.extra)} = ${Mx(n.keep)}`)}.` : "");
  if(find === "keep"){
    return item({ kind:"kRise", mq:q, q:text, ask:`How much of the pay rise does ${q.name} ${qp("ask", "keep")} after income tax?${toCent(n.keep)}`,
      extra:it => ratesHTML(it, n.pc.map(p => p.i)), upTo:"What is kept",
      steps:[ step("num", { cat:"it-rise", fields:[ fMoney("Kept =", n.keep, { wrongs:keepW([
        { v:n.extra, msg:`That is the extra tax. Take it off the pay rise to find what is kept.` },
        { v:D - D * n.R1.r, on:two, msg:`That taxes all of the rise at ${cts(n.R1.r)}. Only the ${M(pc[1].d)} over ${M(pc[1].a)} is taxed at ${cts(n.R1.r)}.` },
        { v:D - n.T1, msg:`That takes off all the tax on the new income. Only the tax on the extra ${M(D)} comes out of the rise.` },
        { v:D, msg:`The pay rise is taxed too: ${cts(n.R1.r)} of each extra dollar.` },
        { v:D - n.R1.r * n.X1 + n.R0.r * q.X, on:two, msg:`That retaxes all the income at the higher rate (the bracket myth). Only the dollars over ${M(pc[1].a)} are taxed at ${cts(n.R1.r)}.` } ]) }) ], why }) ],
      tokens:tk(n.keep).concat(tk(n.extra)) });
  }
  return item({ kind:"kRise", mq:q, q:text, ask:`How much ${qp("ask", "extra income tax")} will ${q.name} pay on the rise?${toCent(n.extra)}`,
    extra:it => ratesHTML(it, n.pc.map(p => p.i)), upTo:"The extra tax",
    steps:[ step("num", { cat:"it-rise", fields:[ fMoney("Extra tax =", n.extra, { wrongs:keepW([
      { v:n.T1, msg:`That is all the tax on ${M(n.X1)}. Take away the tax before the rise, or tax only the extra ${M(D)}.` },
      { v:D * n.R1.r, on:two, msg:`That taxes all ${M(D)} at ${cts(n.R1.r)}. Only the ${M(pc[1].d)} over ${M(pc[1].a)} is taxed at ${cts(n.R1.r)}; the first ${M(pc[0].d)} is taxed at ${cts(pc[0].r)}.` },
      { v:D * n.R0.r, on:two, msg:`That taxes all ${M(D)} at ${cts(n.R0.r)}, but ${M(pc[1].d)} of the rise is over ${M(pc[1].a)}, where the rate is ${cts(n.R1.r)}.` },
      { v:n.R1.r * n.X1 - n.T0, on:two, msg:`That puts ${cts(n.R1.r)} on all the income (the bracket myth). Only the dollars over ${M(pc[1].a)} are taxed at ${cts(n.R1.r)}.` },
      { v:D, msg:`That is the whole pay rise. The tax is ${cts(n.R1.r)} of each extra dollar.` },
      { v:n.keep, msg:`That is what is kept. The question asks for the extra tax.` } ]) }) ], why }) ],
    tokens:tk(n.extra).concat(tk(n.keep)) });
}

/* ---- deductions ---- */
function chipDates(q){ q.chips.forEach((c, i) => { if(c.day == null){ c.day = rnd(0, 362); c.no = rnd(10000, 99999); c.tilt = 0; } }); return q; }
/* receipts for a job: work expenses (small for the standard deduction, or over $1,100), extras, private ones */
function dedQ(o){
  const pool = JOBS.filter(j => j.lo >= 30000 && j.hi <= 240000), f = o.f !== false, amtL = e => { const E0 = EXP[e]; return f ? roundTo(rnd(E0.lo, E0.hi), 10) : rnd(E0.lo, E0.hi); };
  for(let t = 0; t < 600; t++){
    const j = pick(pool);
    const work = shuffle(j.ex).slice(0, rnd(o.std ? 1 : 2, Math.min(3, j.ex.length)));
    const chips = work.map(e => ({ e, v:amtL(e) }));
    const W = chips.reduce((s, c) => s + c.v, 0);
    if(o.std ? W >= 1000 : W < 1100) continue;
    const extras = [];
    if(UNION.includes(j.k) && Math.random() < .6) extras.push("union");
    if(ASSOC.includes(j.k) && Math.random() < .4) extras.push("assoc");
    if(Math.random() < .5) extras.push("donate");
    if(Math.random() < .25) extras.push("agent");
    if(o.std && !extras.length) extras.push(pick(["donate", "agent"]));
    extras.slice(0, 2).forEach(e => chips.push({ e, v:amtL(e) }));
    shuffle(["drive", "lunch", "suit", "care", "fine", "raffle", "gym"]).slice(0, rnd(1, 2)).forEach(e => chips.push({ e, v:amtL(e) }));
    if(chips.length > 6) continue;
    const step0 = f ? 100 : 1, G = rnd(Math.ceil(Math.max(j.lo, 30000) / step0), Math.floor(Math.min(j.hi, 180000) / step0)) * step0;
    if(USED.has(G)) continue;
    const D = claimOf(chips, QY).D, X = G - D;
    if(X <= 18200 + 500 || rowOf(X, QY).i !== rowOf(G, QY).i) continue;
    USED.add(G);
    const p = who(G); p.job = j.t; p.jk = j.k;
    return chipDates(prep(Object.assign({ mode:"B", type:"ded", G, chips:shuffle(chips) }, p)));
  }
  if(USED.size){ USED = new Set(); return dedQ(o); }
}
/* deductions given as one total (Sweet; what a deduction saves) */
function dedTotal(rowsOK, st, dst, cross){
  for(let t = 0; t < 600; t++){
    let G, D;
    if(cross){
      const th = pick([45000, 135000]); D = rnd(15, 40) * 100; G = th + roundTo(D * (.25 + Math.random() * .5), 10);
    } else {
      D = rnd(Math.ceil(1100 / dst), Math.floor(3800 / dst)) * dst; G = incomeRow(pick(rowsOK), st);
    }
    if(USED.has(G)) continue;
    const q = prep(Object.assign({ mode:"B", type:"ded", G, chips:[{ e:"workT", v:D }], dropDesk:true }, who(G)));
    const n = q.n;
    if(n.X <= 18200 + 500) continue;
    if(!cross && rowOf(n.X, QY).i !== rowOf(G, QY).i) continue;
    if(cross && n.pc.length < 2) continue;
    USED.add(G); q.m0 = `${M(G)} − ${M(D)} deductions`;
    return chipDates(q);
  }
  if(USED.size){ USED = new Set(); return dedTotal(rowsOK, st, dst, cross); }
}
function kTaxableTotal(){
  const q = dedTotal([1, 2], 1000, 100), n = q.n, D = n.D;
  return item({ kind:"kTaxableTotal", mq:q, q:`${q.name}${jobBit(q)} earned ${qp("inc", M(q.G))} in ${YL} and can claim ${qp("ded", M(D))} of deductions.`,
    ask:`What is ${q.name}'s ${qp("ask", "taxable income")}?`, upTo:"Taxable income",
    steps:[ step("num", { cat:"it-deduct", fields:[ fMoney("Taxable income =", n.X, { wrongs:keepW([
      { v:q.G + D, msg:`Deductions are taken away from the income, not added.` },
      { v:n.TG - D, msg:`That takes the deductions off the tax. They come off the income: taxable income = income − deductions.` } ]) }) ],
      why:() => `Taxable income = income − deductions: ${eqS(`${M(q.G)} − ${M(D)} = ${M(n.X)}`)}.` }) ], tokens:tk(n.X) });
}
function rcptList(q){ return q.chips.filter(c => EXP[c.e].k !== "no").map(c => M(c.v)); }
function kSort(f){
  const q = dedQ({ f }), n = q.n;
  const yes = q.chips.filter(c => EXP[c.e].k !== "no").map(c => EXP[c.e].n.toLowerCase()), no = q.chips.filter(c => EXP[c.e].k === "no").map(c => EXP[c.e].n.toLowerCase());
  return item({ kind:"kSort", mq:q, q:`${q.name} is ${q.job}. These are some of ${q.name}'s receipts from ${YL}.`, ask:`Which receipts can ${q.name} claim as tax deductions? Choose ${qp("ask", "Claim")} or ${qp("ask", "Can't claim")} on each.`,
    upTo:"Claim or not?",
    steps:[ step("sort", { cat:"it-deduct", chips:q.chips,
      why:() => `Claim: ${yes.join(", ")} (costs of earning the income${q.chips.some(c => EXP[c.e].k === "extra") ? ", fees and gifts to registered charities" : ""}). Can't claim: ${no.join(", ")} (private costs).` }) ], tokens:[] });
}
function kTaxableRcpt(f){
  const q = dedQ({ f }), n = q.n, all = q.chips.reduce((s, c) => s + c.v, 0), nos = q.chips.filter(c => EXP[c.e].k === "no");
  return item({ kind:"kTaxableRcpt", mq:q, q:`${q.name} is ${q.job} and earned ${qp("inc", M(q.G))} in ${YL}. ${q.name} kept these receipts.`, ask:`What is ${q.name}'s ${qp("ask", "taxable income")}?`,
    extra:it => receiptsHTML(it, q, null), upTo:"Taxable income",
    steps:[ step("num", { cat:"it-deduct", fields:[ fMoney("Taxable income =", n.X, { wrongs:keepW([
      { v:q.G - all, msg:`That claims every receipt. ${nos.map(c => EXP[c.e].n).join(" and ")} can't be claimed: ${nos.map(c => EXP[c.e].why.toLowerCase()).join("; ")}.` },
      { v:q.G - n.W, on:n.Ex > 0, msg:`Union and association fees, donations to registered charities and a tax agent's fee can be claimed too.` },
      { v:q.G, msg:`Take the deductions off the income.` },
      { v:q.G + n.D, msg:`Deductions are taken away from the income, not added.` } ]) }) ],
      why:() => `Can claim: ${eqS(`${rcptList(q).join(" + ")} = ${M(n.D)}`)}. Taxable income: ${eqS(`${M(q.G)} − ${M(n.D)} = ${M(n.X)}`)}.` }) ], tokens:tk(n.X) });
}
const STD_NOTE = `From ${YL}, work expenses of $1,000 or less can be replaced by a <b>$1,000 standard deduction</b>. Union fees, donations to registered charities and tax agent fees are claimed on top.`;
function kStd(find){
  const q = dedQ({ f:true, std:true }), n = q.n, nos = q.chips.filter(c => EXP[c.e].k === "no").reduce((s, c) => s + c.v, 0);
  const exL = q.chips.filter(c => EXP[c.e].k === "extra").map(c => M(c.v));
  const why = () => `Work expenses: ${M(n.W)}, under $1,000, so claim the $1,000 standard deduction instead. With the rest: ${eqS(`$1,000${exL.length ? " + " + exL.join(" + ") : ""} = ${M(n.D)}`)}.`
    + (find === "X" ? ` Taxable income: ${eqS(`${M(q.G)} − ${M(n.D)} = ${M(n.X)}`)}.` : "");
  const base = [
    { v:n.W + n.Ex, msg:`The work expenses add to ${M(n.W)}: less than $1,000, so the $1,000 standard deduction is bigger.` },
    { v:1000, on:n.Ex > 0, msg:`Union fees, donations and tax agent fees go on top of the $1,000.` },
    { v:1000 + n.W + n.Ex, msg:`The $1,000 replaces the work expenses: they aren't claimed as well.` },
    { v:1000 + n.Ex + nos, msg:`Private costs can't be claimed.` },
    { v:n.W + n.Ex + nos, msg:`That claims every receipt, and the work expenses are under $1,000: claim the $1,000 instead, and leave out the private costs.` } ];
  const fld = find === "X" ? fMoney("Taxable income =", n.X, { wrongs:keepW(base.map(w => Object.assign({}, w, { v:q.G - w.v })).concat([{ v:q.G, msg:`Take the deductions off the income.` }])) })
    : fMoney("Deductions =", n.D, { wrongs:keepW(base) });
  return item({ kind:"kStd", mq:q, q:`${q.name} is ${q.job} and earned ${qp("inc", M(q.G))} in ${YL}. ${q.name} kept these receipts. <span class="note">${STD_NOTE}</span>`,
    ask:find === "X" ? `What is ${q.name}'s ${qp("ask", "taxable income")}?` : `What is the ${qp("ask", "total of the deductions")} ${q.name} can claim?`,
    extra:it => receiptsHTML(it, q, null), upTo:find === "X" ? "Taxable income" : "Add up the deductions",
    steps:[ step("num", { cat:"it-deduct", fields:[ fld ], why }) ], tokens:tk(find === "X" ? n.X : n.D) });
}
/* what a deduction saves: its size × the rate where it sits on the line */
function kSaved(rowsOK, st, cross){
  const q = dedTotal(rowsOK, st, cross ? 100 : 10, cross), n = q.n, D = n.D, pc = n.pc, R = rowOf(q.G, QY);
  const why = () => (pc.length > 1
    ? `The deductions move the income from ${M(q.G)} down to ${M(n.X)}, across ${M(pc[0].b)}: ${eqS(pc.map(p => `${M(p.d)} × ${dec(p.r)}`).join(" + ") + ` = ${pc.map(p => Mx(p.t)).join(" + ")} = ${Mx(n.saved)}`)}.`
    : `All ${M(D)} comes off the row ${rowRange(R)}, where each $1 is taxed ${cts(R.r)}: ${eqS(`${M(D)} × ${dec(R.r)} = ${Mx(n.saved)}`)}.`)
    + ` (Check: ${Mx(n.TG)} − ${Mx(n.T)}.)`;
  return item({ kind:"kSaved", mq:q, q:`${q.name}${jobBit(q)} earned ${qp("inc", M(q.G))} in ${YL} and can claim ${qp("ded", M(D))} of work-related deductions.`,
    ask:`How much ${qp("ask", "less income tax")} does ${q.name} pay because of the deductions?${toCent(n.saved)}`,
    extra:it => ratesHTML(it, pc.map(p => p.i)), upTo:"What the deductions saved",
    steps:[ step("num", { cat:"it-saved", fields:[ fMoney("Tax saved =", n.saved, { wrongs:keepW([
      { v:D, msg:`A deduction comes off the income, not the tax. It saves the deduction × the rate on those dollars.` },
      { v:n.T, msg:`That is the tax on the taxable income. The question asks how much LESS tax the deductions mean.` },
      { v:n.TG, msg:`That is the tax before the deductions. Take away the tax after them.` },
      { v:D * pc[pc.length - 1].r, on:pc.length > 1, msg:`Part of the ${M(D)} is below ${M(pc[0].b)}, where the rate is ${cts(pc[0].r)}.` },
      { v:D * pc[0].r, on:pc.length > 1, msg:`Part of the ${M(D)} is above ${M(pc[0].b)}, where the rate is ${cts(pc[pc.length - 1].r)}.` },
      { v:D * .15, on:R.r !== .15 && pc.length === 1, msg:`These dollars are in the ${cts(R.r)} row, not the 15c row.` } ]) }) ], why }) ],
    tokens:tk(n.saved) });
}
/* one donation, two people */
function kTwo(){
  let q;
  for(let t = 0; t < 200; t++){
    const D = pick([500, 1000, 1000, 1500, 2000]);
    const XA = rnd(Math.ceil((18200 + D + 3000) / 1000), 44) * 1000, XB = Math.random() < .7 ? rnd(Math.ceil((135000 + D + 3000) / 1000), 186) * 1000 : rnd(Math.ceil((195000 + D) / 1000), 320) * 1000;
    if(USED.has(XA) || USED.has(XB)) continue;
    const a = who(XA), b = who(XB, [a.name]);
    q = prep({ mode:"B", type:"two", D, P:[Object.assign({ X:XA }, a), Object.assign({ X:XB }, b)] });
    USED.add(XA); USED.add(XB); break;
  }
  const n = q.n, [A, B] = q.P, [nA, nB] = n.P;
  return item({ kind:"kTwo", mq:q, q:`${A.name} has a taxable income of ${qp("inc", M(A.X))} and ${B.name} has ${qp("inc", M(B.X))}. Each gives ${qp("ded", M(q.D))} to a registered charity and claims it as a deduction.`,
    ask:`How much ${qp("ask", "more tax")} does the donation save ${B.name} than ${A.name}?`,
    extra:it => ratesHTML(it, [nA.R.i, nB.R.i]), upTo:"Compare",
    steps:[ step("num", { cat:"it-saved", fields:[ fMoney("More saved =", n.diff, { wrongs:keepW([
      { v:0, msg:`The same deduction saves more where the tax rate is higher: it comes off ${B.name}'s dollars taxed at ${cts(nB.R.r)}.` },
      { v:nB.saved, msg:`That is what it saves ${B.name}. Take away what it saves ${A.name}.` },
      { v:nA.saved, msg:`That is what it saves ${A.name}. Find what it saves ${B.name} too, and the difference.` },
      { v:q.D, msg:`A deduction comes off the income, not the tax: it saves ${M(q.D)} × the rate.` } ]) }) ],
      why:() => `${A.name}: ${eqS(`${M(q.D)} × ${dec(nA.R.r)} = ${Mx(nA.saved)}`)}. ${B.name}: ${eqS(`${M(q.D)} × ${dec(nB.R.r)} = ${Mx(nB.saved)}`)}. Difference: ${eqS(`${Mx(nB.saved)} − ${Mx(nA.saved)} = ${Mx(n.diff)}`)}.` }) ],
    tokens:tk(n.diff) });
}

/* ---- the Medicare levy: a custom model from the tool's own pieces ---- */
function mediModel(q){
  return () => {
    const X = q.X, n = q.n, R = rowOf(X, QY), B = builder(camFor(X));
    B.step({ t:"The question", m:`Medicare levy on ${M(X)}?` });
    B.add(E.band(R.i), E.mk("m", X, { pa:1 })).step({ t:"Find the income", hi:R.i, m:`Taxable income ${M(X)}`, tip:`${M(X)} is in the row ${rowRange(R)}. The tax line here rises ${cts(R.r)} for each $1.` });
    B.add(E.med()).upd("m", { cv:1, ans:1 }).step({ t:"Add the Medicare levy", m:`2% × ${M(X)} = ${A$(Mx(n.M))}`,
      tip:"The Medicare levy is 2% of the taxable income: the dashed line sits above the tax line, and every gradient goes up by 0.02." });
    ST = B.ST;
  };
}
function kMedi(){
  const X = uniq(() => rnd(40, 180) * 1000), q = taxQ(X), n = q.n; n.M = medi(X);
  q.custom = mediModel(q);
  return item({ kind:"kMedi", mq:q, q:`${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} for ${YL}. The Medicare levy is ${qp("ask", "2%")} of taxable income.`,
    ask:`How much ${qp("ask", "Medicare levy")} does ${q.name} pay?`, upTo:"Add the Medicare levy",
    steps:[ step("num", { cat:"it-medicare", fields:[ fMoney("Medicare levy =", n.M, { wrongs:keepW([
      { v:.2 * X, msg:`2% is 0.02, not 0.2.` },
      { v:2 * X / 1000, msg:`2% is 2 hundredths: 0.02 × ${M(X)}.` },
      { v:.02 * (X - 18200), msg:`The levy is 2% of all the taxable income, not only the part over $18,200.` },
      { v:n.T + n.M, msg:`That is the tax and the levy together. The question asks for the levy.` } ]) }) ],
      why:() => `${eqS(`0.02 × ${M(X)} = ${Mx(n.M)}`)}.` }) ], tokens:tk(n.M) });
}
/* a salary paid weekly, with deductions claimed at tax time */
function retQ(f, withI){
  for(let t = 0; t < 400; t++){
    const w = f ? roundTo(rnd(1350, 2500), 10) : rnd(1350, 2500), Sal = w * 52;
    if(USED.has(Sal)) continue;
    const Dg = f ? roundTo(rnd(400, 3200), 10) : rnd(400, 3200);
    let q = prep(Object.assign({ mode:"C", type:"ret", Sal, D:Dg }, who(Sal)));
    if(withI){
      /* bank interest with no tax withheld: usually enough to turn the refund into a bill */
      const r = rowOf(q.n.X, QY).r + MEDI, bill = Math.random() < .75;
      let I = bill ? q.n.diff / r + rnd(300, 2400) : q.n.diff / r * (.25 + Math.random() * .5);
      I = f ? roundTo(I, 10) : Math.round(I);
      if(I < 150 || I > 6000) continue;
      q = prep(Object.assign({ mode:"C", type:"ret", Sal, D:Dg - I, I, Dg }, { name:q.name, job:q.job, jk:q.jk }));
      const X = q.n.X;
      q.patch = () => { const s = ST.find(x => x.key === "taxable"); if(s){ s.m = `${M(Sal)} + ${M(I)} − ${M(Dg)} = ${M(X)}`;
        s.tip = "The bank interest had no tax withheld: it is added to the salary at tax time, and the deductions come off."; } };
      q.m0 = `${M(Sal)} + ${M(I)} − ${M(Dg)}: refund?`;
    }
    if(Math.abs(q.n.diff) < 20) continue;
    USED.add(Sal); return q;
  }
  if(USED.size){ USED = new Set(); return retQ(f, withI); }
}
function kDue(){
  const q = retQ(true), n = q.n;
  q.drop = ["withheld", "result"]; q.dropK = ["lvl"]; q.m0 = `${M(q.Sal)} − ${M(q.D)}: tax + levy?`;
  return item({ kind:"kDue", mq:q, q:`${q.name}${jobBit(q)} earns a salary of ${qp("inc", M(q.Sal))} and claims ${qp("ded", M(q.D))} of deductions for ${YL}. The Medicare levy is 2% of taxable income.`,
    ask:`How much ${qp("ask", "income tax and Medicare levy")} does ${q.name} owe for the year?${toCent(n.due)}`,
    extra:it => ratesHTML(it, n.R.i), upTo:"med",
    steps:[ step("num", { cat:"it-medicare", fields:[ fMoney("Tax + levy =", n.due, { wrongs:keepW([
      { v:n.T, msg:`That is the income tax only. Add the 2% Medicare levy.` },
      { v:n.T + .02 * q.Sal, msg:`The levy is 2% of the taxable income, after the deductions.` },
      { v:tax(q.Sal, QY) + medi(q.Sal), msg:`Take the deductions off first: the tax and the levy are on the taxable income.` },
      { v:n.M, msg:`That is the levy only. Add the income tax.` } ]) }) ],
      why:() => `Taxable income: ${eqS(`${M(q.Sal)} − ${M(q.D)} = ${M(n.X)}`)}. Tax: ${eqS(`${rowCalcV(n.R, n.over)} = ${Mx(n.T)}`)}. Levy: ${eqS(`0.02 × ${M(n.X)} = ${Mx(n.M)}`)}. Owed: ${eqS(`${Mx(n.T)} + ${Mx(n.M)} = ${Mx(n.due)}`)}.` }) ],
    tokens:tk(n.due) });
}
function kRet(f){
  const q = retQ(f, Math.random() < .55), n = q.n, ref = n.diff >= 0, amt = Math.abs(n.diff), I = q.I || 0, Dg = q.I ? q.Dg : q.D;
  q.m0 = `${M(q.Sal)}${I ? " + " + M(I) : ""} − ${M(Dg)}: refund or bill?`;
  return item({ kind:"kRet", mq:q, q:`${q.name}${jobBit(q)} earns a salary of ${qp("inc", M(q.Sal))}, paid weekly. Each week ${qp("tax", M(n.w))} is withheld (52 pays).${I ? ` ${q.name} also earned ${qp("inc", M(I))} of bank interest, with no tax withheld.` : ""} At tax time ${q.name} claims ${qp("ded", M(Dg))} of deductions. The Medicare levy is 2% of taxable income.`,
    ask:`Does ${q.name} get a ${qp("ask", "refund")} or a ${qp("ask", "tax bill")}, and how much?${toCent(amt)}`,
    extra:it => ratesHTML(it, n.R.i), upTo:"med",
    steps:[ step("num", { cat:"it-return", fields:[
      fChoice("Result:", ["A refund", "A tax bill"], ref ? 0 : 1, ref ? `More was withheld (${M(n.Wd)}) than is owed (${Mx(n.due)}), so the ATO pays the difference back: a refund.` : `Less was withheld (${M(n.Wd)}) than is owed (${Mx(n.due)}), so the difference is paid to the ATO: a tax bill.`),
      fMoney("Amount =", amt, { wrongs:keepW([
        { v:Math.abs(n.Wd - n.T), msg:`The tax withheld includes the Medicare levy, so compare it with the tax + the 2% levy.` },
        { v:Math.abs(n.Wd - tax(q.Sal + I, QY) - medi(q.Sal + I)), msg:`Take the deductions off first: the tax owed is on the taxable income.` },
        { v:Math.abs(n.Wd - tax(q.Sal - Dg, QY) - medi(q.Sal - Dg)), on:I > 0, msg:`The bank interest is income too: add it before working out the tax.` },
        { v:Math.abs(n.w - n.due / 52), msg:`That compares one week. Compare the whole year: 52 × ${M(n.w)}.` },
        { v:n.Wd, msg:`That is all the tax withheld. Compare it with what is owed.` },
        { v:n.due, msg:`That is what is owed for the year. Compare it with the ${M(n.Wd)} withheld.` } ]) }) ],
      why:() => `Withheld: ${eqS(`52 × ${M(n.w)} = ${M(n.Wd)}`)}. Taxable income: ${eqS(I ? `${M(q.Sal)} + ${M(I)} − ${M(Dg)} = ${M(n.X)}` : `${M(q.Sal)} − ${M(Dg)} = ${M(n.X)}`)}. Owed: ${eqS(`${Mx(n.T)} + 0.02 × ${M(n.X)} = ${Mx(n.T)} + ${Mx(n.M)} = ${Mx(n.due)}`)}. `
        + (ref ? `${eqS(`${M(n.Wd)} − ${Mx(n.due)} = ${Mx(amt)}`)}: a refund.` : `${eqS(`${Mx(n.due)} − ${M(n.Wd)} = ${Mx(amt)}`)}: a tax bill.`) }) ],
    tokens:tk(amt) });
}

/* ---- pay day: a week's pay, PAYG from the weekly tax table, take-home pay ---- */
function payQ(per, f){
  for(let t = 0; t < 400; t++){
    let Sal;
    if(f){
      if(per === 52) Sal = roundTo(rnd(800, 2400), 10) * 52;
      else if(per === 26) Sal = roundTo(rnd(1700, 4800), 20) * 26;
      else Sal = roundTo(rnd(3800, 10500), 100) * 12;
    } else Sal = rnd(42000, 128000);
    if(USED.has(Sal)) continue;
    const q = prep(Object.assign({ mode:"C", type:"pay", Sal, per }, who(Sal)));
    if(q.n.with == null) continue;
    USED.add(Sal); return q;
  }
  if(USED.size){ USED = new Set(); return payQ(per, f); }
}
const payText = q => q.per === 52 ? `${q.name}${jobBit(q)} earns ${qp("inc", Mx(q.n.pay))} a week.` : q.per === 26 ? `${q.name}${jobBit(q)} is paid ${qp("inc", Mx(q.n.pay))} a fortnight.` : `${q.name}${jobBit(q)} is paid ${qp("inc", Mx(q.n.pay))} a month.`;
const readWhy = q => { const n = q.n;
  return q.per === 52 ? `The row for ${M(n.E0)}${hasCents(n.pay) ? " (cents ignored)" : ""}: ${M(n.w)} withheld.`
    : q.per === 26 ? `Half: ${eqS(`${Mx(n.pay)} ÷ 2 = ${Mx(n.pay / 2)}`)}; the row for ${M(n.E0)}: ${M(n.w)}. A fortnight: ${eqS(`2 × ${M(n.w)} = ${M(n.with)}`)}.`
    : `A week: ${eqS(`${Mx(n.pay)} × 3 ÷ 13 ≈ ${M2(fixMonth(n.pay) * 3 / 13)}`)}; the row for ${M(n.E0)}: ${M(n.w)}. A month: ${eqS(`${M(n.w)} × 13 ÷ 3 ≈ ${M(n.with)}`)}.`; };
function tableWrongs(q, scale, msgF){
  const n = q.n, out = [];
  for(let e = n.E0 - 6; e <= n.E0 + 6; e++) if(e !== n.E0){ const v = wk(e, QY); if(v !== n.w) out.push({ v:v * scale, msg:msgF(e) }); }
  return out;
}
function kGross(per){
  const q = payQ(per, true), n = q.n, pw = PER_W[per];
  return item({ kind:"kGross", mq:q, q:`${q.name}${jobBit(q)} earns a salary of ${qp("inc", M(q.Sal))} a year, paid ${qp("per", { 52:"weekly", 26:"fortnightly", 12:"monthly" }[per])}.`,
    ask:`How much is ${q.name}'s ${qp("ask", "gross pay")} each ${pw}, before tax?${toCent(n.pay)}`, upTo:"gross",
    steps:[ step("num", { cat:"it-net", fields:[ fMoney("Gross pay =", n.pay, { wrongs:keepW([
      { v:q.Sal / 12, on:per !== 12, msg:`That divides by 12: a month's pay. A year is 52 weeks${per === 26 ? " (26 fortnights)" : ""}.` },
      { v:q.Sal / 26, on:per !== 26, msg:`That divides by 26: a fortnight's pay. A year is ${per === 52 ? "52 weeks" : "12 months"}.` },
      { v:q.Sal / 52, on:per !== 52, msg:`That divides by 52: a week's pay.` },
      { v:q.Sal / 48, msg:`A year is 52 weeks, not 48.` } ]) }) ],
      why:() => `${eqS(`${M(q.Sal)} ÷ ${per} = ${Mx(n.pay)}`)} a ${pw}.` }) ], tokens:tk(n.pay) });
}
function kPayg(per, f){
  const q = payQ(per, f), n = q.n, pw = PER_W[per];
  const ws = per === 52 ? tableWrongs(q, 1, e => `That is the amount for weekly earnings of ${M(e)}. Find the row for ${M(n.E0)}${hasCents(n.pay) ? ": the cents are ignored" : ""}.`)
    : per === 26 ? [{ v:n.w, msg:`That is the amount for one week (half the fortnight). Double it for the fortnight.` }].concat(tableWrongs(q, 2, e => `That doubles the amount for ${M(e)}. Half of ${Mx(n.pay)} is ${Mx(n.pay / 2)}: use the row for ${M(n.E0)}.`))
    : [{ v:n.w, msg:`That is the weekly amount. Convert it back to a month: × 13 ÷ 3.` }, { v:4 * n.w, msg:`A month is not 4 weeks: 52 weeks ÷ 12 months = 13/3 weeks. × 13 ÷ 3.` },
       { v:Math.floor(n.w * 13 / 3), on:Math.floor(n.w * 13 / 3) !== n.with, nudge:true, msg:"Nearly — round to the nearest dollar." },
       { v:Math.ceil(n.w * 13 / 3), on:Math.ceil(n.w * 13 / 3) !== n.with, nudge:true, msg:"Nearly — round to the nearest dollar." },
       { v:n.w * 13 / 3, on:Math.abs(n.w * 13 / 3 - n.with) > .001, nudge:true, msg:"Nearly — the tax table rounds to the nearest dollar." }];
  return item({ kind:"kPayg", mq:q, q:payText(q), ask:`Use the tax table. How much ${qp("ask", "tax is withheld")} from ${q.name}'s pay each ${pw}?`,
    extra:it => atoHTML(it, q), upTo:"with",
    steps:[ step("num", { cat:"it-payg", fields:[ fMoney("Withheld =", n.with, { wrongs:keepW(ws.concat([
      { v:n.T / per, msg:`That is the year's tax ÷ ${per}. The tax table also allows for the Medicare levy: read the table.` } ])) }) ],
      why:() => readWhy(q) }) ], tokens:tk(n.with) });
}
function kNet(per, f){
  const q = payQ(per, f), n = q.n, pw = PER_W[per];
  return item({ kind:"kNet", mq:q, q:payText(q), ask:`Use the tax table. What is ${q.name}'s ${qp("ask", "take-home pay")} each ${pw}, after tax?${toCent(n.net)}`,
    extra:it => atoHTML(it, q), upTo:"net",
    steps:[ step("num", { cat:"it-net", fields:[ fMoney("Take-home pay =", n.net, { wrongs:keepW([
      { v:n.with, msg:`That is the tax withheld. Take it off the gross pay.` },
      { v:n.pay + n.with, msg:`The tax comes off the pay, not on top of it.` },
      { v:n.pay - n.with - n.mp, msg:`The tax table already includes the Medicare levy: don't take it off again.` },
      { v:n.pay - n.T / per, msg:`Use the tax table: it includes the Medicare levy.` },
      { v:n.pay - n.w, on:per !== 52, msg:`That takes off the tax on one week. ${per === 26 ? "A fortnight's tax is double." : "A month's tax is × 13 ÷ 3 of a week's."}` } ]) }) ],
      why:() => `${readWhy(q)} Take-home: ${eqS(`${Mx(n.pay)} − ${M(n.with)} = ${Mx(n.net)}`)}.` }) ], tokens:tk(n.net) });
}
/* estimating the PAYG from the line: the year's tax ÷ 52, + 2% of the week's pay */
function kEst(){
  const q = payQ(52, false), n = q.n;
  return item({ kind:"kEst", mq:q, q:`${q.name}${jobBit(q)} earns a salary of ${qp("inc", M(q.Sal))}, paid weekly.`,
    ask:`Estimate the ${qp("ask", "tax withheld each week")}: the year's income tax ÷ 52, plus the 2% Medicare levy on a week's pay. Round each part to the nearest cent.`,
    extra:it => ratesHTML(it, n.R.i), upTo:"Add the Medicare levy",
    steps:[ step("num", { cat:"it-payg", tol:1, fields:[ Object.assign(fMoney("Estimate =", n.est, { wrongs:keepW([
      { v:n.Tp, msg:`That is the income tax only. Add 2% of the week's pay for the Medicare levy.` },
      { v:n.Tp + .02 * q.Sal, msg:`The levy is 2% of the WEEK's pay here: ${eqS(`0.02 × ${Mx(n.pay)}`)}.` },
      { v:n.T + .02 * q.Sal, msg:`That is for the year. Divide by 52 for a week.` },
      { v:(n.T + .02 * q.Sal) / 12, msg:`A week, not a month: divide by 52.` } ]) }), { tol:1 }) ],
      why:() => `Tax for the year: ${eqS(`${rowCalcV(n.R, n.over)} = ${Mx(n.T)}`)}. A week: ${eqS(`${Mx(n.T)} ÷ 52 ≈ ${M2(n.Tp)}`)}. Levy: ${eqS(`0.02 × ${M2(n.pay)} ≈ ${M2(n.mp)}`)}. Estimate: ${eqS(`${M2(n.Tp)} + ${M2(n.mp)} = ${M2(n.est)}`)}.` }) ],
    tokens:tk(n.est) });
}
/* the tax cut between two years: only the first row's rate changed */
function kCmp(){
  if(!PREV || YRS[PREV].r[0] === YRS[QY].r[0]) return kAvg(4, 1);
  const r0 = YRS[PREV].r[0], r1 = YRS[QY].r[0], row = pick([1, 2, 2, 3]);
  const X = uniq(() => incomeRow(row, row === 1 ? 100 : 1000)), q = taxQ(X, { cmp:PREV }), n = q.n;
  q.cmp = PREV;
  const d = r2(tax(X, PREV) - tax(X, QY)), less = d >= 0, amt = Math.abs(d), top = Math.min(X, 45000) - 18200;
  q.m0 = `${YRS[PREV].lab} vs ${YL} on ${M(X)}`;
  return item({ kind:"kCmp", mq:q, q:`In ${YRS[PREV].lab} the tax rate on taxable income from $18,201 to $45,000 was ${cts(r0)} in the dollar. In ${YL} it is ${cts(r1)}. The other rates and thresholds did not change. ${q.name}${jobBit(q)} has a taxable income of ${qp("inc", M(X))} in both years.`,
    ask:`How much ${qp("ask", less ? "less income tax" : "more income tax")} does ${q.name} pay in ${YL}?`,
    extra:it => ratesHTML(it, 1), upTo:answerStep(n.R),
    steps:[ step("num", { cat:"it-rates", fields:[ fMoney(less ? "Less tax =" : "More tax =", amt, { wrongs:keepW([
      { v:Math.abs(r0 - r1) * X, msg:`Only the dollars from $18,201 to $45,000 have a new rate: not all ${M(X)}.` },
      { v:Math.abs(r0 - r1) * (X - 18200), on:X > 45000, msg:`Above $45,000 nothing changed. Only the $26,800 in the first taxed row is ${cts(Math.abs(r0 - r1))} cheaper.` },
      { v:tax(X, QY), msg:`That is the tax in ${YL}. Compare it with ${YRS[PREV].lab}.` },
      { v:tax(X, PREV), msg:`That is the tax in ${YRS[PREV].lab}. Compare it with ${YL}.` } ]) }) ],
      why:() => `Only the ${M(top)} of income from $18,201 to ${M(Math.min(X, 45000))} changed rate, by ${cts(Math.abs(r0 - r1))} in the dollar: ${eqS(`${M(top)} × ${(Math.abs(r0 - r1)).toFixed(2)} = ${Mx(amt)}`)}. (Check: ${Mx(tax(X, PREV))} − ${Mx(tax(X, QY))}.)` }) ],
    tokens:tk(amt) });
}

/* ---- spot the mistake ---- */
function mcOpts(list){ return shuffle(list.map(o => ({ h:o.h, ok:!!o.ok }))); }
function kMistake(kind){
  let q, text, working, opts, tok, extra = "", upTo = null;
  if(kind === "myth"){
    const X = uniq(() => rnd(46, 58) * 1000); q = taxQ(X); const n = q.n;
    text = `${q.name}'s taxable income is ${M(X)}. ${q.name} says: “I'm in the 30c bracket now, so all my income is taxed at 30c.”`;
    working = `0.30 × ${M(X)} = ${M(.3 * X)}`;
    opts = [ { h:`Only the ${M(n.over)} over $45,000 is taxed at 30c: ${eqS(`$4,020 + 0.30 × ${M(n.over)} = ${Mx(n.T)}`)}.`, ok:true },
             { h:`The rate should be 15c: ${eqS(`0.15 × ${M(X)} = ${M(.15 * X)}`)}.` },
             { h:`The tax-free $18,200 comes off first: ${eqS(`0.30 × ${M(X - 18200)} = ${M(.3 * (X - 18200))}`)}.` },
             { h:`Nothing: the tax is ${M(.3 * X)}.` } ];
    tok = tk(n.T); upTo = answerStep(n.R);
  } else if(kind === "base"){
    const X = uniq(() => incomeRow(2, 1000)); q = taxQ(X); const n = q.n;
    text = `${q.name} worked out the income tax on a taxable income of ${M(X)} like this:`;
    working = `${M(X)} − $45,000 = ${M(n.over)}<br>0.30 × ${M(n.over)} = ${M(.3 * n.over)}<br>Tax = ${M(.3 * n.over)}`;
    opts = [ { h:`That is only the tax on the part over $45,000. Add the $4,020 on the first $45,000: ${Mx(n.T)}.`, ok:true },
             { h:`It should start from $18,200: ${eqS(`0.30 × ${M(X - 18200)} = ${M(.3 * (X - 18200))}`)}.` },
             { h:`All the income is taxed at 30c: ${M(.3 * X)}.` },
             { h:`Nothing: the tax is ${M(.3 * n.over)}.` } ];
    tok = tk(n.T); upTo = answerStep(n.R);
  } else if(kind === "dedTax"){
    q = dedTotal([2], 1000, 100); const n = q.n;
    text = `${q.name} earns ${M(q.G)} and can claim ${M(n.D)} of deductions. ${q.name} worked out the tax like this:`;
    working = `Tax on ${M(q.G)} = ${Mx(n.TG)}<br>${Mx(n.TG)} − ${M(n.D)} = ${Mx(n.TG - n.D)}`;
    opts = [ { h:`Deductions come off the income, not the tax: the tax on ${M(n.X)} is ${Mx(n.T)}.`, ok:true },
             { h:`The deductions should be added to the tax: ${Mx(n.TG + n.D)}.` },
             { h:`Only half the deductions count: ${Mx(n.TG - n.D / 2)}.` },
             { h:`Nothing: the tax is ${Mx(n.TG - n.D)}.` } ];
    tok = tk(n.T).concat(tk(n.saved)); upTo = "The tax";
  } else if(kind === "month4"){
    q = payQ(12, true); const n = q.n, q4 = Math.floor(n.pay / 4);
    text = `${q.name} is paid ${M(n.pay)} a month. To use the weekly tax table, ${q.name} found a week's pay like this:`;
    working = `${M(n.pay)} ÷ 4 = ${M(n.pay / 4)}`;
    opts = [ { h:`A month is not 4 weeks: there are 52 weeks in 12 months. ${eqS(`${M(n.pay)} × 3 ÷ 13 ≈ ${M2(n.pay * 3 / 13)}`)}, so use the row for ${M(n.E0)}.`, ok:true },
             { h:`A month is 30 days: ${eqS(`${M(n.pay)} ÷ 30 × 7 ≈ ${M2(n.pay / 30 * 7)}`)}.` },
             { h:`A month is 2 fortnights: ${M(n.pay / 2)} a fortnight, so ÷ 2.` },
             { h:`Nothing: a week's pay is ${M(n.pay / 4)}.` } ];
    tok = [M(n.E0)]; upTo = "with"; void q4;
  } else if(kind === "cents"){
    let w; for(let t = 0; t < 200; t++){ q = payQ(52, false); if(q.n.pay - q.n.E0 >= .5 && wk(q.n.E0 + 1, QY) !== q.n.w) break; }
    const n = q.n; w = wk(n.E0 + 1, QY);
    text = `${q.name} earns ${M2(n.pay)} a week. ${q.name} read the weekly tax table like this:`;
    working = `${M2(n.pay)} rounds to ${M(n.E0 + 1)}<br>Row for ${M(n.E0 + 1)}: ${M(w)} withheld`;
    opts = [ { h:`The table ignores the cents: use the row for ${M(n.E0)}, which is ${M(n.w)}.`, ok:true },
             { h:`The amount withheld should be rounded to the nearest $10 too: ${M(Math.round(w / 10) * 10)}.` },
             { h:`The row should be found from the pay ÷ 52.` },
             { h:`Nothing: ${M(w)} is withheld.` } ];
    q.tabN = 5; tok = tk(n.w); extra = it => atoHTML(it, q); upTo = "with";
  } else if(kind === "medi"){
    q = retQ(true); const n = q.n, wrong = r2(n.Wd - n.T);
    text = `${q.name} earns ${M(q.Sal)}. ${M(n.w)} was withheld each week (52 pays), and ${q.name} claims ${M(q.D)} of deductions. ${q.name} worked out the refund like this:`;
    working = `Withheld: 52 × ${M(n.w)} = ${M(n.Wd)}<br>Tax on ${M(n.X)} = ${Mx(n.T)}<br>Refund = ${M(n.Wd)} − ${Mx(n.T)} = ${Mx(wrong)}`;
    const right = n.diff >= 0 ? `a refund of ${Mx(n.diff)}` : `a tax bill of ${Mx(-n.diff)}`;
    opts = [ { h:`The tax withheld includes the Medicare levy: compare it with the tax + 2% levy, ${Mx(n.due)}. That gives ${right}.`, ok:true },
             { h:`The tax should be on the whole salary, ${M(q.Sal)}, not the taxable income.` },
             { h:`The deductions should come off the refund: ${Mx(wrong - q.D)}.` },
             { h:`Nothing: the refund is ${Mx(wrong)}.` } ];
    tok = tk(Math.abs(n.diff)).concat(tk(n.due)); upTo = "med";
  } else if(kind === "whole"){
    q = dedTotal([2, 3], 100, 10); const n = q.n;
    text = `${q.name} earns ${M(q.G)} and claims ${M(n.D)} of deductions. ${q.name} worked out the tax like this:`;
    working = `Tax on ${M(q.G)}: ${rowCalcV(rowOf(q.G, QY), q.G - rowOf(q.G, QY).lo)} = ${Mx(n.TG)}`;
    opts = [ { h:`Tax is on the taxable income: ${eqS(`${M(q.G)} − ${M(n.D)} = ${M(n.X)}`)}, so the tax is ${Mx(n.T)}.`, ok:true },
             { h:`The deductions come off the tax: ${Mx(n.TG - n.D)}.` },
             { h:`The deductions are added to the income: tax on ${M(q.G + n.D)}.` },
             { h:`Nothing: the tax is ${Mx(n.TG)}.` } ];
    tok = tk(n.T); upTo = "The tax";
  } else {      /* myth2: a pay rise into the next bracket */
    for(let t = 0; t < 200; t++){
      const X = 45000 - pick([200, 300, 400, 500, 600, 700, 800]), D = 1000;
      if(USED.has(X)) continue; USED.add(X);
      q = prep(Object.assign({ mode:"A", type:"rise", X, D }, who(X))); break;
    }
    const n = q.n, pc = n.pc;
    text = `${q.name}'s taxable income is ${M(q.X)}. A ${M(q.D)} pay rise would take it over $45,000. ${q.name} says: “I'll turn it down. Over $45,000 all my income is taxed at 30c, so I'd be worse off.”`;
    working = "";
    opts = [ { h:`Only the ${M(pc[1].d)} over $45,000 is taxed at 30c. Extra tax: ${eqS(`${M(pc[0].d)} × 0.15 + ${M(pc[1].d)} × 0.30 = ${Mx(n.extra)}`)}, so ${q.name} keeps ${Mx(n.keep)} of the rise.`, ok:true },
             { h:`${q.name} is right: the tax would go from ${Mx(n.T0)} to ${M(.3 * n.X1)}.` },
             { h:`${q.name} keeps all ${M(q.D)}: pay rises aren't taxed.` },
             { h:`${q.name} keeps ${M(q.D * .7)}: the whole rise is taxed at 30c.` } ];
    tok = tk(n.keep).concat(tk(n.extra)); upTo = "The extra tax";
  }
  const right = opts[0].h;
  return item({ kind:"kMistake", mq:q, q:text, working, extra, upTo, ask:`What went wrong?`,
    steps:[ step("mc", { cat:"it-mistake", opts:mcOpts(opts), why:() => right }) ], tokens:tok });
}

const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Reading the tax rates with friendly numbers, the tax-free threshold, the Medicare levy, taxable income, a week's pay, the weekly tax table and take-home pay." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Any row of the tax rates, the average rate, which receipts can be claimed, taxable income from receipts, a fortnight's tax and pay, a pay rise, and a mistake to spot." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"Any dollars, working back from the tax to the income, the $1,000 standard deduction, what a deduction saves, a month's tax and pay, a refund or tax bill, and a mistake." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Working backwards to the cent, a pay rise across a threshold, one donation saving two people different amounts, estimating PAYG, the tax cut between years, and the bracket myth." }
};
const ORDER = ["sweet", "mild", "medium", "spicy"];
const strip0 = h => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
const extraOf = it => typeof it.extra === "function" ? it.extra(it) : (it.extra || "");
const plainQ = it => strip0(it.q + " " + it.ask + " " + extraOf(it) + " " + it.working);
function safe(f){ let it; for(let t = 0; t < 25; t++){ it = f(); if(!(it.rx || []).some(r => { r.lastIndex = 0; return r.test(plainQ(it)); })) return it; } return it; }
function buildPaper(level){ USED = new Set(); RECENT.length = 0; return paperFor(level).map(safe); }
const STD = () => !!YRS[QY].std;
function paperFor(level){
  if(level === "sweet") return [
    () => kOver(2, 1000), () => kTax(1, 1000), () => kTax(2, 1000), () => kTaxFree(), () => kTax(2, 1000),
    () => kMedi(), () => kTaxableTotal(), () => kGross(52), () => kPayg(52, true), () => kNet(52, true) ];
  if(level === "mild") return [
    () => kTax(3, 100), () => kTax(pick([1, 2]), 100), () => kAvg(2, 100), () => kSort(true), () => kTaxableRcpt(true),
    () => kPayg(26, true), () => kNet(26, true), () => kRise(false, "extra", 1000), () => kRise(false, "keep", 1000), () => kMistake(pick(["myth", "base"])) ];
  if(level === "medium") return [
    () => kTax(pick([2, 3, 4]), 1), () => kBack([1, 2, 3], 100), () => STD() ? kStd("D") : kTaxableRcpt(false), () => kSaved([2, 3], 100),
    () => kPayg(12, true), () => kNet(12, true), () => kDue(), () => kAvg(pick([3, 4]), 1), () => kRet(true), () => kMistake(pick(["dedTax", "month4", "cents"])) ];
  return [
    () => kBack([2, 3, 4], 1), () => kRise(true, "extra"), () => kRise(true, "keep"), () => kTwo(), () => kRet(false),
    () => kEst(), () => kCmp(), () => kSaved([2], 1, true), () => STD() ? kStd("X") : kTaxableRcpt(false), () => kMistake(pick(["medi", "whole", "myth2"])) ];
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
    if(raw == null || raw === "") return { invalid:"Choose a refund or a tax bill first." };
    return raw === f.ans ? { ok:true } : { ok:false, why:f.wrongMsg };
  }
  if(empty(raw)) return { invalid:"Type your answer first." };
  const v = parseNum(raw);
  if(isNaN(v)) return { invalid:f.mode === "money" ? "Type an amount of money, like 1254.50." : "Type the rate as a number, like 25.4." };
  if(f.mode === "money"){
    const c = v * 100, a = Math.round(f.ans * 100), tol = (s && s.tol) || .5;
    if(Math.abs(c - a) <= tol + 1e-6) return dpOf(raw) > 2 ? { nudge:"Nearly — give it to the nearest cent (2 decimal places)." } : { ok:true };
    if(dpOf(raw) > 2 && Math.abs(c - a) < 1) return { nudge:"Nearly — give it to the nearest cent (2 decimal places)." };
    if(dpOf(raw) === 0 && a % 100 !== 0 && Math.abs(c - a) < 100) return { nudge:"Nearly — give the cents too, like 1254.50." };
    const w = (f.wrongs || []).find(x => Math.abs(c - x.v * 100) <= 1 + 1e-6);
    if(w && w.nudge) return { nudge:w.msg };
    return { ok:false, why:w ? w.msg : null };
  }
  /* a percentage to 1 decimal place */
  if(Math.abs(v - f.ans) <= .05 + 1e-9) return { ok:true };
  if(v > 0 && v < 1 && Math.abs(v * 100 - f.ans) <= .05 + 1e-9) return { nudge:"Give the rate as a percentage, like 25.4, not as a decimal." };
  const w = (f.wrongs || []).find(x => Math.abs(v - x.v) <= .05 + 1e-9);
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
  if(s.t === "sort"){
    if(s.chips.some((c, i) => !s.picks[i])) return { invalid:"Choose Claim or Can't claim on every receipt first." };
    const marks = s.chips.map((c, i) => (s.picks[i] === "y") === (EXP[c.e].k !== "no"));
    const ok = marks.every(Boolean);
    const wrong = s.chips.filter((c, i) => !marks[i]).map(c => `<b>${EXP[c.e].n}</b> ${EXP[c.e].k !== "no" ? "can" : "can't"} be claimed: ${EXP[c.e].why.toLowerCase()}.`);
    return { ok, marks, fix:ok ? null : wrong.join(" ") };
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the graph if it helps: Show me, or drag along the line</span>`, "hint");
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
    return `<label class="ansRow"><span class="lab">${f.lab}</span>${f.pre ? `<span class="pre">${f.pre}</span>` : ""}<input class="cell ans${m}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${esc(v == null ? "" : v)}"${locked ? " readonly" : ""} aria-label="${esc(f.lab.replace(/\s*[=:]\s*$/, ""))}${f.mode === "money" ? " in dollars" : ""}"><span class="unit">${f.unit}</span></label>`;
  }).join("") + `</div>`;
  if(s.t === "sort") return receiptsHTML(it, it.mq, s);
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
const CALC_KEY = "mmt.incomeTaxQuiz.calc";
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
const CAT_NAMES = { "it-rates":"Tax from the rates", "it-avg":"Average and marginal rates", "it-back":"Working backwards", "it-rise":"Pay rises",
  "it-deduct":"Deductions and taxable income", "it-saved":"What deductions save", "it-payg":"PAYG from the tax table", "it-net":"Gross and take-home pay",
  "it-medicare":"The Medicare levy", "it-return":"Refund or tax bill", "it-mistake":"Spot the mistake" };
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
    .concat(["level:" + Q.levelKey, "year:" + QY, "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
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
  $("lvlYear").textContent = YL;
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
window.__ITQ__ = { S, Q, LEVELS, ORDER, QY, YRS, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, parseNum, Calc,
  modelNext, modelBack, modelEnd, setProbe, clearProbe, MASK, drawModel, rows, rowOf, tax, taxInv, wk, withFor, medi, claimOf, EXP, M, Mx, M2,
  kTax, kTaxFree, kOver, kAvg, kBack, kRise, kTaxableTotal, kSort, kTaxableRcpt, kStd, kSaved, kTwo, kMedi, kDue, kRet, kGross, kPayg, kNet, kEst, kCmp, kMistake,
  get ST(){ return ST; }, get G(){ return G; }, get MQ(){ return MQ; }, lastStep, extraOf };
})();
