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
  /* ---------------- money in CENTS; rates in percent; time in the rate's own periods ---------------- */
  function fmt$(c){
    /* a part of a cent is shown, never hidden, so every line of working stays true as written (answers are rounded: r$) */
    if(Math.abs(c - Math.round(c)) > 1e-6) return (c < 0 ? "−$" : "$") + (+(Math.abs(c) / 100).toFixed(4)).toLocaleString("en-AU", { minimumFractionDigits:3, maximumFractionDigits:4 });
    const neg = c < 0, a = Math.abs(Math.round(c)), d = Math.floor(a / 100), ct = a % 100;
    return (neg ? "−$" : "$") + d.toLocaleString("en-AU") + (ct ? "." + String(ct).padStart(2, "0") : "");
  }
  const num = c => { const a = Math.round(c); return a % 100 ? (a / 100).toFixed(2) : String(a / 100); };
  const fmtAxis = c => { const d = c / 100; return "$" + (d >= 10000 ? (d / 1000).toLocaleString("en-AU") + "k" : d.toLocaleString("en-AU")); };
  const cents = v => Math.abs(v - Math.round(v)) < 1e-6;
  const whole$ = v => Math.abs(v / 100 - Math.round(v / 100)) < 1e-7;
  const nc = v => cents(v) ? "" : ` <span class="w">(to the nearest cent)</span>`;
  const dec = x => String(+(+x).toFixed(4));
  const FR = [[0, ""], [.25, "¼"], [.5, "½"], [.75, "¾"], [1 / 3, "⅓"], [2 / 3, "⅔"]];
  const fr = x => { const n = Math.floor(x + 1e-9), f = x - n; for(const [v, s] of FR) if(Math.abs(f - v) < 1e-6) return n === 0 && s ? s : n + s; return null; };
  const fn = x => fr(x) ?? String(+(+x).toFixed(2));
  const pcS = r => dec(+(+r).toFixed(2)) + "%";
  const tW = (p, unit) => `${fn(p)} ${unit}${p > 1 + 1e-9 ? "s" : ""}`;
  const nb = s => s.replace(/ /g, "&nbsp;");

  /* ================= Leave Loading =================
     Annual leave loading is an extra payment on top of normal pay for the weeks of annual leave, usually 17.5%.
     Proportional relationships, one after the other, each answer becoming the rate of the next:
       (pay against hours, when the pay is an hourly rate: 1 hour pairs with the rate; count up to a week's hours)
       normal pay against weeks        (1 week pairs with the weekly pay; count up to the weeks of leave)
       dollars against percent         (that pay is 100%; the loading is 17.5% of it; holiday pay is 117.5%) */
  const UN = (one, many) => ({ one, many:many || one + "s" });
  const WEEK = UN("week"), HOUR = UN("hour");
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const n$ = c => fmt$(c).slice(1);
  const NAMES = ["Ruben","Priya","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Marco","Lily"];
  const PER_WEEKS = { week:1, fortnight:2, year:52 };


  /* ---------------- questions ----------------
     q = { name, per:"hour"|"week"|"fortnight"|"year", pay (cents for that period), hrs (hours in a week, when per is "hour"),
           W (weeks of leave), R (% loading), find:"L" (the loading) | "H" (holiday pay) | "Y" (the year's income; a salary only) }
     prep() adds weekly, leave (normal pay for the leave), L, H and Y. */
  function prep(q){
    q.weekly = q.per === "hour" ? q.pay * q.hrs : q.pay / PER_WEEKS[q.per];
    q.leave = q.weekly * q.W; q.L = q.leave * q.R / 100; q.H = q.leave + q.L;
    if(q.find === "Y" && q.per !== "year") q.find = "L";
    q.Y = q.per === "year" ? q.pay + q.L : null;
    q.ans = q.find === "H" ? q.H : q.find === "Y" ? q.Y : q.L;
    return q;
  }
  function who(){
    let name, t = 0; do { name = pick(NAMES); } while(RECENT.includes(name) && ++t < 40);
    RECENT.unshift(name); RECENT.length = Math.min(RECENT.length, 8);
    return { name };
  }
  function makeQ(force){
    const f = S.set.friendly, sal = S.set.mode === "sal";
    let q;
    for(let tries = 0; tries < 400; tries++){
      const per = force || (sal ? "year" : S.set.pay === "mix" ? pick(["week", "week", "fortnight", "hour"]) : S.set.pay);
      let W = S.set.weeks === "mix" ? pick([1, 2, 2, 3, 4, 4, 5, 6]) : 4;
      if(per === "fortnight" && f && W % 2) W++;
      const R = S.set.rate === "mix" ? pick([17.5, 17.5, 15, 20, 22.5, 12.5]) : 17.5;
      const find = S.set.ask === "mix" ? pick(per === "year" ? ["L", "H", "Y"] : ["L", "H"]) : S.set.ask === "Y" && per !== "year" ? pick(["L", "H"]) : S.set.ask;
      q = { ...who(), per, W, R, find };
      /* friendly: every benchmark is in whole dollars. Otherwise whole cents, so no line of working is ever a cent out. */
      if(per === "hour"){
        q.hrs = f ? pick([38, 38, 40, 35]) : pick([38, 38, 40, 36, 35]);
        q.pay = f ? 100 * (q.hrs === 38 ? 5 * rnd(5, 9) : q.hrs === 40 ? rnd(24, 48) : 2 * rnd(12, 24)) : 40 * rnd(60, 125);
      } else {
        const weekly = 100 * (per === "year" ? (f ? 50 * rnd(18, 44) : 10 * rnd(90, 230)) : (f ? 40 * rnd(19, 60) : 2 * rnd(380, 1200)));
        q.pay = weekly * PER_WEEKS[per];
      }
      prep(q);
      if(!f || pctPlan(R, true).every(mv => whole$(mv.to * q.leave / 100))) break;
    }
    return q;
  }

  /* ---------------- counts and units ---------------- */
  const cnt = n => n >= 1000 ? (+(+n).toFixed(2)).toLocaleString("en-AU") : (fr(n) ?? String(+(+n).toFixed(2)));
  const U = (p, u) => `${cnt(p)} ${p > 1 + 1e-9 ? u.many : u.one}`;
  const rateS = c => cents(c) ? num(c) : dec(c / 100);                      /* a rate in dollars, for an equation */
  const niceX = n => { const t = Math.max(2, n * 1.15), k = Math.pow(10, Math.floor(Math.log10(t))); return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(m => +(m * k).toPrecision(4)).find(v => v >= t - 1e-9); };
  const snapOf = x => x <= 120 ? 1 : Math.pow(10, Math.floor(Math.log10(x / 30)));

  /* ---------------- strategies ----------------
     Every move starts from a pair already known and does the SAME thing to both amounts. */
  /* counting up from 1 lot to H lots: place value first (×10, ×100, ×1000 in one move), then the leading digit,
     then add what is left or come back from the next one up */
  function countPlan(H, use){
    const M = (from, to, kind, k, halfOf) => ({ from, to, kind, k, halfOf });
    const whole = Math.abs(H - Math.round(H)) < 1e-9, half = !whole && Math.abs(H * 2 - Math.round(H * 2)) < 1e-9;
    if(Math.abs(H - 1) < 1e-9) return [];
    if(Math.abs(H - .5) < 1e-9) return [M(1, .5, "div", 2)];
    if(!use || (!whole && !half)) return [M(1, H, "mul", H)];
    const n = Math.floor(H + 1e-9), out = [];
    if(n >= 2){
      if(n <= 7 && n !== 5) out.push(M(1, n, "mul", n));
      else if(n === 5) out.push(M(1, 10, "mul", 10), M(10, 5, "div", 2));
      else if(n === 8) out.push(M(1, 10, "mul", 10), M(10, 8, "sub", 2));
      else if(n === 9) out.push(M(1, 10, "mul", 10), M(10, 9, "sub", 1));
      else {
        const m = Math.pow(10, Math.floor(Math.log10(n) + 1e-9)), a = Math.floor(n / m + 1e-9), rest = n - a * m;
        const up = rest > m / 2 && m - rest <= .4 * m;                      /* nearer the next one up: go past it and come back */
        const lead = up ? a + 1 : a, base = lead * m;
        if(lead === 10) out.push(M(1, base, "mul", base));
        else { out.push(M(1, m, "mul", m)); if(lead > 1) out.push(M(m, base, "mul", lead)); }
        if(up) out.push(M(base, n, "sub", m - rest));
        else if(rest > 0) out.push(M(base, n, "add", rest, rest * 2 === m ? m : undefined));
      }
    }
    if(half) out.push(M(n, H, "add", .5, 1));
    return out;
  }
  /* the percentage: from 100% down to R%. Benchmarks build it from 10%, 5% and 1%; otherwise through 1%. */
  function pctPlan(R, bench){
    const M = (from, to, kind, k, d) => ({ from, to, kind, k, d });
    const through = () => R === 1 ? [M(100, 1, "div", 100)] : [M(100, 1, "div", 100), M(1, R, "mul", R)];
    if(!bench || Math.abs(R * 2 - Math.round(R * 2)) > 1e-9 || R > 60) return through();
    const out = [M(100, 10, "div", 10)], known = new Set([100, 10]);
    const need1 = () => { if(!known.has(1)){ out.push(M(10, 1, "div", 10)); known.add(1); } };
    const need5 = () => { if(!known.has(5)){ out.push(M(10, 5, "div", 2)); known.add(5); } };
    const tens = k => { if(k > 1){ out.push(M(10, 10 * k, "mul", k)); known.add(10 * k); } return 10 * k; };
    if(Math.abs(R % 5 - 2.5) < 1e-9){                                       /* 2.5, 7.5, 12.5: a half of 5% */
      const b = R - 2.5;                                                    /* 17.5% is 10% + 5% + 2.5%: each half of the one before */
      if(b > 20) return through();
      need5(); out.push(M(5, 2.5, "div", 2));
      if(b === 15) out.push(M(10, 15, "add", 5, 5));
      else if(b === 20) tens(2);
      if(b > 0) out.push(M(b, R, "add", 2.5, 2.5));
      return out;
    }
    const n = Math.floor(R + 1e-9), half = R - n > .25;
    if(n === 0){ need1(); out.push(M(1, .5, "div", 2)); return out; }
    const t = Math.floor(n / 10), d = n - 10 * t;
    let at = n;
    if(d === 0) tens(t);
    else if(t === 0 && d <= 4){ need1(); if(d > 1) out.push(M(1, d, "mul", d)); }
    else if(d === 5){ need5(); if(t > 0){ const b = tens(t); out.push(M(b, b + 5, "add", 5, 5)); } }
    else if(d <= 4){ const b = tens(t); need1(); out.push(M(b, n, "add", d, d)); }
    else if(d <= 7 && t === 0){ need5(); need1(); out.push(M(5, d, "add", d - 5, d - 5)); }
    else { const b = tens(t + 1); need1(); out.push(M(b, n, "sub", 10 - d, 10 - d)); }
    if(half){ need1(); out.push(M(at, at + .5, "add", .5, .5)); }
    return out;
  }

  /* ---------------- the steps (data) ----------------
     A question is one or two SCENES, each a proportional relationship with its own number lines and its own graph:
       "pct"  dollars against percent of a whole (100% pairs with the whole)
       "cnt"  dollars against a count (one lot pairs with its rate)
     When there is more than one, a hand-over step takes each answer across to the next scene, where it becomes the rate:
     S.hands[i] is the step where scene i + 1 takes over, S.carries[i] the value that flies across. */
  let ST = [], SC = [];
  const r$ = c => fmt$(Math.round(c));                                      /* an answer, to the nearest cent */
  const P$ = c => `<span class="cP">${fmt$(c)}</span>`, X = s => `<span class="cX">${s}</span>`, A$ = c => `<span class="cA">${r$(c)}</span>`, T$ = c => `<span class="cT">${fmt$(c)}</span>`;
  const Wd = s => `<span class="w">${s}</span>`;
  const AR = ` <span class="cQ">→</span> `;
  const MIN_CAM = 1.6, CAM_C = 118;
  const key = p => Math.round(p * 120);
  const SUBS = [1, 5, 10, 50, 100, 500, 1e3, 5e3, 1e4, 5e4, 1e5, 5e5, 1e6];
  function scene(n, o){
    const pct = o.type === "pct";
    const sc = Object.assign({ n, PT:new Map(), rate:0, third:null, thirdIdx:-1, i0:-1, i1:-1, gradIdx:-1, target:null, ansP:null, gx0:100, scale:1, tag:"" }, o);
    sc.col = pct ? "var(--pct)" : "var(--hrs)";
    sc.cls = pct ? "cR" : "cH";
    if(!sc.hl) sc.hl = p => pct ? pcS(p) : U(p, sc.unit);
    if(!sc.ll) sc.ll = p => pct || sc.unit.many.length <= 6 ? sc.hl(p) : cnt(p);      /* on the line itself a long unit is left to the line's name */
    sc.wl = w => U(w, sc.third.unit);
    sc.toP = w => w / sc.third.ratio;
    sc.minCam = pct ? 2.7 : MIN_CAM * sc.scale;
    if(!sc.names) sc.names = pct ? ["dollars", "percent"] : ["pay", sc.unit.many];
    return sc;
  }
  function pt(sc, p){
    let o = sc.PT.get(key(p));
    if(!o){ o = { p, v:p * sc.rate, w:null, sP:Infinity, sH:Infinity, sW:Infinity, ans:false, zero:p === 0, rate:false, anchor:false }; sc.PT.set(key(p), o); }
    return o;
  }
  const Mp = (sc, p) => `<span class="${sc.cls}">${nb(sc.hl(p))}</span>`;
  const ptList = sc => [...sc.PT.values()].sort((a, b) => a.p - b.p);
  const sceneAt = k => { let n = 0; for(const h of S.hands) if(k >= h) n++; return n; };
  const handNow = () => { const n = sceneAt(S.step); return n ? S.hands[n - 1] : -1; };       /* the latest hand-over at or before this step */
  const carryNow = () => { const n = sceneAt(S.step); return n ? S.carries[n - 1] : null; };
  const handOver = carry => { S.hands.push(ST.length); S.carries.push(carry || null); return ST.length; };      /* call it just before the next scene's first step */
  const closeScenes = () => SC.forEach((sc, i) => { sc.i1 = (S.hands[i] != null ? S.hands[i] : ST.length) - 1; });
  const cur = () => SC[sceneAt(S.step)];

  function pushMove(sc, mv, o){
    const idx = ST.length, p = pt(sc, mv.to);
    p.sP = Math.min(p.sP, idx);
    if(o.mid !== false) p.sH = Math.min(p.sH, idx);
    if(o.w != null && p.w == null){ p.w = o.w; p.sW = idx; }
    ST.push({ sc:sc.n, ph:"move", line:o.line || "pay", late:!!o.late, mv, t:o.t, btn:o.btn || o.bot, cam:o.cam, gx:o.gx || sc.gxZ || sc.gx0, m:o.m, tip:o.tip, top:o.top, bot:o.bot, wop:o.wop });
    return idx;
  }

  /* a percentage of the whole, from 100% */
  function pctMoves(sc, R, opt){
    const u = sc.rate, plan = pctPlan(R, S.set.bench);
    plan.forEach((mv, i) => {
      const last = i === plan.length - 1, out = last && opt.green !== false ? A$ : P$;
      const vf = mv.from * u, v = mv.to * u;
      let calc, tip, top, bot;
      if(mv.kind === "div"){
        calc = `${P$(vf)} ÷ ${X(mv.k)}`; top = bot = `÷${mv.k}`;
        tip = mv.k === 2 ? `${pcS(mv.to)} is half of ${pcS(mv.from)}, so halve both amounts.`
          : `${pcS(mv.to)} is one ${mv.k === 10 ? "tenth" : "hundredth"} of ${pcS(mv.from)}, so divide both amounts by ${mv.k}.`;
      } else if(mv.kind === "mul"){
        calc = `${P$(vf)} × ${X(dec(mv.k))}`; top = bot = `×${dec(mv.k)}`;
        tip = `${pcS(mv.to)} is ${dec(mv.k)} lots of ${pcS(mv.from)}, so multiply both amounts by ${dec(mv.k)}.`;
      } else {
        const dv = mv.d * u, add = mv.kind === "add", sg = add ? "+" : "−";
        calc = `${P$(vf)} ${sg} ${X(fmt$(dv))}`; top = sg + fmt$(dv); bot = sg + pcS(mv.d);
        const what = mv.d === .5 ? `0.5% is half of 1%: half of ${fmt$(u)} is ${fmt$(dv)}.`
          : mv.d === 1 ? `1% is ${fmt$(u)}.`
          : mv.d < 5 && Number.isInteger(mv.d) ? `${pcS(mv.d)} is ${mv.d} × ${fmt$(u)} = ${fmt$(dv)}.`
          : `${pcS(mv.d)} is ${fmt$(dv)}.`;
        tip = `${pcS(mv.to)} is ${pcS(mv.d)} ${add ? "more" : "less"} than ${pcS(mv.from)}. ${what} ${add ? "Add it on" : "Take it away"} above and below the line.`;
      }
      if(last && opt.tail) tip += opt.tail(v);
      const first = mv.from === 100;
      pushMove(sc, mv, { t:pcS(mv.to), tip, top, bot, late:first, cam:Math.max(opt.camMin || 0, first ? (mv.to === 10 ? 11.8 : 2.7) : Math.max(MIN_CAM, Math.max(mv.from, mv.to) * 1.18)),
        m:`${Mp(sc, mv.to)}${AR}${calc} = ${out(v)}${last && opt.green !== false ? nc(v) : ""}` });
    });
    return plan;
  }

  /* counting up in lots: c = { r1 (cents for one lot) }; a lot is sc.scale of the scene's units (1 shirt, 100 leaflets) */
  function countMoves(sc, plan, c, opt){
    const r1 = c.r1, k0 = sc.scale, val = new Map([[1, r1]]);
    const Uc = n => U(n * k0, sc.unit), short = n => sc.unit.many.length > 7 ? cnt(n * k0) : Uc(n);
    plan.forEach((mv, i) => {
      const vf = val.get(mv.from), last = i === plan.length - 1, out = last && opt.green !== false ? A$ : P$, kf = cnt(mv.k);
      let v, calc, tip, t, top, bot;
      if(mv.kind === "mul"){
        v = vf * mv.k; calc = `${P$(vf)} × ${X(kf)}`; t = Uc(mv.to); top = bot = `×${kf}`;
        tip = `${Uc(mv.to)} is ${kf} lots of ${Uc(mv.from)}, so multiply both amounts by ${kf}.`;
      } else if(mv.kind === "div"){
        v = vf / mv.k; calc = `${P$(vf)} ÷ ${X(mv.k)}`; t = Uc(mv.to); top = bot = `÷${mv.k}`;
        tip = `${Uc(mv.to)} is half of ${Uc(mv.from)}, so divide both amounts by ${mv.k}.`;
      } else {
        const add = mv.kind === "add", sg = add ? "+" : "−";
        const dv = mv.halfOf ? val.get(mv.halfOf) / 2 : mv.k * r1;
        v = vf + (add ? 1 : -1) * dv; calc = `${P$(vf)} ${sg} ${X(fmt$(dv))}`;
        t = add ? `${Uc(mv.k)} more` : `Back ${Uc(mv.k)}`;
        const what = mv.halfOf ? `${Uc(mv.k)} is half of ${Uc(mv.halfOf)}: half of ${fmt$(val.get(mv.halfOf))} is ${fmt$(dv)}.`
          : mv.k === 1 ? `${Uc(1)} is ${fmt$(r1)}.` : `${Uc(mv.k)} is ${cnt(mv.k)} × ${fmt$(r1)} = ${fmt$(dv)}.`;
        tip = `${Uc(mv.to)} is ${Uc(mv.k)} ${add ? "more" : "less"} than ${Uc(mv.from)}. ${what} ${add ? "Add it on" : "Take it away"} above and below the line.`;
        top = sg + fmt$(dv); bot = sg + short(mv.k);
      }
      val.set(mv.to, v);
      const from = mv.from * k0, to = mv.to * k0;
      if(last && opt.tail) tip += opt.tail(v);
      pushMove(sc, { from, to, kind:mv.kind }, { t, tip, top, bot, cam:Math.max(sc.minCam, Math.max(from, to) * 1.18),
        m:`${Mp(sc, to)}${AR}${calc} = ${out(v)}${last && opt.green !== false ? nc(v) : ""}` });
    });
    return plan;
  }

  /* a percentage scene: 100% pairs with the whole (cents); build R% of it.  o = { whole, R, t, tip, btn, hand, m, tail, green } */
  function pctScene(sc, o){
    sc.rate = o.whole / 100;
    sc.i0 = ST.length;
    const z = pt(sc, 0), h = pt(sc, 100); z.sP = z.sH = sc.i0; h.sP = h.sH = sc.i0; h.anchor = true;
    const plan = pctPlan(o.R, S.set.bench), far = Math.max(o.R * 1.5, ...plan.map(m => m.to * 1.06));
    sc.gxZ = sc.gxFixed || [10, 20, 25, 50, 100].find(v => v >= far) || 100;
    ST.push({ sc:sc.n, ph:o.hand ? "hand" : "one", t:o.t, btn:o.btn || "Start", cam:CAM_C, gx:sc.gxFixed || 100, m:o.m || `${Mp(sc, 100)}${AR}${P$(o.whole)}`, tip:o.tip });
    sc.gradIdx = ST.length;
    sc.target = { p:o.R, ts:"?", hs:pcS(o.R), from:sc.i0 };
    pctMoves(sc, o.R, { tail:o.tail, green:o.green, camMin:o.R >= 10 ? o.R * 1.18 : 0 });
    const a = pt(sc, o.R); a.ans = o.green !== false; sc.ansP = o.R;
    return a;
  }
  /* a counting scene: one lot pairs with r1 (cents); count up to N lots.  o = { r1, N, t, tip, btn, hand, m, tail, green } */
  function cntScene(sc, o){
    const k0 = sc.scale;
    sc.rate = o.r1 / k0;
    sc.i0 = ST.length;
    const z = pt(sc, 0), one = pt(sc, k0); z.sP = z.sH = sc.i0; one.sP = one.sH = sc.i0; one.rate = true;
    sc.gradIdx = sc.i0;
    ST.push({ sc:sc.n, ph:o.hand ? "hand" : "one", t:o.t, btn:o.btn || "Start", cam:sc.minCam, gx:sc.gx0, m:o.m || `${Mp(sc, k0)}${AR}${P$(o.r1)}`, tip:o.tip });
    if(o.N == null) return one;
    sc.target = { p:o.N * k0, ts:"?", hs:sc.ll(o.N * k0), from:sc.i0 };
    sc.plan = countMoves(sc, countPlan(o.N, S.set.strat), { r1:o.r1 }, { tail:o.tail, green:o.green });
    const a = pt(sc, o.N * k0); a.ans = o.green !== false; sc.ansP = o.N * k0;
    return a;
  }
  /* a result that stays in the record under the lines from step s on */
  const keep = (s, left, c, ans) => S.kept.push({ s, ans:!!ans, html:`${left}<span class="ar">→</span><span class="${ans ? "cA" : "cP"}">${ans ? r$(c) : fmt$(c)}</span>` });
  const lastStep = () => ST.length - 1;
  const lastCam = () => ST[ST.length - 1].cam, lastGx = () => ST[ST.length - 1].gx;

  /* ---------------- building the steps ---------------- */
  const pcC = R => `<span class="cR">${pcS(R)}</span>`, nC = n => `<span class="cH">${cnt(n)}</span>`;
  function buildSteps(){
    const q = S.q, W = q.W, wkL = q.weekly * q.R / 100, hourly = q.per === "hour", n0 = hourly ? 1 : 0;
    ST = [{ ph:"card", t:"The question", sc:0, cam:MIN_CAM }];
    SC = []; S.hands = []; S.carries = []; S.sumIdx = S.lineIdx = -1; S.kept = [];
    const normal = "Leave loading is paid on normal pay only, not on overtime.";
    const tail = v => ` So the normal pay for ${U(W, WEEK)} of leave is ${fmt$(v)}.`;

    /* an hourly rate: a normal week's pay comes first */
    if(hourly){
      const Hs = SC[0] = scene(0, { type:"cnt", unit:HOUR, tag:"1 · A normal week", gx0:niceX(q.hrs) });
      cntScene(Hs, { r1:q.pay, N:q.hrs, green:false, t:"One hour",
        tip:`${normal} ${q.name} is paid ${fmt$(q.pay)} an hour, so 1 hour pairs with ${fmt$(q.pay)}. Hours and pay stay in proportion.`,
        tail:v => ` So a normal week pays ${fmt$(v)}.` });
      Hs.g = gCnt(Hs, { title:"Pay against hours", eq:() => `<i>P</i> = ${rateS(q.pay)}<i>h</i><span class="g">gradient ${fmt$(q.pay)} per hour</span>` });
    }
    const A = SC[n0] = scene(n0, { type:"cnt", unit:WEEK, scale:q.per === "fortnight" ? 2 : 1, tag:`${n0 + 1} · Normal pay for the leave`, gx0:niceX(Math.max(W, 3)) });
    const B = SC[n0 + 1] = scene(n0 + 1, { type:"pct", tag:`${n0 + 2} · A percentage of that pay` });

    /* normal pay for the weeks of leave */
    if(hourly){
      const h1 = handOver({ pa:q.hrs, pb:1, v:q.weekly, cap:"every week" });
      cntScene(A, { hand:true, r1:q.weekly, N:W, green:false, btn:"1 week", t:"That is one week",
        tip:`${U(q.hrs, HOUR)} is one week's work, so 1 week pairs with ${fmt$(q.weekly)}. A new proportional relationship: pay against weeks.` + (W === 1 ? tail(q.weekly) : ""),
        tail });
      keep(h1, Mp(SC[0], q.hrs), q.weekly);
    } else if(q.per === "year"){
      A.rate = q.weekly; A.i0 = ST.length; A.gx0 = 60; A.gxZ = niceX(Math.max(W, 3));
      const z = pt(A, 0), yr = pt(A, 52); z.sP = z.sH = A.i0; yr.sP = yr.sH = A.i0; yr.anchor = true;
      ST.push({ sc:A.n, ph:"one", t:"A year is 52 weeks", btn:"Start", cam:61, gx:60, m:`${Mp(A, 52)}${AR}${P$(q.pay)}`,
        tip:`${normal} The salary is the normal pay for a whole year, so 52 weeks pair with ${fmt$(q.pay)}.` });
      A.target = { p:W, ts:"?", hs:A.ll(W), from:A.i0 };
      A.gradIdx = pushMove(A, { from:52, to:1, kind:"div", k:52 }, { late:true, t:"One week", top:"÷52", bot:"÷52", cam:Math.max(2.7, W * 1.18),
        m:`${Mp(A, 1)}${AR}${P$(q.pay)} ÷ ${X(52)} = ${P$(q.weekly)}`,
        tip:`1 week is one of the 52 weeks in a year, so divide both amounts by 52: ${fmt$(q.weekly)} a week.` + (W === 1 ? tail(q.weekly) : "") });
      pt(A, 1).rate = true;
      if(W > 1) countMoves(A, countPlan(W, S.set.strat), { r1:q.weekly }, { green:false, tail });
    } else {
      const fn2 = q.per === "fortnight";
      cntScene(A, { r1:q.pay, N:W / A.scale, green:false, t:fn2 ? "One fortnight" : "One week",
        tip:`${normal} ${q.name}'s normal pay is ${fmt$(q.pay)} a ${q.per}, so ${fn2 ? "2 weeks pair" : "1 week pairs"} with ${fmt$(q.pay)}. Weeks and pay stay in proportion.` + (W === A.scale ? tail(q.pay) : ""),
        tail });
    }

    /* that pay is 100%; the loading is R% of it */
    const h2 = handOver({ pa:W, pb:100, v:q.leave, cap:"the whole: 100%" });
    pctScene(B, { hand:true, whole:q.leave, R:q.R, green:q.find === "L", btn:"100%", t:"That pay is 100%",
      tip:`The loading is a percentage of that pay, so ${fmt$(q.leave)} is the whole amount: 100% pairs with it. A new proportional relationship, dollars against percent.`,
      tail:v => ` So the leave loading is ${fmt$(v)}.` });
    keep(h2, Mp(A, W), q.leave);
    if(q.find === "H"){
      const tot = 100 + q.R;
      S.sumIdx = pushMove(B, { from:100, to:tot, kind:"add" }, { t:"The loading goes on top", btn:"Holiday pay", top:`+${fmt$(q.L)}`, bot:`+${pcS(q.R)}`, cam:tot * 1.17, gx:150,
        m:`${Mp(B, tot)}${AR}${P$(q.leave)} + ${P$(q.L)} = ${A$(q.H)}${nc(q.H)}`,
        tip:`Holiday pay is the normal pay with the loading on top: ${pcS(q.R)} past 100% is ${pcS(tot)}. Add ${fmt$(q.L)} above and below the line: ${fmt$(q.H)}.` });
      pt(B, tot).ans = true; B.ansP = tot;
    } else if(q.find === "Y"){
      S.sumIdx = ST.length;
      ST.push({ sc:B.n, ph:"sum", t:"Add it to the salary", btn:"The year", cam:lastCam(), gx:lastGx(), m:`${P$(q.pay)} + ${P$(q.L)} = ${A$(q.Y)}${nc(q.Y)}`,
        tip:`The loading is paid once, on top of the salary: the ${U(W, WEEK)} of leave are already part of the 52. So the income for the year is ${fmt$(q.pay)} + ${fmt$(q.L)}.` });
      keep(S.sumIdx, `<span class="cT">the year</span>`, q.Y, true);
    }
    if(S.set.oneLine){
      S.lineIdx = ST.length;
      const m = dec(1 + q.R / 100), steep = `On the graph each week of leave pays ${fmt$(q.weekly + wkL)}, not ${fmt$(q.weekly)}: ${m} times as steep.`;
      const prod = `${pcC(q.R)} × ${nC(W)} × ${hourly ? nC(q.hrs) + " × " + P$(q.pay) : P$(q.weekly)}`;
      ST.push({ sc:B.n, ph:"check", gsc:A.n, t:"In one line", btn:"One line", cam:lastCam(), gx:lastGx(),
        m:q.find === "H" ? `${pcC(100 + q.R)} × ${P$(q.leave)} = <span class="cR">${m}</span> × ${n$(q.leave)} = ${A$(q.H)}${nc(q.H)}`
          : q.find === "Y" ? `${P$(q.pay)} + ${prod} = ${A$(q.Y)}${nc(q.Y)}` : `${prod} = ${A$(q.L)}${nc(q.L)}`,
        tip:q.find === "H" ? `Normal pay and its loading together are ${pcS(100 + q.R)}: one multiplication, × ${m}. ${steep}`
          : q.find === "Y" ? `Over the whole year the loading adds about ${+(q.L / q.pay * 100).toFixed(2)}% to the salary: ${pcS(q.R)} of ${cnt(W)} weeks out of 52. ${steep}`
          : `The other order agrees: ${pcS(q.R)} of a week's pay is ${fmt$(wkL)}, and ${cnt(W)} × ${fmt$(wkL)} = ${fmt$(q.L)}. ${steep}` });
    }
    closeScenes();
    S.ans = q.ans;

    const lineA = () => S.lineIdx < 0 ? 0 : ease(stepA(S.lineIdx, .55, 1));
    A.g = gCnt(A, { x:"weeks of leave", title:"Pay against weeks of leave", lab:"normal pay", labX:.42,
      eq:() => S.lineIdx >= 0 && S.step >= S.lineIdx && S.pr > .5
        ? `<i>H</i> = ${rateS(q.weekly + wkL)}<i>w</i><span class="g" style="color:var(--tot)">with the loading: × ${dec(1 + q.R / 100)}</span>`
        : `<i>P</i> = ${rateS(q.weekly)}<i>w</i><span class="g">gradient ${fmt$(q.weekly)} per week</span>`,
      curves:() => S.lineIdx < 0 ? [] : [{ f:x => x * (q.weekly + wkL), col:"var(--tot)", a:lineA(), lab:"with the loading", labX:.5, tag:(h, v) => `with loading ${r$(v)}` }],
      extra:k => sumMark(k, W, q.leave, q.H, "+" + fmt$(q.L), r$(q.H), S.lineIdx < 0 ? 0 : labA(S.lineIdx), "var(--tot)", null, 2) });
    B.g = gPct(B, { x:"percent of the normal pay", title:"Dollars against percent of the normal pay" });
  }

  /* ---------------- the question in words ---------------- */
  function qTokens(){
    const q = S.q, n = q.name, w = s => s.split(" ").filter(Boolean), pill = (cls, s) => `<span class="qPill ${cls}">${s}</span>`;
    const head = q.per === "year" ? [...w(`${n} earns a salary of`), pill("pay", fmt$(q.pay)), ...w("a year")]
      : q.per === "hour" ? [...w(`${n} earns`), pill("pay", fmt$(q.pay)), ...w("an hour for a"), pill("hrs", `${cnt(q.hrs)}-hour`), "week"]
      : [...w(`${n} earns`), pill("pay", fmt$(q.pay)), ...w(`a ${q.per}`)];
    return [...head, ...w("and takes"), pill("cnt", U(q.W, WEEK)), ...w("of annual leave. Leave loading is"), pill("pct", pcS(q.R)), ...w("of the normal pay for the leave."),
      ...(q.find === "H" ? [...w(`What is ${n}'s`), pill("ask", "total holiday pay") + "?"]
        : q.find === "Y" ? [...w(`What is ${n}'s`), pill("ask", "income for the year") + ",", ...w("with the"), "loading?"]
        : [...w("How much"), pill("ask", "leave loading"), ...w(`is ${n}`), "paid?"])];
  }
  const cardHead = () => ({ small:"Annual leave", tag:S.q.find === "H" ? "Holiday pay" : S.q.find === "Y" ? "The year's income" : "Leave loading" });

  function stepA(i, a, b){
    if(i == null || i < 0 || !isFinite(i)) return 0;
    if(S.step > i) return 1;
    if(S.step < i) return 0;
    return seg(S.pr, a == null ? 0 : a, b == null ? 1 : b);
  }
  const labA = i => !isFinite(i) ? 0 : ease(stepA(i, i === 1 ? .72 : .66, 1));
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;

  /* ---------------- camera: each scene shows its middle line from 0 to cam ----------------
     Most steps zoom first and then move. A "late" step (÷10 or ÷100 from the whole) draws its move across the
     whole line first, then zooms in to where it landed. */
  const camWin = st => st && st.late ? [.5, .95] : [0, .42];
  function sceneLog(sc, prop, dflt){
    const g = s => Math.log(s[prop] || dflt), k = S.step;
    if(k <= sc.i0) return g(ST[sc.i0]);
    if(k > sc.i1) return g(ST[sc.i1]);
    const w = camWin(ST[k]);
    return lerp(g(ST[k - 1]), g(ST[k]), ease(seg(S.pr, w[0], w[1])));
  }
  const sceneCam = sc => Math.exp(sceneLog(sc, "cam", MIN_CAM));
  const probeCamTarget = () => Math.max(sceneCam(cur()), S.probe.h * 1.15);
  const curCam = sc => S.probe.act && S.probe.lc != null && sc === cur() ? Math.exp(S.probe.lc) : sceneCam(sc);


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
     Dollars on top; under them the line the relationship is about (percent, or time). A third line (months under
     years, or years under months) slides in when the time is not in the rate's own period.
     A point is one x across every line. Everything is a pure function of (step, progress, probe), so Back plays
     every motion in reverse. Each scene has its own camera, from 0 to cam, zooming in log space between steps. */
  let DL = null, GEO = [];
  const PILLS = [];
  function geom(sc, W, H, fs){
    const m3 = !!sc.third, wP = m3 ? ease(stepA(sc.thirdIdx, .05, .5)) : 0;
    const yP = H / 2, yH = yP, yW = yP;      /* one line (28 Dec 2026) */
    const X0 = fs * 4.4, X1 = W - fs * 4.4, span = X1 - X0, cam = curCam(sc);
    return { W, H, fs, yP, yH, yW, X0, X1, span, cam, wP, m3, xOf:p => X0 + p / cam * span, arcY:lerp(1.9, 2.2, wP), rowY:{ t:yP - fs * lerp(1.08, 1.4, wP), h:yP + fs * lerp(1.14, .03, wP), w:yP + fs * 1.44 } };
  }
  function renderBoard(){
    const svg = $("board"), wrap = $("boardWrap");
    const W = Math.max(280, wrap.clientWidth), H = Math.max(160, wrap.clientHeight);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    const any3 = SC.some(s => s.third), fs = clamp(Math.min(H / (any3 ? 11.8 : 11.2), W / 23), 11, 30);
    const k = S.step, h = handNow(), n = sceneAt(k);
    GEO = SC.map(sc => geom(sc, W, H, fs));
    DL = GEO[cur().n];
    el("rect", { x:0, y:0, width:W, height:H }, el("clipPath", { id:"bclip" }, el("defs", {}, svg)));
    const aP = n > 0 && k === h ? 1 - ease(seg(S.pr, 0, .38)) : 0;      /* the scene before, fading out through a hand-over */
    const said = []; PILLS.length = 0;
    if(aP > .005) renderScene(svg, SC[n - 1], GEO[n - 1], aP, said);
    renderScene(svg, SC[n], GEO[n], 1, said);
    /* a hand-over: the answer leaves one scene's lines and lands on the next, where it is the rate */
    if(k === h && S.pr < 1 && carryNow()){
      const c = carryNow(), A = GEO[n - 1], B = GEO[n], e = ease(seg(S.pr, .15, .7)), fo = 1 - ease(seg(S.pr, .82, 1));
      const x = lerp(A.xOf(c.pa), B.xOf(c.pb), e), yP = lerp(A.yP, B.yP, e), yH = lerp(A.yH, B.yH, e);
      const g = el("g", { opacity:fo.toFixed(3) }, svg), lift = Math.sin(Math.PI * e) * fs * .5;
      el("line", { x1:x, y1:yP, x2:x, y2:yH, stroke:"var(--ans)", "stroke-width":1.3, "stroke-dasharray":"3 5", opacity:.7 }, g);
      [yP, yH].forEach(y => el("line", { x1:x, y1:y - fs * .42, x2:x, y2:y + fs * .42, stroke:"var(--ans)", "stroke-width":Math.max(2.2, fs * .1), "stroke-linecap":"round" }, g));
      txt(g, x, lerp(A.rowY.t, B.rowY.t, e) - lift, fmt$(c.v), fs * (.95 + .12 * Math.sin(Math.PI * e)), "var(--ans)", "middle", 700);
      if(c.cap){ const co = Math.sin(Math.PI * seg(S.pr, .12, .8)); if(co > .01) pill(g, x, lerp(A.rowY.t, B.rowY.t, e) - lift - fs * 1.35, c.cap, fs * .6, "var(--ans)", "#fff", co, UI); }
      const mo = 1 - ease(seg(S.pr, .1, .45));
      if(mo > .01) txt(g, x, lerp(A.rowY.h, B.rowY.h, e), SC[n - 1].hl(c.pa), fs * .9, "var(--ans)", "middle", 700).setAttribute("opacity", mo.toFixed(3));
    }
    svg.setAttribute("aria-label", said.length ? MASK(`Number line: ${said.join("; ")}.`) : "The number line appears with the first step.");
    /* the scene's name steps aside while a move's label is up in its corner */
    const tag = $("sceneTag"); let hide = 0;
    if(!tag.hidden){
      const r = tag.offsetLeft + tag.offsetWidth + 6, b = tag.offsetTop + tag.offsetHeight + 4;
      PILLS.forEach(p => { if(p.x - p.w / 2 < r && p.y - p.h / 2 < b) hide = Math.max(hide, p.o); });
    }
    tag.style.opacity = (1 - hide).toFixed(3);
  }

  function renderScene(svg, sc, D, alpha, said){
    const { W, H, fs, yP, yH, yW, X0, X1, span, cam, wP, m3, xOf, rowY, arcY } = D;
    const isCur = sc === cur();
    const lineP = S.step < sc.i0 ? 0 : sc.n ? ease(stepA(sc.i0, .22, .6)) : ease(stepA(sc.i0, .42, .78));      /* the second lines draw in under the hand-over */
    if(lineP <= 0) return;
    const root = el("g", { opacity:alpha.toFixed(3) }, svg);
    const lx = X0 + (X1 + fs * .5 - X0) * lineP;
    const gL = el("g", {}, root);
    const names = sc.names;
    const LINES = [[rowY.t, names[0], "var(--pay)", lineP], [rowY.h, names[1], sc.col, lineP]];
    if(m3) LINES.push([rowY.w, names[2], "var(--wk)", wP]);
    el("line", { x1:X0, y1:yP, x2:lx, y2:yP, stroke:"var(--line)", "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:lineP.toFixed(3) }, gL);
    LINES.forEach(([y, name, col, o]) => {
      if(o <= .005) return;
      
      const t = txt(gL, X0 - fs * .6, y, name, fs * .46, col, "end", 900, UI);
      t.setAttribute("opacity", o.toFixed(3)); t.style.letterSpacing = ".06em"; t.style.textTransform = "uppercase";
    });
    /* faint shared subdivisions: the same marks on the top two lines, because they are in proportion */
    const gM = el("g", {}, root);
    const sub = (x, d, o, col) => el("line", { x1:x, y1:yP - (d > 0 ? 0 : fs * .26), x2:x, y2:yP + (d < 0 ? 0 : fs * .26), stroke:col || "var(--line-soft)", "stroke-width":1.3, opacity:o.toFixed(3) }, gM);
    SUBS.forEach(s => {
      const px = s / cam * span, o = clamp((px - 9) / 18, 0, 1) * .5 * lineP;
      if(o > .01) for(let p = s; p <= cam + 1e-9; p += s){
        const x = xOf(p); if(x > lx) break;
        sub(x, m3 ? -1 : 0, o * 1.3);
      }
    });
    if(m3) sc.third.ticks.forEach(s => {
      const pw = sc.toP(s) / cam * span, ow = clamp((pw - 9) / 18, 0, 1) * .5 * wP * lineP;
      if(ow > .01) for(let w = s; sc.toP(w) <= cam + 1e-9; w += s){
        const x = xOf(sc.toP(w)); if(x > lx) break;
        sub(x, 1, ow);
      }
    });
    const labels = [], gP = el("g", {}, root);
    const edge = x => clamp((X1 + fs * 1.1 - x) / (fs * 1.1), 0, 1);
    const tick = (x, d, col, o) => el("line", { x1:x, y1:yP, x2:x, y2:yP + d * fs * lerp(.58, .8, wP), stroke:col, "stroke-width":Math.max(2.8, fs * .13), "stroke-linecap":"round", opacity:o.toFixed(3) }, gP);
    const link = (x, y1, y2, o, col) => el("line", { x1:x, y1, x2:x, y2, stroke:col || "var(--line-soft)", "stroke-width":1.3, "stroke-dasharray":"3 5", opacity:o.toFixed(3) }, gP);
    const tagged = {}, edgeTag = (d, s, col, o) => {
      if(o <= .01 || tagged[d]) return; tagged[d] = o > .5;
      const y = yP + d * fs * lerp(.38, .62, wP), x = X1 + fs * .85, str = s + " ▸", size = Math.min(fs * .56, (W - 3 - x) / tw(str, 1, UI, 900));      /* always inside the board */
      txt(gP, x, y, str, size, col, "start", 900, UI).setAttribute("opacity", o.toFixed(3));
    };

    /* what we're after */
    const T = sc.target, AP = T ? sc.PT.get(key(T.p)) : null;
    const tA = T ? ease(stepA(T.from, .45, .9)) * lineP : 0;
    if(tA > .01){
      const x = xOf(T.p), inside = clamp((X1 - x) / fs + 1, 0, 1);
      const oT = tA * (1 - labA(AP.sP)), oH = tA * (1 - labA(AP.sH)), oW = T.ws ? tA * wP * (1 - labA(AP.sW)) : 0;
      const soft = "var(--line-soft)", hCol = T.hs === "?" ? soft : sc.col, tCol = T.tsCol || soft;
      if(inside > .01){
        const k = inside * edge(x);
        link(x, yP, T.ws ? yW : yH, Math.max(oT, oH, oW) * k * .8);
        if(oH > .01) tick(x, m3 ? 0 : 1, soft, oH * k);
        if(oT > .01 && T.tsCol) tick(x, -1, soft, oT * k);
        if(oW > .01) tick(x, 1, "var(--wk)", oW * k);
        labels.push({ row:"t", x, s:T.ts, size:fs * .95, col:tCol, o:oT * k, pri:80 });
        labels.push({ row:"h", x, s:T.hs, size:fs * .9, col:hCol, o:oH * k, pri:80 });
        if(T.ws) labels.push({ row:"w", x, s:T.ws, size:fs * .9, col:"var(--wk)", o:oW * k, pri:80 });
      }
      if(inside < .99){
        const k = 1 - inside;
        edgeTag(-1, T.ts, tCol, oT * k); edgeTag(m3 ? 0 : 1, T.hs, hCol, oH * k);
        if(T.ws) edgeTag(1, T.ws, "var(--wk)", oW * k);
      }
    }

    /* the points we know: each line's label arrives with the step that found it.
       A graph whose x-axis is the WHOLE amount (sales) re-scales the dollars on this line while its marker is on. */
    const Pq = S.probe, RS = isCur && sc.g.rescale && graphScene()[0] === sc && Pq.w > .01 && (Pq.on || Pq.last != null)
      ? { on:Pq.w > .5, k:Math.abs(2 * Pq.w - 1), rate:sc.g.rescale(Pq.on ? Pq.h : Pq.last) } : null;
    const rsS = o => RS && RS.on ? r$(o.p * RS.rate) : fmt$(o.v), rsK = o => RS && !o.zero ? RS.k : 1;
    if(RS && RS.on && RS.k > .01){ const s = "if the sales were " + r$(RS.rate * 100), sz = fs * .62; pill(root, X1 + fs * 1.6 - (tw(s, sz, UI) + sz * .9) / 2, fs * .85, s, sz, "var(--probe)", "var(--probe)", RS.k, UI, "#fff"); }
    ptList(sc).forEach(o => {
      const x = xOf(o.p);
      const lP = labA(o.sP), lH = labA(o.sH), lW = m3 && o.w != null ? labA(o.sW) * wP : 0;
      if(lP > .5 && !o.zero) said.push(`${isFinite(o.sH) ? sc.hl(o.p) : o.w != null ? sc.wl(o.w) : ""} is ${fmt$(o.v)}`);
      if(x > X1 + fs * 1.2){
        /* the whole amount, once we have zoomed in: still there, off to the right */
        if(o.anchor){
          const k = clamp((x - X1) / fs - .6, 0, 1) * lineP;
          edgeTag(-1, rsS(o), RS && RS.on ? "var(--probe)" : "var(--pay)", lP * k * rsK(o)); edgeTag(m3 ? 0 : 1, sc.ll(o.p), sc.col, lH * k);
        }
        return;
      }
      const e = edge(x) * lineP, aP = lP * e, aH = lH * e, aW = lW * e;
      if(aP + aH + aW <= .01) return;
      const isAns = o.ans && lP > .5;
      const ink = isAns ? "var(--ans)" : "var(--ink)";
      if(aP > .01) link(x, yP, yH, Math.min(aP, Math.max(aH, aW)) * .7);
      if(aW > .01) link(x, yH, yW, Math.min(Math.max(aH, aP), aW) * .7);
      if(aP > .01) tick(x, -1, ink, aP);
      if(aH > .01) tick(x, m3 ? 0 : 1, ink, aH);
      else if(aP > .01 && aW > .01) tick(x, m3 ? 0 : 1, "var(--line-soft)", Math.min(aP, aW) * .6);
      if(aW > .01) tick(x, 1, isAns ? "var(--ans)" : "var(--wk)", aW);
      const recent = Math.max(o.sP === S.step ? 1 : 0, o.sH === S.step ? 1 : 0, o.sW === S.step ? 1 : 0);
      const pri = o.zero ? 10 : isAns ? 95 : recent ? 90 : o.ans ? 85 : o.rate || o.anchor ? 70 : 40 + Math.min(o.sP, o.sH, 50) / 2;      /* an answer, once found, is never hidden */
      const c = dflt => isAns ? "var(--ans)" : dflt;
      if(aP > .01) labels.push({ row:"t", x, s:o.zero ? "$0" : rsS(o), size:fs * (o.zero ? .75 : .95), col:RS && RS.on && !o.zero ? "var(--probe)" : c("var(--pay)"), o:aP * rsK(o), pri, dy:-(1 - lP) * fs * .45 });
      if(aH > .01) labels.push({ row:"h", x, s:o.zero ? "0" : sc.ll(o.p), size:fs * (o.zero ? .75 : .9), col:c(sc.col), o:aH, pri, dy:(1 - lH) * fs * .45 });
      if(aW > .01) labels.push({ row:"w", x, s:o.zero ? "0" : sc.wl(o.w), size:fs * (o.zero ? .75 : .9), col:c("var(--wk)"), o:aW, pri, dy:(1 - labA(o.sW)) * fs * .45 });
    });

    /* the probe from the graph */
    const Pp = S.probe;
    if(isCur && !sc.g.rescale && !sc.g.noLine && graphScene()[0] === sc && Pp.w > .01 && (Pp.on || Pp.last != null)){
      const p = Pp.on ? Pp.h : Pp.last, v = p * sc.rate, x = xOf(p), o = ease(Pp.w) * lineP * edge(x);
      if(o > .01){
        el("line", { x1:x, y1:yP, x2:x, y2:lerp(yH, yW, wP), stroke:"var(--probe)", "stroke-width":2, "stroke-dasharray":"6 5", opacity:o.toFixed(3) }, gP);
        tick(x, -1, "var(--probe)", o); tick(x, m3 ? 0 : 1, "var(--probe)", o); if(m3) tick(x, 1, "var(--probe)", o * wP);
        labels.push({ row:"t", x, s:PH("t", r$(v)), size:fs * .9, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        labels.push({ row:"h", x, s:PH("h", sc.ll(p)), size:fs * .86, col:"var(--probe)", o, pri:100, pill:"var(--probe)", tcol:"#fff" });
        if(m3) labels.push({ row:"w", x, s:PH("w", sc.wl(p * sc.third.ratio)), size:fs * .86, col:"var(--probe)", o:o * wP, pri:100, pill:"var(--probe)", tcol:"#fff" });
      }
    }

    /* arcs: this step's move, and the last step's fading as this one arrives */
    const gA = el("g", { "clip-path":"url(#bclip)" }, root), Xe = X1 + fs * 1.5;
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
        if(t && lo * k > .01){
          pill(gA, t.apex[0], t.apex[1] + dir * fs * .62, lab, fs * .78, "var(--mv)", "var(--mvT)", lo * k);
          if(dir < 0) PILLS.push({ x:t.apex[0], y:t.apex[1] - fs * .62, w:tw(lab, fs * .78) + fs * .7, h:fs * 1.13, o:lo * k * alpha });
        }
      };
      if(st.line === "pm"){ outer(yP, -1, st.top, 1); outer(yW, 1, st.wop, wP); }
      else { outer(yP, -1, st.top, 1); outer(yH, 1, st.bot, 1); }
    };
    const curSt = ST[S.step];
    if(curSt && curSt.mv && curSt.sc === sc.n) drawMove(curSt, curSt.late ? ease(stepA(S.step, .04, .46)) : ease(stepA(S.step, .3, .78)), lineP);
    const prevSt = ST[S.step - 1];
    if(prevSt && prevSt.mv && prevSt.sc === sc.n && S.pr < 1){ const fo = 1 - ease(seg(S.pr, 0, .3)); if(fo > .01) drawMove(prevSt, 1, fo * lineP); }

    /* labels last, by priority: a label that would sit on a more important one fades out of its way */
    const gT = el("g", {}, root), placed = { t:[], h:[], w:[] };
    labels.sort((a, b) => b.pri - a.pri);
    const boxOf = z => { const w = tw(z.s, z.size) + (z.pill ? z.size * .9 : 0), x = Math.max(z.x, Math.min(z.x + fs * 2, X0 - fs * .42 + w / 2)); return { w, x }; };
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
  }

  /* ---------------- the record under the lines ---------------- */
  function renderChain(){
    const box = $("chain"), items = [], sc = cur(), fade = S.step === handNow() ? ease(seg(S.pr, .5, .9)) : 1;
    ptList(sc).forEach(o => {
      if(o.zero || !isFinite(o.sP)) return;
      const a = labA(o.sP) * (sc.n >= 1 ? fade : 1); if(a <= .01) return;
      const left = !isFinite(o.sH) && o.w != null ? `<span class="cW">${nb(sc.wl(o.w))}</span>`
        : sc.third && o.w != null && isFinite(o.sW) && sc.third.ratio > 1 && o.w !== sc.third.ratio ? `<span class="cW">${nb(sc.wl(o.w))}</span>`
        : `<span class="${sc.cls}">${nb(sc.hl(o.p))}</span>`;
      items.push({ s:o.sP, a, ans:o.ans, html:`${left}<span class="ar">→</span><span class="${o.ans ? "cA" : "cP"}">${fmt$(o.v)}</span>` });
    });
    S.kept.forEach(kp => { const a = labA(kp.s); if(a > .01) items.push({ s:kp.s - .5, a, ans:kp.ans, html:kp.html }); });      /* results carried forward, and totals */
    items.sort((a, b) => a.s - b.s);
    const sig = items.map(i => i.html + i.a.toFixed(3)).join("|") + (MQ && MQ.settled ? "#" : "");
    if(box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = items.map(i => `<span class="chip${i.ans ? " ans" : ""}" style="opacity:${i.a.toFixed(3)}">${MASK(i.html)}</span>`).join("");
    while(box.children.length > 1 && box.scrollWidth > box.clientWidth + 1) box.removeChild(box.firstChild);   /* keep the newest */
  }

  /* ---------------- the step text keeps ONE height for the whole question ---------------- */
  let hintKey = "";
  function fitHint(hint){
    const key = ST.map(s => s.t + (s.tip || "")).join("|") + "@" + hint.clientWidth + "/" + getComputedStyle(hint).fontSize;
    if(key === hintKey) return;
    hintKey = key;
    const keep = hint.innerHTML; hint.style.minHeight = "";
    let mx = 0;
    ST.forEach((s, i) => { if(!i) return; hint.innerHTML = `<span><b>${i}. ${s.t}</b>${s.tip || ""}</span>`; mx = Math.max(mx, hint.scrollHeight); });
    hint.innerHTML = keep;
    hint.style.minHeight = (mx + 1) + "px";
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
    /* which relationship is on the board */
    const tag = $("sceneTag"), sc = cur(), on = k > 0;
    tag.hidden = !on;
    if(on){
      const sh = k === handNow() && S.pr < .5 ? SC[sc.n - 1] : sc, name = sh.tag || "";
      if(tag.textContent !== name){ tag.textContent = name; tag.className = "sceneTag " + (sh.type === "pct" ? "pct" : "time"); }
      tag.hidden = !name;
    }
  }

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
    m:`${Mp(sc, 1)}${AR}${P$(v)} ÷ ${X(dec(R))} = ${P$(u)}`, tip:`${pcS(R)} shrinks to 1%, so divide above and below by ${dec(R)}: 1% is ${fmt$(u)}.` });
  pushMove(sc, { from:1, to:100, kind:"mul", k:100 }, { t:"100%", top:"×100", bot:"×100", cam:CAM_C,
    m:`${Mp(sc, 100)}${AR}${P$(u)} × ${X(100)} = ${o.green ? A$(u * 100) : P$(u * 100)}`, tip:`The whole is 100 lots of 1%. Multiply above and below by 100: ${o.what} is ${fmt$(u * 100)}.` });
  pt(sc, 100).ans = !!o.green; sc.ansP = 100;
}
/* a count shared back to one: N lots pair with v, ÷N to 1 lot */
function shareBack(sc, N, v, o){
  const cam = Math.max(sc.minCam, N * 1.18);
  startAt(sc, N, v, { hand:o.hand, btn:o.btn, cam, t:o.t, tip:o.tip, anchor:true });
  sc.target = { p:1, ts:"?", hs:sc.hl(1), from:sc.i0 };
  const one = v / N, late = N > 12;
  pushMove(sc, { from:N, to:1, kind:"div", k:N }, { t:`One ${sc.unit.one}`, top:`÷${cnt(N)}`, bot:`÷${cnt(N)}`, late, cam:late ? Math.max(sc.minCam, 2.7) : cam,
    m:`${Mp(sc, 1)}${AR}${P$(v)} ÷ ${X(cnt(N))} = ${o.green ? A$(one) : P$(one)}${o.green ? nc(one) : ""}`, tip:`${U(N, sc.unit)} shrink to 1 ${sc.unit.one}, so divide above and below by ${cnt(N)}: ${o.what} is ${fmt$(one)}.` });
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
        m:`${Mp(B, 1)}${AR}${P$(q.leave)} ÷ ${X(W)} = ${P$(q.weekly)}`, tip:`Divide above and below by ${W}: a week's pay is ${fmt$(q.weekly)}.` });
      pushMove(B, { from:1, to:52, kind:"mul", k:52 }, { t:"A year", top:"×52", bot:"×52", cam:61,
        m:`${Mp(B, 52)}${AR}${P$(q.weekly)} × ${X(52)} = ${A$(q.pay)}`, tip:`A year is 52 weeks. Multiply above and below by 52: the salary is ${fmt$(q.pay)}.` });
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
   THE CALCULATOR — the site's MMT-100AU, docked (tools/quiz-frame/calc/):
   a switch in the top bar, and "Put in answer"
   ===================================================================== */
const CALC_KEY = "mmt.leaveLoadingQuiz.calc";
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
  put:(b, t) => { const it = curItem(); if(!it) return false; b.value = t; it.steps[0].vals[+b.dataset.i] = t; }
});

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
