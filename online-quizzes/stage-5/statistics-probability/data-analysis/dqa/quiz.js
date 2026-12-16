/* =====================================================================
   DATA ANALYSIS A — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-quiz/parts/*.js + pics.js + the three teaching tools'
   engines (tools/tool-shell/src/standard-deviation.html,
   quartiles-box-plots.html, comparing-datasets.html), each wrapped in a
   factory of its own by tools/data-quiz/build.py. Fix an engine in its
   tool, then re-run build.py.

   Four pages, one engine (window.DQA.scope): Standard Deviation ·
   Quartiles and Box Plots · Comparing Datasets · Mixed (all three in
   turn). Each runs Sweet to Spicy, ten questions, MA5-DAT-C-01.

   The card on the left is ONE question and ONE answer, with the data as
   a picture (dot plot, box plots, column graph, stem-and-leaf plot) or a
   list. The panel on the right is THE MODEL: the teaching tool's own
   board for that question, with Show me ▸ / ◀. Before checking it stops
   short of the answer (and masks the value it would show), so the
   student finishes the thinking; after checking it unlocks, and a wrong
   first answer plays it to the end. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: no model at all.

   Answers: a number (to the decimal places asked; more decimals is a free
   nudge to round), two numbers, a choice (True / False / Can't tell is a
   choice of three), or a BOX PLOT drawn by dragging five handles (min,
   Q₁, median, Q₃, max) on a scale, with the arrow keys as well. Only the
   FIRST check scores; an empty or unreadable check, or a nudge, is free;
   Next on an unanswered question counts as wrong. A calculator in the
   top bar with a Statistics mode (the data in, n, x̄, σx and sx out, as
   on a real calculator). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-a-mixed-student-quiz", title:"Data Analysis A: Mixed", short:"Mixed", mastery:"data-a-mixed" }, window.DQA || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — each tool passes its values (v:…) and its step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value the board would show early is masked "?" (it.mask),
   and any step words that would say the answer have it replaced by "?"
   (it.hideNums: the answer written as the tool writes it).
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    /* only where the words GIVE it: after =, ≈, "is", "at" (a data value elsewhere in the sentence stays) */
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.]/g, "\\.").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor };

/* =====================================================================
   THE THREE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.sd = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): statistics, contexts and questions.
     The Data series' engine: Tools 2–5 copy this section, and so will the quizzes and worksheets.
     Conventions (claude/data-series-plan.md): σ is the POPULATION standard deviation (a calculator's σx,
     a spreadsheet's STDEV.P); quartiles leave the median out of both halves when n is odd.
     ===================================================================== */
  const sum = a => a.reduce((s, x) => s + x, 0);
  const sortN = a => a.slice().sort((x, y) => x - y);
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const mean = a => r10(sum(a) / a.length);
  function median(a){ const s = sortN(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : r10((s[n / 2 - 1] + s[n / 2]) / 2); }
  function quartiles(a){
    const s = sortN(a), n = s.length, h = Math.floor(n / 2);
    return { min:s[0], q1:median(s.slice(0, h)), med:median(s), q3:median(s.slice(n % 2 ? h + 1 : h)), max:s[n - 1] };
  }
  const sqDev = a => { const m = sum(a) / a.length; return a.map(x => (x - m) * (x - m)); };
  const sdPop = a => Math.sqrt(sum(sqDev(a)) / a.length);
  const sdSamp = a => a.length > 1 ? Math.sqrt(sum(sqDev(a)) / (a.length - 1)) : 0;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  /* a value as it is written: whole numbers as they are, otherwise one or two decimal places, with a real minus */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  /* a statistic to dp decimal places: exact values are written without trailing zeros and with "=", others with "≈" */
  function show(x, dp){
    const f = Math.pow(10, dp), r = Math.round(x * f) / f, exact = Math.abs(r - x) < 1e-9;
    let s = exact ? vs(r) : r.toFixed(dp).replace("-", MINUS);
    if(exact && !isInt(r) && dp >= 2) s = vs(r);
    return { s, eq:exact ? "=" : "≈", exact, v:r };
  }
  const mshow = m => show(m, 2);

  /* ---------------- contexts (all data made up, plausible ranges) ---------------- */
  /* t(n): the sentence on the question card; u: the unit on the axis; lo..hi: where values usually fall; cap/floor: hard limits */
  const CTX = [
    { id:"goals", t:n => `Goals scored by a school soccer team in ${n} games`, u:"goals", lo:0, hi:9, floor:0, sm:true },
    { id:"bus", t:n => `Minutes Ava waited for the bus on ${n} mornings`, u:"min", lo:1, hi:15, floor:0 },
    { id:"points", t:n => `Points scored by a basketball player in ${n} games`, u:"points", lo:4, hi:28, floor:0 },
    { id:"sleep", t:n => `Hours of sleep last night for ${n} Year 9 students`, u:"h", lo:5, hi:11, floor:0, cap:16 },
    { id:"test", t:n => `Marks out of 20 on a spelling test for ${n} students`, u:"marks", lo:6, hi:19, floor:0, cap:20 },
    { id:"riders", t:n => `People on the 8:15 bus on ${n} school days`, u:"people", lo:12, hi:40, floor:0 },
    { id:"temp", t:n => `Maximum temperature on ${n} days in March`, u:"°C", lo:21, hi:31 },
    { id:"pushups", t:n => `Push-ups in one minute for ${n} students`, u:"push-ups", lo:12, hi:40, floor:0 },
    { id:"apples", t:n => `Masses of ${n} apples picked from one tree`, u:"g", lo:140, hi:190, floor:80 },
    { id:"pages", t:n => `Pages read last night by ${n} students`, u:"pages", lo:2, hi:40, floor:0 },
    { id:"sprint", t:n => `Seconds to run 100 m for ${n} students`, u:"s", lo:13, hi:19, floor:10 },
    { id:"cars", t:n => `Cars through the school crossing each minute, for ${n} minutes`, u:"cars", lo:2, hi:14, floor:0 },
    { id:"pets", t:n => `Pets owned by ${n} students`, u:"pets", lo:0, hi:6, floor:0, sm:true },
    { id:"books", t:n => `Books read in a month by ${n} students`, u:"books", lo:0, hi:9, floor:0, sm:true },
    { id:"siblings", t:n => `Brothers and sisters of ${n} students`, u:"siblings", lo:0, hi:6, floor:0, sm:true },
    { id:"homework", t:n => `Hours of homework last week for ${n} students`, u:"h", lo:1, hi:10, floor:0, sm:true }
  ];
  const CTXI = {}; CTX.forEach(c => { CTXI[c.id] = c; });
  /* two datasets to compare: names, unit, a centre range and how far each kind spreads */
  const PAIRS = [
    { id:"rice", t:n => `Two machines fill 500 g bags of rice. The masses of ${n} bags from each:`, a:"Machine A", b:"Machine B", u:"g", mLo:500, mHi:500, s1:2, s2:6, dm:3, floor:450 },
    { id:"hoops", t:n => `Points scored by two basketball players in ${n} games each.`, a:"Mia", b:"Jordan", u:"points", mLo:14, mHi:20, s1:3, s2:8, dm:4, floor:0 },
    { id:"route", t:n => `Minutes to get to school on two bus routes, on ${n} days each.`, a:"Route 21", b:"Route 34", u:"min", mLo:20, mHi:28, s1:2, s2:7, dm:4, floor:5 },
    { id:"classes", t:n => `Marks out of 20 for ${n} students in each of two Year 9 classes, on the same test.`, a:"9A", b:"9B", u:"marks", mLo:11, mHi:14, s1:2, s2:6, dm:3, floor:0, cap:20 },
    { id:"archers", t:n => `Points for ${n} arrows from each of two archers.`, a:"Archer 1", b:"Archer 2", u:"points", mLo:6, mHi:7, s1:1, s2:3, dm:2, floor:0, cap:10 },
    { id:"battery", t:n => `Hours that ${n} batteries of each of two brands lasted in a torch.`, a:"Brand X", b:"Brand Y", u:"h", mLo:12, mHi:16, s1:1, s2:4, dm:3, floor:1 },
    { id:"towns", t:n => `Maximum temperature on ${n} days in April in two towns.`, a:"Coastal town", b:"Inland town", u:"°C", mLo:22, mHi:25, s1:2, s2:6, dm:3 },
    { id:"swim", t:n => `Seconds for two swimmers to swim 50 m, in ${n} races each.`, a:"Lena", b:"Sam", u:"s", mLo:33, mHi:37, s1:1, s2:3, dm:2, floor:20 }
  ];
  const PAIRI = {}; PAIRS.forEach(p => { PAIRI[p.id] = p; });

  /* ---------------- making data ---------------- */
  const tally = v => { const c = {}; v.forEach(x => { c[x] = (c[x] || 0) + 1; }); return c; };
  const maxRep = v => Math.max(...Object.values(tally(v)));
  /* n whole numbers m + d with d in [dLo, dHi] and the d adding to 0, so the mean is exactly m */
  function aroundMean(n, m, dLo, dHi, lo, hi, rep){
    for(let tries = 0; tries < 500; tries++){
      const d = Array.from({ length:n }, () => rnd(dLo, dHi));
      let D = sum(d), guard = 0;
      while(D !== 0 && guard++ < 600){
        const i = rnd(0, n - 1);
        if(D > 0 && d[i] > dLo){ d[i]--; D--; } else if(D < 0 && d[i] < dHi){ d[i]++; D++; }
      }
      if(D !== 0) continue;
      const v = d.map(x => m + x);
      if(Math.min(...v) < lo || Math.max(...v) > hi) continue;
      const width = dHi - dLo + 1;
      if(new Set(v).size < Math.min(4, n - 1, width)) continue;
      if(maxRep(v) > Math.max(rep || 3, Math.ceil(n / width) + 1)) continue;
      return shuffle(v);
    }
    return null;
  }
  const nFor = (size, tab) => tab === 4 ? (size === "more" ? rnd(7, 8) : rnd(5, 6)) : size === "more" ? rnd(8, 12) : rnd(5, 8);
  /* one dataset: whole-number mean ("whole") or a mean that is not a whole number ("dec") */
  function oneSet(c, n, kind){
    const lo = c.lo, hi = c.hi, w = hi - lo;
    for(let t = 0; t < 60; t++){
      const sL = Math.max(1, Math.round(w * (.15 + Math.random() * .3))), sR = Math.max(1, Math.round(w * (.15 + Math.random() * .3)));
      const m = rnd(lo + sL, Math.max(lo + sL, hi - sR));
      let v = aroundMean(n, m, -sL, sR, lo, hi);
      if(!v) continue;
      if(kind === "dec"){
        const i = rnd(0, n - 1), d = v[i] < hi ? 1 : -1;
        v[i] += d;
        if(sum(v) % n === 0 || maxRep(v) > 3) continue;
      }
      return v;
    }
    return null;
  }
  /* the value that moves far away (tab 1): the biggest goes further up, or (with a cap) the smallest goes further down */
  function farOf(a, c){
    const n = a.length, s = sortN(a), w = Math.max(2, s[n - 1] - s[0]), tot = sum(a);
    const upOk = !c || c.cap == null || s[n - 1] + w * 1.2 <= c.cap;
    if(upOk){
      const from = s[n - 1], i = a.indexOf(from), rest = tot - from;
      for(let v = from + Math.max(4, Math.round(w * 1.2)); v <= from + Math.max(14, Math.round(w * 3)); v++) if((rest + v) % n === 0) return { i, from, v };
      return { i, from, v:from + Math.max(4, Math.round(w * 1.5)) };
    }
    const from = s[0], i = a.indexOf(from), rest = tot - from, fl = c && c.floor != null ? c.floor : -1e9;
    for(let v = from - Math.max(3, Math.round(w)); v >= Math.max(fl, from - Math.max(12, w * 3)); v--) if((rest + v) % n === 0) return { i, from, v };
    return { i, from, v:Math.max(fl, from - Math.max(3, Math.round(w))) };
  }
  /* two datasets of the same size (tab 3) */
  function pairSets(p, n, kind){
    for(let t = 0; t < 200; t++){
      const k = kind === "mix" ? (Math.random() < .5 ? "same" : "diff") : kind;
      const m = rnd(p.mLo, p.mHi), lo = p.floor != null ? p.floor : -1e9, hi = p.cap != null ? p.cap : 1e9;
      const small = Math.max(1, p.s1 - (Math.random() < .4 ? 1 : 0)), big = p.s2 + (Math.random() < .3 ? 1 : 0);
      let mA = m, mB = m;
      if(k === "diff"){ const dm = Math.max(1, p.dm + rnd(-1, 1)); if(Math.random() < .5) mA = m + dm; else mB = m + dm; }
      const A = aroundMean(n, mA, -small, small, lo, hi, 3), B = aroundMean(n, mB, -big, big, lo, hi, 3);
      if(!A || !B) continue;
      const sA = sdPop(A), sB = sdPop(B);
      if(Math.max(sA, sB) / Math.max(.01, Math.min(sA, sB)) < 1.5) continue;
      return Math.random() < .5 ? { A, B, k } : { A:B, B:A, k };
    }
    return null;
  }
  /* small data for working σ out by hand (tab 4): a whole-number mean, short deviations; "exact": σ comes out exactly */
  function workSet(c, n, kind){
    for(let t = 0; t < 4000; t++){
      const m = rnd(Math.max(c.lo + 2, 3), Math.max(c.lo + 3, Math.min(c.hi - 2, 9)));
      const v = aroundMean(n, m, -4, 4, c.floor != null ? c.floor : 0, 99, 3);
      if(!v) continue;
      const d = v.map(x => x - m);
      if(sum(d.map(Math.abs)) > 20 || Math.max(...d.map(Math.abs)) > 5) continue;
      const avg = sum(d.map(x => x * x)) / n, sd = Math.sqrt(avg);
      const exact = isInt(sd * 2) && sd > 0;
      if(kind === "exact" && !exact) continue;
      if(kind === "any" && exact && Math.random() < .5) continue;
      return v;
    }
    return null;
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "Mixed"], ["whole", "The mean is a whole number"], ["dec", "The mean has a decimal"]],
    2:[["mix", "Mixed"], ["whole", "The mean is a whole number"], ["dec", "The mean has a decimal"]],
    3:[["mix", "Mixed"], ["same", "The same mean, different spreads"], ["diff", "Different means"]],
    4:[["mix", "Mixed"], ["exact", "σ comes out exactly"], ["any", "σ needs rounding"]]
  };
  function makeQ(tab, kind, opt){
    opt = opt || {};
    const size = opt.size || "few", num = opt.ctx === "num";
    if(tab === 3){
      let p = pick(PAIRS), n = Math.min(10, nFor(size, 3)), r = pairSets(p, n, kind);
      for(let t = 0; t < 8 && !r; t++){ p = pick(PAIRS); r = pairSets(p, n, kind); }
      if(!r) return null;
      return { tab, kind:r.k, pair:p.id, A:r.A, B:r.B, num };
    }
    const pool = CTX.filter(c => tab === 4 ? c.sm : true);
    const c = pick(pool), n = nFor(size, tab);
    if(tab === 4){
      const k = kind === "mix" ? (Math.random() < .55 ? "exact" : "any") : kind;
      const v = workSet(c, n, k);
      return v ? { tab, kind:k, ctx:c.id, data:v, num } : null;
    }
    const k = kind === "mix" ? (Math.random() < .7 ? "whole" : "dec") : kind;
    const v = oneSet(c, n, k);
    return v ? { tab, kind:k, ctx:c.id, data:v, num } : null;
  }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, kind:"whole", ctx:"goals", data:[4, 2, 11, 5, 3, 4, 6] }),
    2:() => ({ tab:2, kind:"whole", ctx:"bus", data:[4, 1, 7, 5, 3, 10, 6, 4] }),
    3:() => ({ tab:3, kind:"same", pair:"rice", A:[499, 501, 500, 498, 502, 500, 500], B:[494, 506, 500, 497, 503, 500, 500] }),
    4:() => ({ tab:4, kind:"exact", ctx:"homework", data:[4, 2, 5, 4, 9, 7, 4, 5] })
  };
  function statsOf(a){
    const n = a.length, s = sortN(a), m = mean(a);
    return { a, n, s, m, sd:sdPop(a), sx:sdSamp(a), md:median(a), dev:a.map(x => r10(x - m)), tot:r10(sum(a)), min:s[0], max:s[n - 1] };
  }
  function ctxOf(q){
    if(q.own) return { t:() => q.own.what || "Your data", u:q.own.unit || "", lo:Math.min(...(q.data || q.A)), hi:Math.max(...(q.data || q.A)), own:true };
    if(q.tab === 3) return PAIRI[q.pair];
    return CTXI[q.ctx];
  }
  function derive(q){
    const c = ctxOf(q), R = { tab:q.tab, c, u:q.num && !q.own ? "" : (c.u || "") };
    if(q.tab === 3){
      R.A = statsOf(q.A); R.B = statsOf(q.B);
      R.an = q.own ? (q.own.a || "A") : q.num ? "A" : c.a; R.bn = q.own ? (q.own.b || "B") : q.num ? "B" : c.b;
      R.same = Math.abs(R.A.m - R.B.m) < 1e-9;
      R.cons = R.A.sd < R.B.sd ? "A" : "B";
      R.high = R.same ? null : R.A.m > R.B.m ? "A" : "B";
      return R;
    }
    Object.assign(R, statsOf(q.data));
    if(q.tab === 1){
      R.far = farOf(q.data, q.own || q.num ? null : c);
      const fd = q.data.slice(); fd[R.far.i] = R.far.v;
      R.F = statsOf(fd);
    }
    if(q.tab === 2){
      R.inside = q.data.filter(x => Math.abs(x - R.m) <= R.sd + 1e-9).length;
    }
    if(q.tab === 4){
      R.sq = R.dev.map(d => r10(d * d)); R.sqTot = r10(sum(R.sq)); R.avg = r10(R.sqTot / R.n);
    }
    return R;
  }
  function okQ(q){
    const a = q.tab === 3 ? q.A.concat(q.B) : q.data;
    if(!a || a.length < 3) return { ok:false, msg:"At least 3 values, please." };
    if(a.some(x => !isFinite(x))) return { ok:false, msg:"Numbers only, please." };
    return { ok:true };
  }
  const qSig = q => q.tab + "|" + (q.tab === 3 ? q.A.join(",") + "/" + q.B.join(",") : q.data.join(","));

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:true, far:true, med:true, inside:true, sent:true, tech:true, z:false, dp:2 },
    q:null, R:null, step:0, pr:1, tw:null, guess:null, gw:null, vote:null, picks:null, chip:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 2;

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const UN = u => u ? `<span class="un">${u}</span>` : "";
  const NU = (s, u) => `${NUM(s)}${UN(u)}`;
  const uw = (R, s) => R.u ? `${s} ${R.u}` : s;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SIG = `<i class="lv">σ</i>`;
  const listJoin = (a, op) => a.join(op || " + ");
  const devStr = d => (d > 0 ? "+" : "") + vs(d);
  const sorted = R => R.s.map(vs);

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], dp = DP();
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1){
      const ms = mshow(R.m), m = HIDE("v:mean", ms.s);
      add("plot", "The dot plot", "Each value is a dot on the number line. Equal values stack up.");
      if(S.set.pred){
        add("guess", "Predict first", "Where would the number line balance, like a seesaw? Drag the pink triangle to your guess (or use ↑ and ↓).", { live:true, dur:700 });
        add("letgo", "Let it go", "", { dur:1500, dyn:"letgo" });
      }
      add("bal", "The balance point", `The number line balances at ${m}. The balance point of the data is called the mean.`, { dur:1500, w:[`balance point ${ms.eq} ${NUM(m)}`] });
      const L = R.dev.filter(d => d < 0).map(d => -d), Rt = R.dev.filter(d => d > 0);
      const lS = mshow(sum(L)).s, rS = mshow(sum(Rt)).s;
      add("arrows", "Distances from the balance point", "An arrow from the balance point to each dot: some point left, some point right. The longer the arrow, the further the dot is from the mean.", { dur:1300 });
      add("line", "Left against right", `Line the arrows up. To the left: ${listJoin(L.map(vs))} = ${lS}. To the right: ${listJoin(Rt.map(vs))} = ${rS}. They are equal, and that is why it balances.`,
        { dur:1700, w:[`left: ${listJoin(L.map(vs))} = ${NUM(lS)}`, `right: ${listJoin(Rt.map(vs))} = ${NUM(rS)}`] });
      add("mean", "Work it out", `The mean shares the total out equally: add the values and divide by how many there are. ${vs(R.tot)} ÷ ${R.n} ${ms.eq} ${m}.`,
        { w:[`mean = (${listJoin(q.data.map(vs))}) ÷ ${R.n}`, `${ms.eq} ${NUM(vs(R.tot))} ÷ ${R.n} ${ms.eq} ${NUM(m)}`] });
      if(S.set.far){
        const f = R.far, fm = mshow(R.F.m), md = mshow(R.md);
        const dir = f.v > f.from ? "right" : "left";
        add("far", "One far value", `Change ${vs(f.from)} to ${vs(f.v)}: the balance point moves ${dir}, from ${m} to ${HIDE("v:mean2", fm.s)}.` + (S.set.med ? ` The median (the middle value) stays at ${md.s}: one far value pulls the mean but not the median.` : ""),
          { dur:1900, w:[`${vs(f.from)} → ${vs(f.v)}: mean = ${NUM(vs(R.F.tot))} ÷ ${R.n} ${fm.eq} ${NUM(fm.s)}`].concat(S.set.med ? [`median = ${NUM(md.s)} (it doesn't move)`] : []) });
      }
      const Z = S.set.far ? R.F : R, zL = mshow(sum(Z.dev.filter(d => d < 0).map(d => -d))).s;
      add("zero", "Why we need another measure", `With their directions, the arrows always add to 0: ${MINUS}${zL} + ${zL} = 0. So the average arrow is always 0, however spread out the data is. Tab 2 measures spread another way: the standard deviation. (Drag a dot to see the balance point move.)`,
        { dur:1500, w:[`${MINUS}${NUM(zL)} + ${NUM(zL)} = 0`, { note:"the average arrow is always 0" }] });
    } else if(q.tab === 2){
      const ms = mshow(R.m), m = HIDE("v:mean", ms.s), sd = show(R.sd, dp), sds = HIDE("v:sd", sd.s);
      add("plot", "The dot plot and the mean", `The data balances at the mean, ${m}${R.u ? " " + R.u : ""}.`, { w:[`mean = ${NUM(vs(R.tot))} ÷ ${R.n} ${ms.eq} ${NUM(m)}`] });
      if(S.set.pred) add("guess", "Predict first", "About how far is a typical dot from the mean? Drag to stretch the pink bracket (or use ↑ and ↓).", { live:true, dur:700 });
      const dist = R.dev.map(d => vs(Math.abs(d)));
      add("dist", "Distances from the mean", `Some dots are close to the mean and some are far away: ${listJoin(dist, ", ")}.`, { dur:1300, w:[`distances: ${dist.join(", ")}`] });
      add("sd", "The standard deviation", `The standard deviation is a typical distance from the mean: σ ${sd.eq} ${uw(R, sds)}. The purple band is one standard deviation either side of the mean.`, { dur:1500, dyn:"sd",
        w:[`${SIG} ${sd.eq} ${NU(sds, R.u)}`, { note:"a calculator's σx, or a spreadsheet's STDEV.P" }] });
      if(S.set.inside){
        const lo = show(R.m - R.sd, dp).s, hi = show(R.m + R.sd, dp).s;
        add("inside", "Inside the band", `${cap(word(R.inside))} of the ${R.n} values are within one standard deviation of the mean, from ${lo} to ${hi}.` + (R.inside / R.n >= .55 ? " Most of the data is close to the mean." : ""),
          { dur:1100, w:[`${R.inside} of ${R.n} within ${m} ± ${sds}`] });
      }
      add("play", "What changes σ?", "Try a change, or drag a dot. Watch the mean and the standard deviation.", { live:true, dur:700, w:[{ live:true }] });
    } else if(q.tab === 3){
      const A = R.A, B = R.B, mA = mshow(A.m), mB = mshow(B.m), sA = show(A.sd, dp), sB = show(B.sd, dp);
      const an = R.an, bn = R.bn, win = R.cons === "A" ? an : bn;
      add("plots", "Two dot plots, one scale", "Both datasets on the same number line, so they can be compared.");
      if(S.set.pred) add("guess", "Predict first", "Which looks more spread out? Choose one.", { live:true });
      add("means", "The means", R.same ? `Both means are ${HIDE("v:mean", mA.s)}: on average they are the same.` :
        `${an}: mean ${HIDE("v:meanA", mA.s)}. ${bn}: mean ${HIDE("v:meanB", mB.s)}. On average ${R.high === "A" ? an : bn} is higher.`,
        { dur:1400, w:[`<span class="wt">${an}</span>mean ${mA.eq} ${NUM(HIDE("v:meanA", mA.s))}`, `<span class="wt">${bn}</span>mean ${mB.eq} ${NUM(HIDE("v:meanB", mB.s))}`] });
      add("sds", "The standard deviations", `${an}: σ ${sA.eq} ${HIDE("v:sdA", sA.s)}. ${bn}: σ ${sB.eq} ${HIDE("v:sdB", sB.s)}. The smaller standard deviation means the data is closer to its mean, so ${win} is more consistent.`, { dur:1500, dyn:"sds",
        w:[`<span class="wt">${an}</span>${SIG} ${sA.eq} ${NU(HIDE("v:sdA", sA.s), R.u)}`, `<span class="wt">${bn}</span>${SIG} ${sB.eq} ${NU(HIDE("v:sdB", sB.s), R.u)}`] });
      if(S.set.sent){
        add("say", "Say it in a sentence", "Click each gap to choose the word that fits.", { live:true });
        add("sent", "The sentence", R.same ? "The means say which is higher on average (here, neither). The standard deviations say which is more consistent." : "The means say which is higher on average. The standard deviations say which is more consistent.",
          { dur:1100, w:[{ sentence:true }] });
      }
    } else {
      const ms = mshow(R.m), m = HIDE("v:mean", ms.s), sd = show(R.sd, dp), sds = HIDE("v:sd", sd.s), avg = mshow(R.avg);
      const big = R.dev.reduce((b, d) => Math.abs(d) > Math.abs(b) ? d : b, 0);
      add("mean", "The mean", `Add the values and share the total equally: ${vs(R.tot)} ÷ ${R.n} ${ms.eq} ${m}.`, { w:[`mean = ${NUM(vs(R.tot))} ÷ ${R.n} ${ms.eq} ${NUM(m)}`] });
      add("dev", "The deviations", `Each value take away the mean: ${listJoin(R.dev.map(devStr), ", ")}. They add to 0, so we can't just average them.`,
        { dur:1400, w:[`deviations: ${R.dev.map(devStr).join(", ")}`] });
      add("sq", "Square each one", `Square each deviation: draw a square with that side. Squaring makes every one positive, and makes a far value count much more: (${devStr(big)})² = ${vs(big * big)}.`,
        { dur:2000, w:[`squares: ${R.sq.map(vs).join(", ")}`] });
      add("tot", "Add them up", `The squares add to ${vs(R.sqTot)}.`, { dur:900, w:[`${listJoin(R.sq.map(vs))} = ${NUM(vs(R.sqTot))}`] });
      add("share", "Share them out equally", `Share ${vs(R.sqTot)} equally between the ${R.n} values: ${vs(R.sqTot)} ÷ ${R.n} ${avg.eq} ${avg.s} each.`,
        { dur:1700, w:[`${NUM(vs(R.sqTot))} ÷ ${R.n} ${avg.eq} ${NUM(avg.s)}`] });
      add("side", "Its side is the standard deviation", `A square with area ${avg.s} has side √${avg.s} ${sd.eq} ${sds}: the standard deviation. Mark it either side of the mean.`,
        { dur:1900, w:[`${SIG} = ${RAD(avg.s)} ${sd.eq} ${NU(sds, R.u)}`] });
      if(S.set.tech){
        const sx = show(R.sx, dp);
        add("tech", "With digital tools", `A spreadsheet's STDEV.P, or a calculator's σx, does all of this in one go: ${sds}. A calculator's sx divides by ${R.n - 1} instead of ${R.n} and gives ${sx.s}: that one is for samples, met in Stage 6.`,
          { dur:1200, w:[`<span class="fn">=STDEV.P(A1:${String.fromCharCode(64 + Math.min(R.n, 26))}1)</span> → ${NUM(sds)}`, { note:`calculator: σx ${sd.eq} ${sds} (not sx ${sx.eq} ${sx.s})` }] });
      }
      if(S.set.z){
        const far = R.s[R.n - 1], gap = r10(far - R.m), z = show(gap / R.sd, 2);
        add("z", "How many σ from the mean?", `${vs(far)} is ${vs(gap)} above the mean: ${vs(gap)} ÷ ${sds} ${z.eq} ${z.s} standard deviations.`,
          { dur:1300, w:[`${NUM(vs(gap))} ÷ ${NUM(sds)} ${z.eq} ${NUM(z.s)}`] });
      }
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : h.note ? { h:h.note, s:i, cls:"noteL" } : h.live ? { live:true, s:i } : { sentence:true, s:i })));
  }
  /* the tips that depend on where the class put its guess */
  function tipOf(s){
    const R = S.R, dp = DP();
    if(s.dyn === "letgo"){
      const g = S.guess == null ? guessDefault() : S.guess, tq = torque(S.q.data, g);
      if(Math.abs(tq) < 1e-6) return "It balances: the guess is the balance point.";
      const dir = tq > 0 ? "right" : "left";
      return `It tips to the ${dir}: the dots pull harder on the ${dir} of ${vs(g)}. The balance point is further ${dir}.`;
    }
    if(s.dyn === "sd" && S.set.pred && S.gw != null){
      const sd = show(R.sd, dp);
      return s.tip + ` Our guess was ${vs(S.gw)}: ` + (Math.abs(S.gw - R.sd) <= R.sd * .2 ? "close." : S.gw > R.sd ? "a little more than σ." : "a little less than σ.");
    }
    if(s.dyn === "sds" && S.set.pred && S.vote){
      const R2 = S.R, more = R2.cons === "A" ? "B" : "A", ok = S.vote === more;
      return s.tip + (ok ? " Our prediction was right." : " Compare with our prediction.");
    }
    return s.tip;
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 11h20"/><path d="M12 11l-3.5 7h7z"/><circle cx="5" cy="8" r="1.6"/><circle cx="9" cy="8" r="1.6"/><circle cx="18" cy="8" r="1.6"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17h20"/><rect x="7" y="6" width="10" height="9" rx="1" fill="currentColor" opacity=".22"/><path d="M12 4v13"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h20M2 19h20"/><circle cx="12" cy="6" r="1.4"/><circle cx="4" cy="16" r="1.4"/><circle cx="20" cy="16" r="1.4"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="8" height="8" rx=".8"/><rect x="13" y="15" width="4" height="4" rx=".6"/><path d="M3 6h18"/></svg>`
  };
  const TAG = { 1:"The mean", 2:"Standard deviation", 3:"Compare", 4:"Work it out" };
  const chips = a => a.map(x => `<span class="chip">${vs(x)}</span>`).join("");
  function cardParts(){
    const q = S.q, R = S.R;
    const what = q.num && !q.own ? `These ${R.n || R.A.n} numbers` : R.c.t(R.n || R.A.n);
    const unit = R.u ? `<div class="qUnit">in ${R.u === "°C" ? "degrees Celsius (°C)" : R.u}</div>` : "";
    if(q.tab === 3){
      const head = q.num && !q.own ? "Two sets of numbers" : R.c.t(R.A.n);
      return { t:"Which is more consistent?", s:"Compare the means and the standard deviations", slot:head + `<div class="qData"><span class="who">${R.an}</span>${chips(q.A)}<span class="who">${R.bn}</span>${chips(q.B)}</div>` + unit, word:true,
        note:"Which is higher on average, and which is more consistent?" };
    }
    const T = { 1:["Where does it balance?", "The mean as a balance point", "Where would a number line with these dots on it balance?"],
      2:["How spread out is it?", "A typical distance from the mean", "About how far is a typical value from the mean?"],
      4:["How is σ worked out?", "Square, share, take the side", "Work out the standard deviation step by step."] }[q.tab];
    return { t:T[0], s:T[1], slot:what + `<div class="qData">${chips(q.data)}</div>` + unit, word:true, note:T[2] };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. Values sit on a number line whose window (the
     camera) is a sprite too. In tab 1 the number line is a beam that tips about its support.
     ===================================================================== */
  const G = { W:800, H:500, u:16, x0:30, w:740, cam:{ L:0, R:10 }, dots:[] };
  const COL = { dot:"#2563eb", mean:"#c2410c", med:"#15803d", sd:"#7c3aed", est:"#db2777", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8",
    line:"#334155", beam:"#475569", faint:"#cbd5e1", ans:"#15803d" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(260, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 27) * fz;
    G.x0 = Math.max(G.u * 1.6, W * .05); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const X = v => G.x0 + (v - G.cam.L) / (G.cam.R - G.cam.L) * G.w;
  const PPU = () => G.w / (G.cam.R - G.cam.L);
  const BT = () => G.u * .42;

  /* ---------------- text: ^{…} index, [o]…[/] orange, [p] purple, [g] green, [b] blue, [m] muted, [e] pink ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.mean, p:COL.sd, g:COL.med, b:COL.dot, m:COL.soft, e:COL.est, k:COL.ink };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[opgbmek]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[opgbmek/]\]/g, "").length;
  const txW = (s, fs, cls) => visLen(s) * fs * (cls === "ui" ? .58 : .53);

  /* ---------------- the window on the number line ---------------- */
  function camFor(vals, minW){
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max(1, (hi - lo) * .1);
    lo -= pad; hi += pad;
    const mw = minW || 8;
    if(hi - lo < mw){ const c = (lo + hi) / 2; lo = c - mw / 2; hi = c + mw / 2; }
    return { L:Math.floor(lo), R:Math.ceil(hi) };
  }
  /* each dot's stack level: equal values pile up in the order they come */
  function stacks(a){ const seen = {}; return a.map(x => { const k = String(r10(x)); const l = seen[k] || 0; seen[k] = l + 1; return l; }); }
  const maxStack = a => Math.max(...stacks(a)) + 1;
  function dotR(ppu, levels, room){ return clamp(Math.min(ppu * .42, G.u * .62, room / (levels * 2.2)), 3, 24); }
  /* the beam's tilt, in degrees: the dots' pull either side of the support, as a share of the most it could be */
  function torque(a, f){ return r10(sum(a.map(x => x - f))); }
  function tiltOf(a, f, cam){ const t = torque(a, f), most = a.length * (cam.R - cam.L) / 2; return clamp(t / most * 30, -9, 9); }
  const guessDefault = () => { const s = S.R; return Math.round((s.min + s.max)) / 2; };

  /* ---------------- tab 1: the balance point ---------------- */
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  function vPlan(top0, lift){
    const u = G.u, bt = BT();
    const beamY = G.H - u * 3.05 - (lift || 0);
    return { top:top0 || 0, labY:(top0 || 0) + u * 1.05, beamY, beamTop:beamY - bt / 2 };
  }
  function scene1(k){
    const q = S.q, R = S.R, u = G.u, sp = [];
    const farOn = atS(k, "far"), D = farOn ? R.F : R, data = D.a;
    const cam = S.camLock || (farOn ? camFor(R.F.a.concat(R.a)) : camFor(R.a));
    sp.push({ t:"cam", k:"cam", L:cam.L, R:cam.R });
    const ppu = G.w / (cam.R - cam.L), P = vPlan(0, u * 1.1), lev = stacks(data), ml = Math.max(...lev) + 1;
    const r = dotR(ppu, ml, (P.beamTop - P.labY) * .42), dH = ml * 2.2 * r;
    const level = atS(k, "bal");
    const g = S.guess == null ? guessDefault() : S.guess;
    const fx = level ? D.m : g;
    let ang = level || !atS(k, "letgo") ? 0 : tiltOf(data, g, cam);
    if(ang){
      /* the end that sinks must stay on the board */
      const gx = G.x0 + (g - cam.L) * ppu, far = Math.max(gx - (G.x0 - u * .5), (G.x0 + G.w + u * .5) - gx);
      const room = Math.max(u * .5, G.H - P.beamY - BT() - u * .25), mx = Math.atan(room / far) * 180 / Math.PI;
      ang = clamp(ang, -mx, mx);
    }
    sp.push({ t:"beam", k:"beam", y:P.beamY, fx, ang, u:R.u });
    sp.push({ t:"ground", k:"ground", y:P.beamY + BT() / 2 + u * 1.45 });
    /* held level at both ends until we let go */
    if(!atS(k, "letgo")) sp.push({ t:"sup", k:"sup", y:P.beamY });
    if(atS(k, "guess")) sp.push({ t:"tri", k:"gtri", ex:g, y:P.beamY, c:COL.est, o:level ? .3 : 1, z:0 });
    if(level) sp.push({ t:"tri", k:"ftri", ex:D.m, y:P.beamY, c:COL.mean, z:0 });
    if(isS(k, "guess") || isS(k, "letgo")) sp.push({ t:"tx", k:"glab", ex:g, y:P.labY + u * .2, h:`our guess: ${vs(g)}`, fs:u * .82, cls:"ui", c:COL.est, z:2 });
    /* the dots */
    data.forEach((x, i) => sp.push({ t:"dot", k:"d" + i, ex:x, y:P.beamTop - r - lev[i] * 2.2 * r, r, rot:1 }));
    if(level){
      const ms = mshow(D.m);
      sp.push({ t:"vl", k:"mline", ex:D.m, y1:P.labY + u * .45, y2:P.beamTop, c:COL.mean, dash:"5 5", z:0 });
      sp.push({ t:"tx", k:"mlab", ex:D.m, y:P.labY, h:atS(k, "mean") ? `mean ${HIDE("v:mean", ms.s)}` : `balance point ${HIDE("v:mean", ms.s)}`, fs:u * .92, cls:"ui", c:COL.mean, z:2, side:0 });
    }
    if(farOn && S.set.med){
      const md = mshow(R.md);
      sp.push({ t:"vl", k:"medline", ex:R.md, y1:P.labY + u * .45, y2:P.beamTop, c:COL.med, dash:"2 4", z:0 });
      sp.push({ t:"tx", k:"medlab", ex:R.md, y:P.labY, h:`median ${md.s}`, fs:u * .92, cls:"ui", c:COL.med, z:2 });
    }
    /* the arrows: one row each, then lined up left and right */
    const showArr = atS(k, "arrows") && !(farOn && !atS(k, "zero"));
    if(showArr){
      const order = D.a.map((x, i) => i).filter(i => Math.abs(D.dev[i]) > 1e-9).sort((a, b) => D.a[a] - D.a[b]);
      const top = P.labY + u * 1.0, bot = P.beamTop - dH - u * .8, rowH = Math.min(u * 1.05, Math.max(u * .55, (bot - top) / Math.max(1, order.length)));
      const chainY = P.beamTop - dH - u * .9, lined = atS(k, "line");
      const chainL = order.filter(i => D.dev[i] < 0).sort((a, b) => D.dev[a] - D.dev[b]), chainR = order.filter(i => D.dev[i] > 0).sort((a, b) => D.dev[b] - D.dev[a]);
      /* lined up end to end from the balance point; shrunk (the same for both sides) when they would run off the line */
      const half = sum(chainR.map(i => D.dev[i])) || 1, mX = X(D.m);
      const roomL = (mX - (G.x0 - u * .2)) / ppu, roomR = ((G.x0 + G.w + u * .2) - mX) / ppu;
      const sc = Math.min(1, roomL / half, roomR / half);
      let accL = D.m, accR = D.m;
      const pos = {};
      chainL.forEach(i => { pos[i] = [accL, accL + D.dev[i] * sc]; accL += D.dev[i] * sc; });
      chainR.forEach(i => { pos[i] = [accR, accR + D.dev[i] * sc]; accR += D.dev[i] * sc; });
      if(lined && sc < .985) sp.push({ t:"tx", k:"shrunk", x:G.x0, a:"start", y:G.H - u * .35, h:`(drawn at ${Math.round(sc * 100)}% size to fit)`, fs:u * .62, cls:"ui", c:COL.muted, z:2 });
      order.forEach((i, j) => {
        const y = lined ? chainY : top + j * rowH + rowH * .5;
        const [e1, e2] = lined ? pos[i] : [D.m, D.a[i]];
        sp.push({ t:"arr", k:"a" + i, ex1:e1, ex2:e2, y, lab:lined ? vs(Math.abs(D.dev[i])) : "", rot:1 });
      });
      if(lined){
        const lS = mshow(sum(chainL.map(i => -D.dev[i]))).s, rS = mshow(sum(chainR.map(i => D.dev[i]))).s;
        sp.push({ t:"tx", k:"lsum", ex:accL, y:chainY - u * 1.75, h:`left ${lS}`, fs:u * .86, cls:"ui", c:COL.sd, a:"start", z:2 });
        sp.push({ t:"tx", k:"rsum", ex:accR, y:chainY - u * 1.75, h:`right ${rS}`, fs:u * .86, cls:"ui", c:COL.sd, a:"end", z:2 });
        if(atS(k, "zero")) sp.push({ t:"tx", k:"zsum", ex:D.m, y:chainY - u * 2.95, h:`${MINUS}${lS} + ${rS} = 0`, fs:u * 1.05, cls:"mt", c:COL.ink, z:2 });
      }
    }
    if(farOn){
      const f = R.far;
      sp.push({ t:"ring", k:"farring", ex:f.v, y:P.beamTop - r - lev[f.i] * 2.2 * r, r:r * 1.55, c:COL.est, rot:1, o:atS(k, "zero") ? 0 : 1 });
    }
    return sp;
  }

  /* ---------------- tab 2: the typical distance ---------------- */
  function scene2(k){
    const R = S.R, u = G.u, sp = [], data = R.a, play = atS(k, "play");
    const cam = S.camLock || camFor(data.concat(R.m - R.sd, R.m + R.sd));
    sp.push({ t:"cam", k:"cam", L:cam.L, R:cam.R });
    const ppu = G.w / (cam.R - cam.L), P = vPlan(play ? Math.max(u * 2.6, (G.playH || 0) + u * .5) : 0), lev = stacks(data), ml = Math.max(...lev) + 1;
    const r = dotR(ppu, ml, (P.beamTop - P.labY) * .36), dH = ml * 2.2 * r;
    const ms = mshow(R.m), stackTop = P.beamTop - dH;
    sp.push({ t:"beam", k:"beam", y:P.beamY, fx:R.m, ang:0, u:R.u });
    sp.push({ t:"ground", k:"ground", y:P.beamY + BT() / 2 + u * 1.45 });
    sp.push({ t:"tri", k:"ftri", ex:R.m, y:P.beamY, c:COL.mean, z:0 });
    sp.push({ t:"vl", k:"mline", ex:R.m, y1:P.labY + u * .45, y2:P.beamTop, c:COL.mean, dash:"5 5", z:0 });
    sp.push({ t:"tx", k:"mlab", ex:R.m, y:P.labY, h:`mean ${HIDE("v:mean", ms.s)}`, fs:u * .92, cls:"ui", c:COL.mean, z:2 });
    const showSd = atS(k, "sd"), inS = atS(k, "inside");
    data.forEach((x, i) => {
      const out = inS && Math.abs(x - R.m) > R.sd + 1e-9;
      sp.push({ t:"dot", k:"d" + i, ex:x, y:P.beamTop - r - lev[i] * 2.2 * r, r, o:out ? .3 : 1, rot:1 });
    });
    if(showSd){
      const sd = show(R.sd, DP());
      sp.push({ t:"band", k:"band", ex1:R.m - R.sd, ex2:R.m + R.sd, y1:stackTop - u * .45, y2:P.beamTop, z:0 });
      sp.push({ t:"tx", k:"sdlab", ex:R.m, y:stackTop - u * .8, h:`σ ${sd.eq} ${HIDE("v:sd", sd.s)}`, fs:u * .95, cls:"mt", c:COL.sd, z:2 });
    }
    if(inS && !play) sp.push({ t:"tx", k:"inlab", ex:R.m + R.sd, y:stackTop - u * .8, h:`${R.inside} of ${R.n} inside`, fs:u * .82, cls:"ui", c:COL.sd, a:"start", dx:u * .5, z:2 });
    if(atS(k, "guess")){
      const gw = S.gw == null ? gwDefault() : S.gw;
      const y = stackTop - u * (showSd ? 2.0 : 1.2);
      sp.push({ t:"brk", k:"gbrk", ex1:R.m - gw, ex2:R.m + gw, y, c:COL.est, lab:`our guess: ${vs(gw)}`, o:play ? 0 : 1, z:2 });
    }
    if(atS(k, "dist") && !showSd){
      const order = data.map((x, i) => i).filter(i => Math.abs(R.dev[i]) > 1e-9).sort((a, b) => data[a] - data[b]);
      const top = P.labY + u * 1.0, bot = stackTop - u * 2.2, rowH = Math.min(u * 1.05, Math.max(u * .5, (bot - top) / Math.max(1, order.length)));
      order.forEach((i, j) => sp.push({ t:"arr", k:"a" + i, ex1:R.m, ex2:data[i], y:top + j * rowH + rowH * .5, lab:vs(Math.abs(R.dev[i])), rot:1 }));
    }
    return sp;
  }
  const gwDefault = () => Math.max(.5, Math.round((S.R.max - S.R.min) / 6 * 2) / 2);

  /* ---------------- tab 3: two datasets on one scale ---------------- */
  function scene3(k){
    const R = S.R, u = G.u, sp = [];
    const cam = camFor(R.A.a.concat(R.B.a));
    sp.push({ t:"cam", k:"cam", L:cam.L, R:cam.R });
    const ppu = G.w / (cam.R - cam.L), sent = atS(k, "say"), vote = isS(k, "guess");
    const top = vote ? u * 2.9 : u * .3, bottom = G.H - (sent ? u * 6.4 : u * .2), rowH = (bottom - top) / 2;
    const lv = [stacks(R.A.a), stacks(R.B.a)], ml = Math.max(...lv[0], ...lv[1]) + 1;
    const rows = [["A", R.A, R.an], ["B", R.B, R.bn]];
    const r = dotR(ppu, ml, Math.max(u * .9, Math.min(rowH * .42, rowH - u * 4.5)));
    rows.forEach(([key, D, name], j) => {
      const rt = top + j * rowH, beamY = rt + rowH - u * 2.75, beamTop = beamY - BT() / 2, dH = ml * 2.2 * r, stackTop = beamTop - dH;
      sp.push({ t:"beam", k:"beam" + key, y:beamY, fx:D.m, ang:0, u:R.u, small:true });
      sp.push({ t:"tx", k:"name" + key, x:G.x0, y:rt + u * 1.0, h:name, fs:u * .95, cls:"ui", c:COL.ink, a:"start", z:2, fixed:1 });
      D.a.forEach((x, i) => sp.push({ t:"dot", k:"d" + key + i, ex:x, y:beamTop - r - lv[j][i] * 2.2 * r, r }));
      if(atS(k, "means")){
        const ms = mshow(D.m);
        sp.push({ t:"tri", k:"ftri" + key, ex:D.m, y:beamY, c:COL.mean, s:.8, z:0 });
        sp.push({ t:"vl", k:"mline" + key, ex:D.m, y1:stackTop - u * .9, y2:beamTop, c:COL.mean, dash:"5 5", z:0 });
        sp.push({ t:"tx", k:"mlab" + key, ex:D.m, y:stackTop - u * 1.1, h:`mean ${HIDE("v:mean" + key, ms.s)}`, fs:u * .82, cls:"ui", c:COL.mean, z:2, avoidName:txW(name, u * .95, "ui") });
      }
      if(atS(k, "sds")){
        const sd = show(D.sd, DP());
        sp.push({ t:"band", k:"band" + key, ex1:D.m - D.sd, ex2:D.m + D.sd, y1:stackTop - u * .3, y2:beamTop, z:0 });
        sp.push({ t:"tx", k:"sdlab" + key, ex:D.m + D.sd, y:stackTop - u * .45, h:`σ ${sd.eq} ${HIDE("v:sd" + key, sd.s)}`, fs:u * .82, cls:"mt", c:COL.sd, a:"start", dx:u * .35, z:2 });
      }
    });
    return sp;
  }

  /* ---------------- tab 4: square, share, take the side ---------------- */
  /* the plot sits at the top; below it one workspace holds the deviations, which then drop and grow into squares */
  function plan4(){
    const R = S.R, u = G.u, n = R.n, gap = u * .55;
    const absD = R.dev.map(Math.abs), sumAbs = sum(absD), es = Math.sqrt(R.avg), maxSide = Math.max(Math.max(...absD), es, .5);
    const labY = u * 1.05, dotsRoom = u * 3.4;
    const beamY = labY + u * .9 + dotsRoom + BT() / 2, beamTop = beamY - BT() / 2;
    const wsTop = beamY + u * 2.7, trayY = G.H - u * 1.55, trayH = Math.max(u * 2, trayY - wsTop - u * 1.5);
    const rangeW = Math.max(8, R.max - R.min + 2);
    /* each square gets a slot at least wide enough for its caption, so two 0² squares never sit on each other */
    const capMin = u * 2.1;
    let ppu = Math.max(4, Math.min(G.w / rangeW, trayH / maxSide, (G.w - (n - 1) * gap) / Math.max(sumAbs, n * es, 1)));
    const fits = p => sum(absD.map(a => Math.max(a * p, capMin))) + (n - 1) * gap <= G.w;
    for(let t = 0; t < 40 && ppu > 4 && !fits(ppu); t++) ppu *= .95;
    const c = (R.min + R.max) / 2, half = G.w / ppu / 2;
    const rowH = Math.min(u * 1.0, Math.max(u * .55, (trayY - wsTop - u * 1.2) / Math.max(1, n)));
    return { gap, capMin, labY, dotsRoom, beamY, beamTop, wsTop, trayY, rowH, ppu, es, cam:{ L:c - half, R:c + half } };
  }
  function scene4(k){
    const R = S.R, u = G.u, sp = [], P = plan4(), n = R.n;
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    const lev = stacks(R.a), ml = Math.max(...lev) + 1, r = dotR(P.ppu, ml, P.dotsRoom), stackTop = P.beamTop - ml * 2.2 * r;
    const ms = mshow(R.m), sd = show(R.sd, DP()), avg = mshow(R.avg);
    sp.push({ t:"beam", k:"beam", y:P.beamY, fx:R.m, ang:0, u:R.u });
    sp.push({ t:"tri", k:"ftri", ex:R.m, y:P.beamY, c:COL.mean, s:.85, z:0 });
    sp.push({ t:"vl", k:"mline", ex:R.m, y1:P.labY + u * .45, y2:P.beamTop, c:COL.mean, dash:"5 5", z:0 });
    sp.push({ t:"tx", k:"mlab", ex:R.m, y:P.labY, h:`mean ${HIDE("v:mean", ms.s)}`, fs:u * .92, cls:"ui", c:COL.mean, z:2 });
    const zOn = atS(k, "z");
    R.a.forEach((x, i) => sp.push({ t:"dot", k:"d" + i, ex:x, y:P.beamTop - r - lev[i] * 2.2 * r, r, o:zOn && x !== R.max ? .35 : 1 }));
    /* the deviations, one row each (sorted by value); the tray holds the squares in the same order */
    const order = R.a.map((x, i) => i).sort((a, b) => R.a[a] - R.a[b] || a - b);
    const sides = order.map(i => Math.abs(R.dev[i]));
    const slot = sides.map(s => Math.max(s * P.ppu, P.capMin));
    const tw = sum(slot) + (n - 1) * P.gap;
    let tx0 = G.x0 + (G.w - tw) / 2;
    const tray = {}; order.forEach((i, j) => { const w = sides[j] * P.ppu; tray[i] = tx0 + (slot[j] - w) / 2 - (w < 1.5 ? 1 : 0); tx0 += slot[j] + P.gap; });
    const ew = n * P.es * P.ppu + (n - 1) * P.gap;
    let ex0 = G.x0 + (G.w - ew) / 2;
    const eq = {}; order.forEach(i => { eq[i] = ex0; ex0 += P.es * P.ppu + P.gap; });
    const mid = order[Math.floor((n - 1) / 2)];
    const inTray = atS(k, "sq"), shared = atS(k, "share"), sideOn = atS(k, "side"), tech = atS(k, "tech");
    order.forEach((i, j) => {
      if(!atS(k, "dev")) return;
      const d = R.dev[i], y = P.wsTop + u * .5 + j * P.rowH + P.rowH * .5;
      sp.push({ t:"arr", k:"a" + i, ex1:R.m, ex2:R.a[i], y, lab:d === 0 ? "" : devStr(d), o:inTray ? 0 : 1, sm:1 });
      const x1 = Math.min(R.m, R.a[i]), base = { t:"sq", k:"sq" + i, z:2 };
      if(!inTray) sp.push(Object.assign(base, { x:G.x0 + (x1 - P.cam.L) * P.ppu, yb:y, side:Math.abs(d), hf:0, o:0 }));
      else if(!shared) sp.push(Object.assign(base, { x:tray[i], yb:P.trayY, side:Math.abs(d), hf:1, lab:vs(R.sq[i]), lab2:`(${devStr(d)})²`, o:tech ? 0 : 1 }));
      else sp.push(Object.assign(base, { x:eq[i], yb:P.trayY, side:P.es, hf:1, lab:avg.s, hl:sideOn && i === mid ? 1 : 0, o:tech ? 0 : sideOn && i !== mid ? .45 : 1 }));
    });
    const topSq = P.trayY - Math.max(...sides, P.es) * P.ppu;
    if(atS(k, "tot") && !tech) sp.push({ t:"tx", k:"tot", x:G.W / 2, y:topSq - u * .75, h:shared ? `${vs(R.sqTot)} ÷ ${n} ${avg.eq} ${avg.s} each` : `total ${vs(R.sqTot)}`, fs:u * .95, cls:"ui", c:COL.sd, z:2 });
    const sx = eq[mid];
    if(sideOn){
      /* the side of the average square is σ: it lifts onto the number line, from the mean */
      sp.push({ t:"band", k:"band", ex1:R.m - R.sd, ex2:R.m + R.sd, y1:stackTop - u * .35, y2:P.beamTop, z:0 });
      sp.push({ t:"seg", k:"sig", x1:X2(R.m, P), x2:X2(R.m + R.sd, P), y:P.beamTop - u * .02, c:COL.sd, sw:u * .3, z:2 });
      sp.push({ t:"tx", k:"siglab", ex:R.m + R.sd, y:stackTop - u * .6, h:`σ ${sd.eq} ${HIDE("v:sd", sd.s)}`, fs:u * .95, cls:"mt", c:COL.sd, a:"start", dx:u * .3, z:2 });
      if(!tech) sp.push({ t:"seg", k:"sigsq", x1:sx, x2:sx + P.es * P.ppu, y:P.trayY + u * .05, c:COL.sd, sw:u * .3, z:2 });
    } else if(shared) sp.push({ t:"seg", k:"sig", x1:sx, x2:sx + P.es * P.ppu, y:P.trayY + u * .05, c:COL.sd, sw:u * .3, z:2, o:0 });
    if(zOn){
      const far = R.max;
      sp.push({ t:"arr", k:"zarr", ex1:R.m, ex2:far, y:P.wsTop + u * .9, lab:`${vs(r10(far - R.m))} = ${show((far - R.m) / R.sd, 2).s} σ`, c:COL.est, z:2 });
    }
    return sp;
  }
  const X2 = (v, P) => G.x0 + (v - P.cam.L) * P.ppu;

  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    return q.tab === 1 ? scene1(k) : q.tab === 2 ? scene2(k) : q.tab === 3 ? scene3(k) : scene4(k);
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "x2", "y1", "y2", "ex", "ex1", "ex2", "r", "o", "fs", "sw", "side", "hf", "yb", "fx", "ang", "s", "dx"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, B = sceneAt(k);
    if(S.chip){
      const keepR = S.R, keepL = S.camLock; S.R = S.chip.R0; S.camLock = S.chip.lock || null;
      const A = sceneAt(k); S.R = keepR; S.camLock = keepL;
      return blend(A, B, ease(clamp(S.chip.t, 0, 1)), false);
    }
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1), B, ease(S.pr), false);
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, halo){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function arrowHead(x, y, dir, sz, c){ return `<path d="M${(x - dir * sz).toFixed(1)} ${(y - sz * .62).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)} L${(x - dir * sz).toFixed(1)} ${(y + sz * .62).toFixed(1)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; }
  function drawBeam(s, o){
    const u = G.u, bt = BT() * (s.small ? .85 : 1), y = s.y, cam = G.cam, ppu = PPU();
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<rect x="${(G.x0 - u * .5).toFixed(1)}" y="${(y - bt / 2).toFixed(1)}" width="${(G.w + u).toFixed(1)}" height="${bt.toFixed(1)}" rx="${(bt / 2).toFixed(1)}" fill="${COL.beam}"/>`;
    const lab = Math.max(String(Math.round(cam.L)).length, String(Math.round(cam.R)).length);
    const need = lab * u * .5 + u * .9, CAND = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
    let ls = 1000; for(const c of CAND) if(c * ppu >= need){ ls = c; break; }
    const fsl = u * .78, ty = y + bt / 2, lo = clamp(1 - (Math.abs(s.ang || 0) - .25) / 1.2, 0, 1);
    if(ls > 1 && ppu >= 7){
      for(let v = Math.ceil(cam.L); v <= Math.floor(cam.R); v++){ if(v % ls === 0) continue; const x = X(v); h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .28).toFixed(1)}" stroke="${COL.soft}" stroke-width="1.3"/>`; }
    }
    const under = (G.tris || []).filter(t => Math.abs(t.y - y) < 1 && t.o > .35);
    for(let v = Math.ceil(cam.L / ls) * ls; v <= cam.R + 1e-9; v += ls){
      const x = X(v);
      h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .5).toFixed(1)}" stroke="${COL.line}" stroke-width="1.8"/>`;
      const lw = String(vs(v)).length * fsl * .3 + u * .82;
      const hide = under.some(t => Math.abs(t.x - x) < lw);
      if(!hide && lo > .01) h += oneText(x, ty + u * .5 + fsl * 1.05, vs(v), fsl, "middle", "mt", COL.line, lo, true);
    }
    if(s.u && lo > .01) h += oneText(G.x0 + G.w + u * .5, ty + u * .5 + fsl * 2.25, s.u, u * .72, "end", "ui", COL.muted, lo, true);
    return h + `</g>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    let xx = s.ex != null ? X(s.ex) : (s.x || 0);
    switch(s.t){
      case "beam": return drawBeam(s, o);
      case "ground": return `<line x1="${(G.x0 - u * .5).toFixed(1)}" y1="${s.y.toFixed(1)}" x2="${(G.x0 + G.w + u * .5).toFixed(1)}" y2="${s.y.toFixed(1)}" stroke="${COL.faint}" stroke-width="2" stroke-linecap="round" opacity="${o.toFixed(3)}"/>`;
      case "sup": {
        const bt = BT(), y1 = s.y + bt / 2, y2 = s.y + bt / 2 + u * 1.45, w = u * .7;
        return `<g opacity="${o.toFixed(3)}" fill="#94a3b8"><rect x="${(G.x0 - u * .45).toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${(y2 - y1).toFixed(1)}" rx="3"/><rect x="${(G.x0 + G.w + u * .45 - w).toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${(y2 - y1).toFixed(1)}" rx="3"/></g>`;
      }
      case "tri": {
        const bt = BT(), sc = s.s || 1, th = u * 1.45 * sc, hw = u * .82 * sc, y = s.y + bt / 2;
        return `<path d="M${xx.toFixed(1)} ${y.toFixed(1)} L${(xx - hw).toFixed(1)} ${(y + th).toFixed(1)} L${(xx + hw).toFixed(1)} ${(y + th).toFixed(1)} Z" fill="${s.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "dot": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || COL.dot}" stroke="#fff" stroke-width="1.6" opacity="${o.toFixed(3)}"/>`;
      case "ring": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-dasharray="4 3" opacity="${o.toFixed(3)}"/>`;
      case "vl": return `<line x1="${xx.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${xx.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c}" stroke-width="2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "arr": {
        const x1 = X(s.ex1), x2 = X(s.ex2), y = s.y, c = s.c || COL.sd, dir = x2 >= x1 ? 1 : -1, len = Math.abs(x2 - x1);
        if(len < 1) return "";
        const hs = Math.min(u * .42, len * .45);
        let h = `<g opacity="${o.toFixed(3)}"><line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x2 - dir * 1).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${s.sm ? 2.2 : 2.6}" stroke-linecap="round"/>` + arrowHead(x2, y, dir, hs, c);
        if(s.lab && len > txW(s.lab, u * .7, "ui") + 4) h += oneText((x1 + x2) / 2, y - u * .28, s.lab, u * .7, "middle", "ui", c, 1, true);
        return h + `</g>`;
      }
      case "band": {
        const x1 = X(s.ex1), x2 = X(s.ex2);
        return `<g opacity="${o.toFixed(3)}"><rect x="${Math.min(x1, x2).toFixed(1)}" y="${s.y1.toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${(s.y2 - s.y1).toFixed(1)}" fill="rgba(124,58,237,.13)"/>` +
          `<line x1="${x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${COL.sd}" stroke-width="2" stroke-dasharray="6 4"/>` +
          `<line x1="${x2.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${COL.sd}" stroke-width="2" stroke-dasharray="6 4"/></g>`;
      }
      case "dim": return "";
      case "brk": {
        const x1 = X(s.ex1), x2 = X(s.ex2), y = s.y, c = s.c, t = u * .42, xm = (x1 + x2) / 2;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M${x1.toFixed(1)} ${(y + t).toFixed(1)} V${y.toFixed(1)} H${x2.toFixed(1)} V${(y + t).toFixed(1)}"/><path d="M${xm.toFixed(1)} ${(y + t).toFixed(1)} V${y.toFixed(1)}"/></g>`;
        if(s.lab) h += oneText(xm, y - u * .38, s.lab, u * .8, "middle", "ui", c, o, true);
        return h;
      }
      case "seg": {
        const x1 = s.ex1 != null ? X(s.ex1) : s.x1, x2 = s.ex2 != null ? X(s.ex2) : s.x2;
        return `<line x1="${x1.toFixed(1)}" y1="${s.y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y.toFixed(1)}" stroke="${s.c}" stroke-width="${(s.sw || 4).toFixed(1)}" stroke-linecap="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "sq": {
        const ppu = PPU(), w = s.side * ppu, hgt = w * (s.hf == null ? 1 : s.hf);
        let h = `<g opacity="${o.toFixed(3)}">`;
        if(w < 1.5){
          h += `<circle cx="${(s.x + 1).toFixed(1)}" cy="${s.yb.toFixed(1)}" r="${(u * .16).toFixed(1)}" fill="${COL.sd}"/>`;
          if(s.lab != null && s.hf > .5) h += oneText(s.x + 1, s.yb - u * .45, s.lab, u * .72, "middle", "ui", COL.sd, 1, true);
          if(s.lab2 && s.hf > .5) h += oneText(s.x + 1, s.yb + u * 1.0, s.lab2, u * .62, "middle", "mt", COL.muted, 1, true);
          return h + `</g>`;
        }
        h += `<rect x="${s.x.toFixed(1)}" y="${(s.yb - hgt).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, hgt).toFixed(1)}" fill="${s.hl ? "rgba(124,58,237,.3)" : "rgba(124,58,237,.14)"}" stroke="${COL.sd}" stroke-width="${s.hl ? 3 : 1.8}"/>`;
        if(s.lab != null && (s.hf == null || s.hf > .5)){
          const fs = Math.min(u * .85, w * .5);
          if(w > u * 1.1) h += oneText(s.x + w / 2, s.yb - hgt / 2 + fs * .35, s.lab, fs, "middle", "ui", "#5b21b6", 1);
          else h += oneText(s.x + w / 2, s.yb - hgt - u * .3, s.lab, u * .7, "middle", "ui", "#5b21b6", 1, true);
        }
        if(s.lab2 && (s.hf == null || s.hf > .5)) h += oneText(s.x + w / 2, s.yb + u * 1.0, s.lab2, Math.min(u * .66, Math.max(u * .5, w * .4)), "middle", "mt", COL.muted, 1, true);
        return h + `</g>`;
      }
      case "tx": {
        const a = s.a || "middle", cls = s.cls || "mt", fs = s.fs || u;
        if(!s.h && !s.h2) return "";
        let x = xx + (s.dx || 0);
        const wt = txW(s.h || "", fs, cls);
        if(a === "middle"){
          let lo = wt / 2 + 4;
          if(s.avoidName) lo = Math.max(lo, G.x0 + s.avoidName + u * .8 + wt / 2 - 0);
          x = clamp(x, lo, G.W - wt / 2 - 4);
        } else if(a === "start") x = Math.min(x, G.W - wt - 4);
        else if(a === "end") x = Math.max(x, wt + 4);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h) return oneText(x, s.y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), true) + oneText(x, s.y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), true);
        return oneText(x, s.y, s.h, fs, a, cls, s.c || COL.ink, o, true);
      }
    }
    return "";
  }
  /* labels at the top (mean, median) push apart when they would overlap */
  function spreadLabels(sp){
    const tops = sp.filter(s => s.t === "tx" && (s.k === "mlab" || s.k === "medlab") && (s.o == null || s.o > .05));
    if(tops.length === 2){
      const [a, b] = tops, xa = X(a.ex), xb = X(b.ex), wa = txW(a.h || "", a.fs, a.cls), wb = txW(b.h || "", b.fs, b.cls);
      if(Math.abs(xa - xb) < (wa + wb) / 2 + G.u * .6){
        const L = xa <= xb ? a : b, Rr = L === a ? b : a;
        L.a = "end"; L.dx = -G.u * .3; Rr.a = "start"; Rr.dx = G.u * .3;
      }
    }
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = sp.find(s => s.t === "cam") || { L:0, R:10 };
    G.cam = { L:cam.L, R:cam.R };
    spreadLabels(sp);
    G.tris = sp.filter(s => s.t === "tri").map(s => ({ x:X(s.ex), y:s.y, o:s.o == null ? 1 : s.o }));
    const beam = sp.find(s => s.t === "beam" && s.k === "beam");
    const ang = beam && beam.ang ? beam.ang : 0;
    let back = "", mid = "", front = "";
    sp.forEach(s => {
      if(s.t === "cam") return;
      const h = renderSprite(s);
      if(!h) return;
      if(s.t === "beam" || s.rot) mid += h;
      else if((s.z || 1) === 0) back += h;
      else front += h;
    });
    const rot = Math.abs(ang) > .01 ? ` transform="rotate(${ang.toFixed(3)} ${X(beam.fx).toFixed(1)} ${beam.y.toFixed(1)})"` : "";
    const out = back + `<g${rot}>${mid}</g>` + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    /* where each dot is, for picking one up (only while the beam is level) */
    G.dots = Math.abs(ang) > .01 ? [] : sp.filter(s => s.t === "dot" && /^d\d+$/.test(s.k)).map(s => ({ i:+s.k.slice(1), x:X(s.ex), y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: choices, the sentence, the spreadsheet ---------------- */
  function sentenceParts(){
    const R = S.R, dp = DP(), A = R.A, B = R.B, nm = w => w === "A" ? R.an : R.bn;
    const sA = show(A.sd, dp), sB = show(B.sd, dp), mA = mshow(A.m), mB = mshow(B.m);
    const who = [R.an, R.bn];
    const blanks = R.same ? [{ opts:who, ok:nm(R.cons) }, { opts:["smaller", "bigger"], ok:"smaller" }] :
      [{ opts:who, ok:nm(R.high) }, { opts:who, ok:nm(R.cons) }, { opts:["smaller", "bigger"], ok:"smaller" }];
    const consS = R.cons === "A" ? [sA.s, sB.s] : [sB.s, sA.s], hiM = R.high === "A" ? [mA.s, mB.s] : [mB.s, mA.s];
    const un = R.u ? " " + R.u : "";
    return { blanks, same:R.same, m:mA.s + un, cons:consS.map(s => s + un), hiM:hiM.map(s => s + un) };
  }
  function sentenceHTML(filled){
    const P = sentenceParts(), picks = S.picks || [];
    const bl = j => {
      const b = P.blanks[j];
      if(filled) return `<span class="bl ok">${b.ok}</span>`;
      const p = picks[j];
      const st = p == null ? "" : b.opts[p] === b.ok ? " ok" : " no";
      return `<button type="button" class="bl${st}" data-act="bl" data-j="${j}" aria-label="Choose a word${p == null ? "" : ", now " + b.opts[p]}">${p == null ? "&nbsp;?&nbsp;" : b.opts[p]}</button>`;
    };
    if(P.same) return `Both have a mean of <span class="num">${P.m}</span>. ${bl(0)} is more consistent, because its standard deviation is ${bl(1)}` + (filled ? ` (<span class="num">${P.cons[0]}</span> against <span class="num">${P.cons[1]}</span>).` : ".");
    return `On average, ${bl(0)} is higher` + (filled ? ` (mean <span class="num">${P.hiM[0]}</span> against <span class="num">${P.hiM[1]}</span>)` : "") + `. ${bl(1)} is more consistent, because its standard deviation is ${bl(2)}` + (filled ? ` (<span class="num">${P.cons[0]}</span> against <span class="num">${P.cons[1]}</span>).` : ".");
  }
  function sentenceText(){
    const P = sentenceParts();
    if(P.same) return `Both have a mean of ${P.m}. <b>${P.blanks[0].ok}</b> is more consistent, because its standard deviation is smaller (${P.cons[0]} against ${P.cons[1]}).`;
    return `On average, <b>${P.blanks[0].ok}</b> is higher (mean ${P.hiM[0]} against ${P.hiM[1]}). <b>${P.blanks[1].ok}</b> is more consistent, because its standard deviation is smaller (${P.cons[0]} against ${P.cons[1]}).`;
  }
  function playChips(){
    const R = S.R, c = R.c || {}, k = R.max - R.min >= 30 ? 10 : 3;
    const capped = v => (c.cap != null && v > c.cap) || (c.floor != null && v < c.floor);
    const addOk = !R.a.some(x => capped(x + k)), subOk = !R.a.some(x => capped(x - k));
    const dblOk = !R.a.some(x => capped(x * 2));
    /* short labels on a narrow board, so the chips stay on one or two rows */
    const sh = G.W < 640, L = (a, b) => sh ? b : a;
    let h = `<span class="ovAsk">${L("Try a change:", "Try:")}</span>`;
    if(addOk) h += `<button type="button" class="ovChip" data-act="add" data-k="${k}" title="Add ${k} to every value">${L(`Add ${k} to every value`, `+${k} each`)}</button>`;
    else if(subOk) h += `<button type="button" class="ovChip" data-act="add" data-k="${-k}" title="Take ${k} from every value">${L(`Take ${k} from every value`, `${MINUS}${k} each`)}</button>`;
    if(dblOk) h += `<button type="button" class="ovChip" data-act="dbl" title="Double every value">${L("Double every value", "&times;2 each")}</button>`;
    h += `<button type="button" class="ovChip" data-act="far" title="Move one value far away">${L("One value far away", "One far")}</button>`;
    h += `<button type="button" class="ovChip" data-act="same" title="Make every value the same">${L("All the same", "All same")}</button>`;
    h += `<button type="button" class="ovChip reset" data-act="reset" title="Start again">&#8634;${L(" Start again", "")}</button>`;
    return h;
  }
  function sheetHTML(){
    const R = S.R, dp = DP(), n = R.n, L = c => String.fromCharCode(65 + c), last = L(n - 1);
    const sd = show(R.sd, dp), sx = show(R.sx, dp), m = mshow(R.m);
    let t = `<div class="shBar">Spreadsheet <span class="fx">=STDEV.P(A1:${last}1)</span></div><table><tr><th></th>`;
    for(let c = 0; c < n; c++) t += `<th>${L(c)}</th>`;
    t += `</tr><tr><th>1</th>${R.a.map(x => `<td>${vs(x)}</td>`).join("")}</tr>`;
    const span = Math.max(1, n - 2);
    t += `<tr><th>2</th><td class="f" colspan="${span}">=AVERAGE(A1:${last}1)</td><td class="res" colspan="${n - span}">${m.s}</td></tr>`;
    t += `<tr><th>3</th><td class="f" colspan="${span}">=STDEV.P(A1:${last}1)</td><td class="res" colspan="${n - span}">${sd.s}</td></tr></table>`;
    t += `<div class="calcRow">Calculator, statistics mode: <span class="calcD">σx = ${sd.s}</span> not <span class="calcD dim">sx = ${sx.s}</span></div>`;
    return t;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", u = G.u;
    if(!q) return null;
    if(q.tab === 2 && id === "play") return { key:"play", html:`<div class="ovRow">${playChips()}</div>`, style:`left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`, on:true };
    if(q.tab === 3 && id === "guess"){
      const v = S.vote, R = S.R;
      const c = (key, t) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`;
      return { key:"vote", sig:v || "", html:`<div class="ovRow"><span class="ovAsk">Which looks more spread out?</span>${c("A", R.an)}${c("B", R.bn)}${c("same", "About the same")}</div>`,
        style:`left:50%;top:${(u * .4).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`, on:true };
    }
    if(q.tab === 3 && (id === "say" || id === "sent")){
      const filled = id === "sent", w = Math.min(G.W - u * 1.2, u * 44);
      return { key:"sent", sig:(filled ? "F" : "B") + (S.picks || []).join(","), html:`<div class="ovCard ovSent" style="--sf:${(u * 1.0).toFixed(1)}px">${sentenceHTML(filled)}</div>`,
        style:`left:50%;bottom:${(u * .4).toFixed(0)}px;transform:translateX(-50%);width:${w.toFixed(0)}px;`, on:!filled };
    }
    if(q.tab === 4 && id === "tech"){
      const P = plan4();
      return { key:"sheet", html:`<div class="ovCard ovSheet" style="--shf:${(u * .82).toFixed(1)}px">${sheetHTML()}</div>`, style:`left:50%;top:${(P.wsTop + u * .3).toFixed(0)}px;transform:translateX(-50%);max-width:${(G.W - 12).toFixed(0)}px;`, on:true };
    }
    return null;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv");
    const want = [];
    const B = ovFor(k), cur = ST[k] || {};
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    if(B) want.push([B, seg(prog, .35, 1)]);
    if(S.pr < 1 && k > 0){ const A = ovFor(k - 1); if(A && (!B || A.key !== B.key)) want.push([A, 1 - seg(prog, 0, .5)]); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      const sig = o.html;
      if(el.dataset.sig !== sig){ el.innerHTML = o.html; el.dataset.sig = sig; }
      el.style.cssText = o.style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
      /* the change chips can wrap: the plot moves down by however tall they really are */
      if(o.key === "play"){ const hh = el.offsetTop + el.offsetHeight; if(Math.abs(hh - (G.playH || 0)) > 2){ G.playH = hh; lastSvg = ""; requestAnimationFrame(() => draw()); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get BT(){ return BT; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get CTXI(){ return CTXI; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PAIRI(){ return PAIRI; },
      get PAIRS(){ return PAIRS; },
      get PPU(){ return PPU; },
      get RAD(){ return RAD; },
      get S(){ return S; },
      get SIG(){ return SIG; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get UN(){ return UN; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get X(){ return X; },
      get X2(){ return X2; },
      get aroundMean(){ return aroundMean; },
      get arrowHead(){ return arrowHead; },
      get atS(){ return atS; },
      get blend(){ return blend; },
      get buildSteps(){ return buildSteps; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get chips(){ return chips; },
      get clamp(){ return clamp; },
      get ctxOf(){ return ctxOf; },
      get derive(){ return derive; },
      get devStr(){ return devStr; },
      get dotR(){ return dotR; },
      get drawBeam(){ return drawBeam; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get farOf(){ return farOf; },
      get frame(){ return frame; },
      get guessDefault(){ return guessDefault; },
      get gwDefault(){ return gwDefault; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get listJoin(){ return listJoin; },
      get makeQ(){ return makeQ; },
      get maxRep(){ return maxRep; },
      get maxStack(){ return maxStack; },
      get mean(){ return mean; },
      get median(){ return median; },
      get mshow(){ return mshow; },
      get nFor(){ return nFor; },
      get okQ(){ return okQ; },
      get oneSet(){ return oneSet; },
      get oneText(){ return oneText; },
      get ovFor(){ return ovFor; },
      get pairSets(){ return pairSets; },
      get pick(){ return pick; },
      get plan4(){ return plan4; },
      get playChips(){ return playChips; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get save(){ return save; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get sceneAt(){ return sceneAt; },
      get sdPop(){ return sdPop; },
      get sdSamp(){ return sdSamp; },
      get seg(){ return seg; },
      get sentenceHTML(){ return sentenceHTML; },
      get sentenceParts(){ return sentenceParts; },
      get sentenceText(){ return sentenceText; },
      get setTab(){ return setTab; },
      get sheetHTML(){ return sheetHTML; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get sortN(){ return sortN; },
      get sorted(){ return sorted; },
      get spreadLabels(){ return spreadLabels; },
      get sqDev(){ return sqDev; },
      get stacks(){ return stacks; },
      get statsOf(){ return statsOf; },
      get sum(){ return sum; },
      get tally(){ return tally; },
      get tiltOf(){ return tiltOf; },
      get tipOf(){ return tipOf; },
      get torque(){ return torque; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get uw(){ return uw; },
      get vPlan(){ return vPlan; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get word(){ return word; },
      get workSet(){ return workSet; }
  };
})(HOOK);
ENG.qb = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): statistics, contexts and questions.
     The Data series' engine (Tool 1, Standard Deviation, started it; this copy adds the five-number summary,
     sections, outliers, shape and the generators by shape). Conventions (claude/data-series-plan.md):
     σ is the POPULATION standard deviation; quartiles leave the median out of both halves when n is odd.
     ===================================================================== */
  const sum = a => a.reduce((s, x) => s + x, 0);
  const sortN = a => a.slice().sort((x, y) => x - y);
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const mean = a => r10(sum(a) / a.length);
  function median(a){ const s = sortN(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : r10((s[n / 2 - 1] + s[n / 2]) / 2); }
  function quartiles(a){
    const s = sortN(a), n = s.length, h = Math.floor(n / 2);
    return { min:s[0], q1:median(s.slice(0, h)), med:median(s), q3:median(s.slice(n % 2 ? h + 1 : h)), max:s[n - 1] };
  }
  const sqDev = a => { const m = sum(a) / a.length; return a.map(x => (x - m) * (x - m)); };
  const sdPop = a => Math.sqrt(sum(sqDev(a)) / a.length);
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  function show(x, dp){
    const f = Math.pow(10, dp), r = Math.round(x * f) / f, exact = Math.abs(r - x) < 1e-9;
    let s = exact ? vs(r) : r.toFixed(dp).replace("-", MINUS);
    return { s, eq:exact ? "=" : "≈", exact, v:r };
  }
  const mshow = m => show(m, 2);
  const ORD = n => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  /* where each of the five numbers comes from, as positions in the sorted list (1-based; a half-position = halfway between two) */
  function posOf(n){
    const h = Math.floor(n / 2), lowN = h, upStart = n % 2 ? h + 2 : h + 1;
    const mid = (a, b) => (a + b) / 2;
    return { min:1, q1:mid(1, lowN), med:(n + 1) / 2, q3:mid(upStart, n), max:n, lowN, upStart };
  }
  /* which section of the box plot each sorted position falls in (0..3), or a line (-1) when it IS a quartile or the median */
  function sectionOf(n){
    const P = posOf(n), out = [];
    for(let i = 1; i <= n; i++){
      if(i === P.q1 || i === P.med || i === P.q3) out.push(-1);
      else out.push(i < P.q1 ? 0 : i < P.med ? 1 : i < P.q3 ? 2 : 3);
    }
    return out;
  }
  /* moment skewness: 0 for a symmetric dataset; positive when the tail is to the right */
  function skewOf(a){ const m = sum(a) / a.length, s = sdPop(a); if(s < 1e-9) return 0; return sum(a.map(x => Math.pow((x - m) / s, 3))) / a.length; }
  function shapeOf(a){ const g = skewOf(a); return Math.abs(g) < .45 ? "sym" : g > 0 ? "pos" : "neg"; }
  const SHAPE = { sym:"symmetric", pos:"positively skewed", neg:"negatively skewed" };
  function fences(F){ const i = F.q3 - F.q1; return { lo:r10(F.q1 - 1.5 * i), hi:r10(F.q3 + 1.5 * i) }; }

  /* ---------------- contexts (all data made up, plausible ranges) ---------------- */
  /* t(n): the question card's sentence; u: unit; lo..hi: where values usually fall; floor/cap: hard limits; st: good for stem-and-leaf;
     sk: the shape the context usually has (sym, pos, neg) */
  const CTX = [
    { id:"marks", t:n => `Marks out of 50 on a science test for ${n} students`, u:"marks", lo:14, hi:49, floor:0, cap:50, st:true, sk:"neg" },
    { id:"phone", t:n => `Minutes spent on a phone yesterday by ${n} students`, u:"min", lo:10, hi:95, floor:0, st:true, sk:"pos" },
    { id:"plants", t:n => `Heights of ${n} tomato seedlings after three weeks`, u:"mm", lo:32, hi:88, floor:5, st:true, sk:"sym" },
    { id:"age", t:n => `Ages of ${n} people at a family barbecue`, u:"years", lo:3, hi:78, floor:0, st:true, sk:"sym" },
    { id:"pushups", t:n => `Push-ups in one minute for ${n} students`, u:"push-ups", lo:12, hi:44, floor:0, st:true, sk:"sym" },
    { id:"riders", t:n => `People on the 8:15 bus on ${n} school days`, u:"people", lo:12, hi:46, floor:0, st:true, sk:"sym" },
    { id:"wait", t:n => `Minutes ${n} patients waited to see the doctor`, u:"min", lo:2, hi:48, floor:0, st:true, sk:"pos" },
    { id:"pages", t:n => `Pages read last night by ${n} students`, u:"pages", lo:2, hi:40, floor:0, st:true, sk:"pos" },
    { id:"eggs", t:n => `Masses of ${n} eggs from one farm`, u:"g", lo:48, hi:72, floor:30, sk:"sym" },
    { id:"heights", t:n => `Heights of ${n} Year 9 students`, u:"cm", lo:146, hi:184, floor:100, sk:"sym" },
    { id:"jump", t:n => `Standing long jumps of ${n} students`, u:"cm", lo:120, hi:212, floor:50, sk:"sym" },
    { id:"quiz", t:n => `Scores out of 10 on a quick quiz for ${n} students`, u:"points", lo:2, hi:10, floor:0, cap:10, sk:"neg", sm:true },
    { id:"goals", t:n => `Goals scored by a netball team in ${n} games`, u:"goals", lo:12, hi:42, floor:0, st:true, sk:"sym" },
    { id:"temp", t:n => `Maximum temperature on ${n} days in March`, u:"°C", lo:19, hi:33, sk:"sym" },
    { id:"sprint", t:n => `Seconds for ${n} students to run 100 m`, u:"s", lo:12, hi:20, floor:10, sk:"pos", sm:true },
    { id:"cars", t:n => `Cars through the school crossing each minute, for ${n} minutes`, u:"cars", lo:1, hi:16, floor:0, sk:"pos", sm:true }
  ];
  const CTXI = {}; CTX.forEach(c => { CTXI[c.id] = c; });
  /* grouped histograms: values in classes of 10 */
  const GCTX = [
    { id:"gmarks", t:n => `Marks out of 100 on a maths exam for ${n} students`, u:"marks", lo:20, hi:99, w:10, floor:0, cap:100 },
    { id:"gphone", t:n => `Minutes spent on a phone yesterday by ${n} students`, u:"min", lo:0, hi:119, w:10, floor:0, sk:"pos" },
    { id:"gjump", t:n => `Standing long jumps of ${n} students`, u:"cm", lo:110, hi:219, w:10, floor:50 },
    { id:"gheight", t:n => `Heights of ${n} Year 9 students`, u:"cm", lo:140, hi:189, w:5, floor:100 }
  ];
  const GCTXI = {}; GCTX.forEach(c => { GCTXI[c.id] = c; });

  /* ---------------- making data ---------------- */
  const tally = v => { const c = {}; v.forEach(x => { c[x] = (c[x] || 0) + 1; }); return c; };
  const maxRep = v => Math.max(...Object.values(tally(v)));
  const W8 = {
    sym:t => 1.12 - Math.pow(Math.abs(2 * t - 1), 1.3),
    pos:t => Math.pow(1 - t, 2.1) + .05,
    neg:t => Math.pow(t, 2.1) + .05,
    uni:() => 1,
    bim:t => Math.exp(-Math.pow((t - .22) / .12, 2)) + Math.exp(-Math.pow((t - .78) / .12, 2)) + .04
  };
  /* n whole numbers from lo..hi with the given shape */
  function sampleShape(lo, hi, n, shape){
    const vals = [], wts = [], f = W8[shape] || W8.sym;
    for(let v = lo; v <= hi; v++){ vals.push(v); wts.push(Math.max(.001, f((v - lo) / Math.max(1, hi - lo)))); }
    const tot = sum(wts), out = [];
    for(let i = 0; i < n; i++){ let r = Math.random() * tot, j = 0; while(r > wts[j] && j < wts.length - 1){ r -= wts[j]; j++; } out.push(vals[j]); }
    return out;
  }
  const nFor = (size, tab, kind) => {
    if(tab === 1){ const n = size === "more" ? rnd(11, 15) : rnd(7, 11); if(kind === "odd" && n % 2 === 0) return n + (n < 15 ? 1 : -1); if(kind === "even" && n % 2) return n + (n < 15 ? 1 : -1); return n; }
    if(tab === 4) return size === "more" ? pick([19, 23]) : pick([15, 19]);
    return size === "more" ? rnd(15, 24) : rnd(11, 17);
  };
  /* a dataset: within the context's range, at least two different values in every section, not too many repeats */
  function makeSet(c, n, shape, opt){
    opt = opt || {};
    const lo = c.lo, hi = c.hi, span = hi - lo;
    for(let t = 0; t < 400; t++){
      const w = Math.max(6, Math.round(span * (opt.wide ? .85 : .55 + Math.random() * .4)));
      const a = rnd(lo, Math.max(lo, hi - w));
      const v = sampleShape(a, Math.min(hi, a + w), n, shape);
      const F = quartiles(v);
      if(F.max - F.min < Math.max(5, span * .3)) continue;
      if(maxRep(v) > (n > 16 ? 4 : 3)) continue;
      if(F.q3 - F.q1 < Math.max(2, (F.max - F.min) * .18)) continue;
      if(opt.shape && shapeOf(v) !== opt.shape) continue;
      if(opt.shape === "sym" && Math.abs(skewOf(v)) > .25) continue;
      if((opt.shape === "pos" || opt.shape === "neg") && Math.abs(skewOf(v)) < .6) continue;
      if(opt.tidy && (!isInt(F.q1 * 2) || !isInt(F.q3 * 2))) continue;
      return shuffle(v);
    }
    return null;
  }
  /* tab 3: one value moved far away (the largest, or the smallest when the largest would pass a cap), beyond the 1.5 × IQR fence */
  function farOf(a, c, end){
    const s = sortN(a), F = quartiles(a), i = F.q3 - F.q1, rg = F.max - F.min, fe = fences(F);
    /* the new value must clear the 1.5 × IQR fence, so it is an outlier by the rule as well as by eye */
    const upV = Math.ceil(Math.max(F.max + Math.max(4, rg * .9), fe.hi + Math.max(1, i * .4)));
    const loV = Math.floor(Math.min(F.min - Math.max(4, rg * .9), fe.lo - Math.max(1, i * .4)));
    const upOk = !c || c.cap == null || upV <= c.cap, loOk = !c || c.floor == null || loV >= c.floor;
    const up = { i:a.indexOf(s[s.length - 1]), from:s[s.length - 1], v:upV, up:true }, lo = { i:a.indexOf(s[0]), from:s[0], v:loV, up:false };
    if(end === "high") return upOk ? up : null;
    if(end === "low") return loOk ? lo : null;
    return upOk ? up : loOk ? lo : null;
  }
  /* tab 3: the middle values spread out (f > 1) or squeezed (f < 1) about the median; min and max stay */
  function spreadMid(a, f){
    const s = sortN(a), n = s.length, F = quartiles(a), order = a.map((x, i) => i).sort((x, y) => a[x] - a[y] || x - y);
    const out = a.slice();
    order.forEach((idx, p) => {
      if(p === 0 || p === n - 1) return;
      const v = Math.round(F.med + (a[idx] - F.med) * f);
      out[idx] = clamp(v, F.min, F.max);
    });
    return out;
  }
  /* tab 4, "What does it hide?": the same five numbers, the values in each section pushed into two clumps (n = 4k + 3, so all five are values) */
  function clumped(a){
    const s = sortN(a), n = s.length, k = (n - 3) / 4;
    if(!isInt(k)) return null;
    const A = [0, k, 2 * k + 1, 3 * k + 2, 4 * k + 2], b = s.slice();
    for(let sec = 0; sec < 4; sec++){
      const lo = s[A[sec]], hi = s[A[sec + 1]], ids = [];
      for(let p = A[sec] + 1; p < A[sec + 1]; p++) ids.push(p);
      /* lower sections lean towards Q1, upper sections towards Q3: two clusters with a gap round the median */
      ids.forEach((p, j) => {
        let v;
        if(sec === 0) v = Math.max(lo, hi - 1 - (j % 2));
        else if(sec === 1) v = Math.min(hi, lo + (j % 2));
        else if(sec === 2) v = Math.max(lo, hi - (j % 2));
        else v = Math.min(hi, lo + 1 + (j % 2));
        b[p] = v;
      });
    }
    const out = sortN(b), F1 = quartiles(s), F2 = quartiles(out);
    return ["min", "q1", "med", "q3", "max"].every(key => Math.abs(F1[key] - F2[key]) < 1e-9) ? shuffle(out) : null;
  }
  /* grouped data: n values from a context's classes; the answer classes are clear (the median, Q1 and Q3 positions not on a class edge) */
  function groupedSet(c, n){
    for(let t = 0; t < 300; t++){
      const v = sampleShape(c.lo, c.hi, n, c.sk === "pos" ? "pos" : pick(["sym", "sym", "neg", "pos"]));
      const cls = classesOf(v, c), P = posOf(n);
      if(cls.filter(x => x.f > 0).length < 4) continue;
      let ok = true;
      /* a half-position that straddles two classes has no single class */
      ["q1", "med", "q3"].forEach(key => { const p = P[key]; if(!isInt(p)){ const a = classAt(cls, Math.floor(p)), b = classAt(cls, Math.ceil(p)); if(a !== b) ok = false; } });
      if(ok) return v;
    }
    return null;
  }
  function classesOf(v, c){
    const w = c.w, start = Math.floor(c.lo / w) * w, end = Math.floor(c.hi / w) * w, out = [];
    for(let a = start; a <= end; a += w) out.push({ a, b:a + w, f:v.filter(x => x >= a && x < a + w).length });
    while(out.length && out[0].f === 0) out.shift();
    while(out.length && out[out.length - 1].f === 0) out.pop();
    return out;
  }
  function classAt(cls, p){ let cum = 0; for(let i = 0; i < cls.length; i++){ cum += cls[i].f; if(p <= cum) return i; } return cls.length - 1; }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "Mixed"], ["odd", "An odd number of values"], ["even", "An even number of values"]],
    2:[["mix", "Mixed"], ["dot", "From a dot plot"], ["hist", "From a column graph"], ["stem", "From a stem-and-leaf plot"], ["read", "Read a box plot"], ["grouped", "Grouped histogram (which class?)"]],
    3:[["mix", "Mixed"], ["high", "The largest value moves away"], ["low", "The smallest value moves away"]],
    4:[["mix", "Mixed"], ["sym", "Symmetric"], ["pos", "Positively skewed"], ["neg", "Negatively skewed"]]
  };
  function makeQ(tab, kind, opt){
    opt = opt || {};
    const size = opt.size || "few", num = opt.ctx === "num";
    if(tab === 2){
      const k = kind === "mix" ? pick(["dot", "hist", "stem", "read", "dot", "hist"]) : kind;
      if(k === "grouped"){
        const c = pick(GCTX), n = size === "more" ? rnd(30, 40) : rnd(20, 30), v = groupedSet(c, n);
        return v ? { tab, kind:k, ctx:c.id, data:v, num:false } : null;
      }
      const pool = CTX.filter(c => k === "stem" ? c.st : !c.sm || k !== "read");
      const c = pick(pool), n = nFor(size, 2);
      const v = makeSet(k === "hist" || k === "dot" ? Object.assign({}, c, { hi:Math.min(c.hi, c.lo + 22) }) : c, n, pick(["sym", "sym", "pos", "neg", "uni"]));
      return v ? { tab, kind:k, ctx:c.id, data:v, num } : null;
    }
    if(tab === 4){
      const k = kind === "mix" ? pick(["sym", "pos", "neg"]) : kind;
      const pool = CTX.filter(c => !c.sm && c.hi - c.lo >= 20 && (c.sk === k || c.sk === "sym" || Math.random() < .3));
      const c = pick(pool), n = nFor(size, 4);
      const v = makeSet(Object.assign({}, c, { hi:Math.min(c.hi, c.lo + 36) }), n, k, { shape:k, wide:true });
      return v ? { tab, kind:k, ctx:c.id, data:v, num } : null;
    }
    if(tab === 3){
      /* the far value has to clear the fence inside the context's limits, so keep trying contexts until one has room */
      const end = kind === "mix" ? (Math.random() < .75 ? "high" : "low") : kind;
      for(let t = 0; t < 8; t++){
        const c = pick(CTX.filter(x => !x.sm)), v = makeSet(c, nFor(size, 3, kind), pick(["sym", "sym", "uni", "pos", "neg"]), { tidy:true });
        if(v && farOf(v, num ? null : c, end)) return { tab, kind:end, ctx:c.id, data:v, num };
      }
      return null;
    }
    const c = pick(CTX.filter(x => !x.sm || tab === 1)), n = nFor(size, tab, kind);
    const v = makeSet(c, n, pick(["sym", "sym", "uni", "pos", "neg"]), { tidy:false });
    if(!v) return null;
    return { tab, kind:n % 2 ? "odd" : "even", ctx:c.id, data:v, num };
  }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, kind:"odd", ctx:"pushups", data:[24, 31, 18, 27, 40, 22, 29, 35, 19, 26, 33] }),
    2:() => ({ tab:2, kind:"dot", ctx:"goals", data:[22, 25, 19, 27, 24, 30, 22, 26, 21, 28, 24, 33, 25, 20, 24] }),
    3:() => ({ tab:3, kind:"high", ctx:"riders", data:[22, 27, 18, 25, 30, 24, 33, 26, 21, 29, 24, 31] }),
    4:() => ({ tab:4, kind:"pos", ctx:"wait", data:[4, 7, 9, 5, 12, 6, 15, 8, 22, 10, 6, 31, 9, 13, 7] })
  };
  function statsOf(a){
    const n = a.length, s = sortN(a), F = quartiles(a);
    return Object.assign({ a, n, s, m:mean(a), sd:sdPop(a), md:F.med, rg:r10(F.max - F.min), iqr:r10(F.q3 - F.q1), F, P:posOf(n), sec:sectionOf(n), shape:shapeOf(a), g:skewOf(a) }, F);
  }
  function ctxOf(q){
    if(q.own) return { t:() => q.own.what || "Your data", u:q.own.unit || "", lo:Math.min(...q.data), hi:Math.max(...q.data), own:true };
    if(q.kind === "grouped") return GCTXI[q.ctx];
    return CTXI[q.ctx];
  }
  function derive(q){
    const c = ctxOf(q), R = Object.assign({ tab:q.tab, c, u:q.num && !q.own ? "" : (c.u || "") }, statsOf(q.data));
    R.fe = fences(R.F);
    if(q.tab === 2 && q.kind === "grouped"){ R.cls = classesOf(q.data, c); R.cq1 = classAt(R.cls, R.P.q1); R.cmed = classAt(R.cls, R.P.med); R.cq3 = classAt(R.cls, R.P.q3); }
    if(q.tab === 3){
      R.far = farOf(q.data, q.own || q.num ? null : c, q.kind) || farOf(q.data, null, q.kind);
      const fd = q.data.slice(); fd[R.far.i] = R.far.v; R.Far = statsOf(fd); R.Far.fe = fences(R.Far.F);
      let f = 1.7, md = spreadMid(q.data, f);
      while(statsOf(md).iqr < R.iqr * 1.35 && f < 3){ f += .3; md = spreadMid(q.data, f); }
      R.Mid = statsOf(md);
    }
    if(q.tab === 4){ const b = clumped(q.data); R.B = b ? statsOf(b) : null; }
    return R;
  }
  function okQ(q){
    if(!q.data || q.data.length < 5) return { ok:false, msg:"At least 5 values, please." };
    if(q.data.some(x => !isFinite(x))) return { ok:false, msg:"Numbers only, please." };
    return { ok:true };
  }
  const qSig = q => q.tab + "|" + q.kind + "|" + q.data.join(",");

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:true, count:true, iqr:true, fence:false, centre:true, hide:true },
    q:null, R:null, step:0, pr:1, tw:null, guess:null, vote:null, chip:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const UN = u => u ? `<span class="un">${u}</span>` : "";
  const NU = (s, u) => `${NUM(s)}${UN(u)}`;
  const uw = (R, s) => R.u ? `${s} ${R.u}` : s;
  const Q1H = `Q<sub>1</sub>`, Q3H = `Q<sub>3</sub>`, Q1T = "Q₁", Q3T = "Q₃";
  const listJoin = (a, op) => a.join(op || " + ");
  const vals = a => a.map(vs).join(", ");
  const halfOf = (p, s) => isInt(p) ? { one:true, p, v:s[p - 1] } : { one:false, a:Math.floor(p), b:Math.ceil(p), va:s[Math.floor(p) - 1], vb:s[Math.ceil(p) - 1], v:r10((s[Math.floor(p) - 1] + s[Math.ceil(p) - 1]) / 2) };
  /* "the 6th value, 27" or "halfway between the 6th and 7th values, (24 + 26) ÷ 2 = 25" */
  function whereTxt(p, s, html){
    const h = halfOf(p, s);
    if(h.one) return `the ${ORD(h.p)} value, ${vs(h.v)}`;
    return `halfway between the ${ORD(h.a)} and ${ORD(h.b)} values, (${vs(h.va)} + ${vs(h.vb)}) ÷ 2 = ${vs(h.v)}`;
  }
  function whereW(p, s){
    const h = halfOf(p, s);
    return h.one ? `${ORD(h.p)} value = ${NUM(vs(h.v))}` : `(${vs(h.va)} + ${vs(h.vb)}) ÷ 2 = ${NUM(vs(h.v))}`;
  }
  /* how many values sit strictly inside each section, and how many sit on a line */
  function counts(R){ const c = [0, 0, 0, 0]; let on = 0; R.sec.forEach(x => { if(x < 0) on++; else c[x]++; }); return { c, on }; }
  const clsName = (c, x) => `${vs(x.a)}–${vs(x.b - 1)}`;
  const posTxt = p => isInt(p) ? `the ${ORD(p)} value` : `halfway between the ${ORD(Math.floor(p))} and ${ORD(Math.ceil(p))} values`;

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    const s = R.s, n = R.n, P = R.P, F = R.F;
    const minS = HIDE("v:min", vs(F.min)), maxS = HIDE("v:max", vs(F.max)), medS = HIDE("v:med", vs(F.med)), q1S = HIDE("v:q1", vs(F.q1)), q3S = HIDE("v:q3", vs(F.q3));
    const rgS = HIDE("v:range", vs(R.rg)), iqrS = HIDE("v:iqr", vs(R.iqr));
    if(q.tab === 1){
      add("cards", "The data", "The values as cards, in the order they were collected.", { dur:900 });
      add("sort", "Put them in order", `Smallest to largest. Each card's place is written under it: ${n} values.`, { dur:1700, w:[`in order: ${vals(s)}`] });
      add("ends", "The ends", `The smallest value is the minimum, ${minS}; the largest is the maximum, ${maxS}.`, { dur:1000, w:[`min = ${NUM(minS)}, &nbsp;max = ${NUM(maxS)}`] });
      add("median", "The median", n % 2 ?
        `Cross off one card from each end, again and again. One card is left in the middle: the ${ORD(P.med)} of ${n}. The median is ${medS}.` :
        `Cross off one card from each end, again and again. Two cards are left in the middle, the ${ORD(Math.floor(P.med))} and ${ORD(Math.ceil(P.med))} of ${n}. The median is halfway between them: ${medS}.`,
        { dur:2400, w:[`median = ${whereW(P.med, s)}`] });
      const low = s.slice(0, P.lowN), up = s.slice(P.upStart - 1);
      add("halves", "Two halves", n % 2 ?
        `The median card steps out. The ${word(low.length)} cards below it are the lower half; the ${word(up.length)} above it are the upper half.` :
        `The median is between the two middle cards, so the cards split into two halves of ${word(low.length)}.`,
        { dur:1500, w:[`lower half: ${vals(low)}`, `upper half: ${vals(up)}`] });
      add("quartiles", "The quartiles", `Do the same in each half. The middle of the lower half is the lower quartile, ${Q1T} = ${q1S}; the middle of the upper half is the upper quartile, ${Q3T} = ${q3S}.`,
        { dur:2400, w:[`${Q1H} = ${whereW(P.q1, s)}`, `${Q3H} = ${whereW(P.q3, s)}`] });
      add("drop", "The five-number summary", `Min, ${Q1T}, median, ${Q3T}, max: five numbers that cut the data into quarters. Mark each one on the number line.`,
        { dur:1600, w:[`five-number summary: ${[minS, q1S, medS, q3S, maxS].join(", ")}`] });
      add("box", "The box plot", `A box from ${Q1T} to ${Q3T} with a line at the median, and whiskers out to the min and the max.`, { dur:1300 });
      if(S.set.pred) add("guess", "Predict first", "Which section of the box plot holds the most values? Choose one.", { live:true });
      if(S.set.count){
        const C = counts(R), k = C.c[0];
        const tie = R.s.some((x, i) => R.sec[i] >= 0 && [R.F.q1, R.F.med, R.F.q3].some(f => Math.abs(x - f) < 1e-9));
        add("quarter", "A quarter in each section", `Now the dots. Count the values in each section: ${C.c.join(", ")}` + (C.on ? `, and ${C.on === 1 ? "one value sits" : word(C.on) + " values sit"} on a line` : "") +
          `. Every section holds a quarter of the data, so a short section means the values are crowded together, not that there are fewer of them.` +
          (tie ? " A dot sitting on a line is counted by its card's place in the order." : ""),
          { dur:1600, dyn:"quarter", w:[`each section: ${k} value${k === 1 ? "" : "s"} (a quarter)`] });
      }
      if(S.set.iqr) add("iqr", "Range and IQR", `The range is the whole spread: max − min = ${maxS} − ${minS} = ${rgS}. The interquartile range (IQR) is the width of the box, the middle half: ${Q3T} − ${Q1T} = ${q3S} − ${q1S} = ${iqrS}.`,
        { dur:1300, w:[`range = ${maxS} − ${minS} = ${NUM(rgS)}`, `IQR = ${q3S} − ${q1S} = ${NUM(iqrS)}`] });
    } else if(q.tab === 2){
      const k = q.kind;
      if(k === "read"){
        add("plot", "A box plot", "A box plot on its own: the number line under it is the scale.", { dur:900 });
        if(S.set.pred) add("guess", "Predict first", "What percentage of the values are inside the box? Choose one.", { live:true });
        add("five", "Read the five numbers", `Drop a line from each part of the box plot to the scale: min ${minS}, ${Q1T} ${q1S}, median ${medS}, ${Q3T} ${q3S}, max ${maxS}.`,
          { dur:1600, w:[`five-number summary: ${[minS, q1S, medS, q3S, maxS].join(", ")}`] });
        add("quarters", "A quarter in each section", `Each section holds a quarter of the values. So 50% of the values are inside the box, 25% are below ${Q1T} and 75% are below ${Q3T}.`,
          { dur:1200, dyn:"pct", w:[`50% between ${q1S} and ${q3S}`, `75% below ${q3S}`] });
        add("spread", "Range and IQR", `Range = max − min = ${maxS} − ${minS} = ${rgS}. IQR = ${Q3T} − ${Q1T} = ${q3S} − ${q1S} = ${iqrS}: the middle half of the data is within ${uw(R, iqrS)}.`,
          { dur:1100, w:[`range = ${NUM(rgS)}`, `IQR = ${NUM(iqrS)}`] });
      } else if(k === "grouped"){
        const cls = R.cls, c = R.c, nm = i => clsName(c, cls[i]);
        add("graph", "A histogram of grouped data", `Each column is a class, such as ${nm(0)}. The height is how many values are in the class.`, { dur:900 });
        add("count", "A running total", `Add up the columns as you go: ${cls.map(x => x.f).join(" + ")} = ${n} values.`, { dur:1200, w:[`n = ${NUM(n)}`] });
        add("median", "The median class", `The median is ${posTxt(P.med)}. The running total reaches it in the ${nm(R.cmed)} class.`,
          { dur:1300, w:[`median: in the ${nm(R.cmed)} class`] });
        add("quart", "The quartile classes", `${Q1T} is ${posTxt(P.q1)}, in the ${nm(R.cq1)} class; ${Q3T} is ${posTxt(P.q3)}, in the ${nm(R.cq3)} class. From grouped data we can only say which class each one is in, not the exact value.`,
          { dur:1300, w:[`${Q1H}: in the ${nm(R.cq1)} class`, `${Q3H}: in the ${nm(R.cq3)} class`] });
      } else {
        const G0 = { dot:["A dot plot", "Each value is a dot. Equal values stack up."], hist:["A column graph", "The height of each column is how many times that value came up."],
          stem:["A stem-and-leaf plot", "The stem is the tens digit and each leaf is a ones digit, in order."] }[k];
        add("graph", G0[0], G0[1], { dur:900 });
        if(S.set.pred) add("guess", "Predict first", "Estimate the median by eye: where is the middle of the data? Drag the pink triangle (or use ↑ and ↓).", { live:true, dur:700 });
        add("count", "Count them", `A running total as you go along: there are ${n} values.`, { dur:1200, w:[`n = ${NUM(n)}`] });
        add("median", "The median", `The median is the middle value: position (${n} + 1) ÷ 2 = ${vs(P.med)}, so it is ${whereTxt(P.med, s)}.`, { dur:1300, dyn:"med", w:[`median = ${whereW(P.med, s)}`] });
        add("quart", "The quartiles", `Each half has ${P.lowN} values; the quartiles are the middles of the halves. ${Q1T} is ${whereTxt(P.q1, s)}. ${Q3T} is ${whereTxt(P.q3, s)}.`,
          { dur:1300, w:[`${Q1H} = ${whereW(P.q1, s)}`, `${Q3H} = ${whereW(P.q3, s)}`] });
        add("ends", "The ends", `The min and max are the first and last values: ${minS} and ${maxS}.`, { dur:900, w:[`min = ${NUM(minS)}, &nbsp;max = ${NUM(maxS)}`] });
        add("box", "The box plot", `Draw the box plot under the graph, on the same scale.`, { dur:1300, w:[`five-number summary: ${[minS, q1S, medS, q3S, maxS].join(", ")}`] });
      }
    } else if(q.tab === 3){
      const Fa = R.Far, Mi = R.Mid, f = R.far;
      add("plot", "The data", "A dot plot and its box plot.", { dur:900 });
      add("measures", "Two measures of spread", `The range is the whole width, max − min = ${rgS}. The IQR is the width of the box, ${Q3T} − ${Q1T} = ${iqrS}.`,
        { dur:1200, w:[`range = ${maxS} − ${minS} = ${NUM(rgS)}`, `IQR = ${q3S} − ${q1S} = ${NUM(iqrS)}`] });
      if(S.set.pred) add("guess", "Predict first", `One value is about to move far away. Which will change more: the range or the IQR? Choose one.`, { live:true });
      add("far", "One value far away", `Change ${vs(f.from)} to ${vs(f.v)}. The range jumps from ${rgS} to ${vs(Fa.rg)}. The IQR stays ${vs(Fa.iqr)}: the middle half has not changed.`,
        { dur:1700, dyn:"far", w:[`${vs(f.from)} → ${vs(f.v)}: range ${rgS} → ${NUM(vs(Fa.rg))}, IQR ${iqrS} → ${NUM(vs(Fa.iqr))}`] });
      add("mid", "Spread the middle", `Back to the data, and spread the middle values out instead. Now the IQR grows from ${iqrS} to ${vs(Mi.iqr)}, and the range stays ${vs(Mi.rg)}.`,
        { dur:1700, w:[`spread the middle: range ${rgS} → ${NUM(vs(Mi.rg))}, IQR ${iqrS} → ${NUM(vs(Mi.iqr))}`] });
      add("merits", "Which is better?", "The range is quick and uses only two values, so one unusual value changes it a lot. The IQR describes the middle half, so an extreme value hardly changes it.",
        { dur:900, w:[{ note:"range: quick, but one value can change it a lot" }, { note:"IQR: the middle half; extremes hardly change it" }] });
      if(S.set.fence){
        const fe = Fa.fe, hi1 = Fa.F.q3, out = Fa.a.filter(x => x > fe.hi || x < fe.lo), wsk = whiskOf(Fa);
        add("fence", "Outliers: the 1.5 × IQR rule", `An outlier is a value that stands well away from the rest. One rule: more than 1.5 × IQR beyond the box. 1.5 × ${vs(Fa.iqr)} = ${vs(1.5 * Fa.iqr)}, so anything below ${vs(fe.lo)} or above ${vs(fe.hi)} is an outlier: ${out.map(vs).join(", ")}. It is drawn on its own, and the whisker stops at the last value inside.`,
          { dur:1500, w:[`1.5 × IQR = 1.5 × ${vs(Fa.iqr)} = ${NUM(vs(1.5 * Fa.iqr))}`, `${Q1H} − ${vs(1.5 * Fa.iqr)} = ${vs(fe.lo)}, &nbsp;${Q3H} + ${vs(1.5 * Fa.iqr)} = ${vs(fe.hi)}`, `outlier: ${NUM(out.map(vs).join(", "))}`] });
      }
      add("play", "Try it", "Try a change, or drag a dot. Watch the range and the IQR.", { live:true, dur:700, w:[{ live:true }] });
    } else {
      const sh = R.shape, mS = HIDE("v:mean", show(R.m, 1).s), mdS = medS;
      add("views", "Three views", "The same data three ways, on one scale: a dot plot, a histogram and a box plot.", { dur:1200 });
      if(S.set.pred) add("guess", "Predict first", "What shape is the data? Choose one.", { live:true });
      add("name", "Name the shape", sh === "sym" ? "The data is symmetric: the two sides are close to mirror images. In the box plot the median is near the middle of the box and the whiskers are about the same length." :
        `The tail is on the ${sh === "pos" ? "right" : "left"}, so the data is ${SHAPE[sh]}: skew is named for its tail. In the box plot the ${sh === "pos" ? "right" : "left"} whisker and the ${sh === "pos" ? "right" : "left"} part of the box are longer.`,
        { dur:1500, dyn:"shape", w:[`shape: ${HIDE("v:shape", SHAPE[sh])}`] });
      if(S.set.centre) add("centre", "Mean and median", sh === "sym" ? `Mean ≈ ${mS}, median = ${mdS}: in symmetric data they are close together.` :
        `Mean ≈ ${mS}, median = ${mdS}. The values in the tail pull the mean towards the tail; the median stays with the middle value. For skewed data the median is the better typical value.`,
        { dur:1400, w:[`mean ≈ ${NUM(mS)}, &nbsp;median = ${NUM(mdS)}`] });
      if(S.set.hide && R.B) add("hide", "What does it hide?", `Two very different datasets: the second has two clusters with a gap round the median. But they have the same five-number summary (${[minS, q1S, medS, q3S, maxS].join(", ")}), so exactly the same box plot. A box plot hides the individual values: look at the dots too.`,
        { dur:1700, w:[`both: ${[minS, q1S, medS, q3S, maxS].join(", ")}`, { note:"the same box plot, different data" }] });
      add("play", "Try it", "Give it a tail to the right or to the left, make it symmetric, or drag the dots. The shape, the mean and the median follow.", { live:true, dur:700, w:[{ live:true }] });
    }
    ST = st; IDX = {}; ST.forEach((s2, i) => { IDX[s2.id] = i; });
    WL = [];
    ST.forEach((s2, i) => s2.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : h.note ? { h:h.note, s:i, cls:"noteL" } : { live:true, s:i })));
  }
  /* the whisker ends: the min and max, or with the 1.5 × IQR rule, the last values inside the fences */
  function whiskOf(D, rule){
    if(!rule && !(S.set.fence && D === S.R.Far)) return { lo:D.F.min, hi:D.F.max, out:[] };
    const fe = fences(D.F), inside = D.s.filter(x => x >= fe.lo - 1e-9 && x <= fe.hi + 1e-9);
    return { lo:Math.min(...inside), hi:Math.max(...inside), out:D.s.filter(x => x < fe.lo - 1e-9 || x > fe.hi + 1e-9) };
  }
  /* the tips that depend on what the class predicted */
  function tipOf(s2){
    const R = S.R;
    if(s2.dyn === "quarter" && S.set.pred && S.vote){
      return s2.tip + (S.vote === "same" ? " Our prediction was right." : " Compare with our prediction: a long section is spread out, not fuller.");
    }
    if(s2.dyn === "pct" && S.set.pred && S.vote) return s2.tip + (S.vote === "50" ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "far" && S.set.pred && S.vote) return s2.tip + (S.vote === "range" ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "shape" && S.set.pred && S.vote) return s2.tip + (S.vote === R.shape ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "med" && S.set.pred && S.guess != null){
      const d = Math.abs(S.guess - R.md);
      return s2.tip + ` Our estimate was ${vs(S.guess)}: ` + (d <= Math.max(.5, R.iqr * .15) ? "close." : S.guess > R.md ? "a little high." : "a little low.");
    }
    return s2.tip;
  }

  /* ---------------- the question card ---------------- */
  const BOXSVG = `<path d="M3 12h3M18 12h3M3 9v6M21 9v6"/><rect x="6" y="7" width="12" height="10" rx="1"/><path d="M11 7v10"/>`;
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="4" height="6" rx="1"/><rect x="7" y="4" width="4" height="6" rx="1"/><rect x="13" y="4" width="4" height="6" rx="1"/><rect x="18" y="4" width="4" height="6" rx="1"/><path d="M4 15h3M17 15h3"/><rect x="7" y="13" width="10" height="5" rx=".6"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18"/><rect x="5" y="6" width="3" height="5"/><rect x="10.5" y="3" width="3" height="8"/><rect x="16" y="7" width="3" height="4"/><path d="M4 18h3M17 18h3"/><rect x="7" y="15.5" width="10" height="5" rx=".6"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${BOXSVG}<path d="M2 21h20" opacity=".5"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 19c3 0 4-13 7-13s6 11 13 13"/><path d="M2 21h20"/></svg>`
  };
  const TAG = { 1:"Five-number summary", 2:"From a graph", 3:"Range or IQR?", 4:"Shape" };
  const chips = a => a.map(x => `<span class="chip">${vs(x)}</span>`).join("");
  function cardParts(){
    const q = S.q, R = S.R;
    const what = q.num && !q.own ? `These ${R.n} numbers` : R.c.t(R.n);
    const unit = R.u ? `<div class="qUnit">in ${R.u === "°C" ? "degrees Celsius (°C)" : R.u}</div>` : "";
    if(q.tab === 1) return { t:"Find the five-number summary", s:"Order, halve, and halve again", slot:what + `<div class="qData">${chips(q.data)}</div>` + unit, word:true, note:"Where is the middle half of the values?" };
    if(q.tab === 2){
      const T = { dot:["Read it from a dot plot", "A dot plot of"], hist:["Read it from a column graph", "A column graph of"], stem:["Read it from a stem-and-leaf plot", "A stem-and-leaf plot of"],
        read:["Read the box plot", "A box plot of"], grouped:["Which class?", "A histogram of"] }[q.kind];
      const lw = what.charAt(0).toLowerCase() + what.slice(1);
      return { t:T[0], s:q.kind === "grouped" ? "Grouped data: which class holds each quartile?" : "The five-number summary from a graph", slot:`${T[1]} ${lw}` + unit, word:true,
        note:q.kind === "read" ? "What does the box plot tell us?" : q.kind === "grouped" ? "Which class holds the median?" : "Find the five-number summary and draw the box plot." };
    }
    if(q.tab === 3) return { t:"Range or IQR?", s:"Two measures of spread", slot:what + `<div class="qData">${chips(q.data)}</div>` + unit, word:true, note:"What happens to each when one value moves far away?" };
    return { t:"What shape is it?", s:"Symmetric or skewed?", slot:what + `<div class="qData">${chips(q.data)}</div>` + unit, word:true, note:"Which way does the tail go, and what does it do to the mean?" };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. A sprite may carry st (0 to .55): it moves later,
     which staggers a row of cards. Values sit on a number line whose window (the camera) is a sprite too.
     ===================================================================== */
  const G = { W:800, H:500, u:16, x0:30, w:740, cam:{ L:0, R:10 }, dots:[], ovH:{} };
  const COL = { dot:"#2563eb", mean:"#c2410c", med:"#15803d", q:"#7c3aed", est:"#db2777", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8",
    line:"#334155", beam:"#475569", faint:"#cbd5e1", end:"#334155" };
  /* the four sections: the whisker parts blue, the box parts purple */
  const SEC = ["rgba(37,99,235,.10)", "rgba(124,58,237,.13)", "rgba(124,58,237,.13)", "rgba(37,99,235,.10)"];
  const SECC = ["#1d4ed8", "#6d28d9", "#6d28d9", "#1d4ed8"];
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(260, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 27) * fz;
    G.x0 = Math.max(G.u * 1.6, W * .05); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const X = v => G.x0 + (v - G.cam.L) / (G.cam.R - G.cam.L) * G.w;
  const XS = (cam, v) => G.x0 + (v - cam.L) / (cam.R - cam.L) * G.w;
  const PPU = () => G.w / (G.cam.R - G.cam.L);
  const BT = () => G.u * .42;

  /* ---------------- text: ^{…} index, _{…} subscript, [o]…[/] orange, [p] purple, [g] green, [b] blue, [m] muted, [e] pink, [k] ink ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.mean, p:COL.q, g:COL.med, b:COL.dot, m:COL.soft, e:COL.est, k:COL.ink };
  function tsp(src){
    let out = "", i = 0, col = null, off = 0, buf = "";
    const emit = (txt, mode) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(mode === "sup"){ out += `<tspan dy="${(-.48 - off).toFixed(3)}em" font-size=".66em"${a}>${esc(txt)}</tspan>`; off = -.317; }
      else if(mode === "sub"){ out += `<tspan dy="${(.3 - off).toFixed(3)}em" font-size=".7em"${a}>${esc(txt)}</tspan>`; off = .21; }
      else { out += `<tspan${off ? ` dy="${(-off).toFixed(3)}em"` : ""}${a}>${esc(txt)}</tspan>`; off = 0; }
    };
    while(i < src.length){
      const c = src[i];
      if((c === "^" || c === "_") && src[i + 1] === "{"){ emit(buf); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), c === "^" ? "sup" : "sub"); i = j + 1; continue; }
      if(c === "[" && /^\[[opgbmek]\]/.test(src.slice(i, i + 3))){ emit(buf); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf);
    if(off) out += `<tspan dy="${(-off).toFixed(3)}em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/[\^_]\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .68))).replace(/\[[opgbmek/]\]/g, "").length;
  const txW = (s, fs, cls) => visLen(s) * fs * (cls === "ui" ? .58 : .53);

  /* ---------------- the window on the number line ---------------- */
  function camFor(vals, minW){
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max(1, (hi - lo) * .08);
    lo -= pad; hi += pad;
    const mw = minW || 8;
    if(hi - lo < mw){ const c = (lo + hi) / 2; lo = c - mw / 2; hi = c + mw / 2; }
    return { L:Math.floor(lo), R:Math.ceil(hi) };
  }
  /* stack levels by sorted position: the lower position sits lower in its column */
  function levelsSorted(s){ const out = [], seen = {}; s.forEach(x => { const k = String(r10(x)); out.push(seen[k] || 0); seen[k] = (seen[k] || 0) + 1; }); return out; }
  function stacks(a){ const seen = {}; return a.map(x => { const k = String(r10(x)); const l = seen[k] || 0; seen[k] = l + 1; return l; }); }
  function dotR(ppu, levels, room){ return clamp(Math.min(ppu * .42, G.u * .62, room / (levels * 2.2)), 3, 24); }
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  /* the space a top overlay (chips, a vote) takes, measured when it was drawn */
  const topPad = (k, key, base) => { const has = ovFor(k); return has && has.top ? Math.max(base, (G.ovH[has.key] || G.u * 2.6) + G.u * .35) : base; };

  /* ---------------- shared pieces ---------------- */
  const FIVE = [["min", "min", COL.end], ["q1", "Q_{1}", COL.q], ["med", "median", COL.med], ["q3", "Q_{3}", COL.q], ["max", "max", COL.end]];
  /* the five labels in a row (two rows when they would crowd), as offsets from their values */
  function fiveLabels(F, cam, y, o, opt){
    opt = opt || {};
    const u = G.u, fs = opt.fs || u * .74, gap = u * .45, keys = opt.keys || ["min", "q1", "med", "q3", "max"];
    const items = FIVE.filter(f => keys.includes(f[0])).map(([k, nm, c]) => ({ k, v:F[k], h:(opt.names === false ? "" : nm + " ") + (opt.vals === false ? "" : HIDE("v:" + k, vs(F[k]))), c }));
    const place = list => {
      const xs = list.map(it => XS(cam, it.v)), ws = list.map(it => txW(it.h, fs, "ui")), pos = xs.slice();
      for(let i = 1; i < list.length; i++) pos[i] = Math.max(pos[i], pos[i - 1] + (ws[i - 1] + ws[i]) / 2 + gap);
      const R0 = G.W - 4, L0 = 4;
      if(list.length){ const last = list.length - 1; if(pos[last] + ws[last] / 2 > R0) pos[last] = R0 - ws[last] / 2; for(let i = last - 1; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - (ws[i] + ws[i + 1]) / 2 - gap); if(pos[0] - ws[0] / 2 < L0) pos[0] = L0 + ws[0] / 2; }
      return list.map((it, i) => ({ it, dx:pos[i] - xs[i] }));
    };
    let P1 = place(items), two = P1.some(p => Math.abs(p.dx) > u * 2.2);
    if(opt.oneRow) two = false;
    const out = [];
    const push = (arr, yy) => arr.forEach(p => out.push({ t:"tx", k:(opt.pre || "lab_") + p.it.k, ex:p.it.v, dx:p.dx, y:yy, h:p.it.h, fs, cls:"ui", c:p.it.c, z:2, o }));
    if(!two) push(P1, y);
    else { push(place(items.filter((it, i) => i % 2 === 0)), y); push(place(items.filter((it, i) => i % 2 === 1)), y + (opt.down ? 1 : -1) * u * 1.05); }
    return { sp:out, two };
  }
  /* a box plot sprite for five numbers (whiskers may stop at the fences) */
  const boxOf = (k, F, wk, y, bh, o) => ({ t:"box", k, b0:wk ? wk.lo : F.min, b1:F.q1, b2:F.med, b3:F.q3, b4:wk ? wk.hi : F.max, y, bh, o });
  const tri = (k, ex, y, c, s, o) => ({ t:"tri", k, ex, y, c, s:s || 1, o });

  /* ---------------- tab 1: build it from cards ---------------- */
  function plan1(){
    const R = S.R, u = G.u, n = R.n, g = clamp(u * .3, 3, 9);
    const cw = Math.min(u * 3.3, (G.w - (n - 1) * g) / (n + .7)), ch = clamp(cw * .78, u * 1.5, u * 2.4);
    const cam = camFor(R.a), ppu = G.w / (cam.R - cam.L);
    const lev = levelsSorted(R.s), ml = Math.max(...lev) + 1, fl = fiveLabels(R.F, cam, 0, 1);
    const lay = off => {
      const cardTop = u * (n % 2 ? 2.55 : 1.75) + off, posY = cardTop + ch + u * .85, halfY = posY + u * .55, cardBand = halfY + u * 1.55;
      const beamY = G.H - u * 3.05 - off, beamTop = beamY - BT() / 2;
      const room = Math.max(u * 1.2, Math.min(u * 4.2, (beamTop - cardBand) * .3));
      const r = dotR(ppu, ml, room), dotsH = ml * 2.2 * r;
      const bh = u * .72, cntY = beamTop - dotsH - u * .55, boxY = cntY - u * .65 - bh, labY = boxY - bh - u * .5;
      const topLab = labY - (fl.two ? u * 1.05 : 0), iqrY = topLab - u * 1.45, rgY = iqrY - u * 1.55;
      return { g, cw, ch, cardTop, posY, halfY, cardBand, cam, ppu, beamY, beamTop, lev, r, bh, boxY, labY, cntY, iqrY, rgY };
    };
    /* on a tall board (a phone held upright) close the gap between the cards and the box plot, and centre the two */
    const P = lay(0), spare = P.rgY - u * .9 - P.cardBand - u * 3.5;
    return spare > 0 ? lay(spare / 2) : P;
  }
  function scene1(k){
    const R = S.R, u = G.u, P = plan1(), n = R.n, Pp = R.P, sp = [];
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    const sorted = atS(k, "sort"), split = atS(k, "halves"), dropped = atS(k, "drop"), voting = isS(k, "guess"), quarter = atS(k, "quarter");
    const rank = R.a.map((x, i) => i).sort((a, b) => R.a[a] - R.a[b] || a - b), rankOf = []; rank.forEach((di, p) => { rankOf[di] = p; });
    const total = n * P.cw + (n - 1) * P.g + (split ? P.cw * .7 : 0), start = G.x0 + (G.w - total) / 2;
    const odd = n % 2 === 1, medP = (n + 1) / 2;
    const slotX = p => { let x = start + P.cw / 2 + p * (P.cw + P.g); if(split){ if(p + 1 > medP || (odd && p + 1 === medP)) x += P.cw * .7 * (odd && p + 1 === medP ? .5 : 1); } return x; };
    const posX = p => isInt(p) ? slotX(p - 1) : (slotX(Math.floor(p) - 1) + slotX(Math.ceil(p) - 1)) / 2;
    /* which sorted positions are the five numbers (a half-position lights both cards) */
    const roleOf = {}, mark = (p, role) => { if(isInt(p)) roleOf[p] = role; else { roleOf[Math.floor(p)] = roleOf[Math.floor(p)] || role; roleOf[Math.ceil(p)] = roleOf[Math.ceil(p)] || role; } };
    if(atS(k, "ends")){ mark(1, "end"); mark(n, "end"); }
    if(atS(k, "median")) mark(medP, "med");
    if(atS(k, "quartiles")){ mark(Pp.q1, "q"); mark(Pp.q3, "q"); }
    const inMid = (p, lo, hi, c) => { const m = (lo + hi) / 2; return Math.abs(p - m) < .6; };
    R.a.forEach((v, di) => {
      const p = sorted ? rankOf[di] + 1 : di + 1, slot = p - 1;
      let x = slotX(slot), y = P.cardTop, o = 1, st = 0;
      const role = roleOf[p];
      if(split && odd && p === medP){ y -= u * 1.15; }
      if(isS(k, "median") && !inMid(p, 1, n)){ o = .32; st = Math.min(p - 1, n - p) / Math.ceil(n / 2) * .55; }
      if(isS(k, "quartiles")){
        const inLow = p <= Pp.lowN, inUp = p >= Pp.upStart;
        const keep = (inLow && inMid(p, 1, Pp.lowN)) || (inUp && inMid(p, Pp.upStart, n)) || (odd && p === medP);
        if(!keep){ o = .32; const hl = inLow ? Math.min(p - 1, Pp.lowN - p) : Math.min(p - Pp.upStart, n - p); st = Math.max(0, hl) / Math.ceil(Pp.lowN / 2) * .55; }
      }
      if(voting) o = .25;
      let fill = "#fff", stroke = COL.faint, sw = 1.6, txc = COL.ink;
      if(quarter && R.sec[p - 1] >= 0){ fill = SEC[R.sec[p - 1]].replace(/\.1[03]\)/, ".2)"); stroke = SECC[R.sec[p - 1]]; sw = 1.4; }
      if(role === "end"){ stroke = COL.end; sw = 2.2; fill = "#f1f5f9"; }
      if(role === "q"){ stroke = COL.q; sw = 2.4; fill = "#ede9fe"; txc = "#5b21b6"; }
      if(role === "med"){ stroke = COL.med; sw = 2.6; fill = "#dcfce7"; txc = "#166534"; }
      sp.push({ t:"card", k:"c" + di, x, y, cw:P.cw, ch:P.ch, lab:vs(v), fs:Math.min(u * 1.05, P.cw * .42, P.ch * .5), fill, stroke, sw, txc, o, st });
    });
    if(sorted) for(let p = 1; p <= n; p++) sp.push({ t:"tx", k:"pos" + p, x:slotX(p - 1), y:P.posY, h:ORD(p), fs:Math.min(u * .6, P.cw * .3), cls:"ui", c:COL.soft, z:2, o:voting ? .25 : 1 });
    if(split && !dropped){
      const lx1 = slotX(0) - P.cw / 2, lx2 = slotX(Pp.lowN - 1) + P.cw / 2, ux1 = slotX(Pp.upStart - 1) - P.cw / 2, ux2 = slotX(n - 1) + P.cw / 2;
      sp.push({ t:"brk", k:"hlow", x1:lx1, x2:lx2, y:P.halfY, c:COL.soft, up:true, lab:"lower half", z:2 });
      sp.push({ t:"brk", k:"hup", x1:ux1, x2:ux2, y:P.halfY, c:COL.soft, up:true, lab:"upper half", z:2 });
    }
    /* the role labels above the cards; at "drop" they fall to the box plot and gain their values */
    const fl = fiveLabels(R.F, P.cam, P.labY, voting ? .3 : 1);
    const lab = (key, nm, p, c, when) => {
      if(!atS(k, when)) return;
      if(dropped){ const f = fl.sp.find(s => s.k === "lab_" + key); if(f) sp.push(f); return; }
      const val = isInt(p) ? "" : " " + vs(R.F[key]);
      sp.push({ t:"tx", k:"lab_" + key, x:posX(p) + (split && odd && p === medP ? 0 : 0), y:P.cardTop - u * .45 - (split && odd && p === medP ? u * 1.15 : 0), h:nm + val, fs:u * .74, cls:"ui", c, z:2, o:voting ? .25 : 1 });
    };
    lab("min", "min", 1, COL.end, "ends"); lab("max", "max", n, COL.end, "ends");
    lab("med", "median", medP, COL.med, "median");
    lab("q1", "Q_{1}", Pp.q1, COL.q, "quartiles"); lab("q3", "Q_{3}", Pp.q3, COL.q, "quartiles");
    /* the number line, the five marks and the box plot */
    if(dropped){
      sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u });
      FIVE.forEach(([key, , c]) => sp.push({ t:"vl", k:"drop_" + key, ex:R.F[key], y1:P.boxY, y2:P.beamTop, c, dash:"3 4", z:0, o:atS(k, "box") ? .45 : .8 }));
    }
    if(atS(k, "box")) sp.push(boxOf("box", R.F, null, P.boxY, P.bh, voting ? 1 : 1));
    if(quarter){
      const C = counts(R), b = [R.F.min, R.F.q1, R.F.med, R.F.q3, R.F.max];
      for(let i = 0; i < 4; i++){
        sp.push({ t:"rect", k:"sec" + i, ex1:b[i], ex2:b[i + 1], y1:P.boxY + P.bh, y2:P.beamTop, fill:SEC[i], z:0 });
        sp.push({ t:"tx", k:"cnt" + i, ex:(b[i] + b[i + 1]) / 2, y:P.cntY, h:String(C.c[i]), fs:u * .9, cls:"ui", c:SECC[i], z:2 });
      }
      R.s.forEach((v, p) => sp.push({ t:"dot", k:"p" + p, ex:v, y:P.beamTop - P.r - P.lev[p] * 2.2 * P.r, r:P.r, c:R.sec[p] < 0 ? (p + 1 === medP || (!odd && false) ? COL.med : COL.q) : COL.dot, st:Math.min(.5, p / n * .5) }));
    }
    if(atS(k, "iqr")){
      sp.push({ t:"brk", k:"biqr", ex1:R.F.q1, ex2:R.F.q3, y:P.iqrY, c:COL.q, lab:`IQR = ${HIDE("v:iqr", vs(R.iqr))}`, z:2 });
      sp.push({ t:"brk", k:"brg", ex1:R.F.min, ex2:R.F.max, y:P.rgY, c:COL.end, lab:`range = ${HIDE("v:range", vs(R.rg))}`, z:2 });
    }
    return sp;
  }

  /* ---------------- tab 2: from a graph ---------------- */
  function plan2(k){
    const R = S.R, u = G.u, kind = S.q.kind;
    if(kind === "grouped"){
      const cls = R.cls, cam = { L:cls[0].a, R:cls[cls.length - 1].b }, beamY = G.H - u * 3.05, beamTop = beamY - BT() / 2;
      const tagN = {}; [R.cq1, R.cmed, R.cq3].forEach(i => tagN[i] = (tagN[i] || 0) + 1);
      const top = u * (3.2 + .95 * (Math.max(...Object.values(tagN)) - 1)), maxF = Math.max(...cls.map(c => c.f)), unitH = Math.min((beamTop - top) / maxF, u * 2.2);
      return { cam, beamY, beamTop, unitH, maxF };
    }
    if(kind === "read"){
      const cam = camFor([R.F.min, R.F.max], 10), beamY = Math.round(G.H * .7), beamTop = beamY - BT() / 2, bh = u * 1.15;
      const boxY = beamTop - u * 2.6 - bh, labY = boxY - bh - u * .55, fl = fiveLabels(R.F, cam, labY, 1), top = labY - (fl.two ? u * 1.05 : 0);
      return { cam, beamY, beamTop, bh, boxY, labY, iqrY:top - u * 1.45, rgY:top - u * 3.0, pctY:boxY + bh + u * 1.1 };
    }
    const cam = camFor(R.a, 10), ppu = G.w / (cam.R - cam.L);
    if(kind === "stem"){
      const beamY = G.H - u * 3.05, beamTop = beamY - BT() / 2, bh = u * .7, boxY = beamTop - u * .9 - bh, labY = boxY - bh - u * .5;
      const fl = fiveLabels(R.F, cam, labY, 1), stemBot = labY - (fl.two ? u * 1.05 : 0) - u * 1.35;
      const st0 = Math.floor(R.F.min / 10), st1 = Math.floor(R.F.max / 10), rows = st1 - st0 + 1;
      const top = u * 1.2, rh = Math.min(u * 1.55, (stemBot - top) / (rows + 1.1)), fs = Math.min(u * 1.0, rh * .7);
      const byStem = {}; R.s.forEach((v, p) => { const s0 = Math.floor(v / 10); (byStem[s0] = byStem[s0] || []).push(p); });
      const maxLeaves = Math.max(...Object.values(byStem).map(a => a.length));
      const stemX = G.x0 + G.w * .22, leaf0 = stemX + fs * 1.4, lw = Math.min(fs * 1.25, (G.x0 + G.w * .86 - leaf0) / Math.max(1, maxLeaves));
      return { cam, ppu, beamY, beamTop, bh, boxY, labY, st0, st1, rows, top, rh, fs, stemX, leaf0, lw, byStem };
    }
    const gBeamY = Math.round(G.H * .56), gTop = topPad(k, "", u * 1.5) + u * 1.1, beamTop = gBeamY - BT() / 2;
    const bh = u * .66, boxY = gBeamY + u * 3.55, labY = boxY + bh + u * 1.0;
    if(kind === "hist"){
      const t = tally(R.a), maxF = Math.max(...Object.values(t)), unitH = Math.min((beamTop - gTop) / maxF, u * 1.9);
      return { cam, ppu, gBeamY, beamTop, gTop, bh, boxY, labY, t, maxF, unitH };
    }
    const lev = levelsSorted(R.s), ml = Math.max(...lev) + 1, r = dotR(ppu, ml, beamTop - gTop);
    return { cam, ppu, gBeamY, beamTop, gTop, bh, boxY, labY, lev, r, ml };
  }
  /* where sorted position p is drawn in tab 2's graph (for ringing it) */
  function graphPt(P, p){
    const R = S.R, v = R.s[p - 1], kind = S.q.kind, u = G.u;
    if(kind === "stem"){ const s0 = Math.floor(v / 10), list = P.byStem[s0], j = list.indexOf(p - 1); return { x:P.leaf0 + j * P.lw + P.lw * .5, y:P.top + (s0 - P.st0) * P.rh + P.rh * .5, r:P.fs * .62 }; }
    if(kind === "hist"){ return { ex:v, y:P.beamTop - P.t[v] * P.unitH - u * .2, r:0 }; }
    return { ex:v, y:P.beamTop - P.r - P.lev[p - 1] * 2.2 * P.r, r:P.r * 1.55 };
  }
  function scene2(k){
    const R = S.R, u = G.u, kind = S.q.kind, P = plan2(k), sp = [];
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    if(kind === "read") return scene2read(k, P, sp);
    if(kind === "grouped") return scene2grouped(k, P, sp);
    const counted = atS(k, "count"), n = R.n, Pp = R.P, F = R.F;
    /* the running totals: above each column (dot plot, column graph) or at the end of each row (stem-and-leaf) */
    if(kind === "stem"){
      for(let s0 = P.st0; s0 <= P.st1; s0++){
        const y = P.top + (s0 - P.st0) * P.rh + P.rh * .5 + P.fs * .35;
        sp.push({ t:"tx", k:"stem" + s0, x:P.stemX, y, h:String(s0), fs:P.fs, cls:"mt", c:COL.ink, a:"end", z:2 });
      }
      sp.push({ t:"ln", k:"stembar", x1:P.stemX + P.fs * .55, y1:P.top + P.rh * .1, x2:P.stemX + P.fs * .55, y2:P.top + P.rows * P.rh - P.rh * .1, c:COL.line, sw:2 });
      R.s.forEach((v, p) => { const pt = graphPt(P, p + 1); sp.push({ t:"tx", k:"p" + p, x:pt.x, y:pt.y + P.fs * .35, h:String(Math.round(v) % 10), fs:P.fs, cls:"mt", c:COL.dot, z:2 }); });
      const ex = R.s[Math.floor(n / 2)];
      sp.push({ t:"tx", k:"key", x:P.stemX - P.fs * .6, y:P.top + P.rows * P.rh + P.rh * .85, h:`Key: ${Math.floor(ex / 10)} | ${Math.round(ex) % 10} = ${vs(ex)}${R.u ? " " + R.u : ""}`, fs:P.fs * .72, cls:"ui", c:COL.muted, a:"start", z:2 });
      if(counted){ let cum = 0; for(let s0 = P.st0; s0 <= P.st1; s0++){ cum += (P.byStem[s0] || []).length; sp.push({ t:"tx", k:"cum" + s0, x:G.x0 + G.w, y:P.top + (s0 - P.st0) * P.rh + P.rh * .5 + P.fs * .3, h:String(cum), fs:P.fs * .75, cls:"ui", c:COL.muted, a:"end", z:2 }); } }
      sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u });
    } else {
      sp.push({ t:"beam", k:"beam", y:P.gBeamY, u:R.u });
      if(kind === "hist"){
        for(let f = 1; f <= P.maxF; f++){
          const y = P.beamTop - f * P.unitH, show = P.maxF <= 8 || f % 2 === 0;
          sp.push({ t:"ln", k:"grid" + f, x1:G.x0 - u * .2, y1:y, x2:G.x0 + G.w + u * .2, y2:y, c:"#e2e8f0", sw:1, z:0 });
          if(show) sp.push({ t:"tx", k:"gl" + f, x:G.x0 - u * .45, y:y + u * .25, h:String(f), fs:u * .6, cls:"ui", c:COL.soft, a:"end", z:2 });
        }
        Object.keys(P.t).forEach(v => sp.push({ t:"bar", k:"bar" + v, ex1:+v - .38, ex2:+v + .38, yb:P.beamTop, bh:P.t[v] * P.unitH, fill:"rgba(37,99,235,.22)", stroke:COL.dot, z:0 }));
      } else {
        R.s.forEach((v, p) => sp.push({ t:"dot", k:"p" + p, ex:v, y:P.beamTop - P.r - P.lev[p] * 2.2 * P.r, r:P.r }));
      }
      if(counted){
        const t = tally(R.a); let cum = 0;
        Object.keys(t).map(Number).sort((a, b) => a - b).forEach(v => {
          cum += t[v];
          const topY = kind === "hist" ? P.beamTop - t[v] * P.unitH : P.beamTop - (t[v] * 2.2) * P.r;
          sp.push({ t:"tx", k:"cum" + v, ex:v, y:topY - u * .4, h:String(cum), fs:u * .6, cls:"ui", c:COL.muted, z:2 });
        });
      }
    }
    if(counted) sp.push({ t:"tx", k:"nlab", x:G.x0 + G.w, y:kind === "stem" ? P.top - u * .3 : P.gTop - u * .55, h:`n = ${n}`, fs:u * .85, cls:"ui", c:COL.ink, a:"end", z:2 });
    /* the estimate */
    const gy = kind === "stem" ? P.beamY : P.gBeamY;
    if(atS(k, "guess")){
      const g = S.guess == null ? r10(Math.round((F.min + F.max)) / 2) : S.guess;
      sp.push(tri("gtri", g, gy, COL.est, 1, atS(k, "median") ? .35 : 1));
      if(isS(k, "guess")) sp.push({ t:"tx", k:"glab", ex:g, y:kind === "stem" ? P.boxY : P.labY, h:`our estimate: ${vs(g)}`, fs:u * .78, cls:"ui", c:COL.est, z:2 });
    }
    /* ring the positions as they are found */
    const ringPos = (p, c, key) => {
      const ps = isInt(p) ? [p] : [Math.floor(p), Math.ceil(p)];
      ps.forEach((pp, j) => { const pt = graphPt(P, pp); if(kind === "hist") sp.push({ t:"ring", k:key + j, ex:pt.ex, y:pt.y - u * .5, r:u * .42, c, rot:0 }); else sp.push(Object.assign({ t:"ring", k:key + j, y:pt.y, r:pt.r || u * .5, c }, pt.ex != null ? { ex:pt.ex } : { x:pt.x })); });
    };
    if(atS(k, "median")) ringPos(Pp.med, COL.med, "rmed");
    if(atS(k, "quart")){ ringPos(Pp.q1, COL.q, "rq1"); ringPos(Pp.q3, COL.q, "rq3"); }
    if(atS(k, "ends")){ ringPos(1, COL.end, "rmin"); ringPos(n, COL.end, "rmax"); }
    const showLab = key => (key === "med" && atS(k, "median")) || ((key === "q1" || key === "q3") && atS(k, "quart")) || ((key === "min" || key === "max") && atS(k, "ends"));
    if(kind !== "stem"){
      /* the values found, marked on the graph's number line */
      FIVE.forEach(([key, , c]) => { if(showLab(key)) sp.push(tri("t_" + key, F[key], P.gBeamY, c, .72)); });
      if(atS(k, "box")){
        sp.push(boxOf("box", F, null, P.boxY, P.bh));
        fiveLabels(F, P.cam, P.labY, 1, { down:true }).sp.forEach(s => sp.push(s));
        FIVE.forEach(([key, , c]) => sp.push({ t:"vl", k:"g_" + key, ex:F[key], y1:P.beamTop + u * 1.6, y2:P.boxY - P.bh, c, dash:"2 4", z:0, o:.6 }));
      } else {
        const mk = FIVE.filter(f => showLab(f[0])).map(f => f[0]);
        if(mk.length) fiveLabels(F, P.cam, P.labY, 1, { keys:mk, down:true }).sp.forEach(s => sp.push(s));
      }
    } else {
      FIVE.forEach(([key, , c]) => { if(showLab(key)) sp.push(tri("t_" + key, F[key], P.beamY, c, .72)); });
      if(atS(k, "box")){ sp.push(boxOf("box", F, null, P.boxY, P.bh)); fiveLabels(F, P.cam, P.labY, 1).sp.forEach(s => sp.push(s)); }
    }
    return sp;
  }
  function scene2read(k, P, sp){
    const R = S.R, u = G.u, F = R.F;
    sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u });
    sp.push(boxOf("box", F, null, P.boxY, P.bh));
    if(atS(k, "five")){
      FIVE.forEach(([key, , c]) => sp.push({ t:"vl", k:"d_" + key, ex:F[key], y1:P.boxY, y2:P.beamTop, c, dash:"3 4", z:0 }));
      fiveLabels(F, P.cam, P.labY, 1).sp.forEach(s => sp.push(s));
    }
    if(atS(k, "quarters")){
      const b = [F.min, F.q1, F.med, F.q3, F.max], wP = txW("25%", u * .78, "ui");
      let prevX = -1e9, prevLow = false;
      for(let i = 0; i < 4; i++){
        sp.push({ t:"rect", k:"sec" + i, ex1:b[i], ex2:b[i + 1], y1:P.boxY - P.bh, y2:P.boxY + P.bh, fill:SEC[i].replace(/\.1[03]\)/, ".16)"), z:0 });
        /* a narrow section: drop its label a row so two 25%s never sit on top of each other */
        const ex = (b[i] + b[i + 1]) / 2, x = XS(P.cam, ex), low = !prevLow && x - prevX < wP + u * .35;
        sp.push({ t:"tx", k:"pct" + i, ex, y:P.pctY + (low ? u * .85 : 0), h:"25%", fs:u * .78, cls:"ui", c:SECC[i], z:2 });
        prevX = x; prevLow = low;
      }
    }
    if(atS(k, "spread")){
      sp.push({ t:"brk", k:"biqr", ex1:F.q1, ex2:F.q3, y:P.iqrY, c:COL.q, lab:`IQR = ${HIDE("v:iqr", vs(R.iqr))}`, z:2 });
      sp.push({ t:"brk", k:"brg", ex1:F.min, ex2:F.max, y:P.rgY, c:COL.end, lab:`range = ${HIDE("v:range", vs(R.rg))}`, z:2 });
    }
    return sp;
  }
  function scene2grouped(k, P, sp){
    const R = S.R, u = G.u, cls = R.cls;
    sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u, edges:cls.map(c => c.a).concat([cls[cls.length - 1].b]) });
    for(let f = 1; f <= P.maxF; f++){
      const y = P.beamTop - f * P.unitH, show = P.maxF <= 8 || f % 2 === 0;
      sp.push({ t:"ln", k:"grid" + f, x1:G.x0 - u * .2, y1:y, x2:G.x0 + G.w + u * .2, y2:y, c:"#e2e8f0", sw:1, z:0 });
      if(show) sp.push({ t:"tx", k:"gl" + f, x:G.x0 - u * .45, y:y + u * .25, h:String(f), fs:u * .6, cls:"ui", c:COL.soft, a:"end", z:2 });
    }
    const hlOf = i => (atS(k, "quart") && (i === R.cq1 || i === R.cq3)) ? COL.q : (atS(k, "median") && i === R.cmed) ? COL.med : null;
    let cum = 0;
    cls.forEach((c, i) => {
      cum += c.f;
      const hl = hlOf(i);
      sp.push({ t:"bar", k:"bar" + i, ex1:c.a, ex2:c.b, yb:P.beamTop, bh:c.f * P.unitH, fill:hl === COL.med ? "rgba(21,128,61,.25)" : hl ? "rgba(124,58,237,.25)" : "rgba(37,99,235,.2)", stroke:hl || COL.dot, sw:hl ? 3 : 1.6, z:0 });
      if(atS(k, "count")) sp.push({ t:"tx", k:"cum" + i, ex:(c.a + c.b) / 2, y:P.beamTop - c.f * P.unitH - u * .4, h:String(cum), fs:u * .62, cls:"ui", c:COL.muted, z:2 });
    });
    const tags = {};
    if(atS(k, "median")) (tags[R.cmed] = tags[R.cmed] || []).push(["median", COL.med]);
    if(atS(k, "quart")){ (tags[R.cq1] = tags[R.cq1] || []).push(["Q_{1}", COL.q]); (tags[R.cq3] = tags[R.cq3] || []).push(["Q_{3}", COL.q]); }
    Object.keys(tags).forEach(i => {
      const c = cls[i], list = tags[i];
      list.forEach(([nm, col], j) => sp.push({ t:"tx", k:"tag" + nm, ex:(c.a + c.b) / 2, y:P.beamTop - c.f * P.unitH - u * 1.25 - j * u * .95, h:nm, fs:u * .8, cls:"ui", c:col, z:2 }));
    });
    if(atS(k, "count")) sp.push({ t:"tx", k:"nlab", x:G.x0 + G.w, y:u * 1.0, h:`n = ${R.n}`, fs:u * .85, cls:"ui", c:COL.ink, a:"end", z:2 });
    return sp;
  }

  /* ---------------- tab 3: range or IQR? ---------------- */
  function dataAt3(k){
    const R = S.R;
    if(isS(k, "far") || isS(k, "fence")) return R.Far;
    if(isS(k, "mid")) return R.Mid;
    return R;
  }
  function plan3(k){
    const R = S.R, u = G.u, D = dataAt3(k), live = isS(k, "play");
    const cam = S.camLock || (live ? camFor(S.q.orig.concat(D.a)) : camFor(R.a.concat(D.a)));
    const ppu = G.w / (cam.R - cam.L), beamY = G.H - u * 3.05, beamTop = beamY - BT() / 2;
    const tp = topPad(k, "", u * .4);
    /* from the dots up: the box sits just above its dots, then the labels, then the two brackets */
    const lev = stacks(D.a), ml = Math.max(...lev) + 1;
    const fl = fiveLabels(D.F, cam, 0, 1), two = fl.two, bh = u * .7;
    const need = u * (.7 + 1.4 + .55 + (two ? 1.05 : 0) + 1.4 + 1.55 + 1.1) + 2 * bh;
    const room = clamp(beamTop - tp - need, u * 1.2, u * 6), r = dotR(ppu, ml, room), dotsH = ml * 2.2 * r;
    const boxY = beamTop - dotsH - u * .7 - bh, labRow = boxY - bh - u * .55, top = labRow - (two ? u * 1.05 : 0);
    const iqrY = top - u * 1.4, rgY = iqrY - u * 1.55;
    return { cam, ppu, beamY, beamTop, rgY, iqrY, labRow, bh, boxY, lev, r, D, two };
  }
  function scene3(k){
    const R = S.R, u = G.u, P = plan3(k), D = P.D, sp = [];
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u });
    const fenceOn = isS(k, "fence"), wk = fenceOn ? whiskOf(D, true) : null;
    D.a.forEach((x, i) => sp.push({ t:"dot", k:"d" + i, ex:x, y:P.beamTop - P.r - P.lev[i] * 2.2 * P.r, r:P.r, c:wk && wk.out.includes(x) ? COL.est : COL.dot }));
    sp.push(boxOf("box", D.F, wk, P.boxY, P.bh));
    if(wk) wk.out.forEach((x, j) => sp.push({ t:"ring", k:"out" + j, ex:x, y:P.boxY, r:u * .38, c:COL.est }));
    fiveLabels(D.F, P.cam, P.labRow, 1).sp.forEach(s => sp.push(s));
    if(atS(k, "measures")){
      sp.push({ t:"brk", k:"biqr", ex1:D.F.q1, ex2:D.F.q3, y:P.iqrY, c:COL.q, lab:`IQR = ${HIDE("v:iqr", vs(D.iqr))}`, z:2 });
      sp.push({ t:"brk", k:"brg", ex1:D.F.min, ex2:D.F.max, y:P.rgY, c:COL.end, lab:`range = ${HIDE("v:range", vs(D.rg))}`, z:2 });
    }
    if(isS(k, "far")){ const f = R.far; sp.push({ t:"ring", k:"farring", ex:f.v, y:P.beamTop - P.r - P.lev[f.i] * 2.2 * P.r, r:P.r * 1.6, c:COL.est }); }
    if(fenceOn){
      const fe = D.fe, side = R.far.up ? fe.hi : fe.lo;
      sp.push({ t:"vl", k:"fence", ex:side, y1:P.boxY - P.bh - u * .2, y2:P.beamTop, c:COL.est, dash:"6 4", z:0 });
      sp.push({ t:"tx", k:"fencelab", ex:side, y:P.beamTop - u * .25, dx:R.far.up ? -u * .3 : u * .3, h:`1.5 × IQR`, fs:u * .62, cls:"ui", c:COL.est, a:R.far.up ? "end" : "start", z:2 });
    }
    return sp;
  }

  /* ---------------- tab 4: shape ---------------- */
  function binsFor(cam){
    const span = cam.R - cam.L, w = [1, 2, 5, 10, 20].find(x => span / x <= 12) || 20;
    const a0 = Math.floor(cam.L / w) * w, out = [];
    for(let a = a0; a < cam.R; a += w) out.push({ a, b:a + w });
    return { w, bins:out };
  }
  function plan4(k){
    const R = S.R, u = G.u, live = isS(k, "play");
    const cam = S.camLock || (live ? camFor(S.q.orig.concat(R.a)) : camFor(R.a.concat(R.B ? R.B.a : [])));
    const ppu = G.w / (cam.R - cam.L), beamB = G.H - u * 3.05, bh = u * .72, boxY = beamB - BT() / 2 - u * .55 - bh;
    const yH = boxY - bh - u * 1.1, tp = topPad(k, "", u * .5) + u * (live ? 2.3 : 1.25);
    const avail = Math.max(u * 4, yH - tp), yD = tp + avail * .55, histTop = yD + u * .9;
    return { cam, ppu, beamB, bh, boxY, yH, tp, yD, histTop };
  }
  function scene4(k){
    const R = S.R, u = G.u, P = plan4(k), sp = [];
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    const hide = isS(k, "hide") && R.B;
    const dotsOf = (D, key, yAx, room) => { const lev = stacks(D.a), ml = Math.max(...lev) + 1, r = dotR(P.ppu, ml, room); D.a.forEach((x, i) => sp.push({ t:"dot", k:key + i, ex:x, y:yAx - BT() * .4 - r - lev[i] * 2.2 * r, r })); return r; };
    sp.push({ t:"beam", k:"beamD", y:P.yD, nolab:true, small:true });
    dotsOf(R, "d", P.yD, P.yD - P.tp);
    if(hide){
      sp.push({ t:"beam", k:"beamH", y:P.yH, nolab:true, small:true });
      dotsOf(R.B, "e", P.yH, P.yH - P.histTop);
      sp.push({ t:"tx", k:"nameA", x:G.x0 - u * .3, y:P.yD - u * .3, h:"A", fs:u * .95, cls:"ui", c:COL.ink, a:"end", z:2 });
      sp.push({ t:"tx", k:"nameB", x:G.x0 - u * .3, y:P.yH - u * .3, h:"B", fs:u * .95, cls:"ui", c:COL.ink, a:"end", z:2 });
    } else {
      sp.push({ t:"ln", k:"histAx", x1:G.x0 - u * .5, y1:P.yH, x2:G.x0 + G.w + u * .5, y2:P.yH, c:COL.line, sw:2 });
      const B = binsFor(P.cam), cnt = B.bins.map(b => R.a.filter(x => x >= b.a && x < b.b).length), maxC = Math.max(1, ...cnt), unit = (P.yH - P.histTop) / maxC;
      const half = isInt(B.w) && R.a.every(isInt) ? .5 : 0;
      B.bins.forEach((b, i) => { if(!cnt[i]) return; sp.push({ t:"bar", k:"hb" + b.a, ex1:Math.max(P.cam.L, b.a - half), ex2:Math.min(P.cam.R, b.b - half), yb:P.yH, bh:cnt[i] * unit, fill:"rgba(37,99,235,.2)", stroke:COL.dot, sw:1.4, z:0 }); });
    }
    sp.push({ t:"beam", k:"beam", y:P.beamB, u:R.u });
    const F = R.F;
    sp.push(boxOf("box", F, null, P.boxY, P.bh));
    if(hide) sp.push({ t:"tx", k:"both", x:G.x0 - u * .3, y:P.boxY + u * .3, h:"A, B", fs:u * .7, cls:"ui", c:COL.muted, a:"end", z:2 });
    /* the tail, on all three views */
    if(atS(k, "name") && !hide && !isS(k, "play")){
      const sh = R.shape;
      if(sh === "sym") sp.push({ t:"vl", k:"mirror", ex:F.med, y1:P.tp - u * .6, y2:P.beamB, c:COL.est, dash:"5 5", z:0 });
      else {
        const a = sh === "pos" ? F.q3 : F.min, b = sh === "pos" ? F.max : F.q1;
        sp.push({ t:"rect", k:"tail", ex1:a, ex2:b, y1:P.tp - u * .4, y2:P.beamB, fill:"rgba(219,39,119,.09)", z:0 });
        sp.push({ t:"tx", k:"taillab", ex:(a + b) / 2, y:P.tp - u * .55, h:"the tail", fs:u * .78, cls:"ui", c:COL.est, z:2 });
      }
    }
    if(atS(k, "centre") && !hide){
      const ms = show(R.m, 1), mdS = vs(F.med);
      sp.push(tri("mtri", R.m, P.yD, COL.mean, .7));
      sp.push({ t:"vl", k:"medline", ex:F.med, y1:P.tp - u * .2, y2:P.yD, c:COL.med, dash:"2 4", z:0 });
      sp.push({ t:"vl", k:"mline", ex:R.m, y1:P.tp - u * .2, y2:P.yD, c:COL.mean, dash:"5 5", z:0 });
      sp.push({ t:"tx", k:"mlab", ex:R.m, y:P.tp - u * .45, h:`mean ${ms.eq === "=" ? "" : "≈ "}${HIDE("v:mean", ms.s)}`, fs:u * .8, cls:"ui", c:COL.mean, z:2 });
      sp.push({ t:"tx", k:"medlab", ex:F.med, y:P.tp - u * .45, h:`median ${HIDE("v:med", mdS)}`, fs:u * .8, cls:"ui", c:COL.med, z:2 });
    }
    if(hide) fiveLabels(F, P.cam, P.boxY - P.bh - u * .4, 1, { fs:u * .66 }).sp.forEach(s => sp.push(s));
    if(isS(k, "play")) sp.push({ t:"tx", k:"shlab", x:G.x0 + G.w, y:P.tp - u * 1.5, h:SHAPE[R.shape], fs:u * .85, cls:"ui", c:R.shape === "sym" ? COL.med : COL.est, a:"end", z:2 });
    return sp;
  }
  function sceneAt(k){ const t = S.q.tab; return t === 1 ? scene1(k) : t === 2 ? scene2(k) : t === 3 ? scene3(k) : scene4(k); }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "x2", "y1", "y2", "ex", "ex1", "ex2", "r", "o", "fs", "sw", "cw", "ch", "b0", "b1", "b2", "b3", "b4", "bh", "yb", "s", "dx"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const loc = (s, e0) => s && s.st ? clamp((e0 - s.st) / .45, 0, 1) : e0;
    A.forEach(a => { if(!mapB.has(a.k)){ const ea = loc(a, e); out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * (1 - seg(ea, 0, .45)) })); } });
    B.forEach(b => {
      const a = mapA.get(b.k), eb = loc(b, e);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * seg(eb, .38, 1) })); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], eb); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, eb);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, eb);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = eb; }
      if(a.lab !== b.lab && b.t === "card"){ m.lab2 = a.lab; m.mix = eb; }
      ["fill", "stroke", "txc", "c"].forEach(p => { if(a[p] && b[p] && a[p] !== b[p] && eb < .5) m[p] = a[p]; });
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, B = sceneAt(k);
    if(S.chip){
      const keepR = S.R, keepL = S.camLock; S.R = S.chip.R0; S.camLock = S.chip.lock || null;
      const A = sceneAt(k); S.R = keepR; S.camLock = keepL;
      return blend(A, B, ease(clamp(S.chip.t, 0, 1)), false);
    }
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1), B, ease(S.pr), false);
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, halo){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function drawBeam(s, o){
    const u = G.u, bt = BT() * (s.small ? .7 : 1), y = s.y, cam = G.cam, ppu = PPU();
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<rect x="${(G.x0 - u * .5).toFixed(1)}" y="${(y - bt / 2).toFixed(1)}" width="${(G.w + u).toFixed(1)}" height="${bt.toFixed(1)}" rx="${(bt / 2).toFixed(1)}" fill="${COL.beam}"/>`;
    if(s.nolab) return h + `</g>`;
    const lab = Math.max(String(Math.round(cam.L)).length, String(Math.round(cam.R)).length);
    const need = lab * u * .5 + u * .9, CAND = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
    let ls = 1000; for(const c of CAND) if(c * ppu >= need){ ls = c; break; }
    const fsl = u * .78, ty = y + bt / 2;
    if(ls > 1 && ppu >= 7){
      for(let v = Math.ceil(cam.L); v <= Math.floor(cam.R); v++){ if(v % ls === 0) continue; const x = X(v); h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .28).toFixed(1)}" stroke="${COL.soft}" stroke-width="1.3"/>`; }
    }
    const under = (G.tris || []).filter(t => Math.abs(t.y - y) < 1 && t.o > .35);
    const ticks = s.edges && s.edges.length * u * 1.6 < G.w ? s.edges : null;
    const list = []; if(ticks) ticks.forEach(v => list.push(v)); else for(let v = Math.ceil(cam.L / ls) * ls; v <= cam.R + 1e-9; v += ls) list.push(v);
    list.forEach(v => {
      const x = X(v);
      h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .5).toFixed(1)}" stroke="${COL.line}" stroke-width="1.8"/>`;
      const lw = String(vs(v)).length * fsl * .3 + u * .82;
      if(!under.some(t => Math.abs(t.x - x) < lw)) h += oneText(x, ty + u * .5 + fsl * 1.05, vs(v), fsl, "middle", "mt", COL.line, 1, true);
    });
    if(s.u) h += oneText(G.x0 + G.w + u * .5, ty + u * .5 + fsl * 2.25, s.u, u * .72, "end", "ui", COL.muted, 1, true);
    return h + `</g>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    let xx = s.ex != null ? X(s.ex) : (s.x || 0);
    switch(s.t){
      case "beam": return drawBeam(s, o);
      case "tri": {
        const bt = BT(), sc = s.s || 1, th = u * 1.45 * sc, hw = u * .82 * sc, y = s.y + bt / 2;
        return `<path d="M${xx.toFixed(1)} ${y.toFixed(1)} L${(xx - hw).toFixed(1)} ${(y + th).toFixed(1)} L${(xx + hw).toFixed(1)} ${(y + th).toFixed(1)} Z" fill="${s.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "dot": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || COL.dot}" stroke="#fff" stroke-width="1.6" opacity="${o.toFixed(3)}"/>`;
      case "ring": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="none" stroke="${s.c}" stroke-width="2.6" opacity="${o.toFixed(3)}"/>`;
      case "vl": return `<line x1="${xx.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${xx.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c}" stroke-width="2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "ln": {
        const x1 = s.ex1 != null ? X(s.ex1) : s.x1, x2 = s.ex2 != null ? X(s.ex2) : s.x2;
        return `<line x1="${x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(1)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} stroke-linecap="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "rect": {
        const x1 = X(s.ex1), x2 = X(s.ex2);
        return `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${s.y1.toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${Math.max(0, s.y2 - s.y1).toFixed(1)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      }
      case "bar": {
        const x1 = X(s.ex1), x2 = X(s.ex2), h = Math.max(0, s.bh);
        if(h < .5) return "";
        return `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${(s.yb - h).toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${h.toFixed(1)}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${(s.sw || 1.6).toFixed(1)}" opacity="${o.toFixed(3)}"/>`;
      }
      case "box": {
        const x0 = X(s.b0), x1 = X(s.b1), x2 = X(s.b2), x3 = X(s.b3), x4 = X(s.b4), y = s.y, bh = s.bh, cap = bh * .7;
        return `<g opacity="${o.toFixed(3)}" stroke-linecap="round">` +
          `<line x1="${x0.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x3.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x4.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x0.toFixed(1)}" y1="${(y - cap).toFixed(1)}" x2="${x0.toFixed(1)}" y2="${(y + cap).toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x4.toFixed(1)}" y1="${(y - cap).toFixed(1)}" x2="${x4.toFixed(1)}" y2="${(y + cap).toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<rect x="${Math.min(x1, x3).toFixed(1)}" y="${(y - bh).toFixed(1)}" width="${Math.abs(x3 - x1).toFixed(1)}" height="${(2 * bh).toFixed(1)}" rx="2" fill="rgba(124,58,237,.14)" stroke="${COL.q}" stroke-width="2.4"/>` +
          `<line x1="${x2.toFixed(1)}" y1="${(y - bh).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y + bh).toFixed(1)}" stroke="${COL.med}" stroke-width="3.4"/></g>`;
      }
      case "card": {
        const x = s.x - s.cw / 2, rx = Math.min(s.cw, s.ch) * .2;
        let h = `<g opacity="${o.toFixed(3)}"><rect x="${x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.cw.toFixed(1)}" height="${s.ch.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.sw.toFixed(1)}"/>`;
        h += oneText(s.x, s.y + s.ch / 2 + s.fs * .36, s.lab, s.fs, "middle", "mt", s.txc || COL.ink, 1);
        return h + `</g>`;
      }
      case "brk": {
        const x1 = s.ex1 != null ? X(s.ex1) : s.x1, x2 = s.ex2 != null ? X(s.ex2) : s.x2, y = s.y, c = s.c, t = (s.up ? -1 : 1) * u * .42, xm = (x1 + x2) / 2;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M${x1.toFixed(1)} ${(y + t).toFixed(1)} V${y.toFixed(1)} H${x2.toFixed(1)} V${(y + t).toFixed(1)}"/>${s.up ? "" : `<path d="M${xm.toFixed(1)} ${(y + t).toFixed(1)} V${y.toFixed(1)}"/>`}</g>`;
        if(s.lab){
          const fs = u * (s.up ? .66 : .8), w = txW(s.lab, fs, "ui"), lx = clamp(xm, w / 2 + 4, G.W - w / 2 - 4);
          h += oneText(lx, s.up ? y + u * .95 : y - u * .38, s.lab, fs, "middle", "ui", c, o, true);
        }
        return h;
      }
      case "tx": {
        const a = s.a || "middle", cls = s.cls || "mt", fs = s.fs || u;
        if(!s.h && !s.h2) return "";
        let x = xx + (s.dx || 0);
        const wt = txW(s.h || "", fs, cls);
        if(a === "middle") x = clamp(x, wt / 2 + 4, G.W - wt / 2 - 4);
        else if(a === "start") x = Math.min(x, G.W - wt - 4);
        else if(a === "end") x = Math.max(x, wt + 4);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h) return oneText(x, s.y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), true) + oneText(x, s.y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), true);
        return oneText(x, s.y, s.h, fs, a, cls, s.c || COL.ink, o, true);
      }
    }
    return "";
  }
  /* the mean and median labels push apart when they would overlap */
  function spreadLabels(sp){
    const tops = sp.filter(s => s.t === "tx" && (s.k === "mlab" || s.k === "medlab") && (s.o == null || s.o > .05));
    if(tops.length === 2){
      const [a, b] = tops, xa = X(a.ex), xb = X(b.ex), wa = txW(a.h || "", a.fs, a.cls), wb = txW(b.h || "", b.fs, b.cls);
      if(Math.abs(xa - xb) < (wa + wb) / 2 + G.u * .6){
        const L = xa <= xb ? a : b, Rr = L === a ? b : a;
        L.a = "end"; L.dx = -G.u * .3; Rr.a = "start"; Rr.dx = G.u * .3;
      }
    }
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = sp.find(s => s.t === "cam") || { L:0, R:10 };
    G.cam = { L:cam.L, R:cam.R };
    spreadLabels(sp);
    G.tris = sp.filter(s => s.t === "tri").map(s => ({ x:X(s.ex), y:s.y, o:s.o == null ? 1 : s.o }));
    let back = "", front = "";
    sp.forEach(s => {
      if(s.t === "cam") return;
      const h = renderSprite(s);
      if(!h) return;
      if((s.z || 1) === 0) back += h; else front += h;
    });
    const out = back + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.dots = sp.filter(s => s.t === "dot" && /^d\d+$/.test(s.k)).map(s => ({ i:+s.k.slice(1), x:X(s.ex), y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: choices and the merits card ---------------- */
  function playChips(){
    const sh = G.W < 640, L = (a, b) => sh ? b : a;
    let h = `<span class="ovAsk">${L("Try a change:", "Try:")}</span>`;
    if(S.q.tab === 3){
      h += `<button type="button" class="ovChip" data-act="far" title="Move one value far away">${L("One value far away", "One far")}</button>`;
      h += `<button type="button" class="ovChip" data-act="spread" title="Spread the middle values out">${L("Spread the middle", "Spread")}</button>`;
      h += `<button type="button" class="ovChip" data-act="squeeze" title="Squeeze the middle values together">${L("Squeeze the middle", "Squeeze")}</button>`;
    } else {
      h += `<button type="button" class="ovChip" data-act="shape" data-v="sym" title="Make it symmetric">${L("Symmetric", "Symmetric")}</button>`;
      h += `<button type="button" class="ovChip" data-act="shape" data-v="pos" title="A tail to the right">${L("Tail to the right", "Tail right")}</button>`;
      h += `<button type="button" class="ovChip" data-act="shape" data-v="neg" title="A tail to the left">${L("Tail to the left", "Tail left")}</button>`;
    }
    h += `<button type="button" class="ovChip reset" data-act="reset" title="Start again">&#8634;${L(" Start again", "")}</button>`;
    return h;
  }
  function voteHTML(ask, opts){
    const v = S.vote;
    return `<div class="ovRow"><span class="ovAsk">${ask}</span>` + opts.map(([key, t]) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`).join("") + `</div>`;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", u = G.u;
    if(!q) return null;
    const topStyle = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 920)}px;`;
    if(id === "play") return { key:"play", top:true, html:`<div class="ovRow">${playChips()}</div>`, style:topStyle, on:true };
    if(id === "guess"){
      if(q.tab === 1) return { key:"vote1", top:true, html:voteHTML("Which section holds the most values?", [["long", "The longest section"], ["short", "The shortest section"], ["same", "They all hold the same"]]), style:topStyle, on:true };
      if(q.tab === 2 && q.kind === "read") return { key:"vote2", top:true, html:voteHTML("What percentage is inside the box?", [["25", "25%"], ["50", "50%"], ["75", "75%"]]), style:topStyle, on:true };
      if(q.tab === 3) return { key:"vote3", top:true, html:voteHTML("Which will change more?", [["range", "The range"], ["iqr", "The IQR"], ["same", "Both the same"]]), style:topStyle, on:true };
      if(q.tab === 4) return { key:"vote4", top:true, html:voteHTML("What shape is it?", [["sym", "Symmetric"], ["pos", "Tail to the right"], ["neg", "Tail to the left"]]), style:topStyle, on:true };
    }
    if(q.tab === 3 && id === "merits"){
      const w = Math.min(G.W - u * 1.2, u * 38);
      return { key:"merits", html:`<div class="ovCard ovMerits" style="--mf:${(u * .86).toFixed(1)}px"><div><b>Range</b><span>max − min</span><ul><li>Quick to work out</li><li>Uses only two values</li><li>One unusual value changes it a lot</li></ul></div><div><b class="cSd">IQR</b><span>${Q3H} − ${Q1H}</span><ul><li>The spread of the middle half</li><li>Extreme values hardly change it</li><li>Better when there are outliers</li></ul></div></div>`,
        style:`left:50%;top:${(u * .4).toFixed(0)}px;transform:translateX(-50%);width:${w.toFixed(0)}px;`, on:false };
    }
    return null;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv");
    const want = [];
    const B = ovFor(k);
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    if(B) want.push([B, seg(prog, .35, 1)]);
    if(S.pr < 1 && k > 0){ const A = ovFor(k - 1); if(A && (!B || A.key !== B.key)) want.push([A, 1 - seg(prog, 0, .5)]); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      el.style.cssText = o.style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
      /* a top overlay can wrap: the board moves down by however tall it really is */
      if(o.top){ const hh = el.offsetTop + el.offsetHeight; if(Math.abs(hh - (G.ovH[o.key] || 0)) > 2){ G.ovH[o.key] = hh; lastSvg = ""; requestAnimationFrame(() => draw()); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get BOXSVG(){ return BOXSVG; },
      get BT(){ return BT; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get CTXI(){ return CTXI; },
      get DEFQ(){ return DEFQ; },
      get FIVE(){ return FIVE; },
      get G(){ return G; },
      get GCTX(){ return GCTX; },
      get GCTXI(){ return GCTXI; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PPU(){ return PPU; },
      get Q1H(){ return Q1H; },
      get Q1T(){ return Q1T; },
      get Q3H(){ return Q3H; },
      get Q3T(){ return Q3T; },
      get S(){ return S; },
      get SEC(){ return SEC; },
      get SECC(){ return SECC; },
      get SHAPE(){ return SHAPE; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get UN(){ return UN; },
      get W8(){ return W8; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get X(){ return X; },
      get XS(){ return XS; },
      get atS(){ return atS; },
      get binsFor(){ return binsFor; },
      get blend(){ return blend; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get chips(){ return chips; },
      get clamp(){ return clamp; },
      get classAt(){ return classAt; },
      get classesOf(){ return classesOf; },
      get clsName(){ return clsName; },
      get clumped(){ return clumped; },
      get counts(){ return counts; },
      get ctxOf(){ return ctxOf; },
      get dataAt3(){ return dataAt3; },
      get derive(){ return derive; },
      get dotR(){ return dotR; },
      get drawBeam(){ return drawBeam; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get farOf(){ return farOf; },
      get fences(){ return fences; },
      get fiveLabels(){ return fiveLabels; },
      get frame(){ return frame; },
      get graphPt(){ return graphPt; },
      get groupedSet(){ return groupedSet; },
      get halfOf(){ return halfOf; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get levelsSorted(){ return levelsSorted; },
      get listJoin(){ return listJoin; },
      get makeQ(){ return makeQ; },
      get makeSet(){ return makeSet; },
      get maxRep(){ return maxRep; },
      get mean(){ return mean; },
      get median(){ return median; },
      get mshow(){ return mshow; },
      get nFor(){ return nFor; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ovFor(){ return ovFor; },
      get pick(){ return pick; },
      get plan1(){ return plan1; },
      get plan2(){ return plan2; },
      get plan3(){ return plan3; },
      get plan4(){ return plan4; },
      get playChips(){ return playChips; },
      get posOf(){ return posOf; },
      get posTxt(){ return posTxt; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get sampleShape(){ return sampleShape; },
      get save(){ return save; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene2grouped(){ return scene2grouped; },
      get scene2read(){ return scene2read; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get sceneAt(){ return sceneAt; },
      get sdPop(){ return sdPop; },
      get sectionOf(){ return sectionOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shapeOf(){ return shapeOf; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get skewOf(){ return skewOf; },
      get sortN(){ return sortN; },
      get spreadLabels(){ return spreadLabels; },
      get spreadMid(){ return spreadMid; },
      get sqDev(){ return sqDev; },
      get stacks(){ return stacks; },
      get statsOf(){ return statsOf; },
      get sum(){ return sum; },
      get tally(){ return tally; },
      get tipOf(){ return tipOf; },
      get topPad(){ return topPad; },
      get tri(){ return tri; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get uw(){ return uw; },
      get vals(){ return vals; },
      get visLen(){ return visLen; },
      get voteHTML(){ return voteHTML; },
      get vs(){ return vs; },
      get whereTxt(){ return whereTxt; },
      get whereW(){ return whereW; },
      get whiskOf(){ return whiskOf; },
      get word(){ return word; }
  };
})(HOOK);
ENG.cmp = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): statistics, contexts and questions.
     The Data series' engine (Tool 1 started it, Tool 2 added the five-number summary and shapes). This copy adds
     groups to compare. Conventions (claude/data-series-plan.md): σ is the POPULATION standard deviation;
     quartiles leave the median out of both halves when n is odd.
     ===================================================================== */
  /* Falcons' scores, Route 21's times */
  const pos = n => n + (/s$/i.test(n) ? "'" : "'s");
  const sum = a => a.reduce((s, x) => s + x, 0);
  const sortN = a => a.slice().sort((x, y) => x - y);
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const mean = a => r10(sum(a) / a.length);
  function median(a){ const s = sortN(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : r10((s[n / 2 - 1] + s[n / 2]) / 2); }
  function quartiles(a){
    const s = sortN(a), n = s.length, h = Math.floor(n / 2);
    return { min:s[0], q1:median(s.slice(0, h)), med:median(s), q3:median(s.slice(n % 2 ? h + 1 : h)), max:s[n - 1] };
  }
  const sqDev = a => { const m = sum(a) / a.length; return a.map(x => (x - m) * (x - m)); };
  const sdPop = a => Math.sqrt(sum(sqDev(a)) / a.length);
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  function show(x, dp){
    const f = Math.pow(10, dp), r = Math.round(x * f) / f, exact = Math.abs(r - x) < 1e-9;
    let s = exact ? vs(r) : r.toFixed(dp).replace("-", MINUS);
    return { s, eq:exact ? "=" : "≈", exact, v:r };
  }
  const ORD = n => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  function posOf(n){
    const h = Math.floor(n / 2), lowN = h, upStart = n % 2 ? h + 2 : h + 1;
    const mid = (a, b) => (a + b) / 2;
    return { min:1, q1:mid(1, lowN), med:(n + 1) / 2, q3:mid(upStart, n), max:n, lowN, upStart };
  }
  function skewOf(a){ const m = sum(a) / a.length, s = sdPop(a); if(s < 1e-9) return 0; return sum(a.map(x => Math.pow((x - m) / s, 3))) / a.length; }
  function shapeOf(a){ const g = skewOf(a); return Math.abs(g) < .45 ? "sym" : g > 0 ? "pos" : "neg"; }
  const SHAPE = { sym:"symmetric", pos:"positively skewed", neg:"negatively skewed" };
  function fences(F){ const i = F.q3 - F.q1; return { lo:r10(F.q1 - 1.5 * i), hi:r10(F.q3 + 1.5 * i) }; }

  /* ---------------- contexts: two or three groups to compare (all data made up) ----------------
     t(n, g): the question card's sentence; d: a short description; names: up to three groups; u: unit; lo..hi: plausible values;
     dir: "low" when smaller is better, "high" when bigger is better, null when neither is better (the ask then means higher);
     nn: the values as a plural noun; hiA / loA: the words for higher and lower values; ask: the prediction question;
     goal: what "better" means; sk: the shape the context usually has; t2: Which measure? (tab 2) can use it (a natural tail) */
  const CMP = [
    { id:"bus", t:(n, g) => `Minutes to get to school on ${word(g)} bus routes, on ${n} school days each`, d:"travel times to school on two bus routes",
      names:["Route 21", "Route 34", "Route 40"], u:"min", lo:14, hi:44, floor:5, dir:"low", nn:"travel times", hiA:"longer", loA:"shorter",
      m:"travel time", q:"travel times", goal:"a quick trip", ask:"Which route is usually quicker?", must:"must not be late", sk:"pos", t2:true },
    { id:"fert", t:(n, g) => `Heights of tomato plants after six weeks: ${n} plants grown with each of ${word(g)} fertilisers`, d:"heights of tomato plants grown with two fertilisers",
      names:["Fertiliser A", "Fertiliser B", "Fertiliser C"], u:"cm", lo:30, hi:78, floor:5, dir:"high", nn:"plants", hiA:"taller", loA:"shorter",
      m:"height", q:"heights", goal:"tall plants", ask:"Which fertiliser usually grows taller plants?", must:"need every plant to reach a good height", sk:"sym" },
    { id:"battery", t:(n, g) => `Hours that ${n} batteries of each of ${word(g)} brands lasted in a torch`, d:"how long batteries of two brands lasted",
      names:["Brand X", "Brand Y", "Brand Z"], u:"h", lo:8, hi:32, floor:1, dir:"high", nn:"running times", hiA:"longer", loA:"shorter",
      m:"running time", q:"running times", goal:"long-lasting batteries", ask:"Which brand usually lasts longer?", must:"need the torch to work all night", sk:"neg" },
    { id:"classes", t:(n, g) => `Marks out of 50 on the same test: ${n} students in each of ${word(g)} Year 9 classes`, d:"marks on the same test in two classes",
      names:["9A", "9B", "9C"], u:"marks", lo:12, hi:50, floor:0, cap:50, dir:"high", nn:"marks", hiA:"higher", loA:"lower",
      m:"mark", q:"marks", goal:"high marks", ask:"Which class usually scored higher?", must:"want every student to pass", sk:"neg" },
    { id:"pizza", t:(n, g) => `Minutes for ${n} deliveries from each of ${word(g)} pizza shops`, d:"delivery times from two pizza shops",
      names:["Harbour Pizza", "Hilltop Pizza", "Corner Pizza"], u:"min", lo:15, hi:60, floor:5, dir:"low", nn:"delivery times", hiA:"longer", loA:"shorter",
      m:"delivery time", q:"delivery times", goal:"a fast delivery", ask:"Which shop usually delivers faster?", must:"need the pizza by 7 o'clock", sk:"pos", t2:true },
    { id:"jump", t:(n, g) => `Standing long jumps of ${n} Year 9 students at each of ${word(g)} schools`, d:"standing long jumps at two schools",
      names:["Northside", "Southside", "Westside"], u:"cm", lo:120, hi:226, floor:50, dir:"high", nn:"jumps", hiA:"longer", loA:"shorter",
      m:"jump", q:"jumps", goal:"long jumps", ask:"At which school did students usually jump further?", must:"want every student over a line", sk:"sym" },
    { id:"temp", t:(n, g) => `Maximum temperature on ${n} days in April in each of ${word(g)} towns`, d:"maximum temperatures in April in two towns",
      names:["Coastal town", "Inland town", "Mountain town"], u:"°C", lo:12, hi:36, dir:null, nn:"temperatures", hiA:"higher", loA:"lower",
      m:"temperature", q:"temperatures", ask:"Which town is usually warmer?", sk:"sym" },
    { id:"apples", t:(n, g) => `Masses of ${n} apples picked from each of ${word(g)} orchards`, d:"masses of apples from two orchards",
      names:["Orchard A", "Orchard B", "Orchard C"], u:"g", lo:110, hi:232, floor:50, dir:"high", nn:"apples", hiA:"heavier", loA:"lighter",
      m:"mass", q:"masses", goal:"big apples", ask:"Which orchard usually grows heavier apples?", must:"need every apple to be big enough to sell", sk:"sym" },
    { id:"clinic", t:(n, g) => `Minutes ${n} patients waited at each of ${word(g)} medical clinics`, d:"waiting times at two medical clinics",
      names:["Bay Clinic", "Park Clinic", "Hill Clinic"], u:"min", lo:3, hi:56, floor:0, dir:"low", nn:"waiting times", hiA:"longer", loA:"shorter",
      m:"waiting time", q:"waiting times", goal:"a short wait", ask:"At which clinic do patients usually wait less?", must:"must be out in half an hour", sk:"pos", t2:true },
    { id:"netball", t:(n, g) => `Goals scored in ${n} games by each of ${word(g)} netball teams`, d:"goals scored by two netball teams",
      names:["Kestrels", "Falcons", "Hawks"], u:"goals", lo:15, hi:54, floor:0, dir:"high", nn:"scores", hiA:"higher", loA:"lower",
      m:"score", q:"scores", goal:"high scores", ask:"Which team usually scores more?", must:"need to score at least 30 every game", sk:"sym" },
    { id:"screen", t:(n, g) => `Minutes ${n} students in each of ${word(g)} year groups spent on a screen yesterday`, d:"screen time yesterday in two year groups",
      names:["Year 8", "Year 10", "Year 12"], u:"min", lo:20, hi:150, floor:0, dir:null, nn:"screen times", hiA:"longer", loA:"shorter",
      m:"screen time", q:"screen times", ask:"Which year group usually spends longer on a screen?", sk:"pos", t2:true, only2:true },
    { id:"money", t:(n, g) => `Pocket money in dollars a week for ${n} students in each of ${word(g)} year groups`, d:"weekly pocket money in two year groups",
      names:["Year 7", "Year 9", "Year 11"], u:"dollars", lo:0, hi:60, floor:0, dir:null, nn:"amounts", hiA:"higher", loA:"lower",
      m:"amount", q:"amounts", ask:"Which year group usually gets more pocket money?", sk:"pos", t2:true, only2:true }
  ];
  const CMPI = {}; CMP.forEach(c => { CMPI[c.id] = c; });

  /* ---------------- making data ---------------- */
  const tally = v => { const c = {}; v.forEach(x => { c[x] = (c[x] || 0) + 1; }); return c; };
  const maxRep = v => Math.max(...Object.values(tally(v)));
  const W8 = {
    sym:t => 1.12 - Math.pow(Math.abs(2 * t - 1), 1.3),
    pos:t => Math.pow(1 - t, 2.1) + .05,
    neg:t => Math.pow(t, 2.1) + .05,
    uni:() => 1
  };
  function sampleShape(lo, hi, n, shape){
    const vals = [], wts = [], f = W8[shape] || W8.sym;
    for(let v = lo; v <= hi; v++){ vals.push(v); wts.push(Math.max(.001, f((v - lo) / Math.max(1, hi - lo)))); }
    const tot = sum(wts), out = [];
    for(let i = 0; i < n; i++){ let r = Math.random() * tot, j = 0; while(r > wts[j] && j < wts.length - 1){ r -= wts[j]; j++; } out.push(vals[j]); }
    return out;
  }
  /* n values in a window round centre c of width w, kept inside the context's limits */
  function groupAt(c, n, ctr, w, shape){
    let a = Math.round(ctr - w / 2), b = Math.round(ctr + w / 2);
    a = Math.max(a, c.floor != null ? c.floor : -1e9, c.lo - 4); b = Math.min(b, c.cap != null ? c.cap : 1e9, c.hi + 4);
    if(b - a < 5) return null;
    return sampleShape(a, b, n, shape);
  }
  /* a group is usable: not too many repeats, enough different values, a box with some width */
  function okGroup(v, c){
    if(!v) return false;
    const F = quartiles(v), minR = c ? Math.max(5, (c.hi - c.lo) * .2) : 5;
    return maxRep(v) <= (v.length > 16 ? 4 : 3) && new Set(v).size >= Math.min(6, v.length - 2) && F.q3 - F.q1 >= 2 && F.max - F.min >= minR;
  }
  const nFor = size => size === "more" ? rnd(16, 21) : rnd(12, 15);
  const better = (c, x, y) => (c.dir === "low" ? x < y : x > y);      /* is x better than y (higher when neither is better) */
  const iqrOf = v => { const F = quartiles(v); return F.q3 - F.q1; };

  /* tab 1: two or three groups. centre: different medians, similar spreads · spread: about the same median, one far more consistent ·
     tradeoff: one better typically, the other more consistent · three: three groups */
  function compareSets(c, kind, n){
    const span = c.hi - c.lo, sh = () => pick(["sym", "sym", "uni", c.sk === "sym" ? "sym" : c.sk]);
    for(let t = 0; t < 500; t++){
      let G = null;
      if(kind === "centre"){
        const w = span * (.42 + Math.random() * .16), d = span * (.24 + Math.random() * .12), c1 = c.lo + w / 2 + Math.random() * Math.max(1, span - w - d);
        G = [groupAt(c, n, c1, w, sh()), groupAt(c, n, c1 + d, w * (.9 + Math.random() * .2), sh())];
        if(!G.every(v => okGroup(v, c))) continue;
        const [A, B] = G.map(quartiles), iA = A.q3 - A.q1, iB = B.q3 - B.q1;
        if(Math.abs(A.med - B.med) < Math.max(3, .6 * Math.max(iA, iB))) continue;
        if(Math.max(iA, iB) / Math.min(iA, iB) >= 1.28) continue;    /* similar: neither counts as more consistent (that needs 1.3) */
      } else if(kind === "spread"){
        const ctr = c.lo + span * (.4 + Math.random() * .2), w1 = span * (.22 + Math.random() * .08), w2 = span * (.7 + Math.random() * .2);
        G = [groupAt(c, n, ctr, w1, "sym"), groupAt(c, n, ctr + rnd(-1, 1), w2, pick(["sym", "uni"]))];
        if(!G.every(v => okGroup(v, c))) continue;
        const [A, B] = G.map(quartiles), iA = A.q3 - A.q1, iB = B.q3 - B.q1;
        if(Math.abs(A.med - B.med) > Math.max(1, .15 * Math.min(iA, iB))) continue;
        if(iB / iA < 1.9) continue;
      } else if(kind === "tradeoff"){
        /* the first group is better typically and less consistent */
        const w1 = span * (.68 + Math.random() * .18), w2 = span * (.26 + Math.random() * .08), d = span * (.13 + Math.random() * .07);
        const mid = c.lo + span * (.42 + Math.random() * .16), s = c.dir === "low" ? -1 : 1;
        G = [groupAt(c, n, mid + s * d / 2, w1, pick(["sym", "uni"])), groupAt(c, n, mid - s * d / 2, w2, "sym")];
        if(!G.every(v => okGroup(v, c))) continue;
        const [A, B] = G.map(quartiles), iA = A.q3 - A.q1, iB = B.q3 - B.q1;
        if(!better(c, A.med, B.med) || Math.abs(A.med - B.med) < Math.max(2, .3 * (iA + iB) / 2)) continue;
        if(iA / iB < 1.7) continue;
        /* the consistent group's worst value is less bad, so "must not be late" has a clear answer */
        if(c.dir === "low" ? !(B.max < A.max - 1) : !(B.min > A.min + 1)) continue;
      } else {
        const w = span * (.3 + Math.random() * .12), ws = shuffle([w, w * 1.6, w * 2.1]), cs = shuffle([.3, .5, .7]).map(p => c.lo + span * p);
        G = [0, 1, 2].map(i => groupAt(c, n, cs[i] + rnd(-2, 2), ws[i], sh()));
        if(!G.every(v => okGroup(v, c))) continue;
        const F = G.map(quartiles), md = F.map(f => f.med).sort((x, y) => x - y), iq = F.map(f => f.q3 - f.q1);
        if(md[1] - md[0] < 3 || md[2] - md[1] < 3) continue;
        const sq = iq.slice().sort((x, y) => x - y);
        if(sq[1] / sq[0] < 1.3 || sq[2] / sq[1] < 1.2) continue;
      }
      return G.map(shuffle);
    }
    return null;
  }
  /* tab 2: the mean and the median disagree (one group has a tail), or agree (both symmetric) */
  function measureSets(c, kind, n){
    const span = c.hi - c.lo;
    for(let t = 0; t < 600; t++){
      let A, B;
      if(kind === "disagree"){
        const w = span * (.3 + Math.random() * .12), cA = c.lo + span * (.34 + Math.random() * .12), cB = cA - span * (.08 + Math.random() * .06);
        const tl = rnd(2, Math.max(2, Math.floor(n / 5)));
        A = groupAt(c, n, cA, w, "sym");
        const bulk = groupAt(c, n - tl, cB, w * .85, "sym");
        if(!A || !bulk) continue;
        const tailLo = Math.round(cA + w * .7), tailHi = Math.min(c.cap != null ? c.cap : 1e9, Math.round(c.hi + span * .25));
        if(tailHi - tailLo < 4) continue;
        B = bulk.concat(sampleShape(tailLo, tailHi, tl, "uni"));
        if(!okGroup(A, c) || maxRep(B) > (n > 16 ? 4 : 3) || new Set(B).size < 6) continue;
        const FA = quartiles(A), FB = quartiles(B), mA = mean(A), mB = mean(B);
        if(FA.med - FB.med < Math.max(1.5, .15 * (FA.q3 - FA.q1))) continue;
        if(mB - mA < Math.max(1, .1 * sdPop(A))) continue;
        if(shapeOf(B) !== "pos" || shapeOf(A) !== "sym") continue;
      } else {
        const w = span * (.36 + Math.random() * .14), cA = c.lo + span * (.36 + Math.random() * .1), d = span * (.12 + Math.random() * .1);
        A = groupAt(c, n, cA, w, "sym"); B = groupAt(c, n, cA + d, w * (.85 + Math.random() * .3), "sym");
        if(!okGroup(A, c) || !okGroup(B, c)) continue;
        if(shapeOf(A) !== "sym" || shapeOf(B) !== "sym") continue;
        const FA = quartiles(A), FB = quartiles(B);
        if(FB.med - FA.med < 2 || mean(B) - mean(A) < 1.5) continue;
        if(Math.abs(mean(A) - FA.med) > .2 * (FA.q3 - FA.q1) + .6 || Math.abs(mean(B) - FB.med) > .2 * (FB.q3 - FB.q1) + .6) continue;
      }
      return Math.random() < .5 ? [shuffle(A), shuffle(B)] : [shuffle(B), shuffle(A)];
    }
    return null;
  }
  /* tab 3: two groups of different sizes. clear: a median outside the other box · overlap: each median inside the other box */
  function claimSets(c, kind, n){
    const span = c.hi - c.lo;
    for(let t = 0; t < 500; t++){
      const nB = n + rnd(2, 6) * (Math.random() < .5 ? 1 : -1), nn = [n, Math.max(10, Math.min(24, nB))];
      if(nn[0] === nn[1]) continue;
      const w1 = span * (.34 + Math.random() * .16), w2 = w1 * (Math.random() < .5 ? 1.35 + Math.random() * .4 : .65 + Math.random() * .1);
      const d = kind === "clear" ? span * (.24 + Math.random() * .12) : span * (.04 + Math.random() * .08);
      const c1 = c.lo + span * (.28 + Math.random() * .12);
      const G = [groupAt(c, nn[0], c1, w1, pick(["sym", "uni", c.sk])), groupAt(c, nn[1], c1 + d, w2, pick(["sym", "uni", c.sk]))];
      if(!G.every(v => okGroup(v, c))) continue;
      const [A, B] = G.map(quartiles), iA = A.q3 - A.q1, iB = B.q3 - B.q1;
      const outA = B.med > A.q3 || B.med < A.q1, outB = A.med > B.q3 || A.med < B.q1;
      if(Math.abs(A.med - B.med) < 2 || Math.max(iA, iB) / Math.min(iA, iB) < 1.25) continue;
      if(kind === "clear" && !(outA || outB)) continue;
      if(kind === "overlap" && (outA || outB)) continue;
      return Math.random() < .5 ? G.map(shuffle) : [shuffle(G[1]), shuffle(G[0])];
    }
    return null;
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "Mixed"], ["centre", "Different centres, similar spreads"], ["spread", "The same centre, different spreads"], ["tradeoff", "Better typically, or more consistent?"], ["three", "Three groups"]],
    2:[["mix", "Mixed"], ["disagree", "The mean and median disagree"], ["agree", "The mean and median agree"]],
    3:[["mix", "Mixed"], ["clear", "A clear difference"], ["overlap", "Boxes that overlap a lot"]]
  };
  function makeQ(tab, kind, opt){
    opt = opt || {};
    const size = opt.size || "few";
    if(tab === 1){
      const k = kind === "mix" ? pick(["centre", "centre", "spread", "tradeoff", "tradeoff", "three"]) : kind;
      const pool = CMP.filter(c => (k === "tradeoff" ? c.dir : true) && (k !== "three" || !c.only2));
      const c = pick(pool), g = compareSets(c, k, nFor(size));
      return g ? { tab, kind:k, ctx:c.id, groups:g } : null;
    }
    if(tab === 2){
      const k = kind === "mix" ? (Math.random() < .75 ? "disagree" : "agree") : kind;
      const c = pick(CMP.filter(x => k === "agree" ? x.sk === "sym" || x.t2 : x.t2)), g = measureSets(c, k, nFor(size));
      return g ? { tab, kind:k, ctx:c.id, groups:g } : null;
    }
    const k = kind === "mix" ? pick(["clear", "overlap"]) : kind;
    const c = pick(CMP), g = claimSets(c, k, nFor(size));
    return g ? { tab, kind:k, ctx:c.id, groups:g } : null;
  }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, kind:"tradeoff", ctx:"bus", groups:[[19, 27, 22, 35, 18, 24, 31, 21, 26, 17, 29, 23, 38, 20],
                                                         [26, 28, 25, 30, 27, 29, 24, 28, 31, 26, 27, 25, 29, 28]] }),
    2:() => ({ tab:2, kind:"disagree", ctx:"clinic", groups:[[20, 23, 17, 25, 22, 19, 26, 21, 24, 18, 23, 22, 28, 20],
                                                           [14, 18, 16, 20, 15, 19, 17, 13, 21, 18, 16, 46, 52, 58]] }),
    3:() => ({ tab:3, kind:"overlap", ctx:"fert", groups:[[44, 51, 38, 47, 55, 42, 49, 46, 58, 40, 52, 45, 50],
                                                         [47, 60, 39, 46, 66, 44, 57, 50, 62, 35, 55, 49, 58, 52, 43, 48]] })
  };
  function statsOf(a){
    const n = a.length, s = sortN(a), F = quartiles(a);
    return Object.assign({ a, n, s, m:mean(a), sd:sdPop(a), md:F.med, rg:r10(F.max - F.min), iqr:r10(F.q3 - F.q1), F, shape:shapeOf(a), g:skewOf(a) }, F);
  }
  function ctxOf(q){
    if(q.own){
      const gs = q.groups.length, all = [].concat(...q.groups);
      return { t:() => q.own.what || "Your data", d:q.own.what || "your data", names:q.own.names, u:q.own.unit || "", lo:Math.min(...all), hi:Math.max(...all), dir:null,
        nn:"values", m:"value", q:"values", hiA:"higher", loA:"lower", ask:"Which is usually higher?", own:true, gs };
    }
    return CMPI[q.ctx];
  }
  /* which group comes out ahead by a statistic: i, or -1 when they are about the same */
  function aheadBy(R, key, tol){
    const v = R.G.map(D => D[key]), best = v.map((x, i) => i).sort((i, j) => R.c.dir === "low" ? v[i] - v[j] : v[j] - v[i]);
    return Math.abs(v[best[0]] - v[best[1]]) <= tol ? -1 : best[0];
  }
  function derive(q){
    const c = ctxOf(q), R = { tab:q.tab, kind:q.kind, c, u:c.u || "", G:q.groups.map(statsOf) };
    R.g = R.G.length;
    R.names = (c.names || []).slice(0, R.g);
    const all = [].concat(...q.groups); R.lo = Math.min(...all); R.hi = Math.max(...all);
    const iqs = R.G.map(D => D.iqr), tolM = Math.max(1, .15 * Math.min(...iqs));
    R.typ = aheadBy(R, "md", tolM);                                       /* better (or higher) typically */
    const order = iqs.map((x, i) => i).sort((i, j) => iqs[i] - iqs[j]);
    R.cons = iqs[order[1]] / Math.max(1e-9, iqs[order[0]]) >= 1.3 ? order[0] : -1;   /* the most consistent (smallest IQR) */
    if(q.tab === 1) R.ovl = R.g === 2 && R.typ >= 0 ? overlapOf(R) : null;
    if(q.tab === 1) R.dec = decisionOf(R);
    if(q.tab === 2){
      const [A, B] = R.G;
      R.byMean = A.m > B.m ? 0 : 1; R.byMed = A.md > B.md ? 0 : 1;
      R.disagree = R.byMean !== R.byMed;
      R.tail = R.G.map(D => D.shape).findIndex(s => s !== "sym");
    }
    if(q.tab === 3){ if(!q.st) q.st = statementsFor(R); R.st = q.st; R.real = realOf(R); }
    return R;
  }
  /* tab 1: how much of the typically-better group is past the other group's median, from the box plot and from the dots */
  function overlapOf(R){
    if(R.g !== 2) return null;
    const i = R.typ >= 0 ? R.typ : (R.cons >= 0 ? R.cons : 0), j = 1 - i, A = R.G[i], B = R.G[j], v = B.md;
    /* "past" means better than v: below it when smaller is better, otherwise above it */
    const low = R.c.dir === "low" || (R.c.dir == null && A.md < v);
    const cnt = A.a.filter(x => low ? x < v : x > v).length;
    let frac, sec;
    if(low){
      if(v > A.q3){ frac = "more than 75%"; sec = 3; } else if(v > A.md){ frac = "more than half"; sec = 2; } else if(v > A.q1){ frac = "more than a quarter"; sec = 1; } else { frac = "less than a quarter"; sec = 0; }
    } else {
      if(v < A.q1){ frac = "more than 75%"; sec = 3; } else if(v < A.md){ frac = "more than half"; sec = 2; } else if(v < A.q3){ frac = "more than a quarter"; sec = 1; } else { frac = "less than a quarter"; sec = 0; }
    }
    return { i, j, v, low, cnt, n:A.n, frac, sec };
  }
  /* tab 1: the decision, in words */
  function decisionOf(R){
    const c = R.c, N = R.names;
    if(!c.dir) return { w:-1, txt:`Neither is better: these are just two ${R.g === 2 ? "groups" : "places"} to describe. Say how they differ in centre, spread and shape.` };
    if(R.g === 3){
      const t = R.typ, k = R.cons;
      if(t >= 0 && t === k) return { w:t, txt:`${N[t]}: typically the best, and the most consistent too.` };
      if(t >= 0 && k >= 0) return { w:t, txt:`It depends what matters. ${N[t]} is typically the best, but ${N[k]} is the most consistent.` };
      return { w:t, txt:t >= 0 ? `${N[t]}: typically the best.` : "They are typically about the same; look at the spreads." };
    }
    const t = R.typ, k = R.cons;
    if(t >= 0 && (k < 0 || k === t)) return { w:t, txt:`${N[t]}: its ${c.nn} are typically ${c.dir === "low" ? c.loA : c.hiA}` + (k === t ? ", and more consistent too." : ", and about as consistent.") };
    if(t < 0 && k >= 0) return { w:k, txt:`Typically about the same, so choose ${N[k]}: it is more consistent, so you can be surer what you will get. If you ${c.must}, that matters.` };
    if(t >= 0 && k >= 0){
      /* better typically against more consistent: for someone who can't afford a bad one, the worst value decides */
      const worst = R.G.map(D => c.dir === "low" ? D.max : D.min), safe = c.dir === "low" ? (worst[0] <= worst[1] ? 0 : 1) : (worst[0] >= worst[1] ? 0 : 1);
      const u = R.u ? " " + R.u : "";
      return { w:-2, t, k, safe, txt:`It depends what matters. For ${c.goal} most of the time, ${N[t]}. If you ${c.must}, ${N[safe]}: its ${c.nn} were never ${c.dir === "low" ? "more" : "less"} than ${vs(worst[safe])}${u}, against ${c.dir === "low" ? "up to" : "as low as"} ${vs(worst[1 - safe])}${u} for ${N[1 - safe]}.` };
    }
    return { w:-1, txt:"They are about the same, typically and in spread." };
  }
  /* tab 3: is the difference real? one median outside the other box is good evidence; both inside, we can't be sure */
  function realOf(R){
    const [A, B] = R.G, outA = B.md > A.q3 || B.md < A.q1, outB = A.md > B.q3 || A.md < B.q1;
    return { clear:outA || outB, outA, outB };
  }
  /* tab 3: statements about the two box plots, each True, False or Can't tell from the box plots */
  function statementsFor(R){
    const c = R.c, N = R.names, [A, B] = R.G, D = R.G, nn = c.nn, hi = c.hiA, u = R.u ? " " + R.u : "";
    const dec = [], cant = [];
    const xy = () => Math.random() < .5 ? [0, 1] : [1, 0];
    /* these three read either way round, so a statement can be turned round to make it true or false (re) */
    const medS = (x, y) => ({ id:"med", s:`Typically, ${pos(N[x])} ${nn} are ${hi} than ${pos(N[y])}.`, a:D[x].md > D[y].md ? "T" : "F",
      why:`Compare the medians: ${N[x]} ${vs(D[x].md)}, ${N[y]} ${vs(D[y].md)}.`, re:() => medS(y, x) });
    const iqrS = (x, y) => ({ id:"iqr", s:`The middle half of ${pos(N[x])} ${c.q} is more spread out than the middle half of ${pos(N[y])}.`, a:D[x].iqr > D[y].iqr ? "T" : "F",
      why:`Compare the boxes (the IQRs): ${N[x]} ${vs(D[x].iqr)}, ${N[y]} ${vs(D[y].iqr)}.`, re:() => iqrS(y, x) });
    const rgS = (x, y) => ({ id:"rg", s:`${pos(N[x])} ${c.q} have a bigger range than ${pos(N[y])}.`, a:D[x].rg > D[y].rg ? "T" : "F",
      why:`Compare whisker end to whisker end: ${N[x]} ${vs(D[x].max)} − ${vs(D[x].min)} = ${vs(D[x].rg)}, ${N[y]} ${vs(D[y].max)} − ${vs(D[y].min)} = ${vs(D[y].rg)}.`, re:() => rgS(y, x) });
    if(Math.abs(A.md - B.md) >= 1) dec.push(medS(...xy()));
    if(Math.max(A.iqr, B.iqr) / Math.max(1e-9, Math.min(A.iqr, B.iqr)) >= 1.25) dec.push(iqrS(...xy()));
    if(Math.abs(A.rg - B.rg) >= 2) dec.push(rgS(...xy()));
    /* "at least 75% of X's values are above Y's median": true when X's Q1 is above it, false when X's median is below it */
    [[0, 1], [1, 0]].forEach(([x, y]) => {
      const v = D[y].md;
      if(D[x].q1 > v + .4) dec.push({ id:"q75", s:`At least 75% of ${pos(N[x])} ${nn} are ${hi} than ${pos(N[y])} median.`, a:"T",
        why:`${pos(N[y])} median (${vs(v)}) is below ${pos(N[x])} Q₁ (${vs(D[x].q1)}), and at least 75% of ${pos(N[x])} values are at or above its Q₁.` });
      else if(D[x].md < v - .4) dec.push({ id:"q75", s:`At least 75% of ${pos(N[x])} ${nn} are ${hi} than ${pos(N[y])} median.`, a:"F",
        why:`${pos(N[y])} median (${vs(v)}) is above ${pos(N[x])} median (${vs(D[x].md)}), so at most half of ${pos(N[x])} values are above it.` });
    });
    /* can't tell from a box plot: how many values, the mean, whether one exact value is there */
    if(A.n !== B.n){ const [x, y] = xy(); cant.push({ id:"n", s:`More ${nn} were recorded for ${N[x]} than for ${N[y]}.`, a:"C",
      why:"A box plot shows the five-number summary, not how many values there are.", dots:`${N[x]} has ${D[x].n} values and ${N[y]} has ${D[y].n}: ${D[x].n > D[y].n ? "true" : "false"}, but the box plots couldn't tell us.` }); }
    { const [x, y] = xy(); if(Math.abs(D[x].m - D[y].m) > .05) cant.push({ id:"mean", s:`The mean ${c.m} for ${N[x]} is higher than for ${N[y]}.`, a:"C",
      why:"A box plot doesn't show the mean.", dots:`${pos(N[x])} mean is ${show(D[x].m, 1).s} and ${pos(N[y])} is ${show(D[y].m, 1).s}: ${D[x].m > D[y].m ? "true" : "false"}, but the box plots couldn't tell us.` }); }
    {
      const x = Math.random() < .5 ? 0 : 1, F = D[x], five = [F.min, F.q1, F.med, F.q3, F.max];
      const cands = []; for(let v = Math.ceil(F.min + 1); v < F.max; v++) if(!five.some(f => Math.abs(f - v) < 1e-9)) cands.push(v);
      const present = cands.filter(v => F.a.includes(v)), absent = cands.filter(v => !F.a.includes(v));
      const v = Math.random() < .5 && present.length ? pick(present) : absent.length ? pick(absent) : present.length ? pick(present) : null;
      if(v != null) cant.push({ id:"exact", s:`One of ${pos(N[x])} ${c.q} is exactly ${vs(v)}${u}.`, a:"C",
        why:`${vs(v)} is not one of the five numbers, so the box plot can't say whether it is there.`, dots:F.a.includes(v) ? `Yes: there ${F.a.filter(z => z === v).length === 1 ? "is one" : "are " + word(F.a.filter(z => z === v).length)}, but the box plot couldn't tell us.` : `No, there isn't, but the box plot couldn't tell us.` });
    }
    /* three statements to decide (at least one true and one false) and two can't-tells */
    let ds = shuffle(dec.filter((s, i, arr) => arr.findIndex(z => z.id === s.id) === i)).slice(0, 3);
    /* at least one true and one false: turn a statement round if it reads either way */
    ["T", "F"].forEach(want => {
      if(ds.some(s => s.a === want)) return;
      const other = want === "T" ? "F" : "T", others = ds.filter(s => s.a === other);
      const j = others.length > 1 ? ds.findIndex(s => s.a === other && s.re) : -1;
      if(j >= 0) ds[j] = ds[j].re();
    });
    ds.forEach(s => { delete s.re; });
    const cs = shuffle(cant).slice(0, 2);
    const out = shuffle(ds.concat(cs));
    if(out[0] && out[0].a === "C"){ const j = out.findIndex(s => s.a !== "C"); if(j > 0) [out[0], out[j]] = [out[j], out[0]]; }
    return out;
  }
  /* a group's tail: values far above its median, compared with how spread out its lower half is */
  const tailOf = D => D.s.filter(x => x > D.md + Math.max(3 * (D.md - D.q1), 2, .35 * D.iqr));
  function okQ(q){
    if(!q.groups || q.groups.length < 2 || q.groups.some(g => g.length < 5)) return { ok:false, msg:"At least two groups of at least 5 values, please." };
    if(q.groups.some(g => g.some(x => !isFinite(x)))) return { ok:false, msg:"Numbers only, please." };
    return { ok:true };
  }
  const qSig = q => q.tab + "|" + q.kind + "|" + q.groups.map(g => g.join(",")).join("/");

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", size:"few", pred:true, shape:true, overlap:true, sent:true, decide:true, msd:false, real:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, picks:[], tv:[], chip:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const Q1H = `Q<sub>1</sub>`, Q3H = `Q<sub>3</sub>`, Q1T = "Q₁", Q3T = "Q₃";
  const sup = a => /er$/.test(a) ? a.slice(0, -2) + "est" : "most " + a;
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const uu = R => R.u ? " " + R.u : "";
  /* the better (or, when neither is better, the higher) direction's word */
  const goodA = c => c.dir === "low" ? c.loA : c.hiA;
  const vsu = (R, x) => vs(x) + uu(R);
  /* a row of the statistics table in the working: a label, then one cell per group */
  const trow = (lab, vals, cls) => `<span class="tg ${cls || ""}"><span class="tl">${lab}</span>${vals.map(v => `<span class="tc">${v}</span>`).join("")}</span>`;
  const thead = R => trow("", R.names.map(n => `<span class="tn">${n}</span>`), "th");
  const tvals = (R, key, f) => R.G.map(D => NUM(f ? f(D[key]) : vs(D[key])));
  /* where a value sits in a box plot, in words */
  function placeIn(F, v){
    if(v > F.q3) return `above its ${Q3T}`;
    if(v > F.med) return `between its median and ${Q3T}`;
    if(Math.abs(v - F.med) < 1e-9) return "on its median";
    if(v > F.q1) return `between its ${Q1T} and median`;
    return `below its ${Q1T}`;
  }
  const SHS = { sym:"symmetric", pos:"tail right", neg:"tail left" };
  const FRAC = ["at most a quarter", "at least a quarter", "at least half", "at least 75%"];

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, c = R.c, N = R.names, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    const G = R.G, adj = goodA(c);
    if(q.tab === 1){
      add("plots", "The data", `Each ${R.g === 2 ? "group" : "of the three groups"} as a dot plot, all on the same scale.`, { dur:1100 });
      if(S.set.pred) add("guess", "Predict first", `${c.ask} Choose one.`, { live:true });
      add("boxes", "Box plots on one scale", "A box plot for each group, drawn over its dots on the same number line. Now they line up for comparing.",
        { dur:1400, w:[thead(R), trow("min", tvals(R, "min")), trow(Q1H, tvals(R, "q1")), trow("median", tvals(R, "md"), "tMed"), trow(Q3H, tvals(R, "q3")), trow("max", tvals(R, "max"))] });
      /* the centres */
      let cTip;
      if(R.g === 3){
        const t = R.typ, md = G.map(D => D.md);
        cTip = `The medians: ${N.map((n, i) => `${n} ${vs(md[i])}`).join(", ")}. Typically, ${pos(N[t])} ${c.nn} are the ${sup(adj)}.`;
      } else if(R.typ >= 0){
        const t = R.typ, o = 1 - t, d = Math.abs(G[t].md - G[o].md);
        cTip = `${pos(N[t])} median is ${vsu(R, G[t].md)} and ${pos(N[o])} is ${vsu(R, G[o].md)}: typically, ${pos(N[t])} ${c.nn} are ${adj}, by about ${vsu(R, d)}.`;
      } else cTip = `The medians are ${vsu(R, G[0].md)} and ${vsu(R, G[1].md)}: typically, about the same.`;
      add("centre", "Compare the centres", cTip, { dur:1100, dyn:"centre", w:[{ note:cTip.replace(/: typically/, ". Typically") }] });
      /* the spreads */
      let sTip;
      if(R.cons >= 0){
        const k = R.cons, others = N.map((n, i) => i).filter(i => i !== k);
        sTip = `${N[k]} is ${R.g === 2 ? "more" : "the most"} consistent: the middle half of its ${c.q} are within ${vsu(R, G[k].iqr)} (its IQR), against ${listAnd(others.map(i => `${vsu(R, G[i].iqr)} for ${N[i]}`))}.`;
      } else sTip = `The IQRs are ${listAnd(G.map(D => vsu(R, D.iqr)))}: about as spread out as each other.`;
      add("spread", "Compare the spreads", sTip, { dur:1100, w:[trow("range", tvals(R, "rg")), trow("IQR", tvals(R, "iqr"), "tIqr"), { note:sTip }] });
      if(S.set.shape){
        const tl = D => D.shape === "pos" ? `a tail of ${c.hiA} ${c.q}` : D.shape === "neg" ? `a tail of ${c.loA} ${c.q}` : "";
        const shTip = cap(G.map((D, i) => `${pos(N[i])} ${c.q} are ${SHAPE[D.shape]}${tl(D) ? " (" + tl(D) + ")" : ""}`).join("; ")) + ".";
        add("shape", "Compare the shapes", shTip + (G.some(D => D.shape !== "sym") ? " A tail pulls the mean, so the medians are the better centres to compare." : ""), { dur:1000, w:[trow("shape", G.map(D => `<span class="sh">${SHS[D.shape]}</span>`))] });
      }
      if(S.set.msd){
        const mBest = aheadBy(R, "m", .05), sdk = R.G.map(D => D.sd), sMin = sdk.indexOf(Math.min(...sdk));
        const same = mBest === R.typ && (R.cons < 0 || sMin === R.cons);
        add("msd", "Means and standard deviations", `The means are ${listAnd(G.map(D => show(D.m, 1).s))} and the standard deviations ${listAnd(G.map(D => show(D.sd, 1).s))}. ` +
          (same ? "They tell the same story as the medians and IQRs." : "They tell a different story from the medians and IQRs: look at the shapes (the Which measure? tab)."),
          { dur:1100, w:[trow("mean", tvals(R, "m", x => show(x, 1).s)), trow("σ", tvals(R, "sd", x => show(x, 1).s))] });
      }
      if(S.set.overlap && R.ovl){
        const O = R.ovl, A = G[O.i], word2 = O.low ? c.loA : c.hiA;
        const tip = `Drop ${pos(N[O.j])} median (${vsu(R, O.v)}) onto ${pos(N[O.i])} box plot. It is ${placeIn(A.F, O.v)}, so ${FRAC[O.sec]} of ${pos(N[O.i])} ${c.q} were ${word2} than ${pos(N[O.j])} median. The dots agree: ${O.cnt} of ${O.n}.`;
        add("overlap", "How much do they overlap?", tip, { dur:1300, w:[{ note:`${cap(FRAC[O.sec])} of ${pos(N[O.i])} ${c.q} were ${word2} than ${pos(N[O.j])} median (the dots: ${O.cnt} of ${O.n}).` }] });
      }
      if(S.set.sent && sentenceParts().blanks.length){
        add("say", "Say it in a sentence", "Click each gap to choose the word that fits.", { live:true });
        add("sent", "The sentence", "The medians say which is better typically; the IQRs say which is more consistent.", { dur:900, dyn:"sent", w:[{ sentence:true }] });
      }
      if(S.set.decide) add("decide", c.dir ? "Which is better?" : "So what can we say?", R.dec.txt, { dur:900, dyn:"decide", w:[{ note:R.dec.txt }] });
    } else if(q.tab === 2){
      const [A, B] = G, t = R.tail, o = t >= 0 ? 1 - t : -1;
      add("plots", "The data", "The two groups as dot plots, on the same scale.", { dur:1100 });
      if(S.set.pred) add("guess", "Predict first", `Whose ${c.q} are usually ${c.hiA}? Choose one.`, { live:true });
      const mTip = `The means are ${show(A.m, 1).s} for ${N[0]} and ${show(B.m, 1).s} for ${N[1]}: by the means, ${pos(N[R.byMean])} ${c.q} are ${c.hiA}.`;
      add("means", "Compare the means", mTip, { dur:1200, w:[thead(R), trow("mean", tvals(R, "m", x => show(x, 1).s), "tMean")] });
      const dTip = `The medians are ${vs(A.md)} for ${N[0]} and ${vs(B.md)} for ${N[1]}: by the medians, ${pos(N[R.byMed])} ${c.q} are ${c.hiA}.` + (R.disagree ? " The mean and the median disagree!" : " The mean and the median agree.");
      add("medians", "Compare the medians", dTip, { dur:1200, dyn:"med", w:[trow("median", tvals(R, "md"), "tMed")] });
      if(R.disagree && t >= 0){
        const D = G[t], far = tailOf(D), tails = far.length ? far : D.s.slice(-2);
        add("why", "Why they disagree", `${N[t]} has a tail: a few ${c.hiA} ${c.q} (${listAnd(tails.map(vs))}) far from the rest. They pull its mean towards the tail, but its median stays with the middle values. Most of ${pos(N[t])} ${c.q} are ${c.loA} than ${pos(N[o])}.`,
          { dur:1300, w:[trow("shape", G.map(D2 => `<span class="sh">${SHS[D2.shape]}</span>`)), { note:"the tail pulls the mean, not the median" }] });
      } else add("why", "Why they agree", "Both are close to symmetric, so in each group the mean and the median are close together.", { dur:1000, w:[trow("shape", G.map(D2 => `<span class="sh">${SHS[D2.shape]}</span>`))] });
      const sdS = G.map(D => show(D.sd, 1).s), iqS = G.map(D => vs(D.iqr));
      add("spread", "And the spreads", R.disagree && t >= 0 ?
        `The tail changes the spread too. ${pos(N[t])} standard deviation is ${sdS[t]}, against ${sdS[o]} for ${N[o]}: σ uses every value, so the tail makes it big. The IQRs are ${iqS[t]} and ${iqS[o]}: the middle halves are about as spread out as each other.` :
        `The standard deviations are ${listAnd(sdS)} and the IQRs ${listAnd(iqS)}. With no tail, both pairs tell the same story.`,
        { dur:1300, w:[trow("σ", tvals(R, "sd", x => show(x, 1).s), "tMean"), trow("IQR", tvals(R, "iqr"), "tIqr")] });
      const best = R.disagree ? R.byMed : R.byMean, diff = R.disagree ? Math.abs(A.md - B.md) : Math.abs(A.m - B.m);
      const cTip = R.disagree && t >= 0 ?
        `${N[t]} is skewed, so compare with the median and IQR: typically ${pos(N[best])} ${c.q} are ${c.hiA}, by about ${vsu(R, diff)}. The mean and standard deviation suit symmetric data with no outliers.` :
        `Both are symmetric, so the mean and standard deviation are fine, and they use every value: typically ${pos(N[best])} ${c.q} are ${c.hiA}, by about ${vsu(R, show(diff, 1).v)}.`;
      add("choose", "Which pair to use?", cTip, { dur:1000, dyn:"choose", w:[{ note:R.disagree ? "skewed: compare medians and IQRs" : "symmetric: means and σ (or medians and IQRs)" }] });
      add("play", "Try it", "Pull in the tail, or drag the dots, and watch the means and medians.", { live:true, dur:700, w:[{ live:true }] });
    } else {
      add("plots", "Two box plots", "Just the box plots: no dots, no list of values.", { dur:1100, w:[thead(R), trow("min", tvals(R, "min")), trow(Q1H, tvals(R, "q1")), trow("median", tvals(R, "md"), "tMed"), trow(Q3H, tvals(R, "q3")), trow("max", tvals(R, "max"))] });
      add("judge", "True, false or can't tell?", "For each statement: is it true, false, or can't we tell from the box plots? Click to choose.", { live:true });
      const nR = R.st.length;
      add("check", "Check each one", `What the box plots can and can't tell us.`, { dur:900, dyn:"check",
        w:R.st.map((s2, j) => ({ note:`${j + 1}. ${{ T:"True", F:"False", C:"Can't tell" }[s2.a]}: ${s2.why}` })) });
      const cs = R.st.filter(s2 => s2.a === "C");
      add("dots", "Now the dots", `The dots show what the box plots hide.` + (cs.length ? " " + cs.map(s2 => s2.dots).join(" ") : ""), { dur:1300,
        w:[trow("n", R.G.map(D => NUM(D.n))), trow("mean", tvals(R, "m", x => show(x, 1).s))] });
      if(S.set.real){
        const [A, B] = G, X = R.real, hiI = A.md > B.md ? 0 : 1, loI = 1 - hiI;
        const tip = X.clear ?
          `${X.outA ? `${pos(N[1])} median (${vs(B.md)}) is outside ${pos(N[0])} box` : `${pos(N[0])} median (${vs(A.md)}) is outside ${pos(N[1])} box`}. That is good evidence of a real difference: ${pos(N[hiI])} ${c.q} really do tend to be ${c.hiA}, and another sample would probably show it again.` :
          `Each median is inside the other's box: the middle halves overlap a lot. With ${A.n} and ${B.n} values, another sample could easily put them the other way round, so we can't be sure the difference is real. More data would help.`;
        add("real", "Is the difference real?", tip, { dur:1200, w:[{ note:X.clear ? "a median outside the other box: good evidence" : "each median inside the other box: can't be sure" }] });
      }
    }
    ST = st; IDX = {}; ST.forEach((s2, i) => { IDX[s2.id] = i; });
    WL = [];
    ST.forEach((s2, i) => s2.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : h.note ? { h:h.note, s:i, cls:"noteL" } : h.live ? { live:true, s:i, cls:"liveL" } : { sentence:true, s:i })));
  }
  /* the tips that depend on what the class predicted */
  function tipOf(s2){
    const R = S.R, v = S.vote, N = R.names, pre = S.set.pred && v != null;
    if(s2.dyn === "centre" && pre && R.g === 2) return s2.tip + (String(R.typ) === v || (R.typ < 0 && v === "same") ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "centre" && pre && R.g === 3) return s2.tip + (String(R.typ) === v ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "choose" && pre){
      const best = R.disagree ? R.byMed : R.byMean;
      return s2.tip + (String(best) === v ? " Our prediction was right." : v === "cant" ? " We said we couldn't tell: it depends which measure we use, and for skewed data the median is the one to use." : " Compare with our prediction.");
    }
    if(s2.dyn === "sent"){
      const P = sentenceParts(), got = P.blanks.filter((b, j) => S.picks[j] != null && b.opts[S.picks[j]] === b.ok).length, tried = P.blanks.filter((b, j) => S.picks[j] != null).length;
      if(tried) return (got === P.blanks.length ? `We filled every gap correctly. ` : `We got ${got} of ${P.blanks.length} gaps right. `) + s2.tip;
    }
    if(s2.dyn === "check" && S.tv.some(x => x)){
      const n = R.st.filter((s3, j) => S.tv[j] === s3.a).length;
      return s2.tip + ` We got ${n} of ${R.st.length}.` + (R.st.some((s3, j) => s3.a === "C" && S.tv[j] && S.tv[j] !== "C") ? " The can't-tells are the tricky ones: a box plot shows only five numbers." : "");
    }
    return s2.tip;
  }

  /* ---------------- the sentence (tab 1) ---------------- */
  function sentenceParts(){
    const R = S.R, c = R.c, N = R.names, G = R.G, u = uu(R), adj = goodA(c);
    const blanks = [];
    if(R.g === 3){
      if(R.typ >= 0) blanks.push({ opts:N, ok:N[R.typ] });
      if(R.cons >= 0){ blanks.push({ opts:N, ok:N[R.cons] }); blanks.push({ opts:["smallest", "biggest"], ok:"smallest" }); }
      return { blanks, three:true };
    }
    if(R.typ >= 0) blanks.push({ opts:N, ok:N[R.typ] });
    if(R.cons >= 0){ blanks.push({ opts:N, ok:N[R.cons] }); blanks.push({ opts:["smaller", "bigger"], ok:"smaller" }); }
    return { blanks, three:false };
  }
  function sentenceHTML(filled){
    const R = S.R, c = R.c, N = R.names, G = R.G, u = uu(R), adj = goodA(c), P = sentenceParts(), picks = S.picks || [];
    let j = 0;
    const bl = () => {
      const k = j++, b = P.blanks[k];
      if(filled) return `<span class="bl ok">${b.ok}</span>`;
      const p = picks[k], st = p == null ? "" : " pick";      /* checked at the next step, as the statements are */
      return `<button type="button" class="bl${st}" data-act="bl" data-j="${k}" aria-label="Choose a word${p == null ? "" : ", now " + b.opts[p]}">${p == null ? "&nbsp;?&nbsp;" : b.opts[p]}</button>`;
    };
    const nm = s => `<span class="num">${s}</span>`;
    if(P.three){
      let h = R.typ >= 0 ? `Typically, ${bl()} had the ${sup(adj)} ${c.nn}` + (filled ? ` (median ${nm(vsu(R, G[R.typ].md))})` : "") + ". " : "";
      if(R.cons >= 0) h += `${bl()} was the most consistent: its IQR is the ${bl()}` + (filled ? ` (${nm(vsu(R, G[R.cons].iqr))})` : "") + ".";
      return h;
    }
    let h = "";
    if(R.typ >= 0){ const t = R.typ, o = 1 - t; h += `Typically, ${bl()} had ${adj} ${c.nn}` + (filled ? ` (median ${nm(vs(G[t].md))} against ${nm(vsu(R, G[o].md))})` : "") + ". "; }
    else h += `Typically, the two are about the same (medians ${nm(vs(G[0].md))} and ${nm(vsu(R, G[1].md))}). `;
    if(R.cons >= 0){ const k = R.cons, o = 1 - k; h += `${bl()} was more consistent: its IQR is ${bl()}` + (filled ? ` (${nm(vs(G[k].iqr))} against ${nm(vsu(R, G[o].iqr))})` : "") + "."; }
    else h += `Their spreads are about the same (IQRs ${nm(vs(G[0].iqr))} and ${nm(vsu(R, G[1].iqr))}).`;
    return h;
  }
  const sentenceText = () => sentenceHTML(true).replace(/<span class="bl ok">([^<]*)<\/span>/g, "<b>$1</b>");

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h3M15 7h3"/><rect x="5" y="4" width="10" height="6" rx=".8"/><path d="M9 4v6"/><path d="M6 17h4M18 17h4"/><rect x="10" y="14" width="8" height="6" rx=".8"/><path d="M13 14v6"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"/><path d="M8 20V8"/><path d="M14 20l-2.5-4h5z"/><circle cx="4" cy="17" r="1.3"/><circle cx="6.5" cy="17" r="1.3"/><circle cx="20" cy="17" r="1.3"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l2 2 4-4"/><path d="M13 6h8"/><path d="M5 12l4 4M9 12l-4 4"/><path d="M13 14h8"/><path d="M6 20h.01M13 20h8"/></svg>`
  };
  const TAG = { 1:"Side by side", 2:"Which measure?", 3:"What can we say?" };
  function cardParts(){
    const q = S.q, R = S.R, c = R.c, N = R.names;
    const what = c.own ? c.t() : c.t(R.G[0].n, R.g);
    const unit = R.u ? `<div class="qUnit">in ${R.u === "°C" ? "degrees Celsius (°C)" : R.u}</div>` : "";
    const many = R.G.reduce((s, D) => s + D.n, 0) > 34;
    const rows = R.G.map((D, i) => `<div class="qGrp"><span class="who">${N[i]}</span>${D.a.map(x => `<span class="chip">${vs(x)}</span>`).join("")}</div>`).join("");
    if(q.tab === 1) return { t:c.dir ? "Which is better?" : "How do they compare?", s:"Compare the groups side by side", slot:what + `<div class="qData${many ? " many" : ""}">${rows}</div>` + unit, word:true, note:c.ask };
    if(q.tab === 2) return { t:"Which measure?", s:"Mean and σ, or median and IQR?", slot:what + `<div class="qData${many ? " many" : ""}">${rows}</div>` + unit, word:true, note:`${c.ask} Does it matter which average we use?` };
    return { t:"What can we say?", s:"True, false, or can't tell from the box plots", slot:`Box plots of ${c.d}` + unit, word:true, note:"What can a box plot tell us, and what can't it?" };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. The groups sit in rows over ONE number line (the
     camera is a sprite too): each row has its name and a number on the first line, then its box plot, then its dots.
     ===================================================================== */
  const G = { W:800, H:500, u:16, x0:30, w:740, cam:{ L:0, R:10 }, dots:[], ovH:{} };
  const COL = { dot:"#2563eb", mean:"#c2410c", med:"#15803d", q:"#7c3aed", est:"#db2777", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8",
    line:"#334155", beam:"#475569", faint:"#cbd5e1", end:"#334155" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(260, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 26) * fz;
    G.x0 = Math.max(G.u * 1.6, W * .05); G.w = W - 2 * G.x0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const X = v => G.x0 + (v - G.cam.L) / (G.cam.R - G.cam.L) * G.w;
  const XS = (cam, v) => G.x0 + (v - cam.L) / (cam.R - cam.L) * G.w;
  const PPU = () => G.w / (G.cam.R - G.cam.L);
  const BT = () => G.u * .42;

  /* ---------------- text: ^{…} index, _{…} subscript, [o]…[/] orange, [p] purple, [g] green, [b] blue, [m] muted, [e] pink, [k] ink ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.mean, p:COL.q, g:COL.med, b:COL.dot, m:COL.soft, e:COL.est, k:COL.ink };
  function tsp(src){
    let out = "", i = 0, col = null, off = 0, buf = "";
    const emit = (txt, mode) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(mode === "sup"){ out += `<tspan dy="${(-.48 - off).toFixed(3)}em" font-size=".66em"${a}>${esc(txt)}</tspan>`; off = -.317; }
      else if(mode === "sub"){ out += `<tspan dy="${(.3 - off).toFixed(3)}em" font-size=".7em"${a}>${esc(txt)}</tspan>`; off = .21; }
      else { out += `<tspan${off ? ` dy="${(-off).toFixed(3)}em"` : ""}${a}>${esc(txt)}</tspan>`; off = 0; }
    };
    while(i < src.length){
      const c = src[i];
      if((c === "^" || c === "_") && src[i + 1] === "{"){ emit(buf); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), c === "^" ? "sup" : "sub"); i = j + 1; continue; }
      if(c === "[" && /^\[[opgbmek]\]/.test(src.slice(i, i + 3))){ emit(buf); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf);
    if(off) out += `<tspan dy="${(-off).toFixed(3)}em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/[\^_]\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .68))).replace(/\[[opgbmek/]\]/g, "").length;
  const txW = (s, fs, cls) => visLen(s) * fs * (cls === "ui" ? .58 : .53);

  /* ---------------- the window on the number line ---------------- */
  function camFor(vals, minW){
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = Math.max(1, (hi - lo) * .06);
    lo -= pad; hi += pad;
    const mw = minW || 8;
    if(hi - lo < mw){ const c = (lo + hi) / 2; lo = c - mw / 2; hi = c + mw / 2; }
    return { L:Math.floor(lo), R:Math.ceil(hi) };
  }
  function stacks(a){ const seen = {}; return a.map(x => { const k = String(r10(x)); const l = seen[k] || 0; seen[k] = l + 1; return l; }); }
  function dotR(ppu, levels, room){ return clamp(Math.min(ppu * .42, G.u * .5, room / (levels * 2.2)), 2.6, 20); }
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  /* the space a top overlay (a vote, the statements, a card) takes, measured when it was drawn */
  const topPad = (k, base) => { const has = ovFor(k); return has && has.top ? Math.max(base, (G.ovH[has.key] || G.u * 2.6) + G.u * .3) : base; };
  const boxOf = (k, F, y, bh, o) => ({ t:"box", k, b0:F.min, b1:F.q1, b2:F.med, b3:F.q3, b4:F.max, y, bh, o });
  const tri = (k, ex, y, c, s, o) => ({ t:"tri", k, ex, y, c, s:s || 1, o });

  /* ---------------- the rows ---------------- */
  const allVals = q => [].concat(...q.groups);
  function plan(k){
    const R = S.R, q = S.q, u = G.u, g = R.g, live = isS(k, "play");
    const cam = S.camLock || camFor(live ? allVals(q).concat([].concat(...q.orig)) : allVals(q));
    const ppu = G.w / (cam.R - cam.L), beamY = G.H - u * 3.05, beamTop = beamY - BT() / 2;
    const tp = topPad(k, u * .35);
    const bot = q.tab === 2 || (q.tab === 1 && S.set.msd) ? u * 1.3 : u * .5;
    let hR = Math.max(u * 3.2, (beamTop - u * .35 - tp) / g);
    const bh = clamp(hR * .13, u * .42, u * .66);
    /* a row needs its name, its box, its tallest stack of dots and a gap: no more, so the rows stay together over the scale */
    const need = Math.max(...R.G.map(D => { const ml = Math.max(...stacks(D.a)) + 1; return ml * 2.2 * dotR(ppu, ml, 1e9); }));
    hR = Math.min(hR, u * 1.45 + 2 * bh + u * .5 + need + BT() * .35 + bot + u * 1.6);
    const tp2 = Math.max(tp, beamTop - u * .35 - g * hR);
    /* each row's content sits at the bottom of its band (the dots on their line, the box just above them, the name above that),
       so any spare room goes between the rows */
    const rows = R.G.map((D, i) => {
      const top = tp2 + i * hR, base = top + hR - bot;
      const lev = stacks(D.a), ml = Math.max(...lev) + 1, room = hR - bot - (u * 1.45 + 2 * bh + u * .45);
      const r = dotR(ppu, ml, Math.max(u * .9, room)), dotsH = ml * 2.2 * r + BT() * .35;
      const boxY = Math.max(top + u * 1.45 + bh, base - dotsH - u * .5 - bh), nameY = boxY - bh - u * .5;
      return { top, nameY, boxY, base, lev, r, bot:top + hR };
    });
    return { cam, ppu, beamY, beamTop, tp, hR, bh, rows };
  }
  /* what each row says on its first line, right-hand end */
  function rowStat(k, i){
    const q = S.q, R = S.R, D = R.G[i], ms = show(D.m, 1);
    const med = `[g]median ${HIDE("v:med" + i, vs(D.md))}[/]`, iqr = `[p]IQR ${HIDE("v:iqr" + i, vs(D.iqr))}[/]`, mean = `[o]mean ${ms.eq === "=" ? "" : "≈ "}${HIDE("v:mean" + i, ms.s)}[/]`;
    if(q.tab === 1){
      if(isS(k, "centre")) return med;
      if(isS(k, "spread")) return iqr;
      if(isS(k, "shape")) return (D.shape === "sym" ? "[g]" : "[e]") + SHAPE[D.shape] + "[/]";
      if(isS(k, "msd")) return `${mean}\u2003σ ${show(D.sd, 1).s}`;
      if(atS(k, "overlap") || atS(k, "say") || atS(k, "decide")) return `${med}\u2003${iqr}`;
      return "";
    }
    if(q.tab === 2){
      if(isS(k, "spread")) return `[o]σ ${show(D.sd, 1).s}[/]\u2003${iqr}`;
      if(atS(k, "medians")) return `${mean}\u2003${med}`;
      if(atS(k, "means")) return mean;
      return "";
    }
    if(atS(k, "dots") && !atS(k, "real")) return `n = ${D.n}\u2003${mean}`;
    return "";
  }
  function scene(k){
    const R = S.R, q = S.q, u = G.u, P = plan(k), sp = [], N = R.names, tab = q.tab;
    sp.push({ t:"cam", k:"cam", L:P.cam.L, R:P.cam.R });
    sp.push({ t:"beam", k:"beam", y:P.beamY, u:R.u });
    const boxOn = tab === 1 ? atS(k, "boxes") : tab === 2 ? isS(k, "spread") || atS(k, "choose") : true;
    const dotsOn = tab === 3 ? atS(k, "dots") : true;
    const voting = isS(k, "guess") || isS(k, "judge");
    const dotO = tab === 3 ? (isS(k, "real") ? .45 : 1) : boxOn ? .42 : 1;
    R.G.forEach((D, i) => {
      const w = P.rows[i];
      /* the name, and on the same line its number for this step */
      const nfs = u * .86;
      sp.push({ t:"tx", k:"name" + i, x:G.x0 - u * .5, y:w.nameY, h:N[i], fs:nfs, cls:"ui", c:COL.ink, a:"start", z:2 });
      const st = rowStat(k, i);
      if(st){
        const nameW = txW(N[i], nfs, "ui"), room = G.w + u - nameW - u * .8;
        let fs = u * .78; const ww = txW(st, fs, "ui"); if(ww > room) fs = Math.max(u * .55, fs * room / ww);
        sp.push({ t:"tx", k:"stat" + i, x:G.x0 + G.w + u * .5, y:w.nameY, h:st, fs, cls:"ui", c:COL.ink, a:"end", z:2 });
      }
      if(dotsOn){
        sp.push({ t:"beam", k:"line" + i, y:w.base, nolab:true, small:true, o:.55 });
        D.a.forEach((x, j) => sp.push({ t:"dot", k:`d${i}_${j}`, ex:x, y:w.base - BT() * .35 - w.r - w.lev[j] * 2.2 * w.r, r:w.r, o:dotO }));
      }
      if(boxOn) sp.push(boxOf("box" + i, D.F, w.boxY, P.bh, voting ? .9 : 1));
      /* tab 1: the medians dropped to the scale (compare the centres); the IQR brackets (compare the spreads) */
      if(tab === 1 && isS(k, "centre")) sp.push({ t:"vl", k:"mdrop" + i, ex:D.md, y1:w.boxY + P.bh, y2:P.beamTop, c:COL.med, dash:"4 4", z:0, o:.75 });
      if(tab === 1 && isS(k, "spread")) sp.push({ t:"brk", k:"ibr" + i, ex1:D.q1, ex2:D.q3, y:w.boxY - P.bh - u * .42, c:COL.q, z:2 });
      if((tab === 1 && isS(k, "msd")) || (tab === 2 && atS(k, "means") && !isS(k, "spread"))) sp.push(tri("mtri" + i, D.m, w.base, COL.mean, .62));
      if(tab === 2 && atS(k, "medians") && !boxOn) sp.push({ t:"vl", k:"mline" + i, ex:D.md, y1:w.nameY + u * .45, y2:w.base, c:COL.med, dash:"4 4", z:0 });
    });
    /* tab 1: drop one group's median onto the other box plot */
    if(tab === 1 && isS(k, "overlap") && R.ovl){
      const O = R.ovl, A = R.G[O.i], wi = P.rows[O.i], wj = P.rows[O.j];
      const y1 = Math.min(wi.boxY, wj.boxY) - P.bh - u * .2, y2 = Math.max(wi.boxY, wj.boxY) + P.bh + u * .2;
      const a = O.low ? A.min : O.v, b = O.low ? O.v : A.max;
      if(b > a) sp.push({ t:"rect", k:"ovsh", ex1:Math.max(a, A.min), ex2:Math.min(b, A.max), y1:wi.boxY - P.bh - u * .12, y2:wi.boxY + P.bh + u * .12, fill:"rgba(21,128,61,.16)", z:0 });
      sp.push({ t:"vl", k:"ovline", ex:O.v, y1, y2, c:COL.med, dash:"6 4", z:0 });
    }
    /* tab 2: the tail */
    if(tab === 2 && isS(k, "why") && R.disagree && R.tail >= 0){
      const D = R.G[R.tail], w = P.rows[R.tail], far = tailOf(D), a = (far.length ? far[0] : D.s[D.n - 2]) - .6;
      sp.push({ t:"rect", k:"tail", ex1:a, ex2:D.max + .6, y1:w.nameY + u * .35, y2:w.base + u * .2, fill:"rgba(219,39,119,.1)", z:0 });
      sp.push({ t:"tx", k:"taillab", ex:(a + D.max) / 2, y:w.boxY, h:"the tail", fs:u * .76, cls:"ui", c:COL.est, z:2 });
    }
    /* tab 3: is the difference real? each median against the other box */
    if(tab === 3 && isS(k, "real")){
      const X2 = R.real, w0 = P.rows[0], w1 = P.rows[1];
      [0, 1].forEach(i => {
        const D = R.G[i], o = 1 - i, wo = P.rows[o], out = i === 0 ? X2.outB : X2.outA;
        sp.push({ t:"vl", k:"rl" + i, ex:D.md, y1:Math.min(w0.boxY, w1.boxY) - P.bh - u * .15, y2:Math.max(w0.boxY, w1.boxY) + P.bh + u * .15, c:out ? COL.est : COL.med, dash:"6 4", z:0 });
      });
    }
    return sp;
  }
  const sceneAt = k => scene(k);

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "x2", "y1", "y2", "ex", "ex1", "ex2", "r", "o", "fs", "sw", "b0", "b1", "b2", "b3", "b4", "bh", "s", "dx"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * (1 - seg(e, 0, .45)) })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * seg(e, .38, 1) })); return; }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      ["fill", "stroke", "c"].forEach(p => { if(a[p] && b[p] && a[p] !== b[p] && e < .5) m[p] = a[p]; });
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, B = sceneAt(k);
    if(S.chip){
      const keepR = S.R, keepL = S.camLock; S.R = S.chip.R0; S.camLock = S.chip.lock || null;
      const A = sceneAt(k); S.R = keepR; S.camLock = keepL;
      return blend(A, B, ease(clamp(S.chip.t, 0, 1)), false);
    }
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1), B, ease(S.pr), false);
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, halo){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function drawBeam(s, o){
    const u = G.u, bt = BT() * (s.small ? .45 : 1), y = s.y, cam = G.cam, ppu = PPU();
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<rect x="${(G.x0 - u * .5).toFixed(1)}" y="${(y - bt / 2).toFixed(1)}" width="${(G.w + u).toFixed(1)}" height="${bt.toFixed(1)}" rx="${(bt / 2).toFixed(1)}" fill="${s.small ? COL.soft : COL.beam}"/>`;
    if(s.nolab) return h + `</g>`;
    const lab = Math.max(String(Math.round(cam.L)).length, String(Math.round(cam.R)).length);
    const need = lab * u * .5 + u * .9, CAND = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
    let ls = 1000; for(const c of CAND) if(c * ppu >= need){ ls = c; break; }
    const fsl = u * .78, ty = y + bt / 2;
    if(ls > 1 && ppu >= 7){
      for(let v = Math.ceil(cam.L); v <= Math.floor(cam.R); v++){ if(v % ls === 0) continue; const x = X(v); h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .28).toFixed(1)}" stroke="${COL.soft}" stroke-width="1.3"/>`; }
    }
    for(let v = Math.ceil(cam.L / ls) * ls; v <= cam.R + 1e-9; v += ls){
      const x = X(v);
      h += `<line x1="${x.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(ty + u * .5).toFixed(1)}" stroke="${COL.line}" stroke-width="1.8"/>`;
      h += oneText(x, ty + u * .5 + fsl * 1.05, vs(v), fsl, "middle", "mt", COL.line, 1, true);
    }
    if(s.u) h += oneText(G.x0 + G.w + u * .5, ty + u * .5 + fsl * 2.25, s.u, u * .72, "end", "ui", COL.muted, 1, true);
    return h + `</g>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    let xx = s.ex != null ? X(s.ex) : (s.x || 0);
    switch(s.t){
      case "beam": return drawBeam(s, o);
      case "tri": {
        const sc = s.s || 1, th = u * 1.45 * sc, hw = u * .82 * sc, y = s.y + BT() * .2;
        return `<path d="M${xx.toFixed(1)} ${y.toFixed(1)} L${(xx - hw).toFixed(1)} ${(y + th).toFixed(1)} L${(xx + hw).toFixed(1)} ${(y + th).toFixed(1)} Z" fill="${s.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "dot": return `<circle cx="${xx.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || COL.dot}" stroke="#fff" stroke-width="1.4" opacity="${o.toFixed(3)}"/>`;
      case "vl": return `<line x1="${xx.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${xx.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c}" stroke-width="2.2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "rect": {
        const x1 = X(s.ex1), x2 = X(s.ex2);
        return `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${s.y1.toFixed(1)}" width="${Math.abs(x2 - x1).toFixed(1)}" height="${Math.max(0, s.y2 - s.y1).toFixed(1)}" rx="4" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      }
      case "box": {
        const x0 = X(s.b0), x1 = X(s.b1), x2 = X(s.b2), x3 = X(s.b3), x4 = X(s.b4), y = s.y, bh = s.bh, cap = bh * .7;
        return `<g opacity="${o.toFixed(3)}" stroke-linecap="round">` +
          `<line x1="${x0.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x3.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x4.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x0.toFixed(1)}" y1="${(y - cap).toFixed(1)}" x2="${x0.toFixed(1)}" y2="${(y + cap).toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<line x1="${x4.toFixed(1)}" y1="${(y - cap).toFixed(1)}" x2="${x4.toFixed(1)}" y2="${(y + cap).toFixed(1)}" stroke="${COL.line}" stroke-width="2.4"/>` +
          `<rect x="${Math.min(x1, x3).toFixed(1)}" y="${(y - bh).toFixed(1)}" width="${Math.abs(x3 - x1).toFixed(1)}" height="${(2 * bh).toFixed(1)}" rx="2" fill="rgba(124,58,237,.14)" stroke="${COL.q}" stroke-width="2.4"/>` +
          `<line x1="${x2.toFixed(1)}" y1="${(y - bh).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y + bh).toFixed(1)}" stroke="${COL.med}" stroke-width="3.4"/></g>`;
      }
      case "brk": {
        const x1 = X(s.ex1), x2 = X(s.ex2), y = s.y, t = u * .32, xm = (x1 + x2) / 2;
        return `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M${x1.toFixed(1)} ${(y + t).toFixed(1)} V${y.toFixed(1)} H${x2.toFixed(1)} V${(y + t).toFixed(1)}"/></g>`;
      }
      case "tx": {
        const a = s.a || "middle", cls = s.cls || "mt", fs = s.fs || u;
        if(!s.h && !s.h2) return "";
        let x = xx + (s.dx || 0);
        const wt = txW(s.h || "", fs, cls);
        if(a === "middle") x = clamp(x, wt / 2 + 4, G.W - wt / 2 - 4);
        else if(a === "start") x = Math.min(x, G.W - wt - 4);
        else if(a === "end") x = Math.max(x, wt + 4);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h) return oneText(x, s.y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), true) + oneText(x, s.y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), true);
        return oneText(x, s.y, s.h, fs, a, cls, s.c || COL.ink, o, true);
      }
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), cam = sp.find(s => s.t === "cam") || { L:0, R:10 };
    G.cam = { L:cam.L, R:cam.R };
    let back = "", front = "";
    sp.forEach(s => {
      if(s.t === "cam") return;
      const h = renderSprite(s);
      if(!h) return;
      if((s.z || 1) === 0) back += h; else front += h;
    });
    const out = back + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.dots = sp.filter(s => s.t === "dot" && /^d\d+_\d+$/.test(s.k)).map(s => { const m = s.k.match(/^d(\d+)_(\d+)$/); return { gi:+m[1], i:+m[2], x:X(s.ex), y:s.y, r:s.r }; });
  }

  /* ---------------- on top of the board: votes, the sentence, the merits card, the statements ---------------- */
  function voteHTML(ask, opts){
    const v = S.vote;
    return `<div class="ovRow"><span class="ovAsk">${ask}</span>` + opts.map(([key, t]) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`).join("") + `</div>`;
  }
  /* tab 2: the tail values that could be pulled in */
  const tailVals = tailOf;
  function playChips(){
    const sh = G.W < 640, L = (a, b) => sh ? b : a, R = S.R;
    let h = `<span class="ovAsk">${L("Try a change:", "Try:")}</span>`;
    if(R.G.some(D => tailVals(D).length)) h += `<button type="button" class="ovChip" data-act="pull" title="Bring the far values in to the rest">${L("Pull in the tail", "Pull in")}</button>`;
    h += `<button type="button" class="ovChip" data-act="far" title="Move one value of the other group far away">${L("One value far away", "One far")}</button>`;
    h += `<button type="button" class="ovChip reset" data-act="reset" title="Start again">&#8634;${L(" Start again", "")}</button>`;
    return h;
  }
  const VLAB = { T:"True", F:"False", C:"Can't tell" };
  function stmtHTML(mode){
    const R = S.R, list = mode === "dots" ? R.st.map((s2, j) => [s2, j]).filter(([s2]) => s2.a === "C") : R.st.map((s2, j) => [s2, j]);
    return `<div class="ovCard ovSt" style="--sf:${Math.max(13, G.u * .8).toFixed(1)}px">` + list.map(([s2, j]) => {
      const pick = S.tv[j];
      let btns;
      if(mode === "judge") btns = ["T", "F", "C"].map(a => `<button type="button" class="stB${pick === a ? " pick" : ""}" data-act="tv" data-j="${j}" data-v="${a}">${VLAB[a]}</button>`).join("");
      else if(mode === "check") btns = ["T", "F", "C"].map(a => `<span class="stB${a === s2.a ? " ok" : pick === a ? " no" : " dim"}">${VLAB[a]}</span>`).join("");
      else btns = `<span class="stDots">${s2.dots}</span>`;
      return `<div class="stRow${mode === "dots" ? " wide" : ""}"><span class="stTx"><b>${j + 1}.</b> ${s2.s}</span><span class="stBtns">${btns}</span></div>`;
    }).join("") + `</div>`;
  }
  function ovFor(k){
    const q = S.q, R = S.R, id = ST[k] ? ST[k].id : "", u = G.u, N = R ? R.names : [];
    if(!q) return null;
    const topStyle = w => `left:50%;top:${(u * .3).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 14, w || 940)}px;`;
    if(id === "guess"){
      const opts = N.map((n, i) => [String(i), n]);
      if(q.tab === 1 && R.g === 2) opts.push(["same", "About the same"]);
      if(q.tab === 2) opts.push(["cant", "Can't tell"]);
      return { key:"vote" + q.tab, top:true, html:voteHTML(q.tab === 2 ? `Whose ${R.c.q} are usually ${R.c.hiA}?` : R.c.ask, opts), style:topStyle(), on:true };
    }
    if(id === "play") return { key:"play", top:true, html:`<div class="ovRow">${playChips()}</div>`, style:topStyle(), on:true };
    if(id === "say" || id === "sent"){
      const filled = id === "sent";
      return { key:"sent", top:true, html:`<div class="ovCard ovSent" style="--sf:${Math.max(14, u * .92).toFixed(1)}px">${sentenceHTML(filled)}</div>`, style:topStyle(Math.min(G.W - 14, u * 46)), on:!filled };
    }
    if(q.tab === 2 && id === "choose"){
      return { key:"merits", top:true, html:`<div class="ovCard ovMerits" style="--mf:${Math.max(12.5, u * .8).toFixed(1)}px"><div><b class="cMean">Mean and σ</b><ul><li>Use every value</li><li>Best for symmetric data with no outliers</li><li>A tail or an outlier pulls them</li></ul></div><div><b class="cMed">Median and IQR</b><ul><li>The middle value and the middle half</li><li>Best for skewed data or outliers</li><li>A tail hardly moves them</li></ul></div></div>`,
        style:topStyle(Math.min(G.W - 14, u * 40)), on:false };
    }
    if(q.tab === 3 && (id === "judge" || id === "check" || id === "dots")){
      if(id === "dots" && !R.st.some(s2 => s2.a === "C")) return null;
      return { key:"st" + id, top:true, html:stmtHTML(id), style:topStyle(Math.min(G.W - 14, u * 50)), on:id === "judge" };
    }
    return null;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv");
    const want = [];
    const B = ovFor(k);
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    if(B) want.push([B, seg(prog, .35, 1)]);
    if(S.pr < 1 && k > 0){ const A = ovFor(k - 1); if(A && (!B || A.key !== B.key)) want.push([A, 1 - seg(prog, 0, .5)]); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      el.style.cssText = o.style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
      /* a top overlay can wrap: the rows move down by however tall it really is */
      if(o.top){ const hh = el.offsetTop + el.offsetHeight; if(Math.abs(hh - (G.ovH[o.key] || 0)) > 2){ G.ovH[o.key] = hh; lastSvg = ""; requestAnimationFrame(() => draw()); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
    growForOverlay(B);
  }
  /* on a phone the board is a fixed height: a tall card at the top (the five statements) would squash the
     box plots into the scale, so the board grows to hold both, and goes back when the card goes */
  function growForOverlay(B){
    const w = $("boardWrap");
    if(!(window.innerWidth <= 700) || !B || !B.top || !G.ovH[B.key]){ if(w.style.height){ w.style.height = ""; } return; }
    const R = S.R, need = Math.round(G.ovH[B.key] + G.u * .3 + R.g * G.u * 4.4 + G.u * 3.4);
    const base = Math.min(560, Math.max(360, window.innerWidth * 1.18));
    const h = Math.max(base, need) + "px";
    if(w.style.height !== h){ w.style.height = h; }
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get BT(){ return BT; },
      get CC(){ return CC; },
      get CMP(){ return CMP; },
      get CMPI(){ return CMPI; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get FRAC(){ return FRAC; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PPU(){ return PPU; },
      get Q1H(){ return Q1H; },
      get Q1T(){ return Q1T; },
      get Q3H(){ return Q3H; },
      get Q3T(){ return Q3T; },
      get S(){ return S; },
      get SHAPE(){ return SHAPE; },
      get SHS(){ return SHS; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get VLAB(){ return VLAB; },
      get W8(){ return W8; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get X(){ return X; },
      get XS(){ return XS; },
      get aheadBy(){ return aheadBy; },
      get allVals(){ return allVals; },
      get atS(){ return atS; },
      get better(){ return better; },
      get blend(){ return blend; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get claimSets(){ return claimSets; },
      get clamp(){ return clamp; },
      get compareSets(){ return compareSets; },
      get ctxOf(){ return ctxOf; },
      get decisionOf(){ return decisionOf; },
      get derive(){ return derive; },
      get dotR(){ return dotR; },
      get drawBeam(){ return drawBeam; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get fences(){ return fences; },
      get frame(){ return frame; },
      get goodA(){ return goodA; },
      get groupAt(){ return groupAt; },
      get growForOverlay(){ return growForOverlay; },
      get iqrOf(){ return iqrOf; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get listAnd(){ return listAnd; },
      get makeQ(){ return makeQ; },
      get maxRep(){ return maxRep; },
      get mean(){ return mean; },
      get measureSets(){ return measureSets; },
      get median(){ return median; },
      get nFor(){ return nFor; },
      get okGroup(){ return okGroup; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ovFor(){ return ovFor; },
      get overlapOf(){ return overlapOf; },
      get pick(){ return pick; },
      get placeIn(){ return placeIn; },
      get plan(){ return plan; },
      get playChips(){ return playChips; },
      get pos(){ return pos; },
      get posOf(){ return posOf; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get realOf(){ return realOf; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get rowStat(){ return rowStat; },
      get sampleShape(){ return sampleShape; },
      get save(){ return save; },
      get scene(){ return scene; },
      get sceneAt(){ return sceneAt; },
      get sdPop(){ return sdPop; },
      get seg(){ return seg; },
      get sentenceHTML(){ return sentenceHTML; },
      get sentenceParts(){ return sentenceParts; },
      get sentenceText(){ return sentenceText; },
      get setTab(){ return setTab; },
      get shapeOf(){ return shapeOf; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get skewOf(){ return skewOf; },
      get sortN(){ return sortN; },
      get sqDev(){ return sqDev; },
      get stacks(){ return stacks; },
      get statementsFor(){ return statementsFor; },
      get statsOf(){ return statsOf; },
      get stmtHTML(){ return stmtHTML; },
      get sum(){ return sum; },
      get sup(){ return sup; },
      get tailOf(){ return tailOf; },
      get tailVals(){ return tailVals; },
      get tally(){ return tally; },
      get thead(){ return thead; },
      get tipOf(){ return tipOf; },
      get topPad(){ return topPad; },
      get tri(){ return tri; },
      get trow(){ return trow; },
      get tsp(){ return tsp; },
      get tvals(){ return tvals; },
      get txW(){ return txW; },
      get uu(){ return uu; },
      get visLen(){ return visLen; },
      get voteHTML(){ return voteHTML; },
      get vs(){ return vs; },
      get vsu(){ return vsu; },
      get word(){ return word; }
  };
})(HOOK);

  /* =====================================================================
     THE PICTURES (tools/data-quiz/pics.js) — shared by the four quizzes
     (on the question card, sized by CSS) and the three worksheet creators
     (printed in mm: pass o.mm = the width in millimetres). Dot plots, box
     plots (one or several on one scale, or a blank scale to draw on),
     column graphs, grouped histograms, stem-and-leaf plots, frequency
     tables and data cards. Colours by role, as the teaching tools: dots
     blue, mean orange, median green, the box purple.
     ===================================================================== */
  const PX = (() => {
    const MIN = "−";
    const nf = x => { const r = Math.round(x * 100) / 100; return (Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2)).replace("-", MIN); };
    const sortN = a => a.slice().sort((x, y) => x - y);
    const med = a => { const s = sortN(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
    /* the five numbers, the median left out of both halves when n is odd */
    function five(a){ const s = sortN(a), n = s.length, h = Math.floor(n / 2); return { min:s[0], q1:med(s.slice(0, h)), med:med(s), q3:med(s.slice(n % 2 ? h + 1 : h)), max:s[n - 1] }; }
    /* a step that gives about `want` ticks: 1, 2, 5 × 10^k */
    function tickStep(span, want){ const raw = span / Math.max(1, want), p = Math.pow(10, Math.floor(Math.log10(raw))); for(const m of [1, 2, 5, 10]) if(m * p >= raw) return m * p; return 10 * p; }
    /* the scale: from a little below the smallest to a little above the largest, on whole ticks */
    function scale(lo, hi, want){
      if(hi - lo < 1e-9){ lo -= 1; hi += 1; }
      const st = tickStep(hi - lo, want || 8);
      const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st;
      return { a:a === lo ? a - (st >= 2 ? st / 2 : 0) : a, b:b === hi ? b + (st >= 2 ? st / 2 : 0) : b, st };
    }
    const unitOf = o => o.unit ? `<text class="pxU" x="${o.W - o.pr + 2}" y="${o.yAx + 31}" text-anchor="end">${o.unit}</text>` : "";
    function axis(S, o, x0, x1, y){
      let s = `<line class="pxAx" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
      const X = v => x0 + (v - S.a) / (S.b - S.a) * (x1 - x0);
      let minor = o.minor !== false && S.st >= 2 && S.st <= 10 && (S.b - S.a) / (S.st / (S.st === 5 ? 5 : 2)) <= 60 ? (S.st === 5 ? 1 : S.st / 2) : 0;
      if(o.fine && S.st >= 2 && S.b - S.a <= 80) minor = 1;          /* every whole number marked, to read or draw a value exactly */
      if(minor) for(let v = Math.ceil(S.a / minor - 1e-9) * minor; v <= S.b + 1e-9; v += minor){ if(Math.abs(v / S.st - Math.round(v / S.st)) < 1e-9) continue; s += `<line class="pxTk m" x1="${X(v)}" y1="${y}" x2="${X(v)}" y2="${y + 3.5}"/>`; }
      for(let v = Math.ceil(S.a / S.st - 1e-9) * S.st; v <= S.b + 1e-9; v += S.st){
        s += `<line class="pxTk" x1="${X(v)}" y1="${y}" x2="${X(v)}" y2="${y + 6}"/><text class="pxN tk" x="${X(v)}" y="${y + 18}" text-anchor="middle">${nf(v)}</text>`;
      }
      return { s, X };
    }
    const svgOpen = (o, W, H, cls) => `<svg class="pxPic ${cls || ""}" viewBox="0 0 ${W} ${H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : ""} role="img" aria-label="${o.aria || "a graph"}">`;
    /* ---------- dot plots: groups = [{ name, data }], one row each, one scale; o.mean, o.med, o.band (key marks) ---------- */
    function dots(groups, o){
      o = Object.assign({ W:360 }, o || {});
      const all = groups.flatMap(g => g.data), lo = o.lo != null ? o.lo : Math.min(...all), hi = o.hi != null ? o.hi : Math.max(...all);
      const S = o.S || scale(lo, hi, o.ticks || 9), W = o.W, pl = groups.some(g => g.name) ? 8 : 10, pr = 12, x0 = pl + 6, x1 = W - pr - 6;
      const span = (S.b - S.a), unitW = (x1 - x0) / span, r = Math.max(2.6, Math.min(5.4, unitW * .42));
      const step = r * 2.15;
      const Xs = v => x0 + (v - S.a) / span * (x1 - x0);
      /* each dot goes in the lowest row where it doesn't touch another dot (equal values stack; close values stack too) */
      const place = g => { const rowsX = []; return sortN(g.data).map(v => { const x = Xs(v); let k = 0; while(rowsX[k] && rowsX[k].some(x2 => Math.abs(x2 - x) < r * 1.9)) k++; (rowsX[k] = rowsX[k] || []).push(x); return { x, k }; }); };
      const P = groups.map(place);
      const rows = P.map(pp => Math.max(1, ...pp.map(d => d.k + 1)));
      const nameH = groups.some(g => g.name) ? 15 : 0, gap = 10;
      let y = 6, out = "";
      const X = v => x0 + (v - S.a) / span * (x1 - x0);
      groups.forEach((g, gi) => {
        const top = y + nameH, h = rows[gi] * step + 6, base = top + h;
        if(g.name) out += `<text class="pxName" x="${pl}" y="${y + 11}">${g.name}</text>`;
        out += `<line class="pxRow" x1="${x0 - 4}" y1="${base}" x2="${x1 + 4}" y2="${base}"/>`;
        P[gi].forEach(d => { out += `<circle class="pxDot" cx="${d.x.toFixed(2)}" cy="${(base - r - 1.2 - d.k * step).toFixed(2)}" r="${r.toFixed(2)}"/>`; });
        if(o.band && o.band[gi]){ const b = o.band[gi]; out += `<rect class="pxBand" x="${X(b.m - b.sd)}" y="${top}" width="${(2 * b.sd) / span * (x1 - x0)}" height="${h - .5}"/>`; }
        if(o.mean && o.mean[gi] != null){ const mx = X(o.mean[gi]); out += `<path class="pxMean" d="M${mx} ${base + 1} l-5.5 9 h11 z"/>`; }
        if(o.med && o.med[gi] != null){ const mx = X(o.med[gi]); out += `<line class="pxMed" x1="${mx}" y1="${top - 2}" x2="${mx}" y2="${base}"/>`; }
        y = base + (o.mean ? 12 : 0) + gap;
      });
      const yAx = y + 2, A = axis(S, o, x0, x1, yAx), H = yAx + (o.unit ? 35 : 26);
      return svgOpen(o, W, H, "dots") + out + A.s + unitOf({ unit:o.unit, W, pr, yAx }) + `</svg>`;
    }
    /* ---------- box plots: list = [{ name, F:{min,q1,med,q3,max}, data? }] on one scale; o.blank = rows to draw on; o.key ---------- */
    function boxes(list, o){
      o = Object.assign({ W:360 }, o || {});
      const all = list.flatMap(b => b.F ? [b.F.min, b.F.max] : []).concat(o.extra || []);
      const S = o.S || scale(o.lo != null ? o.lo : Math.min(...all), o.hi != null ? o.hi : Math.max(...all), o.ticks || 9);
      const W = o.W, named = list.some(b => b.name), pl = 8, pr = 12, x0 = pl + 6, x1 = W - pr - 6, span = S.b - S.a;
      const X = v => x0 + (v - S.a) / span * (x1 - x0);
      const bh = o.bh || (list.some(b => b.blank) ? 34 : 22), nameH = named ? (o.labels ? 30 : 15) : 0, gap = o.dotsUnder ? 30 : 12 + (o.labels && !named ? 14 : 0);
      let y = o.labels && !named ? 20 : 6, out = "";
      list.forEach((b, bi) => {
        const top = y + nameH, cy = top + bh / 2;
        if(b.name) out += `<text class="pxName" x="${pl}" y="${y + 11}">${b.name}</text>`;
        if(o.grid){ for(let v = Math.ceil(S.a / S.st) * S.st; v <= S.b + 1e-9; v += S.st) out += `<line class="pxGrid" x1="${X(v)}" y1="${top - 3}" x2="${X(v)}" y2="${top + bh + 3}"/>`; }
        if(b.F && !b.blank){
          const F = b.F;
          out += `<line class="pxWh" x1="${X(F.min)}" y1="${cy}" x2="${X(F.q1)}" y2="${cy}"/><line class="pxWh" x1="${X(F.q3)}" y1="${cy}" x2="${X(F.max)}" y2="${cy}"/>`
            + `<line class="pxWh" x1="${X(F.min)}" y1="${cy - bh * .32}" x2="${X(F.min)}" y2="${cy + bh * .32}"/><line class="pxWh" x1="${X(F.max)}" y1="${cy - bh * .32}" x2="${X(F.max)}" y2="${cy + bh * .32}"/>`
            + `<rect class="pxBox" x="${X(F.q1)}" y="${top}" width="${Math.max(.8, X(F.q3) - X(F.q1))}" height="${bh}"/>`
            + `<line class="pxMedL" x1="${X(F.med)}" y1="${top}" x2="${X(F.med)}" y2="${top + bh}"/>`;
          if(o.labels){ ["min", "q1", "med", "q3", "max"].forEach((k, j) => { out += `<text class="pxN sm" x="${X(F[k])}" y="${top - 3 - (j % 2) * 9}" text-anchor="middle">${nf(F[k])}</text>`; }); }
        }
        if(o.dotsUnder && b.data){ const seen = {}; sortN(b.data).forEach(v => { const k = seen[v] = (seen[v] || 0) + 1; out += `<circle class="pxDot f" cx="${X(v)}" cy="${top + bh + 6 + (k - 1) * 5}" r="2.2"/>`; }); }
        y = top + bh + gap;
      });
      const yAx = y + 2 - (o.dotsUnder ? 14 : 4), A = axis(S, o, x0, x1, yAx), H = yAx + (o.unit ? 35 : 26);
      return svgOpen(o, W, H, "boxes") + out + A.s + unitOf({ unit:o.unit, W, pr, yAx }) + `</svg>`;
    }
    /* ---------- a column graph: one column per value (the height is how many) ---------- */
    function cols(data, o){
      o = Object.assign({ W:360 }, o || {});
      const c = {}; data.forEach(x => { c[x] = (c[x] || 0) + 1; });
      const lo = Math.min(...data), hi = Math.max(...data), fmax = Math.max(...Object.values(c));
      const W = o.W, pl = 30, pr = 12, x0 = pl + 4, x1 = W - pr, n = hi - lo + 1, cw = (x1 - x0) / n, ch = Math.max(10, Math.min(20, 150 / fmax)), H0 = 10, base = H0 + fmax * ch;
      let s = `<line class="pxAx" x1="${x0}" y1="${base}" x2="${x1}" y2="${base}"/><line class="pxAx" x1="${x0}" y1="${H0 - 4}" x2="${x0}" y2="${base}"/>`;
      const fst = fmax > 8 ? 2 : 1;
      for(let f = 0; f <= fmax; f += fst) s += `<line class="pxGrid" x1="${x0}" y1="${base - f * ch}" x2="${x1}" y2="${base - f * ch}"/><text class="pxN sm" x="${x0 - 5}" y="${base - f * ch + 4}" text-anchor="end">${f}</text>`;
      const every = n > 22 ? 5 : n > 12 ? 2 : 1;
      for(let v = lo; v <= hi; v++){
        const i = v - lo, x = x0 + i * cw, f = c[v] || 0;
        if(f) s += `<rect class="pxCol" x="${x + cw * .12}" y="${base - f * ch}" width="${cw * .76}" height="${f * ch}"/>`;
        if((v - lo) % every === 0 || v === hi) s += `<text class="pxN sm" x="${x + cw / 2}" y="${base + 14}" text-anchor="middle">${nf(v)}</text>`;
      }
      const H = base + 34;
      s += `<text class="pxU" x="${(x0 + x1) / 2}" y="${base + 29}" text-anchor="middle">${o.unit || "value"}</text><text class="pxU" x="9" y="${(H0 + base) / 2}" text-anchor="middle" transform="rotate(-90 9 ${(H0 + base) / 2})">frequency</text>`;
      return svgOpen(o, W, H, "cols") + s + `</svg>`;
    }
    /* ---------- a grouped histogram: cls = [{ a, b, f }] ---------- */
    function hist(cls, o){
      o = Object.assign({ W:360 }, o || {});
      const fmax = Math.max(...cls.map(c => c.f)), W = o.W, pl = 30, pr = 12, x0 = pl + 4, x1 = W - pr, n = cls.length, cw = (x1 - x0) / n;
      const ch = Math.max(8, Math.min(18, 150 / fmax)), H0 = 10, base = H0 + fmax * ch;
      let s = `<line class="pxAx" x1="${x0}" y1="${base}" x2="${x1}" y2="${base}"/><line class="pxAx" x1="${x0}" y1="${H0 - 4}" x2="${x0}" y2="${base}"/>`;
      const fst = fmax > 12 ? 4 : fmax > 6 ? 2 : 1;
      for(let f = 0; f <= fmax; f += fst) s += `<line class="pxGrid" x1="${x0}" y1="${base - f * ch}" x2="${x1}" y2="${base - f * ch}"/><text class="pxN sm" x="${x0 - 5}" y="${base - f * ch + 4}" text-anchor="end">${f}</text>`;
      cls.forEach((c, i) => {
        const x = x0 + i * cw;
        s += `<rect class="pxCol" x="${x}" y="${base - c.f * ch}" width="${cw}" height="${c.f * ch}"/>`;
        s += `<text class="pxN sm" x="${x}" y="${base + 14}" text-anchor="middle">${nf(c.a)}</text>`;
        if(i === n - 1) s += `<text class="pxN sm" x="${x + cw}" y="${base + 14}" text-anchor="middle">${nf(c.b)}</text>`;
      });
      const H = base + 34;
      s += `<text class="pxU" x="${(x0 + x1) / 2}" y="${base + 29}" text-anchor="middle">${o.unit || "value"}</text><text class="pxU" x="9" y="${(H0 + base) / 2}" text-anchor="middle" transform="rotate(-90 9 ${(H0 + base) / 2})">frequency</text>`;
      return svgOpen(o, W, H, "hist") + s + `</svg>`;
    }
    /* ---------- a stem-and-leaf plot, as a table (stems are tens) ---------- */
    function stem(data, o){
      o = o || {};
      const s = sortN(data), lo = Math.floor(s[0] / 10), hi = Math.floor(s[s.length - 1] / 10);
      let h = `<table class="pxStem"><tbody>`;
      for(let t = lo; t <= hi; t++){ const leaves = s.filter(x => Math.floor(x / 10) === t).map(x => x % 10); h += `<tr><td class="st">${t}</td><td class="lv">${leaves.join(" ")}</td></tr>`; }
      return h + `</tbody></table><div class="pxKey">Key: ${lo} | ${s[0] % 10} means ${nf(lo * 10 + s[0] % 10)}${o.unit ? " " + o.unit : ""}</div>`;
    }
    /* ---------- a frequency table ---------- */
    function freq(data, o){
      o = o || {};
      const c = {}; data.forEach(x => { c[x] = (c[x] || 0) + 1; });
      const vals = Object.keys(c).map(Number).sort((x, y) => x - y);
      return `<table class="pxFreq"><tbody><tr><th>${o.label || "Value"}</th>${vals.map(v => `<td>${nf(v)}</td>`).join("")}</tr><tr><th>Frequency</th>${vals.map(v => `<td>${c[v]}</td>`).join("")}</tr></tbody></table>`;
    }
    /* ---------- the data as cards (to put in order on paper) or a list ---------- */
    const cards = (data, o) => `<div class="pxCards">${data.map(v => `<span class="pxCard">${nf(v)}</span>`).join("")}</div>`;
    const list = data => data.map(nf).join(", ");
    return { nf, five, scale, tickStep, dots, boxes, cols, hist, stem, freq, cards, list, med, sortN };
  })();

/* the statistics, from the tools (all three carry the same maths section) */
const SD = ENG.sd, QB = ENG.qb, CM = ENG.cmp;
const { sum, sortN, mean, median, quartiles, sdPop, isInt, vs, show, posOf, fences, shapeOf, skewOf, SHAPE } = QB;
const sdSamp = SD.sdSamp;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a value as the card writes it: vs (whole numbers plain, otherwise 1 or 2 decimal places, real minus) */
const V = x => vs(x);
/* a value to dp places, without trailing zeros when it is exact */
const VD = (x, dp) => show(x, dp).s;
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const UNS = u => u ? ` <span class="unitI">${u}</span>` : "";
const uw = (x, u) => u ? `${x} ${u}` : `${x}`;
const ORD = n => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const listOf = a => `<span class="dList">${a.map(V).join(", ")}</span>`;
/* five numbers with the median left out of both halves (the series' method), and with it left in (another method) */
const FIVE = a => quartiles(a);
function fiveIn(a){ const s = sortN(a), n = s.length, h = Math.ceil(n / 2); return { min:s[0], q1:median(s.slice(0, h)), med:median(s), q3:median(s.slice(n - h)), max:s[n - 1] }; }
const sameF = (F, G) => ["min", "q1", "med", "q3", "max"].every(k => Math.abs(F[k] - G[k]) < 1e-9);
/* the methods agree for this data (so a student with another calculator isn't marked wrong) */
const methodsAgree = a => a.length % 2 === 0 || sameF(FIVE(a), fiveIn(a));

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };

/* =====================================================================
   DRAW A BOX PLOT — five handles on a scale (min, Q₁, median, Q₃, max).
   Drag a handle, or select it and use the arrow keys (Shift for bigger
   steps). Handles can't pass each other. The box is drawn as you go and
   each handle's value is written under the scale. A handle that hasn't
   been moved is drawn hollow.
   ===================================================================== */
const BXK = ["min", "q1", "med", "q3", "max"];
const BXL = { min:"min", q1:"Q₁", med:"median", q3:"Q₃", max:"max" };
const BOXW = new WeakMap();
function boxInput(host, s, f, locked){
  const S = f.S, W = 380, pl = 18, pr = 18, x0 = pl, x1 = W - pr, yAx = 92, H = 128, span = S.b - S.a;
  const X = v => x0 + (v - S.a) / span * (x1 - x0), V0 = px => S.a + (px - x0) / (x1 - x0) * span;
  const snap = v => clamp(Math.round(v / f.step) * f.step, S.a, S.b);
  if(!s.vals.length || s.vals.length !== 5){ s.vals = [.1, .3, .5, .7, .9].map(t => snap(S.a + t * span)); s.moved = [false, false, false, false, false]; }
  let sel = -1, drag = -1;
  function axisSvg(){
    let h = `<line class="bpAx" x1="${x0}" y1="${yAx}" x2="${x1}" y2="${yAx}"/>`;
    const minor = S.st >= 2 && span <= 70 ? 1 : S.st >= 2 && span / (S.st / (S.st === 5 ? 5 : 2)) <= 60 ? (S.st === 5 ? 1 : S.st / 2) : 0;
    if(minor) for(let v = Math.ceil(S.a / minor - 1e-9) * minor; v <= S.b + 1e-9; v += minor){ if(Math.abs(v / S.st - Math.round(v / S.st)) < 1e-9) continue; h += `<line class="bpTk m" x1="${X(v)}" y1="${yAx}" x2="${X(v)}" y2="${yAx + 4}"/>`; }
    for(let v = Math.ceil(S.a / S.st - 1e-9) * S.st; v <= S.b + 1e-9; v += S.st) h += `<line class="bpTk" x1="${X(v)}" y1="${yAx}" x2="${X(v)}" y2="${yAx + 7}"/><text class="bpN" x="${X(v)}" y="${yAx + 20}" text-anchor="middle">${V(v)}</text>`;
    if(f.unit) h += `<text class="bpU" x="${x1}" y="${yAx + 34}" text-anchor="end">${f.unit}</text>`;
    return h;
  }
  function draw(){
    const v = s.vals, cy = 52, bh = 28, mk = s.marks;
    let h = `<svg class="bpSvg${s.moved.every(Boolean) ? "" : " fresh"}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Draw the box plot: five handles on a scale">` + axisSvg();
    /* the correct box plot, faint and dashed, once the question is settled */
    if(locked && f.ans){ const A = f.ans, y = cy + bh / 2 + 22;
      h += `<g class="bpRight"><line x1="${X(A.min)}" y1="${y}" x2="${X(A.max)}" y2="${y}"/><rect x="${X(A.q1)}" y="${y - 7}" width="${Math.max(1, X(A.q3) - X(A.q1))}" height="14"/><line x1="${X(A.med)}" y1="${y - 7}" x2="${X(A.med)}" y2="${y + 7}"/></g>`; }
    h += `<line class="bpWh" x1="${X(v[0])}" y1="${cy}" x2="${X(v[1])}" y2="${cy}"/><line class="bpWh" x1="${X(v[3])}" y1="${cy}" x2="${X(v[4])}" y2="${cy}"/>`;
    h += `<rect class="bpBox" x="${X(v[1])}" y="${cy - bh / 2}" width="${Math.max(.5, X(v[3]) - X(v[1]))}" height="${bh}"/>`;
    BXK.forEach((k, i) => {
      const x = X(v[i]), st = mk ? (mk[i] ? " right" : " wrong") : "", on = i === sel ? " sel" : "", mv = s.moved[i] ? "" : " fresh";
      const tall = i === 0 || i === 4 ? bh * .7 : bh;
      h += `<g class="bpH${st}${on}${mv}" data-h="${i}" tabindex="${locked ? -1 : 0}" role="slider" aria-label="${BXL[k]}" aria-valuemin="${S.a}" aria-valuemax="${S.b}" aria-valuenow="${v[i]}" aria-valuetext="${BXL[k]} ${V(v[i])}">`
        + `<line class="bpBar" x1="${x}" y1="${cy - tall / 2}" x2="${x}" y2="${cy + tall / 2}"/>`
        + `<rect class="bpHit" x="${x - 11}" y="${cy - bh / 2 - 26}" width="22" height="${bh + 40}"/>`
        + `<circle class="bpKnob" cx="${x}" cy="${cy - bh / 2 - 12}" r="8"/>`
        + `<text class="bpLab" x="${x}" y="${cy - bh / 2 - (i % 2 ? 24 : 24)}" text-anchor="middle">${BXL[k]}</text>`
        + `<line class="bpDrop" x1="${x}" y1="${cy + bh / 2}" x2="${x}" y2="${yAx}"/></g>`;
    });
    h += `</svg>`;
    h += `<div class="bpVals">${BXK.map((k, i) => `<span class="bpV${s.marks ? (s.marks[i] ? " right" : " wrong") : ""}${s.moved[i] ? "" : " fresh"}"><b>${BXL[k]}</b> ${s.moved[i] ? V(v[i]) : "–"}</span>`).join("")}</div>`;
    host.innerHTML = h;
    /* labels that would sit on top of each other step up a row */
    const labs = [...host.querySelectorAll(".bpLab")];
    for(let i = 1; i < labs.length; i++){ const a = labs[i - 1].getBBox ? labs[i - 1].getBBox() : null, b = labs[i].getBBox ? labs[i].getBBox() : null;
      if(a && b && b.x < a.x + a.width + 2 && labs[i - 1].getAttribute("y") === labs[i].getAttribute("y")) labs[i].setAttribute("y", +labs[i].getAttribute("y") - 12); }
    if(locked) return;
    host.querySelectorAll(".bpH").forEach(g => {
      const i = +g.dataset.h;
      g.addEventListener("pointerdown", e => { e.preventDefault(); sel = i; drag = i; window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp, { once:true }); window.addEventListener("pointercancel", onUp, { once:true }); onMove(e); });
      g.addEventListener("keydown", e => {
        const big = e.shiftKey ? 5 : 1;
        const d = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key];
        if(d){ e.preventDefault(); setV(i, s.vals[i] + d * big * f.step); return; }
        if(e.key === "Home"){ e.preventDefault(); setV(i, S.a); } else if(e.key === "End"){ e.preventDefault(); setV(i, S.b); }
      });
      g.addEventListener("focus", () => { if(sel !== i){ sel = i; g.classList.add("sel"); } });
    });
  }
  function setV(i, val){
    const lo = i > 0 ? s.vals[i - 1] : S.a, hi = i < 4 ? s.vals[i + 1] : S.b;
    const nv = clamp(snap(val), lo, hi);
    s.moved[i] = true; s.vals[i] = nv; s.marks = null;
    const keep = i; draw();
    const el = host.querySelector(`.bpH[data-h="${keep}"]`); if(el) el.focus({ preventScroll:true });
  }
  const svgX = e => { const sv = host.querySelector(".bpSvg"), r = sv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  const onMove = e => { if(drag < 0) return; const lo = drag > 0 ? s.vals[drag - 1] : S.a, hi = drag < 4 ? s.vals[drag + 1] : S.b;
    const nv = clamp(snap(V0(svgX(e))), lo, hi); if(nv !== s.vals[drag] || !s.moved[drag]){ s.vals[drag] = nv; s.moved[drag] = true; s.marks = null; draw(); } };
  const onUp = () => { const was = drag; drag = -1; window.removeEventListener("pointermove", onMove); const el = host.querySelector(`.bpH[data-h="${was}"]`); if(el) el.focus({ preventScroll:true }); };
  draw();
  const api = { draw, setV, get sel(){ return sel; } };
  BOXW.set(host, api);
  return api;
}

/* =====================================================================
   QUESTIONS — the data comes from a teaching tool's own makeQ and its
   statistics from its own derive, so the answer and the model agree.
   An item: { cat, eng, mq (the tool's question, or null), stop (the step
   the model stops at before checking), set (the tool's settings for the
   model), maskV (values the board shows "?" until checked), hideNums
   (numbers the step words show "?"), q (the question), pic (the data as
   a picture), lines (the answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.eng || null, mq:o.mq || null, stop:o.stop, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null, hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step] }; }
/* one box: f = { ans, dp (decimal places asked, or null = exact), slips:[{ x, msg }], alt:[{ x, msg }] (equal by another method: a free nudge), int } */
function ONE(o){
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > 1e-9 && (o.dp == null || Math.abs(rd(x.x, o.dp) - o.ans) > 1e-9));
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, slips:keep(o.slips), alt:keep(o.alt), int:!!o.int };
  return itemOf(o, [`${o.pre || ""}@F0@${UNIT(o.unit)}${o.post || ""}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes with labels */
function TWO(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, dp:o.dp == null ? null : o.dp, slips:keep((o.slips || [])[i], a), alt:keep((o.alt || [])[i], a) }));
  return itemOf(o, [`<span class="ansW">${o.labs[0]}</span> @F0@${UNIT(o.unit)} <span class="ansW sep">${o.labs[1]}</span> @F1@${UNIT(o.unit)}`], stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* True, False or Can't tell from the box plots */
const TFC = o => MC(Object.assign({}, o, { opts:["True", "False", "Can't tell"], right:{ T:0, F:1, C:2 }[o.a], keep:true, row:true }));
/* draw a box plot: five handles on a scale */
function BOX(o){
  const F = o.F, all = [F.min, F.max].concat(o.extra || []);
  const S = PX.scale(Math.min(...all), Math.max(...all), 9);
  const f = { t:"box", base:0, ans:F, S, step:o.step || .5, unit:o.unit || "", alt:o.alt || null, altMsg:o.altMsg || "" };
  return itemOf(o, [], stepOf(o.cat, "box", { fields:[f], why:o.why }));
}
/* a square root drawn with a bar over it (a typed √ sits low in maths fonts) */
const ROOT = x => `<span class="rt"><span class="rtS">√</span><span class="rtA">${x}</span></span>`;
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
/* make a tool question that passes the tool's own check and the test */
function gen(E, tab, kind, test, opt){
  for(let t = 0; t < 200; t++){
    const q = E.makeQ(tab, kind, opt || {});
    if(!q || !E.okQ(q).ok) continue;
    const R = E.derive(q);
    if(test && !test(q, R)) continue;
    return q;
  }
  return null;
}
/* someone's working, for "spot the mistake" */
const WORK = (who, lines) => `<div class="stW"><div class="who">${who}'s working:</div>${lines.map(l => `<div class="ln2${l.bad ? " bad" : ""}">${l}</div>`).join("")}</div>`;
const NAMES = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana"];
const PCT = ["less than 25%", "between 25% and 50%", "between 50% and 75%", "more than 75%"];

/* =====================================================================
   STANDARD DEVIATION (Tool 1: the balance, the σ band, two dot plots,
   the squares)
   ===================================================================== */
const sdSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:false, far:true, med:true, inside:true, sent:false, tech:false, z:false, dp:1 });
const sdC = q => SD.CTXI[q.ctx];
const sdU = q => SD.CTXI[q.ctx].u;
const sdT = q => SD.CTXI[q.ctx].t(q.data.length);
const dotPic = (data, u) => PX.dots([{ data }], { unit:u, aria:"a dot plot" });
const mad = a => { const m = sum(a) / a.length; return sum(a.map(x => Math.abs(x - m))) / a.length; };
/* σ slips: the sample sx (÷ n − 1), the variance (no square root), the average distance (no squares) */
function sdSlips(a, dp){
  const m = sum(a) / a.length, vr = sum(a.map(x => (x - m) * (x - m))) / a.length, out = [];
  out.push({ x:rd(sdSamp(a), dp), msg:"That's s (sx on a calculator): it divides by n − 1. The standard deviation here is σ (σx), which divides by n, the number of values." });
  if(Math.abs(vr - sdPop(a)) > .05) out.push({ x:rd(vr, dp), msg:"That's the average of the squares (the variance). Now take its square root: σ is the side of that square." });
  if(Math.abs(mad(a) - sdPop(a)) > .05) out.push({ x:rd(mad(a), dp), msg:"That's the average distance from the mean, without squaring. σ squares each distance first, adds them, shares them out, then takes the square root." });
  return out.filter(s => Math.abs(s.x - rd(sdPop(a), dp)) > 1e-9);
}
function sdMean(L){
  const k = L === "sweet" ? "whole" : "dec";
  const q = gen(SD, 1, k, (q, R) => (L === "sweet" ? q.data.length <= 8 : q.data.length >= 6) && Math.abs(R.m - R.md) > .4);
  const R = SD.derive(q), u = sdU(q), dp = isInt(R.m) ? 0 : 1, ans = rd(R.m, dp);
  const slips = [{ x:R.md, msg:"That's the median, the middle value. The mean adds every value and shares the total out equally." },
    { x:R.tot, msg:`That's the total. Now share it out equally: divide by how many values there are (${q.data.length}).` }];
  return ONE({ cat:"sd-mean", eng:"sd", mq:q, set:sdSet(1), stop:"line", maskV:["mean", "mean2"], hideNums:[R.m, ans, show(R.m, 2).s],
    q:`${L === "sweet" ? `The dot plot shows ${lc(sdT(q))}` : sdT(q)}. What is the mean${dp ? ", to 1 decimal place" : ""}?`,
    pic:L === "sweet" ? dotPic(q.data, u) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre:"Mean = ", ans, dp:dp || null, unit:u, slips: slips.filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => `Add them up: the total is ${V(R.tot)}. Share it equally between the ${q.data.length} values: ${V(R.tot)} ÷ ${q.data.length} ${dp ? "≈" : "="} <b>${V(ans)}</b>${UNS(u)}. That is where the dot plot balances.` });
}
function sdMore(L, ask){
  const q = gen(SD, 3, L === "sweet" ? "same" : "diff", (q, R) => (L !== "sweet" || Math.abs(R.A.m - R.B.m) < 1e-9) && Math.max(R.A.sd, R.B.sd) / Math.min(R.A.sd, R.B.sd) >= 1.6);
  const R = SD.derive(q), p = SD.PAIRI[q.pair], A = R.an, B = R.bn, big = R.A.sd > R.B.sd ? A : B, small = big === A ? B : A;
  const asks = { spread:[`Which is more spread out?`, big], sd:[`Which has the larger standard deviation?`, big], cons:[`Which is more consistent (has the smaller standard deviation)?`, small] };
  const [qq, right] = asks[ask || "spread"];
  return MC({ cat:"sd-more", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"],
    q:`${p.t(q.A.length).replace(/:\s*$/, ".")} ${qq}`, pic:PX.dots([{ name:A, data:q.A }, { name:B, data:q.B }], { unit:p.u, aria:"two dot plots on one scale" }),
    opts:[right, right === A ? B : A, "They are equally spread out"], row:true,
    why:() => `${big}'s values are further from their mean: its σ ≈ ${VD(Math.max(R.A.sd, R.B.sd), 1)}, against ${VD(Math.min(R.A.sd, R.B.sd), 1)} for ${small}. The smaller standard deviation is the more consistent one${ask === "cons" ? `: <b>${small}</b>` : ""}.` });
}
function sdZero(){
  const v = rnd(3, 9), n = rnd(4, 6);
  const same = Array(n).fill(v), zs = [0, 0, 0, rnd(1, 3), rnd(4, 6)].slice(0, n), cl = [v - 1].concat(Array(n - 2).fill(v), [v + 1]), run = Array.from({ length:n }, (_, i) => v - 2 + i);
  return MC({ cat:"sd-zero", q:"Which dataset has a standard deviation of 0?", two:true,
    opts:[same, zs, cl, run].map(a => `<span class="dList">${a.join(", ")}</span>`),
    why:() => `σ is a typical distance from the mean. When every value is the same (${v}), every value is ${v === 0 ? "at" : "on"} the mean, every distance is 0, so <b>σ = 0</b>. A 0 in the data doesn't make σ zero; the values have to be all the same.` });
}
function sdChange(L, kind){
  const c = pick(SD.CTX.filter(x => !x.sm)), m = rnd(c.lo + 3, c.hi - 2), s = rnd(2, 6) + (L === "spicy" ? pick([0, .5]) : 0), add = rnd(3, 9), mul = pick([2, 3]);
  const sStr = V(s), mStr = V(m);
  if(kind === "num" || kind === "two"){
    const two = kind === "two";
    const ns = s * mul, nm = two ? m * mul + add : m * mul;
    const what = two ? `Every value is multiplied by ${mul}, then ${add} is added to it.` : `Every value is multiplied by ${mul}.`;
    const askMean = !two && Math.random() < .3;
    return ONE({ cat:"sd-change", q:`A dataset has a mean of ${mStr} and a standard deviation of ${sStr}. ${what} What is the new ${askMean ? "mean" : "standard deviation"}?`,
      pre:askMean ? "New mean = " : "New σ = ", ans:askMean ? nm : ns,
      slips:askMean ? [{ x:m, msg:"Every value is multiplied, so the balance point moves too." }] : [{ x:s, msg:"Multiplying stretches the dot plot: every distance from the mean is multiplied too, so σ is multiplied." }, { x:ns + add, msg:"Adding the same amount to every value slides the dot plot along. The distances from the mean don't change, so σ doesn't change." }, { x:s + add, msg:"Adding slides every value along: the distances don't change." }, { x:s * mul * mul, msg:"σ is a distance, so it is multiplied once, not squared." }],
      why:() => askMean ? `Every value × ${mul}, so the mean × ${mul}: ${mStr} × ${mul} = <b>${V(nm)}</b>.`
        : `Multiplying every value by ${mul} stretches every distance from the mean by ${mul}, so σ = ${sStr} × ${mul} = ${V(ns)}.${two ? ` Adding ${add} then slides everything along: the distances don't change, so <b>σ = ${V(ns)}</b>.` : ""}` });
  }
  const K = { add:[`${add} is added to every value.`, "It stays the same", ["It increases by " + add, "It doubles", "It decreases"], `Adding ${add} slides the whole dot plot ${add} to the right. The mean moves too, so every distance from the mean is the same: <b>σ stays the same</b>.`],
    sub:[`${add} is taken away from every value.`, "It stays the same", ["It decreases by " + add, "It halves", "It increases"], `Taking ${add} away slides the dot plot to the left. The distances from the mean don't change: <b>σ stays the same</b>.`],
    dbl:[`Every value is doubled.`, "It doubles", ["It stays the same", "It increases by 2", "It is squared"], `Doubling stretches the dot plot: every distance from the mean doubles, so <b>σ doubles</b>.`],
    far:[`One more value, much bigger than all the others, is added.`, "It increases", ["It stays the same", "It decreases", "It becomes 0"], `A value far from the mean has a big distance, and squaring makes it count even more: <b>σ increases</b>.`],
    mid:[`One more value, equal to the mean, is added.`, "It decreases a little", ["It increases", "It stays exactly the same", "It becomes 0"], `The new value is 0 from the mean, so the squares add to the same total but it is shared between one more value: the average square is smaller, so <b>σ decreases a little</b>.`] }[kind];
  return MC({ cat:"sd-change", q:`A dataset has a mean of ${mStr} and a standard deviation of ${sStr}. ${K[0]} What happens to the standard deviation?`, opts:[K[1]].concat(K[2]), two:true, why:() => K[3] });
}
function sdCalc(L, how){
  let q, R;
  const pre = "σ = ";
  if(L === "sweet" || L === "mild"){
    const k = L === "sweet" || how === "exact" ? "exact" : "any";
    q = gen(SD, 4, k, (q, R) => L === "sweet" ? q.data.length <= 6 : true);
    R = SD.derive(q);
    const dp = isInt(R.sd * 10) ? null : 1, ans = dp ? rd(R.sd, 1) : R.sd, u = sdU(q);
    return ONE({ cat:"sd-calc", eng:"sd", mq:q, set:sdSet(4), stop:L === "sweet" ? "share" : (how === "exact" ? "tot" : "share"), maskV:["sd"], hideNums:dp ? [ans, show(R.sd, 2).s] : [ans],
      q:`${how === "dot" ? `The dot plot shows ${lc(sdT(q))}` : sdT(q)}. Work out the standard deviation σ${dp ? ", to 1 decimal place" : ""}.`,
      pic:how === "dot" ? dotPic(q.data, u) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
      pre, ans, dp, unit:u, slips:sdSlips(q.data, dp || 2),
      why:() => `The mean is ${V(R.m)}. The deviations are ${R.dev.map(d => (d > 0 ? "+" : "") + V(d)).join(", ")}; their squares add to ${V(R.sqTot)}; shared between ${R.n} values that is ${V(R.avg)}; so σ = ${ROOT(V(R.avg))} ${dp ? "≈" : "="} <b>${V(ans)}</b>${UNS(u)}.` });
  }
  /* Medium and Spicy: any data, to 1 decimal place, from a dot plot, a frequency table or a list */
  q = gen(SD, 2, "mix", (q, R) => !isInt(R.sd * 10) && (L === "spicy" ? q.data.length >= 9 : q.data.length <= 10) && (how !== "freq" || Object.keys(q.data.reduce((c, x) => (c[x] = 1, c), {})).length < q.data.length - 1), { size:L === "spicy" ? "more" : "few" });
  R = SD.derive(q);
  const u = sdU(q), ans = rd(R.sd, 1);
  return ONE({ cat:"sd-calc", eng:"sd", mq:q, set:sdSet(2), stop:"dist", maskV:["sd"], hideNums:[ans, show(R.sd, 2).s],
    q:`${how === "dot" ? `The dot plot shows ${lc(sdT(q))}` : how === "freq" ? `The frequency table shows ${lc(sdT(q))}` : sdT(q)}. Find the standard deviation σ, to 1 decimal place. Use your calculator's statistics mode if you like.`,
    pic:how === "dot" ? dotPic(q.data, u) : how === "freq" ? PX.freq(q.data, { label:u ? cap(u) : "Value" }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre, ans, dp:1, unit:u, slips:sdSlips(q.data, 1),
    why:() => `The mean is ${VD(R.m, 2)}. The squares of the deviations add to ${VD(sum(q.data.map(x => (x - R.m) * (x - R.m))), 2)}; shared between the ${R.n} values and square-rooted: σ ≈ <b>${V(ans)}</b>${UNS(u)}. On a calculator: σx (not sx, which divides by n − 1).` });
}
function sdCalcMode(L){
  const q = gen(SD, 2, "mix", (q, R) => Math.abs(R.sd - R.sx) > .08 && !isInt(R.sd * 10));
  const R = SD.derive(q), u = sdU(q), f2 = x => VD(x, 2);
  return MC({ cat:"sd-mode", q:`${sdT(q)}: ${listOf(q.data)}. A calculator in statistics mode shows the screen below. What is the standard deviation σ of the data?`,
    pic:`<div class="calcScr"><div><span>n</span>= ${R.n}</div><div><span>Σx</span>= ${V(R.tot)}</div><div><span>x̄</span>= ${f2(R.m)}</div><div><span>σx</span>= ${f2(R.sd)}</div><div><span>sx</span>= ${f2(R.sx)}</div></div>`,
    opts:distinct([f2(R.sd), f2(R.sx), f2(R.m), V(R.tot), f2(R.sd * R.sd), String(R.n)]).slice(0, 4).map(s => `<span class="nw">${s}</span>`), row:true,
    why:() => `σx divides by n: it is the standard deviation of these values (the population standard deviation), <b>${f2(R.sd)}</b>. sx divides by n − 1; it is used when the data is a sample, to estimate a bigger population (Stage 6).` });
}
function sdCmp(L, ask){
  const q = gen(SD, 3, "diff", (q, R) => Math.max(R.A.sd, R.B.sd) / Math.min(R.A.sd, R.B.sd) >= 1.5 && Math.abs(R.A.m - R.B.m) >= .5);
  const R = SD.derive(q), p = SD.PAIRI[q.pair], A = R.an, B = R.bn, u = p.u;
  const hiN = R.A.m > R.B.m ? A : B, loN = hiN === A ? B : A, conN = R.A.sd < R.B.sd ? A : B, varN = conN === A ? B : A;
  const tb = `<table class="stT"><tr><th></th><th>${A}</th><th>${B}</th></tr><tr><th>Mean</th><td>${VD(R.A.m, 1)}</td><td>${VD(R.B.m, 1)}</td></tr><tr><th>Standard deviation σ</th><td>${VD(R.A.sd, 1)}</td><td>${VD(R.B.sd, 1)}</td></tr></table>`;
  const qText = p.t(q.A.length).replace(/[.:]\s*$/, "") + ". The table gives the mean and standard deviation of each.";
  if(ask === "sent"){
    const hiW = { route:"took longer on average", swim:"took longer on average", rice:"put more in a bag on average" }[q.pair] || "was higher on average";
    const S = (h, c) => `${h} ${hiW}; ${c} was more consistent.`;
    return MC({ cat:"sd-cmp", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"], q:qText + " Which sentence is correct?", pic:tb,
      opts:[S(hiN, conN), S(loN, conN), S(hiN, varN), S(loN, varN)],
      why:() => `Compare the means for the average: ${hiN} (${VD(Math.max(R.A.m, R.B.m), 1)}) against ${loN}. Compare the standard deviations for consistency: the smaller σ is ${conN}'s (${VD(Math.min(R.A.sd, R.B.sd), 1)}), so <b>${S(hiN, conN)}</b>` });
  }
  const askCons = ask !== "mean";
  return MC({ cat:"sd-cmp", eng:"sd", mq:q, set:sdSet(3), stop:"means", maskV:["sdA", "sdB"], q:qText + (askCons ? " Which is more consistent?" : " Which is higher on average?"), pic:tb,
    opts:[askCons ? conN : hiN, askCons ? varN : loN, "You can't tell from the table"], row:true,
    why:() => askCons ? `The smaller standard deviation means the values are closer to their mean: <b>${conN}</b> (σ = ${VD(Math.min(R.A.sd, R.B.sd), 1)}).` : `The mean is the average: <b>${hiN}</b> (${VD(Math.max(R.A.m, R.B.m), 1)}).` });
}
function sdInside(L){
  const q = gen(SD, 2, "mix", (q, R) => R.inside >= 2 && R.inside < q.data.length && Math.abs(R.inside - R.m) > .5 && q.data.every(x => Math.abs(Math.abs(x - R.m) - R.sd) > .06), { size:L === "spicy" ? "more" : "few" });
  const R = SD.derive(q), u = sdU(q), m = VD(R.m, 1), s = VD(R.sd, 1), lo = VD(R.m - R.sd, 1), hi = VD(R.m + R.sd, 1);
  return ONE({ cat:"sd-inside", eng:"sd", mq:q, set:sdSet(2), stop:"sd", hideNums:[],
    q:`${sdT(q)}. The mean is ${m} and the standard deviation is ${s}${UNS(u)}. How many of the values are within one standard deviation of the mean${L === "spicy" ? "" : ` (from ${lo} to ${hi})`}?`,
    pic:L === "spicy" ? `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>` : dotPic(q.data, u), int:true, ans:R.inside, post:" values",
    slips:[{ x:q.data.length - R.inside, msg:"That's how many are outside. Count the values between mean − σ and mean + σ." }],
    why:() => `Within one standard deviation means from ${m} − ${s} = ${lo} to ${m} + ${s} = ${hi}. The values in that band: ${sortN(q.data).filter(x => Math.abs(x - R.m) <= R.sd).map(V).join(", ")}, so <b>${R.inside}</b> of the ${q.data.length}.` });
}
function sdBack(L, kind){
  const c = pick(SD.CTX.filter(x => !x.sm && x.hi - x.lo >= 8)), n = rnd(5, 8);
  for(let t = 0; t < 200; t++){
    const m = rnd(c.lo + 2, c.hi - 2), data = Array.from({ length:n - 1 }, () => rnd(c.lo, c.hi)), x = m * n - sum(data);
    if(x < c.lo || x > c.hi || data.includes(x) || Math.abs(x - m) < 3) continue;
    const u = c.u;
    if(kind === "add"){
      const m2 = m + pick([-1, 1]), all = data.concat([x]), y = m2 * (n + 1) - sum(all);
      if(y < (c.floor != null ? c.floor : -999) || y > (c.cap != null ? c.cap : 999) || y === m) continue;
      return ONE({ cat:"sd-back", q:`${n} values have a mean of ${m}${UNS(u)}: ${listOf(all)}. One more value is added and the mean becomes ${m2}. What value was added?`,
        pre:"The new value = ", ans:y, unit:u, slips:[{ x:m2, msg:"The new value isn't the new mean. Work out the new total first: the new mean × the new number of values." }],
        why:() => `The total was ${m} × ${n} = ${m * n}. With ${n + 1} values and a mean of ${m2}, the total must be ${m2} × ${n + 1} = ${m2 * (n + 1)}. So the new value is ${m2 * (n + 1)} − ${m * n} = <b>${y}</b>.` });
    }
    return ONE({ cat:"sd-back", q:`The mean of ${n} values is ${m}${UNS(u)}. ${cap(wordN(n - 1))} of them are ${listOf(data)}. What is the other value?`,
      pre:"The other value = ", ans:x, unit:u, slips:[{ x:m, msg:"The missing value doesn't have to be the mean. Use the total: mean × number of values." }, { x:Math.round(sum(data) / (n - 1)), msg:"That's about the mean of the others. Use the total of all of them: mean × number of values." }],
      why:() => `The ${n} values add to ${m} × ${n} = ${m * n}. The ${n - 1} given add to ${sum(data)}. So the other value is ${m * n} − ${sum(data)} = <b>${x}</b>.` });
  }
  return sdBack(L, "one");
}
function sdMost(){
  for(let t = 0; t < 400; t++){
    const m = rnd(5, 9), n = 7, sets = [];
    for(let k = 0; k < 3; k++){ const d = Array.from({ length:n }, () => rnd(-4, 4)); const D = sum(d); d[n - 1] -= D; if(Math.abs(d[n - 1]) > 5) break; sets.push(d.map(x => m + x)); }
    if(sets.length < 3 || sets.some(s => Math.min(...s) < 0)) continue;
    const sds = sets.map(sdPop), rg = sets.map(s => Math.max(...s) - Math.min(...s));
    const iS = sds.indexOf(Math.max(...sds)), iR = rg.indexOf(Math.max(...rg));
    const srt = sds.slice().sort((a, b) => b - a);
    if(iS === iR || srt[0] / srt[1] < 1.12 || new Set(rg).size < 3) continue;
    const lab = ["P", "Q", "R"];
    return MC({ cat:"sd-most", q:`All three datasets have a mean of ${m}. Which has the largest standard deviation?`,
      pic:`<div class="setsBox">${sets.map((s, k) => `<div><b>${lab[k]}</b> ${listOf(sortN(s))}</div>`).join("")}</div>`,
      opts:[lab[iS], lab[iR], lab[3 - iS - iR]].map(l => `Dataset ${l}`), right:0, row:true,
      why:() => `σ: P ≈ ${VD(sds[0], 2)}, Q ≈ ${VD(sds[1], 2)}, R ≈ ${VD(sds[2], 2)}, so <b>dataset ${lab[iS]}</b>. Dataset ${lab[iR]} has the largest range, but the range uses only the two ends; σ uses every value's distance from the mean.` });
  }
  return sdChange("spicy", "far");
}
function sdMis(L){
  const q = gen(SD, 4, "exact", (q, R) => q.data.length <= 6 && R.sd >= 1);
  const R = SD.derive(q), a = q.data, n = a.length, nm = pick(NAMES), kind = pick(L === "medium" ? ["n1", "root", "sq"] : ["n1", "root", "sq", "med"]);
  const devs = R.dev.map(d => (d > 0 ? "+" : "") + V(d)).join(", "), sqs = R.sq.map(V).join(" + ");
  let lines, right, opts;
  const O = { n1:"Divided by n − 1 instead of n", root:"Forgot to take the square root", sq:"Didn't square the deviations", med:"Used the median instead of the mean" };
  if(kind === "n1") lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Deviations: ${devs}`, `Squares: ${sqs} = ${V(R.sqTot)}`, `<span class="bad">${V(R.sqTot)} ÷ ${n - 1} = ${VD(R.sqTot / (n - 1), 2)}</span>`, `σ = ${ROOT(VD(R.sqTot / (n - 1), 2))} ≈ ${VD(Math.sqrt(R.sqTot / (n - 1)), 2)}`];
  else if(kind === "root") lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Deviations: ${devs}`, `Squares: ${sqs} = ${V(R.sqTot)}`, `${V(R.sqTot)} ÷ ${n} = ${V(R.avg)}`, `<span class="bad">σ = ${V(R.avg)}</span>`];
  else if(kind === "sq"){ const ab = R.dev.map(d => Math.abs(d)); lines = [`Mean = ${V(R.tot)} ÷ ${n} = ${V(R.m)}`, `Distances: ${ab.map(V).join(" + ")} = ${V(sum(ab))}`, `<span class="bad">σ = ${V(sum(ab))} ÷ ${n} = ${VD(sum(ab) / n, 2)}</span>`]; }
  else { const md = R.md, d = a.map(x => x - md), s2 = sum(d.map(x => x * x)); lines = [`<span class="bad">Median = ${V(md)}</span>`, `Distances from ${V(md)}: ${d.map(x => (x > 0 ? "+" : "") + V(x)).join(", ")}`, `Squares add to ${V(s2)}; ${V(s2)} ÷ ${n} = ${VD(s2 / n, 2)}`, `σ = ${ROOT(VD(s2 / n, 2))} ≈ ${VD(Math.sqrt(s2 / n), 2)}`]; }
  if(kind === "med" && Math.abs(R.md - R.m) < 1e-9) return sdMis(L);
  opts = [O[kind]].concat(Object.keys(O).filter(k => k !== kind).slice(0, 3).map(k => O[k]));
  return MC({ cat:"sd-mis", q:`${nm} worked out the standard deviation of ${listOf(a)}. What went wrong?`, pic:WORK(nm, lines), opts, two:true,
    why:() => `${O[kind]}. Done right: the squares add to ${V(R.sqTot)}, ÷ ${n} = ${V(R.avg)}, and σ = ${ROOT(V(R.avg))} = <b>${V(R.sd)}</b>.` });
}

/* =====================================================================
   QUARTILES AND BOX PLOTS (Tool 2: the cards, from a graph, range or
   IQR, shape)
   ===================================================================== */
const qbSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", ctx:"ctx", size:"few", pred:false, count:true, iqr:true, fence:false, centre:true, hide:true });
const qbC = q => q.kind === "grouped" ? QB.GCTXI[q.ctx] : QB.CTXI[q.ctx];
const qbU = q => qbC(q).u;
const qbT = q => qbC(q).t(q.data.length);
const tidyF = F => ["min", "q1", "med", "q3", "max"].every(k => isInt(F[k]));
const boxPic = (F, u, o) => PX.boxes([{ F }], Object.assign({ unit:u, fine:true, aria:"a box plot" }, o || {}));
const sortedHTML = a => `<span class="dList">${sortN(a).map(V).join(", ")}</span>`;
const halves = a => { const s = sortN(a), n = s.length, h = Math.floor(n / 2); return [s.slice(0, h), s.slice(n % 2 ? h + 1 : h)]; };
const medWhy = (a, R) => { const n = a.length, P = posOf(n); return isInt(P.med) ? `the ${ORD(P.med)} of ${n} values` : `halfway between the ${ORD(Math.floor(P.med))} and ${ORD(Math.ceil(P.med))} values`; };
function qbMed(L, src){
  const q = gen(QB, 1, L === "sweet" ? "odd" : "even", (q, R) => { const n = q.data.length, s = sortN(q.data), mid = n % 2 ? q.data[(n - 1) / 2] : (q.data[n / 2 - 1] + q.data[n / 2]) / 2;
    return Math.abs(mid - R.med) > .4 && (L !== "sweet" || n <= 11) && (src !== "dot" || R.max - R.min <= 40); });
  const R = QB.derive(q), u = qbU(q), n = q.data.length, s = sortN(q.data);
  const slips = [{ x:n % 2 ? q.data[(n - 1) / 2] : (q.data[n / 2 - 1] + q.data[n / 2]) / 2, msg:"That's the middle of the list as it was given. Put the values in order first." }];
  if(n % 2 === 0){ slips.push({ x:s[n / 2 - 1], msg:`With ${n} values (an even number) there are two middle values: the median is halfway between them.` }, { x:s[n / 2], msg:`With ${n} values there are two middle values: the median is halfway between them.` }); }
  if(!isInt(R.m * 10) || Math.abs(R.m - R.med) > .2) slips.push({ x:rd(R.m, 1), msg:"That's the mean. The median is the middle value when the values are in order." });
  return ONE({ cat:"qb-med", eng:"qb", mq:q, set:qbSet(1), stop:"ends", maskV:["med"], hideNums:[R.med],
    q:src === "dot" ? `The dot plot shows ${lc(qbT(q))}. What is the median?` : `${qbT(q)}. What is the median?`,
    pic:src === "dot" ? PX.dots([{ data:q.data }], { unit:u }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    pre:"Median = ", ans:R.med, unit:u, slips:slips.filter(x => Math.abs(x.x - R.med) > 1e-9),
    why:() => `In order: ${sortedHTML(q.data)}. The median is ${medWhy(q.data, R)}: <b>${V(R.med)}</b>${UNS(u)}.` });
}
function qbQuart(L){
  const odd = L === "sweet" || (L === "mild" && Math.random() < .4);
  const q = gen(QB, 1, odd ? "odd" : "even", (q, R) => q.data.length <= (L === "sweet" ? 11 : 14) && Math.abs(R.q3 - R.q1) >= 2);
  const R = QB.derive(q), u = qbU(q), [lo, hi] = halves(q.data), Fi = fiveIn(q.data);
  const altMsg = "That's what you get if the median is kept in both halves (some calculators do that). Here the median is left out: each half has the values below it, and the values above it.";
  const alt = odd && !sameF(R.F, Fi) ? [[{ x:Fi.q1, msg:altMsg }], [{ x:Fi.q3, msg:altMsg }]] : [[], []];
  return TWO({ cat:"qb-quart", eng:"qb", mq:q, set:qbSet(1), stop:"halves", maskV:["q1", "q3"], hideNums:[R.q1, R.q3],
    q:`${qbT(q)}. Find the lower quartile Q₁ and the upper quartile Q₃.`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`,
    labs:["Q₁ =", "Q₃ ="], ans:[R.q1, R.q3], unit:u, alt, swapOk:true,
    why:() => `In order: ${sortedHTML(q.data)}. The median is ${V(R.med)}${odd ? ", left out of both halves" : ""}. Lower half: ${listOf(lo)}, its middle is <b>Q₁ = ${V(R.q1)}</b>. Upper half: ${listOf(hi)}, its middle is <b>Q₃ = ${V(R.q3)}</b>.` });
}
function qbSpread(L, what, src){
  const kind = L === "sweet" ? "odd" : "mix";
  const q = gen(QB, 1, kind, (q, R) => q.data.length <= 13 && R.iqr >= 2);
  const R = QB.derive(q), u = qbU(q);
  if(what === "range") return ONE({ cat:"qb-spread", eng:"qb", mq:q, set:qbSet(1), stop:"ends", maskV:["range"], hideNums:[R.rg],
    q:`${qbT(q)}. What is the range?`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`, pre:"Range = ", ans:R.rg, unit:u,
    slips:[{ x:R.max, msg:"That's the maximum. The range is the whole spread: max − min." }, { x:R.iqr, msg:"That's the IQR (Q₃ − Q₁). The range is max − min." }, { x:Math.max(...q.data) - q.data[0], msg:"Use the smallest value, not the first one: put them in order." }].filter(s => Math.abs(s.x - R.rg) > 1e-9),
    why:() => `The smallest is ${V(R.min)} and the largest is ${V(R.max)}: range = ${V(R.max)} − ${V(R.min)} = <b>${V(R.rg)}</b>${UNS(u)}.` });
  return ONE({ cat:"qb-spread", eng:"qb", mq:q, set:qbSet(1), stop:"halves", maskV:["q1", "q3", "iqr"], hideNums:[R.iqr, R.q1, R.q3],
    q:`${qbT(q)}. What is the interquartile range (IQR)?`, pic:`<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`, pre:"IQR = ", ans:R.iqr, unit:u,
    slips:[{ x:R.rg, msg:"That's the range (max − min). The IQR is the width of the box: Q₃ − Q₁." }, { x:R.q3, msg:"That's Q₃. Now take Q₁ away from it." }, { x:R.q3 - R.med, msg:"That's Q₃ − median. The IQR goes from Q₁ to Q₃." }].filter(s => Math.abs(s.x - R.iqr) > 1e-9),
    alt:q.data.length % 2 ? (() => { const Fi = fiveIn(q.data), d = Fi.q3 - Fi.q1; return Math.abs(d - R.iqr) > 1e-9 ? [{ x:d, msg:"That's what you get if the median is kept in both halves. Here it is left out of both halves: find Q₁ and Q₃ again." }] : []; })() : [],
    why:() => `In order: ${sortedHTML(q.data)}. Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}, so IQR = ${V(R.q3)} − ${V(R.q1)} = <b>${V(R.iqr)}</b>${UNS(u)}.` });
}
function qbDraw(L, src){
  let q, R, u, pic = "", qq, mq = null, stop, set, maskV, hideNums;
  if(src === "five"){
    q = gen(QB, 1, "mix", (q, R) => tidyF(R.F) && R.q1 > R.min && R.max > R.q3 && R.q3 > R.med && R.med > R.q1); R = QB.derive(q); u = qbU(q);
    qq = `${qbT(q)}. The five-number summary is: min ${V(R.min)}, Q₁ ${V(R.q1)}, median ${V(R.med)}, Q₃ ${V(R.q3)}, max ${V(R.max)}${UNS(u)}. Draw the box plot: drag each handle to its value.`;
  } else if(src === "list"){
    q = gen(QB, 1, "mix", (q, R) => q.data.length <= 11 && R.q1 > R.min && R.max > R.q3); R = QB.derive(q); u = qbU(q);
    mq = q; stop = "halves"; set = qbSet(1); maskV = ["q1", "q3", "drop"]; hideNums = [R.q1, R.q3];
    qq = `${qbT(q)}. Draw the box plot: drag each handle to its value.`; pic = `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`;
  } else {
    q = gen(QB, 2, src === "stem" ? "stem" : "dot", (q, R) => q.data.length <= 17 && R.q1 > R.min && R.max > R.q3 && (src === "stem" || R.max - R.min <= 40)); R = QB.derive(q); u = qbU(q);
    mq = src === "stem" ? null : q; stop = "count"; set = qbSet(2); maskV = ["med", "q1", "q3"]; hideNums = [R.med, R.q1, R.q3];
    qq = `The ${src === "stem" ? "stem-and-leaf plot" : "dot plot"} shows ${lc(qbT(q))}. Draw the box plot: drag each handle to its value.`;
    pic = src === "stem" ? PX.stem(q.data, { unit:u }) : PX.dots([{ data:q.data }], { unit:u });
  }
  const Fi = fiveIn(q.data), odd = q.data.length % 2 === 1 && !sameF(R.F, Fi);
  return BOX({ cat:"qb-draw", eng:"qb", mq, stop, set, maskV, hideNums, q:qq, pic, F:R.F, unit:u, alt:odd && src !== "five" ? Fi : null,
    altMsg:"Your quartiles are what you get if the median is kept in both halves. Here the median is left out: each half has the values below it, and the values above it.",
    why:() => `The five numbers: min ${V(R.min)}, Q₁ ${V(R.q1)}, median ${V(R.med)}, Q₃ ${V(R.q3)}, max ${V(R.max)}. The box goes from Q₁ to Q₃ with a line at the median; the whiskers go out to the min and the max.` });
}
function qbReadQ(L){ return gen(QB, 2, "read", (q, R) => tidyF(R.F) && R.q1 > R.min && R.max > R.q3 && R.q3 - R.q1 >= 3 && R.max - R.min <= 60); }
function qbQuarter(L, form){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F;
  const FORMS = {
    box:[`About what percentage of the values are between ${V(F.q1)} and ${V(F.q3)}${UNS(u)}?`, 1, "Between Q₁ and Q₃ is the box: two quarters of the data, about 50%."],
    abmed:[`About what percentage of the values are greater than ${V(F.med)}${UNS(u)}?`, 1, `${V(F.med)} is the median: half the values are above it, about 50%.`],
    blq1:[`About what percentage of the values are less than ${V(F.q1)}${UNS(u)}?`, 0, `${V(F.q1)} is Q₁: one quarter of the values are below it, about 25%.`],
    abq1:[`About what percentage of the values are greater than ${V(F.q1)}${UNS(u)}?`, 2, `${V(F.q1)} is Q₁: three quarters of the values are above it, about 75%.`],
    abq3:[`About what percentage of the values are greater than ${V(F.q3)}${UNS(u)}?`, 0, `${V(F.q3)} is Q₃: one quarter of the values are above it, about 25%.`],
    blq3:[`About what percentage of the values are less than ${V(F.q3)}${UNS(u)}?`, 2, `${V(F.q3)} is Q₃: three quarters of the values are below it, about 75%.`],
    mid:[`About what percentage of the values are between ${V(F.min)} and ${V(F.med)}${UNS(u)}?`, 1, `From the min to the median is two quarters: about 50%. The left whisker may look short or long, but every section holds a quarter of the values.`]
  };
  const [qq, k, w] = FORMS[form];
  return MC({ cat:"qb-quarter", eng:"qb", mq:q, set:qbSet(2), stop:"five", q:`The box plot shows ${lc(qbT(q))}. ${qq}`, pic:boxPic(F, u),
    opts:["about 25%", "about 50%", "about 75%", "about 100%"], right:k, keep:true, row:true,
    why:() => `Each section of a box plot holds about a quarter of the values, however long or short it looks. ${w}` });
}
function qbQuarterBack(L){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F, k = pick(["q1", "q3", "med"]);
  const T = { q1:["75% of the values are greater than what value?", "Q₁"], q3:["75% of the values are less than what value?", "Q₃"], med:["Half of the values are greater than what value?", "the median"] }[k];
  return ONE({ cat:"qb-quarter", q:`The box plot shows ${lc(qbT(q))}. About ${T[0]}`, pic:boxPic(F, u), ans:F[k], unit:u,
    slips:[{ x:F[k === "q1" ? "q3" : "q1"], msg:k === "q1" ? "Three quarters are greater than Q₁, the left end of the box." : "Three quarters are less than Q₃, the right end of the box." }].filter(s => Math.abs(s.x - F[k]) > 1e-9),
    why:() => `${T[1] === "the median" ? "The median cuts the data in half" : `${T[1]} has three quarters of the values on one side`}: <b>${V(F[k])}</b>${UNS(u)}.` });
}
function qbRead(L, key){
  const q = qbReadQ(L), R = QB.derive(q), u = qbU(q), F = R.F;
  const NAME = { med:"median", q1:"lower quartile Q₁", q3:"upper quartile Q₃", max:"maximum", min:"minimum", iqr:"interquartile range (IQR)", range:"range" };
  const ans = key === "iqr" ? R.iqr : key === "range" ? R.rg : F[key];
  const slips = key === "iqr" ? [{ x:R.rg, msg:"That's the range. The IQR is the width of the box: Q₃ − Q₁." }, { x:F.q3, msg:"That's Q₃. Now take Q₁ away." }]
    : key === "range" ? [{ x:R.iqr, msg:"That's the IQR, the width of the box. The range is max − min, whisker end to whisker end." }]
    : key === "med" ? [{ x:(F.q1 + F.q3) / 2, msg:"The median is the line inside the box, which isn't always in the middle of the box." }] : [];
  return ONE({ cat:"qb-read", eng:"qb", mq:q, set:qbSet(2), stop:"five", maskV:key === "iqr" || key === "range" ? [key] : [key], hideNums:[ans],
    q:`The box plot shows ${lc(qbT(q))}. What is the ${NAME[key]}?`, pic:boxPic(F, u), ans, unit:u,
    slips:slips.filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => key === "iqr" ? `Q₃ = ${V(F.q3)} and Q₁ = ${V(F.q1)}: IQR = <b>${V(R.iqr)}</b>${UNS(u)}.` : key === "range" ? `max − min = ${V(F.max)} − ${V(F.min)} = <b>${V(R.rg)}</b>${UNS(u)}.`
      : `Drop a line from the ${{ med:"line inside the box", q1:"left end of the box", q3:"right end of the box", max:"end of the right whisker", min:"end of the left whisker" }[key]} to the scale: <b>${V(ans)}</b>${UNS(u)}.` });
}
function qbGraph(L, src, key){
  const q = gen(QB, 2, src, (q, R) => q.data.length <= (src === "stem" ? 19 : 17) && R.q3 - R.q1 >= 2 && (src !== "hist" || R.max - R.min <= 18) && (src !== "dot" || R.max - R.min <= 40));
  const R = QB.derive(q), u = qbU(q), n = q.data.length, P = R.P;
  const ans = key === "iqr" ? R.iqr : R[key];
  const pic = src === "stem" ? PX.stem(q.data, { unit:u }) : src === "hist" ? PX.cols(q.data, { unit:u }) : PX.dots([{ data:q.data }], { unit:u });
  const NAME = { med:"median", q1:"lower quartile Q₁", q3:"upper quartile Q₃", iqr:"interquartile range (IQR)" };
  const posT = p => isInt(p) ? `the ${ORD(p)} value` : `halfway between the ${ORD(Math.floor(p))} and ${ORD(Math.ceil(p))} values`;
  const Fi = fiveIn(q.data), alt = n % 2 && key !== "med" ? (() => { const v = key === "iqr" ? Fi.q3 - Fi.q1 : Fi[key]; return Math.abs(v - ans) > 1e-9 ? [{ x:v, msg:"That's what you get if the median is kept in both halves. Here it is left out of both halves." }] : []; })() : [];
  return ONE({ cat:"qb-graph", eng:"qb", mq:q, set:qbSet(2), stop:key === "med" ? "count" : "median", maskV:key === "med" ? ["med"] : ["q1", "q3"], hideNums:[ans],
    q:`The ${src === "stem" ? "stem-and-leaf plot" : src === "hist" ? "column graph" : "dot plot"} shows ${lc(qbT(q))}. What is the ${NAME[key]}?`, pic, ans, unit:u, alt,
    slips:(key === "iqr" ? [{ x:R.rg, msg:"That's the range. The IQR is Q₃ − Q₁." }] : []).filter(s => Math.abs(s.x - ans) > 1e-9),
    why:() => `There are ${n} values. The median is ${posT(P.med)}, ${V(R.med)}.${key === "med" ? "" : ` Each half has ${P.lowN}: Q₁ is ${posT(P.q1)}, ${V(R.q1)}, and Q₃ is ${posT(P.q3)}, ${V(R.q3)}.`} So the ${NAME[key]} is <b>${V(ans)}</b>${UNS(u)}.` });
}
function qbOut(L, kind, num){
  const q = gen(QB, 3, "high", (q, R) => R.far && R.far.up && R.Mid.iqr >= R.iqr * 1.3 && R.Mid.rg === R.rg);
  const R = QB.derive(q), u = qbU(q), Fv = R.far, R2 = R.Far;
  const pic = PX.boxes([{ F:R.F, data:q.data }], { unit:u, dotsUnder:true });
  if(kind === "mid") return MC({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"],
    q:`${qbT(q)}. The values in the middle are spread further out from the median, but the smallest and largest stay the same. What happens to the range and the IQR?`, pic,
    opts:["The IQR gets bigger; the range stays the same", "The range gets bigger; the IQR stays the same", "They both get bigger", "Neither changes"], two:true,
    why:() => `The range only uses the min and the max, which didn't move: it stays ${V(R.rg)}. The middle half is wider now: the IQR goes from ${V(R.iqr)} to ${V(R.Mid.iqr)}.` });
  if(num) return ONE({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"], hideNums:[R2.rg],
    q:`${qbT(q)}. The largest value, ${V(Fv.from)}, was written down wrongly: it should be ${V(Fv.v)}. What is the new range?`, pic,
    pre:"New range = ", ans:R2.rg, unit:u, slips:[{ x:R.rg, msg:"The largest value changed, so the range changes too." }, { x:R.iqr, msg:"That's the IQR, which doesn't change. The range is max − min." }].filter(x => Math.abs(x.x - R2.rg) > 1e-9),
    why:() => `The range uses the largest value: ${V(Fv.v)} − ${V(R2.min)} = <b>${V(R2.rg)}</b>${UNS(u)}. The IQR stays ${V(R.iqr)}: the middle half hasn't changed.` });
  return MC({ cat:"qb-out", eng:"qb", mq:q, set:qbSet(3), stop:"measures", maskV:["range", "iqr"],
    q:`${qbT(q)}. The largest value, ${V(Fv.from)}, changes to ${V(Fv.v)}. Which changes more, the range or the IQR?`, pic,
    opts:["The range", "The IQR", "They change by the same amount", "Neither changes"], two:true,
    why:() => `The range uses the largest value, so it jumps from ${V(R.rg)} to ${V(R2.rg)}. The IQR is the middle half, which didn't change: it stays ${V(R.iqr)}. One far value changes the range a lot but the IQR hardly at all.` });
}
function qbShape(L, src){
  const k = pick(["sym", "pos", "neg"]);
  const q = gen(QB, 4, k, (q, R) => k === "sym" ? Math.abs(R.m - R.med) <= .6 : k === "pos" ? R.m - R.med >= 1 : R.med - R.m >= 1);
  const R = QB.derive(q), u = qbU(q);
  const opts = ["Symmetric", "Positively skewed (a tail to the right)", "Negatively skewed (a tail to the left)"];
  return MC({ cat:"qb-shape", eng:"qb", mq:q, set:qbSet(4), stop:"views", maskV:["shape"], q:`The ${src === "box" ? "box plot" : "dot plot"} shows ${lc(qbT(q))}. Describe the shape.`,
    pic:src === "box" ? boxPic(R.F, u) : PX.dots([{ data:q.data }], { unit:u }), opts, right:{ sym:0, pos:1, neg:2 }[k], keep:true,
    why:() => k === "sym" ? `The two sides are close to mirror images: <b>symmetric</b>. The mean (${VD(R.m, 1)}) and the median (${V(R.med)}) are close together.`
      : `The values trail off to the ${k === "pos" ? "right" : "left"}: skew is named for its tail, so <b>${k === "pos" ? "positively" : "negatively"} skewed</b>.${src === "box" ? ` In the box plot the ${k === "pos" ? "right" : "left"} whisker and the ${k === "pos" ? "right" : "left"} part of the box are longer.` : ""} The tail pulls the mean (${VD(R.m, 1)}) towards it.` });
}
function qbGroup(L, key){
  const q = gen(QB, 2, "grouped"), R = QB.derive(q), u = qbU(q), cls = R.cls, k = key || "med";
  const right = { med:R.cmed, q1:R.cq1, q3:R.cq3 }[k];
  const lab = i => `${V(cls[i].a)} to under ${V(cls[i].b)}`;
  const idx = [right, right - 1, right + 1, right + 2, right - 2].filter(i => i >= 0 && i < cls.length).slice(0, 4).sort((a, b) => a - b);
  const NAME = { med:"the median", q1:"the lower quartile Q₁", q3:"the upper quartile Q₃" }[k];
  const P = R.P, p = P[k], cum = []; cls.reduce((s, c) => { cum.push(s + c.f); return s + c.f; }, 0);
  return MC({ cat:"qb-group", eng:"qb", mq:q, set:qbSet(2), stop:"count", q:`The grouped histogram shows ${lc(qbT(q))} (${u}). Which class contains ${NAME}?`,
    pic:PX.hist(cls, { unit:u }), opts:idx.map(lab), right:idx.indexOf(right), keep:true, two:true,
    why:() => `There are ${R.n} values, so ${NAME} is ${isInt(p) ? `the ${ORD(p)} value` : `between the ${ORD(Math.floor(p))} and ${ORD(Math.ceil(p))} values`}. Add up the columns: ${cum.map((c, i) => `${c}`).join(", ")}. It is in the <b>${lab(right)}</b> class.` });
}
function qbFence(L, kind){
  const q = gen(QB, 3, "high", (q, R) => isInt(R.q1 * 2) && isInt(R.q3 * 2)), R = QB.derive(q), u = qbU(q), I = R.iqr, hi = R.q3 + 1.5 * I;
  if(kind === "num") return ONE({ cat:"qb-fence", q:`A box plot of ${lc(qbT(q))} has Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}${UNS(u)}. By the 1.5 × IQR rule, a value above what number is an outlier?`,
    ans:hi, unit:u, slips:[{ x:R.q3 + I, msg:"Add 1.5 × IQR, not 1 × IQR." }, { x:1.5 * R.q3, msg:"Multiply the IQR by 1.5, not Q₃: Q₃ + 1.5 × (Q₃ − Q₁)." }, { x:R.q1 + 1.5 * I, msg:"The upper fence starts from Q₃ (the top of the box), not Q₁." }],
    why:() => `IQR = ${V(R.q3)} − ${V(R.q1)} = ${V(I)}. Upper fence: Q₃ + 1.5 × IQR = ${V(R.q3)} + ${V(1.5 * I)} = <b>${V(hi)}</b>${UNS(u)}. A value above it is an outlier by this rule.` });
  const v = Math.random() < .5 ? Math.ceil(hi + rnd(1, 4)) : Math.floor(hi - rnd(1, Math.max(1, Math.floor(I / 2))));
  const out = v > hi;
  return MC({ cat:"qb-fence", q:`A box plot of ${lc(qbT(q))} has Q₁ = ${V(R.q1)} and Q₃ = ${V(R.q3)}${UNS(u)}. By the 1.5 × IQR rule, is ${V(v)} an outlier?`,
    opts:[`${out ? "Yes" : "No"}: the upper fence is ${V(hi)}`, `${out ? "No" : "Yes"}: the upper fence is ${V(hi)}`, `${out ? "No" : "Yes"}: the upper fence is ${V(R.q3 + I)}`, `${out ? "No" : "Yes"}: it is more than Q₃`], two:true,
    why:() => `IQR = ${V(I)}, so the upper fence is ${V(R.q3)} + 1.5 × ${V(I)} = ${V(hi)}. ${V(v)} is ${out ? "above" : "below"} it: <b>${out ? "an outlier" : "not an outlier"}</b> by this rule.` });
}
function qbHide(L){
  if(Math.random() < .5) return MC({ cat:"qb-hide", q:"Two Year 9 classes' test marks have exactly the same box plot. Which of these must be true?",
    opts:["Their medians are the same", "The two classes have the same number of students", "Their means are the same", "Their dot plots would look the same"], two:true,
    why:() => `A box plot shows only five numbers, so the medians (and the other four) are the same. It doesn't show how many values there are, the mean, or how the values sit inside each section: very different data can have the same box plot.` });
  return MC({ cat:"qb-hide", q:"In a box plot the left whisker is much longer than the right whisker. Which of these must be true?",
    opts:["The lowest quarter of the values is more spread out than the highest quarter", "There are more values in the left whisker than in the right", "The data has an outlier", "The mean is greater than the median"], two:true,
    why:() => `Each whisker holds about a quarter of the values, so a longer whisker means the same number of values spread over more of the scale. It doesn't mean there are more values there, and it doesn't prove there is an outlier.` });
}
function qbMis(L){
  const q = gen(QB, 1, "odd", (q, R) => q.data.length >= 7 && q.data.length <= 11 && Math.abs(q.data[(q.data.length - 1) / 2] - R.med) > .4);
  const R = QB.derive(q), a = q.data, n = a.length, nm = pick(NAMES), u = qbU(q), kind = pick(["order", "range", "q3med", "pos"]);
  const O = { order:"Didn't put the values in order first", range:"Worked out the range, not the IQR", q3med:"Took the median away from Q₃, not Q₁", pos:"Used the wrong position for the median" };
  let lines;
  if(kind === "order") lines = [`Data: ${listOf(a)}`, `<span class="bad">Median = the middle one = ${V(a[(n - 1) / 2])}</span>`];
  else if(kind === "range") lines = [`In order: ${sortedHTML(a)}`, `Q₁ = ${V(R.q1)}, Q₃ = ${V(R.q3)}`, `<span class="bad">IQR = ${V(R.max)} − ${V(R.min)} = ${V(R.rg)}</span>`];
  else if(kind === "q3med") lines = [`In order: ${sortedHTML(a)}`, `Median = ${V(R.med)}, Q₃ = ${V(R.q3)}`, `<span class="bad">IQR = ${V(R.q3)} − ${V(R.med)} = ${V(R.q3 - R.med)}</span>`];
  else { const s = sortN(a), p = (n - 1) / 2; lines = [`In order: ${sortedHTML(a)}`, `<span class="bad">There are ${n} values, so the median is the ${ORD(p)}: ${V(s[p - 1])}</span>`]; }
  const right = { order:`Median = ${V(R.med)}`, range:`IQR = ${V(R.iqr)}`, q3med:`IQR = ${V(R.iqr)}`, pos:`the ${ORD((n + 1) / 2)} value, ${V(R.med)}` }[kind];
  const opts = [O[kind]].concat(shuffle(Object.keys(O).filter(k => k !== kind)).slice(0, 3).map(k => O[k]));
  return MC({ cat:"qb-mis", q:`${nm} worked with this data${UNS(u)}. What went wrong?`, pic:WORK(nm, lines), opts, two:true,
    why:() => `${O[kind]}. Done right: <b>${right}</b>.` });
}

/* =====================================================================
   COMPARING DATASETS (Tool 3: parallel box plots, mean or median, what
   can we say?)
   ===================================================================== */
const cmSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", size:"few", pred:false, shape:true, overlap:true, sent:false, decide:false, msd:false, real:true });
const cmBoxes = (R, o) => PX.boxes(R.G.map((D, i) => ({ name:R.names[i], F:D.F, data:D.a })), Object.assign({ unit:R.u, fine:true, aria:"box plots on one scale" }, o || {}));
const cmDots = R => PX.dots(R.G.map((D, i) => ({ name:R.names[i], data:D.a })), { unit:R.u, aria:"dot plots on one scale" });
const cmIntro = (q, R) => q.groups.some(g => g.length !== q.groups[0].length)
  ? cap(R.c.d) + ` (${R.G.map((D, i) => `${D.n} for ${R.names[i]}`).join(", ")}).`
  : cap(R.c.t(q.groups[0].length, R.g).replace(/\.$/, "")) + ".";
const goodW = c => c.dir === "low" ? c.loA : c.hiA;
const higherW = c => c.hiA;
/* whole-number five numbers, so they can be read off the scale */
const tidyG = R => R.G.every(D => tidyF(D.F));
const POSS = n => n.endsWith("s") ? n + "'" : n + "'s";
function cmTyp(L){
  const q = gen(CM, 1, pick(["centre", "tradeoff"]), (q, R) => R.typ >= 0 && tidyG(R) && R.c.dir, { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, t = R.typ;
  return MC({ cat:"cm-typ", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "iqr0", "iqr1"],
    q:`${cmIntro(q, R)} ${c.ask}`, pic:cmBoxes(R), opts:[N[t], N[1 - t], "They are about the same"], row:true,
    why:() => `Compare the medians (the lines in the boxes): ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}${UNS(R.u)}. Typically, ${POSS(N[t])} ${c.nn} are ${goodW(c)}: <b>${N[t]}</b>.` });
}
function cmCons(L){
  const q = gen(CM, 1, pick(["spread", "tradeoff"]), (q, R) => R.cons >= 0 && R.g === 2 && tidyG(R), { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, k = R.cons;
  return MC({ cat:"cm-cons", eng:"cmp", mq:q, set:cmSet(1), stop:"centre", maskV:["iqr0", "iqr1"],
    q:`${cmIntro(q, R)} Which is more consistent?`, pic:cmBoxes(R), opts:[N[k], N[1 - k], "They are equally consistent"], row:true,
    why:() => `Compare the boxes: the IQR is the width of the middle half. ${N[0]}: ${V(R.G[0].iqr)}, ${N[1]}: ${V(R.G[1].iqr)}${UNS(R.u)}. The narrower box is more consistent: <b>${N[k]}</b>.` });
}
function cmRead(L, what){
  const q = gen(CM, 1, what === "iqr" ? pick(["centre", "tradeoff", "spread"]) : pick(["centre", "tradeoff"]), (q, R) => R.g === 2 && tidyG(R) && (what === "iqr" ? R.G[0].iqr !== R.G[1].iqr : Math.abs(R.G[0].md - R.G[1].md) >= 2), { size:"few" });
  const R = CM.derive(q), N = R.names, u = R.u, [A, B] = R.G;
  if(what === "iqr"){ const i = rnd(0, 1), D = R.G[i];
    return ONE({ cat:"cm-read", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["iqr" + i], hideNums:[D.iqr], q:`${cmIntro(q, R)} What is the interquartile range for ${N[i]}?`, pic:cmBoxes(R),
      pre:"IQR = ", ans:D.iqr, unit:u, slips:[{ x:D.rg, msg:"That's the range. The IQR is the width of the box: Q₃ − Q₁." }, { x:R.G[1 - i].iqr, msg:`That's ${POSS(N[1 - i])} IQR. Read ${POSS(N[i])} box.` }].filter(s => Math.abs(s.x - D.iqr) > 1e-9),
      why:() => `${POSS(N[i])} box goes from Q₁ = ${V(D.q1)} to Q₃ = ${V(D.q3)}: IQR = <b>${V(D.iqr)}</b>${UNS(u)}.` }); }
  const d = Math.abs(A.md - B.md);
  return ONE({ cat:"cm-read", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1"], hideNums:[d], q:`${cmIntro(q, R)} How much higher is ${A.md > B.md ? POSS(N[0]) : POSS(N[1])} median than ${A.md > B.md ? POSS(N[1]) : POSS(N[0])}?`, pic:cmBoxes(R),
    ans:d, unit:u, slips:[{ x:Math.abs(A.m - B.m), msg:"Use the medians, the lines inside the boxes." }, { x:Math.abs(A.max - B.max), msg:"That compares the maximums. Use the medians, the lines inside the boxes." }].filter(s => Math.abs(s.x - d) > .05),
    why:() => `The medians are ${V(A.md)} (${N[0]}) and ${V(B.md)} (${N[1]}): ${V(Math.max(A.md, B.md))} − ${V(Math.min(A.md, B.md))} = <b>${V(d)}</b>${UNS(u)}.` });
}
/* where one group's median sits in the other group's box plot: which quarter */
function cmOvl(L){
  const q = gen(CM, 1, pick(["centre", "tradeoff"]), (q, R) => { if(R.g !== 2 || R.typ < 0 || !R.c.dir || !tidyG(R)) return false; const o = R.ovl; if(!o) return false;
    const D = R.G[o.i], v = o.v; return ["min", "q1", "med", "q3", "max"].every(k => Math.abs(D[k] - v) >= .5); }, { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, O = R.ovl, D = R.G[O.i], v = O.v, word = O.low ? c.loA : c.hiA;
  const kk = O.sec;
  return MC({ cat:"cm-ovl", eng:"cmp", mq:q, set:cmSet(1), stop:"spread",
    q:`${cmIntro(q, R)} ${POSS(N[O.j])} median is ${V(v)}${UNS(R.u)}. About what percentage of ${POSS(N[O.i])} ${c.nn} were ${word} than ${V(v)}?`, pic:cmBoxes(R),
    opts:PCT, right:kk, keep:true, two:true,
    why:() => `${V(v)} is ${placeWords(D, v)} in ${POSS(N[O.i])} box plot. Each section holds a quarter of the values, so <b>${PCT[kk]}</b> of ${POSS(N[O.i])} ${c.nn} were ${word}. (The dots: ${O.cnt} of ${O.n}.)` });
}
function placeWords(D, v){ return v > D.q3 ? `above Q₃ (${V(D.q3)})` : v > D.med ? `between the median (${V(D.med)}) and Q₃ (${V(D.q3)})` : v > D.q1 ? `between Q₁ (${V(D.q1)}) and the median (${V(D.med)})` : `below Q₁ (${V(D.q1)})`; }
function cmSent(L){
  const q = gen(CM, 1, "tradeoff", (q, R) => R.c.dir && R.typ >= 0 && R.cons >= 0 && R.typ !== R.cons && R.g === 2 && tidyG(R), { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, t = R.typ, k = R.cons;
  const S = (a, b) => `Typically, ${POSS(N[a])} ${c.nn} were ${goodW(c)}, but ${N[b]} was more consistent.`;
  return MC({ cat:"cm-sent", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "iqr0", "iqr1"],
    q:`${cmIntro(q, R)} Which sentence compares them correctly?`, pic:cmBoxes(R), opts:[S(t, k), S(k, t), `Typically, ${POSS(N[t])} ${c.nn} were ${goodW(c)}, and ${N[t]} was more consistent too.`, `${N[k]} was better, because its box is smaller.`],
    why:() => `The medians: ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}, so typically ${POSS(N[t])} ${c.nn} were ${goodW(c)}. The boxes (IQRs): ${N[0]} ${V(R.G[0].iqr)}, ${N[1]} ${V(R.G[1].iqr)}, so ${N[k]} was more consistent. <b>${S(t, k)}</b>` });
}
function cmMeas(L){
  const kind = Math.random() < .6 ? "disagree" : "agree";
  const q = gen(CM, 2, kind, null, { size:"few" }), R = CM.derive(q), c = R.c, N = R.names;
  const right = R.disagree ? `The medians and IQRs: ${N[R.tail]} has a tail` : "The means and standard deviations: both are roughly symmetric";
  const opts = R.disagree ? [right, "The means and standard deviations: they use every value", "The ranges: they show the whole spread", "The maximums"]
    : [right, `The medians and IQRs: ${N[0]} has a tail`, "The ranges: they show the whole spread", "The maximums"];
  return MC({ cat:"cm-meas", eng:"cmp", mq:q, set:cmSet(2), stop:"plots", maskV:["mean0", "mean1", "med0", "med1"],
    q:`${cmIntro(q, R)} Which statistics should be used to compare them?`, pic:cmDots(R), opts, two:true,
    why:() => R.disagree ? `${N[R.tail]} has a few values far out in a tail: they pull its mean (and σ) a long way, but its median stays with the middle values. For skewed data compare the <b>medians and IQRs</b>.`
      : `Both dot plots are roughly symmetric with no far values, so the mean and the median are close together. The <b>means and standard deviations</b> use every value.` });
}
function cmTail(L){
  const q = gen(CM, 2, "disagree", (q, R) => R.tail >= 0, { size:"few" }), R = CM.derive(q), N = R.names, D = R.G[R.tail];
  return MC({ cat:"cm-tail", eng:"cmp", mq:q, set:cmSet(2), stop:"plots", maskV:["mean0", "mean1", "med0", "med1"],
    q:`${cmIntro(q, R)} For ${N[R.tail]}, which is larger: the mean or the median?`, pic:cmDots(R), opts:["The mean", "The median", "They are equal"], keep:true, row:true,
    why:() => `${N[R.tail]} has a tail of ${R.u ? "larger" : "large"} values on the right. They pull the mean towards the tail (mean ≈ ${VD(D.m, 1)}), while the median stays with the middle values (${V(D.md)}): <b>the mean</b> is larger.` });
}
function cmThree(L){
  const what = pick(["med", "iqr"]);
  const q = gen(CM, 1, "three", (q, R) => tidyG(R) && (what === "med" || R.cons >= 0), { size:"few" }), R = CM.derive(q), c = R.c, N = R.names;
  const vals = R.G.map(D => what === "med" ? D.md : D.iqr), top = vals.indexOf(Math.max(...vals));
  const sorted = vals.slice().sort((a, b) => b - a);
  if(sorted[0] - sorted[1] < 1) return cmThree(L);
  return MC({ cat:"cm-three", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "med2", "iqr0", "iqr1", "iqr2"],
    q:`${cmIntro(q, R)} Which has the ${what === "med" ? "highest median" : "largest interquartile range (the least consistent)"}?`, pic:cmBoxes(R), opts:N.slice(), right:top, keep:true, row:true,
    why:() => what === "med" ? `The medians: ${N.map((n, i) => `${n} ${V(R.G[i].md)}`).join(", ")}. <b>${N[top]}</b>.` : `The IQRs (the widths of the boxes): ${N.map((n, i) => `${n} ${V(R.G[i].iqr)}`).join(", ")}. <b>${N[top]}</b> has the widest box.` });
}
/* True / False / Can't tell from the box plots (Tool 3's own statements) */
function cmTfc(L, want){
  const q = gen(CM, 3, pick(["clear", "overlap"]), (q, R) => tidyG(R) && R.st.some(s => !want || s.a === want), { size:"few" });
  const R = CM.derive(q), s = pick(R.st.filter(x => !want || x.a === want));
  return TFC({ cat:"cm-tfc", eng:"cmp", mq:q, set:cmSet(3), stop:"plots", a:s.a,
    q:`${cmIntro(q, R)} Using only the box plots: is this statement true, false, or can't you tell?<div class="stmt">${s.s}</div>`, pic:cmBoxes(R),
    why:() => `<b>${{ T:"True", F:"False", C:"Can't tell" }[s.a]}.</b> ${s.why}${s.dots ? ` The dots: ${s.dots}` : ""}` });
}
function cmReal(L){
  const kind = Math.random() < .5 ? "clear" : "overlap";
  const q = gen(CM, 3, kind, (q, R) => tidyG(R), { size:"few" }), R = CM.derive(q), c = R.c, N = R.names, [A, B] = R.G, hi = A.md > B.md ? 0 : 1, lo = 1 - hi;
  const clear = R.real.clear;
  const opts = clear ? [`Yes: ${POSS(N[hi])} median is outside ${POSS(N[lo])} box`, `Not sure: the boxes overlap`, `Yes: ${POSS(N[hi])} maximum is higher`, `No: they have the same number of values`]
    : [`Not sure: each median is inside the other's box`, `Yes: ${POSS(N[hi])} median is higher`, `Yes: ${POSS(N[hi])} maximum is higher`, `No: the medians are different`];
  return MC({ cat:"cm-real", eng:"cmp", mq:q, set:cmSet(3), stop:"plots",
    q:`${cmIntro(q, R)} Is there good evidence that ${POSS(N[hi])} ${c.nn} really tend to be ${higherW(c)} than ${POSS(N[lo])}?`, pic:cmBoxes(R), opts, two:true,
    why:() => clear ? `${POSS(N[hi])} median (${V(R.G[hi].md)}) is outside ${POSS(N[lo])} box (${V(R.G[lo].q1)} to ${V(R.G[lo].q3)}). With samples this size that is good evidence of a real difference: <b>yes</b>.`
      : `Each median is inside the other's box: ${N[0]} ${V(A.md)} (box of ${N[1]}: ${V(B.q1)} to ${V(B.q3)}), ${N[1]} ${V(B.md)} (box of ${N[0]}: ${V(A.q1)} to ${V(A.q3)}). Another sample could easily put them the other way round: <b>not sure</b>.` });
}
function cmDec(L){
  const q = gen(CM, 1, "tradeoff", (q, R) => { if(!R.dec || R.dec.w !== -2 || !tidyG(R)) return false; const w = R.G.map(D => R.c.dir === "low" ? D.max : D.min); return Math.abs(w[0] - w[1]) >= 2; }, { size:"few" }), R = CM.derive(q), c = R.c, N = R.names, Dc = R.dec;
  const safeQ = Math.random() < .55;
  const worst = R.G.map(D => c.dir === "low" ? D.max : D.min);
  if(safeQ){
    const lim = c.dir === "low" ? worst[Dc.safe] + (worst[1 - Dc.safe] - worst[Dc.safe] > 2 ? 1 : 0) : worst[Dc.safe] - (worst[Dc.safe] - worst[1 - Dc.safe] > 2 ? 1 : 0);
    const need = c.dir === "low" ? `no more than ${V(lim)}${UNS(R.u)}` : `at least ${V(lim)}${UNS(R.u)}`;
    return MC({ cat:"cm-dec", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", q:`${cmIntro(q, R)} Someone needs every ${c.m} to be ${need}. Which should they choose?`, pic:cmBoxes(R),
      opts:[N[Dc.safe], N[1 - Dc.safe], "Either: their medians are close"], row:true,
      why:() => `Look at the whiskers' ends, the worst values: ${N[Dc.safe]} ${c.dir === "low" ? "never more than" : "never less than"} ${V(worst[Dc.safe])}, ${N[1 - Dc.safe]} ${c.dir === "low" ? "up to" : "as low as"} ${V(worst[1 - Dc.safe])}${UNS(R.u)}. For that need: <b>${N[Dc.safe]}</b>, even though ${N[Dc.t]} is better typically.` });
  }
  return MC({ cat:"cm-dec", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", q:`${cmIntro(q, R)} Which one would most likely give ${c.goal} on a typical occasion?`, pic:cmBoxes(R),
    opts:[N[Dc.t], N[1 - Dc.t], "Neither: you can't tell from box plots"], row:true,
    why:() => `On a typical occasion, compare the medians: ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}${UNS(R.u)}. <b>${N[Dc.t]}</b>. (${N[Dc.k]} is more consistent, which matters to someone who can't afford a bad one.)` });
}

/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium reads graphs and works in words,
   with the model on request; Spicy has no model, and works backwards,
   judges what a display can and can't say, and spots mistakes. Within a
   paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sd:{
    sweet:[() => sdMean("sweet"), () => sdMean("sweet"), () => sdMore("sweet", "spread"), () => sdMore("sweet", "cons"), () => sdZero(),
      () => sdChange("sweet", "add"), () => sdChange("sweet", "dbl"), () => sdCalc("sweet", "dot"), () => sdCalc("sweet", "list"), () => sdCmp("sweet", "cons")],
    mild:[() => sdMean("mild"), () => sdCalc("mild", "exact"), () => sdCalc("mild", "any"), () => sdMore("mild", "sd"), () => sdChange("mild", pick(["far", "sub"])),
      () => sdCmp("mild", "cons"), () => sdCmp("mild", "sent"), () => sdInside("mild"), () => sdMis("mild"), () => sdChange("mild", "num")],
    medium:[() => sdCalc("medium", "dot"), () => sdCalc("medium", "freq"), () => sdCalcMode("medium"), () => sdInside("medium"), () => sdInside("medium"),
      () => sdCmp("medium", "sent"), () => sdChange("medium", pick(["num", "mid"])), () => sdMis("medium"), () => sdMis("medium"), () => sdBack("medium", "one")],
    spicy:[() => sdCalc("spicy", "freq"), () => sdBack("spicy", "one"), () => sdBack("spicy", "add"), () => sdMost(), () => sdMost(),
      () => sdChange("spicy", "two"), () => sdInside("spicy"), () => sdMis("spicy"), () => sdCmp("spicy", "sent"), () => sdCalcMode("spicy")]
  },
  qb:{
    sweet:[() => qbMed("sweet", "list"), () => qbMed("sweet", "dot"), () => qbSpread("sweet", "range"), () => qbQuart("sweet"), () => qbQuarter("sweet", pick(["box", "abmed"])),
      () => qbQuarter("sweet", pick(["blq1", "abq3"])), () => qbRead("sweet", "med"), () => qbRead("sweet", pick(["q1", "q3", "max"])), () => qbDraw("sweet", "five"), () => qbDraw("sweet", "five")],
    mild:[() => qbMed("mild", "list"), () => qbQuart("mild"), () => qbSpread("mild", "iqr"), () => qbDraw("mild", "list"), () => qbQuarter("mild", pick(["abq1", "blq3", "mid"])),
      () => qbRead("mild", "iqr"), () => qbOut("mild", "far"), () => qbShape("mild", "dot"), () => qbGraph("mild", "dot", "med"), () => qbQuart("mild")],
    medium:[() => qbGraph("medium", "stem", pick(["q1", "q3"])), () => qbGraph("medium", "hist", "med"), () => qbGraph("medium", "dot", "iqr"), () => qbDraw("medium", "dot"), () => qbQuarter("medium", pick(["mid", "abq1", "blq3"])),
      () => qbOut("medium", "mid"), () => qbShape("medium", "box"), () => qbMis("medium"), () => qbGroup("medium", "med"), () => qbRead("medium", "range")],
    spicy:[() => qbGraph("spicy", "stem", "iqr"), () => qbDraw("spicy", "stem"), () => qbGroup("spicy", pick(["q1", "q3"])), () => qbGroup("spicy", "med"), () => qbFence("spicy", "num"),
      () => qbFence("spicy", "mc"), () => qbHide("spicy"), () => qbMis("spicy"), () => qbMis("spicy"), () => qbQuarterBack("spicy")]
  },
  cmp:{
    sweet:[() => cmTyp("sweet"), () => cmTyp("sweet"), () => cmCons("sweet"), () => cmCons("sweet"), () => cmRead("sweet", "diff"),
      () => cmRead("sweet", "iqr"), () => cmOvl("sweet"), () => cmSent("sweet"), () => cmTfc("sweet", "T"), () => cmTfc("sweet", "F")],
    mild:[() => cmTyp("mild"), () => cmCons("mild"), () => cmOvl("mild"), () => cmOvl("mild"), () => cmSent("mild"),
      () => cmTfc("mild"), () => cmTfc("mild", "C"), () => cmTail("mild"), () => cmThree("mild"), () => cmRead("mild", "diff")],
    medium:[() => cmOvl("medium"), () => cmSent("medium"), () => cmTfc("medium"), () => cmTfc("medium", "C"), () => cmMeas("medium"),
      () => cmMeas("medium"), () => cmTail("medium"), () => cmThree("medium"), () => cmReal("medium"), () => cmRead("medium", "iqr")],
    spicy:[() => cmTfc("spicy"), () => cmTfc("spicy", "C"), () => cmTfc("spicy"), () => cmReal("spicy"), () => cmReal("spicy"),
      () => cmDec("spicy"), () => cmDec("spicy"), () => cmMeas("spicy"), () => cmOvl("spicy"), () => cmSent("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    let i = left.findIndex(x => x.cat !== prev);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same data never twice on a paper */
const sigOf = it => it.pic ? it.pic.replace(/<[^>]+>/g, "").slice(0, 200) : it.q;
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["sd", "qb", "cmp"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), items = [];
  /* a maker that can't find data this time (rare) is tried again, then swapped for another of the same paper's */
  const tryMake = f => { for(let t = 0; t < 8; t++){ try{ const it = f(); if(it && !seen.has(sigOf(it))) return it; } catch(e){} } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]);
    seen.add(sigOf(it)); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: the right tool's engine, its steps, its board
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const VIEW = { sd:{ 1:"The balance", 2:"The σ band", 3:"Two dot plots", 4:"The squares" }, qb:{ 1:"The cards", 2:"The graph", 3:"Range or IQR", 4:"The shape" }, cmp:{ 1:"Box plots on one scale", 2:"Mean or median", 3:"Box plots only" } };
const viewName = it => !it.mq ? "The model" : it.eng === "qb" && it.mq.tab === 2 && it.mq.kind === "read" ? "The box plot" : VIEW[it.eng][it.mq.tab];
/* steps that need the tool's buttons (a vote, "Try it", judging statements) aren't part of the model */
const DROP = new Set(["play", "judge", "check", "guess", "say", "sent"]);
function dropSteps(){
  const st = E.ST, keep = st.filter(s => !DROP.has(s.id));
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  Object.assign(E.S.set, it.set || {});
  E.S.q = it.mq; E.S.R = E.derive(it.mq); E.S.est = null; E.S.tw = null;
  E.buildSteps(); dropSteps(); if(E.reset) E.reset();
  hintKey = "";
  MS.step = clamp(it.mStep || 1, 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  E.layoutBoard(); E.renderBoard();
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const stepHTML = (i, lim) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${s.tip || ""}${i >= lim && lim < lastStepM() && !MS.tw ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
}
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStepM(), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none) return;
  const g = gated(it);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  MS.step = 1; MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING — an answer is right when it equals the answer at the decimal
   places asked (dp null = exactly). A nudge (right, but not rounded as
   asked, or right by another method) and an unreadable answer are free;
   a slip that matches a known mistake says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp;
  if(f.int && !Number.isInteger(x)) return { invalid:"Type a whole number." };
  if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  }
  const al = (f.alt || []).find(o => eqv(x, o.x) || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(al) return { nudge:al.msg };
  const sl = (f.slips || []).find(o => eqv(x, o.x) || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && eqv(-x, f.ans)) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a box plot: every handle has to be placed; each is marked on its own */
function markBox(f, s){
  if(!s.moved || s.moved.filter(Boolean).length < 5) return { invalid:"Drag every handle to its value first (a handle you haven't moved is hollow)." };
  const v = s.vals, F = f.ans;
  const marks = BXK.map((k, i) => eqv(v[i], F[k]));
  if(marks.every(Boolean)) return { ok:true, marks };
  if(f.alt && BXK.every((k, i) => eqv(v[i], f.alt[k]))) return { nudge:f.altMsg };
  const wrong = BXK.filter((k, i) => !marks[i]).map(k => BXL[k]);
  const swapped = eqv(v[1], F.min) && eqv(v[0], F.q1) || eqv(v[3], F.max) && eqv(v[4], F.q3);
  return { ok:false, marks, why:swapped ? "The box goes from Q₁ to Q₃; the whiskers go out to the min and the max." : `Check ${wrong.length === 1 ? "the " + wrong[0] : wrong.slice(0, -1).join(", ") + " and " + wrong[wrong.length - 1]}.` };
}
function markField(f, s){ return markNum(f, s.vals[f.base]); }
function markStep(it, s){
  if(s.t === "box"){
    const r = markBox(s.fields[0], s);
    if(r.invalid) return { invalid:r.invalid };
    if(r.nudge) return { nudge:r.nudge };
    return { ok:r.ok, marks:r.marks, fix:r.ok ? null : (r.why ? `${r.why} ` : "") + s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x))
        return { nudge:s.swapOk ? "Right numbers, the wrong way round: Q₁ is the lower quartile (the smaller one), Q₃ the upper." : "Right numbers, the wrong way round." };
    }
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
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
const mathText = s => s;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).replace(/^The /, "").replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the ${what} if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${mathText(s.why())}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${mathText(s.why())}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${mathText(s.fixText || s.why())}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "box"){
    let h = `<div class="bpHost" id="bpHost"></div>`;
    if(!(s.last || s.skipped)) h += `<div class="typeHint">Drag each handle to its value, or click a handle and use the arrow keys (Shift moves further).</div>`;
    return h;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const dp = s.fields[0].dp;
  if(s.fields.some(f => f.int)) h += `<div class="typeHint">Type a whole number.</div>`;
  else if(dp != null && dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(dp)}.</div>`;
  else if(s.fields.length === 2) h += `<div class="typeHint">Type a number in each box.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return h;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  if(s.t === "box") boxInput($("bpHost"), s, s.fields[0], s.last || s.skipped);
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = 1; MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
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
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq || Q.levelKey === "spicy") return;
  const keep = MS.step;
  loadModel(it, true);
  if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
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


/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 260, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }

/* =====================================================================
   THE CALCULATOR — a switch in the top bar; √ and x²; a Statistics mode
   (type the data: n, Σx, the mean, σx and sx, each can be put in the
   answer box); "Put in answer" copies the result into the box
   ===================================================================== */
const CALC_KEY = "mmt.dataAQuiz.calc";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUPN = n => String(n).replace("-", "⁻").replace(/\d/g, d => SUPS[+d]);
const Calc = (() => {
  let expr = "", ans = 0, shown = null, open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const KEYS = [
    ["C", "clear", "fn"], ["(", "(", "op"], [")", ")", "op"], ["⌫", "back", "fn"],
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "op"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "op"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "op"],
    ["0", "0"], [".", "."], ["Ans", "Ans", "fn"], ["+", "+", "op"],
    ["√", "√", "op"], ["x²", "²", "op"], ["xʸ", "^", "op"], ["=", "eq", "eq"]
  ];
  function evaluate(src){
    const toks = []; let i = 0;
    const s = src.replace(/\s+/g, "");
    while(i < s.length){
      const c = s[i];
      if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if((t.match(/\./g) || []).length > 1) throw 0; toks.push({ n:parseFloat(t === "." ? "x" : t) }); i = j; continue; }
      if(s.startsWith("Ans", i)){ toks.push({ n:ans }); i += 3; continue; }
      if("+−-×*÷/()^√²".includes(c)){ toks.push({ o:c === "-" ? "−" : c === "*" ? "×" : c === "/" ? "÷" : c }); i++; continue; }
      throw 0;
    }
    let k = 0;
    const peek = () => toks[k], take = () => toks[k++];
    const startsFactor = t => t && (t.n != null || t.o === "(" || t.o === "√");
    function expr_(){ let v = term(); while(peek() && (peek().o === "+" || peek().o === "−")){ const o = take().o; const r = term(); v = o === "+" ? v + r : v - r; } return v; }
    function term(){ let v = unary(); for(;;){ const t = peek(); if(t && (t.o === "×" || t.o === "÷")){ take(); const r = unary(); v = t.o === "×" ? v * r : v / r; } else if(startsFactor(t)){ v *= unary(); } else break; } return v; }
    function unary(){ if(peek() && peek().o === "−"){ take(); return -unary(); } if(peek() && peek().o === "+"){ take(); return unary(); } if(peek() && peek().o === "√"){ take(); const r = unary(); if(r < 0) throw 0; return Math.sqrt(r); } let v = prim(); while(peek() && peek().o === "²"){ take(); v = v * v; } if(peek() && peek().o === "^"){ take(); v = Math.pow(v, unary()); } return v; }
    function prim(){ const t = take(); if(!t) throw 0; if(t.n != null){ if(isNaN(t.n)) throw 0; return t.n; } if(t.o === "("){ const v = expr_(); if(peek() && peek().o === ")") take(); return v; } throw 0; }
    const v = expr_(); if(k !== toks.length) throw 0; if(!isFinite(v)) throw 0;
    return v;
  }
  /* a result: an ordinary number, or front × 10ⁿ when it is very big or very small */
  function show(v){
    if(v !== 0 && (Math.abs(v) >= 1e10 || Math.abs(v) < 1e-4)){ const p = Math.floor(Math.log10(Math.abs(v))); let f = +(v / Math.pow(10, p)).toPrecision(9); return `${f} × 10${SUPN(p)}`; }
    return String(+v.toPrecision(11));
  }
  function paint(){
    if(!allowed) return;
    $("calcExpr").textContent = expr || "0";
    let r = "";
    if(shown != null) r = "= " + show(shown);
    else if(expr){ try{ r = "= " + show(evaluate(expr)); $("calcRes").classList.add("live"); } catch(e){ r = ""; } }
    if(shown != null) $("calcRes").classList.remove("live");
    $("calcRes").textContent = r;
    const put = $("calcKeys").querySelector('[data-k="put"]');
    if(put) put.disabled = value() == null || !lastInput || lastInput.readOnly;
  }
  function press(k){
    if(k === "clear"){ expr = ""; shown = null; }
    else if(k === "back"){ if(shown != null){ shown = null; } else expr = expr.endsWith("Ans") ? expr.slice(0, -3) : expr.slice(0, -1); }
    else if(k === "eq"){ try{ const v = evaluate(expr); ans = v; shown = v; } catch(e){ $("calcRes").textContent = "Check the brackets and signs"; return; } }
    else if(k === "put"){ putInAnswer(); return; }
    else {
      if(shown != null){ expr = /^[+−×÷^²]/.test(k) ? "Ans" : ""; shown = null; }
      if(expr.length < 60) expr += k;
    }
    paint();
  }
  function value(){ if(shown != null) return shown; try{ return expr ? evaluate(expr) : null; } catch(e){ return null; } }
  function putInAnswer(val){
    const v = val != null ? val : value(); if(v == null || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const it = cur(); if(!it) return; const s = it.steps[0];
    lastInput.value = String(+v.toPrecision(11)); s.vals[+lastInput.dataset.v] = lastInput.value; lastInput.classList.remove("right", "wrong");
    lastInput.focus({ preventScroll:true });
    const cell = lastInput.closest(".cell") || lastInput;
    cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcKeys").innerHTML = KEYS.map(([lab, k, cls]) => `<button type="button" class="ck ${cls || "num"}" data-k="${k}" aria-label="${{ "⌫":"delete", "√":"square root", "x²":"squared", "xʸ":"to the power" }[lab] || lab}">${lab}</button>`).join("")
      + `<button type="button" class="ck put" data-k="put" title="Copy the result into the answer box">Put in answer &#8629;</button>`;
    $("calcKeys").addEventListener("mousedown", e => { if(e.target.closest(".ck")) e.preventDefault(); });
    $("calcKeys").addEventListener("click", e => { const b = e.target.closest(".ck"); if(b) press(b.dataset.k); });
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("cmCalc").addEventListener("click", () => mode("calc"));
    $("cmStat").addEventListener("click", () => mode("stat"));
    $("csData").addEventListener("input", statPaint);
    $("csRows").addEventListener("mousedown", e => { if(e.target.closest("[data-put]")) e.preventDefault(); });
    $("csRows").addEventListener("click", e => { const b = e.target.closest("[data-put]"); if(!b) return; const v = statVals()[b.dataset.put]; if(v != null){ Q.statUsed = true; putInAnswer(v); } });
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      const ae = document.activeElement, inCalc = open && (!ae || ae === document.body || ae === $("calcBtn") || $("calc").contains(ae));
      if(e.target && e.target.tagName === "INPUT") return;
      if(!open){ if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !$("levelModal").classList.contains("open")){ toggle(true); e.preventDefault(); } return; }
      if(!inCalc) return;
      if(statOn){ if(e.key === "Escape") toggle(false); return; }
      const map = { "*":"×", "x":"×", "/":"÷", "-":"−", "+":"+", "(":"(", ")":")", ".":".", "^":"^", "r":"√", "s":"²" };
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
  /* the Statistics mode */
  let statOn = false;
  function mode(m){
    statOn = m === "stat";
    $("cmCalc").classList.toggle("on", !statOn); $("cmStat").classList.toggle("on", statOn);
    $("cmCalc").setAttribute("aria-selected", String(!statOn)); $("cmStat").setAttribute("aria-selected", String(statOn));
    $("calcMain").hidden = statOn; $("calcStat").hidden = !statOn;
    if(statOn){ statPaint(); $("csData").focus({ preventScroll:true }); }
    place();
  }
  function statData(){
    const raw = $("csData").value.replace(/[−–]/g, "-").split(/[\s,;]+/).filter(Boolean);
    const xs = raw.map(Number);
    return xs.some(x => !isFinite(x)) ? null : xs;
  }
  function statVals(){
    const a = statData(); if(!a || !a.length) return {};
    const n = a.length, sx = a.reduce((p, x) => p + x, 0), m = sx / n, ss = a.reduce((p, x) => p + (x - m) * (x - m), 0);
    return { n, sum:sx, mean:m, sdP:Math.sqrt(ss / n), sdS:n > 1 ? Math.sqrt(ss / (n - 1)) : null };
  }
  function statPaint(){
    const a = statData(), v = statVals();
    if(!a){ $("csRows").innerHTML = `<p class="csErr">Only numbers, please.</p>`; return; }
    const ROWS = [["n", "n", "how many"], ["sum", "Σx", "the total"], ["mean", "x̄", "the mean"], ["sdP", "σx", "standard deviation (÷ n)"], ["sdS", "sx", "sample (÷ n − 1)"]];
    const canPut = !!(lastInput && !lastInput.readOnly && document.contains(lastInput));
    $("csRows").innerHTML = ROWS.map(([k, lab, d]) => `<div class="csRow"><span class="csK">${lab}</span><span class="csD">${d}</span><span class="csV">${v[k] == null ? "–" : String(+v[k].toPrecision(10))}</span><button type="button" class="csPut" data-put="${k}"${v[k] == null || !canPut ? " disabled" : ""} title="Put it in the answer box">Put in</button></div>`).join("");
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
    if(open){ place(); paint(); if(statOn) statPaint(); }
  }
  return { build, toggle, press, evaluate, value, paint, show, allowed, mode, statVals, statPaint, keepOnScreen:() => { if(open) place(); }, get open(){ return open; } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = {
  "sd-mean":"The mean (the balance point)", "sd-more":"Which is more spread out?", "sd-zero":"When σ is 0", "sd-change":"What changes σ", "sd-calc":"Working out σ",
  "sd-mode":"σx or sx", "sd-cmp":"Comparing with the mean and σ", "sd-inside":"Within one σ of the mean", "sd-back":"Working backwards (σ)", "sd-most":"The largest σ", "sd-mis":"Spot the mistake (σ)",
  "qb-med":"The median", "qb-quart":"The quartiles", "qb-spread":"Range and IQR", "qb-draw":"Drawing a box plot", "qb-quarter":"A quarter in each section", "qb-read":"Reading a box plot",
  "qb-graph":"From a graph", "qb-out":"Range or IQR (a far value)", "qb-shape":"The shape", "qb-group":"Grouped data", "qb-fence":"Outliers (1.5 × IQR)", "qb-hide":"What a box plot hides", "qb-mis":"Spot the mistake (box plots)",
  "cm-typ":"Which is typically higher?", "cm-cons":"Which is more consistent?", "cm-read":"Reading two box plots", "cm-ovl":"How much they overlap", "cm-sent":"Saying it in a sentence", "cm-three":"Three groups",
  "cm-meas":"Mean or median?", "cm-tail":"A tail pulls the mean", "cm-tfc":"True, False or Can't tell", "cm-real":"Is the difference real?", "cm-dec":"Deciding which is better"
};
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
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused"), "statmode:" + (Q.statUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"statistics-probability",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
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
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
const DESC = {
  sd:{ sweet:`The mean as the balance point, which of two dot plots is more spread out, σ of 0, adding or doubling every value, σ worked out in the squares table (it comes out exactly), which group is more consistent. The model beside.`,
    mild:`Means with a decimal, σ worked out (exactly, then to 1 decimal place), a far value, comparing two groups in a sentence, within one σ of the mean, spot the mistake. The model beside.`,
    medium:`σ from a dot plot and from a frequency table, σx or sx, within one σ of the mean, comparing in a sentence, working backwards, spot the mistake. The model on request.`,
    spicy:`σ from a frequency table, working backwards, which set has the largest σ, two changes at once, spot the mistake. No model.` },
  qb:{ sweet:`The median and the quartiles of 7 to 11 values (the median left out of both halves), the range, reading a box plot, a quarter of the data in each section, drawing a box plot from its five numbers. The model beside.`,
    mild:`An even number of values, the IQR, drawing a box plot from a list, a far value: range or IQR, the shape, the median from a dot plot. The model beside.`,
    medium:`The five numbers from a stem-and-leaf plot, a column graph or a dot plot, drawing the box plot, spreading out the middle, the shape from a box plot, grouped data, spot the mistake. The model on request.`,
    spicy:`The IQR from a stem-and-leaf plot, drawing its box plot, grouped data, the 1.5 × IQR rule, what a box plot hides, spot the mistake. No model.` },
  cmp:{ sweet:`Two box plots on one scale: which is typically higher, which is more consistent, the difference between the medians, an IQR, how much they overlap, True or False. The model beside.`,
    mild:`How much they overlap, the sentence that compares them, Can't tell, a tail pulls the mean, three groups. The model beside.`,
    medium:`Mean and σ, or median and IQR?, True, False or Can't tell, three groups, is the difference real? The model on request.`,
    spicy:`True, False or Can't tell, is the difference real, deciding which is better for someone who needs it every time. No model.` },
  mix:{ sweet:`Standard deviation, box plots and comparing datasets, three or four of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, from graphs and in words. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { sd:"Ten questions on standard deviation (σ, the population standard deviation: σx on a calculator).", qb:"Ten questions on quartiles and box plots.", cmp:"Ten questions on comparing datasets.", mix:"Ten questions on standard deviation, box plots and comparing datasets." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. A <b>calculator</b> (with a Statistics mode) is in the top bar.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag core">Core</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open; Q.statUsed = false;
  if(k === "spicy") Q.items.forEach(it => { it.mq = null; });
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
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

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
window.__DQA__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, markNum, markBox, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, fiveIn, PX, BOXW, rd,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
