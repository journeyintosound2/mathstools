  /* =====================================================================
     DATA ANALYSIS B: TWO VARIABLES — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/data-b-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell source
     and wrapped as ENG.tv; pics.js; the quizzes' question makers (parts/b4*); then ws/common.js and ws/tv.js
     (the paper's own makers). Change the tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . two-variables
     ===================================================================== */
  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };
  const ENG = {};
ENG.tv = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";
  /* =====================================================================
     MATHS (DOM-free): two numerical variables, contexts and questions.
     The Data series' fourth tool (claude/data-series-plan.md). Every dataset is made up, except the class's own.
     Strength is judged BY EYE: r is used inside to make and sort the data and is never shown.
     ===================================================================== */
  const sum = a => a.reduce((s, x) => s + x, 0);
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const mean = a => r10(sum(a) / a.length);
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const roundTo = (x, d) => r10(Math.round(x / d) * d);
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    if(Math.abs(r) >= 10000) t = t.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return t.replace("-", MINUS);
  }
  const pos = n => n + (/s$/i.test(n) ? "'" : "'s");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const sdPop = a => { const m = sum(a) / a.length; return Math.sqrt(sum(a.map(x => (x - m) * (x - m))) / a.length); };
  /* the least-squares line and r (used inside only) */
  function fitOf(P){
    const n = P.length, mx = sum(P.map(p => p[0])) / n, my = sum(P.map(p => p[1])) / n;
    let sxy = 0, sxx = 0, syy = 0;
    P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) * (x - mx); syy += (y - my) * (y - my); });
    const m = sxx > 0 ? sxy / sxx : 0, r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
    return { m, b:my - m * mx, r, mx, my };
  }
  /* how much better a curve fits than a line (R² of y = a + bx + cx² less R² of the line) */
  function bendOf(P){
    const n = P.length; if(n < 5) return { d:0, q:0 };
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), my = sum(ys) / n;
    const sst = sum(ys.map(y => (y - my) * (y - my))); if(sst <= 0) return { d:0, q:0 };
    const F = fitOf(P), l = 1 - sum(P.map(([x, y]) => Math.pow(y - (F.m * x + F.b), 2))) / sst;
    /* normal equations for a quadratic, x centred and scaled so they stay well conditioned */
    const cx = sum(xs) / n, sx = sdPop(xs) || 1, u = xs.map(x => (x - cx) / sx);
    const S = k => sum(u.map(v => Math.pow(v, k))), T = k => sum(u.map((v, i) => Math.pow(v, k) * ys[i]));
    const A = [[n, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], B = [T(0), T(1), T(2)];
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A); if(Math.abs(D) < 1e-12) return { d:0, q:l };
    const col = j => A.map((row, i) => row.map((v, k) => k === j ? B[i] : v));
    const c0 = det(col(0)) / D, c1 = det(col(1)) / D, c2 = det(col(2)) / D;
    const q = 1 - sum(u.map((v, i) => Math.pow(ys[i] - (c0 + c1 * v + c2 * v * v), 2))) / sst;
    return { d:q - l, q, l };
  }
  const STRW = { strong:"strong", moderate:"moderate", weak:"weak", none:"no" };
  function strengthOf(r){ const a = Math.abs(r); return a >= .8 ? "strong" : a >= .55 ? "moderate" : a >= .28 ? "weak" : "none"; }
  /* the one point far from the pattern (its distance from the line through the others, against how spread the others are) */
  function outlierOf(P){
    if(P.length < 7) return -1;
    const ys = P.map(p => p[1]), yr = Math.max(...ys) - Math.min(...ys) || 1;
    let best = -1, bs = 0;
    P.forEach((p, i) => {
      const Q = P.filter((q, j) => j !== i), F = fitOf(Q), res = Q.map(([x, y]) => y - (F.m * x + F.b)), s = sdPop(res) || 1e-9;
      const d = Math.abs(p[1] - (F.m * p[0] + F.b)), z = d / s;
      if(z >= 3.4 && d >= yr * .16 && z > bs){ bs = z; best = i; }
    });
    return best;
  }
  /* a nice scale for one axis: about 5 to 8 labelled steps; it starts at 0 when the values are near 0 */
  function axisFor(lo, hi, o){
    o = o || {};
    if(hi - lo < 1e-9){ lo -= 1; hi += 1; }
    const span = hi - lo, cand = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
    let st = cand.find(s => span / s <= (o.max || 7)) || 20000;
    let a0 = Math.floor(lo / st) * st, a1 = Math.ceil(hi / st) * st;
    if(lo - a0 < st * .25 && !o.tight) a0 -= st;
    if(a1 - hi < st * .15 && !o.tight) a1 += st;
    if(lo >= 0 && a0 < 0) a0 = 0;
    const z = o.zero || (lo >= 0 && a0 > 0 && a0 <= span * .55);
    if(z && lo >= 0) a0 = 0;
    if((a1 - a0) / st > 10){ st = cand.find(s => (a1 - a0) / s <= 8) || st; a0 = Math.floor(a0 / st) * st; a1 = Math.ceil(a1 / st) * st; }
    return { a0:r10(a0), a1:r10(a1), st };
  }
  function frameOf(P, o){
    o = o || {};
    const xs = P.map(p => p[0]).concat(o.xs || []), ys = P.map(p => p[1]).concat(o.ys || []);
    const X = axisFor(Math.min(...xs), Math.max(...xs), { zero:o.zero, floor:o.xfloor }), Y = axisFor(Math.min(...ys), Math.max(...ys), { zero:o.zero, floor:o.yfloor });
    return { x0:X.a0, x1:X.a1, xs:X.st, y0:Y.a0, y1:Y.a1, ys:Y.st };
  }

  /* ---------------- contexts: two measurements of each person or thing (all made up) ----------------
     xn/xu across (the independent variable), yn/yu up; xs/ys in a sentence; who/whos what a dot is;
     x: [lo, hi, step] the values measured, dy the step for y; f(x) the pattern; str the strengths it can have;
     form "lin" or "curve"; floor/cap what y can never pass; far: a value well outside the data, and why a prediction there fails */
  const BV = [
    { id:"arm", t:n => `Arm span and height of ${n} Year 9 students`, who:"student", whos:"students", xn:"Arm span", xu:"cm", yn:"Height", yu:"cm", xs:"arm span", ys:"height",
      x:[142, 184, 1], dy:1, f:x => 163.5 + (x - 163), mr:[.92, 1.06], str:["strong", "moderate"], form:"lin", floor:100, cap:215,
      far:{ x:225, kind:"real", why:"No Year 9 student has an arm span of 225 cm: the data only goes from {lo} to {hi} cm." },
      q:"Can you predict a student's height from their arm span?" },
    { id:"hand", t:n => `Hand span and height of ${n} Year 8 students`, who:"student", whos:"students", xn:"Hand span", xu:"cm", yn:"Height", yu:"cm", xs:"hand span", ys:"height",
      x:[16, 24, .5], dy:1, f:x => 160 + 3.6 * (x - 20), mr:[.85, 1.15], str:["moderate", "weak"], form:"lin", floor:100, cap:215,
      far:{ x:34, kind:"real", why:"A hand span of 34 cm is far bigger than any in the data ({lo} to {hi} cm)." } },
    { id:"study", t:n => `Hours of study and test marks of ${n} Year 10 students`, who:"student", whos:"students", xn:"Hours of study", xu:"h", yn:"Test mark", yu:"%", xs:"time spent studying", ys:"test mark",
      x:[0, 12, 1], dy:1, f:x => 64 + 4.4 * (x - 6), mr:[.8, 1.2], str:["moderate", "strong", "weak"], form:"lin", floor:0, cap:100,
      far:{ x:25, kind:"cap", why:"A mark can't be more than 100%. Studying for 25 hours is far outside the data ({lo} to {hi} hours)." },
      q:"Do students who study for longer get higher marks?" },
    { id:"plant", t:n => `Age and height of ${n} tomato plants`, who:"plant", whos:"plants", xn:"Age", xu:"weeks", yn:"Height", yu:"cm", xs:"age", ys:"height",
      x:[1, 10, 1], dy:1, f:x => 52 + 10.5 * (x - 5.5), mr:[.85, 1.15], str:["strong"], form:"lin", floor:0, cap:400,
      far:{ x:40, kind:"bend", why:"Tomato plants stop growing at about 2 metres: the line can't keep going up for ever." },
      q:"Do older tomato plants grow taller?" },
    { id:"carv", t:n => `Age and value of ${n} used cars of the same model`, who:"car", whos:"cars", xn:"Age", xu:"years", yn:"Value", yu:"$ thousand", xs:"age", ys:"value",
      x:[1, 14, 1], dy:.5, f:x => 19 - 2.2 * (x - 7), cf:x => 42 * Math.pow(.84, x), mr:[.85, 1.15], str:["strong", "moderate"], form:"lin", curve:true, floor:0, cap:80,
      far:{ x:24, kind:"floor", why:"A car can't be worth less than $0, but the line keeps going down." },
      q:"Are older cars worth less?" },
    { id:"ice", t:n => `Maximum temperature and ice creams sold at a beach kiosk on ${n} days`, who:"day", whos:"days", xn:"Maximum temperature", xu:"°C", yn:"Ice creams sold", yu:"", xs:"temperature", ys:"number of ice creams sold",
      x:[18, 38, 1], dy:1, f:x => 160 + 9.5 * (x - 28), mr:[.8, 1.2], str:["strong", "moderate"], form:"lin", floor:0, cap:600,
      far:{ x:4, kind:"floor", why:"On a 4°C day the line predicts fewer than 0 ice creams: the kiosk can't sell a negative number." },
      q:"On hotter days, does the kiosk sell more ice creams?" },
    { id:"hot", t:n => `Maximum temperature and hot drinks sold at a café on ${n} days`, who:"day", whos:"days", xn:"Maximum temperature", xu:"°C", yn:"Hot drinks sold", yu:"", xs:"temperature", ys:"number of hot drinks sold",
      x:[8, 30, 1], dy:1, f:x => 82 - 4.2 * (x - 19), mr:[.8, 1.2], str:["strong", "moderate"], form:"lin", floor:0, cap:400,
      far:{ x:46, kind:"floor", why:"At 46°C the line predicts fewer than 0 hot drinks, which can't happen." } },
    { id:"sleep", t:n => `Hours of sleep and ruler-drop catch distance for ${n} students`, who:"student", whos:"students", xn:"Sleep last night", xu:"h", yn:"Catch distance", yu:"cm", xs:"time asleep", ys:"catch distance",
      x:[5, 10, .5], dy:1, f:x => 15 - 1.9 * (x - 7.5), mr:[.8, 1.25], str:["weak", "moderate"], form:"lin", floor:1, cap:40,
      far:{ x:18, kind:"real", why:"No one sleeps 18 hours a night, and the line would predict a catch distance below 0." },
      q:"Do students who sleep less react more slowly?" },
    { id:"screen", t:n => `Screen time and sleep of ${n} Year 9 students yesterday`, who:"student", whos:"students", xn:"Screen time", xu:"h", yn:"Sleep", yu:"h", xs:"screen time", ys:"hours of sleep",
      x:[0, 7, .5], dy:.5, f:x => 8.2 - .38 * (x - 3.5), mr:[.8, 1.2], str:["moderate", "weak"], form:"lin", floor:3, cap:12,
      far:{ x:20, kind:"real", why:"20 hours of screen time in one day is far outside the data ({lo} to {hi} hours)." },
      q:"Does more screen time go with less sleep?" },
    { id:"dist", t:n => `Distance from school and travel time for ${n} students`, who:"student", whos:"students", xn:"Distance from school", xu:"km", yn:"Travel time", yu:"min", xs:"distance from school", ys:"travel time",
      x:[1, 20, 1], dy:1, f:x => 31 + 2.4 * (x - 10.5), mr:[.85, 1.15], str:["strong", "moderate"], form:"lin", floor:2, cap:150,
      far:{ x:80, kind:"bend", why:"A student 80 km away would travel a different way, on different roads: the data stops at {hi} km." } },
    { id:"fuel", t:n => `Distance driven and fuel left in the tank, read ${n} times on a trip`, who:"reading", whos:"readings", xn:"Distance driven", xu:"km", yn:"Fuel left", yu:"L", xs:"distance driven", ys:"fuel left",
      x:[0, 450, 25], dy:1, f:x => 34 - .082 * (x - 225), mr:[.9, 1.1], str:["strong"], form:"lin", floor:0, cap:70,
      far:{ x:750, kind:"floor", why:"The tank is empty before then: there can't be less than 0 L of fuel left." },
      q:"Does the fuel left go down as the car is driven?" },
    { id:"exer", t:n => `Exercise in a week and resting heart rate of ${n} adults`, who:"adult", whos:"adults", xn:"Exercise in a week", xu:"min", yn:"Resting heart rate", yu:"beats a minute", xs:"exercise in a week", ys:"resting heart rate",
      x:[0, 300, 10], dy:1, f:x => 72 - .055 * (x - 150), mr:[.8, 1.2], str:["moderate", "weak"], form:"lin", floor:40, cap:110,
      far:{ x:1200, kind:"bend", why:"A heart rate can't keep dropping for ever: 1200 minutes a week is far outside the data." } },
    { id:"price", t:n => `Price and number sold of a phone case over ${n} months`, who:"month", whos:"months", xn:"Price", xu:"$", yn:"Number sold", yu:"", xs:"price", ys:"number sold",
      x:[10, 40, 1], dy:1, f:x => 80 - 3 * (x - 25), mr:[.85, 1.15], str:["moderate", "strong"], form:"lin", floor:0, cap:300,
      far:{ x:70, kind:"floor", why:"At $70 the line predicts fewer than 0 cases sold, which can't happen." },
      q:"Does a phone case sell less when its price goes up?" },
    { id:"alt", t:n => `Height above sea level and temperature at ${n} places on a mountain walk`, who:"place", whos:"places", xn:"Height above sea level", xu:"m", yn:"Temperature", yu:"°C", xs:"height above sea level", ys:"temperature",
      x:[0, 2000, 100], dy:.5, f:x => 15 - .0068 * (x - 1000), mr:[.9, 1.1], str:["strong"], form:"lin", floor:-40, cap:45,
      far:{ x:4500, kind:"bend", why:"The walk only went up to {hi} m. Higher up the weather can be very different: far outside the data it is only a guess." },
      q:"Is it colder higher up a mountain?" },
    { id:"run", t:n => `Time running and distance run by ${n} students in a fun run`, who:"runner", whos:"runners", xn:"Time running", xu:"min", yn:"Distance", yu:"km", xs:"time running", ys:"distance run",
      x:[5, 60, 5], dy:.1, f:x => 5.4 + .175 * (x - 30), mr:[.9, 1.1], str:["strong"], form:"lin", floor:0, cap:60,
      far:{ x:300, kind:"bend", why:"No one keeps the same pace for 300 minutes: runners slow down and stop to rest." } },
    { id:"stop", t:n => `Speed and stopping distance of a car in ${n} tests`, who:"test", whos:"tests", xn:"Speed", xu:"km/h", yn:"Stopping distance", yu:"m", xs:"speed", ys:"stopping distance",
      x:[20, 110, 10], dy:1, cf:x => .21 * x + .0062 * x * x, str:["strong"], form:"curve", floor:0, cap:300,
      far:{ x:200, kind:"bend", why:"The points bend upwards: a straight line would be far too short at high speeds." },
      q:"Does a car need further to stop at higher speeds?" },
    { id:"tea", t:n => `Time since a cup of tea was made and its temperature, measured ${n} times`, who:"reading", whos:"readings", xn:"Time", xu:"min", yn:"Temperature", yu:"°C", xs:"time", ys:"temperature",
      x:[0, 44, 4], dy:1, cf:x => 22 + 70 * Math.exp(-x / 13), str:["strong"], form:"curve", floor:15, cap:100,
      far:{ x:120, kind:"bend", why:"Tea cools down to the temperature of the room and stops: it never goes below about 22°C." } },
    { id:"shoe", t:n => `Shoe size and maths test mark of ${n} Year 9 students`, who:"student", whos:"students", xn:"Shoe size", xu:"", yn:"Maths test mark", yu:"%", xs:"shoe size", ys:"maths mark",
      x:[6, 12, .5], dy:1, none:[35, 95], str:["none"], form:"lin", floor:0, cap:100 },
    { id:"tallm", t:n => `Height and spelling score of ${n} Year 8 students`, who:"student", whos:"students", xn:"Height", xu:"cm", yn:"Spelling score", yu:"out of 20", xs:"height", ys:"spelling score",
      x:[146, 182, 1], dy:1, none:[6, 20], str:["none"], form:"lin", floor:0, cap:20 },
    { id:"bday", t:n => `Day of the month each was born and catch distance for ${n} students`, who:"student", whos:"students", xn:"Day of birth", xu:"", yn:"Catch distance", yu:"cm", xs:"day of the month they were born", ys:"catch distance",
      x:[1, 31, 1], dy:1, none:[6, 26], str:["none"], form:"lin", floor:0, cap:40 }
  ];
  const BVI = {}; BV.forEach(c => { BVI[c.id] = c; });
  const unitIn = (u, v) => !u ? vs(v) : u === "$" ? "$" + vs(v) : u === "$ thousand" ? "$" + vs(v) + " thousand" : u === "°C" ? vs(v) + "°C" : u === "%" ? vs(v) + "%" : vs(v) + " " + u;
  const nameU = (n, u) => u ? `${n} (${u})` : n;
  /* the measurements' names for each axis */
  const XN = c => nameU(c.xn, c.xu), YN = c => nameU(c.yn, c.yu);

  /* ---------------- making the points ---------------- */
  const BANDS = { strong:[.86, .97], moderate:[.6, .77], weak:[.34, .5], none:[0, .14] };
  function xsFor(c, n){
    const [lo, hi, st] = c.x, k = Math.round((hi - lo) / st), out = [];
    /* spread across the range, a little bunched in the middle, at most two of the same */
    const cnt = {};
    for(let g = 0; out.length < n && g < 4000; g++){
      const u = (Math.random() + Math.random() * .6 + .2 * (g % 5) / 5) / 1.6;
      const v = r10(lo + Math.round(clamp(u, 0, 1) * k) * st), key = String(v);
      if((cnt[key] || 0) >= (n > k * .8 ? 2 : 1)) continue;
      cnt[key] = (cnt[key] || 0) + 1; out.push(v);
    }
    if(Math.min(...out) > lo + (hi - lo) * .15) out[0] = r10(lo + Math.round(rnd(0, Math.round(k * .1))) * st);
    if(Math.max(...out) < hi - (hi - lo) * .15) out[1] = r10(hi - Math.round(rnd(0, Math.round(k * .1))) * st);
    return out;
  }
  const gauss = () => { let u = 0, v = 0; while(!u) u = Math.random(); while(!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  /* points with a target strength (the line's r) or a curve; null when this try missed */
  function pointsFor(c, n, str, form){
    const xs = xsFor(c, n), dy = c.dy;
    let P;
    if(str === "none"){
      const [a, b] = c.none;
      P = xs.map(x => [x, roundTo(a + Math.random() * (b - a), dy)]);
    } else if(form === "curve"){
      const f = c.cf, ys0 = xs.map(f), yr = Math.max(...ys0) - Math.min(...ys0), s = yr * .025;
      P = xs.map((x, i) => [x, roundTo(ys0[i] + gauss() * s, dy)]);
    } else {
      const k = c.mr ? c.mr[0] + Math.random() * (c.mr[1] - c.mr[0]) : 1, f0 = c.f, xm = (c.x[0] + c.x[1]) / 2;
      const f = x => f0(xm) + (f0(x) - f0(xm)) * k;
      const sx = sdPop(xs), m = (f(xm + 1) - f(xm)), [lo, hi] = BANDS[str], rt = lo + Math.random() * (hi - lo);
      const s = Math.abs(m) * sx * Math.sqrt(1 / (rt * rt) - 1);
      P = xs.map(x => [x, roundTo(f(x) + gauss() * s, dy)]);
    }
    if(P.some(p => p[1] < c.floor || p[1] > c.cap)) return null;
    const F = fitOf(P), a = Math.abs(F.r), B = BANDS[str];
    if(form === "curve"){ const b = bendOf(P); if(b.d < .025 || b.q < .95) return null; }
    else {
      if(a < B[0] - .01 || a > B[1] + .01) return null;
      if(str !== "none" && Math.sign(F.m) !== Math.sign(c.f(c.x[1]) - c.f(c.x[0]))) return null;
      if(str !== "none" && bendOf(P).d > .03) return null;
    }
    if(new Set(P.map(p => p[0] + "," + p[1])).size < P.length - 1) return null;
    return P;
  }
  /* one point far from the pattern, somewhere in the middle of the range */
  function addOutlier(c, P){
    const F = fitOf(P), xs = P.map(p => p[0]), ys = P.map(p => p[1]), xlo = Math.min(...xs), xhi = Math.max(...xs);
    const yr = Math.max(...ys) - Math.min(...ys), st = c.x[2];
    for(let g = 0; g < 60; g++){
      const u0 = Math.random() < .5 ? .1 + Math.random() * .18 : .72 + Math.random() * .18;
      const x = r10(roundTo(xlo + (xhi - xlo) * u0, st)), side = Math.random() < .5 ? 1 : -1;
      const y = roundTo(F.m * x + F.b + side * yr * (.42 + Math.random() * .18), c.dy);
      if(y < c.floor || y > c.cap) continue;
      if(P.some(p => Math.abs(p[0] - x) < 1e-9 && Math.abs(p[1] - y) < 1e-9)) continue;
      const Q = P.concat([[x, y]]);
      if(outlierOf(Q) === Q.length - 1) return Q;
    }
    return null;
  }
  const nFor = size => size === "more" ? rnd(14, 20) : rnd(8, 12);
  const ROUND = (P, c) => P.map(([x, y]) => [r10(x), r10(roundTo(y, c.dy))]);
  /* a dataset: a context, a strength, a form; with or without an outlier */
  function makeSet(c, o){
    o = o || {};
    const n = o.n || nFor(o.size), str = o.str || pick(c.str), form = o.form || (c.form === "curve" ? "curve" : o.curve && c.curve ? "curve" : "lin");
    if(form === "curve" && !c.cf) return null;
    for(let g = 0; g < 400; g++){
      let P = pointsFor(c, o.out ? n - 1 : n, str, form);
      if(!P) continue;
      if(o.out){ P = addOutlier(c, P); if(!P) continue; }
      else if(outlierOf(P) >= 0) continue;
      return { P:ROUND(P, c), str, form };
    }
    return null;
  }

  /* ---------------- tab 1: one variable or two (the questions to sort) ---------------- */
  /* two: false = one numerical variable (grp: compared across groups, a job for box plots); ind/dep: what goes across and up */
  const QB = [
    { q:"How long do Year 9 students sleep on a school night?", two:false, v:"hours of sleep" },
    { q:"How many goals does our netball team score in a game?", two:false, v:"goals in a game" },
    { q:"What is the typical height of a Year 9 student?", two:false, v:"height" },
    { q:"How long does the bus take to get to school?", two:false, v:"travel time" },
    { q:"How much pocket money do Year 7 students get each week?", two:false, v:"pocket money" },
    { q:"Do students at Northside or Southside jump further?", two:false, grp:true, v:"the length of each jump", g:"the two schools" },
    { q:"Which brand of battery lasts longer?", two:false, grp:true, v:"hours each battery lasts", g:"the brands" },
    { q:"Do Year 8 or Year 10 students spend longer on screens?", two:false, grp:true, v:"screen time", g:"the two year groups" },
    { ctx:"study", ind:"Hours of study", dep:"Test mark", two:true, why:"the hours of study might change the mark, not the other way round" },
    { ctx:"arm", ind:"Arm span", dep:"Height", two:true, why:"we predict height FROM arm span, so arm span goes across" },
    { ctx:"ice", ind:"Temperature", dep:"Ice creams sold", two:true, why:"the temperature might change the sales; ice creams can't change the weather" },
    { ctx:"carv", ind:"Age of the car", dep:"Value", two:true, why:"a car's age might change its value; its value can't change its age" },
    { ctx:"stop", ind:"Speed", dep:"Stopping distance", two:true, why:"the speed changes the stopping distance" },
    { ctx:"screen", ind:"Screen time", dep:"Sleep", two:true, why:"we are asking whether screen time changes sleep" },
    { ctx:"alt", ind:"Height above sea level", dep:"Temperature", two:true, why:"the height might change the temperature; the temperature can't change the height" },
    { ctx:"price", ind:"Price", dep:"Number sold", two:true, why:"the shop sets the price; the number sold follows it" },
    { ctx:"sleep", ind:"Hours of sleep", dep:"Catch distance", two:true, why:"we are asking whether sleep changes reaction time" },
    { ctx:"fuel", ind:"Distance driven", dep:"Fuel left", two:true, why:"driving uses the fuel, so the distance comes first" },
    { ctx:"plant", ind:"Age of the plant", dep:"Height", two:true, why:"the plant grows as it gets older" }
  ].map(o => o.ctx ? Object.assign({ q:BVI[o.ctx].q }, o) : o);
  function sortSet(){
    const ones = shuffle(QB.filter(o => !o.two && !o.grp)), grp = shuffle(QB.filter(o => o.grp)), twos = shuffle(QB.filter(o => o.two && BVI[o.ctx].form !== "curve" && BVI[o.ctx].str[0] !== "none"));
    const set = [ones[0], grp[0], twos[0], twos[1], twos[2]];
    if(Math.random() < .5) set.push(ones[1]);
    return shuffle(set).map(o => QB.indexOf(o));
  }

  /* ---------------- tab 1: an association is not a cause (a third variable) ---------------- */
  const CZ = [
    { id:"sun", t:n => `Ice creams sold and people treated for sunburn at a beach on ${n} summer days`, who:"day", whos:"days",
      xn:"Ice creams sold", xu:"", yn:"Sunburn treated", yu:"people", zn:"Maximum temperature", zu:"°C", z:[20, 38, 1],
      fx:z => 40 + 9 * (z - 20), fy:z => 2 + .9 * (z - 20), sx:22, sy:2.2, dx:1, dy:1,
      xs:"number of ice creams sold", ys:"number of people treated for sunburn", zs:"temperature", hot:"hot, sunny days",
      ask:"Does eating ice cream cause sunburn?", no:"Ice cream doesn't cause sunburn: hot, sunny days bring more of both." },
    { id:"feet", t:n => `Foot length and spelling score of ${n} students in Years 1 to 6`, who:"student", whos:"students",
      xn:"Foot length", xu:"cm", yn:"Spelling score", yu:"out of 20", zn:"Year", zu:"", z:[1, 6, 1],
      fx:z => 16.5 + 1.25 * (z - 1), fy:z => 4 + 2.6 * (z - 1), sx:.9, sy:1.8, dx:.5, dy:1,
      xs:"foot length", ys:"spelling score", zs:"year at school", hot:"older students",
      ask:"Do bigger feet make you a better speller?", no:"Big feet don't make good spellers: older students have bigger feet AND have learnt more spelling." },
    { id:"fire", t:n => `Firefighters at ${n} grass fires and the damage done`, who:"fire", whos:"fires",
      xn:"Firefighters", xu:"", yn:"Damage", yu:"$ thousand", zn:"Area burnt", zu:"hectares", z:[2, 40, 1],
      fx:z => 6 + 1.1 * z, fy:z => 10 + 4.2 * z, sx:4, sy:16, dx:1, dy:1,
      xs:"number of firefighters", ys:"amount of damage", zs:"size of the fire", hot:"bigger fires",
      ask:"Do more firefighters cause more damage?", no:"Firefighters don't cause the damage: bigger fires need more firefighters AND do more damage." },
    { id:"rain", t:n => `Umbrellas sold and hot chocolates sold at a shopping centre on ${n} winter days`, who:"day", whos:"days",
      xn:"Umbrellas sold", xu:"", yn:"Hot chocolates sold", yu:"", zn:"Rainfall", zu:"mm", z:[0, 30, 1],
      fx:z => 4 + 1.5 * z, fy:z => 60 + 3.2 * z, sx:5, sy:12, dx:1, dy:1,
      xs:"number of umbrellas sold", ys:"number of hot chocolates sold", zs:"rainfall", hot:"wet days",
      ask:"Does buying an umbrella make people want a hot chocolate?", no:"Umbrellas don't make people buy hot chocolate: wet, cold days bring more of both." }
  ];
  const CZI = {}; CZ.forEach(c => { CZI[c.id] = c; });
  function causeSet(c, n){
    for(let g = 0; g < 300; g++){
      const [lo, hi, st] = c.z, k = Math.round((hi - lo) / st);
      const zs = Array.from({ length:n }, (v, i) => r10(lo + Math.round(((i + Math.random()) / n) * k) * st));
      const P = zs.map(z => [Math.max(0, roundTo(c.fx(z) + gauss() * c.sx, c.dx)), Math.max(0, roundTo(c.fy(z) + gauss() * c.sy, c.dy))]);
      const r = fitOf(P).r;
      if(r < .8 || r > .96) continue;
      if(fitOf(zs.map((z, i) => [z, P[i][0]])).r < .85 || fitOf(zs.map((z, i) => [z, P[i][1]])).r < .85) continue;
      return { P, Z:zs };
    }
    return null;
  }

  /* ---------------- tab 4: six small scatter plots to name ---------------- */
  /* d: description key; in a 0 to 10 square */
  const GDESC = { sp:"strong positive", sn:"strong negative", mp:"moderate positive", mn:"moderate negative", wp:"weak positive", wn:"weak negative", no:"no association", cu:"non-linear (a curve)" };
  /* a little apart from each other, so the six can be told apart by eye */
  const GB = { s:[.9, .97], m:[.66, .76], w:[.42, .52] };
  function galPoints(d, steep){
    for(let g = 0; g < 500; g++){
      const n = 14, xs = Array.from({ length:n }, (v, i) => 1 + 8 * (i + Math.random()) / n);
      let P;
      if(d === "no") P = xs.map(x => [x, 1.5 + Math.random() * 7]);
      else if(d === "cu"){ const up = Math.random() < .5; P = xs.map(x => [x, up ? 1 + 8 * Math.pow((x - 1) / 8, 2.4) + gauss() * .3 : 9 - 8 * Math.pow((x - 1) / 8, .42) + gauss() * .3]); }
      else {
        const sg = d[1] === "p" ? 1 : -1, s = (steep ? .95 : .25) * sg, B = GB[d[0]];
        const rt = B[0] + Math.random() * (B[1] - B[0]), sx = sdPop(xs), sd = Math.abs(s) * sx * Math.sqrt(1 / (rt * rt) - 1);
        P = xs.map(x => [x, 5 + s * (x - 5) + gauss() * sd]);
      }
      if(P.some(p => p[1] < -.2 || p[1] > 10.2)) continue;
      const F = fitOf(P), a = Math.abs(F.r);
      if(d === "no" && a > .12) continue;
      if(d === "cu"){ if(bendOf(P).d < .07) continue; }
      else if(d !== "no"){ const B = GB[d[0]]; if(a < B[0] || a > B[1] || Math.sign(F.m) !== (d[1] === "p" ? 1 : -1)) continue; }
      return P.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
    }
    return null;
  }
  function gallerySet(){
    /* a pair with the same direction: strong but gentle, and weak or moderate but steep (steeper is not stronger) */
    const sg = Math.random() < .5 ? "p" : "n", og = sg === "p" ? "n" : "p", weaker = "m";
    const ds = [{ d:"s" + sg, steep:false, pair:"strong" }, { d:weaker + sg, steep:true, pair:"steep" }, { d:pick(["s", "m"]) + og, steep:Math.random() < .5 }, { d:"no" }, { d:"cu" }];
    const left = ["sp", "sn", "mp", "mn", "wp", "wn"].filter(k => !ds.some(o => o.d === k));
    const lk = pick(left); ds.push({ d:lk, steep:lk[0] !== "w" && Math.random() < .5 });
    const out = shuffle(ds).map(o => { let P = null; for(let g = 0; g < 6 && !P; g++) P = galPoints(o.d, o.steep && (g < 4 || o.pair)); return Object.assign({ P }, o); });
    if(out.some(o => !o.P)) return null;
    /* the steeper one really is steeper, and the stronger one really is stronger */
    const a = fitOf(out.find(o => o.pair === "strong").P), b = fitOf(out.find(o => o.pair === "steep").P);
    if(Math.abs(b.m) < 2 * Math.abs(a.m) || Math.abs(a.r) < Math.abs(b.r) + .12) return null;
    return out;
  }

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "Mixed"], ["vars", "One or two variables?"], ["cause", "An association is not a cause"]],
    2:[["mix", "Mixed"], ["table", "From a table"], ["ours", "Our data"]],
    3:[["mix", "Mixed"], ["draw", "Draw a line of best fit"], ["outlier", "A point that doesn't fit"]],
    4:[["mix", "Mixed"], ["one", "Describe a scatter plot"], ["gallery", "Name six scatter plots"]],
    5:[["mix", "Mixed"], ["inside", "Inside the data"], ["outside", "Outside the data"], ["weak", "A weak association"], ["back", "Work backwards"]]
  };
  const linCtx = () => BV.filter(c => c.form === "lin" && c.str[0] !== "none");
  function makeQ(tab, kind, opt){
    opt = opt || {};
    const size = opt.size || "few";
    if(kind === "mix") kind = tab === 1 ? pick(["vars", "vars", "cause"]) : tab === 2 ? "table" : tab === 3 ? pick(["draw", "draw", "outlier"]) : tab === 4 ? pick(["one", "one", "gallery"]) : pick(["inside", "outside", "outside", "weak", "back"]);
    if(tab === 1 && kind === "vars"){
      const qs = sortSet(), first = qs.map(i => QB[i]).find(o => o.two), c = BVI[first.ctx], S2 = makeSet(c, { size, str:c.str[0] });
      return S2 ? { tab, kind, qs, ctx:c.id, P:S2.P, str:S2.str, form:S2.form } : null;
    }
    if(tab === 1){
      const c = opt.ctx ? CZI[opt.ctx] : pick(CZ), n = size === "more" ? rnd(16, 20) : rnd(12, 15), Z = causeSet(c, n);
      return Z ? { tab, kind:"cause", cz:c.id, P:Z.P, Z:Z.Z } : null;
    }
    if(tab === 2){
      const c = opt.ctx ? BVI[opt.ctx] : pick(BV.filter(c2 => c2.str[0] !== "none" || Math.random() < .3)), S2 = makeSet(c, { size });
      return S2 ? { tab, kind:"table", ctx:c.id, P:S2.P, str:S2.str, form:S2.form } : null;
    }
    if(tab === 3){
      const out = kind === "outlier", c = opt.ctx ? BVI[opt.ctx] : pick(linCtx().filter(c2 => !out || c2.str.includes("strong")));
      const S2 = makeSet(c, { size, out, str:out ? (c.str.includes("strong") ? "strong" : c.str[0]) : c.str.find(s => s !== "weak") || c.str[0] });
      return S2 ? { tab, kind, ctx:c.id, P:S2.P, str:S2.str, form:S2.form } : null;
    }
    if(tab === 4){
      if(kind === "gallery"){ const G2 = gallerySet(); return G2 ? { tab, kind, gal:G2 } : null; }
      const t = pick(["lin", "lin", "lin", "none", "curve", "out"]);
      let c, o = { size };
      if(t === "none") c = pick(BV.filter(c2 => c2.str[0] === "none"));
      else if(t === "curve"){ c = pick(BV.filter(c2 => c2.cf)); o.form = "curve"; o.curve = true; }
      else if(t === "out"){ c = pick(linCtx().filter(c2 => c2.str.includes("strong"))); o.str = "strong"; o.out = true; o.size = "more"; }
      else { c = pick(linCtx()); o.str = pick(c.str); }
      if(opt.ctx) c = BVI[opt.ctx];
      const S2 = makeSet(c, o);
      return S2 ? { tab, kind:"one", ctx:c.id, P:S2.P, str:S2.str, form:S2.form } : null;
    }
    /* tab 5 */
    let c = opt.ctx ? BVI[opt.ctx] : pick(linCtx().filter(c2 => c2.far)), o = { size };
    if(kind === "weak"){ if(!opt.ctx) c = pick(linCtx().filter(c2 => c2.str.includes("weak") || c2.str.includes("moderate"))); o.str = c.str.includes("weak") ? "weak" : "moderate"; o.size = "more"; }
    else o.str = c.str.includes("strong") ? "strong" : c.str[0];
    const S2 = makeSet(c, o);
    if(!S2) return null;
    const q = { tab, kind, ctx:c.id, P:S2.P, str:S2.str, form:S2.form };
    return okQ(q).ok ? q : null;
  }
  const qSig = q => q ? q.tab + "|" + q.kind + "|" + (q.ctx || q.cz || "") + "|" + (q.P ? q.P.slice(0, 3).join(";") : (q.gal || []).map(g => g.d).join(",")) : "";

  /* ---------------- working it out ---------------- */
  const niceRead = (v, st) => { const d = st >= 2 ? 1 : st >= 1 ? .5 : st >= .2 ? .1 : .01; return r10(Math.round(v / d) * d); };
  /* where to predict: a value of x between the points (not one of them), well inside the data */
  function insideX(P, c){
    const xs = P.map(p => p[0]).sort((a, b) => a - b), lo = xs[0], hi = xs[xs.length - 1], st = c.x ? c.x[2] : niceStep((hi - lo) / 10);
    const have = new Set(xs.map(String)), cand = [];
    for(let v = Math.ceil(lo / st) * st; v <= hi; v = r10(v + st)) if(v > lo + (hi - lo) * .28 && v < lo + (hi - lo) * .72 && !have.has(String(r10(v)))) cand.push(r10(v));
    if(!cand.length){ const v = r10(roundTo(lo + (hi - lo) * .5, st / 2)); return have.has(String(v)) ? r10(v + st / 2) : v; }
    return pick(cand);
  }
  function niceStep(v){ const p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1e-9)))), f = v / p; return r10((f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p); }
  /* a line of best fit as a class would draw it: the least-squares line, its gradient and intercept a little rounded */
  function eyeLine(P){
    const F = fitOf(P), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const xr = Math.max(...xs) - Math.min(...xs) || 1, yr = Math.max(...ys) - Math.min(...ys) || 1;
    const m = Number((F.m).toPrecision(2)), b = F.my - m * F.mx;
    return { m, b, r:F.r, mx:F.mx, my:F.my, xr, yr };
  }
  const yOn = (L, x) => L.m * x + L.b;
  /* how far apart two lines are over the data, as a part of the data's height */
  function lineGap(A, B, x0, x1, yr){ return Math.max(Math.abs(yOn(A, x0) - yOn(B, x0)), Math.abs(yOn(A, x1) - yOn(B, x1))) / (yr || 1); }
  const lineThrough = (p, q) => { const m = (q[1] - p[1]) / ((q[0] - p[0]) || 1e-9); return { m, b:p[1] - m * p[0] }; };
  function aboveBelow(P, L){ let a = 0, b = 0, on = 0; P.forEach(([x, y]) => { const d = y - yOn(L, x), tol = 1e-6 + Math.abs(yOn(L, x)) * 1e-9; if(d > tol) a++; else if(d < -tol) b++; else on++; }); return { a, b, on }; }
  /* the wrong lines (tab 3): joins every dot, and one straight line drawn the wrong way: first point to last,
     forced through (0, 0), sitting above the points, or through the middle but too steep */
  function candidates(P, good, Fr){
    const S2 = P.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), first = S2[0], last = S2[S2.length - 1];
    const ys = P.map(p => p[1]), yr = Math.max(...ys) - Math.min(...ys), xlo = first[0], xhi = last[0], lines = [];
    const ends = lineThrough(first, last);
    if(lineGap(ends, good, xlo, xhi, yr) > .12) lines.push({ k:"ends", L:ends });
    const mx = sum(P.map(p => p[0])) / P.length, my = sum(ys) / P.length;
    if(Fr.x0 === 0 && Fr.y0 === 0 && mx > 0){ const z = { m:my / mx, b:0 }; if(lineGap(z, good, xlo, xhi, yr) > .12) lines.push({ k:"zero", L:z }); }
    const res = P.map(p => p[1] - yOn(good, p[0])).sort((a, b) => a - b), up = res[Math.floor(res.length * .85)] + yr * .1;
    lines.push({ k:"high", L:{ m:good.m, b:good.b + up } });
    const mt = good.m * 2.3, tilt = { m:mt, b:my - mt * mx };
    if(lineGap(tilt, good, xlo, xhi, yr) > .12) lines.push({ k:"steep", L:tilt });
    const one = lines[0].k === "ends" || lines[0].k === "zero" ? (Math.random() < .7 ? lines[0] : pick(lines)) : pick(lines);
    return [{ k:"join", path:S2 }, one];
  }
  const CANDW = {
    ends:"It only joins the first and last points: the others are ignored.",
    zero:"It is forced through (0, 0): the data doesn't start there.",
    high:"It has about the right slope, but it sits above most of the points: they should be balanced above and below.",
    steep:"It goes through the middle, but it is too steep: on the left most points are above it, on the right most are below.",
    join:"Joining the dots isn't a line of best fit: it is ONE straight line through the middle of the points.",
    good:"It follows the trend through the middle: about as many points above as below, and close to them all the way along."
  };
  const CANDT = { ends:"first point to last", zero:"forced through (0, 0)", join:"joins the dots", high:"above most points", steep:"too steep", good:"through the middle" };

  /* everything a question needs, worked out once */
  function derive(q){
    const R = { q };
    if(q.tab === 4 && q.kind === "gallery"){
      R.gal = q.gal.map((g, i) => ({ d:g.d, P:g.P, L:eyeLine(g.P), letter:"ABCDEF"[i], pair:g.pair }));
      R.order = shuffle(Object.keys(GDESC).filter(k => q.gal.some(g => g.d === k)));
      return R;
    }
    const own = q.own;
    const c = own ? { id:"own", t:n => own.t || `${own.xn} and ${own.yn} of ${n} people in our class`, who:"person", whos:"people", xn:own.xn, xu:own.xu, yn:own.yn, yu:own.yu, xs:own.xn.toLowerCase(), ys:own.yn.toLowerCase(), floor:-1e9, cap:1e9, own:true }
      : q.tab === 1 && q.kind === "cause" ? CZI[q.cz] : BVI[q.ctx];
    R.c = c; R.P = q.P.map(p => p.slice()); R.n = R.P.length;
    const xs = R.P.map(p => p[0]), ys = R.P.map(p => p[1]);
    R.xlo = Math.min(...xs); R.xhi = Math.max(...xs); R.ylo = Math.min(...ys); R.yhi = Math.max(...ys);
    R.xr = R.xhi - R.xlo || 1; R.yr = R.yhi - R.ylo || 1;
    const F = fitOf(R.P); R.F = F;
    R.L = eyeLine(R.P);
    R.out = outlierOf(R.P);
    if(R.out >= 0){ R.Lwo = eyeLine(R.P.filter((p, i) => i !== R.out)); R.Fwo = fitOf(R.P.filter((p, i) => i !== R.out)); }
    const rr = R.out >= 0 ? R.Fwo.r : F.r;
    const b = bendOf(R.out >= 0 ? R.P.filter((p, i) => i !== R.out) : R.P);
    R.form = q.form === "curve" || (own && b.d >= .08 && b.q >= .85) ? "curve" : "lin";
    R.str = q.form === "curve" || R.form === "curve" ? (b.q >= .9 ? "strong" : "moderate") : strengthOf(rr);
    R.dir = R.str === "none" ? "none" : rr > 0 ? "pos" : "neg";
    if(R.form === "curve"){ const s = R.P.slice().sort((p, q2) => p[0] - q2[0]); R.dir = s[s.length - 1][1] > s[0][1] ? "pos" : "neg"; }
    { const nx = p => (p[0] - F.mx) / R.xr, ny = p => (p[1] - F.my) / R.yr; let bd = 1e9; R.pick = 0; R.P.forEach((p, i) => { if(i === R.out) return; const d = Math.hypot(nx(p), ny(p)); if(d < bd){ bd = d; R.pick = i; } }); }
    R.fr = frameOf(R.P);
    if(q.tab === 1 && q.kind === "vars") R.qs = q.qs.map(i => QB[i]);
    if(q.tab === 1 && q.kind === "cause"){ R.Z = q.Z.slice(); R.zlo = Math.min(...R.Z); R.zhi = Math.max(...R.Z); }
    if(q.tab === 3){
      const z0 = R.xlo >= 0 && R.ylo >= 0 && R.xlo <= R.xr * .9 && R.ylo <= R.yr * .9;
      R.cands = shuffle(candidates(R.P, R.L, z0 ? { x0:0, y0:0 } : R.fr).concat([{ k:"good", L:R.L }]));
      if(R.cands.some(cd => cd.k === "zero")) R.fr = frameOf(R.P, { zero:true });
      R.cands.forEach((cd, i) => { cd.letter = "ABC"[i]; });
      /* the class's line starts flat through the middle */
      R.start = { m:0, b:R.L.my };
    }
    if(q.tab === 5){
      const st = c.x ? c.x[2] : niceStep(R.xr / 8);
      if(q.kind === "back"){
        const ys = R.fr.ys, tst = ys >= 10 ? ys / 2 : ys >= 2 ? 1 : ys / 2;
        const ty = r10(roundTo(yOn(R.L, R.xlo + R.xr * (.35 + Math.random() * .3)), tst));
        R.ty = ty; R.tx = (ty - R.L.b) / R.L.m;
      } else {
        R.xin = insideX(R.P, c.x ? c : { x:[R.xlo, R.xhi, st] });
        R.yin = yOn(R.L, R.xin);
        if(q.kind === "outside" || q.kind === "inside"){
          const far = c.far ? c.far.x : r10(R.xhi + R.xr * 1.6);
          R.xfar = far; R.yfar = yOn(R.L, far);
        }
      }
      /* how spread the points are near the prediction */
      const xc = q.kind === "back" ? R.tx : R.xin, near = R.P.filter(p => Math.abs(p[0] - xc) <= R.xr * .16);
      R.near = near.length >= 2 ? near : R.P.slice().sort((p, q2) => Math.abs(p[0] - xc) - Math.abs(q2[0] - xc)).slice(0, 3);
      R.spread = [Math.min(...R.near.map(p => p[1])), Math.max(...R.near.map(p => p[1]))];
    }
    return R;
  }
  /* is this question fit to ask? */
  function okQ(q){
    if(!q) return { ok:false };
    if(q.tab === 4 && q.kind === "gallery") return { ok:q.gal && q.gal.length === 6 && q.gal.every(g => g.P) };
    if(!q.P || q.P.length < 5) return { ok:false, why:"too few points" };
    if(q.tab === 5){
      const R = derive(q);
      if(q.kind === "back") return { ok:isFinite(R.tx) && R.tx > R.xlo && R.tx < R.xhi && Math.abs(R.L.m) > 1e-9 };
      if(q.kind === "outside" && !(R.xfar > R.xhi || R.xfar < R.xlo)) return { ok:false };
      return { ok:R.xin > R.xlo && R.xin < R.xhi };
    }
    return { ok:true };
  }
  const DEFQ = {
    1:() => fallback(1, "vars", "study"),
    2:() => fallback(2, "table", "arm"),
    3:() => fallback(3, "draw", "arm"),
    4:() => fallback(4, "one", "ice"),
    5:() => fallback(5, "outside", "study")
  };
  function fallback(tab, kind, ctx){
    for(let g = 0; g < 40; g++){ const q = makeQ(tab, kind, { ctx, size:"few" }); if(q && okQ(q).ok) return q; }
    for(let g = 0; g < 200; g++){ const q = makeQ(tab, "mix", { size:"few" }); if(q && okQ(q).ok) return q; }
    return null;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", size:"few", pred:true, mist:true, count:true, stick:true, mean:false, eq:false, outl:true, why:true, sent:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, picks:[], tv:[], ac:[], plotted:1, miss:null, line:null, locked:[], sel:-1, gm:[], chip:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const DIRW = { pos:"positive", neg:"negative", none:"no" };
  const FORMW = { lin:"linear", curve:"non-linear" };
  const uin = (c, which, v) => unitIn(which === "x" ? c.xu : c.yu, v);
  /* a point in words: across, then up */
  const ptW = (c, p) => `${c.xs} ${uin(c, "x", p[0])}, ${c.ys} ${uin(c, "y", p[1])}`;
  const ptN = p => `(${vs(p[0])}, ${vs(p[1])})`;
  /* a read-off value: about, to the scale's sensible accuracy */
  const readY = (R, y) => niceRead(y, R.fr.ys), readX = (R, x) => niceRead(x, R.fr.xs);
  const describeW = R => R.dir === "none" ? "no association" : `a ${R.str} ${DIRW[R.dir]} ${FORMW[R.form]} association`;
  const fillLH = (s, R) => String(s || "").replace(/\{lo\}/g, vs(R.xlo)).replace(/\{hi\}/g, vs(R.xhi));
  /* the reasons a prediction can be wrong, and which apply to this one */
  const WHY = [
    ["outside", "It is outside the data: the pattern may not carry on"],
    ["weak", "A weak association: the points are spread far from the line"],
    ["small", "A small sample: a few more points could move the line"],
    ["out", "An outlier pulls the line away from the rest"],
    ["curve", "The relationship bends: a straight line doesn't fit"],
    ["cause", "An association doesn't mean one causes the other"]
  ];
  function whyHits(R){
    const q = R.q, h = {};
    if(q.kind === "outside") h.outside = true;
    if(R.str === "weak" || R.str === "none") h.weak = true;
    if(R.n <= 10) h.small = true;
    if(R.out >= 0) h.out = true;
    if(R.form === "curve") h.curve = true;
    return h;
  }
  return {
      get $(){ return $; },
      get BANDS(){ return BANDS; },
      get BV(){ return BV; },
      get BVI(){ return BVI; },
      get CANDT(){ return CANDT; },
      get CANDW(){ return CANDW; },
      get CZ(){ return CZ; },
      get CZI(){ return CZI; },
      get DEFQ(){ return DEFQ; },
      get DIRW(){ return DIRW; },
      get FORMW(){ return FORMW; },
      get GB(){ return GB; },
      get GDESC(){ return GDESC; },
      get HIDE(){ return HIDE; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get QB(){ return QB; },
      get ROUND(){ return ROUND; },
      get S(){ return S; },
      get STRW(){ return STRW; },
      get WHY(){ return WHY; },
      get WORD(){ return WORD; },
      get XN(){ return XN; },
      get YN(){ return YN; },
      get aboveBelow(){ return aboveBelow; },
      get addOutlier(){ return addOutlier; },
      get axisFor(){ return axisFor; },
      get bendOf(){ return bendOf; },
      get candidates(){ return candidates; },
      get cap(){ return cap; },
      get causeSet(){ return causeSet; },
      get clamp(){ return clamp; },
      get derive(){ return derive; },
      get describeW(){ return describeW; },
      get ease(){ return ease; },
      get eyeLine(){ return eyeLine; },
      get fallback(){ return fallback; },
      get fillLH(){ return fillLH; },
      get fitOf(){ return fitOf; },
      get frameOf(){ return frameOf; },
      get galPoints(){ return galPoints; },
      get gallerySet(){ return gallerySet; },
      get gauss(){ return gauss; },
      get insideX(){ return insideX; },
      get isInt(){ return isInt; },
      get lerp(){ return lerp; },
      get linCtx(){ return linCtx; },
      get lineGap(){ return lineGap; },
      get lineThrough(){ return lineThrough; },
      get listAnd(){ return listAnd; },
      get makeQ(){ return makeQ; },
      get makeSet(){ return makeSet; },
      get mean(){ return mean; },
      get nFor(){ return nFor; },
      get nameU(){ return nameU; },
      get niceRead(){ return niceRead; },
      get niceStep(){ return niceStep; },
      get okQ(){ return okQ; },
      get outlierOf(){ return outlierOf; },
      get pick(){ return pick; },
      get pointsFor(){ return pointsFor; },
      get pos(){ return pos; },
      get ptN(){ return ptN; },
      get ptW(){ return ptW; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get readX(){ return readX; },
      get readY(){ return readY; },
      get reduceMotion(){ return reduceMotion; },
      get rnd(){ return rnd; },
      get roundTo(){ return roundTo; },
      get save(){ return save; },
      get sdPop(){ return sdPop; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sortSet(){ return sortSet; },
      get strengthOf(){ return strengthOf; },
      get sum(){ return sum; },
      get uin(){ return uin; },
      get unitIn(){ return unitIn; },
      get vs(){ return vs; },
      get whyHits(){ return whyHits; },
      get word(){ return word; },
      get xsFor(){ return xsFor; },
      get yOn(){ return yOn; }
  };
})(HOOK);
  /* =====================================================================
     THE PICTURES (tools/data-b-quiz/pics.js) — shared by the four Data
     Analysis B quizzes (on the question card, sized by CSS) and the Two
     Variables worksheet creator (printed in mm: o.mm = the width in
     millimetres). A scatter plot on a grid (its scales, a zigzag when a
     scale doesn't start at 0, the axis names with units), with lines,
     guides, bands and marks drawn on it; a small scatter plot (for a
     choice of pictures); and the table of pairs. Colours by role, as the
     teaching tool: dots blue, the line of best fit orange, a line of the
     student's own pink, inside the data green, outside it amber, red when
     it is impossible. The same geometry (PX.geom) places the inputs that
     are drawn on a scatter plot: plotting, a line by two handles, a point
     to pick.
     ===================================================================== */
  const PX = (() => {
    const MIN = "−";
    const r10 = x => Math.round(x * 1e9) / 1e9;
    const nf = x => { const r = Math.round(x * 100) / 100; let t = Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2);
      if(Math.abs(r) >= 10000) t = t.replace(/\B(?=(\d{3})+(?!\d))/g, ","); return t.replace("-", MIN); };
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const tw = (s, fs) => String(s).length * fs * .58;
    let uid = 0;
    /* the smallest steps that fit: the grid's small squares (a whole number of them in each labelled step) */
    /* small squares are 1, 2 or 5 (or 2.5 for a grid only to look at) of something: never 1.25 */
    const mant = v => r10(v / Math.pow(10, Math.floor(Math.log10(v) + 1e-9)));
    function minorOf(st, span, max, o){
      o = o || {};
      for(const k of o.ks || [10, 5, 4, 2, 1]){
        const v = r10(st / k); if(v < 1e-9) continue;
        if(![1, 2, 5].concat(o.strict ? [] : [2.5]).includes(mant(v))) continue;
        if(span / v <= (max || 40)) return v;
      }
      return st;
    }
    /* where everything goes: the box of the plot, and data to pixels and back */
    function geom(o){
      const fr = o.fr, W = o.W || 440, H = o.H || 320, fs = o.fs || 12.5;
      let wy = 0;
      for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) wy = Math.max(wy, tw(nf(v), fs));
      const nameF = fs * 1.02, L = Math.max(34, wy + 10 + (o.yn ? nameF + 8 : 0)), Rr = 16, T = o.top != null ? o.top : 12, B = 22 + (o.xn ? nameF + 10 : 0);
      const bx = L, by = T, bw = W - L - Rr, bh = H - T - B;
      const X = x => bx + (x - fr.x0) / (fr.x1 - fr.x0) * bw, Y = y => by + bh - (y - fr.y0) / (fr.y1 - fr.y0) * bh;
      const ix = px => fr.x0 + (px - bx) / bw * (fr.x1 - fr.x0), iy = py => fr.y0 + (by + bh - py) / bh * (fr.y1 - fr.y0);
      const mx = o.mx || minorOf(fr.xs, fr.x1 - fr.x0, o.fine ? 40 : 30), my = o.my || minorOf(fr.ys, fr.y1 - fr.y0, o.fine ? 30 : 24);
      return { W, H, fs, nameF, bx, by, bw, bh, X, Y, ix, iy, mx, my, fr };
    }
    /* a line y = mx + b cut to the box (and to [xa, xb]) */
    function clipLine(G, m, b, xa, xb){
      const fr = G.fr; let a = Math.max(fr.x0, xa != null ? xa : fr.x0), z = Math.min(fr.x1, xb != null ? xb : fr.x1);
      if(Math.abs(m) > 1e-12){
        const xA = (fr.y0 - b) / m, xB = (fr.y1 - b) / m, lo = Math.min(xA, xB), hi = Math.max(xA, xB);
        a = Math.max(a, lo); z = Math.min(z, hi);
      } else if(b < fr.y0 || b > fr.y1) return null;
      if(z - a <= 1e-9) return null;
      return [a, m * a + b, z, m * z + b];
    }
    const zig = (x, y, horiz) => horiz ? `<path class="sxZig" d="M${x - 7} ${y} l3 -5 l4 10 l4 -10 l3 5"/>` : `<path class="sxZig" d="M${x} ${y + 7} l-5 -3 l10 -4 l-10 -4 l5 -3"/>`;
    /* the plane: the grid, the axes with their scales and names */
    function plane(G, o){
      const fr = G.fr, { bx, by, bw, bh, X, Y, fs } = G;
      let s = "";
      if(o.grid !== false){
        if(o.minor !== false){
          for(let v = Math.ceil(fr.x0 / G.mx - 1e-9) * G.mx; v <= fr.x1 + 1e-9; v = r10(v + G.mx)) s += `<line class="sxG2" x1="${X(v).toFixed(1)}" y1="${by}" x2="${X(v).toFixed(1)}" y2="${by + bh}"/>`;
          for(let v = Math.ceil(fr.y0 / G.my - 1e-9) * G.my; v <= fr.y1 + 1e-9; v = r10(v + G.my)) s += `<line class="sxG2" x1="${bx}" y1="${Y(v).toFixed(1)}" x2="${bx + bw}" y2="${Y(v).toFixed(1)}"/>`;
        }
        for(let v = Math.ceil(fr.x0 / fr.xs - 1e-9) * fr.xs; v <= fr.x1 + 1e-9; v = r10(v + fr.xs)) s += `<line class="sxG" x1="${X(v).toFixed(1)}" y1="${by}" x2="${X(v).toFixed(1)}" y2="${by + bh}"/>`;
        for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) s += `<line class="sxG" x1="${bx}" y1="${Y(v).toFixed(1)}" x2="${bx + bw}" y2="${Y(v).toFixed(1)}"/>`;
      }
      if(o.axes === false) return s;   /* a blank grid: the student draws the axes and chooses the scales */
      s += `<line class="sxAx" x1="${bx}" y1="${by + bh}" x2="${bx + bw + 6}" y2="${by + bh}"/><line class="sxAx" x1="${bx}" y1="${by + bh}" x2="${bx}" y2="${by - 6}"/>`;
      if(fr.x0 > 0 && o.zig !== false) s += zig(bx + 12, by + bh, true);
      if(fr.y0 > 0 && o.zig !== false) s += zig(bx, by + bh - 18, false);
      if(o.scales !== false){
        for(let v = Math.ceil(fr.x0 / fr.xs - 1e-9) * fr.xs; v <= fr.x1 + 1e-9; v = r10(v + fr.xs)) s += `<line class="sxTk" x1="${X(v).toFixed(1)}" y1="${by + bh}" x2="${X(v).toFixed(1)}" y2="${by + bh + 5}"/><text class="sxN" x="${X(v).toFixed(1)}" y="${by + bh + fs + 6}" text-anchor="middle" font-size="${fs}">${nf(v)}</text>`;
        for(let v = Math.ceil(fr.y0 / fr.ys - 1e-9) * fr.ys; v <= fr.y1 + 1e-9; v = r10(v + fr.ys)) s += `<line class="sxTk" x1="${bx - 5}" y1="${Y(v).toFixed(1)}" x2="${bx}" y2="${Y(v).toFixed(1)}"/><text class="sxN" x="${bx - 8}" y="${(Y(v) + fs * .36).toFixed(1)}" text-anchor="end" font-size="${fs}">${nf(v)}</text>`;
      }
      if(o.xn) s += `<text class="sxName" x="${(bx + bw / 2).toFixed(1)}" y="${(by + bh + fs + 6 + G.nameF + 8).toFixed(1)}" text-anchor="middle" font-size="${G.nameF.toFixed(1)}">${esc(o.xn)}</text>`;
      if(o.yn){ const yx = G.nameF * .85, yy = by + bh / 2; s += `<text class="sxName" x="${yx.toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="middle" font-size="${G.nameF.toFixed(1)}" transform="rotate(-90 ${yx.toFixed(1)} ${yy.toFixed(1)})">${esc(o.yn)}</text>`; }
      return s;
    }
    /* a small label in a white pill, placed where it covers nothing */
    function pill(x, y, h, c, fs){ const w = tw(h, fs) + 10; return { svg:`<g class="sxPill"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - fs * .82).toFixed(1)}" width="${w.toFixed(1)}" height="${(fs * 1.5).toFixed(1)}" rx="${(fs * .7).toFixed(1)}" stroke="${c}"/><text x="${x.toFixed(1)}" y="${(y + fs * .35).toFixed(1)}" text-anchor="middle" font-size="${fs}" fill="${c}">${esc(h)}</text></g>`, box:[x - w / 2, y - fs * .82, x + w / 2, y + fs * .68] }; }
    const hit = (a, b) => !(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]);
    /* o: { P, fr, xn, yn, W, H, mm, lines:[{ m, b, xa, xb, c, w, dash, lab, k }], paths:[{ pts, c, dash, lab }], vbands:[{ xa, xb, fill, lab, lc }],
            guides:[{ x, y, c, back }], marks:[{ x, y, c, lab }], ring:{ i, c }, cols:[per point], hollow:[{ x, y, c }], big (bigger dots), aria } */
    function scatter(o){
      const G = geom(o), fr = G.fr, { bx, by, bw, bh, X, Y } = G, id = "sxc" + (++uid);
      const P = o.P || [], n = P.length, r = o.r || Math.max(3.4, Math.min(6, Math.sqrt(bw * bh / Math.max(1, n)) * .1)) * (o.big ? 1.15 : 1);
      let s = `<svg class="pxPic sxPic${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${G.W} ${G.H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * G.H / G.W).toFixed(1)}mm"` : ""} role="img" aria-label="${esc(o.aria || "a scatter plot")}">`;
      s += `<defs><clipPath id="${id}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}"/></clipPath></defs>`;
      (o.vbands || []).forEach(v => { const a = Math.max(fr.x0, v.xa), z = Math.min(fr.x1, v.xb); if(z > a) s += `<rect x="${X(a).toFixed(1)}" y="${by}" width="${(X(z) - X(a)).toFixed(1)}" height="${bh}" fill="${v.fill}"/>`; });
      (o.hbands || []).forEach(v => { const a = Math.max(fr.y0, v.ya), z = Math.min(fr.y1, v.yb); if(z > a) s += `<rect x="${bx}" y="${Y(z).toFixed(1)}" width="${bw}" height="${(Y(a) - Y(z)).toFixed(1)}" fill="${v.fill}"/>`; });
      s += plane(G, o);
      const boxes = [], labs = [];
      P.forEach(p => boxes.push([X(p[0]) - r, Y(p[1]) - r, X(p[0]) + r, Y(p[1]) + r]));
      let lines = "";
      (o.paths || []).forEach(pa => { const d = pa.pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(" ");
        lines += `<path d="${d}" fill="none" stroke="${pa.c}" stroke-width="${pa.w || 2.4}" stroke-linejoin="round"${pa.dash ? ` stroke-dasharray="${pa.dash}"` : ""} clip-path="url(#${id})"/>`;
        if(pa.lab) labs.push({ h:pa.lab, c:pa.c, cand:pa.pts.slice(1, -1).concat(pa.pts).map(p => [X(p[0]), Y(p[1]) - 13]) }); });
      (o.lines || []).forEach(L => {
        const cl = clipLine(G, L.m, L.b, L.xa, L.xb); if(!cl) return;
        lines += `<line x1="${X(cl[0]).toFixed(1)}" y1="${Y(cl[1]).toFixed(1)}" x2="${X(cl[2]).toFixed(1)}" y2="${Y(cl[3]).toFixed(1)}" stroke="${L.c}" stroke-width="${L.w || 2.6}" stroke-linecap="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""} clip-path="url(#${id})"${L.k ? ` data-k="${L.k}"` : ""}/>`;
        if(L.lab){ const cand = []; [.88, .74, .6, .26, .12, .46, .95, .05].forEach(t => { const x = cl[0] + (cl[2] - cl[0]) * t, y = L.m * x + L.b; cand.push([X(x), Y(y) - 13], [X(x), Y(y) + 15]); }); labs.push({ h:L.lab, c:L.c, cand }); }
      });
      (o.guides || []).forEach(g => {
        const x = X(g.x), y = Y(g.y), c = g.c || "#15803d";
        lines += `<path d="M${x.toFixed(1)} ${(by + bh).toFixed(1)} V${y.toFixed(1)} H${bx}" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
        if(g.lab !== false) lines += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}"/>`;
      });
      s += lines;
      (o.vbands || []).forEach(v => { if(v.lab){ const a = Math.max(fr.x0, v.xa), z = Math.min(fr.x1, v.xb); if(z > a) labs.push({ h:v.lab, c:v.lc || "#334155", cand:[[ (X(a) + X(z)) / 2, by + 13 ], [ (X(a) + X(z)) / 2, by + 32 ]], small:true }); } });
      P.forEach((p, i) => {
        const c = o.cols ? o.cols[i] : "#2563eb", ring = o.ring && o.ring.i === i;
        s += `<circle class="sxDot" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${r.toFixed(1)}" fill="${c}"${o.dotK ? ` data-i="${i}"` : ""}/>`;
        if(ring) s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${(r + 4.5).toFixed(1)}" fill="none" stroke="${o.ring.c || "#db2777"}" stroke-width="2.6"/>`;
      });
      (o.hollow || []).forEach(h => { s += `<circle cx="${X(h.x).toFixed(1)}" cy="${Y(h.y).toFixed(1)}" r="${(r + 1).toFixed(1)}" fill="none" stroke="${h.c || "#15803d"}" stroke-width="2.4"${h.dash ? ` stroke-dasharray="3 2"` : ""}/>`; });
      (o.marks || []).forEach(m => { const x = X(m.x), y = Y(m.y), c = m.c || "#c2410c";
        s += `<path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x - 7} ${y + 7} L${x + 7} ${y - 7}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
        if(m.lab) labs.push({ h:m.lab, c, cand:[[x, y - 17], [x, y + 21], [x + tw(m.lab, 12) / 2 + 12, y], [x - tw(m.lab, 12) / 2 - 12, y]] }); });
      /* labels: the first spot that covers no dot and no other label, inside the box */
      labs.forEach(L => {
        const fs = L.small ? 11 : 12.5;
        let best = null;
        for(const [x, y] of L.cand){ const pl = pill(x, y, L.h, L.c, fs), b = pl.box;
          if(b[0] < bx + 2 || b[2] > bx + bw - 2 || b[1] < by - 2 || b[3] > by + bh + 2) continue;
          if(boxes.some(q => hit(q, b))) continue; best = pl; break; }
        if(!best){ const [x, y] = L.cand[0]; best = pill(Math.max(bx + tw(L.h, fs) / 2 + 8, Math.min(bx + bw - tw(L.h, fs) / 2 - 8, x)), Math.max(by + 10, Math.min(by + bh - 8, y)), L.h, L.c, fs); }
        boxes.push(best.box); s += best.svg;
      });
      return s + `</svg>`;
    }
    /* a small scatter plot in a 0 to 10 square: for a choice of pictures */
    function mini(P, o){
      o = o || {};
      const W = o.W || 150, H = o.H || 112, l = 10, b = H - 10, t = 8, rr = W - 8, X = x => l + x / 10 * (rr - l), Y = y => b - y / 10 * (b - t);
      let s = `<svg class="pxPic sxMini" viewBox="0 0 ${W} ${H}"${o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : ""} role="img" aria-label="${esc(o.aria || "a small scatter plot")}"><path d="M${l} ${t - 2} V${b} H${rr + 2}" fill="none" class="sxAx"/>`;
      if(o.line){ const L = o.line, x0 = .2, x1 = 9.8; s += `<line x1="${X(x0)}" y1="${Y(L.m * x0 + L.b)}" x2="${X(x1)}" y2="${Y(L.m * x1 + L.b)}" stroke="${o.lc || "#c2410c"}" stroke-width="2.2"/>`; }
      P.forEach(p => { s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(Math.max(-.3, Math.min(10.3, p[1]))).toFixed(1)}" r="${o.r || 3.4}" fill="#2563eb"/>`; });
      return s + `</svg>`;
    }
    /* the pairs in a table: across (x) on top, up (y) underneath; two tables when there are many */
    function table(c, P, o){
      o = o || {};
      const nm = (n, u) => u ? `${n} (${u})` : n;
      const row = (Q, lab, k) => `<tr><th>${esc(lab)}</th>${Q.map((p, i) => `<td${o.hi != null && o.hi === p ? ` class="hi"` : ""}>${nf(p[k])}</td>`).join("")}</tr>`;
      const one = Q => `<table class="sxT">${row(Q, nm(c.xn, c.xu), 0)}${row(Q, nm(c.yn, c.yu), 1)}</table>`;
      if(P.length > (o.max || 8)){ const h = Math.ceil(P.length / 2); return `<div class="sxTs">${one(P.slice(0, h))}${one(P.slice(h))}</div>`; }
      return `<div class="sxTs">${one(P)}</div>`;
    }
    return { geom, scatter, mini, table, nf, clipLine, minorOf };
  })();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
const TV = ENG.tv;
const { vs, unitIn, XN, YN, fitOf, eyeLine, yOn, aboveBelow, lineThrough, frameOf, niceRead, BV, BVI, CZ, CZI, QB, GDESC, CANDW, CANDT, strengthOf, outlierOf } = TV;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const V = x => vs(x);
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
/* a value with its unit, as the tool writes it: 160 cm, $20, 38°C, 72% */
const uin = (c, which, v) => unitIn(which === "x" ? c.xu : c.yu, v);
/* the unit after an answer box ($ goes in front, so it is left off: the box says "$") */
const unitAfter = u => !u ? "" : u === "$" ? "" : u === "$ thousand" ? "thousand dollars" : u === "°C" ? "°C" : u;
const unitBefore = u => u === "$" || u === "$ thousand" ? "$" : "";
const POSS = n => n + (/s$/i.test(n) ? "'" : "'s");
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMES = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily"];

/* =====================================================================
   QUESTIONS — the data comes from the teaching tool's own makeQ and its
   working from its own derive, so the answer and the model agree. An
   item: { cat, eng, mq (the tool's question, or null), R (the tool's
   derive of it, kept so the model draws the same lines and letters),
   stop (the step the model stops at before checking), set (the tool's
   settings for the model), maskV, hideNums, q (the question), pic (the
   data as a picture or table), lines (the answer line, with @F0@
   boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.mq ? "tv" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
  hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide }; }
/* one box: { ans, dp (null = exactly), tol (right within this much: a reading from a graph), slips:[{ x, msg }], unit (the context's unit) } */
function ONE(o){
  const tol = o.tol || 0;
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > tol + 1e-9);
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keep(o.slips), alt:[], int:!!o.int };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre.trim()}</span> ` : ""}${unitBefore(u)}@F0@${UNIT(o.post != null ? o.post : unitAfter(u))}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes with labels */
function TWO(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, dp:o.dp == null ? null : o.dp, tol:null, slips:keep((o.slips || [])[i], a), alt:[] }));
  /* long labels (mean stopping distance =) get a line each, or the boxes are squeezed */
  const lines = (o.labs[0] + o.labs[1]).length > 22 ? [`<span class="ansW">${o.labs[0]}</span> @F0@`, `<span class="ansW">${o.labs[1]}</span> @F1@`]
    : [`<span class="ansW">${o.labs[0]}</span> @F0@ <span class="ansW sep">${o.labs[1]}</span> @F1@`];
  return itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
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
/* a sentence with gaps: o.tpl has @G0@, @G1@…; o.gaps = [{ opts, ok }] (the choices stay in the order given) */
function GAPS(o){
  return itemOf(o, [], stepOf(o.cat, "gaps", { gaps:o.gaps, tpl:o.tpl, why:o.why }));
}
/* plot the pairs: o.P (every pair, in the table's order), o.given (the ones plotted already), o.fr, o.mx, o.my */
function PLOT(o){
  const f = { P:o.P, given:o.given || [], fr:o.fr, xn:o.xn, yn:o.yn, mx:o.mx, my:o.my, readout:!!o.readout, showRight:true };
  return itemOf(o, [], stepOf(o.cat, "plot", { fields:[f], why:o.why }));
}
/* draw a line of best fit: two handles at xa and xb; o.best = a line of best fit to compare with; o.count = the count above and below shown as it moves */
function LINE(o){
  const f = { P:o.P, fr:o.fr, xn:o.xn, yn:o.yn, xa:o.xa, xb:o.xb, best:o.best, count:!!o.count, out:o.out == null ? -1 : o.out, my0:o.my0, c:o.c };
  return itemOf(o, [], stepOf(o.cat, "line", { fields:[f], why:o.why }));
}
/* pick a point: o.ans = its index */
function PICK(o){
  const f = { P:o.P, fr:o.fr, xn:o.xn, yn:o.yn, ans:o.ans };
  return itemOf(o, [], stepOf(o.cat, "pick", { fields:[f], why:o.why }));
}
/* make a tool question that passes the tool's own check and the test: { q, R } */
function gen(tab, kind, test, opt){
  for(let t = 0; t < 120; t++){
    const q = TV.makeQ(tab, kind, opt || {});
    if(!q || !TV.okQ(q).ok) continue;
    const R = TV.derive(q);
    if(test && !test(q, R)) continue;
    return { q, R };
  }
  return null;
}
/* the tool's settings for the model: no votes (they need the class), the common mistakes, the sentence at the end */
const tvSet = (tab, o) => Object.assign({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", size:"few", pred:false, mist:true, count:true, stick:true, mean:false, eq:false, outl:true, why:true, sent:true }, o || {});
/* the scatter plot of a question, as the tool draws its frame */
/* a plain plot (no options) is the same picture as the model's first step: marked so the quiz can show it once */
const scat = (R, o) => { const h = PX.scatter(Object.assign({ P:R.P, fr:R.fr, xn:XN(R.c), yn:YN(R.c), aria:`a scatter plot of ${R.c.ys} against ${R.c.xs}` }, o || {})); return o ? h : h.replace("<svg ", '<svg data-same="1" '); };
const ctxLine = R => cap(R.c.t(R.n)) + ".";
const DIRW = { pos:"positive", neg:"negative", none:"no" };
const FORMW = { lin:"linear", curve:"non-linear" };
/* lines with a meaning, for pictures: the good line (as the tool draws it) and its usual mistakes */
const COLC = ["#0891b2", "#9333ea", "#ca8a04", "#db2777"];
function wrongLine(R, k){
  const P = R.P, L = R.L, S2 = P.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), first = S2[0], last = S2[S2.length - 1];
  const ys = P.map(p => p[1]), yr = Math.max(...ys) - Math.min(...ys), mx = L.mx, my = L.my;
  if(k === "ends") return lineThrough(first, last);
  if(k === "zero") return { m:my / mx, b:0 };
  if(k === "high"){ const res = P.map(p => p[1] - yOn(L, p[0])).sort((a, b) => a - b); return { m:L.m, b:L.b + res[Math.floor(res.length * .85)] + yr * .1 }; }
  if(k === "low"){ const res = P.map(p => p[1] - yOn(L, p[0])).sort((a, b) => a - b); return { m:L.m, b:L.b + res[Math.floor(res.length * .15)] - yr * .1 }; }
  if(k === "steep"){ const m = L.m * 2.3; return { m, b:my - m * mx }; }
  if(k === "flat"){ const m = L.m * .25; return { m, b:my - m * mx }; }
  return L;
}
const lineGapR = (A, R) => Math.max(Math.abs(yOn(A, R.xlo) - yOn(R.L, R.xlo)), Math.abs(yOn(A, R.xhi) - yOn(R.L, R.xhi))) / (R.yr || 1);
/* a frame whose small squares put every point on a crossing: rounds the points to the grid (for plotting and reading exactly).
   The values are friendly: whole steps of 1, 2 or 5 of something. At Sweet every point sits on a labelled line or halfway
   between two, so a point is read without counting small squares. */
function onGrid(P, o){
  o = o || {};
  const fo = o.zero ? { zero:true } : {}, fr = frameOf(P, fo), sw = o.lv === "sweet";
  const mo = { strict:true, ks:sw ? [2, 1] : [10, 5, 2, 1] };
  const mx = PX.minorOf(fr.xs, fr.x1 - fr.x0, o.maxX || 25, mo), my = PX.minorOf(fr.ys, fr.y1 - fr.y0, o.maxY || 20, mo);
  const Q = [], xs = new Set();
  P.forEach(([x, y]) => { const a = r10(Math.round(x / mx) * mx), b = r10(Math.round(y / my) * my); if(a < fr.x0 || a > fr.x1 || b < fr.y0 || b > fr.y1) return; if(xs.has(a)) return; xs.add(a); Q.push([a, b]); });
  /* the rounded points must keep the same frame (the model draws the same axes) */
  const f2 = frameOf(Q, fo);
  if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(f2[k] - fr[k]) > 1e-9)) return null;
  return { P:Q, fr, mx, my };
}

/* =====================================================================
   VARIABLES AND CAUSE (the tool's tab 1: one variable or two, which goes
   across, an association that is not a cause)
   ===================================================================== */
const whoOf = o => o.ctx ? BVI[o.ctx] : null;
/* a sorting question for the model, and the bank's questions it does NOT use (so the model is a worked example, not the answer) */
function varsModel(){
  const g = gen(1, "vars"); if(!g) return null;
  const used = new Set(g.R.qs.map(o => o.q));
  return { g, pool:QB.filter(o => !used.has(o.q)) };
}
const ONE_OPTS = ["One numerical variable: one measurement of each", "One numerical variable, compared between groups", "Two numerical variables: a pair of measurements of each"];
function oneWhy(o){
  if(o.two){ const c = whoOf(o); return `Each ${c.who} gives a <b>pair</b> of measurements: ${lc(o.ind)} and ${lc(o.dep)}. That is two numerical variables, shown on a scatter plot.`; }
  if(o.grp) return `One measurement of each (${o.v}), compared across ${o.g}: that is still <b>one</b> numerical variable, shown as box plots side by side.`;
  return `One measurement of each: ${o.v}. That is <b>one</b> numerical variable, shown on a dot plot or histogram.`;
}
function vcOne(L, kind){
  const M = varsModel(); if(!M) return null;
  let pool = M.pool;
  if(L === "sweet") pool = pool.filter(o => !o.grp);
  if(kind) pool = pool.filter(o => kind === "two" ? o.two : kind === "grp" ? o.grp : !o.two && !o.grp);
  const o = pick(pool); if(!o) return null;
  const opts = L === "sweet" ? [ONE_OPTS[0], ONE_OPTS[2]] : ONE_OPTS.slice();
  const right = opts.indexOf(o.two ? ONE_OPTS[2] : o.grp ? ONE_OPTS[1] : ONE_OPTS[0]);
  return MC({ cat:"bv-one", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`A class wants to answer this question: <span class="qQ">“${o.q}”</span> What data do they need?`, opts, right, keep:true, two:true,
    why:() => oneWhy(o) });
}
function vcAcross(L, mode){
  const M = varsModel(); if(!M) return null;
  const o = pick(M.pool.filter(x => x.two)); if(!o) return null;
  const nm = cap(o.ind), dm = cap(o.dep);
  const why = () => `<b>${nm}</b> goes across: it is the independent variable, the one that might explain or predict the other (${o.why}). ${dm} goes up: the dependent variable.`;
  if(mode === "dep") return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which is the dependent variable: the one that goes <b>up</b> the vertical axis?`, opts:[dm, nm, "It doesn't matter which way round"], two:true,
    why:() => `<b>${dm}</b> goes up: it is the dependent variable, the one being explained or predicted. ${nm} goes across (${o.why}).` });
  if(mode === "why") return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which variable should go across, on the horizontal axis, and why?`,
    opts:[`${nm}, because ${o.why}`, `${dm}, because it is the result we are interested in`, `${dm}, because its numbers are bigger`, "Either: it doesn't matter which way round"], two:true, why });
  return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which variable goes <b>across</b>, on the horizontal axis?`, opts:L === "sweet" ? [nm, dm] : [nm, dm, "It doesn't matter which way round"], row:L === "sweet", two:L !== "sweet", why });
}
function vcGraph(L, kind){
  const M = varsModel(); if(!M) return null;
  let pool = M.pool;
  if(L === "sweet") pool = pool.filter(o => !o.grp);
  if(kind) pool = pool.filter(o => kind === "grp" ? o.grp : kind === "two" ? o.two : !o.two && !o.grp);
  const o = pick(pool); if(!o) return null;
  const opts = ["A scatter plot", "A dot plot or a histogram", "Box plots side by side, on one scale"];
  const right = o.two ? 0 : o.grp ? 2 : 1;
  return MC({ cat:"bv-graph", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`<span class="qQ">“${o.q}”</span> Which graph would show the data for this question best?`, opts, right, keep:true, two:true,
    why:() => o.two ? `Each ${whoOf(o).who} gives a pair (${lc(o.ind)} and ${lc(o.dep)}): one dot each on <b>a scatter plot</b>.`
      : o.grp ? `One measurement (${o.v}) compared across ${o.g}: <b>box plots side by side</b> on one scale compare the groups' centres and spreads.`
      : `One measurement of each (${o.v}): <b>a dot plot or histogram</b> shows how it varies.` });
}
/* read a dot: data on the grid's crossings, so it reads exactly */
function gridSet(test, opt, lv){
  for(let t = 0; t < 80; t++){
    const g = gen(2, "table", (q, R) => R.c.str[0] !== "none" && (!test || test(q, R)), Object.assign({ size:"few" }, opt || {}));
    if(!g) continue;
    const og = onGrid(g.q.P, { lv }); if(!og || og.P.length < 5) continue;
    const q = Object.assign({}, g.q, { P:og.P }), R = TV.derive(q);
    if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(R.fr[k] - og.fr[k]) > 1e-9)) continue;
    return { q, R, mx:og.mx, my:og.my };
  }
  return null;
}
function vcDot(L, typed){
  const D = gridSet(null, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P;
  /* a dot near the middle, not the first (the model reads the first one as its example) */
  const order = P.map((p, i) => i).filter(i => i > 0).sort((a, b) => Math.abs(P[a][0] - (R.xlo + R.xhi) / 2) - Math.abs(P[b][0] - (R.xlo + R.xhi) / 2));
  const i = order[rnd(0, Math.min(2, order.length - 1))], [x, y] = P[i];
  const pic = scat(R, { ring:{ i, c:"#db2777" }, mx:D.mx, my:D.my, fine:true });
  const base = { cat:"bv-dot", mq:q, R, set:tvSet(2), stop:"last", pic };
  if(typed){
    const askY = Math.random() < .6, ans = askY ? y : x, other = askY ? x : y;
    return ONE(Object.assign(base, { q:`Each dot is one ${c.who}. Read the <b>${askY ? c.ys : c.xs}</b> of the ringed ${c.who} from the graph.`, ans, tol:(askY ? D.my : D.mx) * .5, unit:askY ? c.yu : c.xu,
      slips:[{ x:other, msg:`That is the ${askY ? c.xs : c.ys}. The ${askY ? `${c.ys} is read on the vertical axis: go across from the dot` : `${c.xs} is read on the horizontal axis: go down from the dot`}.` }],
      why:() => `Go ${askY ? "across from the dot to the vertical axis" : "down from the dot to the horizontal axis"}: the ${askY ? c.ys : c.xs} is <b>${uin(c, askY ? "y" : "x", ans)}</b>.` }));
  }
  const W2 = (a, b) => `${cap(c.xs)} ${uin(c, "x", a)}, ${c.ys} ${uin(c, "y", b)}`;
  const far = P.map((p, j) => j).filter(j => j !== i && Math.abs(P[j][0] - x) > R.xr * .3 && Math.abs(P[j][1] - y) > R.yr * .2);
  const yOff = P.map(p => p[1]).filter(v => Math.abs(v - y) >= D.my * 2);
  const opts = distinct([W2(x, y), W2(y, x), yOff.length ? W2(x, pick(yOff)) : W2(x, r10(y + D.my * 3)), far.length ? W2(...P[pick(far)]) : W2(r10(x + D.mx * 4), y)]);
  if(opts.length < 4) return null;
  return MC(Object.assign(base, { q:`Each dot is one ${c.who}. Which pair does the ringed dot show?`, opts, two:true,
    why:() => `Go down from the dot to read the ${c.xs} (across): ${uin(c, "x", x)}. Go across to read the ${c.ys} (up): ${uin(c, "y", y)}. So <b>${W2(x, y)}</b>.` }));
}
/* an association that is not a cause */
const THIRD_D = { sun:["the day of the week", "the price of an ice cream"], feet:["the colour of their shoes", "the month they were born"], fire:["the colour of the fire trucks", "the day of the week"], rain:["the price of an umbrella", "the time of day"] };
const causeQ = () => gen(1, "cause");
const causeIntro = R => `${ctxLine(R)} Each dot is one ${R.c.who}.`;
function vcAssoc(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-assoc", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} <b>${c.ask}</b>`, opts:[`No: they are associated, but the ${c.zs} affects both`, "Yes: the points go up together, so one causes the other", "Yes: the association is strong", "No: there is no association"], two:true,
    why:() => `${c.no} The scatter plot shows a strong association, but an association is not a cause: a third variable, the <b>${c.zs}</b>, goes with both.` });
}
function vcThird(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c, d = THIRD_D[c.id] || ["the day of the week", "the weather"];
  return MC({ cat:"bv-third", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} The ${c.xs} and the ${c.ys} are associated. Which <b>third variable</b> could explain it?`, opts:[`The ${c.zs}`, cap(d[0]), cap(d[1]), `The ${c.xs}`], two:true,
    why:() => `${c.no} As the <b>${c.zs}</b> goes up, the ${c.xs} goes up and so does the ${c.ys}. (The ${c.xs} is one of the two variables, not a third.)` });
}
function vcSent(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c, three = [c.zs, c.xs, c.ys].slice().sort();
  return GAPS({ cat:"bv-cause", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} ${c.ask} Complete the sentence.`,
    tpl:`The ${c.xs} and the ${c.ys} are @G0@, but one @G1@ the other: the @G2@ affects both.`,
    gaps:[{ opts:["associated", "not associated"], ok:"associated" }, { opts:["causes", "doesn't cause"], ok:"doesn't cause" }, { opts:three, ok:c.zs }],
    why:() => `The ${c.xs} and the ${c.ys} are <b>associated</b>, but one <b>doesn't cause</b> the other: the <b>${c.zs}</b> affects both. ${c.no}` });
}
/* "tends to": an association, not a rule, and not a cause */
function vcTends(L){
  const g = gen(4, "one", (q, R) => R.form === "lin" && R.out < 0 && (R.str === "strong" || R.str === "moderate") && R.c.q); if(!g) return null;
  const { q, R } = g, c = R.c, up = R.dir === "pos", tw = up ? "increase" : "decrease", big = up ? "larger" : "smaller";
  return MC({ cat:"bv-tends", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R),
    q:`${ctxLine(R)} What does the scatter plot show?`,
    opts:[`As the ${c.xs} increases, the ${c.ys} tends to ${tw}`, `The ${c.xs} causes the ${c.ys} to ${tw}`, `Every ${c.who} with a larger ${c.xs} has a ${big} ${c.ys}`, `There is no association between them`], two:true,
    why:() => `The points go ${up ? "up" : "down"} from left to right, but not every one does: the ${c.ys} <b>tends to ${tw}</b>. A scatter plot shows an association; on its own it can't show that one causes the other.` });
}
function vcDesign(L){
  const M = varsModel(); if(!M) return null;
  const two = pick(M.pool.filter(o => o.two)), ones = shuffle(M.pool.filter(o => !o.two && (L !== "sweet" && L !== "mild" || !o.grp)));
  if(!two || ones.length < 3) return null;
  const others = L === "medium" || L === "spicy" ? [ones.find(o => o.grp) || ones[0]].concat(ones.filter(o => !o.grp).slice(0, 2)) : ones.slice(0, 3);
  const c = whoOf(two);
  return MC({ cat:"bv-design", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`Which question needs <b>two</b> numerical variables (a pair of measurements of each person or thing)?`, opts:[two.q].concat(others.map(o => o.q)),
    why:() => `<b>“${two.q}”</b> needs a pair for each ${c.who}: ${lc(two.ind)} and ${lc(two.dep)}. The others measure one thing${others.some(o => o.grp) ? " (one of them compares groups, which is still one variable)" : ""}.` });
}
const TESTC = ["study", "sleep", "screen", "exer", "price"];
function vcTest(L){
  const c = BVI[pick(TESTC)];
  return MC({ cat:"bv-test",
    q:`A scatter plot shows that the ${c.xs} and the ${c.ys} are associated. How could you find out whether the ${c.xs} <b>causes</b> a change in the ${c.ys}?`,
    opts:[`An experiment: change the ${c.xs} on purpose, keep everything else the same, and compare the ${c.ys}`, "Collect more of the same data: a strong enough association proves a cause", "Draw a steeper line of best fit", "Ask people whether they think it is a cause"], two:true,
    why:() => `Data that was just collected can only show an association: something else could be behind it. To test a cause, <b>change one variable on purpose and keep everything else the same</b> (a fair test), then see whether the other changes.` });
}
/* spot the mistake */
function vcMis(L, kind){
  const nm = pick(NAMES);
  kind = kind || pick(["cause", "grp", "axes"]);
  if(kind === "cause"){
    const g = causeQ(); if(!g) return null;
    const { q, R } = g, c = R.c;
    return MC({ cat:"bv-mis", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
      q:`${causeIntro(R)} ${nm} wrote: <span class="qQ">“This shows that the ${c.xs} makes the ${c.ys} go up.”</span> What is wrong?`,
      opts:[`It only shows an association: the ${c.zs} could make both go up`, "Nothing: the points go up together", "The association is negative, not positive", "There are too few points to show anything"], two:true,
      why:() => `The scatter plot shows that they are associated, not that one causes the other. ${c.no}` });
  }
  if(kind === "grp"){
    const o = pick(QB.filter(x => x.grp));
    return MC({ cat:"bv-mis",
      q:`${nm} plans to draw a scatter plot to answer <span class="qQ">“${o.q}”</span> What is wrong with the plan?`,
      opts:[`Only one numerical variable is measured (${o.v}), compared between groups: use box plots side by side`, "Nothing: a scatter plot can show any data", "The groups should go up the vertical axis", "A scatter plot needs at least 20 points"], two:true,
      why:() => `A scatter plot needs a pair of numbers for each person or thing. Here there is one measurement (${o.v}) compared across ${o.g}: <b>box plots side by side</b> on one scale.` });
  }
  const o = pick(QB.filter(x => x.two)), nmI = lc(o.ind), nmD = lc(o.dep);
  return MC({ cat:"bv-mis",
    q:`${nm} drew a scatter plot for <span class="qQ">“${o.q}”</span> with the ${nmD} across and the ${nmI} up. What should change, and why?`,
    opts:[`Swap them: the ${nmI} goes across, because ${o.why}`, "Nothing: the variable with the bigger numbers goes up", "Nothing: join the dots so the pattern is clearer", "Use a column graph instead"], two:true,
    why:() => `The independent variable (${nmI}) goes across and the dependent variable (${nmD}) goes up: ${o.why}.` });
}
/* a third variable in a story with no data */
const THIRDS = [
  { g:"pop", s:"In towns across Australia, the more libraries a town has, the more crimes are reported there.", z:"The number of people who live in the town", d:["The number of books borrowed", "How long the libraries are open", "The colour of the library cards"] },
  { g:"pop", s:"Towns with more churches also have more cafés.", z:"The number of people who live in the town", d:["The age of the churches", "The price of a coffee", "The size of the cafés"] },
  { g:"cold", s:"In the weeks when more heaters are sold, more people are off work with a cold.", z:"The cold winter weather", d:["The price of the heaters", "The number of heater shops", "How long a cold lasts"] },
  { g:"sun", s:"On days when the school shop sells more hats, more students go to the sick bay with sunburn.", z:"Hot, sunny weather", d:["The colour of the hats", "The price of the hats", "The day of the week"] },
  { g:"sun", s:"On summer days when more ice blocks are sold at the beach, more swimmers are rescued by the lifesavers.", z:"Hot weather: more people go to the beach and swim", d:["The flavour of the ice blocks", "The price of an ice block", "The colour of the lifesavers' flags"] },
  { g:"age", s:"Students in the primary school with longer arms tend to get higher scores in a times-tables test.", z:"Their age (older students have longer arms and know more tables)", d:["Their arm span", "The month the test was held", "Their shoe size"] },
  { g:"age", s:"In a primary school, students with bigger feet tend to have neater handwriting.", z:"Their age (older students have bigger feet and more practice at writing)", d:["The brand of their shoes", "The pen they write with", "The size of their desk"] },
  { g:"rain", s:"In the weeks when more umbrellas are sold, more car crashes are reported.", z:"Rainy weather", d:["The colour of the umbrellas", "The price of an umbrella", "The number of car parks"] }
];
/* two on one paper never share a third variable (two "the number of people in the town" in a row teach nothing new) */
let lastThirdG = "";
function vcThirdNew(L){
  const T = pick(THIRDS.filter(t => t.g !== lastThirdG)); lastThirdG = T.g;
  return MC({ cat:"bv-third", q:`${T.s} This is an association, not a cause. Which <b>third variable</b> could explain it?`, opts:[T.z].concat(T.d), two:true,
    why:() => `<b>${T.z}</b> goes with both: it makes both of them go up together. Neither one causes the other.` });
}

/* =====================================================================
   SCATTER PLOTS AND LINES OF BEST FIT (the tool's tabs 2 and 3: plot it,
   the line of best fit, outliers)
   ===================================================================== */
const ptN = p => `(${V(p[0])}, ${V(p[1])})`;
/* n pairs spread across the range, on the grid's crossings */
function plotSet(n, test, lv){
  for(let t = 0; t < 60; t++){
    const g = gen(2, "table", (q, R) => R.c.str[0] !== "none", { size:"few" }); if(!g) continue;
    const S2 = g.q.P.slice().sort((a, b) => a[0] - b[0]);
    const pickN = S2.length <= n ? S2 : Array.from({ length:n }, (v, i) => S2[Math.round(i * (S2.length - 1) / (n - 1))]);
    const og = onGrid(shuffle(pickN), { lv }); if(!og || og.P.length !== n) continue;
    const q = Object.assign({}, g.q, { P:og.P }), R = TV.derive(q);
    if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(R.fr[k] - og.fr[k]) > 1e-9)) continue;
    if(test && !test(R)) continue;
    return { q, R, mx:og.mx, my:og.my };
  }
  return null;
}
function slPlot(L){
  const n = { sweet:4, mild:5, medium:6, spicy:7 }[L];
  const want = L === "sweet" ? R => R.fr.x0 === 0 && R.fr.y0 === 0 : L === "medium" || L === "spicy" ? R => R.fr.x0 > 0 || R.fr.y0 > 0 : null;
  const D = plotSet(n, want, L) || plotSet(n, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P, given = L === "sweet" ? [0] : [];
  const brk = R.fr.x0 > 0 || R.fr.y0 > 0;
  return PLOT({ cat:"bv-plot", mq:q, R, set:tvSet(2), stop:"first", P, given, fr:R.fr, xn:XN(c), yn:YN(c), mx:D.mx, my:D.my, readout:L === "sweet" || L === "mild",
    pic:PX.table(c, P, { hi:L === "sweet" ? P[0] : null }),
    q:`${ctxLine(R)} Plot ${given.length ? "the other" : "the"} ${wordN(n - given.length)} pairs from the table on the grid.${given.length ? " The first pair is plotted for you." : ""}${brk && L !== "sweet" ? " A zigzag shows a scale that doesn't start at 0." : ""}`,
    why:() => `Each pair is one dot: find the ${c.xs} across, then go up to the ${c.ys}. ${P.filter((p, i) => !given.includes(i)).map(ptN).join(", ")}.` });
}
function slRead(L){
  const D = gridSet(null, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P;
  const cand = P.map((p, i) => i).filter(i => i > 0);
  const i = pick(cand), [x, y] = P[i], askY = Math.random() < .55, ans = askY ? y : x;
  return ONE({ cat:"bv-read", mq:q, R, set:tvSet(2), stop:"last", pic:scat(R, { ring:{ i, c:"#db2777" }, mx:D.mx, my:D.my, fine:true }),
    q:`${ctxLine(R)} Read the <b>${askY ? c.ys : c.xs}</b> of the ringed ${c.who} from the graph.`, ans, tol:(askY ? D.my : D.mx) * .5, unit:askY ? c.yu : c.xu,
    slips:[{ x:askY ? x : y, msg:`That is the ${askY ? c.xs : c.ys}: the ${askY ? `${c.ys} is read up the vertical axis` : `${c.xs} is read along the horizontal axis`}.` }],
    why:() => `${askY ? "Go across from the dot to the vertical axis" : "Go down from the dot to the horizontal axis"}: <b>${uin(c, askY ? "y" : "x", ans)}</b>.` });
}
function slAxes(L, mode){
  if(mode === "zig"){
    const g = gen(2, "table", (q, R) => R.fr.y0 > 0 || R.fr.x0 > 0); if(!g) return null;
    const { R } = g, c = R.c, onY = R.fr.y0 > 0 && (R.fr.x0 === 0 || Math.random() < .5), st = onY ? R.fr.y0 : R.fr.x0;
    return MC({ cat:"bv-axes", pic:scat(R), q:`${ctxLine(R)} Why is there a zigzag on the ${onY ? "vertical" : "horizontal"} axis?`,
      opts:[`The scale doesn't start at 0: the gap from 0 to ${V(st)} has been left out`, "There is an outlier on that axis", "Some of the data is missing", "The scale goes up in uneven steps"], two:true,
      why:() => `The ${onY ? c.ys : c.xs} values are all well above 0, so the scale starts at <b>${V(st)}</b>. The zigzag shows the gap; starting at 0 would squash the dots into one corner.` });
  }
  const g = gen(2, "table", (q, R) => R.c.str[0] !== "none"); if(!g) return null;
  const { R } = g, c = R.c, fr = R.fr, onX = Math.random() < .5;
  const a0 = onX ? fr.x0 : fr.y0, a1 = onX ? fr.x1 : fr.y1, st = onX ? fr.xs : fr.ys, lo = onX ? R.xlo : R.ylo, hi = onX ? R.xhi : R.yhi, u = onX ? c.xu : c.yu, nm = onX ? c.xs : c.ys;
  const S = (a, b, s, z) => `${V(a)} to ${V(b)}, in steps of ${V(s)}${z ? ", with a zigzag" : ""}`;
  const opts = [S(a0, a1, st, a0 > 0)];
  /* a start above the smallest value, or an end below the largest: they leave a value off */
  const above = r10(Math.floor(lo / st + 1 + 1e-9) * st), below = r10(Math.ceil(hi / st - 1 - 1e-9) * st);
  opts.push(a0 > 0 ? S(0, a1, st, false) : S(above, a1, st, true));
  opts.push(S(a0, a1, r10(st / 10), a0 > 0));
  opts.push(S(a0, below, st, a0 > 0));
  if(distinct(opts).length < 4) return null;
  return MC({ cat:"bv-axes", q:`${ctxLine(R)} The ${nm} values go from ${uin(c, onX ? "x" : "y", lo)} to ${uin(c, onX ? "x" : "y", hi)}. Which scale is best for the <b>${onX ? "horizontal" : "vertical"}</b> axis?`, opts, two:true,
    why:() => `The scale must cover every value (${V(lo)} to ${V(hi)}) in about 5 to 10 equal steps: <b>${opts[0]}</b>.` + (a0 > 0 ? ` Starting at 0 would squash the dots into a corner, so it starts at ${V(a0)} with a zigzag to show the gap.` : "") });
}
/* the lines on a picture: the tool's candidates (tab 3), lettered */
const candPic = (R, o) => {
  const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04, lines = [], paths = [];
  R.cands.forEach((cd, j) => {
    if(cd.path) paths.push({ pts:cd.path, c:COLC[j], lab:cd.letter, w:2.4 });
    else lines.push({ m:cd.L.m, b:cd.L.b, xa:cd.k === "zero" ? 0 : x0, xb:x1, c:COLC[j], lab:cd.letter, w:2.6 });
  });
  return scat(R, Object.assign({ lines, paths }, o || {}));
};
function slBest(L){
  const g = gen(3, "draw"); if(!g) return null;
  const { q, R } = g, good = R.cands.find(cd => cd.k === "good");
  return MC({ cat:"bv-best", mq:q, R, set:tvSet(3), stop:"plots", pic:candPic(R),
    q:`${ctxLine(R)} Which is the best line of best fit: A, B or C?`, opts:R.cands.map(cd => "Line " + cd.letter), right:R.cands.indexOf(good), keep:true, row:true,
    why:() => `<b>${good.letter}</b> follows the trend through the middle: about as many points above it as below. ` + R.cands.filter(cd => cd !== good).map(cd => `${cd.letter}: ${CANDW[cd.k]}`).join(" ") });
}
/* the lines in a 0 to 10 square, for a small picture */
const toMini = (R, L) => { const dx = R.fr.x1 - R.fr.x0, dy = R.fr.y1 - R.fr.y0; return { m:L.m * dx / dy, b:(L.m * R.fr.x0 + L.b - R.fr.y0) * 10 / dy }; };
const miniP = R => R.P.map(([x, y]) => [(x - R.fr.x0) / (R.fr.x1 - R.fr.x0) * 10, (y - R.fr.y0) / (R.fr.y1 - R.fr.y0) * 10]);
const WRONG = { high:"it sits above most of the points", low:"it sits below most of the points", steep:"it is too steep", flat:"it is too flat", ends:"it only joins the first and last points" };
function slBestPics(L){
  const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) return null;
  const { q, R } = g, ks = shuffle(["high", "low", "steep", "flat", "ends"].filter(k => lineGapR(wrongLine(R, k), R) > .15)).slice(0, 3);
  if(ks.length < 3) return null;
  const MP = miniP(R), all = ["good"].concat(ks);
  const opts = all.map(k => PX.mini(MP, { line:toMini(R, k === "good" ? R.L : wrongLine(R, k)), aria:"a scatter plot with a line" }));
  const it = MC({ cat:"bv-best", mq:q, R, set:tvSet(3), stop:"plots", q:`${ctxLine(R)} Which picture shows the best line of best fit?`, opts, pics:true,
    why:() => `The best line follows the trend through the middle, with about as many points above it as below. In the others, ${ks.map(k => WRONG[k]).join("; ")}.` });
  return it;
}
const WHYS = { join:"It joins the dots: it should be one straight line", ends:"It just joins the first and last points", high:"Most of the points are below it", low:"Most of the points are above it", steep:"It is too steep for the trend", flat:"It is too flat for the trend" };
const WHYW = { join:CANDW.join, ends:CANDW.ends, high:CANDW.high, low:"It has about the right slope, but it sits below most of the points: they should be balanced above and below.", steep:CANDW.steep, flat:"It goes through the middle, but it is too flat: on the left most points are below it, on the right most are above (or the other way round)." };
function slWhy(L){
  const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) return null;
  const { q, R } = g;
  const ks = ["join", "ends", "high", "low", "steep", "flat"].filter(k => k === "join" || lineGapR(wrongLine(R, k), R) > .15);
  const k = pick(ks);
  const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
  const pic = k === "join" ? scat(R, { paths:[{ pts:R.P.slice().sort((a, b) => a[0] - b[0]), c:"#db2777", w:2.6 }] }) : scat(R, { lines:[{ m:wrongLine(R, k).m, b:wrongLine(R, k).b, xa:x0, xb:x1, c:"#db2777", w:3 }] });
  const clash = { ends:["steep", "flat"], high:["low"], low:["high"], steep:["flat", "ends"], flat:["steep", "ends"], join:[] }[k];
  const others = shuffle(Object.keys(WHYS).filter(j => j !== k && !clash.includes(j))).slice(0, 3);
  return MC({ cat:"bv-why", mq:q, R, set:tvSet(3), stop:"plots", pic, q:`${ctxLine(R)} Someone drew this as a line of best fit. What is wrong with it?`,
    opts:[WHYS[k]].concat(others.map(j => WHYS[j])), two:true, why:() => WHYW[k] });
}
/* a line, and no point sitting on it */
function lineClear(R, Lx){ return R.P.every(([x, y]) => Math.abs(y - yOn(Lx, x)) > R.yr * .025); }
function slCount(L){
  for(let t = 0; t < 30; t++){
    const g = gen(3, "draw", (q, R) => R.n <= 10 && (R.str === "strong" || R.str === "moderate")); if(!g) continue;
    const { q, R } = g, k = pick(["good", "high", "low"]), Lx = k === "good" ? R.L : wrongLine(R, k);
    if(!lineClear(R, Lx)) continue;
    const ab = aboveBelow(R.P, Lx), x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    return ONE({ cat:"bv-bal", mq:q, R, set:tvSet(3), stop:"plots", pic:scat(R, { lines:[{ m:Lx.m, b:Lx.b, xa:x0, xb:x1, c:"#db2777", w:3 }] }),
      q:`${ctxLine(R)} How many points are <b>above</b> the line?`, ans:ab.a, int:true, slips:[{ x:ab.b, msg:"That's the number below the line." }],
      why:() => `${ab.a} above and ${ab.b} below.` + (Math.abs(ab.a - ab.b) <= 2 ? " About balanced: a good line of best fit." : ` Not balanced: a line of best fit would move ${ab.a > ab.b ? "up" : "down"}.`) });
  }
  return null;
}
function slBal(L){
  for(let t = 0; t < 30; t++){
    const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) continue;
    const { q, R } = g, k = pick(["good", "high", "low", "steep"]), Lx = k === "good" ? R.L : wrongLine(R, k);
    if(!lineClear(R, Lx) || (k !== "good" && lineGapR(Lx, R) < .15)) continue;
    const ab = aboveBelow(R.P, Lx), x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    if(k === "good" && Math.abs(ab.a - ab.b) > 2) continue;
    if(k === "steep" && Math.abs(ab.a - ab.b) > 3) continue;
    if((k === "high" && ab.a > ab.b - 3) || (k === "low" && ab.b > ab.a - 3)) continue;
    const opts = ["Yes: it is balanced and follows the trend", "No: most points are below it; move it down", "No: most points are above it; move it up", "No: balanced, but too steep for the trend"];
    return MC({ cat:"bv-bal", mq:q, R, set:tvSet(3), stop:"plots", pic:scat(R, { lines:[{ m:Lx.m, b:Lx.b, xa:x0, xb:x1, c:"#db2777", w:3 }] }),
      q:`${ctxLine(R)} This line has ${ab.a} ${ab.a === 1 ? "point" : "points"} above it and ${ab.b} below. Is it a good line of best fit?`, opts, right:{ good:0, high:1, low:2, steep:3 }[k], keep:true, two:true,
      why:() => ({ good:"The points are balanced above and below, and the line follows the trend: a good line of best fit.", high:"Most points are below it: move it down until they balance.",
        low:"Most points are above it: move it up until they balance.", steep:"Balanced is not enough: on the left most points are above it and on the right most are below. Make it less steep so it follows the trend." })[k] });
  }
  return null;
}
function slDraw(L){
  let g;
  if(L === "spicy") g = gen(5, "weak", (q, R) => R.out < 0) || gen(3, "draw");
  else g = gen(3, "draw", (q, R) => L === "medium" ? R.str !== "weak" : R.str === "strong");
  if(!g) return null;
  const { q, R } = g, c = R.c, fr = R.fr;
  const xa = r10(fr.x0 + (fr.x1 - fr.x0) * .12), xb = r10(fr.x0 + (fr.x1 - fr.x0) * .88);
  const mq = q.tab === 3 ? q : null;
  return LINE({ cat:"bv-draw", mq, R:mq ? R : null, set:tvSet(3), stop:"plots", P:R.P, fr, xn:XN(c), yn:YN(c), xa, xb, best:R.L, count:L === "sweet" || L === "mild", my0:R.L.my, c,
    q:`${ctxLine(R)} Draw a line of best fit by eye: move the line until it follows the trend through the middle of the points.`,
    why:() => `A line of best fit follows the trend through the middle of the points: about as many above it as below, and close to them all the way along.` });
}
function slOut(L){
  const g = gen(3, "outlier"); if(!g) return null;
  const { q, R } = g, c = R.c, o = R.P[R.out];
  return PICK({ cat:"bv-out", mq:q, R, set:tvSet(3), stop:"plots", P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), ans:R.out,
    q:`${ctxLine(R)} One point doesn't fit the pattern of the others: it is an <b>outlier</b>. Click it.`,
    why:() => `<b>${ptN(o)}</b> is far from the pattern of the rest: the others follow a line, and it sits well ${o[1] > yOn(R.Lwo, o[0]) ? "above" : "below"} it.` });
}
function slOutLine(L){
  for(let t = 0; t < 20; t++){
    const g = gen(3, "outlier"); if(!g) continue;
    const { q, R } = g, W = eyeLine(R.P), Wo = R.Lwo;
    if(lineGapR(W, Object.assign({}, R, { L:Wo })) < .06) continue;
    const withFirst = Math.random() < .5, x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    const A = withFirst ? W : Wo, B = withFirst ? Wo : W;
    return MC({ cat:"bv-outline", mq:q, R, set:tvSet(3), stop:"out",
      pic:scat(R, { ring:{ i:R.out, c:"#db2777" }, lines:[{ m:A.m, b:A.b, xa:x0, xb:x1, c:COLC[0], lab:"A", w:2.6 }, { m:B.m, b:B.b, xa:x0, xb:x1, c:COLC[1], lab:"B", w:2.6 }] }),
      q:`${ctxLine(R)} The ringed point is an outlier. Two lines of best fit were drawn: one using every point, and one leaving the outlier out. Which line used every point, <b>including</b> the outlier?`,
      opts:["Line A", "Line B"], right:withFirst ? 0 : 1, keep:true, row:true,
      why:() => `An outlier pulls a line of best fit towards it. Line <b>${withFirst ? "A" : "B"}</b> is pulled towards the ringed point; the other follows the rest of the points closely.` });
  }
  return null;
}
function slOutKeep(L){
  const g = gen(3, "outlier"); if(!g) return null;
  const { q, R } = g;
  return MC({ cat:"bv-outline", mq:q, R, set:tvSet(3), stop:"without", pic:scat(R, { ring:{ i:R.out, c:"#db2777" } }),
    q:`${ctxLine(R)} The ringed point is an outlier. Should it be left out when the line of best fit is drawn?`,
    opts:["Only if it is a mistake (measured or written down wrong); if it is real, keep it and say that it is there", "Yes, always: it spoils the line", "No: a line of best fit must go through every point", "Yes, but only if it is the biggest value"], two:true,
    why:() => `Leave an outlier out only if it is a <b>mistake</b>. If it is real, it is part of the data: keep it, and say that it pulls the line towards it.` });
}
function slMean(L){
  for(let t = 0; t < 20; t++){
    const D = plotSet(rnd(5, 6), R => R.P.every(p => Number.isInteger(p[0]) && Number.isInteger(p[1]))); if(!D) continue;
    const { R } = D, c = R.c, P = R.P, n = P.length;
    const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    const q3 = Object.assign({}, D.q, { tab:3, kind:"draw" }), R3 = TV.derive(q3);
    const med = a => { const s = a.slice().sort((x, y) => x - y), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
    return TWO({ cat:"bv-mean", mq:q3, R:R3, set:tvSet(3, { mean:true }), stop:"good", pic:PX.table(c, P),
      q:`${ctxLine(R)} A good line of best fit passes close to the <b>mean point</b>: the mean of each variable. Work out the mean point, to 1 decimal place.`,
      labs:[`mean ${c.xs} =`, `mean ${c.ys} =`], ans:[rd(mx, 1), rd(my, 1)], dp:1,
      slips:[[{ x:rd(med(P.map(p => p[0])), 1), msg:"That's the median. The mean is the total divided by how many." }], [{ x:rd(med(P.map(p => p[1])), 1), msg:"That's the median. The mean is the total divided by how many." }]],
      why:() => `Mean ${c.xs}: ${P.map(p => V(p[0])).join(" + ")} = ${V(P.reduce((s, p) => s + p[0], 0))}, ÷ ${n} ≈ <b>${V(rd(mx, 1))}</b>. Mean ${c.ys}: ${V(P.reduce((s, p) => s + p[1], 0))} ÷ ${n} ≈ <b>${V(rd(my, 1))}</b>.` });
  }
  return null;
}

/* =====================================================================
   DESCRIBE AND PREDICT (the tool's tabs 4 and 5: direction, strength
   and form; predicting from a line of best fit inside and outside the
   data)
   ===================================================================== */
const one4 = test => gen(4, "one", test);
const dirTxt = (R, c) => R.dir === "none" ? `As the ${c.xs} increases, the ${c.ys} doesn't tend to go up or down: <b>no association</b>.` : `As the ${c.xs} increases, the ${c.ys} tends to ${R.dir === "pos" ? "increase" : "decrease"}: <b>${DIRW[R.dir]}</b>.`;
const STRT = { strong:"The points are close to a line: <b>strong</b>.", moderate:"The points follow a line, but with some spread: <b>moderate</b>.", weak:"There is a pattern, but the points are loosely spread: <b>weak</b>.", none:"There is no pattern up or down: <b>no association</b>." };
function dpDir(L){
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && (L === "sweet" ? R.str === "strong" : R.str !== "weak")); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-dir", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R), q:`${ctxLine(R)} What is the direction of the association?`,
    opts:["Positive", "Negative", "No association"], right:{ pos:0, neg:1, none:2 }[R.dir], keep:true, row:true, why:() => dirTxt(R, c) });
}
function dpStr(L){
  const want = L === "sweet" ? ["strong", "weak"] : L === "mild" ? ["strong", "moderate", "weak"] : ["strong", "moderate", "weak", "none"];
  const s = pick(want);
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && R.str === s); if(!g) return null;
  const { q, R } = g;
  /* Sweet only tells strong from weak (no "moderate" trap); Mild adds moderate; Medium and Spicy add no association */
  const opts = L === "sweet" ? ["Strong", "Weak"] : L === "mild" ? ["Strong", "Moderate", "Weak"] : ["Strong", "Moderate", "Weak", "No association"];
  return MC({ cat:"bv-str", mq:q, R, set:tvSet(4), stop:"dir", pic:scat(R), q:`${ctxLine(R)} How strong is the association?`,
    opts, right:L === "sweet" ? (R.str === "strong" ? 0 : 1) : { strong:0, moderate:1, weak:2, none:3 }[R.str], keep:true, row:true, why:() => STRT[R.str] + " Strength is how close the points are to a line." });
}
function dpForm(L){
  const curve = Math.random() < .5;
  const g = one4((q, R) => R.out < 0 && (curve ? R.form === "curve" : R.form === "lin" && R.str === "strong")); if(!g) return null;
  const { q, R } = g;
  return MC({ cat:"bv-form", mq:q, R, set:tvSet(4), stop:"dir", pic:scat(R), q:`${ctxLine(R)} Is the association linear or non-linear?`,
    opts:["Linear: the points follow a straight line", "Non-linear: the points follow a curve"], right:R.form === "curve" ? 1 : 0, keep:true, two:true,
    why:() => R.form === "curve" ? "The points bend: they follow a curve, not a straight line. <b>Non-linear</b>." : "The points follow a straight line. <b>Linear</b>." });
}
function dpDesc(L, extra){
  const sw = L === "sweet";
  const g = one4((q, R) => R.dir !== "none" && (!sw || R.str === "strong") && (extra === "out" ? R.out >= 0 : R.out < 0) && (extra === "curve" ? R.form === "curve" : L === "sweet" || L === "mild" ? R.form === "lin" : true)); if(!g) return null;
  const { q, R } = g, c = R.c;
  return GAPS({ cat:"bv-desc", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R),
    q:`${ctxLine(R)} Describe the association.${R.out >= 0 ? " One point is an outlier: describe the rest." : ""}`,
    tpl:`There is a @G0@ @G1@ @G2@ association between the ${c.xs} and the ${c.ys}.`,
    gaps:[{ opts:sw ? ["strong", "weak"] : ["strong", "moderate", "weak"], ok:R.str }, { opts:["positive", "negative"], ok:DIRW[R.dir] }, { opts:["linear", "non-linear"], ok:FORMW[R.form] }],
    why:() => `There is a <b>${R.str} ${DIRW[R.dir]} ${FORMW[R.form]}</b> association. ${dirTxt(R, c).replace(/<\/?b>/g, "")} ${STRT[R.str].replace(/<\/?b>/g, "")}` + (R.form === "curve" ? " The points follow a curve." : "") });
}
/* small scatter plots made to a description (the tool's gallery generator) */
const GW = d => d === "no" ? "no association" : d === "cu" ? "a non-linear association (a curve)" : `a ${GDESC[d]} association`;
function galMini(d, steep){ for(let t = 0; t < 8; t++){ const P = TV.galPoints(d, steep); if(P) return P; } return null; }
function dpMatch(L){
  const pool = L === "sweet" ? ["sp", "sn", "no"] : ["sp", "sn", "mp", "mn", "wp", "wn", "no", "cu"];
  const d = pick(pool);
  let others;
  if(L === "sweet") others = ["sp", "sn", "no", "cu"].filter(k => k !== d);
  else { const sameDir = ["sp", "mp", "wp", "sn", "mn", "wn"].filter(k => k !== d && d.length === 2 && k[1] === d[1]); others = shuffle(sameDir).slice(0, L === "mild" ? 1 : 2).concat(shuffle(pool.filter(k => k !== d && !sameDir.includes(k)))); }
  others = others.filter((k, i, a) => a.indexOf(k) === i).slice(0, 3);
  const all = [d].concat(others), Ps = all.map(k => galMini(k, Math.random() < .5 && k !== "no" && k !== "cu"));
  if(Ps.some(p => !p)) return null;
  const g = gen(4, "gallery");
  /* the model is six OTHER plots with their descriptions: worked examples to compare with, so it may run to the check */
  return MC({ cat:"bv-match", mq:g ? g.q : null, R:g ? g.R : null, set:tvSet(4), stop:"check", q:`Which scatter plot shows <b>${GW(d)}</b>?`,
    opts:Ps.map(P => PX.mini(P, { aria:"a small scatter plot" })), pics:true,
    why:() => `${cap(GW(d))}: ` + (d === "no" ? "the points don't go up or down." : d === "cu" ? "the points follow a curve." : `the points go ${d[1] === "p" ? "up" : "down"} from left to right, ${d[0] === "s" ? "close to a line" : d[0] === "m" ? "with some spread" : "loosely spread"}.`) });
}
/* steeper is not stronger */
function steepPair(){
  for(let t = 0; t < 30; t++){
    const sg = Math.random() < .5 ? "p" : "n", A = galMini("s" + sg, false), B = galMini(pick(["m", "w"]) + sg, true);
    if(!A || !B) continue;
    const fa = fitOf(A), fb = fitOf(B);
    if(Math.abs(fb.m) >= 2 * Math.abs(fa.m) && Math.abs(fa.r) >= Math.abs(fb.r) + .15) return { A, B, sg };
  }
  return null;
}
const twoMinis = (P1, P2) => `<div class="sxTwo"><figure>${PX.mini(P1, { aria:"scatter plot A" })}<figcaption>A</figcaption></figure><figure>${PX.mini(P2, { aria:"scatter plot B" })}<figcaption>B</figcaption></figure></div>`;
function dpSteep(L){
  const S2 = steepPair(); if(!S2) return null;
  const strongA = Math.random() < .5, P1 = strongA ? S2.A : S2.B, P2 = strongA ? S2.B : S2.A, sL = strongA ? "A" : "B", tL = strongA ? "B" : "A";
  const g = gen(4, "gallery");
  return MC({ cat:"bv-steep", mq:g ? g.q : null, R:g ? g.R : null, set:tvSet(4), stop:"plots", pic:twoMinis(P1, P2),
    q:`Which scatter plot shows the <b>stronger</b> association?`, opts:["Plot A", "Plot B", "Equally strong"], right:strongA ? 0 : 1, keep:true, row:true,
    why:() => `<b>${sL}</b>: its points are closer to a line. ${tL} is steeper, but steeper is not stronger: strength is how close the points are to a line, not how steep it is.` });
}
/* predicting from a line of best fit: the line on the picture is the tool's own */
const lineOn = (R, o) => { const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04; return Object.assign({ m:R.L.m, b:R.L.b, xa:x0, xb:x1, c:"#c2410c", w:3 }, o || {}); };
const smallSq = (R, axis) => { const G = PX.geom({ fr:R.fr, xn:"x", yn:"y", fine:true }); return axis === "x" ? G.mx : G.my; };
/* a value on a line of the grid: Sweet reads at a labelled line or halfway, Mild at a small square */
const onStep = (v, st) => Math.abs(v / st - Math.round(v / st)) < 1e-9;
function dpPred(L, kind){
  const easy = L === "sweet" || L === "mild";
  const g = gen(5, kind || "inside", (q, R) => R.out < 0 && (!easy || (R.str !== "weak" && onStep(R.xin, L === "sweet" ? R.fr.xs / 2 : smallSq(R, "x"))))) || gen(5, kind || "inside", (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, x = R.xin, y = yOn(R.L, x), ny = niceRead(y, R.fr.ys), tol = Math.max(smallSq(R, "y"), Math.abs(ny - y) + 1e-9);
  const nearP = R.P.slice().sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0];
  return ONE({ cat:"bv-pred", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)], fine:true }),
    q:`${ctxLine(R)} Use the line of best fit to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)}.`, ans:y, tol, unit:c.yu, pre:"about ",
    slips:Math.abs(nearP[1] - y) > tol * 1.5 ? [{ x:nearP[1], msg:"That's the value of one dot. A prediction is read from the line." }] : [],
    why:() => `Go up from ${uin(c, "x", x)} to the line, then across: about <b>${uin(c, "y", ny)}</b> (within a small square is fine). It is inside the data: interpolation.` });
}
function dpBack(L){
  const easy = L === "sweet" || L === "mild";
  const g = gen(5, "back", (q, R) => R.out < 0 && (!easy || (R.str !== "weak" && onStep(R.ty, L === "sweet" ? R.fr.ys / 2 : smallSq(R, "y"))))) || gen(5, "back", (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, nx = niceRead(R.tx, R.fr.xs), tol = Math.max(smallSq(R, "x"), Math.abs(nx - R.tx) + 1e-9);
  return ONE({ cat:"bv-back", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)], fine:true }),
    q:`${ctxLine(R)} Use the line of best fit: when the ${c.ys} is ${uin(c, "y", R.ty)}, what is the ${c.xs}?`, ans:R.tx, tol, unit:c.xu, pre:"about ",
    slips:[{ x:R.ty, msg:`That's the ${c.ys} you were given. Go across from it to the line, then down to the ${c.xs}.` }],
    why:() => `Go across from ${uin(c, "y", R.ty)} to the line, then down: about <b>${uin(c, "x", nx)}</b>.` });
}
function dpInEx(L){
  const kind = pick(["inside", "outside"]);
  const g = gen(5, kind, (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, ins = kind === "inside", x = ins ? R.xin : R.xfar;
  return MC({ cat:"bv-inex", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} Using the line to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)} is…`,
    opts:["Interpolation: inside the data", "Extrapolation: outside the data"], right:ins ? 0 : 1, keep:true, two:true,
    why:() => `The data goes from ${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}. ${uin(c, "x", x)} is ${ins ? "<b>inside</b> it: interpolation" : "<b>outside</b> it: extrapolation"}.` });
}
const fillLH = (s, R) => String(s || "").replace(/\{lo\}/g, V(R.xlo)).replace(/\{hi\}/g, V(R.xhi));
function dpOutside(L){
  const g = gen(5, "outside", (q, R) => R.out < 0 && R.c.far); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-far", mq:q, R, set:tvSet(5), stop:"data", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} The line of best fit is used to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", R.xfar)}. How reliable is this prediction?`,
    opts:[`Not reliable: it is far outside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)})`, "Reliable: the line goes through the middle of the points", "Reliable: a line can be extended as far as we like", "Not reliable: the line has too many points above it"], two:true,
    why:() => `${fillLH(c.far.why, R)} Far outside the data a prediction is only a guess: extrapolation.` });
}
/* the line followed far outside the data, until it says something impossible */
function dpImp(L){
  for(let t = 0; t < 30; t++){
    const g = gen(5, "outside", (q, R) => R.out < 0 && R.c.far && ((R.c.cap != null && R.yfar > R.c.cap) || (R.c.floor != null && R.yfar < Math.max(0, R.c.floor)))); if(!g) continue;
    const { R } = g, c = R.c, toR = R.xfar > R.xhi, y = R.yfar, cap1 = c.cap != null && y > c.cap;
    const fr = frameOf(R.P, { xs:[R.xfar], ys:[y, cap1 ? c.cap : Math.max(0, c.floor)] });
    const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    const lim = cap1 ? `more than ${uin(c, "y", c.cap)}` : `below ${uin(c, "y", Math.max(0, c.floor))}`;
    const pic = PX.scatter({ P:R.P, fr, xn:XN(c), yn:YN(c), lines:[lineOn(R), { m:R.L.m, b:R.L.b, xa:toR ? x1 : R.xfar, xb:toR ? R.xfar : x0, c:"#c2410c", w:2.6, dash:"8 6" }], guides:[{ x:R.xfar, y, c:"#dc2626" }],
      vbands:[{ xa:R.xlo, xb:R.xhi, fill:"rgba(21,128,61,.08)", lab:"the data", lc:"#15803d" }] });
    const yv = niceRead(y, fr.ys);
    return MC({ cat:"bv-far", pic, q:`${ctxLine(R)} The line is followed out to where the ${c.xs} is ${uin(c, "x", R.xfar)}. There, the ${c.ys} on the line is about ${uin(c, "y", yv)}. What does this show?`,
      opts:[`The prediction is impossible (${lim}): the pattern doesn't carry on that far outside the data`, "The line of best fit was drawn wrongly", "There must be an outlier in the data", `The ${c.xs} causes the ${c.ys} to change`], two:true,
      why:() => `The ${c.ys} can't be ${lim}. ${fillLH(c.far.why, R)} Extrapolating far outside the data can give answers that are impossible.` });
  }
  return null;
}
function dpSure(L){
  if(Math.random() < .5){
    const g = gen(5, "inside", (q, R) => R.out < 0 && R.str === "strong" && R.xfar != null); if(!g) return null;
    const { q, R } = g, c = R.c;
    return MC({ cat:"bv-sure", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
      q:`${ctxLine(R)} The line is used to make two predictions: one when the ${c.xs} is ${uin(c, "x", R.xin)}, and one when it is ${uin(c, "x", R.xfar)}. Which is more reliable?`,
      opts:[`The one for ${uin(c, "x", R.xin)}: it is inside the data`, `The one for ${uin(c, "x", R.xfar)}: it is further along the line`, "Both: they use the same line", "Neither: a line of best fit can't predict"], two:true,
      why:() => `${uin(c, "x", R.xin)} is inside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}): interpolation, with points nearby. ${uin(c, "x", R.xfar)} is far outside it: the pattern may not carry on.` });
  }
  for(let t = 0; t < 20; t++){
    const A = galMini("s" + (Math.random() < .5 ? "p" : "n"), false), B = galMini("w" + (Math.random() < .5 ? "p" : "n"), false);
    if(!A || !B) continue;
    const firstStrong = Math.random() < .5, P1 = firstStrong ? A : B, P2 = firstStrong ? B : A;
    const pic = `<div class="sxTwo"><figure>${PX.mini(P1, { line:fitOf(P1) })}<figcaption>A</figcaption></figure><figure>${PX.mini(P2, { line:fitOf(P2) })}<figcaption>B</figcaption></figure></div>`;
    return MC({ cat:"bv-sure", pic, q:`Each scatter plot has a line of best fit. Which line would give the more reliable predictions?`,
      opts:["Plot A", "Plot B", "Equally reliable"], right:firstStrong ? 0 : 1, keep:true, row:true,
      why:() => `<b>${firstStrong ? "A" : "B"}</b>: its points are close to the line (a strong association), so a prediction is close to what really happens. With a weak association the points are spread far from the line, so a prediction is only rough.` });
  }
  return null;
}
const WHYR = { outside:"It is outside the data: the pattern may not carry on", weak:"The association is weak: the points are far from the line", curve:"The points bend: a straight line doesn't fit", out:"An outlier pulls the line away" };
function dpWhy(L){
  const kind = pick(["weak", "outside"]);
  const g = gen(5, kind, (q, R) => R.out < 0 && R.form === "lin" && (kind === "outside" ? R.str === "strong" : R.str === "weak")); if(!g) return null;
  const { q, R } = g, c = R.c, x = kind === "outside" ? R.xfar : R.xin;
  const right = kind === "outside" ? "outside" : "weak", others = ["outside", "weak", "curve", "out"].filter(k => k !== right);
  return MC({ cat:"bv-whyp", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} The line is used to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)}. Which reason best explains why this prediction could be wrong?`,
    opts:[WHYR[right]].concat(others.map(k => WHYR[k])), two:true,
    why:() => right === "outside" ? `${uin(c, "x", x)} is outside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}): the pattern may not carry on. (The points here are close to a straight line, with no outlier.)`
      : `The points are spread far from the line: a weak association, so the prediction is rough. (It is inside the data, the points don't bend, and there is no outlier.)` });
}
function dpMis(L, kind){
  const nm = pick(NAMES);
  kind = kind || pick(["steep", "extra", "cause"]);
  if(kind === "steep"){
    const S2 = steepPair(); if(!S2) return null;
    const strongA = Math.random() < .5, P1 = strongA ? S2.A : S2.B, P2 = strongA ? S2.B : S2.A, sL = strongA ? "A" : "B", tL = strongA ? "B" : "A";
    return MC({ cat:"bv-mis", pic:twoMinis(P1, P2), q:`${nm} says: <span class="qQ">“${tL} shows a stronger association than ${sL}, because it is steeper.”</span> What is wrong?`,
      opts:[`Strength is how close the points are to a line, not how steep it is: ${sL} is stronger`, "Nothing: a steeper pattern means a stronger association", "Nothing: they are both positive, so the steeper one wins", `${sL} has no association at all`], two:true,
      why:() => `${sL}'s points are closer to a line, so ${sL} is stronger. ${tL} is steeper, but steeper is not stronger.` });
  }
  if(kind === "extra"){
    const g = gen(5, "outside", (q, R) => R.out < 0 && R.str === "strong" && R.c.far); if(!g) return null;
    const { R } = g, c = R.c;
    return MC({ cat:"bv-mis", pic:scat(R, { lines:[lineOn(R)] }),
      q:`${ctxLine(R)} ${nm} used the line to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", R.xfar)}, and said: <span class="qQ">“The association is strong, so this prediction is reliable.”</span> What is wrong?`,
      opts:[`${uin(c, "x", R.xfar)} is far outside the data: the pattern may not carry on (extrapolation)`, "Nothing: a strong association always gives a reliable prediction", "The association is weak, not strong", "A line of best fit can only be used for values in the table"], two:true,
      why:() => `${fillLH(c.far.why, R)} A strong association inside the data says nothing about far outside it.` });
  }
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && R.str === "strong" && R.c.q); if(!g) return null;
  const { R } = g, c = R.c;
  return MC({ cat:"bv-mis", pic:scat(R), q:`${ctxLine(R)} ${nm} says: <span class="qQ">“The association is strong, so the ${c.xs} must cause the change in the ${c.ys}.”</span> What is wrong?`,
    opts:["A strong association is not proof of a cause: something else could affect both", "Nothing: a strong association proves a cause", `The association is ${R.dir === "pos" ? "negative" : "positive"}, not ${DIRW[R.dir]}`, "The points should be joined first"], two:true,
    why:() => `A scatter plot shows an association, however strong. A cause needs more: an experiment that changes the ${c.xs} on purpose and keeps everything else the same.` });
}
  /* =====================================================================
     THE PAPER: Data Analysis B, Two Variables (tools/data-b-quiz/ws/common.js).
     The quizzes' question makers (above) give the data, the answers and the
     reasons; this part sets them out on paper: the scatter plots in mm,
     choices to circle, words to circle in a sentence (Sweet and Mild) or
     lines to write it on, a printed grid to plot on, and an answer key that
     draws every plot and line and gives the reason.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and a story told once a paper if it can be */
  const sigOfIt = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 160) + "|" + (it.mq ? JSON.stringify(it.mq.P || it.mq.qs || "").slice(0, 120) : String(it.pic || "").length);
  const ctxOfIt = it => it && it.R && it.R.c ? it.R.c.xs + "|" + it.R.c.ys : "";
  function freshIt(used, make){
    let spare = null;
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it), c = ctxOfIt(it);
      if(used.has(k)) continue;
      if(c && used.has("c:" + c)){ if(!spare) spare = it; continue; }
      used.add(k); if(c) used.add("c:" + c); return it;
    }
    if(spare){ used.add(sigOfIt(spare)); return spare; }
    return make();
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "")
    .replace(/ Click it\./g, " Circle it on the graph.")
    .replace(/move the line until it follows the trend through the middle of the points/g, "use a ruler to draw one straight line that follows the trend through the middle of the points")
    .replace(/Plot (the other|the) (\w+) pairs from the table on the grid\./g, "Plot $1 $2 pairs from the table on the grid.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper */
  const mmPic = (h, mm) => String(h || "").replace(/<svg class="pxPic (sxPic|sxMini)([^"]*)" viewBox="0 0 ([\d.]+) ([\d.]+)"(?: width="[^"]*" height="[^"]*")?/g,
    (m, a, b, w, hh) => `<svg class="pxPic ${a}${b}" viewBox="0 0 ${w} ${hh}" width="${mm}mm" height="${(mm * hh / w).toFixed(1)}mm"`);
  /* the plot's size on paper: half a page across in two columns, a little more on its own */
  const PIC = () => OPTS.density === "roomy" ? 92 : 78, PICS = 78, MINI = 34;   /* PICS: beside a table, the plot keeps its size */

  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  function card(q0, n, o, key){
    const L = lvl(q0);
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const LETTERS = "ABCD";
  function mcHTML(s, pics){
    if(pics) return `<div class="mcPics ind">${s.opts.map((o, i) => `<figure><figcaption>${LETTERS[i]}</figcaption>${mmPic(o.h, MINI)}</figure>`).join("")}</div>`;
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${LETTERS[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a sentence with gaps: Sweet and Mild circle a word in each bracket; Medium and Spicy write it on lines */
  const gapCircle = s => `<div class="gapP ind">${s.tpl.replace(/@G(\d+)@/g, (_, j) => `<span class="gapW">( ${s.gaps[+j].opts.join(" / ")} )</span>`)}</div><div class="circ ind">Circle one word in each bracket.</div>`;
  const gapKey = s => s.tpl.replace(/@G(\d+)@/g, (_, j) => `<b>${s.gaps[+j].ok}</b>`);
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s, it.mcPics) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "gaps") return L <= 1 ? gapCircle(s) : wls(3);
    if(s.t === "fields"){
      const line = it.lines[0];
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`;
      return wls(L === 2 ? 1 : 2) + `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln"></span>`)}</div>`;
    }
    return "";
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return it.mcPics ? `<b>${LETTERS[i]}</b>` : `<b>${LETTERS[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "gaps") return gapKey(s);
    if(s.t === "fields") return it.lines[0].replace(/@F(\d+)@/g, (_, j) => `<b>${V(s.fields[+j].ans)}</b>`);
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", it.pic && /sxTwo/.test(it.pic) ? MINI + 6 : PIC());
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* the plane for plotting on paper: Sweet and Mild print the scales; Medium the axes only; Spicy a blank grid */
  function gridFor(f, L, key, extra){
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, mm:PICS };
    if(key) return PX.scatter(Object.assign({}, base, extra || {}));
    if(L <= 1) return PX.scatter(Object.assign({}, base, extra || {}));
    if(L === 2) return PX.scatter(Object.assign({}, base, { scales:false }, extra || {}));
    return PX.scatter(Object.assign({}, base, { axes:false, xn:"", yn:"" }, extra || {}));
  }

  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .figRow, .mcP, .gapP, .mcPics").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PX, TV, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
     TWO VARIABLES — the paper's sections (tools/data-b-quiz/ws/tv.js)
     The order is the teaching tool's tabs: one variable or two, plot it,
     the line of best fit, describe it, predict; then mistakes. The quizzes'
     makers give each question; the paper adds a grid to plot and draw on,
     words to circle, and a key that draws the answer.
     ===================================================================== */
  const ANS = "#15803d", PINK = "#db2777", FIT = "#c2410c";
  const at = (L, i, list) => list[i % list.length];
  const nameOf = c => (u => u ? ` (${u})` : "")(c.xu);
  /* ---------- A: one variable or two? ---------- */
  function wOne(level, i, o, used){
    const K = { sweet:[() => vcOne("sweet", "one"), () => vcOne("sweet", "two")], mild:[() => vcOne("mild", "grp"), () => vcOne("mild"), () => vcGraph("mild")],
      medium:[() => vcOne("medium", "grp"), () => vcGraph("medium"), () => vcDesign("medium")], spicy:[() => vcGraph("spicy", "grp"), () => vcDesign("spicy"), () => vcOne("spicy", "grp")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- B: which goes across? ---------- */
  function wAcross(level, i, o, used){
    const mode = level === "sweet" ? undefined : level === "mild" ? (i % 2 ? "dep" : undefined) : "why";
    return fromItem(freshIt(used, () => vcAcross(level, mode)));
  }
  /* ---------- C: association or cause? ---------- */
  function wCause(level, i, o, used){
    const K = { sweet:[() => vcAssoc("sweet"), () => vcThird("sweet")], mild:[() => vcSent("mild"), () => vcThird("mild"), () => vcAssoc("mild")],
      medium:[() => vcThird("medium"), () => vcTest("medium"), () => vcSent("medium")], spicy:[() => vcThirdNew("spicy"), () => vcTest("spicy"), () => vcSent("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" && it.steps[0].t === "mc" });
  }
  /* ---------- D: plot the pairs (a printed grid: scales at Sweet and Mild, axes only at Medium, blank at Spicy) ---------- */
  function wPlot(level, i, o, used){
    const it = freshIt(used, () => slPlot(level)), s = it.steps[0], f = s.fields[0], c = it.R.c;
    const given = f.given.map(j => f.P[j]);
    const tbl = PX.table(c, f.P, { hi:level === "sweet" ? f.P[0] : null, max:5 });
    const ask = L => {
      const q = paperText(it.q);
      if(L <= 1) return q;
      if(L === 2) return q + " First write a scale on each axis: the values go from " + `${V(Math.min(...f.P.map(p => p[0])))} to ${V(Math.max(...f.P.map(p => p[0])))} across and ${V(Math.min(...f.P.map(p => p[1])))} to ${V(Math.max(...f.P.map(p => p[1])))} up.`;
      return q.replace(" A zigzag shows a scale that doesn't start at 0.", "") + " Draw the axes on the grid, label them, and choose a scale for each (use a zigzag if a scale doesn't start at 0).";
    };
    const grid = L => gridFor(f, L, false, { P:given, cols:given.map(() => "#64748b") });
    const keyFig = PX.scatter({ fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, mm:PICS, P:f.P, cols:f.P.map((p, j) => f.given.includes(j) ? "#64748b" : ANS) });
    return { it, side:true, cc:"plot", ask, fig:grid, figKey:keyFig, body:tbl,
      ans:() => "", key:`The ${wordN(f.P.length - f.given.length)} dots, as drawn.`, why:s.why() };
  }
  /* ---------- E: read a dot, choose a scale ---------- */
  function wRead(level, i, o, used){
    const K = { sweet:[() => vcDot("sweet"), () => slRead("sweet")], mild:[() => slRead("mild"), () => slAxes("mild", "zig"), () => vcDot("mild", true)],
      medium:[() => slRead("medium"), () => slAxes("medium", "zig"), () => vcDot("medium", true)], spicy:[() => slAxes("spicy"), () => slRead("spicy"), () => slAxes("spicy", "zig")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "spicy" && it.steps[0].t === "mc" });
  }
  /* ---------- F: choose the line of best fit ---------- */
  function wChoose(level, i, o, used){
    const K = { sweet:[() => slBest("sweet"), () => slWhy("sweet"), () => slCount("sweet")], mild:[() => slBest("mild"), () => slWhy("mild"), () => slBal("mild")],
      medium:[() => slBestPics("medium"), () => slWhy("medium"), () => slBal("medium")], spicy:[() => slBestPics("spicy"), () => slWhy("spicy"), () => slBal("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- G: draw a line of best fit (the mean point first at Medium and Spicy, every other question) ---------- */
  function wDraw(level, i, o, used){
    if((level === "medium" || level === "spicy") && i % 2 === 1){
      const it = freshIt(used, () => slMean(level)), s = it.steps[0], P = it.R.P, c = it.R.c, F = TV.fitOf(P), fr = it.R.fr;
      const mx = s.fields[0].ans, my = s.fields[1].ans;
      const base = { fr, xn:XN(c), yn:YN(c), fine:true, mm:PICS, P };
      const ln = { m:F.m, b:F.b, xa:it.R.xlo - it.R.xr * .04, xb:it.R.xhi + it.R.xr * .04, c:FIT, w:3 };
      return { it, side:true, cc:"draw", ask:paperText(it.q) + " Mark the mean point on the graph with a cross, then draw a line of best fit through it with a ruler.",
        fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { lines:[ln], marks:[{ x:mx, y:my, c:PINK, lab:"mean point" }] })),
        body:PX.table(c, P, { max:4 }), ans:L => L <= 1 ? `<div class="ptAns">${it.lines.map(l => l.replace(/@F\d+@/g, BX("w"))).join(" ")}</div>` : wls(2) + `<div class="mrow nw2">${PRE("mean point (")}<span class="ln sh"></span><span class="mpre">,</span><span class="ln sh"></span><span class="mpre">)</span></div>`,
        key:`mean point (<b>${V(mx)}</b>, <b>${V(my)}</b>)`, why:s.why() + " A line of best fit through it, following the trend." };
    }
    const it = freshIt(used, () => slDraw(level)), s = it.steps[0], f = s.fields[0];
    const F = it.R ? it.R.L : TV.fitOf(f.P), ab = TV.aboveBelow(f.P, F);
    const xr = Math.max(...f.P.map(p => p[0])) - Math.min(...f.P.map(p => p[0]));
    const ln = { m:F.m, b:F.b, xa:Math.min(...f.P.map(p => p[0])) - xr * .04, xb:Math.max(...f.P.map(p => p[0])) + xr * .04, c:FIT, w:3 };
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, fine:true, mm:PIC(), P:f.P };
    const count = L => L <= 1 ? `<div class="ptAns">${PRE("Points above your line:")}${BX()}${PRE("&ensp;below:")}${BX()}</div><div class="circ">About the same? If not, move your line.</div>`
      : wls(L === 2 ? 1 : 2);
    return { it, side:true, cc:"draw", ask:L => paperText(it.q) + (L >= 2 ? " Then say how you know it is a good line of best fit." : ""),
      fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { lines:[ln] })), ans:count,
      key:`A straight line through the middle, following the trend: for the line drawn, <b>${ab.a}</b> above and <b>${ab.b}</b> below.`, why:s.why() };
  }
  /* ---------- H: outliers ---------- */
  function wOut(level, i, o, used){
    const K = { sweet:["pick"], mild:["pick", "line"], medium:["pick", "line", "keep"], spicy:["line", "keep", "pick"] }[level], k = at(level, i, K);
    if(k === "line") return fromItem(freshIt(used, () => slOutLine(level)), { why:level === "spicy" });
    if(k === "keep") return fromItem(freshIt(used, () => slOutKeep(level)));
    const it = freshIt(used, () => slOut(level)), f = it.steps[0].fields[0];
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, fine:true, mm:PIC(), P:f.P };
    return { it, side:true, cc:"out", ask:paperText(it.q) + (LVI[level] >= 2 ? " Then say what it might mean." : ""),
      fig:PX.scatter(base), figKey:PX.scatter(Object.assign({}, base, { ring:{ i:f.ans, c:PINK } })),
      ans:L => L >= 2 ? PLINE("It might be:") + wls(1) : "", key:`The ringed point, <b>${ptN(f.P[f.ans])}</b>.`,
      why:it.steps[0].why() + (LVI[level] >= 2 ? " It might be a mistake in measuring or writing down, or a real but unusual case." : "") };
  }
  /* ---------- I: describe the association ---------- */
  function wDesc(level, i, o, used){
    const K = { sweet:[() => dpDir("sweet"), () => dpStr("sweet"), () => dpForm("sweet"), () => dpDesc("sweet")], mild:[() => dpDesc("mild"), () => dpStr("mild"), () => dpForm("mild")],
      medium:[() => dpDesc("medium"), () => dpDesc("medium", "out")], spicy:[() => dpDesc("spicy", pick(["curve", "out"])), () => dpDesc("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    if(it.steps[0].t !== "gaps") return fromItem(it);
    return fromItem(it, { ask:L => L <= 1 ? paperText(it.q) : paperText(it.q) + " Write a sentence: the strength, the direction and the form." });
  }
  /* ---------- J: match and compare scatter plots ---------- */
  function wMatch(level, i, o, used){
    const K = { sweet:[() => dpMatch("sweet")], mild:[() => dpMatch("mild"), () => dpSteep("mild")], medium:[() => dpMatch("medium"), () => dpSteep("medium"), () => dpSure("medium")],
      spicy:[() => dpSteep("spicy"), () => dpSure("spicy"), () => dpMatch("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level !== "sweet" && it.cat !== "bv-match" });
  }
  /* ---------- K: predict from the line (inside the data, and backwards) ---------- */
  function wPred(level, i, o, used){
    const back = (level === "mild" || level === "medium" || level === "spicy") && i % 2 === 1;
    const it = freshIt(used, back ? () => dpBack(level) : () => dpPred(level, level === "spicy" && i % 3 === 2 ? "weak" : undefined));
    const R = it.R, c = R.c, f = it.steps[0].fields[0];
    const g = back ? { x:niceRead(R.tx, R.fr.xs), y:R.ty } : { x:R.xin, y:niceRead(yOn(R.L, R.xin), R.fr.ys) };
    const keyFig = PX.scatter({ P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), fine:true, mm:PIC(), lines:[lineOn(R)], guides:[{ x:g.x, y:g.y, c:ANS }] });
    const nice = back ? g.x : g.y, unit = back ? c.xu : c.yu;
    return fromItem(it, { side:true, figKey:keyFig, ask:L => paperText(it.q) + (L >= 2 ? " Show on the graph how you read it." : ""),
      key:`about <b>${uin(c, back ? "x" : "y", nice)}</b> (anything within a small square is right)`, whyKey:it.steps[0].why() });
  }
  /* ---------- L: how reliable is a prediction? ---------- */
  function wRel(level, i, o, used){
    const K = { sweet:[() => dpInEx("sweet")], mild:[() => dpInEx("mild"), () => dpOutside("mild")], medium:[() => dpOutside("medium"), () => dpWhy("medium"), () => dpInEx("medium")],
      spicy:[() => dpImp("spicy"), () => dpWhy("spicy"), () => dpOutside("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "spicy" || (level === "medium" && it.cat === "bv-inex") });
  }
  /* ---------- M: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const K = { sweet:[() => vcMis("medium", "cause"), () => dpMis("medium", "extra")], mild:[() => vcMis("medium", "cause"), () => dpMis("medium", "steep"), () => vcMis("medium", "axes")],
      medium:[() => vcMis("medium", "grp"), () => dpMis("medium", "extra"), () => vcMis("medium", "cause")], spicy:[() => dpMis("spicy", "steep"), () => vcMis("spicy", "axes"), () => dpMis("spicy", "cause")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level === "medium" || level === "spicy" });
  }
  /* ---------- N (extra): the equation of a line of best fit, from two points on it ---------- */
  function wEq(level, i, o, used){
    let it = null, R = null, pA, pB;
    for(let t = 0; t < 40 && !R; t++){
      const g = gen(5, "inside", (q, R2) => R2.out < 0 && R2.str === "strong"); if(!g) continue;
      const Rg = g.R, fr = Rg.fr, xs = fr.xs;
      const xA = Math.ceil((Rg.xlo + Rg.xr * .05) / xs - 1e-9) * xs, xB = Math.floor((Rg.xhi - Rg.xr * .05) / xs + 1e-9) * xs;
      if(xB - xA < xs * 2) continue;
      const my = PX.minorOf(fr.ys, fr.y1 - fr.y0, 30), yA = r10(Math.round(yOn(Rg.L, xA) / my) * my), yB = r10(Math.round(yOn(Rg.L, xB) / my) * my);
      if(yA < fr.y0 || yA > fr.y1 || yB < fr.y0 || yB > fr.y1 || yA === yB) continue;
      const sig = "eq|" + Rg.c.xs + Rg.c.ys + xA + yA; if(used.has(sig)) continue; used.add(sig);
      R = Rg; pA = [xA, yA]; pB = [xB, yB]; it = { q:g.q, R };
    }
    if(!R) return wPred(level, i, o, used);
    const c = R.c, m = (pB[1] - pA[1]) / (pB[0] - pA[0]), b = pA[1] - m * pA[0];
    const dp = x => Math.abs(x - Math.round(x)) < 1e-9 ? V(x) : V(rd(x, 2));
    const ln = { m, b, xa:R.fr.x0, xb:R.fr.x1, c:FIT, w:3 };
    const L0 = LVI[level];
    const marks = L0 <= 1 ? [{ x:pA[0], y:pA[1], c:PINK, lab:L0 === 0 ? `(${V(pA[0])}, ${V(pA[1])})` : "A" }, { x:pB[0], y:pB[1], c:PINK, lab:L0 === 0 ? `(${V(pB[0])}, ${V(pB[1])})` : "B" }] : [];
    const base = { P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), fine:true, mm:PIC(), lines:[ln] };
    const xp = R.xin, yp = m * xp + b;
    const ask = `${cap(c.t(R.n))}. The line of best fit is drawn. ` + (L0 === 0 ? "It passes through the two marked points." : L0 === 1 ? "Read the two marked points A and B." : "Choose two points on the line where it crosses grid lines.")
      + ` Find its gradient and where it meets the vertical axis, write its equation (y = ${c.ys}, x = ${c.xs}), and use it to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", xp)}.`
      + (L0 === 3 ? ` What does the gradient mean in this story?` : "");
    const ans = L => (L <= 1 ? `<div class="ptAns">${PRE("gradient =")}${BX("w")}</div><div class="ptAns">${PRE("y =")}${BX("w")}<span class="mpre">x +</span>${BX("w")}</div><div class="ptAns">${PRE("prediction: about")}${BX("w")}${UNIT(c.yu || "")}</div>`
      : wls(L === 2 ? 3 : 4)) + (L0 === 3 ? PLINE("The gradient means:") : "");
    return { it, side:true, cc:"eq", ask, fig:PX.scatter(Object.assign({}, base, { marks })), figKey:PX.scatter(Object.assign({}, base, { marks:[{ x:pA[0], y:pA[1], c:PINK }, { x:pB[0], y:pB[1], c:PINK }], guides:[{ x:xp, y:yp, c:ANS }] })), ans,
      key:`gradient = <b>${dp(m)}</b>, y = <b>${dp(m)}</b>x ${b < 0 ? "−" : "+"} <b>${dp(Math.abs(b))}</b>; prediction about <b>${uin(c, "y", rd(yp, 1))}</b>`,
      why:`Through (${V(pA[0])}, ${V(pA[1])}) and (${V(pB[0])}, ${V(pB[1])}): gradient = (${V(pB[1])} − ${V(pA[1])}) ÷ (${V(pB[0])} − ${V(pA[0])}) = ${dp(m)}. Where it meets the vertical axis (x = 0): ${dp(b)}. So ${c.ys} ≈ ${dp(m)} × ${c.xs} ${b < 0 ? "−" : "+"} ${dp(Math.abs(b))}.`
        + (L0 === 3 ? ` The gradient: each extra ${c.xu || "unit"} of ${c.xs} goes with about ${dp(Math.abs(m))} ${c.yu || ""} ${m > 0 ? "more" : "less"} ${c.ys}, on average (not for every one).` : "") };
  }
  /* ---------- O (extra): our own data ---------- */
  const OWN_PAIRS = ["arm span and height", "hand span and height", "foot length and height", "the length of your stride and your height", "how many seconds you can stand on one foot and how many you can hold your breath"];
  function wOwn(level, i){
    const rows = Array.from({ length:10 }, (v, k) => `<tr><td>${k + 1}</td><td></td><td></td></tr>`).join("");
    const tbl = `<table class="ownT"><tr><th>#</th><th>across: ______________</th><th>up: ______________</th></tr>${rows}</table>`;
    const grid = PX.scatter({ fr:{ x0:0, x1:10, xs:1, y0:0, y1:10, ys:1 }, mx:.5, my:.5, axes:false, xn:"", yn:"", mm:86, P:[] });
    return { cc:"own", side:true, ask:`Our own data. Choose two numerical variables to measure on each person in a group (for example ${OWN_PAIRS[i % OWN_PAIRS.length]}). Write your question, then record ten pairs.`,
      fig:grid, body:`<div class="ownQ">${PLINE("Our question:")}${PLINE("Which goes across, and why:")}</div>${tbl}`,
      ans:() => [`Plot the pairs on the grid: draw the axes, label them and choose the scales.`, `Describe the association (strength, direction, form):`, `Draw a line of best fit, and make one prediction inside your data:`, `Does one cause the other? How could you find out?`]
        .map((t, k) => `<div class="lineQ ind">${t}</div>` + (k ? wls(k === 3 ? 2 : 1) : "")).join(""),
      key:"Answers will vary. Check: two numerical variables measured on each person, the variable that might cause the change across, axes labelled with units and even scales, a line of best fit with about as many points above as below, a prediction inside the data, and an association described without claiming a cause.", why:"" };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const TYPES = [
    { k:"A", col:"#2563eb", bg:"#eff6ff", n:2, title:"One variable or two?",
      desc:"Does a question need one numerical variable (one measurement of each) or two (a pair of measurements of each person or thing)? Mild and up: which graph shows the data best, and which question needs two variables.",
      ex:() => `“Do taller people have longer arms?” Two`, head:() => "One variable or two? Circle the letter.", cols:two, make:mk(wOne), card },
    { k:"B", col:"#0891b2", bg:"#ecfeff", n:2, title:"Which goes across?",
      desc:"The variable that might cause the change (the independent variable) goes across; the one that responds goes up. Mild: the dependent variable; Medium and Spicy: the reason.",
      ex:() => `age across, height up`, head:() => "Which variable goes across, on the horizontal axis?", cols:two, make:mk(wAcross), card },
    { k:"C", col:"#be185d", bg:"#fdf2f8", n:2, title:"Association or cause?",
      desc:"Two variables that go up together are associated: that doesn't mean one causes the other. A third variable (the temperature, the size of the town, the students' age) can affect both. Medium and Spicy: how to find out (an experiment), and new stories.",
      ex:() => `ice creams and sunburn: the temperature`, head:() => "Is it a cause? Circle the letter, or the words.", cols:two, make:mk(wCause), card },
    { k:"D", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Plot the pairs",
      desc:"A table of pairs and a printed grid. Sweet: axes from 0 with the scales printed and the first pair plotted. Mild: scales printed, a zigzag where a scale doesn't start at 0. Medium: the axes, the student writes the scales. Spicy: a blank grid, the student draws the axes and chooses the scales. The key plots every dot.",
      ex:() => `(6, 85): 6 across, 85 up`, head:() => "Plot the pairs from the table on the grid.", cols:full, make:mk(wPlot), card },
    { k:"E", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Read the graph and its scales",
      desc:"Read the pair a ringed dot shows (from choices at Sweet, typed at Mild and up), and choose the best scale for an axis: from 0 or with a zigzag, in sensible steps.",
      ex:() => `ringed dot: 60 km/h, 40 m`, head:() => "Read the scatter plot.", cols:two, make:mk(wRead), card },
    { k:"F", col:"#c2410c", bg:"#fff7ed", n:2, title:"Choose the line of best fit",
      desc:"Which line is the best line of best fit, and what is wrong with the others: it joins the dots, joins the first and last points, sits above or below most points, or is too steep or too flat. Count the points above and below a line.",
      ex:() => `most points below it: move it down`, head:() => "Which is the best line of best fit? Circle the letter.", cols:two, make:mk(wChoose), card },
    { k:"G", col:"#9a3412", bg:"#fff7ed", n:2, title:"Draw a line of best fit",
      desc:"The scatter plot is printed: draw a line of best fit by eye with a ruler. Sweet and Mild count the points above and below. Medium and Spicy: every other one works out the mean point first and draws the line through it. The key draws the line.",
      ex:() => `5 above, 5 below`, head:() => "Draw a line of best fit by eye with a ruler.", cols:two, make:mk(wDraw), card },
    { k:"H", col:"#db2777", bg:"#fdf2f8", n:1, title:"Outliers",
      desc:"Circle the point that doesn't fit the pattern; which of two lines was pulled by an outlier; and whether to leave an outlier out (only if it is a mistake).",
      ex:() => `(1, 30): far above the rest`, head:() => "Find the outlier.", cols:two, make:mk(wOut), card },
    { k:"I", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Describe the association",
      desc:"Direction (positive, negative or none), strength (strong, moderate or weak, by how close the points are to a line) and form (linear or non-linear). Sweet and Mild circle the words; Medium and Spicy write the sentence (and describe the rest when there is an outlier).",
      ex:() => `a strong positive linear association`, head:() => "Describe the association.", cols:two, make:mk(wDesc), card },
    { k:"J", col:"#4338ca", bg:"#eef2ff", n:1, title:"Match and compare scatter plots",
      desc:"Which scatter plot shows a given description; which of two is stronger (steeper is not stronger); which line would give the more reliable predictions.",
      ex:() => `steeper is not stronger`, head:() => "Which scatter plot? Circle the letter.", cols:two, make:mk(wMatch), card },
    { k:"K", col:"#15803d", bg:"#f0fdf4", n:2, title:"Predict from the line",
      desc:"Read a prediction from the line of best fit, inside the data (interpolation): up to the line and across. Mild and up also work backwards from a value up the side. The key draws the reading.",
      ex:() => `about 64 cm`, head:() => "Use the line of best fit to predict.", cols:two, make:mk(wPred), card },
    { k:"L", col:"#b45309", bg:"#fffbeb", n:2, title:"How reliable is a prediction?",
      desc:"Interpolation or extrapolation; why a prediction far outside the data may fail (or come out impossible); why a weak association gives only a rough prediction. The limits of the model.",
      ex:() => `far outside the data: not reliable`, head:() => "How reliable is the prediction?", cols:two, make:mk(wRel), card },
    { k:"M", col:"#dc2626", bg:"#fef2f2", n:1, title:"Spot the mistake",
      desc:"Someone's claim: an association called a cause, the axes the wrong way round, steeper read as stronger, a far prediction called reliable. Say what is wrong.",
      ex:() => `“steeper means stronger”`, head:() => "Spot the mistake: what is wrong?", cols:two, make:mk(wMis), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"The equation of the line",
      desc:"Beyond the Data analysis B dot points (from Linear relationships): the gradient and vertical intercept of a line of best fit from two points on it, its equation, and a prediction from the equation. Spicy: what the gradient means in the story.",
      ex:() => `y = 0.95x + 8`, head:() => "The equation of a line of best fit.", cols:full, make:mk(wEq), card },
    { k:"O", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Our own data",
      desc:"A page to gather the class's own data with two numerical variables: the question, which goes across, a table of ten pairs, a blank grid, a description, a line of best fit, a prediction, and is it a cause?",
      ex:() => `arm span and height`, head:() => "Our own data.", cols:full, make:mk(wOwn), card }
  ];
  function example(){
    const P = [[150, 155], [155, 154], [160, 163], [165, 164], [170, 173], [175, 172]], F = TV.fitOf(P), ab = TV.aboveBelow(P, F);
    const fr = { x0:145, x1:180, xs:5, y0:145, y1:180, ys:5 };
    const yp = F.m * 162 + F.b;
    const fig = PX.scatter({ P, fr, xn:"Arm span (cm)", yn:"Height (cm)", mx:1, my:1, fine:true, mm:70, lines:[{ m:F.m, b:F.b, xa:147, xb:178, c:FIT, w:3 }], guides:[{ x:162, y:yp, c:ANS }], aria:"arm span and height of six students" });
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${fig}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">arm span and height of six students</span></div>`
      + `<div class="exLine"><span class="k">ACROSS</span>${W("arm span (it might help explain the height); up: height. Each dot is one student:")} <span class="nw">(150, 155)</span> ${W("is 150 across, 155 up.")}</div>`
      + `<div class="exLine"><span class="k">LINE</span>${W("one straight line through the middle, following the trend:")} <span class="nw">${ab.a}</span> ${W("points above,")} <span class="nw">${ab.b}</span> ${W("below.")}</div>`
      + `<div class="exLine"><span class="k">DESCRIBE</span>${W("the points go up from left to right, close to a line: a")} <b>strong positive linear</b> ${W("association.")}</div>`
      + `<div class="exLine"><span class="k">PREDICT</span>${W("arm span 162 cm: up to the line, then across:")} <span class="nw">about ${V(Math.round(yp))} cm</span> ${W("(inside the data: interpolation). It is an association, not a cause.")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis B: Two Variables", paper:"Data Analysis B: Two Variables", code:"Stage 5 · MA5-DAT-C-02",
    types:TYPES, levels:LV_(["axes from 0, clear patterns", "zigzags, strength, counts", "more points, outliers, backwards", "blank grids, far predictions"]), example,
    yourTurn:n => [
      `Write a question that needs two numerical variables, and one that needs only one. Explain the difference.`,
      `Two variables go up together, but neither causes the other. Make up an example and name the third variable.`,
      `Sketch a scatter plot with a strong negative association, and another with a weak positive one.`,
      `Why is a prediction far outside the data risky? Use an example where the line gives an impossible answer.`,
      `Make up a "spot the mistake" question about a line of best fit for a partner, with the answer.`
    ][n % 5],
    api:{ wOne, wAcross, wCause, wPlot, wRead, wChoose, wDraw, wOut, wDesc, wMatch, wPred, wRel, wMis, wEq, wOwn } });
