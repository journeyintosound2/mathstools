/* =====================================================================
   ANALYSING DATA — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-analysis-quiz/parts/*.js + the engines of the three
   Stage 4 data analysis tools, each wrapped in a factory by build.py:
   What's Typical? (ENG.wt), What Moves? (ENG.wm), What Can We Conclude?
   (ENG.wc). Fix an engine in its tool, then re-run build.py.

   Four pages, one engine (window.ADQ.scope): What's Typical? (wt) · What
   Moves? (wm) · What Can We Conclude? (wc) · Mixed (mix). Each runs Sweet
   to Spicy, ten questions, Stage 4, MA4-DAT-C-02.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board, with Show me ▸ / ◀. Before
   checking it never shows the answer: it is a worked example with other
   data, or this question's data before anything changes. After checking
   the whole story of this question unlocks. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: only after checking.

   NO CALCULATOR AT SWEET AND MILD (Jeff, 24 Dec 2026): the numbers are
   small, so the method comes first. It is there from Medium.

   BUILD IT (Jeff, 24 Dec 2026): students put dots on a number line to
   make data that fit the clues (any set that fits is right), and choose
   up, down or the same for each measure (parts/c5_pics.js, m_wm.js).

   A CHOICE AND ITS REASON: when a question asks for a choice and a
   reason, or for true, false or can't tell and the evidence, the mark
   needs BOTH. The reasons and evidence are also counted on their own, on
   the certificate and in the teacher's results.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   or built is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"analysing-data-mixed-student-quiz", title:"Analysing Data: Mixed", short:"Mixed", mastery:"analysing-data-mixed" }, window.ADQ || {});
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
   HIDING THE ANSWER — the tool passes every value it works out (v:key)
   through HIDE. Until the question is checked a value the student is
   asked for reads "?" (or keeps its letter, x), whatever step the model
   is on. The step words are replaced in loadModel: a question to think
   about before checking, the tool's own words after.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(k.startsWith("v:") && it.maskV && it.maskV[k.slice(2)] != null) return it.maskV[k.slice(2)];
  return s;
}
/* how a question changes the tool's picture while it is open (it.scn): skip: sprites left off, by the start of their keys;
   say: a label's words changed; col: a sprite's look changed. it.scn2: the same, once the question is checked */
function sceneFor(sp){
  const o = MQ && (MQ.m0 || MQ.m1 ? (typeof MM !== "undefined" && MM && MM.scn) || (MQ.settled ? MQ.scn2 : MQ.scn) : MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out.forEach(s => { if(o.col[s.k]) Object.assign(s, o.col[s.k]); });
  return out;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, scene:sceneFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };



/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.wt = (function(HOOK){
  "use strict";
  let qKey = 0;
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
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): the four measures, contexts, making data, questions and the usual mistakes
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  /* ---------------- numbers ---------------- */
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const sum = a => a.reduce((s, x) => s + x, 0);
  const sortN = a => a.slice().sort((x, y) => x - y);
  const uniq = a => [...new Set(a)];
  const maxOf = a => Math.max(...a), minOf = a => Math.min(...a);
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places; a real minus; 10 000 in threes */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, dp] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg ? MINUS : "") + g + (dp ? "." + dp : "");
  }
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const lc1 = s => /^[A-Z][a-z ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ [a, b] = [b, a % b]; } return a || 1; };

  /* ---------------- scales ----------------
     A scale starts at 0 and goes up in equal, easy steps (1, 2, 5, 10, 20, 50 …), with no more than `lim` steps. */
  function niceScale(max, lim){
    lim = lim || 7; max = Math.max(1, max);
    for(let p = 1; p < 1e7; p *= 10) for(const m of [1, 2, 5]){ const step = m * p, n = Math.ceil(max / step - 1e-9); if(n <= lim) return { step, top:Math.max(n, 2) * step }; }
    return { step:max, top:max };
  }
  const ticks = sc => { const o = []; for(let v = 0; v <= sc.top + 1e-9; v += sc.step) o.push(r10(v)); return o; };
  const evenSteps = a => a.every((v, i) => i < 2 || Math.abs(a[i] - a[i - 1] - (a[1] - a[0])) < 1e-9);
  /* ---------------- contexts: categories (every dataset is made up, and says so) ----------------
     ask: the question asked; of/one: what was counted; x, y: the axis labels; ord: the categories have an order of their own */
  const CAT = [
    { id:"travel", ask:"How do you get to school?", of:"students", one:"student", cats:["Bus", "Walk", "Car", "Bike", "Train"], x:"Way of travelling", title:"How our class gets to school", src:"class survey" },
    { id:"sport", ask:"Which sport would you choose on Friday?", of:"students", one:"student", cats:["Soccer", "Netball", "Tennis", "Swimming", "Cricket"], x:"Sport", title:"Our Friday sport choices", src:"class survey" },
    { id:"fruit", ask:"Which fruit is in your lunch box?", of:"students", one:"student", cats:["Apple", "Banana", "Orange", "Grapes", "None"], x:"Fruit", title:"Fruit in our lunch boxes", src:"class survey" },
    { id:"pets", ask:"Which pet would you choose?", of:"students", one:"student", cats:["Dog", "Cat", "Rabbit", "Fish", "Bird"], x:"Pet", title:"The pets our class would choose", src:"class survey" },
    { id:"music", ask:"Which instrument would you like to learn?", of:"students", one:"student", cats:["Guitar", "Drums", "Piano", "Violin", "Flute"], x:"Instrument", title:"Instruments our class would like to learn", src:"class survey" },
    { id:"size", ask:"What size sports shirt do you need?", of:"students", one:"student", cats:["XS", "S", "M", "L", "XL"], ord:true, x:"Shirt size", title:"Sports shirts for our class", src:"class survey" },
    { id:"hard", ask:"How did you find the homework?", of:"students", one:"student", cats:["Easy", "OK", "Hard", "Too hard"], ord:true, x:"Answer", title:"How our class found the homework", src:"class survey" },
    { id:"birds", ask:"Which birds came to the playground?", of:"birds", one:"bird", cats:["Magpie", "Ibis", "Lorikeet", "Crow"], x:"Bird", title:"Birds in the playground in 20 minutes", src:"our own count" },
    { id:"books", ask:"What kinds of book were borrowed today?", of:"books", one:"book", cats:["Comic", "Fantasy", "Sport", "Science"], x:"Kind of book", title:"Books borrowed on Monday", src:"library records" }
  ];
  const byId = L => { const o = {}; L.forEach(c => { o[c.id] = c; }); return o; };
  const CATI = byId(CAT);
  /* ---------------- contexts: numbers ---------------- */
  /* small whole numbers, one place on the line for each: dot plots, and histograms with a column for each value */
  const DOT = [
    { id:"quiz", t:"Scores out of 10 on a quick quiz", x:"Score out of 10", title:"Our quick quiz scores", src:"class quiz", who:"students", one:"score", lo:3, hi:10, cap:10 },
    { id:"goals", t:"Goals in each netball game this season", x:"Goals in a game", title:"Goals our netball team scored", src:"score sheets", who:"games", one:"game", lo:8, hi:18 },
    { id:"sibs", t:"Brothers and sisters of each student", x:"Number of brothers and sisters", title:"Brothers and sisters in our class", src:"class survey", who:"students", one:"student", lo:0, hi:6 },
    { id:"letters", t:"Letters in our first names", x:"Number of letters", title:"Letters in our first names", src:"class survey", who:"students", one:"name", lo:3, hi:11 },
    { id:"laps", t:"Laps swum by each student in 10 minutes", x:"Laps in 10 minutes", title:"Laps swum in 10 minutes", src:"swimming lesson", who:"students", one:"student", lo:5, hi:15 },
    { id:"reads", t:"Books each student read in the holidays", x:"Number of books", title:"Books we read in the holidays", src:"class survey", who:"students", one:"student", lo:0, hi:8 }
  ];
  const STEM = [
    { id:"marks", t:"Marks out of 60 on a science test", x:"Mark", u:"marks", title:"Our science test marks", src:"class test", who:"students", lo:18, hi:59 },
    { id:"phone", t:"Minutes each student spent on a phone after school", x:"Minutes", u:"minutes", title:"Minutes on a phone after school", src:"class survey", who:"students", lo:5, hi:58 },
    { id:"plants", t:"Heights of our bean plants in centimetres", x:"Height (cm)", u:"cm", title:"Heights of our bean plants", src:"our own measurements", who:"plants", lo:12, hi:49 },
    { id:"ages", t:"Ages of the people at a family barbecue", x:"Age (years)", u:"years", title:"Ages at the family barbecue", src:"family count", who:"people", lo:4, hi:72 },
    { id:"push", t:"Push-ups each student did in one minute", x:"Push-ups", u:"push-ups", title:"Push-ups in one minute", src:"fitness lesson", who:"students", lo:8, hi:46 },
    { id:"riders", t:"People on the morning bus each day", x:"People", u:"people", title:"People on the morning bus", src:"driver's count", who:"days", lo:14, hi:52 }
  ];
  const DOTI = byId(DOT), STEMI = byId(STEM);
  function makeCounts(n, N, hiMax){
    for(let t = 0; t < 300; t++){
      const w = shuffle([1, .8, .62, .4, .28].slice(0, n)), tot = sum(w), f = w.map(x => Math.max(1, Math.round(x / tot * N + (Math.random() - .5) * 1.6)));
      if(sum(f) !== N) continue;
      const s = sortN(f), top = s[n - 1]; if(top > hiMax || top === s[n - 2]) continue;
      if(uniq(f).length < n - 1) continue;
      return f;
    }
    return null;
  }
  /* whole numbers, humped, from lo to hi */
  function humps(lo, hi, n, skew){
    const out = [], span = hi - lo, c = skew === "pos" ? .3 : skew === "neg" ? .7 : .5;
    for(let i = 0; i < n; i++){ let z; do { z = c + (Math.random() + Math.random() + Math.random() - 1.5) * .52; } while(z < 0 || z > 1); out.push(Math.round(lo + z * span)); }
    return out;
  }
  /* ---------------- chance, from a seed: the same question can be drawn again ---------------- */
  function rng(seed){
    let a = (seed >>> 0) || 1;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { r, int:(x, y) => x + Math.floor(r() * (y - x + 1)), pick:L => L[Math.floor(r() * L.length)], shuf:L => { const b = L.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; } };
  }
  const newSeed = () => 1 + Math.floor(Math.random() * 999983);

  /* ---------------- the four measures ----------------
     No mode (uniform): every value turns up the same number of times, however many times that is (Jeff, 24 Dec 2026). */
  const tallyOf = v => { const m = new Map(); sortN(v).forEach(x => m.set(x, (m.get(x) || 0) + 1)); return m; };
  function modesOf(v){ const m = tallyOf(v), k = [...m.keys()], c = [...m.values()], top = Math.max(...c); return k.length > 1 && c.every(x => x === top) ? [] : k.filter(x => m.get(x) === top); }
  const medOf = v => { const s = sortN(v), h = s.length >> 1; return s.length % 2 ? s[h] : r10((s[h - 1] + s[h]) / 2); };
  const meanOf = v => sum(v) / v.length;
  const rangeOf = v => r10(maxOf(v) - minOf(v));
  function statsOf(v){ const s = sortN(v), t = tallyOf(v); return { n:v.length, s, sum:r10(sum(v)), mean:meanOf(v), med:medOf(v), modes:modesOf(v), range:rangeOf(v), lo:s[0], hi:s[s.length - 1], tally:t, top:Math.max(...t.values()), kinds:t.size }; }
  /* a number that may not come out exactly: written in full to 2 decimal places, else rounded to 1 and marked ≈ */
  const exact2 = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const eqOf = x => exact2(x) ? "=" : "≈";
  const ns = x => exact2(x) ? vs(x) : x.toFixed(1);
  const MW = ["no mode", "one mode", "two modes", "three modes", "four modes", "five modes", "six modes"], mwOf = k => MW[k] || `${k} modes`;
  const MN = k => k === 0 ? "uniform" : k === 1 ? "unimodal" : k === 2 ? "bimodal" : "multimodal";
  const times = k => k === 1 ? "once" : k === 2 ? "twice" : `${k} times`;
  const cnt = (n, one, of) => `${vs(n)} ${n === 1 ? one : of}`;
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const wordN = n => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n);

  /* ---------------- contexts ---------------- */
  /* towers of cubes: small amounts that could be shared out, or could have been the same every time */
  const NAMES = ["Ava", "Ben", "Chi", "Dev", "Eli", "Fay", "Gus", "Hana", "Ivy", "Jai", "Kit", "Lani", "Mia", "Noor", "Omar", "Pia", "Ravi", "Sam", "Tui", "Zoe"];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const TOW = [
    { id:"shells", title:"Shells each friend found at the beach", of:"shells", one:"shell", who:"friends", each:"friend", same:"If they shared the shells out evenly, each friend would have", names:true, src:"our own count" },
    { id:"books", title:"Books each student read in the holidays", of:"books", one:"book", who:"students", each:"student", same:"If every student had read the same number, it would be", names:true, src:"class survey" },
    { id:"stick", title:"Stickers each student brought to swap", of:"stickers", one:"sticker", who:"students", each:"student", same:"If they shared the stickers out evenly, each student would have", names:true, src:"class survey" },
    { id:"fish", title:"Fish each person caught on the pier", of:"fish", one:"fish", who:"people", each:"person", same:"If they shared the fish out evenly, each person would have", names:true, src:"our own count" },
    { id:"goals", title:"Goals our soccer team scored in each game", of:"goals", one:"goal", who:"games", each:"game", same:"If they had scored the same number in every game, it would be", labs:n => Array.from({ length:n }, (_, i) => "Game " + (i + 1)), src:"score sheets" },
    { id:"eggs", title:"Eggs the school chickens laid each day", of:"eggs", one:"egg", who:"days", each:"day", same:"If they had laid the same number every day, it would be", labs:n => DAYS.slice(0, n), src:"garden diary" }
  ];
  /* values to put in order: a bar for each */
  const LIN = [
    { id:"travel", t:n => `Minutes ${n} students took to get to school`, u:"min", of:"minutes", one:"minute", who:"students", w1:"student", lo:4, hi:48, src:"class survey" },
    { id:"temps", t:n => `Top temperature on ${n} days in March`, u:"°C", of:"degrees", one:"degree", who:"days", w1:"day", lo:17, hi:37, src:"our thermometer" },
    { id:"ages", t:n => `Ages of ${n} people at a family barbecue`, u:"years", of:"years", one:"year", who:"people", w1:"person", lo:3, hi:74, src:"family count" },
    { id:"marks", t:n => `Marks out of 20 for ${n} students`, u:"marks", of:"marks", one:"mark", who:"students", w1:"student", lo:5, hi:20, src:"class test" },
    { id:"plants", t:n => `Heights of ${n} bean plants`, u:"cm", of:"centimetres", one:"centimetre", who:"plants", w1:"plant", lo:8, hi:42, src:"our own measurements" },
    { id:"laps", t:n => `Laps ${n} students swam in 20 minutes`, u:"laps", of:"laps", one:"lap", who:"students", w1:"student", lo:6, hi:30, src:"swimming lesson" }
  ];
  const TOWI = byId(TOW), LINI = byId(LIN);
  const TT = { 1:TOWI, 2:LINI };

  /* ---------------- making data ---------------- */
  const tries = (n, f) => { for(let i = 0; i < n; i++){ const q = f(); if(q) return q; } return null; };
  function makeTow(kind){
    return tries(4000, () => {
      const c = pick(TOW), n = kind === "part" ? pick([4, 5]) : rnd(4, 6), v = Array.from({ length:n }, () => rnd(1, 9)); if(kind === "zero") v[rnd(0, n - 1)] = 0;
      const s = statsOf(v); if(s.range < 4 || s.kinds < 3 || (kind === "zero" ? v.filter(x => !x).length !== 1 : !s.lo)) return null;
      if(kind === "part" ? isInt(s.mean) : !isInt(s.mean)) return null; if(s.mean < 3 || s.mean > 6.5 || v.filter(x => x === s.mean).length > 1) return null;
      if(surplus(v) > 9) return null;
      return { tab:1, kind, ctx:c.id, v, labs:c.names ? shuffle(NAMES).slice(0, n) : c.labs(n) };
    });
  }
  const surplus = v => { const b = Math.floor(meanOf(v) + 1e-9); return sum(v.map(x => Math.max(0, x - b))); };
  function makeLine(kind){
    return tries(4000, () => {
      const c = pick(LIN), n = kind === "even" ? pick([6, 6, 8]) : pick([5, 7, 7, 9]), v = Array.from({ length:n }, () => rnd(c.lo, c.hi)), s = statsOf(v), h = n >> 1;
      if(s.kinds < n || s.range < (c.hi - c.lo) * .45 || s.s.some((x, i) => i && x - s.s[i - 1] > (c.hi - c.lo) * .45)) return null;
      if(n % 2 ? v[h] === s.med : (v[h] + v[h - 1]) / 2 === s.med || s.s[h] - s.s[h - 1] < 2) return null;
      if(s.med === (s.lo + s.hi) / 2) return null; if(v.every((x, i) => !i || x > v[i - 1])) return null;
      return { tab:2, kind, ctx:c.id, v };
    });
  }
  /* values that stack up: how many of each decides how many modes there are */
  function makeStack(kind){
    if(kind === "cat") return tries(200, () => { const c = pick(CAT.filter(x => !x.ord)), f = makeCounts(Math.min(c.cats.length, 5), rnd(11, 15), 6); return f && c.cats.every(x => x !== "None") ? { tab:3, kind, ctx:c.id, v:shuffle([].concat(...f.map((k, i) => Array(k).fill(i)))) } : null; });
    return tries(4000, () => {
      const c = pick(DOT), span = rnd(5, 7), lo = rnd(c.lo, Math.max(c.lo, c.hi - span)), hi = Math.min(c.hi, lo + span), m = hi - lo + 1; if(m < 6) return null;
      let f;
      if(kind === "none"){ const k = pick([1, 2, 2]), on = shuffle(Array.from({ length:m }, (_, i) => i)).slice(0, k === 1 ? rnd(6, m) : rnd(4, 5)); f = Array(m).fill(0); on.forEach(i => { f[i] = k; }); if(k === 1 && on.length > 8) return null; }
      else { const want = kind === "two" ? 2 : kind === "many" ? 3 : 1, top = kind === "many" ? 2 + (Math.random() < .4) : rnd(3, 4), on = shuffle(Array.from({ length:m }, (_, i) => i)).slice(0, want); f = Array.from({ length:m }, () => rnd(0, top - 1)); on.forEach(i => { f[i] = top; }); }
      if(!f[0] || !f[m - 1]) return null;
      const v = [].concat(...f.map((k, i) => Array(k).fill(lo + i))), s = statsOf(v); if(v.length < 7 || v.length > 14 || s.kinds < 4) return null;
      if(s.modes.length !== { none:0, one:1, two:2, many:3 }[kind]) return null; if(s.modes.includes(s.top)) return null;
      return { tab:3, kind, ctx:c.id, v:shuffle(v) };
    });
  }
  /* a dataset shown as a list, a dot plot, a column graph or a stem-and-leaf plot; the mean always comes out to 1 decimal place */
  function makeAll(kind){
    return tries(6000, () => {
      let c, v; const modesWanted = Math.random() < .8 ? 1 : 2;
      if(kind === "stem"){ c = pick(STEM); const n = pick([10, 10, 11, 12, 13, 15]); v = Array.from({ length:n }, () => rnd(c.lo, c.hi)); }
      else if(kind === "list"){ c = pick(LIN); const n = pick([8, 8, 9, 10, 10]), w = Math.min(c.hi - c.lo, 18), lo = rnd(c.lo, c.hi - w); v = Array.from({ length:n }, () => rnd(lo, lo + w)); }
      else { c = pick(DOT); const n = pick([10, 11, 12, 13, 14, 15, 16]), span = rnd(5, 7), lo = rnd(c.lo, Math.max(c.lo, c.hi - span)), hi = Math.min(c.hi, lo + span); v = humps(lo, hi, n, pick(["pos", "neg", "no"])); }
      const s = statsOf(v); if(!isInt(s.mean * 10) || s.modes.length !== modesWanted || s.top < 2) return null;
      if(kind === "stem"){ const a = Math.floor(s.lo / 10), b = Math.floor(s.hi / 10); if(b - a < 2 || b - a > 5 || s.top > 3) return null; const row = Array.from({ length:b - a + 1 }, (_, i) => v.filter(x => Math.floor(x / 10) === a + i).length); if(maxOf(row) > 7 || row.filter(x => !x).length > 1) return null; }
      else if(kind === "list"){ if(s.top > 3 || s.range < 6) return null; }
      else { if(s.top > 6 || s.kinds < 5 || s.range < 5 || s.range > 8 || s.top < 3) return null; }
      if(s.modes.includes(s.top) || s.med === s.mean) return null;
      return { tab:4, kind, ctx:c.id, v:shuffle(v), seed:newSeed() };
    });
  }

  /* ---------------- tab 5: make data that fit ---------------- */
  /* every list of five whole numbers from 0 to 10, in order (3003 of them) */
  let ALL5 = null;
  function all5(){ if(ALL5) return ALL5; ALL5 = []; for(let a = 0; a <= 10; a++) for(let b = a; b <= 10; b++) for(let c = b; c <= 10; c++) for(let d = c; d <= 10; d++) for(let e = d; e <= 10; e++) ALL5.push([a, b, c, d, e]); return ALL5; }
  const CLN = { med:"median", mode:"mode", range:"range", mean:"mean" };
  const clueVal = (s, k) => k === "mode" ? (s.modes.length === 1 ? s.modes[0] : null) : s[k];
  const fits = (v, cl) => { const s = statsOf(v); return cl.every(([k, x]) => { const y = clueVal(s, k); return y != null && Math.abs(y - x) < 1e-9; }); };
  let ST5 = null;
  const solutions = cl => { ST5 = ST5 || all5().map(statsOf); return all5().filter((v, i) => cl.every(([k, x]) => { const y = clueVal(ST5[i], k); return y != null && Math.abs(y - x) < 1e-9; })); };
  const CSETS = [["med", "range"], ["med", "mode", "range"], ["med", "mean"], ["med", "range", "mean"], ["med", "mode", "range", "mean"]];
  function makeFit(kind){
    if(kind === "miss") return tries(300, () => { const q = makeTow("whole"); if(!q) return null; const s = statsOf(q.v), L = q.v.map((x, i) => i).filter(i => q.v[i] !== s.mean && q.v[i] > 0); if(!L.length) return null; return { tab:5, kind, ctx:q.ctx, v:q.v, labs:q.labs, hide:pick(L) }; });
    return tries(4000, () => {
      const v = pick(all5()), s = statsOf(v), ks = pick(CSETS); if(s.range < 4 || s.range > 9 || s.kinds < 3) return null;
      if(ks.includes("mode") && s.modes.length !== 1) return null; if(!ks.includes("mode") && s.modes.length > 1) return null; if(ks.includes("mean") && !isInt(s.mean)) return null; if(ks.includes("mean") && s.mean === s.med) return null; if(ks.includes("mode") && s.modes[0] === s.med && ks.length < 4) return null;
      const cl = ks.map(k => [k, clueVal(s, k)]), S0 = solutions(cl); if(S0.length < 2) return null;
      return { tab:5, kind, ctx:"quiz5", v, cl };
    });
  }

  /* ---------------- the question of each tab ---------------- */
  const KINDS = { 1:["whole", "part", "zero"], 2:["odd", "even"], 3:["one", "two", "many", "none", "cat"], 4:["list", "dot", "col", "stem"], 5:["miss", "fit"] };
  const MIXW = { 1:["whole", "whole", "part", "part", "zero"], 2:["odd", "even"], 3:["one", "one", "two", "many", "none", "cat"], 4:["list", "dot", "dot", "col", "stem"], 5:["miss", "fit", "fit"] };
  const MAKER = { 1:makeTow, 2:makeLine, 3:makeStack, 4:makeAll, 5:makeFit };
  function makeQ(t, set){ const w = set && set["k" + t], k = w && w !== "mix" && KINDS[t].includes(w) ? w : pick(MIXW[t]); return MAKER[t](k) || DEFQ[t](); }
  const DEFQ = {
    1:() => ({ tab:1, kind:"whole", ctx:"shells", v:[5, 2, 8, 3, 2], labs:["Ava", "Ben", "Chi", "Dev", "Eli"] }),
    2:() => ({ tab:2, kind:"odd", ctx:"travel", v:[13, 31, 22, 9, 4, 17, 12] }),
    3:() => ({ tab:3, kind:"one", ctx:"quiz", v:[7, 5, 8, 7, 10, 6, 7, 8, 5, 7, 9] }),
    4:() => ({ tab:4, kind:"dot", ctx:"reads", v:[2, 4, 1, 2, 5, 2, 3, 6, 3, 2, 1, 5], seed:11 }),
    5:() => ({ tab:5, kind:"miss", ctx:"shells", v:[5, 2, 8, 3, 2], labs:["Ava", "Ben", "Chi", "Dev", "Eli"], hide:4 })
  };
  const okQ = q => { try { const s = statsOf(q.v); return { ok:!!q && s.n >= 3 && (q.kind !== "fit" || solutions(q.cl).length > 0) }; } catch(e){ return { ok:false, e:e.message }; } };
  const qSig = q => [q.tab, q.kind, q.ctx || "own", q.v.join(","), q.hide == null ? "" : q.hide, (q.cl || []).map(c => c.join("")).join(".")].join("/");
  function derive(q){
    const s = statsOf(q.v), c = q.own || (q.tab === 1 || q.kind === "miss" ? TOWI[q.ctx] : q.tab === 2 || q.kind === "list" ? LINI[q.ctx] : q.kind === "cat" ? CATI[q.ctx] : q.kind === "stem" ? STEMI[q.ctx] : q.kind === "fit" ? QUIZ5 : DOTI[q.ctx]);
    const R = Object.assign({ tab:q.tab, kind:q.kind, c, v:q.v.slice(), own:!!q.own }, s);
    R.title = q.own ? c.title : typeof c.t === "function" ? c.t(s.n) : c.title; R.src = c.src;
    R.labs = q.labs || null; R.whoOne = c.w1 || c.each || (c.who || "values").replace(/s$/, ""); R.who = c.who || "values";
    R.order = q.v.map((x, i) => i).sort((a, b) => q.v[a] - q.v[b] || a - b); R.rank = []; R.order.forEach((i, p) => { R.rank[i] = p; });
    R.h = s.n >> 1; R.odd = s.n % 2 === 1; R.mids = R.odd ? [R.h] : [R.h - 1, R.h];
    if(q.tab === 1 || q.kind === "miss"){ R.cubes = q.v.every(isInt) && s.hi <= 10 && s.n <= 8; R.lev = R.cubes ? levelMap(q.v) : null; R.topV = R.cubes ? Math.max(s.hi, R.lev.rem ? R.lev.b + 3 : 0) : s.hi * 1.06; }
    if(q.kind === "miss"){ R.hide = q.hide; R.known = q.v.filter((x, i) => i !== q.hide); R.have = sum(R.known); R.miss = q.v[q.hide]; }
    if(q.kind === "cat"){ R.cats = c.cats.slice(0, 5); R.xs = R.cats.map((x, i) => i); }
    else if(q.tab === 3 || (q.tab === 4 && (q.kind === "dot" || q.kind === "col"))) R.xs = Array.from({ length:s.hi - s.lo + 1 }, (_, i) => s.lo + i);
    if(q.kind === "stem"){ R.st0 = Math.floor(s.lo / 10); R.rows = Array.from({ length:Math.floor(s.hi / 10) - R.st0 + 1 }, (_, i) => s.s.filter(x => Math.floor(x / 10) === R.st0 + i)); }
    if(q.tab === 4) R.items = itemsOf(R, rng(q.seed || 5));
    if(q.kind === "fit"){ R.cl = q.cl; R.sols = solutions(q.cl); R.sol = s.s; R.other = R.sols.filter(x => x.join() !== s.s.join()).sort((a, b) => diff(b, s.s) - diff(a, s.s))[0] || null; }
    return R;
  }
  const QUIZ5 = { id:"quiz5", title:"Marks out of 10 for five students", src:"class quiz", who:"marks", w1:"mark" };
  const diff = (a, b) => sum(a.map((x, i) => Math.abs(x - b[i])));

  /* sharing cubes out: each cube above the level goes to a tower that is short; what won't go round is left over.
     Returns where every cube (owner, place in its own tower) ends up: [tower, row], or ["left", k]. */
  function levelMap(v){
    const n = v.length, b = Math.floor(meanOf(v) + 1e-9), rem = sum(v) - b * n, need = [], up = [], to = {};
    v.forEach((x, i) => { for(let j = 0; j < x; j++) if(j < b) to[i + "_" + j] = [i, j]; else up.push([i, j]); for(let j = x; j < b; j++) need.push([i, j]); });
    up.sort((a, c) => c[1] - a[1] || a[0] - c[0]); need.sort((a, c) => a[1] - c[1] || a[0] - c[0]);
    let left = 0; up.forEach(([i, j], k) => { to[i + "_" + j] = k < need.length ? need[k] : ["left", left++]; });
    return { b, rem, to, moved:need.length };
  }

  /* ---------------- tab 4: one question for each measure, with the usual mistakes ----------------
     opts: [what it says, 1 when right, or what went wrong] */
  const modesT = ms => ms.length ? andJ(ms.map(vs)) : "no mode";
  function optsOf(right, slips, extra){
    const out = [[right, 1]], seen = new Set([right]);
    slips.concat(extra || []).forEach(([t, w]) => { if(out.length < 3 && t != null && !seen.has(t)){ seen.add(t); out.push([t, w]); } });
    return out;
  }
  function itemsOf(R, g){
    const k = R.kind, gr = k === "dot" || k === "col", el = k === "dot" ? "dot" : k === "col" ? "column" : k === "stem" ? "leaf" : "value", mid = R.odd ? `the ${ord(R.h + 1)}` : `halfway between the ${ord(R.h)} and the ${ord(R.h + 1)}`, d = [...R.tally.keys()], dm = meanOf(d), near = x => [[ns(x + 1), "Check the count again."], [ns(Math.max(0, x - 1)), "Check the count again."], [ns(x + 2), "Check the count again."]];
    const tl = [...R.tally.entries()], fT = tl.map(([x, f]) => f === 1 ? vs(x) : `${f} × ${vs(x)}`).join(" + ");
    const I = {};
    I.n = { ask:"How many values are there?", why:k === "dot" ? `Each dot is one ${R.whoOne}, so count the dots: ${R.n}.` : k === "col" ? `A column's height says how many. Add the heights: ${tl.map(e => e[1]).join(" + ")} = ${R.n}.` : k === "stem" ? `Each leaf is one ${R.whoOne}, so count the leaves: ${R.n}.` : `Count them: ${R.n}.`,
      opts:optsOf(vs(R.n), [[vs(R.kinds), `That is how many different numbers there are. Some turn up more than once.`], [vs(R.hi), "That is the highest value."]], near(R.n)) };
    I.mode = { ask:"What is the mode?", why:R.modes.length ? `${cap1(modesT(R.modes))} ${R.modes.length > 1 ? "turn up" : "turns up"} ${times(R.top)}, more than any other value.` : `Every value turns up ${times(R.top)}, so there is no mode.`,
      opts:optsOf(modesT(R.modes), R.modes.length === 1 ? [[vs(R.top), "That is how many times it turns up. The mode is the value itself."], [vs(R.hi), "That is the highest value, not the most common."]] : R.modes.length ? [[vs(R.modes[0]), "Look again: another value turns up just as often."], [vs(R.top), "That is how many times they turn up. The mode is the value itself."]] : [[vs(R.top), "That is how many times each value turns up."], [vs(R.hi), "That is the highest value, not the most common."]], [[vs(R.lo), "That is the lowest value."], ...near(R.modes[0] || R.lo)]) };
    I.range = { ask:"What is the range?", why:`The highest is ${vs(R.hi)} and the lowest is ${vs(R.lo)}: ${vs(R.hi)} ${MINUS} ${vs(R.lo)} = ${vs(R.range)}.`,
      opts:optsOf(vs(R.range), [[`${vs(R.lo)} to ${vs(R.hi)}`, "Those are the two ends. The range is one number: how far apart they are."], [vs(R.hi), "That is the highest value. Take away the lowest."]], near(R.range)) };
    const mr = r10((R.lo + R.hi) / 2), dMed = medOf(d), vMed = R.odd ? R.v[R.h] : r10((R.v[R.h - 1] + R.v[R.h]) / 2);
    I.med = { ask:"What is the median?", why:`There are ${R.n} values, so the middle is ${mid}${R.odd ? "" : " value"}: ${R.odd ? vs(R.med) : R.s[R.h - 1] === R.s[R.h] ? `both are ${vs(R.med)}` : `(${vs(R.s[R.h - 1])} + ${vs(R.s[R.h])}) ÷ 2 = ${vs(R.med)}`}.`,
      opts:optsOf(vs(R.med), (k === "list" ? [[vs(vMed), "That is the middle of the list before it was put in order."], [vs(mr), "That is halfway between the two ends, not the middle value."]] : [[vs(mr), "That is halfway between the two ends, not the middle value."], [vs(dMed), "That is the middle of the different numbers. Count every value."]]), near(R.med)) };
    I.mean = { ask:"What is the mean?", why:`The values add to ${vs(R.sum)}, and there are ${R.n} of them: ${vs(R.sum)} ÷ ${R.n} ${eqOf(R.mean)} ${ns(R.mean)}.`,
      opts:optsOf(ns(R.mean), (R.kinds < R.n ? [[ns(Math.round(R.sum / R.kinds * 10) / 10), `Divide by how many values there are, ${R.n}, not by how many different numbers.`], [ns(Math.round(dm * 10) / 10), "Some values turn up more than once. Add every one of them."]] : [[ns(Math.round(R.sum / (R.n - 1) * 10) / 10), `There are ${R.n} values. Divide by ${R.n}.`]]).concat([[vs(R.med), "That is the median, the middle value."]]), near(R.mean)), fT };
    Object.values(I).forEach(it => { it.ord = g.shuf(it.opts.map((x, i) => i)); });
    return I;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", pred:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ sent:h, ans:true });
  const ANSM = h => ({ h, ans:true });
  const htm = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const XB = `<span class="xb">x</span>`;
  /* the calculator's keys for a sum (digits as the MMT-100AU names them) */
  const keysOf = s => s.split("").map(ch => ch === "×" ? "mul" : ch === "÷" ? "div" : ch === "=" ? "eq" : ch === "." ? "dot" : ch === "+" ? "add" : ch === "(" ? "po" : ch === ")" ? "pc" : ch === MINUS ? "sub" : ch).filter(k => k !== " ");
  const PRESS = s => ` <button type="button" class="kplay" data-keys="${keysOf(s + "=").join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  const press = t => { const m = String(t).match(/^([\d.()\u202F]+(?: ?[+×÷\u2212] ?[\d.()\u202F]+)+) [=≈] /); return m && /[×÷]/.test(m[1]) ? t + PRESS(m[1].replace(/[ \u202F]/g, "")) : t; };
  /* a list of values, short enough to read */
  const listT = (v, mx) => v.length > (mx || 12) ? v.slice(0, (mx || 12) - 1).map(vs).join(", ") + ", …" : v.map(vs).join(", ");
  const sumT = v => v.length <= 9 ? `${v.map(vs).join(" + ")} = ${vs(r10(sum(v)))}` : null;

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    ({ 1:stepsShare, 2:stepsLine, 3:stepsStack, 4:stepsAll, 5:R.kind === "miss" ? stepsMiss : stepsFit })[q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 1: share it out (the mean) ---------------- */
  const sideSum = (R, sg) => R.v.map(x => r10((x - R.mean) * sg)).filter(x => x > 1e-9);
  const zeroI = R => R.v.indexOf(0);
  const nameOf = (R, i) => R.labs ? R.labs[i] : `value ${i + 1}`;
  function meanWork(R){
    const a = sumT(R.v), d = `${vs(R.sum)} ÷ ${R.n} ${eqOf(R.mean)} ${ns(R.mean)}`;
    return [a || SENT(`all ${R.n} values add to ${vs(R.sum)}`), press(d), ANSM(`${XB} ${eqOf(R.mean)} ${ns(R.mean)}`)];
  }
  function stepsShare(add, R, set){
    const c = R.c, m = ns(R.mean), lev = R.lev, n = R.n, z = R.labs ? zeroI(R) : -1, U = x => cnt(x, c.one, c.of), who = c.who;
    add("data", "The data", R.own ? `${R.title}. There ${n === 1 ? "is" : "are"} ${n} values, and each bar is one of them.` : `${R.title}. Each cube is one ${c.one}.${z >= 0 ? ` ${R.labs[z]} has none, so there is nothing on that spot.` : ""}`, { dur:1000, w:[SENT(`data: ${listT(R.v)}`)] });
    if(set.pred) add("pshare", "How tall would level towers be?", `Some towers are tall and some are short. If we share until every tower is the same height, how tall will they be? Drag the pink line.`, { live:true });
    add("share", R.cubes && lev.rem ? "Share them out: some are left over" : "Share them out until they are level", R.cubes ? `Tall towers give cubes to short ones. Nothing is added and nothing is thrown away. ${lev.rem ? `Every tower has ${lev.b}, and ${lev.rem === 1 ? "one cube is" : wordN(lev.rem) + " cubes are"} left over.` : `Now every tower has ${lev.b}.`}` : "The tall bars give to the short ones until they are all the same height. The total stays the same.", { dur:2600, dyn:R.cubes && lev.rem ? null : "pshare" });
    if(R.cubes && lev.rem) add("cut", "Cut up what is left over", `${lev.rem === 1 ? "The cube left over is" : `The ${wordN(lev.rem)} cubes left over are each`} cut into ${n} equal pieces, one for every tower. ${lev.rem === 1 ? `Each piece is ${ns(1 / n)} of a cube` : `Each tower gets ${lev.rem} pieces, which make ${ns(lev.rem / n)} of a cube`}, so every tower is ${m} cubes tall.`, { dur:2000, dyn:"pshare" });
    if(set.pred && z >= 0) add("pzero", `Does ${R.labs[z]} count?`, `${R.labs[z]} has none. When we work out the mean, how many ${who} do we share between?`, { live:true });
    add("mean", "This level is the mean", (R.own ? `If every value were the same, with the same total, each one would be ${m}.` : `${c.same} ${U(isInt(R.mean) ? R.mean : R.mean).replace(vs(R.mean), m)}.`) + ` That is the mean, which people often call the average.${R.v.includes(0) ? ` A zero still counts, so we divide by ${n}.` : isInt(R.mean) ? "" : " A mean doesn't have to be a whole number."}`, { dur:1200, dyn:z >= 0 ? "pzero" : null, w:meanWork(R) });
    if(n <= 12){
      const up = sideSum(R, 1), dn = sideSum(R, -1), T = ns(sum(up)), add2 = L => L.length > 1 ? `${L.map(ns).join(" + ")} = ${T}` : T;
      if(set.pred) add("pabove", "What was above the line?", "Here are the first towers again, with the mean drawn across them. Compare what is above the line with the gaps below it.", { live:true });
      add("above", "What is above fills the gaps below", `Above the line: ${add2(up)}. Missing below the line: ${add2(dn)}. They match, because what was above is what filled the gaps.`, { dur:1300, dyn:"pabove", w:[SENT(`above ${T}, missing below ${T}`)] });
      add("beam", "The mean is the balance point", `Put the same values on a number line. The distances to the mean add to ${T} on each side, so the line balances there.`, { dur:1700, w:[ANSM(`${up.map(ns).join(" + ")} = ${dn.map(ns).join(" + ")}`)] });
    }
    if(R.cubes) add("live", "Your turn: change the towers", "Drag the top of any tower and watch the mean. Can you make it land on the green line?", { live:true, dur:600 });
  }

  /* ---------------- tab 2: line them up (the median and the range) ---------------- */
  const rangeOpts = R => [[vs(R.range), 1], [`${vs(R.lo)} to ${vs(R.hi)}`, "Those are the two ends. The range is one number: how far apart they are."], [vs(R.hi), "That is the highest value. Take away the lowest."]];
  function stepsLine(add, R, set){
    const h = R.h, un = R.odd ? [h] : [h - 1, h], U = R.c.u ? " " + R.c.u : "", unT = un.map(i => vs(R.v[i])), a = R.s[h - 1], b = R.s[h], tie = R.odd ? 0 : a === b, less = R.s.filter(x => x < R.med).length, more = R.s.filter(x => x > R.med).length;
    add("data", "The data", `${R.title}. ${R.own ? "They are in the order we typed them." : "They are in the order we collected them."} Each bar is one ${R.whoOne}.`, { dur:1000, w:[SENT(`data: ${listT(R.v)}`)] });
    if(set.pred) add("pmid", "Which value is in the middle?", R.odd ? "The value in the middle has a name: the median. Tap the bar you think it is." : "There are two values in the middle this time. Tap one that you think is in the middle.", { live:true });
    add("sort", "Line them up", `Put the values in order, from the smallest to the largest. ${unT.length > 1 ? `${unT[0]} and ${unT[1]} were` : `${unT[0]} was`} in the middle of the list only because of the order we ${R.own ? "typed" : "collected"} them in.`, { dur:2600, w:[SENT(`in order: ${listT(R.s)}`)] });
    add("pair", "Take one from each end", `Take away the smallest and the largest together. Keep going until ${R.odd ? "one is" : "two are"} left.`, { dur:clamp(700 + h * 320, 1200, 3200) });
    add("med", R.odd ? "The one left is the median" : "Two are left: go halfway", (R.odd ? `The median is the middle value: ${vs(R.med)}${U}. ` : tie ? `Both are ${vs(R.med)}, so the median is ${vs(R.med)}${U}. ` : `The median is halfway between ${vs(a)} and ${vs(b)}: ${vs(R.med)}${U}. `) + (less === more ? `${cap1(wordN(less))} values are smaller and ${wordN(more)} are larger.` : "At least half the values are this or less, and at least half are this or more."), { dur:1200, dyn:"pmid", w:R.odd || tie ? [ANSL(`median = ${NUM(vs(R.med))}`)] : [press(`(${vs(a)} + ${vs(b)}) ÷ 2 = ${vs(R.med)}`), ANSL(`median = ${NUM(vs(R.med))}`)] });
    if(set.pred) add("prange", "What is the range?", "The range tells us how spread out the values are, from one end to the other.", { live:true });
    add("range", "From one end to the other", `The tallest bar is ${vs(R.hi)} and the shortest is ${vs(R.lo)}. The range is the difference: ${vs(R.range)}${U}. It measures the spread, so a bigger range means the values vary more.`, { dur:1700, dyn:"prange", w:[`${vs(R.hi)} ${MINUS} ${vs(R.lo)} = ${vs(R.range)}`, ANSL(`range = ${NUM(vs(R.range))}`)] });
    if(!R.own) add("live", "Your turn: line them up", "Drag the bars into order, then tap the median.", { live:true, dur:600 });
  }

  /* ---------------- tab 3: stack them (the mode) ---------------- */
  const valT = (R, x) => R.kind === "cat" ? R.cats[x] : vs(x);
  const modeL = R => andJ(R.modes.map(x => valT(R, x)));
  const WORDS = [["uniform", "No mode", "uniform"], ["unimodal", "One mode", "unimodal"], ["bimodal", "Two modes", "bimodal"], ["multimodal", "More than two", "multimodal"]];
  const NOCAN = [["No. They can't be added up or put in order", 1], ["Yes. Add them up and divide", "There is nothing to add up: these are words, not numbers."], ["Only the median", "The median needs an order from smallest to largest, and these have none."]];
  function stepsStack(add, R, set){
    const k = R.modes.length, cat = R.kind === "cat", tm = times(R.top), L = modeL(R);
    add("data", "The data", cat ? `${R.title}: ${R.n} ${R.c.of}, in the order we collected them.` : `${R.title}. ${R.own ? "They are in the order we typed them." : "They are in the order we collected them."}`, { dur:1000, w:[SENT(cat ? `${R.n} ${R.c.of}` : `data: ${listT(R.v, 14)}`)] });
    if(set.pred) add("pmode", cat ? "Which one turns up the most?" : "Which value turns up the most?", `The one that turns up the most has a name: the mode. Tap ${cat ? "a name" : "a number"} under the line, or choose the button.`, { live:true });
    add("stack", "Stack the same ones", `Each ${cat ? "card" : "value"} goes above its ${cat ? "name" : "place on the number line"}. The same ones make a tower.`, { dur:clamp(1400 + R.n * 90, 1800, 3600) });
    add("mode", k === 0 ? "No stack is the tallest" : k === 1 ? "The tallest stack is the mode" : `${cap1(wordN(k))} stacks are the tallest`, k === 0 ? `Every value turns up ${tm}, so none of them is more common than the others. There is no mode.` : k === 1 ? `${cat ? L : `The value ${L}`} turns up ${tm}, more than any other. The mode is ${L}, not ${R.top}: it is the ${cat ? "name" : "value"}, not how many times it turns up.` : `${L} each turn up ${tm}, more than any other value. A dataset can have more than one mode.`, { dur:1100, dyn:"pmode", w:[k ? ANSL(`mode${k > 1 ? "s" : ""} = ${cat ? htm(L) : NUM(L)}`) : ANSL("no mode")] });
    if(cat){
      if(set.pred) add("pcan", "Could we find the mean or the median?", `Think about what we would have to do with “${R.cats[0]}” and “${R.cats[1]}”.`, { live:true });
      add("can", "Only the mode works here", `We can't add up these names or put them in order, so there is no mean, no median and no range. For categories, the mode is the way to say what is typical.`, { dur:900, dyn:"pcan", w:[SENT("categories: only the mode")] });
    } else {
      if(set.pred) add("pword", "What do we call data like this?", "Count the modes, then choose the word.", { live:true });
      add("word", cap1(MN(k)), k === 0 ? "Data with no mode are called uniform: no value stands out from the others." : k === 1 ? "Data with one mode are called unimodal. “Uni” means one." : k === 2 ? "Data with two modes are called bimodal. “Bi” means two, as in bicycle." : "Data with more than two modes are called multimodal. “Multi” means many.", { dur:800, dyn:"pword", w:[SENT(`${mwOf(k)}: ${MN(k)}`)] });
    }
    add("live", "Your turn: make some data", `Tap above ${cat ? "a name" : "a number"} to add one. Tap the top of a stack to take one off.`, { live:true, dur:600 });
  }

  /* ---------------- tab 4: all four ---------------- */
  const FOUR = ["mode", "range", "med", "mean"], FN = { mode:"Mode", range:"Range", med:"Median", mean:"Mean" };
  const valOf = (R, k) => k === "mode" ? modesT(R.modes) : k === "med" ? vs(R.med) : k === "mean" ? ns(R.mean) : vs(R.range);
  const GKN = { list:"a list", dot:"a dot plot", col:"a column graph", stem:"a stem-and-leaf plot" };
  function stepsAll(add, R, set){
    const I = R.items, k = R.kind, T = { n:"How many values?", mode:"The most common value", range:"From end to end", med:"The middle value", mean:"Share it all out" }, PT = { n:"How many values are there?", mode:"What is the mode?", range:"What is the range?", med:"What is the median?", mean:"What is the mean?" };
    const TP = { n:{ list:"Count before you work anything out.", dot:"One dot is one value.", col:"The height of a column says how many times that value turns up.", stem:`One leaf is one value.` }[k], mode:"Which value turns up the most?", range:"How far is it from the lowest value to the highest?", med:"Count in from the end to find the middle value.", mean:"Add every value, then divide by how many there are." };
    const c = R.c, W = { n:[SENT(`${R.n} values`)], mode:[SENT(`mode: ${modesT(R.modes)}`)], range:[SENT(`range: ${NUM(`${vs(R.hi)} ${MINUS} ${vs(R.lo)} = ${vs(R.range)}`)}`)], med:[SENT(`median: ${NUM(R.odd || R.s[R.h - 1] === R.s[R.h] ? vs(R.med) : `(${vs(R.s[R.h - 1])} + ${vs(R.s[R.h])}) ÷ 2 = ${vs(R.med)}`)}`)],
      mean:[press(`${vs(R.sum)} ÷ ${R.n} ${eqOf(R.mean)} ${ns(R.mean)}`), ANSM(`${XB} ${eqOf(R.mean)} ${ns(R.mean)}`)] };
    ["n"].concat(FOUR).forEach(id => { if(set.pred) add("p" + id, PT[id], TP[id], { live:true }); add(id, T[id], I[id].why, { dur:id === "med" ? 1900 : id === "mean" ? 1700 : 1200, dyn:"p" + id, w:W[id] }); });
    add("digi", "Use a spreadsheet or a calculator", `Type the values once and it finds them all. ${R.modes.length > 1 ? "MODE shows only one of the modes, so check the graph." : R.modes.length ? "If there were two modes, MODE would show only one of them." : "MODE can't find one, because there is no mode."}`, { dur:900 });
    if(set.pred) add("psort", "Centre or spread?", "Which of the four say what is typical, and which say how spread out the values are?", { live:true });
    add("say", "What do they tell us?", `The mean, median and mode are measures of centre: three ways to say what is typical. The range is a measure of spread: the values vary by ${vs(R.range)}.`, { dur:900, dyn:"psort", w:[SENT("centre: mean, median, mode"), SENT("spread: range")] });
    if(!R.own) add("live", "Your turn: find all four", "New data each time. Find the mode, the range, the median and the mean.", { live:true, dur:600 });
  }

  /* ---------------- tab 5: build it ---------------- */
  function stepsMiss(add, R, set){
    const c = R.c, n = R.n, m = ns(R.mean), nm = R.labs[R.hide], T = R.sum, per = /^Game /.test(nm) ? nm.toLowerCase() : nm;
    add("clue", "The clues", `${R.title}. The mean is ${m}, and we know all the towers except ${per}'s.`.replace(/(game \d)'s/, "$1"), { dur:1000, w:[SENT(`mean = ${NUM(m)}, and ${n} ${c.who}`)] });
    if(set.pred) add("ptry", "How tall is the missing tower?", `Drag the missing tower up until the mean is ${m}. The orange line shows the mean so far.`, { live:true });
    add("total", "The mean tells us the total", `If all ${n} towers were level, each would have ${m}: that is ${n} × ${m} = ${T} cubes. Sharing never changes the total, so there must be ${T} cubes in the real towers too.`, { dur:1700, w:[press(`${n} × ${m} = ${T}`)] });
    add("have", "Count the cubes we can see", `The towers we know have ${R.known.join(" + ")} = ${R.have} cubes.`, { dur:1500, w:[`${R.known.join(" + ")} = ${R.have}`] });
    add("miss", "The rest are in the missing tower", `${T} cubes altogether, and we can see ${R.have}. So ${per} has ${R.miss}.`, { dur:1300, dyn:"ptry", w:[ANSM(`${T} ${MINUS} ${R.have} = ${R.miss}`)] });
    add("chk", "Check: share them out", `Now every tower has ${m}, so the mean is ${m}.`, { dur:2000 });
    add("live", "Your turn: change the mean", `What if the mean were different? The other towers stay as they are.`, { live:true, dur:600 });
  }
  const clueT = ([k, x]) => `The ${CLN[k]} is ${vs(x)}`;
  /* one way to build it: each clue fills some of the five places */
  function fitPlan(R){
    const s = R.sol, cl = new Map(R.cl), P = [], have = new Set(), put = L => { L.forEach(i => have.add(i)); return [...have].sort(); };
    const m = cl.get("med"); { const f = put([2]); P.push({ id:"mid", f, nw:[2], t:"Start with the median", tip:`The median is ${m}, so the middle value of the five has to be ${m}.`, w:SENT(`middle value: ${NUM(m)}`) }); }
    if(cl.has("mode")){ const x = cl.get("mode"), at = s.map((y, i) => i).filter(i => s[i] === x), nw = at.filter(i => !have.has(i)); P.push({ id:"mode", f:put(at), nw:at, t:"Then the mode", tip:`The mode is ${x}, so ${x} has to turn up more than any other value. We used it ${times(at.length)}.`, w:SENT(`mode: ${NUM(Array(at.length).fill(x).join(", "))}`) }); }
    if(cl.has("range")){ const r = cl.get("range"), lo0 = have.has(0), hi0 = have.has(4); P.push({ id:"ends", f:put([0, 4]), nw:[0, 4], t:"Then the two ends", tip:`The range is ${r}. ${lo0 && !hi0 ? `The lowest is ${s[0]}, so the highest is ${s[0]} + ${r} = ${s[4]}.` : hi0 && !lo0 ? `The highest is ${s[4]}, so the lowest is ${s[4]} ${MINUS} ${r} = ${s[0]}.` : lo0 && hi0 ? `Check: ${s[4]} ${MINUS} ${s[0]} = ${r}.` : `Choose a lowest value: we chose ${s[0]}. Then the highest is ${s[0]} + ${r} = ${s[4]}.`}`, w:`${s[4]} ${MINUS} ${s[0]} = ${r}` }); }
    const rest = [0, 1, 2, 3, 4].filter(i => !have.has(i)), rs = rest.map(i => s[i]);
    if(cl.has("mean")){ const mn = cl.get("mean"), T = 5 * mn, got = [...have].sort().map(i => s[i]); P.push({ id:"tot", f:put(rest), nw:rest, t:"Use the mean to find the total", tip:`The mean is ${mn}, so the five values add to 5 × ${mn} = ${T}. ${rest.length ? `So far we have ${got.length > 1 ? `${got.join(" + ")} = ${sum(got)}` : got[0]}, so ${rest.length === 1 ? "the last one is" : "the others add to"} ${T} ${MINUS} ${sum(got)} = ${T - sum(got)}.${rest.length > 1 ? ` We chose ${andJ(rs.map(String))}.` : ""}` : `Check: ${s.join(" + ")} = ${T}.`}`, w:`5 × ${mn} = ${T}` }); }
    else if(rest.length) P.push({ id:"fill", f:put(rest), nw:rest, t:"Fill in the rest", tip:`The ${rest.length === 1 ? "last place" : "other places"} can be anything that keeps the order and doesn't break a clue. We chose ${andJ(rs.map(String))}.`, w:SENT(`the rest: ${NUM(rs.join(", "))}`) });
    return P;
  }
  const manyOpts = R => [[R.sols.length > 1 ? "No, there are others" : "Yes, the only one", 1], [R.sols.length > 1 ? "Yes, the only one" : "No, there are others", R.sols.length > 1 ? "Try changing one value, then put the clues right again." : "Try it: any change breaks a clue."]];
  function stepsFit(add, R, set){
    const P = R.plan = fitPlan(R), N = R.sols.length;
    add("clue", "The clues", `The marks of five students on a quiz out of 10 have been lost, but we know this much about them. What could the five marks have been?`, { dur:900, w:R.cl.map(c => SENT(clueT(c).replace(/(\d+(\.\d+)?)$/, (m) => NUM(m)))) });
    if(set.pred) add("ptry", "Build it yourselves", "Drag the five dots onto the line. A clue turns green when your data fit it.", { live:true });
    P.forEach(p => add(p.id, p.t, p.tip, { dur:1200, w:[p.w] }));
    add("chk", "Check every clue", `${R.sol.join(", ")} fits ${R.cl.length === 2 ? "both" : "all " + wordN(R.cl.length)} clues.`, { dur:1000, dyn:"ptry", w:[ANSL(NUM(R.sol.join(", ")))] });
    if(set.pred) add("pmany", "Is this the only answer?", "Could five different marks fit the same clues?", { live:true });
    add("many", N > 1 ? "There is more than one answer" : "This is the only answer", N > 1 ? `With whole marks from 0 to 10, ${vs(N)} different lists fit these clues. Here is another one: ${R.other.join(", ")}. The four measures tell us a lot about a dataset, but not everything.` : "With whole marks from 0 to 10, no other list fits these clues.", { dur:1500, dyn:"pmany", w:[SENT(N > 1 ? `${vs(N)} lists fit` : "only one list fits")] });
    add("live", "Your turn: find another one", "Drag the dots to make a different list that fits every clue.", { live:true, dur:600 });
  }

  /* what the class chose, added to the step that answers it */
  function tipOf(s){
    const R = S.R, V = S.votes, k = s.dyn, v = k ? V[k] : null; if(!k || !S.set.pred || v == null) return s.tip;
    const add = t => s.tip + " " + t, just = "Just as we said.";
    const opt = o => add(o[1] === 1 ? just : `We said ${/^[A-Z][a-z]/.test(o[0]) ? `“${lc1(o[0])}”` : o[0]}. ${o[1]}`);
    if(R.items && R.items[k.slice(1)]) return opt(R.items[k.slice(1)].opts[+v]);
    if(k === "pshare"){ const d = r10(v - R.mean); return add(Math.abs(d) < .26 ? "That is where we drew the line." : `We said ${ns(v)}: ${Math.abs(d) < 1.01 ? "very close" : d > 0 ? "too high" : "too low"}.`); }
    if(k === "pzero") return add(+v === 0 ? just : `We said to leave the zero out. That would share the cubes between only ${R.n - 1}.`);
    if(k === "pabove") return add(+v === 0 ? just : "We thought they would be different.");
    if(k === "pmid") return add(R.mids.map(p => R.order[p]).includes(+v) || R.v[+v] === R.med ? just : `We chose ${vs(R.v[+v])}, which is ${ord(R.rank[+v] + 1)} in line.`);
    if(k === "prange") return opt(rangeOpts(R)[+v]);
    if(k === "pmode") return add(v === "none" ? (R.modes.length ? "We said that none of them did." : just) : R.modes.includes(+v) ? (R.modes.length > 1 ? "We found one of them." : just) : `We said ${valT(R, +v)}.`);
    if(k === "pword") return add(v === MN(R.modes.length) ? just : `We said ${v}.`);
    if(k === "pcan") return add(NOCAN[+v][1] === 1 ? just : NOCAN[+v][1]);
    if(k === "psort"){ const L = FOUR.filter(x => v[x] && v[x] !== (x === "range" ? "s" : "c")); return FOUR.some(x => !v[x]) ? s.tip : add(L.length ? `We had ${andJ(L.map(x => FN[x].toLowerCase()))} the other way round.` : just); }
    if(k === "ptry" && R.kind === "miss") return add(+v === R.miss ? just : `We made it ${v}.`);
    if(k === "ptry") return v.some(x => x == null) ? s.tip : add(fits(v, R.cl) ? `Ours fits too: ${sortN(v).join(", ")}.` : `Ours was ${sortN(v).join(", ")}.`);
    if(k === "pmany") return add(manyOpts(R)[+v][1] === 1 ? just : "We didn't expect that.");
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours, as in the Stage 5 data tools: mean orange, median green, mode teal, range purple; what the class chose pink.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", grid2:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.14)", unk:"#db2777", unkF:"rgba(219,39,119,.08)", red:"#dc2626", redF:"rgba(220,38,38,.08)",
    k:"#0d9488", kD:"#0f766e", kF:"rgba(13,148,136,.14)", oF:"rgba(100,116,139,.13)", ray:"#94a3b8",
    p:["#2563eb", "#ea580c", "#7c3aed", "#a16207"], pD:["#1d4ed8", "#c2410c", "#6d28d9", "#854d0e"], pF:["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(161,98,7,.16)"] };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 13, 25) * fz;
    G.wide = false; G.u = clamp(Math.min(W / 41, H / 21), 11.5, 25);
    G.cw = clamp(W * .3, 186, 380);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal (k), [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { b:COL.pD[0], o:COL.pD[1], p:COL.pD[2], e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.kD, r:COL.red };
  const CODE = /^\[[bopegmktr]\]/;
  function tsp(src, it){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${it ? esc(txt).replace(/[xyz]/g, m => `</tspan><tspan font-style="italic"${a}>${m}</tspan><tspan${a}>`) : esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktr/]\]/g, "");
  const visLen = s => plain(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).length;
  /* text widths, measured with the page's own fonts (cached; cleared when the fonts arrive) */
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls;
    let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), lbl = /lbl/.test(cls);
      let main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      if(lbl) main = main.toUpperCase();
      main = main.replace(/√/g, "  ");
      MC.font = `${ui ? (lbl ? 900 : 850) : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100 + (lbl ? main.length * .06 : 0);
      if(!(w1 > 0)) w1 = visLen(s) * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- fitting model points (y up) into a box on the board ---------------- */
  function fitTo(pts, box){
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0);
    const s = Math.min(box.w / bw, box.h / bh);
    const ox = box.x + (box.w - bw * s) / 2 - x0 * s, oy = box.y + (box.h - bh * s) / 2 + y1 * s;
    return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 3.4 : o.l), Rr = u * (o.r == null ? 3.2 : o.r) + (o.right || 0), T = u * (o.t == null ? 2.4 : o.t) + (o.top || 0), B = u * (o.b == null ? 3 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; };
  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .24 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, f:o.f || null };
  }
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true }, o || {});
  const ptxS = (key, p, h, o) => txS(key, p[0], p[1] + (o && o.fs ? o.fs : G.u) * .34, h, o);
  const hdlS = (k, p, c) => ({ t:"hdl", k, x:p[0], y:p[1], r:G.u * .6, c:c || COL.c, z:4 });
  const dotS = (k, p, c, r) => ({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:2 });
  /* two little arrowheads on a line, marking it parallel to another */
  function chevS(sp, key, P, dir, c, n){
    const u = G.u * .42, d = norm(dir), nn = [-d[1], d[0]];
    for(let i = 0; i < (n || 1); i++){
      const T = add2(P, mul2(d, (i - ((n || 1) - 1) / 2) * u * 1.1));
      sp.push(lnS(key + i + "a", add2(T, add2(mul2(d, -u), mul2(nn, u * .8))), T, c, { sw:2.2, z:2 }));
      sp.push(lnS(key + i + "b", add2(T, add2(mul2(d, -u), mul2(nn, -u * .8))), T, c, { sw:2.2, z:2 }));
    }
  }
  /* a round badge with a number in it */
  function badgeS(key, q, t, col, o){
    const f = v => v.toFixed(1), rr = G.u * ((o && o.size) || .78);
    return { t:"raw", k:key, svg:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${col}" stroke="#fff" stroke-width="2"/><text x="${f(q[0])}" y="${f(q[1] + rr * .42)}" font-size="${f(rr * 1.2)}" text-anchor="middle" class="ui" fill="#fff" font-weight="900">${t}</text>`, z:4, o:o && o.o != null ? o.o : 1 };
  }
  /* ---------------- helpers for this board ---------------- */
  /* six category colours: the colour, a dark one for words, a pale one for tiles */
  const KC = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#a16207", "#db2777"], KD = ["#1d4ed8", "#c2410c", "#6d28d9", "#0f766e", "#854d0e", "#be185d"], KF = ["#dbeafe", "#ffedd5", "#ede9fe", "#ccfbf1", "#fef3c7", "#fce7f3"];
  /* eight, for a sector graph of scores: the "not this one" choice in the infographic */
  const KC8 = KC.concat(["#475569", "#65a30d"]);
  const HB = "#2563eb", HBF = "#93c5fd", HBD = "#1e40af";
  const rcS = (k, x, y, w, h, o) => Object.assign({ t:"rc", k, x, y, w, h, rx:3, fill:"none", c:"none", sw:1.5, o:1, z:1 }, o || {});
  const syS = (k, x, y, w, h, kind, c, fr, o) => Object.assign({ t:"sy", k, x, y, w, h, kind, c, fr:fr == null ? 1 : fr, o:1, z:1 }, o || {});
  const rawS = (k, svg, z, o) => ({ t:"raw", k, svg, z:z == null ? 1 : z, o:o == null ? 1 : o });
  /* a symbol, drawn on a 100 by 100 square */
  const SYM = {
    person:c => `<circle cx="50" cy="21" r="17" fill="${c}"/><path d="M18 98V66Q18 42 50 42Q82 42 82 66V98Z" fill="${c}"/>`,
    tree:c => `<rect x="43" y="66" width="14" height="32" rx="3" fill="#92400e"/><circle cx="50" cy="27" r="24" fill="${c}"/><circle cx="30" cy="48" r="21" fill="${c}"/><circle cx="70" cy="48" r="21" fill="${c}"/><circle cx="50" cy="52" r="21" fill="${c}"/>`,
    cup:c => `<path d="M57 20L64 2" stroke="${c}" stroke-width="6" stroke-linecap="round"/><rect x="18" y="18" width="64" height="11" rx="4" fill="${c}"/><path d="M24 33H76L69 92Q68 98 62 98H38Q32 98 31 92Z" fill="${c}"/><path d="M29 52H71L69 70H31Z" fill="#fff" opacity=".55"/>`,
    book:c => `<rect x="14" y="8" width="72" height="86" rx="7" fill="${c}"/><rect x="25" y="8" width="5" height="86" fill="#fff" opacity=".7"/><rect x="40" y="26" width="34" height="7" rx="3" fill="#fff" opacity=".85"/><rect x="40" y="40" width="24" height="6" rx="3" fill="#fff" opacity=".85"/>`,
    can:c => `<rect x="22" y="12" width="56" height="82" rx="9" fill="${c}"/><rect x="22" y="34" width="56" height="30" fill="#fff" opacity=".55"/><rect x="30" y="5" width="40" height="9" rx="4" fill="${c}"/>`
  };
  const SYC = { person:"#2563eb", tree:"#15803d", cup:"#0d9488", book:"#7c3aed", can:"#ea580c" };
  const symSVG = (kind, c, fr) => { fr = fr == null ? 1 : fr; return `<svg viewBox="0 0 ${(100 * fr).toFixed(1)} 100" preserveAspectRatio="none">${(SYM[kind] || SYM.person)(c)}</svg>`; };

  const fitW = (list, w, fs, cls, lo) => { const m = Math.max(...list.map(s => txW(s, 1, cls || "ui")), .01); return clamp(Math.min(fs, w / m), lo || 9.5, fs); };
  const htmT = s => String(s).replace(/[\[\]{}^]/g, "");
  const txWmax = (L, fs) => Math.max(...L.map(s => txW(htmT(s), fs, "ui")));
  function stripPt(s, f, off){
    const d = f * s.L, K = s.th / s.L, ph = K * d; let x, y;
    if(Math.abs(s.th) < 1e-4){ x = s.x + d; y = s.y; } else { x = s.x + Math.sin(ph) / K; y = s.y + (1 - Math.cos(ph)) / K; }
    return [x + Math.sin(ph) * off, y - Math.cos(ph) * off];
  }
  const cum = f => { const o = [0]; f.forEach(v => o.push(o[o.length - 1] + v)); return o; };
  function wrapT(s, fs, w, cls){ const out = []; let cur = ""; String(s).split(" ").forEach(x => { const t = cur ? cur + " " + x : x; if(cur && txW(t, fs, cls) > w){ out.push(cur); cur = x; } else cur = t; }); if(cur) out.push(cur); return out; }
  const OKC = "#16a34a", NOC = "#dc2626", PK = COL.unk;
  /* the colour of each measure, the same in all the data tools */
  const MEANC = "#ea580c", MEDC = "#15803d", MODEC = "#0d9488", RNGC = "#7c3aed";
  /* ---------------- small helpers ---------------- */
  const prK = k => k === S.step ? S.pr : 1;
  /* a line that is drawn from p to q during part of the step */
  function growS(sp, key, p, q, c, a, b, o, pr){ const t = ease(seg(pr, a, b)); if(t <= 0) return; sp.push(lnS(key, p, lerp2(p, q, t), c, Object.assign({ own:true }, o))); }
  /* a value in a white pill */
  function pillS(sp, key, x, y, t, o){ o = o || {}; const fs = o.fs || G.u, w = txW(t, fs, "ui") + fs * .9, h = fs * 1.55, a = o.a || "middle", x0 = a === "end" ? x - w : a === "start" ? x : x - w / 2, z = o.z == null ? 16 : o.z, ex = { own:o.own, o:o.o == null ? 1 : o.o, dl:o.dl, ds:o.ds }; const PX = G.px || [2, G.W - 2], X0 = clamp(x0, PX[0], Math.max(PX[0], PX[1] - w)), Y0 = clamp(y - h / 2, 2, G.H - h - 2); sp.push(rcS(key, X0, Y0, w, h, Object.assign({ rx:h / 2, fill:o.f || "#fff", c:o.c || PK, sw:2, z }, ex))); sp.push(txS(key + "t", X0 + w / 2, Y0 + h / 2 + fs * .35, t, Object.assign({ fs, cls:"ui", c:o.tc || o.c || PK, halo:false, z:z + 1, pri:9 }, ex))); return { x:X0, y:Y0, w, h }; }
  /* the size of the words in a pill that has only so much room */
  const pillFs = (t, room, fs) => clamp(room / (txW(t, 1, "ui") + .95), 7.5, fs);
  function ringS(sp, key, x, y, w, h, o){ sp.push(rcS(key, x, y, w, h, Object.assign({ rx:Math.min(12, h / 2), fill:"rgba(219,39,119,.07)", c:PK, sw:2.4, z:14 }, o || {}))); }
  const mtx = (k, x, y, t, o) => txS(k, x, y, t, Object.assign({ halo:false, pri:7 }, o || {}));
  const uit = (k, x, y, t, o) => txS(k, x, y, t, Object.assign({ cls:"ui", halo:false, pri:7 }, o || {}));
  const dbl = (sp, key, x1, y1, x2, y2, c, o) => { sp.push(Object.assign({ t:"arw", k:key + "a", x1:(x1 + x2) / 2, y1:(y1 + y2) / 2, x2, y2, c, o:1, z:15 }, o || {})); sp.push(Object.assign({ t:"arw", k:key + "b", x1:(x1 + x2) / 2, y1:(y1 + y2) / 2, x2:x1, y2:y1, c, o:1, z:15 }, o || {})); };

  /* where the picture goes: on the left of the card, or above it on a narrow screen */
  function plotA(){ const A = plotA0(); G.px = [A.x, A.x + A.w]; return A; }
  function plotA0(){
    const W = G.W, H = G.H, u = G.u; if(G.wide){ const x = W - G.cw - u * .4; return { x:u * .4, y:u * .3, w:x - u * .9, h:H - u * .6 }; }
    const r = resFor(S.step), dh = 0;   /* the picture keeps still while something is being dragged */ return { x:u * .3, y:u * .3, w:W - u * .6, h:H - dh - u * .5 };
  }
  function titleS(sp, A, t, src){ const u = G.u, fs = fitW([t], A.w - u, u * 1.2, "ui", 8); sp.push(uit("gT", A.x + A.w / 2, A.y + u * 1.25, t, { fs, c:COL.ink, pri:9 })); if(src && G.wide){ const s = `Source: ${src}${/own data/.test(src) ? "" : " (made-up data)"}`; sp.push(uit("gS", A.x + A.w - u * .2, A.y + A.h - u * .1, s, { fs:fitW([s], A.w * .6, u * .7, "ui", 7), a:"end", c:COL.muted, pri:2, drop:true })); } }

  /* =====================================================================
     TOWERS: cubes (or bars, for the class's own larger numbers)
     ===================================================================== */
  function towGeo(A, n, topV, cubes, labs){
    const u = G.u, y0 = A.y + A.h - u * 2.9, y1 = A.y + u * 3.5, H = y0 - y1;
    if(cubes){ const s = Math.min(H / (topV + .3), (A.w - u * 8.5) / (n * 1.3)), slot = Math.min(s * 2, (A.w - u * 8.5) / n), cx = A.x + A.w / 2 - u * .9; return { A, y0, s, w:s, slot, n, X:i => cx + (i - (n - 1) / 2) * slot, Y:v => y0 - v * s, x1:cx - n / 2 * slot - u * .3, x2:cx + n / 2 * slot + u * .3, top:topV, cubes }; }
    const slot = (A.w - u * 2.5) / n, w = Math.min(slot * .7, u * 3.8), cx = A.x + A.w / 2, s = (H - u * .8) / topV; return { A, y0, s, w, slot, n, X:i => cx + (i - (n - 1) / 2) * slot, Y:v => y0 - v * s, x1:cx - n / 2 * slot, x2:cx + n / 2 * slot, top:topV, cubes };
  }
  const cubeS = (k, g, x, r, h, i, o) => rcS(k, x - g.w / 2 + .7, g.y0 - (r + h) * g.s + .7, g.w - 1.4, h * g.s - 1.4, Object.assign({ rx:Math.min(4, g.s * .12), fill:KC[i % 6], c:"#fff", sw:1, z:3 }, o || {}));
  function baseS(sp, g, R, o){
    o = o || {}; const u = G.u; sp.push(lnS("base", [g.x1, g.y0], [g.x2, g.y0], COL.ink, { sw:2.6, z:5 }));
    if(R.labs){ const fs = fitW(R.labs, g.slot * .95, u * 1.05, "ui", 6.5); R.labs.forEach((t, i) => sp.push(uit("nm" + i, g.X(i), g.y0 + u * 1.3, t, { fs, c:o.hide === i ? PK : KD[i % 6], pri:8 }))); }
  }
  /* how many are in each tower, above it (dl: numbers may arrive late) */
  function heads(sp, g, v, o){ o = o || {}; const u = G.u, dense = g.slot < u * 1.5; v.forEach((x, i) => { if(x == null || (o.skip && o.skip.includes(i))) return; const fs = dense ? Math.max(7, g.slot * .62) : Math.min(u * 1.25, g.slot * .6); sp.push(mtx("hd" + i, g.X(i), (o.at ? o.at(x, i) : g.Y(x)) - u * .42, vs(x), { fs:Math.min(fs, (g.slot * .96) / Math.max(.01, txW(vs(x), 1, "mt"))), c:o.c || COL.ink, z:13, halo:true, pri:8 })); }); }
  function levLine(sp, key, g, v, c, t, o){ o = o || {}; const u = G.u, y = g.Y(v), L = o.dash ? { dash:"9 6" } : {}; sp.push(lnS(key, [g.x1 - u * .2, y], [g.x2 + u * .2, y], c, Object.assign({ sw:o.sw || 3.2, z:12, dl:o.dl, ds:o.ds, o:o.o == null ? 1 : o.o }, L))); if(t) pillS(sp, key + "p", o.left ? g.x1 - u * .2 : g.x2 + u * .2, Math.max(y, g.A.y + u * 2.7), t, { a:o.left ? "end" : "start", c, tc:c, fs:u * 1.05, dl:o.dl, ds:o.ds, o:o.o }); }

  /* ---------------- tab 1 ---------------- */
  function ownCubes(sp, g, R, o){ o = o || {}; R.v.forEach((x, i) => { if(o.skip === i) return; for(let j = 0; j < x; j++) sp.push(cubeS(`c${i}_${j}`, g, g.X(i), j, 1, i, o.f ? o.f(i, j) : null)); }); }
  function bars(sp, g, vals, o){ vals.forEach((x, i) => sp.push(rcS("b" + i, g.X(i) - g.w / 2, g.Y(x), g.w, g.y0 - g.Y(x), Object.assign({ rx:2, fill:KC[i % 6], z:3 }, o ? o(i) : null)))); }
  /* every cube at its level place; what is left over floats above */
  function levCubes(sp, g, R, id){
    const L = R.lev, u = G.u, cut = id !== "share" && L.rem > 0, n = R.n, lx = k => g.A.x + g.A.w / 2 + (k - (L.rem - 1) / 2) * g.s * 1.35, ly = L.b + 1.35;
    R.v.forEach((x, i) => { for(let j = 0; j < x; j++){ const to = L.to[i + "_" + j], key = `c${i}_${j}`, late = { dl:.04 + .5 * ((i * 7 + j * 3) % 10) / 10, ds:.42 };
      if(to[0] === "left"){ const k = to[1]; if(!cut) sp.push(cubeS(key, g, lx(k), ly, 1, i, Object.assign({ z:8 }, late))); if(L.rem) for(let t = 0; t < n; t++) sp.push(rcS(`f${k}_${t}`, (cut ? g.X(t) : lx(k)) - g.w / 2 + .7, cut ? g.y0 - (L.b + (k + 1) / n) * g.s + .4 : g.y0 - (ly + (t + 1) / n) * g.s, g.w - 1.4, g.s / n - .8, Object.assign({ rx:1, fill:KC[i % 6], c:"#fff", sw:.6, z:9, o:cut ? 1 : 0 }, cut && id === "cut" ? { dl:.12 + t * .07, ds:.45 } : {}))); }
      else sp.push(cubeS(key, g, g.X(to[0]), to[1], 1, i, late)); } });
  }
  function sc1(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes, m = ns(R.mean), n = R.n;
    titleS(sp, A, R.title, R.src);
    if(id === "beam") return beamS(sp, A, R, k);
    if(id === "live"){ const L = live1(); const g = towGeo(A, L.v.length, 10, true); g.live = true; G.tg = g; L.v.forEach((x, i) => { for(let j = 0; j < x; j++) sp.push(cubeS(`c${i}_${j}`, g, g.X(i), j, 1, i)); sp.push(hdlS("h" + i, [g.X(i), g.Y(x)], KD[i % 6])); sp.push(mtx("hd" + i, g.X(i), g.y0 + u * 1.35, vs(x), { fs:u * 1.25, pri:8, c:KD[i % 6] })); }); sp.forEach(s => { if(s.t === "hdl"){ s.z = 14; s.r = Math.min(u * .55, g.s * .42); } });
      sp.push(lnS("base", [g.x1, g.y0], [g.x2, g.y0], COL.ink, { sw:2.6, z:5 })); const mn = meanOf(L.v), hit = Math.abs(mn - L.goal) < 1e-9; levLine(sp, "gl", g, L.goal, OKC, `${L.goal}`, { left:true, dash:true, sw:2.6 }); levLine(sp, "ml", g, mn, MEANC, `mean ${eqOf(mn) === "≈" ? "≈ " : ""}${ns(mn)}`); return sp; }
    const g = towGeo(A, n, R.topV, R.cubes); G.tg = g;
    baseS(sp, g, R); const lv = isInt(R.mean) || !R.cubes ? R.mean : R.mean;
    if(id === "share" || id === "cut" || id === "mean"){
      if(R.cubes) levCubes(sp, g, R, id); else { bars(sp, g, R.v.map(() => R.mean)); if(n <= 30) R.v.forEach((x, i) => sp.push(rcS("gh" + i, g.X(i) - g.w / 2, g.Y(x), g.w, g.y0 - g.Y(x), { rx:2, fill:"none", c:"#94a3b8", sw:1.4, dash:"4 4", z:2 }))); }
      if(R.cubes && id === "share" && R.lev.rem) pillS(sp, "lo", A.x + A.w / 2, g.y0 - (R.lev.b + 1.35 + 1) * g.s - u * 1.1, `${R.lev.rem} left over`, { c:COL.line, tc:COL.ink, fs:u, dl:.7, ds:.3 });
      const vote = S.set.pred && V.pshare != null ? +V.pshare : null, near = vote != null && Math.abs(g.Y(vote) - g.Y(R.mean)) < u * 1.8;
      if(vote != null && !(id === "share" && R.cubes && R.lev.rem)) levLine(sp, "vl", g, vote, PK, `ours ${ns(vote)}`, { left:true, dash:true, sw:2.4 });
      if(id === "mean") levLine(sp, "ml", g, R.mean, MEANC, `mean ${eqOf(R.mean) === "≈" ? "≈ " : ""}${m}`, { dl:.1, ds:.4 });
      if(id === "mean" && R.cubes && G.wide) R.v.forEach((x, i) => sp.push(mtx("hd" + i, g.X(i), g.Y(R.mean) - u * .5, m, { fs:Math.min(u * 1.2, g.slot * .5), c:MEANC, z:13, pri:8, dl:.4, ds:.4 })));
      return sp;
    }
    if(R.cubes) ownCubes(sp, g, R, id === "above" || id === "pabove" ? { f:(i, j) => ({ o:j + 1 <= R.mean + 1e-9 || id === "pabove" ? 1 : 1 }) } : null); else bars(sp, g, R.v);
    if(id === "pzero"){ const z = zeroI(R); ringS(sp, "zr", g.X(z) - g.slot * .5, g.y0 - g.s * 1.1, g.slot, g.s * 1.1 + u * 1.8); }
    if(id === "above" || id === "pabove"){
      levLine(sp, "ml", g, R.mean, MEANC, `mean ${eqOf(R.mean) === "≈" ? "≈ " : ""}${m}`);
      R.v.forEach((x, i) => { const d = r10(x - R.mean); if(Math.abs(d) < 1e-9) return; const up = d > 0, y1 = g.Y(Math.max(x, R.mean)), y2 = g.Y(Math.min(x, R.mean)); if(up) sp.push(rcS("ab" + i, g.X(i) - g.w / 2 - 2, y1 - 2, g.w + 4, y2 - y1 + 2, { rx:4, fill:"none", c:MEANC, sw:3, z:9 })); else sp.push(rcS("be" + i, g.X(i) - g.w / 2 + 1, y1 + 1, g.w - 2, y2 - y1 - 2, { rx:4, fill:"rgba(234,88,12,.07)", c:MEANC, sw:2, dash:"5 4", z:9 }));
        if(id === "above"){ const t = (up ? "+" : MINUS) + ns(Math.abs(d)), fs = pillFs(t, g.slot * .97, u * 1.15), fi = Math.min(fs, g.w * .92 / txW(t, 1, "ui")); if(n <= 12) up ? pillS(sp, "dt" + i, g.X(i), y1 - fs * 1.1, t, { c:MEANC, fs, dl:.3 + i * .05, ds:.3 }) : (y2 - y1 > fs * 1.15 ? sp.push(uit("dt" + i, g.X(i), (y1 + y2) / 2 + fi * .35, t, { fs:fi, c:MEANC, z:12, dl:.3 + i * .05, ds:.3 }))   : pillS(sp, "dt" + i, g.X(i), y1 - fs * (i === n - 1 ? 1.95 : 1.2), t, { c:MEANC, fs, dl:.3 + i * .05, ds:.3 })); } });
      /* the dots of the next step wait behind the top of each tower */
      if(id === "above") R.v.forEach((x, i) => sp.push({ t:"dot", k:"d" + i, x:g.X(i), y:x ? g.Y(x) + Math.min(g.s * .5, u * .8) : g.y0, r:Math.min(u * .5, g.w * .4), c:KC[i % 6], o:x ? 1 : 0, z:2 }));
      return sp;
    }
    heads(sp, g, R.v); if(z0(R) >= 0 && R.cubes) sp.forEach(s => { if(s.k === "hd" + z0(R)) s.c = PK; });
    if(id === "pshare"){ const v = V.pshare != null ? +V.pshare : R.cubes ? 1 : niceUnit(R); levLine(sp, "vl", g, v, PK, ns(v)); sp.push(Object.assign(hdlS("vh", [g.x1 - u * .2, g.Y(v)], PK), { z:15 })); }
    return sp;
  }
  const z0 = R => R.v.indexOf(0);
  const niceUnit = R => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, R.hi)))) / 10; return R.cubes ? .5 : Math.max(p < 1 ? .5 : p, .5); };
  function live1(){ if(!S.live || S.live.tab !== 1){ const v = S.R.v.slice(); S.live = { tab:1, v, goal:newGoal(v, null) }; } return S.live; }
  const newGoal = (v, old) => { const m = meanOf(v), L = [2, 3, 4, 5, 6, 7].filter(x => x !== m && x !== old && Math.abs(x - m) >= .5); return pick(L); };

  /* the same values on a number line that balances at the mean */
  function axisS(sp, B, xs, o){
    o = o || {}; const u = G.u, m = xs.length, slot = B.w / m, X = v => B.x + slot * (v - xs[0] + .5), fs = Math.min(u * 1.12, slot * .62);
    sp.push(lnS("gy0", [B.x, B.y0], [B.x + B.w, B.y0], COL.ink, { sw:2.6, z:5 }));
    const ev = Math.max(1, Math.ceil(txWmax(xs.map(vs), fs) * 1.15 / slot)); if(!o.words) xs.forEach((v, i) => { if(i % ev) return; sp.push(lnS("tk" + v, [X(v), B.y0], [X(v), B.y0 + u * .3], COL.ink, { sw:1.6, z:5 })); sp.push(mtx("ax" + v, X(v), B.y0 + u * 1.45, vs(v), { fs, pri:8 })); });
    return { X, slot, xs, y0:B.y0, B };
  }
  function beamS(sp, A, R, k){
    const u = G.u, n = R.n, xs = R.own && R.range > 14 ? null : R.own ? Array.from({ length:Math.ceil(R.hi) - Math.floor(R.lo) + 1 }, (_, i) => Math.floor(R.lo) + i) : Array.from({ length:R.hi - Math.min(R.lo, R.lo) + 1 }, (_, i) => R.lo + i);
    const B = { x:A.x + u * 1.4, w:A.w - u * 2.8, y0:A.y + A.h - u * 4.6 }; let X, slot;
    if(xs){ const a = axisS(sp, B, xs); X = a.X; slot = a.slot; } else { sp.push(lnS("gy0", [B.x, B.y0], [B.x + B.w, B.y0], COL.ink, { sw:2.6, z:5 })); const sc = tickList(R.lo, R.hi), a = sc[0], b = sc[sc.length - 1]; X = v => B.x + u + (v - a) / (b - a) * (B.w - u * 2); slot = u * 2.4; sc.forEach(v => { sp.push(lnS("tk" + v, [X(v), B.y0], [X(v), B.y0 + u * .3], COL.ink, { sw:1.6, z:5 })); sp.push(mtx("ax" + v, X(v), B.y0 + u * 1.45, vs(v), { fs:u, pri:8 })); }); }
    const y0 = B.y0, mx = X(R.mean), rr = Math.min(u * .75, slot * .36), seen = {}; const tb = u * 2.1;
    /* the triangle it rests on */
    sp.push(pgS("tri", [[mx, y0 + 2], [mx + u * 1.15, y0 + tb], [mx - u * 1.15, y0 + tb]], { fill:MEANC, c:MEANC, sw:1, z:4 })); pillS(sp, "ml" + "p", mx, y0 + tb + u * 1.05, `mean ${eqOf(R.mean) === "≈" ? "≈ " : ""}${ns(R.mean)}`, { c:MEANC, fs:u * 1.05 });
    sp.forEach(s => { if(/^ax/.test(s.k) && Math.abs(s.x - mx) < u * 1.5) s.o = 0; });
    let mxs = 0; R.order.forEach(i => { const x = R.v[i], j = seen[x] = (seen[x] || 0) + 1; mxs = Math.max(mxs, j); sp.push({ t:"dot", k:"d" + i, x:X(x), y:y0 - rr * (2.1 * j - 1) - 2, r:rr, c:KC[i % 6], o:1, z:11 }); });
    /* how far each one is from the mean, a row each, on its own side */
    const base = y0 - rr * 2.1 * mxs - u * .9, Ls = R.v.map((x, i) => i).filter(i => R.v[i] < R.mean - 1e-9).sort((a, b) => R.v[b] - R.v[a]), Rs = R.v.map((x, i) => i).filter(i => R.v[i] > R.mean + 1e-9).sort((a, b) => R.v[a] - R.v[b]), rows = Math.max(Ls.length, Rs.length), rh = Math.min(u * 1.9, (base - A.y - u * 4.9) / Math.max(1, rows));
    const topY = base - rh * (rows - .5) - u * 1.95; sp.push(lnS("pv", [mx, y0], [mx, topY + u * .6], MEANC, { sw:2, dash:"5 5", z:3 }));
    [[Ls, -1], [Rs, 1]].forEach(([L, sg], q) => { L.forEach((i, j) => { const y = base - rh * (j + .5), x = X(R.v[i]), d = Math.abs(R.v[i] - R.mean); sp.push({ t:"arw", k:"dv" + i, x1:mx, y1:y, x2:x, y2:y, c:KD[i % 6], o:1, z:9, dl:.35 + j * .08, ds:.3 }); const fd = Math.min(u * 1.02, rh * .62), wd = txW(ns(d), fd, "ui") / 2 + u * .3; sp.push(uit("dx" + i, sg < 0 ? Math.min((mx + x) / 2, mx - wd) : Math.max((mx + x) / 2, mx + wd), y - u * .3, ns(d), { fs:fd, c:KD[i % 6], z:10, halo:true, dl:.42 + j * .08, ds:.3 })); sp.push(lnS("dg" + i, [x, y], [x, y0 - 2], "#cbd5e1", { sw:1.2, dash:"3 4", z:1, dl:.5, ds:.3 })); });
      const T = ns(sum(L.map(i => Math.abs(R.v[i] - R.mean)))), px = clamp(mx + sg * u * 5.2, A.x + u * 3.6, A.x + A.w - u * 3.6); pillS(sp, "sd" + q, px, topY - u * .2, `${T} on this side`, { c:MEANC, fs:u * .98, dl:.7, ds:.3 }); });
    return sp;
  }
  const tickList = (lo, hi) => { const w = Math.max(1e-6, hi - lo), p = Math.pow(10, Math.floor(Math.log10(w / 5))), st = [1, 2, 5, 10].map(m => m * p).find(s => w / s <= 9), a = Math.floor(lo / st + 1e-9) * st, out = []; for(let v = a; v < hi + st - 1e-9; v += st) out.push(r10(v)); if(out[out.length - 1] < hi - 1e-9) out.push(r10(out[out.length - 1] + st)); return out; };

  /* ---------------- tab 2: a bar for each value ---------------- */
  function barGeo(A, R, n){ const u = G.u, y0 = A.y + A.h - u * 4.4, y1 = A.y + u * 4.4, slot = Math.min((A.w - u * 1.6) / n, u * 6), w = Math.min(slot * .72, u * 3.6), cx = A.x + A.w / 2, s = (y0 - y1) / (R.hi || 1); return { A, y0, slot, w, X:p => cx + (p - (n - 1) / 2) * slot, Y:v => y0 - Math.max(v * s, 2), x1:cx - n / 2 * slot, x2:cx + n / 2 * slot, n }; }
  function barNum(sp, g, key, p, v, o){ const u = G.u, t = vs(v), fs0 = Math.min(u * 1.35, g.slot * .92 / txW(t, 1, "mt")), x = g.X(p), y = g.y0 + u * 1.45; if(fs0 >= 9.5) sp.push(mtx(key, x, y, t, Object.assign({ fs:fs0, pri:8 }, o))); else { const fs = Math.min(u * 1.1, g.slot * .95); sp.push(mtx(key, x + fs * .34, g.y0 + u * .4, t, Object.assign({ fs, a:"end", rot:-90, rx:x + fs * .34, ry:g.y0 + u * .4, pri:8 }, o))); } }
  function sc2(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes, n = R.n; titleS(sp, A, id === "live" ? live2().title : R.title, id === "live" ? live2().src : R.src);
    if(id === "live") return sc2L(sp, A);
    const g = barGeo(A, R, n), sorted = !["data", "pmid"].includes(id), at = i => sorted ? R.rank[i] : i, mid = new Set(R.mids); G.tg = g;
    sp.push(lnS("base", [g.x1, g.y0], [g.x2, g.y0], COL.ink, { sw:2.6, z:5 }));
    const paired = id === "pair" || id === "med";
    R.v.forEach((x, i) => { const p = at(i), c = R.rank[i], q = Math.min(c, n - 1 - c), out = paired && !mid.has(c), late = id === "pair" ? { dl:.05 + .75 * q / Math.max(1, R.h), ds:.25 } : id === "sort" ? { dl:.02 + .6 * c / n, ds:.36 } : {}, isM = mid.has(c) && (id === "med"), ends = id === "range" && (c === 0 || c === n - 1);
      sp.push(rcS("b" + i, g.X(p) - g.w / 2, g.Y(x), g.w, g.y0 - g.Y(x), Object.assign({ rx:3, fill:isM ? MEDC : ends ? RNGC : HB, c:"#fff", sw:1.5, o:out ? .2 : 1, z:3 }, late)));
      barNum(sp, g, "bt" + i, p, x, Object.assign({ c:isM ? MEDC : ends ? RNGC : COL.ink, o:out ? .32 : 1 }, late));
      if(paired && !mid.has(c) && g.slot > u * .9) sp.push(uit("pn" + i, g.X(p), g.y0 - u * .5, String(q + 1), Object.assign({ fs:Math.min(u * .95, g.slot * .7), c:"#475569", z:7 }, late)));
    });
    if(id === "pmid"){ const i = V.pmid; if(i != null) ringS(sp, "vr", g.X(+i) - g.slot * .5, g.Y(R.v[+i]) - u * .5, g.slot, g.y0 - g.Y(R.v[+i]) + u * 2.3); }
    if(id === "sort"){ /* what was in the middle of the list, still marked */ }
    if(id === "med"){
      const tie = R.odd || R.s[R.h - 1] === R.s[R.h], y = g.Y(R.med), xm = (g.X(R.mids[0]) + g.X(R.mids[R.mids.length - 1])) / 2;
      if(!R.odd && !tie){ sp.push(lnS("ha", [g.X(R.h - 1), g.Y(R.s[R.h - 1])], [g.X(R.h), g.Y(R.s[R.h])], MEDC, { sw:2, dash:"4 4", z:8, dl:.1, ds:.3 })); sp.push({ t:"dot", k:"hm", x:xm, y, r:u * .42, c:MEDC, o:1, z:9, dl:.3, ds:.3 }); }
      pillS(sp, "mp", xm, Math.min(...R.mids.map(p => g.Y(R.s[p]))) - u * 1.5, `median ${vs(R.med)}`, { c:MEDC, fs:u * 1.12, dl:.35, ds:.35 });
      const less = R.h - (R.odd ? 0 : 1), y2 = g.y0 + u * 2.6; if(less > 0) [[0, less - 1], [n - less, n - 1]].forEach(([a, b], q) => { const xa = g.X(a) - g.slot * .4, xb = g.X(b) + g.slot * .4; sp.push(lnS("br" + q, [xa, y2], [xb, y2], COL.muted, { sw:2, z:4, dl:.4, ds:.3 })); sp.push(uit("bw" + q, (xa + xb) / 2, y2 + u * 1.15, `${less} ${q ? "after" : "before"}`, { fs:Math.min(u, (xb - xa) / txW(`${less} before`, 1, "ui")), c:COL.line, pri:6, dl:.4, ds:.3 })); });
    }
    if(id === "range"){ const x0 = g.X(0), yl = g.Y(R.lo), yh = g.Y(R.hi); sp.push(lnS("rh", [x0 - g.w * .6, yh], [g.X(n - 1), yh], RNGC, { sw:2.2, dash:"6 5", z:6, dl:.05, ds:.35 })); dbl(sp, "ra", x0, yl, x0, yh, RNGC, { dl:.35, ds:.35 }); pillS(sp, "rp", x0 + u * .9, (yl + yh) / 2, `${vs(R.hi)} ${MINUS} ${vs(R.lo)} = ${vs(R.range)}`, { a:"start", c:RNGC, fs:u * 1.12, dl:.55, ds:.35 }); }
    return sp;
  }
  /* the class puts a new list in order itself */
  function freshLine(L0){ const q = makeLine(S.set.k2 === "mix" ? pick(["odd", "even"]) : S.set.k2) || DEFQ[2](), c = LINI[q.ctx], R = derive(q); return { tab:2, q, R, title:R.title, src:R.src, ord:q.v.map((x, i) => i), stage:"sort", sel:[], msg:"", bad:0, n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }
  function live2(){ if(!S.live || S.live.tab !== 2) S.live = freshLine(null); return S.live; }
  function sc2L(sp, A){
    const L = live2(), R = L.R, u = G.u, g = barGeo(A, R, R.n), D = S.drag; G.tg = g; sp.push(lnS("base", [g.x1, g.y0], [g.x2, g.y0], COL.ink, { sw:2.6, z:5 }));
    L.ord.forEach((i, p) => { const x = R.v[i], hold = D && D.kind === "bar" && D.i === i, dx = hold ? D.x - g.X(p) : 0, on = L.sel.includes(p), md = L.stage === "done" && R.mids.includes(p), X = g.X(p) + dx, up = hold ? u * .5 : 0;
      sp.push(rcS("b" + i, X - g.w / 2, g.Y(x) - up, g.w, g.y0 - g.Y(x), { rx:3, fill:md ? MEDC : L.stage === "done" ? "#93c5fd" : HB, z:hold ? 10 : 3, c:hold ? COL.ink : "none", sw:2 })); if(!hold) barNum(sp, g, "bt" + i, p, x, { c:md ? MEDC : COL.ink }); else sp.push(mtx("bt" + i, X, g.y0 + u * 1.45, vs(x), { fs:u * 1.35, z:11, pri:9, c:PK }));
      if(on && !md) ringS(sp, "sr" + p, g.X(p) - g.slot * .5, g.Y(x) - u * .5, g.slot, g.y0 - g.Y(x) + u * 2.3); });
    if(L.stage === "done"){ const xm = (g.X(R.mids[0]) + g.X(R.mids[R.mids.length - 1])) / 2; pillS(sp, "mp", xm, Math.min(...R.mids.map(p => g.Y(R.s[p]))) - u * 1.4, `median ${vs(R.med)}`, { c:MEDC, fs:u * 1.12 }); }
    return sp;
  }

  /* ---------------- tab 3: stacks ---------------- */
  function stackGeo(A, R, liveTop){
    const u = G.u, cat = R.kind === "cat", m = R.xs.length, B = { x:A.x + u * 1, w:A.w - u * 2, y0:A.y + A.h - u * 3.1 }, slot = B.w / m, most = liveTop || R.top, tw0 = cat ? Math.min(slot * .88, u * 6.4) : Math.min(slot * .8, u * 3), per0 = Math.max(4, Math.floor((B.w + u * .3) / ((cat ? Math.min(tw0, u * 5.4) : Math.min(tw0, u * 2.4)) + u * .3))), rows = liveTop ? 0 : Math.ceil(R.n / per0);
    const sh = Math.min(u * 2.2, tw0), top = A.y + u * 2.2 + rows * (sh + u * .3) + u * (liveTop ? .4 : 1.9), th = Math.min(cat ? u * 2.2 : tw0, (B.y0 - top) / most * .97), tw = cat ? tw0 : th, st = { w:cat ? Math.min(tw, u * 5.4) : sh, h:sh, per:per0, rows };
    return { A, B, slot, X:i => B.x + slot * (i + .5), th, tw, most, st, y0:B.y0, ty:j => B.y0 - th * (j + 1) * 1.02 };
  }
  const tileFs = (R, x, w, h) => R.kind === "cat" ? Math.min(h * .52, w * .9 / Math.max(.01, txW(htmT(R.cats[x]), 1, "ui"))) : Math.min(h * .62, w * .86 / txW(vs(x), 1, "mt"));
  function tileS(sp, key, R, x, i, cx, y, w, h, o){ o = o || {}; const c = o.c || HB, z = o.z || 6, ex = { o:o.o == null ? 1 : o.o, dl:o.dl, ds:o.ds }, fs = tileFs(R, x, w, h); sp.push(rcS(key, cx - w / 2 + 1, y + 1, w - 2, h - 2, Object.assign({ rx:5, fill:R.kind === "cat" ? KF[i % 6] : o.on ? "#ccfbf1" : "#dbeafe", c:R.kind === "cat" ? KC[i % 6] : c, sw:o.on ? 3 : 1.8, z }, ex))); sp.push(txS(key + "t", cx, y + h / 2 + fs * .35, valT(R, x), Object.assign({ fs, cls:R.kind === "cat" ? "ui" : "mt", c:R.kind === "cat" ? KD[i % 6] : o.on ? "#0f766e" : COL.pD[0], halo:false, z:z + 1, pri:6 }, ex))); }
  function axis3(sp, g, R, on, tap){
    const u = G.u, cat = R.kind === "cat", fs = cat ? fitW(R.cats, g.slot * .95, u * 1.12, "ui", 7) : Math.min(u * 1.35, g.slot * .6); sp.push(lnS("gy0", [g.B.x, g.y0], [g.B.x + g.B.w, g.y0], COL.ink, { sw:2.6, z:5 }));
    R.xs.forEach((x, i) => { sp.push(txS("ax" + i, g.X(i), g.y0 + u * 1.5, valT(R, x), { fs, cls:cat ? "ui" : "mt", halo:false, pri:9, c:cat ? KD[i % 6] : COL.ink })); if(!cat) sp.push(lnS("tk" + i, [g.X(i), g.y0], [g.X(i), g.y0 + u * .3], COL.ink, { sw:1.6, z:5 })); });
    if(tap != null){ const i = R.xs.indexOf(+tap); if(i >= 0) ringS(sp, "vr", g.X(i) - g.slot * .46, g.y0 + u * .25, g.slot * .92, u * 1.9); }
    if(on) on.forEach(x => { const i = R.xs.indexOf(x); ringS(sp, "mr" + i, g.X(i) - Math.min(g.slot * .46, u * 2.6), g.y0 + u * .25, Math.min(g.slot * .92, u * 5.2), u * 1.9, { c:MODEC, fill:"rgba(13,148,136,.12)" }); });
  }
  function sc3(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes; titleS(sp, A, R.title, R.src);
    if(id === "live") return sc3L(sp, A);
    const g = stackGeo(A, R), stacked = !["data", "pmode"].includes(id), show = ["mode", "pcan", "can", "pword", "word"].includes(id), seen = {}; G.sg = g;
    axis3(sp, g, R, show && R.modes.length ? R.modes : null, id === "pmode" && V.pmode !== "none" ? V.pmode : null);
    R.v.forEach((x, i) => { const c = R.xs.indexOf(x), j = seen[x] = (seen[x] || 0) + 1; let cx, y, w, h;
      if(stacked){ cx = g.X(c); y = g.ty(j - 1); w = g.tw; h = g.th; } else { const r = Math.floor(i / g.st.per), nr = Math.min(g.st.per, R.n - r * g.st.per), a = i % g.st.per; w = g.st.w; h = g.st.h; cx = A.x + A.w / 2 + (a - (nr - 1) / 2) * (w + u * .3); y = A.y + u * 2.2 + r * (h + u * .3); }
      const on = show && R.modes.includes(x); tileS(sp, "k" + i, R, x, c, cx, y, w, h, { on, o:show && R.modes.length && !on ? .35 : 1, c:on ? MODEC : HB, dl:id === "stack" ? .02 + .6 * i / R.n : null, ds:.34 }); });
    if(id === "mode"){ if(R.modes.length) R.modes.forEach((x, q) => pillS(sp, "mp" + q, g.X(R.xs.indexOf(x)), g.ty(R.top - 1) - u * 1.1, times(R.top), { c:MODEC, fs:pillFs(times(R.top), g.slot * .97, u * 1.05), dl:.35, ds:.35 })); else { const y = g.ty(R.top - 1) - u * .3; sp.push(lnS("nl", [g.B.x, y], [g.B.x + g.B.w, y], COL.line, { sw:2, dash:"6 5", z:7 })); pillS(sp, "mp0", A.x + A.w / 2, y - u * 1.2, `every value turns up ${times(R.top)}`, { c:COL.line, tc:COL.ink, fs:u * 1.05, dl:.35, ds:.35 }); } }
    return sp;
  }
  const WANTS = [["one", 1], ["two", 2], ["none", 0], ["many", 3]];
  function live3(){ if(!S.live || S.live.tab !== 3){ const R = S.R; S.live = { tab:3, xs:R.kind === "cat" ? R.xs.slice() : R.xs.length < 9 ? R.xs.slice() : R.xs.slice(0, 9), f:R.xs.slice(0, 9).map(() => 0), want:2, done:0 }; } return S.live; }
  const liveV = L => [].concat(...L.f.map((n, i) => Array(n).fill(L.xs[i])));
  const TOP3 = 6;
  function sc3L(sp, A){
    const L = live3(), R = Object.assign({}, S.R, { xs:L.xs }), v = liveV(L), ms = v.length ? modesOf(v) : [], g = stackGeo(A, R, TOP3), u = G.u; G.sg = g; axis3(sp, g, R, v.length > 1 && ms.length ? ms : null);
    L.xs.forEach((x, i) => { for(let j = 0; j < L.f[i]; j++) tileS(sp, `q${i}_${j}`, R, x, i, g.X(i), g.ty(j), g.tw, g.th, { on:ms.includes(x) && v.length > 1, c:ms.includes(x) && v.length > 1 ? MODEC : HB }); if(L.f[i] < TOP3) sp.push(rcS("ad" + i, g.X(i) - g.tw / 2 + 2, g.ty(L.f[i]) + 2, g.tw - 4, g.th - 4, { rx:5, fill:"rgba(219,39,119,.05)", c:"#f9a8d4", sw:1.6, dash:"5 4", z:4 })), sp.push(uit("at" + i, g.X(i), g.ty(L.f[i]) + g.th / 2 + u * .38, "+", { fs:u * 1.1, c:"#db2777", pri:3 })); });
    return sp;
  }

  /* =====================================================================
     TAB 4: a list, a dot plot, a column graph or a stem-and-leaf plot
     Every value has a place, in order from the smallest: g.at[p] = { x, y, w, h }
     ===================================================================== */
  function graphS(sp, A, R, o){
    o = o || {}; const u = G.u, k = R.kind, at = [], top = A.y + u * 5.4, on = o.on, op = p => on && !on.has(p) ? .28 : 1, g = { at, k, bandY:A.y + u * 3 };
    if(k === "dot" || k === "col"){
      const l = k === "col" ? u * 3.6 : u * .8, B = { x:A.x + l, w:A.w - l - u * .8, y0:A.y + A.h - u * 4 }, a = axisS(sp, B, R.xs), fsx = fitW([R.c.x], B.w, u * .95, "ui", 7); Object.assign(g, a, { B }); sp.push(uit("gX", B.x + B.w / 2, B.y0 + u * 2.75, R.c.x, { fs:fsx, c:COL.line }));
      const seen = {}, H = B.y0 - top; if(k === "dot"){ const r = Math.min(a.slot * .42, u * 1.15, H / (R.top + .3) / 2.12); g.r = r; R.s.forEach((x, p) => { const j = seen[x] = (seen[x] || 0) + 1, y = B.y0 - r * (2.12 * j - 1) - 3; at.push({ x:a.X(x), y, w:r * 2, h:r * 2 }); sp.push({ t:"dot", k:"d" + p, x:a.X(x), y, r, c:o.col && o.col(p) || HB, o:op(p), z:6 }); }); g.topOf = x => B.y0 - g.r * 2.12 * (R.tally.get(x) || 0) - 3; }
      else {
        const sc = niceScale(R.top, 7), uh = H / Math.max(sc.top, R.top), cw = Math.min(a.slot * .66, u * 4.4), Y = v => B.y0 - v * uh; ticks(sc).forEach(v => { if(!isInt(v)) return; sp.push(lnS("gl" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2.4, z:v ? 0 : 5 })); sp.push(mtx("gy" + v, B.x - u * .5, Y(v) + u * .32, vs(v), { fs:Math.min(u * .95, uh * sc.step * .9), a:"end", c:COL.line })); });
        const yy = (B.y0 + top) / 2, t = `Number of ${R.c.who || "values"}`; sp.push(uit("gY", A.x + u * .9, yy, t, { fs:fitW([t], H + u, u * .9, "ui", 7), rot:-90, rx:A.x + u * .9, ry:yy, c:COL.line })); sp.push(lnS("ay", [B.x, top - u * .2], [B.x, B.y0], COL.ink, { sw:2.2, z:5 }));
        R.s.forEach((x, p) => { const j = seen[x] = (seen[x] || 0) + 1; at.push({ x:a.X(x), y:Y(j - .5), w:cw, h:uh }); sp.push(rcS("d" + p, a.X(x) - cw / 2, Y(j), cw, uh + .4, { rx:0, fill:o.col && o.col(p) || HB, c:o.cells ? "#fff" : "none", sw:1.2, o:op(p), z:3 })); }); g.topOf = x => Y(R.tally.get(x) || 0);
      }
      return g;
    }
    if(k === "stem"){
      const n = R.rows.length, kh = u * 2.2, most = maxOf(R.rows.map(r => r.length)), rh = Math.min((A.y + A.h - kh - top + u * 1.6) / n, u * 2.9), fs = Math.min(rh * .74, u * 1.6, (A.w - u * 5) / most / 1.35), sw = u * 3, lw = Math.min((A.w - sw - u * 2) / most, fs * 1.6), W = sw + most * lw, x0 = A.x + (A.w - W) / 2 + sw, y0 = top - u * 1.6 + ((A.y + A.h - kh) - (top - u * 1.6) - rh * n) / 2;
      sp.push(lnS("ay", [x0 - u * .2, y0], [x0 - u * .2, y0 + rh * n], COL.ink, { sw:2.6, z:5 })); let p = 0;
      R.rows.forEach((row, i) => { const y = y0 + rh * (i + .5); sp.push(mtx("st" + i, x0 - u * 1.3, y + fs * .35, String(R.st0 + i), { fs, c:KD[0], pri:8 })); row.forEach((v, j) => { const x = x0 + lw * (j + .6); at.push({ x, y, w:fs * 1.15, h:Math.min(rh * .92, fs * 1.35) }); const c = o.col && o.col(p); sp.push(mtx("d" + p, x, y + fs * .35, String(v % 10), { fs, o:on && !on.has(p) ? .4 : 1, pri:8, c:c || COL.ink, z:7 })); p++; }); });
      const e0 = R.s[Math.min(2, R.n - 1)], kt = `Key: ${Math.floor(e0 / 10)} | ${e0 % 10} means ${e0}${R.c.u ? " " + (e0 === 1 ? R.c.u.replace(/s$/, "") : R.c.u) : ""}`; sp.push(uit("kt", A.x + A.w / 2, A.y + A.h - u * 1.25, kt, { fs:fitW([kt], A.w, u, "ui", 7), c:COL.line })); return g;
    }
    /* a list: tiles, in the order collected or in order of size */
    const n = R.n, per = Math.min(n, Math.max(4, Math.floor((A.w - u * 1.4) / (u * (n > 12 ? 2.6 : 3))))), rows = Math.ceil(n / per), per2 = Math.ceil(n / rows), tw = Math.min((A.w - u * 1.4) / per2 * .92, u * 4), th = Math.min(tw * .92, u * 3, (A.y + A.h - top - u * 2) / rows * .62), gapY = th * (rows > 1 ? 1.75 : 1), y0 = (top + A.y + A.h - u * 2) / 2 - gapY * rows / 2 + (gapY - th) / 2; g.th = th;
    for(let p = 0; p < n; p++){ const r = Math.floor(p / per2), nr = Math.min(per2, n - r * per2), a = p - r * per2; at.push({ x:A.x + A.w / 2 + (a - (nr - 1) / 2) * tw / .92, y:y0 + r * gapY + th / 2, w:tw, h:th }); }
    R.v.forEach((x, i) => { const p = o.raw ? i : R.rank[i], e = at[p], c = o.col && o.col(R.rank[i]), fs = Math.min(th * .6, tw * .84 / txW(vs(x), 1, "mt")); sp.push(rcS("d" + i, e.x - tw / 2, e.y - th / 2, tw, th, { rx:7, fill:c ? "#fff" : "#dbeafe", c:c || HB, sw:c ? 3 : 1.8, o:on && !on.has(R.rank[i]) ? .32 : 1, z:6 })); sp.push(mtx("dt" + i, e.x, e.y + fs * .35, vs(x), { fs, c:c || COL.pD[0], o:on && !on.has(R.rank[i]) ? .4 : 1, z:7, pri:8 })); });
    return g;
  }
  /* what a step picks out on the graph */
  function markG(sp, A, R, g, id, k){
    const u = G.u, gr = g.k === "dot" || g.k === "col", at = g.at, late = (a, d) => ({ dl:a, ds:d || .3 }), num = (p, t, a, c) => { const e = at[p], fs = g.k === "col" ? Math.min(u * .95, e.h * .72) : g.k === "dot" ? e.h * .52 : u * .8; if(g.k === "dot" || g.k === "col") sp.push(uit("ct" + p, e.x, e.y + fs * .35, t, Object.assign({ fs, c:c || "#fff", z:12, pri:9 }, a))); else sp.push(uit("ct" + p, g.k === "stem" ? e.x + e.w * .52 : e.x, g.k === "stem" ? e.y - e.h * .22 : e.y - e.h / 2 - u * .3, t, Object.assign({ fs:g.k === "stem" ? Math.min(u * .72, e.h * .42, e.w * .42) : fs, c:PK, z:12, pri:9 }, a))); };
    if(id === "n") at.forEach((e, p) => num(p, String(p + 1), late(.05 + .7 * p / R.n, .2)));
    if(id === "mode"){ if(gr) R.modes.forEach((x, q) => pillS(sp, "mp" + q, g.X(x), g.topOf(x) - u * 1.1, times(R.top), Object.assign({ c:MODEC, fs:pillFs(times(R.top), g.slot * .97, u * 1.02) }, late(.3)))); else R.s.forEach((x, p) => { if(R.modes.includes(x)) ringS(sp, "mr" + p, at[p].x - at[p].w / 2 - 2, at[p].y - at[p].h / 2 - 2, at[p].w + 4, at[p].h + 4, Object.assign({ c:MODEC, fill:"rgba(13,148,136,.12)" }, late(.2))); }); if(!gr) pillS(sp, "mp", A.x + A.w / 2, g.bandY, R.modes.length ? `${modesT(R.modes)}: ${times(R.top)}` : "every value once", Object.assign({ c:MODEC, fs:u * 1.08 }, late(.35))); }
    if(id === "range"){ const t = `${vs(R.hi)} ${MINUS} ${vs(R.lo)} = ${vs(R.range)}`; if(gr){ const xa = g.X(R.lo), xb = g.X(R.hi), y = g.bandY + u * .9; sp.push(lnS("r1", [xa, y], [xa, g.topOf(R.lo) - 2], RNGC, Object.assign({ sw:2, dash:"5 5", z:4 }, late(.05)))); sp.push(lnS("r2", [xb, y], [xb, g.topOf(R.hi) - 2], RNGC, Object.assign({ sw:2, dash:"5 5", z:4 }, late(.05)))); dbl(sp, "rg", xa, y, xb, y, RNGC, late(.25)); pillS(sp, "rp", (xa + xb) / 2, y, t, Object.assign({ c:RNGC, fs:u * 1.08 }, late(.45))); } else { [[0, "lowest"], [R.n - 1, "highest"]].forEach(([p]) => ringS(sp, "re" + p, at[p].x - at[p].w / 2 - 3, at[p].y - at[p].h / 2 - 3, at[p].w + 6, at[p].h + 6, Object.assign({ c:RNGC, fill:"rgba(124,58,237,.1)" }, late(.1)))); pillS(sp, "rp", A.x + A.w / 2, g.bandY, t, Object.assign({ c:RNGC, fs:u * 1.08 }, late(.4))); } }
    if(id === "med"){ const last = R.mids[R.mids.length - 1]; for(let p = 0; p <= last; p++) num(p, String(p + 1), late(.03 + .6 * p / (last + 1), .18)); R.mids.forEach(p => { const e = at[p]; g.k === "dot" ? sp.push(rawS("mr" + p, `<circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="${(e.w / 2 + 2.5).toFixed(1)}" fill="none" stroke="${MEDC}" stroke-width="4"/>`, 13)) : ringS(sp, "mr" + p, e.x - e.w / 2 - 2, e.y - e.h / 2 - 1, e.w + 4, e.h + 2, Object.assign({ rx:g.k === "col" ? 3 : 9, c:MEDC, sw:3.6, fill:"rgba(34,197,94,.14)" }, late(.65, .25))); });
      const t = R.odd || R.s[R.h - 1] === R.s[R.h] ? `median ${vs(R.med)}` : `(${vs(R.s[R.h - 1])} + ${vs(R.s[R.h])}) ÷ 2 = ${vs(R.med)}`; if(gr) vline(sp, g, "md", R.med, MEDC, t, g.bandY, late(.7, .28)); else pillS(sp, "md", A.x + A.w / 2, g.bandY, t, Object.assign({ c:MEDC, fs:u * 1.08 }, late(.7, .28))); }
    if(id === "mean"){ const t = `mean ${eqOf(R.mean) === "≈" ? "≈ " : ""}${ns(R.mean)}`; if(gr) vline(sp, g, "mn", R.mean, MEANC, t, g.bandY, late(.5, .35), true); else pillS(sp, "mn", A.x + A.w / 2, g.bandY, `${vs(R.sum)} ÷ ${R.n} ${eqOf(R.mean)} ${ns(R.mean)}`, Object.assign({ c:MEANC, fs:u * 1.08 }, late(.5, .35))); }
    if(id === "say" || id === "psort"){ const a = id === "say"; if(gr){ const same = Math.abs(g.X(R.mean) - g.X(R.med)) < u * 7.5; vline(sp, g, "md", R.med, MEDC, `median ${vs(R.med)}`, g.bandY - u * .35, null); vline(sp, g, "mn", R.mean, MEANC, `mean ${eqOf(R.mean) === "≈" ? "≈ " : ""}${ns(R.mean)}`, g.bandY + (same ? u * 1.4 : -u * .35), null, true); } }
  }
  function vline(sp, g, key, v, c, t, y, late, tri){ const u = G.u, x = g.X(v), L = late || {}; sp.push(lnS(key + "l", [x, y + u * .5], [x, g.y0], c, Object.assign({ sw:2.6, dash:"7 5", z:11 }, L))); pillS(sp, key, x, y, t, Object.assign({ c, fs:u * 1.05 }, L)); }
  const colOf = (R, id) => id === "mode" ? p => R.modes.includes(R.s[p]) ? MODEC : null : id === "range" ? p => p === 0 || p === R.n - 1 || R.s[p] === R.lo && R.kind === "col" || R.s[p] === R.hi && R.kind === "col" ? RNGC : null : id === "med" ? p => R.mids.includes(p) ? MEDC : null : null;
  function sc4(k){
    const id = ST[k].id, sp = [], A = plotA(); let R = S.R;
    if(id === "live"){ const L = live4(); R = L.R; titleS(sp, A, R.title, R.src); const seen = L.done ? L.id : null, g = graphS(sp, A, R, { raw:R.kind === "list" && !L.done, col:seen ? colOf(R, seen) : null, cells:seen === "med", on:seen === "mode" ? new Set(R.s.map((x, p) => p).filter(p => R.modes.includes(R.s[p]))) : null }); if(seen) markG(sp, A, R, g, seen, k); sp.forEach(s => { delete s.dl; }); return sp; }
    titleS(sp, A, R.title, R.src); if(id === "digi") return sp;
    const base = id.replace(/^p(?!sort)/, ""), pred = id !== base, first = ["pn", "n", "pmode"].includes(id), g = graphS(sp, A, R, { raw:R.kind === "list" && first, col:pred ? null : colOf(R, id), cells:id === "med" || id === "n", on:id === "mode" && R.modes.length ? new Set(R.s.map((x, p) => p).filter(p => R.modes.includes(R.s[p]))) : null });
    if(!pred) markG(sp, A, R, g, id, k); return sp;
  }
  function live4(){ if(!S.live || S.live.tab !== 4) S.live = freshAll(null); return S.live; }
  function freshAll(L0){ const w = S.set.k4, q = makeAll(w === "mix" ? pick(KINDS[4]) : w) || DEFQ[4](), R = derive(q); return { tab:4, q, R, i:0, id:FOUR[0], wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0, got:{} }; }

  /* ---------------- tab 5: the missing tower ---------------- */
  function sc5m(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes, n = R.n, h = R.hide, m = R.mean; titleS(sp, A, R.title, R.src);
    const lv = id === "live" ? liveM() : null, tall = lv ? Math.max(10, lv.need) : 10, g = towGeo(A, n, tall, true); G.tg = g; baseS(sp, g, R, { hide:id === "miss" || id === "chk" ? null : h });
    if(id === "total"){ for(let i = 0; i < n; i++) for(let j = 0; j < m; j++) sp.push(cubeS(`o${i}_${j}`, g, g.X(i), j, 1, 0, { fill:"#fdba74", c:"#fff", dl:.05 + .1 * i, ds:.4 })); levLine(sp, "ml", g, m, MEANC, `mean ${ns(m)}`); pillS(sp, "tt", A.x + A.w / 2, g.Y(m) - u * 1.6, `${n} × ${ns(m)} = ${R.sum} cubes`, { c:MEANC, fs:u * 1.12, dl:.6, ds:.35 }); return sp; }
    if(id === "chk"){ const L = levelMap(R.v); R.v.forEach((x, i) => { for(let j = 0; j < x; j++){ const to = L.to[i + "_" + j]; sp.push(cubeS(`c${i}_${j}`, g, g.X(to[0]), to[1], 1, i, { dl:.05 + .5 * ((i * 7 + j * 3) % 10) / 10, ds:.42 })); } }); levLine(sp, "ml", g, m, MEANC, `mean ${ns(m)}`); return sp; }
    ownCubes(sp, g, R, { skip:h }); const kn = R.v.map((x, i) => i === h ? null : x); heads(sp, g, kn);
    const box = (y, t) => { sp.push(rcS("mb", g.X(h) - g.w / 2 + 1, g.Y(y), g.w - 2, g.y0 - g.Y(y) - 1, { rx:5, fill:"rgba(219,39,119,.06)", c:PK, sw:2.4, dash:"6 5", z:4 })); if(t) sp.push(uit("mq", g.X(h), (g.Y(y) + g.y0) / 2 + u * .6, t, { fs:u * 1.7, c:PK, z:6, pri:9 })); };
    if(id === "ptry"){ const x = V.ptry != null ? +V.ptry : 0, mm = (R.have + x) / n; for(let j = 0; j < x; j++) sp.push(cubeS(`c${h}_${j}`, g, g.X(h), j, 1, h, { fill:"#f472b6" })); sp.push(Object.assign(hdlS("h" + h, [g.X(h), g.Y(x)], PK), { z:15, r:Math.min(u * .6, g.s * .45) })); levLine(sp, "gl", g, m, OKC, `${ns(m)}`, { left:true, dash:true, sw:2.6 }); levLine(sp, "ml", g, mm, MEANC, `mean ${eqOf(mm) === "≈" ? "≈ " : ""}${ns(mm)}`); if(x) sp.push(mtx("hd" + h, g.X(h), g.Y(x) - u * 1.15, String(x), { fs:Math.min(u * 1.25, g.slot * .6), c:PK, z:13, pri:8 })); return sp; }
    if(id === "clue"){ box(3, "?"); levLine(sp, "ml", g, m, MEANC, `mean ${ns(m)}`, { dash:true }); }
    if(id === "have"){ box(3, "?"); pillS(sp, "tt", A.x + A.w / 2, A.y + u * 2.5, `${R.known.join(" + ")} = ${R.have} cubes`, { c:COL.line, tc:COL.ink, fs:u * 1.08, dl:.4, ds:.35 }); }
    if(id === "miss"){ for(let j = 0; j < R.miss; j++) sp.push(cubeS(`c${h}_${j}`, g, g.X(h), j, 1, h, { dl:.1 + j * .06, ds:.35 })); ringS(sp, "mr", g.X(h) - g.w / 2 - 4, g.Y(R.miss) - 4, g.w + 8, g.y0 - g.Y(R.miss) + 6, { c:OKC, fill:"none", sw:3.4, dl:.4, ds:.3 }); pillS(sp, "tt", A.x + A.w / 2, A.y + u * 2.5, `${R.sum} ${MINUS} ${R.have} = ${R.miss}`, { c:OKC, tc:COL.ans, fs:u * 1.12, dl:.4, ds:.35 }); }
    if(id === "live"){ const x = lv.need; for(let j = 0; j < x; j++) sp.push(cubeS(`c${h}_${j}`, g, g.X(h), j, 1, h, { c:"#fff" })); ringS(sp, "mr", g.X(h) - g.w / 2 - 4, g.Y(x) - 4, g.w + 8, g.y0 - g.Y(x) + 6, { c:OKC, fill:"none", sw:3 }); levLine(sp, "ml", g, lv.m, MEANC, `mean ${lv.m}`); if(lv.shown) sp.push(mtx("hd" + h, g.X(h), g.Y(x) - u * .5, String(x), { fs:Math.min(u * 1.25, g.slot * .6), c:COL.ans, z:13, pri:8 })); if(!lv.shown){ for(let j = 0; j < x; j++) sp.pop; } }
    return sp;
  }
  /* the mean that can be asked for: the missing tower must be 0 to 14 cubes */
  const needFor = (R, m) => R.n * m - R.have;
  function liveM(){ if(!S.live || S.live.tab !== 5 || S.live.kind !== "miss"){ S.live = { tab:5, kind:"miss", m:S.R.mean, need:S.R.miss, shown:true, asked:null }; } return S.live; }

  /* ---------------- tab 5: five values that fit the clues ---------------- */
  function fitGeo(A){ const u = G.u, B = { x:A.x + u * 1.2, w:A.w - u * 2.4, y0:A.y + A.h - u * 2.6 }, sw = Math.min((A.w - u * 3) / 5 * .82, u * 4.4), sy = A.y + u * 2.6, sh = Math.min(sw * .95, u * 3.6), cx = A.x + A.w / 2, slot = B.w / 11, r = Math.min(slot * .42, u * 1.05, (B.y0 - sy - sh - u * 3.2) / 5 / 2.12); return { A, B, r, slot, X:v => B.x + slot * (v + .5), sx:i => cx + (i - 2) * sw / .82, sw, sh, sy, y0:B.y0 }; }
  const XS11 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  function dots5(sp, g, vals, o){ const seen = {}; vals.forEach((x, i) => { if(x == null) return; const j = seen[x] = (seen[x] || 0) + 1; sp.push({ t:"dot", k:"q" + i, x:g.X(x), y:g.y0 - g.r * (2.12 * j - 1) - 3, r:g.r, c:o && o.c ? o.c(i) : HB, o:1, z:8 }); }); }
  function sc5f(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, g = fitGeo(A), V = S.votes; G.fg = g; titleS(sp, A, R.title, R.src); axisS(sp, g.B, XS11);
    const slots = (vals, nw) => { ["smallest", "", "middle", "", "largest"].forEach((t, i) => { const x = g.sx(i), on = nw && nw.includes(i); sp.push(rcS("sl" + i, x - g.sw / 2, g.sy, g.sw, g.sh, { rx:9, fill:vals[i] == null ? "#f8fafc" : on ? "#dcfce7" : "#dbeafe", c:vals[i] == null ? "#94a3b8" : on ? OKC : HB, sw:vals[i] == null ? 1.8 : 2.6, dash:vals[i] == null ? "5 4" : null, z:6 })); if(vals[i] != null) sp.push(mtx("sv" + i, x, g.sy + g.sh / 2 + Math.min(u * 1.6, g.sh * .6) * .35, String(vals[i]), { fs:Math.min(u * 1.6, g.sh * .6), c:on ? COL.ans : COL.pD[0], z:7, pri:9 })); if(t) sp.push(uit("sn" + i, x, g.sy + g.sh + u * 1.05, t, { fs:Math.min(u * .85, g.sw * .26), c:COL.muted })); }); };
    if(id === "ptry" || id === "live"){
      const T = tryOf(), D = S.drag, done = T.every(x => x != null), s = done ? sortN(T) : null; slots(done ? s : [null, null, null, null, null], null); const wait = T.map((x, i) => i).filter(i => T[i] == null), seen = {};
      G.dz = []; const ty = g.sy + g.sh / 2; if(!done){ sp.length = 0; titleS(sp, A, R.title, R.src); axisS(sp, g.B, XS11); sp.push(rcS("tray", A.x + A.w / 2 - g.r * 9, ty - g.r * 1.6, g.r * 18, g.r * 3.2, { rx:g.r * 1.6, fill:"#fdf2f8", c:"#f9a8d4", sw:1.8, dash:"6 5", z:2 })); }
      T.forEach((x, i) => { let px, py; if(D && D.kind === "dot" && D.i === i){ px = D.x; py = D.y; } else if(x == null){ px = A.x + A.w / 2 + (i - 2) * g.r * 3.3; py = ty; } else { const j = seen[x] = (seen[x] || 0) + 1; px = g.X(x); py = g.y0 - g.r * (2.12 * j - 1) - 3; } G.dz.push({ i, x:px, y:py }); sp.push({ t:"dot", k:"q" + i, x:px, y:py, r:g.r * (D && D.i === i ? 1.12 : 1), c:PK, o:1, z:D && D.i === i ? 13 : 9 }); });
      if(!done && !D){ sp.push(uit("trt", A.x + A.w / 2, ty + g.r * 1.6 + u * 1.1, wait.length === 5 ? "Drag the five dots onto the line" : `${wait.length} more`, { fs:fitW(["Drag the five dots onto the line"], A.w * .9, u * .95, "ui", 7), c:"#be185d" })); }
      return sp;
    }
    const P = R.plan, pi = P.findIndex(p => p.id === id), f = id === "clue" ? [] : pi >= 0 ? P[pi].f : [0, 1, 2, 3, 4], nw = pi >= 0 ? P[pi].nw : [], show = id === "many" && R.other ? R.other : R.sol, vals = [0, 1, 2, 3, 4].map(i => f.includes(i) ? show[i] : null); slots(vals, id === "many" ? [0, 1, 2, 3, 4].filter(i => R.other && R.other[i] !== R.sol[i]) : nw); dots5(sp, g, vals, { c:i => nw.includes(i) ? OKC : HB }); return sp;
  }
  /* the class's own five values: the prediction, or the last step */
  function tryOf(){ if(ST[S.step] && ST[S.step].id === "live"){ if(!S.live || S.live.tab !== 5) S.live = { tab:5, kind:"fit", T:Array(5).fill(null), found:[] }; return S.live.T; } if(!S.votes.ptry) S.votes.ptry = Array(5).fill(null); return S.votes.ptry; }

  function sceneAt(k){ if(!S.q || k <= 0 || !ST[k]) return []; const t = S.q.tab, sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : t === 4 ? sc4(k) : S.R.kind === "miss" ? sc5m(k) : sc5f(k); return declutter(HOOK.scene(sp, k)); }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    return { top:0, right:0, bot:0 }; const o = [], r = {};
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .7 : G.u * 2.9);
      if(s.place === "side"){ if(G.wide) r.right = Math.max(r.right, G.cw + G.u * .6); else r.bot = Math.max(r.bot, h ? h + G.u * .6 : s.hh || G.u * 6.5); }
    });
    return r;
  }

  /* ---------------- labels never collide ---------------- */
  function boxOf(s){
    const fs = s.fs || G.u, cls = s.cls || "mt", w = txW(s.h || "", fs, cls), a = s.a || "middle";
    let x = s.x, y = s.y;
    if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); y = clamp(y, fs * .9, G.H - fs * .25); }
    const x0 = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
    let q = [[x0, y - fs * .74], [x0 + w, y - fs * .74], [x0 + w, y + fs * .12], [x0, y + fs * .12]];
    if(s.rot){ const c = Math.cos(s.rot * D2R), sn = Math.sin(s.rot * D2R); q = q.map(([px, py]) => [s.rx + (px - s.rx) * c - (py - s.ry) * sn, s.ry + (px - s.rx) * sn + (py - s.ry) * c]); }
    return { q, x, y };
  }
  function hitQ(A, B){
    for(const P of [A, B]) for(let i = 0; i < 4; i++){
      const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny) || 1;
      const pa = A.map(p => (p[0] * nx + p[1] * ny) / L), pb = B.map(p => (p[0] * nx + p[1] * ny) / L);
      if(Math.min(...pa) >= Math.max(...pb) - 1 || Math.min(...pb) >= Math.max(...pa) - 1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [];
    sp.forEach(s => {
      if(s.t !== "dim" || (s.o != null && s.o < .3)) return;
      placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * .34, h:s.h, fs:s.fs, a:"middle" }).q);
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3));
    T.sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    T.forEach(s => {
      const cands = [null].concat(s.alts || []);
      for(const c of cands){
        const t = c ? Object.assign({}, s, c) : s, b = boxOf(t);
        if(!placed.some(p => hitQ(p, b.q))){ if(c) Object.assign(s, c); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q); return; }
      }
      if(s.drop){ s.o = 0; return; }
      const b = boxOf(s); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q);
    });
    return sp;
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1", "w", "h", "L", "T", "th", "a", "b", "fr", "pt"];
  /* dl, ds: a sprite may start late (as a part of the step) and take its own time, so tiles fall one after another */
  function blend(A, B, e, live, raw){
    const own = s => s.dl == null || raw == null ? e : ease(clamp((raw - s.dl) / (s.ds || .4), 0, 1));
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = G.fo && raw != null ? 1 - seg(raw, 0, G.fo) : 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k), e1 = own(b);
      if(b.own){ out.push(b); return; }
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * (b.dl == null ? fin : e1) })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e1); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e1; }
      if(a.svg !== b.svg && b.t === "raw"){ m.svg = e < .5 ? a.svg : b.svg; }
      out.push(m);
    });
    return out;
  }
  /* a scene may use the step's progress G.e (for moves that turn rather than glide); the step before is at rest */
  function frame(){
    const k = S.step;
    G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1); G.e = ease(S.pr);
    const B = sceneAt(k); G.e = 1;
    return blend(A, B, ease(S.pr), false, S.pr);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  /* a label with a square root in it: the root is drawn (a tick and a bar), the rest set around it */
  function radText(x, y, src, fs, a, c, op, halo){
    const m0 = String(src).match(CODE), col = m0 ? CC[src[1]] : c, s = plain(src);
    const parts = [], re = /√([\d\u202F.]+)/g; let m, last = 0;
    while((m = re.exec(s))){ if(m.index > last) parts.push({ t:s.slice(last, m.index) }); parts.push({ r:m[1] }); last = re.lastIndex; }
    if(last < s.length) parts.push({ t:s.slice(last) });
    const tick = fs * .52, wid = parts.map(p => p.r ? tick + txW(p.r, fs, "mt") + fs * .08 : txW(p.t, fs, "mt")), total = wid.reduce((u, v) => u + v, 0);
    let x0 = a === "start" ? x : a === "end" ? x - total : x - total / 2;
    x0 = clamp(x0, 3, G.W - total - 3);
    const yb = y, yt = yb - fs * .86;
    let h = `<g opacity="${op.toFixed(3)}">`;
    parts.forEach((p, i) => {
      if(p.r){
        const xs = x0, xe = x0 + wid[i];
        const d = `M${f1(xs)} ${f1(yb - fs * .36)} L${f1(xs + fs * .11)} ${f1(yb - fs * .43)} L${f1(xs + fs * .26)} ${f1(yb + fs * .04)} L${f1(xs + tick - fs * .04)} ${f1(yt)} L${f1(xe)} ${f1(yt)}`;
        if(halo) h += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(fs * .3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<text x="${f1(xs + tick)}" y="${f1(yb)}" font-size="${fs.toFixed(1)}" text-anchor="start" class="mt${halo ? " halo" : ""}" fill="${col}">${esc(p.r)}</text>`;
      } else if(p.t.trim()) h += `<text x="${f1(x0)}" y="${f1(yb)}" font-size="${fs.toFixed(1)}" text-anchor="start" class="mt${halo ? " halo" : ""}" fill="${col}" xml:space="preserve">${esc(p.t)}</text>`;
      x0 += wid[i];
    });
    return h + `</g>`;
  }
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot, rx, ry){
    if(/√/.test(h) && !rot) return radText(x, y, h, fs, a, c, op, halo);
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(rx)} ${f1(ry)})"` : "";
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h, !/ui/.test(cls))}</text>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "pg": {
        if(!s.pts || s.pts.length < 3) return "";
        let h = `<g opacity="${o.toFixed(3)}"><polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
        if(s.cells > 1 && s.pts.length === 4){
          const [p0, p1, p2, p3] = s.pts, L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          let d = "";
          for(let i = 1; i < s.cells; i++){ const t = i / s.cells, a1 = L(p0, p1, t), b1 = L(p3, p2, t), a2 = L(p0, p3, t), b2 = L(p1, p2, t); d += `M${f1(a1[0])} ${f1(a1[1])}L${f1(b1[0])} ${f1(b1[1])}M${f1(a2[0])} ${f1(a2[1])}L${f1(b2[0])} ${f1(b2[1])}`; }
          h += `<path d="${d}" fill="none" stroke="${s.cellC || "rgba(15,23,42,.25)"}" stroke-width="1.1"/>`;
        }
        return h + `</g>`;
      }
      case "gr": {
        if(!(s.s > 0)) return "";
        const i0 = Math.ceil(s.i0 - 1e-6), i1 = Math.floor(s.i1 + 1e-6), j0 = Math.ceil(s.j0 - 1e-6), j1 = Math.floor(s.j1 + 1e-6);
        const X = i => s.ox + i * s.s, Y = j => s.oy - j * s.s;
        let d = "";
        for(let i = i0; i <= i1; i++) d += `M${f1(X(i))} ${f1(Y(s.j0))}L${f1(X(i))} ${f1(Y(s.j1))}`;
        for(let j = j0; j <= j1; j++) d += `M${f1(X(s.i0))} ${f1(Y(j))}L${f1(X(s.i1))} ${f1(Y(j))}`;
        return `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="1" opacity="${o.toFixed(3)}"/>`;
      }
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "arw": {
        const d = norm([s.x2 - s.x1, s.y2 - s.y1]), n = [-d[1], d[0]], hl = u * .55, p = [s.x2 - d[0] * hl, s.y2 - d[1] * hl];
        return `<g opacity="${o.toFixed(3)}"><line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(p[0])}" y2="${f1(p[1])}" stroke="${s.c}" stroke-width="2.2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/><path d="M${f1(s.x2)} ${f1(s.y2)}L${f1(p[0] + n[0] * hl * .5)} ${f1(p[1] + n[1] * hl * .5)}L${f1(p[0] - n[0] * hl * .5)} ${f1(p[1] - n[1] * hl * .5)}Z" fill="${s.c}"/></g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.c}" stroke="#fff" stroke-width="1.6" opacity="${o.toFixed(3)}"/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}${s.f ? " Z" : ""}" fill="${s.f || "none"}" stroke="none" opacity="${o.toFixed(3)}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${s.c || COL.line}" stroke-width="1.8" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="${(s.sw || 2.4).toFixed(1)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/></g>`;
      }
      case "tx": {
        const fs = s.fs || u, a = s.a || "middle", cls = s.cls || "mt";
        if(!s.h && !s.h2) return "";
        let x = s.x;
        const w = txW(s.h || "", fs, cls);
        if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); }
        const y = clamp(s.y, fs * .9, G.H - fs * .25);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h)
          return oneText(x, y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.halo, s.rot, s.rx, s.ry) + oneText(x, y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.halo, s.rot, s.rx, s.ry);
        return oneText(x, y, s.h, fs, a, cls, s.c || COL.ink, o, s.halo, s.rot, s.rx, s.ry);
      }
      case "dim": {
        const t = u * .32, dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 4) return "";
        const ux = dx / L, uy = dy / L, mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2, fs = s.fs, w = txW(s.h, fs, "mt") + fs * .7;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="1.5" fill="none">`;
        h += `<path d="M${f1(s.x1 - s.nx * t)} ${f1(s.y1 - s.ny * t)} L${f1(s.x1 + s.nx * t)} ${f1(s.y1 + s.ny * t)} M${f1(s.x2 - s.nx * t)} ${f1(s.y2 - s.ny * t)} L${f1(s.x2 + s.nx * t)} ${f1(s.y2 + s.ny * t)}"/>`;
        if(L > w + 8){ const g = w / 2; h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(mx - ux * g)} ${f1(my - uy * g)} M${f1(mx + ux * g)} ${f1(my + uy * g)} L${f1(s.x2)} ${f1(s.y2)}"/>`; }
        else h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(s.x2)} ${f1(s.y2)}"/>`;
        h += `</g>`;
        return h + oneText(mx, my + fs * .34, s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "rc": return s.w <= .05 || s.h <= .05 ? "" : `<rect x="${f1(s.x)}" y="${f1(s.y)}" width="${f1(s.w)}" height="${f1(s.h)}" rx="${f1(Math.min(s.rx || 0, s.w / 2, s.h / 2))}" fill="${s.fill}"${s.c && s.c !== "none" ? ` stroke="${s.c}" stroke-width="${s.sw || 1.5}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      /* a symbol, or part of one: the window it is drawn through is cut short */
      case "sy": return s.w < .5 || s.fr <= .01 ? "" : `<svg x="${f1(s.x)}" y="${f1(s.y)}" width="${f1(s.w * s.fr)}" height="${f1(s.h)}" viewBox="0 0 ${f1(100 * s.fr)} 100" preserveAspectRatio="none" overflow="hidden" opacity="${o.toFixed(3)}">${(SYM[s.kind] || SYM.person)(s.c)}</svg>`;
      /* part of a strip that may be bent (a..b of its length), and a line across it */
      case "bp": {
        if(s.b - s.a < 1e-5) return "";
        const n = Math.max(1, Math.ceil((s.b - s.a) * Math.abs(s.th) / .05)), P = [];
        for(let i = 0; i <= n; i++) P.push(stripPt(s, s.a + (s.b - s.a) * i / n, s.T / 2));
        for(let i = n; i >= 0; i--) P.push(stripPt(s, s.a + (s.b - s.a) * i / n, -s.T / 2));
        return `<path d="M${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}Z" fill="${s.fill}" stroke="${s.c}" stroke-width="${s.sw}" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
      }
      case "bl": { const pt = s.pt == null ? .5 : s.pt, sg = (a, b) => { const p = stripPt(s, s.a, a * s.T), q = stripPt(s, s.a, b * s.T); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }; return `<path d="${pt >= .499 ? sg(.5, -.5) : sg(.5, .5 - pt) + (s.th < 5 ? sg(-.5, -.5 + pt) : "")}" stroke="${s.c}" stroke-width="${s.sw}" opacity="${o.toFixed(3)}"/>`; }
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    const L = Array.from({ length:40 }, () => []);
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(Math.round(s.z == null ? 1 : s.z), 0, 39)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }


  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side", KIND_AT = "at";
  const cardWrap = (inner, fz, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(13.5, G.u * (fz || .86)).toFixed(1)}px">${inner}</div>`;
  /* the choices in an order that doesn't give the answer away, the same every time this question is drawn */
  const seedOf = () => qSig(S.q).split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const orderOf = (n, k) => rng(seedOf() * 13 + k * 101 + 5).shuf(Array.from({ length:n }, (_, i) => i));
  const MCL = { mode:"mo", range:"ra", med:"md", mean:"mn" };
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes, u = G.u;
    if(!q || !id || !k) return out;
    const side = (html, cls) => out.push({ key:"side", place:KIND_SIDE, html:cardWrap(html, .9, cls), on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`, note = t => `<div class="ovNote">${t}</div>`, ask = t => `<div class="askQ">${t}</div>`, big = (t, c) => `<div class="ansBox${c ? " " + c : ""}">${t}</div>`, why = t => `<div class="why2">${t}</div>`;
    const stack = (key, L, ord) => `<div class="stackPick">${(ord || orderOf(L.length, key.length + key.charCodeAt(key.length - 1))).map(i => chip("vote", i, htm(L[i]), V[key] != null && String(V[key]) === String(i) ? " on" : "", ` data-key="${key}"`)).join("")}</div>`;
    const verd = (c, t) => `<div class="verdict ${c}">${t}</div>`;
    const eqn = L => `<div class="eqn">${L.map(x => `<div>${x}</div>`).join("")}</div>`;
    const mT = `${eqOf(R.mean)} ${ns(R.mean)}`, c = R.c;
    /* tab 1 */
    if(q.tab === 1){
      const plus = R.n <= 8 ? R.v.map(vs).join(" + ") : `all ${R.n} values`;
      if(id === "data") side(ask(R.own ? htm(R.title) : `${R.n} ${c.who}, ${cnt(R.sum, c.one, c.of)}`) + why(R.own ? `${R.n} values, from ${vs(R.lo)} to ${vs(R.hi)}` : `What would you call a typical number of ${c.of}?`));
      else if(id === "pshare"){ const v = V.pshare != null ? +V.pshare : R.cubes ? 1 : niceUnit(R); side(ask("How tall would they be if every tower was the same height?") + big(ns(v), "pk") + note("Drag the pink line up or down.")); }
      else if(id === "share") side(ask("Share them out") + why(R.cubes && R.lev.rem ? `${R.lev.b} each, and ${R.lev.rem} left over` : R.cubes ? `${R.lev.b} each` : "All the same height, and the same total"));
      else if(id === "cut") side(ask(`${R.lev.rem} left over, ${R.n} towers`) + eqn([`${R.lev.rem} ÷ ${R.n} = ${ns(R.lev.rem / R.n)}`]) + why(`${R.lev.b} and ${ns(R.lev.rem / R.n)} more makes ${ns(R.mean)}`));
      else if(id === "pzero") side(ask(`How many ${c.who} do we share between?`) + stack("pzero", [`${R.n}: ${R.labs[zeroI(R)]} still counts`, `${R.n - 1}: leave the zero out`]));
      else if(id === "mean") side(ask("The mean") + eqn([`${plus}${R.n <= 8 ? ` = ${vs(R.sum)}` : `: ${vs(R.sum)}`}`, `${vs(R.sum)} ÷ ${R.n} ${mT}`]) + big(`${XB} ${mT}`, "mn"));
      else if(id === "pabove") side(ask("Above the line, and the gaps below it") + stack("pabove", ["The same amount", "More is above the line", "More is missing below"]));
      else if(id === "above"){ const T = ns(sum(sideSum(R, 1))), f = L => L.length > 1 ? `${L.map(ns).join(" + ")} = ${T}` : T; side(ask("They match") + note("Above the line") + eqn([f(sideSum(R, 1))]) + note("Missing below the line") + eqn([f(sideSum(R, -1))])); }
      else if(id === "beam") side(ask("It balances at the mean") + why(`${ns(sum(sideSum(R, 1)))} on each side.`) + note("Move the triangle anywhere else and the two sides don't match."));
      else if(id === "live"){ const L = live1(), T = sum(L.v), m = meanOf(L.v), hit = Math.abs(m - L.goal) < 1e-9; side(ask(`Make the mean ${L.goal}`) + eqn([`${L.v.join(" + ")} = ${T}`, `${T} ÷ ${L.v.length} ${eqOf(m)} ${ns(m)}`]) + (hit ? verd("eq", `Yes, the mean is ${L.goal}. The towers don't have to be ${L.goal}, but the cubes have to add to ${L.v.length} × ${L.goal} = ${T}.`) : note("Drag the top of a tower.")) + btns(L.v.length < 7 ? chip("add1", "", "Add an empty tower") : "", L.v.length > 3 ? chip("rem1", "", "Take the last one away") : "", chip("goal1", "", "New target", hit ? " go" : "")));
      }
    }
    /* tab 2 */
    if(q.tab === 2){
      const U = c.u ? " " + htm(c.u) : "";
      if(id === "data") side(ask(`${R.n} values`) + why("Not in any order yet."));
      else if(id === "pmid") side(ask("Which value is in the middle?") + (V.pmid != null ? big(vs(R.v[+V.pmid]) + U, "pk") : "") + note("Tap a bar."));
      else if(id === "sort") side(ask("In order") + why(`${vs(R.lo)} is the smallest and ${vs(R.hi)} is the largest.`));
      else if(id === "pair") side(ask("Take one from each end") + why(R.odd ? "One value is left in the middle." : "Two values are left in the middle."));
      else if(id === "med"){ const a = R.s[R.h - 1], b = R.s[R.h]; side(ask("The median") + (R.odd || a === b ? "" : eqn([`(${vs(a)} + ${vs(b)}) ÷ 2`])) + big(vs(R.med) + U, "md") + note(R.odd ? `The ${ord(R.h + 1)} of ${R.n} values` : `Between the ${ord(R.h)} and the ${ord(R.h + 1)} of ${R.n} values`)); }
      else if(id === "prange") side(ask("What is the range?") + stack("prange", rangeOpts(R).map(o => o[0])));
      else if(id === "range") side(ask("The range") + eqn([`${vs(R.hi)} ${MINUS} ${vs(R.lo)}`]) + big(vs(R.range) + U, "ra") + note("One number: how far apart the two ends are"));
      else if(id === "live"){ const L = live2(), W = L.R; side(ask(L.stage === "sort" ? "Drag the bars into order" : L.stage === "mid" ? (W.odd ? "In order. Now tap the median" : "In order. Now tap the two in the middle") : "The median") + (L.stage === "done" ? (W.odd || W.s[W.h - 1] === W.s[W.h] ? "" : eqn([`(${vs(W.s[W.h - 1])} + ${vs(W.s[W.h])}) ÷ 2`])) + big(vs(W.med) + (W.c.u ? " " + W.c.u : ""), "md") : note(L.stage === "sort" ? "Smallest on the left, largest on the right." : "Count in from both ends.")) + (L.msg ? verd(L.stage === "done" ? "eq" : "ne", L.msg) : "") + (L.stage === "done" ? btns(chip("next2", "", "New list", " go")) : "") + (L.n ? note(`${L.ok} of ${L.n} right first time`) : "")); }
    }
    /* tab 3 */
    if(q.tab === 3){
      const cat = R.kind === "cat", L = modeL(R);
      if(id === "data") side(ask(cat ? `${R.n} ${c.of}` : `${R.n} values`) + why(R.top > 1 ? "Some of them turn up more than once." : "Look for any that turn up more than once."));
      else if(id === "pmode") side(ask(cat ? "Which one turns up the most?" : "Which value turns up the most?") + (V.pmode != null && V.pmode !== "none" ? big(htm(valT(R, +V.pmode)), "pk") : "") + note(cat ? "Tap a name under the line." : "Tap a number under the line.") + `<div class="stackPick">${chip("vote", "none", "They all turn up the same number of times", V.pmode === "none" ? " on" : "", ' data-key="pmode"')}</div>`);
      else if(id === "stack") side(ask("Stack the same ones") + why("Each one goes above its own place."));
      else if(id === "mode") side(ask(R.modes.length > 1 ? "The modes" : "The mode") + big(R.modes.length ? htm(L) : "No mode", "mo") + why(R.modes.length ? `${R.modes.length > 1 ? "Each turns" : "It turns"} up ${times(R.top)}.` : `Every value turns up ${times(R.top)}.`));
      else if(id === "pcan") side(ask("Could we find the mean or the median?") + stack("pcan", NOCAN.map(o => o[0])));
      else if(id === "can") side(ask("What can we find?") + `<div class="cans"><div class="y"><b>✓</b>Mode</div><div class="n"><b>✗</b>Mean</div><div class="n"><b>✗</b>Median</div><div class="n"><b>✗</b>Range</div></div>`);
      else if(id === "pword") side(ask("What do we call it?") + `<div class="stackPick">${WORDS.map(w => chip("vote", w[0], `${w[1]}: <b>${w[2]}</b>`, V.pword === w[0] ? " on" : "", ' data-key="pword"')).join("")}</div>`);
      else if(id === "word") side(ask(cap1(mwOf(R.modes.length))) + big(cap1(MN(R.modes.length)), "mo"));
      else if(id === "live"){ const Q = live3(), v = liveV(Q), ms = v.length ? modesOf(v) : [], few = v.length < 4 || uniq(v).length < 3, ok = !few && (Q.want === 3 ? ms.length >= 3 : ms.length === Q.want), top = v.length ? maxOf(Q.f) : 0, nm = { 0:"no mode (uniform)", 1:"one mode (unimodal)", 2:"two modes (bimodal)", 3:"more than two modes (multimodal)" };
        side(ask(`Make data with ${nm[Q.want]}`) + (few ? note(`Use at least 4 ${cat ? "cards" : "values"}, and at least 3 different ones.${v.length ? ` You have ${v.length}.` : ""}`) : verd(ok ? "eq" : "mid", ms.length ? `${ms.length > 1 ? "Modes" : "Mode"}: ${htm(andJ(ms.map(x => valT(R, x))))} (${times(top)}${ms.length > 1 ? " each" : ""}). ${cap1(MN(ms.length))}.` : `Every ${cat ? "name" : "value"} you used turns up ${times(top)}, so there is no mode. Uniform.`)) + btns(chip("want3", "", "Make something else", ok ? " go" : ""), v.length ? chip("clr3", "", "Clear") : "")); }
    }
    /* tab 4 */
    if(q.tab === 4){
      const I = R.items, tab = upto => `<div class="four">${FOUR.map(x => { const on = atS(k, x) ; return `<div class="${MCL[x]}${upto === x ? " now" : ""}"><span>${FN[x]}</span><b>${on ? htm(valOf(R, x)) : "?"}</b></div>`; }).join("")}</div>`;
      if(id === "n") side(ask("How many values?") + big(String(R.n)) + note(R.kind === "col" ? "The heights of the columns, added up" : ""));
      else if(id[0] === "p" && I[id.slice(1)]){ const it = I[id.slice(1)]; side(ask(it.ask) + stack(id, it.opts.map(o => o[0]), it.ord) + (id === "pn" ? "" : tab(null))); }
      else if(FOUR.includes(id)) side(ask(FN[id]) + (id === "mean" && R.kinds < R.n && R.kinds <= 9 && R.kind !== "list" ? note("Add every value, even the ones that repeat") + eqn([`${I.mean.fT} = ${vs(R.sum)}`]) : id === "mean" ? eqn([`${vs(R.sum)} ÷ ${R.n} ${mT}`]) : "") + tab(id));
      else if(id === "digi"){ const so = OVS.side && OVS.side.offsetHeight, A = G.wide ? plotA0() : { x:u * .3, y:u * .3, w:G.W - u * .6, h:G.H - clamp(so ? so + u * .6 : u * 9, 0, G.H * .5) - u * .5 }, rg = `A1:A${R.n}`, rows = [["Mean", `=AVERAGE(${rg})`, ns(R.mean)], ["Median", `=MEDIAN(${rg})`, vs(R.med)], ["Mode", `=MODE(${rg})`, R.modes.length === 1 ? vs(R.modes[0]) : R.modes.length ? "only one of them" : "#N/A"], ["Range", `=MAX(${rg})-MIN(${rg})`, vs(R.range)]];
        out.push({ key:"at", place:KIND_AT, at:{ l:A.x + u * .4, t:A.y + u * 2.6, w:A.w - u * .8, h:A.h - u * 3 }, html:`<div class="sheet" style="font-size:${clamp(u * .98, 12, 22).toFixed(1)}px"><div class="shT">Spreadsheet: type the values in cells A1 to A${R.n}</div><div class="shV">${R.v.map((x, i) => `<span><i>A${i + 1}</i>${vs(x)}</span>`).join("")}</div><table><thead><tr><th></th><th>Type this</th><th>It shows</th></tr></thead><tbody>${rows.map(r => `<tr><th>${r[0]}</th><td class="f">${r[1]}</td><td class="r">${r[2]}</td></tr>`).join("")}</tbody></table></div>`, on:true });
        side(ask("On the calculator") + why(`Choose MODE, then Statistics. Type each value and press =. Look for ${XB}.`) + btns(chip("calc4", "", "&#9654; Put our values in", " go"))); }
      else if(id === "psort") side(ask("Centre or spread?") + `<div class="sortG">${FOUR.map(x => `<span>${FN[x]}</span>${chip("sort4", x + ":c", "centre", V.psort && V.psort[x] === "c" ? " on" : "")}${chip("sort4", x + ":s", "spread", V.psort && V.psort[x] === "s" ? " on" : "")}`).join("")}</div>`);
      else if(id === "say") side(note("Measures of centre: what is typical?") + `<div class="four three">${["mode", "med", "mean"].map(x => `<div class="${MCL[x]}"><span>${FN[x]}</span><b>${htm(valOf(R, x))}</b></div>`).join("")}</div>` + note("Measure of spread: how much do they vary?") + `<div class="four one"><div class="ra"><span>Range</span><b>${vs(R.range)}</b></div></div>`);
      else if(id === "live"){ const L = live4(), W = L.R, it = W.items[L.id]; side(ask(it.ask) + `<div class="stackPick">${it.ord.map(i => chip("ans4", i, htm(it.opts[i][0]), L.done && i === 0 ? " ok" : L.wrong.includes(i) ? " no" : "")).join("")}</div>` + (L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : "") + (L.done ? btns(chip("next4", "", L.i < 3 ? `Next: the ${FN[FOUR[L.i + 1]].toLowerCase()}` : "New data", " go")) : "") + (L.n ? note(`${L.ok} of ${L.n} right first time`) : "")); }
    }
    /* tab 5: the missing tower */
    if(q.tab === 5 && R.kind === "miss"){
      const m = ns(R.mean), nm = R.labs[R.hide], T = R.sum;
      if(id === "clue") side(ask(`${R.n} ${c.who}. The mean is ${m}`) + why(`How tall is the missing tower?`));
      else if(id === "ptry"){ const x = V.ptry != null ? +V.ptry : 0, mm = (R.have + x) / R.n; side(ask(`Make the mean ${m}`) + eqn([`${R.known.join(" + ")} + <b class="pk">${x}</b> = ${R.have + x}`, `${R.have + x} ÷ ${R.n} ${eqOf(mm)} ${ns(mm)}`]) + (x === R.miss ? verd("eq", `The mean is ${m}. Is there a quicker way to find it?`) : note("Drag the missing tower up."))); }
      else if(id === "total") side(ask("If they were all level") + eqn([`${R.n} × ${m} = ${T}`]) + why(`${T} cubes altogether`));
      else if(id === "have") side(ask("The ones we can see") + eqn([`${R.known.join(" + ")} = ${R.have}`]));
      else if(id === "miss") side(ask("The missing tower") + eqn([`${T} ${MINUS} ${R.have}`]) + big(`${htm(nm)}: ${R.miss}`));
      else if(id === "chk") side(ask("Shared out") + why(`Every tower has ${m}. The mean is ${m}.`));
      else if(id === "live"){ const L = liveM(), lo = Math.ceil(R.have / R.n - 1e-9), hi = Math.floor((R.have + 14) / R.n + 1e-9), d = L.m - R.mean; side(ask("What if the mean were different?") + `<div class="stepper">${chip("mm", -1, "&minus;", L.m > lo ? "" : " off")}<b>mean ${L.m}</b>${chip("mm", 1, "+", L.m < hi ? "" : " off")}</div>` + eqn([`${R.n} × ${L.m} = ${R.n * L.m}`, `${R.n * L.m} ${MINUS} ${R.have} = ${L.need}`]) + (d ? verd("eq", `The mean went ${d > 0 ? "up" : "down"} by ${Math.abs(d)}, so the missing tower went ${d > 0 ? "up" : "down"} by ${Math.abs(d) * R.n}: ${Math.abs(d) === 1 ? "one" : Math.abs(d)} for each of the ${R.n} towers.`) : note("Change the mean. What happens to the missing tower?"))); }
    }
    /* tab 5: the clues */
    if(q.tab === 5 && R.kind === "fit"){
      const clues = (v, now) => { const done = v && v.every(x => x != null), s = done ? statsOf(v) : null; return `<div class="clues">${R.cl.map(([a, x]) => { const y = s ? clueVal(s, a) : null, ok = s && y != null && Math.abs(y - x) < 1e-9; return `<div class="${s ? ok ? "y" : "n" : now === a ? "now" : ""}"><b>${s ? ok ? "✓" : "✗" : "•"}</b><span>The ${CLN[a]} is ${vs(x)}${s && !ok ? `<i>yours: ${a === "mode" ? modesT(s.modes) : ns(s[a])}</i>` : ""}</span></div>`; }).join("")}</div>`; };
      const P = R.plan, pi = P.findIndex(p => p.id === id);
      if(id === "clue") side(ask("What could the five marks have been?") + clues(null));
      else if(id === "ptry"){ const T = tryOf(), ok = T.every(x => x != null) && fits(T, R.cl); side(ask("Make five marks that fit") + clues(T) + (ok ? verd("eq", "Your marks fit every clue.") : "") + (T.some(x => x != null) ? btns(chip("clr5", "", "Start again")) : "")); }
      else if(pi >= 0) side(ask(P[pi].t) + clues(null, { mid:"med", mode:"mode", ends:"range", tot:"mean" }[id]) + (id === "fill" ? why("Anything that doesn't break a clue") : ""));
      else if(id === "chk") side(ask(`${R.sol.join(", ")}`) + clues(R.sol));
      else if(id === "pmany") side(ask("Is this the only answer?") + stack("pmany", manyOpts(R).map(o => o[0])));
      else if(id === "many") side(R.other ? ask(R.other.join(", ")) + clues(R.other) + note(`One of ${vs(R.sols.length)} lists that fit`) : ask("The only list that fits") + clues(R.sol));
      else if(id === "live"){ const T = tryOf(), L = S.live, s = T.every(x => x != null) ? sortN(T).join(", ") : "", ok = s && fits(T, R.cl); if(ok && !L.found.includes(s)) L.found.push(s); side(ask("Find another one") + clues(T) + (ok ? verd("eq", s === R.sol.join(", ") ? "That is the one we built. Can you find a different one?" : "That fits too.") : "") + (L.found.length ? note(`Found ${L.found.length} of ${vs(R.sols.length)}`) : "") + (T.some(x => x != null) ? btns(chip("clr5", "", "Start again")) : "")); }
    }
    return out;
  }

  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    /* a line that stays the same from one step to the next stays put */
    const was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [];
    ovFor(k).forEach(o => { const p = was.find(w => w.key === o.key && (w.html === o.html || o.place === KIND_SIDE)); want.push(p ? [prog < .5 ? p : o, 1] : [o, seg(prog, .35, 1)]); });
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        const rng = el.querySelector("input[type=range]");
        if(rng && document.activeElement === rng && S.drag == null){
          /* keep the slider being used: only the parts marked data-dyn change */
          const t = document.createElement("div"); t.innerHTML = o.html; const nw = t.querySelectorAll("[data-dyn]");
          el.querySelectorAll("[data-dyn]").forEach((d, i) => { if(nw[i] && d.innerHTML !== nw[i].innerHTML) d.innerHTML = nw[i].innerHTML; });
        }
        else { el.innerHTML = o.html; el.dataset.sig = o.html; }
      }
      let style;
      const sideToo = G.wide, lw = G.W - G.cw - u * 1.2;
      if(o.place === KIND_TOP) style = sideToo ? `left:${(lw / 2 + u * .2).toFixed(0)}px;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(lw - 8, 900).toFixed(0)}px;` : `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      if(o.place === KIND_AT) style = `left:${o.at.l.toFixed(0)}px;top:${o.at.t.toFixed(0)}px;width:${o.at.w.toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
      /* a card taller than its room is drawn a little smaller */
      if((o.place === KIND_SIDE || (o.at && o.at.h)) && el.firstElementChild){ const c = el.firstElementChild, mx = o.at ? o.at.h : G.wide ? G.H - u * .9 : G.H * .5 - u * .5, kb = o.html.length + "@" + G.H + "x" + G.W + "/" + Math.round(o.at ? o.at.h : 0), key = kb + (c.style.zoom ? 1 : 0); if(el.dataset.fit !== key){ c.style.zoom = ""; const h = el.offsetHeight, z = Math.min(1, mx / h, c.clientWidth / Math.max(1, c.scrollWidth)); if(z < .995) c.style.zoom = (z * .99).toFixed(3); el.dataset.fit = kb + (c.style.zoom ? 1 : 0); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = null; },
      get $(){ return $; },
      get ALL5(){ return ALL5; },
      get ANSL(){ return ANSL; },
      get ANSM(){ return ANSM; },
      get CAT(){ return CAT; },
      get CATI(){ return CATI; },
      get CC(){ return CC; },
      get CLN(){ return CLN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CSETS(){ return CSETS; },
      get D2R(){ return D2R; },
      get DAYS(){ return DAYS; },
      get DEFQ(){ return DEFQ; },
      get DOT(){ return DOT; },
      get DOTI(){ return DOTI; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FOUR(){ return FOUR; },
      get G(){ return G; },
      get GKN(){ return GKN; },
      get HB(){ return HB; },
      get HBD(){ return HBD; },
      get HBF(){ return HBF; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KC8(){ return KC8; },
      get KD(){ return KD; },
      get KF(){ return KF; },
      get KINDS(){ return KINDS; },
      get KIND_AT(){ return KIND_AT; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LIN(){ return LIN; },
      get LINI(){ return LINI; },
      get MAKER(){ return MAKER; },
      get MC(){ return MC; },
      get MCL(){ return MCL; },
      get MEANC(){ return MEANC; },
      get MEDC(){ return MEDC; },
      get MINUS(){ return MINUS; },
      get MIXW(){ return MIXW; },
      get MN(){ return MN; },
      get MODEC(){ return MODEC; },
      get MW(){ return MW; },
      get NAMES(){ return NAMES; },
      get NOC(){ return NOC; },
      get NOCAN(){ return NOCAN; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OKC(){ return OKC; },
      get OVS(){ return OVS; },
      get PK(){ return PK; },
      get PRESS(){ return PRESS; },
      get QUIZ5(){ return QUIZ5; },
      get RNGC(){ return RNGC; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get ST5(){ return ST5; },
      get STEM(){ return STEM; },
      get STEMI(){ return STEMI; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get TABS(){ return TABS; },
      get TOP3(){ return TOP3; },
      get TOW(){ return TOW; },
      get TOWI(){ return TOWI; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get WANTS(){ return WANTS; },
      get WL(){ return WL; },
      get WORDS(){ return WORDS; },
      get XB(){ return XB; },
      get XS11(){ return XS11; },
      get add2(){ return add2; },
      get all5(){ return all5; },
      get andJ(){ return andJ; },
      get atS(){ return atS; },
      get axis3(){ return axis3; },
      get axisS(){ return axisS; },
      get badgeS(){ return badgeS; },
      get barGeo(){ return barGeo; },
      get barNum(){ return barNum; },
      get bars(){ return bars; },
      get baseS(){ return baseS; },
      get bbox(){ return bbox; },
      get beamS(){ return beamS; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byId(){ return byId; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardWrap(){ return cardWrap; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get clueT(){ return clueT; },
      get clueVal(){ return clueVal; },
      get cnt(){ return cnt; },
      get colOf(){ return colOf; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get cubeS(){ return cubeS; },
      get cum(){ return cum; },
      get dbl(){ return dbl; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get diff(){ return diff; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get dots5(){ return dots5; },
      get ease(){ return ease; },
      get eqOf(){ return eqOf; },
      get esc(){ return esc; },
      get evenSteps(){ return evenSteps; },
      get exact2(){ return exact2; },
      get f1(){ return f1; },
      get fitGeo(){ return fitGeo; },
      get fitPlan(){ return fitPlan; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get fits(){ return fits; },
      get frame(){ return frame; },
      get freshAll(){ return freshAll; },
      get freshLine(){ return freshLine; },
      get gcd(){ return gcd; },
      get graphS(){ return graphS; },
      get growS(){ return growS; },
      get hdlS(){ return hdlS; },
      get heads(){ return heads; },
      get hitQ(){ return hitQ; },
      get htm(){ return htm; },
      get htmT(){ return htmT; },
      get humps(){ return humps; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get itemsOf(){ return itemsOf; },
      get keysOf(){ return keysOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lc1(){ return lc1; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levCubes(){ return levCubes; },
      get levLine(){ return levLine; },
      get levelMap(){ return levelMap; },
      get listT(){ return listT; },
      get live1(){ return live1; },
      get live2(){ return live2; },
      get live3(){ return live3; },
      get live4(){ return live4; },
      get liveM(){ return liveM; },
      get liveV(){ return liveV; },
      get lnS(){ return lnS; },
      get makeAll(){ return makeAll; },
      get makeCounts(){ return makeCounts; },
      get makeFit(){ return makeFit; },
      get makeLine(){ return makeLine; },
      get makeQ(){ return makeQ; },
      get makeStack(){ return makeStack; },
      get makeTow(){ return makeTow; },
      get manyOpts(){ return manyOpts; },
      get markG(){ return markG; },
      get maxOf(){ return maxOf; },
      get meanOf(){ return meanOf; },
      get meanWork(){ return meanWork; },
      get medOf(){ return medOf; },
      get mid(){ return mid; },
      get minOf(){ return minOf; },
      get modeL(){ return modeL; },
      get modesOf(){ return modesOf; },
      get modesT(){ return modesT; },
      get mtx(){ return mtx; },
      get mul2(){ return mul2; },
      get mwOf(){ return mwOf; },
      get nameOf(){ return nameOf; },
      get needFor(){ return needFor; },
      get newGoal(){ return newGoal; },
      get newSeed(){ return newSeed; },
      get niceScale(){ return niceScale; },
      get niceUnit(){ return niceUnit; },
      get norm(){ return norm; },
      get ns(){ return ns; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get optsOf(){ return optsOf; },
      get ord(){ return ord; },
      get orderOf(){ return orderOf; },
      get ovFor(){ return ovFor; },
      get ownCubes(){ return ownCubes; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillFs(){ return pillFs; },
      get pillS(){ return pillS; },
      get plain(){ return plain; },
      get plotA(){ return plotA; },
      get plotA0(){ return plotA0; },
      get prK(){ return prK; },
      get press(){ return press; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rangeOf(){ return rangeOf; },
      get rangeOpts(){ return rangeOpts; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rng(){ return rng; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc2L(){ return sc2L; },
      get sc3(){ return sc3; },
      get sc3L(){ return sc3L; },
      get sc4(){ return sc4; },
      get sc5f(){ return sc5f; },
      get sc5m(){ return sc5m; },
      get sceneAt(){ return sceneAt; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideSum(){ return sideSum; },
      get sinD(){ return sinD; },
      get solutions(){ return solutions; },
      get sortN(){ return sortN; },
      get stackGeo(){ return stackGeo; },
      get statsOf(){ return statsOf; },
      get stepsAll(){ return stepsAll; },
      get stepsFit(){ return stepsFit; },
      get stepsLine(){ return stepsLine; },
      get stepsMiss(){ return stepsMiss; },
      get stepsShare(){ return stepsShare; },
      get stepsStack(){ return stepsStack; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get sumT(){ return sumT; },
      get surplus(){ return surplus; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tallyOf(){ return tallyOf; },
      get tickList(){ return tickList; },
      get ticks(){ return ticks; },
      get tileFs(){ return tileFs; },
      get tileS(){ return tileS; },
      get times(){ return times; },
      get tipOf(){ return tipOf; },
      get titleS(){ return titleS; },
      get towGeo(){ return towGeo; },
      get tries(){ return tries; },
      get tryOf(){ return tryOf; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txWmax(){ return txWmax; },
      get uit(){ return uit; },
      get uniq(){ return uniq; },
      get valOf(){ return valOf; },
      get valT(){ return valT; },
      get visLen(){ return visLen; },
      get vline(){ return vline; },
      get vs(){ return vs; },
      get wordN(){ return wordN; },
      get wrapT(){ return wrapT; },
      get z0(){ return z0; },
      get zeroI(){ return zeroI; }
  };
})(HOOK);

/* @WS@ (the worksheets' banks start here) */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const vsN = x => { const r = Math.round(x * 100) / 100; return String(r).replace("-", "−"); };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ [a, b] = [b, a % b]; } return a || 1; };
/* maths as HTML: letters in italics, a fraction stacked */
const XV = `<i class="mv cUnk">x</i>`;
const KV = `<i class="mv cK">k</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const PTN = s => `<span class="ptN">${s}</span>`;               /* a point's name: upright capitals, as on the board */
const TRI = s => `<span class="nw">△${PTN(s)}</span>`;
const ANGN = s => `<span class="nw">∠${PTN(s)}</span>`;
const SIDEN = s => `<span class="nw">${PTN(s)}</span>`;
const DEG = v => `${vsN(v)}°`;
const NAMEQ = nm => nm;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* a name stays with its sign */
const NB = t => String(t).replace(/ ([=∥⊥]) /g, "\u00a0$1\u00a0");

/* =====================================================================
   THE TOOL'S OWN PICTURES, DRAWN SMALL: the tool's board for a question
   at one step (as its question card does), so the picture on the card is
   the picture the model starts from. The engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   o: maskV, scn: what it hides, as if it were the model before checking;
   over(E): something drawn on top (the angles a student can click)
   ===================================================================== */
/* the steps a model shows, out of the tool's own: the question's own graph (or the path) alone first, then only[].
   A step left out counts as done once a later one is reached, so a graph that is shown finished is finished */
function arrange(E0, m){
  const st = E0.ST, all = st.slice(), keep = [all[0]], only = m.only || [], by = id => all.find(s => s.id === id);
  if(m.fig) keep.push(Object.assign({}, m.figAt ? by(m.figAt) : { id:"fig", dur:500 }, { t:m.figT || (m.fig === "path" ? "The path" : "The graph"), tip:m.tip || "", w:[] }));
  all.forEach(s => { if(only.includes(s.id) && s !== all[0]) keep.push(s); });
  st.length = 0; keep.forEach(s => st.push(s)); const I = E0.IDX; Object.keys(I).forEach(k => delete I[k]); keep.forEach((s, i) => { I[s.id] = i; });
  all.forEach((s, j) => { if(I[s.id] != null) return; const nx = all.slice(j).find(z => keep.includes(z) || (m.figAt && z.id === m.figAt)); if(nx) I[s.id] = I[nx.id]; });
}
let picDirty = false;
const TRANSIENT = { live:null, drag:null, tw:null };
const MODELSET = { pred:false };
/* en: which engine ("wt", "wm", "wc") */
function ePic(en, mq, R, stepId, o){
  o = o || {};
  const E0 = ENG[en], S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, MODELSET);
  S.q = mq; S.R = R || E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
  const W = o.W || 460, H = o.H || 270;
  const keepMQ = MQ; MQ = { settled:!!o.settled, maskV:o.maskV || null, scn:o.scn || null, scn2:o.scn || null };
  let out = "", over = "";
  try{
    E0.buildSteps(); arrange(E0, { fig:"fig", figAt:o.stepId || null, only:[] }); if(o.stepId) stepId = o.stepId;
    const k = stepId && E0.IDX[stepId] != null ? E0.IDX[stepId] : 0;
    Object.assign(G, { W, H, u:o.u || 14, wide:false, e:1, fo:0 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = Array.from({ length:40 }, () => []);
    ePic.sp = sp;
    sp.forEach(s => { if(s.t === "hdl") return; const h = E0.renderSprite(s); if(h) L[clamp(Math.round(s.z == null ? 1 : s.z), 0, 39)].push(h); });
    out = L.map(a => a.join("")).join("");
    if(o.over) over = o.over(E0);
  } catch(e){ if(window.__ADQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG);
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad, x0 = Math.max(-20, bb.x - m), y0 = Math.max(-20, bb.y - m); vb = [x0, y0, Math.min(W + 20, bb.x + bb.width + m) - x0, Math.min(H + 20, bb.y + bb.height + m) - y0].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic each" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figure for this question")}">${out}${over}</svg>`;
}

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma or a narrow space for
   thousands, an ≈ or = in front, a unit after and a real minus are all
   fine; a scale factor can be a fraction (3/2), a mixed number (1 1/2,
   1½) or a decimal; a scale can be typed as 1 : 200 or just 200.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|°|degrees?|times|students?|people|birds?|shells?|stickers?|fish|goals?|eggs?|laps?|minutes?|seconds?|years?|runs?|sultanas?|litres?|pages?|beats?|°C|books?|trees?|drinks?|cans?|hours?|games?|plants?|days?|apples?|seedlings?|beats?|kL|marks?|dots?|percent|%)$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=|∠?[A-Z]{2,3}\s*=)\s*/i, "").replace(/^\$/, "").replace(/^×\s*/, "");
  if(!s) return { err:"empty" };
  /* a scale typed whole: 1 : 200 (or 1:200) */
  const sc = s.match(/^1\s*:\s*([\d.,\s\u00a0\u2009\u202f]+)$/);
  if(sc) s = sc[1];
  /* a unit after it, then thousands separators */
  let unit = "";
  const um = s.match(UNIT_RE); if(um){ unit = um[0]; s = s.slice(0, -unit.length).trim(); }
  s = s.replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1");
  /* a vulgar fraction, alone or after a whole number: 1½ */
  const vm = s.match(/^(-?\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if(vm){ const [n, d] = VULG[vm[2]], w = vm[1] === "" || vm[1] === "-" ? 0 : Math.abs(parseInt(vm[1], 10)), sg = vm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; }
  /* a mixed number: 1 1/2 */
  const mm = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mm){ const w = Math.abs(parseInt(mm[1], 10)), n = +mm[2], d = +mm[3]; if(d){ const sg = mm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; } }
  /* a fraction: 3/2 */
  const fm = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if(fm){ const a = parseFloat(fm[1]), b = parseFloat(fm[2]); if(b) return { x:a / b, frac:true, fn:a, fd:b, dpW:9, str:s, unit }; return { err:"num" }; }
  s = s.replace(/\s+/g, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 7 or 4.5.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", gp:"Choose one for every part, then check." };
/* =====================================================================
   THE PIECES OF A QUESTION
   t: mc   one choice                         two  a choice, then the reason or the evidence for it
      cf   things to sort                     num  numbers to type
      dz   something to do on a number line, or a tower to drag (c5_pics.js)
      tap  parts of a graph to tap            gp   a sentence built from choices
   m0: the model before checking (never the answer: the question's own data before anything is worked out, or a WORKED EXAMPLE
       with other data)
   m1: the model after checking: the tool's own steps for this question
   ===================================================================== */
const own = f => typeof f === "function" ? f : () => f;
function item(cat, q, s, o){ return Object.assign({ cat, q, steps:[Object.assign({ cat, first:null, last:false, tries:0, nudges:0 }, s, { why:own(s.why || "") })] }, o || {}); }
const opt = (h, ok, why) => ({ h, ok:!!ok, why:why || "" });
/* the options once each, the right one kept, in a new order */
function optsOf(L, n){ const seen = new Set(), out = []; L.filter(o => o.ok).concat(shuffle(L.filter(o => !o.ok))).forEach(o => { const k = String(o.h).replace(/<[^>]+>/g, ""); if(!seen.has(k)){ seen.add(k); out.push(o); } }); return out.slice(0, n || 9); }
const mcS = (L, why, o) => Object.assign({ t:"mc", opts:(o && o.keep) ? L : shuffle(L), sel:null, why }, o || {});
/* a choice (A) and what goes with it: B(i) is what is asked once choice i is made. B's options are kept, so they never move */
const twoS = (A, B, why, o) => Object.assign({ t:"two", opts:A, sel:null, B, bs:{}, bsel:null, btap:[], why }, o || {});
const bOf = s => s.sel == null ? null : s.bs[s.sel] || (s.bs[s.sel] = s.B(s.sel));
const numS = (rows, why) => ({ t:"num", rows, vals:rows.map(() => ""), why });
const cfS = (rows, labs, why, o) => Object.assign({ t:"cf", rows, labs, picks:{}, why }, o || {});
/* a sentence in parts: rows of { pre, opts:[opt(...)], post }; every part has to be right */
const gpS = (rows, why, o) => Object.assign({ t:"gp", rows, picks:{}, why }, o || {});
const dzS = (d, why, o) => Object.assign({ t:"dz", dz:d, a:dzNew(d), touched:false, why }, o || {});
/* m: how many parts to tap (one, unless it says so) */
const tapS = (right, why, o) => Object.assign({ t:"tap", right, m:right.length, btap:[], why }, o || {});

/* ---------------- data on the card ---------------- */
const SRC = c => c ? `<span class="srcL">Source: ${c} (made-up data)</span>` : "";
const freqT = (h1, L, h2, F, o) => `<div class="tabW"><table class="dTab"><tr><th>${h1}</th>${L.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${h2}</th>${F.map(x => `<td class="v">${x}</td>`).join("")}</tr></table></div>`;
const listT = L => `<div class="lst">${L.map(x => `<span>${x}</span>`).join("")}</div>`;
const sayN = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;

/* ---------------- a part of a graph to tap: on the card and on the board ---------------- */
/* E.g the engine that drew it, with its parts in G.els */
function tapSVG(els, on, mk, labs){
  return (els || []).map(e => {
    const c = `tapP${on.includes(e.id) ? " on" : ""}${mk && mk[e.id] ? " " + mk[e.id] : ""}`, a = `data-tap="${e.id}" tabindex="0" role="button" aria-pressed="${on.includes(e.id)}" aria-label="${esc(labs && labs[e.id] || "part " + (e.id + 1))}"`;
    if(e.sec){ const [p, q] = e.sec.map(x => x * 2 * Math.PI), P = t => `${n1(e.cx + e.r * Math.sin(t))} ${n1(e.cy - e.r * Math.cos(t))}`; return `<path class="${c}" ${a} d="M${n1(e.cx)} ${n1(e.cy)}L${P(p)}A${n1(e.r)} ${n1(e.r)} 0 ${q - p > Math.PI ? 1 : 0} 1 ${P(q)}Z"/>`; }
    return `<rect class="${c}" ${a} x="${n1(e.x + 1)}" y="${n1(e.y)}" width="${n1(e.w - 2)}" height="${n1(e.h)}" rx="7"/>`;
  }).join("");
}

/* ---------------- the models ---------------- */
/* the question's own graph, alone at first (tab: the tool's tab; only: the steps that follow) */
const model = (eng, mq, only, o) => Object.assign({ eng, mq, only }, o || {});

/* ---------------- one of the tool's datasets, tried until it fits ---------------- */
function trying(f, ok, n){ for(let t = 0; t < (n || 60); t++){ const x = f(); if(x && (!ok || ok(x))) return x; } return null; }
/* the statistics, from whichever tool is here */
const STE = ENG.wt || ENG.wm || ENG.wc, statsOf = v => STE.statsOf(v), nsV = x => STE.ns(x), andN = L => STE.andJ(L.map(x => V(x)));
const MNAME = { mean:"mean", med:"median", mode:"mode", range:"range" }, valOf = (s, k) => k === "mode" ? (s.modes.length === 1 ? s.modes[0] : null) : s[k];
/* what each measure is, for the wrong choices */
const ISA = { mean:"That is the mean: the total, shared out equally.", med:"That is the median: the middle value, in order.", mode:"That is the mode: the value that turns up the most.", range:"That is the range: how far it is from one end to the other." };
/* slips: a wrong answer that comes from a known mistake, and what to say about it */
const slipsOf = L => L.filter(x => x[0] != null && isFinite(x[0])).map(([x, msg]) => ({ x:r10(x), msg }));
const rd1 = x => Math.round(x * 10) / 10;
const ordK = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const LV = ["sweet", "mild", "medium", "spicy"], lvN = l => LV.indexOf(l);
const lc1K = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
/* =====================================================================
   THINGS TO DO ON THE SCREEN (Jeff, 24 Dec 2026: students build a set of
   data that fits the clues). The same pictures, empty or filled in, go on
   the worksheets.
   d.k  bd   dots to put on a number line: d.n of them, or up to d.max more beside d.fixed; d.clues to fit (any right answer counts)
        bal  a triangle to drag to where the data balance (the mean), or a line to drag to the middle (the median)
        tw   towers of cubes, one of them to drag to its height
   s.a  bd: the student's values, in the order they were put down   bal: a number   tw: a number
   ===================================================================== */
const PH = () => typeof innerWidth === "number" && innerWidth <= 700;
const dzWide = d => d.W || (PH() ? 344 : 540);
const DZOK = "#16a34a", DZNO = "#dc2626", DZINK = "#0f172a", DZMEAN = "#ea580c", DZMED = "#15803d", DZB = "#2563eb", DZOWN = "#db2777";
const TWC = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#a16207", "#db2777"], TWF = ["#bfdbfe", "#fed7aa", "#ddd6fe", "#99f6e4", "#fde68a", "#fbcfe8"];
const n1 = x => Math.round(x * 10) / 10;
const dzNum = v => { const r = r10(v); return Math.abs(r) >= 10000 ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : V(r); };
const dzT = (x, y, t, o) => { o = o || {}; return `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || "middle"}" font-size="${o.fs || 13}" font-weight="${o.w || 700}" fill="${o.c || DZINK}"${o.cls ? ` class="${o.cls}"` : ""}${o.halo ? ` paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"` : ""}>${t}</text>`; };
const dzL = (a, b, c, e, col, w, x) => `<path d="M${n1(a)} ${n1(b)}L${n1(c)} ${n1(e)}" stroke="${col || DZINK}" stroke-width="${w || 1}" fill="none" stroke-linecap="round"${x || ""}/>`;
const dzR = (x, y, w, h, f, c, sw, x2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzC = (x, y, r, f, c, sw, x2) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzFit = (t, w, fs) => Math.min(fs, Math.max(8.5, w / Math.max(1, String(t).length * .56)));
const sortA = a => a.slice().sort((x, y) => x - y);
/* how many at each value */
const stackOf = L => { const m = new Map(); L.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; };
const DIRT = { up:"goes up", down:"goes down", same:"stays the same" };

/* ---------------- where everything goes ---------------- */
function dzGeo(d){
  const W = dzWide(d), g = { W, k:d.k };
  if(d.k === "tw"){
    const n = d.v.length, top = d.top; g.H = d.H || 292; g.y0 = g.H - 32; g.yt = 32; g.c = Math.min((g.y0 - g.yt) / top, (W - 40) / n * .62, 30); g.slot = Math.min((W - 24) / n, g.c * 2.5 + 14); g.x = W / 2 - g.slot * n / 2; g.X = i => g.x + g.slot * (i + .5); g.Y = v => g.y0 - v * g.c; g.V = y => (g.y0 - y) / g.c;
    return g;
  }
  const n = Math.round((d.hi - d.lo) / (d.st || 1)) + 1, st = d.st || 1; g.n = n; g.slot = Math.min(56, (W - 24) / n); g.w = g.slot * n; g.x = (W - g.w) / 2; g.X = v => g.x + g.slot * ((v - d.lo) / st + .5); g.V = x => ((x - g.x) / g.slot - .5) * st + d.lo;
  const most = d.k === "bd" ? Math.max(d.rows || 0, ...[0, ...stackOf(d.fixed || []).values()].map(c => c + (d.k === "bd" ? Math.min(3, d.n || d.max || 2) : 0))) : Math.max(...stackOf(d.v).values());
  const top = d.k === "bd" ? (d.bare ? 8 : 34) : 24, bot = d.k === "bal" && d.what !== "med" ? 88 : 46;
  g.r = Math.min(11, g.slot * .4); g.rows = most; g.H = d.H || Math.max(150, top + bot + (most + .6) * g.r * 2.12 + (d.title ? 22 : 0)); g.y0 = g.H - bot; g.top = top + (d.title ? 22 : 0);
  g.r = Math.min(g.r, (g.y0 - g.top) / (most + .5) / 2.12); g.Yd = j => g.y0 - 7 - g.r - j * g.r * 2.12;
  return g;
}
const dzNew = d => d.k === "bd" ? [] : d.k === "tw" ? 0 : d.lo;
const dzAns = d => d.k === "bd" ? d.sol.slice() : d.ans;
const dzAll = (d, a) => (d.fixed || []).concat(a || []);

/* ---------------- the picture ---------------- */
/* o.done: nothing to drag; o.key: draw the right answer; o.ok: it was right; o.paper: for the worksheet */
function dzSVG(d, a, o){
  o = o || {}; const g = dzGeo(d), W = g.W, H = g.H, live = !o.done && !o.paper; let b = "", t = "";
  const line = () => { const every = g.slot >= (d.hi >= 100 ? 26 : 19) ? 1 : g.slot >= 10 ? 2 : 5; const bm = d.k === "bal" && d.what !== "med"; if(bm) b += dzR(g.x - 6, g.y0, g.w + 12, 28, "#f1f5f9", "#475569", 2.2, ' rx="3"'); else b += dzL(g.x - 4, g.y0, g.x + g.w + 4, g.y0, DZINK, 2.4); for(let i = 0; i < g.n; i++){ const v = r10(d.lo + i * (d.st || 1)), x = g.X(v); b += dzL(x, bm ? g.y0 : g.y0 - 4, x, bm ? g.y0 + 6 : g.y0 + 4, DZINK, 1.7); if(i % every === 0) b += dzT(x, g.y0 + (bm ? 22 : 21), dzNum(v), { fs:every > 1 ? 13 : dzFit(dzNum(v), g.slot - 3, 14.5), w:750 }); } if(d.x && !o.noNames) b += dzT(W / 2, g.y0 + (bm ? 80 : 40), d.x, { fs:dzFit(d.x, W - 30, 13), w:700, c:"#334155" }); if(d.title) b += dzT(W / 2, 16, d.title, { fs:dzFit(d.title, W - 20, 14.5), w:800 }); };
  if(d.k === "bd"){
    const F = d.fixed || [], A = a || [], m = new Map(), need = d.n || 0; line();
    if(!o.paper) b += dzT(W / 2, g.top - 14, A.length ? `${F.length ? "You added" : "Your values"}: ${sortA(A).map(dzNum).join(", ")}${need ? ` (${A.length} of ${need})` : ""}` : need ? `Put in ${wordN(need)} dots` : "Tap to add a dot", { fs:15, w:800, c:A.length ? "#be185d" : "#64748b" });
    /* somewhere to tap: a column above every number */
    if(live) for(let i = 0; i < g.n; i++){ const v = r10(d.lo + i * (d.st || 1)); b += `<rect class="dzHit col" data-v="${v}" x="${n1(g.X(v) - g.slot / 2)}" y="${n1(g.top)}" width="${n1(g.slot)}" height="${n1(g.H - g.top)}" fill="transparent" tabindex="0" role="button" aria-label="${dzNum(v)}: ${A.filter(x => x === v).length} of your dots here. Enter adds one, Delete takes one off."/>`; }
    sortA(F).forEach(v => { const j = m.get(v) || 0; m.set(v, j + 1); b += dzC(g.X(v), g.Yd(j), g.r, "#94a3b8"); });
    A.forEach((v, i) => { const j = m.get(v) || 0; m.set(v, j + 1); t += dzC(g.X(v), g.Yd(j), g.r, o.ok ? DZOK : o.paper ? DZINK : DZOWN, "#fff", 1.4, live ? ` class="dzDot" data-dot="${i}"` : ""); });
  }
  if(d.k === "bal"){
    line(); const m = new Map(), med = d.what === "med"; sortA(d.v).forEach(v => { const j = m.get(v) || 0; m.set(v, j + 1); b += dzC(g.X(v), g.Yd(j), g.r, DZB); });
    const tri = (v, c, dash) => { const x = g.X(v); return med ? dzL(x, g.top - 6, x, g.y0 + 5, c, 3.4, dash ? ' stroke-dasharray="7 5"' : "") : `<path d="M${n1(x)} ${n1(g.y0 + 30)}l13 24h-26z" fill="${dash ? "#fff" : c}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"${dash ? ' stroke-dasharray="5 4"' : ""}/>`; };
    if(o.key){ t += tri(d.ans, DZOK, !o.ok); if(!o.ok) t += dzT(clamp(g.X(d.ans), 40, W - 40), med ? g.top - 10 : g.y0 + 68, `${med ? "median" : "mean"} ${d.ansT}`, { c:"#15803d", w:850, halo:true, fs:14 }); }
    if(!o.paper && !(o.key && o.ok)) t += tri(a == null ? d.lo : a, med ? DZMED : DZMEAN);
    if(live) t += `<rect class="dzHit" data-dz="0" x="${n1(g.X(a) - 24)}" y="${n1(med ? g.top - 12 : g.y0 + 20)}" width="48" height="${n1(med ? g.y0 - g.top + 22 : 46)}" fill="transparent" tabindex="0" role="slider" aria-label="${med ? "The middle of the data" : "The balance point"}" aria-valuemin="${d.lo}" aria-valuemax="${d.hi}" aria-valuenow="${a}"/>`;
  }
  if(d.k === "tw"){
    const c = g.c, box = (i, j, f, s, x) => dzR(g.X(i) - c / 2, g.Y(j + 1) + .6, c, c - 1.2, f, s, 1.6, ` rx="${n1(c * .16)}"${x || ""}`);
    b += dzL(g.x - 2, g.y0, g.x + g.slot * d.v.length + 2, g.y0, DZINK, 2.4);
    d.v.forEach((h0, i) => { const h = i === d.miss ? (o.paper ? (o.key ? d.ans : 0) : a || 0) : h0, col = i === d.miss ? (o.ok ? DZOK : DZOWN) : TWC[i % 6], f = i === d.miss ? (o.ok ? "#bbf7d0" : "#fbcfe8") : TWF[i % 6];
      for(let j = 0; j < h; j++) b += box(i, j, o.paper ? "#fff" : f, o.paper ? "#334155" : col);
      if(i === d.miss){ if(o.key && !o.ok) for(let j = 0; j < d.ans; j++) t += box(i, j, "rgba(22,163,74,.12)", DZOK, ' stroke-dasharray="5 4"'); if(!h && !o.key) b += dzR(g.X(i) - c / 2, g.Y(3), c, c * 3, "none", "#94a3b8", 1.6, ` rx="${n1(c * .16)}" stroke-dasharray="5 4"`) + dzT(g.X(i), g.Y(1.5) + 6, "?", { fs:18, c:"#db2777", w:900 }); }
      if(h && !(i === d.miss && o.key && !o.ok)) b += dzT(g.X(i), g.Y(h) - 7, dzNum(h), { fs:14.5, w:800, c:i === d.miss ? "#be185d" : DZINK });
      if(i === d.miss && o.key && !o.ok) t += dzT(g.X(i) + c * .5 + 5, g.Y(d.ans) + 14, dzNum(d.ans), { a:"start", fs:15, w:850, c:"#15803d", halo:true });
      b += dzT(g.X(i), g.y0 + 20, d.labs[i], { fs:dzFit(d.labs[i], g.slot - 2, 13.5), w:750 }); });
    if(live){ const x = g.X(d.miss), y = g.Y(a || 0); t += `<g class="dzKnob" pointer-events="none"><circle cx="${n1(x)}" cy="${n1(y)}" r="10" fill="#fff" stroke="${DZOWN}" stroke-width="2.6"/><path d="M${n1(x - 3.4)} ${n1(y - 1.8)}l3.400 -3.400 3.400 3.400M${n1(x - 3.4)} ${n1(y + 1.8)}l3.400 3.400 3.400 -3.400" fill="none" stroke="${DZOWN}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><rect class="dzHit" data-dz="0" x="${n1(x - g.slot / 2)}" y="${n1(g.yt - 26)}" width="${n1(g.slot)}" height="${n1(g.y0 - g.yt + 40)}" fill="transparent" tabindex="0" role="slider" aria-label="${esc(d.labs[d.miss])}: the height of the tower" aria-valuemin="0" aria-valuemax="${d.top}" aria-valuenow="${a || 0}"/>`; }
  }
  return `<svg class="dz${live ? " live" : ""}" data-k="${d.k}" viewBox="0 0 ${W} ${n1(H)}" data-vw="${W}" data-vh="${n1(H)}" role="${live ? "group" : "img"}" aria-label="${esc(d.title || d.x || "A picture of the data")}">${b}${t}</svg>`;
}

/* ---------------- dragging, tapping, keys ----------------
   every change redraws the picture; the pointer is followed on the window, so a redraw never drops a drag */
function dzBind(host, s, changed){
  const d = s.dz, svg = () => host.querySelector("svg.dz"), st = d.st || 1;
  const redraw = f => { host.innerHTML = dzSVG(d, s.a, s.o()); if(f != null){ const e = host.querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const m = svg().getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const done = () => { s.touched = true; changed(); }, full = () => s.a.length >= (d.n || d.max);
  const say = m => { const f = $("fb"); if(f && s.first === null) setPrompt(m, m ? "warn" : ""); };
  const colAt = x => { const g = dzGeo(d); return clamp(r10(Math.round((g.V(x) - d.lo) / st) * st + d.lo), d.lo, d.hi); };
  const track = (mv, up) => { const u = ev => { removeEventListener("pointermove", mv); removeEventListener("pointerup", u); removeEventListener("pointercancel", u); if(up) up(ev); }; addEventListener("pointermove", mv); addEventListener("pointerup", u); addEventListener("pointercancel", u); };
  const FULL = () => d.n ? `That is all ${wordN(d.n)} dots. Drag a dot to move it, or tap it to take it off.` : `You can add ${wordN(d.max)} at most. Drag a dot to move it, or tap it to take it off.`;
  host.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e);
    if(d.k === "bd"){
      const dot = e.target.closest && e.target.closest("[data-dot]"), col = e.target.closest && e.target.closest("[data-v]"); if(!dot && !col) return; e.preventDefault();
      let i = dot ? +dot.dataset.dot : -1, moved = false, fresh = false;
      if(!dot){ if(full()){ say(FULL()); return; } s.a.push(colAt(p[0])); i = s.a.length - 1; fresh = true; done(); say(""); redraw(); }
      track(ev => { const q = at(ev); if(!moved && Math.abs(q[0] - p[0]) < 5) return; moved = true; const v = colAt(q[0]); if(s.a[i] !== v){ s.a[i] = v; done(); redraw(); } }, () => { if(!moved && !fresh){ s.a.splice(i, 1); done(); say(""); redraw(); } });
      return;
    }
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h) return; e.preventDefault(); const g = dzGeo(d);
    const put = q => { const v = d.k === "tw" ? clamp(Math.round(g.V(q[1])), 0, d.top) : clamp(r10(Math.round(g.V(q[0]) / d.snap) * d.snap), d.lo, d.hi); if(v !== s.a){ s.a = v; done(); redraw(); } };
    const off = d.k === "bal" ? p[0] - g.X(s.a) : 0; if(d.k === "tw") put(p);
    track(ev => { const q = at(ev); put([q[0] - off, q[1]]); });
  });
  host.addEventListener("keydown", e => {
    const c = e.target.closest && e.target.closest("[data-v]"), h = e.target.closest && e.target.closest("[data-dz]");
    if(c && d.k === "bd"){
      const v = +c.dataset.v, f = `[data-v="${v}"]`;
      if(e.key === "ArrowLeft" || e.key === "ArrowRight"){ e.preventDefault(); const n = host.querySelector(`[data-v="${r10(v + (e.key === "ArrowLeft" ? -st : st))}"]`); if(n) n.focus({ preventScroll:true }); return; }
      if(e.key === "Enter" || e.key === " " || e.key === "ArrowUp"){ e.preventDefault(); e.stopPropagation(); if(full()){ say(FULL()); return; } s.a.push(v); done(); say(""); redraw(f); }
      else if(e.key === "Delete" || e.key === "Backspace" || e.key === "ArrowDown"){ e.preventDefault(); const i = s.a.lastIndexOf(v); if(i >= 0){ s.a.splice(i, 1); done(); say(""); redraw(f); } }
      return;
    }
    if(h){ const u = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key]; if(!u) return; e.preventDefault(); const v = d.k === "tw" ? clamp((s.a || 0) + u, 0, d.top) : clamp(r10(s.a + u * d.snap), d.lo, d.hi); if(v !== s.a){ s.a = v; done(); } redraw('[data-dz="0"]'); }
  });
}

/* ---------------- marking ---------------- */
function dzMark(s){
  const d = s.dz, a = s.a;
  if(!s.touched) return { invalid:{ bd:"Tap above the numbers to put the dots in first.", bal:d.what === "med" ? "Drag the green line first." : "Drag the orange triangle first.", tw:"Drag the pink tower up first." }[d.k] };
  if(d.k === "tw"){ const ok = a === d.ans; return { ok, marks:[ok], fix:ok ? null : d.fixT ? d.fixT(a) : "" }; }
  if(d.k === "bal"){ const ok = Math.abs(a - d.ans) <= d.tol + 1e-9; return { ok, marks:[ok], fix:ok ? null : d.fixT ? d.fixT(a) : "" }; }
  if(d.n && a.length < d.n) return { invalid:`Put in all ${wordN(d.n)} dots first. You have ${wordN(a.length)}.` };
  if(!a.length) return { invalid:"Tap above the numbers to add a dot first." };
  const mk = d.clues.map(c => !!c.ok(a, dzAll(d, a))), ok = mk.every(Boolean), i = mk.indexOf(false);
  return { ok, marks:mk, fix:ok ? null : d.clues[i].fix(a, dzAll(d, a)) };
}
/* the clues, as chips over the number line; ticked or crossed once it is checked */
const clueH = (d, mk) => d.clues ? `<div class="clues">${d.clues.map((c, i) => `<span class="clue${mk ? mk[i] ? " right" : " wrong" : ""}">${mk ? `<b>${mk[i] ? "✓" : "✗"}</b> ` : ""}${c.t}</span>`).join("")}</div>` : "";
/* =====================================================================
   WHAT'S TYPICAL?   the tool: ENG.wt
   The mean, median, mode and range. Before checking, the model is a
   WORKED EXAMPLE with other data; after checking the tool works this one
   out: towers that share, bars that line up, dots that stack.
   ===================================================================== */
const wtMk = (tab, kind, ok) => trying(() => ENG.wt.MAKER[tab](kind), ok, 300) || ENG.wt.MAKER[tab](kind);
const wtEx = (tab, kind, only, no, ok, o) => model("wt", wtMk(tab, kind, x => x.ctx !== no && (!ok || ok(x))), only, Object.assign({ view:"Worked example", ex:true }, o || {}));
const wtOwn = (q, only, o) => model("wt", q, only, Object.assign({ view:"This question" }, o || {}));
/* t: the title is in the question already, so the picture leaves it off */
const wtPic = (q, at, o) => ePic("wt", q, null, at || "fig", Object.assign({ stepId:at || null, W:PH() ? 380 : 440, H:270, u:PH() ? 13 : 14.5, pad:5, scn:o && o.t ? { skip:["gT", "gS"] } : null }, o || {}));
const SW = { share:["data", "share", "cut", "mean"], beam:["mean", "above", "beam"], med:["data", "sort", "pair", "med"], rng:["data", "sort", "range"], stack:["data", "stack", "mode"], miss:["clue", "total", "have", "miss", "chk"], fit:["clue", "mid", "mode", "ends", "tot", "fill", "chk"] };
const sumH = v => v.length <= 9 ? `${v.map(V).join(" + ")} = ${V(r10(v.reduce((a, b) => a + b, 0)))}` : `The ${v.length} values add to ${V(r10(v.reduce((a, b) => a + b, 0)))}`;
/* a frequency table from a set of values */
const tableOf = R => freqT(R.c.x, R.xs.map(V), `Number of ${R.c.who || "values"}`, R.xs.map(x => R.tally.get(x) || 0));
const unitOf = c => c.u || "";

/* ---------- the mean ---------- */
function tMean(lv){
  const n = lvN(lv);
  if(n <= 1){
    const kind = n === 0 ? "whole" : pick(["zero", "part", "part"]), q = wtMk(1, kind, x => x.v.length <= 5), R = ENG.wt.derive(q), c = R.c, zi = R.v.indexOf(0), z = zi >= 0 ? R.labs[zi] : "";
    return item("wt-mean", `${R.title}. What is the mean?`, numS([{ lab:"Mean", unit:c.of, ans:R.mean, slips:slipsOf([zi >= 0 ? [R.sum / (R.n - 1), `${z} has none, but ${/^Game|day$/.test(z) || c.id === "eggs" ? "it" : z} still counts. Share between ${R.n}, not ${R.n - 1}.`] : [null], [R.sum, `That is the total. Now share it between ${R.n}.`], [R.med, ISA.med], [R.range, ISA.range], [R.hi, "That is the tallest tower. If they share, the tall ones get shorter."]]) }],
      () => `${sumH(R.v)}, and ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}. Every tower would be ${V(R.mean)} cubes high.`), { pic:wtPic(q, "data", { t:1 }), m0:wtEx(1, kind, SW.share, q.ctx, x => x.v.length <= 5), m1:wtOwn(q, SW.share.concat(["above", "beam"])), key:"tm" + q.ctx });
  }
  if(n === 2){
    const q = wtMk(4, "list", x => x.v.length <= 10), R = ENG.wt.derive(q), c = R.c;
    return item("wt-mean", `${R.title}. What is the mean?${listT(R.v.map(V))}`, numS([{ lab:"Mean", unit:unitOf(c), ans:R.mean, slips:slipsOf([[R.med, ISA.med], [R.sum, `That is the total. Now divide by ${R.n}.`], [R.modes[0], ISA.mode], [rd1(R.sum / (R.n - 1)), `There are ${R.n} values. Count them again.`], [rd1(R.sum / R.kinds), `Some values turn up more than once. Divide by ${R.n}, not by how many different numbers there are.`], [Math.round(R.mean), "Close. Give the exact answer: it isn’t a whole number."]]) }],
      () => `The values add to ${V(R.sum)}, and there are ${R.n} of them: ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`), { m0:wtEx(4, "list", ["n", "mean"], q.ctx), m1:wtOwn(q, ["n", "mean"]), key:"tml" + q.ctx, calc:true });
  }
  const q = wtMk(4, "col", x => x.v.length >= 11), R = ENG.wt.derive(q), c = R.c, F = R.xs.map(x => R.tally.get(x) || 0), dm = R.xs.filter(x => R.tally.get(x)), md = dm.reduce((a, b) => a + b, 0) / dm.length;
  return item("wt-mean", `${c.title}, in a frequency table. What is the mean?${tableOf(R)}`, numS([{ lab:"Mean", ans:R.mean, slips:slipsOf([[rd1(R.sum / R.kinds), `Divide by how many values there are, ${R.n}, not by how many columns.`], [rd1(md), `Some values turn up more than once. Add every one of them: ${V(dm[0])} turns up ${wordN(R.tally.get(dm[0]))} time${R.tally.get(dm[0]) === 1 ? "" : "s"}, and so on.`], [rd1(R.n / R.xs.length), "That is the mean of the bottom row. The bottom row says how many times each value turns up."], [R.med, ISA.med], [R.modes[0], ISA.mode], [Math.round(R.mean), "Close. Give the answer to one decimal place."]]) }],
    () => `Multiply each value by how many times it turns up, then add: ${dm.map(x => `${R.tally.get(x)} × ${V(x)}`).join(" + ")} = ${V(R.sum)}. There are ${F.filter(Boolean).join(" + ")} = ${R.n} values, and ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`), { m0:wtEx(4, "col", ["n", "mean"], q.ctx), m1:wtOwn(q, ["n", "mean"], { fig:"fig", tip:"The same data as a column graph. A column’s height is how many times that value turns up." }), key:"tmt" + q.ctx, calc:true });
}

/* ---------- the median ---------- */
function tMed(lv){
  const n = lvN(lv);
  if(n <= 1){
    const kind = n === 0 ? "odd" : pick(["even", "even", "odd"]), q = wtMk(2, kind, x => n === 0 ? x.v.length <= 7 : kind === "even" ? x.v.length <= 8 : x.v.length === 9), R = ENG.wt.derive(q), c = R.c, h = R.h, a = R.s[h - 1], b = R.s[h], un = R.odd ? R.v[h] : r10((R.v[h - 1] + R.v[h]) / 2);
    return item("wt-med", `${R.title}, in the order they were collected. What is the median?${listT(R.v.map(V))}`, numS([{ lab:"Median", unit:unitOf(c), ans:R.med, slips:slipsOf([[un, "That is the middle of the list as it was collected. Put the values in order first."], !R.odd ? [a, `There are two values in the middle, ${V(a)} and ${V(b)}. Go halfway between them.`] : [null], !R.odd ? [b, `There are two values in the middle, ${V(a)} and ${V(b)}. Go halfway between them.`] : [null], [(R.lo + R.hi) / 2, "That is halfway between the two ends. The median is the middle value when they are in order."], [R.range, ISA.range]]) }],
      () => `In order: ${R.s.map(V).join(", ")}. ${R.odd ? `The middle one is ${V(R.med)}.` : `The two in the middle are ${V(a)} and ${V(b)}, and halfway between them is ${V(R.med)}.`}`), { m0:wtEx(2, kind, SW.med, q.ctx, x => x.v.length <= 7), m1:wtOwn(q, SW.med), key:"td" + q.ctx });
  }
  const kind = n === 2 ? pick(["dot", "stem"]) : pick(["col", "stem", "table"]), tb = kind === "table", q = wtMk(4, tb ? "col" : kind, x => n < 3 || x.v.length % 2 === 0 || x.v.length >= 13), R = ENG.wt.derive(q), c = R.c, D = R.items.med, dk = [...R.tally.keys()].sort((x, y) => x - y), dMed = dk.length % 2 ? dk[dk.length >> 1] : (dk[dk.length / 2 - 1] + dk[dk.length / 2]) / 2;
  return item("wt-med", tb ? `${c.title}, in a frequency table. What is the median?${tableOf(R)}` : `What is the median?`, numS([{ lab:"Median", unit:unitOf(c), ans:R.med, slips:slipsOf([[dMed, "That is the middle of the different numbers. Count every value, including the ones that turn up again."], [r10((R.lo + R.hi) / 2), "That is halfway between the two ends. Count in from the end instead."], [R.modes[0], ISA.mode], [R.mean, ISA.mean]].concat(kind === "stem" ? [[R.med % 10, "That is only the leaf. Put it with its stem."]] : [])) }], () => D.why),
    Object.assign({ m0:wtEx(4, tb ? "col" : kind, ["n", "med"], q.ctx), m1:wtOwn(q, ["n", "med"]), key:"tdg" + q.ctx, calc:n > 1 }, tb ? {} : { pic:wtPic(q) }));
}

/* ---------- the mode ---------- */
function tMode(lv){
  const n = lvN(lv), kind = n === 0 ? pick(["one", "one", "two"]) : n === 1 ? pick(["two", "one"]) : n === 2 ? pick(["two", "many"]) : "many", q = wtMk(3, kind), R = ENG.wt.derive(q), labs = R.xs.map(V), right = R.modes.map(x => R.xs.indexOf(x));
  const over = E1 => { const g = E1.G.sg, H = E1.G.H; return tapSVG(R.xs.map((x, i) => ({ id:i, x:g.X(i) - g.slot / 2, y:g.ty(R.top - 1) - 10, w:g.slot, h:g.y0 - g.ty(R.top - 1) + 36 })), [], null, labs); };
  const k = R.modes.length;
  return item("wt-mode", `${R.title}, stacked above a number line. Tap ${n === 0 && k === 1 ? "the mode" : "every mode. There may be more than one"}.`, Object.assign(tapS(right, () => k === 1 ? `${V(R.modes[0])} turns up ${R.top} times, more than any other value. The mode is ${V(R.modes[0])}, the value itself.` : `${andN(R.modes)} each turn up ${R.top} times, more than any other value. That is ${wordN(k)} modes.`), { multi:!(n === 0 && k === 1), what:"number", bad:a => { const x = a.filter(i => !right.includes(i)); return x.length ? `${V(R.xs[x[0]])} isn’t a mode: another value turns up more often.` : `That is right so far, but another value turns up just as often.`; } }),
    { pic:wtPic(q, "stack", { over, t:1 }), tapN:R.xs.length, labs, m0:wtEx(3, k > 1 ? "one" : "two", SW.stack, q.ctx), m1:wtOwn(q, SW.stack.concat("word")), key:"to" + q.ctx });
}
/* uniform, unimodal, bimodal, multimodal */
const MODW = [["Uniform", "no mode"], ["Unimodal", "one mode"], ["Bimodal", "two modes"], ["Multimodal", "more than two modes"]];
function tWord(lv){
  const n = lvN(lv), kinds = ["none", "one", "two", "many"], j = rnd(0, 3), q = wtMk(3, kinds[j], x => j || new Set(x.v).size === x.v.length), R = ENG.wt.derive(q), k = R.modes.length, plain = n < 2, i0 = Math.min(k, 3);
  return item("wt-word", `${R.title}. Count the modes. Which word describes these data?`, mcS(MODW.map(([w, m], i) => opt(plain ? `${w}: ${m}` : w, i === i0, `${w} means ${m}. These data have ${k === 0 ? "no mode" : `${wordN(k)} mode${k === 1 ? "" : "s"}`}.`)), () => k === 0 ? "Every value turns up the same number of times, so there is no mode. That is called uniform." : `${andN(R.modes)} ${k === 1 ? "turns" : "each turn"} up ${R.top} times, more than any other value. ${["", "One mode is unimodal.", "Two modes is bimodal."][k] || "More than two modes is multimodal."}`, { keep:true }),
    { pic:wtPic(q, "stack", { t:1 }), m0:wtEx(3, kinds[(j + rnd(1, 3)) % 4], SW.stack.concat("word"), q.ctx), m1:wtOwn(q, SW.stack.concat("word")), key:"tw" + q.ctx });
}

/* ---------- the range ---------- */
function tRange(lv){
  const n = lvN(lv), g = n > 0, kind = g ? pick(["dot", "col", "stem"]) : pick(["odd", "even"]), q = g ? wtMk(4, kind) : wtMk(2, kind, x => x.v.length <= 7), R = ENG.wt.derive(q), c = R.c;
  return item("wt-range", g ? "What is the range?" : `${R.title}. What is the range?${listT(R.v.map(V))}`, numS([{ lab:"Range", unit:unitOf(c), ans:R.range, slips:slipsOf([[R.hi, "That is the highest value. Take away the lowest."], [R.lo, "That is the lowest value. Take it away from the highest."], [R.hi + R.lo, "Take the lowest away from the highest. Don’t add them."], [g && kind === "col" ? R.top : null, "That is the tallest column: how many times one value turns up. The range uses the numbers along the bottom."], [R.n, "That is how many values there are."], [R.range + 1, `Count the jumps from ${V(R.lo)} to ${V(R.hi)}, not the numbers.`]]) }],
    () => `The highest is ${V(R.hi)} and the lowest is ${V(R.lo)}: ${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}. It is one number, and it says how spread out the values are.`), Object.assign({ m0:g ? wtEx(4, kind, ["n", "range"], q.ctx) : wtEx(2, kind, SW.rng, q.ctx, x => x.v.length <= 7), m1:g ? wtOwn(q, ["range"], { fig:"fig", tip:"Look at the two ends." }) : wtOwn(q, SW.rng), key:"tr" + q.ctx }, g ? { pic:wtPic(q) } : {}));
}

/* ---------- all four, from one graph ---------- */
function tFour(lv){
  const n = lvN(lv), kind = n === 2 ? pick(["dot", "dot", "col"]) : pick(["stem", "table"]), tb = kind === "table", q = wtMk(4, tb ? "col" : kind, x => ENG.wt.modesOf(x.v).length === 1 && (n > 2 || x.v.length <= 13)), R = ENG.wt.derive(q), I = R.items, un = unitOf(R.c);
  const S4 = { mode:[[R.top, "The mode is the value itself, not how many times it turns up."]], range:[[R.hi, "Take the lowest value away from the highest."]], med:[[r10((R.lo + R.hi) / 2), "The median is the middle value, not halfway between the ends."]], mean:[[rd1(R.sum / R.kinds), `Divide by how many values there are: ${R.n}.`]] };
  return item("wt-four", tb ? `${R.c.title}. Find all four measures.${tableOf(R)}` : "Find all four measures.", numS([["mode", R.modes[0]], ["range", R.range], ["med", R.med], ["mean", R.mean]].map(([k, x]) => ({ lab:cap(MNAME[k]), unit:un, ans:x, slips:slipsOf(S4[k]) })), () => `<span class="sL"><b>Mode</b>: ${I.mode.why}</span><span class="sL"><b>Range</b>: ${I.range.why}</span><span class="sL"><b>Median</b>: ${I.med.why}</span><span class="sL"><b>Mean</b>: ${I.mean.why}</span>`),
    Object.assign({ m0:wtEx(4, tb ? "col" : kind, ["n", "mode", "range", "med", "mean"], q.ctx), m1:wtOwn(q, ["n", "mode", "range", "med", "mean"]), key:"tf" + q.ctx, calc:true, grid:true }, tb ? {} : { pic:wtPic(q) }));
}

/* ---------- where does it balance? ---------- */
function tBal(lv){
  const n = lvN(lv), q = wtMk(1, "whole", x => { const s = statsOf(x.v); return x.v.length <= 6 && (n === 0 ? s.range <= 7 : Math.abs(s.mean - s.med) >= 1); }), R = ENG.wt.derive(q), c = R.c;
  const d = { k:"bal", what:"mean", v:R.v, lo:0, hi:10, x:`${cap(c.of)} (each dot is one ${c.each})`, title:c.title, ans:R.mean, ansT:V(R.mean), snap:.1, tol:.5, fixT:a => a < R.mean ? "There is more to the right of your triangle, so the line would tip down on the right. Move the triangle to the right." : "There is more to the left of your triangle, so the line would tip down on the left. Move the triangle to the left." };
  return item("wt-bal", "Where would this number line balance? Drag the triangle there. You only need to be within half a unit.", dzS(d, () => `It balances at the mean: ${sumH(R.v)}, and ${R.sum} ÷ ${R.n} = ${V(R.mean)}. The distances to the mean are the same on each side.`), { m0:wtEx(1, "whole", ["data", "mean", "above", "beam"], q.ctx, x => x.v.length <= 5), m1:wtOwn(q, ["data"].concat(SW.beam)), key:"tb" + q.ctx, wide:true });
}

/* ---------- the missing value ---------- */
const whoT = nm => /^Game /.test(nm) ? `game ${nm.slice(5)}` : /^(Mon|Tue|Wed|Thu|Fri|Sat)$/.test(nm) ? { Mon:"Monday", Tue:"Tuesday", Wed:"Wednesday", Thu:"Thursday", Fri:"Friday", Sat:"Saturday" }[nm] : nm;
function tMiss(lv){
  const n = lvN(lv), sh = x => ENG.wt.TOWI[x.ctx];
  if(n <= 1){
    const q = wtMk(5, "miss", x => x.v.length <= 5 && x.v[x.hide] >= 2), R = ENG.wt.derive(q), c = R.c, w = whoT(R.labs[R.hide]);
    const d = { k:"tw", v:R.v, labs:R.labs, miss:R.hide, ans:R.miss, top:Math.max(10, R.hi), title:c.title, fixT:a => `With ${a} for ${w}, the ${R.n} towers add to ${R.have + a}, so the mean would be ${nsV((R.have + a) / R.n)}. The mean should be ${V(R.mean)}.` };
    return item("wt-miss", `${c.title}. The mean is <b>${V(R.mean)}</b>. Drag the tower for ${w} to the right height.`, dzS(d, () => `If all ${R.n} towers were level at ${V(R.mean)}, that would be ${R.n} × ${V(R.mean)} = ${R.sum} cubes. The others have ${R.known.join(" + ")} = ${R.have}, so ${w} has ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx, x => x.v.length <= 5), m1:wtOwn(q, SW.miss), key:"tx" + q.ctx, wide:true });
  }
  if(n === 2){
    const q = wtMk(5, "miss"), R = ENG.wt.derive(q), c = R.c, w = whoT(R.labs[R.hide]), kn = R.labs.map((l, i) => [l, R.v[i], i]).filter(x => x[2] !== R.hide);
    return item("wt-miss", `${c.title}. The mean for all ${wordN(R.n)} ${c.who} is <b>${V(R.mean)}</b>. What is the missing number?<div class="tabW"><table class="dTab"><tr><th>${cap(c.each)}</th>${R.labs.map(l => `<td>${l.replace("Game ", "")}</td>`).join("")}</tr><tr><th>${cap(c.of)}</th>${R.v.map((x, i) => `<td class="v">${i === R.hide ? "?" : x}</td>`).join("")}</tr></table></div>`, numS([{ lab:`The number for ${w}`, unit:c.of, ans:R.miss, slips:slipsOf([[R.mean, "That is the mean. Not every value is the same as the mean."], [R.sum, `That is the total for all ${R.n}. Take away the ones we know.`], [R.have, "That is the total of the ones we know. Compare it with the total for all of them."], [rd1(R.have / (R.n - 1)), "That is the mean of the ones we know."]]) }],
      () => `The total has to be ${R.n} × ${V(R.mean)} = ${R.sum}. The ones we know add to ${R.have}, so the missing one is ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx), m1:wtOwn(q, SW.miss), key:"tx" + q.ctx, calc:true });
  }
  /* one more value moves the mean */
  let R, q, m1x; q = trying(() => { const v = Array.from({ length:pick([4, 5]) }, () => rnd(1, 7)), k = v.length, s = v.reduce((a, b) => a + b, 0), m0 = s / k; if(!Number.isInteger(m0 * 2)) return null; const m = r10(m0 + pick([-1, -.5, .5, 1])), x = r10(m * (k + 1) - s); if(!Number.isInteger(x) || x < 1 || x > 10 || Math.abs(x - m) < 2 || !Number.isInteger(m * 2)) return null; if(new Set(v).size < 3) return null; const c = pick(ENG.wt.TOW); return { tab:5, kind:"miss", ctx:c.id, v:v.concat([x]), labs:c.names ? shuffle(ENG.wt.NAMES).slice(0, k + 1) : c.labs(k + 1), hide:k, m0 }; }, null, 4000);
  R = ENG.wt.derive(q); const c = R.c, k = R.n - 1, w = whoT(R.labs[k]), per = !c.names, one = c.id === "goals" ? "game" : "day";
  return item("wt-miss", per ? `${c.title}. The mean for the first ${wordN(k)} ${c.who} is <b>${V(q.m0)}</b>. After one more ${one}, the mean is <b>${V(R.mean)}</b>. How many ${c.of} were there in ${c.id === "goals" ? "the last game" : "the last day"}?`.replace("in the last day", "on the last day") : `${c.title}. The mean for ${wordN(k)} ${c.who} is <b>${V(q.m0)}</b>. Then ${w} joins them, and the mean for all ${wordN(k + 1)} is <b>${V(R.mean)}</b>. How many ${c.of} does ${w} have?`,
    numS([{ lab:cap(c.of), ans:R.miss, slips:slipsOf([[R.mean, "That is the new mean. The last value can be further from it."], [r10(2 * R.mean - q.m0), `That would work if there were only one before. There were ${wordN(k)}, so the total matters: use ${k} × ${V(q.m0)}.`], [r10(Math.abs(R.mean - q.m0)), "That is how far the mean moved."], [R.sum, `That is the total for all ${k + 1}. Take away the total before.`], [R.have, "That is the total before the last one."]]) }],
      () => `Before, the total was ${k} × ${V(q.m0)} = ${R.have}. Now it is ${k + 1} × ${V(R.mean)} = ${R.sum}. The difference is the last one: ${R.sum} ${MINUS} ${R.have} = ${R.miss}.`), { m0:wtEx(5, "miss", SW.miss, q.ctx), m1:wtOwn(q, SW.miss), key:"tn" + q.ctx, calc:true });
}

/* ---------- build data that fit the clues (Jeff, 24 Dec 2026) ---------- */
const clueOf = (k, x, five) => ({ k, x, t:`${MNAME[k]} <b>${V(x)}</b>`, ok:(a, all) => { const y = valOf(statsOf(all), k); return y != null && Math.abs(y - x) < 1e-9; },
  fix:(a, all) => { const s = statsOf(all), L = s.s.map(V).join(", "); return k === "med" ? `In order, yours are ${L}. The middle one is ${V(s.med)}, not ${V(x)}.` : k === "range" ? `Yours go from ${V(s.lo)} to ${V(s.hi)}, so the range is ${V(s.range)}, not ${V(x)}.` : k === "mode" ? !s.modes.length ? `None of your values turns up more than the others, so there is no mode. The mode should be ${V(x)}.` : s.modes.length > 1 ? `Yours have ${wordN(s.modes.length)} modes: ${andN(s.modes)}. ${V(x)} should turn up more than any other value.` : `${V(s.modes[0])} turns up the most in yours. It should be ${V(x)}.` : `Yours add to ${V(s.sum)}, so the mean is ${V(s.sum)} ÷ ${s.n} = ${nsV(s.mean)}. For a mean of ${V(x)}, the ${wordN(s.n)} values have to add to ${s.n} × ${V(x)} = ${V(r10(s.n * x))}.`; } });
function tBuild(lv){
  const n = lvN(lv), want = [[["med", "range"]], [["med", "mode", "range"]], [["med", "mean"], ["med", "range", "mean"]], [["med", "range", "mean"], ["med", "mode", "range", "mean"]]][n].map(x => x.join()), q = wtMk(5, "fit", x => want.includes(x.cl.map(c => c[0]).join()) && (n > 0 || x.cl[0][1] >= 3 && x.cl[0][1] <= 7)), R = ENG.wt.derive(q), N = R.sols.length;
  const d = { k:"bd", lo:0, hi:10, n:5, rows:4, x:"Mark out of 10 (each dot is one student)", clues:q.cl.map(([k, x]) => clueOf(k, x)), sol:R.sol };
  return item("wt-build", `Five students did a quiz out of 10. Their marks have been lost, but we know these clues. Put in five dots to make marks that fit ${q.cl.length === 2 ? "both" : "all " + wordN(q.cl.length)}.`, dzS(d, () => `${N > 1 ? `${R.sol.join(", ")} is one set of marks that works. ${N} different sets fit these clues, so yours can be different.` : `${R.sol.join(", ")} is the only set of marks that fits.`}`), { m0:wtEx(5, "fit", SW.fit, null, x => x.cl.map(c => c[0]).join() === q.cl.map(c => c[0]).join() && x.v.join() !== q.v.join()), m1:wtOwn(q, SW.fit), key:"tu", wide:true, clued:true });
}

/* ---------- which measure is which? ---------- */
const DESW = [["mean", "The total, shared out equally"], ["med", "The middle value, when they are in order"], ["mode", "The value that turns up the most"], ["range", "How far it is from the lowest value to the highest"], ["mean", "The point where the data would balance"], ["med", "As many values below it as above it"]];
function tWhich(lv){
  const n = lvN(lv), cs = n === 0 && Math.random() < .5;
  if(cs || n >= 3){
    const rows = shuffle([["Mean", "c"], ["Median", "c"], ["Mode", "c"], ["Range", "s"]]).map(([h, a]) => ({ h, a }));
    return item("wt-which", "Which of these tell us what is <b>typical</b> (the centre), and which tell us how <b>spread out</b> the values are?", cfS(rows, [["c", "Centre"], ["s", "Spread"]], () => "The mean, median and mode are three ways to say what is typical, so they are measures of centre. The range says how far apart the two ends are, so it is a measure of spread.", { nudge:"Does it land in among the values, or does it say how far apart they are?" }), { m0:wtEx(4, "dot", ["mode", "range", "med", "mean"]), m1:wtEx(4, "dot", ["mode", "range", "med", "mean", "say"], null, null, { ex:false, view:"All four" }), key:"tk" });
  }
  const M4 = ["mean", "med", "mode", "range"], pickD = k => pick(DESW.filter(x => x[0] === k && (n || x[1] !== "As many values below it as above it"))), rows = shuffle(M4.map(k => ({ h:pickD(k)[1], a:k })));
  return item("wt-which", "Match each description with its measure.", cfS(rows, M4.map(k => [k, cap(MNAME[k])]), () => "Mean: share the total out equally. Median: line them up and find the middle. Mode: the one that turns up the most. Range: from one end to the other.", { nudge:"Each measure is used once." }), { m0:wtEx(4, "dot", ["mode", "range", "med", "mean"]), m1:wtEx(4, "dot", ["mode", "range", "med", "mean", "say"], null, null, { ex:false, view:"All four" }), key:"tkd", wide:true });
}

/* ---------- what does it tell us? ---------- */
const PL = (x, one, many) => `${x} ${x === "1" ? one : many}`;
const SAYV = { shells:x => `found ${PL(x, "shell", "shells")}`, books:x => `read ${PL(x, "book", "books")}`, stick:x => `brought ${PL(x, "sticker", "stickers")}`, fish:x => `caught ${x} fish`, goals:x => `had ${PL(x, "goal", "goals")}`, eggs:x => `had ${PL(x, "egg", "eggs")}`,
  travel:x => `took ${x} minutes`, temps:x => `reached ${x} °C`, ages:x => `were ${x} years old`, marks:x => `got ${x} marks`, plants:x => `were ${x} cm tall`, laps:x => `swam ${x} laps`, quiz:x => `got ${x} marks`, sibs:x => `had ${PL(x, "brother or sister", "brothers and sisters")}`, letters:x => `had ${x} letters in their first name`, reads:x => `read ${PL(x, "book", "books")}` };
const LESS = ["travel", "temps", "ages", "plants"];
function tSay(lv){
  const n = lvN(lv), k = n <= 1 ? pick(["mean", "mode", "range"]) : pick(["mean", "med", "mode", "range"]), q = k === "mean" ? wtMk(1, "part", x => x.v.length >= 4) : k === "mode" ? wtMk(3, "one") : wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q), c = R.c, val = k === "mode" ? R.modes[0] : R[k], x = V(val), vb = SAYV[c.id], W = R.who;
  const T = { mean:c.same ? `${c.same} ${x}` : `If every one of them had been the same, with the same total, each would be ${x}`, med:`At least half of the ${W} ${vb(x)} or more, and at least half ${vb(x)} or ${LESS.includes(c.id) ? "less" : "fewer"}`, mode:`More ${W} ${vb(x)} than any other number`, range:`The highest value is ${x} more than the lowest` };
  const L = Object.keys(T).map(j => opt(T[j], j === k, j === k ? "" : `That is what a ${MNAME[j]} of ${x} would tell us.`));
  return item("wt-say", `${R.title}. The <b>${MNAME[k]}</b> is <b>${x}</b>. What does that tell us?`, mcS(L, () => ISA[k].replace("That is the", "The").replace(":", " is")), { m0:k === "mean" ? wtEx(1, "whole", SW.share, q.ctx) : k === "mode" ? wtEx(3, "one", SW.stack, q.ctx) : wtEx(2, "odd", k === "med" ? SW.med : SW.rng, q.ctx), m1:wtOwn(q, k === "mean" ? SW.share : k === "mode" ? SW.stack : k === "med" ? SW.med : SW.rng), key:"ts" + k });
}

/* ---------- somebody's working ---------- */
const ERRK = {
  unsorted:() => { const q = wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q); return { q, R, t:R.title, say:`${R.v.map(V).join(", ")}. The one in the middle is ${V(R.v[R.h])}, so the median is ${V(R.v[R.h])}.`, ok:"The values have to be put in order first", no:[["The median is the value that turns up the most", ISA.mode], ["There should be two values in the middle", `There are ${R.n} values, which is an odd number, so only one is in the middle.`], ["The values should be added and shared out", ISA.mean]], why:`In order, they are ${R.s.map(V).join(", ")}. The median is ${V(R.med)}.`, m1:wtOwn(q, SW.med), m0:() => wtEx(2, "odd", SW.med, q.ctx) }; },
  even:() => { const q = wtMk(2, "even", x => { const s = statsOf(x.v).s, h = s.length / 2; return x.v.length <= 8 && s[h] - s[h - 1] >= 2; }), R = ENG.wt.derive(q), a = R.s[R.h - 1], b = R.s[R.h]; return { q, R, t:R.title, say:`In order: ${R.s.map(V).join(", ")}. ${V(a)} is in the middle, so the median is ${V(a)}.`, ok:"There are two values in the middle, so go halfway between them", no:[["The values should not be put in order", "They do have to be in order."], ["The median is always one of the values", "It doesn’t have to be. It can be halfway between two of them."], ["The highest and lowest should be used", ISA.range]], why:`${V(a)} and ${V(b)} are both in the middle. Halfway between them is ${V(R.med)}.`, m1:wtOwn(q, SW.med), m0:() => wtEx(2, "even", SW.med, q.ctx) }; },
  freq:() => { const q = wtMk(3, "one", x => { const s = statsOf(x.v); return s.top >= 3 && s.modes[0] !== s.top; }), R = ENG.wt.derive(q), m = R.modes[0]; return { q, R, t:R.title, lst:R.s, say:`${V(m)} turns up ${R.top} times, more than any other value. So the mode is ${R.top}.`, ok:`The mode is the value, ${V(m)}, not how many times it turns up`, no:[["The mode is the highest value", "The mode is the value that turns up the most."], ["There is no mode here", `There is: ${V(m)} turns up more than any other value.`], ["The mode is the middle value", ISA.med]], why:`${V(m)} turns up ${R.top} times. The mode is ${V(m)}.`, m1:wtOwn(q, SW.stack), m0:() => wtEx(3, "one", SW.stack, q.ctx) }; },
  ends:() => { const q = wtMk(2, "odd", x => x.v.length <= 7), R = ENG.wt.derive(q); return { q, R, t:R.title, lst:R.v, say:`The lowest is ${V(R.lo)} and the highest is ${V(R.hi)}. So the range is ${V(R.lo)} to ${V(R.hi)}.`, ok:"The range is one number: the difference between those two", no:[["The range uses the middle values", "The range uses the two ends."], ["The lowest and highest should be added", "Take one away from the other."], ["The range is how many values there are", "It measures how far apart the ends are."]], why:`${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}, so the range is ${V(R.range)}.`, m1:wtOwn(q, SW.rng), m0:() => wtEx(2, "odd", SW.rng, q.ctx) }; },
  zero:() => { const q = wtMk(1, "zero", x => x.v.length <= 5 && Number.isInteger(statsOf(x.v).sum / (x.v.length - 1) * 2)), R = ENG.wt.derive(q), z = whoT(R.labs[R.v.indexOf(0)]); return { q, R, t:R.title, lst:R.v, say:`${z} has none, so I left ${/^(game|[A-Z]\w+day)/.test(z) ? "that one" : z} out. ${R.sum} ÷ ${R.n - 1} = ${V(rd1(R.sum / (R.n - 1)))}.`, ok:`A zero still counts, so divide by ${R.n}`, no:[["The total is wrong", `The total is right: the numbers do add to ${R.sum}.`], ["The mean should be the middle number", ISA.med], ["You can’t find a mean when there is a zero", "You can. A zero is a value like any other."]], why:`${R.sum} ÷ ${R.n} = ${V(R.mean)}, so the mean is ${V(R.mean)}.`, m1:wtOwn(q, SW.share), m0:() => wtEx(1, "zero", SW.share, q.ctx) }; },
  total:() => { const q = wtMk(1, "whole", x => x.v.length <= 5), R = ENG.wt.derive(q); return { q, R, t:R.title, lst:R.v, say:`${sumH(R.v)}. So the mean is ${R.sum}.`, ok:`That is the total. Now share it between ${R.n}`, no:[["The highest number should be left out", "Every value counts."], ["The numbers should be put in order first", "That matters for the median. For the mean, any order gives the same total."], ["The mean is the number that turns up the most", ISA.mode]], why:`${R.sum} ÷ ${R.n} = ${V(R.mean)}. A mean of ${R.sum} can’t be right: it is bigger than every value.`, m1:wtOwn(q, SW.share), m0:() => wtEx(1, "whole", SW.share, q.ctx) }; },
  kinds:() => { const q = wtMk(4, "col", x => { const s = statsOf(x.v), d = [...s.tally.keys()], m = d.reduce((a, b) => a + b, 0) / d.length; return Number.isInteger(m * 2) && Math.abs(m - s.mean) >= .3; }), R = ENG.wt.derive(q), d = [...R.tally.keys()], sd = d.reduce((a, b) => a + b, 0); return { q, R, t:R.c.title, tab:true, say:`The values are ${d.map(V).join(", ")}. ${d.map(V).join(" + ")} = ${V(sd)}, and ${V(sd)} ÷ ${d.length} = ${V(sd / d.length)}. So the mean is ${V(sd / d.length)}.`, ok:"Some values turn up more than once, and every one has to be counted", no:[["The bottom row should be added and divided by how many columns there are", "The bottom row says how many times each value turns up."], ["You can’t find a mean from a table", "You can: use both rows."], ["The mean is the value with the biggest number under it", ISA.mode]], why:`There are ${R.n} values, and they add to ${V(R.sum)}: ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.`, m1:wtOwn(q, ["n", "mean"], { fig:"fig", tip:"The same data as a column graph." }), m0:() => wtEx(4, "col", ["n", "mean"], q.ctx) }; }
};
function tErr(lv){
  const n = lvN(lv), k = pick([["freq", "ends", "total"], ["unsorted", "ends", "zero", "freq"], ["even", "zero", "unsorted", "kinds"], ["kinds", "even", "kinds", "zero"]][n]), X = ERRK[k](), nm = pick(NAMESP);
  return item("wt-err", `${X.t}.${X.tab ? tableOf(X.R) : X.lst ? listT(X.lst.map(V)) : ""}<span class="claim">${nm}: “${X.say}”</span>What went wrong?`, mcS([opt(X.ok, true)].concat(X.no.map(([h, w]) => opt(h, false, w))), () => X.why), { m0:X.m0(), m1:X.m1, key:"te" + k, calc:k === "kinds" });
}

/* ---------- digital tools ---------- */
const scrH = L => `<div class="scr" role="img" aria-label="A calculator screen">${L.map(([a, b]) => `<span><i>${a}</i><b>${b}</b></span>`).join("")}</div>`;
function tDig(lv){
  const n = lvN(lv);
  if(n <= 2){
    const q = wtMk(4, "list"), R = ENG.wt.derive(q), c = R.c;
    return item("wt-digi", `${R.title}. A calculator’s statistics mode shows this. Type the three measures.${scrH([["n", R.n], ["Σx", V(R.sum)], ["x̄", V(R.mean)], ["min", V(R.lo)], ["median", V(R.med)], ["max", V(R.hi)]])}`, numS([{ lab:"Mean", unit:unitOf(c), ans:R.mean, slips:slipsOf([[R.sum, "Σx is the total. The mean is x̄."], [R.n, "n is how many values there are. The mean is x̄."]]) }, { lab:"Median", unit:unitOf(c), ans:R.med, slips:[] }, { lab:"Range", unit:unitOf(c), ans:R.range, slips:slipsOf([[R.hi, "That is the highest value. Take away the lowest."], [R.n, "n is how many values there are."]]) }],
      () => `x̄ is the mean: ${V(R.mean)}. The median is ${V(R.med)}. The calculator doesn’t show the range, but it shows the two ends: ${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}.`), { m0:wtEx(4, "list", ["range", "med", "mean"], q.ctx), m1:wtOwn(q, ["range", "med", "mean"]), key:"tg" + q.ctx, calc:true });
  }
  if(Math.random() < .5){
    const F = [["mean", "=AVERAGE(A1:A12)"], ["med", "=MEDIAN(A1:A12)"], ["mode", "=MODE.SNGL(A1:A12)"], ["range", "=MAX(A1:A12)-MIN(A1:A12)"]];
    return item("wt-digi", "There are 12 values in cells A1 to A12 of a spreadsheet. Which measure does each formula give?", cfS(shuffle(F).map(([k, h]) => ({ h:`<code>${h}</code>`, a:k })), ["mean", "med", "mode", "range"].map(k => [k, cap(MNAME[k])]), () => "AVERAGE gives the mean. There is no formula called RANGE, so take the smallest value away from the largest.", { nudge:"Each measure is used once." }), { m0:null, m1:wtEx(4, "list", ["mode", "range", "med", "mean"], null, null, { ex:false, view:"All four" }), key:"tgf", wide:true });
  }
  const q = wtMk(4, "dot", x => ENG.wt.modesOf(x.v).length === 2), R = ENG.wt.derive(q), [a, b] = R.modes;
  return item("wt-digi", `A spreadsheet says that the mode of these data is ${V(a)}. What should we write?`, mcS([opt(`There are two modes, ${V(a)} and ${V(b)}: the spreadsheet shows only one`, true), opt(`The mode is ${V(a)}, because the spreadsheet can’t be wrong`, false, `Look at the graph: ${V(b)} turns up just as often as ${V(a)}.`), opt(`The mode is ${V(r10((a + b) / 2))}, halfway between ${V(a)} and ${V(b)}`, false, "Go halfway for the median, not the mode. Each value that turns up the most is a mode."), opt("There is no mode, because two values tie", false, "When two values tie for the most, there are two modes. There is no mode when every value turns up the same number of times.")], () => `${V(a)} and ${V(b)} both turn up ${R.top} times. MODE.SNGL gives only one mode, so always look at the graph as well.`), { pic:wtPic(q), m0:wtEx(4, "dot", ["n", "mode"], q.ctx), m1:wtOwn(q, ["mode"], { fig:"fig", tip:"Which stacks are the tallest?" }), key:"tgm", wide:true, sideBy:true });
}
/* =====================================================================
   THE PAPERS: ten a level. The ladder is what has to be noticed, not
   bigger numbers: at Sweet and Mild the sums are small and there is no
   calculator, so the method comes first (Jeff, 24 Dec 2026); from Medium
   the data are longer and the calculator is there. Within a paper no two
   questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tMean === "function") PLANS_Q.wt = {
  sweet:[tMean, tMed, tMode, tRange, tBal, tWhich, tBuild, tErr, tMean, tSay],
  mild:[tMed, tMean, tMode, tMiss, tWhich, tRange, tBal, tErr, tBuild, tWord],
  medium:[tMean, tMed, tWord, tFour, tMiss, tDig, tBuild, tErr, tSay, tMode],
  spicy:[tFour, tMean, tErr, tMed, tMiss, tBuild, tDig, tSay, tFour, tBuild]
};
if(typeof mSee === "function") PLANS_Q.wm = {
  sweet:[L_(mSee, "out"), mMove, mName, mWhy, L_(mSee, "gap"), mUse, mAdd, mNew, mDo, mMove],
  mild:[mMove, L_(mSee, "gap2"), mUse, mNew, mWhy, mPull, mAdd, mDo, mMove, mUse],
  medium:[L_(mMove, "grp"), mIs, mUse, mNew, mAdd, mDo, mBack, mUse, L_(mMove, "far"), mMore],
  spicy:[L_(mMove, "grp"), mUse, mAdd, mNew, mIs, mBack, mUse, mAdd, L_(mMove, "grp"), mMore]
};
if(typeof cShape === "function") PLANS_Q.wc = {
  sweet:[cWhich, cCs, cShape, cComp, cPop, L_(cTfc, "T"), cPick, cWhy, L_(cTfc, "C"), cBias],
  mild:[cShape, cComp, cCs, L_(cTfc, "F"), cEst, cPick, cWhy, cBias, L_(cTfc, "C"), cDec],
  medium:[cShape, cMeas, cTfc, cCsWhy, cPick, cEst, cSmp, cComp, L_(cTfc, "C"), cDec],
  spicy:[cShape, L_(cTfc, "C"), cPick, cMeas, cDec, cEst, cCsWhy, cTfc, cComp, cBias]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["wt", "wm", "wc", "wt", "wm", "wc", "wt", "wc", "wm", "wt"];
const freshPaper = () => {};
/* =====================================================================
   PUTTING A PAPER TOGETHER 
   ===================================================================== */
/* no two of a kind in a row, if it can be helped; the first kind of the plan stays first */
function spread(items){
  const out = [], left = items.slice();
  if(left.length) out.push(left.shift());
  while(left.length){
    const prev = out[out.length - 1].cat;
    let i = left.findIndex(x => x.cat !== prev);
    /* the kind there is most of, if it would be left over at the end */
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    const big = Object.keys(cnt).find(k => k !== prev && cnt[k] > Math.ceil(left.length / 2)); if(big) i = left.findIndex(x => x.cat === big);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].dz ? JSON.stringify(it.steps[0].dz.f || it.steps[0].dz.rows) : "") + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "") + "|" + (it.steps[0].rows ? it.steps[0].rows.map(r => r.h || r.ans).join("/") : "") + "|" + (it.key || "");
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 12; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 8 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ADQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    /* three or four from each of the three papers: a different kind each time where it can */
    const left = {}; [...new Set(MIXPAT)].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
      if(got){ left[k].splice(got._j, 1); take(got); }
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level];
    makers.forEach((f, i) => { let it = tryMake(f); for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]); take(it); });
  }
  const out = CFG.scope === "mix" ? items : spread(items);
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the teaching tools' engines. Before checking it
   is the question's own graph with somewhere to look, the path, or a
   WORKED EXAMPLE with other data (the whole build, step by step); after
   checking it is the tool's explanation of this very question. The steps
   that need the class (a vote, something to drag) aren't part of it.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null, MM = null;                             /* the engine on the board, and which model it is showing */
const onRequest = () => Q.levelKey === "medium";
/* which model: before checking m0, after it m1 */
const nowM = it => it ? (it.settled ? it.m1 : it.m0) : null;
/* the question's own graph is on the board at every level; a path or a worked example waits: at Medium until it is asked for, at Spicy until the question is checked */
const isFig = it => !!(it && it.same);
const waits = it => !!(it && !it.settled && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));
const gated = it => !!(it && (it.m0 || it.m1) && !it.settled && (!it.m0 || (!isFig(it) && waits(it))));
const figOnly = it => !!(it && it.m0 && isFig(it) && waits(it));
/* is there anything to ask for at Medium? */
const canAsk = it => !!(it && !it.settled && it.m0 && Q.levelKey === "medium" && !it.modelOpen && (!isFig(it) || hasHelp(it)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MM || !E) return 1;
  if(MQ.settled || !MM.stop) return lastStepM();
  if(figOnly(MQ)) return 1;
  return Math.max(1, E.IDX[MM.stop] || 1);
}
const viewName = it => { if(gated(it) && !canAsk(it)) return "The model"; const m = nowM(it) || it.m1 || {}; return m.view || "The model"; };
const hasHelp = it => !!(it.m0 && (it.m0.only || []).length);
function loadModel(it, force){
  const m = nowM(it);
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && MM === m && !force && !picDirty) return;
  picDirty = false;
  const same = MQ === it && MM === m; MQ = it; MM = m; MS.tw = null;
  if(!it || !m){ E = null; return; }
  E = ENG[m.eng];
  const S = E.S; Object.assign(S.set, MODELSET);
  S.q = m.mq; S.R = m.R || E.derive(m.mq); S.set.tab = m.mq.tab;
  Object.assign(S, TRANSIENT, { votes:{} });
  E.buildSteps(); arrange(E, m); if(E.reset) E.reset();
  /* before checking, a step of the question's own graph says where to look */
  if(!it.settled && m.tips) E.ST.forEach((s, i) => { if(m.tips[s.id] && !(m.fig && i === 1)) [s.t, s.tip] = m.tips[s.id]; });
  hintKey = ""; revKey = "";
  MS.step = same || force ? clamp(it.mStep || 1, 1, limitStep()) : 1; if(!it.settled && it.mStep) MS.step = clamp(it.mStep, 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard(); paintTap();
}
let hintKey = "", revKey = "";
const LOCK = () => MM && MM.stop ? `<span class="lock">Check your answer to see the rest.</span>` : "";
const tipText = s => itXt(s.tip);
const itXt = s => String(s || "").replace(/<(?=\d)/g, "&lt;");
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${lastStepM() > 1 ? i + ". " : ""}${itXt(s.t)}</b> ${tipText(s) || ""}${i >= lim && MQ && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK() : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MM.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  /* a taller hint takes room from the board: size the board again */
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
const HINT_FIG = () => Q.levelKey === "spicy" || !hasHelp(MQ) ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.";
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), ask = canAsk(MQ), lim = has ? limitStep() : 0, k = MS.step;
  $("stepBox").style.visibility = ask || (has && !figOnly(MQ) && (MQ.settled || !isFig(MQ) || lim > 1) && lastStepM() > 1) ? "" : "hidden";
  if(ask){ $("mBack").style.visibility = "hidden"; $("stepCap").innerHTML = "Stuck?"; $("mNext").disabled = false; $("mNext").innerHTML = "Show me &#9656;"; $("mNext").title = "Ask for the model (recorded)"; return; }
  $("mBack").style.visibility = "";
  if(!has) return;
  const n = Math.max(MQ.settled || !MM.stop ? lastStepM() : lim, 1), st = E.ST[k], more = !MQ.settled && !!MM.stop;
  $("stepCap").innerHTML = `<b>${k}/${n}</b><span class="sct"> ${st ? itXt(st.t) : ""}</span>`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && more && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !(it.m0 || it.m1);
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("work").classList.remove("picInModel"); $("tapLayer").innerHTML = ""; return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g; if(g) $("gateP").innerHTML = canAsk(it) ? `Would ${it.m0.ex ? "a worked example with other data" : it.m0.view === "A made-up school" ? "a made-up school and its samples" : "the data before anything changes"} help? Press <b>Show me</b>. Your teacher can see when you use it.` : "Check your answer first. Then the teaching tool shows how it’s done.";
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); $("tapLayer").innerHTML = ""; renderHint(); panelHead(); return; }
  if(!E){ $("board").textContent = ""; $("boardCard").hidden = true; $("work").classList.add("noModel"); return; }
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
  if(!MQ) return;
  /* at Medium the first press asks for the model, and that is recorded */
  if(canAsk(MQ)){ MQ.modelOpen = true; MQ.modelUsed = true; loadModel(MQ, true); hintKey = ""; feedback(MQ); if(!isFig(MQ)){ MS.step = 1; MS.pr = 0; startTw(1); if(fitBoard()) paintModel(); return; } }
  if(!E || gated(MQ) || figOnly(MQ)) return;
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !E || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* ---------- parts of the graph to tap on the board: the same as the ones on the card ---------- */
const TAPE = s => s.t === "tap";
/* right and wrong, once it is checked */
const tapMarks = (it, s) => { if(!it.settled || !s.btap || s.t !== "tap") return null; const m = {}, R0 = s.right; R0.forEach(i => { m[i] = "right"; }); s.btap.forEach(i => { if(!R0.includes(i)) m[i] = "wrong"; }); return m; };
function paintTap(){
  const it = MQ, lay = $("tapLayer"), s = it && it.steps[0], on = it && it.same && it.tapN && E && !it.settled && TAPE(s);
  if(!on){ if(lay.innerHTML){ lay.innerHTML = ""; lay.dataset.sig = ""; } }
  else {
    lay.setAttribute("viewBox", `0 0 ${E.G.W} ${E.G.H}`);
    const h = tapSVG(E.G.els, s.btap, null, it.labs);
    if(lay.dataset.sig !== h || !lay.innerHTML){ lay.innerHTML = h; lay.dataset.sig = h; }
  }
}
/* =====================================================================
   MARKING. One question, one mark. An empty or unreadable answer and a
   nudge are free. A choice with a reason, and true / false / can't tell
   with its evidence, need BOTH parts (Jeff, 24 Dec 2026); the parts are
   also counted on their own. A wrong answer that comes from a known slip
   says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw); if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  if(eqv(r.x, f.ans)) return { ok:true };
  const sl = (f.slips || []).find(o => o && isFinite(o.x) && eqv(r.x, o.x));
  return { ok:false, why:sl ? sl.msg : "" };
}
function markStep(it, s){
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = mk.filter(x => !x).length;
    return { ok:!bad, marks:mk, fix:bad ? `${bad === 1 ? "One of them isn’t" : bad === R0.length ? "None of them is" : `${cap(wordN(bad))} of them aren’t`} right. ${s.nudge || ""} Change ${bad === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "num"){
    if(s.vals.some(empty)) return { invalid:s.rows.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => markNum(r, s.vals[i])), inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    const mk = res.map(x => !!x.ok), ok = mk.every(Boolean), k = mk.indexOf(false);
    return { ok, marks:mk, fix:ok ? null : (s.rows.length > 1 && s.rows[k].lab ? `Look at “${s.rows[k].lab}” first. ` : "") + (res[k].why || "") };
  }
  if(s.t === "dz") return dzMark(s);
  if(s.t === "tap"){
    if(!s.btap.length) return { invalid:`Tap the graph first.` };
    const ok = s.btap.length === s.right.length && s.btap.every(i => s.right.includes(i)); return { ok, marks:null, fix:ok ? null : s.bad ? s.bad(s.btap.slice()) : "That isn’t the part we need. " };
  }
  if(s.t === "gp"){
    if(s.rows.some((r, i) => s.picks[i] == null)) return { invalid:PARSE_MSG.gp };
    const mk = s.rows.map((r, i) => !!r.opts[s.picks[i]].ok), bad = mk.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    return { ok:!bad.length, marks:mk, fix:bad.length ? bad.map(i => s.rows[i].opts[s.picks[i]].why).join(" ") : null };
  }
  if(s.t === "two"){
    if(s.sel == null) return { invalid:"Make your choice first." };
    const b = bOf(s), aOK = !!s.opts[s.sel].ok;
    if(s.bsel == null) return { invalid:s.ev ? "Now choose the evidence as well." : "Now choose the reason as well." };
    const bOK = aOK && !!b.opts[s.bsel].ok, ok = aOK && bOK;
    let fix = null;
    if(!aOK) fix = `${s.opts[s.sel].why || ""}`;
    else if(!bOK) fix = `Your choice is right, but not the ${s.ev ? "evidence" : "reason"}. ${b.opts[s.bsel].why || ""}`;
    return { ok, aOK, bOK, marks:null, fix };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : o.why };
}
/* =====================================================================
   THE CARD: one question and its answer. A choice; a choice and the
   reason or the evidence for it; things to sort; numbers to type; dots,
   a triangle or a tower to move; parts of a graph to tap; a sentence to
   build from choices.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = curly(msg); }
/* the tools write straight apostrophes; the card writes curly ones */
const curly = h => String(h).split(/(<[^>]*>)/).map((x, i) => i % 2 ? x : x.replace(/([A-Za-z])'(?=[a-z])/g, "$1’").replace(/s' /g, "s’ ").replace(/"([^"]{1,60})"/g, "“$1”")).join("");
const chip = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
const partB = s => s.ev ? "Evidence" : "Reason";
const verdict = s => s.t === "two" && s.afirst != null ? `<div class="vds">${chip(s.afirst, "Choice")}${chip(s.bfirst, partB(s))}</div>` : "";
function feedback(it){
  const s = it.steps[0];
  if(s.first === null) return setPrompt(s.nudgeText || "", s.nudgeText ? "warn" : "");
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b> ${s.t === "two" || s.t === "dz" || s.t === "gp" ? s.why() : ""}`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  /* a wrong drawing shows the right one over it; a wrong choice says what was wrong, then why */
  setPrompt(`${s.tries === 1 ? verdict(s) : ""}<div><b>Not quite.</b> ${s.fixText || ""}</div>${s.t === "cf" || (s.t === "dz" && s.dz.k === "bd") ? "" : `<div class="whyL">${s.why()}</div>`}`, "bad");
}
const optList = (opts, sel, locked, marks, cls, attr, keys) => `<div class="mcList ${cls || ""}" role="radiogroup">` + opts.map((o, i) => {
  const st = marks && marks[i] != null ? (marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
  return `<button class="mcOpt${sel === i ? " on" : ""}${st || show}" type="button" role="radio" aria-checked="${sel === i}" data-${attr}="${i}"${locked ? " disabled" : ""}>${keys === false ? "" : `<span class="key">${"ABCDEFGH"[i]}</span>`}<span class="mo">${o.h}</span></button>`; }).join("") + `</div>`;
function answerHTML(it, s){
  const locked = s.last || s.skipped;
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = locked && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}" data-w="${v}" aria-pressed="${on}"${locked ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${s.arrows ? " arrows" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc") return optList(s.opts, s.sel, locked, s.marks, (it.mcRow ? "row " : "") + (it.mcTwo ? "two" : ""), "opt");
  if(s.t === "two"){
    /* once it is checked: the choice and the reason that go together */
    const mk = s.marked && s.sel != null ? { [s.sel]:!!s.opts[s.sel].ok } : null, b = bOf(s);
    let h = optList(s.opts, s.sel, locked, mk, s.row ? "row pair" + (s.names ? " names" : "") : s.grid ? "two" : "", "opt", !s.row);
    if(!b) return h + `<div class="partB wait">${s.ev ? "Then give the evidence." : "Then choose the reason."}</div>`;
    h += `<div class="partB"><div class="askB">${b.ask}</div>`;
    { const bm = s.marked && s.bsel != null ? { [s.bsel]:!!b.opts[s.bsel].ok && !!s.opts[s.sel].ok } : null; h += optList(b.opts, s.bsel, locked, bm, "sm" + (it.wide && b.opts.length > 2 ? " two" : ""), "bopt", false); }
    return h + `</div>`;
  }
  if(s.t === "tap") return `<div class="tapSay">${tapT(it, s)}</div>`;
  if(s.t === "gp") return `<div class="gpQ${s.stack ? " stack" : ""}">` + s.rows.map((r, i) => `<div class="gpR"><div class="gpP">${r.pre}</div><div class="gpO" role="radiogroup" aria-label="${esc(r.pre)}">${r.opts.map((o, j) => { const on = s.picks[i] === j, m = locked && o.ok && (on || s.skipped) ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="gpB${on ? " on" : ""}${m}" type="button" role="radio" aria-checked="${on}" data-gp="${i}" data-j="${j}"${locked ? " disabled" : ""}>${o.h}</button>`; }).join("")}</div></div>`).join("") + `</div>`;
  if(s.t === "num") return `<div class="nums${it.grid ? " g2" : ""}">` + s.rows.map((r, i) => { const m = s.nmarks ? (s.nmarks[i] ? " right" : " wrong") : "";
    return `<div class="nRow">${r.lab ? `<span class="nLab">${r.lab}</span>` : ""}<span class="nVal">${r.pre ? `<span class="unitS">${r.pre}</span>` : ""}<input class="cell ans dec${m}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[i])}"${locked ? " readonly" : ""} aria-label="${esc((r.lab || "Your answer").replace(/<[^>]+>/g, ""))}">${r.unit ? `<span class="unitS">${r.unit}</span>` : ""}</span></div>`; }).join("") + `</div>`;
  if(s.t === "dz") return clueH(s.dz, s.dmarks || (s.last ? s.dz.clues.map(() => true) : null)) + `<div class="dzHost" id="dzHost">${dzSVG(s.dz, s.a, dzO(s))}</div>`;
  return "";
}
/* what the drawing shows now: while it is open, once it is wrong (the right one over it), once it is right */
const dzO = s => ({ done:s.last || s.skipped, key:s.first !== null, ok:s.last });
const tapT = (it, s) => s.btap.length ? `You tapped: <b>${s.btap.map(i => it.labs[i]).join(", ")}</b>` : s.multi ? "Tap the graph. Tap again to change your mind." : "Tap the graph.";
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], locked = s.last || s.skipped, qLen = String(it.q || "").replace(/<div class="(tabW|lst|kCard|claim|scr)">.*?<\/div>/g, "").replace(/<[^>]+>/g, "").length;
  $("work").classList.toggle("wideCard", !!it.wide);
  let h = `<div class="qBody k-${s.t}${s.t === "mc" || s.t === "two" ? " isMC" : ""}${s.pics ? " pics" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += `<div class="ansC">` + answerHTML(it, s);
  h += `<div class="checkRow">` + (locked ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "dz" && s.dz.k === "bd" && !locked ? `<button class="clearB" type="button" data-clear>Start again</button>` : "")
    + (it.calc && !locked && Calc.on ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div></div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = curly(h);
  feedback(it);
  bindCard();
  if(E && !it.seen && !gated(it)){ it.seen = true; MS.step = 1; MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
/* a table never hides a number: it gets smaller until it fits */
function fitTabs(){
  const fit = w => {
    const t = w.firstElementChild; t.style.fontSize = ""; t.classList.remove("nar", "wrap"); if(w.scrollWidth > w.clientWidth + 1) t.classList.add("wrap");
    let f = parseFloat(getComputedStyle(t).fontSize), g = 0;
    while(w.scrollWidth > w.clientWidth + 1 && f > 10.5 && g++ < 24){ f *= .96; t.style.fontSize = f + "px"; if(f < 13) t.classList.add("nar"); }
    return f;
  };
  $("qCard").querySelectorAll(".tabW").forEach(w => {
    if(w.dataset.flat){ w.innerHTML = w.dataset.flat; delete w.dataset.flat; }
    const n = w.querySelectorAll("tr:first-child td").length;
    if(fit(w) >= 12 || n < 8) return;
    /* a long table on a phone: fold it in two rather than print it too small to read */
    w.dataset.flat = w.innerHTML;
    const tb = w.querySelector("tr").parentNode, rows = [...tb.children], h = Math.ceil(n / 2);
    rows.forEach((r, i) => { const b = r.cloneNode(true); [...r.querySelectorAll("td")].slice(h).forEach(x => x.remove()); [...b.querySelectorAll("td")].slice(0, h).forEach(x => x.remove()); if(!i) b.className = "fold"; tb.appendChild(b); });
    fit(w);
  });
}
function fitPic(side){
  if(!side) fitTabs();
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) { body0.classList.remove("side", "side2", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side2"); }
  document.body.classList.remove("tall");
  const svg = [...card.querySelectorAll(".qPic > svg, .dzHost > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    /* beside its answers, the picture gives up room only when it is the taller of the two */
    const ans = body0 && body0.classList.contains("side2") ? body0.querySelector(".ansC") : null;
    if(svg && cN > T && !(ans && ans.offsetHeight >= svg.getBoundingClientRect().height)){
      const h = svg.getBoundingClientRect().height, want = Math.max(body0 && body0.classList.contains("isChain") ? 112 : 150, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall: the choices go beside the picture */
  if(!side && body0 && !body0.classList.contains("side2") && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && svg && svg.getBoundingClientRect().height > 118 /* a flat number line stays above */
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);
}
/* choices are changed where they stand: nothing else on the card moves */
const setOn = (sel, i, a) => $("qCard").querySelectorAll(sel).forEach(x => { const on = +x.dataset[a] === i; x.classList.toggle("on", on); x.classList.remove("wrong", "right"); x.setAttribute("aria-checked", String(on)); });
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if((s.t !== "mc" && s.t !== "two") || s.last || s.skipped || s.sel === i) return;
  s.sel = i; s.marked = false; s.marks = null;
  if(s.t === "two"){ s.bsel = null; s.btap = []; const y = window.scrollY; paint(); window.scrollTo(0, y); const f = $("qCard").querySelector(".mcOpt.on"); if(f) f.focus({ preventScroll:true }); return; }
  setOn("[data-opt]", i, "opt");
}
function pickB(i){ const s = cur().steps[0]; if(s.t !== "two" || s.last || s.skipped || s.sel == null) return; s.bsel = i; setOn("[data-bopt]", i, "bopt"); }
/* a part of the graph: tapped once to choose it, again to take it back. A question that asks for one part keeps the last */
function tapPart(i){
  const it = cur(), s = it.steps[0]; if(s.last || s.skipped || !TAPE(s)) return;
  const k = s.btap.indexOf(i), one = !s.multi; if(k >= 0) s.btap.splice(k, 1); else if(one) s.btap = [i]; else s.btap.push(i);
  s.btap.sort((a, b) => a - b);
  const say = $("qCard").querySelector(".tapSay"); if(say) say.innerHTML = tapT(it, s);
  $("qCard").querySelectorAll(".qPic [data-tap]").forEach(g => { const on = s.btap.includes(+g.dataset.tap); g.classList.toggle("on", on); g.classList.remove("wrong", "right"); g.setAttribute("aria-pressed", String(on)); });
  paintTap(); const f = document.activeElement; if(!f || f === document.body){ const g = $("tapLayer").querySelector(`[data-tap="${i}"]`); if(g) g.focus({ preventScroll:true }); }
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0], tm = tapMarks(it, s), open = TAPE(s) && !s.last && !s.skipped;
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll(".qPic [data-tap]").forEach(g => {
    const i = +g.dataset.tap; g.classList.toggle("on", s.btap ? s.btap.includes(i) : false); if(tm && tm[i]) g.classList.add(tm[i]);
    if(!open){ g.classList.add("off"); g.removeAttribute("tabindex"); return; }
    g.addEventListener("click", () => tapPart(i)); g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); tapPart(i); } });
  });
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return; e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const nx = [...card.querySelectorAll("input[data-v]:not([readonly])")].find(x => empty(s.vals[+x.dataset.v])); if(nx && nx !== inp){ nx.focus(); return; }
      check();
    });
  });
  const host = $("dzHost"); if(host && !s.last && !s.skipped){ s.o = () => dzO(s); dzBind(host, s, () => { if(s.dmarks){ s.dmarks = null; card.querySelectorAll(".clue").forEach(c => { c.classList.remove("right", "wrong"); const b = c.querySelector("b:first-child"); if(b && /^[✓✗]$/.test(b.textContent)) b.remove(); }); } }); }
  const cl = card.querySelector("[data-clear]"); if(cl) cl.addEventListener("click", () => { s.a = dzNew(s.dz); s.touched = false; s.dmarks = null; const y = window.scrollY; paint(); window.scrollTo(0, y); });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-bopt]").forEach(b => b.addEventListener("click", () => pickB(+b.dataset.bopt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { s.picks[+b.dataset.cf] = b.dataset.w; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  card.querySelectorAll("[data-gp]").forEach(b => b.addEventListener("click", () => { s.picks[+b.dataset.gp] = +b.dataset.j; b.parentNode.querySelectorAll("[data-gp]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-checked", on); }); }));
  card.querySelectorAll(".mcList, .gpO").forEach(g => g.addEventListener("keydown", e => {
    const a = [...g.querySelectorAll(".mcOpt, .gpB")], k = a.indexOf(document.activeElement), d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key];
    if(d && k >= 0){ e.preventDefault(); a[(k + d + a.length) % a.length].focus(); }
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
$("tapLayer").addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g) tapPart(+g.dataset.tap); });
$("tapLayer").addEventListener("keydown", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); const i = +g.dataset.tap; tapPart(i); const f = $("tapLayer").querySelector(`[data-tap="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  it.mStep = 0; loadModel(it, true); if(!E) return;
  /* right: the explanation waits to be asked for; wrong or skipped: a short one plays, a long one starts at its first step */
  const n = lastStepM(); MS.step = ok || n > 3 ? 1 : n; MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1);
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null; s.tries++; s.marked = true; s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "num") s.nmarks = res.marks; if(s.t === "dz") s.dmarks = res.marks;
  if(s.first === null){
    s.first = res.ok; if(s.t === "two"){ s.afirst = res.aOK; s.bfirst = res.bOK; }
    settle(it, s.first);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else if(s.t === "num") focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; if(s.t === "two"){ s.afirst = false; s.bfirst = false; } } }
function next(){
  const it = cur();
  if(!it.settled){ it.steps.forEach(skipStep); settle(it, false); }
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
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the two-part counts, and
   what each level says in the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "wt-mean":"Find the mean", "wt-med":"Find the median", "wt-mode":"Find the mode", "wt-word":"Uniform, unimodal, bimodal, multimodal", "wt-range":"Find the range", "wt-four":"Find all four measures", "wt-bal":"Where the data balance", "wt-miss":"Find a missing value from the mean", "wt-build":"Build data that fit the clues", "wt-which":"Which measure is which", "wt-say":"What a measure tells us", "wt-err":"Find the mistake", "wt-digi":"Read a calculator or a spreadsheet",
  "wm-see":"Find the outlier or the gap", "wm-name":"Cluster, gap and outlier", "wm-is":"Is there an outlier, and why?", "wm-why":"A reason that fits", "wm-do":"Keep it, fix it or take it out", "wm-move":"Up, down or the same", "wm-pull":"Which measure moves further, and why", "wm-more":"An outlier even further away", "wm-new":"Work out the new measures", "wm-use":"Which measure to use, and why", "wm-add":"Add a value to move one measure", "wm-back":"What happened to the data?",
  "wc-shape":"Name the shape, and say how you know", "wc-which":"Choose the graph with that shape", "wc-why":"A reason for the shape", "wc-comp":"Compare centre and spread", "wc-meas":"Two medians and two ranges", "wc-pick":"Which would you choose, and why", "wc-cs":"Census or sample", "wc-cswhy":"Census or sample, and why", "wc-pop":"Population and sample", "wc-est":"Estimate from a sample", "wc-bias":"A sample that isn’t fair", "wc-smp":"What samples can tell us", "wc-tfc":"True, false or can’t tell, with evidence", "wc-dec":"Build a decision from the data"
};
/* the two-part questions, counted on their own: the mark needs both parts */
const RCAT_NAMES = { "dx-choice":"Two-part questions: the choice on its own", "dx-ev":"Two-part questions: the choice with the right reason or evidence" };
const DESC = {
  wt:{ sweet:"Small numbers and no calculator. Towers to share out, five to seven values to put in order. A worked example beside.", mild:"A zero, a mean that isn’t whole, two values in the middle, and a missing tower. No calculator. A worked example beside.", medium:"Longer lists, dot plots and stem-and-leaf plots, all four at once. The calculator is on. A worked example on request.", spicy:"Frequency tables, a mean that moves when one more joins, and clues with only a few answers. The model comes only after you check." },
  wm:{ sweet:"Find what stands out, then say what one far value does to the mean, mode and range. No calculator. A worked example beside.", mild:"All four measures, a reason for which one to use, and dots to add. No calculator. A worked example beside.", medium:"Several values join at one end, two groups with no outlier, and before and after. The calculator is on. A worked example on request.", spicy:"Values that leave, puzzles with three things to keep in mind, and the best measure for the job. The model comes only after you check." },
  wc:{ sweet:"Dot plots to name by their tails, two sets on one scale, and who was asked. No calculator. A worked example beside.", mild:"When to use a census or a sample, estimates, and a decision to build. No calculator. A worked example beside.", medium:"Column graphs and stem-and-leaf plots, medians and ranges to find, and why a sample isn’t exact. The calculator is on. A worked example on request.", spicy:"Stem-and-leaf plots, two good arguments to weigh up, and statements that sound true. The model comes only after you check." },
  mix:{ sweet:"Measures, outliers and conclusions, with small numbers and no calculator. A worked example beside.", mild:"The same mix with more to notice, and no calculator. A worked example beside.", medium:"All of it, with longer data. The calculator is on. A worked example on request.", spicy:"The hardest of all three. The model comes only after you check." }
};
const SUB = { wt:"Ten questions on the mean, median, mode and range.", wm:"Ten questions on outliers, clusters and gaps, and what moves the measures.", wc:"Ten questions on shape, comparing two sets of data, censuses and samples.", mix:"Ten questions: typical values, what moves them, and what we can conclude." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.analysingDataQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  /* no calculator at Sweet and Mild (Jeff, 24 Dec 2026): the numbers are small, and the method comes first */
  const on = () => allowed && (Q.levelKey === "medium" || Q.levelKey === "spicy");
  const level = () => { $("calcBtn").hidden = !on(); if(!on() && open) toggle(false, true); else if(on() && wanted() && !open) toggle(true, true); };
  const wanted = () => { try{ return localStorage.getItem(CALC_KEY) === "1"; } catch(e){ return false; } };
  const frame = () => $("calcFrame");
  const api = () => { try{ const w = frame().contentWindow; return w && w.MMTCalc ? w.MMTCalc : null; } catch(e){ return null; } };
  function size(){
    const el = $("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const low = innerHeight < 520; el.querySelectorAll(".cTitle, .calcNote").forEach(x => { x.style.display = low ? "none" : ""; }); el.querySelector(".calcHead").style.justifyContent = low ? "space-between" : "";
    const h = Math.round(Math.min(innerHeight - (el.offsetHeight - frame().offsetHeight) - 24, clamp((small ? innerHeight * .62 : innerHeight - 150), 360, 640)));
    el.style.setProperty("--ch", h + "px");
    el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){
    if(!allowed) return;
    const b = $("calcPut"); if(b) b.disabled = !lastInput || lastInput.readOnly || !document.contains(lastInput);
  }
  function toggle(want, quiet){
    if(!allowed) return;
    open = want == null ? !open : !!want; if(open && !on()) open = false;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* the model's keys, pressed on this calculator */
  function play(keys){
    if(!allowed) return;
    if(!open) toggle(true);
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    set(lastInput, String(+v.toPrecision(10)));
    lastInput.focus({ preventScroll:true });
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("calcPut").addEventListener("mousedown", e => e.preventDefault());
    $("calcPut").addEventListener("click", putInAnswer);
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !$("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    $("calcBtn").hidden = true;
    paint();
  }
  return { build, toggle, paint, play, allowed, level, get on(){ return on(); }, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CATS = Object.keys(CAT_NAMES), RCATS = Object.keys(RCAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
/* one mark a question: a choice with its reason or evidence needs both. The two parts are also counted on their own */
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {}, rcats = {}; let ch = 0, ev = 0, et = 0;
  counted.forEach(it => it.steps.forEach(s => {
    const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++;
    if(s.t === "two"){ et++; if(s.afirst) ch++; if(s.bfirst) ev++; }
  }));
  if(et){ rcats["dx-choice"] = [ch, et]; rcats["dx-ev"] = [ev, et]; }
  return { score, total, counted:counted.length, cats, rcats, ch, ev, et };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.m0 && (!isFig(it) || hasHelp(it)));
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b><small>questions</small></span>${s.et ? `<span class="cS rs"><b>${s.ev} / ${s.et}</b><small>with the right reason or evidence</small></span>` : ""}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certTalk").textContent = !s.et ? "" : s.ch - s.ev >= 2 ? "Your choices are stronger than your reasons. Next time, ask yourself how you know before you check." : s.score / Math.max(1, s.total) >= .8 ? "Strong work: you can say how you know." : "Look at the list below to see what to practise next.";
  const col = (names, src, h) => { const k = Object.keys(names).filter(c => src[c]); return k.length ? `<div><h3>${h}</h3>${k.map(c => `<div class="cbL"><span>${names[c].replace(/^Two-part questions: /, "").replace(/^./, m => m.toUpperCase())}</span><b class="${src[c][0] === src[c][1] ? "full" : ""}">${src[c][0]} / ${src[c][1]}</b></div>`).join("")}</div>` : ""; };
  $("certBreak").innerHTML = col(CAT_NAMES, s.cats, "Questions") + col(RCAT_NAMES, s.rcats, "Questions with two parts");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(skipStep); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* Nothing typed or drawn is ever in the payload: only marks and counts. Object shape: the dashboard gets the labels.
     evidence:n/t is how many of the two-part questions had the right choice AND the right reason or evidence */
  const obj = (names, src) => Object.keys(names).filter(c => src[c]).map(c => ({ typeId:c, label:names[c], correct:src[c][0], total:src[c][1] }));
  const types = obj(CAT_NAMES, s.cats).concat(obj(RCAT_NAMES, s.rcats))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, s.et ? `evidence:${s.ev}/${s.et}` : null, modelTag(), "calc:" + (!Calc.on ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"statistics-probability",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total + (s.et ? ", with the right reason or evidence " + s.ev + "/" + s.et : ""),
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
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} When a question asks for <b>a choice and a reason</b>, or for <b>evidence</b>, you need both to get the mark.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; freshPaper(); Q.items = buildPaper(k); Q.i = 0; MQ = null; Calc.level(); Q.calcUsed = Calc.open;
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
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}${s.et ? `, with the right reason or evidence ${s.ev}/${s.et}` : ""}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__ADQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, dzSVG, dzAns, dzNew, dzGeo, dzMark, bOf, statsOf,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, ePic, CAT_NAMES, RCAT_NAMES, pickOpt, pickB, tapPart, gated, figOnly, canAsk, freshPaper,
  get MQ(){ return MQ; }, get MM(){ return MM; }, get E(){ return E; } };

})();
