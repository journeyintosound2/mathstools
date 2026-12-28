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
  /* ---------------- money in CENTS; hours in halves ---------------- */
  function fmt$(c){
    const neg = c < 0, a = Math.abs(Math.round(c)), d = Math.floor(a / 100), ct = a % 100;
    return (neg ? "−$" : "$") + d.toLocaleString("en-AU") + (ct ? "." + String(ct).padStart(2, "0") : "");
  }
  const num = c => { const a = Math.round(c); return a % 100 ? (a / 100).toFixed(2) : String(a / 100); };
  const fmtAxis = c => { const d = c / 100; return "$" + (d >= 10000 ? (d / 1000).toLocaleString("en-AU") + "k" : d.toLocaleString("en-AU")); };
  const fh = x => { const n = Math.floor(x + 1e-9), half = x - n > .25; return n === 0 && half ? "½" : String(n) + (half ? "½" : ""); };
  const hrsW = h => h === 1 ? "1 hour" : `${fh(h)} hours`;
  const cents = v => Math.abs(v - Math.round(v)) < 1e-6;
  const nc = v => cents(v) ? "" : ` <span class="w">(to the nearest cent)</span>`;

  const DAYS = {
    wk:  { name:"Weekday", word:"the ordinary rate", m:1,   col:"var(--pay)", cls:"",    plural:"weekdays" },
    sat: { name:"Saturday", word:"time-and-a-half", m:1.5, col:"var(--sat)", cls:"sat", plural:"Saturdays" },
    sun: { name:"Sunday", word:"double time", m:2, col:"var(--sun)", cls:"sun", plural:"Sundays" },
    ph:  { name:"Public holiday", word:"double time and a half", m:2.5, col:"var(--ph)", cls:"ph", plural:"Public holidays" }
  };
  const PEN = ["sat", "sun", "ph"];
  const dName = t => t === "ph" ? "public holiday" : DAYS[t].name;          /* Saturday, Sunday, public holiday */
  const onA = t => `on a ${dName(t)}`;
  const mStr = m => m === 1.5 ? "1½" : m === 2.5 ? "2½" : String(m);

  const NAMES = ["Ruben","Priya","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Marco","Lily"];
  const JOBS = ["lifeguard","barista","retail assistant","kitchen hand","pharmacy assistant","swim instructor","waiter","cinema attendant","labourer","dog groomer","apprentice electrician","nursing assistant"];
  const JOBS_SAL = ["nurse","teacher","accountant","engineer","paramedic","graphic designer","police officer","librarian","physiotherapist","town planner","software developer","surveyor"];
  const an = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;


  const isSheet = () => S.q.kind === "sheet";
  const isPen = () => S.q.kind === "day" && S.q.day !== "wk";
  const isOT = () => S.q.kind === "ot";
  const isCmp = () => S.q.kind === "ot" && S.q.salaryC != null;
  const isSal = () => S.q.kind === "sal";
  const dayM = () => S.q.kind === "day" ? DAYS[S.q.day].m : 1;
  const third = () => isPen() || isOT() || (isSal() && S.q.months);      /* is there a third number line? */
  const paidWord = () => isPen() || isSheet() || isOT();
  const M1 = 52 / 12;                                                    /* one month, in weeks */

  /* hours worked -> paid hours: a penalty day scales every hour; overtime stretches only the hours past the base */
  function paidOfQ(q, w){
    if(q.kind === "day") return w * DAYS[q.day].m;
    if(q.kind !== "ot") return w;
    let p = Math.min(w, q.base), left = Math.max(0, w - q.base);
    for(const t of q.tiers){ const n = Math.min(left, t.n); p += n * t.m; left -= n; if(left <= 0) break; }
    return p;
  }
  const paidOf = w => paidOfQ(S.q, w);
  const toP = w => isSal() ? w * M1 : paidOf(w);                          /* third-line value -> where it sits */

  /* labels for the middle and third lines */
  const fw = x => {
    const n = Math.floor(x + 1e-6), f = x - n;
    const s = f < .04 ? "" : Math.abs(f - 1 / 3) < .04 ? "⅓" : Math.abs(f - .5) < .04 ? "½" : Math.abs(f - 2 / 3) < .04 ? "⅔" : null;
    return s == null ? x.toFixed(1) : (n === 0 && s ? s : n + s);
  };
  const wkW = p => `${fw(p)} week${Math.abs(p - 1) < 1e-6 ? "" : "s"}`;
  const moW = w => { const r = Math.round(w), s = Math.abs(w - r) < .02 ? String(r) : w.toFixed(1); return `${s} month${s === "1" ? "" : "s"}`; };
  const hl = p => isSal() ? wkW(p) : `${fh(p)} h`;
  const wl = w => isSal() ? moW(w) : `${fh(w)} h`;
  const nb = s => s.replace(/ /g, "&nbsp;");


  /* ---------------- strategies for multiplying ----------------
     Every move starts from a pair already known and does the SAME thing to every line:
     ×k / ÷k scale them all; +d / −d add or take away d hours, and whatever those d hours are worth on the other line. */
  function strategy(H, use){
    const M = (from, to, kind, k, half) => ({ from, to, kind, k, half:!!half });
    if(H <= 1) return [];
    if(!use || (H <= 7 && H !== 5)) return [M(1, H, "mul", H)];
    if(H === 5) return [M(1, 10, "mul", 10), M(10, 5, "div", 2)];
    if(H === 8) return [M(1, 10, "mul", 10), M(10, 8, "sub", 2)];
    if(H === 9) return [M(1, 10, "mul", 10), M(10, 9, "sub", 1)];
    const t = Math.floor(H / 10), d = H - 10 * t;
    let base, adj, half = false;
    if(d <= 4){ base = 10 * t; adj = d; }
    else if(d === 5){ base = 10 * t; adj = 5; half = true; }
    else { base = 10 * (t + 1); adj = d - 10; }
    const out = [M(1, 10, "mul", 10)];
    if(base > 10) out.push(M(10, base, "mul", base / 10));
    if(adj > 0) out.push(M(base, H, "add", adj, half));
    else if(adj < 0) out.push(M(base, H, "sub", -adj));
    return out;
  }
  /* paid hours can end in a half (7 Saturday hours = 10½ paid hours): finish with "+ half an hour" */
  function stratPaid(p, use){
    const n = Math.floor(p + 1e-9), half = p - n > .25;
    if(!use) return p === 1 ? [] : [{ from:1, to:p, kind:"mul", k:p }];
    const out = n >= 1 ? strategy(n, true) : [];
    if(half) out.push({ from:n, to:p, kind:"add", k:.5, halfHour:true });
    return out;
  }

  /* ---------------- the steps (data) ---------------- */
  let ST = [], PT = new Map();
  const P$ = c => `<span class="cP">${fmt$(c)}</span>`, X = s => `<span class="cX">${s}</span>`, A = c => `<span class="cA">${fmt$(c)}</span>`;
  const SL = c => `<span class="cS">${fmt$(c)}</span>`;
  const Hp = p => isSal() ? `<span class="cH">${nb(wkW(p))}</span>` : `<span class="cH">${fh(p)}&nbsp;${paidWord() ? "paid&nbsp;h" : "h"}</span>`;
  const Hw = w => `<span class="cW">${fh(w)}&nbsp;h&nbsp;worked</span>`;
  const AR = ` <span class="cQ">→</span> `;
  const MIN_CAM = 1.6, CAM_Y = 61, CAM_W = 2.7, CAM_F = 3.4, CAM_M = 6.6;
  const key = p => Math.round(p * 12);
  function pt(p){
    let o = PT.get(key(p));
    if(!o){ o = { p, v:p * S.q.rateC, w:null, sP:Infinity, sH:Infinity, sW:Infinity, ans:false, zero:p === 0, rate:p === 1, ghost:false, anchor:false, cross:false }; PT.set(key(p), o); }
    return o;
  }
  const unitW = n => isSal() ? wkW(n) : hrsW(n);
  const units = () => isSal() ? "weeks" : "hours";

  /* the pay, from 1 unit (an hour, a week) up to P units, with the strategies for multiplying */
  function payMoves(P, opt){
    const r = S.q.rateC, use = S.set.strat, val = new Map([[1, r]]), moves = stratPaid(P, use);
    const u = units(), u1 = u.slice(0, -1), paid = paidWord() ? " paid" : "", sal = isSal();
    moves.forEach((mv, i) => {
      const vf = val.get(mv.from); let v, calc, tip, t;
      const last = i === moves.length - 1, out = last && opt.green !== false ? A : P$;
      if(mv.kind === "mul"){
        v = vf * mv.k; calc = `${P$(vf)} × ${X(fh(mv.k))}`; t = unitW(mv.to) + paid;
        tip = mv.from === 1 ? `Multiply both amounts by ${fh(mv.k)}: ${unitW(mv.to)} earn ${fh(mv.k)} times as much as 1 ${u1}.`
                            : `${fh(mv.to)} ${u} is ${mv.k} lots of ${mv.from} ${u}, so multiply both amounts by ${mv.k}.`;
      } else if(mv.kind === "div"){
        v = vf / mv.k; calc = `${P$(vf)} ÷ ${X(mv.k)}`; t = unitW(mv.to);
        tip = `${mv.to} ${u} is half of ${mv.from} ${u}, so divide both amounts by ${mv.k}.`;
      } else {
        const dv = mv.halfHour ? r / 2 : mv.half ? val.get(10) / 2 : mv.k * r, sign = mv.kind === "add" ? 1 : -1;
        v = vf + sign * dv; calc = `${P$(vf)} ${sign > 0 ? "+" : "−"} ${X(fmt$(dv))}`;
        t = mv.halfHour ? "Half an hour more" : mv.kind === "add" ? `${mv.k} more ${mv.k === 1 ? u1 : u}` : `Back ${unitW(mv.k)}`;
        const what = mv.halfHour ? `Half an hour earns half of ${fmt$(r)}, which is ${fmt$(dv)}.`
          : mv.half ? `5 ${u} is half of 10 ${u}, so it earns half of ${fmt$(val.get(10))}, which is ${fmt$(dv)}.`
          : mv.k === 1 ? `1 ${u1} earns ${fmt$(r)}.` : `${mv.k} ${u} earn ${mv.k} × ${fmt$(r)} = ${fmt$(dv)}.`;
        tip = mv.kind === "add" ? `${fh(mv.to)} is ${fh(mv.k)} more than ${fh(mv.from)}. ${what} Add it on above and below the line.`
                                : `${fh(mv.to)} is ${mv.k} less than ${mv.from}. ${what} Take it away above and below the line.`;
      }
      val.set(mv.to, v);
      const idx = ST.length, o = pt(mv.to);
      o.sP = Math.min(o.sP, idx); o.sH = Math.min(o.sH, idx);
      if(isPen()){ const w = mv.to / dayM(); if(Number.isInteger(w) && o.w == null){ o.w = w; o.sW = idx; } }
      const dTop = fmt$(mv.halfHour ? r / 2 : mv.half ? val.get(10) / 2 : mv.k * r);
      const opTop = mv.kind === "mul" ? `×${fh(mv.k)}` : mv.kind === "div" ? `÷${mv.k}` : (mv.kind === "add" ? "+" : "−") + dTop;
      const opBot = mv.kind === "mul" ? `×${fh(mv.k)}` : mv.kind === "div" ? `÷${mv.k}` : (mv.kind === "add" ? "+" : "−") + (sal ? unitW(mv.k) : `${fh(mv.k)} h`);
      if(last && opt.tail) tip += opt.tail(v);
      ST.push({ ph:"move", line:"pay", mv, t, btn:mv.halfHour ? "+½ hour" : sal ? opBot : opBot.replace(" h", mv.k === 1 ? " hour" : " hours"),
        cam:Math.max(MIN_CAM, Math.max(mv.from, mv.to) * 1.18), gx:52, m:`${Hp(mv.to)}${AR}${calc} = ${out(v)}${last ? nc(v) : ""}`, tip, top:opTop, bot:opBot });
    });
    return { moves, val };
  }

  function toolBuildSteps(){
    ST = [{ ph:"card", t:"The question", cam:MIN_CAM, gx:52 }]; PT = new Map();
    S.oneIdx = S.penIdx = S.salIdx = S.cmpIdx = S.crossIdx = S.not4Idx = S.gradIdx = -1;
    S.colStep = {}; S.tierStep = []; S.bands = [];
    if(isSal()) buildSal(); else buildWage();
  }

  function buildWage(){
    const q = S.q, r = q.rateC, use = S.set.strat, pen = isPen(), sheet = isSheet(), ot = isOT(), cmp = isCmp();
    let P, camF = MIN_CAM;
    if(sheet){
      const sumW = q.rows.reduce((s, x) => s + x.w, 0);
      ST.push({ ph:"sheet", t:"The timesheet", btn:"Start", cam:MIN_CAM, m:`<span class="cW">${sumW}&nbsp;hours worked</span> <span class="w">this week</span>`,
        tip:"Each day's hours worked become paid hours: weekday hours count as they are, penalty days count for more." });
      const wkCols = q.rows.map((x, i) => i).filter(i => q.rows[i].type === "wk");
      if(wkCols.length){
        const i = ST.length; wkCols.forEach(c => S.colStep[c] = i);
        ST.push({ ph:"col", cols:wkCols, t:"Weekdays", btn:"Weekdays", cam:MIN_CAM,
          m:`${wkCols.map(c => fh(q.rows[c].w)).join(", ")} h worked ${AR}<span class="cH">${wkCols.map(c => fh(q.rows[c].w)).join(", ")} paid h</span>`,
          tip:"A weekday pays the ordinary rate: 1 hour worked is 1 paid hour, so these stay as they are." });
      }
      PEN.forEach(type => q.rows.forEach((x, c) => {
        if(x.type !== type) return;
        const d = DAYS[type], i = ST.length; S.colStep[c] = i;
        ST.push({ ph:"col", cols:[c], t:d.name, btn:type === "ph" ? "Holiday" : d.name, cam:MIN_CAM,
          m:`<span class="cW">${fh(x.w)}&nbsp;h</span> × <span style="color:${d.col}">${mStr(d.m)}</span> = <span class="cH">${fh(x.w * d.m)}&nbsp;paid&nbsp;h</span>`,
          tip:`${d.name}s pay ${d.word}: each hour worked counts as ${mStr(d.m)} paid hours.` });
      }));
      P = q.rows.reduce((s, x) => s + x.w * DAYS[x.type].m, 0);
      S.totStep = ST.length;
      ST.push({ ph:"total", t:"Total paid hours", btn:"Total", cam:MIN_CAM,
        m:`${q.rows.map(x => fh(x.w * DAYS[x.type].m)).join(" + ")} = <span class="cH">${fh(P)}&nbsp;paid&nbsp;h</span>`,
        tip:`Add the paid hours. Now it is like an ordinary week: ${fh(P)} paid hours at ${fmt$(r)} each.` });
    }
    if(cmp){
      const sw = q.salaryC / 52;
      S.salIdx = ST.length;
      ST.push({ ph:"salw", t:"The salary, each week", btn:"Salary", cam:MIN_CAM,
        m:`${SL(q.salaryC)} ÷ ${X(52)} = ${SL(sw)} <span class="w">a week</span>`,
        tip:`A salary pays the same every week, however many hours are worked: ${fmt$(q.salaryC)} ÷ 52 = ${fmt$(sw)}. On the graph that is a flat line.` });
    }
    S.oneIdx = ST.length;
    const z = pt(0); z.sP = z.sH = S.oneIdx;
    const one = pt(1); one.sP = one.sH = S.oneIdx;
    ST.push({ ph:"one", t:pen || sheet || ot ? "One paid hour" : "One hour", btn:cmp ? "The wage" : "Start", cam:MIN_CAM,
      m:`${Hp(1)}${AR}${P$(r)}`,
      tip:pen ? `The hourly rate: 1 paid hour earns ${fmt$(r)}. ${onA(q.day)[0].toUpperCase() + onA(q.day).slice(1)}, each hour worked is paid as more than 1 hour.`
        : ot ? `The hourly rate: 1 paid hour earns ${fmt$(r)}. An hour of overtime is paid as more than 1 hour.`
        : sheet ? `The hourly rate: 1 paid hour earns ${fmt$(r)}. Every paid hour earns the same, so the two amounts stay in proportion.`
        : `The hourly rate pairs 1 hour with ${fmt$(r)}. Every hour earns the same, so the two amounts stay in proportion.` });
    if(pen){
      const d = DAYS[q.day], m = d.m;
      S.penIdx = ST.length;
      const a = pt(m); a.w = 1; a.sW = Math.min(a.sW, S.penIdx); a.sH = Math.min(a.sH, S.penIdx);
      z.w = 0; z.sW = S.penIdx;
      if(m === 1) one.w = 1;
      ST.push({ ph:"pen", t:`${d.plural} pay ${d.word}`, btn:q.day === "ph" ? "Holiday" : d.name, cam:Math.max(MIN_CAM, m * 1.18),
        m:`${Hw(1)}${AR}${Hp(m)} <span class="w">(${d.word})</span>`,
        tip:`On ${q.day === 'ph' ? 'public holidays' : d.plural} each hour worked is paid as ${mStr(m)} hours. Paid hours are what the hourly rate pays for.` });
      const val = new Map([[1, m]]);
      strategy(q.W, use).forEach(mv => {
        const pf = val.get(mv.from); let pv;
        if(mv.kind === "mul") pv = pf * mv.k; else if(mv.kind === "div") pv = pf / mv.k;
        else pv = pf + (mv.kind === "add" ? 1 : -1) * (mv.half ? val.get(10) / 2 : mv.k * m);
        val.set(mv.to, pv);
        const idx = ST.length, o = pt(pv); o.w = mv.to; o.sW = Math.min(o.sW, idx); o.sH = Math.min(o.sH, idx);
        const opW = mv.kind === "mul" ? `×${mv.k}` : mv.kind === "div" ? `÷${mv.k}` : (mv.kind === "add" ? "+" : "−") + `${mv.k} h`;
        const dP = mv.half ? val.get(10) / 2 : mv.k * m;
        const opP = mv.kind === "mul" || mv.kind === "div" ? opW : (mv.kind === "add" ? "+" : "−") + `${fh(dP)} h`;
        const calc = mv.kind === "mul" ? `${fh(pf)} × ${X(mv.k)}` : mv.kind === "div" ? `${fh(pf)} ÷ ${X(mv.k)}` : `${fh(pf)} ${mv.kind === "add" ? "+" : "−"} ${X(fh(dP))}`;
        ST.push({ ph:"move", line:"hrs", mv:{ from:pf, to:pv, kind:mv.kind }, t:`${hrsW(mv.to)} worked`,
          btn:opW.replace(" h", mv.k === 1 ? " hour" : " hours"), cam:Math.max(MIN_CAM, Math.max(pf, pv) * 1.18),
          m:`${Hw(mv.to)}${AR}${calc} = <span class="cH">${fh(pv)}&nbsp;paid&nbsp;h</span>`,
          tip:mv.kind === "mul" ? `Multiply the hours by ${mv.k}: ${hrsW(mv.to)} worked are paid as ${fh(pv)} hours.`
            : mv.kind === "div" ? `Half the hours worked, half the paid hours.`
            : `${mv.k === 1 ? "1 hour" : mv.k + " hours"} worked ${mv.k === 1 ? "is" : "are"} paid as ${fh(dP)} hours, so ${mv.kind === "add" ? "add" : "take away"} ${fh(dP)} paid hours.`,
          wop:opW, bot:opP });
      });
      P = m * q.W;
    }
    if(ot){
      /* overtime: the hours lines match up to the base, then every overtime hour stretches */
      const base = q.base;
      camF = Math.max(MIN_CAM, Math.max(paidOf(q.W), cmp ? paidOf(q.cross) : 0) * 1.16);
      S.penIdx = ST.length;
      const b = pt(base); b.w = base; b.sW = b.sH = S.penIdx; z.w = 0; z.sW = S.penIdx;
      ST.push({ ph:"pen", t:`The first ${base} hours`, btn:`${base} hours`, cam:camF,
        m:`${Hw(base)}${AR}${Hp(base)} <span class="w">(ordinary hours)</span>`,
        tip:`Up to ${base} hours a week, each hour worked is 1 paid hour, so the two kinds of hours match.` });
      let wAt = base, pAt = base, left = q.W - base;
      q.tiers.forEach((tr, i) => {
        const n = Math.min(left, tr.n); if(n <= 0) return;
        left -= n;
        const pv = pAt + n * tr.m, idx = ST.length, o = pt(pv), d = tr.m === 2 ? DAYS.sun : DAYS.sat;
        o.w = wAt + n; o.sW = Math.min(o.sW, idx); o.sH = Math.min(o.sH, idx);
        S.tierStep.push(idx);
        S.bands.push({ row:"w", wa:wAt, wb:wAt + n, pa:pAt, pb:pv, col:d.col, idx, ticks:true });
        ST.push({ ph:"move", line:"hrs", mv:{ from:pAt, to:pv, kind:"add" }, t:i ? "Then double time" : `Overtime at ${d.word}`, btn:i ? "Double time" : "Overtime", cam:camF,
          m:`<span class="cW">${fh(n)}&nbsp;h&nbsp;overtime</span> × <span style="color:${d.col}">${mStr(tr.m)}</span> = <span class="cH">${fh(n * tr.m)}&nbsp;paid&nbsp;h</span>${AR}<span class="cH">${fh(pv)}&nbsp;paid&nbsp;h</span>`,
          tip:`${i ? "The next" : q.tiers.length > 1 ? "The first" : "The"} ${hrsW(n)} of overtime ${n === 1 ? "is" : "are"} paid at ${d.word}: each one stretches to ${mStr(tr.m)} paid hours. ${fh(n)} × ${mStr(tr.m)} = ${fh(n * tr.m)} more paid hours, ${fh(pv)} in all.`,
          wop:`+${fh(n)} h`, bot:`+${fh(n * tr.m)} h` });
        wAt += n; pAt = pv;
      });
      P = pAt;
    }
    if(!sheet && !pen && !ot) P = q.W;

    const { moves, val } = payMoves(P, { tail:v => pen ? ` So ${hrsW(q.W)} ${onA(q.day)} earn ${fmt$(v)}.` : sheet ? ` So the week pays ${fmt$(v)}.` : ot ? ` So the ${q.W}-hour week pays ${fmt$(v)}.` : "" });
    if(ot) ST.forEach(s => { if(s.ph === "move" && s.line === "pay") s.cam = camF; });
    const ansP = pt(P); ansP.ans = true;
    if(P === 1) ansP.sP = Math.min(ansP.sP, S.oneIdx);
    S.ans = P * r; S.P = P;
    if(ot && !cmp){
      /* the usual written method lands on the same pay */
      const base = q.base, idx = ST.length, b = pt(base); b.sP = Math.min(b.sP, idx);
      const parts = [`${base} × ${P$(r)}`], rates = []; let left = q.W - base;
      q.tiers.forEach(tr => { const n = Math.min(left, tr.n); if(n > 0){ parts.push(`${fh(n)} × ${P$(r * tr.m)}`); rates.push(`${fmt$(r * tr.m)} an hour at ${tr.m === 2 ? "double time" : "time-and-a-half"}`); left -= n; } });
      ST.push({ ph:"check", line:"pay", t:"Ordinary pay plus overtime", btn:"Check it", cam:camF, mv:{ from:base, to:P, kind:"add" },
        m:`${parts.join(" + ")} = ${A(S.ans)}${nc(S.ans)}`,
        tip:`The usual written way: ${base} ordinary hours earn ${fmt$(base * r)}, then the overtime is paid at its own rate (${rates.join(", then ")}). Both ways give ${fmt$(S.ans)}.`,
        top:`+${fmt$(S.ans - base * r)}`, bot:`+${fh(P - base)} h` });
    } else if(!cmp && use && moves.length > 1){
      const ans = val.get(P);
      ST.push({ ph:"check", line:"pay", t:"In one multiplication", btn:"Check it", cam:Math.max(MIN_CAM, P * 1.18),
        mv:{ from:1, to:P, kind:"mul", k:P },
        m:`${Hp(P)}${AR}${P$(r)} × ${X(fh(P))} = ${A(ans)}${nc(ans)}`,
        tip:pen ? `${hrsW(q.W)} ${onA(q.day)} earn the same as ${fh(P)} ordinary hours: ${fmt$(ans)}. On the graph, the two lines reach the same height.`
          : sheet ? `The same answer in one step: ${fh(P)} paid hours × the hourly rate = ${fmt$(ans)} for the week.`
          : `The same answer in one step: ${P} hours earn ${P} × the hourly rate. On the graph, that rate is the gradient of the line.`,
        top:`×${fh(P)}`, bot:`×${fh(P)}` });
    }
    if(cmp){
      const sw = q.salaryC / 52, diff = S.ans - sw, pc = paidOf(q.cross), one1 = q.tiers.length === 1;
      S.cmpIdx = ST.length;
      ST.push({ ph:"cmp", t:"Which pays more?", btn:"Compare", cam:camF,
        m:diff > 0 ? `${A(S.ans)} − ${SL(sw)} = ${X(fmt$(diff))} <span class="w">more for the wage</span>`
                   : `${SL(sw)} − ${A(S.ans)} = ${X(fmt$(-diff))} <span class="w">more for the salary</span>`,
        tip:`In a ${q.W}-hour week the ${diff > 0 ? "wage" : "salary"} pays ${fmt$(Math.abs(diff))} more. On the graph, that is the gap between the two lines at ${q.W} hours.` });
      S.crossIdx = ST.length;
      const c = pt(pc); c.w = q.cross; c.cross = true;
      c.sP = Math.min(c.sP, S.crossIdx); c.sH = Math.min(c.sH, S.crossIdx); c.sW = Math.min(c.sW, S.crossIdx);
      ST.push({ ph:"cross", t:"Where the lines cross", btn:"Equal pay", cam:camF,
        m:`<span class="cW">${q.cross}&nbsp;h&nbsp;worked</span>${AR}${SL(sw)} <span class="w">from either job</span>`,
        tip:`At ${q.cross} hours both jobs pay ${fmt$(sw)}. Fewer hours and the salary pays more; more hours and the wage does.` +
          (one1 ? ` As an equation: ${num(q.base * r)} + ${num(r * 1.5)}(h − ${q.base}) = ${num(sw)}.` : ` Drag along the graph to compare other weeks.`) });
    }
    S.target = pen || ot ? { p:P, hs:"?", ws:`${fh(q.W)} h`, from:S.penIdx } : { p:P, hs:`${fh(P)} h`, ws:null, from:S.oneIdx };
  }

  /* salary: the year is 52 weeks; a week is one division, a fortnight doubles it, a month is the year ÷ 12 */
  function buildSal(){
    const q = S.q, wk = q.rateC, yr = q.salaryC, use = S.set.strat, ty = q.type, nm = q.name;
    const z = pt(0);
    const monthSteps = weekKnown => {
      S.penIdx = ST.length;
      const y = pt(52); y.w = 12; y.sW = S.penIdx; z.w = 0; z.sW = S.penIdx;
      ST.push({ ph:"pen", t:"12 months in a year", btn:"Months", cam:CAM_Y, gx:52, dur:2100,
        m:`<span class="cW">12&nbsp;months</span> = ${Hp(52)}`,
        tip:"The same year is also 12 months. Months go under the line, because a month is not a whole number of weeks." });
      const idx = ST.length, mo = pt(M1); mo.w = 1; mo.sP = mo.sH = mo.sW = idx; mo.ans = true; mo.v = yr / 12;
      ST.push({ ph:"move", line:"pm", late:true, mv:{ from:52, to:M1, kind:"div", k:12 }, t:"One month", btn:"÷12", cam:CAM_M, gx:13,
        m:`<span class="cW">1&nbsp;month</span>${AR}${P$(yr)} ÷ ${X(12)} = ${A(yr / 12)}${nc(yr / 12)}`,
        tip:`12 months shrink to 1 month, so divide by 12. ${nm} is paid ${fmt$(yr / 12)} a month. On the weeks line, 52 ÷ 12 is 4⅓ weeks.`, top:"÷12", wop:"÷12" });
      S.not4Idx = ST.length;
      const g = pt(4); g.ghost = true; g.sH = S.not4Idx; if(weekKnown) g.sP = S.not4Idx;
      S.bands.push({ row:"h", pa:4, pb:M1, col:"var(--sal)", idx:S.not4Idx, lab:"+⅓ week" });
      ST.push({ ph:"not4", t:"A month is not 4 weeks", btn:"4 weeks?", cam:CAM_M, gx:13,
        m:weekKnown ? `<span class="cH">4&nbsp;weeks</span>${AR}${X(4)} × ${P$(wk)} = ${SL(4 * wk)} <span class="w">(${fmt$(yr / 12 - 4 * wk)} short of a month)</span>`
                    : `<span class="cW">1&nbsp;month</span> = 52 ÷ 12 = <span class="cH">4⅓&nbsp;weeks</span> <span class="w">(more than 4)</span>`,
        tip:`A month is a little longer than 4 weeks. 12 lots of 4 weeks is only 48 weeks, which is 4 weeks short of a year` +
          (weekKnown ? `, so 4 × the weekly pay comes up ${fmt$(yr / 12 - 4 * wk)} short.` : ".") });
    };
    if(ty === "w2y" || ty === "w2m" || ty === "w2f"){
      S.oneIdx = S.gradIdx = ST.length; z.sP = z.sH = S.oneIdx;
      const one = pt(1); one.sP = one.sH = S.oneIdx;
      ST.push({ ph:"one", t:"One week", btn:"Start", cam:MIN_CAM, gx:52, m:`${Hp(1)}${AR}${P$(wk)}`,
        tip:`${nm} is paid ${fmt$(wk)} for 1 week. Every week pays the same, so the two amounts stay in proportion.` });
      const { moves } = payMoves(ty === "w2f" ? 2 : 52, { green:ty === "w2y" || ty === "w2f", tail:v => ty === "w2f" ? ` So a fortnight pays ${fmt$(v)}.` : ty === "w2y" ? ` So the salary is ${fmt$(v)} a year.` : ` A year is 52 weeks, so the salary is ${fmt$(v)} a year.` });
      const y = pt(52); y.anchor = true; y.v = yr;
      if(ty === "w2y"){
        y.ans = true;
        if(use && moves.length > 1) ST.push({ ph:"check", line:"pay", t:"In one multiplication", btn:"Check it", cam:CAM_Y, gx:52, mv:{ from:1, to:52, kind:"mul", k:52 },
          m:`${Hp(52)}${AR}${P$(wk)} × ${X(52)} = ${A(yr)}`,
          tip:"The same answer in one step: a year is 52 weeks, so the salary is 52 × the weekly pay. On the graph, the weekly pay is the gradient.", top:"×52", bot:"×52" });
      } else if(ty === "w2m") monthSteps(true);
    } else {
      S.oneIdx = ST.length; z.sP = z.sH = S.oneIdx;
      const y = pt(52); y.sP = y.sH = S.oneIdx; y.anchor = true; y.v = yr;
      ST.push({ ph:"one", t:"One year", btn:"Start", cam:CAM_Y, gx:52, m:`${Hp(52)}${AR}${P$(yr)}`,
        tip:`A year's salary is paid over 52 weeks, so 52 weeks pairs with ${fmt$(yr)}. Every week pays the same.` });
      const needWeek = ty !== "month";
      if(needWeek){
        S.gradIdx = ST.length;
        const o = pt(1); o.sP = o.sH = S.gradIdx; if(ty !== "fort") o.ans = true;
        ST.push({ ph:"move", line:"pay", late:true, mv:{ from:52, to:1, kind:"div", k:52 }, t:"One week", btn:"÷52", cam:CAM_W, gx:13,
          m:`${Hp(1)}${AR}${P$(yr)} ÷ ${X(52)} = ${(ty === "fort" ? P$ : A)(wk)}${nc(wk)}`,
          tip:`52 weeks shrink to 1 week, so divide both amounts by 52. ${nm} is paid ${fmt$(wk)} a week.`, top:"÷52", bot:"÷52" });
      }
      if(ty === "fort" || ty === "all"){
        const idx = ST.length, o = pt(2); o.sP = o.sH = idx; o.ans = true;
        ST.push({ ph:"move", line:"pay", mv:{ from:1, to:2, kind:"mul", k:2 }, t:"One fortnight", btn:"×2", cam:CAM_F, gx:13,
          m:`${Hp(2)}${AR}${P$(wk)} × ${X(2)} = ${A(2 * wk)}${nc(2 * wk)}`,
          tip:`A fortnight is 2 weeks, so double both amounts. ${nm} is paid ${fmt$(2 * wk)} a fortnight.`, top:"×2", bot:"×2" });
      }
      if(ty === "fort") ST.push({ ph:"check", line:"pay", t:"In one division", btn:"Check it", cam:CAM_F, gx:13, mv:{ from:52, to:2, kind:"div", k:26 },
        m:`${Hp(2)}${AR}${P$(yr)} ÷ ${X(26)} = ${A(2 * wk)}${nc(2 * wk)}`,
        tip:"52 weeks is 26 fortnights, so dividing the year's salary by 26 gives the same fortnightly pay.", top:"÷26", bot:"÷26" });
      if(ty === "month" || ty === "all") monthSteps(needWeek);
      if(ty === "month") S.gradIdx = S.not4Idx - 1;
    }
    const tp = ty === "week" || ty === "all" ? 1 : ty === "fort" || ty === "w2f" ? 2 : ty === "w2y" ? 52 : M1;
    S.P = tp; S.ans = tp === M1 ? yr / 12 : tp * wk;
    S.target = tp === M1 ? { p:tp, hs:"?", ws:"1 month", from:S.penIdx } : { p:tp, hs:wkW(tp), ws:null, from:S.oneIdx };
  }
  const lastStep = () => ST.length - 1;

  function stepA(i, a, b){
    if(i == null || i < 0 || !isFinite(i)) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const labA = i => !isFinite(i) ? 0 : ease(stepA(i, i === 1 ? .72 : .66, 1));
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;
  const ptList = () => [...PT.values()].sort((a, b) => a.p - b.p);
  const ansPt = () => PT.get(key(S.P));

  /* ---------------- camera: the middle line from 0 to cam ----------------
     Most steps zoom first and then move. A "late" step (÷52, ÷12) draws its move across the whole year
     first, then zooms in to where it landed. */
  const camWin = st => st && st.late ? [.5, .95] : [0, .42];
  function stepLog(prop, dflt){
    const k = S.step, g = s => Math.log(s[prop] || dflt);
    if(k <= 0) return g(ST[0]);
    const w = camWin(ST[k]);
    return lerp(g(ST[k - 1]), g(ST[k]), ease(seg(S.pr, w[0], w[1])));
  }
  const stepCam = () => Math.exp(stepLog("cam", MIN_CAM));
  const stepGx = () => Math.exp(stepLog("gx", 52));                       /* the salary graph's weeks axis follows */
  const probeP = () => isSheet() || isSal() ? S.probe.h : paidOf(S.probe.h);
  const probeCamTarget = () => Math.max(stepCam(), probeP() * 1.15);
  const curCam = () => S.probe.act && S.probe.lc != null ? Math.exp(S.probe.lc) : stepCam();


  function sheetHTML(board){
    const q = S.q;
    const head = q.rows.map(x => `<th>${x.d}${x.type === "ph" ? "<small>public holiday</small>" : ""}</th>`).join("");
    const wk = q.rows.map((x, i) => `<td data-c="${i}">${fh(x.w)}</td>`).join("");
    const rate = q.rows.map((x, i) => `<td data-c="${i}"><span style="color:${DAYS[x.type].col}">×${mStr(DAYS[x.type].m)}</span></td>`).join("");
    const paid = q.rows.map((x, i) => `<td data-c="${i}" class="pc"><span class="cv"><span class="qm">?</span><span class="pv" style="opacity:0">${fh(x.w * DAYS[x.type].m)}</span></span></td>`).join("");
    const P = q.rows.reduce((s, x) => s + x.w * DAYS[x.type].m, 0), sumW = q.rows.reduce((s, x) => s + x.w, 0);
    return `<table class="sheet"><thead><tr><th></th>${head}<th class="tot">Total</th></tr></thead><tbody>` +
      `<tr class="rw"><th>Worked</th>${wk}<td class="tot">${fh(sumW)}</td></tr>` +
      `<tr class="rr"><th>Rate</th>${rate}<td class="tot"></td></tr>` +
      `<tr class="rp"><th>Paid</th>${paid}<td data-c="tot" class="pc tot"><span class="cv"><span class="qm">?</span><span class="pv" style="opacity:0">${fh(P)}</span></span></td></tr></tbody></table>`;
  }

  function renderSheet(){
    if(!isSheet()) return;
    const tb = $("qCard").querySelector("table.sheet"); if(!tb) return;
    const glow = s => S.step === s ? ease(seg(S.pr, 0, .35)) : S.step === s + 1 ? 1 - ease(seg(S.pr, 0, .35)) : 0;
    tb.querySelectorAll("td[data-c]").forEach(td => {
      const c = td.dataset.c, s = c === "tot" ? S.totStep : S.colStep[c];
      const g = glow(s);
      td.classList.toggle("hi", g > 0);
      td.style.setProperty("--hiC", `rgba(124,58,237,${(.13 * g).toFixed(3)})`);
      if(td.classList.contains("pc")){
        const a = labA(s);
        td.querySelector(".qm").style.opacity = (1 - a).toFixed(3);
        td.querySelector(".pv").style.opacity = a.toFixed(3);
      }
    });
  }


  /* ---------------- SVG helpers ---------------- */
  function el(tag, attrs, parent){ const n = document.createElementNS(NS, tag); for(const k in attrs) n.setAttribute(k, attrs[k]); if(parent) parent.appendChild(n); return n; }
  function txt(parent, x, y, str, size, fill, anchor, weight, font){
    const t = el("text", { x:x.toFixed(1), y:y.toFixed(1), "font-size":size.toFixed(1), fill, "dominant-baseline":"central" }, parent);
    t.style.textAnchor = anchor || "middle";
    if(weight) t.style.fontWeight = weight;
    if(font) t.style.fontFamily = font;
    t.textContent = MASK(str); return t;
  }
  const MATH = getComputedStyle(document.documentElement).getPropertyValue("--mathFont") || "serif";
  const UI = getComputedStyle(document.documentElement).getPropertyValue("--uiFont") || "sans-serif";
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, size, font, weight) => { mctx.font = `${weight || 700} ${size}px ${font || MATH}`; return mctx.measureText(s).width; };
  function pill(parent, x, y, s, size, col, bg, o, font, tcol){
    s = MASK(s); const w = tw(s, size, font) + size * .9, h = size * 1.45;
    const g = el("g", { opacity:o.toFixed(3) }, parent);
    el("rect", { x:(x - w / 2).toFixed(1), y:(y - h / 2).toFixed(1), width:w.toFixed(1), height:h.toFixed(1), rx:(h / 2).toFixed(1), fill:bg, stroke:col, "stroke-width":1.5 }, g);
    txt(g, x, y + size * .04, s, size, tcol || col, "middle", 700, font);
    return g;
  }
  function arc(parent, x1, x2, y, hgt, dir, f, col, w, o){
    if(f <= 0 || o <= 0) return null;
    const cx = (x1 + x2) / 2, cy = y + dir * hgt * 2;
    const pt2 = t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y];
    const n = 36, pts = [];
    for(let i = 0; i <= n; i++) pts.push(pt2(f * i / n));
    const g = el("g", { opacity:o.toFixed(3) }, parent);
    el("path", { d:"M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L"), fill:"none", stroke:col, "stroke-width":w, "stroke-linecap":"round" }, g);
    const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = w * 3.4;
    if(Math.hypot(b[0] - a[0], b[1] - a[1]) > .01)
      el("path", { d:`M${(b[0] - L * Math.cos(ang - .5)).toFixed(1)} ${(b[1] - L * Math.sin(ang - .5)).toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(b[0] - L * Math.cos(ang + .5)).toFixed(1)} ${(b[1] - L * Math.sin(ang + .5)).toFixed(1)}`,
        fill:"none", stroke:col, "stroke-width":w, "stroke-linecap":"round", "stroke-linejoin":"round" }, g);
    return { apex:pt2(.5) };
  }

  /* ---------------- the number lines ----------------
     Pay on top; under it the line the rate belongs to (hours, paid hours, weeks); and for some questions a third
     line (hours worked, months) that slides in when it is needed. A point is one x across every line.
     Everything is a pure function of (step, progress, probe), so Back plays every motion in reverse.
     The camera shows the middle line from 0 to cam and zooms in log space between steps. */
  let DL = null;
  function renderDNL(){
    const svg = $("board"), wrap = $("boardWrap");
    const W = Math.max(280, wrap.clientWidth), H = Math.max(160, wrap.clientHeight);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    const m3 = third(), sal = isSal(), pen = isPen();
    const fs = clamp(Math.min(H / (m3 ? 11.8 : 11.2), W / 23), 11, 30);
    const wP = m3 ? ease(stepA(S.penIdx, .05, .5)) : 0;
    const yP = H / 2, yH = yP, yW = yP;      /* one line (28 Dec 2026) */
    const wide = !sal && paidWord();
    const rowY = { t:yP - fs * lerp(1.08, 1.4, wP), h:yP + fs * lerp(1.14, .03, wP), w:yP + fs * 1.44 }, arcY = lerp(1.9, 2.2, wP);
    const X0 = fs * (wide ? 4.5 : 3.6), X1 = W - fs * (sal ? 4.4 : 3.4), span = X1 - X0;
    const cam = curCam(), xOf = p => X0 + p / cam * span;
    DL = { W, H, fs, yP, yH, yW, X0, X1, cam, xOf };
    const lineP = S.step < S.oneIdx ? 0 : ease(stepA(S.oneIdx, .42, .78));
    if(lineP <= 0){ svg.setAttribute("aria-label", "The number line appears with the first step."); return; }
    el("rect", { x:0, y:0, width:W, height:H }, el("clipPath", { id:"bclip" }, el("defs", {}, svg)));
    const lx = X0 + (X1 + fs * .5 - X0) * lineP;
    const gL = el("g", {}, svg);
    const names = sal ? ["pay", "weeks", "months"] : ["pay", wide ? "paid hours" : "hours", "hours worked"];
    const LINES = [[rowY.t, names[0], "var(--pay)", lineP], [rowY.h, names[1], "var(--hrs)", lineP]];
    if(m3) LINES.push([rowY.w, names[2], "var(--wk)", wP]);
    el("line", { x1:X0, y1:yP, x2:lx, y2:yP, stroke:"var(--line)", "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:lineP.toFixed(3) }, gL);
    LINES.forEach(([y, name, col, o]) => {
      if(o <= .005) return;
      
      const words = name.split(" ");
      words.forEach((wd, i) => {
        const t = txt(gL, X0 - fs * .6, y + (i - (words.length - 1) / 2) * fs * .55, wd, fs * .46, col, "end", 900, UI);
        t.setAttribute("opacity", o.toFixed(3)); t.style.letterSpacing = ".06em"; t.style.textTransform = "uppercase";
      });
    });
    /* faint shared subdivisions: the same marks on the top two lines, because they are in proportion */
    const gM = el("g", {}, svg);
    const sub = (x, d, o, col) => el("line", { x1:x, y1:yP - (d > 0 ? 0 : fs * .26), x2:x, y2:yP + (d < 0 ? 0 : fs * .26), stroke:col || "var(--line-soft)", "stroke-width":1.3, opacity:o.toFixed(3) }, gM);
    [1, 5, 10, 50].forEach(s => {
      const px = s / cam * span, o = clamp((px - 9) / 18, 0, 1) * .5 * lineP;
      if(o > .01) for(let p = s; p <= cam + 1e-9; p += s){
        const x = xOf(p); if(x > lx) break;
        sub(x, m3 ? -1 : 0, o * 1.3);
      }
      if(m3){
        const pw = toP(s) / cam * span, ow = clamp((pw - 9) / 18, 0, 1) * .5 * wP, wMax = sal ? 12 : 1e9;
        if(ow > .01) for(let w = s; w <= wMax && toP(w) <= cam + 1e-9; w += s){
          const x = xOf(toP(w)); if(x > lx) break;
          sub(x, 1, ow);
        }
      }
    });
    /* bands: a stretch of a line worth looking at (overtime hours; the bit of a month past 4 weeks) */
    S.bands.forEach(B => {
      const a = ease(stepA(B.idx, .3, .8)) * lineP * (B.row === "w" ? wP : 1); if(a <= .01) return;
      const y = yP, xa = xOf(B.pa), xb = Math.min(xOf(B.pb), X1 + fs * .5); if(xa >= xb) return;
      el("line", { x1:xa, y1:y, x2:xb, y2:y, stroke:B.col, "stroke-width":Math.max(5, fs * .28), opacity:(a * .8).toFixed(3) }, gM);
      if(B.ticks){
        for(let w = B.wa + 1; w < B.wb - 1e-9; w++){ const x = xOf(toP(w)); if(x < X1) sub(x, 1, a, B.col); }
        for(let p = Math.floor(B.pa + 1e-9) + 1; p < B.pb - 1e-9; p++){ const x = xOf(p); if(x < X1) sub(x, -1, a * .8); }
      }
      if(B.lab){ const t = txt(gM, xb + fs * .35, y - fs * .62, B.lab, fs * .52, B.col, "start", 900, UI); t.setAttribute("opacity", a.toFixed(3)); }
    });
    const labels = [], gP = el("g", {}, svg);
    const edge = x => clamp((X1 + fs * 1.1 - x) / (fs * 1.1), 0, 1);
    
    const tick = (x, d, col, o) => el("line", { x1:x, y1:yP, x2:x, y2:yP + d * fs * lerp(.58, .8, wP), stroke:col, "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:o.toFixed(3) }, gP);
    const link = (x, y1, y2, o, col) => el("line", { x1:x, y1, x2:x, y2, stroke:col || "var(--line-soft)", "stroke-width":1.3, "stroke-dasharray":"3 5", opacity:o.toFixed(3) }, gP);
    const tagged = {}, edgeTag = (d, s, col, o) => {
      if(o <= .01 || tagged[d]) return; tagged[d] = o > .5;
      const y = yP + d * fs * lerp(.38, .62, wP), x = X1 + fs * .85, str = s + " ▸", size = Math.min(fs * .56, (W - 3 - x) / tw(str, 1, UI, 900));      /* always inside the board */
      txt(gP, x, y, str, size, col, "start", 900, UI).setAttribute("opacity", o.toFixed(3));
    };

    /* what we're after */
    const T = S.target, AP = PT.get(key(T.p));
    const tA = ease(stepA(T.from, .45, .9)) * lineP;
    if(tA > .01){
      const x = xOf(T.p), inside = clamp((X1 - x) / fs + 1, 0, 1);
      const oT = tA * (1 - labA(AP.sP)), oH = tA * (1 - labA(AP.sH)), oW = T.ws ? tA * wP * (1 - labA(AP.sW)) : 0;
      const soft = "var(--line-soft)", hCol = T.hs === "?" ? soft : "var(--hrs)";
      if(inside > .01){
        const k = inside * edge(x);
        link(x, yP, T.ws ? yW : yH, Math.max(oT, oH, oW) * k * .8);
        if(oH > .01) tick(x, m3 ? 0 : 1, soft, oH * k);
        if(oW > .01) tick(x, 1, "var(--wk)", oW * k);
        labels.push({ row:"t", x, s:"?", size:fs * .95, col:soft, o:oT * k, pri:80 });
        labels.push({ row:"h", x, s:T.hs, size:fs * .9, col:hCol, o:oH * k, pri:80 });
        if(T.ws) labels.push({ row:"w", x, s:T.ws, size:fs * .9, col:"var(--wk)", o:oW * k, pri:80 });
      }
      if(inside < .99){
        const k = 1 - inside;
        edgeTag(-1, "?", soft, oT * k); edgeTag(m3 ? 0 : 1, T.hs, hCol, oH * k);
        if(T.ws) edgeTag(1, T.ws, "var(--wk)", oW * k);
      }
    }

    /* the points we know: each line's label arrives with the step that found it */
    ptList().forEach(o => {
      const x = xOf(o.p);
      const lP = labA(o.sP), lH = labA(o.sH), lW = m3 && o.w != null ? labA(o.sW) * wP : 0;
      if(x > X1 + fs * 1.2){
        /* the year, once we have zoomed in on a week: still there, off to the right */
        if(o.anchor){
          const k = clamp((x - X1) / fs - .6, 0, 1) * lineP;
          edgeTag(-1, fmt$(o.v), "var(--pay)", lP * k); edgeTag(m3 ? 0 : 1, hl(o.p), "var(--hrs)", lH * k); if(m3) edgeTag(1, wl(o.w), "var(--wk)", lW * k);
        }
        return;
      }
      const e = edge(x) * lineP, aP = lP * e, aH = lH * e, aW = lW * e;
      if(aP + aH + aW <= .01) return;
      const isAns = o.ans && lP > .5, odd = o.ghost || (o.cross && S.step >= S.crossIdx);
      const ink = isAns ? "var(--ans)" : odd ? "var(--sal)" : "var(--ink)";
      if(aP > .01) link(x, yP, yH, Math.min(aP, aH) * .7);
      if(aW > .01) link(x, yH, yW, Math.min(aH, aW) * .7);
      if(aP > .01) tick(x, -1, ink, aP);
      if(aH > .01) tick(x, m3 ? 0 : 1, ink, aH);
      if(aW > .01) tick(x, 1, isAns ? "var(--ans)" : odd ? "var(--sal)" : "var(--wk)", aW);
      const recent = Math.max(o.sP === S.step ? 1 : 0, o.sH === S.step ? 1 : 0, o.sW === S.step ? 1 : 0);
      const pri = o.zero ? 10 : isAns ? 95 : recent ? 90 : o.ans ? 85 : o.rate || o.anchor ? 70 : 40 + Math.min(o.sP, o.sH, 50) / 2;      /* an answer, once found, is never hidden */
      const c = dflt => isAns ? "var(--ans)" : odd ? "var(--sal)" : dflt;
      /* 4 weeks and 1 month sit a third of a week apart: their labels step aside, one to each side */
      const side = o.ghost ? -1 : S.not4Idx >= 0 && key(o.p) === key(M1) ? labA(S.not4Idx) : 0;
      if(aP > .01) labels.push({ row:"t", x, s:o.zero ? "$0" : fmt$(o.v), size:fs * (o.zero ? .75 : .95), col:c("var(--pay)"), o:aP, pri, side, dy:-(1 - lP) * fs * .45 });
      if(aH > .01) labels.push({ row:"h", x, s:o.zero ? "0" : hl(o.p), size:fs * (o.zero ? .75 : .9), col:c("var(--hrs)"), o:aH, pri, side, dy:(1 - lH) * fs * .45 });
      if(aW > .01) labels.push({ row:"w", x, s:o.zero ? "0" : wl(o.w), size:fs * (o.zero ? .75 : .9), col:c("var(--wk)"), o:aW, pri, dy:(1 - labA(o.sW)) * fs * .45 });
    });

    /* a penalty day's rate between hours worked and paid hours, shown when it is introduced */
    if(pen){
      const m = dayM();
      const pa = ST[S.step] && ST[S.step].ph === "pen" ? ease(stepA(S.penIdx, .45, .9)) : (ST[S.step - 1] && ST[S.step - 1].ph === "pen" && S.pr < 1 ? 1 - ease(seg(S.pr, 0, .3)) : 0);
      if(pa > .01) pill(gP, xOf(m) + fs * 1.9, rowY.w, `×${mStr(m)}`, fs * .62, DAYS[S.q.day].col, "#fff", pa * wP);
    }

    /* the probe from the graph */
    const Pp = S.probe;
    if(Pp.w > .01 && (Pp.on || Pp.last != null)){
      const h = Pp.on ? Pp.h : Pp.last, p = isSheet() || sal ? h : paidOf(h), v = p * S.q.rateC, x = xOf(p), o = ease(Pp.w) * lineP * edge(x);
      if(o > .01){
        el("line", { x1:x, y1:yP, x2:x, y2:lerp(yH, yW, wP), stroke:"var(--probe)", "stroke-width":2, "stroke-dasharray":"6 5", opacity:o.toFixed(3) }, gP);
        tick(x, -1, "var(--probe)", o); tick(x, m3 ? 0 : 1, "var(--probe)", o); if(m3) tick(x, 1, "var(--probe)", o * wP);
        labels.push({ row:"t", x, s:PH("t", fmt$(v)), size:fs * .9, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        labels.push({ row:"h", x, s:PH("h", hl(p)), size:fs * .86, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        if(m3) labels.push({ row:"w", x, s:PH("w", sal ? moW(h / M1) : `${fh(h)} h`), size:fs * .86, col:"var(--probe)", o:o * wP, pri:100, pill:"var(--probe)", tcol:"#fff" });
      }
    }

    /* arcs: this step's move, and the last step's fading as this one arrives */
    const gA = el("g", { "clip-path":"url(#bclip)" }, svg), Xe = X1 + fs * 1.5;
    const drawMove = (st, f, o) => {
      const mv = st.mv, w = Math.max(2.1, fs * .085);
      let xa = xOf(mv.from), xb = xOf(mv.to);
      /* an end that is off to the right: the arc comes in over the edge, as the tail of a longer jump */
      if(Math.min(xa, xb) >= Xe) return;
      if(xa > xb) xa = Math.min(xa, xb + 2 * (Xe - xb)); else xb = Math.min(xb, xa + 2 * (Xe - xa));
      const hgt = clamp(Math.abs(xb - xa) * .42, fs * .55, fs * 1.55), lo = o * ease(seg(f, .55, 1));
      const outer = (y, dir, lab, k) => {
        if(o * k <= .01) return;
        const t = arc(gA, xa, xb, y + dir * fs * arcY, hgt, dir, f, "var(--mv)", w, o * k);
        if(t && lo * k > .01) pill(gA, t.apex[0], t.apex[1] + dir * fs * .62, lab, fs * .78, "var(--mv)", "var(--mvT)", lo * k);
      };
      if(st.line === "pay"){ outer(yP, -1, st.top, 1); outer(yH, 1, st.bot, 1); }
      else if(st.line === "pm"){ outer(yP, -1, st.top, 1); outer(yW, 1, st.wop, wP); }
      else { outer(yP, -1, st.bot, 1); outer(yW, 1, st.wop, wP); }
    };
    const curSt = ST[S.step];
    if(curSt && curSt.mv) drawMove(curSt, curSt.late ? ease(stepA(S.step, .04, .46)) : ease(stepA(S.step, .3, .78)), lineP);
    const prevSt = ST[S.step - 1];
    if(prevSt && prevSt.mv && S.pr < 1){ const fo = 1 - ease(seg(S.pr, 0, .3)); if(fo > .01) drawMove(prevSt, 1, fo * lineP); }

    /* labels last, by priority: a label that would sit on a more important one fades out of its way */
    const gT = el("g", {}, svg), placed = { t:[], h:[], w:[] };
    labels.sort((a, b) => b.pri - a.pri);
    const boxOf = z => { const w = tw(z.s, z.size) + (z.pill ? z.size * .9 : 0), x = Math.max(z.x + (z.side || 0) * (w / 2 + fs * .1), Math.min(z.x + fs * 2, X0 - fs * .42 + w / 2)); return { w, x }; };
    const room = z => { const { w, x } = boxOf(z); let f = 1; placed[z.row].forEach(Q => { const gap = Math.abs(Q.x - x) - (Q.w + w) / 2; f = Math.min(f, clamp((gap - 1) / 9, 0, 1)); }); return f; };
    let zf = null;      /* the zeros come last; with three amounts they show together or not at all */
    labels.forEach(L => {
      const { w, x } = boxOf(L);
      let f = room(L);
      if(L.pri === 10 && wP > .5){ if(zf === null) zf = Math.min(...labels.filter(z => z.pri === 10).map(room)); f = zf; }
      const o = L.row === "h" && wP > .5 && f < .7 ? 0 : L.o * f;      /* on the line, a word that is half hidden would be struck through */
      if(o > .5) placed[L.row].push({ x, w });
      if(o <= .01) return;
      const y = rowY[L.row] + (L.dy || 0);
      if(L.pill) pill(gT, x, y, L.s, L.size, L.col, L.pill, o, null, L.tcol);
      else { if(L.row === "h" && wP > .01) el("rect", { x:(x - w / 2 - fs * .14).toFixed(1), y:(y - L.size * .62).toFixed(1), width:(w + fs * .28).toFixed(1), height:(L.size * 1.2).toFixed(1), rx:(fs * .2).toFixed(1), fill:"#fff", opacity:(o * wP).toFixed(3) }, gT); txt(gT, x, y, L.s, L.size, L.col, "middle", 700).setAttribute("opacity", o.toFixed(3)); }
    });
    svg.setAttribute("aria-label", `Number line: ${ptList().filter(o => labA(o.sP) > .5 && !o.zero).map(o => `${hl(o.p)} ${sal ? "pay" : "earn"} ${fmt$(o.v)}`).join("; ")}.`);
  }

  /* ---------------- the record under the lines ---------------- */
  function renderChain(){
    const box = $("chain"), items = [], m3 = third(), sal = isSal();
    ptList().forEach(o => {
      if(o.zero) return;
      if(m3 && isFinite(o.sW) && o.sW <= o.sH && o.w != null && !(o.rate && o.w !== 1) && !(sal && o.p !== 52)){
        const a = labA(o.sW); if(a > .01) items.push({ s:o.sW, a, html:sal ? `<span class="cW">${nb(wl(o.w))}</span><span class="ar">=</span><span class="cH">${nb(hl(o.p))}</span>`
          : `<span class="cW">${fh(o.w)}&nbsp;h worked</span><span class="ar">→</span><span class="cH">${fh(o.p)}&nbsp;paid&nbsp;h</span>` });
      }
      if(isFinite(o.sP)){
        const a = labA(o.sP), got = o.ans && !o.ghost;
        const left = sal && o.w != null && o.p !== 52 ? `<span class="cW">${nb(wl(o.w))}</span>` : `<span class="cH">${sal ? nb(hl(o.p)) : fh(o.p) + "&nbsp;" + (paidWord() ? "paid&nbsp;h" : "h")}</span>`;
        if(a > .01) items.push({ s:o.sP + .5, a, ans:got, html:`${left}<span class="ar">→</span><span class="${got ? "cA" : o.ghost ? "cS" : "cP"}">${fmt$(o.v)}</span>` });
      }
    });
    items.sort((a, b) => a.s - b.s);
    const sig = items.map(i => i.html + i.a.toFixed(2)).join("|");
    if(box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = items.map(i => `<span class="chip${i.ans ? " ans" : ""}" style="opacity:${i.a.toFixed(3)}">${MASK(i.html)}</span>`).join("");
    while(box.children.length > 1 && box.scrollWidth > box.clientWidth + 1) box.removeChild(box.firstChild);   /* keep the newest */
  }

  /* ---------------- the step text keeps ONE height for the whole question ----------------
     It wraps to 2, 3 or 4 lines from step to step; left free, each extra line took ~20px off the
     board mid-step and the number lines jolted. So it reserves the height of its longest step. */
  let hintKey = "";
  function fitHint(hint){
    const key = ST.map(s => s.t + (s.tip || "")).join("|") + "@" + hint.clientWidth + "/" + getComputedStyle(hint).fontSize;
    if(key === hintKey) return;
    hintKey = key;
    const keep = hint.innerHTML; hint.style.minHeight = "";
    let mx = 0;
    ST.forEach((s, i) => { if(!i) return; hint.innerHTML = `<span><b>${i}. ${s.t}</b>${s.tip || ""}</span>`; mx = Math.max(mx, hint.scrollHeight); });
    hint.innerHTML = keep;
    hint.style.minHeight = mx + "px";
  }

  /* ---------------- statement + hint: hand over, never blank ---------------- */
  function renderText(){
    const k = S.step, st = ST[k], prev = k >= 2 ? ST[k - 1] : null;
    const handing = prev && S.pr < .42;
    const show = handing ? prev : st, n = handing ? k - 1 : k;
    const o = k === 0 ? 0 : handing ? 1 - ease(seg(S.pr, .1, .42)) : k === 1 ? ease(seg(S.pr, .62, .92)) : ease(seg(S.pr, .64, .92));
    const hid = show.hideAll && MQ && !MQ.settled, s = $("stmt"), si = $("stmtIn"), html = hid ? `<span class="cQ">?</span>` : MASK(show.m || "");
    const fk = html + "@" + s.clientWidth + "/" + ($("app").dataset.fsz || "s");
    if(s.dataset.sig !== fk){
      s.dataset.sig = fk; si.innerHTML = html; si.style.fontSize = "";
      const need = si.scrollWidth, room = s.clientWidth - 8;
      if(need > room && room > 0) si.style.fontSize = Math.max(.45, room / need).toFixed(3) + "em";
    }
    s.style.opacity = o.toFixed(3);
    const hint = $("bHint"), h = k === 0 ? "" : `<span><b>${n}. ${MASK(show.t)}</b>${hid ? "Check your answer to see this step." : MASK(show.tip || "")}</span>`;
    fitHint(hint);
    if(hint.dataset.sig !== h){ hint.innerHTML = h; hint.dataset.sig = h; }
    hint.style.opacity = o.toFixed(3);
  }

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
      m:`${P$(pay)} ÷ ${P$(r)} = <span class="cH">${H}&nbsp;h</span>`, tip:`${fmt$(pay)} ÷ ${fmt$(r)} = ${H}, so ${H} hours: the arc multiplies above and below by ${H}.` });
    S.P = H; S.ans = pay; S.target = { p:H, hs:"?", ws:null, from:2 };
  },
  /* H hours ↔ the pay; divide above and below by H for one hour */
  backRate(){
    const q = S.q, r = q.rateC, H = q.W, pay = q.payC;
    S.oneIdx = 1;
    const z = pt(0); z.sP = z.sH = 1;
    const a = pt(H); a.sP = a.sH = 1; a.anchor = true;
    ST.push({ ph:"one", t:`${H} hours`, cam:H * 1.18, m:`${Hp(H)}${AR}${P$(pay)}`,
      tip:`${q.name} was paid ${fmt$(pay)} for ${H} hours. Every hour earns the same.` });
    const o = pt(1); o.sP = o.sH = 2; o.ans = true;
    ST.push({ ph:"move", line:"pay", late:true, mv:{ from:H, to:1, kind:"div", k:H }, top:`÷${H}`, bot:`÷${H}`, t:"One hour", cam:MIN_CAM,
      m:`${Hp(1)}${AR}${P$(pay)} ÷ ${X(H)} = ${A(r)}`, tip:`${H} hours shrink to 1 hour, so divide above and below by ${H}. The hourly rate is ${fmt$(r)}.` });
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
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? Press Show me, or drag along the line</span>`, "hint");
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
   THE CALCULATOR — the site's MMT-100AU, docked (tools/quiz-frame/calc/):
   a switch in the top bar, and "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.earningMoneyQuiz.calc";
/* =====================================================================
   THE CALCULATOR: the site's MMT-100AU, docked.
   Written from tools/quiz-frame/calc/dock.js, the one source: change it
   there, then build the quizzes again (README beside it).
   o = { key:  where "open or closed" is remembered (localStorage),
         input: () => the answer box used last (or null),
         put:   (box, text, value) => puts the result in that box, false if it can't,
         opened: () => runs when a student opens it,
         stats: true: the Statistics results can be tapped to put one in the answer
                (n, Σx, Σx², x̄, σx, sx; the quartiles and the median are left out: they are what the quiz asks for),
         statPut: () => runs when a statistic is put in }
   ===================================================================== */
const MMT_DOCK = o => {
  const id = x => document.getElementById(x), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  let open = false, pos = null;
  const frame = () => id("calcFrame");
  const win = () => { try{ return frame().contentWindow || null; } catch(e){ return null; } };
  const api = () => { try{ return win().MMTCalc || null; } catch(e){ return null; } };
  const box = () => { const b = o.input(); return b && !b.readOnly && !b.disabled && document.contains(b) ? b : null; };
  function size(){
    const el = id("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const room = innerHeight - (el.offsetHeight - frame().offsetHeight) - 24;
    const h = Math.round(Math.min(room, lim(small ? innerHeight * .62 : innerHeight - 150, 360, 640)));
    el.style.setProperty("--ch", h + "px"); el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = id("calc"); if(!pos){ el.style.left = el.style.top = el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = lim(pos.x, 6, innerWidth - r.width - 6); pos.y = lim(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){ if(allowed) id("calcPut").disabled = !box(); }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open) o.opened();
    id("calc").hidden = !open;
    const b = id("calcBtn"); b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(open)); b.classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", "/calculator/?embed=1");
    if(!quiet){ try{ localStorage.setItem(o.key, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); if(!quiet) focusIt(); }
  }
  /* with a keyboard and a mouse, what is typed next goes to the calculator */
  function focusIt(){ if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return; try{ win().focus(); } catch(e){} }
  const shake = () => { const b = id("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); };
  /* as few digits as it needs: 1016.5, not 1016.4999999999999 */
  const plain = v => String(+v.toPrecision(11));
  function put(v){
    const b = box(); if(!b) return false;
    if(v == null || !isFinite(v)){ shake(); return false; }
    if(o.put(b, plain(v), v) === false) return false;
    b.classList.remove("right", "wrong"); b.focus({ preventScroll:true });
    const cell = b.closest(".cell") || b; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
    return true;
  }
  /* the frame has loaded: Escape closes it, and a Statistics result can be tapped */
  function ready(){
    const w = win(), d = w && w.document; if(!d || !w.MMTCalc) return;
    d.addEventListener("keydown", e => { if(e.key === "Escape"){ toggle(false); const b = box(); if(b) b.focus({ preventScroll:true }); } });
    if(open && document.activeElement === frame()) focusIt();
    const tab = o.stats && d.getElementById("statResTable"); if(!tab) return;
    const st = d.createElement("style");
    st.textContent = "#statResTable tr:nth-child(n+7){display:none}#statResTable tr{cursor:pointer}#statResTable tr:hover td{background:rgba(22,163,74,.16)}"
      + "#statResTable td:last-child::after{content:' ↵';opacity:.55}.mmtTap{margin:.5em 0 0;font-size:4.4cqw;font-weight:700;text-align:center}";
    d.head.append(st);
    const p = d.createElement("p"); p.className = "mmtTap"; p.textContent = "Tap a result to put it in your answer."; tab.after(p);
    tab.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      const v = parseFloat(tr.cells[1].textContent.replace(/−/g, "-").replace(/[\s\u00a0\u202f]/g, ""));
      if(isFinite(v) && put(v) && o.statPut) o.statPut();
    });
  }
  function build(){
    if(!allowed){ id("calcBtn").hidden = true; id("calc").hidden = true; return; }
    frame().addEventListener("load", ready);
    id("calcBtn").addEventListener("click", () => toggle());
    id("calcClose").addEventListener("click", () => toggle(false));
    id("calcPut").addEventListener("mousedown", e => e.preventDefault());
    id("calcPut").addEventListener("click", () => { const c = api(); if(c) put(c.value); });
    /* a new question, or another box: can the result go anywhere? */
    if(id("qCard")) new MutationObserver(paint).observe(id("qCard"), { childList:true, subtree:true });
    document.addEventListener("focusin", paint);
    const head = id("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = id("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    const stop = () => { dg = null; }; head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    document.addEventListener("keydown", e => {
      if(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target && e.target.isContentEditable) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !id("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(o.key); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, put, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
};
const Calc = MMT_DOCK({
  key:CALC_KEY, input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
  put:(b, t) => { const it = cur(); if(!it) return false; b.value = t; it.steps[0].vals[+b.dataset.i] = t; }
});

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
