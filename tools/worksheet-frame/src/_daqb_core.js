  /* =====================================================================
     DATA ANALYSIS A: QUARTILES AND BOX PLOTS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/data-quiz/build.py: the three teaching tools' maths and state, cut from their tool-shell
     sources and wrapped as ENG.sd, ENG.qb, ENG.cmp; pics.js; the quizzes' question makers (parts/d4a–d4c);
     then ws/common.js and ws/qb.js (the paper's own makers).
     Change the tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py.
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s };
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
  return {
      get $(){ return $; },
      get CTX(){ return CTX; },
      get CTXI(){ return CTXI; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get PAIRI(){ return PAIRI; },
      get PAIRS(){ return PAIRS; },
      get RAD(){ return RAD; },
      get S(){ return S; },
      get SIG(){ return SIG; },
      get UN(){ return UN; },
      get WORD(){ return WORD; },
      get aroundMean(){ return aroundMean; },
      get cap(){ return cap; },
      get clamp(){ return clamp; },
      get ctxOf(){ return ctxOf; },
      get derive(){ return derive; },
      get devStr(){ return devStr; },
      get ease(){ return ease; },
      get farOf(){ return farOf; },
      get isInt(){ return isInt; },
      get lerp(){ return lerp; },
      get listJoin(){ return listJoin; },
      get makeQ(){ return makeQ; },
      get maxRep(){ return maxRep; },
      get mean(){ return mean; },
      get median(){ return median; },
      get mshow(){ return mshow; },
      get nFor(){ return nFor; },
      get okQ(){ return okQ; },
      get oneSet(){ return oneSet; },
      get pairSets(){ return pairSets; },
      get pick(){ return pick; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get save(){ return save; },
      get sdPop(){ return sdPop; },
      get sdSamp(){ return sdSamp; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get sortN(){ return sortN; },
      get sorted(){ return sorted; },
      get sqDev(){ return sqDev; },
      get statsOf(){ return statsOf; },
      get sum(){ return sum; },
      get tally(){ return tally; },
      get uw(){ return uw; },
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
  return {
      get $(){ return $; },
      get CTX(){ return CTX; },
      get CTXI(){ return CTXI; },
      get DEFQ(){ return DEFQ; },
      get GCTX(){ return GCTX; },
      get GCTXI(){ return GCTXI; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get ORD(){ return ORD; },
      get Q1H(){ return Q1H; },
      get Q1T(){ return Q1T; },
      get Q3H(){ return Q3H; },
      get Q3T(){ return Q3T; },
      get S(){ return S; },
      get SHAPE(){ return SHAPE; },
      get UN(){ return UN; },
      get W8(){ return W8; },
      get WORD(){ return WORD; },
      get cap(){ return cap; },
      get clamp(){ return clamp; },
      get classAt(){ return classAt; },
      get classesOf(){ return classesOf; },
      get clsName(){ return clsName; },
      get clumped(){ return clumped; },
      get counts(){ return counts; },
      get ctxOf(){ return ctxOf; },
      get derive(){ return derive; },
      get ease(){ return ease; },
      get farOf(){ return farOf; },
      get fences(){ return fences; },
      get groupedSet(){ return groupedSet; },
      get halfOf(){ return halfOf; },
      get isInt(){ return isInt; },
      get lerp(){ return lerp; },
      get listJoin(){ return listJoin; },
      get makeQ(){ return makeQ; },
      get makeSet(){ return makeSet; },
      get maxRep(){ return maxRep; },
      get mean(){ return mean; },
      get median(){ return median; },
      get mshow(){ return mshow; },
      get nFor(){ return nFor; },
      get okQ(){ return okQ; },
      get pick(){ return pick; },
      get posOf(){ return posOf; },
      get posTxt(){ return posTxt; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get sampleShape(){ return sampleShape; },
      get save(){ return save; },
      get sdPop(){ return sdPop; },
      get sectionOf(){ return sectionOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shapeOf(){ return shapeOf; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get skewOf(){ return skewOf; },
      get sortN(){ return sortN; },
      get spreadMid(){ return spreadMid; },
      get sqDev(){ return sqDev; },
      get statsOf(){ return statsOf; },
      get sum(){ return sum; },
      get tally(){ return tally; },
      get uw(){ return uw; },
      get vals(){ return vals; },
      get vs(){ return vs; },
      get whereTxt(){ return whereTxt; },
      get whereW(){ return whereW; },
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
  return {
      get $(){ return $; },
      get CMP(){ return CMP; },
      get CMPI(){ return CMPI; },
      get DEFQ(){ return DEFQ; },
      get FRAC(){ return FRAC; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get ORD(){ return ORD; },
      get Q1H(){ return Q1H; },
      get Q1T(){ return Q1T; },
      get Q3H(){ return Q3H; },
      get Q3T(){ return Q3T; },
      get S(){ return S; },
      get SHAPE(){ return SHAPE; },
      get SHS(){ return SHS; },
      get W8(){ return W8; },
      get WORD(){ return WORD; },
      get aheadBy(){ return aheadBy; },
      get better(){ return better; },
      get cap(){ return cap; },
      get claimSets(){ return claimSets; },
      get clamp(){ return clamp; },
      get compareSets(){ return compareSets; },
      get ctxOf(){ return ctxOf; },
      get decisionOf(){ return decisionOf; },
      get derive(){ return derive; },
      get ease(){ return ease; },
      get fences(){ return fences; },
      get goodA(){ return goodA; },
      get groupAt(){ return groupAt; },
      get iqrOf(){ return iqrOf; },
      get isInt(){ return isInt; },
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
      get overlapOf(){ return overlapOf; },
      get pick(){ return pick; },
      get placeIn(){ return placeIn; },
      get pos(){ return pos; },
      get posOf(){ return posOf; },
      get qSig(){ return qSig; },
      get quartiles(){ return quartiles; },
      get r10(){ return r10; },
      get realOf(){ return realOf; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get sampleShape(){ return sampleShape; },
      get save(){ return save; },
      get sdPop(){ return sdPop; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shapeOf(){ return shapeOf; },
      get show(){ return show; },
      get shuffle(){ return shuffle; },
      get skewOf(){ return skewOf; },
      get sortN(){ return sortN; },
      get sqDev(){ return sqDev; },
      get statementsFor(){ return statementsFor; },
      get statsOf(){ return statsOf; },
      get sum(){ return sum; },
      get sup(){ return sup; },
      get tailOf(){ return tailOf; },
      get tally(){ return tally; },
      get thead(){ return thead; },
      get trow(){ return trow; },
      get tvals(){ return tvals; },
      get uu(){ return uu; },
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
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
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
     THE PAPER: shared by the three Data Analysis A worksheet creators
     (tools/data-quiz/ws/common.js). The quizzes' question makers (above)
     give the data, the answers and the reasons; this part sets them out on
     paper: the pictures in mm, labelled boxes or lines for the answer (by
     level), "circle the letter" for a choice, a printed scale to draw a box
     plot on, and an answer key that gives the reason.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => String(it.pic || "").replace(/<[^>]+>/g, "").slice(0, 160) + "|" + String(it.q).replace(/<[^>]+>/g, "").slice(0, 160);
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){ let it = null; try{ it = make(); } catch(e){ it = null; } if(!it) continue; const k = sigOfIt(it); if(!used.has(k)){ used.add(k); return it; } }
    return make();
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "")
    .replace(/Draw the box plot: drag each handle to its value\./g, "Draw the box plot on the scale.")
    .replace(/ Use your calculator's statistics mode if you like\./g, " You may use a calculator.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");

  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const LINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  function card(q0, n, o, key){
    const L = lvl(q0);
    if(q0.cc === "flu") return `<div class="qCard flu">${HEAD(q0, n, q0.body)}${key ? `<div class="keyAns">${q0.key}</div>` : `<div class="mrow"><span class="ln"></span></div>`}</div>`;
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : LINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : q0.fig;
    const body = key && q0.bodyKey != null ? q0.bodyKey : q0.body;
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const dpNote = f => f.dp != null && f.dp > 0 ? `<span class="wd tl">(to ${wordN(f.dp)} decimal place${f.dp === 1 ? "" : "s"})</span>` : "";
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc"){
      return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${"ABCD"[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`
        + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? LINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    }
    if(s.t === "box") return "";
    const line = it.lines[0];
    if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`;
    return wls(L === 2 ? 2 : 3) + `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln"></span>`)}</div>`;
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${"ABCD"[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "box"){ const F = s.fields[0].ans; return `min ${V(F.min)}, Q₁ ${V(F.q1)}, median ${V(F.med)}, Q₃ ${V(F.q3)}, max ${V(F.max)}`; }
    return it.lines[0].replace(/@F(\d+)@/g, (_, j) => `<b>${V(s.fields[+j].ans)}</b>`);
  }
  /* o: { side, cc, fig (replace the picture), body, ans(L) (replace the answer space), why (a Why line under a choice), work (lines above the boxes) } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    let fig = o.fig != null ? o.fig : it.pic || "", figKey = o.figKey || null;
    if(s.t === "box"){
      const f = s.fields[0];
      fig = (fig ? `<div class="figCol">${fig}</div>` : "") + PX.boxes([{ blank:true }], { S:f.S, unit:f.unit, grid:true, fine:true, aria:"a scale to draw the box plot on", W:380 });
      figKey = (it.pic ? `<div class="figCol">${it.pic}</div>` : "") + PX.boxes([{ F:f.ans }], { S:f.S, unit:f.unit, labels:true, fine:true, W:380 });
    }
    return { it, side:!!o.side, cc:o.cc || (s.t === "box" ? "bp" : ""), ask:paperText(o.ask || it.q), fig, figKey, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* "spot the mistake": the item's printed working, then what went wrong */
  const MIS_ANS = L => LINE("What went wrong:") + wls(L >= 2 ? 1 : 0) + LINE("Right answer:");

  /* ---------- the frame, the same for all three pages ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .stW, .stT, .figRow, .mcP, .dataBox, .pxFreq").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 12 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .92) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { document.getElementById("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ const ts = URLP.get("types").split(","); c.types.forEach(T => { const on = ts.includes(T.k); document.getElementById("k" + T.k).checked = on; document.getElementById("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt(document.getElementById("n" + T.k).value, 10) > 0)) document.getElementById("n" + T.k).value = T.n; }); ch = true; }
      if(URLP.get("key") === "1"){ document.getElementById("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PX, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;

  /* =====================================================================
     QUARTILES AND BOX PLOTS — the paper's sections (ws/qb.js)
     The order is the teaching tool's tabs: build it (order, halve, the five
     numbers, draw it), read it, from a graph, range or IQR, the shape.
     ===================================================================== */
  /* ---------- the data as cards, with a row of places to write them in order (Sweet and Mild) ---------- */
  const placesRow = n => `<div class="slotRow ind">${'<span class="slot"></span>'.repeat(n)}</div>`;
  function orderedKey(a){
    const s = sortN(a), n = s.length, h = Math.floor(n / 2), P = posOf(n);
    return `<div class="ordK ind">${s.map((v, i) => { const mid = n % 2 ? i === h : (i === h - 1 || i === h); const qq = [P.q1, P.q3].some(p => Math.abs(p - (i + 1)) < .6); return `<span class="oc${mid ? " md" : qq ? " qt" : ""}">${V(v)}</span>`; }).join("")}</div>`;
  }
  /* ---------- A: order and halve (the median and the quartiles) ---------- */
  function wHalve(level, i, o, used){
    const odd = level === "sweet" || (level !== "spicy" && i % 2 === 0);
    const q = (() => { for(let t = 0; t < 40; t++){ const q = gen(QB, 1, odd ? "odd" : "even", (q, R) => q.data.length <= (level === "sweet" ? 11 : 14) && R.iqr >= 2); const k = q.data.join(","); if(!used.has(k)){ used.add(k); return q; } } return gen(QB, 1, "mix"); })();
    const R = QB.derive(q), u = qbU(q), a = q.data, [lo, hi] = halves(a);
    const L0 = lvl({ level });
    return { side:false, ask:`${qbT(q)}. Write the values in order, then find the median, Q₁ and Q₃.`,
      fig:L0 <= 1 ? PX.cards(a) : `<div class="dataBox">${listOf(a)}</div>`, figKey:`<div class="dataBox">${listOf(a)}</div>`,
      ans:L => (L <= 1 ? placesRow(a.length) : wls(1))
        + (L <= 1 ? `<div class="ptAns ind fvRow"><span class="fv"><span class="wd">Median</span>${BX()}</span><span class="fv"><span class="wd">Q₁</span>${BX()}</span><span class="fv"><span class="wd">Q₃</span>${BX()}</span></div>` : LINE("Median =") + LINE("Q₁ =") + LINE("Q₃ =")),
      bodyKey:orderedKey(a),
      key:`Median <b>${V(R.med)}</b>, Q₁ <b>${V(R.q1)}</b>, Q₃ <b>${V(R.q3)}</b>`,
      why:`${a.length} values: the median is ${medWhy(a, R)}${a.length % 2 ? ", left out of both halves" : ""}. Lower half ${listOf(lo)}: Q₁ = ${V(R.q1)}. Upper half ${listOf(hi)}: Q₃ = ${V(R.q3)}.` };
  }
  /* ---------- B: the five-number summary ---------- */
  function wFive(level, i, o, used){
    const src = level === "sweet" ? "list" : level === "mild" ? (i % 2 ? "dot" : "list") : level === "medium" ? (i % 2 ? "stem" : "dot") : (i % 2 ? "stem" : "hist");
    let q;
    for(let t = 0; t < 40 && !q; t++){
      const c = src === "list" ? gen(QB, 1, level === "sweet" ? "odd" : "mix", (q, R) => q.data.length <= 13 && R.iqr >= 2) : gen(QB, 2, src, (q, R) => q.data.length <= 19 && R.iqr >= 2 && (src !== "dot" || R.max - R.min <= 40) && (src !== "hist" || R.max - R.min <= 18));
      if(c && !used.has(c.data.join(","))){ used.add(c.data.join(",")); q = c; }
    }
    const R = QB.derive(q), u = qbU(q), F = R.F;
    const pic = src === "stem" ? PX.stem(q.data, { unit:u }) : src === "hist" ? PX.cols(q.data, { unit:u }) : src === "dot" ? PX.dots([{ data:q.data }], { unit:u }) : `<div class="dataBox">${listOf(q.data)}${UNS(u)}</div>`;
    const what = { list:qbT(q), dot:`The dot plot shows ${lc(qbT(q))}`, stem:`The stem-and-leaf plot shows ${lc(qbT(q))}`, hist:`The column graph shows ${lc(qbT(q))}` }[src];
    const B = (k, w) => `<span class="fv"><span class="wd">${w}</span>${BX()}</span>`;
    return { side:src !== "list", ask:`${what}. Write the five-number summary, then the range and the IQR.`, fig:pic,
      ans:L => `<div class="ptAns ind fvRow">${B("min", "min")}${B("q1", "Q₁")}${B("med", "median")}${B("q3", "Q₃")}${B("max", "max")}</div>`
        + (L <= 1 ? `<div class="ptAns ind fvRow"><span class="fv"><span class="wd">Range</span>${BX()}</span><span class="fv"><span class="wd">IQR</span>${BX()}</span></div>` : LINE("Range =") + LINE("IQR =")),
      key:`min <b>${V(F.min)}</b>, Q₁ <b>${V(F.q1)}</b>, median <b>${V(F.med)}</b>, Q₃ <b>${V(F.q3)}</b>, max <b>${V(F.max)}</b>; range <b>${V(R.rg)}</b>, IQR <b>${V(R.iqr)}</b>`,
      why:`${q.data.length} values: the median is ${medWhy(q.data, R)}; each half has ${R.P.lowN} values. Range = ${V(F.max)} − ${V(F.min)}; IQR = ${V(F.q3)} − ${V(F.q1)}.` };
  }
  /* ---------- C: draw the box plot on a printed scale ---------- */
  function wDraw(level, i, o, used){
    const src = level === "sweet" ? "five" : level === "mild" ? "list" : level === "medium" ? "dot" : "stem";
    return fromItem(freshIt(used, () => qbDraw(level, src)), { side:false, ans:L => L <= 1 && src !== "five" ? `<div class="ptAns ind fvRow"><span class="wd">min</span>${BX("s")}<span class="wd">Q₁</span>${BX("s")}<span class="wd">median</span>${BX("s")}<span class="wd">Q₃</span>${BX("s")}<span class="wd">max</span>${BX("s")}</div>` : "" });
  }
  /* ---------- D: read a box plot ---------- */
  function wRead(level, i, o, used){
    if(level === "spicy" && i % 2 === 1) return fromItem(freshIt(used, () => qbQuarterBack(level)), { side:false });
    const K = { sweet:["med", "max", "q1", "q3"], mild:["iqr", "range", "q3"], medium:["iqr", "range"], spicy:["iqr", "range"] }[level];
    return fromItem(freshIt(used, () => qbRead(level, K[i % K.length])), { side:false });
  }
  /* ---------- E: a quarter in each section ---------- */
  function wQuarter(level, i, o, used){
    const F = { sweet:["box", "abmed", "blq1", "abq3"], mild:["abq1", "blq3", "box", "mid"], medium:["mid", "abq1", "blq3"], spicy:["mid", "abq1", "blq3"] }[level];
    return fromItem(freshIt(used, () => qbQuarter(level, F[i % F.length])), { side:false });
  }
  /* ---------- F: from a graph ---------- */
  function wGraph(level, i, o, used){
    const src = level === "sweet" || level === "mild" ? "dot" : i % 2 ? "stem" : "hist";
    const key = { sweet:["med"], mild:["med", "q1", "q3"], medium:["q1", "q3", "iqr"], spicy:["iqr"] }[level];
    return fromItem(freshIt(used, () => qbGraph(level, src, key[i % key.length])), { side:src !== "hist", work:level === "mild" ? 1 : 0 });
  }
  /* ---------- G: range or IQR (one far value) ---------- */
  function wOut(level, i, o, used){
    const kind = level === "sweet" || level === "mild" ? "far" : i % 2 ? "mid" : "far";
    return fromItem(freshIt(used, () => qbOut(level, kind, level === "spicy" && i % 2 === 0)), { side:false, why:true });
  }
  /* ---------- H: the shape ---------- */
  function wShape(level, i, o, used){ return fromItem(freshIt(used, () => qbShape(level, level === "sweet" || level === "mild" ? "dot" : i % 2 ? "box" : "dot")), { side:false, why:true }); }
  /* ---------- I: grouped data ---------- */
  function wGroup(level, i, o, used){ return fromItem(freshIt(used, () => qbGroup(level, ["med", "q1", "q3"][i % 3])), { side:false }); }
  /* ---------- J: outliers by the 1.5 × IQR rule ---------- */
  function wFence(level, i, o, used){ return fromItem(freshIt(used, () => qbFence(level, i % 2 ? "mc" : "num")), { side:false, work:1 }); }
  /* ---------- K: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => qbMis(level));
    return fromItem(it, { ans:L => (L <= 1 ? answerOf(it, L) : "") + LINE(L <= 1 ? "Done right:" : "What went wrong, and the right answer:") + (L >= 2 ? wls(1) : "") });
  }
  /* ---------- L: fluency ---------- */
  function wFlu(level, i, o, used){
    const q = gen(QB, 1, level === "sweet" ? "odd" : "mix", (q, R) => q.data.length <= 11), R = QB.derive(q), F = R.F;
    return { cc:"flu", ask:"", body:`<span class="fluE">${listOf(q.data)}&ensp;<span class="un">median, Q₁, Q₃</span></span>`, key:`${V(F.med)}, ${V(F.q1)}, ${V(F.q3)}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#15803d", bg:"#f0fdf4", n:2, title:"Order and halve",
      desc:"The data as cards with places to write them in order (Sweet, Mild), then the median, Q₁ and Q₃. With an odd number of values the median is left out of both halves. The key rings the median and the quartiles.",
      ex:() => `<span class="nw">3 5 6 [7] 8 9 12</span>`, head:() => "Put the values in order, then halve, and halve each half.", cols:two, make:mk(wHalve), card },
    { k:"B", col:"#7c3aed", bg:"#faf5ff", n:2, title:"The five-number summary",
      desc:"From a list (Sweet), a dot plot (Mild), a stem-and-leaf plot (Medium) or a column graph (Spicy): min, Q₁, median, Q₃, max, then the range and the IQR.",
      ex:() => `min 12, Q₁ 18, median 23, Q₃ 30, max 41`, head:() => "Write the five-number summary, then the range and the IQR.", cols:two, make:mk(wFive), card },
    { k:"C", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Draw the box plot",
      desc:"On a printed scale: from a five-number summary (Sweet), a list (Mild), a dot plot (Medium) or a stem-and-leaf plot (Spicy). The key draws it, labelled.",
      ex:() => `the box from Q₁ to Q₃, whiskers to min and max`, head:() => "Draw the box plot on the scale.", cols:two, make:mk(wDraw), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:2, title:"Read a box plot",
      desc:"The median, a quartile or the max (Sweet), the IQR and the range (Mild and up); Spicy: which value has 75% of the data above it?",
      ex:() => `IQR = Q₃ − Q₁`, head:() => "Read the box plot.", cols:two, make:mk(wRead), card },
    { k:"E", col:"#0e7490", bg:"#ecfeff", n:2, title:"A quarter in each section",
      desc:"About what percentage of the values are in the box, above the median, below Q₁…? Each section holds about a quarter of the values, however long it looks.",
      ex:() => `between Q₁ and Q₃: about 50%`, head:() => "Each section of a box plot holds about a quarter of the values. Circle the letter.", cols:two, make:mk(wQuarter), card },
    { k:"F", col:"#0f766e", bg:"#f0fdfa", n:2, title:"From a graph",
      desc:"The median, a quartile or the IQR read from a dot plot (Sweet, Mild), a column graph or a stem-and-leaf plot (Medium, Spicy): count to the position.",
      ex:() => `16 values: Q₁ is halfway between the 4th and 5th`, head:() => "Count to the right position on the graph.", cols:two, make:mk(wGraph), card },
    { k:"G", col:"#be185d", bg:"#fdf2f8", n:1, title:"Range or IQR?",
      desc:"One far value changes the range a lot and the IQR hardly at all; spreading out the middle changes the IQR but not the range. Spicy: the new range.",
      ex:() => `62 → 71: the range jumps`, head:() => "Which measure of spread changes? Circle the letter, then say why.", cols:two, make:mk(wOut), card },
    { k:"H", col:"#c2410c", bg:"#fff7ed", n:1, title:"The shape",
      desc:"Symmetric, positively skewed (a tail to the right) or negatively skewed, from a dot plot (Sweet, Mild) or a box plot (Medium, Spicy). The key says where the mean sits.",
      ex:() => `a tail to the right: positively skewed`, head:() => "Describe the shape. Circle the letter, then say why.", cols:two, make:mk(wShape), card },
    { k:"I", col:"#334155", bg:"#f8fafc", n:2, off:true, tag:"extra", tagCls:"extra", title:"Grouped data",
      desc:"A grouped histogram: which class contains the median, Q₁ or Q₃? Add up the columns to the position.",
      ex:() => `20 values: the median is between the 10th and 11th`, head:() => "Which class contains it? Add up the columns.", cols:two, make:mk(wGroup), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:2, off:true, tag:"extra", tagCls:"extra", title:"Outliers (1.5 × IQR)",
      desc:"The upper fence Q₃ + 1.5 × IQR, and whether a value is an outlier by that rule.",
      ex:() => `Q₃ + 1.5 × IQR`, head:() => "Outliers: a value more than 1.5 × IQR above Q₃ (or below Q₁).", cols:two, make:mk(wFence), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"Someone's working: didn't order the data, found the range not the IQR, took the median from Q₃, used the wrong position for the median.",
      ex:() => `IQR = max − min?`, head:() => "Spot the mistake: what went wrong? Then do it right.", cols:two, make:mk(wMis), card },
    { k:"L", col:"#334155", bg:"#f8fafc", n:8, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"The median, Q₁ and Q₃ of a short list, answer only. Good as a warm-up page on its own.",
      ex:() => `<span class="nw">2, 4, 5, 7, 9, 10, 12</span>: 7, 4, 10`, head:() => "Fluency: the median, Q₁ and Q₃.", cols:o => o.density === "roomy" ? 1 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const d = [21, 14, 28, 18, 25, 33, 16, 22, 30, 19, 26], F = PX.five(d), W = t => `<span class="w">${t}</span>`;
    const fig = PX.boxes([{ F }], { labels:true, unit:"push-ups", W:300, aria:"the push-ups box plot" });
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">the box plot for 11 push-up counts</span></div>`
      + `<div class="exLine"><span class="k">ORDER</span><span class="nw">14 16 18 19 21 [22] 25 26 28 30 33</span></div>`
      + `<div class="exLine"><span class="k">MEDIAN</span>${W("11 values: the 6th,")} <span class="nw">22</span>${W(", left out of both halves")}</div>`
      + `<div class="exLine"><span class="k">QUARTILES</span>${W("each half has 5: Q₁ is the 3rd value,")} <span class="nw">18</span>${W("; Q₃ is the 9th,")} <span class="nw">28</span></div>`
      + `<div class="exLine"><span class="k">BOX PLOT</span>${W("the box from 18 to 28, a line at 22, whiskers to 14 and 33: a quarter of the values in each section")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis A: Quartiles and Box Plots", paper:"Data Analysis A: Quartiles and Box Plots", code:"Stage 5 · MA5-DAT-C-01",
    types:TYPES, levels:LV_(["7–11 values, odd", "even, IQR, dot plots", "stem-and-leaf, shape", "grouped, outliers"]), example,
    yourTurn:n => [
      `Make a dataset of 9 values with a median of 20 and an IQR of 10. Draw its box plot.`,
      `Two different datasets have the same box plot. Write both down. What does a box plot hide?`,
      `Why does one very large value change the range but hardly change the IQR? Show it with an example.`,
      `Make up a "spot the mistake" question about quartiles for a partner, with the answer.`,
      `A box plot's left whisker is twice as long as its right. Does that mean more values are on the left? Explain.`
    ][n % 5],
    api:{ wHalve, wFive, wDraw, wRead, wQuarter, wGraph, wOut, wShape, wGroup, wFence, wMis, wFlu } });
