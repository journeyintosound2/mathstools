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

  /* ================= Commission, Piecework and Royalties =================
     Three ways of being paid for what is sold or made, not for time. Each is a rate × a quantity:
       commission  a percentage of sales          (dollars against percent of the sales; the graph is commission against sales)
       piecework   a rate for each item           (pay against items)
       royalties   a percentage of every sale     (a percentage of the price, then that amount for every copy sold) */
  const UN = (one, many) => ({ one, many:many || one + "s" });
  const HOUR = UN("hour");
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const n$ = c => fmt$(c).slice(1);                                          /* 24,000 */
  const NAMES = ["Ruben","Priya","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Marco","Lily"];

  /* commission: who sells what. lo, hi, st are sales in thousands of dollars; ret = retainer [lo, hi, step] */
  const COM = [
    { who:"is a real estate agent", on:"the sale price", onThe:"the sale price", act:"sells a house for", per:"", lo:420, hi:1480, st:10, R:[1.5, 2, 2.5, 3], X:[300, 400, 500], hiFirst:true },
    { who:"sells cars", on:"sales", onThe:"the sales", act:"sells cars worth", per:"week", lo:35, hi:160, st:5, R:[1, 1.5, 2, 2.5], ret:[400, 700, 50], X:[40, 50, 60] },
    { who:"sells furniture", on:"sales", onThe:"the sales", act:"makes sales of", per:"week", lo:6, hi:26, st:1, R:[3, 4, 5, 6, 8], ret:[350, 600, 50], X:[5, 8, 10] },
    { who:"sells phones and plans", on:"sales", onThe:"the sales", act:"makes sales of", per:"week", lo:4, hi:14, st:1, R:[5, 6, 8, 10, 12], ret:[300, 500, 20], X:[4, 5, 6] },
    { who:"sells solar panels", on:"sales", onThe:"the sales", act:"makes sales of", per:"month", lo:24, hi:95, st:1, R:[3, 4, 5, 6], ret:[1600, 2600, 100], X:[20, 30, 40] },
    { who:"is a travel agent", on:"bookings", onThe:"the bookings", act:"books holidays worth", per:"month", lo:30, hi:120, st:5, R:[2, 3, 4, 5], ret:[1800, 2800, 100], X:[30, 40, 50] },
    { who:"sells software to businesses", on:"sales", onThe:"the sales", act:"makes sales of", per:"month", lo:40, hi:150, st:5, R:[4, 5, 6, 8, 10], ret:[2000, 3200, 100], X:[40, 50, 60] }
  ];
  /* piecework: r = the rate [lo, hi, step] in cents; N = how many [lo, hi]; H = hours it might take */
  const PIE = [
    { who:"picks apples", pay:"for each bin picked", u:UN("bin"), r:[3200, 4600, 100], N:[8, 38], per:"This week", v:"picks", v1:"pick" },
    { who:"picks strawberries", pay:"for each tray picked", u:UN("tray"), r:[350, 620, 10], N:[32, 96], per:"Today", v:"picks", v1:"pick", H:[6, 8] },
    { who:"sews shirts", pay:"for each shirt sewn", u:UN("shirt"), r:[280, 540, 10], N:[45, 190], per:"This week", v:"sews", v1:"sew", H:[30, 36, 40] },
    { who:"shears sheep", pay:"for each sheep shorn", u:UN("sheep", "sheep"), r:[380, 520, 10], N:[90, 190], per:"Today", v:"shears", v1:"shear", H:[8] },
    { who:"delivers parcels", pay:"for each parcel delivered", u:UN("parcel"), r:[160, 320, 10], N:[60, 160], per:"Today", v:"delivers", v1:"deliver", H:[8, 10] },
    { who:"washes cars", pay:"for each car washed", u:UN("car"), r:[900, 1600, 50], N:[12, 38], per:"Today", v:"washes", v1:"wash", H:[6, 8] },
    { who:"makes coffee mugs", pay:"for each mug made", u:UN("mug"), r:[450, 900, 50], N:[24, 120], per:"This week", v:"makes", v1:"make", H:[30, 36, 40] }
  ];
  const PIE_B = [                                                           /* a rate for every 100 or 1,000: N counts the lots */
    { who:"delivers leaflets", pay:"for every 100 leaflets delivered", u:UN("leaflet"), b:100, r:[420, 780, 20], N:[12, 85], per:"This week", v:"delivers" },
    { who:"packs seedlings", pay:"for every 100 seedlings packed", u:UN("seedling"), b:100, r:[650, 1200, 50], N:[8, 46], per:"This week", v:"packs" },
    { who:"lays bricks", pay:"for every 1,000 bricks laid", u:UN("brick"), b:1000, r:[90000, 125000, 5000], N:[2, 9], per:"This week", v:"lays" },
    { who:"types up interviews", pay:"for every 1,000 words typed", u:UN("word"), b:1000, r:[2200, 3600, 100], N:[4, 26], per:"This week", v:"types" }
  ];
  const PIE_2 = [
    { who:"sews clothes", a:{ u:UN("shirt"), r:[280, 480, 10], N:[20, 70] }, b2:{ u:UN("jacket"), r:[620, 980, 20], N:[8, 36] }, per:"This week", v:"sews" },
    { who:"makes pottery", a:{ u:UN("mug"), r:[450, 800, 50], N:[20, 60] }, b2:{ u:UN("bowl"), r:[900, 1500, 50], N:[8, 30] }, per:"This week", v:"makes" },
    { who:"builds furniture", a:{ u:UN("chair"), r:[2800, 4200, 100], N:[6, 20] }, b2:{ u:UN("table"), r:[6500, 9500, 500], N:[3, 9] }, per:"This month", v:"builds" }
  ];
  /* royalties: a percentage of the price of each one sold (N × nb are sold) … */
  const ROY_C = [
    { who:"writes a novel", item:"book", u:UN("copy", "copies"), price:[18, 40], R:[8, 10, 12, 12.5, 15], N:[8, 95], nb:100 },
    { who:"records an album", item:"album", u:UN("copy", "copies"), price:[12, 25], R:[10, 12, 15, 20], N:[15, 200], nb:100 },
    { who:"makes a phone game", item:"game", u:UN("copy", "copies"), price:[4, 10], R:[70], N:[3, 40], nb:1000 },
    { who:"designs a board game", item:"game", u:UN("copy", "copies"), price:[40, 80], R:[5, 6, 8, 10], N:[6, 50], nb:100 },
    { who:"sells prints of a photo", item:"print", u:UN("print"), price:[60, 150], R:[20, 25, 30, 40], N:[3, 20], nb:10 }
  ];
  /* … a percentage of total sales (lo, hi, st in thousands of dollars) … */
  const ROY_S = [
    { who:"invented a camping stove", lo:80, hi:600, st:10, R:[3, 4, 5, 6] },
    { who:"wrote a textbook", lo:40, hi:260, st:5, R:[8, 10, 12, 15] },
    { who:"designed a range of T-shirts", lo:12, hi:90, st:1, R:[5, 6, 8, 10] },
    { who:"wrote the music for a film", lo:150, hi:900, st:10, R:[1.5, 2, 2.5, 3] }
  ];
  /* … or an amount each time */
  const ROY_F = [
    { who:"records a song", pay:"for every 1,000 streams", u:UN("stream"), b:1000, r:[300, 600, 20], N:[40, 900] },
    { who:"takes photos for a picture library", pay:"each time a photo is downloaded", u:UN("download"), r:[80, 250, 10], N:[120, 950] },
    { who:"wrote a play", pay:"for each show", u:UN("show"), r:[8500, 22000, 500], N:[6, 48] },
    { who:"wrote a song", pay:"each time it is played on the radio", u:UN("play"), r:[120, 350, 10], N:[150, 2400] }
  ];


  /* ---------------- questions ----------------
     q = { mode, kind, name, c (the context) } and
       com: S (sales, cents), R (%), ret (retainer), X + R2 (a sliding scale: R on the first X, R2 on the rest)
       pie: r (cents for one lot), N (lots; a lot is c.b items), r2 + N2 (a second rate), H (hours), T (the pay wanted)
       roy: price + R + N (a percentage of each sale), S + R (a percentage of total sales), r + N (an amount each time)
     prep() adds the answers. */
  function prep(q){
    if(q.kind === "tiered"){ q.rest = q.S - q.X; q.C1 = q.X * q.R / 100; q.C2 = q.rest * q.R2 / 100; q.C = q.pay = q.C1 + q.C2; q.ans = q.C; }
    else if(q.S != null){ q.C = q.S * q.R / 100; q.pay = q.C + (q.ret || 0); q.ans = q.kind === "back" ? q.S : q.pay; }
    else if(q.price != null){ q.r1 = q.price * q.R / 100; q.pay = q.r1 * q.N; q.ans = q.pay; }
    else {
      q.payA = q.r * q.N; q.pay = q.payA + (q.kind === "two" ? q.r2 * q.N2 : 0); q.ans = q.pay;
      if(q.kind === "two") q.payB = q.r2 * q.N2;
      if(q.kind === "hourly"){ q.rate = q.pay / q.H; q.ans = q.rate; }
      if(q.kind === "back"){ q.T = q.pay; q.ans = q.N; }
    }
    return q;
  }
  function who(){
    let name, t = 0; do { name = pick(NAMES); } while(RECENT.includes(name) && ++t < 40);
    RECENT.unshift(name); RECENT.length = Math.min(RECENT.length, 8);
    return { name };
  }
  const stepped = a => a[2] * rnd(Math.ceil(a[0] / a[2]), Math.floor(a[1] / a[2]));
  const count = (a, f) => { let n = rnd(a[0], a[1]); if(f && n >= 100) n = +n.toPrecision(2); else if(f && n > 40) n = 5 * Math.round(n / 5); return n; };
  const planOK = (R, whole) => pctPlan(R, true).every(mv => whole$(mv.to * whole / 100));
  function salesOf(c, f){
    const unit = f ? c.st * 1000 : c.st * 50;
    return 100 * unit * rnd(Math.ceil(c.lo * 1000 / unit), Math.floor(c.hi * 1000 / unit));
  }
  function makeCom(force){
    const f = S.set.friendly, w = who(), k0 = force || S.set.com;
    const kind = k0 === "mix" ? pick(["straight", "straight", "retainer", "retainer", "tiered"]) : k0;
    let q;
    for(let tries = 0; tries < 400; tries++){
      const c = pick(COM.filter(c => kind !== "retainer" || c.ret));
      q = { mode:"com", kind, ...w, c, S:salesOf(c, f), R:pick(c.R) };
      if(!f && kind !== "tiered") q.R += pick([0, .25, .5, .75]);
      if(kind === "back" && f) q.R = Math.max(2, Math.round(q.R));
      if(kind === "retainer") q.ret = 100 * (f ? stepped(c.ret) : rnd(c.ret[0], c.ret[1]));
      if(kind === "tiered"){
        q.X = 100000 * pick(c.X);
        if(q.S < q.X * 1.2) continue;
        const rs = [...c.R].sort((a, b) => a - b), i = rnd(0, rs.length - 2), j = rnd(i + 1, rs.length - 1);
        [q.R, q.R2] = c.hiFirst ? [rs[j], rs[i]] : [rs[i], rs[j]];
      }
      prep(q);
      if(!f) break;
      if(kind === "tiered" ? planOK(q.R, q.X) && planOK(q.R2, q.rest) : planOK(q.R, q.S) && whole$(q.S / 100)) break;
    }
    return q;
  }
  function makePie(force){
    const f = S.set.friendly, w = who(), k0 = force || S.set.pie;
    const kind = k0 === "mix" ? pick(["items", "items", "batch", "two", "hourly"]) : k0;
    let q;
    for(let tries = 0; tries < 200; tries++){
      if(kind === "two"){
        const c = pick(PIE_2);
        q = { mode:"pie", kind, ...w, c, r:stepped(c.a.r), N:count(c.a.N, f), r2:stepped(c.b2.r), N2:count(c.b2.N, f) };
      } else if(kind === "batch"){
        const c = pick(PIE_B);
        q = { mode:"pie", kind, ...w, c, r:stepped(c.r), N:rnd(c.N[0], c.N[1]) + (!f && Math.random() < .4 ? .5 : 0) };
      } else {
        const c = pick(PIE.filter(c => kind !== "hourly" || c.H));
        q = { mode:"pie", kind, ...w, c, r:stepped(c.r), N:count(c.N, f) };
        if(kind === "hourly"){ q.H = pick(c.H); const lo = Math.max(2, Math.ceil(c.N[0] / q.H)); q.N = q.H * rnd(lo, Math.max(lo, Math.floor(c.N[1] / q.H))); }
      }
      prep(q);
      if(q.N !== 1 && (kind !== "hourly" || (cents(q.rate) && q.rate >= 2400 && q.rate <= 9500))) break;      /* an hourly rate someone would work for */
    }
    return q;
  }
  function makeRoy(force){
    const f = S.set.friendly, w = who(), k0 = force || S.set.roy;
    const kind = k0 === "mix" ? pick(["copy", "copy", "sales", "flat"]) : k0;
    let q;
    for(let tries = 0; tries < 400; tries++){
      if(kind === "sales"){
        const c = pick(ROY_S);
        q = { mode:"roy", kind, ...w, c, S:salesOf(c, f), R:pick(c.R) + (f ? 0 : pick([0, .25, .5, .75])) };
        prep(q);
        if(!f || planOK(q.R, q.S)) break;
      } else if(kind === "flat"){
        const c = pick(ROY_F);
        q = prep({ mode:"roy", kind, ...w, c, r:stepped(c.r), N:count(c.N, f) });
        break;
      } else {
        const c = pick(ROY_C);
        q = { mode:"roy", kind, ...w, c, price:100 * rnd(c.price[0], c.price[1]) - (f ? 0 : pick([0, 5, 1, 50])), R:pick(c.R), N:c.nb * count(c.N, f) };
        if(!f) q.N = Math.max(c.nb, q.N + rnd(-4, 4) * c.nb / 10);
        prep(q);
        if(!f){ if(Math.abs(q.r1 * 100 - Math.round(q.r1 * 100)) < 1e-6) break; continue; }
        if(Math.abs(q.r1 / 5 - Math.round(q.r1 / 5)) < 1e-9 && pctPlan(q.R, true).every(mv => cents(mv.to * q.price / 100))) break;
      }
    }
    return q;
  }
  const makeQ = force => S.set.mode === "pie" ? makePie(force) : S.set.mode === "roy" ? makeRoy(force) : makeCom(force);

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
  const pcC = R => `<span class="cR">${pcS(R)}</span>`, dC = R => `<span class="cR">${dec(R / 100)}</span>`, nC = n => `<span class="cH">${cnt(n)}</span>`;
  const perOf = c => c.per ? `this ${c.per}` : "";
  /* earnings against sales: the x-axis is the whole amount, in dollars */
  function salesGraph(q, o){
    return Object.assign({ kind:"sales", x:"sales ($)", xcol:"var(--pay)", y:`${o.word} ($)`, title:`${cap(o.word)} against sales`, xf:kfmt, xs:h => fmt$(h * 100),
      chain:CH12.filter(v => v >= 100), snap:snapOf(o.gx), note:"Click or drag on the graph to pick an amount of sales." }, o);
  }

  /* a percentage of sales (commission; a royalty on total sales), with or without a retainer */
  function buildStraight(word){
    const q = S.q, c = q.c, Sd = q.S / 100, gx = niceX(Sd * 1.3), isC = word === "commission";
    const sc = SC[0] = scene(0, { type:"pct", tag:"A percentage of the sales", gx0:gx, gxFixed:gx });
    const a = pctScene(sc, { whole:q.S, R:q.R, green:!q.ret, t:"The sales are 100%",
      tip:`${isC ? "Commission is" : "This royalty is"} a percentage of what is sold. The sales are the whole amount, so 100% pairs with ${fmt$(q.S)}. Percent and dollars stay in proportion.`,
      tail:v => ` So the ${isC ? "commission" : "royalty"} is ${fmt$(v)}.` });
    if(q.ret){
      S.sumIdx = ST.length;
      ST.push({ sc:0, ph:"sum", t:"Add the retainer", btn:"Total", cam:lastCam(), gx, m:`${T$(q.ret)} + ${P$(q.C)} = ${A$(q.pay)}${nc(q.pay)}`,
        tip:`The retainer is paid whatever is sold, so add it on: ${fmt$(q.pay)} for the ${c.per}. On the graph the pay starts at ${fmt$(q.ret)} and climbs with the same gradient.` });
      keep(S.sumIdx, `<span class="cT">pay</span>`, q.pay, true);
    }
    if(S.set.oneLine) ST.push({ sc:0, ph:"check", t:"In one line", btn:"One line", cam:lastCam(), gx,
      m:q.ret ? `${T$(q.ret)} + ${dC(q.R)} × ${P$(q.S)} = ${A$(q.pay)}${nc(q.pay)}` : `${pcC(q.R)} × ${P$(q.S)} = ${dC(q.R)} × ${n$(q.S)} = ${A$(q.C)}${nc(q.C)}`,
      tip:`As a decimal ${pcS(q.R)} is ${dec(q.R / 100)}: one multiplication, ${dec(q.R / 100)} × ${n$(q.S)}${q.ret ? ", then the retainer" : ""}. That is the gradient on the graph: every $100 of sales earns ${fmt$(q.R * 100)}.` });
    const sumA = () => S.sumIdx < 0 ? 0 : ease(stepA(S.sumIdx, .05, .6));
    sc.g = salesGraph(q, { word, gx, f:x => x * q.R, rescale:h => h, lab:isC ? "commission" : "royalties",
      eqA:() => labA(sc.i0),
      eq:() => q.ret && S.step >= S.sumIdx ? `<i>P</i> = ${n$(q.ret)} + ${dec(q.R / 100)}<i>s</i><span class="g" style="color:var(--tot)">starts at ${fmt$(q.ret)}</span>`
        : `<i>${isC ? "C" : "R"}</i> = ${dec(q.R / 100)}<i>s</i><span class="g">${fmt$(q.R * 100)} for every $100 of sales</span>`,
      curves:() => q.ret ? [{ f:x => q.ret + x * q.R, col:"var(--tot)", a:sumA(), dot0:true, lab:"pay, with the retainer", labX:.3, tag:(h, v) => `pay ${r$(v)}` }] : [],
      under:k => vGuide(k, Sd, `sales ${fmt$(q.S)}`, ease(stepA(sc.i0, .6, 1))),
      dots:() => [{ x:Sd, y:q.C, a:labA(a.sP), ans:!q.ret }],
      extra:k => { if(q.ret) sumMark(k, Sd, q.C, q.pay, "+" + fmt$(q.ret), r$(q.pay), labA(S.sumIdx), "var(--ans)"); } });
  }

  /* a sliding scale: one rate on the first X, another on the rest */
  function buildTiered(){
    const q = S.q, Xd = q.X / 100, Sd = q.S / 100, gx = niceX(Sd * 1.3);
    const A = SC[0] = scene(0, { type:"pct", tag:`1 · The first ${fmt$(q.X)}`, gx0:gx, gxFixed:gx }), B = SC[1] = scene(1, { type:"pct", tag:"2 · The rest of the sales", gx0:gx, gxFixed:gx });
    const a1 = pctScene(A, { whole:q.X, R:q.R, green:false, t:`The first ${fmt$(q.X)} is 100%`,
      tip:`There are two rates, so the sales are split in two. Start with the first ${fmt$(q.X)}: it is the whole amount for the ${pcS(q.R)} rate, so 100% pairs with ${fmt$(q.X)}.`,
      tail:v => ` So the first ${fmt$(q.X)} of sales earns ${fmt$(v)}.` });
    const h = handOver();
    const a2 = pctScene(B, { hand:true, whole:q.rest, R:q.R2, green:false, btn:"The rest", t:"The rest of the sales",
      m:`${P$(q.S)} − ${P$(q.X)} = ${P$(q.rest)}${AR}${Mp(B, 100)}`,
      tip:`${fmt$(q.S)} − ${fmt$(q.X)} leaves ${fmt$(q.rest)}, and it earns the other rate, ${pcS(q.R2)}. On a fresh line, 100% pairs with ${fmt$(q.rest)}.`,
      tail:v => ` So the rest of the sales earns ${fmt$(v)}.` });
    keep(h, `<span class="cR">first ${fmt$(q.X)}</span>`, q.C1);
    S.sumIdx = ST.length;
    ST.push({ sc:1, ph:"sum", t:"Add the two parts", btn:"Total", cam:lastCam(), gx, m:`${P$(q.C1)} + ${P$(q.C2)} = ${A$(q.C)}${nc(q.C)}`,
      tip:`The commission is the two parts together: ${fmt$(q.C1)} + ${fmt$(q.C2)} = ${fmt$(q.C)}. On the graph the line bends at ${fmt$(q.X)}, where the rate changes.` });
    keep(S.sumIdx, `<span class="cT">commission</span>`, q.C, true);
    if(S.set.oneLine) ST.push({ sc:1, ph:"check", t:"In one line", btn:"One line", cam:lastCam(), gx,
      m:`${dC(q.R)} × ${P$(q.X)} + ${dC(q.R2)} × ${P$(q.rest)} = ${A$(q.C)}${nc(q.C)}`,
      tip:`Each part of the sales is multiplied by its own rate as a decimal, then the two are added. A different rate is a different gradient: ${fmt$(q.R * 100)} for every $100 at first, then ${fmt$(q.R2 * 100)}.` });
    const f = x => x <= Xd ? x * q.R : Xd * q.R + (x - Xd) * q.R2, hand = () => S.step >= h;
    A.g = B.g = salesGraph(q, { word:"commission", gx, f, brk:[Xd], noLine:true,
      reveal:xm => hand() ? Xd + (xm * 1.02 - Xd) * ease(stepA(h, .5, .95)) : Xd * ease(stepA(A.i0, .55, 1)),
      eqA:() => labA(A.i0),
      eq:() => hand() ? `<i>C</i> = ${n$(q.C1)} + ${dec(q.R2 / 100)}(<i>s</i> − ${n$(q.X)})<span class="g">after the first ${fmt$(q.X)}</span>`
        : `<i>C</i> = ${dec(q.R / 100)}<i>s</i><span class="g">for the first ${fmt$(q.X)}</span>`,
      under:k => { vGuide(k, Xd, `first ${kfmt(Xd)}`, ease(stepA(A.i0, .6, 1)), "end"); vGuide(k, Sd, `sales ${fmt$(q.S)}`, ease(stepA(A.i0, .6, 1)), "start"); },
      dots:() => [{ x:Xd, y:q.C1, a:labA(a1.sP) }],
      extra:k => sumMark(k, Sd, q.C1, q.C, "+" + fmt$(q.C2), r$(q.C), labA(a2.sP), "var(--ans)", labA(S.sumIdx), true) });
  }

  /* working backwards: the commission wanted is R% of the sales, so what is 100%? */
  function buildComBack(){
    const q = S.q, Sd = q.S / 100, gx = niceX(Sd * 1.3), u = q.S / 100;
    const sc = SC[0] = scene(0, { type:"pct", tag:"A percentage of the sales", gx0:gx, gxFixed:gx, gxZ:gx });
    sc.rate = u; sc.i0 = ST.length;
    const z = pt(sc, 0), r = pt(sc, q.R); z.sP = z.sH = sc.i0; r.sP = r.sH = sc.i0; r.rate = true;
    const camR = Math.max(MIN_CAM, q.R * 1.3);
    sc.target = { p:100, ts:"?", hs:"100%", from:sc.i0 };
    ST.push({ sc:0, ph:"one", t:`${pcS(q.R)} of the sales is ${fmt$(q.C)}`, btn:"Start", cam:camR, gx, m:`${Mp(sc, q.R)}${AR}${P$(q.C)}`,
      tip:`The commission is ${pcS(q.R)} of the sales, so ${pcS(q.R)} pairs with ${fmt$(q.C)}. The sales are the whole amount: 100%.` });
    sc.gradIdx = sc.i0;
    if(q.R !== 1) pushMove(sc, { from:q.R, to:1, kind:"div", k:q.R }, { t:"1%", top:`÷${dec(q.R)}`, bot:`÷${dec(q.R)}`, cam:camR,
      m:`${Mp(sc, 1)}${AR}${P$(q.C)} ÷ ${X(dec(q.R))} = ${P$(u)}`, tip:`${pcS(q.R)} shrinks to 1%, so divide both amounts by ${dec(q.R)}: 1% of the sales is ${fmt$(u)}.` });
    const end = pushMove(sc, { from:1, to:100, kind:"mul", k:100 }, { t:"100%", top:"×100", bot:"×100", cam:CAM_C,
      m:`${Mp(sc, 100)}${AR}${P$(u)} × ${X(100)} = ${A$(q.S)}`, tip:`The sales are the whole amount: 100 lots of 1%. Multiply both amounts by 100, so ${q.c.onThe} must be ${fmt$(q.S)}.` });
    pt(sc, 100).ans = true; sc.ansP = 100;
    if(S.set.oneLine) ST.push({ sc:0, ph:"check", t:"Check it", btn:"Check it", cam:CAM_C, gx, m:`${pcC(q.R)} × <span class="cA">${fmt$(q.S)}</span> = ${P$(q.C)}`,
      tip:`Put the answer back in: ${pcS(q.R)} of ${fmt$(q.S)} is ${dec(q.R / 100)} × ${n$(q.S)} = ${fmt$(q.C)}, the commission wanted.` });
    sc.g = salesGraph(q, { word:"commission", gx, f:x => x * q.R, noLine:true, eqA:() => labA(sc.i0),
      eq:() => `<i>C</i> = ${dec(q.R / 100)}<i>s</i><span class="g">${fmt$(q.R * 100)} for every $100 of sales</span>`,
      under:k => hGuide(k, q.C, `commission wanted ${fmt$(q.C)}`, ease(stepA(sc.i0, .6, 1))),
      dots:() => [{ x:Sd, y:q.C, a:labA(end), ans:true }] });
  }

  /* a rate for each one (or for every 100 or 1,000): piecework, and a royalty paid each time */
  function buildCount(word){
    const q = S.q, c = q.c, k0 = c.b || 1, u = c.u, isP = word === "pay", back = q.kind === "back", hourly = q.kind === "hourly";
    const lot = k0 > 1 ? `every ${cnt(k0)} ${u.many}` : `each ${u.one}`;
    const sc = SC[0] = scene(0, { type:"cnt", unit:u, scale:k0, tag:`${hourly ? "1 · " : ""}A rate for ${lot}`, names:[isP ? "pay" : "royalties", u.many], gx0:niceX(q.N * k0 * (back ? 1.25 : 1)) });
    const first = { r1:q.r, t:k0 > 1 ? `${cap(lot)}` : `One ${u.one}`,
      tip:isP ? `${q.name} is paid for what is done, not for the time it takes: ${lot} earns ${fmt$(q.r)}. ${cap(u.many)} and pay stay in proportion.`
              : `The royalty is paid ${k0 > 1 ? "for " + lot : "each time"}: ${U(k0, u)} ${k0 > 1 ? "pair" : "pairs"} with ${fmt$(q.r)}. ${cap(u.many)} and royalties stay in proportion.` };
    if(back){
      cntScene(sc, first);
      sc.target = { p:q.N, ts:fmt$(q.T), tsCol:"var(--pay)", hs:"?", from:sc.i0 };
      pushMove(sc, { from:1, to:q.N, kind:"mul", k:q.N }, { t:`How many ${u.many}?`, btn:`×${cnt(q.N)}`, top:`×${cnt(q.N)}`, bot:`×${cnt(q.N)}`, cam:Math.max(MIN_CAM, q.N * 1.18),
        m:`${P$(q.T)} ÷ ${P$(q.r)} = ${X(cnt(q.N))}${AR}<span class="cA">${nb(U(q.N, u))}</span>`,
        tip:`How many lots of ${fmt$(q.r)} make ${fmt$(q.T)}? ${num(q.T)} ÷ ${num(q.r)} = ${cnt(q.N)}, so ${q.name} must ${c.v1} ${U(q.N, u)}.` });
      pt(sc, q.N).ans = true; sc.ansP = q.N;
      if(S.set.oneLine) ST.push({ sc:0, ph:"check", t:"Check it", btn:"Check it", cam:lastCam(), gx:sc.gx0, m:`<span class="cA">${cnt(q.N)}</span> × ${P$(q.r)} = ${P$(q.T)}`,
        tip:`Put the answer back in: ${U(q.N, u)} at ${fmt$(q.r)} each is ${fmt$(q.T)}, the pay wanted.` });
    } else {
      cntScene(sc, Object.assign(first, { N:q.N, green:!hourly, tail:v => isP ? ` So ${q.name} earns ${fmt$(v)}.` : ` So ${q.name} earns ${fmt$(v)} in royalties.` }));
      if(hourly){
        const B = SC[1] = scene(1, { type:"cnt", unit:HOUR, tag:"2 · Shared over the hours", gx0:niceX(q.H) }), camH = Math.max(MIN_CAM, q.H * 1.18);
        B.rate = q.rate; B.i0 = handOver({ pa:q.N * k0, pb:q.H, v:q.pay, cap:`in ${U(q.H, HOUR)}` });
        const z = pt(B, 0), all = pt(B, q.H); z.sP = z.sH = B.i0; all.sP = all.sH = B.i0; all.anchor = true;
        ST.push({ sc:1, ph:"hand", t:`It took ${U(q.H, HOUR)}`, btn:"The hours", cam:camH, gx:B.gx0, m:`${Mp(B, q.H)}${AR}${P$(q.pay)}`,
          tip:`The ${fmt$(q.pay)} took ${U(q.H, HOUR)} to earn. On a fresh line, ${U(q.H, HOUR)} pairs with ${fmt$(q.pay)}: pay against time, as for a wage.` });
        B.target = { p:1, ts:"?", hs:"1 hour", from:B.i0 };
        B.gradIdx = pushMove(B, { from:q.H, to:1, kind:"div", k:q.H }, { late:q.H > 12, t:"One hour", top:`÷${q.H}`, bot:`÷${q.H}`, cam:q.H > 12 ? 2.7 : camH,
          m:`${Mp(B, 1)}${AR}${P$(q.pay)} ÷ ${X(q.H)} = ${A$(q.rate)}${nc(q.rate)}`,
          tip:`${U(q.H, HOUR)} shrink to 1 hour, so divide both amounts by ${q.H}. At this pace the piecework is worth the same as a wage of ${fmt$(q.rate)} an hour.` });
        pt(B, 1).ans = true; B.ansP = 1;
        keep(B.i0, Mp(sc, q.N * k0), q.pay);
        B.g = gCnt(B, { title:"Pay against hours", eq:() => `<i>P</i> = ${rateS(q.rate)}<i>h</i><span class="g">gradient ${fmt$(q.rate)} per hour</span>` });
      } else if(S.set.oneLine && sc.plan.length > 1){
        ST.push({ sc:0, ph:"check", line:"pay", mv:{ from:k0, to:q.N * k0, kind:"mul", k:q.N }, top:`×${cnt(q.N)}`, bot:`×${cnt(q.N)}`, t:"In one multiplication", btn:"Check it", cam:lastCam(), gx:sc.gx0,
          m:`${nC(q.N)} × ${P$(q.r)} = ${A$(q.pay)}${nc(q.pay)}`,
          tip:`${U(q.N * k0, u)} is ${cnt(q.N)} lots of ${U(k0, u)}, so one multiplication gives the same answer: ${cnt(q.N)} × ${fmt$(q.r)}. On the graph the rate is the gradient.` });
      }
    }
    sc.g = gCnt(sc, isP ? {} : { y:"royalties ($)", title:`Royalties against ${u.many}` });
  }

  /* two piece rates: each kind on its own lines, then add */
  function buildTwo(){
    const q = S.q, c = q.c, ua = c.a.u, ub = c.b2.u;
    const A = SC[0] = scene(0, { type:"cnt", unit:ua, tag:`1 · ${cap(ua.many)}`, gx0:niceX(q.N) }), B = SC[1] = scene(1, { type:"cnt", unit:ub, tag:`2 · ${cap(ub.many)}`, gx0:niceX(q.N2) });
    cntScene(A, { r1:q.r, N:q.N, green:false, t:`One ${ua.one}`, tip:`There are two rates, so work out each kind on its own. Start with the ${ua.many}: every ${ua.one} earns ${fmt$(q.r)}.`, tail:v => ` So the ${ua.many} earn ${fmt$(v)}.` });
    const h = handOver();
    cntScene(B, { hand:true, r1:q.r2, N:q.N2, green:false, btn:cap(ub.many), t:`One ${ub.one}`, tip:`Now the ${ub.many}, on a fresh line: every ${ub.one} earns ${fmt$(q.r2)}.`, tail:v => ` So the ${ub.many} earn ${fmt$(v)}.` });
    keep(h, Mp(A, q.N), q.payA);
    S.sumIdx = ST.length;
    ST.push({ sc:1, ph:"sum", t:"Add the two parts", btn:"Total", cam:lastCam(), gx:B.gx0, m:`${P$(q.payA)} + ${P$(q.payB)} = ${A$(q.pay)}${nc(q.pay)}`,
      tip:`${q.name}'s pay is the two parts together: ${fmt$(q.payA)} for the ${ua.many} and ${fmt$(q.payB)} for the ${ub.many}.` });
    keep(S.sumIdx, `<span class="cT">pay</span>`, q.pay, true);
    if(S.set.oneLine) ST.push({ sc:1, ph:"check", t:"In one line", btn:"One line", cam:lastCam(), gx:B.gx0,
      m:`${nC(q.N)} × ${P$(q.r)} + ${nC(q.N2)} × ${P$(q.r2)} = ${A$(q.pay)}${nc(q.pay)}`,
      tip:`Each count is multiplied by its own rate, then the two are added. Each kind has its own straight line on the graph, with its rate as the gradient.` });
    A.g = gCnt(A, {}); B.g = gCnt(B, {});
  }

  /* a royalty on each one sold: a percentage of the price, then that amount for every copy */
  function buildCopy(){
    const q = S.q, c = q.c, u = c.u;
    const A = SC[0] = scene(0, { type:"pct", tag:"1 · A percentage of the price" }), B = SC[1] = scene(1, { type:"cnt", unit:u, tag:`2 · The same for every ${u.one}`, names:["royalties", u.many], gx0:niceX(q.N) });
    pctScene(A, { whole:q.price, R:q.R, t:"The price is 100%",
      tip:`The royalty is a percentage of the price, so the price of one ${c.item} is the whole amount: 100% pairs with ${fmt$(q.price)}.`,
      tail:v => ` So each ${c.item} sold earns ${q.name} ${fmt$(v)}.` });
    handOver({ pa:q.R, pb:1, v:q.r1, cap:`every ${u.one}` });
    cntScene(B, { hand:true, r1:q.r1, N:q.N, btn:`1 ${u.one}`, t:`Every ${u.one} earns the same`,
      tip:`Every ${u.one} sold earns the same ${fmt$(q.r1)}. 1 ${u.one} pairs with ${fmt$(q.r1)}: a new proportional relationship, royalties against ${u.many} sold.`,
      tail:v => ` So ${q.name} earns ${fmt$(v)} in royalties.` });
    if(S.set.oneLine) ST.push({ sc:1, ph:"check", t:"In one line", btn:"One line", cam:lastCam(), gx:B.gx0,
      m:`${pcC(q.R)} × ${P$(q.price)} × ${nC(q.N)} = ${A$(q.pay)}${nc(q.pay)}`,
      tip:`Both relationships in one line: ${pcS(q.R)} × ${fmt$(q.price)} is the royalty on one ${c.item}, and × ${cnt(q.N)} repeats it for every ${u.one} sold. It is also ${pcS(q.R)} of the total sales, ${fmt$(q.price * q.N)}.` });
    A.g = gPct(A, { x:"percent of the price", title:"Dollars against percent of the price" });
    B.g = gCnt(B, { y:"royalties ($)", title:`Royalties against ${u.many} sold`, eq:() => `<i>R</i> = ${rateS(q.r1)}<i>n</i><span class="g">gradient ${fmt$(q.r1)} for each ${u.one}</span>` });
  }

  function buildSteps(){
    const q = S.q;
    ST = [{ ph:"card", t:"The question", sc:0, cam:MIN_CAM }];
    SC = []; S.hands = []; S.carries = []; S.sumIdx = -1; S.kept = [];
    if(q.mode === "com") q.kind === "tiered" ? buildTiered() : q.kind === "back" ? buildComBack() : buildStraight("commission");
    else if(q.mode === "pie") q.kind === "two" ? buildTwo() : buildCount("pay");
    else q.kind === "copy" ? buildCopy() : q.kind === "sales" ? buildStraight("royalties") : buildCount("royalties");
    closeScenes();
    S.ans = q.ans;
  }

  /* ---------------- the question in words ---------------- */
  function qTokens(){
    const q = S.q, c = q.c, n = q.name, w = s => s.split(" ").filter(Boolean);
    const pill = (cls, s) => `<span class="qPill ${cls}">${s}</span>`, $p = v => pill("pay", fmt$(v)), pc = R => pill("pct", pcS(R));
    if(q.mode === "com"){
      const per = perOf(c), sold = [...w(`${per ? cap(per) + " " : ""}${n} ${c.act}`), $p(q.S) + "."];
      if(q.kind === "back") return [...w(`${n} ${c.who} and is paid a commission of`), pc(q.R), ...w(`of ${c.on}. ${n} wants to earn`), $p(q.C), ...w(`in commission${per ? " " + per : ""}. What must`), pill("ask", c.onThe), "be?"];
      if(q.kind === "tiered") return [...w(`${n} ${c.who}. The commission is`), pc(q.R), ...w("of the first"), $p(q.X), ...w(`of ${c.on === "the sale price" ? "the price" : c.on} and`), pc(q.R2), ...w("of the rest."), ...sold, ...w(`How much commission does ${n}`), "earn?"];
      if(q.kind === "retainer") return [...w(`${n} ${c.who} and is paid a retainer of`), pill("ret", fmt$(q.ret)), ...w(`a ${c.per} plus a commission of`), pc(q.R), ...w(`of ${c.on}.`), ...sold, ...w(`What is ${n}'s`), pill("ask", `pay for the ${c.per}`) + "?"];
      return [...w(`${n} ${c.who} and is paid a commission of`), pc(q.R), ...w(`of ${c.on}.`), ...sold, ...w(`How much commission does ${n}`), "earn?"];
    }
    if(q.mode === "pie"){
      const k0 = c.b || 1;
      if(q.kind === "two") return [...w(`${n} ${c.who} and is paid`), $p(q.r), ...w(`for each ${c.a.u.one} and`), $p(q.r2), ...w(`for each ${c.b2.u.one}. ${c.per} ${n} ${c.v}`), pill("cnt", U(q.N, c.a.u)), "and", pill("cnt", U(q.N2, c.b2.u)) + ".", ...w(`How much does ${n}`), "earn?"];
      const head = [...w(`${n} ${c.who} and is paid`), $p(q.r), ...w(c.pay + ".")];
      if(q.kind === "back") return [...head, ...w("How many"), pill("ask", c.u.many), ...w(`must ${n} ${c.v1} to earn`), $p(q.T) + "?"];
      if(q.kind === "hourly") return [...head, ...w(`${n} ${c.v}`), pill("cnt", U(q.N, c.u)), "in", pill("mon", U(q.H, HOUR)) + ".", ...w("How much is that for"), pill("ask", "each hour") + "?"];
      return [...head, ...w(`${c.per} ${n} ${c.v}`), pill("cnt", U(q.N * k0, c.u)) + ".", ...w(`How much does ${n}`), "earn?"];
    }
    const tail = [...w(`How much does ${n} earn in`), "royalties?"];
    if(q.kind === "sales") return [...w(`${n} ${c.who} and is paid a royalty of`), pc(q.R), ...w("of sales. This year the sales are"), $p(q.S) + ".", ...tail];
    if(q.kind === "flat") return [...w(`${n} ${c.who} and is paid a royalty of`), $p(q.r), ...w(c.pay + "."), ...w("This year there are"), pill("cnt", U(q.N * (c.b || 1), c.u)) + ".", ...tail];
    return [...w(`${n} ${c.who} and is paid a royalty of`), pc(q.R), ...w(`of the price of each ${c.item} sold. The ${c.item} sells for`), $p(q.price), "and", pill("cnt", U(q.N, c.u)), ...w("are sold."), ...tail];
  }
  const KIND_TAG = { straight:"Commission", retainer:"Retainer plus commission", tiered:"A sliding scale", items:"Piecework", batch:"Piecework", two:"Two piece rates", hourly:"As an hourly rate", copy:"Royalties", sales:"Royalties", flat:"Royalties" };
  const cardHead = () => { const q = S.q;
    return { small:q.mode === "com" ? "Paid on commission" : q.mode === "pie" ? "Paid by the piece" : "Paid in royalties", tag:q.kind === "back" ? (q.mode === "com" ? "Find the sales" : "How many?") : KIND_TAG[q.kind] }; };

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
    ST[last].tip = `The sales are 100 lots of 1%. Multiply above and below by 100: at ${fmt$(q.S)} of sales the two offers pay the same.`;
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
const CALC_KEY = "mmt.commissionQuiz.calc";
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
