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
  /* ---------------- money: dollars, shown to the cent only when there are cents ---------------- */
  const r2 = v => Math.round(v * 100 + (v >= 0 ? 1e-6 : -1e-6)) / 100;
  function money(v, dp){
    const neg = v < -.004, a = Math.abs(r2(v));
    let d = Math.floor(a + 1e-9), c = Math.round((a - d) * 100); if(c === 100){ d++; c = 0; }
    return (neg ? "−" : "") + "$" + d.toLocaleString("en-AU") + (c || dp === 2 ? "." + String(c).padStart(2, "0") : "");
  }
  const M = v => money(v), M2 = v => money(v, 2);
  const hasC = v => Math.abs(r2(v) - Math.round(r2(v))) > .004;
  const Mx = v => hasC(v) ? M2(v) : M(v);
  const cts = r => Math.round(r * 100) + "c";
  const dec = r => r.toFixed(2);
  const pctS = v => (+(v * 100).toFixed(1)) + "%";
  const nb = s => String(s).replace(/ /g, "&nbsp;");
  const A$ = v => `<b class="cA">${v}</b>`;

  /* ---------------- the tax rates (ATO, Australian residents; the Medicare levy is separate) ----------------
     2025–26 and 2026–27: ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents. 2027–28: legislated in the
     Treasury Laws Amendment (More Cost of Living Relief) Act 2025 (14% on the first bracket). The bases are computed
     from the rates, so every row of every year is consistent: 15c × $26,800 = $4,020 and so on.
     payg = Schedule 1, Scale 2 (tax-free threshold claimed; includes the Medicare levy), weekly coefficients [less than, a, b]:
     withholding y = a·x − b with x = weekly earnings in whole dollars + 99c, rounded to the nearest dollar.
     The ATO publishes the 2027–28 schedule in June 2027, so that year has none yet. */
  const YRS = {
    "2025-26":{ lab:"2025–26", r:[.16, .30, .37, .45], std:false,
      payg:[[361, 0, 0], [500, .16, 57.8462], [625, .26, 107.8462], [721, .18, 57.8462], [865, .189, 64.3365], [1282, .3227, 180.0385], [2596, .32, 176.5769], [3653, .39, 358.3077], [Infinity, .47, 650.6154]] },
    "2026-27":{ lab:"2026–27", r:[.15, .30, .37, .45], std:true,
      payg:[[362, 0, 0], [538, .15, 54.3462], [673, .25, 108.2135], [721, .17, 54.3473], [865, .179, 60.8377], [1282, .3227, 185.1935], [2596, .32, 181.7319], [3653, .39, 363.4627], [Infinity, .47, 655.7704]] },
    "2027-28":{ lab:"2027–28", r:[.14, .30, .37, .45], std:true, payg:null }
  };
  const TH = [0, 18200, 45000, 135000, 190000];
  const RC = ["var(--r0)", "var(--r1)", "var(--r2)", "var(--r3)", "var(--r4)"];
  const RCT = ["var(--r0T)", "var(--r1T)", "var(--r2T)", "var(--r3T)", "var(--r4T)"];
  const MEDI = .02;
  const ROWS = {};
  const yr = () => S.set.year;
  function rows(y){
    y = y || yr();
    if(ROWS[y]) return ROWS[y];
    const out = []; let base = 0;
    for(let i = 0; i < 5; i++){
      const lo = TH[i], hi = i < 4 ? TH[i + 1] : Infinity, r = i ? YRS[y].r[i - 1] : 0;
      out.push({ i, lo, hi, r, base });
      if(hi < Infinity) base = r2(base + r * (hi - lo));
    }
    return (ROWS[y] = out);
  }
  function rowOf(x, y){ const R = rows(y); for(let i = 4; i > 0; i--) if(x > R[i].lo + 1e-9) return R[i]; return R[0]; }
  const taxF = (x, y) => { const R = rowOf(x, y); return R.base + R.r * (x - R.lo); };
  const tax = (x, y) => r2(taxF(x, y));
  function taxInv(T, y){
    const R = rows(y); if(T <= 0) return TH[1];
    for(let i = 4; i > 0; i--) if(T > R[i].base + 1e-9) return R[i].lo + (T - R[i].base) / R[i].r;
    return TH[1];
  }
  const myth = (x, y) => rowOf(x, y).r * x;
  const medi = x => r2(MEDI * x);
  function rowRange(R){ return R.i === 0 ? "0 – $18,200" : R.hi === Infinity ? `${M(R.lo + 1)} and over` : `${M(R.lo + 1)} – ${M(R.hi)}`; }
  function rowRule(R){ return R.i === 0 ? "Nil" : (R.base ? `${M(R.base)} plus ` : "") + `${cts(R.r)} for each $1 over ${M(R.lo)}`; }
  /* pieces of income between a and b (a < b), cut at the thresholds */
  function pieces(a, b, y){
    const out = []; let x = a;
    while(x < b - 1e-9){
      const R = rowOf(x + 1e-6, y), e = Math.min(b, R.hi);
      out.push({ a:x, b:e, r:R.r, i:R.i, d:e - x, t:r2(R.r * (e - x)) });
      x = e;
    }
    return out;
  }

  /* PAYG withholding, Schedule 1 Scale 2 */
  function wk(E, y){
    const P = YRS[y || yr()].payg; if(!P) return null;
    const x = Math.floor(E + 1e-9) + .99;
    for(const [up, a, b] of P) if(x < up){ if(!a) return 0; return Math.max(0, Math.floor(Math.round((a * x - b) * 1e6) / 1e6 + .5)); }
    return null;
  }
  function wkLine(E, y){ const P = YRS[y || yr()].payg; if(!P) return null; for(const [up, a, b] of P) if(E < up) return Math.max(0, a * E - b); return null; }
  const fixMonth = m => { m = r2(m); return Math.round(m * 100) % 100 === 33 ? r2(m + .01) : m; };
  function weekOf(pay, per){ return per === 52 ? Math.floor(pay + 1e-9) : per === 26 ? Math.floor(pay / 2 + 1e-9) : Math.floor(fixMonth(pay) * 3 / 13 + 1e-9); }
  function withFor(pay, per, y){
    y = y || yr(); if(!YRS[y].payg) return null;
    const w = wk(weekOf(pay, per), y);
    return per === 52 ? w : per === 26 ? 2 * w : Math.floor(w * 13 / 3 + .5);
  }

  /* ---------------- people ---------------- */
  const NAMES = ["Priya","Marco","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Ben","Lily","Nadia","Jo","Ruben","Mei","Liam","Ava","Omar","Isla","Jack","Ruby"];
  const JOBS = [
    { k:"barista", t:"a part-time barista", lo:9000, hi:17800, ex:["course"] },
    { k:"retail", t:"a retail assistant", lo:24000, hi:44500, ex:["course", "suitW"] },
    { k:"apprentice", t:"an apprentice electrician", lo:30000, hi:46000, ex:["tools", "boots", "hivis", "course"] },
    { k:"farmhand", t:"a farmhand", lo:47000, hi:62000, ex:["boots", "tools", "hivis"] },
    { k:"childcare", t:"an early childhood educator", lo:52000, hi:66000, ex:["course", "books", "class"] },
    { k:"chef", t:"a chef", lo:56000, hi:74000, ex:["knives", "chefu", "course"] },
    { k:"designer", t:"a graphic designer", lo:60000, hi:88000, ex:["software", "laptop", "wfh"] },
    { k:"truckie", t:"a truck driver", lo:64000, hi:90000, ex:["hivis", "tolls", "boots"] },
    { k:"nurse", t:"a nurse", lo:68000, hi:98000, ex:["scrubs", "course", "books"] },
    { k:"plumber", t:"a plumber", lo:70000, hi:112000, ex:["tools", "boots", "hivis", "course"] },
    { k:"electrician", t:"an electrician", lo:72000, hi:110000, ex:["tools", "boots", "hivis", "course"] },
    { k:"police", t:"a police officer", lo:78000, hi:106000, ex:["boots", "course", "books"] },
    { k:"physio", t:"a physiotherapist", lo:78000, hi:104000, ex:["course", "books", "wfh"] },
    { k:"teacher", t:"a teacher", lo:80000, hi:124000, ex:["class", "course", "wfh"] },
    { k:"pharmacist", t:"a pharmacist", lo:90000, hi:120000, ex:["course", "books", "wfh"] },
    { k:"developer", t:"a software developer", lo:95000, hi:160000, ex:["laptop", "course", "wfh"] },
    { k:"engineer", t:"a mining engineer", lo:140000, hi:230000, ex:["hivis", "boots", "course"] },
    { k:"pilot", t:"an airline pilot", lo:150000, hi:260000, ex:["course", "books"] },
    { k:"surgeon", t:"a surgeon", lo:240000, hi:420000, ex:["course", "books"] }
  ];
  const EXP = {
    tools:{ n:"Tools and equipment", k:"work", lo:250, hi:900, why:"Used to earn the income" },
    boots:{ n:"Safety boots", k:"work", lo:140, hi:260, why:"Protective clothing for work" },
    hivis:{ n:"Hi-vis work shirts", k:"work", lo:80, hi:180, why:"Protective clothing for work" },
    scrubs:{ n:"Scrubs with the hospital's logo", k:"work", lo:120, hi:240, why:"A uniform with the employer's logo" },
    course:{ n:"A course for work", k:"work", lo:250, hi:700, why:"Study linked to the job" },
    books:{ n:"Textbooks for work", k:"work", lo:60, hi:180, why:"Used to earn the income" },
    wfh:{ n:"Working from home costs", k:"work", lo:150, hi:450, why:"Power and internet while working from home" },
    laptop:{ n:"Laptop (the work share)", k:"work", lo:400, hi:950, why:"The part used for work" },
    knives:{ n:"Chef's knives", k:"work", lo:160, hi:380, why:"Tools used to earn the income" },
    chefu:{ n:"Chef's uniform", k:"work", lo:100, hi:200, why:"A uniform for work" },
    class:{ n:"Classroom resources", k:"work", lo:150, hi:450, why:"Bought for work and not paid back" },
    tolls:{ n:"Tolls between work sites", k:"work", lo:90, hi:350, why:"Travel between work sites" },
    software:{ n:"Design software", k:"work", lo:250, hi:650, why:"Used to earn the income" },
    suitW:{ n:"Name badge and work polo", k:"work", lo:40, hi:90, why:"A uniform with the shop's logo" },
    union:{ n:"Union fees", k:"extra", lo:300, hi:700, why:"Claimed as well as work expenses" },
    assoc:{ n:"Professional association fee", k:"extra", lo:150, hi:450, why:"Claimed as well as work expenses" },
    donate:{ n:"Donation to a registered charity", k:"extra", lo:50, hi:500, why:"A gift to a registered charity" },
    agent:{ n:"Tax agent's fee", k:"extra", lo:120, hi:260, why:"The cost of doing a tax return" },
    drive:{ n:"Driving from home to work", k:"no", lo:800, hi:2400, why:"Trips between home and work are private" },
    lunch:{ n:"Lunches at work", k:"no", lo:900, hi:2000, why:"Food is a private expense" },
    suit:{ n:"A suit to wear to work", k:"no", lo:250, hi:600, why:"Everyday clothes are private, even worn to work" },
    care:{ n:"Childcare", k:"no", lo:2000, hi:6000, why:"Childcare is a private expense" },
    fine:{ n:"Parking fine", k:"no", lo:90, hi:180, why:"Fines can't be claimed" },
    raffle:{ n:"Charity raffle tickets", k:"no", lo:20, hi:60, why:"Not a gift: there was a chance to win" },
    gym:{ n:"Gym membership", k:"no", lo:500, hi:900, why:"Keeping fit is private" }
  };
  const UNION = ["apprentice", "farmhand", "childcare", "chef", "truckie", "nurse", "plumber", "electrician", "police", "teacher", "retail"];
  const ASSOC = ["nurse", "physio", "pharmacist", "engineer", "developer", "teacher", "designer", "pilot", "surgeon"];
  const jobFor = x => { const c = JOBS.filter(j => x >= j.lo && x <= j.hi); return c.length ? pick(c) : null; };
  function who(x, avoid){
    let name, t = 0; do { name = pick(NAMES); } while((RECENT.includes(name) || (avoid && avoid.includes(name))) && ++t < 40);
    RECENT.unshift(name); RECENT.length = Math.min(RECENT.length, 8);
    const j = jobFor(x);
    return { name, job:j ? j.t : "", jk:j ? j.k : "" };
  }


  /* ---------------- questions ----------------
     q.mode A: type "tax" { X } · "back" { X } (the tax is shown, the income found) · "rise" { X, D }
     q.mode B: type "ded" { G, chips[] } · "two" { P:[{name,job,X},{…}], D }
     q.mode C: type "pay" { Sal, per } · "ret" { Sal, D }
     prep() works every number out for the year on the board, so switching the year keeps the question. */
  const fr = () => S.set.friendly;
  function incomeIn(lo, hi, step){ step = step || (fr() ? 100 : 1); return roundTo(rnd(Math.ceil(lo / step), Math.floor(hi / step)) * step, step); }
  function makeA(force){
    let type = force || S.set.askA;
    if(type === "mix"){ const u = Math.random(); type = u < .55 ? "tax" : u < .8 ? "back" : "rise"; }
    if(type === "tax"){
      const u = Math.random(), band = u < .1 ? [9000, 18000] : u < .3 ? [21000, 44800] : u < .8 ? [46000, 131000] : u < .92 ? [138000, 186000] : [196000, 380000];
      const X = incomeIn(band[0], band[1]), p = who(X);
      return { mode:"A", type, X, ...p };
    }
    if(type === "back"){
      const u = Math.random(), band = u < .25 ? [22000, 44000] : u < .85 ? [48000, 130000] : [140000, 185000];
      const X = incomeIn(band[0], band[1], fr() ? 1000 : 100), p = who(X);
      return { mode:"A", type, X, ...p };
    }
    /* a pay rise: usually inside one row, sometimes across a threshold */
    const cross = Math.random() < .3;
    let X, D;
    if(cross){
      const t = pick([45000, 45000, 135000, 18200]);
      D = pick([2000, 3000, 4000, 5000, 6000]);
      X = t - roundTo(D * (.25 + Math.random() * .5), fr() ? 500 : 100);
    } else {
      const band = pick([[24000, 40000], [48000, 70000], [70000, 125000], [140000, 180000]]);
      D = pick([1000, 2000, 2500, 3000, 4000, 5000]);
      X = incomeIn(band[0], band[1] - D, 1000);
    }
    const p = who(X);
    return { mode:"A", type:"rise", X, D, ...p };
  }
  function amt(e){ const E = EXP[e]; return fr() ? roundTo(rnd(E.lo, E.hi), 10) : rnd(E.lo, E.hi); }
  function makeB(force){
    let type = force || S.set.askB;
    if(type === "mix") type = Math.random() < .78 ? "ded" : "two";
    if(type === "two"){
      const D = pick([500, 1000, 1000, 1500, 2000]);
      const XA = incomeIn(18200 + D + 3000, 44000, 1000), XB = Math.random() < .7 ? incomeIn(135000 + D + 3000, 186000, 1000) : incomeIn(195000 + D, 320000, 1000);
      const a = who(XA), b = who(XB, [a.name]);
      return { mode:"B", type, D, P:[{ X:XA, ...a }, { X:XB, ...b }] };
    }
    const pool = JOBS.filter(j => j.lo >= 30000 && j.hi <= 240000);
    for(let t = 0; t < 200; t++){
      const j = pick(pool), small = YRS[yr()].std && Math.random() < .45;
      const work = shuffle(j.ex).slice(0, rnd(2, Math.min(3, j.ex.length)));
      const chips = work.map(e => ({ e, v:amt(e) }));
      const W = chips.reduce((s, c) => s + c.v, 0);
      if(small ? W >= 1000 : W < 1100) continue;
      const extras = [];
      if(UNION.includes(j.k) && Math.random() < .55) extras.push("union");
      if(ASSOC.includes(j.k) && Math.random() < .35) extras.push("assoc");
      if(Math.random() < .45) extras.push("donate");
      if(Math.random() < .2) extras.push("agent");
      extras.slice(0, 2).forEach(e => chips.push({ e, v:amt(e) }));
      shuffle(["drive", "lunch", "suit", "care", "fine", "raffle", "gym"]).slice(0, rnd(1, 2)).forEach(e => chips.push({ e, v:amt(e) }));
      if(chips.length > 6) chips.length = 6;
      const D = claimOf(chips, yr()).D;
      const cross = Math.random() < .2;
      let G;
      if(cross){
        const ts = [45000, 135000].filter(t => t > j.lo && t < j.hi + D);
        if(!ts.length) continue;
        const th = pick(ts);
        G = th + roundTo(rnd(Math.ceil(D * .2), Math.floor(D * .7)), fr() ? 100 : 1);
      } else G = incomeIn(j.lo, j.hi);
      const X = G - D;
      if(X <= 18200 + 500) continue;
      if(!cross && rowOf(X).i !== rowOf(G).i) continue;
      const p = who(G); p.job = j.t; p.jk = j.k;
      return { mode:"B", type:"ded", G, chips:shuffle(chips), ...p };
    }
    return { mode:"B", type:"ded", G:72500, name:"Marco", job:"an electrician", jk:"electrician",
      chips:[{ e:"tools", v:640 }, { e:"drive", v:1200 }, { e:"union", v:480 }, { e:"boots", v:190 }, { e:"donate", v:150 }] };
  }
  /* what can be claimed: from 2026–27 work expenses of $1,000 or less are replaced by the $1,000 standard deduction */
  function claimOf(chips, y){
    const W = chips.filter(c => EXP[c.e].k === "work").reduce((s, c) => s + c.v, 0);
    const Ex = chips.filter(c => EXP[c.e].k === "extra").reduce((s, c) => s + c.v, 0);
    const std = YRS[y].std && W < 1000;
    const workClaim = std ? 1000 : W;
    return { W, Ex, std, workClaim, D:workClaim + Ex };
  }
  function makeC(force){
    let type = force || S.set.askC;
    if(type === "mix"){ const u = Math.random(); type = u < .38 ? "52" : u < .62 ? "26" : u < .8 ? "12" : "ret"; }
    if(type === "ret"){
      const w = fr() ? roundTo(rnd(1350, 2500), 10) : rnd(1350, 2500), Sal = fr() ? w * 52 : roundTo(w * 52, 100);
      const D = fr() ? roundTo(rnd(400, 3200), 10) : rnd(400, 3200);
      const p = who(Sal);
      return { mode:"C", type:"ret", Sal, D, ...p };
    }
    const per = +type;
    let Sal;
    if(fr()){
      if(per === 52) Sal = roundTo(rnd(800, 2600), 10) * 52;
      else if(per === 26) Sal = roundTo(rnd(1700, 5000), 20) * 26;
      else Sal = roundTo(rnd(3800, 11000), 100) * 12;
    } else Sal = roundTo(rnd(42000, 135000), 100);
    const p = who(Sal);
    return { mode:"C", type:"pay", Sal, per, ...p };
  }
  function makeQ(){ const m = S.set.mode; return m === "B" ? makeB() : m === "C" ? makeC() : makeA(); }

  function prep(q){
    const y = yr(), n = {};
    if(q.type === "tax"){ n.R = rowOf(q.X, y); n.T = tax(q.X, y); n.over = q.X - n.R.lo; n.part = r2(n.R.r * n.over); n.avg = n.T / q.X; n.myth = r2(myth(q.X, y)); }
    if(q.type === "back"){ n.T = tax(q.X, y); n.R = rowOf(q.X, y); n.part = r2(n.T - n.R.base); n.over = q.X - n.R.lo; }
    if(q.type === "rise"){ n.X1 = q.X + q.D; n.T0 = tax(q.X, y); n.T1 = tax(n.X1, y); n.extra = r2(n.T1 - n.T0); n.keep = r2(q.D - n.extra); n.pc = pieces(q.X, n.X1, y); n.R0 = rowOf(q.X, y); n.R1 = rowOf(n.X1, y); }
    if(q.type === "ded"){
      Object.assign(n, claimOf(q.chips, y));
      n.X = q.G - n.D; n.R = rowOf(n.X, y); n.T = tax(n.X, y); n.over = n.X - n.R.lo; n.part = r2(n.R.r * n.over);
      n.TG = tax(q.G, y); n.saved = r2(n.TG - n.T); n.pc = pieces(n.X, q.G, y);
    }
    if(q.type === "two"){ n.P = q.P.map(p => { const X1 = p.X - q.D, T0 = tax(p.X, y), T1 = tax(X1, y); return { X1, T0, T1, saved:r2(T0 - T1), R:rowOf(p.X, y), pc:pieces(X1, p.X, y) }; }); n.diff = r2(n.P[1].saved - n.P[0].saved); }
    if(q.type === "pay"){
      n.per = q.per; n.pay = q.Sal / q.per; n.R = rowOf(q.Sal, y); n.T = tax(q.Sal, y); n.over = q.Sal - n.R.lo;
      n.Tp = n.T / q.per; n.mp = MEDI * n.pay; n.est = r2(r2(n.Tp) + r2(n.mp));
      n.E0 = weekOf(n.pay, q.per); n.w = wk(n.E0, y); n.with = withFor(n.pay, q.per, y);
      n.wd = n.with == null ? Math.round(n.est) : n.with;
      n.net = r2(r2(n.pay) - n.wd);
    }
    if(q.type === "ret"){
      n.per = 52; n.pay = q.Sal / 52; n.E0 = Math.floor(n.pay + 1e-9);
      n.w = wk(n.E0, y); if(n.w == null) n.w = Math.round((tax(q.Sal, y) + MEDI * q.Sal) / 52);
      n.Wd = 52 * n.w; n.X = q.Sal - q.D; n.R = rowOf(n.X, y); n.T = tax(n.X, y); n.over = n.X - n.R.lo; n.M = medi(n.X); n.due = r2(n.T + n.M); n.diff = r2(n.Wd - n.due);
    }
    q.n = n;
    return q;
  }

  /* ---------------- the steps ----------------
     A step is a STATE: the elements on the graph (each with an id), the camera (cam = the largest income on screen),
     wk (0 a year, 1 a pay period), the highlighted row of the table, and what the panel shows. Everything on screen
     blends from step k−1 to step k, so Back plays every move in reverse. */
  let ST = [];
  const camFor = x => { const v = Math.max(60000, x * 1.3), p = Math.pow(10, Math.floor(Math.log10(v))); for(const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if(m * p >= v - 1e-6) return m * p; return 10 * p; };
  function builder(cam){
    let sc = [];
    const B = {
      ST:[],
      add(...els){ els.forEach(e => { sc = sc.filter(o => o.id !== e.id); sc.push(e); }); return B; },
      upd(id, p){ sc = sc.map(o => o.id === id ? Object.assign({}, o, p) : o); return B; },
      drop(...ids){ sc = sc.filter(o => !ids.includes(o.id)); return B; },
      step(s){
        const prev = B.ST[B.ST.length - 1] || { cam, wk:0, per:52, hi:-1, panel:{}, zoom:null };
        B.ST.push(Object.assign({ cam:prev.cam, wk:prev.wk, per:prev.per, hi:prev.hi, zoom:prev.zoom }, s, { panel:Object.assign({}, prev.panel, s.panel || {}), sc:sc.map(o => Object.assign({}, o)) }));
        return B;
      }
    };
    return B;
  }
  const E = {
    band:(i) => ({ id:"band", k:"band", row:i, a:1 }),
    mk:(id, x, o) => Object.assign({ id, k:"mk", x, a:1, pa:1, cv:0 }, o),
    gh:(id, x, o) => Object.assign({ id, k:"gh", x, a:1, cv:0 }, o),
    base:(R) => ({ id:"base", k:"base", x:R.lo, y:R.base, row:R.i, a:1 }),
    run:(x0, x1, y, lab, col) => ({ id:"run", k:"run", x0, x1, y, lab, col, a:1 }),
    rise:(x, y0, y1, lab, col, id) => ({ id:id || "rise", k:"rise", x, y0, y1, lab, col, a:1 }),
    ybr:(y0, y1, lab) => ({ id:"ybr", k:"ybr", y0, y1, lab, a:1 }),
    yin:(y) => ({ id:"yin", k:"yin", y, a:1 }),
    sl:(x) => ({ id:"sl", k:"sl", x, a:1 }),
    stack:(x) => ({ id:"stack", k:"stack", x, a:1 }),
    ray:(x) => ({ id:"ray", k:"ray", x, a:1 }),
    myth:(x) => ({ id:"myth", k:"myth", x, a:1 }),
    med:() => ({ id:"med", k:"med", a:1 }),
    ato:() => ({ id:"ato", k:"ato", a:1 }),
    tri:(id, x0, x1, col, labs, sum) => ({ id, k:"tri", x0, x1, col, labs, sum, a:1 }),
    lvl:(y, lab) => ({ id:"lvl", k:"lvl", y, lab, a:1 })
  };
  const slOn = () => S.set.slices;
  /* a zoom box: the part of the graph a step looks at closely (the camera glides in so it fills the board) */
  const zTri = (x0, x1) => ({ x0, x1, y0:taxF(x0), y1:taxF(x1) });

  /* the row of the table as a calculation: “$4,020 + 0.30 × $23,400” */
  const rowCalc = (R, over) => R.i === 0 ? "$0" : R.base ? `${M(R.base)} + ${dec(R.r)} × ${M(over)}` : `${dec(R.r)} × ${M(over)}`;
  const baseTip = (R, y) => {
    if(R.i <= 1) return R.i ? "The first $18,200 is tax-free, so the tax starts at $0." : "";
    const P = rows(y)[R.i - 1];
    return `${M(R.base)} is the tax on the first ${M(R.lo)}: ${P.base ? M(P.base) + " + " : ""}${dec(P.r)} × ${M(R.lo - P.lo)} = ${M(R.base)}.`;
  };

  function buildSteps(){
    const q = S.q, n = q.n, y = yr();
    let B;
    if(q.type === "tax"){
      const R = n.R, X = q.X;
      B = builder(camFor(X));
      B.step({ t:"The question", m:`Tax on ${M(X)}?` });
      B.add(E.band(R.i), E.mk("m", X, { pa:0 })).step({ t:"Find the income", btn:"Find the income", hi:R.i,
        m:`Taxable income ${M(X)}`, tip:`${M(X)} is in the row ${rowRange(R)}: the ${R.i ? cts(R.r) : "tax-free"} part of the line.` });
      if(R.i === 0){
        B.upd("m", { pa:1, ans:1 }).step({ t:"Read its row", btn:"Read its row", m:`The first $18,200 is tax-free: tax ${A$("$0")}`,
          tip:"The line is flat here: a gradient of 0. Not one cent of tax until the income passes $18,200." });
      } else {
        const b1 = R.i === 1;
        B.add(E.base(R)); if(slOn()) B.add(E.sl(R.lo));
        B.step({ t:"Read its row", btn:"Read its row", m:rowRule(R), tip:b1 ? "The first $18,200 is tax-free, then 15c of tax for every $1 above it." : baseTip(R, y) });
        B.add(E.run(R.lo, X, R.base, `${M(n.over)} over ${M(R.lo)}`, RC[R.i])); if(slOn()) B.upd("sl", { x:X });
        B.step({ t:`How much is over ${M(R.lo)}?`, btn:"How much is over?", m:`${M(X)} − ${M(R.lo)} = ${M(n.over)}`,
          tip:`Only these ${M(n.over)} are taxed at ${cts(R.r)} in the dollar.` });
        if(b1){
          B.add(E.rise(X, 0, n.T, `× ${dec(R.r)} = ${Mx(n.part)}`, RC[R.i])).upd("m", { pa:1, ans:1 }).add(E.stack(X));
          B.step({ t:"Tax on the part over", btn:"Tax on the part over", m:`${dec(R.r)} × ${M(n.over)} = ${A$(Mx(n.T))}`,
            tip:`The line rises ${cts(R.r)} for each $1 across: its gradient is ${dec(R.r)}.` });
        } else {
          B.add(E.rise(X, R.base, n.T, `× ${dec(R.r)} = ${Mx(n.part)}`, RC[R.i]));
          B.step({ t:"Tax on the part over", btn:"Tax on the part over", m:`${dec(R.r)} × ${M(n.over)} = ${Mx(n.part)}`,
            tip:`The line rises ${cts(R.r)} for each $1 across: its gradient is ${dec(R.r)}.` });
          B.upd("m", { pa:1, ans:1 }).add(E.stack(X));
          B.step({ t:"Add the two parts", btn:"Add them", m:`${M(R.base)} + ${Mx(n.part)} = ${A$(Mx(n.T))}`,
            tip:`Tax on the first ${M(R.lo)}, plus tax on the ${M(n.over)} over it. The point is on the line.` });
        }
        if(S.set.avg){
          B.add(E.ray(X)).step({ t:"The average rate", btn:"The average rate", m:`${Mx(n.T)} ÷ ${M(X)} ≈ ${pctS(n.avg)}`,
            tip:`${(+(n.avg * 100).toFixed(1))}c of each $1 on average, but ${cts(R.r)} on the next $1: the rate in the table is the marginal rate.` });
        }
        if(S.set.myth){
          B.drop("ray").add(E.myth(X)).step({ t:"A myth", btn:"A myth", m:`Not ${dec(R.r)} × ${M(X)} = ${Mx(n.myth)}`,
            tip:`Only the dollars over ${M(R.lo)} are taxed at ${cts(R.r)}, so the real line has no jump.` });
        }
      }
    }
    else if(q.type === "back"){
      const R = n.R, X = q.X;
      B = builder(camFor(X));
      B.step({ t:"The question", m:`Tax ${Mx(n.T)}: income?` });
      B.add(E.yin(n.T)).step({ t:"Find the tax", btn:"Find the tax", m:`Tax ${Mx(n.T)}`, tip:"Start on the tax axis and go across to the line." });
      const nb2 = rows(y)[R.i + 1];
      B.add(E.base(R), E.band(R.i)).step({ t:"Which row?", btn:"Which row?", hi:R.i,
        m:nb2 ? `${M(R.base)} < ${Mx(n.T)} < ${M(nb2.base)}` : `${Mx(n.T)} > ${M(R.base)}`,
        tip:`So the income is in the row ${rowRange(R)}: ${rowRule(R)}.` });
      if(R.base){
        B.add(E.ybr(R.base, n.T, Mx(n.part))).step({ t:`Tax on the part over ${M(R.lo)}`, btn:"Tax on the part over", m:`${Mx(n.T)} − ${M(R.base)} = ${Mx(n.part)}`,
          tip:`${M(R.base)} is the tax on the first ${M(R.lo)}. The rest came from the dollars over it.` });
      }
      B.add(E.run(R.lo, X, R.base, `${M(n.over)} over ${M(R.lo)}`, RC[R.i])).step({ t:"Undo the rate", btn:"Divide by the rate", m:`${Mx(n.part)} ÷ ${dec(R.r)} = ${M(n.over)}`,
        tip:`Each $1 over ${M(R.lo)} adds ${cts(R.r)} of tax, so divide by ${dec(R.r)} to find how many dollars.` });
      B.add(E.mk("m", X, { pa:1, ansX:1 }), E.rise(X, R.base, n.T, `${Mx(n.part)}`, RC[R.i])).drop("yin").step({ t:"Add to the start of the row", btn:"Add to the start of the row", m:`${M(R.lo)} + ${M(n.over)} = ${A$(M(X))}`,
        tip:`Check: ${rowCalc(R, n.over)} = ${Mx(n.T)} ✓` });
    }
    else if(q.type === "rise"){
      const X1 = n.X1;
      B = builder(camFor(X1));
      B.step({ t:"The question", m:`${M(q.X)} + ${M(q.D)} rise: extra tax?` });
      B.add(E.band(n.R0.i), E.mk("m", q.X, { pa:1 })).step({ t:"The income now", btn:"Find the income now", hi:n.R0.i, m:`Tax on ${M(q.X)} = ${rowCalc(n.R0, q.X - n.R0.lo)} = ${Mx(n.T0)}`,
        tip:`From the row ${rowRange(n.R0)}.` });
      B.add(E.gh("g", q.X, { lab:"before", side:"l" })).upd("m", { x:X1, pa:0 }).upd("band", { row:n.R1.i }).step({ t:"Add the pay rise", btn:"Add the pay rise", hi:n.R1.i, m:`${M(q.X)} + ${M(q.D)} = ${M(X1)}`,
        tip:n.pc.length > 1 ? `The rise crosses ${M(n.pc[0].b)}: part of it is in each row.` : `Still in the same row, so every extra $1 is taxed ${cts(n.R1.r)}.` });
      const lab = n.pc.map(p => `${M(p.d)} × ${dec(p.r)}`).join(" + ");
      B.upd("m", { pa:1 }).add(E.tri("t", q.X, X1, "var(--extra)", n.pc.map(p => ({ run:M(p.d), rise:Mx(p.t) })), `+${Mx(n.extra)} tax`));
      B.step({ t:"The extra tax", btn:"The extra tax", zoom:zTri(q.X, X1), m:n.pc.length > 1 ? `${lab} = ${n.pc.map(p => Mx(p.t)).join(" + ")} = ${A$(Mx(n.extra))}` : `${lab} = ${A$(Mx(n.extra))}`,
        tip:"Only the extra dollars are taxed at the rate on the line where they land." });
      B.step({ t:"What is kept", btn:"What is kept", m:`${M(q.D)} − ${Mx(n.extra)} = ${A$(Mx(n.keep))}`,
        tip:"No $1 is ever taxed more than 45c, so a pay rise always leaves more money, never less." });
    }
    else if(q.type === "ded"){
      const R = n.R, X = n.X;
      B = builder(camFor(q.G));
      const N = q.chips.length, nYes = q.chips.filter(c => EXP[c.e].k !== "no").length;
      B.step({ t:"The question", m:`${M(q.G)} and ${N} receipts`, panel:{ desk:0, rc:0 } });
      B.add(E.mk("m", q.G, { pa:0 })).step({ t:"Claim or not?", btn:"Look at the receipts", panel:{ desk:1 }, dur:1700,
        m:`${N} receipts: claim or not?`,
        tip:"Is each one a cost of earning the income? Click Claim or Can't claim on each receipt, then lock it in." });
      B.step({ t:"Lock it in", btn:"Lock it in", panel:{ desk:2 }, m:`${nYes} of ${N} can be claimed`,
        tip:"Costs of earning the income that weren't paid back, union fees and gifts to registered charities can be claimed. Private costs can't." });
      const yes = q.chips.filter(c => EXP[c.e].k !== "no"), work = yes.filter(c => EXP[c.e].k === "work"), ext = yes.filter(c => EXP[c.e].k === "extra");
      let m2, tip2;
      if(n.std){
        m2 = `$1,000` + (ext.length ? " + " + ext.map(c => M(c.v)).join(" + ") : "") + ` = ${M(n.D)}`;
        tip2 = `Work expenses are ${M(n.W)}, so the $1,000 standard deduction is better.` + (ext.length ? " Union fees and donations go on top." : "");
      } else {
        m2 = yes.map(c => M(c.v)).join(" + ") + ` = ${M(n.D)}`;
        tip2 = YRS[y].std ? `Work expenses are ${M(n.W)}: more than $1,000, so claim them all.` : "Every claimable expense is listed: the $1,000 standard deduction starts in 2026–27.";
      }
      B.step({ t:"Add up the deductions", btn:"Add them up", m:m2, tip:tip2, panel:{ desk:3 } });
      B.add(E.gh("g", q.G, { lab:"income", side:"r" }), E.band(R.i)).upd("m", { x:X }).step({ t:"Taxable income", btn:"Taxable income", hi:R.i, panel:{ desk:0, rc:1 }, ew:[.4, 1], dur:2000,
        m:`${M(q.G)} − ${M(n.D)} = ${M(X)}`, tip:"Taxable income is what is left after deductions: the point slides left along the line." });
      if(R.i >= 1){
        B.add(E.base(R), E.run(R.lo, X, R.base, `${M(n.over)} over ${M(R.lo)}`, RC[R.i])).step({ t:`How much is over ${M(R.lo)}?`, btn:"How much is over?",
          m:`${M(X)} − ${M(R.lo)} = ${M(n.over)}`, tip:`From the row ${rowRange(R)}: ${rowRule(R)}.` });
      }
      B.upd("m", { pa:1, ans:1 }).add(E.rise(X, R.base, n.T, `× ${dec(R.r)} = ${Mx(n.part)}`, RC[R.i]));
      B.step({ t:"The tax", btn:"Find the tax", m:`${rowCalc(R, n.over)} = ${A$(Mx(n.T))}`, tip:`The tax on the taxable income, not on the whole ${M(q.G)}.` });
      const lab = n.pc.map(p => `${M(p.d)} × ${dec(p.r)}`).join(" + ");
      B.drop("run", "rise", "base").add(E.tri("s", X, q.G, "var(--save)", n.pc.map(p => ({ run:M(p.d), rise:Mx(p.t) })), `saves ${Mx(n.saved)}`));
      B.step({ t:"What the deductions saved", btn:"What did they save?", zoom:zTri(X, q.G), m:`${lab} = ${A$(Mx(n.saved))}`,
        tip:`Check: ${Mx(n.TG)} − ${Mx(n.T)} = ${Mx(n.saved)}. A deduction saves its size × the gradient, not its whole size.` });
    }
    else if(q.type === "two"){
      const [a, b] = q.P, [na, nb3] = n.P;
      B = builder(camFor(b.X));
      B.step({ t:"The question", m:`${M(q.D)} off ${M(a.X)} and ${M(b.X)}` });
      B.add(E.gh("ga", a.X, { lab:a.name, side:"r" }), E.mk("ma", na.X1, { pa:1 })).step({ t:`${a.name}'s taxable income`, btn:`${a.name}'s deduction`, hi:na.R.i,
        m:`${M(a.X)} − ${M(q.D)} = ${M(na.X1)}`, tip:`${a.name} is in the row ${rowRange(na.R)}.` });
      B.add(E.tri("ta", na.X1, a.X, "var(--save)", na.pc.map(p => ({ run:M(p.d), rise:Mx(p.t) })), `saves ${Mx(na.saved)}`)).step({ t:`What it saves ${a.name}`, btn:"What it saves", zoom:zTri(na.X1, a.X),
        m:`${na.pc.map(p => `${M(p.d)} × ${dec(p.r)}`).join(" + ")} = ${A$(Mx(na.saved))}`, tip:`On ${a.name}'s part of the line each $1 is taxed ${cts(na.R.r)}.` });
      B.add(E.gh("gb", b.X, { lab:b.name, side:"r" }), E.mk("mb", nb3.X1, { pa:1 })).step({ t:`${b.name}'s taxable income`, btn:`${b.name}'s deduction`, hi:nb3.R.i, zoom:null,
        m:`${M(b.X)} − ${M(q.D)} = ${M(nb3.X1)}`, tip:`${b.name} is in the row ${rowRange(nb3.R)}.` });
      B.add(E.tri("tb", nb3.X1, b.X, "var(--save)", nb3.pc.map(p => ({ run:M(p.d), rise:Mx(p.t) })), `saves ${Mx(nb3.saved)}`)).step({ t:`What it saves ${b.name}`, btn:"What it saves", zoom:zTri(nb3.X1, b.X),
        m:`${nb3.pc.map(p => `${M(p.d)} × ${dec(p.r)}`).join(" + ")} = ${A$(Mx(nb3.saved))}`, tip:`On ${b.name}'s part of the line each $1 is taxed ${cts(nb3.R.r)}.` });
      B.step({ t:"Compare", btn:"Compare", zoom:null, m:`${Mx(nb3.saved)} − ${Mx(na.saved)} = ${A$(Mx(n.diff))}`,
        tip:`The same ${M(q.D)} saves ${b.name} ${Mx(n.diff)} more: a deduction is worth more where the line is steeper.` });
    }
    else if(q.type === "pay"){
      const R = n.R, per = q.per, pw = { 52:"week", 26:"fortnight", 12:"month" }[per];
      B = builder(camFor(q.Sal));
      B.step({ t:"The question", m:`${M(q.Sal)} a year, paid each ${pw}`, per, panel:{ slip:0, ato:0 } });
      B.add(E.band(R.i), E.mk("m", q.Sal, { pa:1 })).step({ t:"Tax on a year", btn:"Tax on a year", hi:R.i,
        m:`${rowCalc(R, n.over)} = ${Mx(n.T)}`, tip:`From the tax rates: ${M(q.Sal)} is in the row ${rowRange(R)}.` });
      B.step({ t:`Divide by ${per}`, btn:`Divide by ${per}`, wk:1, panel:{ slip:1 }, key:"gross",
        m:`${M(q.Sal)} ÷ ${per} ${hasC(n.pay) || Math.abs(n.pay - r2(n.pay)) > 1e-9 ? "≈" : "="} ${Mx(n.pay)} · ${Mx(n.T)} ÷ ${per} ${Math.abs(n.Tp - r2(n.Tp)) > 1e-9 ? "≈" : "="} ${Mx(n.Tp)}`,
        tip:`Both axes ÷ ${per}: the same line, the same gradients, in dollars a ${pw}.` });
      B.add(E.med()).upd("m", { cv:1 }).step({ t:"Add the Medicare levy", btn:"Add the Medicare levy", panel:{ slip:1 },
        m:`${Mx(n.Tp)} + 2% × ${Mx(n.pay)} = ${Mx(n.Tp)} + ${Mx(n.mp)} = ${Mx(n.est)}`,
        tip:"The Medicare levy is 2% of taxable income: every gradient goes up by 0.02." });
      if(n.with != null){
        const wm = per === 52 ? `${Mx(n.pay)} → ${M(n.E0)} → ${A$(M(n.with))}` : per === 26 ? `${Mx(n.pay)} ÷ 2 → ${M(n.E0)} → ${M(n.w)} × 2 = ${A$(M(n.with))}`
          : `${Mx(n.pay)} × 3 ÷ 13 → ${M(n.E0)} → ${M(n.w)} × 13 ÷ 3 ≈ ${A$(M(n.with))}`;
        const diff = Math.abs(n.with - n.est);
        B.add(E.ato()).upd("m", { cv:2, wy:n.with * per, ans:1 }).step({ t:"The ATO's tax table", btn:"Use the ATO's table", panel:{ ato:1, slip:2 }, key:"with", m:wm,
          tip:per === 26 ? "Fortnightly: halve the pay (ignore the cents), read the weekly table, then double it." : per === 12 ? "Monthly: × 3 ÷ 13 for a week (ignore the cents), read the weekly table, then × 13 ÷ 3."
            : diff < 2 ? `Within ${M(Math.ceil(diff) || 1)} of the estimate: the table is this line, rounded to the dollar.` : "Close to the estimate: the table also allows for tax offsets on lower incomes." });
      } else {
        B.upd("m", { cv:1, ans:1, rd:1 }).step({ t:"Round to the dollar", btn:"Round to the dollar", panel:{ slip:2 }, key:"with", m:`${Mx(n.est)} ≈ ${A$(M(n.wd))}`,
          tip:"The ATO publishes the 2027–28 tax tables in June 2027. Until then, the estimate is the best guide." });
      }
      B.step({ t:"Take-home pay", btn:"Take-home pay", panel:{ slip:3 }, key:"net", m:`${Mx(n.pay)} − ${M(n.wd)} = ${A$(Mx(n.net))}`,
        tip:`The net pay: what reaches the bank each ${pw}.` });
    }
    else if(q.type === "ret"){
      const R = n.R, X = n.X;
      B = builder(camFor(q.Sal));
      B.step({ t:"The question", m:`${M(q.Sal)} − ${M(q.D)} deductions: refund?`, panel:{ ret:0 } });
      B.add(E.lvl(n.Wd, `withheld ${M(n.Wd)}`)).step({ t:"Tax withheld in the year", btn:"Tax withheld in the year", panel:{ ret:1 }, key:"withheld",
        m:`52 × ${M(n.w)} = ${M(n.Wd)}`, tip:"The tax taken from 52 pays. It already includes the Medicare levy." });
      B.add(E.gh("g", q.Sal, { lab:"salary", side:"r" }), E.mk("m", X, { pa:0 }), E.band(R.i)).step({ t:"Taxable income", btn:"Taxable income", hi:R.i, panel:{ ret:2 }, key:"taxable",
        m:`${M(q.Sal)} − ${M(q.D)} = ${M(X)}`, tip:"The deductions only count at tax time, so the tax withheld was worked out on the whole salary." });
      B.upd("m", { pa:1 }).step({ t:"The tax", btn:"The tax", panel:{ ret:3 }, key:"tax", m:`${rowCalc(R, n.over)} = ${Mx(n.T)}`, tip:`From the row ${rowRange(R)}: ${rowRule(R)}.` });
      B.add(E.med()).upd("m", { cv:1 }).step({ t:"Add the Medicare levy", btn:"Add the Medicare levy", panel:{ ret:4 }, key:"med",
        m:`2% × ${M(X)} = ${Mx(n.M)} → ${Mx(n.T)} + ${Mx(n.M)} = ${Mx(n.due)}`, tip:"The tax and the levy that are really owed for the year." });
      const ref = n.diff >= 0;
      B.add(E.rise(X, n.due, n.Wd, `${ref ? "refund" : "to pay"} ${Mx(Math.abs(n.diff))}`, ref ? "var(--save)" : "var(--myth)", "gap")).step({ t:ref ? "A refund" : "A tax bill", btn:"Refund or bill?", panel:{ ret:5 }, key:"result",
        zoom:{ x0:X, x1:X, y0:Math.min(n.due, n.Wd), y1:Math.max(n.due, n.Wd) },
        m:ref ? `${M(n.Wd)} − ${Mx(n.due)} = ${A$(Mx(n.diff))} refund` : `${Mx(n.due)} − ${M(n.Wd)} = ${A$(Mx(-n.diff))} to pay`,
        tip:ref ? "More was withheld than is owed, so the ATO pays it back. (Real returns also count tax offsets.)" : "Less was withheld than is owed, so the difference is paid to the ATO." });
    }
    ST = B.ST;
  }


  /* ---------------- SVG helpers ---------------- */
  function el(tag, attrs, parent){ const nd = document.createElementNS(NS, tag); for(const k in attrs) nd.setAttribute(k, attrs[k]); if(parent) parent.appendChild(nd); return nd; }
  function txt(parent, x, yv, str, size, fill, anchor, weight, font){
    const t = el("text", { x:x.toFixed(1), y:yv.toFixed(1), "font-size":size.toFixed(1), fill, "dominant-baseline":"central" }, parent);
    t.style.textAnchor = anchor || "middle";
    if(weight) t.style.fontWeight = weight;
    if(font) t.style.fontFamily = font;
    t.textContent = RAWTXT ? str : MASK(str); return t;
  }
  const MATH = getComputedStyle(document.documentElement).getPropertyValue("--mathFont") || "serif";
  const UI = getComputedStyle(document.documentElement).getPropertyValue("--uiFont") || "sans-serif";
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, size, font, weight) => { mctx.font = `${weight || 700} ${size}px ${font || MATH}`; return mctx.measureText(s).width; };
  function tag(parent, x, yv, s, size, col, bg, o, font, tcol, anchor){
    s = MASK(s); const w = tw(s, size, font, 800) + size * .9, h = size * 1.5;
    let cx = anchor === "start" ? x + w / 2 : anchor === "end" ? x - w / 2 : x;
    if(G && G.W > w + 4) cx = clamp(cx, w / 2 + 2, G.W - w / 2 - 2);   /* never off the board */
    const g = el("g", { opacity:clamp(o, 0, 1).toFixed(3) }, parent);
    el("rect", { x:(cx - w / 2).toFixed(1), y:(yv - h / 2).toFixed(1), width:w.toFixed(1), height:h.toFixed(1), rx:(h / 2).toFixed(1), fill:bg, stroke:col, "stroke-width":1.5 }, g);
    txt(g, cx, yv + size * .04, s, size, tcol || col, "middle", 800, font);
    return { g, w, h, cx };
  }
  function arrowHead(parent, x, yv, ang, col, w, o){
    const L = 9, a = .45;
    el("path", { d:`M${(x - L * Math.cos(ang - a)).toFixed(1)} ${(yv - L * Math.sin(ang - a)).toFixed(1)}L${x.toFixed(1)} ${yv.toFixed(1)}L${(x - L * Math.cos(ang + a)).toFixed(1)} ${(yv - L * Math.sin(ang + a)).toFixed(1)}`,
      fill:"none", stroke:col, "stroke-width":w, "stroke-linecap":"round", "stroke-linejoin":"round", opacity:o.toFixed(3) }, parent);
  }
  const niceStep = (span, n) => { const raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))); for(const m of [1, 2, 2.5, 5, 10]) if(m * p >= raw - 1e-9) return m * p; return 10 * p; };
  const kfmt = v => v === 0 ? "0" : "$" + (v >= 1000 ? (+(v / 1000).toFixed(1)).toLocaleString("en-AU") + "k" : Math.round(v).toLocaleString("en-AU"));
  const sfmt = v => v === 0 ? "0" : "$" + (+v.toFixed(2)).toLocaleString("en-AU");
  const tfOf = () => { const fsz = $("app").dataset.fsz || "s"; return fsz === "l" ? 1.28 : fsz === "m" ? 1.14 : 1; };

  /* ---------------- the view at this moment: step k−1 blending into step k ---------------- */
  const smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  function view(){
    const k = S.step, cur = ST[k], prv = k > 0 ? ST[k - 1] : cur;
    const p = k === 0 ? 1 : S.pr;
    const zP = prv.zoom || null, zC = cur.zoom || null, zCh = k > 0 && zP !== zC;
    /* a zoom glides first and the new marks arrive after it; zooming out, the marks go first */
    let e, ez = 1;
    if(zCh && zC && !zP){ ez = smooth(seg(p, 0, .74)); e = ease(seg(p, .36, 1)); }
    else if(zCh && zP && !zC){ e = ease(seg(p, 0, .6)); ez = smooth(seg(p, .2, 1)); }
    else if(zCh){ ez = smooth(seg(p, 0, .8)); e = ease(seg(p, .3, 1)); }
    else e = cur.ew && k > 0 ? ease(seg(p, cur.ew[0], cur.ew[1])) : ease(p);
    const cam = Math.exp(lerp(Math.log(prv.cam), Math.log(cur.cam), e));
    const wkv = lerp(prv.wk, cur.wk, e);
    const map = new Map();
    prv.sc.forEach(o => map.set(o.id, { p:o, c:null }));
    cur.sc.forEach(o => { const m = map.get(o.id); if(m) m.c = o; else map.set(o.id, { p:null, c:o }); });
    const els = [];
    map.forEach(({ p:a, c }) => {
      if(a && c){ const o = Object.assign({}, c); for(const key in c) if(typeof c[key] === "number" && typeof a[key] === "number" && key !== "row") o[key] = lerp(a[key], c[key], e); if(c.row !== a.row) o.row = e < .5 ? a.row : c.row; els.push(o); }
      else if(c){ const o = Object.assign({}, c); o.a = (c.a == null ? 1 : c.a) * e; els.push(o); }
      else { const o = Object.assign({}, a); o.a = (a.a == null ? 1 : a.a) * (1 - e); els.push(o); }
    });
    return { cam, wk:wkv, per:cur.per || 52, els, e, zP, zC, ez };
  }

  /* the camera. A zoom box (in dollars) becomes a window with the graph's own proportions, so the line keeps its slope
     on screen; the glide between two windows keeps one point still and changes the width at a steady rate (a true zoom). */
  function winFor(z, F){
    if(!z) return F;
    const fw = F.xb - F.xa, fh = F.yb - F.ya;
    const bw = Math.max(z.x1 - z.x0, 1e-9), bh = Math.max(z.y1 - z.y0, 1e-9);
    const k = clamp(Math.min(.42 * fw / bw, .5 * fh / bh), 1, 1500);
    if(k < 1.7) return F;
    const xw = fw / k, yw = fh / k;
    let xa = (z.x0 + z.x1) / 2 - xw / 2, ya = (z.y0 + z.y1) / 2 - yw / 2;
    if(xa < 0) xa = 0; if(ya < 0) ya = 0;
    return { xa, xb:xa + xw, ya, yb:ya + yw };
  }
  function blendWin(A, B, t){
    if(t <= 0 || A === B) return A; if(t >= 1) return B;
    const ax = A.xb - A.xa, bx = B.xb - B.xa, ay = A.yb - A.ya, by = B.yb - B.ya;
    const sx = Math.exp(lerp(Math.log(ax), Math.log(bx), t)), sy = Math.exp(lerp(Math.log(ay), Math.log(by), t));
    const lo = (a0, aw, b0, bw, sz) => { if(Math.abs(aw - bw) < aw * 1e-6) return lerp(a0, b0, t); const f = (b0 * aw - a0 * bw) / (aw - bw); return f - (f - a0) / aw * sz; };
    const xa = lo(A.xa, ax, B.xa, bx, sx), ya = lo(A.ya, ay, B.ya, by, sy);
    return { xa, xb:xa + sx, ya, yb:ya + sy };
  }

  /* ---------------- the graph ---------------- */
  let G = null;
  function renderGraph(){
    const svg = $("board"), box = $("boardWrap");
    const W = Math.max(280, box.clientWidth), H = Math.max(220, box.clientHeight), tf = tfOf();
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    const V = view(), y = yr(), cam = V.cam, per = V.per, wkv = V.wk;
    const get = kd => V.els.filter(o => o.k === kd);
    const aOf = kd => get(kd).reduce((s, o) => Math.max(s, o.a), 0);
    const medA = aOf("med"), atoA = aOf("ato"), mythA = aOf("myth"), lvl = get("lvl")[0];
    const cmpY = S.set.cmp && S.set.cmp !== y && YRS[S.set.cmp] ? S.set.cmp : null;
    const fT = x => taxF(x, y), fM = x => fT(x) + MEDI * x;
    const fA = x => { const v = wkLine(x / 52, y); return v == null ? fM(x) : 52 * v; };
    let ym = fT(cam);
    ym = Math.max(ym, lerp(ym, fM(cam), medA), lerp(ym, fA(cam), atoA), lerp(ym, myth(cam, y), mythA));
    if(lvl) ym = Math.max(ym, lerp(ym, lvl.y * 1.04, lvl.a));
    if(cmpY) ym = Math.max(ym, taxF(cam, cmpY));
    get("yin").forEach(o => { ym = Math.max(ym, o.y * 1.05); });
    const ymax = Math.max(ym * 1.1, 1500);
    /* the window on the graph: all of it, or a zoom */
    const F = { xa:0, xb:cam, ya:0, yb:ymax };
    const WZ = blendWin(winFor(V.zP, F), winFor(V.zC, F), V.ez);
    const xa = WZ.xa, xb = WZ.xb, ya = WZ.ya, yb = WZ.yb, xw = xb - xa, yw = yb - ya;
    const inX = x => x >= xa - xw * 1e-6 && x <= xb + xw * 1e-6, inY = v => v >= ya - yw * 1e-6 && v <= yb + yw * 1e-6;
    /* the tick labels: a year, or a pay period (wk); to the dollar once zoomed in */
    const lab = (v, sc, st) => sc ? sfmt(v / per) : (st < 1000 ? M(v) : kfmt(v));
    const ticks = (a, b, st) => { const out = []; for(let v = Math.ceil((a + st * 1e-6) / st) * st; v <= b + st * 1e-6; v += st) out.push(v); return out; };
    const yStepA = niceStep(yw, 7), yStepS = niceStep(yw / per, 7) * per;
    let lw = 0;
    ticks(ya, yb, yStepA).forEach(v => { lw = Math.max(lw, (1 - wkv) * tw(lab(v, false, yStepA), 11.5 * tf, UI, 800)); });
    ticks(ya, yb, yStepS).forEach(v => { lw = Math.max(lw, wkv * tw(lab(v, true, yStepS), 11.5 * tf, UI, 800)); });
    const slicesRoom = (S.q.mode !== "C" && S.set.slices) ? 24 * tf : 0;
    const pillW = tw(wkv > .5 ? M2(yb / per) : M(yb), 12.5 * tf, UI, 800) + 14 * tf;
    const mL = Math.max(54, Math.max(lw, pillW) + 30 * tf), mR = 18, mT = 30 * tf, mB = 44 * tf + slicesRoom;
    const pw = W - mL - mR, ph = H - mT - mB;
    const px = x => mL + (x - xa) / xw * pw, py = v => H - mB - (v - ya) / yw * ph;
    const ix = X => xa + (X - mL) / pw * xw, iy = Y => ya + (H - mB - Y) / ph * yw;
    G = { W, H, mL, mR, mT, mB, cam, ymax, xa, xb, ya, yb, px, py, ix, iy, inX, inY, per, wk:wkv, fT, fM, fA, zoomed:xw < cam * .97, boxes:[],
      hit:(l, r, tp, bt) => G.boxes.some(q => r > q.l + 2 && l < q.r - 2 && bt > q.t + 2 && tp < q.b - 2) };
    const defs = el("defs", {}, svg);
    el("rect", { x:mL, y:mT - 8, width:pw + 8, height:ph + 10 }, el("clipPath", { id:"gclip" }, defs));
    el("rect", { x:mL, y:0, width:W - mL, height:H - mB + 1 }, el("clipPath", { id:"oclip" }, defs));
    el("rect", { x:mL, y:H - mB, width:pw, height:mB }, el("clipPath", { id:"sclip" }, defs));
    const gB = el("g", {}, svg);
    /* the rows of the table as bands */
    const band = get("band")[0], R = rows(y);
    R.forEach(r => {
      const a0 = Math.max(r.lo, xa), b0 = Math.min(r.hi, xb); if(b0 <= a0) return;
      const x0 = px(a0), x1 = px(b0);
      const hiA = (band && band.row === r.i ? band.a : 0), hovA = S.hov === r.i ? 1 : 0;
      el("rect", { x:x0, y:mT, width:Math.max(0, x1 - x0), height:ph, fill:RCT[r.i], opacity:(.5 + .9 * Math.max(hiA, hovA)).toFixed(3) }, gB);
      if(r.i && r.lo > xa && r.lo < xb) el("line", { x1:x0, y1:mT - 4, x2:x0, y2:H - mB, stroke:RC[r.i], "stroke-width":1.2, "stroke-dasharray":"4 5", opacity:.55 }, gB);
      const bw = x1 - x0, big = r.i ? cts(r.r) + " per $1" : "Nil", small = r.i ? cts(r.r) : "Nil", fs = 12.5 * tf;
      const s = tw(big, fs, UI, 900) + 10 < bw ? big : tw(small, fs, UI, 900) + 6 < bw ? small : "";
      if(s) txt(gB, (x0 + x1) / 2, mT - 13 * tf, s, fs, RC[r.i], "middle", 900, UI);
    });
    /* grid and ticks */
    const gG = el("g", {}, svg);
    const yTicks = (step, a, sc) => { if(a < .01) return; ticks(ya, yb, step).forEach(v => {
      el("line", { x1:mL, y1:py(v), x2:W - mR, y2:py(v), stroke:"var(--border)", "stroke-width":1, opacity:(a * .9).toFixed(3) }, gG);
      rawTxt(gG, mL - 8, py(v), lab(v, sc, sc ? step / per : step), 11.5 * tf, "var(--line-soft)", "end", 800, UI).setAttribute("opacity", a.toFixed(3)); }); };
    yTicks(yStepA, 1 - wkv, false); yTicks(yStepS, wkv, true);
    /* the corner: 0 when the axes start at 0; a break in each axis when zoomed in */
    const o0 = clamp(1 - (xa / xw + ya / yw) * 6, 0, 1);
    if(o0 > .01){ txt(gG, mL - 8, H - mB, "0", 11.5 * tf, "var(--line-soft)", "end", 800, UI).setAttribute("opacity", o0.toFixed(3)); }
    const xRow = H - mB + 13 * tf + slicesRoom;
    const placed = [];
    const free = (x0, x1) => !placed.some(([a, b]) => x1 > a - 6 && x0 < b + 6);
    const topBusy = [];
    const thrLab = (a, sc) => { if(a < .01) return; for(let i = 4; i >= 1; i--){ const t = TH[i]; if(t <= xa || t > xb - xw * .015) continue;
      const s = sc ? sfmt(Math.round(t / per)) : M(t), w = tw(s, 11.5 * tf, UI, 900);
      if(free(px(t) - w / 2, px(t) + w / 2) && px(t) + w / 2 <= W - 2){
        placed.push([px(t) - w / 2, px(t) + w / 2]);
        rawTxt(gG, px(t), xRow, s, 11.5 * tf, RC[i], "middle", 900, UI).setAttribute("opacity", a.toFixed(3));
      } else {
        /* no room under the axis (a marker is there): write it at the top of its dashed line instead (on its left near the right edge) */
        const rt = px(t) + 4 + w <= W - 2, l0 = rt ? px(t) + 4 : px(t) - 4 - w;
        if(topBusy.some(([l, r]) => l0 < r + 6 && l0 + w > l - 6)) continue;
        topBusy.push([l0, l0 + w]);
        rawTxt(gG, rt ? px(t) + 4 : px(t) - 4, mT + 9 * tf, s, 11 * tf, RC[i], rt ? "start" : "end", 900, UI).setAttribute("opacity", a.toFixed(3));
      } } };
    const xTicks = (a, sc) => { if(a < .01) return; const n = Math.max(2, Math.floor(pw / 86)), step = sc ? niceStep(xw / per, n) * per : niceStep(xw, n);
      ticks(xa, xb, step).forEach(v => {
        const s = lab(v, sc, sc ? step / per : step), w = tw(s, 11.5 * tf, UI, 800);
        if(!free(px(v) - w / 2, px(v) + w / 2) || px(v) + w / 2 > W - 2 || px(v) - w / 2 < mL - 14) return;
        placed.push([px(v) - w / 2, px(v) + w / 2]);
        rawTxt(gG, px(v), xRow, s, 11.5 * tf, "var(--line-soft)", "middle", 800, UI).setAttribute("opacity", a.toFixed(3)); }); };
    const pins = [];
    V.els.forEach(o => { if((o.k === "mk" || o.k === "gh") && o.a > .2 && inX(o.x)) pins.push(o.x); });
    if(S.probe.w > .2 && (S.probe.on || S.probe.last != null)) pins.push(S.probe.on ? S.probe.x : S.probe.last);
    const reserve = sc => { placed.length = 0; if(o0 > .3) placed.push([mL - 8, mL + 8]);
      pins.forEach(x => { const w = tw(sc ? M2(x / per) : M(x), 12.5 * tf, UI, 800) + 12.5 * tf * .9; placed.push([px(x) - w / 2, px(x) + w / 2]); }); };
    reserve(false); topBusy.length = 0; thrLab(1 - wkv, false); xTicks(1 - wkv, false);
    reserve(true); topBusy.length = 0; thrLab(wkv, true); xTicks(wkv, true);
    if(o0 > .01) txt(gG, mL, xRow, "0", 11.5 * tf, "var(--line-soft)", "middle", 800, UI).setAttribute("opacity", o0.toFixed(3));
    el("line", { x1:mL, y1:H - mB, x2:W - mR, y2:H - mB, stroke:"var(--line)", "stroke-width":2 }, gG);
    el("line", { x1:mL, y1:mT - 6, x2:mL, y2:H - mB, stroke:"var(--line)", "stroke-width":2 }, gG);
    if(o0 < .99){
      /* the axes no longer start at 0: two short strokes across each one */
      const bo = (1 - o0).toFixed(3), gk = el("g", { opacity:bo }, gG);
      const brk = (x, yv, vert) => { const d = 5; [-3.5, 3.5].forEach(off => {
        if(vert) el("line", { x1:x - d, y1:yv + off + d * .6, x2:x + d, y2:yv + off - d * .6, stroke:"var(--line)", "stroke-width":2 }, gk);
        else el("line", { x1:x + off - d * .6, y1:yv + d, x2:x + off + d * .6, y2:yv - d, stroke:"var(--line)", "stroke-width":2 }, gk); });
        el("rect", vert ? { x:x - 7, y:yv - 2, width:14, height:4, fill:"#fff" } : { x:x - 2, y:yv - 7, width:4, height:14, fill:"#fff" }, gk); };
      if(ya > 0) brk(mL, H - mB - 14, true);
      if(xa > 0) brk(mL + 16, H - mB, false);
    }
    const xTitleA = S.q.mode === "C" ? ["Income for a year ($)", `Pay each ${{ 52:"week", 26:"fortnight", 12:"month" }[per]} ($)`] : ["Taxable income ($)", ""];
    const yTitleA = ["Tax payable ($)", `Tax each ${{ 52:"week", 26:"fortnight", 12:"month" }[per]} ($)`];
    [[xTitleA[0], 1 - wkv], [xTitleA[1], wkv]].forEach(([s, a]) => { if(s && a > .01) txt(gG, (mL + W - mR) / 2, H - 9 * tf, s, 12 * tf, "var(--ink)", "middle", 900, UI).setAttribute("opacity", a.toFixed(3)); });
    [[yTitleA[0], 1 - wkv], [yTitleA[1], wkv]].forEach(([s, a]) => { if(a > .01){ const t = txt(gG, 13 * tf, (mT + H - mB) / 2, s, 12 * tf, "var(--ink)", "middle", 900, UI); t.setAttribute("opacity", a.toFixed(3)); t.setAttribute("transform", `rotate(-90 ${(13 * tf).toFixed(1)} ${((mT + H - mB) / 2).toFixed(1)})`); } });
    const plot = el("g", { "clip-path":"url(#gclip)" }, svg);
    const path = (pts, attrs, parent) => el("path", Object.assign({ d:"M" + pts.map(p => px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1)).join("L"), fill:"none", "stroke-linecap":"round", "stroke-linejoin":"round" }, attrs), parent || plot);
    /* a piecewise-straight function across the window: its ends and every corner in between */
    const across = (f, corners) => { const pts = [[xa, f(xa)]]; corners.filter(t => t > xa && t < xb).sort((a, b) => a - b).forEach(t => pts.push([t, f(t)])); pts.push([xb, f(xb)]); return pts; };
    const inRow = r => [Math.max(r.lo, xa), Math.min(r.hi, xb)];
    /* another year's line, faint */
    if(cmpY){ R.forEach(r => { const [a0, b0] = inRow(r); if(b0 <= a0) return; path([[a0, taxF(a0, cmpY)], [b0, taxF(b0, cmpY)]], { stroke:"var(--line-soft)", "stroke-width":2.2, "stroke-dasharray":"8 6" }); });
      const xl = xa + xw * .9; txt(plot, px(xl), py(taxF(xl, cmpY)) + 14 * tf, YRS[cmpY].lab, 11.5 * tf, "var(--line-soft)", "middle", 900, UI); }
    /* the myth: each row's rate on ALL the income (it jumps) */
    if(mythA > .01){
      const gm = el("g", { opacity:mythA.toFixed(3) }, plot);
      R.forEach(r => { if(!r.i) return; const [a0, b0] = inRow(r); if(b0 <= a0) return;
        path([[a0, r.r * a0], [b0, r.r * b0]], { stroke:"var(--myth)", "stroke-width":3, "stroke-dasharray":"9 6" }, gm);
        if(r.i > 1 && r.lo > xa && r.lo < xb) path([[r.lo, R[r.i - 1].r * r.lo], [r.lo, r.r * r.lo]], { stroke:"var(--myth)", "stroke-width":2.4, "stroke-dasharray":"3 4" }, gm); });
      get("myth").forEach(o => { const Rq = rowOf(o.x, y); if(Rq.i < 2 || !inX(Rq.lo)) return;
        const j = (Rq.r - R[Rq.i - 1].r) * Rq.lo, ym2 = (R[Rq.i - 1].r * Rq.lo + Rq.r * Rq.lo) / 2;
        tag(gm, px(Rq.lo) - 8, py(ym2), `a jump of ${M(j)}?`, 11.5 * tf, "var(--myth)", "#fff", 1, UI, null, "end"); });
    }
    /* the tax line, coloured by row (thicker where the step is looking) */
    R.forEach(r => {
      const [a0, b0] = inRow(r); if(b0 <= a0) return;
      const pts = [[a0, fT(a0)], [b0, fT(b0)]];
      const hiA = Math.max(band && band.row === r.i ? band.a : 0, S.hov === r.i ? 1 : 0);
      if(hiA > .01) path(pts, { stroke:RC[r.i], "stroke-width":14, opacity:(.16 * hiA).toFixed(3) });
      path(pts, { stroke:RC[r.i], "stroke-width":4.2 });
    });
    if(medA > .01){
      path(across(fM, TH), { stroke:"var(--med)", "stroke-width":3, "stroke-dasharray":"10 6", opacity:medA.toFixed(3) });
      const xl = xa + xw * .93; tag(plot, px(xl), py(fM(xl)) - 16 * tf, "+ Medicare levy 2%", 11 * tf, "var(--med)", "#fff", medA, UI, null, "end");
    }
    if(atoA > .01 && YRS[y].payg){
      const pts = [[xa, fA(xa)]], eps = xw * 1e-6;
      YRS[y].payg.forEach(([up]) => { const B0 = up * 52; if(up !== Infinity && B0 > xa && B0 < xb){ pts.push([B0 - eps, fA(B0 - eps)]); pts.push([B0, fA(B0)]); } });
      pts.push([xb, fA(xb)]);
      path(pts, { stroke:"var(--ato)", "stroke-width":2.4, opacity:atoA.toFixed(3) });
      const xl = xa + xw * .8; tag(plot, px(xl), py(fA(xl)) + 18 * tf, "ATO tax table", 11 * tf, "var(--ato)", "#fff", atoA, UI, null, "start");
    }
    /* the level of tax withheld over a year */
    if(lvl && lvl.a > .01 && inY(lvl.y)){
      el("line", { x1:mL, y1:py(lvl.y), x2:W - mR, y2:py(lvl.y), stroke:"var(--wh)", "stroke-width":2, "stroke-dasharray":"3 6", opacity:lvl.a.toFixed(3) }, plot);
      tag(plot, mL + 10, py(lvl.y) - 14 * tf, lvl.lab, 11.5 * tf, "var(--wh)", "#fff", lvl.a, UI, null, "start");
    }
    /* the slices of income under the axis, and the tax each slice adds */
    const sl = get("sl")[0];
    if(sl && sl.a > .01 && slicesRoom){
      const yS = H - mB + 3, hS = 18 * tf, gs = el("g", { "clip-path":"url(#sclip)" }, svg);
      R.forEach(r => { const b = Math.min(r.hi, sl.x), a0 = Math.max(r.lo, xa), b0 = Math.min(b, xb); if(r.lo >= sl.x - 1e-6 || b0 <= a0) return;
        const x0 = px(a0), x1 = px(b0), wv = x1 - x0;
        el("rect", { x:x0 + .5, y:yS, width:Math.max(0, wv - 1), height:hS, rx:4, fill:RC[r.i], opacity:(.88 * sl.a).toFixed(3) }, gs);
        const d = b - r.lo, long = r.i ? `${M(d)} × ${cts(r.r)}` : `${M(d)} tax-free`, short = r.i ? cts(r.r) : "nil", fs = 10.5 * tf;
        const s = tw(long, fs, UI, 850) + 8 < wv ? long : tw(short, fs, UI, 850) + 6 < wv ? short : "";
        if(s) txt(gs, (x0 + x1) / 2, yS + hS / 2, s, fs, "#fff", "middle", 850, UI).setAttribute("opacity", sl.a.toFixed(3)); });
    }
    /* everything drawn on the graph from here is kept inside it; the pills on the axes go on top, outside */
    const ov = el("g", { "clip-path":"url(#oclip)" }, svg), ax = el("g", {}, svg);
    const stack = get("stack")[0];
    if(stack && stack.a > .01){
      const bw = 7;
      R.forEach(r => { if(!r.i || r.lo >= stack.x - 1e-6) return; const b = Math.min(r.hi, stack.x), y0 = py(fT(r.lo)), y1 = py(fT(b));
        el("rect", { x:mL + 2, y:y1, width:bw, height:Math.max(0, y0 - y1), fill:RC[r.i], opacity:(.9 * stack.a).toFixed(3) }, ov);
        const piece = r2(r.r * (b - r.lo)), ym3 = (y0 + y1) / 2;
        if(y0 - y1 > 15 * tf && ym3 > mT && ym3 < H - mB) txt(ov, mL + bw + 8, ym3, Mx(piece), 11 * tf, RC[r.i], "start", 900, MATH).setAttribute("opacity", stack.a.toFixed(3)); });
    }
    /* the myth point */
    get("myth").forEach(o => {
      if(o.a <= .01) return;
      const yv = myth(o.x, y);
      el("circle", { cx:px(o.x), cy:py(yv), r:6, fill:"#fff", stroke:"var(--myth)", "stroke-width":2.6, opacity:o.a.toFixed(3) }, ov);
      tag(ov, px(o.x) - 12, py(yv), `${Mx(yv)}? no`, 12 * tf, "var(--myth)", "#fff", o.a, MATH, null, "end");
    });
    /* the row's starting point */
    get("base").forEach(o => {
      if(o.a <= .01) return;
      el("circle", { cx:px(o.x), cy:py(o.y), r:6.5, fill:RC[o.row], stroke:"#fff", "stroke-width":2.4, opacity:o.a.toFixed(3) }, ov);
      const s = o.y ? M(o.y) : "$0", s2 = o.y ? `tax on the first ${M(o.x)}` : "tax-free to here";
      const left = px(o.x) > mL + 150;
      tag(ov, px(o.x) + (left ? -12 : 12), py(o.y) - 18 * tf, s, 13 * tf, RC[o.row], "#fff", o.a, MATH, null, left ? "end" : "start");
      const t2 = txt(ov, px(o.x) + (left ? -12 : 12), py(o.y) - 36 * tf, s2, 10.5 * tf, RC[o.row], left ? "end" : "start", 850, UI);
      t2.setAttribute("opacity", o.a.toFixed(3)); t2.style.paintOrder = "stroke"; t2.style.stroke = "#fff"; t2.style.strokeWidth = "4px"; t2.style.strokeLinejoin = "round";
    });
    /* run: a horizontal measure along the bottom of the gradient triangle */
    get("run").forEach(o => {
      if(o.a <= .01) return;
      const x0 = px(o.x0), x1 = px(o.x1), yv = py(o.y);
      const gr = el("g", { opacity:o.a.toFixed(3) }, ov);
      el("line", { x1:x0, y1:yv, x2:x1, y2:yv, stroke:o.col, "stroke-width":2.4 }, gr);
      if(x1 - x0 > 20){ arrowHead(gr, x1, yv, 0, o.col, 2.4, 1); arrowHead(gr, x0, yv, Math.PI, o.col, 2.4, 1); }
      /* under the run, or over it when the run lies along the axis; a run too short for its label has it start at the run's start */
      const under = yv + 25 * tf < H - mB, lwR = tw(o.lab, 12 * tf, MATH, 800) + 12 * tf * .9, short = !under && lwR / 2 > (x1 - x0) / 2 + 4;
      const ty = under ? yv + 16 * tf : yv - 16 * tf, tg = tag(gr, short ? x0 + 6 : (x0 + x1) / 2, ty, o.lab, 12 * tf, o.col, "#fff", 1, MATH, null, short ? "start" : undefined);
      G.boxes.push({ l:tg.cx - tg.w / 2, r:tg.cx + tg.w / 2, t:ty - tg.h / 2, b:ty + tg.h / 2 });
    });
    /* rise: up the side of the triangle */
    get("rise").forEach(o => {
      if(o.a <= .01) return;
      const xv = px(o.x), y0 = py(o.y0), y1 = py(o.y1);
      const gr = el("g", { opacity:o.a.toFixed(3) }, ov);
      el("line", { x1:xv, y1:y0, x2:xv, y2:y1, stroke:o.col, "stroke-width":2.6 }, gr);
      if(Math.abs(y0 - y1) > 16) arrowHead(gr, xv, y1, y1 < y0 ? -Math.PI / 2 : Math.PI / 2, o.col, 2.6, 1);
      const wl = tw(o.lab, 12.5 * tf, MATH, 800) + 12.5 * tf * .9, right = xv + 12 + wl < W - 4, xl = right ? xv + 12 : Math.max(xv - 12, mL + wl + 2);
      /* a rise too short to label beside it, or whose label would sit on another, is labelled above its top */
      const hl = 12.5 * tf * 1.5, lx0 = right ? xl : xl - wl, mid = clamp((y0 + y1) / 2, mT + 10 * tf, H - mB - 13 * tf);
      const yl = Math.abs(y0 - y1) < 30 * tf || G.hit(lx0, lx0 + wl, mid - hl / 2, mid + hl / 2) ? clamp(Math.min(y0, y1) - 34 * tf, mT + 10 * tf, H - mB - 13 * tf) : mid;
      tag(gr, xl, yl, o.lab, 12.5 * tf, o.col, "#fff", 1, MATH, null, right ? "start" : "end");
      G.boxes.push({ l:lx0, r:lx0 + wl, t:yl - hl / 2, b:yl + hl / 2 });
    });
    /* the average rate: a line from 0 through the point */
    get("ray").forEach(o => {
      if(o.a <= .01) return;
      const T = fT(o.x), g = T / o.x, x0 = Math.max(xa, ya / g, 0), x1 = Math.min(xb, yb / g);
      if(x1 <= x0) return;
      path([[x0, g * x0], [x1, g * x1]], { stroke:"var(--avg)", "stroke-width":2.6, "stroke-dasharray":"7 6", opacity:o.a.toFixed(3) });
      if(x1 > o.x){
        const s = `average ${(+(g * 100).toFixed(1))}c per $1`, w = tw(s, 11.5 * tf, UI, 800) + 11.5 * tf * .9, h = 11.5 * tf * 1.5;
        let xl = o.x + (x1 - o.x) * .62, yl = Math.min(py(g * xl) + 18 * tf, py(g * xl) - 18 * tf);
        find: for(const f of [.62, .82, .42, .92]) for(const dy of [18, -18]){
          const xf = o.x + (x1 - o.x) * f, yf = py(g * xf) + dy * tf;
          if(yf + h / 2 > H - mB - 2 || yf - h / 2 < mT) continue;
          if(!G.hit(px(xf) - w / 2, px(xf) + w / 2, yf - h / 2, yf + h / 2)){ xl = xf; yl = yf; break find; }
        }
        tag(ov, px(xl), yl, s, 11.5 * tf, "var(--avg)", "#fff", o.a, UI, null, "middle");
      }
    });
    /* a bracket up the tax axis (working backwards) */
    get("ybr").forEach(o => {
      if(o.a <= .01) return;
      const y0 = py(o.y0), y1 = py(o.y1), xv = mL + 10, gr = el("g", { opacity:o.a.toFixed(3) }, ov);
      el("path", { d:`M${xv + 6} ${y0}L${xv} ${y0}L${xv} ${y1}L${xv + 6} ${y1}`, fill:"none", stroke:"var(--r1)", "stroke-width":2.4 }, gr);
      tag(gr, xv + 12, clamp((y0 + y1) / 2, mT + 10 * tf, H - mB - 13 * tf), o.lab, 12 * tf, "var(--r1)", "#fff", 1, MATH, null, "start");
    });
    /* the gradient triangles of a change of income (a pay rise, a deduction) */
    get("tri").forEach(o => drawTri(ov, o, tf));
    /* reading across from the tax axis */
    get("yin").forEach(o => {
      if(o.a <= .01 || !inY(o.y)) return;
      const xv = taxInv(o.y, y), gr = el("g", { opacity:o.a.toFixed(3) }, ov);
      el("line", { x1:mL, y1:py(o.y), x2:px(xv), y2:py(o.y), stroke:"var(--mk)", "stroke-width":2, "stroke-dasharray":"7 5" }, gr);
      arrowHead(gr, px(xv) - 6, py(o.y), 0, "var(--mk)", 2, 1);
      const s = wkv > .5 ? M2(o.y / per) : Mx(o.y), w = tw(s, 12.5 * tf, UI, 800) + 12;
      tag(ax, Math.max(w / 2 + 2, mL - w / 2 - 3), py(o.y), s, 12.5 * tf, "var(--mk)", "var(--mk)", o.a, UI, "#fff");
    });
    /* ghosts (where the income was) and markers */
    const yOf = (o) => { const t = fT(o.x), m = fM(o.x), a = o.wy != null ? o.wy : fA(o.x); return o.cv <= 1 ? lerp(t, m, o.cv) : lerp(m, a, o.cv - 1); };
    get("gh").forEach(o => {
      if(o.a <= .01) return;
      const yv = yOf(o), gr = el("g", { opacity:o.a.toFixed(3) }, ov);
      el("line", { x1:px(o.x), y1:H - mB, x2:px(o.x), y2:py(yv), stroke:"var(--line-soft)", "stroke-width":1.6, "stroke-dasharray":"4 5" }, gr);
      el("circle", { cx:px(o.x), cy:py(yv), r:6.5, fill:"#fff", stroke:"var(--line)", "stroke-width":2.4 }, gr);
      if(o.lab){ const r = o.side === "r", ly = py(yv) + 17 * tf > H - mB - 10 ? py(yv) - 17 * tf : py(yv) + 17 * tf; txt(gr, px(o.x) + (r ? 10 : -10), ly, o.lab, 11 * tf, "var(--line)", r ? "start" : "end", 900, UI); }
    });
    const mkPills = [];
    get("mk").forEach(o => { if(o.a > .2 && inX(o.x)){ const w = tw(wkv > .5 ? M2(o.x / per) : M(o.x), 12.5 * tf, UI, 800) + 12.5 * tf * .9; mkPills.push([px(o.x) - w / 2, px(o.x) + w / 2]); } });
    /* where the income was: a quiet pill on the axis, when it has room beside the marker's */
    get("gh").forEach(o => {
      if(o.a <= .01 || !inX(o.x)) return;
      const s = wkv > .5 ? M2(o.x / per) : M(o.x), w = tw(s, 12 * tf, UI, 800) + 12 * tf * .9, x0 = px(o.x) - w / 2, x1 = px(o.x) + w / 2;
      if(mkPills.some(([a, b]) => x1 > a - 4 && x0 < b + 4) || x1 > W - 2 || x0 < mL - 14) return;
      tag(ax, px(o.x), xRow, s, 12 * tf, "var(--line-soft)", "#fff", o.a, UI, "var(--line)");
    });
    get("mk").forEach(o => {
      if(o.a <= .01) return;
      const yv = yOf(o), xv = px(o.x), gr = el("g", { opacity:o.a.toFixed(3) }, ov), ga = el("g", { opacity:o.a.toFixed(3) }, ax);
      el("line", { x1:xv, y1:H - mB, x2:xv, y2:o.pa > .01 ? py(yv) : mT, stroke:"var(--mk)", "stroke-width":2.2, "stroke-dasharray":"7 5", opacity:(o.pa > .01 ? 1 : .55).toFixed(3) }, gr);
      if(inX(o.x)) [[1 - wkv, false], [wkv, true]].forEach(([a, sc]) => { if(a < .02) return;
        const s = sc ? M2(o.x / per) : M(o.x), cx = o.ansX ? "var(--ans)" : "var(--mk)"; tag(ga, xv, xRow, s, 12.5 * tf, cx, cx, a, UI, "#fff"); });
      if(o.pa > .01){
        const gp = el("g", { opacity:o.pa.toFixed(3) }, gr), gq = el("g", { opacity:o.pa.toFixed(3) }, ga), col = o.ans ? "var(--ans)" : "var(--mk)";
        el("line", { x1:xv, y1:py(yv), x2:mL, y2:py(yv), stroke:col, "stroke-width":2, "stroke-dasharray":"7 5" }, gp);
        el("circle", { cx:xv, cy:py(yv), r:7.5, fill:col, stroke:"#fff", "stroke-width":2.6 }, gp);
        if(inY(yv)) [[1 - wkv, false], [wkv, true]].forEach(([a, sc]) => { if(a < .02) return;
          const v = yv / (sc ? per : 1), s = sc ? (o.cv > 1.98 || o.rd > .5 ? M(Math.round(v)) : M2(v)) : Mx(r2(v)), w = tw(s, 12.5 * tf, UI, 800) + 12;
          tag(gq, Math.max(w / 2 + 2, mL - w / 2 - 3), py(yv), s, 12.5 * tf, col, col, a, UI, "#fff"); });
      }
    });
    drawProbe(svg, tf, xRow);
    if(S.explore && S.step === 0 && !S.probe.on && S.probe.w < .01){
      txt(svg, mL + pw / 2, mT + ph * .3, "Drag along the graph, or up the tax axis", 15 * tf, "var(--line-soft)", "middle", 900, UI);
    }
    $("probeX").hidden = !S.probe.on;
  }

  /* a change of income as a staircase: across (run) and up (rise) for each row it passes through.
     Too small to label (the whole graph on screen): one tag says what it adds up to. The steps zoom in to read it. */
  function drawTri(g, o, tf){
    if(o.a <= .01) return;
    const { px, py, fT } = G, y = yr();
    if(px(o.x1) < G.mL - 60 || px(o.x0) > G.W + 60) return;
    const pc = pieces(o.x0, o.x1, y), wpx = px(o.x1) - px(o.x0);
    const gr = el("g", { opacity:o.a.toFixed(3) }, g), full = clamp((wpx - 80) / 70, 0, 1);
    pc.forEach((p, i) => {
      const xa = px(p.a), xb = px(p.b), ya = py(fT(p.a)), yb = py(fT(p.b));
      el("path", { d:`M${xa.toFixed(1)} ${ya.toFixed(1)}L${xb.toFixed(1)} ${ya.toFixed(1)}L${xb.toFixed(1)} ${yb.toFixed(1)}Z`, fill:o.col, "fill-opacity":.12, stroke:"none" }, gr);
      el("line", { x1:xa, y1:ya, x2:xb, y2:ya, stroke:o.col, "stroke-width":2.6 }, gr);
      el("line", { x1:xb, y1:ya, x2:xb, y2:yb, stroke:o.col, "stroke-width":2.8 }, gr);
      if(full > .01 && o.labs && o.labs[i]){
        const floor = G.H - G.mB, low = ya + 25 * tf >= floor;
        tag(gr, (xa + xb) / 2, low ? ya - 16 * tf : ya + 16 * tf, o.labs[i].run, 12.5 * tf, o.col, "#fff", full, MATH);
        /* the last rise is labelled to its right, unless that runs off the board */
        const wl = tw(o.labs[i].rise, 12.5 * tf, MATH, 800) + 12.5 * tf * .9, right = i === pc.length - 1 && xb + 12 + wl < G.W - 4;
        const ym = Math.min((ya + yb) / 2, floor - 13 * tf), yr2 = low && p.t === 0 ? ya - 40 * tf : ym;
        tag(gr, xb + (right ? 12 : -10), yr2, o.labs[i].rise, 12.5 * tf, o.col, "#fff", full, MATH, null, right ? "start" : "end");
      }
    });
    if(full < .99 && o.sum){
      /* clear of the label a ghost puts above its point when the point is near the axis */
      const x1 = px(o.x1), y1 = py(fT(o.x1)), up = y1 + 17 * tf > G.H - G.mB - 10 ? 38 : 18, ws = tw(o.sum, 12 * tf, UI, 800) + 12 * tf * .9, right = x1 + 12 + ws < G.W - 4;
      tag(gr, x1 + (right ? 12 : -12), y1 - up * tf, o.sum, 12 * tf, o.col, "#fff", 1 - full, UI, null, right ? "start" : "end");
    }
  }

  /* ---------------- the probe: drag along the graph, or up the tax axis ---------------- */
  function drawProbe(svg, tf, xRow){
    const Pp = S.probe; if(Pp.w <= .01 || (!Pp.on && Pp.last == null)) return;
    const { px, py, fT, mL, H, mB, W, per, wk:wkv, inX, inY } = G, y = yr();
    const x = Pp.on ? Pp.x : Pp.last; if(!inX(x)) return;
    const T = fT(x); if(!inY(T)) return;
    const o = ease(Pp.w), gp = el("g", { opacity:o.toFixed(3) }, svg), sc = wkv > .5;
    el("line", { x1:px(x), y1:H - mB, x2:px(x), y2:py(T), stroke:"var(--probe)", "stroke-width":2.2, "stroke-dasharray":"7 5" }, gp);
    el("line", { x1:px(x), y1:py(T), x2:mL, y2:py(T), stroke:"var(--probe)", "stroke-width":2, "stroke-dasharray":"7 5" }, gp);
    el("circle", { cx:px(x), cy:py(T), r:7.5, fill:"var(--probe)", stroke:"#fff", "stroke-width":2.6 }, gp);
    const xs = sc ? M2(x / per) : M(x), ys = sc ? M2(T / per) : Mx(r2(T));
    tag(gp, px(x), xRow, xs, 12.5 * tf, "var(--probe)", "var(--probe)", 1, UI, "#fff");
    const w = tw(ys, 12.5 * tf, UI, 800) + 12; tag(gp, Math.max(w / 2 + 2, mL - w / 2 - 3), py(T), ys, 12.5 * tf, "var(--probe)", "var(--probe)", 1, UI, "#fff");
    const R = rowOf(x, y), lines = [];
    if(sc){
      lines.push(`${xs} → ${ys} tax (÷ ${per})`);
      const wv = YRS[y].payg ? withFor(x / per, per, y) : null;
      if(wv != null) lines.push(`ATO table: ${M(wv)} withheld`);
    } else {
      lines.push(`${xs} → tax ${ys}`);
      lines.push(`${cts(R.r)} on the next $1 · average ${x > 0 ? (+(T / x * 100).toFixed(1)) : 0}%`);
      const cmpY = S.set.cmp && S.set.cmp !== y && YRS[S.set.cmp] ? S.set.cmp : null;
      if(cmpY){ const T2 = tax(x, cmpY), d = r2(T - T2); lines.push(`${YRS[cmpY].lab}: ${Mx(T2)} (${d <= 0 ? Mx(-d) + " more" : Mx(d) + " less"})`); }
    }
    const fs = 12 * tf, bw = Math.max(...lines.map(s => tw(s, fs, UI, 850))) + 20, bh = lines.length * fs * 1.45 + 12;
    let bx = px(x) + 16, by = py(T) + 14;
    if(bx + bw > W - 6) bx = px(x) - 16 - bw;
    if(by + bh > H - mB - 4) by = py(T) - 14 - bh;
    el("rect", { x:bx, y:by, width:bw, height:bh, rx:10, fill:"#fff", stroke:"var(--probe)", "stroke-width":1.6, style:"filter:drop-shadow(0 6px 14px rgba(15,23,42,.14))" }, gp);
    lines.forEach((s, i) => txt(gp, bx + 10, by + 6 + fs * .72 + i * fs * 1.45, s, fs, i ? "var(--line)" : "var(--probe)", "start", i ? 800 : 950, UI));
  }
  function probeAt(ev){
    if(!G) return null;
    const svg = $("board"), b = svg.getBoundingClientRect();
    const X = (ev.clientX - b.left) / b.width * G.W, Y = (ev.clientY - b.top) / b.height * G.H;
    const sc = G.wk > .5, xw = G.xb - G.xa, yw = G.yb - G.ya;
    const snapX = sc ? G.per : clamp(niceStep(xw / 400, 1), 1, 100), snapT = sc ? G.per : clamp(niceStep(yw / 400, 1), .01, 10);
    let x;
    if(X < G.mL - 2 || S.probe.byY){ const T = clamp(roundTo(G.iy(Y), snapT), Math.max(0, G.ya), Math.min(G.yb, G.fT(G.xb))); x = T <= 0 ? 0 : taxInv(T, yr()); S.probe.byY = true; }
    else x = roundTo(G.ix(X), snapX);
    return clamp(x, G.xa, G.xb);
  }
  function setProbe(x){ S.probe.on = true; S.probe.x = x; S.probe.last = x; wake(); }
  function clearProbe(){ if(S.probe.on){ S.probe.on = false; wake(); } }

  const SHOP = { tools:"Sparky Tool Supply", boots:"Steelcap Workwear", hivis:"Steelcap Workwear", scrubs:"MedWear Uniforms", course:"Skills Plus Training",
    books:"Page & Pen Books", wfh:"Home office records", laptop:"TechHub Computers", knives:"Chef's Edge", chefu:"Kitchen Whites Uniforms", class:"Teach Smart Supplies",
    tolls:"Motorway toll account", software:"DesignSuite Software", suitW:"The Uniform Shop", union:"Union membership", assoc:"Professional association",
    donate:"Helping Hands Foundation", agent:"Easy Tax Accountants", drive:"Fuel receipts", lunch:"Corner Café", suit:"City Suits", care:"Sunbeam Childcare",
    fine:"City Council", raffle:"School fete raffle", gym:"FitZone Gym", workT:"Work expenses", unionT:"Union fees", donateT:"Registered charities" };
  const SHOPSUB = { wfh:"Power and internet · work share", union:"Annual fees", assoc:"Annual membership", donate:"Registered charity · gift receipt", drive:"Home to work and back",
    lunch:"Lunches, Jan to Jun", tolls:"Trips between work sites", fine:"Parking infringement", raffle:"Tickets for a prize draw", care:"Fees for the year", workT:"Your total", unionT:"Your total", donateT:"Your total" };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dd = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  const dlong = d => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;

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
