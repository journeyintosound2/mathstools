/* =====================================================================
   DATA AND GRAPHS — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-graphs-quiz/parts/*.js + the engines of the three
   Stage 4 data tools, each wrapped in a factory by build.py: What Kind of
   Data? (ENG.kd), Build the Graph (ENG.bg), What Does the Graph Say?
   (ENG.gs). Fix an engine in its tool, then re-run build.py.

   Four pages, one engine (window.DGQ.scope): What Kind of Data? (kd) ·
   Build the Graph (bg) · What Does the Graph Say? (gs) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions, Stage 4, MA4-DAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it never shows the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: on
   request (recorded). Spicy: only after checking.

   DRAW ON SCREEN (Jeff, 24 Dec 2026): in Build the Graph students drag
   the columns, fill the pictogram, place the dots and points, write the
   leaves and share out a bar or a circle (parts/c5_dz.js).

   A CHOICE AND ITS REASON (Jeff, 24 Dec 2026): when a question asks for a
   choice and a reason, or for true, false or can't tell and the evidence,
   the mark needs BOTH. The reasons and evidence are also counted on their
   own, on the certificate and in the teacher's results.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   or drawn is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-graphs-mixed-student-quiz", title:"Data and Graphs: Mixed", short:"Mixed", mastery:"data-graphs-mixed" }, window.DGQ || {});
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
/* does this step of the tool need its list of data beside the graph? */
const needData = () => { const q = ENG.bg && ENG.bg.S.q; return !!q && ["dot", "stem", "cls", "each"].includes(q.kind); };
const HOOK = { $:id => document.getElementById(id), hide:hideFor, scene:sceneFor, data:needData, redraw:() => { if(typeof paintModel === "function") paintModel(); } };



/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.gs = (function(HOOK){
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
     MATHS (DOM-free): contexts, graphs, questions and statements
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
  /* the three scales to choose from: equal steps from 0; the data values themselves as labels; steps that change size */
  function scaleOpts(f, sc){
    const good = ticks(sc), vals = [0].concat(uniq(sortN(f)).filter(v => v > 0)), out = [{ k:"ok", a:good }];
    if(vals.length >= 3 && !evenSteps(vals)) out.push({ k:"vals", a:vals });
    const t = sc.top, s = sc.step, un = uniq([0, s / 2, s, 2 * s, Math.max(3 * s, t / 2), t].filter(isInt)).sort((a, b) => a - b);
    out.push({ k:"un", a:evenSteps(un) ? [0, s, 3 * s, t].filter((v, i, A) => A.indexOf(v) === i) : un });
    return out;
  }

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
  /* pictograms: larger numbers, a symbol each */
  const PIC = [
    { id:"trees", ask:"How many trees of each kind were planted on Tree Day?", of:"trees", one:"tree", cats:["Wattle", "Banksia", "Gum", "Tea-tree"], x:"Tree", title:"Trees planted on Tree Day", src:"school records", sy:"tree" },
    { id:"drinks", ask:"How many of each drink did the canteen sell on Friday?", of:"drinks", one:"drink", cats:["Water", "Milk", "Juice", "Smoothie"], x:"Drink", title:"Drinks sold at the canteen on Friday", src:"canteen records", sy:"cup" },
    { id:"lib", ask:"How many books were borrowed each day?", of:"books", one:"book", cats:["Mon", "Tue", "Wed", "Thu", "Fri"], ord:true, x:"Day", title:"Library books borrowed this week", src:"library records", sy:"book" },
    { id:"walk", ask:"How many students walked to school each day?", of:"students", one:"student", cats:["Mon", "Tue", "Wed", "Thu", "Fri"], ord:true, x:"Day", title:"Students who walked to school", src:"gate count", sy:"person" },
    { id:"cans", ask:"How many cans did each house collect?", of:"cans", one:"can", cats:["Red", "Blue", "Green", "Gold"], x:"House", title:"Cans collected by each house", src:"collection day records", sy:"can" }
  ];
  /* parts of a whole that aren't a class survey */
  const WHOLE = [
    { id:"day", ask:"How does Zara spend the 24 hours of a school day?", of:"hours", one:"hour", cats:["Sleep", "School", "Screens", "Sport", "Other"], x:"Activity", title:"How Zara spends a school day", src:"Zara's diary", f:[[9, 6, 3, 2, 4], [8, 7, 3, 2, 4], [9, 7, 2, 2, 4], [8, 6, 4, 3, 3]], all:"24 hours" },
    { id:"fee", ask:"How is the $60 for the excursion spent?", of:"dollars", one:"dollar", money:true, cats:["Bus", "Entry", "Lunch", "Guide"], x:"Item", title:"Where the $60 for the excursion goes", src:"excursion budget", f:[[25, 15, 12, 8], [20, 20, 10, 10], [24, 18, 10, 8], [15, 25, 10, 10]], all:"$60" },
    { id:"garden", ask:"How is the 40 m² school garden used?", of:"square metres", one:"square metre", un:" m²", cats:["Vegies", "Herbs", "Flowers", "Path"], x:"Use", title:"How the school garden is used", src:"garden plan", f:[[18, 5, 11, 6], [16, 6, 10, 8], [14, 5, 15, 6], [20, 5, 8, 7]], all:"40 m²" }
  ];
  const byId = L => { const o = {}; L.forEach(c => { o[c.id] = c; }); return o; };
  const CATI = byId(CAT), PICI = byId(PIC), WHI = byId(WHOLE);
  const yOf = c => c.y || (c.money ? "Cost ($)" : c.of === "hours" ? "Number of hours" : c.un ? "Area (m²)" : `Number of ${c.of}`);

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
  /* measurements to put in classes; ws: the class widths on the slider (w the one to start with) */
  const CLS = [
    { id:"height", t:"Heights of the students in centimetres", x:"Height (cm)", u:"cm", title:"Heights of the students in our group", src:"our own measurements", who:"students", lo:142, hi:179, w:5, ws:[2, 5, 10, 20] },
    { id:"jump", t:"Standing long jumps in centimetres", x:"Length of jump (cm)", u:"cm", title:"Our standing long jumps", src:"sports lesson", who:"students", lo:122, hi:198, w:10, ws:[5, 10, 20, 40] },
    { id:"apple", t:"Masses of the apples in one box, in grams", x:"Mass (g)", u:"g", title:"Masses of the apples in one box", src:"our own measurements", who:"apples", lo:122, hi:188, w:10, ws:[5, 10, 20, 40] },
    { id:"travel", t:"Minutes each student takes to get to school", x:"Time (minutes)", u:"minutes", title:"Time taken to get to school", src:"class survey", who:"students", lo:11, hi:64, w:10, ws:[2, 5, 10, 20] },
    { id:"seed", t:"Heights of the seedlings in millimetres", x:"Height (mm)", u:"mm", title:"Heights of our seedlings after two weeks", src:"our own measurements", who:"seedlings", lo:22, hi:84, w:10, ws:[5, 10, 20, 40] }
  ];
  const DOTI = byId(DOT), STEMI = byId(STEM), CLSI = byId(CLS);

  /* ---------------- contexts: over time ---------------- */
  const HRS = (a, n) => Array.from({ length:n }, (_, i) => { const h = a + i; return h === 12 ? "12 pm" : h > 12 ? h - 12 + " pm" : h + " am"; });
  const TIM = [
    { id:"temp", t:"The temperature in the playground was read every hour.", th:"Time", x:"Time of day", v:"Temperature", y:"Temperature (°C)", u:"°C", title:"Temperature in the playground on Tuesday", src:"our thermometer", labs:HRS(8, 8), btw:["9:30 am", "10:30 am"],
      make:() => { const a = rnd(13, 17), up = [0, 2, 4, 3, 2, 1, -1, -2]; let v = a; return up.map((d, i) => { v += i ? d + rnd(-1, 1) : 0; return v; }); } },
    { id:"plant", t:"The class measured a sunflower at the end of every week.", th:"Week", x:"Week", v:"Height", y:"Height (cm)", u:" cm", title:"Height of our sunflower", src:"our own measurements", labs:["0", "1", "2", "3", "4", "5", "6", "7"],
      make:() => { let v = rnd(2, 4); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => { if(i) v += rnd(4, 6) + (i > 1 && i < 6 ? rnd(2, 6) : 0); return v; }); } },
    { id:"batt", t:"The battery on the class tablet was checked every hour.", th:"Time", x:"Time of day", v:"Battery", y:"Battery (%)", u:"%", title:"Battery left on the class tablet", src:"our own readings", labs:HRS(9, 7),
      make:() => { let v = rnd(94, 100); return [0, 1, 2, 3, 4, 5, 6].map(i => { if(i) v -= i === 3 ? rnd(2, 4) : rnd(8, 16); return v; }); } },
    { id:"heart", t:"Ravi ran for two minutes, then took his heart rate every minute.", th:"Minute", x:"Minutes after the run", v:"Heart rate", y:"Heart rate (beats per minute)", u:" beats", title:"Ravi's heart rate after a run", src:"our own measurements", labs:["0", "1", "2", "3", "4", "5", "6", "7"],
      make:() => { let v = rnd(156, 168); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => { if(i) v -= [0, 24, 17, 13, 9, 6, 4, 2][i] + rnd(-2, 2); return v; }); } },
    { id:"tank", t:"The caretaker reads the water tank at 9 am every day.", th:"Day", x:"Day", v:"Water", y:"Water in the tank (kL)", u:" kL", title:"Water in the school tank", src:"caretaker's log", labs:["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      make:() => { let v = rnd(26, 32); const r = rnd(3, 4); return [0, 1, 2, 3, 4, 5, 6].map(i => { if(i) v += i === r ? rnd(9, 13) : -rnd(2, 4); return v; }); } }
  ];
  const TIMI = byId(TIM);

  /* ---------------- making datasets ---------------- */
  const countsOf = (raw, n) => { const f = Array(n).fill(0); raw.forEach(i => { f[i]++; }); return f; };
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
  const rawOf = f => shuffle([].concat(...f.map((k, i) => Array(k).fill(i))));
  function makeCol(){
    const c = pick(CAT), n = c.cats.length, f = makeCounts(n, rnd(18, 26), 11); if(!f) return null;
    if(scaleOpts(f, niceScale(maxOf(f))).length < 3) return null;
    return { tab:1, kind:"col", ctx:c.id, f, raw:rawOf(f) };
  }
  const KEYS_P = [1, 2, 4, 5, 10, 20, 50];
  /* a key works when every row can be drawn with whole and half symbols, and the longest row is easy to count */
  const keyWorks = (f, k) => f.every(v => isInt(v / k * 2)) && maxOf(f) / k <= 8 && maxOf(f) / k >= 2;
  function makePict(){
    const c = pick(PIC), n = c.cats.length, K = pick([2, 4, 10, 10, 20]);
    for(let t = 0; t < 200; t++){
      const f = Array.from({ length:n }, () => rnd(2, 13) * K / 2), s = sortN(f);
      if(s[n - 1] === s[n - 2] || uniq(f).length < n - 1 || !f.some(v => !isInt(v / K)) || maxOf(f) / K < 3.5 || s[0] / K > 3) continue;
      const q = { tab:1, kind:"pict", ctx:c.id, f, K }; if(pictKeys(f, K).length === 3) return q;
    }
    return null;
  }
  /* three keys to choose from: one that works, one too small (far too many symbols), one too big (or one that can't show the numbers) */
  function pictKeys(f, K){
    const small = KEYS_P.filter(k => k < K && maxOf(f) / k > 12), odd = KEYS_P.filter(k => k !== K && !keyWorks(f, k) && maxOf(f) / k <= 12 && maxOf(f) / k >= 1.2), big = KEYS_P.filter(k => k > K && maxOf(f) / k < 2);
    const a = small.length ? small[small.length - 1] : null, b = odd.length ? odd[odd.length - 1] : big[0];
    const out = uniq([a, K, b].filter(k => k != null)); if(out.length < 3) KEYS_P.forEach(k => { if(out.length < 3 && !out.includes(k) && !keyWorks(f, k)) out.push(k); });
    return sortN(out);
  }
  /* totals that share 360° and a ruler's length without rounding: [bar length in cm] */
  const BARCM = { 10:10, 12:12, 15:15, 18:9, 20:10, 24:12, 30:15, 36:9, 40:10, 45:9, 60:12, 50:10, 100:10, 25:10, 16:8, 8:8 };
  const barCm = N => BARCM[N] || (isInt(100 / N * 10) ? 10 : 12);
  function makeShare(kind){
    const own = Math.random() < .3;
    if(own){ const c = pick(WHOLE), f = pick(c.f); return { tab:2, kind, ctx:c.id, whole:true, f:c.ord ? f : f.slice() }; }
    for(let t = 0; t < 60; t++){
      const c = pick(CAT.filter(x => x.id !== "size")), N = pick([18, 20, 24, 24, 30, 30, 36]), n = Math.min(c.cats.length, 5), f = makeCounts(n, N, Math.ceil(N * .5));
      if(!f || minOf(f) * 360 / N < 20) continue;
      return { tab:2, kind, ctx:c.id, f };
    }
    return null;
  }
  const tallyN = v => { const m = {}; v.forEach(x => { m[x] = (m[x] || 0) + 1; }); return m; };
  /* whole numbers, humped, from lo to hi */
  function humps(lo, hi, n, skew){
    const out = [], span = hi - lo, c = skew === "pos" ? .3 : skew === "neg" ? .7 : .5;
    for(let i = 0; i < n; i++){ let z; do { z = c + (Math.random() + Math.random() + Math.random() - 1.5) * .52; } while(z < 0 || z > 1); out.push(Math.round(lo + z * span)); }
    return out;
  }
  function makeDot(){
    for(let t = 0; t < 400; t++){
      const c = pick(DOT), n = rnd(12, 17), w = Math.min(c.hi - c.lo, rnd(6, 9)), a = rnd(c.lo, c.hi - w), v = humps(a, a + w, n, pick(["", "", "pos", "neg"]));
      if(c.cap && Math.random() < .5) v[0] = c.cap;
      const m = tallyN(v), lo = minOf(v), hi = maxOf(v), gaps = []; for(let x = lo + 1; x < hi; x++) if(!m[x]) gaps.push(x);
      if(!gaps.length || gaps.length > 2 || hi - lo < 5 || maxOf(Object.values(m)) > 5 || maxOf(Object.values(m)) < 3) continue;
      return { tab:3, kind:"dot", ctx:c.id, v, gap:pick(gaps) };
    }
    return null;
  }
  function makeStem(){
    for(let t = 0; t < 400; t++){
      const c = pick(STEM), n = rnd(13, 18), v = humps(c.lo, c.hi, n, pick(["", "", "pos", "neg"])), rows = {}; v.forEach(x => { const s = Math.floor(x / 10); rows[s] = (rows[s] || 0) + 1; });
      const lo = Math.floor(minOf(v) / 10), hi = Math.floor(maxOf(v) / 10), m = tallyN(v), mx = maxOf(Object.values(rows)), empty = hi - lo + 1 - Object.keys(rows).length;
      if(hi - lo < 3 || hi - lo > 6 || mx > 7 || mx < 4 || empty > 1 || !Object.values(m).some(k => k === 2) || maxOf(Object.values(m)) > 2) continue;
      if(empty === 0 && Math.random() < .35) continue;
      const sp = v.filter(x => x >= 21 && x % 10 !== 0 && x % 10 !== Math.floor(x / 10)); if(!sp.length) continue;
      const s0 = pick(sp), i = v.indexOf(s0); [v[0], v[i]] = [v[i], v[0]];
      return { tab:3, kind:"stem", ctx:c.id, v };
    }
    return null;
  }
  /* classes: a ≤ value < a + w */
  function classesOf(v, w){
    const lo = Math.floor(minOf(v) / w) * w, hi = Math.floor(maxOf(v) / w) * w, out = [];
    for(let a = lo; a <= hi + 1e-9; a += w) out.push({ a, b:a + w, m:a + w / 2, f:v.filter(x => x >= a && x < a + w).length });
    return out;
  }
  const eachOf = v => { const out = []; for(let x = minOf(v); x <= maxOf(v); x++) out.push({ a:x - .5, b:x + .5, m:x, f:v.filter(y => y === x).length }); return out; };
  function makeCls(){
    for(let t = 0; t < 500; t++){
      const c = pick(CLS), n = rnd(24, 30), v = humps(c.lo, c.hi, n, pick(["", "", "pos", "neg"])), C = classesOf(v, c.w), m = tallyN(v);
      if(C.length < 5 || C.length > 8 || C.some(x => !x.f) || maxOf(C.map(x => x.f)) > 10 || maxOf(Object.values(m)) > 3 || C[0].a < c.w) continue;
      const edges = uniq(v.filter(x => x % c.w === 0 && x > C[0].a)); if(!edges.length) continue;
      return { tab:4, kind:"cls", ctx:c.id, v, w:c.w, edge:pick(edges) };
    }
    return null;
  }
  function makeEach(){
    for(let t = 0; t < 400; t++){
      const c = pick(DOT), n = rnd(20, 26), w = Math.min(c.hi - c.lo, rnd(6, 8)), a = rnd(Math.max(1, c.lo), c.hi - w), v = humps(a, a + w, n, pick(["", "", "pos", "neg"])), E = eachOf(v);
      if(a + w > c.hi || E.length < 6 || E.length > 9 || E.filter(x => !x.f).length > 1 || maxOf(E.map(x => x.f)) > 8 || maxOf(E.map(x => x.f)) < 4) continue;
      return { tab:4, kind:"each", ctx:c.id, v };
    }
    return null;
  }
  function makeTime(kind){
    const c = pick(TIM), v = c.make(), miss = kind === "gap" ? rnd(2, v.length - 3) : -1;
    return { tab:5, kind, ctx:c.id, v, miss };
  }

  /* =====================================================================
     GRAPHS TO READ (DOM-free): one description for every kind of graph.
     Its parts are numbered 0, 1, 2, …: a column, a row of symbols, a sector, a place on a dot plot, a stem, a class, a point.
     ===================================================================== */
  /* the same numbers every time from the same seed, so a question can be drawn again */
  function rng(seed){ let a = (seed >>> 0) || 1; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return { f, int:(p, q) => p + Math.floor(f() * (q - p + 1)), pick:L => L[Math.floor(f() * L.length)], shuf:L => { const o = L.slice(); for(let i = o.length - 1; i > 0; i--){ const j = Math.floor(f() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } }; }
  const newSeed = () => rnd(1, 999999);
  const andL = (a, w) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + (w || "and") + " " + a[a.length - 1];
  const GN = { col:"column graph", pict:"pictogram", pie:"sector graph", bar:"divided bar graph", dot:"dot plot", stem:"stem-and-leaf plot", hist:"histogram", line:"line graph" };
  const GK = ["col", "pict", "pie", "bar", "dot", "stem", "hist", "line"];
  /* what a part of the graph is called */
  const PART = { col:["column", "columns"], pict:["row", "rows"], pie:["sector", "sectors"], bar:["part", "parts"], dot:["place on the line", "places on the line"], stem:["row", "rows"], hist:["column", "columns"], line:["point", "points"] };
  const isCat = k => k === "col" || k === "pict" || k === "pie" || k === "bar", isShare = k => k === "pie" || k === "bar";
  /* what the numbers in each context say, as part of a sentence: v is "8" or "8 or more" */
  const one1 = v => String(v) === "1";
  const VPD = { quiz:v => `scored ${v}`, goals:v => `had ${v} goals`, sibs:v => `have ${v} ${one1(v) ? "brother or sister" : "brothers and sisters"}`, letters:v => `have a name with ${v} letters`, laps:v => `swam ${v} laps`, reads:v => `read ${v} ${one1(v) ? "book" : "books"}` };
  const VPH = { height:v => `are ${v} cm tall or taller`, jump:v => `jumped ${v} cm or more`, apple:v => `have a mass of ${v} g or more`, travel:v => `take ${v} minutes or more`, seed:v => `are ${v} mm tall or taller` };
  const VN = { temp:"temperature", plant:"height of the sunflower", batt:"battery level", heart:"heart rate", tank:"water level" };
  const DAYN = { Mon:"Monday", Tue:"Tuesday", Wed:"Wednesday", Thu:"Thursday", Fri:"Friday", Sat:"Saturday", Sun:"Sunday" };
  const ATT = { temp:l => `at ${l}`, batt:l => `at ${l}`, plant:l => l === "0" ? "at the start" : `after week ${l}`, heart:l => l === "0" ? "straight after the run" : l === "1" ? "after 1 minute" : `after ${l} minutes`, tank:l => `on ${DAYN[l] || l}` };
  /* a time as a name: from week 3 to week 5 */
  const TMN = { plant:l => `week ${l}`, heart:l => `${l} ${l === "1" ? "minute" : "minutes"}`, tank:l => DAYN[l] || l };
  const tmn = (R, l) => (TMN[R.c.id] || (x => x))(l);
  /* the small gaps between the numbers on a line graph's scale, so that every reading sits on a line: 5 cut into 1s, 10 into 2s, 20 into 5s, 50 into 10s */
  const smallGap = st => { const p = Math.pow(10, Math.floor(Math.log10(st) + 1e-9)), m = Math.round(st / p); return m === 1 ? st / 5 : m === 2 ? st / 4 : st / 5; };
  const lineScale = max => { const sc = niceScale(max, 9); return Object.assign(sc, { small:sc.step >= 5 ? smallGap(sc.step) : null }); };
  /* a time halfway between two readings */
  const HALF = { temp:l => l.replace(/^(\d+) /, "$1:30 "), batt:l => l.replace(/^(\d+) /, "$1:30 "), plant:l => `halfway through week ${+l + 1}`, heart:l => l === "0" ? "after half a minute" : `after ${l}½ minutes`, tank:l => `on ${DAYN[l]} night` };
  const W1 = { students:"student", games:"game", plants:"plant", people:"person", days:"day", apples:"apple", seedlings:"seedling" };
  const wOne = c => W1[c.who] || c.one || "answer";
  const REAL = c => c.own ? "our own data" : "made-up data";

  function ctxOf(q){
    if(q.own) return q.own;
    if(q.tab === 3) return PATI[q.ctx];
    if(q.tab === 4) return FAIRI[q.ctx];
    const k = q.kind; return k === "pict" ? PICI[q.ctx] : k === "dot" ? DOTI[q.ctx] : k === "stem" ? STEMI[q.ctx] : k === "hist" ? CLSI[q.ctx] : k === "line" ? TIMI[q.ctx] : WHI[q.ctx] || CATI[q.ctx] || PICI[q.ctx];
  }
  /* everything about one graph that the board, the questions and the checks need */
  function graphOf(q){
    const c = ctxOf(q), k = q.kind, R = { kind:k, c, title:c.title, src:c.src, x:c.x, of:c.of || c.who || "answers", one:c.one || "answer" };
    if(isCat(k)){ Object.assign(R, { cats:c.cats.slice(0, q.f.length), f:q.f.slice() }); R.y = yOf(c); R.N = sum(R.f); if(k === "pict"){ R.K = q.K; R.sy = c.sy; } if(k === "bar") R.cm = barCm(R.N); }
    if(k === "dot"){ const lo = minOf(q.v), hi = maxOf(q.v), m = tallyN(q.v); Object.assign(R, { v:sortN(q.v), lo, hi, cats:[], f:[], N:q.v.length, of:c.who }); for(let x = lo; x <= hi; x++){ R.cats.push(String(x)); R.f.push(m[x] || 0); } }
    if(k === "stem"){ const v = sortN(q.v), lo = Math.floor(v[0] / 10), hi = Math.floor(v[v.length - 1] / 10); Object.assign(R, { v, lo, hi, cats:[], f:[], leaves:[], N:v.length, of:c.who }); for(let s = lo; s <= hi; s++){ const L = v.filter(x => Math.floor(x / 10) === s).map(x => x % 10); R.cats.push(String(s)); R.leaves.push(L); R.f.push(L.length); } const kv = v.slice().sort((a, b) => Math.abs(a - v[v.length >> 1]) - Math.abs(b - v[v.length >> 1])); R.key0 = kv.find(x => x > 9 && x % 10 && x % 10 !== Math.floor(x / 10)) || v[v.length >> 1]; }
    if(k === "hist"){ const C = classesOf(q.v, q.w); Object.assign(R, { v:sortN(q.v), w:q.w, C, cats:C.map(d => `${d.a} to <${d.b}`), f:C.map(d => d.f), N:q.v.length, of:c.who, y:`Number of ${c.who}` }); }
    if(k === "line"){ Object.assign(R, { cats:c.labs.slice(0, q.f.length), f:q.f.slice(), y:c.y, of:"", N:0 }); }
    R.n = R.cats.length; R.max = maxOf(R.f); R.min = minOf(R.f); R.sc = k === "line" ? lineScale(R.max) : niceScale(R.max); R.top = R.f.indexOf(R.max); R.low = R.f.indexOf(R.min); R.pieces = PART[k];
    return R;
  }
  /* an amount with its unit: 5 students, $25, 18 m², 24°C */
  function amt(R, v){ const c = R.c; if(R.kind === "line") return vs(v) + (v === 1 && c.u === " beats" ? " beat" : c.u || ""); if(c.money) return "$" + vs(v); if(c.un) return vs(v) + c.un; return `${vs(v)} ${v === 1 ? (isCat(R.kind) ? R.one : wOne(c)) : R.of}`; }
  const tens = s => s === 0 ? "below 10" : `in the ${s}0s`;
  const nmOf = (R, i) => R.kind === "stem" ? tens(R.lo + i) : R.cats[i];
  const frT = (a, b) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };

  /* =====================================================================
     TAB 1: READING QUESTIONS.  An item: ask, opts (the right one first, each wrong one with the slip behind it),
     why (how the graph answers it), on (the parts that answer it), gd (how to show it on the graph), w (a line of working)
     ===================================================================== */
  function dedupe(opts, spare){ const seen = new Set(), out = []; opts.concat(spare || []).forEach(o => { const t = String(o[0]); if(!seen.has(t) && out.length < 3){ seen.add(t); out.push(o); } }); return out; }
  function readItems(R, g){
    const { kind:k, f, cats, N, sc, c } = R, n = R.n, of = R.of, o = {}, A = x => amt(R, x), oth = (i, L) => L.filter(j => j !== i);
    const onGrid = v => isInt(v / sc.step), idx = f.map((v, i) => i);
    const near = i => { const d = oth(i, idx).filter(j => f[j] !== f[i] && f[j] > 0); return d.sort((p, q) => Math.abs(p - i) - Math.abs(q - i))[0]; };
    const colRead = i => { /* up to the top, across to the scale */
      const lo = Math.floor(f[i] / sc.step + 1e-9) * sc.step, hi = lo + sc.step, j = near(i), L = [[A(f[i]), 1]];
      if(!onGrid(f[i])){ L.push([A(lo > 0 ? lo : hi), lo > 0 ? `The top is above the line for ${lo}.` : `The top is below the line for ${hi}.`]); }
      if(j != null) L.push([A(f[j]), `That is the ${R.pieces[0]} for ${k === "hist" ? "the class " : ""}${cats[j]}. Check the label underneath.`]);
      return dedupe(L, [[A(f[i] + sc.step), "Go across from the top, not from the line above it."], [A(Math.max(1, f[i] - sc.step)), "Go across from the top, not from the line below it."]]);
    };
    if(isShare(k)){
      const i = g.pick(idx.filter(j => f[j] !== N / 2 && (n < 3 || j !== R.top))), a = v => 360 * v / N, L = v => v * R.cm / N, u = k === "pie" ? "°" : " cm", m = v => vs(k === "pie" ? a(v) : L(v)) + u, all = k === "pie" ? "360" : vs(R.cm), j = near(i);
      o.unit = k === "pie" ? { ask:"What does the whole circle stand for?", opts:[[`all ${A(N)}`, 1], [A(360), "360° is one full turn, not an amount."], [A(100), `The graph says ${A(N)} altogether.`]], why:`The whole circle is everything we are sharing out: ${A(N)}.`, on:idx, gd:"whole", w:`whole circle: ${A(N)}` }
        : { ask:"What does the whole bar stand for?", opts:[[`all ${A(N)}`, 1], [A(R.cm), `The bar is ${vs(R.cm)} cm long, but it stands for ${A(N)}.`], [A(100), `The graph says ${A(N)} altogether.`]], why:`The whole bar is everything we are sharing out: ${A(N)}.`, on:idx, gd:"whole", w:`whole bar: ${A(N)}` };
      o.read = { ask:`The ${cats[i]} ${k === "pie" ? "sector" : "part"} is ${m(f[i])}. ${c.money || c.un ? "How much" : "How many " + of} is that?`, opts:dedupe([[A(f[i]), 1], j != null ? [A(f[j]), `That is ${cats[j]}.`] : null, k === "pie" ? [A(Math.round(a(f[i]) / 10)), `${m(f[i])} of 360° is a fraction. Find that fraction of ${N}.`] : [A(Math.round(L(f[i])) || 1), `The length is in centimetres. Find that fraction of ${N}.`]].filter(Boolean), [[A(f[i] + 1), "Work out the fraction of the whole first."], [A(f[i] + 2), "Work out the fraction of the whole first."]]), why:`${m(f[i])} out of ${all}${u} is ${frT(f[i], N)} of the ${k === "pie" ? "circle" : "bar"}, and ${frT(f[i], N)} of ${N} is ${vs(f[i])}.`, on:[i], gd:"part", w:[`${vs(k === "pie" ? a(f[i]) : L(f[i]))} ÷ ${all} × ${N} = ${vs(f[i])}`, `${cats[i]}: ${A(f[i])}`] };
      const p = g.shuf(idx).slice(0, 2).sort((x, y) => x - y), s2 = f[p[0]] + f[p[1]];
      o.two = { ask:`What fraction are ${cats[p[0]]} and ${cats[p[1]]} together?`, opts:dedupe([[frT(s2, N), 1], [frT(2, n), `That is 2 of the ${n} ${R.pieces[1]}, but they aren't all the same size.`], [frT(f[p[0]], N), `That is only ${cats[p[0]]}.`]], [[frT(f[p[1]], N), `That is only ${cats[p[1]]}.`], [frT(s2 + 1, N), "Add the two amounts first."], [frT(s2 + 2, N), "Add the two amounts first."]]), why:`${vs(f[p[0]])} + ${vs(f[p[1]])} = ${vs(s2)}, and ${vs(s2)} out of ${N} is ${frT(s2, N)}.`, on:p, gd:"sum", w:`${vs(s2)}/${N}${frT(s2, N) !== `${s2}/${N}` ? ` = ${frT(s2, N)}` : ""}`, frac:true };
      o.all = { ask:`${c.money || c.un ? "How much" : "How many " + of} ${c.money || c.un ? "is" : "are"} in every ${R.pieces[0]} except ${cats[R.top]}?`, opts:dedupe([[A(N - R.max), 1], [A(R.max), `That is ${cats[R.top]} itself.`], [A(N), `That is everything, with ${cats[R.top]} still in it.`]], [[A(N - f[R.low]), `That is everything except ${cats[R.low]}.`], [A(N - R.max - 1), "Take away the whole part."]]), why:`Everything is ${A(N)}. Take away ${A(R.max)} for ${cats[R.top]}: ${vs(N - R.max)}.`, on:oth(R.top, idx), gd:"rest", w:`${N} − ${vs(R.max)} = ${vs(N - R.max)}` };
      return o;
    }
    const total = () => ({ ask:`How many ${of} altogether?`, opts:dedupe([[A(N), 1], [A(n), `That is how many ${R.pieces[1]} there are.`], [A(R.max), `That is only the ${k === "pict" ? "longest row" : k === "dot" ? "tallest stack" : k === "stem" ? "longest row" : "tallest column"}.`]], [[A(N + sc.step), "Add every " + R.pieces[0] + " once."], [A(N - 1), "Add every " + R.pieces[0] + " once."]]), why:k === "dot" ? `One dot is one ${wOne(c)}. There are ${N} dots.` : k === "stem" ? `Each leaf is one ${wOne(c)}. There are ${N} leaves.` : `Add them all: ${f.filter(v => v).map(vs).join(" + ")} = ${N}.`, on:idx.filter(i => f[i]), gd:"all", w:k === "dot" || k === "stem" ? `${N} ${k === "dot" ? "dots" : "leaves"}: ${A(N)}` : `${f.filter(v => v).map(vs).join(" + ")} = ${N}` });
    if(k === "col" || k === "pict"){
      const i = k === "col" ? g.pick(idx.filter(j => !onGrid(f[j])).length ? idx.filter(j => !onGrid(f[j])) : idx) : g.pick(idx.filter(j => !isInt(f[j] / R.K)).length ? idx.filter(j => !isInt(f[j] / R.K)) : idx);
      if(k === "col"){
        o.unit = { ask:"What is one gap on the scale worth?", opts:dedupe([[A(sc.step), 1], sc.step === 1 ? null : [A(1), `The lines are numbered 0, ${vs(sc.step)}, ${vs(2 * sc.step)}, so one gap is ${vs(sc.step)}.`], [A(sc.top), "That is the top of the scale."]].filter(Boolean), [[A(2 * sc.step), "Look at two lines next to each other."], [A(5 * sc.step), "Look at two lines next to each other."]]), why:`The lines are numbered 0, ${vs(sc.step)}, ${vs(2 * sc.step)}, …, so each gap is worth ${vs(sc.step)}.`, on:[], gd:"gap", w:`one gap: ${A(sc.step)}` };
        o.read = { ask:`How many ${of} are there for ${cats[i]}?`, opts:colRead(i), why:`Go up to the top of the column, then straight across to the scale: ${vs(f[i])}${onGrid(f[i]) ? "" : sc.step === 2 ? `, halfway between ${f[i] - 1} and ${f[i] + 1}` : ""}.`, on:[i], gd:"read", w:`${cats[i]}: ${A(f[i])}` };
      } else {
        const K = R.K, h = !isInt(f[i] / K), s = f[i] / K;
        o.unit = h ? { ask:"What does half a symbol stand for?", opts:dedupe([[A(K / 2), 1], [`half a ${R.one}`, `One symbol is ${A(K)}, so half of it is half of ${K}.`], [A(K), "That is a whole symbol."]]), why:`The key says one symbol is ${A(K)}. Half a symbol is half of ${K}: ${vs(K / 2)}.`, on:[], gd:"key", w:`half a symbol: ${A(K / 2)}` }
          : { ask:"What does one symbol stand for?", opts:dedupe([[A(K), 1], [A(1), "Look at the key under the graph."], [A(K * 2), "Look at the key under the graph."]]), why:`The key says one symbol is ${A(K)}.`, on:[], gd:"key", w:`one symbol: ${A(K)}` };
        o.read = { ask:`How many ${of} are there for ${cats[i]}?`, opts:dedupe([[A(f[i]), 1], [A(Math.ceil(s)), `That is how many symbols there are. Each one stands for ${K}.`], h ? [A(Math.ceil(s) * K), "The last symbol is only half."] : [A(f[near(i)]), `That is ${cats[near(i)]}.`]], [[A(f[i] + K), "Count the symbols again."]]), why:`${Math.floor(s) ? `${Math.floor(s)} whole ${Math.floor(s) === 1 ? "symbol" : "symbols"}: ${Math.floor(s)} × ${K} = ${Math.floor(s) * K}` : "No whole symbols"}${h ? `, and half a symbol is ${vs(K / 2)} more: ${vs(f[i])}` : ""}.`, on:[i], gd:"read", w:`${vs(s)} × ${K} = ${vs(f[i])}` };
      }
      const a = R.top, b = g.pick(oth(a, idx).filter(j => f[j] !== f[a])), d = f[a] - f[b];
      o.two = { ask:`How many more ${of} for ${cats[a]} than for ${cats[b]}?`, opts:dedupe([[A(d), 1], [A(f[a] + f[b]), "That is the two added together. \"How many more\" is the difference."], [A(f[a]), `That is all of ${cats[a]}. Take away ${cats[b]}.`]], [[A(f[b]), `That is ${cats[b]}. Find the difference.`], [A(d + 1), "Read both values again."]]), why:`${cats[a]} is ${vs(f[a])} and ${cats[b]} is ${vs(f[b])}. The difference is ${vs(f[a])} − ${vs(f[b])} = ${vs(d)}.`, on:[a, b], gd:"two", w:`${vs(f[a])} − ${vs(f[b])} = ${vs(d)}` };
      o.all = total(); return o;
    }
    if(k === "dot"){
      const vp = VPD[q0(R)] || (v => `have ${v}`), big = idx.filter(i => f[i] > 1), i = g.pick(big), j = near(i), cut = g.pick(idx.filter(i => i > 0 && i < n - 1 && f[i] && f[i] < f.slice(i).reduce((s, x) => s + x, 0))), ge = sum(f.slice(cut)), c0 = R.lo + cut;
      o.unit = { ask:"What does one dot stand for?", opts:[[`one ${wOne(c)}`, 1], ["the number 1", `The numbers are along the line. Each dot is one ${wOne(c)}.`], [`all the ${of}`, `There is a dot for each ${wOne(c)}.`]], why:`Each ${wOne(c)} is one dot, above the number on the line.`, on:[], gd:"dot1", w:`one dot: one ${wOne(c)}` };
      o.read = { ask:`How many ${of} ${vp(cats[i])}?`, opts:dedupe([[A(f[i]), 1], [A(+cats[i]), `${cats[i]} is the number on the line. Count the dots above it.`], j != null ? [A(f[j]), `Those are the dots above ${cats[j]}.`] : null].filter(Boolean), [[A(f[i] + 1), "Count the dots again."], [A(N), "That is every dot."]]), why:`Find ${cats[i]} on the line and count the dots above it: ${f[i]}.`, on:[i], gd:"read", w:`above ${cats[i]}: ${f[i]} ${f[i] === 1 ? "dot" : "dots"}` };
      o.two = { ask:`How many ${of} ${vp(c0 + " or more")}?`, opts:dedupe([[A(ge), 1], [A(f[cut]), `Those are the dots above ${c0} only. "Or more" means everything to the right as well.`], [A(ge - f[cut]), `"${c0} or more" includes ${c0}.`]], [[A(N - ge), `Those are the ones below ${c0}.`], [A(N), "That is every dot."]]), why:`Count the dots above ${c0} and everything to the right: ${f.slice(cut).filter(v => v).join(" + ")} = ${ge}.`, on:idx.slice(cut).filter(i => f[i]), gd:"from", w:`${f.slice(cut).filter(v => v).join(" + ")} = ${ge}` };
      o.all = total(); return o;
    }
    if(k === "stem"){
      const rows = idx.filter(i => f[i] > 1 && R.lo + i > 0), i = g.pick(rows.length ? rows : idx.filter(i => f[i])), hi = R.v[N - 1], lo = R.v[0], ex = R.v.filter(x => x >= 21 && x !== R.key0 && x % 10 && x % 10 !== Math.floor(x / 10)), e = g.pick(ex.length ? ex : R.v), s = Math.floor(e / 10), l = e % 10, bigLeaf = sortN(R.v.filter(x => Math.floor(x / 10) < R.hi).slice()).sort((p, q) => q % 10 - p % 10)[0];
      o.unit = { ask:`What does ${s} | ${l} stand for?`, opts:dedupe([[String(e), 1], [`${s} and ${l}`, `The stem is the tens and the leaf is the ones: one value, not two.`], [`${s}.${l}`, "Look at the key: the stem is tens, not ones."]]), why:`The key says how to read it: ${s} tens and ${l} ${l === 1 ? "one" : "ones"} is ${e}.`, on:[], gd:"leaf", e, w:`${s} | ${l} is ${e}` };
      o.read = { ask:"What is the highest value?", opts:dedupe([[String(hi), 1], [String(hi % 10), "That is only the leaf. Put the stem in front of it."], [String(bigLeaf), `${bigLeaf % 10} is a bigger leaf, but its stem is only ${Math.floor(bigLeaf / 10)}.`]], [[String(lo), "That is the lowest value."]]), why:`Go to the last row, then to its last leaf: ${R.hi} | ${hi % 10} is ${hi}.`, on:[n - 1], gd:"leaf", e:hi, w:`highest: ${hi}` };
      o.two = { ask:`How many values are ${tens(R.lo + i)}?`, opts:dedupe([[String(f[i]), 1], [String(R.lo + i), "That is the stem. Count the leaves beside it."], [String(maxOf(R.leaves[i])), "That is a leaf. Count how many leaves there are."]], [[String(f[i] + 1), "Count the leaves again."], [String(N), "Those are all the leaves."]]), why:`Count the leaves beside the stem ${R.lo + i}: ${f[i]}.`, on:[i], gd:"row", w:`stem ${R.lo + i}: ${f[i]} ${f[i] === 1 ? "leaf" : "leaves"}` };
      o.all = total(); return o;
    }
    if(k === "hist"){
      const i = g.pick(idx.filter(i => f[i] > 1)), C = R.C, U = c.u, cut = g.pick(idx.filter(i => i > 0 && i >= n - 3 && i < n - 1)), ge = sum(f.slice(cut)), d = g.pick(idx.filter(i => i > 0 && i < n - 1)), vp = VPH[q0(R)] || (v => `have ${v} or more`);
      o.unit = { ask:`Which values go in the column from ${C[d].a} to ${C[d].b}?`, opts:[[`${C[d].a} up to just below ${C[d].b}`, 1], [`only ${C[d].a} and ${C[d].b}`, "The column covers everything in between as well."], [`${C[d].a} to ${C[d].b}, with both ends`, `A value of ${C[d].b} goes in the next column, or it would be counted twice.`]], why:`The column holds every value from ${C[d].a} up to, but not including, ${C[d].b}. We write ${C[d].a} to <${C[d].b}.`, on:[d], gd:"class", w:`${C[d].a} ≤ value < ${C[d].b}` };
      o.read = { ask:`How many ${of} are in the class ${cats[i]}?`, opts:colRead(i), why:`Go up to the top of the column, then straight across to the scale: ${f[i]}.`, on:[i], gd:"read", w:`${cats[i]}: ${A(f[i])}` };
      o.two = { ask:`How many ${of} ${vp(C[cut].a)}?`, opts:dedupe([[A(ge), 1], [A(f[cut]), `That is only the class ${cats[cut]}. Add the columns to its right.`], [A(N - ge), `Those are the ones below ${C[cut].a}.`]], [[A(N), "That is every column."], [A(ge + 1), "Read each column again."]]), why:`Add the columns from ${C[cut].a} on: ${f.slice(cut).join(" + ")} = ${ge}.`, on:idx.slice(cut), gd:"from", w:`${f.slice(cut).join(" + ")} = ${ge}` };
      o.all = total(); return o;
    }
    /* a line graph */
    const i = g.pick(idx.filter(j => j > 0 && j < n - 1)), at = l => (ATT[q0(R)] || (x => `at ${x}`))(l), V = `the ${VN[q0(R)] || "value"}`, b = g.pick(idx.filter(j => j < n - 1 && f[j + 1] !== f[j])), md = (f[b] + f[b + 1]) / 2, p = g.pick(idx.filter(j => j < n - 2)), qn = g.pick(idx.filter(j => j > p + 1 && f[j] !== f[p]).concat(f[n - 1] !== f[p] ? [n - 1] : [])), q2 = qn == null ? n - 1 : qn, d = f[q2] - f[p];
    const lo = Math.floor(f[i] / sc.step) * sc.step, j = near(i);
    const sg = sc.small || sc.step, ng = Math.round(sc.step / sg); o.unit = ng > 1 ? { ask:"What is one small gap on the scale worth?", opts:dedupe([[A(sg), 1], [A(sc.step), `That is the gap from one number to the next. It is cut into ${ng} small gaps.`], [A(1), `From 0 to ${vs(sc.step)} there are ${ng} small gaps, so each one is ${vs(sc.step)} ÷ ${ng}.`]], [[A(2 * sc.step), "Look at two thin lines next to each other."], [A(sc.top), "That is the top of the scale."]]), why:`From 0 to ${vs(sc.step)} there are ${ng} small gaps, and ${vs(sc.step)} ÷ ${ng} = ${vs(sg)}.`, on:[], gd:"gap", w:`one small gap: ${A(sg)}` }
      : { ask:"What is one gap on the scale worth?", opts:dedupe([[A(sc.step), 1], [A(2 * sc.step), "Look at two lines next to each other."], [A(sc.top), "That is the top of the scale."]], [[A(5 * sc.step), "Look at two lines next to each other."]]), why:`The lines are numbered 0, ${vs(sc.step)}, ${vs(2 * sc.step)}, …, so each gap is worth ${vs(sc.step)}.`, on:[], gd:"gap", w:`one gap: ${A(sc.step)}` };
    o.read = { ask:`What was ${V} ${at(cats[i])}?`, opts:dedupe([[A(f[i]), 1], onGrid(f[i]) ? null : [A(lo), `The point is above the line for ${lo}.`], j == null ? null : [A(f[j]), `That is the reading ${at(cats[j])}.`]].filter(Boolean), [[A(lo + sc.step), "Go across from the point itself."], [A(f[i] + 2 * sc.step), "Go across from the point itself."]]), why:`Go up from ${tmn(R, cats[i])} to the point, then straight across to the scale: ${A(f[i])}.`, on:[i], gd:"read", w:`${at(cats[i])}: ${A(f[i])}` };
    const wd = d > 0 ? "rose" : "fell"; 
    o.two = { ask:`How did ${V} change from ${tmn(R, cats[p])} to ${tmn(R, cats[q2])}?`, opts:dedupe([[`It ${wd} by ${A(Math.abs(d))}`, 1], [`It ${d > 0 ? "fell" : "rose"} by ${A(Math.abs(d))}`, `It went from ${A(f[p])} to ${A(f[q2])}. Is that up or down?`], [`It ${wd} by ${A(maxOf([f[p], f[q2]]))}`, "That is one of the readings. The change is the difference."]]), why:`${A(f[p])} ${at(cats[p])} and ${A(f[q2])} ${at(cats[q2])}: it ${wd} by ${A(Math.abs(d))}.`, on:[p, q2], gd:"two", w:`${vs(maxOf([f[p], f[q2]]))} − ${vs(minOf([f[p], f[q2]]))} = ${vs(Math.abs(d))}` };
    const ht = (HALF[q0(R)] || (l => `halfway between ${l} and the next reading`))(cats[b]), hw = /^(on|after|halfway)/.test(ht) ? ht : `at ${ht}`;
    o.all = { ask:`What was ${V} ${hw}?`, opts:dedupe([[`about ${A(md)}`, 1], [`exactly ${A(md)}`, "Nobody took a reading then. The line between two points is only an estimate."], [`exactly ${A(f[b + 1])}`, `That is the reading ${at(cats[b + 1])}.`]]), why:`It is halfway between ${A(f[b])} and ${A(f[b + 1])}, so about ${A(md)}. Nobody measured it, so we can't be exact.`, on:[b, b + 1], gd:"half", b, w:`about ${A(md)}` };
    return o;
  }
  const q0 = R => R.c.id;
  /* questions answered by tapping a part of the graph */
  function tapItems(R, g){
    const { kind:k, f, cats, c } = R, n = R.n, idx = f.map((v, i) => i), L = [], s = sortN(f), uniqV = v => f.filter(x => x === v).length === 1, A = v => amt(R, v), P = R.pieces[0];
    const add = (ask, right, why, msg) => L.push({ tap:true, ask, right:[].concat(right), why, on:[].concat(right), gd:"read", msg });
    if(k === "line"){
      const V = VN[q0(R)] || "value", at = l => (ATT[q0(R)] || (x => `at ${x}`))(l);
      if(uniqV(R.max)) add(`Tap the point where the ${V} was highest.`, R.top, `The highest point is ${at(cats[R.top])}: ${A(R.max)}.`); if(uniqV(R.min)) add(`Tap the point where the ${V} was lowest.`, R.low, `The lowest point is ${at(cats[R.low])}: ${A(R.min)}.`);
      const i = g.pick(idx.filter(i => uniqV(f[i]))); if(i != null) add(`Tap the point where the ${V} was ${A(f[i])}.`, i, `Go across from ${vs(f[i])} on the scale to the line: ${at(cats[i])}.`);
      const D = f.slice(1).map((v, i) => Math.abs(v - f[i])), md = maxOf(D); if(D.filter(x => x === md).length === 1){ const j = D.indexOf(md); L.push({ tap:true, ask:"Between which two readings did it change the most? Tap either one.", right:[j, j + 1], on:[j, j + 1], gd:"two", why:`The steepest part is from ${tmn(R, cats[j])} to ${tmn(R, cats[j + 1])}: a change of ${A(md)}.` }); }
      return L;
    }
    if(k === "hist"){
      if(uniqV(R.max)) add(`Tap the class with the most ${R.of}.`, R.top, `The tallest column is ${cats[R.top]}: ${A(R.max)}.`);
      const i = g.pick(idx.filter(i => i > 0)), v = R.C[i].a; add(`Which column does a value of ${v} go in? Tap it.`, i, `The column from ${v} starts at ${v}, so it goes there. The column before it stops just short of ${v}.`);
      const j = g.pick(idx.filter(i => uniqV(f[i]))); if(j != null) add(`Tap the class with ${A(f[j])}.`, j, `Go across from ${f[j]} on the scale: ${cats[j]}.`); return L;
    }
    if(k === "stem"){
      if(uniqV(R.max)) add("Tap the row with the most values.", R.top, `The longest row is stem ${R.lo + R.top}: ${R.max} leaves.`);
      const v = g.pick(R.v); add(`Tap the row that has ${v} in it.`, Math.floor(v / 10) - R.lo, `${v} is ${Math.floor(v / 10)} ${v > 9 && v < 20 ? "ten" : "tens"} and ${v % 10} ${v % 10 === 1 ? "one" : "ones"}: stem ${Math.floor(v / 10)}, leaf ${v % 10}.`); add("Tap the row with the lowest value.", 0, `The first row has the smallest stem, and its first leaf makes ${R.v[0]}.`); return L;
    }
    if(k === "dot"){
      const vp = VPD[q0(R)] || (v => `have ${v}`); if(uniqV(R.max)) add("Tap the most common number.", R.top, `The tallest stack is above ${cats[R.top]}: ${R.max} dots.`);
      const i = g.pick(idx.filter(i => f[i] > 1 && uniqV(f[i]))); if(i != null) add(`${cap1(amt(R, f[i]))} ${vp("the same number")}. Which number? Tap it.`.replace(/the same number (goals|brothers and sisters|letters|laps|books)/, "the same number of $1"), i, `${f[i]} ${f[i] === 1 ? "dot is" : "dots are"} above ${cats[i]}.`);
      const z = idx.filter(i => !f[i]); if(z.length === 1) add("Tap the number with no dots.", z[0], `There is nothing above ${cats[z[0]]}.`); return L;
    }
    const share = isShare(k), F = v => share ? A(v) : A(v);
    if(uniqV(R.max)) add(share ? `Tap the biggest ${P}.` : `Which has the most ${R.of}? Tap it.`, R.top, `The ${share ? "biggest" : k === "pict" ? "longest" : "tallest"} ${P} is ${cats[R.top]}: ${F(R.max)}.`);
    if(uniqV(R.min)) add(share ? `Tap the smallest ${P}.` : `Which has the fewest ${R.of}? Tap it.`, R.low, `The ${share ? "smallest" : "shortest"} ${P} is ${cats[R.low]}: ${F(R.min)}.`);
    const i = g.pick(idx.filter(i => uniqV(f[i]))); if(i != null) add(share ? (k === "pie" ? `Which sector stands for ${F(f[i])}? Tap it.` : `Which part stands for ${F(f[i])}? Tap it.`) : `Which has ${F(f[i])}? Tap it.`, i, `${cats[i]}: ${F(f[i])}.`);
    if(share && s.length > 2){ const q = idx.find(i => f[i] * 4 === R.N); if(q != null) add(`Tap the ${P} that is exactly a quarter.`, q, `${cats[q]} is ${F(f[q])}, and a quarter of ${R.N} is ${vs(f[q])}.`); }
    return L;
  }

  /* =====================================================================
     TAB 2: WHAT CAN WE SAY?  A statement: t, v ("T", "F" or "C" for can't tell), ev (the parts that show it), why, need (for "C")
     ===================================================================== */
  /* things a graph can't tell us, with what we would need to know */
  const CT = {
    cat:{ travel:[["The students who walk live close to school.", "how far away each student lives"], ["The bus is the quickest way to school.", "how long each trip takes"]],
      sport:[["The students who chose tennis are good at it.", "how well they play"], ["More students would choose swimming in summer.", "what they would choose in summer"]],
      fruit:[["All of the fruit gets eaten.", "what happens to it at lunch"], ["The students would rather have chips.", "what they would rather have"]],
      pets:[["The students who chose a dog have one at home.", "which pets they have at home"], ["Cats are easier to look after than dogs.", "how much work each pet is"]],
      music:[["The students who chose drums can already play them.", "what they can play now"], ["The violin is the hardest one to learn.", "how hard each one is to learn"]],
      size:[["The students who need size M are all the same height.", "how tall each student is"], ["Last year's shirts were too small.", "how last year's shirts fitted"]],
      hard:[["The students who found it hard got more wrong.", "their homework marks"], ["It was hard because it was too long.", "why they found it hard"]],
      birds:[["There are more magpies than crows in our suburb.", "a count from the rest of the suburb"], ["The birds came for our lunches.", "why the birds came"]],
      books:[["The comics were borrowed by the youngest students.", "who borrowed each book"], ["Next Monday will look the same.", "next Monday's records"]],
      trees:[["The wattles will grow the fastest.", "how fast each kind grows"], ["All of the trees are still alive.", "which trees have lived"]],
      drinks:[["Water sells because it is cheap.", "why people chose each drink"], ["Monday's sales were the same.", "Monday's sales"]],
      lib:[["Every book that was borrowed was read.", "which books were read"], ["Fewer books were borrowed when it rained.", "the weather on each day"]],
      walk:[["It rained on the day the fewest students walked.", "the weather on each day"], ["The same students walked every day.", "which students walked"]],
      cans:[["The house with the most cans has the most students.", "how many students are in each house"], ["The houses with fewer cans didn't try.", "how hard each house worked"]],
      day:[["Zara sleeps this long every night.", "her diary for other days"], ["Zara would like more time for sport.", "what Zara would like"]],
      fee:[["The excursion is good value.", "what people thought of it"], ["The bus costs less than it did last year.", "last year's budget"]],
      garden:[["The vegies grow better than the flowers.", "how well each part grows"], ["The path is too narrow.", "how wide the path is"]] },
    num:{ quiz:[["The students who scored highest studied the most.", "how long each student studied"], ["The quiz was too easy.", "what was in the quiz"]],
      goals:[["The team won most of its games.", "the other teams' scores"], ["They scored more at the end of the season.", "the date of each game"]],
      sibs:[["Our class is just like the rest of the school.", "answers from the rest of the school"], ["Students with more brothers and sisters share a room.", "who shares a room"]],
      letters:[["The longest name belongs to the tallest student.", "whose name it is, and their height"], ["Long names are harder to spell.", "how well people spell them"]],
      laps:[["The students who swam the most laps train every week.", "who trains, and how often"], ["They would all swim twice as far in 20 minutes.", "how far they swim in 20 minutes"]],
      reads:[["The students who read the most enjoy reading the most.", "how much each student enjoys reading"], ["The books were longer than last time.", "how long the books were"]],
      marks:[["The students with the lowest marks didn't study.", "how long each student studied"], ["The marks will be higher on the next test.", "the marks on the next test"]],
      phone:[["The students spent the time playing games.", "what they did on their phones"], ["The times are longer at the weekend.", "times from a weekend"]],
      plants:[["The tallest plant got the most water.", "how much water each plant got"], ["Every plant will be taller next week.", "next week's heights"]],
      ages:[["The oldest person arrived first.", "when each person arrived"], ["Everyone there is from one family.", "how the people are related"]],
      push:[["The student who did the most trains at a gym.", "who trains, and where"], ["They would do twice as many in two minutes.", "how many they do in two minutes"]],
      riders:[["The bus was late on the busiest day.", "when the bus came each day"], ["Most of the people were students.", "who was on the bus"]],
      height:[["The tallest student plays basketball.", "who plays basketball"], ["The students are all the same age.", "how old each student is"]],
      jump:[["The tallest student jumped the furthest.", "how tall each student is"], ["They jumped further than last year.", "last year's jumps"]],
      apple:[["The heaviest apples taste the best.", "how the apples taste"], ["Every box of apples is like this one.", "the masses in other boxes"]],
      travel:[["The longest trips are by bus.", "how each student travels"], ["The trip home takes longer.", "the times for the trip home"]],
      seed:[["The shortest seedlings got the least sun.", "how much sun each one got"], ["They will double in height by next week.", "next week's heights"]] },
    time:{ temp:[["It was warmer than it was on Monday.", "Monday's temperatures"], ["It was sunny all day.", "how cloudy it was"]],
      plant:[["It grew fastest in the sunniest week.", "how much sun there was each week"], ["It is the tallest sunflower in the school.", "the heights of the other sunflowers"]],
      batt:[["The tablet was used to watch videos.", "what the tablet was used for"], ["A new battery would last longer.", "readings from a new battery"]],
      heart:[["Ravi is fitter than Mia.", "Mia's heart rate after the same run"], ["His heart rate was 70 before the run.", "a reading from before the run"]],
      tank:[["It rained on the day the water level went up.", "the weather that day"], ["The school used less water than last week.", "last week's readings"]] }
  };
  const ctFor = R => R.c.own ? [[`${R.cats[R.top]} would come first if we asked the whole school.`, "answers from the rest of the school"], [`People chose ${R.cats[R.top]} because their friends did.`, "why people chose it"], ["The answers will be the same next year.", "next year's answers"]] : (CT[R.kind === "line" ? "time" : isCat(R.kind) ? "cat" : "num"][q0(R)] || []);
  const SHOWN = { col:"how tall each column is", pict:"what one symbol stands for", pie:"how big each sector is", bar:"how long each part is", dot:"how many dots there are", stem:"what the key says", hist:"how tall each column is", line:"where the points are" };
  function statements(R, g){
    const { kind:k, f, cats, N, c } = R, n = R.n, idx = f.map((v, i) => i), L = [], A = v => amt(R, v), of = R.of, half = N / 2;
    const add = (v, t, ev, why) => L.push({ v:v ? "T" : "F", t, ev:[].concat(ev), why }), ord = idx.slice().sort((a, b) => f[b] - f[a] || a - b), tie = v => f.filter(x => x === v).length > 1;
    ctFor(R).forEach(([t, need]) => L.push({ v:"C", t, ev:[], need, why:`The graph doesn't show ${need}.` }));
    if(isCat(k)){
      const sh = isShare(k), most = i => sh ? `${cats[i]} is the biggest part.` : `${cats[i]} has the most ${of}.`, least = i => sh ? `${cats[i]} is the smallest part.` : `${cats[i]} has the fewest ${of}.`, X = v => A(v);
      if(!tie(R.max)){ add(1, most(ord[0]), ord[0], `${cats[ord[0]]} has ${X(R.max)}, more than any other.`); add(0, most(ord[1]), [ord[1], ord[0]], `${cats[ord[1]]} has ${X(f[ord[1]])}, but ${cats[ord[0]]} has ${X(R.max)}.`); }
      if(!tie(R.min)){ add(1, least(ord[n - 1]), ord[n - 1], `${cats[ord[n - 1]]} has ${X(R.min)}, fewer than any other.`.replace("fewer", c.money || c.un ? "less" : "fewer")); }
      for(let j = 1; j < n - 1; j++) if(f[ord[j]] !== f[ord[j + 1]]){ const a = ord[j], b = ord[j + 1]; add(1, `There ${sh && (c.money || c.un) ? "is" : "are"} more ${c.money ? "money" : c.un ? "space" : of} for ${cats[a]} than for ${cats[b]}.`, [a, b], `${X(f[a])} for ${cats[a]}, ${X(f[b])} for ${cats[b]}.`); add(0, `There ${sh && (c.money || c.un) ? "is" : "are"} more ${c.money ? "money" : c.un ? "space" : of} for ${cats[b]} than for ${cats[a]}.`, [a, b], `${X(f[a])} for ${cats[a]}, but only ${X(f[b])} for ${cats[b]}.`); }
      idx.forEach(a => idx.forEach(b => { if(a === b) return; if(f[a] === 2 * f[b]) add(1, `${cats[a]} has twice as ${c.money || c.un ? "much" : "many"} as ${cats[b]}.`, [a, b], `Twice ${vs(f[b])} is ${vs(f[a])}.`); else if(f[a] > f[b] * 1.35 && f[a] < f[b] * 1.9) add(0, `${cats[a]} has twice as ${c.money || c.un ? "much" : "many"} as ${cats[b]}.`, [a, b], `Twice ${vs(f[b])} is ${vs(2 * f[b])}, but ${cats[a]} has ${vs(f[a])}.`); }));
      if(R.max < half) add(0, `More than half of the ${c.money ? "money" : c.un ? "space" : of} ${c.money || c.un ? "is" : "are"} for ${cats[ord[0]]}.`, ord[0], `Half of ${N} is ${vs(half)}, and ${cats[ord[0]]} has only ${vs(R.max)}.`); else if(R.max > half) add(1, `More than half of the ${c.money ? "money" : c.un ? "space" : of} ${c.money || c.un ? "is" : "are"} for ${cats[ord[0]]}.`, ord[0], `Half of ${N} is ${vs(half)}, and ${cats[ord[0]]} has ${vs(R.max)}.`);
      const [a, b] = [ord[0], ord[1]], s2 = f[a] + f[b]; if(s2 > half && n > 2) add(1, `${cats[a]} and ${cats[b]} together make more than half.`, [a, b], `${vs(f[a])} + ${vs(f[b])} = ${vs(s2)}, and half of ${N} is ${vs(half)}.`); 
      if(n > 3){ const p = ord[1], q = ord[2], t = f[p] + f[q]; if(t < half) add(0, `${cats[p]} and ${cats[q]} together make more than half.`, [p, q], `${vs(f[p])} + ${vs(f[q])} = ${vs(t)}, and half of ${N} is ${vs(half)}.`); }
      if(sh){ const q = idx.find(i => 4 * f[i] === N), z = idx.find(i => 4 * f[i] !== N && Math.abs(4 * f[i] - N) <= N * .34); if(q != null) add(1, `${cats[q]} is exactly a quarter of the whole.`, q, `A quarter of ${N} is ${vs(N / 4)}.`); if(z != null) add(0, `${cats[z]} is exactly a quarter of the whole.`, z, `A quarter of ${N} is ${vs(N / 4)}, but ${cats[z]} has ${vs(f[z])}.`); }
      if(k === "pict"){ const i = g.pick(idx), s = Math.ceil(f[i] / R.K); if(s !== f[i]) add(0, `There ${s === 1 ? "is" : "are"} ${s} ${s === 1 ? R.one : of} for ${cats[i]}.`, i, `There are ${s === 1 ? "is one symbol" : s + " symbols"}, but each one stands for ${R.K}: ${A(f[i])}.`.replace("There are is", "There is")); }
      if(k === "col" || k === "pict"){ add(1, `There are ${N} ${of} altogether.`, idx, `${f.map(vs).join(" + ")} = ${N}.`); }
    }
    if(k === "dot"){
      const vp = VPD[q0(R)] || (v => `have ${v}`), z = idx.filter(i => !f[i]), o1 = idx.filter(i => f[i] === 1); if(!tie(R.max)){ add(1, `The most common number is ${cats[R.top]}.`, R.top, `The tallest stack is above ${cats[R.top]}: ${R.max} dots.`); add(0, `The most common number is ${cats[ord[1]]}.`, [ord[1], R.top], `${cats[ord[1]]} has ${f[ord[1]]} dots, but ${cats[R.top]} has ${R.max}.`); }
      z.slice(0, 1).forEach(i => add(1, `No ${of} ${vp(cats[i])}.`, i, `There are no dots above ${cats[i]}.`)); if(o1.length){ const i = g.pick(o1); add(0, `No ${of} ${vp(cats[i])}.`, i, `There is one dot above ${cats[i]}.`); }
      for(let i = 1; i < n - 1; i++){ const ge = sum(f.slice(i)); if(!f[i]) continue; if(ge > half && ge < N) add(1, `More than half of the ${of} ${vp((R.lo + i) + " or more")}.`, idx.slice(i), `${ge} of the ${N} dots are at ${R.lo + i} or more, and half of ${N} is ${vs(half)}.`); else if(ge < half && ge > N * .22) add(0, `More than half of the ${of} ${vp((R.lo + i) + " or more")}.`, idx.slice(i), `Only ${ge} of the ${N} dots are at ${R.lo + i} or more, and half of ${N} is ${vs(half)}.`); }
      const i = g.pick(idx.filter(i => f[i] > 1)); add(1, `Exactly ${f[i]} ${of} ${vp(cats[i])}.`, i, `There are ${f[i]} dots above ${cats[i]}.`); add(0, `Exactly ${f[i] + 1} ${of} ${vp(cats[i])}.`, i, `There are ${f[i]} dots above ${cats[i]}, not ${f[i] + 1}.`);
    }
    if(k === "stem"){
      const hi = R.v[N - 1], lo = R.v[0], big = R.v.filter(x => Math.floor(x / 10) < R.hi).sort((p, q) => q % 10 - p % 10 || q - p)[0]; add(1, `The highest value is ${hi}.`, n - 1, `The last leaf in the last row makes ${hi}.`); if(big != null && big !== hi) add(0, `The highest value is ${big}.`, [n - 1, Math.floor(big / 10) - R.lo], `${big} is there, but ${hi} is higher.`); add(1, `The lowest value is ${lo}.`, 0, `The first leaf in the first row makes ${lo}.`);
      if(!tie(R.max)){ add(1, `More values are ${tens(R.lo + R.top)} than in any other row.`, R.top, `Stem ${R.lo + R.top} has ${R.max} leaves.`); add(0, `More values are ${tens(R.lo + ord[1])} than in any other row.`, [ord[1], R.top], `Stem ${R.lo + ord[1]} has ${f[ord[1]]} leaves, but stem ${R.lo + R.top} has ${R.max}.`); }
      idx.filter(i => !f[i]).forEach(i => add(1, `Nothing is ${tens(R.lo + i)}.`, i, `There are no leaves beside ${R.lo + i}.`)); const o1 = idx.filter(i => f[i] === 1 && R.lo + i > 0); if(o1.length) add(0, `Nothing is ${tens(R.lo + o1[0])}.`, o1[0], `There is one leaf beside ${R.lo + o1[0]}.`);
      for(let i = 1; i < n; i++){ const ge = sum(f.slice(i)), b = (R.lo + i) * 10; if(ge > half && ge < N) add(1, `More than half of the values are ${b} or more.`, idx.slice(i).filter(j => f[j]), `${ge} of the ${N} leaves are in the rows from ${R.lo + i} on.`); else if(ge < half && ge > N * .2) add(0, `More than half of the values are ${b} or more.`, idx.slice(i).filter(j => f[j]), `Only ${ge} of the ${N} leaves are in the rows from ${R.lo + i} on.`); }
    }
    if(k === "hist"){
      const vp = VPH[q0(R)] || (v => `have ${v} or more`), C = R.C; if(!tie(R.max)){ add(1, `The class with the most ${of} is ${cats[R.top]}.`, R.top, `Its column is the tallest: ${R.max}.`); add(0, `The class with the most ${of} is ${cats[ord[1]]}.`, [ord[1], R.top], `${cats[ord[1]]} has ${f[ord[1]]}, but ${cats[R.top]} has ${R.max}.`); }
      for(let i = 1; i < n; i++){ const ge = sum(f.slice(i)); if(i >= n - 3 && i < n - 1){ add(1, `${ge} ${of} ${vp(C[i].a)}.`, idx.slice(i), `${f.slice(i).join(" + ")} = ${ge}.`); if(f[i] !== ge && f[i] > 1) add(0, `${f[i]} ${of} ${vp(C[i].a)}.`, idx.slice(i), `${f[i]} is only the class ${cats[i]}. From ${C[i].a} on there are ${f.slice(i).join(" + ")} = ${ge}.`); } if(ge > half && ge < N * .8) add(1, `More than half of the ${of} ${vp(C[i].a)}.`, idx.slice(i), `${ge} of the ${N}, and half of ${N} is ${vs(half)}.`); else if(ge < half && ge > N * .28) add(0, `More than half of the ${of} ${vp(C[i].a)}.`, idx.slice(i), `Only ${ge} of the ${N}, and half of ${N} is ${vs(half)}.`); }
      L.push({ v:"C", t:`The highest value is ${R.v[N - 1]} ${c.u}.`, ev:[], need:"every value, not just the classes", why:`The last column only says that ${f[n - 1] === 1 ? "one value is" : f[n - 1] + " values are"} from ${C[n - 1].a} up to ${C[n - 1].b}. A histogram hides the values themselves.` });
    }
    if(k === "line"){
      const V = VN[q0(R)] || "value", at = l => (ATT[q0(R)] || (x => `at ${x}`))(l), D = f.slice(1).map((v, i) => v - f[i]), ab = D.map(Math.abs), up = D.every(d => d >= 0), dn = D.every(d => d <= 0), sB = ab.map((d, i) => i).sort((a, b) => ab[b] - ab[a]);
      if(!tie(R.max)){ add(1, `The ${V} was highest ${at(cats[R.top])}.`, R.top, `The highest point is ${at(cats[R.top])}: ${A(R.max)}.`); add(0, `The ${V} was highest ${at(cats[ord[1]])}.`, [ord[1], R.top], `It was ${A(f[ord[1]])} then, but ${A(R.max)} ${at(cats[R.top])}.`); }
      const dnI = D.findIndex(d => d < 0), upI = D.findIndex(d => d > 0); if(up) add(1, `The ${V} never went down.`, idx, "Every part of the line goes up or stays level."); else if(dnI >= 0 && !dn) add(0, `The ${V} never went down.`, [dnI, dnI + 1].concat(D.map((d, i) => d < 0 ? i + 1 : -1).filter(i => i >= 0)), `It fell from ${A(f[dnI])} to ${A(f[dnI + 1])} after ${tmn(R, cats[dnI])}.`); if(dn) add(1, `The ${V} never went up.`, idx, "Every part of the line goes down or stays level."); else if(upI >= 0 && !up) add(0, `The ${V} never went up.`, [upI, upI + 1].concat(D.map((d, i) => d > 0 ? i + 1 : -1).filter(i => i >= 0)), `It rose from ${A(f[upI])} to ${A(f[upI + 1])} after ${tmn(R, cats[upI])}.`);
      if(ab[sB[0]] > ab[sB[1]]){ add(1, `It changed the most between ${tmn(R, cats[sB[0]])} and ${tmn(R, cats[sB[0] + 1])}.`, [sB[0], sB[0] + 1], `That is the steepest part: a change of ${A(ab[sB[0]])}.`); const z = sB[sB.length - 1]; add(0, `It changed the most between ${tmn(R, cats[z])} and ${tmn(R, cats[z + 1])}.`, [z, z + 1, sB[0], sB[0] + 1], `It changed by ${A(ab[z])} then, but by ${A(ab[sB[0]])} between ${tmn(R, cats[sB[0]])} and ${tmn(R, cats[sB[0] + 1])}.`); }
      if(f[n - 1] !== f[0]) add(f[n - 1] > f[0] ? 1 : 0, `The last reading is higher than the first.`, [0, n - 1], `The first is ${A(f[0])} and the last is ${A(f[n - 1])}.`);
      const rv = g.pick(idx), rn = [rv - 1, rv + 1].find(j => j >= 0 && j < n && f[j] !== f[rv]); add(1, `The ${V} was ${A(f[rv])} ${at(cats[rv])}.`, rv, `Go up from ${tmn(R, cats[rv])} to the point, then across: ${A(f[rv])}.`); if(rn != null) add(0, `The ${V} was ${A(f[rn])} ${at(cats[rv])}.`, [rv, rn], `${A(f[rn])} is the reading ${at(cats[rn])}. It was ${A(f[rv])} ${at(cats[rv])}.`);
      const b = g.pick(idx.filter(i => i < n - 1 && f[i] !== f[i + 1])), ht = (HALF[q0(R)] || (l => "halfway"))(cats[b]), hw = /^(on|after|halfway)/.test(ht) ? ht : `at ${ht}`; L.push({ v:"C", t:`The ${V} was exactly ${A((f[b] + f[b + 1]) / 2)} ${hw}.`, ev:[], need:`a reading ${/^(on|after)/.test(ht) ? "from then" : /^half/.test(ht) ? "from then" : "at " + ht}`, why:`Nobody took a reading then. The line between two points is only an estimate.` });
    }
    const seen = new Set(); return L.filter(s => !seen.has(s.t) && seen.add(s.t));
  }
  /* three statements: one true, one false, one we can't tell, in an order that changes */
  function three(R, seed){ const g = rng(seed * 7 + 3), P = statements(R, g), one = v => g.pick(P.filter(s => s.v === v)); const T = one("T"); let F = one("F"); for(let i = 0; i < 12 && F && T && F.t.split(" ")[0] === T.t.split(" ")[0]; i++) F = one("F"); return g.shuf([T, F, one("C")]).filter(Boolean); }

  /* =====================================================================
     TAB 3: WHAT COMES NEXT?
     k: the kind of pattern (steady, level, cycle, none). make() gives the readings so far (f) and the next four (nx).
     lim: values it can never go past, or settles at. far: how far the pattern can be trusted, three answers, the right one first.
     ===================================================================== */
  const PATN = { steady:"steady change", level:"levelling off", cycle:"repeating", none:"no clear pattern" };
  const rd1 = x => Math.round(x * 10) / 10;
  const NLAB = (w, n, a) => Array.from({ length:n }, (_, i) => `${w}${i + (a == null ? 1 : a)}`);
  const WK5 = ["Mon", "Tue", "Wed", "Thu", "Fri"], WK7 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], rep = (L, n) => Array.from({ length:n }, (_, i) => L[i % L.length]);
  function stepsOf(a, lo, hi, n, m, sg){ /* m more after the n shown; the smallest and largest changes are both seen first */
    const D = shuffle([lo, hi].concat(Array.from({ length:n - 3 }, () => rnd(lo, hi)))), E = Array.from({ length:m }, () => rnd(lo, hi)); let v = a; const all = [v]; const odd = Math.random() < .35 ? rnd(1, m - 1) : -1; if(odd >= 0) E[odd] = Math.random() < .5 ? Math.max(1, lo - rnd(2, 3)) : hi + rnd(2, 4); /* now and then a reading outside the sensible range: a prediction isn't a promise */
    D.concat(E).forEach(d => { v = Math.max(0, v + sg * d); all.push(v); }); return { f:all.slice(0, n), nx:all.slice(n) };
  }
  function cycOf(base, sp, n, m, dp){ const P = base.length, z = dp ? 10 : 1, j = () => rnd(-sp, sp), f = Array.from({ length:n }, (_, i) => Math.round(base[i % P] * z + j()) / z), nx = Array.from({ length:m }, (_, h) => { const S = f.filter((_, i) => (n + h - i) % P === 0), a = minOf(S), b = maxOf(S); return Math.round((a + Math.random() * (b - a)) * z) / z; }); if(!dp && Math.random() < .35){ const h = rnd(1, m - 1); nx[h] = Math.max(0, nx[h] - rnd(sp * 2 + 2, sp * 3 + 4)); } return { f, nx }; }
  const PAT = [
    { id:"jar", k:"steady", t:"Mia counts the money in her savings jar every Sunday.", x:"Week", v:"money", V:"Money", y:"Money in the jar ($)", pre:"$", u:"", title:"Money in Mia's savings jar", src:"Mia's notebook", per1:"week", labs:NLAB("", 20), at:l => `in week ${l}`, up:true, H:12, lim:{ lo:0 },
      make:() => stepsOf(rnd(8, 15), 4, 9, 8, 4, 1), farQ:"Will the line keep going up like this?", far:[["Only while Mia keeps saving the same way", 1], ["Yes, for ever", "The graph can't promise that. Mia could spend some, or stop."], ["No, it has to stop at $50", "Nothing in the data stops it at $50."]], farT:"The pattern comes from what Mia does. If she stops saving, or spends some, the pattern changes." },
    { id:"tab", k:"steady", t:"The battery on the class tablet is checked every hour.", x:"Hours after charging", v:"battery", V:"Battery", y:"Battery (%)", pre:"", u:"%", title:"Battery left on the class tablet", src:"our own readings", per1:"hour", labs:NLAB("", 20, 0), at:l => `after ${l} hours`, H:10, lim:{ lo:0, t:"0%: flat" },
      make:() => stepsOf(100, 6, 11, 6, 4, -1), farQ:"What happens if we follow the line for another 10 hours?", far:[["The battery reaches 0% and the pattern stops", 1], ["The battery goes below 0%", "A battery can't hold less than nothing."], ["The battery starts to fill up again", "Only if somebody charges it, and then it is a new pattern."]], farT:"A battery can't go below 0%, so the pattern has to stop there." },
    { id:"candle", k:"steady", t:"The height of a burning candle is measured every 10 minutes.", x:"Minutes", v:"height", V:"Height", y:"Height of the candle (mm)", pre:"", u:" mm", title:"Height of a burning candle", src:"our own measurements", per1:"10 minutes", labs:Array.from({ length:20 }, (_, i) => String(i * 10)), at:l => `after ${l} minutes`, H:9, lim:{ lo:0, t:"0 mm: burnt out" },
      make:() => stepsOf(rnd(120, 126), 8, 14, 7, 4, -1), farQ:"What happens if we follow the line for a long time?", far:[["The candle burns out and the pattern stops", 1], ["The height goes below 0", "A candle can't have a height less than nothing."], ["The candle gets taller again", "Nothing makes a burning candle grow."]], farT:"The height can't go below 0 mm. When the candle burns out, the pattern stops." },
    { id:"book", k:"steady", t:"Sam writes down the page he is up to every night. The book has 240 pages.", x:"Night", v:"page", V:"Page", y:"Page Sam is up to", pre:"page ", u:"", title:"How far Sam has read", src:"Sam's reading log", per1:"night", labs:NLAB("", 20), at:l => `on night ${l}`, up:true, H:9, lim:{ hi:240, t:"page 240: the end" },
      make:() => stepsOf(rnd(12, 20), 14, 21, 7, 4, 1), farQ:"What happens if we follow the line for a long time?", far:[["Sam finishes the book and the pattern stops", 1], ["Sam reads page 300", "The book only has 240 pages."], ["Sam goes back to page 1", "He might read it again, but the graph can't tell us that."]], farT:"The book ends at page 240, so the pattern has to stop there." },
    { id:"grow", k:"level", t:"The class measures a bean plant at the end of every week.", x:"Week", v:"height", V:"Height", y:"Height (cm)", pre:"", u:" cm", title:"Height of our bean plant", src:"our own measurements", per1:"week", labs:NLAB("", 20), at:l => `after week ${l}`, up:true, H:8, settle:"its full height",
      make:() => levOf(rnd(5, 8), [14, 11, 8, 6, 4, 3, 2, 1, 1, 0]), farQ:"How tall will it be in 8 more weeks?", far:[["About the same as it is now", 1], ["Twice as tall as it is now", "It grew quickly at first, but the changes have been getting smaller."], ["Shorter than it is now", "Nothing in the pattern goes down."]], farT:"The changes get smaller and smaller, so the height settles. The first weeks are no guide to the later ones." },
    { id:"tea", k:"level", t:"The temperature of a cup of tea is measured every 5 minutes.", x:"Minutes", v:"temperature", V:"Temperature", y:"Temperature (°C)", pre:"", u:"°C", title:"Temperature of a cup of tea", src:"our thermometer", per1:"5 minutes", labs:Array.from({ length:20 }, (_, i) => String(i * 5)), at:l => `after ${l} minutes`, H:8, settle:"the temperature of the room",
      make:() => levOf(rnd(80, 86), [-17, -13, -9, -7, -5, -3, -2, -1, -1, 0]), farQ:"What will the temperature be in another hour?", far:[["About the temperature of the room", 1], ["0°C", "Tea doesn't get colder than the room it is in."], ["Hot again", "Nothing in the pattern goes up."]], farT:"It cools quickly at first, then more slowly, and settles near the temperature of the room." },
    { id:"type", k:"level", t:"Ana practises typing and takes the same test every week.", x:"Week", v:"speed", V:"Speed", y:"Words typed in a minute", pre:"", u:" words", title:"Ana's typing speed", src:"Ana's test results", per1:"week", labs:NLAB("", 20), at:l => `in week ${l}`, up:true, H:8, settle:"her best speed",
      make:() => levOf(rnd(12, 16), [9, 7, 5, 4, 3, 2, 1, 1, 1, 0]), farQ:"How fast will she be in 8 more weeks?", far:[["A little faster than now, or about the same", 1], ["Twice as fast as now", "She improved quickly at first, but the changes have been getting smaller."], ["Back to her first speed", "Nothing in the pattern goes down."]], farT:"The changes get smaller and smaller, so her speed is settling." },
    { id:"lunch", k:"cycle", per:5, t:"The canteen counts the lunches it sells every school day.", x:"School day", v:"lunches", V:"Lunches", y:"Lunches sold", pre:"", u:" lunches", title:"Lunches sold at the canteen", src:"canteen records", per1:"day", labs:rep(WK5, 40), at:l => `on ${DAYN[l]}`, H:10, same:l => `${DAYN[l]}s`, one:"week",
      make:() => cycOf([rnd(30, 34), rnd(38, 42), rnd(34, 37), rnd(44, 48), rnd(62, 68)], 3, 15, 4), farQ:"Will the pattern hold in the school holidays?", far:[["No, the canteen is closed", 1], ["Yes, the pattern always repeats", "It repeats only while the reason for it stays the same."], ["Yes, but only on Fridays", "Nobody buys lunch from a closed canteen, even on a Friday."]], farT:"The pattern repeats because school weeks repeat. When the reason changes, so does the pattern." },
    { id:"pool", k:"cycle", per:7, t:"The town pool counts its visitors every day in January.", x:"Day", v:"visitors", V:"Visitors", y:"Number of visitors", pre:"", u:" visitors", title:"Visitors to the town pool in January", src:"pool records", per1:"day", labs:rep(WK7, 40), at:l => `on ${DAYN[l]}`, H:10, same:l => `${DAYN[l]}s`, one:"week",
      make:() => cycOf([rnd(60, 70), rnd(70, 80), rnd(64, 74), rnd(74, 84), rnd(90, 100), rnd(150, 165), rnd(135, 148)], 6, 14, 4), farQ:"Will it look like this in July?", far:[["No, it will be winter", 1], ["Yes, the pattern always repeats", "It repeats only while the reason for it stays the same."], ["Yes, but only at the weekend", "Winter is cold at the weekend as well."]], farT:"The weekly pattern may stay, but the numbers will be very different. These data are only about January." },
    { id:"tide", k:"cycle", per:4, dp:1, t:"The depth of the water at the jetty is read every 3 hours.", x:"Hours", v:"depth", V:"Depth", y:"Depth of the water (m)", pre:"", u:" m", title:"Depth of the water at the jetty", src:"harbour log", per1:"3 hours", labs:Array.from({ length:40 }, (_, i) => String(i * 3)), at:l => `after ${l} hours`, H:8, same:() => "readings at the same part of the tide", one:"tide",
      make:() => cycOf([1.4, 2.6, 1.5, .5].map(v => v + rnd(-1, 1) / 10), 1, 13, 4, 1), farQ:"Why can we trust this pattern more than most?", far:[["Tides have repeated like this for a very long time", 1], ["Because the graph is a line graph", "The kind of graph doesn't make a pattern true."], ["Because the numbers are small", "The size of the numbers makes no difference."]], farT:"The cause of the tides doesn't change from day to day, so the pattern keeps going. Even so, a storm can change the depth." },
    { id:"die", k:"none", t:"One dice is rolled ten times.", x:"Roll", v:"number", V:"Number", y:"Number rolled", pre:"", u:"", title:"Ten rolls of a dice", src:"our own rolls", per1:"roll", labs:NLAB("", 40), at:l => `on roll ${l}`, H:8, lim:{ lo:1, hi:6 }, full:[1, 6], dots:true,
      make:() => { const L = shuffle([1, 6, 2, 5, 3, 4, rnd(1, 6), rnd(1, 6), rnd(1, 6), rnd(1, 6)]); return { f:L, nx:[0, 1, 2, 3].map(() => rnd(1, 6)) }; }, farQ:"What will the next roll be?", far:[["Any number from 1 to 6", 1], ["A 6, because one is due", "The dice doesn't remember what it rolled before."], ["The same as the last roll", "Each roll is a new chance. The last one makes no difference."]], farT:"Each roll is separate from the one before, so there is no pattern to follow." },
    { id:"net", k:"none", t:"The netball team writes down its goals after every game.", x:"Game", v:"goals", V:"Goals", y:"Goals in the game", pre:"", u:" goals", title:"Goals in each netball game", src:"score sheets", per1:"game", labs:NLAB("", 40), at:l => `in game ${l}`, H:8, lim:{ lo:0 },
      make:() => { const a = rnd(16, 20), L = shuffle([a, a + 14, a + 3, a + 11, a + 7, a + 5, a + 10, a + rnd(2, 12), a + rnd(2, 12)]); return { f:L, nx:[0, 1, 2, 3].map(() => a + rnd(0, 14)) }; }, farQ:"What can we say about the game after that?", far:[["Probably between the lowest and the highest so far", 1], ["It will be higher than the last one", "Sometimes it went up and sometimes it went down."], ["Nothing at all", "We do know what usually happens: every game so far has been in this range."]], farT:"There is no trend to follow, but every game so far has been between two numbers. That is still useful to know." }
  ];
  const PATI = byId(PAT);
  function levOf(a, D){ let v = a; const all = [v]; D.forEach((d, i) => { v += d + (i < 4 ? (d > 0 ? 1 : -1) * rnd(0, 1) : 0); all.push(v); }); return { f:all.slice(0, 7), nx:all.slice(7, 11) }; }
  /* the class's own readings carry their pattern with them */
  const lab3 = (c, i) => c.labs ? c.labs[i] : String(i + 1);
  /* a sensible range for the reading h steps after the readings V */
  function sens(c, V, h){
    const n = V.length, last = V[n - 1], D = V.slice(1).map((v, i) => rd1(v - V[i])); let lo, hi, by = [];
    if(c.k === "steady"){ const a = minOf(D), b = maxOf(D); lo = last + h * a; hi = last + h * b; by = [a, b]; }
    else if(c.k === "level"){ const d = D[n - 2], far = d * (h <= 1 ? 1 : Math.min(h, 2.4)); lo = Math.min(last, last + far); hi = Math.max(last, last + far); by = [d]; if(lo === hi){ lo -= 1; hi += 1; } }
    else if(c.k === "cycle"){ const S = V.filter((_, i) => (n - 1 + h - i) % c.per === 0); lo = minOf(S); hi = maxOf(S); by = S; if(lo === hi){ const p = c.dp ? .1 : 1; lo -= p; hi += p; } }
    else { lo = minOf(V); hi = maxOf(V); by = [lo, hi]; if(c.full){ lo = c.full[0]; hi = c.full[1]; } }
    const L = c.lim || {}; if(L.lo != null){ lo = Math.max(lo, L.lo); hi = Math.max(hi, L.lo); } if(L.hi != null){ lo = Math.min(lo, L.hi); hi = Math.min(hi, L.hi); }
    const least = c.dp ? .1 : 1; if(hi - lo < least){ if(L.hi != null && lo + least > L.hi) lo = hi - least; else hi = lo + least; } return { lo:rd1(lo), hi:rd1(hi), by };
  }
  const val3 = (c, v) => `${c.pre || ""}${vs(v)}${c.u || ""}`;
  /* short for the graph: $53, 53%, 53 */
  const sh3 = (c, v) => `${c.pre === "$" ? "$" : ""}${vs(v)}${/^(%|°C)$/.test(c.u || "") ? c.u : ""}`;
  /* two numbers, with the unit written as we would say it: $53 to $56, 53% to 56%, 29 to 34 lunches, page 120 to 140 */
  const span3 = (c, a, b, w) => { const p2 = c.pre === "$" ? "$" : "", u1 = /^(%|°C)$/.test(c.u || "") ? c.u : ""; return `${c.pre || ""}${vs(a)}${u1} ${w || "to"} ${p2}${vs(b)}${c.u || ""}`; };
  const chg = d => (d > 0 ? "+" : d < 0 ? MINUS : "") + vs(Math.abs(d));
  /* what the class's range is worth: does it catch the reading, and does it say enough? */
  function judge(c, r, s, real){
    const w = r[1] - r[0], sw = Math.max(s.hi - s.lo, c.dp ? .2 : 2), hit = real == null ? null : real >= r[0] - 1e-9 && real <= r[1] + 1e-9;
    const wide = w > sw * 2.6 + (c.dp ? .3 : 3), thin = w < sw * .34;
    return { hit, wide, thin, ok:hit && !wide };
  }

  /* =====================================================================
     TAB 4: IS IT FAIR?   Every graph here is made up.
     k: the trick. p = 1 draws the unfair graph, p = 0 the fair one, and the board can draw anything in between.
     look: what the unfair graph seems to say (the first one is what most people see); fair: a fair headline first.
     ===================================================================== */
  const TRICK = {
    zero:{ n:"The axis doesn't start at 0", a:"where the axis starts", fix:"Start the axis at 0", w:"the axis starts late" },
    scale:{ n:"The numbers up the side aren't evenly spaced", a:"the numbers up the side", fix:"Space the numbers evenly", w:"the scale is uneven" },
    times:{ n:"The times along the bottom aren't evenly spaced", a:"the times along the bottom", fix:"Space the times evenly", w:"the times are uneven" },
    size:{ n:"The picture grows in two directions", a:"the width of the picture", fix:"Use more pictures, all the same size", w:"the picture is too wide" },
    tilt:{ n:"The graph is tilted, and the front looks bigger", a:"the front edge", fix:"Draw it flat", w:"the front looks bigger" },
    squash:{ n:"The scale goes far too high", a:"the top of the scale", fix:"Use a scale that fits the data", w:"the scale squashes the line" },
    window:{ n:"Only part of the story is shown", a:"how much of the data is shown", fix:"Show all the data", w:"some data are missing" }
  };
  const TK = Object.keys(TRICK);
  const FAIR = [
    { id:"points", k:"zero", head:"Gold House miles ahead!", t:"A poster at the sports carnival.", cats:["Red", "Blue", "Green", "Gold"], f:[184, 187, 186, 196], top:200, lo:180, step:4, step0:50, a:0, b:3, x:"House", y:"Points", of:"points", src:"score sheet",
      look:["Gold has about 4 times as many points as Red", "All four houses are nearly level", "Red is winning"], fair:["Gold leads by 9 points", "Gold House miles ahead!", "Gold has four times Red's points"], say:"Gold does have the most points, but its lead over Blue is 196 − 187 = 9 points out of almost 200.", fx:["That is what the unfair graph made it look like.", "Gold has 196 and Red has 184. That isn't four times as many."] },
    { id:"bars", k:"zero", head:"Zing bars: packed with fibre!", t:"An advertisement for a made-up muesli bar.", cats:["Oaty", "Nutto", "Zing"], f:[4.2, 4.4, 5], top:5, lo:4, step:.2, step0:1, a:0, b:2, x:"Muesli bar", y:"Fibre in each bar (g)", of:"g", un:" g", src:"the packets",
      look:["Zing has about 5 times as much fibre as Oaty", "The three bars are nearly the same", "Nutto has the most fibre"], fair:["Zing has a little more fibre than the others", "Zing bars: packed with fibre!", "Oaty has almost no fibre"], say:"Zing has 5 g and Oaty has 4.2 g. The difference is only 0.8 g.", fx:["The three bars are nearly the same, so \"packed\" makes too much of it.", "Oaty has 4.2 g. Its column only looks short because the axis starts at 4."] },
    { id:"attend", k:"zero", head:"Hardly anyone at school on Fridays!", t:"A notice on the staffroom wall.", cats:["Mon", "Tue", "Wed", "Thu", "Fri"], f:[96, 95, 96, 94, 92], top:100, lo:90, step:1, step0:20, a:4, b:0, x:"Day", y:"Students at school (%)", of:"%", un:"%", src:"the roll",
      look:["Friday is only a third of Monday", "Every day is about the same", "Friday is the busiest day"], fair:["A few more students are away on Fridays", "Hardly anyone at school on Fridays!", "Two thirds of students miss Fridays"], say:"On Friday 92% of students are at school. On Monday it is 96%. The difference is 4%.", fx:["92% of students were at school on Friday. That is almost everyone.", "Friday's column looks a third as tall, but 92% of students were there."] },
    { id:"canteen", k:"scale", head:"Pies and wraps: neck and neck!", t:"A slide about the canteen.", cats:["Pies", "Rolls", "Wraps"], f:[20, 10, 100], tk:[0, 10, 20, 50, 100], a:0, b:2, x:"Food", y:"Number sold", of:"sold", src:"canteen records",
      look:["Wraps sell about twice as well as pies", "Wraps sell five times as well as pies", "Rolls sell the best"], fair:["Five wraps sold for every pie", "Pies and wraps: neck and neck!", "Pies sell half as well as wraps"], say:"The canteen sold 100 wraps and 20 pies: 100 ÷ 20 = 5 times as many.", fx:["100 wraps and 20 pies aren't close.", "Half of 100 is 50, and only 20 pies were sold."] },
    { id:"clubs", k:"scale", head:"Every club is doing well!", t:"A page in the school newsletter.", cats:["Chess", "Drama", "Choir", "Soccer"], f:[10, 20, 50, 200], tk:[0, 10, 20, 50, 200], a:0, b:3, x:"Club", y:"Number of members", of:"members", src:"club lists",
      look:["Soccer is about 4 times as big as chess", "Soccer is 20 times as big as chess", "Chess is the biggest club"], fair:["Soccer has more members than the other three put together", "Every club is doing well!", "Soccer has four times as many members as chess"], say:"Soccer has 200 members. The other three have 10 + 20 + 50 = 80.", fx:["Chess has 10 members and soccer has 200. The graph hides that.", "200 ÷ 10 = 20, so it is 20 times as many."] },
    { id:"town", k:"times", head:"Our town has stopped growing!", t:"A letter to the town council.", xs:[1990, 2010, 2020, 2024, 2026], f:[2000, 3000, 3500, 3700, 3800], top:4000, step:1000, x:"Year", y:"People in the town", of:"people", src:"the town's records",
      look:["The town is growing more and more slowly", "The town grows by the same number every year", "The town is getting smaller"], fair:["The town grows by about 50 people every year", "Our town has stopped growing!", "The town grew the most in the 1990s"], say:"From 1990 to 2010 it grew by 1000 people in 20 years. From 2024 to 2026 it grew by 100 in 2 years. Both are 50 a year.", fx:["It grew by 100 people in the last two years.", "It grew by 50 people a year all the way through."] },
    { id:"vine", k:"times", head:"Magic plant food: watch it shoot up!", t:"An advertisement for a made-up plant food.", xs:[0, 2, 4, 6, 20], f:[4, 6, 8, 10, 24], top:25, step:5, x:"Day", y:"Height of the plant (cm)", of:"cm", src:"the plant food company",
      look:["The plant suddenly shoots up at the end", "The plant grows by the same amount every day", "The plant stops growing"], fair:["The plant grew 1 cm every day", "Magic plant food: watch it shoot up!", "The plant grew only at the end"], say:"It grew 2 cm in each 2 days at the start, and 14 cm in the last 14 days. That is 1 cm a day all the way through.", fx:["The plant didn't shoot up. It grew at the same rate all the way through.", "It grew 1 cm a day from the first day."] },
    { id:"cans", k:"size", head:"Recycling has taken off!", t:"A poster in the corridor.", cats:["Last year", "This year"], f:[200, 400], sy:"can", K:100, a:0, b:1, x:"Year", y:"Cans", of:"cans", src:"collection records",
      look:["This year looks about 4 times as big", "This year looks about the same", "Last year looks bigger"], fair:["Twice as many cans as last year", "Recycling has taken off!", "Four times as many cans as last year"], say:"There were 400 cans this year and 200 last year: twice as many.", fx:["\"Taken off\" doesn't say how much. The numbers do: 200 to 400.", "The picture has 4 times the area, but the number only doubled."] },
    { id:"trees", k:"size", head:"Tree Day explodes!", t:"A page on the school website.", cats:["2024", "2026"], f:[30, 90], sy:"tree", K:10, a:0, b:1, x:"Year", y:"Trees", of:"trees", src:"school records",
      look:["2026 looks about 9 times as big", "2026 looks about the same", "2024 looks bigger"], fair:["Three times as many trees as in 2024", "Tree Day explodes!", "Nine times as many trees as in 2024"], say:"90 trees were planted in 2026 and 30 in 2024: three times as many.", fx:["\"Explodes\" doesn't say how much. The numbers do: 30 to 90.", "The picture has 9 times the area, but the number is 3 times as big."] },
    { id:"drinks", k:"tilt", head:"Zing is everyone's favourite!", t:"An advertisement for a made-up drink.", cats:["Zing", "Water", "Pop", "Milk"], f:[30, 36, 20, 14], a:1, b:0, of:"%", un:"%", x:"Drink", src:"100 people were asked",
      look:["Zing is the biggest", "Water is the biggest", "Milk is the biggest"], fair:["Water is the most popular, just ahead of Zing", "Zing is everyone's favourite!", "Half of the people chose Zing"], say:"36% chose water and 30% chose Zing.", fx:["70% of the people chose something else.", "30% chose Zing. Half would be 50%."] },
    { id:"budget", k:"tilt", head:"Sport takes most of our money!", t:"A letter to the school council.", cats:["Sport", "Library", "Music", "Garden"], f:[28, 34, 22, 16], a:1, b:0, of:"%", un:"%", x:"What it is spent on", src:"a school budget",
      look:["Sport gets the most", "The library gets the most", "The garden gets the most"], fair:["The library gets a little more than sport", "Sport takes most of our money!", "Sport gets half of the money"], say:"The library gets 34% and sport gets 28%.", fx:["Most would be more than 50%, and sport gets 28%.", "Sport gets 28%. Half would be 50%."] },
    { id:"screen", k:"squash", head:"Screen time has hardly changed!", t:"A report from a made-up phone company.", labs:["2021", "2022", "2023", "2024", "2025", "2026"], f:[2, 2.4, 2.9, 3.5, 4, 4.6], top:40, step:10, top0:5, step0:1, x:"Year", y:"Hours a day", of:"hours", un:" h", src:"a phone company",
      look:["Screen time has hardly changed", "Screen time has more than doubled", "Screen time has gone down"], fair:["Screen time has more than doubled in five years", "Screen time has hardly changed!", "Screen time is 40 hours a day"], say:"It went from 2 hours a day to 4.6 hours a day: more than double.", fx:["It went from 2 hours a day to 4.6.", "40 is only the top of the scale. The last reading is 4.6 hours."] },
    { id:"lolly", k:"squash", head:"Our prices stay low!", t:"A sign in a made-up lolly shop.", labs:["Jan", "Feb", "Mar", "Apr", "May", "Jun"], f:[1.2, 1.4, 1.7, 2, 2.2, 2.4], top:30, step:10, top0:2.5, step0:.5, x:"Month", y:"Price of a bag ($)", of:"dollars", pre:"$", src:"the shop",
      look:["The price has stayed about the same", "The price has doubled", "The price has gone down"], fair:["A bag costs twice as much as it did in January", "Our prices stay low!", "A bag costs $30"], say:"The price went from $1.20 to $2.40. That is double.", fx:["The price has doubled in five months.", "$30 is only the top of the scale. A bag costs $2.40."] },
    { id:"visits", k:"window", head:"Nobody uses the library any more!", t:"A letter to the principal.", labs:["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], f:[12, 66, 74, 38, 68, 72, 34, 70, 76, 58, 50, 20], from:8, step:20, top:80, x:"Month", y:"Visits a day", of:"visits", src:"library records",
      look:["Library visits are falling fast", "Library visits go up and down", "Library visits are rising"], fair:["Library visits drop in the holiday months", "Nobody uses the library any more!", "Library visits have fallen all year"], say:"Visits are low in January, April, July and December, when there are holidays, and they come back each time.", fx:["Even in December there were 20 visits a day.", "They fell from September, but they rose in February, May and August."] },
    { id:"team", k:"window", head:"Our team is on fire!", t:"A post on the team's page.", labs:NLAB("", 10), f:[30, 27, 28, 22, 24, 15, 10, 12, 18, 25], from:6, step:10, top:30, x:"Game", y:"Goals", of:"goals", src:"score sheets",
      look:["The team keeps scoring more goals", "The team scores fewer goals than it did at the start", "The team scores the same in every game"], fair:["The team is recovering after a bad patch", "Our team is on fire!", "The team scores more than ever"], say:"Goals are rising again, but the first three games were all better than the last one.", fx:["The first three games were all better than the last one.", "The best game was the first one: 30 goals."] }
  ];
  const FAIRI = byId(FAIR);
  /* how much bigger b looks than a, and how much bigger it really is, with the trick at strength p */
  function tiltAreas(c, p){ /* the coloured area you can see: the top face, and the wall under the front half of the circle */
    const T = sum(c.f), s = tiltStart(c), k = Math.cos(p * 62 * D2R), h = Math.sin(p * 62 * D2R) * .42; let a = s; const out = [];
    c.f.forEach(v => { const b = a + v / T * 2 * Math.PI; let A = .5 * (b - a) * k; const n = 60; for(let i = 0; i < n; i++){ const t = a + (b - a) * (i + .5) / n; if(Math.sin(t) > 0) A += Math.sin(t) * (b - a) / n * h; } out.push(A); a = b; });
    const S = sum(out); return out.map(v => v / S * 100);
  }
  /* the sector in the headline sits at the front: its middle points straight down (angles clockwise on the board from the right) */
  const tiltStart = c => Math.PI / 2 - c.f[c.b] / sum(c.f) * Math.PI - 2 * Math.PI * sum(c.f.slice(0, c.b)) / sum(c.f);
  const scaleY = (c, v) => { const L = c.tk; for(let i = 1; i < L.length; i++) if(v <= L[i] + 1e-9) return (i - 1 + (v - L[i - 1]) / (L[i] - L[i - 1])) / (L.length - 1); return 1; };
  function looks(c, p){
    if(c.k === "zero"){ const lo = c.lo * p, r = (c.f[c.b] - lo) / (c.f[c.a] - lo); return { r, real:c.f[c.b] / c.f[c.a] }; }
    if(c.k === "scale"){ const y = v => lerp(v / c.tk[c.tk.length - 1], scaleY(c, v), p); return { r:y(c.f[c.b]) / y(c.f[c.a]), real:c.f[c.b] / c.f[c.a] }; }
    if(c.k === "size"){ const h = c.f[c.b] / c.f[c.a]; return { r:h * lerp(1, h, p), real:h }; }
    if(c.k === "tilt"){ const A = tiltAreas(c, p); return { a:A[c.a], b:A[c.b], real:c.f[c.b], reala:c.f[c.a] }; }
    return {};
  }
  const times1 = r => { const v = r >= 9.5 ? Math.round(r) : Math.round(r * 10) / 10; return vs(v); };

  /* ---------------- questions ---------------- */
  const KINDS = { 1:GK, 2:["col", "pie", "pict", "dot", "stem", "hist", "line", "bar"], 3:["steady", "level", "cycle", "none"], 4:TK };
  /* a dataset for one kind of graph, from the makers above */
  function makeG(kind){
    let q = null; for(let i = 0; i < 40 && !q; i++) q = kind === "col" ? makeCol() : kind === "pict" ? makePict() : isShare(kind) ? makeShare(kind) : kind === "dot" ? makeDot() : kind === "stem" ? makeStem() : kind === "hist" ? makeCls() : makeTime("even");
    if(!q) return null; const o = { kind, ctx:q.ctx }; if(q.f) o.f = q.f.slice(); if(q.K) o.K = q.K; if(kind === "line"){ const g = lineScale(maxOf(q.v)).small || 1; o.f = q.v.map(v => Math.round(v / g) * g); } else if(q.v) o.v = q.v.slice(); if(q.w) o.w = q.w; return o;
  }
  const WANT = { mix:null, cat:["col", "pict"], share:["pie", "bar"], num:["dot", "stem", "hist"], time:["line"] };
  function makeQ(tab, set){
    const w = set && set["k" + tab]; let q = null;
    for(let i = 0; i < 30; i++){
      if(tab <= 2){ const L = WANT[w || "mix"], k = pick(L || KINDS[tab]), g = makeG(k); if(!g) continue; q = Object.assign({ tab }, g, { seed:newSeed() }); }
      else if(tab === 3){ const c = pick(PAT.filter(c => !w || w === "mix" || c.k === w)), d = c.make(); q = { tab, kind:c.k, ctx:c.id, f:d.f, nx:d.nx }; }
      else { const c = pick(FAIR.filter(c => !w || w === "mix" || c.k === w)); q = { tab, kind:c.k, ctx:c.id }; }
      if(okQ(q).ok) return q;
    }
    return DEFQ[tab]();
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"col", ctx:"travel", f:[9, 5, 6, 2, 3], seed:11 }),
    2:() => ({ tab:2, kind:"dot", ctx:"quiz", v:[7, 8, 5, 7, 10, 8, 7, 4, 8, 6, 7, 8, 5, 10, 8], seed:4 }),
    3:() => ({ tab:3, kind:"steady", ctx:"jar", f:[12, 17, 21, 30, 36, 41, 48, 54], nx:[60, 67, 72, 80] }),
    4:() => ({ tab:4, kind:"zero", ctx:"points" })
  };
  function okQ(q){
    try {
      const R = derive(q);
      if(q.tab === 1){ const I = R.items; for(const k of ["unit", "read", "two", "all"]) if(!I[k] || I[k].opts.length !== 3) return { ok:false }; return { ok:true }; }
      if(q.tab === 2) return { ok:R.st.length === 3 };
      if(q.tab === 3) return { ok:q.f.length > 3 && q.nx.length > 0 };
      return { ok:!!R.c };
    } catch(e){ return { ok:false, e:String(e) }; }
  }
  const qSig = q => q.own ? "own" + JSON.stringify(q) : [q.tab, q.kind, q.ctx, (q.f || q.v || []).join(",")].join("/");
  function derive(q){
    if(q.tab <= 2){ const R = Object.assign({ tab:q.tab }, graphOf(q)); if(q.tab === 1) R.items = readItems(R, rng(q.seed)); else R.st = three(R, q.seed); R.seed = q.seed; return R; }
    const c = ctxOf(q); if(q.tab === 3) return { tab:3, kind:c.k, c, f:q.f.slice(), nx:q.nx.slice(), n:q.f.length, title:c.title, src:c.src, own:!!q.own };
    return { tab:4, kind:c.k, c, T:TRICK[c.k], title:c.head, src:c.src };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
  const S = { set:{ tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", pred:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ sent:h, ans:true });
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const htm = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* a category's name in its own colour */
  const CATH = (i, t) => `<span class="kc${i % 6}">${htm(t)}</span>`;
  /* the calculator's keys for a × b, a ÷ b (digits as the MMT-100AU names them) */
  const keysOf = s => s.split("").map(ch => ch === "×" ? "mul" : ch === "÷" ? "div" : ch === "=" ? "eq" : ch === "." ? "dot" : ch === "+" ? "add" : ch).filter(k => k !== " ");
  const PRESS = s => `<button type="button" class="kplay" data-keys="${keysOf(s + "=").join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;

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
    ({ 1:stepsRead, 2:stepsSay, 3:stepsNext, 4:stepsFair })[q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  const press = t => { const m = String(t).match(/^([\d.\u202F]+(?: [+×÷\u2212] [\d.\u202F]+)+) = /); return m && /[×÷]/.test(m[1]) ? t + " " + PRESS(m[1].replace(/[ \u202F]/g, "")) : t; };
  const FRH = t => String(t).replace(/(\d+)\/(\d+)/g, (m, a, b) => FR(a, b));
  /* a line of working: words as a sentence, a calculation as maths */
  const wl = t => /[a-z]/i.test(t.replace(/cm|kL|mm/g, "")) ? SENT(FRH(htm(t))) : (/\d\/\d/.test(t) ? FRH(t) : press(t));
  const wls = w => [].concat(w).map(wl);

  /* ---------------- tab 1: read it ---------------- */
  const ITEMS = ["unit", "read", "two", "all"];
  function stepsRead(add, R, set){
    const k = R.kind, I = R.items, T = { unit:k === "pie" ? "The whole circle" : k === "bar" ? "The whole bar" : k === "hist" ? "What goes in a column" : k === "line" && R.sc.small ? "One small gap" : k === "col" || k === "line" ? "One gap on the scale" : k === "pict" ? "Use the key" : k === "dot" ? "One dot" : "One leaf",
      read:"Read one value", two:k === "line" ? "How much did it change?" : isShare(k) ? "Put two parts together" : k === "dot" || k === "hist" ? "Add from here on" : k === "stem" ? "Count a row" : "Compare two", all:k === "line" ? "Between the readings" : isShare(k) ? "Everything else" : "How many altogether?" };
    add("about", "Read the words first", k === "pict" ? "The title says what the graph is about, the key says what a symbol stands for, and the source says where the data came from." : isShare(k) ? "The title says what the graph is about, the names say what each part is, and the source says where the data came from." : k === "stem" ? "The title says what the graph is about, the key says how to read a leaf, and the source says where the data came from." : "The title says what the graph is about, the labels say what each axis shows, and the source says where the data came from.", { dur:1500, w:[SENT(`about: ${htm(lc1(R.title))}`)] });
    ITEMS.forEach(id => { const it = I[id]; if(set.pred) add("p" + id, T[id] + (/\?$/.test(T[id]) ? "" : "?"), it.ask, { live:true }); add(id, T[id], it.why, { dur:id === "all" ? 1700 : 1400, dyn:"p" + id, w:wls(it.w).map((x, i, L) => id === "all" && i === L.length - 1 ? (x.sent ? ANSL(x.sent) : x) : x) }); });
    add("live", "Your turn: read the graph", "Questions about this graph, one after another. Tap the graph, or choose an answer.", { live:true, dur:500 });
  }

  /* ---------------- tab 2: what can we say? ---------------- */
  const VN2 = { T:"True", F:"False", C:"Can't tell" };
  function stepsSay(add, R, set){
    const O = ["First", "Second", "Third"];
    R.st.forEach((s, j) => {
      if(set.pred) add("v" + j, `${O[j]} statement`, `\u201c${s.t}\u201d True, false, or can't we tell? Then show how we know.`, { live:true });
      add("s" + j, s.v === "T" ? "True" : s.v === "F" ? "False" : "We can't tell", s.v === "C" ? `${s.why} It might be true, but this graph can't tell us.` : s.why, { dur:1200, dyn:"v" + j, w:[(j === 2 ? ANSL : SENT)(`\u201c${htm(s.t.replace(/\.$/, ""))}\u201d: ${VN2[s.v].toLowerCase()}`)] });
    });
    add("live", "Your turn: what can we say?", "More statements about this graph. Choose true, false or can't tell, then show the evidence.", { live:true, dur:500 });
  }

  /* ---------------- tab 3: what comes next? ---------------- */
  const HOWP = { steady:c => c.up ? "Going up steadily" : "Going down steadily", level:() => "Levelling off", cycle:() => "Repeating", none:() => "No clear pattern" };
  function patOpts(R){ const c = R.c, k = c.k; return ["steady", "level", "cycle", "none"].map(x => [x, x === "steady" ? (k === "steady" ? HOWP.steady(c) : R.f[R.n - 1] >= R.f[0] ? "Going up steadily" : "Going down steadily") : HOWP[x](c)]); }
  function stepsNext(add, R, set){
    const c = R.c, V = R.f, n = R.n, s = sens(c, V, 1), D = V.slice(1).map((v, i) => rd1(v - V[i])), nl = lab3(c, n), real = R.nx[0], span = `between ${span3(c, s.lo, s.hi, "and")}`, last = V[n - 1], U = c.u && /^ ?[a-z]/i.test(c.u) ? c.u : "", at = c.at ? c.at(nl) : "next";
    const say = c.k === "steady" ? `Every ${c.per1 || "step"} it changes by about the same amount: from ${chg(s.by[0])} to ${chg(s.by[1])}.` : c.k === "level" ? `The changes get smaller: ${D.map(chg).join(", ")}. It is settling down.` : c.k === "cycle" ? `The same shape comes round again and again${c.per ? `, every ${c.per} readings` : ""}. Compare the ${c.same ? c.same(nl) : "matching readings"}.` : `It goes up and down with no order to it. The lowest so far is ${val3(c, minOf(V))} and the highest is ${val3(c, maxOf(V))}.`;
    const how = c.k === "steady" ? `The last reading is ${val3(c, last)}. Add the smallest and the largest change so far: ${span}.` : c.k === "level" ? `The last change was ${chg(s.by[0])}, and the changes are getting smaller. So the next one is ${span}.` : c.k === "cycle" ? `The ${c.same ? c.same(nl) : "matching readings"} so far were ${andL(s.by.map(v => val3(c, v)))}. So the next one is probably ${span}.` : c.full ? `There is no pattern to follow. The next one could be anything ${span}.` : `There is no trend to follow, but every reading so far is ${span}. The next one probably is too.`;
    add("look", "The readings so far", `${c.t || ""} There are ${n} readings. What might the next one be?`.trim(), { dur:900 });
    if(set.pred) add("ppat", "What is the pattern?", "Look at the whole line first, not only at the last point.", { live:true });
    add("pat", c.k === "none" ? "There is no clear pattern" : `The pattern: ${HOWP[c.k](c).toLowerCase()}`, say, { dur:1900, dyn:"ppat", w:c.k === "none" ? [SENT(`no clear pattern: ${vs(minOf(V))} to ${vs(maxOf(V))}`)] : c.k === "cycle" ? [SENT(`repeats every ${c.per} readings`)] : [SENT(`changes: ${D.map(chg).join(", ")}`)] });
    if(set.pred) add("prng", "Predict the next reading", `Drag the two handles to show the range you expect ${at}. Too narrow is a guess; too wide says nothing.`, { live:true });
    add("rng", "A sensible range", how, { dur:1300, dyn:"prng", w:c.k === "steady" ? [`${vs(last)} ${s.by[0] < 0 ? MINUS : "+"} ${vs(Math.abs(s.by[0]))} = ${vs(last + s.by[0])}`, `${vs(last)} ${s.by[1] < 0 ? MINUS : "+"} ${vs(Math.abs(s.by[1]))} = ${vs(last + s.by[1])}`, SENT(`next: ${htm(span)}`)] : [SENT(`next: ${htm(span)}`)] });
    const inn = real >= s.lo - 1e-9 && real <= s.hi + 1e-9;
    add("real", "What happened", `The next reading was ${val3(c, real)}. ${inn ? "It is inside the sensible range." : "It is outside the sensible range. A prediction isn't a promise."}`, { dur:1000, dyn:"preal", w:[SENT(`what happened: ${val3(c, real)}`)] });
    if(!R.own){
      if(set.pred) add("pfar", "How far can we trust it?", c.farQ, { live:true });
      add("far", c.k === "none" ? "Nothing to follow" : "How far can we trust it?", c.farT, { dur:2000, dyn:"pfar", w:[ANSL(c.k === "none" ? "no trend, but a sensible range" : "the further ahead we look, the less sure we are")] });
      add("live", "Your turn: predict again", "Set your range for the next reading, then see what happened.", { live:true, dur:600 });
    }
  }

  /* ---------------- tab 4: is it fair? ---------------- */
  /* three things that could be wrong: the real one and two from other graphs, that this graph doesn't do */
  const OTHERT = { zero:["scale", "size"], scale:["zero", "tilt"], times:["zero", "squash"], size:["zero", "tilt"], tilt:["window", "size"], squash:["window", "times"], window:["times", "squash"] };
  const trickOpts = c => [c.k].concat(OTHERT[c.k]);
  const seemT = (R) => { const c = R.c, L = looks(c, 1); return c.k === "zero" || c.k === "scale" ? `${c.cats[c.b]}'s column is ${times1(L.r)} times as tall as ${c.cats[c.a]}'s.` : c.k === "size" ? `The second picture covers ${times1(L.r)} times as much of the page.` : c.k === "tilt" ? `${c.cats[c.b]} covers ${vs(Math.round(L.b))}% of the picture, and ${c.cats[c.a]} covers ${vs(Math.round(L.a))}%.` : ""; };
  const TRT = {
    zero:c => `The axis starts at ${vs(c.lo)}${c.un || ""}, so we only see the tops of the columns. A column's height should show the whole amount.`,
    scale:c => `The lines are the same distance apart, but the numbers go ${c.tk.map(vs).join(", ")}. One gap is worth ${vs(c.tk[1] - c.tk[0])} and another is worth ${vs(c.tk[c.tk.length - 1] - c.tk[c.tk.length - 2])}.`,
    times:c => { const g = c.xs.slice(1).map((x, i) => x - c.xs[i]), u = c.x.toLowerCase(); return `The times are the same distance apart, but one gap is ${g[0]} ${u}s and another is ${g[g.length - 1]}.`; },
    size:c => `The picture is ${times1(c.f[c.b] / c.f[c.a])} times as tall and ${times1(c.f[c.b] / c.f[c.a])} times as wide, so it covers ${times1((c.f[c.b] / c.f[c.a]) ** 2)} times as much of the page.`,
    tilt:c => `The circle is tilted, so the front edge shows as well. That makes ${c.cats[c.b]}, at the front, look bigger than it is.`,
    squash:c => `The scale goes up to ${c.pre || ""}${vs(c.top)}, but the highest reading is ${c.pre || ""}${c.pre ? c.f[c.f.length - 1].toFixed(2) : vs(c.f[c.f.length - 1])}. The line has no room to show the change.`,
    window:c => `The graph starts ${c.x === "Month" ? "in " + ({ Sep:"September" }[c.labs[c.from]] || c.labs[c.from]) : "at game " + c.labs[c.from]}. We can't see what happened before that.`
  };
  const FXT = {
    zero:c => { const L = looks(c, 0); return `With the axis at 0, ${c.cats[c.b]}'s column is ${vs(Math.round(L.r * 100) / 100)} times as tall as ${c.cats[c.a]}'s, the same as the numbers say.`; },
    scale:c => `With equal steps, ${c.cats[c.b]}'s column is ${times1(looks(c, 0).r)} times as tall as ${c.cats[c.a]}'s, the same as the numbers say.`,
    times:c => c.id === "town" ? "With the years in their true places, the line is straight: the same growth every year." : "With the days in their true places, the line is straight: the same growth every day.",
    size:c => `One picture for every ${c.f[c.a]} ${c.of}, all the same size. Now the picture grows only as much as the number does.`,
    tilt:c => `Drawn flat, only the sectors count. ${c.cats[c.a]} is ${c.f[c.a]}% and ${c.cats[c.b]} is ${c.f[c.b]}%.`,
    squash:c => `With a scale that fits, we can see the change.`,
    window:c => `With all ${c.f.length} ${c.x === "Month" ? "months" : "games"}, the story is different.`
  };
  function stepsFair(add, R, set){
    const c = R.c, T = R.T;
    if(set.pred) add("plook", "At first look…", "Look quickly, the way most people look at a graph. What does it seem to say?", { live:true });
    add("look", "What it seems to say", `${c.look[0]}. ${seemT(R)}`.trim(), { dur:1400, dyn:"plook", w:[SENT(`it seems: ${htm(lcK(c.look[0], c))}`)] });
    if(set.pred) add("ptrick", "What makes it look that way?", "Look at the axes, the numbers and the shapes. Something isn't fair.", { live:true });
    add("trick", T.n, TRT[c.k](c), { dur:1300, dyn:"ptrick", w:[SENT(`why: ${T.w}`)] });
    add("fix", T.fix, FXT[c.k](c), { dur:2200, w:[SENT(`fix: ${lc1(T.fix)}`)] });
    if(set.pred) add("pfair", "Write a fair headline", "Which headline do the data support?", { live:true });
    add("fair", "A fair headline", `${c.say} An unfair graph can be a mistake, or it can be drawn to persuade us.`, { dur:900, dyn:"pfair", w:[ANSL(htm(c.fair[0]))] });
    add("live", "Your turn: change the graph", c.k === "size" ? "Drag the slider to change the width of the second picture. When does it look the way the numbers say?" : `Drag the slider to change ${T.a}. When does it look the way the numbers say?`, { live:true, dur:600 });
  }
  /* a sentence that follows a colon: a small letter, unless it starts with a name on the graph */
  const lcK = (t, c) => (c.cats || []).some(x => t.startsWith(x)) || /^(Friday|Wraps|Gold|Zing)/.test(t) ? t : lc1(t);

  /* what the class chose, added to the step that answers it */
  function tipOf(s){
    const R = S.R, V = S.votes, k = s.dyn, v = k ? V[k === "preal" ? "prng" : k] : null; if(!k || !S.set.pred || v == null) return s.tip;
    const add = t => s.tip + " " + t, just = "Just as we said.";
    if(R.tab === 1){ const o = R.items[k.slice(1)].opts[+v]; return add(o[1] === 1 ? just : `We said ${o[0]}. ${o[1]}`); }
    if(R.tab === 2){ const st = R.st[+k[1]], e = V["e" + k[1]]; if(v !== st.v) return add(`We said ${VN2[v].toLowerCase()} first.`); if(e == null) return add(just); return add(st.v === "C" ? (+e === 0 ? just : "We knew we couldn't tell, but chose something the graph already shows.") : st.ev.includes(+e) ? "Just as we said, with the right evidence." : `We said ${VN2[v].toLowerCase()}, but the evidence is somewhere else.`); }
    if(R.tab === 3){
      if(k === "ppat") return add(v === R.c.k ? just : `We said \u201c${patOpts(R).find(o => o[0] === v)[1].toLowerCase()}\u201d first.`);
      if(k === "prng"){ const j = judge(R.c, v, sens(R.c, R.f, 1)); return add(j.wide ? `Ours was ${span3(R.c, v[0], v[1])}: too wide to be much use.` : j.thin ? `Ours was ${span3(R.c, v[0], v[1])}: very narrow.` : `Ours was ${span3(R.c, v[0], v[1])}.`); }
      if(k === "preal"){ const j = judge(R.c, v, sens(R.c, R.f, 1), R.nx[0]); return add(j.hit ? (j.wide ? "Our range caught it, but it was very wide." : "Our range caught it.") : "Our range missed it."); }
      if(k === "pfar"){ const o = R.c.far[+v]; return add(o[1] === 1 ? just : `We said \u201c${lc1(o[0])}\u201d. ${o[1]}`); }
    }
    if(R.tab === 4){
      const c = R.c; if(k === "plook") return add(+v === 0 ? "That is what we saw too." : "We looked past the drawing and read the numbers. Most people don't.");
      if(k === "ptrick") return add(+v === 0 ? just : `We chose \u201c${lc1(TRICK[trickOpts(c)[+v]].n)}\u201d, but this graph doesn't do that.`);
      if(k === "pfair") return add(+v === 0 ? just : `We chose \u201c${c.fair[+v]}\u201d ${c.fx[+v - 1]}`);
    }
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours: each category keeps its own colour; readings blue; what we point to, or a choice still to be checked, pink; right green.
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
  /* ---------------- small helpers ---------------- */
  const prK = k => k === S.step ? S.pr : 1;
  /* a line that is drawn from p to q during part of the step */
  function growS(sp, key, p, q, c, a, b, o, pr){ const t = ease(seg(pr, a, b)); if(t <= 0) return; sp.push(lnS(key, p, lerp2(p, q, t), c, Object.assign({ own:true }, o))); }
  const inkOn = i => KD[i % 6];
  /* a value in a white pill */
  function pillS(sp, key, x, y, t, o){ o = o || {}; const fs = o.fs || G.u, w = txW(t, fs, "ui") + fs * .9, h = fs * 1.55, a = o.a || "middle", x0 = a === "end" ? x - w : a === "start" ? x : x - w / 2, z = o.z == null ? 6 : o.z, ex = { own:o.own, o:o.o == null ? 1 : o.o, dl:o.dl, ds:o.ds }; const PX = G.px || [2, G.W - 2], X0 = clamp(x0, PX[0], PX[1] - w), Y0 = clamp(y - h / 2, 2, G.H - h - 2); sp.push(rcS(key, X0, Y0, w, h, Object.assign({ rx:h / 2, fill:o.f || "#fff", c:o.c || PK, sw:2, z }, ex))); sp.push(txS(key + "t", X0 + w / 2, Y0 + h / 2 + fs * .35, t, Object.assign({ fs, cls:"ui", c:o.tc || o.c || PK, halo:false, z:z + 1, pri:9 }, ex))); }
  function ringS(sp, key, x, y, w, h, o){ sp.push(rcS(key, x, y, w, h, Object.assign({ rx:Math.min(12, h / 2), fill:"rgba(219,39,119,.07)", c:PK, sw:2.4, z:7 }, o || {}))); }
  /* a trapezium, a sector: a sector of the circle as the strip "bp" bent all the way round */
  const secS = (key, cx, cy, r, a, b, fill, o) => Object.assign({ t:"bp", k:key, x:cx, y:cy - r / 2, L:Math.PI * r, T:r, th:2 * Math.PI, a, b, fill, c:"#fff", sw:2, o:1, z:1 }, o || {});
  const polar = (cx, cy, r, f) => [cx + Math.sin(f * 2 * Math.PI) * r, cy - Math.cos(f * 2 * Math.PI) * r];

  /* where the graph goes: on the left of the card, or above it on a narrow screen */
  function plotA(){ const A = plotA0(); G.px = [A.x, A.x + A.w]; return A; }
  function plotA0(){
    const W = G.W, H = G.H, u = G.u; if(G.wide){ const x = W - G.cw - u * .4; return { x:u * .4, y:u * .3, w:x - u * .9, h:H - u * .6 }; }
    return { x:u * .3, y:u * .2, w:W - u * .6, h:H - u * .4 };
  }

  /* =====================================================================
     ONE GRAPH, any of eight kinds, with its title, labels and source.
     o.on: the parts to pick out (the rest go pale) · o.tap: a part tapped, not checked yet · o.vals: parts to write the value on
     o.gd: how the graph answers a question · o.ring: words to ring · o.lab: "ang" writes the angle or length, "amt" the amount
     Returns where every part is, for tapping.
     ===================================================================== */
  function gx(sp, b, R, o){
    o = o || {}; const u = G.u, k = R.kind, c = R.c, n = R.n, f = R.f, cats = R.cats, on = o.on && o.on.length ? new Set(o.on) : null, op = i => on && !on.has(i) ? .26 : 1, pr = o.pr == null ? 1 : o.pr, late = (a, d) => pr < 1 || o.anim ? { dl:a, ds:d || .3 } : {}, els = [], rg = o.ring || {}, gd = o.gd, vals = new Set(o.vals || []);
    const share = isShare(k), th = u * 1.95, sh = u * 1.25, title = R.title, fsT = fitW([title], b.w - u, u * 1.2, "ui", 9), cx0 = b.x + b.w / 2;
    sp.push(txS("gT", cx0, b.y + u * 1.25, title, { fs:fsT, cls:"ui", c:COL.ink, halo:false, pri:9 }));
    if(rg.title) ringS(sp, "rgT", cx0 - txW(title, fsT, "ui") / 2 - u * .5, b.y + u * .2, txW(title, fsT, "ui") + u, u * 1.55, late(.02, .2));
    const sT = `Source: ${R.src} (${REAL(c)})`.replace("(our own data)", ""), fsS = fitW([sT], b.w - u, u * .74, "ui", 7); sp.push(txS("gS", b.x + b.w - u * .4, b.y + b.h - u * .35, sT, { fs:fsS, cls:"ui", a:"end", c:COL.muted, halo:false, pri:6 }));
    if(rg.src) ringS(sp, "rgS", b.x + b.w - u * .8 - txW(sT, fsS, "ui"), b.y + b.h - u * 1.15, txW(sT, fsS, "ui") + u * .8, u * 1.15, late(.62, .2));
    let top = b.y + th, bot = b.y + b.h - sh; const A = { x:b.x, y:top, w:b.w, h:bot - top }, g = { els, A };
    if(share){
      const t = R.whole || `Altogether: ${amt(R, R.N)}`; sp.push(txS("gN", cx0, A.y + u * .75, t, { fs:fitW([t], b.w - u, u * .95, "ui", 8), cls:"ui", c:COL.line, halo:false, pri:8 })); const said = o.lab === "ang" && (gd === "sum" || gd === "rest" || vals.size) ? on || vals : new Set(); if(gd === "whole") ringS(sp, "rgN", cx0 - txW(t, u * .95, "ui") / 2 - u * .5, A.y - u * .15, txW(t, u * .95, "ui") + u, u * 1.3, late(.45, .25));
      A.y += u * 1.35; A.h -= u * 1.35; const C = cum(f), N = R.N;
      if(k === "pie"){
        const lw = Math.max(...cats.map(s => txW(s, u * .95, "ui"))) + u * 4.6, r = Math.min(A.h / 2 - u * .5, (A.w - lw - u * 2) / 2), tot = r * 2 + u * 1.4 + lw, cx = A.x + (A.w - tot) / 2 + r, cy = A.y + A.h / 2; Object.assign(g, { cx, cy, r });
        const lx = cx + r + u * 1.4, rh = Math.min(u * 2.1, A.h / n);
        for(let i = 0; i < n; i++){
          const m = (C[i] + C[i + 1]) / 2 / N, pull = on && on.has(i) && gd !== "whole" ? u * .35 : 0, q = polar(0, 0, pull, m), y = cy + (i - (n - 1) / 2) * rh, a = 360 * f[i] / N, lb = o.lab === "ang" ? `${vs(a)}°` : amt(R, f[i]).replace(/ .*/, c.un || ""), P = polar(cx + q[0], cy + q[1], r * (f[i] / N < .12 ? .74 : .62), m);
          sp.push(secS("p" + i, cx + q[0], cy + q[1], r, C[i] / N, C[i + 1] / N, KC[i % 6], { o:op(i) })); if(o.tap === i) sp.push(secS("tp", cx, cy, r + u * .3, C[i] / N, C[i + 1] / N, "rgba(219,39,119,.25)", { c:PK, sw:3, z:5 }));
          const fl = Math.min(u * .95, r * .24); if(!said.has(i) && f[i] / N > .045) sp.push(txS("pl" + i, P[0], P[1] + fl * .35, HIDE("v:a" + i, lb), { fs:fl, cls:"ui", c:"#fff", halo:false, z:4, pri:7, o:op(i) < 1 ? .5 : 1 }));
          sp.push(rcS("k" + i, lx, y - u * .45, u * .9, u * .9, { rx:3, fill:KC[i % 6], o:op(i) })); sp.push(txS("n" + i, lx + u * 1.3, y + u * .34, htmT(cats[i]), { fs:Math.min(u * .98, rh * .7), cls:"ui", a:"start", c:KD[i % 6], halo:false, pri:8, o:op(i) < 1 ? .5 : 1 }));
          els.push({ id:i, x:lx - u * .3, y:y - rh / 2, w:lw, h:rh, sec:[C[i] / N, C[i + 1] / N], cx, cy, r, mx:P[0], my:P[1] });
        }
        if(gd === "whole") sp.push(rawS("wh", `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + u * .28).toFixed(1)}" fill="none" stroke="${PK}" stroke-width="3.5"/>`, 5, late(.1, .3).dl == null ? 1 : 1));
        if(gd === "part" && on){ const i = [...on][0], a0 = C[i] / N * 2 * Math.PI - Math.PI / 2, a1 = C[i + 1] / N * 2 * Math.PI - Math.PI / 2, m = (C[i] + C[i + 1]) / 2 / N, q = polar(0, 0, u * .35, m), t = ease(seg(pr, .1, .5)); if(t > 0) sp.push({ t:"arc", k:"pa", x:cx + q[0], y:cy + q[1], r:r + u * .3, a1:a0, a2:lerp(a0, a1, t), c:PK, sw:4, o:1, z:5, own:true }); }
      } else {
        const L = Math.min(A.w - u * 1.6, u * 40), x0 = A.x + (A.w - L) / 2, T = Math.min(u * 5, A.h * .36), y0 = A.y + A.h * .42 - T / 2; Object.assign(g, { x0, L, y0, T });
        for(let i = 0; i < n; i++){
          const x = x0 + L * C[i] / N, w = L * f[i] / N, lb = o.lab === "ang" && !said.has(i) ? `${vs(f[i] * R.cm / N)} cm` : amt(R, f[i]).replace(/ .*/, c.un || ""), fn = Math.min(u * 1.05, (w - u * .3) / txW(cats[i], 1, "ui")), up = i % 2;
          sp.push(rcS("p" + i, x, y0, w, T, { rx:0, fill:KC[i % 6], c:"#fff", sw:2, o:op(i) })); if(o.tap === i) sp.push(rcS("tp", x - 2, y0 - 4, w + 4, T + 8, { rx:6, fill:"rgba(219,39,119,.25)", c:PK, sw:3, z:5 }));
          if(fn >= 8) sp.push(txS("n" + i, x + w / 2, y0 + T / 2 + fn * .35, htmT(cats[i]), { fs:fn, cls:"ui", c:"#fff", halo:false, z:4, pri:8, o:op(i) < 1 ? .5 : 1 })); else { const ly = y0 - u * (up ? 1.9 : .75); sp.push(lnS("nl" + i, [x + w / 2, y0], [x + w / 2, ly + u * .3], KD[i % 6], { sw:1.4, z:1 })); sp.push(txS("n" + i, x + w / 2, ly, htmT(cats[i]), { fs:u * .9, cls:"ui", c:KD[i % 6], halo:false, z:4, pri:8 })); }
          { const yb = y0 + T + u * .9, fv = fitW([lb], Math.max(w - 2, u * 2.4), u * .92, "ui", 7); sp.push(lnS("d0" + i, [x + 1.5, yb - u * .35], [x + 1.5, yb + u * .15], COL.muted, { sw:1.4 })); sp.push(lnS("d1" + i, [x + w - 1.5, yb - u * .35], [x + w - 1.5, yb + u * .15], COL.muted, { sw:1.4 })); sp.push(lnS("d2" + i, [x + 1.5, yb - u * .1], [x + w - 1.5, yb - u * .1], COL.muted, { sw:1.4 })); sp.push(txS("pl" + i, x + w / 2, yb + u * 1.15 + (w < u * 2.2 && up ? u * .95 : 0), HIDE("v:a" + i, lb), { fs:said.has(i) ? Math.min(fv * 1.2, u * 1.15) : fv, cls:"ui", c:said.has(i) ? PK : COL.line, halo:false, pri:7 })); }
          els.push({ id:i, x, y:y0 - u * 2, w, h:T + u * 4, mx:x + w / 2, my:y0 + T / 2 });
        }
        if(o.lab === "ang"){ const yt = y0 + T + u * 4.1, t = `whole bar: ${vs(R.cm)} cm`; sp.push(lnS("w0", [x0, yt - u * .3], [x0, yt + u * .3], COL.ink, { sw:1.8 })); sp.push(lnS("w1", [x0 + L, yt - u * .3], [x0 + L, yt + u * .3], COL.ink, { sw:1.8 })); sp.push(lnS("w2", [x0, yt], [x0 + L, yt], COL.ink, { sw:1.8 })); sp.push(rcS("wb", x0 + L / 2 - txW(t, u * .95, "ui") / 2 - u * .4, yt - u * .6, txW(t, u * .95, "ui") + u * .8, u * 1.2, { fill:"#fff", z:2 })); sp.push(txS("wt", x0 + L / 2, yt + u * .33, t, { fs:u * .95, cls:"ui", c:COL.ink, halo:false, z:3, pri:7 })); }
        if(gd === "whole") ringS(sp, "wh", x0 - u * .25, y0 - u * .25, L + u * .5, T + u * .5, Object.assign({ rx:6, fill:"none", sw:3.5 }, late(.1, .3)));
        if(gd === "part" && on){ const i = [...on][0], x = x0 + L * C[i] / N, w = L * f[i] / N; growS(sp, "pa", [x, y0 + T + u * .8], [x + w, y0 + T + u * .8], PK, .1, .5, { sw:4, z:5 }, pr); }
      }
      if(k === "pie") [...said].forEach((i, j) => { const e = els[i]; pillS(sp, "vp" + i, e.mx, e.my, g.r < u * 7 && said.size > 2 ? amt(R, f[i]).replace(/ .*/, c.un || "") : amt(R, f[i]), Object.assign({ fs:u * .95, c:KD[i % 6] }, late(.25 + j * .12, .25))); });
      return g;
    }
    if(k === "pict"){
      const K = R.K, kh = u * 2, rh = (A.h - kh) / n, nw = Math.min(b.w * .28, txWmax(cats, u * 1.02) + u * .9), most = Math.ceil(R.max / K - 1e-9), s = Math.min(rh * .8, (A.w - nw - u * 3.4) / most * .96), st = Math.min(s * 1.12, (A.w - nw - u * 3.4) / most), x0 = A.x + nw, fs = fitW(cats, nw - u * .8, u * 1.02, "ui", 7);
      for(let i = 0; i < n; i++){ const y = A.y + rh * (i + .5), m = Math.ceil(f[i] / K - 1e-9); if(i) sp.push(lnS("rl" + i, [A.x, A.y + rh * i], [A.x + A.w, A.y + rh * i], COL.grid, { sw:1, z:0 })); if(o.tap === i) ringS(sp, "tp", A.x + 2, y - rh / 2 + 2, A.w - 4, rh - 4); sp.push(txS("n" + i, x0 - u * .55, y + fs * .35, htmT(cats[i]), { fs, cls:"ui", a:"end", c:COL.ink, halo:false, pri:8, o:op(i) < 1 ? .45 : 1 }));
        for(let j = 0; j < m; j++) sp.push(syS("s" + i + "_" + j, x0 + j * st, y - s / 2, s, s, R.sy, SYC[R.sy], Math.min(1, f[i] / K - j), { o:op(i) }));
        els.push({ id:i, x:A.x, y:y - rh / 2, w:A.w, h:rh, mx:x0 + f[i] / K * st + u * .4, my:y, st, s, x0 }); if(vals.has(i)) sp.push(txS("v" + i, x0 + (f[i] / K) * st + u * .5, y + u * .38, amt(R, f[i]).replace(/ .*/, ""), Object.assign({ fs:u * 1.1, cls:"ui", a:"start", c:PK, pri:9, z:6 }, late(.3, .3)))); }
      sp.push(lnS("ax", [x0 - u * .25, A.y], [x0 - u * .25, A.y + rh * n], COL.ink, { sw:2.2, z:2 }));
      const kt = `= ${amt(R, K)}`, sk = u * 1.6, kw = sk + u * .5 + txW(kt, u, "ui"), kx = A.x + (A.w - kw) / 2, ky = A.y + rh * n + kh * .55; sp.push(syS("ks", kx, ky - sk / 2, sk, sk, R.sy, SYC[R.sy])); sp.push(txS("kt", kx + sk + u * .5, ky + u * .35, kt, { fs:u, cls:"ui", a:"start", halo:false, pri:8 })); if(rg.key || gd === "key") ringS(sp, "rgK", kx - u * .5, ky - u * .95, kw + u, u * 1.9, late(gd ? .1 : .32, .25));
      if(gd === "key" && els.length){ const h = f.findIndex(v => !isInt(v / K)); if(h >= 0){ const e = els[h], j = Math.floor(f[h] / K); ringS(sp, "rgH", e.x0 + j * e.st - u * .2, e.my - e.s / 2 - u * .15, e.s / 2 + u * .4, e.s + u * .3, late(.4, .25)); pillS(sp, "rgHt", e.x0 + j * e.st + e.s / 2 + u * .7, e.my, amt(R, K / 2), Object.assign({ a:"start", fs:u * .95 }, late(.6, .25))); } }
      if(gd === "read" && on){ const i = [...on][0], e = els[i], m = Math.ceil(f[i] / K - 1e-9); let v = 0; for(let j = 0; j < m; j++){ v = Math.min(f[i], (j + 1) * K); const last = j === m - 1; sp.push(txS("ct" + j, e.x0 + j * e.st + e.s * (last && !isInt(f[i] / K) ? .25 : .5), e.my + e.s * .5 + u * .55, vs(v), Object.assign({ fs:Math.min(u * .95, e.st * .5), cls:"ui", c:PK, pri:9, z:6 }, late(.08 + j / m * .55, .2)))); } pillS(sp, "vp", e.x0 + f[i] / K * e.st + u * .5, e.my, amt(R, f[i]), Object.assign({ a:"start", fs:u }, late(.72, .25))); }
      if((gd === "two" || gd === "all") && on) [...on].forEach((i, j) => { const e = els[i]; pillS(sp, "vp" + i, e.x0 + f[i] / K * e.st + u * .5, e.my, vs(f[i]), Object.assign({ a:"start", fs:u }, late(.15 + j * .12, .25))); });
      return g;
    }
    if(k === "stem"){
      const kh = u * 2, most = maxOf(f), rh = Math.min((A.h - kh) / n, u * 2.5), fs = Math.min(rh * .78, u * 1.45), sw = u * 2.6, lw = Math.min((A.w - sw - u) / most, fs * 1.35), W = sw + most * lw, x0 = A.x + (A.w - W) / 2 + sw, y0 = A.y + (A.h - kh - rh * n) / 2;
      sp.push(lnS("ax", [x0 - u * .2, y0], [x0 - u * .2, y0 + rh * n], COL.ink, { sw:2.4, z:2 }));
      for(let i = 0; i < n; i++){ const y = y0 + rh * (i + .5); if(o.tap === i) ringS(sp, "tp", x0 - sw, y - rh / 2 + 1, W + u * .6, rh - 2); sp.push(txS("st" + i, x0 - u * 1.1, y + fs * .35, String(R.lo + i), { fs, c:KD[0], halo:false, pri:8, o:op(i) < 1 ? .4 : 1 })); R.leaves[i].forEach((v, j) => sp.push(txS("lf" + i + "_" + j, x0 + lw * (j + .55), y + fs * .35, String(v), { fs, halo:false, pri:8, o:op(i) < 1 ? .4 : 1 }))); els.push({ id:i, x:x0 - sw - u, y:y - rh / 2, w:W + u * 3, h:rh, mx:x0 + lw * f[i] + u * .6, my:y }); if((gd === "row" || gd === "all" || vals.has(i)) && (!on || on.has(i)) && f[i]) pillS(sp, "vp" + i, x0 + lw * f[i] + u * .5, y, vals.has(i) || gd !== "row" ? vs(f[i]) : `${f[i]} ${f[i] === 1 ? "leaf" : "leaves"}`, Object.assign({ a:"start", fs:u * .95 }, late(.2 + i * .06, .25))); }
      const e0 = R.key0, ky = A.y + A.h - kh * .4, kt = `Key: ${Math.floor(e0 / 10)} | ${e0 % 10} means ${e0} ${c.u || ""}`.trim(); sp.push(txS("kt", A.x + A.w / 2, ky, kt, { fs:u, cls:"ui", c:COL.line, halo:false, pri:8 })); if(rg.key) ringS(sp, "rgK", A.x + A.w / 2 - txW(kt, u, "ui") / 2 - u * .5, ky - u * 1.1, txW(kt, u, "ui") + u, u * 1.55, late(.32, .25));
      if(gd === "leaf" && o.e != null){ const s = Math.floor(o.e / 10) - R.lo, j = R.leaves[s].lastIndexOf(o.e % 10), y = y0 + rh * (s + .5), jj = R.leaves[s].indexOf(o.e % 10), q = o.e === R.v[R.v.length - 1] ? j : jj; ringS(sp, "rg1", x0 - u * 1.1 - fs * .75, y - rh * .45, fs * 1.5, rh * .9, late(.1, .25)); ringS(sp, "rg2", x0 + lw * (q + .55) - fs * .55, y - rh * .45, fs * 1.1, rh * .9, late(.35, .25)); pillS(sp, "vp", x0 + lw * f[s] + u * .6, y, String(o.e), Object.assign({ a:"start", fs:u * 1.05 }, late(.6, .25))); }
      return g;
    }
    /* axes: column graph, histogram, line graph, dot plot */
    const dot = k === "dot", l = u * (dot ? .8 : 4.1), r = u * (k === "hist" ? 1.3 : .8), B = { x:A.x + l, y:A.y + u * (dot ? .5 : 1), w:A.w - l - r, h:A.h - u * (dot ? .5 : 1) - u * 3 }, y0 = B.y + B.h, sc = R.sc, slot = B.w / (k === "hist" ? n + .5 : n), X = i => B.x + slot * (i + (k === "hist" ? .75 : .5)), Y = v => y0 - v / sc.top * B.h, col = i => k === "col" ? KC[i % 6] : HB; Object.assign(g, { B, X, Y, slot });
    /* a number on the scale steps back while a value is read beside it */
    const gvs = gd === "half" && o.b != null ? [] : (gd === "read" || gd === "two") && on && !dot ? [...on].map(i => f[i]) : [], near = v => gvs.some(x => Math.abs(Y(x) - Y(v)) < u * 1.3);
    if(sc.small) for(let v = sc.small; v < sc.top - 1e-9; v += sc.small) if(!isInt(v / sc.step)) sp.push(lnS("gm" + r10(v), [B.x, Y(v)], [B.x + B.w, Y(v)], "#dde5ee", { sw:.9, z:0 }));
    if(!dot){ ticks(sc).forEach(v => { sp.push(lnS("gy" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2.2, z:v ? 0 : 3 })); sp.push(txS("ty" + v, B.x - u * .5, Y(v) + u * .3, vs(v), { fs:Math.min(u * .9, B.h / Math.max(1, ticks(sc).length - 1) * .9), a:"end", c:COL.line, halo:false, pri:7, o:near(v) ? .001 : 1 })); }); sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.2, z:3 })); const yx = b.x + u * .85, yy = B.y + B.h / 2, fy = fitW([R.y], B.h + u * 3, u * .9, "ui", 6); sp.push(txS("gY", yx, yy, R.y, { fs:fy, cls:"ui", c:COL.line, rot:-90, rx:yx, ry:yy, halo:false, pri:7 })); if(rg.y) ringS(sp, "rgY", yx - u * .95, yy - txW(R.y, fy, "ui") / 2 - u * .4, u * 1.4, txW(R.y, fy, "ui") + u * .8, late(.42, .2)); }
    else sp.push(lnS("gy0", [B.x, y0], [B.x + B.w, y0], COL.ink, { sw:2.4, z:3 }));
    const fx = fitW([R.x], B.w, u * .9, "ui", 7); sp.push(txS("gX", B.x + B.w / 2, y0 + u * 2.65, R.x, { fs:fx, cls:"ui", c:COL.line, halo:false, pri:7 })); if(rg.x) ringS(sp, "rgX", B.x + B.w / 2 - txW(R.x, fx, "ui") / 2 - u * .5, y0 + u * 1.75, txW(R.x, fx, "ui") + u, u * 1.35, late(.22, .2));
    if(k === "hist"){ for(let i = 0; i <= n; i++){ const v = i < n ? R.C[i].a : R.C[n - 1].b; sp.push(txS("n" + i, B.x + slot * (i + .25), y0 + u * 1.15, vs(v), { fs:Math.min(u * .92, slot * .52), halo:false, pri:7 })); sp.push(lnS("nt" + i, [B.x + slot * (i + .25), y0], [B.x + slot * (i + .25), y0 + u * .3], COL.ink, { sw:1.6, z:3 })); } }
    else { const num = dot, fsN = num ? Math.min(u * 1.05, slot * .6) : fitW(cats, slot * .97, u * .95, "ui", 5), ev = !num && fsN < 7.5 && n > 5 ? 2 : 1, fs2 = ev > 1 ? fitW(cats, slot * 1.9, u * .95, "ui", 6) : fsN; cats.forEach((t, i) => { if(i % ev) return; sp.push(txS("n" + i, X(i), y0 + u * 1.15, htmT(t), { fs:fs2, cls:num ? "mt" : "ui", c:k === "col" ? KD[i % 6] : COL.ink, halo:false, pri:8, o:op(i) < 1 ? .5 : 1 })); }); }
    const cw = k === "col" ? Math.min(slot * .64, u * 5.2) : slot;
    for(let i = 0; i < n; i++){ els.push({ id:i, x:X(i) - slot / 2, y:B.y - u * .5, w:slot, h:B.h + u * 2.2, mx:X(i), my:dot ? y0 : Y(f[i]) }); if(o.tap === i) sp.push(rcS("tp", X(i) - slot / 2 + 1, B.y - u * .4, slot - 2, B.h + u * 1.9, { rx:10, fill:"rgba(219,39,119,.12)", c:PK, sw:2.6, z:4 })); }
    if(k === "col" || k === "hist") for(let i = 0; i < n; i++) if(f[i]) sp.push(rcS("c" + i, X(i) - cw / 2, Y(f[i]), cw, y0 - Y(f[i]), k === "col" ? { rx:2, fill:col(i), o:op(i), z:1 } : { rx:0, fill:op(i) < 1 ? "#e2e8f0" : "#93c5fd", c:op(i) < 1 ? "#94a3b8" : HBD, sw:1.8, z:1 }));
    if(k === "line"){ for(let i = 0; i < n - 1; i++) sp.push(lnS("l" + i, [X(i), Y(f[i])], [X(i + 1), Y(f[i + 1])], HB, { sw:Math.max(2.4, u * .2), z:2, o:on && !(on.has(i) && on.has(i + 1)) ? .3 : 1 })); for(let i = 0; i < n; i++) sp.push({ t:"dot", k:"d" + i, x:X(i), y:Y(f[i]), r:u * (on && on.has(i) ? .55 : .42), c:HB, o:on && !on.has(i) ? .4 : 1, z:4 }); }
    /* the class's own numbers may not sit on a line of the scale: then they are written on the columns */
    if(k === "col" && c.own && !vals.size && !["read", "two", "all", "from"].includes(gd) && f.some(v => !isInt(v / sc.step * 2))) for(let i = 0; i < n; i++) sp.push(txS("w" + i, X(i), Y(f[i]) - u * .4, vs(f[i]), { fs:Math.min(u * 1.05, slot * .6), cls:"ui", c:KD[i % 6], halo:false, z:4, pri:8 }));
    let dr = 0; if(dot){ dr = Math.min(slot * .42, u * 1.05, (B.h - u * 1.6) / Math.max(3, R.max) / 2.15); for(let i = 0; i < n; i++) for(let j = 0; j < f[i]; j++) sp.push({ t:"dot", k:"d" + i + "_" + j, x:X(i), y:y0 - dr * 2.12 * (j + .5) - 2, r:dr, c:HB, o:op(i), z:2 }); g.dr = dr; }
    /* how the graph answers the question */
    const topOf = i => dot ? y0 - dr * 2.12 * f[i] - 2 : Y(f[i]), one = on ? [...on][0] : null;
    if(gd === "gap" && sc.small){ const v0 = sc.step, ya = Y(v0 + sc.small), yb = Y(v0), sm = yb - ya; sp.push(rcS("gp", B.x, ya, B.w, sm, Object.assign({ rx:0, fill:"rgba(219,39,119,.3)", c:"none", z:3 }, late(.1, .3)))); pillS(sp, "gpt", B.x + u * 1.2, ya - u * 1.3, `one small gap: ${amt(R, sc.small)}`, Object.assign({ a:"start", fs:u * 1.05 }, late(.4, .3))); [["gn0", v0], ["gn1", 2 * v0]].forEach(([key, v]) => v <= sc.top && ringS(sp, key, B.x - u * .8 - txW(vs(v), u * .9, "mt"), Y(v) - u * .7, txW(vs(v), u * .9, "mt") + u * .6, u * 1.4, late(.05, .2))); }
    else if(gd === "gap"){ const y1 = Y(sc.step), y2 = Y(2 * sc.step) > B.y - 1 ? Y(2 * sc.step) : Y(0), ya = y2 < y1 ? y2 : y1, yb = y2 < y1 ? y1 : y2; sp.push(rcS("gp", B.x, ya, B.w, yb - ya, Object.assign({ rx:0, fill:"rgba(219,39,119,.13)", c:"none", z:3 }, late(.1, .3)))); sp.push({ t:"arw", k:"ga1", x1:B.x + u * 1.1, y1:yb, x2:B.x + u * 1.1, y2:ya, c:PK, o:1, z:5, dl:late(.35).dl, ds:.25 }); pillS(sp, "gpt", B.x + u * 1.9, (ya + yb) / 2, amt(R, sc.step), Object.assign({ a:"start", fs:Math.min(u * 1.05, Math.max(9, (yb - ya) * .62)) }, late(.55, .25))); }
    const guide = (i, j, a, d, dy) => { const x = X(i), y = topOf(i); growS(sp, "gu" + j, [x, y0], [x, y], PK, a, a + d * .45, { sw:2.6, dash:"6 5", z:5 }, pr); growS(sp, "ga" + j, [x, y], [B.x, y], PK, a + d * .45, a + d * .9, { sw:2.6, dash:"6 5", z:5 }, pr); if(pr >= a + d * .85) pillS(sp, "gv" + j, B.x + u * .3, y + (dy || 0), vs(f[i]), { a:"end", fs:u, own:true, o:seg(pr, a + d * .85, Math.min(1, a + d * 1.1)) }); };
    if(gd === "read" && one != null){ if(dot){ for(let j = 0; j < f[one]; j++) sp.push(txS("ct" + j, X(one), y0 - dr * 2.12 * (j + .5) - 2 + dr * .38, String(j + 1), Object.assign({ fs:dr * 1.1, cls:"ui", c:"#fff", halo:false, z:6, pri:9 }, late(.1 + j / Math.max(1, f[one]) * .5, .2)))); pillS(sp, "vp", X(one), topOf(one) - u * 1.1, amt(R, f[one]), Object.assign({ fs:u }, late(.7, .25))); } else guide(one, 0, .05, .85); }
    if(gd === "two" && on){ const [i, j] = [...on]; const apart = topOf(i) - topOf(j), sh = Math.max(0, (u * 1.7 - Math.abs(apart)) / 2) * (apart < 0 ? -1 : 1); guide(i, 0, .02, .4, sh); guide(j, 1, .34, .4, -sh); const a = seg(pr, .8, 1), xm = X(j) + (X(j) < X(i) || k !== "line" ? 0 : 0), ya = topOf(i), yb = topOf(j); if(a > 0 && Math.abs(ya - yb) > u * .9){ const xq = clamp(X(j) + (k === "col" ? cw / 2 + u * .55 : u * .9), B.x, B.x + B.w - u * .4); sp.push({ t:"arw", k:"df", x1:xq, y1:k === "line" ? ya : yb, x2:xq, y2:k === "line" ? yb : ya, c:OKC, o:a, z:6, own:true }); pillS(sp, "dft", xq + u * .5, (ya + yb) / 2, vs(Math.abs(f[i] - f[j])), { a:xq + u * 3 > B.x + B.w ? "end" : "start", c:OKC, tc:COL.ans, fs:u, own:true, o:a }); } }
    if(gd === "half" && o.b != null){ const i = o.b, x = (X(i) + X(i + 1)) / 2, v = (f[i] + f[i + 1]) / 2, y = Y(v); growS(sp, "gu0", [x, y0], [x, y], PK, .05, .4, { sw:2.6, dash:"6 5", z:5 }, pr); growS(sp, "ga0", [x, y], [B.x, y], PK, .4, .78, { sw:2.6, dash:"6 5", z:5 }, pr); const a = seg(pr, .36, .5), a2 = seg(pr, .75, .95); sp.push(rawS("hp", `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(u * .5).toFixed(1)}" fill="#fff" stroke="${PK}" stroke-width="3"/>`, 6, a)); if(a2 > 0) pillS(sp, "gv0", B.x + u * .3, y, `about ${vs(v)}`, { a:"start", fs:u, own:true, o:a2 }); }
    if((gd === "from" || gd === "all" || vals.size) && gd !== "read" && gd !== "two") (on ? [...on] : [...vals]).forEach((i, j) => { if(f[i] == null) return; if(dot && !f[i]) return; const yv = topOf(i) - u * (k === "line" ? .85 : .4); sp.push(txS("v" + i, X(i), k === "line" && (yv < b.y + u * 2.6 || (i % 2 && slot < txW(sh3(c, f[i]), Math.min(u * 1.15, slot * .8), "ui") + 3 && on && (on.has(i - 1) || on.has(i + 1)))) ? topOf(i) + u * 1.75 : yv, k === "line" ? sh3(c, f[i]) : vs(f[i]), Object.assign({ fs:Math.min(u * 1.15, slot * .8), cls:"ui", c:PK, z:6, pri:9 }, late(.1 + j / n * .5, .25)))); });
    if(gd === "from" && one != null){ const x = X(one) - slot / 2; sp.push(lnS("fr", [x, B.y - u * .3], [x, y0], Object.is(1, 0) ? PK : PK, Object.assign({ sw:2.6, dash:"6 5", z:5 }, late(.02, .2)))); }
    if(gd === "dot1"){ const i = R.top, y = y0 - dr * 2.12 * .5 - 2; sp.push(rawS("o1", `<circle cx="${X(i).toFixed(1)}" cy="${y.toFixed(1)}" r="${(dr + u * .3).toFixed(1)}" fill="none" stroke="${PK}" stroke-width="3"/>`, 6)); pillS(sp, "o1t", X(i), topOf(i) - u * 1.1, `one dot: one ${wOne(c)}`, Object.assign({ fs:u }, late(.4, .3))); }
    if(gd === "class" && one != null){ const x1 = B.x + slot * (one + .25), x2 = x1 + slot; sp.push(rawS("ca", `<circle cx="${x1.toFixed(1)}" cy="${y0.toFixed(1)}" r="${(u * .42).toFixed(1)}" fill="${PK}" stroke="#fff" stroke-width="1.5"/>`, 7)); sp.push(rawS("cb", `<circle cx="${x2.toFixed(1)}" cy="${y0.toFixed(1)}" r="${(u * .42).toFixed(1)}" fill="#fff" stroke="${PK}" stroke-width="3"/>`, 7)); growS(sp, "cl", [x1, y0], [x2, y0], PK, .1, .5, { sw:5, z:6 }, pr); pillS(sp, "clt", (x1 + x2) / 2, topOf(one) + u * (topOf(one) - u * 2 < B.y ? 1.2 : -1.1), `${R.C[one].a} to <${R.C[one].b}`, Object.assign({ fs:u }, late(.55, .3))); }
    return g;
  }
  const hitEl = p => { const E = G.els || []; const s = E.find(e => { if(!e.sec) return false; const d = [p[0] - e.cx, p[1] - e.cy], r = Math.hypot(d[0], d[1]); if(r > e.r + 6) return false; let a = Math.atan2(d[0], -d[1]) / (2 * Math.PI); if(a < 0) a += 1; return a >= e.sec[0] && a < e.sec[1]; }); return s || E.find(e => inR(e, p)) || null; };

  /* ---------------- tab 1 ---------------- */
  function sc1(k){
    const R = S.R, sp = [], A = plotA(), id = ST[k].id, pr = prK(k), o = { lab:"ang", pr, anim:k === S.step && S.pr < 1 };
    if(id === "about") o.ring = { title:true, x:true, y:true, src:true, key:true };
    else if(R.items[id]){ const it = R.items[id]; o.on = it.on; o.gd = it.gd; o.e = it.e; o.b = it.b; if(it.gd === "gap" || it.gd === "key" || it.gd === "dot1" || it.gd === "leaf") o.on = null; if(it.gd === "leaf") o.on = null; if(it.gd === "whole") o.on = null; }
    else if(id === "live"){
      if(!S.live || S.live.tab !== 1) S.live = Object.assign({ tab:1, n:0, ok:0 }, freshRead());
      const L = S.live, it = L.it; if(L.done){ o.on = it.on; o.gd = it.gd; o.e = it.e; o.b = it.b; if(["gap", "key", "dot1", "leaf", "whole"].includes(it.gd)) o.on = null; if(it.tap && isShare(R.kind)) o.vals = it.on; if(it.tap && R.kind === "stem"){ o.gd = null; o.vals = it.on; } if(it.tap && R.kind === "pict") o.gd = "all"; } else if(L.sel != null) o.tap = L.sel; o.anim = false; o.pr = 1;
    }
    G.geo = gx(sp, A, R, o); G.els = G.geo.els; return sp;
  }
  /* ---------------- tab 2 ---------------- */
  function sc2(k){
    const R = S.R, sp = [], A = plotA(), id = ST[k].id, o = { lab:"amt", pr:prK(k), anim:k === S.step && S.pr < 1 }, V = S.votes;
    if(/^v\d/.test(id)){ const e = V["e" + id[1]]; if(e != null && V[id] && V[id] !== "C") o.tap = +e; }
    if(/^s\d/.test(id)){ const s = R.st[+id[1]]; if(s.ev.length){ o.on = s.ev; o.vals = s.ev; } }
    if(id === "live"){ if(!S.live || S.live.tab !== 2) S.live = Object.assign({ tab:2, n:0, ok:0 }, freshSay()); const L = S.live, s = L.s; if(L.done && s.ev.length){ o.on = s.ev; o.vals = s.ev; } else if(L.sel != null) o.tap = L.sel; o.pr = 1; o.anim = false; }
    G.geo = gx(sp, A, R, o); G.els = G.geo.els; return sp;
  }

  /* =====================================================================
     TAB 3: readings, the range we expect, and how far the pattern can be trusted
     ===================================================================== */
  function scale3(max, dp){ return dp ? { step:.5, top:Math.ceil(max / .5 + 1e-9) * .5 } : niceScale(max, 6); }
  /* how many places along the bottom, and how high the scale goes, at this step */
  function geo3(k){
    const R = S.R, c = R.c, far = isS(k, "far"), n = R.n, m = far ? n + 1 + c.H : n + Math.max(1, Math.min(4, R.nx.length)), all = R.f.concat(R.nx); let hi = maxOf(all); if(c.lim && c.lim.hi && c.k !== "none") hi = far ? c.lim.hi * 1.02 : hi; if(far){ const e = sens(c, R.f.concat(R.nx.slice(0, 1)), c.H); hi = Math.max(hi, c.lim && c.lim.hi ? c.lim.hi : e.hi); } if(c.full) hi = c.full[1];
    const A = plotA(), u = G.u, B = { x:A.x + u * 4.2, y:A.y + u * 3.4, w:A.w - u * 5, h:A.h - u * 3.4 - u * 4.3 }, sc = scale3(hi * (c.full ? 1 : 1.04), c.dp), y0 = B.y + B.h, slot = B.w / (m - .4);
    return { A, B, sc, m, slot, y0, X:i => B.x + slot * (i + .3), Y:v => y0 - v / sc.top * B.h, V:y => (y0 - y) / B.h * sc.top };
  }
  function rangeS(sp, key, g, i, r, c, t, o){ /* a range standing at place i, with its two numbers */
    o = o || {}; const u = G.u, w = Math.min(g.slot * .8, u * (o.w || 1.7)), x = g.X(i), y1 = g.Y(r[1]), y0 = g.Y(r[0]), ex = { own:o.own, o:o.o, dl:o.dl, ds:o.ds };
    sp.push(rcS(key, x - w / 2, y1, w, Math.max(2, y0 - y1), Object.assign({ rx:5, fill:o.f || "rgba(22,163,74,.2)", c, sw:2.4, z:o.z || 3 }, ex)));
    if(t){ const fs = u * .98, sd = o.side || 1, xx = x + sd * (w / 2 + u * .35), gap = y0 - y1 < fs * 1.5 ? (fs * 1.5 - (y0 - y1)) / 2 : 0; sp.push(txS(key + "h", xx, y1 - gap + fs * .3, t[1], Object.assign({ fs, cls:"ui", a:sd > 0 ? "start" : "end", c:o.tc || c, z:7, pri:9 }, ex))); sp.push(txS(key + "l", xx, y0 + gap + fs * .34, t[0], Object.assign({ fs, cls:"ui", a:sd > 0 ? "start" : "end", c:o.tc || c, z:7, pri:9 }, ex))); }
  }
  const snap3 = (c, v) => c.dp ? Math.round(v * 10) / 10 : Math.round(v);
  function sc3(k){
    const R = S.R, c = R.c, u = G.u, sp = [], id = ST[k].id, g = geo3(k), { A, B, sc, X, Y, y0 } = g, pr = prK(k), an = k === S.step && S.pr < 1, live = id === "live", n = R.n, late = (a, d) => an ? { dl:a, ds:d || .3 } : {}; G.g3 = g;
    if(live && (!S.live || S.live.tab !== 3)) S.live = { tab:3, r:1, rg:null, shown:false, n:0, hit:0 };
    const shown = live ? S.live.r + (S.live.shown ? 1 : 0) : atS(k, "real") ? 1 : 0, V = R.f.concat(R.nx.slice(0, shown)), at = live ? n + S.live.r : n, U = v => sh3(c, v);
    /* the words */
    const fsT = fitW([R.title], A.w - u, u * 1.2, "ui", 9); sp.push(txS("gT", A.x + A.w / 2, A.y + u * 1.25, R.title, { fs:fsT, cls:"ui", halo:false, pri:9 }));
    const sT = R.own ? "Source: our own data" : `Source: ${R.src} (made-up data)`; sp.push(txS("gS", A.x + A.w - u * .4, A.y + A.h - u * .35, sT, { fs:fitW([sT], A.w - u, u * .74, "ui", 7), cls:"ui", a:"end", c:COL.muted, halo:false }));
    ticks(sc).forEach(v => { sp.push(lnS("gy" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2.2, z:v ? 0 : 3 })); sp.push(txS("ty" + v, B.x - u * .5, Y(v) + u * .3, vs(v), { fs:u * .88, a:"end", c:COL.line, halo:false, pri:7 })); }); sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.2, z:3 }));
    const yx = A.x + u * .85, yy = B.y + B.h / 2; sp.push(txS("gY", yx, yy, c.y, { fs:fitW([c.y], B.h + u * 3, u * .9, "ui", 6), cls:"ui", c:COL.line, rot:-90, rx:yx, ry:yy, halo:false, pri:7 })); sp.push(txS("gX", B.x + B.w / 2, y0 + u * 2.6, c.x, { fs:fitW([c.x], B.w, u * .9, "ui", 7), cls:"ui", c:COL.line, halo:false, pri:7 }));
    const L = Array.from({ length:g.m }, (_, i) => lab3(c, i)), wL = Math.max(...L.map(t => txW(t, u * .88, "ui"))), ev = [1, 2, 3, 4, 5, 6, 10].find(e => g.slot * e > wL + u * .45) || 10; const cyc = c.k === "cycle" && c.per > 4; L.forEach((t, i) => { const T = cyc && ev > 1 ? t[0] : t, e2 = cyc && ev > 1 ? 1 : ev; if(i % e2) return; sp.push(txS("n" + i, X(i), y0 + u * 1.15, T, { fs:cyc && ev > 1 ? Math.min(u * .88, g.slot * .85) : u * .88, cls:"ui", c:i >= V.length ? COL.soft : COL.ink, halo:false, pri:6 })); });
    if(cyc) for(let i = c.per; i < g.m; i += c.per) sp.push(lnS("wk" + i, [(X(i) + X(i - 1)) / 2, B.y], [(X(i) + X(i - 1)) / 2, y0 + u * 1.4], "#cbd5e1", { sw:1.4, dash:"3 5", z:0 }));
    /* the place still to be filled */
    const want = !atS(k, "far") && (live ? !S.live.shown : !atS(k, "real")); if(want && at < g.m) sp.push(rcS("nx", X(at) - Math.min(g.slot * .46, u * 1.4), B.y, Math.min(g.slot * .92, u * 2.8), B.h, { rx:8, fill:"rgba(219,39,119,.06)", c:"#f9a8d4", sw:1.6, dash:"5 5", z:0 }));
    if(want && at < g.m && (id === "look" || id === "ppat")) sp.push(txS("nq", X(at), B.y + B.h * .5, "?", { fs:u * 2, cls:"ui", c:PK, halo:false }));
    /* the readings */
    const steps = id === "pat" && (c.k === "steady" || c.k === "level"), pale = id === "far" ? .55 : 1;
    for(let i = 0; i < V.length - 1; i++) sp.push(lnS("l" + i, [X(i), Y(V[i])], [X(i + 1), Y(V[i + 1])], i >= n - 1 ? "#ea580c" : HB, { sw:Math.max(2, u * .17), z:2, o:c.dots ? .35 : pale, dash:i >= n - 1 ? "2 6" : null }));
    V.forEach((v, i) => sp.push({ t:"dot", k:"d" + i, x:X(i), y:Y(v), r:Math.min(u * .44, g.slot * .4), c:i >= n ? "#ea580c" : HB, o:1, z:5, dl:i === n && id === "real" && an ? .3 : null, ds:.4 }));
    if(steps){ const D = V.slice(1).map((v, i) => rd1(v - V[i])), fs = Math.min(u * .95, g.slot * .62); D.forEach((d, i) => { const x = X(i + 1), ya = Y(V[i]), yb = Y(V[i + 1]), l = late(.06 + i / D.length * .6, .2); sp.push(lnS("st" + i, [X(i), ya], [x, ya], PK, Object.assign({ sw:1.8, dash:"4 4", z:3 }, l))); if(Math.abs(ya - yb) > 3) sp.push(Object.assign({ t:"arw", k:"sa" + i, x1:x, y1:ya, x2:x, y2:yb + (yb < ya ? 1 : -1) * Math.min(u * .4, Math.abs(ya - yb) * .3), c:PK, o:1, z:4 }, l)); const below = d >= 0; sp.push(txS("sd" + i, (X(i) + x) / 2 + (below ? g.slot * .16 : -g.slot * .02), below ? ya + fs * 1.1 : ya - fs * .35, chg(d), Object.assign({ fs, cls:"ui", c:PK, z:6, pri:8 }, l))); }); }
    if(c.k === "cycle" && (id === "pat" || id === "rng" || id === "prng")){ const S0 = V.map((v, i) => i).filter(i => (n - i) % c.per === 0), lo = minOf(S0.map(i => V[i])), hi = maxOf(S0.map(i => V[i])); if(id !== "prng"){ const pad = u * .75; sp.push(rcS("cb", X(S0[0]) - u * .8, Y(hi) - pad, X(n) - X(S0[0]) + u * 1.6, Y(lo) - Y(hi) + pad * 2, Object.assign({ rx:pad, fill:"rgba(219,39,119,.09)", c:PK, sw:1.8, dash:"6 5", z:1 }, late(.5, .3)))); S0.forEach((i, j) => sp.push(rawS("cr" + i, `<circle cx="${X(i).toFixed(1)}" cy="${Y(V[i]).toFixed(1)}" r="${(u * .75).toFixed(1)}" fill="none" stroke="${PK}" stroke-width="2.6"/>`, 6))); } }
    if(c.k === "none" && (id === "pat" || id === "rng")){ const lo = c.full ? c.full[0] : minOf(V.slice(0, n)), hi = c.full ? c.full[1] : maxOf(V.slice(0, n)); sp.push(rcS("nb", B.x, Y(hi), B.w, Y(lo) - Y(hi), Object.assign({ rx:0, fill:"rgba(219,39,119,.09)", c:PK, sw:1.8, dash:"6 5", z:1 }, late(.2, .4)))); [["nbh", hi], ["nbl", lo]].forEach(([key, v]) => pillS(sp, key, B.x + u * .3, Y(v), U(v), Object.assign({ a:"start", fs:u * .9 }, late(.55, .3)))); }
    /* the class's range, then a sensible one */
    const s1 = sens(c, V.slice(0, at), 1), mine = live ? (S.live.rg || (S.live.rg = rng0(g, at))) : S.votes.prng || (id === "prng" ? (S.tmpR = S.tmpR && S.tmpR.q === qKey ? S.tmpR : { q:qKey, r:rng0(g, at) }).r : null);
    G.at3 = at;
    const hand = id === "prng" || (live && !S.live.shown && !S.live.end);
    if((hand || ((id === "rng" || id === "real") && S.votes.prng && S.set.pred) || (live && S.live.shown)) && mine && at < g.m + 1){
      const sd = hand ? (X(at) + u * 5 > G.W - (G.wide ? G.cw + u : 0) ? -1 : 1) : -1; rangeS(sp, "my", g, at - (hand ? 0 : 0), mine, PK, hand ? [U(mine[0]), U(mine[1])] : null, { f:"rgba(219,39,119,.16)", side:-1, w:hand ? 1.5 : 2.6, z:2 }); if(hand){ sp.push(hdlS("r1", [X(at), Y(mine[1])], PK)); sp.push(hdlS("r0", [X(at), Y(mine[0])], PK)); }
    }
    if(id === "rng" || id === "real" || (live && S.live.shown)) rangeS(sp, "ok", g, at, [s1.lo, s1.hi], OKC, [U(s1.lo), U(s1.hi)], Object.assign({ side:X(at) + u * 4.5 > B.x + B.w && G.wide ? -1 : 1, w:1.3, tc:COL.ans, z:4 }, id === "rng" ? late(.45, .4) : {}));
    if(id === "real" || (live && S.live.shown)){ const v = V[at], yt = Math.min(Y(v), Y(s1.hi)) - Math.max(0, (u * 1.5 - Y(s1.lo) + Y(s1.hi)) / 2); if(v != null) pillS(sp, "rl", X(at), yt - u * 1.75, U(v), Object.assign({ c:"#c2410c", fs:u }, id === "real" ? late(.55, .3) : {})); }
    if(id === "far"){
      const base = R.f.concat(R.nx.slice(0, 1)), n1 = n + 1, H = c.H, e = ease(seg(pr, .42, .9)), hh = Math.max(.02, H * e), lim = c.lim || {}, P1 = [], P2 = [], from = c.k === "cycle" || c.k === "none" ? 0 : 1;
      if(c.k === "cycle") for(let h = 1; h <= Math.min(H, Math.floor(hh)); h++){ const s = sens(c, base, h); rangeS(sp, "fr" + h, g, n1 - 1 + h, [s.lo, s.hi], "#f472b6", null, { f:"rgba(219,39,119,.2)", w:1.1, own:true, z:3 }); }
      else if(c.k === "none"){ const s = sens(c, base, 1); sp.push(rcS("fb", X(n1 - 1), Y(s.hi), (X(n1 - 1 + hh) - X(n1 - 1)), Y(s.lo) - Y(s.hi), { rx:0, fill:"rgba(219,39,119,.16)", c:"#f472b6", sw:1.6, z:1, own:true })); }
      else { const N = 40; for(let i = 0; i <= N; i++){ const h = hh * i / N, s = h < 1e-9 ? { lo:base[n], hi:base[n] } : c.k === "steady" ? sens(c, base, h) : (() => { const d = rd1(base[n] - base[n - 1]) || (base[n] >= base[0] ? 1 : -1), q = d * Math.min(h, 2.4 + h * .06), a = base[n] + q * .12, b = base[n] + q; return { lo:Math.min(a, b), hi:Math.max(a, b) }; })(); P1.push([X(n1 - 1 + h), Y(s.hi)]); P2.push([X(n1 - 1 + h), Y(s.lo)]); } sp.push(pgS("fan", P1.concat(P2.reverse()), { fill:"rgba(219,39,119,.18)", c:"#f472b6", sw:1.8, z:1, own:true })); }
      const a = seg(pr, .78, .97), yl = lim.t ? (lim.hi != null ? lim.hi : lim.lo) : null; if(yl != null && a > 0){ sp.push(lnS("lim", [B.x, Y(yl)], [B.x + B.w, Y(yl)], NOC, { sw:3, z:4, o:a, own:true })); pillS(sp, "limt", B.x + B.w * .5, Y(yl) + (lim.hi != null ? u * 1.3 : -u * 1.2), lim.t, { c:NOC, fs:u, own:true, o:a }); }
      if(a > 0 && yl == null){ const t = c.k === "level" ? `settles at ${c.settle}` : c.k === "none" ? "about the same range every time" : c.k === "cycle" ? "if the pattern keeps repeating" : "the further ahead, the wider the range"; const fs = fitW([t], B.w * .9, u, "ui", 8); pillS(sp, "ft", B.x + B.w * .5, B.y - u * .75, t, { fs, own:true, o:a }); }
      sp.forEach(s => { if(!s.own){ s.dl = 0; s.ds = .4; } }); G.fo = .2;   /* the graph makes room first, then the pattern is followed */
    }
    return sp;
  }
  /* a first range to drag: around the last reading, one fifth of the scale high */
  function rng0(g, at){ const c = S.R.c, V = S.R.f.concat(S.R.nx).slice(0, at), v = V[V.length - 1], w = g.sc.top * .11, a = snap3(c, clamp(v - w, 0, g.sc.top)), b = snap3(c, clamp(v + w, 0, g.sc.top)); return [a, b]; }

  /* =====================================================================
     TAB 4: the unfair graph (p = 1), the fair one (p = 0), and everything in between
     ===================================================================== */
  const autoStep = r => { for(let p = .01; p < 1e7; p *= 10) for(const m of [1, 2, 5]) if(r / (m * p) <= 6.001) return rd2(m * p); return r; }, rd2 = x => Math.round(x * 1e6) / 1e6;
  const fmtF = (c, v) => v == null ? "" : (c.pre || "") + (c.pre && !isInt(v) ? v.toFixed(2) : vs(v));
  function sc4(k){
    const R = S.R, c = R.c, u = G.u, sp = [], id = ST[k].id, A = plotA(), pr = prK(k), live = id === "live", an = k === S.step && S.pr < 1; if(live && (!S.live || S.live.tab !== 4)) S.live = { tab:4, p:1 };
    const p = live ? S.live.p : !atS(k, "fix") ? 1 : id === "fix" ? 1 - ease(seg(pr, .06, c.k === "size" ? .5 : .86)) : 0, own = id === "fix" || live ? { own:true } : {}, fair = atS(k, "fair") && !live, late = (a, d) => an ? { dl:a, ds:d || .3 } : {}, push = s => sp.push(Object.assign(s, own)), look = id === "look", trick = id === "trick";
    const hd = `\u201c${fair ? c.fair[0] : c.head}\u201d`, fsT = fitW([hd], A.w - u, u * 1.45, "ui", 9); sp.push(txS("gT", A.x + A.w / 2, A.y + u * 1.45, hd, { fs:fsT, cls:"ui", c:fair ? COL.ans : COL.ink, halo:false, pri:9 }));
    const sT = `Source: ${c.src} (made-up data)`; sp.push(txS("gS", A.x + A.w - u * .4, A.y + A.h - u * .35, sT, { fs:fitW([sT], A.w - u, u * .74, "ui", 7), cls:"ui", a:"end", c:COL.muted, halo:false }));
    if(id === "fix") G.fo = .1;
    const line = c.k === "times" || c.k === "squash" || c.k === "window", col = c.k === "zero" || c.k === "scale";
    if(col || line){
      const T1 = u * (col ? 4.1 : 3.4); G.px = [A.x + u * 4.8, A.x + A.w]; const B = { x:A.x + u * 4.6, y:A.y + T1, w:A.w - u * 5.6, h:A.h - T1 - u * (c.k === "times" ? 5.1 : 4.4) }, y0 = B.y + B.h, n = c.f.length; let lo = 0, top = c.top, T, yF;
      if(c.k === "zero"){ lo = c.lo * p; if(live){ const z = c.step0 / 5; lo = Math.round(lo / z) * z; } const st = p > .999 ? c.step : p < .001 ? c.step0 : autoStep(top - lo); T = []; for(let v = Math.ceil(lo / st - 1e-9) * st; v <= top + 1e-9; v += st) T.push(rd2(v)); if(T[0] - lo > st * .25 && !an) T.unshift(rd2(lo)); yF = v => (v - lo) / (top - lo); }
      else if(c.k === "scale"){ top = c.tk[c.tk.length - 1]; const eq = niceScale(top, 6); T = p < .004 ? ticks(eq) : c.tk; yF = v => lerp(v / top, scaleY(c, v), p); }
      else if(c.k === "squash"){ top = Math.exp(lerp(Math.log(c.top0), Math.log(c.top), p)); const st = p > .999 ? c.step : p < .001 ? c.step0 : autoStep(top); T = []; for(let v = 0; v <= top + 1e-9; v += st) T.push(rd2(v)); yF = v => v / top; }
      else { T = []; for(let v = 0; v <= top + 1e-9; v += c.step) T.push(v); yF = v => v / top; }
      const Y = v => y0 - yF(v) * B.h; let py = 1e9;
      T.forEach(v => { const y = Y(v), fs = u * .92; if(y < B.y - 2) return; push(lnS("gy" + v, [B.x, y], [B.x + B.w, y], Math.abs(y - y0) < 1 ? COL.ink : COL.grid2, { sw:Math.abs(y - y0) < 1 ? 2.4 : 1, z:Math.abs(y - y0) < 1 ? 3 : 0 })); if(py - y > fs * 1.02) { push(txS("ty" + v, B.x - u * .5, y + fs * .34, fmtF(c, v), { fs, a:"end", c:COL.line, halo:false, pri:7 })); py = y; } });
      push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.4, z:3 })); push(lnS("ab", [B.x, y0], [B.x + B.w, y0], COL.ink, { sw:2.4, z:3 }));
      const yx = A.x + u * .85, yy = B.y + B.h / 2; push(txS("gY", yx, yy, c.y, { fs:fitW([c.y], B.h + u * 3, u * .9, "ui", 6), cls:"ui", c:COL.line, rot:-90, rx:yx, ry:yy, halo:false })); const wordX = d => push(txS("gX", B.x + B.w / 2, y0 + u * (d ? 3.35 : 2.7), c.x, { fs:u * .9, cls:"ui", c:COL.line, halo:false })); if(col) wordX(0);
      if(col){
        const slot = B.w / n, cw = Math.min(slot * .62, u * 5.4), X = i => B.x + slot * (i + .5), fsN = fitW(c.cats, slot * .95, u * 1.02, "ui", 7);
        c.f.forEach((v, i) => { const y = Y(v), hot = look && (i === c.a || i === c.b); push(rcS("c" + i, X(i) - cw / 2, y, cw, Math.max(1, y0 - y), { rx:2, fill:KC[i % 6], z:1, o:look && !hot ? .35 : 1 })); push(txS("n" + i, X(i), y0 + u * 1.25, c.cats[i], { fs:fsN, cls:"ui", c:KD[i % 6], halo:false, pri:8 })); if(atS(k, "fix") || live) push(txS("v" + i, X(i), y - u * .4, vs(v) + (c.un || ""), { fs:u * 1.05, cls:"ui", c:KD[i % 6], pri:9, z:5 })); });
        if(look){ const ha = y0 - Y(c.f[c.a]), hb = y0 - Y(c.f[c.b]), m = hb / ha, x = X(c.b); for(let j = 1; j <= Math.floor(m + .001); j++) sp.push(rcS("cp" + j, x - cw / 2, y0 - ha * j, cw, ha, Object.assign({ rx:0, fill:"rgba(255,255,255,.28)", c:PK, sw:2.4, dash:"6 4", z:4 }, late(.15 + j / m * .45, .2)))); ringS(sp, "cpa", X(c.a) - cw / 2, y0 - ha, cw, ha, Object.assign({ rx:0, fill:"none", z:4 }, late(.02, .15))); pillS(sp, "cpt", x, Y(c.f[c.b]) - u * 1.1, `looks ${times1(m)} times as tall`, Object.assign({ fs:u }, late(.7, .25))); }
        if(trick){ const wy = Math.max(...T.map(v => txW(fmtF(c, v), u * .92, "mt"))) + u * .7; if(c.k === "zero") { ringS(sp, "tr", B.x - u * .3 - wy, y0 - u * .95, wy, u * 1.9, late(.1, .25)); pillS(sp, "trt", B.x + u * .6, y0 - u * 1.4, `not 0: it starts at ${fmtF(c, c.lo)}`, Object.assign({ a:"start", fs:u }, late(.45, .3))); } else { ringS(sp, "tr", B.x - u * .3 - wy, B.y - u * .8, wy, B.h + u * 1.6, late(.1, .25)); c.tk.slice(1).forEach((v, i) => { const a = Y(c.tk[i]), b = Y(v); pillS(sp, "tg" + i, B.x + u * .5, (a + b) / 2, "+" + vs(v - c.tk[i]), Object.assign({ a:"start", fs:Math.min(u, (a - b) * .5) }, late(.35 + i * .12, .2))); }); } }
      } else {
        const t = c.xs, s0 = c.k === "window" ? c.from * p : 0, xF = i => t ? lerp((t[i] - t[0]) / (t[n - 1] - t[0]), i / (n - 1), p) : (i - s0) / (n - 1 - s0), pad = u * 1.3, X = i => B.x + pad + xF(i) * (B.w - pad * 2), labs = t ? t.map(String) : c.labs, i0 = Math.ceil(s0 - 1e-6), cc = "#2563eb";
        let pxe = -1e9, row = 0; const rows = []; for(let i = i0; i < n; i++){ const w = txW(labs[i], u * .95, "ui"), x = X(i); if(x - w / 2 < pxe + u * .25) row = row ? 0 : 1; else row = 0; rows[i] = row; pxe = Math.max(pxe, x + w / 2); if(row) pxe = x + w / 2; push(lnS("nt" + i, [x, y0], [x, y0 + u * .3], COL.ink, { sw:1.6, z:3 })); push(txS("n" + i, x, y0 + u * (1.25 + row * 1.05), labs[i], { fs:u * .95, cls:"ui", halo:false, pri:8 })); }
        wordX(c.k === "times" || rows.some(x => x));
        if(i0 > 0 && s0 < i0 - 1e-6){ const q = s0 - (i0 - 1), v = lerp(c.f[i0 - 1], c.f[i0], q); push(lnS("l" + (i0 - 1), [B.x + pad, Y(v)], [X(i0), Y(c.f[i0])], cc, { sw:u * .22, z:2 })); }
        for(let i = i0; i < n - 1; i++) push(lnS("l" + i, [X(i), Y(c.f[i])], [X(i + 1), Y(c.f[i + 1])], cc, { sw:u * .22, z:2 })); for(let i = i0; i < n; i++) push({ t:"dot", k:"d" + i, x:X(i), y:Y(c.f[i]), r:u * .44, c:cc, o:1, z:4 });
        if(c.k !== "window" && p < .02 && (atS(k, "fix") || live)) [0, n - 1].forEach(i => push(txS("v" + i, X(i) + (i ? -u * .2 : u * .2), Y(c.f[i]) - u * .95, fmtF(c, c.f[i]) + (c.un || ""), { fs:u * 1.05, cls:"ui", c:cc, pri:9, z:5 })));
        if(look){ const f0 = Y(c.f[i0]), f1 = Y(c.f[n - 1]), dy = u * 1.7; if(c.k === "times"){ const m1 = 1, a = [X(0), Y(c.f[0]) - dy], b = [X(m1), Y(c.f[m1]) - dy], a2 = [X(n - 2), Y(c.f[n - 2]) - dy], b2 = [X(n - 1), Y(c.f[n - 1]) - dy]; const S1 = Math.abs(b[1] - a[1]) > Math.abs(b2[1] - a2[1]); [[a, b, S1 ? "fast" : "slow", 0], [a2, b2, S1 ? "slow" : "fast", 1]].forEach(([p1, p2, w, j]) => { sp.push(lnS("ar" + j, [p1[0], p1[1] + dy], [p2[0], p2[1] + dy], PK, Object.assign({ sw:u * .42, z:3 }, late(.15 + j * .3, .3)))); const st = w === "fast"; pillS(sp, "art" + j, (p1[0] + p2[0]) / 2 + (st ? (j ? -1 : 1) * u * 3.2 : 0), (p1[1] + p2[1]) / 2 + dy + u * (st ? (j ? -1.1 : 1.5) : -1.8), `looks ${w}`, Object.assign({ fs:u }, late(.3 + j * .3, .25))); }); }
          else { let dy = 0; for(let i = i0; i < n; i++) dy = Math.max(dy, lerp(f0, f1, (i - i0) / (n - 1 - i0)) - Y(c.f[i])); dy += u * 1.15; sp.push(Object.assign({ t:"arw", k:"ar", x1:X(i0), y1:f0 - dy, x2:X(n - 1), y2:f1 - dy, c:PK, o:1, z:5 }, late(.15, .4))); const at = c.k === "squash" ? .5 : f1 > f0 ? .7 : .28; pillS(sp, "art", lerp(X(i0), X(n - 1), at), lerp(f0, f1, at) - dy - u * (c.k === "squash" ? 1.3 : 2.4), c.k === "squash" ? "looks flat" : f1 > f0 ? "looks like a fall" : "looks like a climb", Object.assign({ fs:u }, late(.55, .3))); } }
        if(trick){ if(t){ ringS(sp, "tr", B.x + pad - u * 1.6, y0 + u * .35, B.w - pad * 2 + u * 3.2, u * 1.3, late(.1, .25)); t.slice(1).forEach((v, i) => pillS(sp, "tg" + i, (X(i) + X(i + 1)) / 2, y0 - u * .95, `${v - t[i]} ${c.x.toLowerCase()}s`, Object.assign({ fs:fitW([`${v - t[i]} ${c.x.toLowerCase()}s`], (X(i + 1) - X(i)) - u * .9, u * .95, "ui", 6.5) }, late(.35 + i * .1, .2)))); }
          else if(c.k === "squash"){ ringS(sp, "tr", B.x - u * 4, B.y - u * .9, u * 3.7, u * 1.8, late(.1, .25)); const yb = Y(maxOf(c.f)) - u * .8, xm = B.x + B.w * .5; sp.push(Object.assign({ t:"arw", k:"ar", x1:xm, y1:yb, x2:xm, y2:B.y + u * .2, c:PK, o:1, z:5 }, late(.35, .3))); pillS(sp, "art", xm + u * .6, (yb + B.y) / 2, "empty space", Object.assign({ a:"start", fs:u }, late(.55, .3))); }
          else { sp.push(rcS("tr", B.x + 1, B.y, pad * .8, B.h, Object.assign({ rx:4, fill:"rgba(219,39,119,.14)", c:PK, sw:2, dash:"6 4", z:4 }, late(.1, .3)))); pillS(sp, "trt", B.x + pad * .9, B.y + B.h * .82, `${c.labs[0]} to ${c.labs[c.from - 1]} are missing`.replace(/^1 to/, "Games 1 to"), Object.assign({ a:"start", fs:u }, late(.45, .3))); } }
      }
      return sp;
    }
    if(c.k === "size"){
      const y0 = A.y + A.h - u * 5, h = y0 - A.y - u * 5, r = c.f[c.b] / c.f[c.a], hb = Math.min(h, (A.w * .8 - u * 3) / (r + 1) * r / 1), ha = hb / r, wa = ha, wb = wa * lerp(1, r, p), stack = id === "fix" ? seg(pr, .55, .9) : atS(k, "fix") && !live ? 1 : 0, tot = wa + hb + u * 4, xa = A.x + (A.w - tot) / 2 + wa / 2, xb = xa + wa / 2 + u * 4 + hb / 2;
      push(lnS("ab", [A.x + u * 2, y0], [A.x + A.w - u * 2, y0], COL.ink, { sw:2.4, z:1 }));
      const pic = (key, x, w, hh, o1) => { if(o1 > .01) push(syS(key, x - w / 2, y0 - hh, w, hh, c.sy, SYC[c.sy], 1, { o:o1, z:2 })); }; pic("pa", xa, wa, ha, 1); pic("pb", xb, wb, hb, 1 - stack);
      if(stack > 0) for(let i = 0; i < r; i++) push(syS("q" + i, xb - wa / 2, y0 - ha * (i + 1), wa, ha, c.sy, SYC[c.sy], 1, { o:stack, z:2 }));
      if(stack > 0 || fair){ const t = `= ${c.f[c.a]} ${c.of}`, sk = u * 1.4, w = sk + u * .4 + txW(t, u, "ui"), kx = A.x + (A.w - w) / 2, ky = y0 + u * 3; push(syS("ks", kx, ky - sk / 2, sk, sk, c.sy, SYC[c.sy], 1, { o:stack })); push(txS("kt", kx + sk + u * .4, ky + u * .34, t, { fs:u, cls:"ui", a:"start", halo:false, o:stack })); }
      [[xa, c.a], [xb, c.b]].forEach(([x, i]) => push(txS("n" + i, x, y0 + u * 1.45, `${c.cats[i]}: ${vs(c.f[i])} ${c.of}`, { fs:fitW(c.cats.map((t, j) => `${t}: ${vs(c.f[j])} ${c.of}`), (xb - xa) - u * .6, u * 1.05, "ui", 7), cls:"ui", c:COL.ink, halo:false, pri:8 })));
      if(look){ for(let i = 0; i < r; i++) for(let j = 0; j < r; j++) sp.push(rcS("cp" + i + "_" + j, xb - wb / 2 + i * wa, y0 - ha * (j + 1), wa, ha, Object.assign({ rx:0, fill:"rgba(255,255,255,.14)", c:PK, sw:2.4, dash:"6 4", z:4 }, late(.15 + (i + j * r) / (r * r) * .45, .2)))); ringS(sp, "cpa", xa - wa / 2, y0 - ha, wa, ha, Object.assign({ rx:0, fill:"none", z:4 }, late(.02, .15))); pillS(sp, "cpt", xb, y0 - hb - u * 1, `looks ${times1(r * r)} times as big`, Object.assign({ fs:u }, late(.7, .25))); }
      if(trick || live){ const L = trick ? o => late(o, .25) : () => ({}); const x1 = xb - wb / 2, yt = y0 - hb - u * .7, xr = xb + wb / 2 + u * .7; push(Object.assign(lnS("dw", [x1, yt], [x1 + wb, yt], PK, { sw:2.6, z:5 }), L(.1))); pillS(sp, "dwt", xb, yt - u * .75, wb / wa < 1.03 ? "the same width" : `${times1(wb / wa)} times as wide`, Object.assign({ fs:u }, L(.3), own)); push(Object.assign(lnS("dh", [xr, y0 - hb], [xr, y0], PK, { sw:2.6, z:5 }), L(.45))); pillS(sp, "dht", xr + u * .3, y0 - hb * .5, `${times1(r)} times as tall`, Object.assign({ fs:u * .95, a:xr + txW(`${times1(r)} times as tall`, u * .95, "ui") + u * 2 > A.x + A.w ? "end" : "start" }, L(.65), own)); }
      return sp;
    }
    /* a sector graph, tilted */
    const t = p * 62 * D2R, kk = Math.cos(t), hw = Math.sin(t) * .42, N = sum(c.f), nums = atS(k, "fix") || live, lw = Math.max(...c.cats.map(s => txW(s + " 36%", u * 1.05, "ui"))) + u * 2, AH = { y:A.y + u * 3, h:A.h - u * 4.6 }, r = Math.min(AH.h / 2 - u * .3, (A.w - lw - u * 3) / 2), cx = A.x + (A.w - (2 * r + u * 1.6 + lw)) / 2 + r, cy = AH.y + AH.h / 2 - r * hw / 2, s0 = tiltStart(c), cum4 = cum(c.f), dark = ["#1e3a8a", "#9a3412", "#4c1d95", "#115e59"];
    const pt = (a, dy) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r * kk + (dy || 0)).toFixed(1)}`; let wall = "", face = "";
    c.f.forEach((v, i) => { const a = s0 + cum4[i] / N * 2 * Math.PI, b = s0 + cum4[i + 1] / N * 2 * Math.PI, m = 48, P = [], op = (look && i !== c.a && i !== c.b) ? .45 : 1; for(let j = 0; j <= m; j++) P.push(a + (b - a) * j / m); face += `<path d="M${cx.toFixed(1)} ${cy.toFixed(1)}L${P.map(q => pt(q)).join("L")}Z" fill="${KC[i % 6]}" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity="${op}"/>`; let run = []; const fl = () => { if(run.length > 1) wall += `<path d="M${run.map(q => pt(q)).join("L")}L${run.slice().reverse().map(q => pt(q, r * hw)).join("L")}Z" fill="${dark[i % 4]}" stroke="${trick ? PK : "#fff"}" stroke-width="${trick ? 3 : 1.4}" opacity="${op}"/>`; run = []; }; P.forEach(q => { if(Math.sin(q) >= -1e-9) run.push(q); else fl(); }); fl(); });
    push(rawS("pie", (hw > .002 ? wall : "") + face, 2)); const rh = u * 2.1, lx = cx + r + u * 1.6;
    c.cats.forEach((s, i) => { const y = AH.y + AH.h / 2 + (i - (c.cats.length - 1) / 2) * rh; push(rcS("k" + i, lx, y - u * .5, u, u, { rx:3, fill:KC[i % 6] })); push(txS("n" + i, lx + u * 1.45, y + u * .36, nums ? `${s}: ${c.f[i]}%` : s, { fs:u * 1.05, cls:"ui", a:"start", c:KD[i % 6], halo:false, pri:8 })); });
    if(look || live){ const Z = tiltAreas(c, p), w = [c.b, c.a]; w.forEach((i, j) => { const m = s0 + (cum4[i] + cum4[i + 1]) / 2 / N * 2 * Math.PI, y = cy + Math.sin(m) * r * kk * .62 + (i === c.b ? r * hw * .28 : 0); pillS(sp, "la" + i, cx + Math.cos(m) * r * .62, y, live && p < .01 ? `${c.f[i]}%` : `looks like ${vs(Math.round(Z[i]))}%`, Object.assign({ fs:Math.min(u, r * .15), c:KD[i % 6] }, late(.3 + j * .25, .3), own)); }); }
    if(trick) pillS(sp, "trt", cx, cy + r * kk + r * hw + u * .2, `the front edge adds to ${c.cats[c.b]}`, Object.assign({ fs:u }, late(.4, .3)));
    return sp;
  }

  function sceneAt(k){
    G.fo = 0; G.els = null; G.geo = null; G.g3 = null;
    if(!S.q || !k) return [];
    return HOOK.scene(({ 1:sc1, 2:sc2, 3:sc3, 4:sc4 })[S.q.tab](k), k);
  }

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
  const kindWord = R => cap1(GN[R.kind]);
  function freshRead(prev){ const R = S.R; for(let t = 0; t < 40; t++){ const g = rng(newSeed()), P = tapItems(R, g), I = readItems(R, g), Q = Math.random() < .5 && P.length ? pick(P) : I[pick(["read", "two", "all", "read"])]; if(!Q || (prev && prev.ask === Q.ask) || (!Q.tap && Q.opts.length < 3)) continue; return { it:Q, ord:Q.tap ? null : shuffle([0, 1, 2]), sel:null, done:false, bad:0, msg:"" }; } return { it:R.items.read, ord:[1, 0, 2], sel:null, done:false, bad:0, msg:"" }; }
  function freshSay(prev){ const R = S.R, want = prev ? pick(["T", "F", "C"].filter(v => v !== prev.s.v).concat(["T", "F"])) : pick(["T", "F"]); for(let t = 0; t < 40; t++){ const L = statements(R, rng(newSeed())).filter(s => s.v === want && !(prev && prev.s.t === s.t) && !R.st.some(x => x.t === s.t && Math.random() < .8)); if(!L.length) continue; return { s:pick(L), v:null, sel:null, done:false, bad:0, wrong:[], msg:"", no:shuffle([0, 1, 2]) }; } return { s:pick(R.st), v:null, sel:null, done:false, bad:0, wrong:[], msg:"", no:[0, 2, 1] }; }
  /* what we would need to know: the right one, and two things the graph already shows */
  const needOpts = (R, s) => [s.need, SHOWN[R.kind], "what the graph is about"];
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes, u = G.u;
    if(!q || !id || G.card || !k) return out;
    const side = (html, cls) => out.push({ key:"side", place:KIND_SIDE, html:cardWrap(html, .9, cls), on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const mark = (i, ok, v) => v == null ? "" : String(i) === String(v) ? (String(i) === String(ok) ? " ok" : " no") : String(i) === String(ok) ? " ok" : "";
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`, note = t => `<div class="ovNote">${t}</div>`, ask = t => `<div class="askQ">${t}</div>`, big = t => `<div class="ansBox">${t}</div>`;
    const stack = (key, L, ok, ord) => `<div class="stackPick">${(ord || orderOf(L.length, key.length + key.charCodeAt(key.length - 1))).map(i => chip("vote", i, FRH(htm(cap1(L[i]))), mark(i, ok, V[key]), ` data-key="${key}"`)).join("")}</div>`;
    const quote = s => `<div class="quote">\u201c${htm(s.t)}\u201d</div>`, tfc = (act, v, ok, extra) => `<div class="tfc">${["T", "F", "C"].map(x => chip(act, x, VN2[x], v == null ? "" : ok == null ? (x === v ? " on" : "") : mark(x, ok, v), extra)).join("")}</div>`;
    const verd = (c, t) => `<div class="verdict ${c}">${t}</div>`;
    if(q.tab === 1){
      if(id === "about") side(`<div class="askQ">${kindWord(R)}</div>` + `<div class="facts"><div><span>What</span>${htm(R.title)}</div>${R.kind === "line" ? `<div><span>When</span>${htm(R.x)}</div>` : ""}<div><span>How many</span>${R.kind === "line" ? `${R.n} readings` : isCat(R.kind) ? `${R.n} ${R.pieces[1]}` : `${R.N} ${R.of}`}</div><div><span>From</span>${htm(R.src)}</div></div>`);
      else if(id === "live"){
        const L = S.live && S.live.it ? S.live : null; if(!L) return out; const it = L.it;
        side(ask(htm(it.ask)) + (it.tap ? (L.done ? "" : note("Tap the graph.")) : `<div class="stackPick">${L.ord.map(i => chip("read", i, FRH(htm(cap1(it.opts[i][0]))), L.done ? (i === 0 ? " ok" : (L.wrong || []).includes(i) ? " no" : "") : (L.wrong || []).includes(i) ? " no" : "")).join("")}</div>`)
          + (L.msg ? verd(L.done ? "eq" : "ne", FRH(htm(L.msg))) : "") + (L.done ? btns(chip("next1", "", "Another one", " go")) : "") + (L.n ? note(`${L.ok} of ${L.n} right first time`) : ""));
      } else {
        const p = id[0] === "p" && R.items[id.slice(1)], it = p || R.items[id]; if(!it) return out;
        side(p ? ask(htm(it.ask)) + stack(id, it.opts.map(o => o[0]), 0) : ask(htm(it.ask)) + big(FRH(htm(cap1(it.opts[0][0])))));
      }
    }
    if(q.tab === 2){
      if(/^[vs]\d$/.test(id)){
        const j = +id[1], s = R.st[j], v = V["v" + j], e = V["e" + j];
        if(id[0] === "v"){ const need = v === "C" ? note("What would we need to know?") + `<div class="stackPick">${orderOf(3, j + 40).map(i => chip("vote", i, htm(cap1(needOpts(R, s.need ? s : { need:`more ${R.of || "readings"}` })[i])), e != null && String(e) === String(i) ? " on" : "", ` data-key="e${j}"`)).join("")}</div>` : v ? note(e == null ? "Now tap the part of the graph that shows it." : "That's our evidence. Tap another part to change it.") : ""; side(quote(s) + tfc("vote", v, null, ` data-key="v${j}"`) + need); }
        else side(quote(s) + `<div class="ansBox v${s.v}">${VN2[s.v]}</div>` + (s.v === "C" && /^The graph doesn't show/.test(s.why) ? note("The graph doesn't show") : `<div class="why2">${htm(s.why)}</div>` + (s.v === "C" ? note("We would need") : "")) + (s.v === "C" ? `<div class="need">${htm(s.need)}</div>` : ""));
      }
      if(id === "live" && S.live && S.live.s){
        const L = S.live, s = L.s, vr = L.v === s.v; let h = quote(s) + `<div class="tfc">${["T", "F", "C"].map(x => chip("say", x, VN2[x], L.wrong.includes(x) ? " no" : L.v === x ? " ok" : "")).join("")}</div>`;
        if(vr && !L.done) h += s.v === "C" ? note("Right. What would we need to know?") + `<div class="stackPick">${L.no.map(i => chip("need", i, htm(cap1(needOpts(R, s)[i])), L.wrong.includes("n" + i) ? " no" : "")).join("")}</div>` : note("Right. Now tap the part of the graph that shows it.");
        if(L.msg) h += verd(L.done ? "eq" : "ne", htm(L.msg)); if(L.done) h += (s.v === "C" ? `<div class="need">${htm(cap1(s.need))}</div>` : "") + btns(chip("next2", "", "Another one", " go"));
        side(h + (L.n ? note(`${L.ok} of ${L.n} right first time`) : ""));
      }
    }
    if(q.tab === 3){
      const c = R.c, s = sens(c, R.f, 1), rT = r => span3(c, r[0], r[1]);
      if(id === "look") side(ask(htm(c.t || R.title)) + note(`${R.n} readings so far`));
      else if(id === "ppat"){ const O = patOpts(R); side(ask("What is the pattern?") + `<div class="stackPick">${O.map(([x, t]) => chip("vote", x, t, mark(x, c.k, V.ppat), ` data-key="ppat"`)).join("")}</div>`); }
      else if(id === "pat") side(ask(c.k === "none" ? "No clear pattern" : HOWP[c.k](c)) + `<div class="why2">${{ steady:"The changes are all about the same size.", level:"The changes are getting smaller.", cycle:"The same shape repeats.", none:"We can still see how low and how high it goes." }[c.k]}</div>`);
      else if(id === "prng"){ const r = V.prng || (S.tmpR && S.tmpR.r) || [0, 0]; side(ask(`What do you expect ${htm(c.at ? c.at(lab3(c, R.n)) : "next")}?`) + `<div class="ansBox pk">${rT(r)}</div>` + note("Drag the two handles.")); }
      else if(id === "rng" || id === "real"){ side((V.prng && S.set.pred ? note("Our range") + `<div class="ansBox pk">${rT(V.prng)}</div>` : "") + note("A sensible range") + `<div class="ansBox">${rT([s.lo, s.hi])}</div>` + (id === "real" ? note("What happened") + `<div class="ansBox or">${val3(c, R.nx[0])}</div>` : "")); }
      else if(id === "pfar") side(ask(htm(c.farQ)) + stack("pfar", c.far.map(o => o[0]), 0));
      else if(id === "far") side(ask(htm(c.farQ)) + big(htm(c.far[0][0])));
      else if(id === "live" && S.live && S.live.tab === 3){
        const L = S.live, at = R.n + L.r, V2 = R.f.concat(R.nx.slice(0, L.r)), s2 = sens(c, V2, 1), r = L.rg || [0, 0];
        if(!L.shown) side(ask(`What do you expect ${htm(c.at ? c.at(lab3(c, at)) : "next")}?`) + `<div class="ansBox pk">${rT(r)}</div>` + note("Drag the two handles, then check.") + btns(chip("show3", "", "What happened?", " go")) + (L.n ? note(`Caught ${L.hit} of ${L.n}`) : ""));
        else { const real = R.nx[L.r], j = judge(c, r, s2, real); side(note("Our range") + `<div class="ansBox pk">${rT(r)}</div>` + note("A sensible range") + `<div class="ansBox">${rT([s2.lo, s2.hi])}</div>` + verd(j.ok ? "eq" : j.hit ? "mid" : "ne", j.hit ? (j.wide ? `It was ${val3(c, real)}. We caught it, but a range that wide doesn't say much.` : j.thin ? `It was ${val3(c, real)}. A narrow range, and we caught it!` : `It was ${val3(c, real)}. We caught it.`) : `It was ${val3(c, real)}. We missed it${real < s2.lo - 1e-9 || real > s2.hi + 1e-9 ? ", and so did the sensible range. A prediction isn't a promise" : j.thin ? ": a wider range would be safer" : ""}.`) + btns(L.r + 1 < R.nx.length ? chip("next3", "", "Predict the next one", " go") : chip("deck", "", "New pattern", " go")) + note(`Caught ${L.hit} of ${L.n}`)); }
      }
    }
    if(q.tab === 4){
      const c = R.c, T = R.T, cmp = p => { const L = looks(c, p); return c.k === "tilt" ? [`${c.cats[c.b]} looks like <b>${vs(Math.round(L.b))}%</b> of the graph`, `${c.cats[c.b]} is <b>${L.real}%</b>`] : L.r ? [c.k === "size" ? `The second one looks <b>${times1(L.r)}</b> times as big` : `The ${htm(c.cats[c.b])} column looks <b>${vs(Math.round(L.r * 100) / 100)}</b> times as tall as ${htm(c.cats[c.a])}`, `Really <b>${vs(Math.round(L.real * 100) / 100)}</b> times`] : null; };
      const box = p => { const m = cmp(p); return m ? `<div class="cmp"><div class="lk"><span>It looks</span>${m[0]}</div><div class="rl"><span>The numbers</span>${m[1]}</div></div>` : ""; };
      const same = p => c.k === "tilt" ? p < .02 : p < .02;
      if(id === "plook") side(note(htm(c.t)) + ask("What does it seem to say?") + `<div class="stackPick">${orderOf(3, 61).map(i => chip("vote", i, htm(c.look[i]), V.plook != null && +V.plook === i ? " on" : "", ` data-key="plook"`)).join("")}</div>`);
      else if(id === "look") side(note(htm(c.t)) + ask(htm(c.look[0])) + (c.k === "times" || c.k === "squash" || c.k === "window" ? "" : box(1)));
      else if(id === "ptrick") side(ask("What makes it look that way?") + stack("ptrick", trickOpts(c).map(x => TRICK[x].n), 0));
      else if(id === "trick") side(ask(T.n) + `<div class="why2">${htm(TRT[c.k](c))}</div>`);
      else if(id === "fix") side(ask(T.fix) + box(0) + (box(0) ? "" : `<div class="why2">${htm(FXT[c.k](c))}</div>`));
      else if(id === "pfair") side(ask("Which headline is fair?") + stack("pfair", c.fair, 0));
      else if(id === "fair") side(note("A fair headline") + big(htm(c.fair[0])) + `<div class="why2">${htm(c.say)}</div>`);
      else if(id === "live"){
        const p = S.live && S.live.tab === 4 ? S.live.p : 1, m = cmp(p), ends = { zero:["at 0", `at ${fmtF(c, c.lo)}`], scale:["even", "uneven"], times:["even", "uneven"], size:["narrow", "wide"], tilt:["flat", "tilted"], squash:["low", "high"], window:["all", "part"] }[c.k];
        side(`<div class="askQ">${cap1(T.a)}</div><input class="ovRange" id="pRange" type="range" min="0" max="100" step="1" value="${Math.round(p * 100)}" aria-label="${cap1(T.a)}"><div class="ovLabs"><span>${ends[0]}</span><span>${ends[1]}</span></div><div data-dyn>${m ? box(p) : ""}${verd(same(p) ? "eq" : p > .6 ? "ne" : "mid", same(p) ? (c.k === "size" ? "Fair: only the height grows. Pictures of the same size are clearer still." : "Fair. The picture and the numbers agree.") : p > .6 ? "Not fair. The picture says something the numbers don't." : "Better, but the picture still isn't quite true.")}</div>`);
      }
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
      get ANSL(){ return ANSL; },
      get ATT(){ return ATT; },
      get BARCM(){ return BARCM; },
      get CAT(){ return CAT; },
      get CATH(){ return CATH; },
      get CATI(){ return CATI; },
      get CC(){ return CC; },
      get CLS(){ return CLS; },
      get CLSI(){ return CLSI; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get D2R(){ return D2R; },
      get DAYN(){ return DAYN; },
      get DEFQ(){ return DEFQ; },
      get DOT(){ return DOT; },
      get DOTI(){ return DOTI; },
      get FAIR(){ return FAIR; },
      get FAIRI(){ return FAIRI; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRH(){ return FRH; },
      get FXT(){ return FXT; },
      get G(){ return G; },
      get GK(){ return GK; },
      get GN(){ return GN; },
      get HALF(){ return HALF; },
      get HB(){ return HB; },
      get HBD(){ return HBD; },
      get HBF(){ return HBF; },
      get HIDE(){ return HIDE; },
      get HOWP(){ return HOWP; },
      get HRS(){ return HRS; },
      get IDX(){ return IDX; },
      get ITEMS(){ return ITEMS; },
      get KC(){ return KC; },
      get KC8(){ return KC8; },
      get KD(){ return KD; },
      get KEYS_P(){ return KEYS_P; },
      get KF(){ return KF; },
      get KINDS(){ return KINDS; },
      get KIND_AT(){ return KIND_AT; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NLAB(){ return NLAB; },
      get NOC(){ return NOC; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OKC(){ return OKC; },
      get OTHERT(){ return OTHERT; },
      get OVS(){ return OVS; },
      get PART(){ return PART; },
      get PAT(){ return PAT; },
      get PATI(){ return PATI; },
      get PATN(){ return PATN; },
      get PIC(){ return PIC; },
      get PICI(){ return PICI; },
      get PK(){ return PK; },
      get PRESS(){ return PRESS; },
      get REAL(){ return REAL; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SHOWN(){ return SHOWN; },
      get ST(){ return ST; },
      get STEM(){ return STEM; },
      get STEMI(){ return STEMI; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get TABS(){ return TABS; },
      get TIM(){ return TIM; },
      get TIMI(){ return TIMI; },
      get TK(){ return TK; },
      get TMN(){ return TMN; },
      get TRICK(){ return TRICK; },
      get TRT(){ return TRT; },
      get TW(){ return TW; },
      get VN(){ return VN; },
      get VN2(){ return VN2; },
      get VPD(){ return VPD; },
      get VPH(){ return VPH; },
      get W1(){ return W1; },
      get WANT(){ return WANT; },
      get WHI(){ return WHI; },
      get WHOLE(){ return WHOLE; },
      get WK5(){ return WK5; },
      get WK7(){ return WK7; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get amt(){ return amt; },
      get andJ(){ return andJ; },
      get andL(){ return andL; },
      get atS(){ return atS; },
      get autoStep(){ return autoStep; },
      get badgeS(){ return badgeS; },
      get barCm(){ return barCm; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byId(){ return byId; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardWrap(){ return cardWrap; },
      get chevS(){ return chevS; },
      get chg(){ return chg; },
      get clamp(){ return clamp; },
      get classesOf(){ return classesOf; },
      get cosD(){ return cosD; },
      get countsOf(){ return countsOf; },
      get cross2(){ return cross2; },
      get ctFor(){ return ctFor; },
      get ctxOf(){ return ctxOf; },
      get cum(){ return cum; },
      get cycOf(){ return cycOf; },
      get declutter(){ return declutter; },
      get dedupe(){ return dedupe; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get eachOf(){ return eachOf; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get evenSteps(){ return evenSteps; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get fmtF(){ return fmtF; },
      get frT(){ return frT; },
      get frame(){ return frame; },
      get freshRead(){ return freshRead; },
      get freshSay(){ return freshSay; },
      get gcd(){ return gcd; },
      get geo3(){ return geo3; },
      get graphOf(){ return graphOf; },
      get growS(){ return growS; },
      get gx(){ return gx; },
      get hdlS(){ return hdlS; },
      get hitEl(){ return hitEl; },
      get hitQ(){ return hitQ; },
      get htm(){ return htm; },
      get htmT(){ return htmT; },
      get humps(){ return humps; },
      get inkOn(){ return inkOn; },
      get isCat(){ return isCat; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isShare(){ return isShare; },
      get judge(){ return judge; },
      get keyWorks(){ return keyWorks; },
      get keysOf(){ return keysOf; },
      get kindWord(){ return kindWord; },
      get lab3(){ return lab3; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lc1(){ return lc1; },
      get lcK(){ return lcK; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levOf(){ return levOf; },
      get lineScale(){ return lineScale; },
      get lnS(){ return lnS; },
      get looks(){ return looks; },
      get makeCls(){ return makeCls; },
      get makeCol(){ return makeCol; },
      get makeCounts(){ return makeCounts; },
      get makeDot(){ return makeDot; },
      get makeEach(){ return makeEach; },
      get makeG(){ return makeG; },
      get makePict(){ return makePict; },
      get makeQ(){ return makeQ; },
      get makeShare(){ return makeShare; },
      get makeStem(){ return makeStem; },
      get makeTime(){ return makeTime; },
      get maxOf(){ return maxOf; },
      get mid(){ return mid; },
      get minOf(){ return minOf; },
      get mul2(){ return mul2; },
      get needOpts(){ return needOpts; },
      get newSeed(){ return newSeed; },
      get niceScale(){ return niceScale; },
      get nmOf(){ return nmOf; },
      get norm(){ return norm; },
      get okQ(){ return okQ; },
      get one1(){ return one1; },
      get oneText(){ return oneText; },
      get orderOf(){ return orderOf; },
      get ovFor(){ return ovFor; },
      get patOpts(){ return patOpts; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pictKeys(){ return pictKeys; },
      get pillS(){ return pillS; },
      get plain(){ return plain; },
      get plotA(){ return plotA; },
      get plotA0(){ return plotA0; },
      get polar(){ return polar; },
      get prK(){ return prK; },
      get press(){ return press; },
      get ptxS(){ return ptxS; },
      get q0(){ return q0; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rangeS(){ return rangeS; },
      get rawOf(){ return rawOf; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get rd1(){ return rd1; },
      get rd2(){ return rd2; },
      get readItems(){ return readItems; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get rep(){ return rep; },
      get resFor(){ return resFor; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rng(){ return rng; },
      get rng0(){ return rng0; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get scale3(){ return scale3; },
      get scaleOpts(){ return scaleOpts; },
      get scaleY(){ return scaleY; },
      get sceneAt(){ return sceneAt; },
      get secS(){ return secS; },
      get seedOf(){ return seedOf; },
      get seemT(){ return seemT; },
      get seg(){ return seg; },
      get sens(){ return sens; },
      get setTab(){ return setTab; },
      get sh3(){ return sh3; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get smallGap(){ return smallGap; },
      get snap3(){ return snap3; },
      get sortN(){ return sortN; },
      get span3(){ return span3; },
      get statements(){ return statements; },
      get stepsFair(){ return stepsFair; },
      get stepsNext(){ return stepsNext; },
      get stepsOf(){ return stepsOf; },
      get stepsRead(){ return stepsRead; },
      get stepsSay(){ return stepsSay; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tallyN(){ return tallyN; },
      get tapItems(){ return tapItems; },
      get tens(){ return tens; },
      get three(){ return three; },
      get ticks(){ return ticks; },
      get tiltAreas(){ return tiltAreas; },
      get tiltStart(){ return tiltStart; },
      get times1(){ return times1; },
      get tipOf(){ return tipOf; },
      get tmn(){ return tmn; },
      get trickOpts(){ return trickOpts; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txWmax(){ return txWmax; },
      get uniq(){ return uniq; },
      get val3(){ return val3; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wOne(){ return wOne; },
      get wl(){ return wl; },
      get wls(){ return wls; },
      get wrapT(){ return wrapT; },
      get yOf(){ return yOf; }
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
const TRANSIENT = { live:null, sweepA:null, drag:null, tw:null, vote:null };
const MODELSET = { pred:false };
/* en: which engine ("kd", "bg", "gs") */
function ePic(en, mq, R, stepId, o){
  o = o || {};
  const E0 = ENG[en], S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, MODELSET);
  S.q = mq; S.R = R || E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
  const W = o.W || 460, H = o.H || 270;
  const keepMQ = MQ; MQ = { settled:!!o.settled, maskV:o.maskV || null, scn:o.scn || null, scn2:o.scn || null, data:!!o.data };
  let out = "", over = "";
  try{
    E0.buildSteps(); arrange(E0, { fig:"fig", figAt:o.stepId || null, only:[] }); if(o.stepId) stepId = o.stepId;
    const k = stepId && E0.IDX[stepId] != null ? E0.IDX[stepId] : 0;
    Object.assign(G, { W, H, u:o.u || 14, wide:false, card:en === "bg", e:1, fo:0 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = Array.from({ length:40 }, () => []);
    ePic.sp = sp;
    sp.forEach(s => { if(s.t === "hdl") return; const h = E0.renderSprite(s); if(h) L[clamp(Math.round(s.z == null ? 1 : s.z), 0, 39)].push(h); });
    out = L.map(a => a.join("")).join("");
    if(o.over) over = o.over(E0);
  } catch(e){ if(window.__DGQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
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
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|°|degrees?|times|students?|people|birds?|books?|trees?|drinks?|cans?|hours?|games?|plants?|days?|apples?|seedlings?|beats?|kL|marks?|dots?|percent|%)$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 57 or 12.5.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", both:"Choose the reason as well.", ev:"Now show the evidence as well.", bin:"Put every card in a box first." };
/* =====================================================================
   THE PIECES OF A QUESTION
   t: mc   one choice                         two  a choice, then the reason or the evidence for it
      cf   things to sort                     num  numbers to type
      dz   something to draw (c5_dz.js)       tap  a part of the graph to tap
   m0: the model before checking (never the answer: the question's own graph, the path, or a WORKED EXAMPLE with other data)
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
const dzS = (d, why, o) => Object.assign({ t:"dz", dz:d, a:dzNew(d), touched:false, why }, o || {});
const tapS = (right, why, o) => Object.assign({ t:"tap", right, btap:[], why }, o || {});

/* ---------------- data on the card ---------------- */
const SRC = c => c ? `<span class="srcL">Source: ${c} (made-up data)</span>` : "";
const freqT = (h1, L, h2, F, o) => `<div class="tabW"><table class="dTab"><tr><th>${h1}</th>${L.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${h2}</th>${F.map(x => `<td class="${o && o.tally ? "tly" : "v"}">${x}</td>`).join("")}</tr></table></div>`;
const listT = L => `<div class="lst">${L.map(x => `<span>${x}</span>`).join("")}</div>`;
/* tally marks: bundles of five */
const tally = n => { let h = "", x = 0; for(let i = 1; i <= n; i++){ if(i % 5 === 0) h += `<path d="M${x - 27} 17L${x - 1} 5"/>`, x += 5; else { h += `<path d="M${x + 2} 3V19"/>`; x += 6; } } return `<svg class="tal" viewBox="-3 0 ${Math.max(8, x + 4)} 22" style="width:${((Math.max(8, x + 4)) / 22 * 1.25).toFixed(2)}em" role="img" aria-label="${n}"><g fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round">${h}</g></svg>`; };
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
const LV = ["sweet", "mild", "medium", "spicy"], lvN = l => LV.indexOf(l);
const lc1K = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
/* =====================================================================
   THE DRAWING BOARD (Jeff, 24 Dec 2026: students draw on the screen)
   One picture for each kind of graph, with something to drag, tap or
   type. The same picture, empty or filled in, goes on the worksheets.
   d: what is asked (k, the labels, the scale, the answer d.f)
   st: what the student has drawn (st.a)
   col / hist  a[i]: a column's height               pict  a[i]: symbols, in halves
   dot  a[i]: dots above a number                    stem  a[i]: the leaves as typed
   line a[i]: a reading, or null for no point        poly  a{h}: points at the class edges (even h) and middles (odd h)
   bar  a[j]: where the lines go, in cm              pie   a[j]: where the lines go, in degrees clockwise from the top
   rng  a: [low, high], a range for the next reading
   ===================================================================== */
/* the picture is narrower on a phone, so its words stay large enough to read */
const dzWide = d => d.W || (typeof innerWidth === "number" && innerWidth <= 700 ? 400 : 540);
const DZC = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#a16207", "#db2777"], DZF = ["#bfdbfe", "#fed7aa", "#ddd6fe", "#99f6e4", "#fde68a", "#fbcfe8"], DZD = ["#1d4ed8", "#c2410c", "#6d28d9", "#0f766e", "#854d0e", "#be185d"];
const DZOK = "#16a34a", DZNO = "#dc2626", DZINK = "#0f172a", DZGR = "#cbd5e1", DZG2 = "#e8edf3", DZHB = "#2563eb";
const n1 = x => Math.round(x * 10) / 10;
const dzNum = v => { const r = r10(v); return Math.abs(r) >= 10000 ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : V(r); };
const dzT = (x, y, t, o) => { o = o || {}; return `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a || "middle"}" font-size="${o.fs || 13}" font-weight="${o.w || 700}" fill="${o.c || DZINK}"${o.cls ? ` class="${o.cls}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${n1(x)} ${n1(y)})"` : ""}${o.halo ? ` paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"` : ""}>${t}</text>`; };
const dzL = (a, b, c, e, col, w, x) => `<path d="M${n1(a)} ${n1(b)}L${n1(c)} ${n1(e)}" stroke="${col || DZINK}" stroke-width="${w || 1}" fill="none" stroke-linecap="round"${x || ""}/>`;
const dzR = (x, y, w, h, f, c, sw, x2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzC = (x, y, r, f, c, sw, x2) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${f}" stroke="${c || "none"}" stroke-width="${sw || 0}"${x2 || ""}/>`;
const dzFit = (t, w, fs) => Math.min(fs, Math.max(8.5, w / Math.max(1, String(t).length * .56)));

/* the symbols of a pictogram, in a box 40 wide and 40 high */
const DZSY = {
  person:'<circle cx="20" cy="9" r="7"/><path d="M6 38c0-13 5-20 14-20s14 7 14 20z"/>',
  tree:'<path d="M20 1 35 24H25.500L36 33H23v6h-6v-6H4L14.500 24H5z"/>',
  cup:'<path d="M7 4h26l-3.500 32c-.2 2-1.500 3-3.500 3H14c-2 0-3.300-1-3.500-3z"/>',
  book:'<path d="M3 8c6-3 12-3 17 1 5-4 11-4 17-1v26c-6-3-12-3-17 1-5-4-11-4-17-1z"/>',
  can:'<path d="M9 7c0-3 5-5 11-5s11 2 11 5v26c0 3-5 5-11 5S9 36 9 33z"/>'
};
let dzId = 0;
const dzSym = (sy, x, y, s, half, col, op) => { const id = "dzh" + (++dzId); return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s / 40 * 1000) / 1000})" fill="${col}"${op ? ` opacity="${op}"` : ""}>${half ? `<clipPath id="${id}"><rect x="0" y="0" width="20" height="40"/></clipPath><g clip-path="url(#${id})">${DZSY[sy] || DZSY.person}</g>` : DZSY[sy] || DZSY.person}</g>`; };

/* ---------------- where everything goes ---------------- */
function dzGeo(d){
  const W = dzWide(d), u = d.H || (d.k === "pict" ? 60 + d.f.length * 46 : d.k === "bar" ? 192 : d.k === "pie" ? 348 : d.k === "dot" ? 226 : 318);
  const g = { W, H:u, k:d.k };
  if(d.k === "col" || d.k === "hist" || d.k === "line" || d.k === "poly" || d.k === "rng"){
    const wide = Math.max(...dzTicks(d).map(v => dzNum(v).length)); g.x = 34 + wide * 7.6; g.y = 30; g.w = W - g.x - 14; g.h = u - g.y - 54; g.y0 = g.y + g.h;
    g.Y = v => g.y0 - v / d.top * g.h; g.V = y => (g.y0 - y) / g.h * d.top;
    if(d.k === "col"){ g.slot = g.w / d.f.length; g.X = i => g.x + g.slot * (i + .5); g.cw = Math.min(g.slot * .62, 66); }
    if(d.k === "hist"){ g.pad = 12; g.slot = (g.w - 2 * g.pad) / d.f.length; g.X = i => g.x + g.pad + g.slot * (i + .5); g.cw = g.slot; g.E = i => g.x + g.pad + g.slot * i; }
    if(d.k === "poly"){ g.slot = g.w / (d.f.length + 1.5); g.E = i => g.x + g.slot * (.75 + i); g.X = i => g.E(i + .5); g.HX = h => g.E(h / 2); g.cw = g.slot; }
    if(d.k === "line" || d.k === "rng"){ const m = d.k === "rng" ? d.f.length + 1 : d.f.length; g.slot = g.w / m; g.X = i => g.x + g.slot * (i + .5); }
  }
  if(d.k === "pict"){ const lw = Math.min(130, Math.max(...d.cats.map(c => c.length)) * 8.4 + 18); g.x = lw; g.y = 30; g.rh = (u - 34 - 30) / d.f.length; g.m = d.slots || Math.ceil(Math.max(...d.f) / d.K) + 1; g.st = Math.min(46, (W - lw - 12) / g.m); g.s = Math.min(g.st - 7, g.rh - 9); g.Y = i => g.y + g.rh * (i + .5); }
  if(d.k === "dot"){ g.n = d.hi - d.lo + 1; g.x = 16; g.w = W - 32; g.slot = Math.min(56, g.w / g.n); g.x += (g.w - g.slot * g.n) / 2; g.w = g.slot * g.n; g.y0 = u - 48; g.mx = Math.max(...d.f) + 1; g.r = Math.min(10.5, g.slot * .36, (g.y0 - 32) / g.mx / 2.15); g.X = i => g.x + g.slot * (i + .5); g.Y = j => g.y0 - 8 - g.r - j * g.r * 2.15; }
  if(d.k === "bar"){ g.x = 20; g.w = W - 40; g.cm = g.w / d.cm; g.y = d.by || 48; g.h = 66; g.X = c => g.x + c * g.cm; }
  if(d.k === "pie"){ g.cx = W / 2; g.cy = d.cy || 184; g.r = 124; g.P = (a, r) => [g.cx + r * Math.sin(a * Math.PI / 180), g.cy - r * Math.cos(a * Math.PI / 180)]; }
  return g;
}
const dzTicks = d => { const o = []; for(let v = 0; v <= d.top + 1e-9; v += d.step) o.push(r10(v)); return o; };
/* the right drawing */
function dzAns(d){
  if(d.k === "bar"){ let s = 0; return d.f.slice(0, -1).map(v => (s = r10(s + v * d.cm / d.N))); }
  if(d.k === "pie"){ let s = 0; return d.f.slice(0, -1).map(v => (s = r10(s + v * 360 / d.N))); }
  if(d.k === "stem") return d.rows.map(r => r.join(" "));
  if(d.k === "pict") return d.f.map(v => v / d.K);
  if(d.k === "poly"){ const o = { "-1":0 }; d.f.forEach((v, i) => { o[2 * i + 1] = v; }); o[2 * d.f.length + 1] = 0; return o; }
  if(d.k === "rng") return [d.rng.lo, d.rng.hi];
  return d.f.slice();
}
/* an empty drawing */
function dzNew(d){
  if(d.k === "bar") return d.f.slice(0, -1).map((v, i) => Math.round((i + 1) * d.cm / d.f.length / d.snap) * d.snap);
  if(d.k === "pie") return d.f.slice(0, -1).map((v, i) => Math.round((i + 1) * 360 / d.f.length / d.snap) * d.snap);
  if(d.k === "stem") return d.rows.map(() => "");
  if(d.k === "poly") return {};
  if(d.k === "line") return d.f.map(() => null);
  if(d.k === "rng") return [0, d.top];   /* the whole scale: always too wide, so a nudge never scores */
  return d.f.map(() => 0);
}

/* a reading nobody took: no point there, and the line goes straight on to the next one, as in the tool */
/* ---------------- the picture ---------------- */
/* o.marks: right or wrong, for each part; o.key: draw the right answer over it; o.done: nothing to drag; o.paper: for the worksheet */
function dzSVG(d, a, o){
  o = o || {}; const g = dzGeo(d), W = g.W, H = g.H, live = !o.done && !o.paper; let b = "", t = "";
  const mk = i => o.marks ? (o.marks[i] ? DZOK : DZNO) : null, A = a || dzNew(d), title = d.title && !o.noTitle, ans = dzAns(d);
  /* on paper, a part left for the student is a line to write on: wl(x, y, w) */
  const wl = (x, y, w, lab) => (lab ? dzT(x, y - 1, lab, { a:"start", fs:10.5, w:650, c:"#64748b" }) : "") + dzL(x + (lab ? lab.length * 5.6 + 5 : 0), y + 2, x + w, y + 2, "#94a3b8", 1.2), blank = o.paper && o.wl;
  if(!title && blank && d.k !== "bar" && d.k !== "pie") b += wl(W * .16, 18, W * .7, "Title:");
  if(title) b += dzT(W / 2 + (g.x && d.k !== "bar" && d.k !== "dot" ? 10 : 0), 17, d.title, { fs:dzFit(d.title, W - 40, 14.5), w:800 });
  const hit = (i, x, y, w, h, lab, val) => live ? `<rect class="dzHit" data-dz="${i}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="transparent" tabindex="0" role="slider" aria-label="${esc(lab)}" aria-valuenow="${val == null ? 0 : val}" aria-valuemin="0" aria-valuemax="${r10(d.top || d.cm || 360)}"/>` : "";
  if(g.Y && g.V){
    /* the grid: thin lines for the small gaps, then the numbered ones */
    if(d.snap < d.step - 1e-9 && d.small !== false) for(let v = 0; v <= d.top + 1e-9; v += d.small || d.snap) b += dzL(g.x, g.Y(v), g.x + g.w, g.Y(v), DZG2, 1);
    dzTicks(d).forEach(v => { b += dzL(g.x, g.Y(v), g.x + g.w, g.Y(v), v ? DZGR : DZINK, v ? 1.2 : 2); if(!o.noNums && (o.nums !== "two" || v <= d.step + 1e-9)) b += dzT(g.x - 7, g.Y(v) + 4.5, dzNum(v), { a:"end", fs:12.5, w:650, c:"#334155" }); });
    b += dzL(g.x, g.y - 4, g.x, g.y0, DZINK, 2);
    if(!o.noNames){ b += dzT(13, g.y + g.h / 2, d.y, { rot:-90, fs:dzFit(d.y, g.h + 40, 12.5), w:650, c:"#334155" }); b += dzT(g.x + g.w / 2, H - 6, d.x, { fs:dzFit(d.x, g.w, 12.5), w:650, c:"#334155" }); }
    else if(blank) b += wl(g.x + g.w * .28, H - 6, g.w * .5) + dzL(12, g.y + g.h * .15, 12, g.y + g.h * .85, "#94a3b8", 1.2);
  }
  if(d.k === "col"){
    d.f.forEach((v, i) => { const x = g.X(i), y = g.Y(A[i] || 0), c = mk(i) || DZC[i % 6];
      if(A[i] > 0) b += dzR(x - g.cw / 2, y, g.cw, g.y0 - y, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6], c, 2);
      if(o.key && mk(i) === DZNO) b += dzR(x - g.cw / 2, g.Y(v), g.cw, g.y0 - g.Y(v), "rgba(22,163,74,.12)", DZOK, 2.4, ' stroke-dasharray="6 4"') + dzT(x, g.Y(v) - 6, dzNum(v), { c:"#15803d", w:800, halo:true });
      if((o.show || (o.paper && o.vals)) && A[i] > 0 && !(o.key && mk(i) === DZNO)) t += dzT(x, y - g.y < 12 ? y + (live ? 24 : 16) : y - (live ? 13 : 8), dzNum(A[i]), { c:DZD[i % 6], w:800, halo:true });
      if(live) t += dzKnob(x, y, DZC[i % 6]);
      b += o.noCats ? wl(x - g.slot * .4, g.y0 + 22, g.slot * .8) : dzT(x, g.y0 + 23, d.cats[i], { fs:dzFit(d.cats[i], g.slot - 4, 12.5) });
      t += hit(i, x - g.slot / 2, g.y - 14, g.slot, g.h + 40, `${d.cats[i]}: the height of the column`, A[i]); });
  }
  if(d.k === "hist"){
    d.f.forEach((v, i) => { const y = g.Y(A[i] || 0), x0 = g.E(i);
      if(A[i] > 0) b += dzR(x0, y, g.slot, g.y0 - y, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : "#bfdbfe", mk(i) || DZHB, 2);
      if(o.key && mk(i) === DZNO) b += dzR(x0 + 2, g.Y(v), g.slot - 4, g.y0 - g.Y(v), "rgba(22,163,74,.12)", DZOK, 2.4, ' stroke-dasharray="6 4"') + dzT(x0 + g.slot / 2, g.Y(v) - 6, dzNum(v), { c:"#15803d", w:800, halo:true });
      if(o.show && A[i] > 0 && !(o.key && mk(i) === DZNO)) t += dzT(x0 + g.slot / 2, y - g.y < 12 ? y + (live ? 24 : 16) : y - (live ? 13 : 8), dzNum(A[i]), { c:DZD[0], w:800, halo:true });
      if(live) t += dzKnob(x0 + g.slot / 2, y, DZHB);
      t += hit(i, x0, g.y - 14, g.slot, g.h + 40, `${d.ed[i]} to less than ${d.ed[i + 1]}: the height of the column`, A[i]); });
    d.ed.forEach((e, i) => { if(o.noEdges) b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6); else b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6) + dzT(g.E(i), g.y0 + 23, dzNum(e), { fs:12.5, w:650 }); });
  }
  if(d.k === "poly"){
    const n = d.f.length;
    d.f.forEach((v, i) => { if(!o.noCols) b += dzR(g.E(i), g.Y(v), g.slot, g.y0 - g.Y(v), "#dbeafe", "#93c5fd", 1.6); });
    d.ed.forEach((e, i) => { b += dzL(g.E(i), g.y0, g.E(i), g.y0 + 5, DZINK, 1.6) + dzT(g.E(i), g.y0 + 23, dzNum(e), { fs:12.5, w:650 }); });
    const join = (P, c, w, x) => { const K = Object.keys(P).map(Number).sort((p, q) => p - q); return K.length > 1 ? `<path d="M${K.map(h => n1(g.HX(h)) + " " + n1(g.Y(P[h]))).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x || ""}/>` : ""; };
    if(o.key && o.marks && !o.allOK) b += join(ans, DZOK, 3, ' stroke-dasharray="7 5"') + Object.keys(ans).map(h => dzC(g.HX(+h), g.Y(ans[h]), 4.5, "#fff", DZOK, 2.4)).join("");
    t += join(A, o.paper ? "#c2410c" : "#db2777", 3) + Object.keys(A).map(h => dzC(g.HX(+h), g.Y(A[h]), 6, o.marks ? (o.marks[h] ? DZOK : DZNO) : "#db2777", "#fff", 1.6)).join("");
    if(live){ t += `<circle class="dzGhost" r="6" fill="#db2777" opacity="0"/>`; t += `<rect class="dzHit" data-dz="p" x="${g.x}" y="${g.y - 14}" width="${g.w}" height="${n1(g.h + 34)}" fill="transparent" tabindex="0" role="application" aria-label="The histogram. Tap to put a point on it. With the keyboard: arrows to move, Enter to put a point."/>`; }
  }
  if(d.k === "line" || d.k === "rng"){
    const pts = d.k === "rng" ? d.f : A, n = d.f.length, m = d.k === "rng" ? n + 1 : n, L = (P, c, w, x) => { let p = "", up = true; P.forEach((v, i) => { if(v == null) return; p += (up ? "M" : "L") + n1(g.X(i)) + " " + n1(g.Y(v)); up = false; }); return `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x || ""}/>`; };
    const every = Math.max(1, Math.ceil(Math.max(...d.cats.slice(0, m).map(c => c.length)) * 6.8 / (g.slot - 3))); d.cats.slice(0, m).forEach((c, i) => { b += dzL(g.X(i), g.y0, g.X(i), g.y0 + 5, DZINK, 1.4); if((i % every === 0 || i === m - 1 && every === 1) && !o.noCats) b += dzT(g.X(i), g.y0 + 23, c, { fs:12.5 }); });
    if(o.key && o.marks && o.marks.includes(false)) b += L(d.f, DZOK, 2.6, ' stroke-dasharray="7 5"');
    b += L(pts, DZHB, 2.8);
    pts.forEach((v, i) => { if(v == null) return; t += dzC(g.X(i), g.Y(v), live && d.k === "line" ? 7.500 : 5.5, mk(i) && d.k === "line" ? mk(i) : DZHB, "#fff", 1.6); if(o.show && d.k === "line") t += dzT(g.X(i), g.Y(v) - 12, dzNum(v), { c:DZD[0], w:800, halo:true }); });
    if(o.key && o.marks && d.k === "line") d.f.forEach((v, i) => { if(!o.marks[i] && v != null) t += dzC(g.X(i), g.Y(v), 5, "#fff", DZOK, 2.4); if(!o.marks[i] && v == null) t += dzT(g.X(i), g.y0 - 10, "no reading", { fs:10.5, c:"#15803d", w:800, halo:true }); });
    if(live && d.k === "line") d.f.forEach((v, i) => { t += hit(i, g.X(i) - g.slot / 2, g.y - 14, g.slot, g.h + 40, `${d.cats[i]}: the point for this reading`, A[i]); });
    if(d.k === "rng"){
      const x = g.X(n), w = Math.min(g.slot * .84, 34), box = (r, c, f, x2) => dzR(x - w / 2, g.Y(r[1]), w, g.Y(r[0]) - g.Y(r[1]), f, c, 2.4, ' rx="5"' + (x2 || "")), U = d.sh || dzNum;
      b += dzR(x - g.slot * .48, g.y, g.slot * .96, g.h, "rgba(219,39,119,.05)", "#f9a8d4", 1.4, ' stroke-dasharray="5 5" rx="6"');
      if(a || live){ b += box(A, "#db2777", "rgba(219,39,119,.16)"); [0, 1].forEach(j => { const dy = j ? -11 : 21; if(live) t += dzKnob(x, g.Y(A[j]), "#db2777"); t += dzT(x - w / 2 - 6, g.Y(A[j]) + (j ? -2 : 11), U(A[j]), { a:"end", c:"#be185d", w:800, halo:true, fs:13.5 }); if(live) t += `<rect class="dzHit" data-dz="${j}" x="${n1(x - 26)}" y="${n1(g.Y(A[j]) - (j ? 24 : 6))}" width="52" height="30" fill="transparent" tabindex="0" role="slider" aria-label="${j ? "The highest" : "The lowest"} value you expect" aria-valuenow="${A[j]}"/>`; }); }
      if(o.key){ b += box([d.rng.lo, d.rng.hi], DZOK, "rgba(22,163,74,.16)", ' stroke-dasharray="6 4"'); if(d.real != null) t += dzC(x, g.Y(d.real), 7, "#ea580c", "#fff", 2) + dzT(Math.min(x, W - 34), g.Y(Math.max(d.real, A[1], d.rng.hi)) - 12, U(d.real), { c:"#c2410c", w:850, halo:true, fs:14 }); }
    }
  }
  if(d.k === "pict"){
    d.f.forEach((v, i) => { const y = g.Y(i), c = mk(i) || (o.paper ? "#334155" : DZHB), s = g.s; b += dzL(g.x - 6, g.y + g.rh * i, W - 8, g.y + g.rh * i, DZG2, 1.2);
      b += dzT(g.x - 14, y + 5, d.cats[i], { a:"end", fs:dzFit(d.cats[i], g.x - 18, 14) });
      if(live || o.slots) for(let j = 0; j < g.m; j++) b += dzR(g.x + j * g.st + 2, y - s / 2 - 1, g.st - 4, s + 2, "none", o.paper ? "#94a3b8" : "#e2e8f0", o.paper ? 1 : 1.2, ' rx="6" stroke-dasharray="3 4"');
      for(let j = 0; j < Math.ceil(A[i] - 1e-9); j++) b += dzSym(d.sy, g.x + j * g.st + (g.st - s) / 2, y - s / 2, s, A[i] - j < 1 - 1e-9, c);
      if(o.key && mk(i) === DZNO) t += dzT(W - 8, y + 5, `${dzNum(v / d.K)} symbol${v / d.K === 1 ? "" : "s"}`, { a:"end", c:"#15803d", w:850, halo:true, fs:13 });
      if(live) for(let j = 0; j < g.m; j++) t += `<rect class="dzHit slot" data-dz="${i}" data-j="${j}" x="${n1(g.x + j * g.st)}" y="${n1(y - g.rh / 2)}" width="${n1(g.st)}" height="${n1(g.rh)}" fill="transparent"${j ? "" : ` tabindex="0" role="slider" aria-label="${esc(d.cats[i])}: the number of symbols" aria-valuenow="${A[i]}"`}/>`; });
    b += dzL(g.x - 6, g.y, g.x - 6, g.y + g.rh * d.f.length, DZINK, 2);
    if(!d.noKey) b += dzSym(d.sy, W / 2 - 78, H - 25, 20, false, o.paper ? "#334155" : DZHB) + dzT(W / 2 - 50, H - 9, `stands for ${d.K} ${d.of}`, { a:"start", fs:14, w:800 });
  }
  if(d.k === "dot"){
    b += dzL(g.x - 6, g.y0, g.x + g.w + 6, g.y0, DZINK, 2.2);
    for(let i = 0; i < g.n; i++){ const x = g.X(i), m = mk(i); b += dzL(x, g.y0 - 4, x, g.y0 + 4, DZINK, 1.6); if(!o.noNums && (o.nums !== "two" || i < 2)) b += dzT(x, g.y0 + 20, dzNum(d.lo + i), { fs:13.5 });
      for(let j = 0; j < (A[i] || 0); j++) b += dzC(x, g.Y(j), g.r, m && j >= d.f[i] ? "#fecaca" : DZHB, m && j >= d.f[i] ? DZNO : "none", 1.8);
      if(o.key && m === DZNO) for(let j = A[i] || 0; j < d.f[i]; j++) b += dzC(x, g.Y(j), g.r - 1, "rgba(22,163,74,.12)", DZOK, 2, ' stroke-dasharray="4 3"');
      t += hit(i, x - g.slot / 2, 24, g.slot, g.y0, `${d.lo + i}: the number of dots`, A[i]); }
    b += o.noNames && blank ? wl(W * .3, H - 6, W * .4) : dzT(W / 2, H - 6, d.x, { fs:dzFit(d.x, W - 40, 12.5), w:650, c:"#334155" });
  }
  if(d.k === "bar"){
    const cut = [0, ...A, d.cm], rc = [0, ...ans, d.cm];
    if(!o.paper || o.key){ d.f.forEach((v, i) => { const x0 = g.X(cut[i]), x1 = g.X(cut[i + 1]), w = x1 - x0; b += dzR(x0, g.y, w, g.h, mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6], DZC[i % 6], 1.8); if(w > 16) t += dzT(x0 + w / 2, g.y + g.h / 2 + 5, d.cats[i], { fs:dzFit(d.cats[i], w - 6, 14), w:800, c:DZINK, cls:"dzN" }); if(o.show && w > 30) t += dzT(x0 + w / 2, g.y + g.h / 2 + 22, `${dzNum(r10(cut[i + 1] - cut[i]))} cm`, { fs:11.5, c:"#334155", cls:"dzN" }); }); }
    else b += dzR(g.x, g.y, g.w, g.h, "#fff", DZINK, 2);
    if(!o.paper){ const y = g.y + g.h + 14; b += dzR(g.x - 8, y, g.w + 16, 32, "#fffbeb", "#fcd34d", 1.2, ' rx="4"'); for(let m = 0; m <= Math.round(d.cm * 10); m++){ const L = m % 10 === 0 ? 12 : m % 5 === 0 ? 9 : 5; b += dzL(g.X(m / 10), y, g.X(m / 10), y + L, "#78350f", m % 10 ? .8 : 1.3); if(m % 10 === 0) b += dzT(g.X(m / 10), y + 25, m / 10, { fs:12, w:700, c:"#78350f" }); } b += dzT(g.x + g.w, y + 46, "centimetres", { a:"end", fs:11, w:650, c:"#92400e" }); }
    if(o.key && o.marks && o.marks.includes(false)) rc.slice(1, -1).forEach((c, j) => { t += dzL(g.X(c), g.y - 8, g.X(c), g.y + g.h + 8, DZOK, 3, ' stroke-dasharray="6 5"'); });
    if(live) A.forEach((c, j) => { t += dzL(g.X(c), g.y - 6, g.X(c), g.y + g.h + 14, DZINK, 2.4) + dzKnob(g.X(c), g.y - 8, DZINK, true) + `<rect class="dzHit" data-dz="${j}" x="${n1(g.X(c) - 15)}" y="${g.y - 26}" width="30" height="${g.h + 40}" fill="transparent" tabindex="0" role="slider" aria-label="The line between ${esc(d.cats[j])} and ${esc(d.cats[j + 1])}" aria-valuenow="${c}" aria-valuemin="0" aria-valuemax="${d.cm}"/>`; });
  }
  if(d.k === "pie"){
    const cut = [0, ...A, 360], rc = [0, ...ans, 360], sec = (p, q, r) => { if(q - p >= 359.9) return `M${g.cx} ${g.cy - r}A${r} ${r} 0 1 1 ${g.cx - .1} ${g.cy - r}Z`; const P0 = g.P(p, r), P1 = g.P(q, r); return `M${g.cx} ${g.cy}L${n1(P0[0])} ${n1(P0[1])}A${r} ${r} 0 ${q - p > 180 ? 1 : 0} 1 ${n1(P1[0])} ${n1(P1[1])}Z`; };
    if(!o.paper || o.key) d.f.forEach((v, i) => { if(cut[i + 1] - cut[i] < .5) return; b += `<path d="${sec(cut[i], cut[i + 1], g.r)}" fill="${mk(i) ? (o.marks[i] ? "#bbf7d0" : "#fecaca") : DZF[i % 6]}" stroke="${DZC[i % 6]}" stroke-width="1.6"/>`; const w = cut[i + 1] - cut[i], P = g.P((cut[i] + cut[i + 1]) / 2, w < 32 ? g.r * .8 : g.r * .62); t += dzT(P[0], P[1] + (o.show ? -1 : 5), d.cats[i], { fs:w < 32 ? 11 : 13.5, w:800, cls:"dzN", halo:w < 32 }); if(o.show) t += dzT(P[0], P[1] + 14, `${dzNum(r10(w))}°`, { fs:12, w:750, c:"#334155", cls:"dzN" }); });
    else b += dzC(g.cx, g.cy, g.r, "#fff", DZINK, 2) + dzL(g.cx, g.cy, g.cx, g.cy - g.r, DZINK, 2) + dzC(g.cx, g.cy, 2.6, DZINK);
    if(!o.paper){ for(let m = 0; m < 360; m += 5){ const L = m % 30 === 0 ? 11 : m % 10 === 0 ? 7 : 4, p = g.P(m, g.r + 3), q = g.P(m, g.r + 3 + L); b += dzL(p[0], p[1], q[0], q[1], "#64748b", m % 30 ? .9 : 1.6); if(m % 30 === 0){ const z = g.P(m, g.r + 27); b += dzT(z[0], z[1] + 4, `${m}°`, { fs:11.5, w:700, c:"#475569" }); } } b += dzL(g.cx, g.cy, g.cx, g.cy - g.r, DZINK, 2.4); }
    if(o.key && o.marks && o.marks.includes(false)) rc.slice(1, -1).forEach(c => { const p = g.P(c, g.r + 6); t += dzL(g.cx, g.cy, p[0], p[1], DZOK, 3, ' stroke-dasharray="6 5"'); });
    if(live) A.forEach((c, j) => { const p = g.P(c, g.r - 2); t += dzL(g.cx, g.cy, p[0], p[1], DZINK, 2.4) + dzKnob(p[0], p[1], DZINK, true) + `<circle class="dzHit" data-dz="${j}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="20" fill="transparent" tabindex="0" role="slider" aria-label="The line between ${esc(d.cats[j])} and ${esc(d.cats[j + 1])}" aria-valuenow="${c}" aria-valuemin="0" aria-valuemax="360"/>`; });
  }
  return `<svg class="dz${live ? " live" : ""}" data-k="${d.k}" viewBox="0 0 ${W} ${H}" data-vw="${W}" data-vh="${H}" role="${live ? "group" : "img"}" aria-label="${esc(d.title || "A graph")}">${b}${t}</svg>`;
}
const dzKnob = (x, y, c, both) => `<g class="dzKnob" pointer-events="none"><circle cx="${n1(x)}" cy="${n1(y)}" r="9" fill="#fff" stroke="${c}" stroke-width="2.6"/>${both ? `<path d="M${n1(x - 4.5)} ${n1(y)}h9" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>` : `<path d="M${n1(x - 3.2)} ${n1(y - 1.7)}l3.200 -3.200 3.200 3.200M${n1(x - 3.2)} ${n1(y + 1.7)}l3.200 3.200 3.200 -3.200" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`;

/* the leaves of a stem-and-leaf plot, typed a row at a time */
const dzLeaves = s => (String(s || "").match(/\d/g) || []).map(Number);
function dzStem(d, a, o){
  o = o || {}; const lock = o.done;
  return `<div class="dzStem" role="group" aria-label="${esc(d.title)}"><div class="dzStT">${d.title}</div>` + d.rows.map((r, i) => { const m = o.marks ? (o.marks[i] ? " right" : " wrong") : "";
    return `<div class="dzStR"><span class="dzS">${d.lo + i}</span><input class="cell ans dzLv${m}" data-dzv="${i}" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40" value="${esc(a[i] || "")}"${lock ? " readonly" : ""} aria-label="The leaves for the stem ${d.lo + i}">${o.key && o.marks && !o.marks[i] ? `<span class="dzStK">${r.length ? r.join(" ") : "no leaves"}</span>` : ""}</div>`; }).join("") + `<div class="dzStKey">Key: ${d.key}</div></div>`;
}

/* ---------------- dragging, tapping, keys ---------------- */
/* every change redraws the picture; the pointer is followed on the window, so a redraw never drops a drag */
function dzBind(host, s, changed){
  const d = s.dz, snap = v => r10(Math.round(v / d.snap) * d.snap);
  const svg = () => host.querySelector("svg.dz"), redraw = f => { host.innerHTML = dzSVG(d, s.a, s.o()); if(f != null){ const e = host.querySelector(`[data-dz="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const el = svg(), m = el.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const set = (i, v) => { if(s.a[i] !== v){ s.a[i] = v; s.touched = true; changed(); return true; } return false; };
  const lim = (j, v) => { const A = s.a, top = d.k === "bar" ? d.cm : 360, a = j ? A[j - 1] + d.snap : d.snap, b = j < A.length - 1 ? A[j + 1] - d.snap : top - d.snap; return clamp(v, a, b); };
  const put = (i, p, g) => {
    if(d.k === "col" || d.k === "hist" || d.k === "line") return set(i, clamp(snap(g.V(p[1])), 0, d.top));
    if(d.k === "bar") return set(i, r10(lim(i, snap((p[0] - g.x) / g.cm))));
    if(d.k === "pie"){ let a = Math.atan2(p[0] - g.cx, g.cy - p[1]) * 180 / Math.PI; if(a < 0) a += 360; const c = s.a[i]; if(Math.abs(a - c) > 200) a = a < 180 ? 360 : 0; return set(i, r10(lim(i, snap(a)))); }
    if(d.k === "rng"){ const v = clamp(snap(g.V(p[1])), 0, d.top); return set(i, i ? Math.max(v, r10(s.a[0] + d.snap)) : Math.min(v, r10(s.a[1] - d.snap))); }
  };
  host.addEventListener("pointerdown", e => {
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h || e.button) return; e.preventDefault();
    const g = dzGeo(d), p = at(e), id = h.dataset.dz; let i = +id;
    if(d.k === "pict"){ const x = p[0] - g.x, v = clamp(Math.floor(x / g.st * 2) / 2 + .5, .5, g.m), now = s.a[i]; set(i, v === now ? v - .5 : v); redraw(i); return; }
    if(d.k === "dot"){ const c = s.a[i] || 0, top = g.Y(c - 1) - g.r; set(i, c && p[1] > top ? c - 1 : Math.min(c + 1, g.mx + 1)); redraw(i); return; }
    if(d.k === "poly"){ const q = polyAt(p, g), P = s.a, near = Object.keys(P).find(h2 => Math.hypot(g.HX(+h2) - p[0], g.Y(P[h2]) - p[1]) < 13); if(near != null) delete P[near]; else P[q.h] = q.v; s.touched = true; changed(); redraw(); return; }
    /* two lines close together share a handle's space: the nearest one is meant, or the one on the side the pointer moves to */
    const line2 = d.k === "bar" || d.k === "pie", val = q => { if(d.k === "bar") return (q[0] - g.x) / g.cm; let a = Math.atan2(q[0] - g.cx, g.cy - q[1]) * 180 / Math.PI; return a < 0 ? a + 360 : a; }, off = v => d.k === "bar" ? Math.abs(g.X(v) - p[0]) : Math.hypot(g.P(v, g.r - 2)[0] - p[0], g.P(v, g.r - 2)[1] - p[1]);
    let near = []; if(line2){ const D = s.a.map((v, j) => [off(v), j]).sort((x, y) => x[0] - y[0]); i = D[0][1]; near = D.filter(x => x[0] < D[0][0] + 14 && x[0] < 24).map(x => x[1]).sort((x, y) => x - y); }
    const was = s.a[i], on = d.k === "line" && was != null && Math.hypot(g.X(i) - p[0], g.Y(was) - p[1]) < 14, from = p; let moved = false;
    if(!on && !line2){ put(i, p, g); redraw(i); }
    const mv = ev => { const q = at(ev); if(!moved && Math.hypot(q[0] - from[0], q[1] - from[1]) < 4) return; if(!moved && near.length > 1){ const v = val(q), L = near.map(j => s.a[j]), up2 = v - val(from); i = Math.abs(up2) < 180 && up2 < 0 && v < Math.max(...L) ? near[0] : near[near.length - 1]; } moved = true; if(put(i, q, g)) redraw(i); };
    const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if(on && !moved){ set(i, null); redraw(i); } };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  const polyAt = (p, g) => { const n = d.f.length, h = clamp(Math.round((p[0] - g.E(0)) / g.slot * 2), -1, 2 * n + 1); return { h, v:clamp(snap(g.V(p[1])), 0, d.top) }; };
  if(d.k === "poly"){
    host.addEventListener("pointermove", e => { const el = host.querySelector(".dzGhost"); if(!el || e.pointerType === "touch") return; const g = dzGeo(d), q = polyAt(at(e), g); el.setAttribute("cx", g.HX(q.h)); el.setAttribute("cy", g.Y(q.v)); el.setAttribute("opacity", s.a[q.h] === q.v ? 0 : .35); });
    host.addEventListener("pointerleave", () => { const el = host.querySelector(".dzGhost"); if(el) el.setAttribute("opacity", 0); });
  }
  let kc = null;
  host.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest("[data-dz]"); if(!h) return;
    const up = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key], i = +h.dataset.dz;
    if(d.k === "poly"){
      const n = d.f.length; kc = kc || { h:1, v:0 };
      if(e.key === "ArrowLeft") kc.h = Math.max(-1, kc.h - 1); else if(e.key === "ArrowRight") kc.h = Math.min(2 * n + 1, kc.h + 1); else if(e.key === "ArrowUp") kc.v = Math.min(d.top, r10(kc.v + d.snap)); else if(e.key === "ArrowDown") kc.v = Math.max(0, r10(kc.v - d.snap));
      else if(e.key === " " || e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); if(s.a[kc.h] === kc.v) delete s.a[kc.h]; else s.a[kc.h] = kc.v; s.touched = true; changed(); redraw("p"); } else return;
      e.preventDefault(); const g = dzGeo(d), el = host.querySelector(".dzGhost"); if(el){ el.setAttribute("cx", g.HX(kc.h)); el.setAttribute("cy", g.Y(kc.v)); el.setAttribute("opacity", .5); } return;
    }
    if((e.key === "Delete" || e.key === "Backspace") && d.k === "line"){ e.preventDefault(); set(i, null); redraw(i); return; }
    if(!up) return; e.preventDefault();
    const st = d.k === "pict" ? .5 : d.k === "dot" ? 1 : d.snap, c = s.a[i] == null ? (up > 0 ? -st : st) : s.a[i], v = r10(c + up * st), mx = d.k === "pict" ? dzGeo(d).m : d.k === "dot" ? dzGeo(d).mx + 1 : d.top;
    if(d.k === "bar" || d.k === "pie") set(i, r10(lim(i, v))); else if(d.k === "rng") set(i, i ? Math.max(Math.min(v, d.top), r10(s.a[0] + d.snap)) : Math.min(Math.max(0, v), r10(s.a[1] - d.snap))); else set(i, clamp(v, 0, mx));
    redraw(i);
  });
}

/* ---------------- marking a drawing ---------------- */
function dzMark(s){
  const d = s.dz, a = s.a, ans = dzAns(d), n = d.f ? d.f.length : 0;
  if(d.k === "stem"){
    if(d.rows.every((r, i) => empty(a[i]))) return { invalid:"Type the leaves first: the ones digit of every value." };
    const got = a.map(dzLeaves), mk = got.map((L, i) => L.join() === d.rows[i].join()), all = got.map((L, i) => L.slice().sort((p, q) => p - q).join() === d.rows[i].join());
    if(mk.every(Boolean)) return { ok:true, marks:mk };
    const bad = mk.map((x, i) => x ? -1 : i).filter(i => i >= 0), k = bad[0], st = d.lo + k;
    if(all.every(Boolean)) return { ok:false, marks:mk, fix:"Those are the right leaves. Now put the leaves in each row in order, from the smallest to the largest." };
    const big = a.some(x => /\d{3,}/.test(String(x)) ? false : /\b\d\d\b/.test(String(x)) && d.lo > 0 && String(x).match(/\b\d\d\b/g).some(z => Math.floor(+z / 10) >= d.lo && Math.floor(+z / 10) <= d.lo + d.rows.length - 1));
    const uq = !got[k].some((x, i) => got[k].indexOf(x) !== i) && d.rows[k].some((x, i) => d.rows[k].indexOf(x) !== i) && [...new Set(d.rows[k])].join() === got[k].slice().sort((p, q) => p - q).join();
    return { ok:false, marks:mk, fix:big ? "Only the ones digit goes in a leaf. The tens are already there, as the stem." : uq ? `A value that comes up twice needs two leaves. Look at the row for ${st}.` : !d.rows[k].length ? `Nothing is ${d.lo + k === 0 ? "below 10" : `in the ${st}0s`}, so that row stays empty.` : `Look again at the row for ${st}: ${d.rows[k].length} value${d.rows[k].length === 1 ? "" : "s"} ${d.rows[k].length === 1 ? "is" : "are"} ${st ? `in the ${st}0s` : "below 10"}.` };
  }
  if(!s.touched) return { invalid:{ col:"Drag the columns to their heights first.", hist:"Drag the columns to their heights first.", pict:"Tap to put the symbols in first.", dot:"Tap above the numbers to put the dots in first.", line:"Plot the points first.", poly:"Put the points in first.", bar:"Drag the lines first.", pie:"Drag the lines first.", rng:"Drag the two ends of the range first." }[d.k] };
  if(d.k === "rng"){
    const w = a[1] - a[0], sw = Math.max(d.rng.hi - d.rng.lo, d.dp ? .2 : 2), wide = w > sw * 2.6 + (d.dp ? .3 : 3), ov = Math.max(0, Math.min(a[1], d.rng.hi) - Math.max(a[0], d.rng.lo)), half = ov >= (d.rng.hi - d.rng.lo) * .5 - 1e-9;
    const ok = half && !wide; return { ok, marks:[ok], fix:ok ? null : wide ? "That range is too wide to be much use." : (a[0] + a[1]) / 2 > (d.rng.hi + d.rng.lo) / 2 ? "That range is too high." : (a[0] + a[1]) / 2 < (d.rng.hi + d.rng.lo) / 2 && !half ? "That range is too low." : "That range misses too many of the likely readings." };
  }
  if(d.k === "poly"){
    const mk = {}; Object.keys(a).forEach(h => { mk[h] = ans[h] != null && ans[h] === a[h]; }); const K = Object.keys(ans), miss = K.filter(h => a[h] !== ans[h]), extra = Object.keys(a).filter(h => !mk[h]);
    if(!miss.length && !extra.length) return { ok:true, marks:mk };
    const inner = K.filter(h => +h > 0 && +h < 2 * n), ends = K.filter(h => !inner.includes(h)), edge = Object.keys(a).filter(h => +h % 2 === 0 && a[h] > 0).length;
    return { ok:false, marks:mk, fix:edge >= 2 ? "Put each point above the middle of its class, not above the edge." : inner.every(h => a[h] === ans[h]) && !extra.length ? "The points on the columns are right. Now bring the line down to 0 at both ends: half a class before the first column and half a class after the last." : extra.length && ends.some(h => a[h] !== 0) && Object.keys(a).some(h => a[h] === 0) && inner.every(h => a[h] === ans[h]) ? "The line comes down to 0 at the middle of the next empty class on each side, half a class past the columns." : "Each point sits at the middle of the top of its column." };
  }
  if(d.k === "bar" || d.k === "pie"){
    const top = d.k === "bar" ? d.cm : 360, A0 = [0, ...a, top], R0 = [0, ...ans, top], tol = d.k === "bar" ? .051 : 2.01, mk = d.f.map((v, i) => Math.abs((A0[i + 1] - A0[i]) - (R0[i + 1] - R0[i])) <= tol), ok = mk.every(Boolean), i = mk.indexOf(false);
    if(ok) return { ok, marks:mk };
    const got = r10(A0[i + 1] - A0[i]), want = r10(R0[i + 1] - R0[i]), U = d.k === "bar" ? " cm" : "°", one = r10(top / d.N);
    return { ok, marks:mk, fix:`${Math.abs(got - d.f[i]) < .01 && d.f[i] !== want ? `${d.f[i]} is the number of ${d.of}, not ${d.k === "bar" ? "a length" : "an angle"}. ` : `Look at ${d.cats[i]}. `}${Number.isInteger(one * 10) || d.k === "bar" ? `Each ${d.one} gets ${d.k === "bar" ? `${dzNum(d.cm)} ÷ ${d.N} = ${dzNum(rd(d.cm / d.N, 2))} cm` : `360° ÷ ${d.N} = ${dzNum(one)}°`}, so ${d.cats[i]} is ${d.f[i]} × ${dzNum(rd(top / d.N, 2))}${U} = ${dzNum(want)}${U}.` : `${d.cats[i]} is ${d.f[i]} out of ${d.N}, so it gets ${d.f[i]}/${d.N} of ${top}${U}: ${dzNum(want)}${U}.`}` };
  }
  if(d.k === "pict"){
    const mk = d.f.map((v, i) => Math.abs(a[i] - ans[i]) < 1e-9), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    return { ok:false, marks:mk, fix:a[i] === d.f[i] ? `One symbol stands for ${d.K} ${d.of}, not 1. ${d.f[i]} ÷ ${d.K} = ${dzNum(ans[i])}, so ${d.cats[i]} needs ${dzNum(ans[i])} symbol${ans[i] === 1 ? "" : "s"}.` : `${d.cats[i]}: ${d.f[i]} ÷ ${d.K} = ${dzNum(ans[i])}, so it needs ${dzNum(ans[i])} symbol${ans[i] === 1 ? "" : "s"}${Number.isInteger(ans[i]) ? "" : ": the last one is only half"}.` };
  }
  if(d.k === "dot"){
    const mk = d.f.map((v, i) => (a[i] || 0) === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    const x = d.lo + i; return { ok:false, marks:mk, fix:d.f.every((v, j) => (a[j] || 0) === (v ? 1 : 0)) ? "A value that comes up again gets another dot on top of the first one." : `${x} comes up ${d.f[i] === 0 ? "no times" : d.f[i] === 1 ? "once" : d.f[i] === 2 ? "twice" : wordN(d.f[i]) + " times"} in the list, so it needs ${d.f[i] ? wordN(d.f[i]) : "no"} dot${d.f[i] === 1 ? "" : "s"}.` };
  }
  if(d.k === "line"){
    const mk = d.f.map((v, i) => a[i] === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
    const gap = d.f.findIndex((v, j) => v == null && a[j] != null), m = d.f.findIndex((v, j) => v != null && a[j] == null);
    return { ok:false, marks:mk, fix:gap >= 0 ? `There is no reading for ${d.cats[gap]}, so there is no point there. We don’t know what it was.` : m >= 0 ? `The point for ${d.cats[m]} is missing.` : `The reading for ${d.cats[i]} is ${dzNum(d.f[i])}, and your point is at ${dzNum(a[i])}. ${d.gapT || ""}` };
  }
  const mk = d.f.map((v, i) => (a[i] || 0) === v), i = mk.indexOf(false); if(i < 0) return { ok:true, marks:mk };
  const nm = d.k === "hist" ? `the class ${d.ed[i]} to <${d.ed[i + 1]}` : d.cats[i];
  return { ok:false, marks:mk, fix:d.raw && d.k === "hist" && d.f[i] !== (a[i] || 0) ? `Count again for ${nm}: ${d.f[i]} value${d.f[i] === 1 ? "" : "s"} go${d.f[i] === 1 ? "es" : ""} there. A value on an edge goes in the class that starts with it.` : `Look at ${nm}: it should be ${dzNum(d.f[i])}, and your column stops at ${dzNum(a[i] || 0)}. ${d.gapT || ""}` };
}
/* =====================================================================
   WHAT DOES THE GRAPH SAY?   the tool: ENG.gs
   The board shows the question's own graph, large, from the start (on a
   phone the card has it). Its steps point at the parts of the graph that
   answer the question: beside at Sweet and Mild up to the step before the
   answer, on request at Medium, after checking at Spicy.
   ===================================================================== */
const gPic = (mq, R, o) => ePic("gs", mq, R, "fig", Object.assign({ W:520, H:360, u:14.5, aria:"The graph for this question" }, o || {}));
const TIPG = { read:"Read the title and the labels first. Then find the part you need.", tfc:"Which part of the graph would show it? Is it there at all?", pat:"Look at the whole line, not only at the last point.", fair:"Look at the axes, the numbers and the shapes." };
const gM = (mq, R, only, o) => model("gs", mq, only, Object.assign({ R, fig:"fig", view:"The graph", tip:TIPG[{ 1:"read", 2:"tfc", 3:"pat", 4:"fair" }[mq.tab]] }, o || {}));
/* what the panel says before checking */
const LOOKAT = { unit:["The scale first", "Before you read a value, find out what one gap, one symbol, one dot or one leaf stands for."], read:["Read one value", "Find the part you need. Then go to the scale, the key or the total."], two:["Two parts", "Read each part first. Then compare them, or put them together."], all:["The whole graph", "Which parts do you need for this question?"] };
const G_EASY = ["col", "pict", "dot", "line"], G_MID = ["col", "pict", "pie", "bar", "dot", "stem", "hist", "line"], G_HARD = ["pie", "bar", "stem", "hist", "line", "pict", "dot", "col"];
let gsUsed = [];
function gKind(lv, L){ const n = lvN(lv), C = L || (n === 0 ? G_EASY : n === 1 ? G_MID : G_HARD), F = C.filter(k => !gsUsed.includes(k)), k = pick(F.length ? F : C); gsUsed.push(k); if(gsUsed.length > 5) gsUsed.shift(); return k; }
/* the answer as a number to type: "$25", "18 m²", "5 students", "24°C" */
function asNum(t){ const q = /^(\d+)\/(\d+)$/.exec(String(t)); if(q) return { pre:"", x:q[1] / q[2], u:"", fr:true }; const m = /^(\$?)([\d.\u202f]+)(.*)$/.exec(String(t)); return m && isFinite(+m[2].replace(/\u202f/g, "")) ? { pre:m[1], x:+m[2].replace(/\u202f/g, ""), u:m[3].trim() } : null; }
const plur = u => ({ student:"students", game:"games", tree:"trees", drink:"drinks", book:"books", can:"cans", plant:"plants", apple:"apples", person:"people", seedling:"seedlings", bird:"birds", beat:"beats", score:"scores", day:"days" })[u] || u;
/* reading questions: which = unit, read, two or all */
function gRead(lv, which, kinds){
  const n = lvN(lv), k = gKind(lv, kinds), E0 = ENG.gs; let q, R, I, w = which;
  for(let t = 0; t < 40; t++){ const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:1 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); I = R.items[w]; if(I) break; }
  const N = asNum(I.opts[0][0]), typed = n >= 2 && N && w !== "unit" && !(k === "stem" && w === "read" && false), why = () => I.why;
  const only = w === "read" || w === "two" || w === "all" ? ["unit", w] : [w], fr = k === "pie" || k === "bar", ask = fr && (w === "read") ? I.ask : I.ask;
  let s; if(typed){ s = numS([{ lab:N.fr ? "Type a fraction, like 3/4:" : "", pre:N.pre, unit:plur(N.u), ans:N.x, slips:I.opts.slice(1).map(o => { const z = asNum(o[0]); return z && z.x !== N.x ? { x:z.x, msg:o[1] } : null; }).filter(Boolean) }], why); }
  else s = mcS(I.opts.map(o => opt(o[0], o[1] === 1, o[1] === 1 ? "" : o[1])), why);
  return item(w === "unit" ? "gs-unit" : w === "read" ? "gs-read" : w === "two" ? "gs-two" : "gs-all", cap(ask), s, { pic:gPic(q, R), same:true, m0:gM(q, R, only, { stop:only.length > 1 ? "unit" : "fig", tips:LOOKAT }), m1:gM(q, R, only), key:"gr" + w + k, calc:typed });
}
/* a part of the graph to tap */
function gTap(lv){
  const n = lvN(lv), E0 = ENG.gs, k = gKind(lv, n === 0 ? ["col", "pict", "dot", "line", "pie"] : null); let q, R, T;
  for(let t = 0; t < 40; t++){ const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:1 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); const L = E0.tapItems(R, E0.rng(q.seed)); const H = L.filter(x => !/^Tap the (biggest|smallest)|^Which has the (most|fewest)/.test(x.ask)); T = pick(n >= 1 && H.length ? H : L); if(T) break; }
  /* the tool's own step for reading, turned to this question */
  const R1 = Object.assign({}, R, { items:Object.assign({}, R.items, { read:Object.assign({}, R.items.read, { ask:T.ask, why:T.why, on:T.on, gd:T.gd }) }) });
  return item("gs-tap", T.ask, tapS(T.right, () => T.why), { pic:gPic(q, R, { over:E1 => tapSVG(E1.G.els, [], null, R.cats) }), same:true, tapN:R.n, labs:R.cats, m0:gM(q, R, ["unit"], { stop:"fig", tips:LOOKAT }), m1:gM(q, R1, ["read"]), key:"gt" + k });
}
/* true, false or can't tell, and the evidence */
const VNM = { T:"True", F:"False", C:"We can’t tell" };
function gTfc(lv, v, kinds){
  const n = lvN(lv), E0 = ENG.gs, k = gKind(lv, kinds), v0 = v || pick(["T", "F", "C"]); let q, R, S0, st;
  for(let t = 0; t < 60 && !st; t++){
    const g = E0.makeG(k); if(!g) continue; q = Object.assign({ tab:2 }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; R = E0.derive(q); S0 = E0.statements(R, E0.rng(q.seed));
    /* evidence that can be shown: a few parts, not the whole graph. Easy statements first */
    const L = S0.filter(s => s.v === v0 && (v0 === "C" || (s.ev.length && s.ev.length <= Math.min(3, R.n - 2)))), H = L.filter(s => /more than half|twice|quarter|or more|taller|changed the most|never/i.test(s.t));
    st = pick(n >= 2 && H.length ? H : L);
  }
  if(!st) return null;
  /* the evidence is every part the statement is about (a place with nothing above it doesn't need a tap, unless that is the point).
     The question says how many, whichever answer is chosen; for a statement nobody can check, the number is made up */
  const ev = (e => e.length ? e : st.ev)(st.ev.filter(i => R.f[i] > 0 || q.kind === "line")), m = v0 === "C" ? rnd(1, 2) : ev.length;
  const R1 = Object.assign({}, R, { st:[st] }), P = R.pieces, oth = S0.filter(s => s.v === "C" && s.need !== st.need && s.need), kn = E0.SHOWN[k];
  /* what we would need to know: one thing the graph already shows, and one that is missing but beside the point */
  const need = shuffle([v0 === "C" ? opt(cap(st.need), true) : null, opt(cap(kn), false, "The graph already shows that."), oth[0] ? opt(cap(oth[0].need), false, "The graph doesn’t show that, but it isn’t what the statement is about.") : null, oth[1] && v0 !== "C" ? opt(cap(oth[1].need), false) : null].filter(Boolean));
  const B = i => i === 2 ? { ask:"What would we need to know?", opts:need } : { ask:`Show the evidence: tap the ${m === 1 ? `${P[0]} that shows` : `${wordN(m)} ${P[1]} that show`} it.`, tap:true, m, what:m === 1 ? P[0] : P[1] };
  return item("gs-tfc", `True, false, or can’t we tell from this graph?<div class="claim">${st.t}</div>Choose, then give the evidence.`, twoS(["T", "F", "C"].map(x => opt(VNM[x], x === v0)), B, () => `<b>${VNM[v0]}.</b> ${st.why}${v0 === "C" ? " That is what we would need to know." : ""}`, { row:true, ev, st, fixA:i => v0 === "C" ? "The graph doesn’t show enough to say." : i === 2 ? "The graph does show enough to decide." : "Check it against the graph." }),
    { pic:gPic(q, R1, { over:E1 => tapSVG(E1.G.els, [], null, R.cats) }), same:true, tapN:R.n, labs:R.cats, m0:gM(q, R1, [], { stop:"fig" }), m1:gM(q, R1, ["s0"]), key:"gc" + k + v0 });
}
/* what comes next? */
const patD = q => { const E0 = ENG.gs, R = E0.derive(q), c = R.c, s = E0.sens(c, R.f, 1), hi = Math.max(...R.f, ...R.nx, s.hi), sc = c.dp ? { step:.5, top:Math.ceil(hi / .5 + 1e-9) * .5 } : E0.niceScale(hi * (c.full ? 1 : 1.04), 6), off = c.k === "cycle" ? Math.max(0, R.n - Math.min(R.n, c.per + 5)) : 0;
  const at = c.at ? c.at(E0.lab3(c, R.n)) : "next", U = c.u && /^ ?[a-z]/i.test(c.u) ? c.u : "";
  const how = c.k === "steady" ? `The last reading is ${E0.val3(c, R.f[R.n - 1])}. The changes so far go from ${E0.chg(s.by[0])} to ${E0.chg(s.by[1])}, so look between ${E0.span3(c, s.lo, s.hi, "and")}.` : c.k === "level" ? `The changes are getting smaller, and the last one was ${E0.chg(s.by[0])}. So look between ${E0.span3(c, s.lo, s.hi, "and")}.` : c.k === "cycle" ? `It repeats every ${c.per} readings. The matching readings so far were ${andJ(s.by.map(v => E0.val3(c, v)))}, so look between ${E0.span3(c, s.lo, s.hi, "and")}.` : `There is no pattern to follow, so use the lowest and the highest: between ${E0.span3(c, s.lo, s.hi, "and")}.`;
  return { R, c, s, at, how, d:{ k:"rng", f:R.f.slice(), cats:Array.from({ length:R.n + 1 }, (_, i) => E0.lab3(c, i)), step:sc.step, top:sc.top, snap:c.dp ? .1 : hi > 60 ? 1 : 1, small:false, x:c.x, y:c.y, title:c.title, rng:s, real:R.nx[0], how, dp:c.dp, sh:v => E0.sh3(c, v), H:330 } }; };
const patQ = k => { const E0 = ENG.gs; return trying(() => E0.makeQ(3, { k3:k || "mix" }), x => x.kind === k || !k, 60); };
let patUsed = [];
const patK = L => { const F = L.filter(k => !patUsed.includes(k)), k = pick(F.length ? F : L); patUsed.push(k); if(patUsed.length > 2) patUsed.shift(); return k; };
function gPred(lv){
  const n = lvN(lv), k = patK(n === 0 ? ["steady", "cycle"] : n === 1 ? ["steady", "cycle", "level"] : ["level", "cycle", "none", "steady"]), q = trying(() => patQ(k), x => x.ctx !== "die", 40), P = patD(q), c = P.c, inn = P.R.nx[0] >= P.s.lo - 1e-9 && P.R.nx[0] <= P.s.hi + 1e-9;
  return item("gs-pred", `${c.t} Drag the two ends to show the range you expect ${P.at === "next" ? "next" : P.at}. Too wide says nothing, and too narrow is a guess.`, dzS(P.d, () => `${P.how} The next reading was ${ENG.gs.val3(c, P.R.nx[0])}.${inn ? "" : " That is outside the sensible range: a prediction isn’t a promise."}`),
    { m0:gM(q, P.R, ["look", "pat"], { fig:null, stop:"pat", view:"The pattern" }), m1:gM(q, P.R, ["look", "pat", "rng", "real"], { fig:null, view:"The pattern" }), key:"gp" + k, wide:true });
}
function gPat(lv){
  const n = lvN(lv), k = patK(["steady", "level", "cycle", "none"]), q = patQ(k), R = ENG.gs.derive(q), c = R.c, O = ENG.gs.patOpts(R), W = { steady:"The changes would all be about the same size.", level:"The changes would get smaller and smaller.", cycle:"The same shape would come round again and again.", none:"Look again: there is a pattern." };
  const why = { steady:"Every change is about the same size, and in the same direction.", level:"The changes get smaller and smaller, so it is settling down.", cycle:`The same shape comes round every ${c.per} readings.`, none:"It goes up and down with nothing to follow. We can only say how low and how high it goes." }[k];
  return item("gs-pat", `${c.t} What pattern do the readings show?`, mcS(O.map(([x, t]) => opt(t, x === k, W[x])), () => why, { keep:true }), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["pat"]), key:"ga" + k, mcTwo:true });
}
function gFar(lv){
  const k = patK(["steady", "level", "cycle", "none"]), q = patQ(k), R = ENG.gs.derive(q), c = R.c;
  return item("gs-far", `${c.t} ${c.farQ}`, mcS(c.far.map(o => opt(o[0], o[1] === 1, o[1] === 1 ? "" : o[1])), () => c.farT), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["pat", "far"]), key:"gf" + c.id });
}
/* is it fair? */
let fairUsed = [];
const fairC = ok => { const L = ENG.gs.FAIR.filter(ok || (() => true)), F = L.filter(c => !fairUsed.includes(c.id)), c = pick(F.length ? F : L); fairUsed.push(c.id); if(fairUsed.length > 10) fairUsed.shift(); return c; };
const FAIRR = { zero:"The scale starts at 0 and goes up in equal steps, so the heights match the numbers", scale:"The scale starts at 0 and goes up in equal steps, so the heights match the numbers", times:"The times are evenly spaced, so the slope shows the real change", size:"Every picture is the same size, so more pictures always means more", tilt:"It is drawn flat, so each sector shows its real share", squash:"The scale fits the data, so we can see the change", window:"It shows all of the data" };
function gFair(lv){
  const n = lvN(lv), E0 = ENG.gs, fair = Math.random() < .4, c = fairC(n === 0 ? x => ["zero", "size", "scale", "squash"].includes(x.k) : null), q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), T = E0.TRICK;
  const rF = shuffle([opt(FAIRR[c.k], fair), opt("It has a title and a source", false, "An unfair graph can have a title and a source as well."), opt("The headline sounds exciting", false, "A headline can say anything. Check it against the graph.")]);
  const ks = E0.trickOpts(c), more = E0.TK.filter(x => !ks.includes(x) && !(n < 2) && !["zero"].includes(x)), rU = shuffle(ks.map(x => opt(T[x].n, !fair && x === c.k, fair ? "" : "This graph doesn’t do that.")));
  const say = fair ? E0.derive(q).c.say : `${T[c.k].n}. ${E0.TRT[c.k](c)}`;
  const scn = fair ? { col:{ gT:{ c:"#0f172a" } } } : null, m = gM(q, R, fair ? ["fair"] : ["look", "trick", "fix", "fair"]);
  return item("gs-fair", `${c.t} Is the graph fair, or could it mislead us? Choose, then say why.`, twoS([opt("Fair", fair), opt("Misleading", !fair)], i => ({ ask:i === 0 ? "What makes it fair?" : "What makes it misleading?", opts:i === 0 ? rF : rU }), () => `<b>${fair ? "Fair" : "Misleading"}.</b> ${fair ? FAIRR[c.k] + ". " + say : say}`, { row:true, fixA:() => fair ? "Check where the scale starts, the steps on it, and the sizes of the pictures. Nothing here hides the numbers." : "Look closely at the axes, the numbers and the shapes." }),
    { pic:gPic(q, R, { scn, stepId:fair ? "fair" : null }), same:true, scn, scn2:scn, m0:gM(q, R, [], { stop:"fig", figAt:fair ? "fair" : null }), m1:fair ? gM(q, R, ["fair"], { fig:null }) : m, key:"gq" + c.k + fair });
}
function gTrick(lv){
  const c = fairC(), E0 = ENG.gs, q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), T = E0.TRICK;
  return item("gs-trick", `${c.t} This graph is misleading. What makes it look that way?`, mcS(E0.trickOpts(c).map(x => opt(T[x].n, x === c.k, "This graph doesn’t do that.")), () => E0.TRT[c.k](c)), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gk" + c.k });
}
/* a fair headline */
function gHead(lv){
  const c = fairC(), E0 = ENG.gs, q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), vals = c.k === "times" ? c.xs : null;
  const L = c.fair.map((h, i) => opt(`“${h}”`, i === 0, i ? c.fx[i - 1] : ""));
  return item("gs-head", `${c.t} The headline goes too far. Which headline do the numbers support?${["tilt", "window", "squash"].includes(c.k) ? freqT(c.x, c.cats || c.labs, cap(c.y || "Share"), c.f.map(v => c.pre ? c.pre + v.toFixed(2) : V(v) + (c.un === "%" ? "%" : ""))) : ""}`, mcS(L, () => c.say), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gh" + c.id });
}
/* how big does it look, and how big is it? */
function gSize(lv){
  const E0 = ENG.gs, c = fairC(x => ["zero", "scale", "size"].includes(x.k) && Number.isInteger(r10(E0.looks(x, 1).r))), q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q), A = c.cats[c.a], B = c.cats[c.b], L = r10(E0.looks(c, 1).r), a = c.f[c.a], b = c.f[c.b], dif = r10(b - a), real = r10(b / a), one = c.un ? c.un.trim() : c.of;
  const R1 = { lab:c.k === "size" ? `The picture for ${lc1K(B)} looks` : `${B}’s column looks`, unit:c.k === "size" ? "times as big" : "times as tall", ans:L, slips:[{ x:real, msg:c.k === "size" ? `It is ${dzNum(real)} times as tall and ${dzNum(real)} times as wide, so how many times as much of the page does it cover?` : `That is what the numbers say. How many times as tall does the column look?` }] };
  const R2 = c.k === "zero" ? { lab:`${B} really has`, unit:`${one} more than ${A}`, ans:dif, slips:[{ x:L, msg:"That is how it looks. Read the numbers on the scale." }] } : { lab:`${c.k === "size" ? (/^\d/.test(B) ? "In " + B : cap(B)) + " there were really" : "Really there were"}`, unit:`times as many ${c.of}`, ans:real, slips:[{ x:L, msg:"That is how it looks. Read the numbers." }, { x:dif, msg:`${dif} is the difference. How many times as many?` }] };
  if(c.id === "attend") R2.lab = `On ${B === "Mon" ? "Monday" : B} there were really`, R2.unit = `% more than on ${A === "Fri" ? "Friday" : A}`, R1.lab = "Monday’s column looks";
  return item("gs-size", `${c.t} Compare ${c.k === "size" ? `the picture for ${lc1K(B)} with the one for ${lc1K(A)}` : `the column for ${B} with the column for ${A}`}. How much bigger does it look, and what do the numbers say?`, numS([R1, R2], () => `${E0.seemT ? "" : ""}It looks ${dzNum(L)} times as ${c.k === "size" ? "big" : "tall"}. The numbers are ${dzNum(a)} and ${dzNum(b)}: ${c.k === "zero" ? `a difference of ${dzNum(dif)}` : `${dzNum(real)} times as many`}. ${E0.TRT[c.k](c)}`), { pic:gPic(q, R), same:true, m0:gM(q, R, [], { stop:"fig" }), m1:gM(q, R, ["look", "trick", "fix", "fair"]), key:"gz" + c.k, calc:true });
}
/* =====================================================================
   THE PAPERS: ten a level. The ladder is what has to be noticed, not
   bigger numbers. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof kKind === "function") PLANS_Q.kd = {
  sweet:[kKind, kSort, kVar, L_(kKind, true), kGraph, kOdd, kAsk, kUses, kSort, kWho],
  mild:[kSort, kKind, kWho, kUses, kGraph, kAsk, kKind, kOdd, kSort, kGraph],
  medium:[kKind, kSort, kGraph, kWho, kUses, kAsk, kKind, kGraph, kOdd, kSort],
  spicy:[kSort, kKind, kGraph, kWho, kUses, kKind, kGraph, kAsk, kSort, kOdd]
};
if(typeof bCol === "function") PLANS_Q.bg = {
  sweet:[bCol, bPict, bScale, bDot, bLine, bMiss, bBar, bHist, bPie, bFlaw],
  mild:[bCol, bStem, bPict, L_(bAng, "pie"), bLine, bScale, bHist, bDot, bBar, bFlaw],
  medium:[bHist, bStem, bLine, bEdge, bPie, bCol, L_(bAng, "bar"), bPoly, bFlaw, bBar],
  spicy:[L_(bHist, true), bPoly, bPie, bAng, bLine, bStem, bStory, bCol, bBar, bFlaw]
};
if(typeof gRead === "function") PLANS_Q.gs = {
  sweet:[L_(gRead, "read"), gTap, L_(gTfc, "T"), L_(gRead, "unit"), gFair, gPred, L_(gTfc, "C"), gPat, L_(gRead, "two"), gTrick],
  mild:[L_(gRead, "read"), L_(gTfc, "F"), gTap, gPred, L_(gRead, "all"), gFair, L_(gTfc, "C"), L_(gRead, "two"), gPat, gTrick],
  medium:[L_(gRead, "two"), L_(gTfc, "C"), gPred, gSize, L_(gRead, "all"), L_(gTfc, "T"), gFair, L_(gRead, "read", ["pie", "bar", "hist", "line"]), gPred, gHead],
  spicy:[L_(gTfc, "C"), L_(gRead, "two", ["pie", "bar", "hist", "line"]), gPred, gFair, L_(gTfc, "F"), gSize, gFar, L_(gRead, "all"), gHead, gTfc]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["kd", "bg", "gs", "bg", "kd", "gs", "bg", "gs", "kd", "bg"];
/* every paper starts with a clean slate */
const freshPaper = () => { if(typeof kdUsed !== "undefined") kdUsed = new Set(); if(typeof gsUsed !== "undefined"){ gsUsed = []; patUsed = []; fairUsed = []; } };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 12; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 8 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__DGQ_DEBUG__) console.error(e); } } return last; };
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
  $("gate").hidden = !g; if(g) $("gateP").innerHTML = canAsk(it) ? `Would ${it.m0.ex ? "a worked example with other data" : "the path"} help? Press <b>Show me</b>. Your teacher can see when you use it.` : "Check your answer first. Then the teaching tool shows how it’s done.";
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
const TAPE = s => s.t === "tap" || (s.t === "two" && s.sel != null && !!bOf(s).tap);
/* right and wrong, once it is checked */
const tapMarks = (it, s) => { if(!it.settled || !s.btap) return null; const m = {}, R0 = s.t === "tap" ? s.right : s.ev || []; if(s.t === "two" && !(s.ev && s.ev.length)) return m; R0.forEach(i => { m[i] = "right"; }); s.btap.forEach(i => { if(!R0.includes(i)) m[i] = "wrong"; }); return m; };
function paintTap(){
  const it = MQ, lay = $("tapLayer"), s = it && it.steps[0], on = it && it.tapN && E && !it.settled && TAPE(s);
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
    if(!s.btap.length) return { invalid:`Tap a part of the graph first.` };
    const ok = s.btap.every(i => s.right.includes(i)); return { ok, marks:null, fix:ok ? null : "That isn’t the part we need. " };
  }
  if(s.t === "two"){
    if(s.sel == null) return { invalid:"Make your choice first." };
    const b = bOf(s), aOK = !!s.opts[s.sel].ok;
    if(b.tap ? !s.btap.length : s.bsel == null) return { invalid:b.tap ? `Now show the evidence: tap ${b.m === 1 ? "the " + b.what : wordN(b.m) + " " + b.what} on the graph.` : s.ev ? "Now choose what we would need to know." : "Now choose the reason as well." };
    if(b.tap && s.btap.length !== b.m) return { invalid:`The evidence is ${wordN(b.m)} ${b.what}. You have tapped ${wordN(s.btap.length)}.` };
    const bRight = b.tap ? s.btap.every(i => (s.ev || []).includes(i)) : !!b.opts[s.bsel].ok, bOK = aOK && bRight, ok = aOK && bOK;
    let fix = null;
    if(!aOK) fix = `${s.fixA ? s.fixA(s.sel) : s.opts[s.sel].why || ""}`;
    else if(!bOK) fix = b.tap ? "Your choice is right, but the evidence is somewhere else on the graph." : `Your choice is right, but not the ${s.ev ? "second part" : "reason"}. ${b.opts[s.bsel].why || ""}`;
    return { ok, aOK, bOK, marks:null, fix };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : o.why };
}
/* =====================================================================
   THE CARD: one question and its answer. A choice; a choice and the
   reason or the evidence for it; things to sort; numbers to type; a graph
   to draw; a part of a graph to tap.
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
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b> ${s.t === "two" || s.t === "dz" ? s.why() : ""}`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  /* a wrong drawing shows the right one over it; a wrong choice says what was wrong, then why */
  setPrompt(`${s.tries === 1 ? verdict(s) : ""}<div><b>Not quite.</b> ${s.fixText || ""}</div>${s.t === "cf" || (s.t === "dz" && s.dz.k !== "rng") ? "" : `<div class="whyL">${s.why()}</div>`}`, "bad");
}
const optList = (opts, sel, locked, marks, cls, attr, keys) => `<div class="mcList ${cls || ""}" role="radiogroup">` + opts.map((o, i) => {
  const st = marks && marks[i] != null ? (marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
  return `<button class="mcOpt${sel === i ? " on" : ""}${st || show}" type="button" role="radio" aria-checked="${sel === i}" data-${attr}="${i}"${locked ? " disabled" : ""}>${keys === false ? "" : `<span class="key">${"ABCDEFGH"[i]}</span>`}<span class="mo">${o.h}</span></button>`; }).join("") + `</div>`;
function answerHTML(it, s){
  const locked = s.last || s.skipped;
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = locked && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}" data-w="${v}" aria-pressed="${on}"${locked ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc") return optList(s.opts, s.sel, locked, s.marks, (it.mcRow ? "row " : "") + (it.mcTwo ? "two" : ""), "opt");
  if(s.t === "two"){
    /* once it is checked: the choice and the reason that go together */
    const mk = s.marked && s.sel != null ? { [s.sel]:!!s.opts[s.sel].ok } : null, b = bOf(s);
    let h = optList(s.opts, s.sel, locked, mk, s.row ? "row pair" : s.grid ? "two" : "", "opt", !s.row);
    if(!b) return h + `<div class="partB wait">${s.ev ? "Then give the evidence." : "Then choose the reason."}</div>`;
    h += `<div class="partB"><div class="askB">${b.ask}</div>`;
    if(b.tap) h += `<div class="tapSay">${s.btap.length ? `You tapped: <b>${s.btap.map(i => it.labs[i]).join(", ")}</b>` : stacked() ? "Tap the graph above." : "Tap the graph on the right."}</div>`;
    else { const bm = s.marked && s.bsel != null ? { [s.bsel]:!!b.opts[s.bsel].ok && !!s.opts[s.sel].ok } : null; h += optList(b.opts, s.bsel, locked, bm, "sm" + (it.wide && b.opts.length > 2 ? " two" : ""), "bopt", false); }
    return h + `</div>`;
  }
  if(s.t === "tap") return `<div class="tapSay">${s.btap.length ? `You tapped: <b>${s.btap.map(i => it.labs[i]).join(", ")}</b>` : stacked() ? "Tap the graph above." : "Tap the graph on the right."}</div>`;
  if(s.t === "num") return `<div class="nums">` + s.rows.map((r, i) => { const m = s.nmarks ? (s.nmarks[i] ? " right" : " wrong") : "";
    return `<div class="nRow">${r.lab ? `<span class="nLab">${r.lab}</span>` : ""}<span class="nVal">${r.pre ? `<span class="unitS">${r.pre}</span>` : ""}<input class="cell ans dec${m}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[i])}"${locked ? " readonly" : ""} aria-label="${esc((r.lab || "Your answer").replace(/<[^>]+>/g, ""))}">${r.unit ? `<span class="unitS">${r.unit}</span>` : ""}</span></div>`; }).join("") + `</div>`;
  if(s.t === "dz") return s.dz.k === "stem" ? dzStem(s.dz, s.a, dzO(s)) : `<div class="dzHost" id="dzHost">${dzSVG(s.dz, s.a, dzO(s))}</div>`;
  return "";
}
/* what the drawing shows now: while it is open, once it is wrong (the right one over it), once it is right */
const dzO = s => ({ done:s.last || s.skipped, marks:s.dmarks || (s.skipped ? (s.dz.f || s.dz.rows).map(() => false) : null), key:!!(s.first !== null && !s.last) || (s.dz.k === "rng" && s.first !== null), allOK:s.last, show:s.show || s.first !== null });
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], locked = s.last || s.skipped, qLen = String(it.q || "").replace(/<div class="(tabW|lst|kCard|claim)">.*?<\/div>/g, "").replace(/<[^>]+>/g, "").length;
  $("work").classList.toggle("wideCard", !!it.wide);
  let h = `<div class="qBody k-${s.t}${s.t === "mc" || s.t === "two" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (locked ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "dz" && !locked ? `<button class="clearB" type="button" data-clear>Start again</button>` : "")
    + (it.calc && !locked && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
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
    if(svg && cN > T){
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
  if(!side && body0 && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && svg && svg.getClientRects().length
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
  const k = s.btap.indexOf(i), one = s.t === "tap" || bOf(s).m === 1; if(k >= 0) s.btap.splice(k, 1); else if(one) s.btap = [i]; else s.btap.push(i);
  s.btap.sort((a, b) => a - b);
  const say = $("qCard").querySelector(".tapSay"); if(say) say.innerHTML = s.btap.length ? `You tapped: <b>${s.btap.map(j => it.labs[j]).join(", ")}</b>` : "Tap the graph.";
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
  card.querySelectorAll("input[data-dzv]").forEach(inp => {
    inp.addEventListener("input", () => { s.a[+inp.dataset.dzv] = inp.value; s.touched = true; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => { const all = [...card.querySelectorAll("input[data-dzv]")], k = all.indexOf(inp), d = e.key === "Enter" || e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if(!d) return; e.preventDefault(); if(all[k + d]) all[k + d].focus(); else if(e.key === "Enter") check(); });
  });
  const host = $("dzHost"); if(host && !s.last && !s.skipped){ s.o = () => dzO(s); dzBind(host, s, () => { if(s.dmarks){ s.dmarks = null; } }); }
  const cl = card.querySelector("[data-clear]"); if(cl) cl.addEventListener("click", () => { s.a = dzNew(s.dz); s.touched = false; s.dmarks = null; const y = window.scrollY; paint(); window.scrollTo(0, y); });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-bopt]").forEach(b => b.addEventListener("click", () => pickB(+b.dataset.bopt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { s.picks[+b.dataset.cf] = b.dataset.w; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  card.querySelectorAll(".mcList").forEach(g => g.addEventListener("keydown", e => {
    const a = [...g.querySelectorAll(".mcOpt")], k = a.indexOf(document.activeElement), d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key];
    if(d && k >= 0){ e.preventDefault(); a[(k + d + a.length) % a.length].focus(); }
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
$("tapLayer").addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g) tapPart(+g.dataset.tap); });
$("tapLayer").addEventListener("keydown", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); const i = +g.dataset.tap; tapPart(i); const f = $("tapLayer").querySelector(`[data-tap="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), input[data-dzv]:not([readonly])");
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
  "kd-kind":"The kind of data, and why", "kd-sort":"Sort the variables", "kd-var":"Name the variable", "kd-uses":"What makes sense with the answers", "kd-ask":"Choose the question to ask", "kd-who":"Who is right about the kind?", "kd-odd":"Which variable is different?", "kd-graph":"Choose a graph, and why",
  "bg-col":"Draw a column graph", "bg-pict":"Draw a pictogram", "bg-dot":"Draw a dot plot", "bg-stem":"Draw a stem-and-leaf plot", "bg-hist":"Draw a histogram", "bg-poly":"Draw a frequency polygon", "bg-line":"Draw a line graph", "bg-bar":"Draw a divided bar graph", "bg-pie":"Draw a sector graph",
  "bg-ang":"Angles and lengths of shares", "bg-scale":"Choose a scale or a key", "bg-edge":"A value on the edge of a class", "bg-miss":"What is missing from the graph?", "bg-flaw":"Find the mistake in a graph", "bg-story":"Plan an infographic",
  "gs-unit":"What one gap, symbol or dot stands for", "gs-read":"Read a value", "gs-two":"Compare or combine values", "gs-all":"Questions about the whole graph", "gs-tap":"Find the part that answers", "gs-tfc":"True, false or can’t tell, with evidence", "gs-pat":"Name the pattern", "gs-pred":"Predict with a sensible range", "gs-far":"How far to trust a pattern",
  "gs-fair":"Is the graph fair, and why?", "gs-trick":"What makes it misleading?", "gs-head":"A headline the numbers support", "gs-size":"How big it looks, how big it is"
};
/* the two-part questions, counted on their own: the mark needs both parts */
const RCAT_NAMES = { "dx-choice":"Two-part questions: the choice on its own", "dx-ev":"Two-part questions: the choice with the right reason or evidence" };
const DESC = {
  kd:{ sweet:"Numerical or categorical, with a reason from two. Clear examples. The path beside every question.", mild:"Discrete or continuous, nominal or ordinal, with a reason. The first tricky ones. The path beside every question.", medium:"All four kinds together, with four reasons to choose from. The path on request.", spicy:"The ones that fool people: postcodes, places in a race, ages. The model comes only after you check." },
  bg:{ sweet:"Draw seven kinds of graph from a table. The values show as you drag. A worked example beside.", mild:"Read the scale yourself, work out one share, order the leaves. A worked example beside.", medium:"Tally marks, a missing reading, a polygon, and angles to work out. A worked example on request.", spicy:"From the raw values to the finished graph, scales in 10s and 20s, and angles worked backwards. The model comes only after you check." },
  gs:{ sweet:"Read and tap four kinds of graph, true or false with evidence, and spot an unfair graph. The graph and its steps beside.", mild:"All eight kinds of graph, patterns that repeat or level off. The graph and its steps beside.", medium:"Type the values, harder statements, how big it looks and how big it is. The steps on request.", spicy:"Statements that sound true, patterns with nothing to follow, fair and unfair together. The steps come only after you check." },
  mix:{ sweet:"Kinds of data, graphs to draw, and graphs to read. A model beside.", mild:"The same mix with more kinds of graph. A model beside.", medium:"All of it, with values to type and angles to work out. The model on request.", spicy:"The hardest of all three. The model comes only after you check." }
};
const SUB = { kd:"Ten questions on kinds of data and the graphs that suit them.", bg:"Ten questions. In most of them you draw the graph on the screen.", gs:"Ten questions on reading graphs, predicting from them, and deciding whether they are fair.", mix:"Ten questions: kinds of data, graphs to draw, and graphs to question." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.dataGraphsQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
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
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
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
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, play, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, s.et ? `evidence:${s.ev}/${s.et}` : null, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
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
  $("lvlSub").innerHTML = `${SUB[CFG.scope]}${CFG.scope === "bg" ? "" : " When a question asks for <b>a choice and a reason</b>, or for <b>evidence</b>, you need both to get the mark."}`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; freshPaper(); Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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
window.__DGQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, dzSVG, dzAns, dzNew, dzGeo, dzMark, bOf,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, ePic, CAT_NAMES, RCAT_NAMES, pickOpt, pickB, tapPart, gated, figOnly, canAsk, freshPaper,
  get MQ(){ return MQ; }, get MM(){ return MM; }, get E(){ return E; } };

})();
