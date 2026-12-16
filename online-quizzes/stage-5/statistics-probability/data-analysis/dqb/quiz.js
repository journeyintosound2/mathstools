/* =====================================================================
   DATA ANALYSIS B — STUDENT QUIZZES (2026-12-16)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-b-quiz/parts/*.js + pics.js + the teaching tool's
   engine (tools/tool-shell/src/two-variables.html), wrapped in a factory
   of its own by tools/data-b-quiz/build.py. Fix the engine in the tool,
   then re-run build.py.

   Four pages, one engine (window.DQB.scope): Variables and Cause ·
   Scatter Plots and Lines of Best Fit · Describe and Predict · Mixed
   (all three in turn). Each runs Sweet to Spicy, ten questions,
   MA5-DAT-C-02.

   The card on the left is ONE question and ONE answer, with the data as
   a scatter plot or a table. The panel on the right is THE MODEL: the
   teaching tool's own board for that question, with Show me ▸ / ◀.
   Before checking it stops short of the answer, so the student finishes
   the thinking; after checking it unlocks, and a wrong first answer
   plays it to the end. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: no model at all.

   Answers: a choice (sometimes of pictures), a number (a reading from a
   line is right within the grid's small step), a sentence with gaps to
   choose, PLOT the pairs (click the grid), DRAW a line of best fit (two
   handles, marked generously: balanced above and below, the right
   slope, through the middle), or PICK a point (the outlier). Only the
   FIRST check scores; an empty or unfinished check, or a nudge, is
   free; Next on an unanswered question counts as wrong. Nothing typed or
   drawn is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-b-mixed-student-quiz", title:"Data Analysis B: Mixed", short:"Mixed", mastery:"data-b-mixed" }, window.DQB || {});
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
   HIDING THE ANSWER — the tool passes its values (v:…) and its step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value it would show early is masked "?" (it.maskV), and
   any step words that would say it have it replaced by "?" (it.hideNums).
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1), m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, noGrow:true, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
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

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 4 && q.kind === "gallery"){
      add("plots", "Six scatter plots", "Six scatter plots, A to F. Look at the direction, how close the points are to a line, and whether they follow a curve.", { dur:1300 });
      add("match", "Match them", "Click each gap to choose the scatter plot it describes.", { live:true });
      add("check", "Check", "Each description and its scatter plot.", { dur:1000, dyn:"gcheck", w:R.order.map(k => ({ note:`${GDESC[k]}: ${R.gal.find(g => g.d === k).letter}` })) });
      const s1 = R.gal.find(g => g.pair === "strong"), s2 = R.gal.find(g => g.pair === "steep");
      add("steep", "Steeper is not stronger", `${s2.letter} is steeper than ${s1.letter}, but ${s1.letter} is stronger: its points are closer to a line. Strength is how close the points are to a line, not how steep the line is.`,
        { dur:1200, w:[{ note:`${s1.letter} is stronger; ${s2.letter} is only steeper` }] });
      return finish(st);
    }
    const c = R.c, P = R.P;
    if(q.tab === 1 && q.kind === "vars"){
      add("sort", "One variable or two?", "For each question: is ONE thing measured, or are TWO things measured on each person or thing? Click to choose.", { live:true });
      add("check", "Check each one", "What each question measures.", { dur:900, dyn:"check", w:R.qs.map((o, j) => ({ note:`${j + 1}. ${o.two ? `two: ${o.ind.toLowerCase()} and ${o.dep.toLowerCase()}` : o.grp ? `one: ${o.v}, compared across ${o.g}` : `one: ${o.v}`}` })) });
      add("across", "Which goes across?", "For each two-variable question: which variable goes across, on the horizontal axis? Click it.", { live:true });
      add("check2", "Across and up", "The variable that might explain or predict the other goes across. The one being explained or predicted goes up.", { dur:900, dyn:"check2",
        w:R.qs.filter(o => o.two).map(o => ({ note:`${o.ind} across, ${o.dep.toLowerCase()} up: ${o.why}` })) });
      const first = R.qs.find(o => o.two);
      add("scatter", "A scatter plot", `Data for "${first.q}" Each ${c.who}'s two measurements make one dot.`, { dur:1800, w:[{ note:`${R.n} ${c.whos}: ${R.n} dots` }] });
      const k = R.pick;
      add("dot", `Each dot is one ${c.who}`, `This dot is a ${c.who} with ${ptW(c, P[k])}: across, then up. A scatter plot shows the two measurements together, so we can look for a pattern.`,
        { dur:1100, w:[{ note:`the dot ${ptN(P[k])}: ${ptW(c, P[k])}` }] });
      if(S.set.sent) sayStep(add, "Each dot is one person or thing; across, then up.");
      return finish(st);
    }
    if(q.tab === 1){
      add("plots", "The scatter plot", `Each dot is one ${c.who}: the ${c.xs} and the ${c.ys}.`, { dur:1300 });
      if(S.set.pred) add("guess", "Predict first", `${c.ask} Choose one.`, { live:true });
      add("assoc", "An association", `As the ${c.xs} goes up, the ${c.ys} tends to go up too: a strong positive association.`, { dur:1100, dyn:"assoc", w:[{ note:`${c.xs} and ${c.ys}: a strong positive association` }] });
      add("hide", "What does it hide?", `The ${c.zs} on each ${c.who}. Colour each dot by it: the ${c.hot} are at the top right.`, { dur:1300, w:[{ note:`hidden: the ${c.zs}` }] });
      add("third", "A third variable", `The ${c.zs} goes with BOTH: as it goes up, the ${c.xs} goes up and so does the ${c.ys}.`, { dur:1500, w:[{ note:`${c.zs} → ${c.xs}; ${c.zs} → ${c.ys}` }] });
      add("cause", "An association is not a cause", c.no, { dur:900, w:[{ note:"associated, but not cause and effect" }] });
      if(S.set.sent) sayStep(add, "Two variables can be associated because a third variable affects both.");
      return finish(st);
    }
    if(q.tab === 2){
      const fr = R.fr, brk = fr.x0 > 0 || fr.y0 > 0;
      add("axes", "Draw the axes", `${c.xn} goes across: the values go from ${vs(R.xlo)} to ${vs(R.xhi)}, so the scale runs from ${vs(fr.x0)} to ${vs(fr.x1)} in steps of ${vs(fr.xs)}. ${c.yn} goes up: from ${vs(fr.y0)} to ${vs(fr.y1)} in steps of ${vs(fr.ys)}.` + (brk ? " A zigzag on an axis shows that its scale doesn't start at 0." : ""),
        { dur:1100, w:[{ note:`across: ${XN(c).toLowerCase()}, ${vs(fr.x0)} to ${vs(fr.x1)}` }, { note:`up: ${YN(c).toLowerCase()}, ${vs(fr.y0)} to ${vs(fr.y1)}` }] });
      const p = P[0];
      add("first", "Plot the first pair", `${ptN(p)}: find ${vs(p[0])} across and go up; find ${vs(p[1])} up and go across. The dot goes where they meet.`, { dur:1700 });
      add("plot", "Plot the rest", "Click on the board to plot each pair in the table (the highlighted one is next), or press Next to plot them all.", { live:true, dur:600, dyn:"plot" });
      add("all", "The scatter plot", `All ${word(R.n)} pairs: one dot for each ${c.who}.`, { dur:1200, w:[{ note:`${R.n} pairs, ${R.n} dots` }] });
      if(S.set.mist && brk) add("zero", "What if the axes start at 0?", "The dots are squashed into a corner and the pattern is hard to see. That's why a scale can start near the smallest value, with a zigzag to show the gap.", { dur:1500 });
      if(S.set.sent) sayStep(add, "Describe the pattern in one sentence.");
      return finish(st);
    }
    if(q.tab === 3 && q.kind === "draw"){
      add("plots", "The scatter plot", "Where would ONE straight line fit these points best?", { dur:1200 });
      if(S.set.pred) add("guess", "Predict first", "Which line fits best: A, B or C?", { live:true });
      if(S.set.pred || S.set.mist) add("check", S.set.mist ? "Common mistakes" : "Check the lines", "What each line does.", { dur:1100, dyn:"lines",
        w:R.cands.map(cd => ({ note:`${cd.letter}: ${CANDT[cd.k]}${cd.k === "good" ? " ✓" : ""}. ${CANDW[cd.k]}` })) });
      add("draw", "Draw your own", "Drag the two handles until one straight line fits the trend.", { live:true, dyn:"draw" });
      add("good", "A line of best fit", "", { dur:1500, dyn:"good", w:[{ live:"good" }] });
      if(S.set.mean) add("mean", "The mean point", `The mean of the ${c.xs} values is ${vs(Math.round(R.L.mx * 10) / 10)} and of the ${c.ys} values ${vs(Math.round(R.L.my * 10) / 10)}. A good line passes close to this point.`,
        { dur:1100, w:[{ note:`mean point ≈ (${vs(Math.round(R.L.mx * 10) / 10)}, ${vs(Math.round(R.L.my * 10) / 10)})` }] });
      if(S.set.eq) eqStep(add);
      if(S.set.sent) sayStep(add, "The line shows the trend.");
      return finish(st);
    }
    if(q.tab === 3){
      add("plots", "The scatter plot", "Most of the points follow a pattern. Do they all?", { dur:1200 });
      if(S.set.pred) add("spot", "Predict first", "One point doesn't fit the pattern. Click it.", { live:true });
      const o = P[R.out];
      add("out", "An outlier", `${ptN(o)} is far from the pattern of the rest: an outlier.`, { dur:1000, dyn:"out", w:[{ note:`outlier: ${ptN(o)}` }] });
      add("with", "A line with it", "A line of best fit through all the points is pulled towards the outlier.", { dur:1300 });
      add("without", "And without it", "Without the outlier, the line follows the other points closely.", { dur:1300, w:[{ note:"the outlier pulls the line towards it" }] });
      add("keep", "Keep it or leave it out?", "Leave an outlier out only if it is a mistake: measured or typed wrong. If it is real, keep it, and say that it is there.", { dur:800 });
      if(S.set.sent) sayStep(add, "An outlier pulls a line of best fit towards it.");
      return finish(st);
    }
    if(q.tab === 4){
      add("plots", "The scatter plot", `Each dot is one ${c.who}.`, { dur:1200 });
      if(S.set.pred) add("guess", "Predict first", "Positive, negative, or no association?", { live:true });
      const dirTip = R.dir === "none" ? `As the ${c.xs} increases, the ${c.ys} doesn't tend to go up or down: no association.` :
        `As the ${c.xs} increases, the ${c.ys} tends to ${R.dir === "pos" ? "increase" : "decrease"}: a ${DIRW[R.dir]} association.`;
      add("dir", "Direction", dirTip, { dur:1200, dyn:"dir", w:[{ note:`direction: ${R.dir === "none" ? "none" : DIRW[R.dir]}` }] });
      if(R.dir !== "none"){
        const stTip = { strong:"The points are close to a line (or a curve): strong.", moderate:"The points follow a line but with some spread: moderate.", weak:"There is a pattern, but the points are spread out loosely: weak." }[R.str];
        add("str", "Strength", "How close are the points to a line? " + stTip, { dur:1200, w:[{ note:`strength: ${R.str}` }] });
        add("form", "Linear or not?", R.form === "curve" ? "The points follow a curve, not a straight line: non-linear." : "The points follow a straight line: linear.", { dur:1100, w:[{ note:`form: ${FORMW[R.form]}` }] });
      }
      if(S.set.outl) add("out", "Any outliers?", R.out >= 0 ? `${ptN(P[R.out])} is far from the pattern: an outlier. It isn't counted when judging the strength.` : "No point is far from the pattern: no outliers.", { dur:1000, w:[{ note:R.out >= 0 ? `outlier: ${ptN(P[R.out])}` : "no outliers" }] });
      if(S.set.sent) sayStep(add, "Direction, strength and form, in one sentence.");
      return finish(st);
    }
    /* tab 5: predict */
    add("plots", "The data and a line of best fit", "A line of best fit, drawn by eye, through the middle of the points.", { dur:1300 });
    if(q.kind === "back"){
      const ty = R.ty, tx = readX(R, R.tx);
      add("read", "Read it backwards", `Go across from ${uin(c, "y", ty)} to the line, then down: about ${HIDE("v:back", uin(c, "x", tx))}.`, { dur:1700, w:[{ note:`${c.ys} ${uin(c, "y", ty)} → ${c.xs} about ${uin(c, "x", tx)}` }] });
      if(S.set.eq) eqStep(add, { back:true });
      if(S.set.why) add("why", "Why a prediction can be wrong", "Some things that make a prediction less reliable. The ones marked apply here.", { dur:900 });
      if(S.set.sent) sayStep(add, "Reading backwards still needs the line.");
      return finish(st);
    }
    if(q.kind === "outside"){
      if(S.set.pred) add("guess", "Predict first", `Will the line give a believable ${c.ys} when the ${c.xs} is ${uin(c, "x", R.xfar)}?`, { live:true });
      add("data", "Where the data is", `The data goes from ${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}. Inside that, the line has points to follow.`, { dur:1200, w:[{ note:`the data: ${c.xs} ${vs(R.xlo)} to ${vs(R.xhi)}` }] });
      const yf = readY(R, R.yfar);
      add("read", "Follow the line out", `At ${uin(c, "x", R.xfar)}, the line gives about ${HIDE("v:far", uin(c, "y", yf))}. This is outside the data: extrapolation.`, { dur:1900, w:[{ note:`${c.xs} ${uin(c, "x", R.xfar)} → about ${uin(c, "y", yf)} (outside: extrapolation)` }] });
      add("limit", "Is it believable?", fillLH(c.far ? c.far.why : "It is far outside the data: the pattern may not carry on.", R), { dur:1100, dyn:"limit", w:[{ note:"outside the data: a guess at best" }] });
      if(S.set.why) add("why", "Why a prediction can be wrong", "Some things that make a prediction less reliable. The ones marked apply here.", { dur:900 });
      if(S.set.sent) sayStep(add, "Inside the data or outside it?");
      return finish(st);
    }
    const yi = readY(R, R.yin);
    if(S.set.pred) add("guess", "Predict first", `About what ${c.ys} would you predict when the ${c.xs} is ${uin(c, "x", R.xin)}?`, { live:true });
    add("read", "Read it from the line", `Go up from ${uin(c, "x", R.xin)} to the line, then across: about ${HIDE("v:in", uin(c, "y", yi))}. It is inside the data: interpolation.`, { dur:1700, dyn:"read",
      w:[{ note:`${c.xs} ${uin(c, "x", R.xin)} → about ${uin(c, "y", yi)} (inside: interpolation)` }] });
    const [s0, s1] = R.spread;
    add("sure", "How sure?", `The ${c.whos} near ${uin(c, "x", R.xin)} had a ${c.ys} from ${uin(c, "y", s0)} to ${uin(c, "y", s1)}: ` +
      (q.kind === "weak" ? "a weak association gives only a rough prediction." : R.str === "strong" ? "the points are close to the line, so the prediction is a good guess." : "the line gives a fair guess, not an exact answer."), { dur:1200, w:[{ note:`near ${vs(R.xin)}: ${vs(s0)} to ${vs(s1)}` }] });
    if(S.set.eq) eqStep(add);
    if(S.set.why) add("why", "Why a prediction can be wrong", "Some things that make a prediction less reliable. The ones marked apply here.", { dur:900 });
    if(S.set.sent) sayStep(add, "Inside the data or outside it?");
    return finish(st);
  }
  function sayStep(add, tip){
    if(!sentenceParts().blanks.length) return;
    add("say", "Say it in a sentence", "Click each gap to choose the word that fits.", { live:true });
    add("sent", "The sentence", tip, { dur:900, dyn:"sent", w:[{ sentence:true }] });
  }
  /* the equation of the line of best fit (a setting, off by default): two points on the line, rise over run, the intercept */
  function eqLine(){
    const R = S.R, L = R.L, fr = R.fr;
    /* two x values on grid lines near the ends of the data */
    const st = fr.xs, xa = Math.ceil((R.xlo + R.xr * .05) / st) * st, xb = Math.floor((R.xhi - R.xr * .05) / st) * st;
    const x1 = r10(xa), x2 = r10(xb > xa ? xb : xa + st);
    const y1 = r10(Math.round(yOn(L, x1) * 10) / 10), y2 = r10(Math.round(yOn(L, x2) * 10) / 10);
    const m = (y2 - y1) / (x2 - x1), mR = Number(m.toPrecision(2)), b = y1 - mR * x1;
    const bR = Math.abs(b) >= 10 ? Math.round(b) : Math.round(b * 10) / 10;
    return { x1, x2, y1, y2, rise:r10(y2 - y1), run:r10(x2 - x1), m:mR, b:bR };
  }
  function eqStep(add, o){
    const R = S.R, c = R.c, E = eqLine(), sg = E.b < 0 ? MINUS : "+";
    const tip = `Two points on the line: ${ptN([E.x1, E.y1])} and ${ptN([E.x2, E.y2])}. Gradient = rise ÷ run = ${vs(E.rise)} ÷ ${vs(E.run)} ≈ ${vs(E.m)}. So y ≈ ${vs(E.m)}x ${sg} ${vs(Math.abs(E.b))}, where x is the ${c.xs} and y the ${c.ys}.`;
    add("eq", "Its equation", tip, { dur:1300, w:[{ h:`<span class="wt">gradient</span>${NUM(`${vs(E.rise)} ÷ ${vs(E.run)} ≈ ${vs(E.m)}`)}` }, { h:`<span class="wt">line</span>${NUM(`y ≈ ${vs(E.m)}x ${sg} ${vs(Math.abs(E.b))}`)}` }] });
  }
  function finish(st){
    ST = st; IDX = {}; ST.forEach((s2, i) => { IDX[s2.id] = i; });
    WL = [];
    if(S.R && S.R.P && !(S.q.tab === 4 && S.q.kind === "gallery")) WL.push({ table:true, s:S.q.tab === 2 ? 0 : IDX.plots != null ? IDX.plots : IDX.scatter != null ? IDX.scatter : 1, cls:"tabL" });
    ST.forEach((s2, i) => s2.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : h.note ? { h:h.note, s:i, cls:"noteL" } : h.live ? { live:h.live, s:i, cls:"noteL" } : h.h ? { h:h.h, s:i } : { sentence:true, s:i })));
  }
  /* the tips that depend on what the class did */
  function tipOf(s2){
    const R = S.R, v = S.vote, pre = S.set.pred && v != null, c = R.c;
    if(s2.dyn === "check" && S.tv.some(x => x)){
      const n = R.qs.filter((o, j) => S.tv[j] === (o.two ? "2" : "1")).length;
      return s2.tip + ` We got ${n} of ${R.qs.length}.` + (R.qs.some((o, j) => o.grp && S.tv[j] === "2") ? " Comparing groups (two schools, two brands) is still ONE numerical variable: a job for box plots." : "");
    }
    if(s2.dyn === "check2" && S.ac.some(x => x != null)){
      const two = R.qs.map((o, j) => [o, j]).filter(([o]) => o.two), n = two.filter(([o, j]) => S.ac[j] === "ind").length;
      return s2.tip + ` We got ${n} of ${two.length}.`;
    }
    if(s2.dyn === "assoc" && pre) return s2.tip + (v === "no" || v === "cant" ? " We were right to be careful: read on." : " But is it cause and effect? Read on.");
    if(s2.dyn === "lines" && pre){ const g = R.cands.find(cd => cd.k === "good"); return s2.tip + (v === g.letter ? ` We chose ${g.letter}: right.` : ` The best is ${g.letter}.`); }
    if(s2.dyn === "draw"){
      const L = classLine(), ab = aboveBelow(R.P, L);
      return s2.tip + (S.set.count ? ` Above: ${ab.a}, below: ${ab.b}${ab.on ? `, on it: ${ab.on}` : ""}.` : "");
    }
    if(s2.dyn === "good"){
      const L = classLine(), gap = lineGap(L, R.L, R.xlo, R.xhi, R.yr), ab = aboveBelow(R.P, R.L);
      return (S.moved ? (gap < .07 ? "Our line was close to this one: a good line of best fit. " : "Here is a better line: compare it with ours. ") : "") +
        "It follows the trend through the middle" + (S.set.count ? `: ${ab.a} points above, ${ab.b} below` : "") + "." + (S.set.stick ? " The distances above and below the line about balance." : "");
    }
    if(s2.dyn === "out" && S.set.pred && S.sel >= 0) return s2.tip + (S.sel === R.out ? " We picked it." : " We picked a different point.");
    if(s2.dyn === "dir" && pre) return s2.tip + (v === R.dir ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "limit"){
      const y = R.yfar, cp = c.cap != null && y > c.cap ? ` And the line says ${uin(c, "y", readY(R, y))}: more than ${uin(c, "y", c.cap)}, which is impossible.` : c.floor != null && y < Math.max(0, c.floor) ? ` And the line says ${uin(c, "y", readY(R, y))}: below ${uin(c, "y", Math.max(0, c.floor))}, which is impossible.` : "";
      return s2.tip + cp + (pre ? (v === "no" || v === "unsure" ? " We were right to doubt it." : " We trusted it: this is why we shouldn't.") : "");
    }
    if(s2.dyn === "read" && pre){ const ok = readY(R, R.yin); return s2.tip + (Math.abs(+v - ok) < 1e-9 ? " Our prediction was right." : " Compare with our prediction."); }
    if(s2.dyn === "gcheck" && S.gm.some(x => x != null)){ const n = R.order.filter((k, j) => S.gm[j] != null && R.gal[S.gm[j]].d === k).length; return s2.tip + ` We got ${n} of ${R.order.length}.`; }
    if(s2.dyn === "sent"){
      const P = sentenceParts(), got = P.blanks.filter((b, j) => S.picks[j] != null && b.opts[S.picks[j]] === b.ok).length, tried = P.blanks.filter((b, j) => S.picks[j] != null).length;
      if(tried) return (got === P.blanks.length ? "We filled every gap correctly. " : `We got ${got} of ${P.blanks.length} gaps right. `) + s2.tip;
    }
    return s2.tip;
  }
  /* the class's line (tab 3): through its two handles */
  function classLine(){ const H = S.line; if(!H) return S.R.start || { m:0, b:0 }; return lineThrough([H.ax, H.ay], [H.bx, H.by]); }

  /* ---------------- the sentence ---------------- */
  function sentenceParts(){
    const q = S.q, R = S.R, c = R.c, blanks = [];
    if(q.tab === 4 && q.kind === "gallery") return { blanks, kind:"none" };
    /* the choices in a fixed (alphabetical) order, so a gap's choices stay put while it is clicked */
    const abc = a => a.slice().sort();
    if(q.tab === 1 && q.kind === "vars"){ blanks.push({ opts:abc([c.xs, c.ys]), ok:c.xs }); blanks.push({ opts:abc([c.xs, c.ys]), ok:c.ys }); return { blanks, kind:"vars" }; }
    if(q.tab === 1){ blanks.push({ opts:["associated", "not associated"], ok:"associated" }); blanks.push({ opts:["causes", "doesn't cause"], ok:"doesn't cause" }); blanks.push({ opts:abc([c.zs, c.xs, c.ys]), ok:c.zs }); return { blanks, kind:"cause" }; }
    if(q.tab === 2 || (q.tab === 3 && q.kind === "draw")){
      const ok = R.dir === "pos" ? "increase" : R.dir === "neg" ? "decrease" : "neither";
      blanks.push({ opts:["increase", "decrease", "neither"], ok });
      return { blanks, kind:"trend" };
    }
    if(q.tab === 3){ blanks.push({ opts:["an outlier", "a trend"], ok:"an outlier" }); blanks.push({ opts:["towards it", "away from it"], ok:"towards it" }); return { blanks, kind:"outlier" }; }
    if(q.tab === 4){
      if(R.dir === "none"){ blanks.push({ opts:["a strong", "a weak", "no"], ok:"no" }); return { blanks, kind:"none" }; }
      blanks.push({ opts:["strong", "moderate", "weak"], ok:R.str }); blanks.push({ opts:["positive", "negative"], ok:DIRW[R.dir] }); blanks.push({ opts:["linear", "non-linear"], ok:FORMW[R.form] });
      return { blanks, kind:"describe" };
    }
    if(q.kind === "back"){ blanks.push({ opts:["up", "across"], ok:"across" }); blanks.push({ opts:["down", "across"], ok:"down" }); return { blanks, kind:"back" }; }
    const ins = q.kind !== "outside";
    blanks.push({ opts:["interpolation", "extrapolation"], ok:ins ? "interpolation" : "extrapolation" });
    blanks.push({ opts:["more", "less"], ok:ins ? "more" : "less" });
    return { blanks, kind:"predict", ins };
  }
  function sentenceHTML(filled){
    const R = S.R, c = R.c, P = sentenceParts(), picks = S.picks || [];
    let j = 0;
    const bl = () => {
      const k = j++, b = P.blanks[k];
      if(filled) return `<span class="bl ok">${b.ok}</span>`;
      const p = picks[k], st = p == null ? "" : " pick";
      return `<button type="button" class="bl${st}" data-act="bl" data-j="${k}" aria-label="Choose a word${p == null ? "" : ", now " + b.opts[p]}">${p == null ? "&nbsp;?&nbsp;" : b.opts[p]}</button>`;
    };
    switch(P.kind){
      case "vars": return `Each dot is one ${c.who}. The ${bl()} goes across and the ${bl()} goes up.`;
      case "cause": return `The ${c.xs} and the ${c.ys} are ${bl()}, but one ${bl()} the other: the ${bl()} affects both.`;
      case "trend": return `As the ${c.xs} increases, the ${c.ys} tends to ${bl()}` + (filled && R.dir === "none" ? " (no pattern)" : "") + ".";
      case "outlier": return `One point is ${bl()}: it pulls the line of best fit ${bl()}.`;
      case "none": return `There is ${bl()} association between the ${c.xs} and the ${c.ys}.`;
      case "describe": return `There is a ${bl()} ${bl()} ${bl()} association between the ${c.xs} and the ${c.ys}.`;
      case "back": return `To read backwards, go ${bl()} to the line, then ${bl()} to the scale.`;
      case "predict": return `A prediction ${P.ins ? "inside" : "outside"} the data is ${bl()}: it is ${bl()} reliable than one ${P.ins ? "outside" : "inside"} the data.`;
    }
    return "";
  }
  const sentenceText = () => sentenceHTML(true).replace(/<span class="bl ok">([^<]*)<\/span>/g, "<b>$1</b>");

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h7"/><circle cx="6.5" cy="13" r="1.4"/><circle cx="6.5" cy="8.5" r="1.4"/><path d="M14 4v16h7"/><circle cx="17" cy="15" r="1.3"/><circle cx="19.5" cy="9" r="1.3"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v17h17"/><circle cx="9" cy="12" r="1.8"/><circle cx="14" cy="9" r="1.4"/><circle cx="18" cy="6" r="1.4"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19L21 5"/><circle cx="6" cy="14" r="1.3"/><circle cx="9" cy="16" r="1.3"/><circle cx="12" cy="10" r="1.3"/><circle cx="15" cy="11" r="1.3"/><circle cx="18" cy="5" r="1.3"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v17h17"/><circle cx="8" cy="15" r="1.2"/><circle cx="11" cy="13" r="1.2"/><circle cx="13" cy="10" r="1.2"/><circle cx="17" cy="8" r="1.2"/></svg>`,
    5:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v17h17"/><path d="M5 17L20 6"/><path d="M13 20v-8.3H4" stroke-dasharray="2 2"/></svg>`
  };
  const TAG = { 1:"One or two?", 2:"Plot it", 3:"Line of best fit", 4:"Describe it", 5:"Predict" };
  function pairsTable(R){
    const c = R.c, P = R.P;
    const row = (Q, lab, k, u) => `<tr><th>${lab}${u ? ` (${u})` : ""}</th>${Q.map(p => `<td>${vs(p[k])}</td>`).join("")}</tr>`;
    if(P.length > 9){
      const h = Math.ceil(P.length / 2), A = P.slice(0, h), B = P.slice(h), many = h > 8 ? " many" : "";
      return `<table class="qPairs${many}">${row(A, c.xn, 0, c.xu)}${row(A, c.yn, 1, c.yu)}</table><table class="qPairs${many}">${row(B, c.xn, 0, c.xu)}${row(B, c.yn, 1, c.yu)}</table>`;
    }
    return `<table class="qPairs">${row(P, c.xn, 0, c.xu)}${row(P, c.yn, 1, c.yu)}</table>`;
  }
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 4 && q.kind === "gallery") return { t:"Name six scatter plots", s:"Direction, strength and form", slot:"Six scatter plots, A to F: which description goes with each?", word:true, note:"Steep doesn't mean strong. What does?" };
    const c = R.c, own = !!q.own, what = c.t(R.n);
    if(q.tab === 1 && q.kind === "vars") return { t:"One variable or two?", s:"Data with two numerical variables", slot:`Which of these questions need TWO measurements of each person or thing?<ol class="qList">${R.qs.map(o => `<li>${o.q}</li>`).join("")}</ol>`, word:true, note:"One measurement each, or a pair?" };
    if(q.tab === 1) return { t:"Association or cause?", s:"A third variable", slot:what, word:true, note:c.ask };
    if(q.tab === 2) return { t:own ? "Our data" : "Plot it", s:"A scatter plot from a table", slot:what + pairsTable(R), word:true, note:"Each pair is one dot: across, then up." };
    if(q.tab === 3 && q.kind === "draw") return { t:"A line of best fit", s:"Drawn by eye", slot:what + pairsTable(R), word:true, note:"Where would one straight line fit best?" };
    if(q.tab === 3) return { t:"A point that doesn't fit", s:"Outliers and the line of best fit", slot:what + pairsTable(R), word:true, note:"Does every point follow the pattern?" };
    if(q.tab === 4) return { t:"Describe it", s:"Direction, strength and form", slot:what + pairsTable(R), word:true, note:"What kind of association is it?" };
    if(q.kind === "back") return { t:"Work backwards", s:"Read the line the other way", slot:`When the ${c.ys} is ${uin(c, "y", R.ty)}, what is the ${c.xs}?<div class="qUnit">${what}</div>`, word:true, note:"Across to the line, then down." };
    const x = q.kind === "outside" ? R.xfar : R.xin;
    return { t:"Predict", s:q.kind === "outside" ? "Outside the data" : "From a line of best fit", slot:`Predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)}.<div class="qUnit">${what}</div>`, word:true, note:"How sure can we be?" };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old
     ones fade out, so Back plays every move in reverse. A scatter plot is a "pl" sprite (its box on the board and the
     part of the plane it shows); everything drawn on it names its plane, so when the plane moves or zooms they move with it.
     ===================================================================== */
  const G = { W:800, H:500, u:16, T:{}, ovH:{}, hit:[], handles:[] };
  const COL = { dot:"#2563eb", fit:"#c2410c", own:"#db2777", band:"#7c3aed", in:"#15803d", out:"#b45309", far:"#dc2626", ink:"#0f172a",
    muted:"#64748b", soft:"#94a3b8", line:"#334155", grid:"#e2e8f0", grid2:"#f1f5f9", axis:"#334155", guide:"#64748b", c3:["#0891b2", "#9333ea", "#ca8a04"] };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(320, w.clientWidth), H = Math.max(260, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 26), 11, 24) * fz;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* a plane's transform: data to pixels and back */
  function tf(p){
    const X = x => p.bx + (x - p.x0) / (p.x1 - p.x0) * p.bw, Y = y => p.by + p.bh - (y - p.y0) / (p.y1 - p.y0) * p.bh;
    return { p, X, Y, ix:px => p.x0 + (px - p.bx) / p.bw * (p.x1 - p.x0), iy:py => p.y0 + (p.by + p.bh - py) / p.bh * (p.y1 - p.y0) };
  }

  /* ---------------- text: ^{…} index, _{…} subscript, [o]…[/] orange, [p] purple, [g] green, [b] blue, [m] muted, [e] pink, [k] ink, [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.fit, p:COL.band, g:COL.in, b:COL.dot, m:COL.soft, e:COL.own, k:COL.ink, r:COL.far, a:COL.out };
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
      if(c === "[" && /^\[[opgbmekra]\]/.test(src.slice(i, i + 3))){ emit(buf); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf);
    if(off) out += `<tspan dy="${(-off).toFixed(3)}em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/[\^_]\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .68))).replace(/\[[opgbmekra/]\]/g, "").length;
  const txW = (s, fs, cls) => visLen(s) * fs * (cls === "ui" ? .56 : .53);

  /* ---------------- where things go ---------------- */
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  /* the space a top overlay (a vote, a card) takes, measured when it was drawn */
  const topPad = (k, base) => { const has = ovFor(k); return has && has.top ? Math.max(base, (G.ovH[has.key] || G.u * 2.6) + G.u * .3) : base; };
  /* the main plane's box: room on the left for the up scale and its name, below for the across scale and its name */
  const tickFs = () => clamp(G.u * .74, 11, 17), nameFs = () => clamp(G.u * .82, 12, 19);
  /* the widest number on an up scale */
  function yLabW(fr, fs){ let w = 0; const st = fr.ys || 1; for(let v = Math.ceil(fr.y0 / st) * st; v <= fr.y1 + 1e-9; v = r10(v + st)) w = Math.max(w, txW(vs(v), fs, "mt")); return w; }
  function mainBox(k, frac, fr){
    const u = G.u, tp = topPad(k, u * .7);
    const L = Math.max(u * 3.2, u * .45 + yLabW(fr || S.R.fr, tickFs()) + nameFs() * 1.05 + 14), B = u * 3.5, Rp = u * 1.2;
    const right = (frac ? G.W * frac : G.W) - Rp;
    return { bx:L, by:tp + u * .3, bw:Math.max(60, right - L), bh:Math.max(60, G.H - B - tp - u * .3) };
  }
  const plane = (key, box, fr, o) => Object.assign({ t:"pl", k:"P:" + key, key, bx:box.bx, by:box.by, bw:box.bw, bh:box.bh, x0:fr.x0, x1:fr.x1, y0:fr.y0, y1:fr.y1, sx:fr.xs, sy:fr.ys }, o || {});
  const dotR = (n, box) => clamp(Math.min(G.u * .44, Math.sqrt(box.bw * box.bh / Math.max(1, n)) * .11), 3.4, 10);
  const COLZ = t => { /* blue (low) to red (high) */
    const a = [37, 99, 235], b = [220, 38, 38], m = [124, 58, 237];
    const c = t < .5 ? a.map((v, i) => Math.round(v + (m[i] - v) * t * 2)) : m.map((v, i) => Math.round(v + (b[i] - v) * (t - .5) * 2));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  /* the frame when the plot must show more: a far prediction, or 0 on both axes */
  function frameWith(R, o){ return frameOf(R.P, o); }

  function scene(k){
    const q = S.q, R = S.R, u = G.u, sp = [], id = idAt(k);
    if(!q || !R) return sp;
    if(q.tab === 4 && q.kind === "gallery") return galleryScene(k);
    const c = R.c, tab = q.tab, P = R.P;
    let fr = R.fr, frac = 0;
    if(tab === 1 && q.kind === "cause" && atS(k, "third")) frac = .6;
    if(tab === 2 && isS(k, "zero")) fr = frameOf(P, { zero:true });
    if(tab === 5 && q.kind === "outside" && atS(k, "read")){
      const ys = [R.yfar];
      if(c.cap != null && R.yfar > c.cap) ys.push(c.cap);
      if(c.floor != null && R.yfar < Math.max(0, c.floor)) ys.push(Math.max(0, c.floor));
      fr = frameOf(P, { xs:[R.xfar], ys });
    }
    const box = mainBox(k, G.W < 620 ? 0 : frac, fr);
    if(frac && G.W < 620) box.bh = (box.bh - G.u * 4.2) / 2;
    /* the plane: hidden while tab 1 sorts its questions, and on tab 2 until the axes are drawn */
    let planeO = 1;
    if(tab === 1 && q.kind === "vars" && !atS(k, "scatter")) return oneOrTwo(k);
    if(tab === 2 && !atS(k, "axes")) planeO = 0;
    if(planeO <= 0) return sp;
    sp.push(plane("main", box, fr, { xn:XN(c), yn:YN(c), o:planeO }));
    const r = dotR(R.n, box);
    const pt = (i, o) => Object.assign({ t:"pt", k:"d" + i, pl:"main", ex:P[i][0], ey:P[i][1], r, c:COL.dot, z:2 }, o || {});
    const L = R.L, x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    const fitLine = (k2, o) => Object.assign({ t:"ln", k:k2 || "fit", pl:"main", m:L.m, b:L.b, xa:x0, xb:x1, c:COL.fit, w:3.4, z:1 }, o || {});

    /* ---------- tab 1 ---------- */
    if(tab === 1 && q.kind === "vars"){
      const n = R.n;
      P.forEach((p, i) => sp.push(pt(i, { fin:[.15 + .55 * i / n, .3 + .55 * i / n] })));
      if(atS(k, "dot")){
        const p = P[R.pick];
        sp.push(pt(R.pick, { ring:COL.own, r:r * 1.25, fin:null }));
        sp.push({ t:"gd", k:"g0", pl:"main", ex:p[0], ey:p[1], c:COL.own, z:1, lab:true });
      }
      return sp;
    }
    if(tab === 1){
      const zt = i => (R.Z[i] - R.zlo) / ((R.zhi - R.zlo) || 1), coloured = atS(k, "hide");
      P.forEach((p, i) => sp.push(pt(i, { c:coloured ? COLZ(zt(i)) : COL.dot })));
      if(atS(k, "assoc") && !atS(k, "hide")) sp.push(trendArrow(R, L, "main"));
      if(coloured) sp.push({ t:"lg", k:"legend", pl:"main", lo:R.zlo, hi:R.zhi, name:nameU(c.zn, c.zu), z:3 });
      if(atS(k, "third")){
        const ZP = (j) => R.Z.map((z, i) => [z, P[i][j]]), nar = G.W < 620;
        let boxes;
        if(nar){
          /* a phone: the two small plots side by side under the main one */
          const y2 = box.by + box.bh + u * 4.4, h2 = G.H - y2 - u * 3.4, w2 = (G.W - u * 1.2 - u * 3.6 * 2 - u * .8) / 2;
          boxes = [{ bx:u * 3.6, by:y2, bw:w2, bh:h2 }, { bx:u * 3.6 * 2 + w2 + u * .8, by:y2, bw:w2, bh:h2 }];
        } else {
          const bw = G.W * .4 - u * 5.4, x = G.W * .6 + u * 3.6, gap = u * 1.6, h = (box.bh - gap) / 2;
          boxes = [0, 1].map(m => ({ bx:x, by:box.by + m * (h + gap), bw, bh:h - u * 2.2 }));
        }
        [[0, c.xn, c.xu], [1, c.yn, c.yu]].forEach(([j, nm, un], m) => {
          const fr2 = frameOf(ZP(j));
          sp.push(plane("z" + j, boxes[m], fr2, { xn:nameU(c.zn, c.zu), yn:nameU(nm, un), small:true, fin:[.35, .9] }));
          ZP(j).forEach((p, i) => sp.push({ t:"pt", k:`z${j}_${i}`, pl:"z" + j, ex:p[0], ey:p[1], r:Math.max(2.6, r * .7), c:COLZ(zt(i)), z:2, fin:[.45, 1] }));
        });
      }
      return sp;
    }

    /* ---------- tab 2: plot it ---------- */
    if(tab === 2){
      const live = isS(k, "plot"), nShow = atS(k, "all") ? R.n : live ? S.plotted : atS(k, "first") ? 1 : 0;
      for(let i = 0; i < nShow; i++) sp.push(pt(i, isS(k, "first") && i === 0 ? { fin:[.62, .9] } : live && i === S.plotted - 1 && S.justPlotted ? {} : {}));
      if(isS(k, "first")){
        const p = P[0];
        sp.push({ t:"gd", k:"g0", pl:"main", ex:p[0], ey:p[1], c:COL.own, z:1, lab:true, fin:[.05, .55] });
      }
      if(live && S.plotted < R.n){
        /* the next pair, waiting: a faint marker on each axis */
        const p = P[S.plotted];
        sp.push({ t:"tick", k:"next", pl:"main", ex:p[0], ey:p[1], c:COL.own, z:3 });
      }
      if(live && S.miss) sp.push({ t:"pt", k:"miss", pl:"main", ex:S.miss.x, ey:S.miss.y, r:r * 1.1, c:"#fff", ring:COL.far, z:3 });
      return sp;
    }

    /* ---------- tab 3: line of best fit ---------- */
    if(tab === 3 && q.kind === "draw"){
      P.forEach((p, i) => sp.push(pt(i)));
      const show = isS(k, "guess") || isS(k, "check");
      if(show){
        R.cands.forEach((cd, j) => {
          const good = cd.k === "good", chk = isS(k, "check"), col = chk ? (good ? COL.fit : COL.far) : COL.c3[j];
          if(cd.path) sp.push({ t:"pa", k:"cand" + cd.letter, pl:"main", pts:cd.path, c:col, w:2.6, dash:chk && !good ? "7 5" : "", z:1, o:chk && !good ? .8 : 1 });
          else sp.push({ t:"ln", k:"cand" + cd.letter, pl:"main", m:cd.L.m, b:cd.L.b, xa:cd.k === "zero" ? 0 : x0, xb:x1, c:col, w:good && chk ? 3.4 : 2.6, dash:chk && !good ? "7 5" : "", z:1, o:chk && !good ? .8 : 1 });
          sp.push({ t:"tag", k:"candT" + cd.letter, pl:"main", alts:candTagAt(cd, R, j), h:chk ? `${cd.letter} ${good ? "✓" : "✗"} ${CANDT[cd.k]}` : cd.letter, c:col, z:3 });
        });
      }
      if(isS(k, "draw")) classLineSprites(sp, R, true);
      if(atS(k, "good")){
        const moved = S.moved && lineGap(classLine(), L, R.xlo, R.xhi, R.yr) >= .07;
        if(moved && isS(k, "good")){ const C = classLine(); sp.push({ t:"ln", k:"mine", pl:"main", m:C.m, b:C.b, xa:x0, xb:x1, c:COL.own, w:2.4, dash:"6 5", z:1, o:.75 }); }
        sp.push(fitLine("fit", { k:"own", from:"own" }));
        if(isS(k, "good") && S.set.stick) sp.push({ t:"sk", k:"sticks", pl:"main", m:L.m, b:L.b, pts:P, z:0 });
      }
      if(atS(k, "mean")) sp.push({ t:"mk", k:"meanpt", pl:"main", ex:L.mx, ey:L.my, c:COL.fit, z:3, lab:isS(k, "mean") });
      if(isS(k, "eq")){ const E = eqLine(); [[E.x1, E.y1], [E.x2, E.y2]].forEach((p2, j) => sp.push({ t:"mk", k:"eqp" + j, pl:"main", ex:p2[0], ey:p2[1], c:COL.band, z:3, lab:true })); sp.push({ t:"rr", k:"rise", pl:"main", E, z:2 }); }
      return sp;
    }
    if(tab === 3){
      P.forEach((p, i) => sp.push(pt(i, i === R.out && atS(k, "out") ? { ring:COL.own } : S.sel === i && isS(k, "spot") ? { ring:COL.band } : {})));
      if(atS(k, "with")){
        const W2 = eyeLine(P);
        sp.push({ t:"ln", k:"withL", pl:"main", m:W2.m, b:W2.b, xa:x0, xb:x1, c:COL.own, w:2.6, dash:atS(k, "without") ? "7 5" : "", z:1, o:atS(k, "without") ? .85 : 1 });
        if(isS(k, "with")) sp.push({ t:"sk", k:"sticksO", pl:"main", m:W2.m, b:W2.b, pts:[P[R.out]], z:0, c:COL.own });
      }
      if(atS(k, "without")) sp.push({ t:"ln", k:"woL", pl:"main", m:R.Lwo.m, b:R.Lwo.b, xa:x0, xb:x1, c:COL.fit, w:3.4, z:1 });
      if(atS(k, "with")) sp.push({ t:"tag", k:"tagW", pl:"main", alts:tagSpot(R, eyeLine(P), .9), h:"with it", c:COL.own, z:3 });
      if(atS(k, "without")) sp.push({ t:"tag", k:"tagWo", pl:"main", alts:tagSpot(R, R.Lwo, .1), h:"without it", c:COL.fit, z:3 });
      return sp;
    }

    /* ---------- tab 4: describe it ---------- */
    if(tab === 4){
      P.forEach((p, i) => sp.push(pt(i, i === R.out && atS(k, "out") && S.set.outl ? { ring:COL.own } : {})));
      if(atS(k, "dir") && !atS(k, "str")) sp.push(R.dir === "none" ? { t:"tag", k:"noTrend", pl:"main", at:[(R.xlo + R.xhi) / 2, R.yhi + (R.fr.y1 - R.yhi) * .5], h:"no up or down pattern", c:COL.muted, z:3 } : trendArrow(R, R.out >= 0 ? R.Lwo : L, "main"));
      if(atS(k, "str") && R.dir !== "none"){
        const Lb = R.out >= 0 ? R.Lwo : L;
        if(R.form === "curve") sp.push({ t:"cb", k:"band", pl:"main", f:curveFn(R), d:bandHalf(R, true), xa:R.xlo, xb:R.xhi, z:0 });
        else sp.push({ t:"bd", k:"band", pl:"main", m:Lb.m, b:Lb.b, d:bandHalf(R, false), xa:x0, xb:x1, z:0 });
      }
      if(atS(k, "form") && R.dir !== "none"){
        if(R.form === "curve") sp.push({ t:"pa", k:"shape", pl:"main", pts:curvePts(R), c:COL.fit, w:3, z:1, smooth:true });
        else { const Lb = R.out >= 0 ? R.Lwo : L; sp.push({ t:"ln", k:"shape", pl:"main", m:Lb.m, b:Lb.b, xa:x0, xb:x1, c:COL.fit, w:3, z:1 }); }
      }
      return sp;
    }

    /* ---------- tab 5: predict ---------- */
    P.forEach((p, i) => sp.push(pt(i, { o:atS(k, "sure") && isS(k, "sure") && !nearOf(R).has(i) ? .35 : 1 })));
    const ext = q.kind === "outside" && atS(k, "read");
    if(ext){
      const lo = Math.min(R.xlo, R.xfar), hi = Math.max(R.xhi, R.xfar), toR = R.xfar > R.xhi;
      sp.push(fitLine("fit", { xa:x0, xb:x1 }));
      sp.push({ t:"ln", k:"fitX", pl:"main", m:L.m, b:L.b, xa:toR ? x1 : R.xfar, xb:toR ? R.xfar : x0, c:COL.fit, w:2.8, dash:"8 6", z:1 });
      /* beyond the data: amber, then red */
      const mid = toR ? R.xhi + R.xr * .5 : R.xlo - R.xr * .5;
      sp.push({ t:"vb", k:"bOut", pl:"main", xa:toR ? R.xhi : Math.max(mid, lo - 1e9), xb:toR ? Math.min(mid, hi + 1e9) : R.xlo, fill:"rgba(180,83,9,.09)", z:0, lab:"outside the data", lc:COL.out });
      sp.push({ t:"vb", k:"bFar", pl:"main", xa:toR ? mid : -1e9, xb:toR ? 1e9 : mid, fill:"rgba(220,38,38,.08)", z:0, lab:"far outside", lc:COL.far });
      sp.push({ t:"gd", k:"gFar", pl:"main", ex:R.xfar, ey:R.yfar, c:COL.far, z:2, lab:true, toLine:true });
      if(atS(k, "limit")){
        if(c.cap != null && R.yfar > c.cap) sp.push({ t:"hb", k:"cap", pl:"main", ya:c.cap, yb:1e9, fill:"rgba(220,38,38,.1)", lab:`more than ${uin(c, "y", c.cap)}: impossible`, z:0 });
        else if(c.floor != null && R.yfar < Math.max(0, c.floor)) sp.push({ t:"hb", k:"cap", pl:"main", ya:-1e9, yb:Math.max(0, c.floor), fill:"rgba(220,38,38,.1)", lab:`below ${uin(c, "y", Math.max(0, c.floor))}: impossible`, z:0 });
      }
    } else if(atS(k, "plots")) sp.push(fitLine("fit"));
    if((q.kind === "outside" && isS(k, "data")) || (q.kind !== "outside" && q.kind !== "back" && atS(k, "read") && !atS(k, "why")))
      sp.push({ t:"vb", k:"bIn", pl:"main", xa:R.xlo, xb:R.xhi, fill:"rgba(21,128,61,.08)", z:0, lab:"inside the data", lc:COL.in });
    if(ext) sp.push({ t:"vb", k:"bIn", pl:"main", xa:R.xlo, xb:R.xhi, fill:"rgba(21,128,61,.08)", z:0, lab:"inside the data", lc:COL.in });
    if(q.kind !== "outside" && q.kind !== "back" && atS(k, "read")) sp.push({ t:"gd", k:"gIn", pl:"main", ex:R.xin, ey:R.yin, c:COL.in, z:2, lab:true, toLine:true });
    if(q.kind === "back" && atS(k, "read")) sp.push({ t:"gd", k:"gBack", pl:"main", ex:R.tx, ey:R.ty, c:COL.in, z:2, lab:true, toLine:true, back:true });
    if(isS(k, "sure")){
      if(q.kind === "back"){
        const st = ST[k], xs2 = st.xs2 || [];
        if(xs2.length) sp.push({ t:"brx", k:"spread", pl:"main", xa:Math.min(...xs2), xb:Math.max(...xs2), y:R.ty, c:COL.band, z:3 });
      } else sp.push({ t:"bry", k:"spread", pl:"main", ya:R.spread[0], yb:R.spread[1], x:R.xin, c:COL.band, z:3 });
    }
    if(isS(k, "eq")){ const E = eqLine(); [[E.x1, E.y1], [E.x2, E.y2]].forEach((p2, j) => sp.push({ t:"mk", k:"eqp" + j, pl:"main", ex:p2[0], ey:p2[1], c:COL.band, z:3, lab:true })); }
    return sp;
  }
  const sceneAt = k => scene(k);
  /* one variable or two: a dot plot of one measurement beside a scatter plot of both */
  function oneOrTwo(k){
    const R = S.R, c = R.c, u = G.u, P = R.P, sp = [];
    const top = topPad(k, u * .7) + u * 1.6, bot = G.H - u * 3.4;
    if(bot - top < u * 5) return sp;
    const half = G.W / 2, Lw = mainBox(k, 0, R.fr).bx;
    const fy = frameOf(P.map(p => [p[1], 0]));
    /* the dot plot: each value stacked in bins of half a step */
    const bw = (fy.xs || 1) / 2, cnt = {}, lev = P.map(p => { const b = Math.round(p[1] / bw); const l = cnt[b] || 0; cnt[b] = l + 1; return [b * bw, l]; });
    const mx = Math.max(...Object.values(cnt));
    const fx = { x0:fy.x0, x1:fy.x1, y0:0, y1:Math.max(4, mx + 1), xs:fy.xs, ys:1 };
    const b1 = { bx:u * 1.2, by:top, bw:half - u * 2.6, bh:bot - top };
    const nar = G.W < 620;
    sp.push(plane("dp", b1, fx, { xn:YN(c), noY:true, small:true, ttl:nar ? "One variable" : `One variable: just the ${c.ys}`, tc:COL.muted }));
    const r = clamp(Math.min(b1.bw / (fx.x1 - fx.x0) * bw * .45, b1.bh / (fx.y1 + 1) * .42), 3, 8);
    lev.forEach(([x, l], i) => sp.push({ t:"pt", k:"dp" + i, pl:"dp", ex:x, ey:l + .6, r, c:COL.soft, z:2 }));
    const b2 = { bx:half + Lw * .8, by:top, bw:G.W - half - Lw * .8 - u * 1.2, bh:bot - top };
    sp.push(plane("main", b2, R.fr, { xn:XN(c), yn:YN(c), small:true, ttl:nar ? "Two variables" : `Two variables: the ${c.xs} and the ${c.ys}` }));
    const r2 = clamp(dotR(R.n, b2), 3, 7);
    P.forEach((p, i) => sp.push({ t:"pt", k:"d" + i, pl:"main", ex:p[0], ey:p[1], r:r2, c:COL.dot, z:2 }));
    return sp;
  }
  /* the points near the prediction (tab 5) */
  function nearOf(R){ const set = new Set(); R.P.forEach((p, i) => { if(R.near.some(n => n[0] === p[0] && n[1] === p[1])) set.add(i); }); return set; }
  function trendArrow(R, L, pl){
    const xa = R.xlo + R.xr * .1, xb = R.xhi - R.xr * .1, off = R.yr * .2 * (L.m >= 0 ? 1 : 1);
    return { t:"ar", k:"trend", pl, xa, ya:yOn(L, xa) + off, xb, yb:yOn(L, xb) + off, c:COL.band, z:3 };
  }
  /* half the width of the strength band: holds about 90% of the points */
  function bandHalf(R, curve){
    const f = curve ? curveFn(R) : (x => yOn(R.out >= 0 ? R.Lwo : R.L, x));
    const res = R.P.filter((p, i) => i !== R.out).map(p => Math.abs(p[1] - f(p[0]))).sort((a, b) => a - b);
    return Math.max(res[Math.floor(res.length * .88)] || 0, R.yr * .03);
  }
  /* the curve through curved data (a quadratic, least squares) */
  function curveFn(R){
    const Q = R.P.filter((p, i) => i !== R.out), n = Q.length, xs = Q.map(p => p[0]), ys = Q.map(p => p[1]);
    const cx = sum(xs) / n, sx = sdPop(xs) || 1, u = xs.map(x => (x - cx) / sx);
    const Sk = k => sum(u.map(v => Math.pow(v, k))), Tk = k => sum(u.map((v, i) => Math.pow(v, k) * ys[i]));
    const A = [[n, Sk(1), Sk(2)], [Sk(1), Sk(2), Sk(3)], [Sk(2), Sk(3), Sk(4)]], B = [Tk(0), Tk(1), Tk(2)];
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A) || 1, col = j => A.map((row, i) => row.map((v, k) => k === j ? B[i] : v));
    const c0 = det(col(0)) / D, c1 = det(col(1)) / D, c2 = det(col(2)) / D;
    return x => { const v = (x - cx) / sx; return c0 + c1 * v + c2 * v * v; };
  }
  function curvePts(R){ const f = curveFn(R), out = []; for(let i = 0; i <= 40; i++){ const x = R.xlo + R.xr * i / 40; out.push([x, f(x)]); } return out; }
  /* where a candidate line's letter can go: spots along it, the first that is clear of the others is used */
  function candTagAt(cd, R, j){
    const fr = [.9, .76, .62, .48, .34, .2, .1], rot = fr.slice(j * 2).concat(fr.slice(0, j * 2));
    if(cd.path) return rot.map(f => cd.path[Math.min(cd.path.length - 1, Math.round((cd.path.length - 1) * f))].slice());
    return rot.map(f => { const x = R.xlo + R.xr * f; return [x, yOn(cd.L, x)]; });
  }
  const tagSpot = (R, L, f) => [.9, .1, .75, .25, .5].map(g => { const x = R.xlo + R.xr * (f > .5 ? g : 1 - g); return [x, yOn(L, x)]; });
  /* the class's line: two handles and the line through them, with the count above and below */
  function classLineSprites(sp, R, live){
    if(!S.line){ const L0 = R.start, xa = R.xlo + R.xr * .15, xb = R.xhi - R.xr * .15; S.line = { ax:xa, ay:yOn(L0, xa), bx:xb, by:yOn(L0, xb) }; }
    const H = S.line, C = classLine();
    S.locked.forEach((Lk, j) => sp.push({ t:"ln", k:"lock" + j, pl:"main", m:Lk.m, b:Lk.b, xa:-1e9, xb:1e9, c:COL.muted, w:2.2, dash:"6 5", z:1, o:.8 }));
    sp.push({ t:"ln", k:"own", pl:"main", m:C.m, b:C.b, xa:-1e9, xb:1e9, c:COL.own, w:3.2, z:1 });
    if(live){
      sp.push({ t:"hd", k:"hA", pl:"main", ex:H.ax, ey:H.ay, c:COL.own, z:3, w:"a" });
      sp.push({ t:"hd", k:"hB", pl:"main", ex:H.bx, ey:H.by, c:COL.own, z:3, w:"b" });
      if(S.set.count) sp.push({ t:"ab", k:"ab", pl:"main", m:C.m, b:C.b, pts:R.P, z:2 });
      if(S.set.mean) sp.push({ t:"mk", k:"meanpt", pl:"main", ex:R.L.mx, ey:R.L.my, c:COL.fit, z:3 });
    }
  }

  /* ---------------- tab 4: six small plots ---------------- */
  function galleryScene(k){
    const R = S.R, u = G.u, sp = [], tp = topPad(k, u * .6);
    const cols = G.W < 560 ? 2 : 3, rows = Math.ceil(6 / cols), gx = u * .9, gy = u * 2.2;
    const W2 = (G.W - u * 1.2 - gx * (cols - 1)) / cols, H2 = (G.H - tp - u * .4 - gy * rows) / rows;
    const chk = atS(k, "check"), st = isS(k, "steep");
    R.gal.forEach((g, i) => {
      const col = i % cols, row = Math.floor(i / cols), bx = u * .6 + col * (W2 + gx), by = tp + row * (H2 + gy);
      const box = { bx:bx + u * .3, by:by + u * .3, bw:W2 - u * .6, bh:H2 - u * .6 };
      const hl = st && (g.pair === "strong" || g.pair === "steep");
      sp.push(plane("g" + i, box, { x0:0, x1:10, y0:-.4, y1:10.4 }, { mini:true, letter:g.letter, cap:chk ? GDESC[g.d] : "", o:st && !hl ? .35 : 1, hl }));
      const r = clamp(Math.min(box.bw, box.bh) * .035, 2.6, 6);
      g.P.forEach((p, j) => sp.push({ t:"pt", k:`g${i}_${j}`, pl:"g" + i, ex:p[0], ey:p[1], r, c:COL.dot, z:2, o:st && !hl ? .35 : 1 }));
      if(hl){
        sp.push({ t:"ln", k:"gl" + i, pl:"g" + i, m:g.L.m, b:g.L.b, xa:.6, xb:9.4, c:COL.fit, w:2.6, z:1 });
        const res = g.P.map(p => Math.abs(p[1] - yOn(g.L, p[0]))).sort((a, b) => a - b);
        sp.push({ t:"bd", k:"gb" + i, pl:"g" + i, m:g.L.m, b:g.L.b, d:res[Math.floor(res.length * .88)], xa:.6, xb:9.4, z:0 });
      }
    });
    return sp;
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "ex", "ey", "r", "o", "bx", "by", "bw", "bh", "x0", "x1", "y0", "y1", "m", "b", "xa", "xb", "ya", "yb", "d", "w"];
  function blend(A, B, e){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * (1 - seg(e, 0, .45)), fin:null })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){
        const f = b.fin ? seg(e, b.fin[0], b.fin[1]) : seg(e, .38, 1);
        const m = Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * f });
        if(b.t === "pt" && b.fin) m.r = b.r * (.35 + .65 * ease(f));
        out.push(m); return;
      }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number" && isFinite(a[p]) && isFinite(b[p])) m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, e);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, e);
      if(a.c && b.c && a.c !== b.c && e < .5) m.c = a.c;
      if(a.ring && !b.ring && e < .5) m.ring = a.ring;
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, B = sceneAt(k);
    if(S.chip){ const A = S.chip.A; return blend(A, B, ease(clamp(S.chip.t, 0, 1))); }
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1), B, ease(S.pr));
  }

  /* ---------------- drawing ---------------- */
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot){
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${rot ? ` transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"` : ""}>${tsp(h)}</text>`;
  }
  const NICE = [.1, .2, .25, .5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];
  const nextNice = v => NICE.find(c => c > v + 1e-9) || v * 2;
  const niceSt = span => { const C = [.1, .2, .25, .5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000]; return C.find(s => span / s <= 8) || 10000; };
  function drawPlane(s, o){
    const T = tf(s), u = G.u, { bx, by, bw, bh } = s, small = s.small || s.mini;
    let h = `<g opacity="${o.toFixed(3)}">`;
    h += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="#fff"${s.hl ? ` stroke="${COL.band}" stroke-width="2.4"` : ""}/>`;
    if(s.mini){
      h += `<path d="M${bx} ${by} V${by + bh} H${bx + bw}" fill="none" stroke="${COL.axis}" stroke-width="1.8"/>`;
      const fs = clamp(u * .95, 12, 22), cx = bx + fs * .9, cy = by + fs * .9;
      h += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(fs * .78).toFixed(1)}" fill="${s.hl ? COL.band : COL.ink}"/>` + oneText(cx, cy + fs * .36, s.letter, fs, "middle", "ui", "#fff", 1);
      if(s.cap){ const cf = clamp(u * .72, 11, 16); let ff = cf; const ww = txW(s.cap, cf, "ui"); if(ww > bw) ff = cf * bw / ww; h += oneText(bx + bw / 2, by + bh + ff * 1.35, s.cap, ff, "middle", "ui", COL.ink, 1, true); }
      return h + `</g>`;
    }
    const minPx = small ? u * 2.3 : u * 1.7, lx = Math.max(...[s.x0, s.x1].map(v => vs(Math.round(v)).length));
    let stepX = s.sx && (s.x1 - s.x0) / s.sx <= 12 ? s.sx : niceSt(s.x1 - s.x0); while(bw * stepX / (s.x1 - s.x0) < minPx * (lx > 3 ? 1.35 : 1)) stepX = nextNice(stepX);
    let stepY = s.sy && (s.y1 - s.y0) / s.sy <= 12 ? s.sy : niceSt(s.y1 - s.y0); while(bh * stepY / (s.y1 - s.y0) < (small ? u * 1.3 : u * 1.15)) stepY = nextNice(stepY);
    /* light grid at every labelled step, fainter halves between */
    const gx0 = Math.ceil(s.x0 / stepX - 1e-9) * stepX, gy0 = Math.ceil(s.y0 / stepY - 1e-9) * stepY;
    for(let v = gx0; v <= s.x1 + 1e-9; v = r10(v + stepX)){ const X = T.X(v); h += `<line x1="${X.toFixed(1)}" y1="${by}" x2="${X.toFixed(1)}" y2="${(by + bh).toFixed(1)}" stroke="${COL.grid}" stroke-width="1"/>`; }
    if(!s.noY) for(let v = gy0; v <= s.y1 + 1e-9; v = r10(v + stepY)){ const Y = T.Y(v); h += `<line x1="${bx}" y1="${Y.toFixed(1)}" x2="${(bx + bw).toFixed(1)}" y2="${Y.toFixed(1)}" stroke="${COL.grid}" stroke-width="1"/>`; }
    h += s.noY ? `<line x1="${bx}" y1="${(by + bh).toFixed(1)}" x2="${(bx + bw).toFixed(1)}" y2="${(by + bh).toFixed(1)}" stroke="${COL.axis}" stroke-width="2"/>` : `<path d="M${bx} ${by} V${(by + bh).toFixed(1)} H${(bx + bw).toFixed(1)}" fill="none" stroke="${COL.axis}" stroke-width="2"/>`;
    if(s.ttl){ const tf2 = clamp(u * .78, 12, 18); let f3 = tf2; const ww = txW(s.ttl, f3, "ui"); if(ww > bw + u * 3) f3 = Math.max(10, f3 * (bw + u * 3) / ww); h += oneText(bx + bw / 2, by - u * .55, s.ttl, f3, "middle", "ui", s.tc || COL.ink, 1); }
    /* the zigzag: this scale doesn't start at 0 */
    const zz = (x, y, horiz) => { const a = clamp(u * .34, 4.5, 8); return horiz ? `<path d="M${x - a * 1.4} ${y} l${a * .45} ${-a} l${a * .9} ${a * 2} l${a * .9} ${-a * 2} l${a * .45} ${a}" fill="none" stroke="${COL.axis}" stroke-width="1.8" stroke-linejoin="round"/>` : `<path d="M${x} ${y - a * 1.4} l${-a} ${a * .45} l${a * 2} ${a * .9} l${-a * 2} ${a * .9} l${a} ${a * .45}" fill="none" stroke="${COL.axis}" stroke-width="1.8" stroke-linejoin="round"/>`; };
    const za = clamp(u * .34, 4.5, 8);
    if(s.x0 > 1e-9) h += `<rect x="${(bx + u * 1.1 - za * 1.5).toFixed(1)}" y="${(by + bh - 3).toFixed(1)}" width="${(za * 3).toFixed(1)}" height="6" fill="#fff"/>` + zz(bx + u * 1.1, by + bh, true);
    if(s.y0 > 1e-9 && !s.noY) h += `<rect x="${(bx - 3).toFixed(1)}" y="${(by + bh - u * 1.1 - za * 1.5).toFixed(1)}" width="6" height="${(za * 3).toFixed(1)}" fill="#fff"/>` + zz(bx, by + bh - u * 1.1, false);
    const fs = small ? clamp(u * .62, 9.5, 13) : clamp(u * .74, 11, 17);
    for(let v = gx0; v <= s.x1 + 1e-9; v = r10(v + stepX)){ const X = T.X(v); h += `<line x1="${X.toFixed(1)}" y1="${(by + bh).toFixed(1)}" x2="${X.toFixed(1)}" y2="${(by + bh + u * .3).toFixed(1)}" stroke="${COL.axis}" stroke-width="1.6"/>` + oneText(X, by + bh + u * .3 + fs * 1.05, vs(v), fs, "middle", "mt", COL.line, 1); }
    if(!s.noY) for(let v = gy0; v <= s.y1 + 1e-9; v = r10(v + stepY)){ const Y = T.Y(v); h += `<line x1="${(bx - u * .3).toFixed(1)}" y1="${Y.toFixed(1)}" x2="${bx}" y2="${Y.toFixed(1)}" stroke="${COL.axis}" stroke-width="1.6"/>` + oneText(bx - u * .45, Y + fs * .35, vs(v), fs, "end", "mt", COL.line, 1); }
    /* the names: across under the scale, up beside it */
    const nf = small ? clamp(u * .66, 10, 14) : clamp(u * .82, 12, 19);
    if(s.xn){ let f2 = nf; const ww = txW(s.xn, f2, "ui"); if(ww > bw) f2 = Math.max(9, f2 * bw / ww); h += oneText(bx + bw / 2, by + bh + u * .3 + fs * 1.05 + f2 * 1.5, s.xn, f2, "middle", "ui", COL.ink, 1); }
    if(s.yn && !s.noY){
      let f2 = nf; const ww = txW(s.yn, f2, "ui"); if(ww > bh) f2 = Math.max(9, f2 * bh / ww);
      let lw = 0; for(let v = gy0; v <= s.y1 + 1e-9; v = r10(v + stepY)) lw = Math.max(lw, txW(vs(v), fs, "mt"));
      const x = Math.max(f2 * .8, bx - u * .45 - lw - f2 * .2 - 9);
      h += oneText(x, by + bh / 2, s.yn, f2, "middle", "ui", COL.ink, 1, false, -90);
    }
    return h + `</g>`;
  }
  /* a line y = mx + b from xa to xb, cut to the plane */
  function lineSeg(T, s){
    const p = T.p; let xa = Math.max(s.xa, p.x0), xb = Math.min(s.xb, p.x1);
    if(xb <= xa) return null;
    const f = x => s.m * x + s.b;
    /* cut to the top and bottom */
    if(Math.abs(s.m) > 1e-12){
      const xy0 = (p.y0 - s.b) / s.m, xy1 = (p.y1 - s.b) / s.m, lo = Math.min(xy0, xy1), hi = Math.max(xy0, xy1);
      xa = Math.max(xa, lo); xb = Math.min(xb, hi);
      if(xb <= xa) return null;
    } else if(s.b < p.y0 || s.b > p.y1) return null;
    return [T.X(xa), T.Y(f(xa)), T.X(xb), T.Y(f(xb))];
  }
  function renderSprite(s, T){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "pl": return drawPlane(s, o);
      case "pt": {
        const X = T.X(s.ex), Y = T.Y(s.ey);
        let h = `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${s.r.toFixed(1)}" fill="${s.c || COL.dot}" stroke="#fff" stroke-width="1.4" opacity="${o.toFixed(3)}"/>`;
        if(s.ring) h += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(s.r + u * .42).toFixed(1)}" fill="none" stroke="${s.ring}" stroke-width="2.6" opacity="${o.toFixed(3)}"/>`;
        return h;
      }
      case "ln": {
        const L = lineSeg(T, s); if(!L) return "";
        return `<line x1="${L[0].toFixed(1)}" y1="${L[1].toFixed(1)}" x2="${L[2].toFixed(1)}" y2="${L[3].toFixed(1)}" stroke="${s.c}" stroke-width="${(s.w || 3).toFixed(1)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "pa": {
        const d = s.pts.map((p, i) => (i ? "L" : "M") + T.X(p[0]).toFixed(1) + " " + T.Y(p[1]).toFixed(1)).join(" ");
        return `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 3}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      }
      case "vb": {
        const p = T.p, xa = Math.max(s.xa, p.x0), xb = Math.min(s.xb, p.x1); if(xb <= xa) return "";
        const X1 = T.X(xa), X2 = T.X(xb);
        let h = `<rect x="${X1.toFixed(1)}" y="${p.by.toFixed(1)}" width="${(X2 - X1).toFixed(1)}" height="${p.bh.toFixed(1)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
        if(s.lab){ const fs = clamp(u * .66, 10, 15), w = txW(s.lab, fs, "ui"); if(w < X2 - X1 - 6) h += oneText((X1 + X2) / 2, p.by + fs * 1.3, s.lab, fs, "middle", "ui", s.lc, o, true); }
        return h;
      }
      case "hb": {
        const p = T.p, ya = Math.max(s.ya, p.y0), yb = Math.min(s.yb, p.y1); if(yb <= ya) return "";
        const Y1 = T.Y(yb), Y2 = T.Y(ya), fs = clamp(u * .7, 11, 16);
        return `<rect x="${p.bx.toFixed(1)}" y="${Y1.toFixed(1)}" width="${p.bw.toFixed(1)}" height="${(Y2 - Y1).toFixed(1)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>` +
          `<line x1="${p.bx}" y1="${(s.ya > p.y0 ? Y2 : Y1).toFixed(1)}" x2="${(p.bx + p.bw).toFixed(1)}" y2="${(s.ya > p.y0 ? Y2 : Y1).toFixed(1)}" stroke="${COL.far}" stroke-width="2" stroke-dasharray="6 4" opacity="${o.toFixed(3)}"/>` +
          (s.lab ? oneText(p.bx + u * .5, (s.ya > p.y0 ? (Y2 - fs * .5 < p.by + fs * 2.6 ? Y2 + fs * 1.3 : Y2 - fs * .5) : Y1 + fs * 1.3), s.lab, fs, "start", "ui", COL.far, o, true) : "");
      }
      case "bd": case "cb": {
        const p = T.p, xa = Math.max(s.xa, p.x0), xb = Math.min(s.xb, p.x1), N = s.t === "cb" ? 30 : 1, f = s.t === "cb" ? s.f : (x => s.m * x + s.b);
        const top = [], bot = [];
        for(let i = 0; i <= N; i++){ const x = xa + (xb - xa) * i / N; top.push([T.X(x), T.Y(clamp(f(x) + s.d, p.y0, p.y1))]); bot.push([T.X(x), T.Y(clamp(f(x) - s.d, p.y0, p.y1))]); }
        const d = "M" + top.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L") + " L" + bot.reverse().map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L") + "Z";
        return `<path d="${d}" fill="rgba(124,58,237,.12)" stroke="rgba(124,58,237,.45)" stroke-width="1.4" stroke-dasharray="5 4" opacity="${o.toFixed(3)}"/>`;
      }
      case "sk": {
        let h = `<g opacity="${o.toFixed(3)}" stroke-linecap="round">`;
        s.pts.forEach(([x, y]) => { const yl = s.m * x + s.b, X = T.X(x); h += `<line x1="${X.toFixed(1)}" y1="${T.Y(y).toFixed(1)}" x2="${X.toFixed(1)}" y2="${T.Y(yl).toFixed(1)}" stroke="${s.c || (y > yl ? COL.in : COL.band)}" stroke-width="2.2"/>`; });
        return h + `</g>`;
      }
      case "ab": {
        /* above the line: a small green tick; below: purple */
        let h = `<g opacity="${o.toFixed(3)}">`;
        s.pts.forEach(([x, y]) => { const d = y - (s.m * x + s.b); if(Math.abs(d) < 1e-9) return; const X = T.X(x), Y = T.Y(y), r = u * .22; h += d > 0 ? `<path d="M${X - r} ${Y - u * .62} l${r} ${-r} l${r} ${r}" fill="none" stroke="${COL.in}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${X - r} ${Y + u * .62} l${r} ${r} l${r} ${-r}" fill="none" stroke="${COL.band}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; });
        return h + `</g>`;
      }
      case "gd": {
        /* dashed guides: from the across value up to the point, and from the point across to the up scale */
        const p = T.p, X = T.X(s.ex), Y = T.Y(clamp(s.ey, p.y0, p.y1)), x0 = p.bx, yb = p.by + p.bh, fs = clamp(u * .72, 11, 16);
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="2.2" stroke-dasharray="6 5" fill="none">`;
        h += s.back ? `<line x1="${x0}" y1="${Y.toFixed(1)}" x2="${X.toFixed(1)}" y2="${Y.toFixed(1)}"/><line x1="${X.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${X.toFixed(1)}" y2="${yb.toFixed(1)}" marker-end=""/>` :
          `<line x1="${X.toFixed(1)}" y1="${yb.toFixed(1)}" x2="${X.toFixed(1)}" y2="${Y.toFixed(1)}"/><line x1="${X.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x0}" y2="${Y.toFixed(1)}"/>`;
        h += `</g>`;
        if(s.toLine) h += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(u * .34).toFixed(1)}" fill="${s.c}" stroke="#fff" stroke-width="1.6" opacity="${o.toFixed(3)}"/>`;
        if(s.lab){
          const R = S.R, xv = s.toLine ? (s.back ? vs(readX(R, s.ex)) : vs(s.ex)) : vs(s.ex), yv = s.toLine ? (s.back ? vs(s.ey) : vs(readY(R, s.ey))) : vs(s.ey);
          const pill = (x, y, t, anchor) => { const w = txW(t, fs, "mt") + fs * .8; const x0b = anchor === "end" ? x - w : x - w / 2; return `<rect x="${x0b.toFixed(1)}" y="${(y - fs * .95).toFixed(1)}" width="${w.toFixed(1)}" height="${(fs * 1.35).toFixed(1)}" rx="${(fs * .4).toFixed(1)}" fill="${s.c}" opacity="${o.toFixed(3)}"/>` + oneText(anchor === "end" ? x - fs * .4 : x, y, t, fs, anchor === "end" ? "end" : "middle", "mt pill", "#fff", o); };
          h += pill(X, yb + fs * 1.2, xv, "middle") + pill(x0 - 3, Y + fs * .35, yv, "end");
        }
        return h;
      }
      case "tick": {
        const p = T.p, X = T.X(s.ex), Y = T.Y(s.ey), yb = p.by + p.bh, a = u * .35;
        return `<g opacity="${o.toFixed(3)}" fill="${s.c}"><path d="M${X.toFixed(1)} ${(yb - a * .2).toFixed(1)} l${-a} ${-a * 1.3} h${a * 2} z"/><path d="M${(p.bx + a * .2).toFixed(1)} ${Y.toFixed(1)} l${a * 1.3} ${-a} v${a * 2} z"/></g>`;
      }
      case "ar": {
        const x1 = T.X(s.xa), y1 = T.Y(s.ya), x2 = T.X(s.xb), y2 = T.Y(s.yb), ang = Math.atan2(y2 - y1, x2 - x1), hl = u * .9;
        const hx = x2 - hl * Math.cos(ang), hy = y2 - hl * Math.sin(ang), nx = Math.sin(ang) * hl * .5, ny = -Math.cos(ang) * hl * .5;
        return `<g opacity="${o.toFixed(3)}"><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${s.c}" stroke-width="${(u * .32).toFixed(1)}" stroke-linecap="round"/>` +
          `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)} L${(hx + nx).toFixed(1)} ${(hy + ny).toFixed(1)} L${(hx - nx).toFixed(1)} ${(hy - ny).toFixed(1)}Z" fill="${s.c}"/></g>`;
      }
      case "mk": {
        const X = T.X(s.ex), Y = T.Y(s.ey), a = u * .5;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="3" stroke-linecap="round"><line x1="${X - a}" y1="${Y - a}" x2="${X + a}" y2="${Y + a}"/><line x1="${X - a}" y1="${Y + a}" x2="${X + a}" y2="${Y - a}"/></g>`;
        if(s.lab){ const fs = clamp(u * .7, 11, 16), t = `(${vs(Math.round(s.ex * 10) / 10)}, ${vs(Math.round(s.ey * 10) / 10)})`; h += oneText(X + a + fs * .3, Y - a - fs * .2, t, fs, "start", "mt", s.c, o, true); }
        return h;
      }
      case "rr": {
        const E = s.E, X1 = T.X(E.x1), Y1 = T.Y(E.y1), X2 = T.X(E.x2), Y2 = T.Y(E.y2), fs = clamp(u * .7, 11, 16);
        return `<g opacity="${o.toFixed(3)}" stroke="${COL.band}" stroke-width="2.2" stroke-dasharray="5 4" fill="none"><path d="M${X1} ${Y1} H${X2} V${Y2}"/></g>` +
          oneText((X1 + X2) / 2, Y1 + (Y2 < Y1 ? fs * 1.3 : -fs * .5), `run ${vs(E.run)}`, fs, "middle", "ui", COL.band, o, true) + oneText(X2 + fs * .4, (Y1 + Y2) / 2, `rise ${vs(E.rise)}`, fs, "start", "ui", COL.band, o, true);
      }
      case "hd": {
        const X = T.X(s.ex), Y = T.Y(s.ey), r = Math.max(9, u * .62);
        return `<g opacity="${o.toFixed(3)}"><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(r + 5).toFixed(1)}" fill="rgba(219,39,119,.16)"/><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="${s.c}" stroke-width="3"/><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(r * .36).toFixed(1)}" fill="${s.c}"/></g>`;
      }
      case "tag": {
        const fs = clamp(u * .76, 12, 18), w = txW(s.h, fs, "ui") + fs * 1.1, P0 = s.spot || tagRect(s, T, (s.alts || [s.at])[0], 0);
        return `<g opacity="${o.toFixed(3)}"><rect x="${P0.x.toFixed(1)}" y="${P0.y.toFixed(1)}" width="${w.toFixed(1)}" height="${(fs * 1.5).toFixed(1)}" rx="${(fs * .5).toFixed(1)}" fill="#fff" stroke="${s.c}" stroke-width="2"/>` + oneText(P0.x + w / 2, P0.y + fs * 1.06, s.h, fs, "middle", "ui", s.c, 1) + `</g>`;
      }
      case "lg": {
        const p = T.p, fs = clamp(u * .66, 10, 15), w = Math.min(p.bw * .42, u * 10), h2 = u * .5, x = p.bx + u * .6, y = p.by + u * .7;
        let h = `<g opacity="${o.toFixed(3)}"><rect x="${(x - u * .4).toFixed(1)}" y="${(y - fs * 1.6).toFixed(1)}" width="${(w + u * .8).toFixed(1)}" height="${(h2 + fs * 3.3).toFixed(1)}" rx="8" fill="rgba(255,255,255,.92)" stroke="${COL.grid}"/>`;
        for(let i = 0; i < 24; i++) h += `<rect x="${(x + w * i / 24).toFixed(1)}" y="${y.toFixed(1)}" width="${(w / 24 + .6).toFixed(1)}" height="${h2.toFixed(1)}" fill="${COLZ(i / 23)}"/>`;
        h += oneText(x, y - fs * .45, s.name, fs, "start", "ui", COL.ink, 1) + oneText(x, y + h2 + fs * 1.1, vs(s.lo), fs, "start", "mt", COL.line, 1) + oneText(x + w, y + h2 + fs * 1.1, vs(s.hi), fs, "end", "mt", COL.line, 1);
        return h + `</g>`;
      }
      case "bry": {
        const X = T.X(s.x) + u * 1.2, Y1 = T.Y(s.ya), Y2 = T.Y(s.yb), t = u * .35;
        return `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M${(X - t).toFixed(1)} ${Y1.toFixed(1)} H${X.toFixed(1)} V${Y2.toFixed(1)} H${(X - t).toFixed(1)}"/></g>`;
      }
      case "brx": {
        const Y = T.Y(s.y) + u * 1.2, X1 = T.X(s.xa), X2 = T.X(s.xb), t = u * .35;
        return `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M${X1.toFixed(1)} ${(Y - t).toFixed(1)} V${Y.toFixed(1)} H${X2.toFixed(1)} V${(Y - t).toFixed(1)}"/></g>`;
      }
    }
    return "";
  }
  /* a tag's box at a spot: above the line (side 0) or below it (side 1), kept on its plane */
  function tagRect(s, T, at, side){
    const u = G.u, fs = clamp(u * .76, 12, 18), w = txW(s.h, fs, "ui") + fs * 1.1, h = fs * 1.5, X = T.X(at[0]), Y = T.Y(at[1]), p = T.p;
    const x = clamp(X - w / 2, p.bx + 2, p.bx + p.bw - w - 2), y = clamp(side ? Y + fs * .7 : Y - fs * 2.1, p.by + 2, p.by + p.bh - h - 2);
    return { x, y, w, h };
  }
  /* the tags take the first spot along their line that is clear of the other tags and the points */
  function placeTags(sp){
    const used = [], dots = sp.filter(s => s.t === "pt" && G.T[s.pl]).map(s => { const T = G.T[s.pl], X = T.X(s.ex), Y = T.Y(s.ey); return { x:X - s.r, y:Y - s.r, w:2 * s.r, h:2 * s.r }; });
    const hit = (a, b) => a.x < b.x + b.w + 3 && a.x + a.w > b.x - 3 && a.y < b.y + b.h + 3 && a.y + a.h > b.y - 3;
    sp.filter(s => s.t === "tag" && G.T[s.pl]).forEach(s => {
      const T = G.T[s.pl], alts = s.alts || [s.at];
      let best = null, bs = 1e9;
      alts.forEach((at, i) => [0, 1].forEach(side => {
        const r = tagRect(s, T, at, side), sc = used.filter(b => hit(r, b)).length * 100 + dots.filter(b => hit(r, b)).length * 3 + i * .5 + side * .2;
        if(sc < bs){ bs = sc; best = r; }
      }));
      s.spot = best; used.push(best);
    });
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    G.T = {};
    sp.filter(s => s.t === "pl").forEach(s => { G.T[s.key] = tf(s); });
    placeTags(sp);
    const layers = [[], [], [], [], []];
    sp.forEach(s => {
      if(s.t === "pl"){ layers[0].push(renderSprite(s)); return; }
      const T = G.T[s.pl]; if(!T) return;
      let h = renderSprite(s, T); if(!h) return;
      if(/^(ln|pa|bd|cb|vb|hb|sk|ar)$/.test(s.t)) h = `<g clip-path="url(#clip-${s.pl})">${h}</g>`;
      layers[1 + clamp(s.z == null ? 1 : s.z, 0, 3)].push(h);
    });
    /* everything on a plane is cut to its box */
    let defs = "";
    Object.keys(G.T).forEach(key => { const p = G.T[key].p; defs += `<clipPath id="clip-${key}"><rect x="${p.bx.toFixed(1)}" y="${p.by.toFixed(1)}" width="${p.bw.toFixed(1)}" height="${p.bh.toFixed(1)}"/></clipPath>`; });
    const out = `<defs>${defs}</defs>` + layers[0].join("") + layers.slice(1).map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.hit = sp.filter(s => s.t === "pt" && s.pl === "main" && /^d\d+$/.test(s.k) && (s.o == null || s.o > .3)).map(s => { const T = G.T.main; return { i:+s.k.slice(1), x:T.X(s.ex), y:T.Y(s.ey), r:s.r }; });
    G.handles = sp.filter(s => s.t === "hd").map(s => { const T = G.T.main; return { w:s.w, x:T.X(s.ex), y:T.Y(s.ey) }; });
  }

  /* ---------------- on top of the board ---------------- */
  function voteHTML(ask, opts){
    const v = S.vote;
    return `<div class="ovRow"><span class="ovAsk">${ask}</span>` + opts.map(([key, t]) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`).join("") + `</div>`;
  }
  function sortHTML(mode){
    const R = S.R;
    return `<div class="ovCard ovSt" style="--sf:${Math.max(13, G.u * .8).toFixed(1)}px">` + R.qs.map((o, j) => {
      const ans = o.two ? "2" : "1", pick = S.tv[j];
      let btns;
      if(mode === "sort") btns = [["1", "One"], ["2", "Two"]].map(([v, t]) => `<button type="button" class="stB${pick === v ? " pick" : ""}" data-act="tv" data-j="${j}" data-v="${v}">${t}</button>`).join("");
      else btns = [["1", "One"], ["2", "Two"]].map(([v, t]) => `<span class="stB${v === ans ? " ok" : pick === v ? " no" : " dim"}">${t}</span>`).join("");
      const why = mode === "check" ? `<small>${o.two ? `two measurements of each: ${o.ind.toLowerCase()} and ${o.dep.toLowerCase()}` : o.grp ? `one measurement (${o.v}) compared across ${o.g}` : `one measurement: ${o.v}`}</small>` : "";
      return `<div class="stRow"><span class="stTx"><b>${j + 1}.</b> ${o.q}${why}</span><span class="stBtns">${btns}</span></div>`;
    }).join("") + `</div>`;
  }
  function acrossHTML(mode){
    const R = S.R;
    return `<div class="ovCard ovSt" style="--sf:${Math.max(13, G.u * .8).toFixed(1)}px">` + R.qs.map((o, j) => [o, j]).filter(([o]) => o.two).map(([o, j]) => {
      const order = (S.acOrder && S.acOrder[j]) || ["ind", "dep"], pick = S.ac[j];
      const nm = k2 => k2 === "ind" ? o.ind : o.dep;
      let btns;
      if(mode === "across") btns = order.map(k2 => `<button type="button" class="stB${pick === k2 ? " pick" : ""}" data-act="ac" data-j="${j}" data-v="${k2}">${nm(k2)}</button>`).join("");
      else btns = order.map(k2 => `<span class="stB${k2 === "ind" ? " ok" : pick === k2 ? " no" : " dim"}">${nm(k2)}${k2 === "ind" ? " →" : " ↑"}</span>`).join("");
      return `<div class="stRow"><span class="stTx">${o.q}${mode === "check2" ? `<small>${cap(o.why)}.</small>` : ""}</span><span class="stBtns">${btns}</span></div>`;
    }).join("") + `</div>`;
  }
  function galHTML(mode){
    const R = S.R;
    const cells = R.order.map((k2, j) => {
      const g = R.gal.find(g2 => g2.d === k2), p = S.gm[j];
      let b;
      if(mode === "match") b = `<button type="button" class="bl${p == null ? "" : " pick"}" data-act="gm" data-j="${j}" aria-label="Choose a scatter plot">${p == null ? "&nbsp;?&nbsp;" : R.gal[p].letter}</button>`;
      else b = `<span class="bl ok">${g.letter}</span>` + (p != null && R.gal[p].d !== k2 ? ` <span class="bl no">${R.gal[p].letter}</span>` : "");
      return `<span style="white-space:nowrap">${GDESC[k2]}: ${b}</span>`;
    });
    return `<div class="ovCard ovSent" style="--sf:${Math.max(13, G.u * .78).toFixed(1)}px;line-height:1.9;display:flex;flex-wrap:wrap;gap:.2em 1.3em;justify-content:center">${cells.join("")}</div>`;
  }
  function ladderHTML(){
    const R = S.R, mk = (key, sd) => {
      /* three small scatter plots: points at a set distance from a line */
      const pts = []; for(let i = 0; i < 12; i++){ const x = 1 + 8 * (i + .5) / 12, e = Math.sin(i * 2.7 + 1.3) * sd; pts.push([x, 2 + .7 * x + e]); }
      return `<figure class="${R.str === key ? "hit" : ""}"><svg viewBox="0 0 100 70" aria-hidden="true"><path d="M6 4 V64 H96" fill="none" stroke="#334155" stroke-width="1.6"/>` +
        pts.map(([x, y]) => `<circle cx="${(6 + x * 9).toFixed(1)}" cy="${(64 - y * 5.4).toFixed(1)}" r="2.6" fill="#2563eb"/>`).join("") + `</svg><figcaption>${key}</figcaption></figure>`;
    };
    return `<div class="ovCard ovLad" style="--mf:${Math.max(12, G.u * .72).toFixed(1)}px;--lw:${Math.round(clamp(G.u * 5.4, 70, 120))}px">${mk("strong", .35)}${mk("moderate", 1.5)}${mk("weak", 3.1)}</div>`;
  }
  function whyHTML(){
    const R = S.R, h = whyHits(R);
    return `<div class="ovCard ovWhy" style="--mf:${Math.max(12.5, G.u * .76).toFixed(1)}px"><b class="h">Why a prediction can be wrong</b><ul>` + WHY.map(([k2, t]) => `<li class="${h[k2] ? "hit" : ""}">${t}</li>`).join("") + `</ul></div>`;
  }
  function plotHTML(){
    const R = S.R, c = R.c;
    if(S.plotted >= R.n) return `<div class="ovRow"><span class="ovMsg good">All ${R.n} pairs plotted.</span></div>`;
    const p = R.P[S.plotted], msg = S.miss ? `<span class="ovMsg bad">${S.miss.msg}</span>` : `<span class="ovMsg">Next: <span class="num">${ptN(p)}</span></span>`;
    return `<div class="ovRow">${msg}<button type="button" class="ovChip go" data-act="plot1">Plot it for us</button><button type="button" class="ovChip" data-act="plotall">Plot them all</button></div>`;
  }
  function drawHTML(){
    const sh = G.W < 640;
    return `<div class="ovRow"><button type="button" class="ovChip" data-act="lock" title="Keep this line and draw another to compare">${sh ? "Lock" : "Lock this line"}</button>` +
      (S.locked.length ? `<button type="button" class="ovChip" data-act="unlock">${sh ? "Clear" : "Clear the locked lines"}</button>` : "") +
      `<button type="button" class="ovChip reset" data-act="lreset">&#8634;${sh ? "" : " Start again"}</button></div>`;
  }
  function ovFor(k){
    const q = S.q, R = S.R, id = idAt(k), u = G.u;
    if(!q || !R) return null;
    const topStyle = w => `left:50%;top:${(u * .3).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 14, w || 940)}px;`;
    const vars = q.tab === 1 && q.kind === "vars";
    if(vars && (id === "sort" || id === "check")) return { key:"sort" + id, top:true, html:sortHTML(id), style:topStyle(Math.min(G.W - 14, u * 50)), on:id === "sort" };
    if(vars && (id === "across" || id === "check2")) return { key:"ac" + id, top:true, html:acrossHTML(id), style:topStyle(Math.min(G.W - 14, u * 50)), on:id === "across" };
    if(id === "match" || (q.kind === "gallery" && id === "check")) return { key:"gm" + id, top:true, html:galHTML(id), style:topStyle(Math.min(G.W - 14, u * 54)), on:id === "match" };
    if(id === "guess"){
      let ask, opts;
      if(q.tab === 1){ ask = R.c.ask; opts = [["yes", "Yes"], ["no", "No"], ["cant", "Can't tell from this"]]; }
      else if(q.tab === 3){ ask = "Which line fits best?"; opts = R.cands.map(cd => [cd.letter, cd.letter]); }
      else if(q.tab === 4){ ask = "What kind of association?"; opts = [["pos", "Positive"], ["neg", "Negative"], ["none", "No association"]]; }
      else if(q.kind === "outside"){ ask = "Believable?"; opts = [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]]; }
      else { ask = "About:"; opts = guessVals(R).map(v => [String(v), uin(R.c, "y", v)]); }
      return { key:"vote" + q.tab, top:true, html:voteHTML(ask, opts), style:topStyle(), on:true };
    }
    if(id === "spot") return { key:"spot", top:true, html:`<div class="ovRow"><span class="ovMsg">${S.sel >= 0 ? `We chose <span class="num">${ptN(R.P[S.sel])}</span>. Click another to change.` : "Click the point that doesn't fit."}</span></div>`, style:topStyle(), on:true };
    if(id === "plot") return { key:"plot", top:true, html:plotHTML(), style:topStyle(), on:true };
    if(id === "draw") return { key:"draw", top:true, html:drawHTML(), style:topStyle(), on:true };
    if(id === "str" && R.dir !== "none") return { key:"lad", top:true, html:ladderHTML(), style:topStyle(Math.min(G.W - 14, u * 22)), on:false };
    if(id === "why") return { key:"why", top:true, html:whyHTML(), style:topStyle(Math.min(G.W - 14, u * 44)), on:false };
    if(id === "say" || id === "sent"){
      const filled = id === "sent";
      return { key:"sent", top:true, html:`<div class="ovCard ovSent" style="--sf:${Math.max(14, u * .92).toFixed(1)}px">${sentenceHTML(filled)}</div>`, style:topStyle(Math.min(G.W - 14, u * 46)), on:!filled };
    }
    return null;
  }
  /* tab 5's prediction choices: the reading from the line, the nearest point's value, and one a step off */
  function guessVals(R){
    if(R._gv) return R._gv;
    const ok = readY(R, R.yin), near = R.P.slice().sort((p, q2) => Math.abs(p[0] - R.xin) - Math.abs(q2[0] - R.xin))[0][1];
    const st = R.fr.ys, out = [ok];
    const add = v => { v = r10(v); if(!out.some(w => Math.abs(w - v) < st * .3)) out.push(v); };
    add(near); add(ok + st * (Math.random() < .5 ? 1 : -1)); add(ok - st); add(ok + st);
    return (R._gv = shuffle(out.slice(0, 3)));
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
      if(o.top){ const hh = el.offsetTop + el.offsetHeight; if(Math.abs(hh - (G.ovH[o.key] || 0)) > 2){ G.ovH[o.key] = hh; lastSvg = ""; requestAnimationFrame(() => draw()); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
    growForOverlay(B);
  }
  /* on a phone the board is a fixed height: a tall card at the top would squash the plot, so the board grows */
  function growForOverlay(B){
    if(HOOK.noGrow && window.innerWidth > 700) return;
    const w = $("boardWrap");
    if(!(window.innerWidth <= 700) || !B || !B.top || !G.ovH[B.key]){ if(w.style.height){ w.style.height = ""; } return; }
    const need = Math.round(G.ovH[B.key] + G.u * 18);
    const base = Math.min(560, Math.max(360, window.innerWidth * 1.12));
    const h = Math.max(base, need) + "px";
    if(w.style.height !== h){ w.style.height = h; }
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get BANDS(){ return BANDS; },
      get BV(){ return BV; },
      get BVI(){ return BVI; },
      get CANDT(){ return CANDT; },
      get CANDW(){ return CANDW; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get COLZ(){ return COLZ; },
      get CZ(){ return CZ; },
      get CZI(){ return CZI; },
      get DEFQ(){ return DEFQ; },
      get DIRW(){ return DIRW; },
      get FORMW(){ return FORMW; },
      get G(){ return G; },
      get GB(){ return GB; },
      get GDESC(){ return GDESC; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get MINUS(){ return MINUS; },
      get NICE(){ return NICE; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get QB(){ return QB; },
      get ROUND(){ return ROUND; },
      get S(){ return S; },
      get ST(){ return ST; },
      get STRW(){ return STRW; },
      get TAG(){ return TAG; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get WORD(){ return WORD; },
      get XN(){ return XN; },
      get YN(){ return YN; },
      get aboveBelow(){ return aboveBelow; },
      get acrossHTML(){ return acrossHTML; },
      get addOutlier(){ return addOutlier; },
      get atS(){ return atS; },
      get axisFor(){ return axisFor; },
      get bandHalf(){ return bandHalf; },
      get bendOf(){ return bendOf; },
      get blend(){ return blend; },
      get buildSteps(){ return buildSteps; },
      get candTagAt(){ return candTagAt; },
      get candidates(){ return candidates; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get causeSet(){ return causeSet; },
      get clamp(){ return clamp; },
      get classLine(){ return classLine; },
      get classLineSprites(){ return classLineSprites; },
      get curveFn(){ return curveFn; },
      get curvePts(){ return curvePts; },
      get derive(){ return derive; },
      get describeW(){ return describeW; },
      get dotR(){ return dotR; },
      get drawHTML(){ return drawHTML; },
      get drawPlane(){ return drawPlane; },
      get ease(){ return ease; },
      get eqLine(){ return eqLine; },
      get eqStep(){ return eqStep; },
      get esc(){ return esc; },
      get eyeLine(){ return eyeLine; },
      get fallback(){ return fallback; },
      get fillLH(){ return fillLH; },
      get finish(){ return finish; },
      get fitOf(){ return fitOf; },
      get frame(){ return frame; },
      get frameOf(){ return frameOf; },
      get frameWith(){ return frameWith; },
      get galHTML(){ return galHTML; },
      get galPoints(){ return galPoints; },
      get galleryScene(){ return galleryScene; },
      get gallerySet(){ return gallerySet; },
      get gauss(){ return gauss; },
      get growForOverlay(){ return growForOverlay; },
      get guessVals(){ return guessVals; },
      get idAt(){ return idAt; },
      get insideX(){ return insideX; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get ladderHTML(){ return ladderHTML; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get linCtx(){ return linCtx; },
      get lineGap(){ return lineGap; },
      get lineSeg(){ return lineSeg; },
      get lineThrough(){ return lineThrough; },
      get listAnd(){ return listAnd; },
      get mainBox(){ return mainBox; },
      get makeQ(){ return makeQ; },
      get makeSet(){ return makeSet; },
      get mean(){ return mean; },
      get nFor(){ return nFor; },
      get nameFs(){ return nameFs; },
      get nameU(){ return nameU; },
      get nearOf(){ return nearOf; },
      get nextNice(){ return nextNice; },
      get niceRead(){ return niceRead; },
      get niceSt(){ return niceSt; },
      get niceStep(){ return niceStep; },
      get okQ(){ return okQ; },
      get oneOrTwo(){ return oneOrTwo; },
      get oneText(){ return oneText; },
      get outlierOf(){ return outlierOf; },
      get ovFor(){ return ovFor; },
      get pairsTable(){ return pairsTable; },
      get pick(){ return pick; },
      get placeTags(){ return placeTags; },
      get plane(){ return plane; },
      get plotHTML(){ return plotHTML; },
      get pointsFor(){ return pointsFor; },
      get pos(){ return pos; },
      get ptN(){ return ptN; },
      get ptW(){ return ptW; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get readX(){ return readX; },
      get readY(){ return readY; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get rnd(){ return rnd; },
      get roundTo(){ return roundTo; },
      get save(){ return save; },
      get sayStep(){ return sayStep; },
      get scene(){ return scene; },
      get sceneAt(){ return sceneAt; },
      get sdPop(){ return sdPop; },
      get seg(){ return seg; },
      get sentenceHTML(){ return sentenceHTML; },
      get sentenceParts(){ return sentenceParts; },
      get sentenceText(){ return sentenceText; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sortHTML(){ return sortHTML; },
      get sortSet(){ return sortSet; },
      get strengthOf(){ return strengthOf; },
      get sum(){ return sum; },
      get tagRect(){ return tagRect; },
      get tagSpot(){ return tagSpot; },
      get tf(){ return tf; },
      get tickFs(){ return tickFs; },
      get tipOf(){ return tipOf; },
      get topPad(){ return topPad; },
      get trendArrow(){ return trendArrow; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get uin(){ return uin; },
      get unitIn(){ return unitIn; },
      get visLen(){ return visLen; },
      get voteHTML(){ return voteHTML; },
      get vs(){ return vs; },
      get whyHTML(){ return whyHTML; },
      get whyHits(){ return whyHits; },
      get word(){ return word; },
      get xsFor(){ return xsFor; },
      get yLabW(){ return yLabW; },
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
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "").replace(/^\$/, "");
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
   INPUTS DRAWN ON A SCATTER PLOT — the same geometry as the picture
   (PX.geom), so a click lands where the eye says it does.
   PLOT: click the grid to put a point at the nearest crossing of the
     small squares; click a point to take it off. The arrow keys move a
     cursor and Enter or Space plots there.
   LINE: drag either handle up or down, or drag the line itself; the
     arrow keys move a handle (Shift moves further).
   PICK: click a point (or use the arrow keys, then Enter).
   ===================================================================== */
const SVW = new WeakMap();
/* screen to drawing: through the svg's own matrix, so a graph drawn smaller than its box (letterboxed) still lands right */
const svgPt = (svg, e, G) => {
  const m = svg.getScreenCTM && svg.getScreenCTM();
  if(m){ const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; }
  const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G.W, (e.clientY - r.top) / r.height * G.H];
};
const near = (a, b, t) => Math.abs(a - b) <= t;
function plotInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, aria:"a grid to plot the pairs on" };
  const G = PX.geom(base), fr = f.fr;
  const given = (f.given || []).map(i => f.P[i]);
  let hov = null, cur = null, msg = "";
  const snap = (x, y) => [r10(clamp(Math.round((x - fr.x0) / G.mx) * G.mx + fr.x0, fr.x0, fr.x1)), r10(clamp(Math.round((y - fr.y0) / G.my) * G.my + fr.y0, fr.y0, fr.y1))];
  const same = (p, q) => near(p[0], q[0], G.mx * .4) && near(p[1], q[1], G.my * .4);
  const need = f.P.length - given.length;
  function draw(){
    const pts = given.concat(s.vals), cols = given.map(() => "#64748b").concat(s.vals.map((p, i) => s.marks ? (s.marks[i] ? "#16a34a" : "#dc2626") : "#2563eb"));
    const o = Object.assign({}, base, { P:pts, cols, big:true });
    if(locked && f.showRight) o.hollow = f.P.filter(p => !pts.some(q => same(p, q))).map(p => ({ x:p[0], y:p[1], c:"#15803d", dash:true }));
    const at = hov || cur;
    if(at && !locked){ o.hollow = (o.hollow || []).concat([{ x:at[0], y:at[1], c:"#7c3aed", dash:true }]); if(f.readout) o.guides = [{ x:at[0], y:at[1], c:"#a78bfa", lab:false }]; }
    let h = PX.scatter(o).replace('<svg class="pxPic sxPic"', `<svg class="pxPic sxPic sxIn" tabindex="${locked ? -1 : 0}"`);
    const left = need - s.vals.length;
    h += `<div class="sxBar"><span class="sxCt${left ? "" : " done"}">${s.vals.length} of ${need} plotted</span>`
      + (at && !locked && (f.readout || cur) ? `<span class="sxRead${f.readout ? "" : " sxSr"}" aria-live="polite">(${V(at[0])}, ${V(at[1])})</span>` : "")
      + (msg ? `<span class="sxMsg">${msg}</span>` : "")
      + (locked || !s.vals.length ? "" : `<button type="button" class="sxClr" data-clr>Clear</button>`) + `</div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    svg.addEventListener("pointermove", e => { const [px, py] = svgPt(svg, e, G); if(px < G.bx - 6 || px > G.bx + G.bw + 6 || py < G.by - 6 || py > G.by + G.bh + 6){ if(hov){ hov = null; draw(); } return; }
      const p = snap(G.ix(px), G.iy(py)); if(!hov || !same(hov, p)){ hov = p; draw(); } });
    svg.addEventListener("pointerleave", () => { if(hov){ hov = null; draw(); } });
    svg.addEventListener("pointerdown", e => { const [px, py] = svgPt(svg, e, G); if(px < G.bx - 8 || px > G.bx + G.bw + 8 || py < G.by - 8 || py > G.by + G.bh + 8) return; e.preventDefault(); toggle(snap(G.ix(px), G.iy(py))); });
    svg.addEventListener("keydown", e => {
      const big = e.shiftKey ? 5 : 1, d = { ArrowRight:[1, 0], ArrowLeft:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key];
      if(!cur) cur = snap((fr.x0 + fr.x1) / 2, (fr.y0 + fr.y1) / 2);
      if(d){ e.preventDefault(); cur = snap(cur[0] + d[0] * big * G.mx, cur[1] + d[1] * big * G.my); draw(); refocus(); return; }
      if(e.key === "Enter" || e.key === " "){ e.preventDefault(); toggle(cur); refocus(); }
    });
    svg.addEventListener("focus", () => { if(!cur){ cur = snap((fr.x0 + fr.x1) / 2, (fr.y0 + fr.y1) / 2); draw(); refocus(); } });
    svg.addEventListener("blur", () => { setTimeout(() => { if(!host.contains(document.activeElement) && cur){ cur = null; draw(); } }, 0); });
    const clr = host.querySelector("[data-clr]"); if(clr) clr.addEventListener("click", () => { s.vals = []; s.marks = null; msg = ""; draw(); });
  }
  const refocus = () => { const sv = host.querySelector("svg"); if(sv) sv.focus({ preventScroll:true }); };
  function toggle(p){
    msg = "";
    if(given.some(q => same(p, q))){ msg = "That one was plotted for you."; draw(); return; }
    const i = s.vals.findIndex(q => same(p, q));
    if(i >= 0) s.vals.splice(i, 1);
    else if(s.vals.length >= need) msg = `All ${need} are plotted: click one to take it off.`;
    else s.vals.push(p);
    s.marks = null; s.moved = [true];
    draw();
  }
  draw();
  const api = { draw, toggle, G, snap };
  SVW.set(host, api);
  return api;
}
function lineInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, aria:"a scatter plot: drag the handles to draw a line of best fit" };
  const G = PX.geom(base), fr = f.fr, yr = fr.y1 - fr.y0;
  if(s.vals.length !== 2){ const m0 = f.my0 != null ? f.my0 : (fr.y0 + fr.y1) / 2; s.vals = [m0, m0]; s.moved = [false, false]; }
  let drag = -1, from = null, sel = -1;
  const L = () => lineThrough([f.xa, s.vals[0]], [f.xb, s.vals[1]]);
  function draw(){
    const Lc = L(), o = Object.assign({}, base, { P:f.P, lines:[] });
    if(locked && f.best) o.lines.push({ m:f.best.m, b:f.best.b, c:"#c2410c", w:3.2, lab:"a line of best fit" });
    o.lines.push({ m:Lc.m, b:Lc.b, c:"#db2777", w:3, dash:locked ? "7 5" : "", lab:locked ? "yours" : "" });
    let h = PX.scatter(o);
    /* the two handles, on top */
    const hs = [0, 1].map(i => { const x = G.X(i ? f.xb : f.xa), y = G.Y(s.vals[i]);
      return `<g class="lnH${s.moved[i] ? "" : " fresh"}${sel === i ? " sel" : ""}" data-h="${i}" tabindex="${locked ? -1 : 0}" role="slider" aria-label="${i ? "right" : "left"} handle of the line" aria-valuenow="${V(rd(s.vals[i], 2))}"><circle class="lnHit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16"/><circle class="lnKnob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/></g>`; }).join("");
    if(!locked){
      const cl = PX.clipLine(G, Lc.m, Lc.b);
      const body = cl ? `<line class="lnBody" x1="${G.X(cl[0]).toFixed(1)}" y1="${G.Y(cl[1]).toFixed(1)}" x2="${G.X(cl[2]).toFixed(1)}" y2="${G.Y(cl[3]).toFixed(1)}"/>` : "";
      h = h.replace(/<\/svg>$/, body + hs + "</svg>");
    }
    h = h.replace('<svg class="pxPic sxPic"', '<svg class="pxPic sxPic sxIn"');
    const ab = aboveBelow(f.P, Lc);
    h += `<div class="sxBar">` + (f.count || locked ? `<span class="sxCt">Above the line: <b>${ab.a}</b> &middot; below: <b>${ab.b}</b>${ab.on ? ` &middot; on it: <b>${ab.on}</b>` : ""}</span>` : "")
      + (locked ? "" : `<button type="button" class="sxClr" data-clr>Start again</button>`) + `</div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    host.querySelectorAll(".lnH").forEach(g => {
      const i = +g.dataset.h;
      g.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); drag = i; sel = i; from = null; start(e); });
      g.addEventListener("keydown", e => { const d = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key]; if(!d) return; e.preventDefault(); setV(i, s.vals[i] + d * (e.shiftKey ? 5 : 1) * yr / 80); });
      g.addEventListener("focus", () => { if(sel !== i){ sel = i; g.classList.add("sel"); } });
    });
    const bd = svg.querySelector(".lnBody");
    if(bd) bd.addEventListener("pointerdown", e => { e.preventDefault(); drag = 2; const [px, py] = svgPt(svg, e, G); from = { y:G.iy(py), v:s.vals.slice() }; start(e); });
    host.querySelector("[data-clr]").addEventListener("click", () => { const m0 = f.my0 != null ? f.my0 : (fr.y0 + fr.y1) / 2; s.vals = [m0, m0]; s.moved = [false, false]; s.marks = null; draw(); });
  }
  function start(e){ window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp, { once:true }); window.addEventListener("pointercancel", onUp, { once:true }); onMove(e); }
  function onMove(e){
    if(drag < 0) return;
    const svg = host.querySelector("svg"); if(!svg) return;
    const [px, py] = svgPt(svg, e, G), y = G.iy(py);
    if(drag === 2 && from){ const d = y - from.y; s.vals = from.v.map(v => clamp(v + d, fr.y0, fr.y1)); s.moved = [true, true]; }
    else if(drag < 2){ s.vals[drag] = clamp(y, fr.y0, fr.y1); s.moved[drag] = true; }
    s.marks = null; draw();
  }
  function onUp(){ const was = drag; drag = -1; window.removeEventListener("pointermove", onMove); if(was >= 0 && was < 2){ const el = host.querySelector(`.lnH[data-h="${was}"]`); if(el) el.focus({ preventScroll:true }); } }
  function setV(i, v){ s.vals[i] = clamp(v, fr.y0, fr.y1); s.moved[i] = true; s.marks = null; sel = i; draw(); const el = host.querySelector(`.lnH[data-h="${i}"]`); if(el) el.focus({ preventScroll:true }); }
  draw();
  const api = { draw, setV, G, line:L };
  SVW.set(host, api);
  return api;
}
function pickInput(host, s, f, locked){
  const base = { fr:f.fr, xn:f.xn, yn:f.yn, aria:"a scatter plot: click the point that doesn't fit" };
  const G = PX.geom(base);
  const order = f.P.map((p, i) => i).sort((a, b) => f.P[a][0] - f.P[b][0] || f.P[a][1] - f.P[b][1]);
  let kc = -1;
  function draw(){
    const o = Object.assign({}, base, { P:f.P, big:true });
    const sel = s.sel;
    if(sel != null) o.ring = { i:sel, c:s.marks ? (s.marks[0] ? "#16a34a" : "#dc2626") : "#db2777" };
    if(locked && s.marks && !s.marks[0]) o.hollow = [{ x:f.P[f.ans][0], y:f.P[f.ans][1], c:"#15803d" }];
    if(kc >= 0 && !locked && kc !== sel) o.hollow = (o.hollow || []).concat([{ x:f.P[kc][0], y:f.P[kc][1], c:"#7c3aed", dash:true }]);
    let h = PX.scatter(o).replace('<svg class="pxPic sxPic"', `<svg class="pxPic sxPic sxIn sxPick" tabindex="${locked ? -1 : 0}"`);
    h += `<div class="sxBar"><span class="sxCt">${sel == null ? "No point chosen yet." : `You chose (${V(f.P[sel][0])}, ${V(f.P[sel][1])}).`}</span></div>`;
    host.innerHTML = h;
    if(locked) return;
    const svg = host.querySelector("svg");
    svg.addEventListener("pointerdown", e => {
      const [px, py] = svgPt(svg, e, G); let best = -1, bd = 22;
      f.P.forEach((p, i) => { const d = Math.hypot(G.X(p[0]) - px, G.Y(p[1]) - py); if(d < bd){ bd = d; best = i; } });
      if(best >= 0){ e.preventDefault(); s.sel = best; s.marks = null; draw(); }
    });
    svg.addEventListener("keydown", e => {
      const d = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key];
      if(d){ e.preventDefault(); const j = order.indexOf(kc); kc = order[(j < 0 ? (d > 0 ? 0 : order.length - 1) : (j + d + order.length) % order.length)]; draw(); host.querySelector("svg").focus({ preventScroll:true }); return; }
      if((e.key === "Enter" || e.key === " ") && kc >= 0){ e.preventDefault(); s.sel = kc; s.marks = null; draw(); host.querySelector("svg").focus({ preventScroll:true }); }
    });
  }
  draw();
  const api = { draw, G };
  SVW.set(host, api);
  return api;
}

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
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium works in words and judges, with the
   model on request; Spicy has no model, and works backwards, follows a
   line far outside the data, and spots mistakes. Within a paper no two
   questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  vc:{
    sweet:[() => vcOne("sweet", "one"), () => vcOne("sweet", "two"), () => vcAcross("sweet"), () => vcAcross("sweet"), () => vcGraph("sweet"),
      () => vcDot("sweet"), () => vcDot("sweet"), () => vcAssoc("sweet"), () => vcThird("sweet"), () => vcTends("sweet")],
    mild:[() => vcOne("mild", "grp"), () => vcOne("mild"), () => vcAcross("mild", "dep"), () => vcAcross("mild"), () => vcGraph("mild", "grp"),
      () => vcDot("mild"), () => vcAssoc("mild"), () => vcThird("mild"), () => vcSent("mild"), () => vcDesign("mild")],
    medium:[() => vcOne("medium", "grp"), () => vcAcross("medium", "why"), () => vcGraph("medium"), () => vcDot("medium", true), () => vcThird("medium"),
      () => vcSent("medium"), () => vcDesign("medium"), () => vcTest("medium"), () => vcMis("medium", pick(["cause", "grp"])), () => vcTends("medium")],
    spicy:[() => vcMis("spicy", "cause"), () => vcMis("spicy", "axes"), () => vcTest("spicy"), () => vcSent("spicy"), () => vcDesign("spicy"),
      () => vcAcross("spicy", "why"), () => vcThirdNew("spicy"), () => vcThirdNew("spicy"), () => vcGraph("spicy", "grp"), () => vcDot("spicy", true)]
  },
  sl:{
    sweet:[() => slPlot("sweet"), () => slPlot("sweet"), () => slRead("sweet"), () => slAxes("sweet"), () => slBest("sweet"),
      () => slBest("sweet"), () => slWhy("sweet"), () => slCount("sweet"), () => slDraw("sweet"), () => slOut("sweet")],
    mild:[() => slPlot("mild"), () => slRead("mild"), () => slAxes("mild", "zig"), () => slBest("mild"), () => slWhy("mild"),
      () => slBal("mild"), () => slDraw("mild"), () => slDraw("mild"), () => slOut("mild"), () => slOutLine("mild")],
    medium:[() => slPlot("medium"), () => slBestPics("medium"), () => slWhy("medium"), () => slBal("medium"), () => slDraw("medium"),
      () => slDraw("medium"), () => slOut("medium"), () => slOutLine("medium"), () => slOutKeep("medium"), () => slMean("medium")],
    spicy:[() => slPlot("spicy"), () => slDraw("spicy"), () => slDraw("medium"), () => slBestPics("spicy"), () => slWhy("spicy"),
      () => slOutLine("spicy"), () => slOutKeep("spicy"), () => slMean("spicy"), () => slAxes("spicy"), () => slBal("spicy")]
  },
  dp:{
    sweet:[() => dpDir("sweet"), () => dpDir("sweet"), () => dpStr("sweet"), () => dpStr("sweet"), () => dpForm("sweet"),
      () => dpMatch("sweet"), () => dpPred("sweet"), () => dpPred("sweet"), () => dpInEx("sweet"), () => dpDesc("sweet")],
    mild:[() => dpDesc("mild"), () => dpDesc("mild"), () => dpStr("mild"), () => dpForm("mild"), () => dpMatch("mild"),
      () => dpSteep("mild"), () => dpPred("mild"), () => dpBack("mild"), () => dpOutside("mild"), () => dpInEx("mild")],
    medium:[() => dpDesc("medium", "out"), () => dpDesc("medium"), () => dpSteep("medium"), () => dpMatch("medium"), () => dpPred("medium"),
      () => dpBack("medium"), () => dpOutside("medium"), () => dpSure("medium"), () => dpWhy("medium"), () => dpMis("medium")],
    spicy:[() => dpDesc("spicy", pick(["curve", "out"])), () => dpPred("spicy", "weak"), () => dpBack("spicy"), () => dpImp("spicy"), () => dpSure("spicy"),
      () => dpWhy("spicy"), () => dpWhy("spicy"), () => dpMis("spicy", "steep"), () => dpMis("spicy", "extra"), () => dpSteep("spicy")]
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
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 160) + "|" + (it.mq ? JSON.stringify(it.mq.P || it.mq.qs || "").slice(0, 120) : String(it.pic).length);
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["vc", "sl", "dp"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), ctxs = new Set(), items = [];
  /* a story (ice creams and sunburn) is told once a paper if it can be: a second question on it gives the first away */
  const ctxOf = it => it && it.R && it.R.c ? it.R.c.xs + "|" + it.R.c.ys : "";
  /* a maker that can't find data this time (rare) is tried again, then swapped for another of the same paper's */
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 12 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && ctxOf(it) && ctxs.has(ctxOf(it)))) return it; } catch(e){ if(window.__DQB_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(ctxOf(it)) ctxs.add(ctxOf(it)); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine, its steps, its board, and
   the cards it puts on top of the board (the sorted questions, the three
   reference plots, the reasons a prediction can be wrong, the sentence)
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
function viewName(it){
  if(!it.mq) return "The model";
  const q = it.mq;
  if(q.tab === 1) return q.kind === "vars" ? "The sorted questions" : "The third variable";
  if(q.tab === 2) return "Plotting";
  if(q.tab === 3) return q.kind === "outlier" ? "The outlier" : "The line of best fit";
  if(q.tab === 4) return q.kind === "gallery" ? "Six scatter plots" : "Describing it";
  return "Predicting";
}
/* steps that need the class (a vote, clicking, dragging, filling the gaps) aren't part of the model */
const DROP = new Set(["sort", "across", "guess", "plot", "draw", "spot", "match", "say"]);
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
  const S = E.S;
  Object.assign(S.set, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, { vote:null, picks:[], tv:[], ac:[], gm:[], plotted:1, miss:null, line:null, locked:[], sel:-1, moved:false, chip:null, acOrder:null, justPlotted:false, tw:null });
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
  try{ E.renderOverlay(); } catch(e){ if(window.__DQB_DEBUG__) console.error(e); }
}
let hintKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const tipText = s => { try{ return E.tipOf ? E.tipOf(s) : s.tip; } catch(e){ return s.tip; } };
const stepHTML = (i, lim) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${tipText(s) || ""}${i >= lim && lim < lastStepM() && !MS.tw ? " " + LOCK : ""}</span>` : ""; };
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
  if(none){ $("bOv").hidden = true; $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && /data-same/.test(it.pic));
  $("gate").hidden = !g;
  $("bOv").hidden = g;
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
   MARKING — a number is right when it equals the answer at the decimal
   places asked, or (a reading from a graph) within the grid's small
   step. A nudge and an unreadable or unfinished answer are free; a slip
   that matches a known mistake says so. A line of best fit is marked
   generously: it has to go the right way at about the right slope, and
   either fit almost as well as the best line or be balanced above and
   below and pass through the middle of the points.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x)) return { invalid:"Type a whole number." };
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  }
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp))));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* a line of best fit by eye: its verdict and what to fix */
function lineVerdict(f, Lc){
  const P = f.out >= 0 ? f.P.filter((p, i) => i !== f.out) : f.P, F = fitOf(P), n = P.length;
  const ys = P.map(p => p[1]), yr = (Math.max(...ys) - Math.min(...ys)) || 1;
  const sse = L => P.reduce((s, [x, y]) => s + Math.pow(y - yOn(L, x), 2), 0);
  const ratio = sse(Lc) / Math.max(sse(F), 1e-9), ab = aboveBelow(P, Lc);
  const str = strengthOf(F.r), win = { strong:[.7, 1.4], moderate:[.55, 1.75], weak:[.3, 2.6], none:[-1e9, 1e9] }[str];
  const rho = Math.abs(F.m) > 1e-12 ? Lc.m / F.m : 1;
  const sameWay = str === "none" || Math.sign(Lc.m) === Math.sign(F.m) && Math.abs(Lc.m) > 1e-12;
  const slopeOk = sameWay && rho >= win[0] && rho <= win[1];
  const bal = Math.abs(ab.a - ab.b) <= Math.max(2, Math.round(n * .25));
  const mid = Math.abs(yOn(Lc, F.mx) - F.my) <= yr * .12;
  const ok = slopeOk && (ratio <= 1.3 || (bal && mid));
  const c = f.c || { xs:"the across variable", ys:"the up variable" };
  let why = "";
  if(!ok){
    if(!sameWay) why = `Your line goes the wrong way: as the ${c.xs} increases, the points go ${F.m > 0 ? "up" : "down"}.`;
    else if(rho > win[1]) why = "Your line is too steep: compare it with how the points rise or fall from left to right.";
    else if(rho < win[0]) why = "Your line is too flat: tilt it to follow the trend of the points.";
    else if(!bal) why = `${ab.a} ${ab.a === 1 ? "point is" : "points are"} above your line and ${ab.b} below: move it ${ab.a > ab.b ? "up" : "down"} so they balance.`;
    else why = "Your line should pass through the middle of the points.";
  }
  return { ok, why, ab, ratio, rho, bal, mid };
}
function markStep(it, s){
  const f = s.fields && s.fields[0];
  if(s.t === "plot"){
    const need = f.P.length - f.given.length;
    if(s.vals.length < need) return { invalid:s.vals.length ? `Plot all ${need} pairs first: you have plotted ${s.vals.length}.` : "Click the grid to plot the pairs first." };
    const G = PX.geom({ fr:f.fr, mx:f.mx, my:f.my, fine:true, xn:f.xn, yn:f.yn });
    const same = (p, q) => Math.abs(p[0] - q[0]) <= G.mx * .4 && Math.abs(p[1] - q[1]) <= G.my * .4;
    const want = f.P.filter((p, i) => !f.given.includes(i));
    const marks = s.vals.map(p => want.some(q => same(p, q)));
    const ok = marks.every(Boolean) && want.every(q => s.vals.some(p => same(p, q)));
    if(ok) return { ok:true, marks };
    const bad = s.vals.filter((p, i) => !marks[i]), miss = want.filter(q => !s.vals.some(p => same(p, q)));
    let why = `${marks.filter(Boolean).length} of ${need} are in the right place. `;
    if(bad.some(p => miss.some(q => same([p[1], p[0]], q)))) why = "One pair is the wrong way round: the first number goes across, the second goes up. ";
    else if(bad.some(p => miss.some(q => Math.abs(p[0] - q[0]) <= G.mx * .4))) why = "Check how far up each dot goes. ";
    else if(bad.some(p => miss.some(q => Math.abs(p[1] - q[1]) <= G.my * .4))) why = "Check how far across each dot is. ";
    return { ok:false, marks, fix:why + s.why() };
  }
  if(s.t === "line"){
    if(!s.moved.some(Boolean)) return { invalid:"Drag the handles (or the line) first." };
    const Lc = lineThrough([f.xa, s.vals[0]], [f.xb, s.vals[1]]), v = lineVerdict(f, Lc);
    s.verdict = v;
    return { ok:v.ok, marks:[v.ok], fix:v.ok ? null : `${v.why} ${s.why()}` };
  }
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a point first." };
    const ok = s.sel === f.ans;
    return { ok, marks:[ok], fix:ok ? null : `That point follows the pattern well enough. ${s.why()}` };
  }
  if(s.t === "gaps"){
    if(s.gaps.some((g, j) => s.vals[j] == null || s.vals[j] === "")) return { invalid:"Choose a word for every gap." };
    const marks = s.gaps.map((g, j) => g.opts[+s.vals[j]] === g.ok), ok = marks.every(Boolean);
    return { ok, marks, fix:ok ? null : s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok)){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x)) return { nudge:"Right numbers, the wrong way round." };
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
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).replace(/^The /, "").replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model: ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
function gapsHTML(s){
  const locked = s.last || s.skipped;
  return `<div class="gapS">` + s.tpl.split(/@G(\d+)@/).map((part, k) => {
    if(k % 2 === 0) return part;
    const j = +part, g = s.gaps[j], v = s.vals[j], m = markCls(s, j);
    return `<select class="gapSel${m}${v == null || v === "" ? " empty" : ""}" data-g="${j}" aria-label="gap ${j + 1}"${locked ? " disabled" : ""}><option value="">choose…</option>${g.opts.map((o, i) => `<option value="${i}"${String(v) === String(i) ? " selected" : ""}>${o}</option>`).join("")}</select>`;
  }).join("") + `</div>`;
}
const HINTS = {
  plot:"Click to plot a dot; click it again to take it off. Keys: arrows, Enter.",
  line:"Drag the handles or the line. Keys: arrows (Shift for big steps).",
  pick:"Click the point. Keys: arrows, Enter."
};
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "gaps") return gapsHTML(s);
  if(s.t === "plot" || s.t === "line" || s.t === "pick"){
    let h = `<div class="sxHost sx-${s.t}" id="sxHost"></div>`;
    if(!(s.last || s.skipped)) h += `<div class="typeHint">${HINTS[s.t]}</div>`;
    return h;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(s.fields.some(f => f.int)) h += `<div class="typeHint">Type a whole number.</div>`;
  else if(f0.tol != null) h += `<div class="typeHint">Read it from the graph: anything within a small square is fine.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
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
  const onPic = s.t === "plot" || s.t === "line" || s.t === "pick";
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${onPic ? " onPic" : ""}${it.mcPics ? " hasPics" : ""}${it.pic || onPic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic){
    const same = /data-same/.test(it.pic);
    h += `<div class="qPic${same ? " same" : ""}">${it.pic}</div>`;
    if(same) h += `<div class="sameNote"><span aria-hidden="true">→</span> The scatter plot is in the model on the right.</div>`;
  }
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed && it.cat === "bv-mean" ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  const locked = s.last || s.skipped, host = $("sxHost");
  if(s.t === "plot") plotInput(host, s, s.fields[0], locked);
  if(s.t === "line") lineInput(host, s, s.fields[0], locked);
  if(s.t === "pick") pickInput(host, s, s.fields[0], locked);
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = 1; MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its graph gives up the room (never below 200px) */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .sxHost svg.sxIn")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  /* the cards stretch to the same row height, so what counts is what is inside them: both must end where the page allows */
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 2) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(svg.classList.contains("sxIn") ? 220 : 175, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(260, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  if(!side && body0 && body0.classList.contains("isMC") && card.querySelector(".qPic > svg") && svg && svg.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 2){ body0.classList.add("side"); fitPic(true); }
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
  card.querySelectorAll("select[data-g]").forEach(sel => sel.addEventListener("change", () => {
    s.vals[+sel.dataset.g] = sel.value; sel.classList.toggle("empty", sel.value === ""); sel.classList.remove("right", "wrong");
  }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), select[data-g]:not([disabled])");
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
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height && window.innerWidth > 700) wrap.style.height = ""; return false; }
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
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THE CALCULATOR — a switch in the top bar; √ and x²; a Statistics mode
   (type the data: n, Σx, the mean, σx and sx, each can be put in the
   answer box); "Put in answer" copies the result into the box
   ===================================================================== */
const CALC_KEY = "mmt.dataBQuiz.calc";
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
  "bv-one":"One variable or two?", "bv-across":"Which goes across?", "bv-graph":"Which graph?", "bv-dot":"Reading a dot", "bv-assoc":"Association or cause?",
  "bv-third":"A third variable", "bv-cause":"Saying it in a sentence (cause)", "bv-tends":"What a scatter plot shows", "bv-design":"Questions with two variables", "bv-test":"Testing for a cause",
  "bv-plot":"Plotting a scatter plot", "bv-read":"Reading a scatter plot", "bv-axes":"The scales", "bv-best":"Choosing the line of best fit", "bv-why":"What's wrong with the line?",
  "bv-bal":"Above and below the line", "bv-draw":"Drawing a line of best fit", "bv-out":"Spotting an outlier", "bv-outline":"Outliers and the line", "bv-mean":"The mean point",
  "bv-dir":"The direction", "bv-str":"The strength", "bv-form":"Linear or not?", "bv-desc":"Describing it in a sentence", "bv-match":"Matching scatter plots", "bv-steep":"Steeper is not stronger",
  "bv-pred":"Predicting from the line", "bv-back":"Working backwards", "bv-inex":"Interpolation or extrapolation?", "bv-far":"Far outside the data", "bv-sure":"How reliable?", "bv-whyp":"Why a prediction can be wrong",
  "bv-mis":"Spot the mistake"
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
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
  vc:{ sweet:`One variable or two, which variable goes across, which graph to use, reading a dot as a pair, an association that isn't a cause and the third variable behind it. The model beside.`,
    mild:`Comparing groups is still one variable, the dependent variable, the cause sentence with gaps, which question needs two variables. The model beside.`,
    medium:`Which goes across and why, reading a dot, the third variable, how to test for a cause, spot the mistake. The model on request.`,
    spicy:`Third variables in new stories, testing for a cause, which way round the axes go, spot the mistake. No model.` },
  sl:{ sweet:`Plot pairs on a grid (axes from 0), read a dot, choose a scale, pick the best line of best fit from three, what is wrong with a line, count the points above, draw a line by eye with a count, click the outlier. The model beside.`,
    mild:`Plot with a zigzag, why a scale has a zigzag, is this a good line?, draw a line by eye (with a count), the line with and without an outlier. The model beside.`,
    medium:`Plot six pairs, choose the best line from four pictures, draw a line by eye with no count, keep or leave out an outlier, the mean point. The model on request.`,
    spicy:`Plot seven pairs, draw a line through weak data, choose the scales, the mean point, the hardest lines. No model.` },
  dp:{ sweet:`Positive, negative or none; strong or weak; linear or not; match a scatter plot; predict from the line inside the data; interpolation or extrapolation. The model beside.`,
    mild:`Describe it in a sentence, moderate strength, curves, steeper is not stronger, read the line backwards, a prediction far outside the data. The model beside.`,
    medium:`Describe it with an outlier, match and compare plots, how reliable a prediction is, why it could be wrong, spot the mistake. The model on request.`,
    spicy:`Curves and outliers, a prediction from weak data, the line followed until it is impossible, why predictions go wrong, spot the mistake. No model.` },
  mix:{ sweet:`Variables and cause, scatter plots and lines of best fit, describing and predicting: three or four of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, with more judging. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { vc:"Ten questions on data with two variables: one or two, which goes across, and an association that isn't a cause.", sl:"Ten questions on scatter plots and lines of best fit.", dp:"Ten questions on describing a scatter plot and predicting from a line of best fit.", mix:"Ten questions on scatter plots, lines of best fit, describing and predicting." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside each question: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Some answers are drawn: plot the points, drag a line of best fit, or click a point.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag core">Core</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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
window.__DQB__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, lineVerdict, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PX, SVW, rd,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
