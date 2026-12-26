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
ENG.wm = (function(HOOK){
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
     MATHS (DOM-free): the four measures before and after, contexts, making data, and the best argument for each measure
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

  /* ---------------- before and after ---------------- */
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const dirOf = (a, b) => near(a, b) ? "same" : b > a ? "up" : "down";
  /* how each measure moved. The mode can go up or down only when there is one mode before and one after. */
  function moves(B, A){
    const one = B.modes.length === 1 && A.modes.length === 1, sm = B.modes.join() === A.modes.join(), f = (a, b) => ({ a, b, d:dirOf(a, b), by:Math.abs(b - a) });
    return { mean:f(B.mean, A.mean), med:f(B.med, A.med), range:f(B.range, A.range), mode:{ a:B.modes, b:A.modes, one, d:sm ? "same" : one ? dirOf(B.modes[0], A.modes[0]) : "chg", by:one ? Math.abs(A.modes[0] - B.modes[0]) : null } };
  }
  const FOUR = ["mean", "med", "mode", "range"], FN = { mean:"Mean", med:"Median", mode:"Mode", range:"Range" }, THREE = ["mean", "med", "mode"];
  const modesT = ms => ms.length ? andJ(ms.map(vs)) : "no mode";
  /* a value with its unit: 28 minutes, $30, 23 °C, $850 thousand */
  const uv = (c, x) => `${c.pre || ""}${ns(x)}${c.u ? (c.u[0] === "°" ? " " : " ") + (x === 1 && c.u1 ? c.u1 : c.u) : ""}`;
  /* the name of a place in line: the 6th, or halfway between the 5th and the 6th */
  const midT = n => n % 2 ? `the ${ord((n + 1) / 2)} value` : `halfway between the ${ord(n / 2)} and the ${ord(n / 2 + 1)} values`;
  const midsOf = n => n % 2 ? [n >> 1] : [n / 2 - 1, n / 2];

  /* ---------------- contexts, tab 1: what stands out? ----------------
     why: [the reason, 1 when it fits, or what is wrong with it]
     ev: what we found when we checked; act: keep a real value, fix a mistake, or drop what doesn't belong */
  const OUT = [
    { id:"trip", t:n => `Minutes ${n} students took to get to school`, u:"minutes", u1:"minute", w1:"student", src:"class survey", lo:6, hi:14, out:[28, 33], act:"keep",
      why:[["That student lives a long way from the school", 1], ["That student lives across the road from the school", "A short walk would give a small number, at the other end of the line."], ["All the students are in the same class", "That is true of every student, so it doesn't explain why one trip takes so long."]],
      ev:v => `We asked. Kit catches a train from the next town, and it really does take ${v} minutes.` },
    { id:"sleep", t:n => `Hours of sleep ${n} students had last night`, u:"hours", u1:"hour", w1:"student", src:"class survey", lo:6, hi:11, out:[27, 29], act:"fix", fix:v => v - 20,
      why:[["Someone typed an extra digit by mistake", 1], ["That student went to bed early", "Nobody can sleep for more than 24 hours in one night, however early they go to bed."], ["That student stayed up late", "Then the number would be small, not large."]],
      ev:v => `We asked. The student slept for ${v - 20} hours, but someone typed ${v}.` },
    { id:"temps", t:n => `Temperature at noon on ${n} days in March (°C)`, u:"°C", w1:"day", src:"our weather diary", lo:19, hi:27, out:[2, 5], act:"fix", fix:v => v + 20,
      why:[["Someone left out the first digit", 1], ["That day was the hottest of all", "The hottest day would be at the other end of the line."], ["It was cloudy that day", "A cloudy day might be a little cooler, but not so far from all the others."]],
      ev:v => `We looked up the records. It was ${v + 20} °C at noon that day, not ${v} °C.` },
    { id:"goals", t:n => `Goals each of ${n} players scored this season`, u:"goals", u1:"goal", w1:"player", src:"score sheets", lo:0, hi:7, out:[21, 26], act:"keep",
      why:[["That player plays closest to the goal in every game", 1], ["That player missed most of the games", "Then the number would be small, not large."], ["They all play for the same team", "That is true of every player, so it doesn't explain why one scored so many."]],
      ev:v => `We checked the score sheets. Noor is the team's striker and really did score ${v} goals.` },
    { id:"leaves", t:n => `Lengths of ${n} leaves from one tree (cm)`, u:"cm", w1:"leaf", src:"our own measurements", lo:5, hi:11, out:[23, 28], act:"drop",
      why:[["It came from a different kind of tree", 1], ["It was a new leaf that hadn't finished growing", "A new leaf would be shorter than the others, not longer."], ["All the leaves were measured in centimetres", "That is true of every leaf, so it doesn't explain why one is so long."]],
      ev:v => `We looked at the leaf again. It blew in from another tree, so it isn't one of this tree's leaves.`, doT:"It isn't one of this tree's leaves, so it doesn't belong in these data." },
    { id:"marks", t:n => `Marks out of 20 for ${n} students`, u:"marks", u1:"mark", w1:"student", src:"class quiz", lo:12, hi:19, out:[0, 0], act:"drop",
      why:[["That student was away on the day of the quiz", 1], ["That student knew most of the answers", "Then the mark would be high, not low."], ["The quiz was out of 20", "That is true for every student, so it doesn't explain why one mark is so low."]],
      ev:v => `We checked the roll. The student was away that day, so the 0 isn't a real mark.`, doT:"Nobody marked that quiz, because the student wasn't there." },
    { id:"wait", t:n => `Minutes ${n} people waited for their lunch order`, u:"minutes", u1:"minute", w1:"person", src:"canteen order times", lo:3, hi:10, out:[25, 31], act:"keep",
      why:[["The oven stopped working for a while", 1], ["That person's lunch was already made", "Then the wait would be short, not long."], ["The canteen opens at the same time every day", "That is the same for everyone, so it doesn't explain why one person waited so long."]],
      ev:v => `We checked the order times. The oven stopped, and one person really did wait ${v} minutes.` },
    { id:"party", t:n => `Ages of ${n} people at a children's party`, u:"years", u1:"year", w1:"person", src:"party list", lo:3, hi:9, out:[29, 34], act:"keep",
      why:[["One parent stayed to help", 1], ["One child brought a baby brother", "A baby's age would be at the other end of the line."], ["Everyone at the party had some cake", "That is true of everyone, so it doesn't explain why one person is so much older."]],
      ev:v => `We asked. One parent stayed for the whole party, and is ${v} years old.` }
  ];
  const TWO = [
    { id:"beans", t:n => `Heights of ${n} bean plants (cm)`, u:"cm", w1:"plant", src:"our own measurements", a:[4, 9], b:[18, 24],
      why:[["Some plants were in the sun and some were in the shade", 1], ["All the plants had the same light and water", "Then they would probably be about the same height, in one group."], ["The plants are all bean plants", "That is true of every plant, so it doesn't explain two groups."]] },
    { id:"trip2", t:n => `Minutes ${n} students took to get to school`, u:"minutes", u1:"minute", w1:"student", src:"class survey", a:[4, 10], b:[23, 29],
      why:[["Some students walk from nearby and others come by bus from further away", 1], ["All the students live in the same street", "Then their trips would probably take about the same time, in one group."], ["The survey was on a Monday", "That is the same for every student, so it doesn't explain two groups."]] },
    { id:"seasons", t:n => `Temperature at noon on ${n} days (°C)`, u:"°C", w1:"day", src:"our weather diary", a:[11, 17], b:[28, 34],
      why:[["Some days were in winter and some were in summer", 1], ["All the days were in the same week", "Days in the same week are usually closer in temperature than this."], ["The temperature was read at noon every time", "That is the same for every day, so it doesn't explain two groups."]] },
    { id:"fish2", t:n => `Lengths of ${n} fish in a pond (cm)`, u:"cm", w1:"fish", src:"our own measurements", a:[4, 9], b:[20, 26],
      why:[["There are two kinds of fish in the pond", 1], ["All the fish are the same kind and the same age", "Then they would probably be about the same length, in one group."], ["All the fish live in the same water", "That is true of every fish, so it doesn't explain two groups."]] },
    { id:"swim", t:n => `Ages of ${n} people at a swimming class`, u:"years", u1:"year", w1:"person", src:"class list", a:[2, 6], b:[27, 33],
      why:[["Each small child came with a parent", 1], ["It is a class for teenagers", "Look at the gap: nobody there is a teenager."], ["The class is on Saturday morning", "That is the same for everyone, so it doesn't explain two groups."]] }
  ];
  const PLAIN = [
    { id:"trip", t:n => `Minutes ${n} students took to get to school`, u:"minutes", u1:"minute", w1:"student", src:"class survey", lo:5, hi:15 },
    { id:"leaves", t:n => `Lengths of ${n} leaves from one tree (cm)`, u:"cm", w1:"leaf", src:"our own measurements", lo:5, hi:14 },
    { id:"marks", t:n => `Marks out of 20 for ${n} students`, u:"marks", u1:"mark", w1:"student", src:"class quiz", lo:9, hi:19 },
    { id:"wait", t:n => `Minutes ${n} people waited for their lunch order`, u:"minutes", u1:"minute", w1:"person", src:"canteen order times", lo:2, hi:11 }
  ];
  /* ---------------- contexts, tab 2: several join or leave at one end ---------------- */
  const GRP = [
    { id:"pool", title:"Ages of the children at the pool", u:"years", u1:"year", w1:"child", ws:"children", src:"pool list", lo:5, hi:14,
      st:{ addHi:k => `${k} older children arrive at the pool.`, addLo:k => `${k} younger children arrive at the pool.`, remHi:k => `The ${lc1(k)} oldest children go home.`, remLo:k => `The ${lc1(k)} youngest children go home.` } },
    { id:"tank", title:"Lengths of the fish in our tank (cm)", u:"cm", w1:"fish", ws:"fish", src:"our own measurements", lo:4, hi:14,
      st:{ addHi:k => `${k} longer fish are put in the tank.`, addLo:k => `${k} shorter fish are put in the tank.`, remHi:k => `The ${lc1(k)} longest fish are moved to a bigger tank.`, remLo:k => `The ${lc1(k)} shortest fish are moved to a tank of their own.` } },
    { id:"plants", title:"Heights of our bean plants (cm)", u:"cm", w1:"plant", ws:"plants", src:"our own measurements", lo:7, hi:17,
      st:{ addHi:k => `${k} taller plants come in from the sunny window.`, addLo:k => `${k} shorter plants come in from the shade.`, remHi:k => `The ${lc1(k)} tallest plants are moved to the garden.`, remLo:k => `The ${lc1(k)} shortest plants are given to another class.` } },
    { id:"dogs", title:"Weights of the dogs at the park (kg)", u:"kg", w1:"dog", ws:"dogs", src:"our own survey", lo:5, hi:15,
      st:{ addHi:k => `${k} heavier dogs arrive at the park.`, addLo:k => `${k} lighter dogs arrive at the park.`, remHi:k => `The ${lc1(k)} heaviest dogs go home.`, remLo:k => `The ${lc1(k)} lightest dogs go home.` } },
    { id:"trips", title:"Minutes our class takes to get to school", u:"minutes", u1:"minute", w1:"student", ws:"students", src:"class survey", lo:4, hi:14,
      st:{ addHi:k => `${k} students who live further away join the class.`, addLo:k => `${k} students who live close to the school join the class.`, remHi:k => `The ${lc1(k)} students with the longest trips move to another school.`, remLo:k => `The ${lc1(k)} students with the shortest trips move to another school.` } }
  ];
  /* ---------------- contexts, tab 3: one more value, far from the rest ---------------- */
  const FAR = [
    { id:"reads", hi1:1, title:"Books each student read this term", u:"books", u1:"book", w1:"student", ws:"students", src:"class survey", lo:2, hi:8, far:[21, 25], top:32, st:v => `One more student answers the survey: Tui, who reads every night and has read ${v} books.` },
    { id:"wait", hi1:1, title:"Minutes each person waited for lunch", u:"minutes", u1:"minute", w1:"person", ws:"people", src:"canteen order times", lo:3, hi:10, far:[23, 27], top:34, st:v => `The oven stops working, and the next person waits ${v} minutes.` },
    { id:"money", hi1:1, title:"Pocket money each student gets in a week ($)", pre:"$", w1:"student", ws:"students", src:"class survey", lo:4, hi:12, far:[25, 28], top:36, st:v => `One more student answers the survey. She does big jobs for her neighbours and gets $${v}.` },
    { id:"dogs", hi1:1, title:"Weights of the dogs at the park (kg)", u:"kg", w1:"dog", ws:"dogs", src:"our own survey", lo:5, hi:12, far:[27, 31], top:38, st:v => `One more dog arrives: a Labrador that weighs ${v} kg.` },
    { id:"quiz", hi1:0, title:"Marks out of 30 in a quiz", u:"marks", u1:"mark", w1:"student", ws:"students", src:"class quiz", lo:21, hi:29, far:[6, 9], top:0, st:v => `One more student has to leave early, and gets ${v} marks for the first page.` },
    { id:"noon", hi1:0, title:"Temperature at noon each day (°C)", u:"°C", w1:"day", ws:"days", src:"our weather diary", lo:24, hi:31, far:[10, 13], top:3, st:v => `The next day is cold and wet: only ${v} °C at noon.` },
    { id:"choir", hi1:0, title:"Ages of the people in a choir", u:"years", u1:"year", w1:"person", ws:"people", src:"choir list", lo:32, hi:40, far:[15, 18], top:8, st:v => `One more person joins the choir. He is ${v} years old.` }
  ];
  /* ---------------- contexts, tab 4: which would you use? ----------------
     need: what we want to know; r: the best argument for each measure, [the words, 1 when it is right, or what is wrong with it];
     say: the answer in a sentence */
  const above = (R, x) => R.v.filter(y => y > x + 1e-9).length, below = (R, x) => R.v.filter(y => y < x - 1e-9).length;
  const MOSTT = "The mode only tells us which value turns up the most. The other values could be anywhere.";
  const USE = [
    { id:"house", kind:"far", title:"Prices of the houses sold in one street ($ thousand)", pre:"$", u:"thousand", w1:"house", ws:"houses", src:"sales list", st:50, lo:600, hi:850, far:[1700, 2000], side:1, need:"A family wants to know what a typical house in this street costs." },
    { id:"pay", kind:"far", title:"Weekly pay of the people at a small shop ($)", pre:"$", w1:"person", ws:"people", src:"pay list", st:50, lo:800, hi:1050, far:[1900, 2150], side:1, need:"Someone new wants to know what a typical worker there is paid." },
    { id:"run", kind:"far", title:"Seconds each student took to run 100 metres", u:"seconds", w1:"student", ws:"students", src:"sports day", st:1, lo:15, hi:21, far:[36, 41], side:1, need:"The teacher wants a typical time for this group. One student fell over and still finished." },
    { id:"test", kind:"far", title:"Marks out of 20 on a spelling quiz", u:"marks", u1:"mark", w1:"student", ws:"students", src:"class quiz", st:1, lo:14, hi:20, far:[1, 3], side:0, need:"The teacher wants a typical mark for this group. One student felt sick and left early." },
    { id:"eggs", kind:"total", title:"Eggs our hens laid each day", u:"eggs", u1:"egg", w1:"day", ws:"days", src:"garden diary", st:1, lo:3, hi:9, need:"About how many eggs should we expect altogether in the next 30 days?", mul:30, unit:"days", out:x => `about ${x} eggs` },
    { id:"water", kind:"total", title:"Litres of water our class drank each day", u:"litres", u1:"litre", w1:"day", ws:"days", src:"class survey", st:1, lo:10, hi:18, need:"How much water should we take for a camp that lasts 5 days?", mul:5, unit:"days", out:x => `about ${x} litres` },
    { id:"pages", kind:"total", title:"Pages Ava read each night", u:"pages", u1:"page", w1:"night", ws:"nights", src:"reading diary", st:1, lo:8, hi:16, need:"About how many pages will she read altogether in the next 20 nights?", mul:20, unit:"nights", out:x => `about ${x} pages` },
    { id:"shoes", kind:"most", title:"Shoe sizes of the students in one class", w1:"student", ws:"students", src:"class survey", st:1, lo:3, hi:9, need:"The school can keep spare sports shoes in only one size. Which size?", it:"size", mt:"It is the size that fits the most students", mx:x => `Size ${x} fits more students than any other size` },
    { id:"tables", kind:"most", title:"People in each group at a café", u:"people", u1:"person", w1:"group", ws:"groups", src:"café bookings", st:1, lo:1, hi:7, need:"The café wants to set every table the same way. How many places should it set?", it:"group size", mt:"It is the group size that comes in most often", mx:x => `Groups of ${x} come in more often than any others` },
    { id:"hats", kind:"most", title:"Hat sizes of our team (cm)", u:"cm", w1:"player", ws:"players", src:"our own measurements", st:1, lo:52, hi:58, need:"We can order hats in only one size. Which size should we order?", it:"size", mt:"It is the size that fits the most players", mx:x => `Size ${x} cm fits more players than any other size` },
    { id:"sun", kind:"bal", title:"Heights of our sunflowers (cm)", u:"cm", w1:"sunflower", ws:"sunflowers", src:"our own measurements", st:5, lo:120, hi:160, need:"What is a typical height for our sunflowers?" },
    { id:"spell", kind:"bal", title:"Marks out of 20 on a spelling quiz", u:"marks", u1:"mark", w1:"student", ws:"students", src:"class quiz", st:1, lo:8, hi:17, need:"What is a typical mark for this group?" },
    { id:"pulse", kind:"bal", title:"Heartbeats in a minute for each student", u:"beats", u1:"beat", w1:"student", ws:"students", src:"our own count", st:2, lo:66, hi:84, need:"What is a typical number of heartbeats in a minute for this group?" },
    { id:"game", kind:"cat", title:"The sport each student would like to play", cats:["Soccer", "Netball", "Cricket", "Tennis", "Hockey"], w1:"student", ws:"students", src:"class survey", need:"The class will play only one sport on Friday. Which one?", mx:x => `More students chose ${x.toLowerCase()} than any other sport` },
    { id:"flag", kind:"cat", title:"The animal each student wants on the team flag", cats:["Shark", "Eagle", "Tiger", "Koala", "Snake"], w1:"student", ws:"students", src:"class survey", need:"There is room on the flag for only one animal. Which one?", mx:x => `More students chose the ${x.toLowerCase()} than any other animal` },
    { id:"lunch", kind:"cat", title:"The lunch each student would like at camp", cats:["Pizza", "Tacos", "Pasta", "Sushi", "Soup"], w1:"student", ws:"students", src:"class survey", need:"The cook can make only one lunch for everyone. Which one?", mx:x => `More students chose ${x.toLowerCase()} than any other lunch` }
  ];
  const TT = { out:byId(OUT), two:byId(TWO), plain:byId(PLAIN), 2:byId(GRP), 3:byId(FAR), 4:byId(USE) };

  /* ---------------- making data ---------------- */
  const tries = (n, f) => { for(let i = 0; i < n; i++){ const q = f(); if(q) return q; } return null; };
  const isT = x => isInt(x * 10);
  const gapsIn = s => s.slice(1).map((x, i) => x - s[i]);
  /* values close together, with no space wider than two steps between them */
  function clump(lo, hi, n, mx, st){ st = st || 1; const m = Math.round((hi - lo) / st), v = humps(0, m, n, pick(["pos", "neg", "no"])).map(x => lo + x * st), s = statsOf(v); return s.top <= mx && maxOf(gapsIn(s.s)) <= 2 * st ? v : null; }
  function makeSee(kind){
    if(kind === "plain") return tries(3000, () => { const c = pick(PLAIN), w = rnd(7, 9), lo = rnd(c.lo, c.hi - w), v = clump(lo, lo + w, rnd(13, 16), 4); return v && statsOf(v).range >= 6 && maxOf(gapsIn(statsOf(v).s)) <= 1 ? { tab:1, kind, ctx:c.id, v:shuffle(v) } : null; });
    if(kind === "two") return tries(3000, () => { const c = pick(TWO), a = clump(c.a[0], c.a[1], rnd(6, 8), 3), b = clump(c.b[0], c.b[1], rnd(6, 8), 3); if(!a || !b) return null; const A = statsOf(a), B = statsOf(b); return A.range >= 3 && B.range >= 3 && B.lo - A.hi >= 8 ? { tab:1, kind, ctx:c.id, v:shuffle(a.concat(b)) } : null; });
    return tries(3000, () => { const c = pick(OUT), w = rnd(5, Math.min(8, c.hi - c.lo)), lo = rnd(c.lo, c.hi - w), a = clump(lo, lo + w, rnd(11, 14), 4), x = rnd(c.out[0], c.out[1]); if(!a) return null; const A = statsOf(a); if(A.range < 4) return null; if(c.act === "fix"){ const y = c.fix(x); if(y < A.lo || y > A.hi) return null; } return { tab:1, kind, ctx:c.id, v:shuffle(a.concat([x])), out:x }; });
  }
  const NAMEK = { 2:"Two", 3:"Three", 4:"Four" };
  function makeGroup(kind){
    return tries(20000, () => {
      const c = pick(GRP), add = /^add/.test(kind), up = /Hi$/.test(kind), [n, k] = pick(add ? [[12, 3], [9, 3], [12, 4], [16, 4], [8, 4]] : [[15, 3], [12, 3], [16, 4], [12, 4], [15, 3]]), w = rnd(7, 9), lo = rnd(c.lo, Math.max(c.lo, c.hi - w)), v = clump(lo, Math.min(c.hi, lo + w), n, 4); if(!v) return null;
      const B = statsOf(v); if(B.range < 6 || B.modes.length !== 1 || B.top < 2 || !isT(B.mean)) return null;
      if(add){ const e = up ? B.hi : B.lo, new1 = Array.from({ length:k }, () => e + (up ? 1 : -1) * rnd(-1, 1)); if(new1.some(x => x < 1)) return null; const A = statsOf(v.concat(new1)); if(!okPair(B, A)) return null; return { tab:2, kind, ctx:c.id, v, add:new1 }; }
      const o = v.map((x, i) => i).sort((a, b) => up ? v[b] - v[a] : v[a] - v[b]), out = o.slice(0, k); if(v[o[k]] === v[o[k - 1]]) return null; if(out.some(i => up ? v[i] <= B.mean : v[i] >= B.mean)) return null; const A = statsOf(v.filter((x, i) => !out.includes(i))); if(!okPair(B, A)) return null; return { tab:2, kind, ctx:c.id, v, rem:out };
    });
  }
  const okPair = (B, A) => isT(A.mean) && A.modes.length === 1 && A.top >= 2 && A.top <= 5 && Math.abs(A.mean - B.mean) >= .4;
  function makeFar(kind){
    return tries(20000, () => {
      const c = pick(FAR.filter(x => kind === "low" ? !x.hi1 : x.hi1)), n = pick([7, 9, 9, 9, 11]), w = rnd(5, Math.min(7, c.hi - c.lo)), lo = rnd(c.lo, c.hi - w), v = clump(lo, lo + w, n, 4); if(!v) return null;
      const B = statsOf(v), x = rnd(c.far[0], c.far[1]), A = statsOf(v.concat([x])); if(B.range < 4 || B.modes.length !== 1 || B.top < 2 || !isT(B.mean) || !isT(A.mean) || near(B.mean, B.med) || Math.abs(A.med - B.med) > Math.abs(A.mean - B.mean) * .7) return null;
      const L = []; for(let y = x + (c.hi1 ? 3 : -3); c.hi1 ? y <= c.top - 1 : y >= c.top; y += c.hi1 ? 1 : -1) if(isT((B.sum + y) / (n + 1))) L.push(y); if(!L.length) return null;
      return { tab:3, kind, ctx:c.id, v, far:x, far2:L[L.length - 1] };
    });
  }
  function makeUse(kind){
    return tries(20000, () => {
      const c = pick(USE.filter(x => x.kind === kind)); if(kind === "cat"){ const f = makeCounts(5, rnd(14, 18), 7); if(!f) return null; const t = f.slice().sort((a, b) => b - a); if(t[0] === t[1] || t[0] < 4) return null; return { tab:4, kind, ctx:c.id, v:shuffle([].concat(...f.map((k, i) => Array(k).fill(i)))) }; }
      const st = c.st, far = kind === "far", n = far ? pick([8, 9, 10]) : kind === "total" ? pick([8, 10]) : kind === "most" ? rnd(14, 18) : pick([10, 12, 14]), v = clump(c.lo, c.hi, n - (far ? 1 : 0), kind === "most" ? 7 : 4, st); if(!v) return null; if(far){ const m = Math.round((c.far[1] - c.far[0]) / st); v.push(c.far[0] + rnd(0, m) * st); }
      const s = statsOf(v), rg = (c.hi - c.lo); if(s.modes.length !== 1 || !isT(s.mean) || s.top < 2) return null;
      if(far && (Math.abs(s.med - medOf(v.slice(0, -1))) > rg * .2 || near(s.mean, s.med) || (c.side ? v.filter(x => x > s.mean).length : v.filter(x => x < s.mean).length) > 2)) return null;
      if(kind === "total" && (s.range < 4 || near(s.mean, s.med) || s.modes[0] === s.med)) return null;
      if(kind === "most" && (isInt(s.mean) || s.modes[0] === s.med || s.top < 5 || s.kinds < 5 || [...s.tally.values()].sort((a, b) => b - a)[1] > s.top - 1)) return null;
      if(kind === "bal" && (Math.abs(s.mean - s.med) > rg * .035 || s.range < rg * .6 || Math.abs((s.lo + s.hi) / 2 - s.mean) > rg * .07 || Math.abs(s.modes[0] - s.mean) > rg * .3)) return null;
      return { tab:4, kind, ctx:c.id, v:shuffle(v) };
    });
  }

  /* ---------------- the question of each tab ---------------- */
  const KINDS = { 1:["out", "two", "plain"], 2:["addHi", "addLo", "remHi", "remLo"], 3:["high", "low"], 4:["far", "total", "most", "cat", "bal"] };
  const MIXW = { 1:["out", "out", "out", "two", "two", "plain"], 2:KINDS[2], 3:["high", "high", "low"], 4:["far", "far", "total", "most", "cat", "bal"] };
  const MAKER = { 1:makeSee, 2:makeGroup, 3:makeFar, 4:makeUse };
  function makeQ(t, set){ const w = set && set["k" + t], k = w && w !== "mix" && KINDS[t].includes(w) ? w : pick(MIXW[t]); return MAKER[t](k) || DEFQ[t](); }
  const DEFQ = {
    1:() => ({ tab:1, kind:"out", ctx:"sleep", v:[8, 9, 7, 8, 10, 28, 9, 8, 6, 9, 7, 8, 10], out:28 }),
    2:() => ({ tab:2, kind:"addHi", ctx:"pool", v:[5, 6, 7, 7, 8, 8, 8, 9, 10, 10, 11, 13], add:[12, 13, 14] }),
    3:() => ({ tab:3, kind:"high", ctx:"reads", v:[2, 3, 3, 3, 4, 6, 7, 8, 9], far:25, far2:30 }),
    4:() => ({ tab:4, kind:"far", ctx:"house", v:[650, 700, 600, 700, 750, 800, 700, 850, 1900] })
  };
  /* the ruler: it starts and ends a little outside the values */
  function rulerOf(lo, hi, st){ let a = lo - st, b = hi + st; if(a < 0 && lo >= 0) a = 0; if(a > 0 && lo <= 3 * st) a = 0; return { a:r10(a), b:r10(b), st }; }
  const okQ = q => { try { const R = derive(q); return { ok:R.n >= 3 }; } catch(e){ return { ok:false, e:e.message }; } };
  const qSig = q => [q.tab, q.kind, q.ctx || "own", q.v.join(","), (q.add || []).join("."), (q.rem || []).join("."), q.far == null ? "" : q.far].join("/");
  function derive(q){
    const s = statsOf(q.v), c = q.own || (q.tab === 1 ? TT[q.kind][q.ctx] : TT[q.tab][q.ctx]), R = Object.assign({ tab:q.tab, kind:q.kind, c, v:q.v.slice(), own:!!q.own }, s), n = s.n;
    R.title = c.t ? c.t(n) : c.title; R.src = c.src; R.w1 = c.w1 || "value"; R.st = q.st || c.st || 1; R.B = s; R.A = s;
    if(q.tab === 1){
      const gs = gapsIn(s.s), big = gs.indexOf(maxOf(gs)), cut = q.kind === "two" || (q.kind === "out"), G1 = L => ({ lo:L[0], hi:L[L.length - 1], n:L.length });
      R.grp = q.kind === "two" ? [G1(s.s.slice(0, big + 1)), G1(s.s.slice(big + 1))] : q.kind === "out" ? [G1(s.s.filter(x => x !== q.out))] : [G1(s.s)];
      R.gap = cut ? { a:s.s[big], b:s.s[big + 1] } : null; R.out = q.kind === "out" ? q.out : null; R.outI = R.out == null ? -1 : q.v.indexOf(q.out); R.high = R.out != null && R.out > R.grp[0].hi;
      if(R.out != null){ R.fixV = c.act === "fix" ? c.fix(R.out) : null; R.ev = c.ev(R.out); R.away = R.gap.b - R.gap.a; }
      R.why = c.why || null; R.ax = q.ax || rulerOf(s.lo, s.hi, R.st);
    }
    if(q.tab === 2){
      R.add = q.add || []; R.rem = q.rem || []; R.v2 = q.v.filter((x, i) => !R.rem.includes(i)).concat(R.add); R.A = statsOf(R.v2); R.M = moves(R.B, R.A); R.k = R.add.length || R.rem.length; R.joins = R.add.length > 0; R.high = /Hi$/.test(q.kind);
      R.story = q.own ? `${NAMEK[R.k]} made-up values join at the high end.` : c.st[q.kind](NAMEK[R.k]); R.st = q.st || 1; R.ch = sortN(R.joins ? R.add : R.rem.map(i => q.v[i])); const all = q.v.concat(R.add); R.ax = q.ax || rulerOf(minOf(all) - (q.own ? 0 : 1), maxOf(all) + (q.own ? 0 : 1), R.st);
    }
    if(q.tab === 3){
      R.far = q.far; R.far2 = q.far2; R.high = q.far > s.med; R.add = [q.far]; R.rem = []; R.v2 = q.v.concat(R.add); R.A = statsOf(R.v2); R.M = moves(R.B, R.A); R.k = 1; R.joins = true;
      if(q.far2 != null){ R.A2 = statsOf(q.v.concat([q.far2])); R.M2 = moves(R.A, R.A2); }
      R.story = q.own ? `One made-up value joins: ${vs(q.far)}.` : c.st(q.far); R.ax = q.ax || (R.high ? rulerOf(s.lo, Math.max(c.top, q.far) - 1, 1) : rulerOf(Math.min(c.top, q.far) + 1, s.hi, 1));
    }
    if(q.tab === 4){
      R.need = q.own ? "What is a typical value in our data?" : c.need;
      if(c.cats){ R.cats = c.cats; R.ax = { a:0, b:4, st:1, words:c.cats }; } else R.ax = q.ax || rulerOf(s.lo, s.hi, R.st);
      R.args = q.own ? null : argsOf(R); R.best = R.args ? R.args.filter(x => x[1] === 1).map(x => x[2]) : [];
    }
    const lev = (L, ax) => { const m = new Map(); L.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return Math.max(...m.values()); };
    R.rows = Math.max(lev(R.v), R.v2 ? lev(R.v2) : 0);
    return R;
  }
  /* the best argument for each of the mean, the median and the mode: [the words, 1 when it is right (or why it isn't), which] */
  function argsOf(R){
    const c = R.c, k = R.kind, m = ns(R.mean), up = c.side, ab = up ? above(R, R.mean) : below(R, R.mean), D = up ? "up" : "down", md = R.modes.length ? modesT(R.modes) : "", nm = R.cats ? R.cats[R.modes[0]] : "";
    if(k === "far") return [["The mean, because it uses every value", `It does use every value, and that is the trouble here. One value far from the rest pulls the mean ${D} to ${uv(c, R.mean)}, and only ${ab} of the ${R.n} ${c.ws} ${ab === 1 ? "is" : "are"} ${up ? "above" : "below"} that.`, "mean"], ["The median, because one value far from the rest hardly moves it", 1, "med"], ["The mode, because it turns up the most", MOSTT, "mode"]];
    if(k === "total") return [["The mean, because it shares the total out evenly", 1, "mean"], ["The median, because it is the middle value", `The median tells us about the middle ${c.w1}, but not about the total.`, "med"], ["The mode, because it turns up the most", `The mode tells us about the most common ${c.w1}, but not about the total.`, "mode"]];
    if(k === "most") return [["The mean, because it uses every value", `The mean is ${m}, and there is no ${c.it} ${m}.`, "mean"], ["The median, because it is the middle value", `The middle ${c.it} is ${vs(R.med)}, but more ${c.ws} are ${c.it} ${vs(R.modes[0])}.`, "med"], ["The mode, because it turns up the most", 1, "mode"]];
    if(k === "cat") return [["The mean, because it uses every answer", "These are words, so there is nothing to add up.", "mean"], ["The median, because it is in the middle", "These are words, with no order from smallest to largest, so there is no middle.", "med"], ["The mode, because more students chose it", 1, "mode"]];
    return [["The mean, because it uses every value and nothing is far from the rest", 1, "mean"], ["The median, because it is the middle value", 1, "med"], ["The mode, because it turns up the most", MOSTT, "mode"]];
  }

  /* ---------------- tab 2, your turn: puzzles ---------------- */
  const GOALS = [
    { id:"meanUp", t:"Move the mean up, but keep the median the same", ok:M => M.mean.d === "up" && M.med.d === "same" },
    { id:"meanDn", t:"Move the mean down, but keep the median the same", ok:M => M.mean.d === "down" && M.med.d === "same" },
    { id:"medUp", t:"Move the median up, but keep the range the same", ok:M => M.med.d === "up" && M.range.d === "same" },
    { id:"medDn", t:"Move the median down, but keep the range the same", ok:M => M.med.d === "down" && M.range.d === "same" },
    { id:"range", t:"Change the range, but keep the median and the mode the same", ok:M => M.range.d !== "same" && M.med.d === "same" && M.mode.d === "same" },
    { id:"mean0", t:"Add at least two values, but keep the mean the same", ok:(M, L) => M.mean.d === "same" && L.length >= 2 }
  ];
  /* one way to do it with one or two values more, or null */
  function solveGoal(v, g, ax){
    const xs = []; for(let x = ax.a; x <= ax.b + 1e-9; x = r10(x + ax.st)) xs.push(x); const B = statsOf(v), t = L => g.ok(moves(B, statsOf(v.concat(L))), L) ? L : null;
    for(const x of xs){ const r = t([x]); if(r) return r; } for(let i = 0; i < xs.length; i++) for(let j = i; j < xs.length; j++){ const r = t([xs[i], xs[j]]); if(r) return r; } return null;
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
    ({ 1:R.own ? stepsSeeOwn : stepsSee, 2:stepsGroup, 3:stepsFar, 4:stepsUse })[q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }
  const dataW = v => SENT(`data: ${listT(sortN(v), 14)}`);
  const abt = x => eqOf(x) === "≈" ? "about " : "";

  /* ---------------- tab 1: what stands out? ---------------- */
  const grpT = g => `${vs(g.lo)} to ${vs(g.hi)}`;
  function stepsSee(add, R, set){
    const c = R.c, n = R.n, g = R.grp, k = R.kind, out = k === "out", two = k === "two";
    add("data", "The data", `${R.title}. Each dot is one ${R.w1}. Look at the whole graph first, before you look at any one dot.`, { dur:1500, w:[dataW(R.v)] });
    if(set.pred) add("pclus", "Where are the values close together?", "A group of values that are close together is called a cluster. Drag the two ends of the pink band to mark one.", { live:true });
    add("clus", two ? "There are two clusters" : "A cluster: values close together", two ? `${cap1(wordN(g[0].n))} values are from ${grpT(g[0])}, and ${wordN(g[1].n)} are from ${grpT(g[1])}. Each group is a cluster, because its values are close together.` : out ? `${g[0].n} of the ${n} values are from ${grpT(g[0])}, close together. That is a cluster.` : `All ${n} values are from ${grpT(g[0])}, close together. That is one cluster.`, { dur:1200, dyn:"pclus", w:g.map((x, i) => SENT(`cluster${two ? " " + (i + 1) : ""}: ${NUM(grpT(x))}`)) });
    if(k === "plain"){
      if(set.pred) add("pany", "Does anything stand out?", "Look for a big space with no values in it, and for any value a long way from the rest.", { live:true });
      add("none", "Nothing stands out", "Every value has others close to it, so there is no outlier, and there is no big gap. That is worth saying too: these values are all much the same.", { dur:900, dyn:"pany", w:[SENT("no gaps, no outliers")] });
    } else {
      if(set.pred) add("pgap", "Where is the biggest gap?", "A gap is a part of the line with no values in it. Tap the biggest one.", { live:true });
      add("gap", "A gap: no values here", two ? `There are no values between ${vs(R.gap.a)} and ${vs(R.gap.b)}. So there are two groups, and no outlier: every value has others close to it.` : `There are no values between ${vs(R.gap.a)} and ${vs(R.gap.b)}.`, { dur:1000, dyn:"pgap", w:[SENT(`gap: ${NUM(`${vs(R.gap.a)} to ${vs(R.gap.b)}`)}`)] });
    }
    if(out) add("out", "An outlier: far from the rest", `${uv(c, R.out)} is ${vs(R.away)} away from the next value, and all the others are close together. We judge an outlier by eye, so we need to be able to say why we chose it.`.replace(/^([a-z])/, m => m.toUpperCase()), { dur:1000, w:[SENT(`outlier: ${NUM(vs(R.out))}`)] });
    if(R.why){
      if(set.pred) add("pwhy", out ? "Why might it be there?" : "Why might there be two groups?", "Choose the reason that fits these values.", { live:true });
      add("why", "A reason that fits", `${R.why[0][0]}. ${out ? `That would explain why one value is so ${R.high ? "large" : "small"}.` : "That would explain two groups with nothing between them."} It is only an idea until we check.`, { dur:700, dyn:"pwhy", w:[SENT("a reason to check")] });
    }
    if(out){
      const a = c.act;
      if(set.pred) add("pdo", "A mistake, or a real value?", `${R.ev} What should we do with it?`, { live:true });
      add("do", a === "keep" ? "It is real, so it stays" : a === "fix" ? "It is a mistake, so we fix it" : "It doesn't belong, so we take it out", (set.pred ? "" : R.ev + " ") + (a === "keep" ? "Some values really are far from the rest. We keep it, and we tell people it is there." : a === "fix" ? `The right value is ${vs(R.fixV)}. It goes in with the others, and now there is no outlier.` : `${c.doT} We say that we took it out, and why.`), { dur:1700, dyn:"pdo", w:[a === "keep" ? ANSL(`${NUM(vs(R.out))} is real: keep it`) : a === "fix" ? ANSL(`${NUM(vs(R.out))} was a mistake: now ${NUM(vs(R.fixV))}`) : ANSL(`take ${NUM(vs(R.out))} out, and say why`)] });
    }
    add("live", "Your turn: what stands out?", "New data each time. Say what you can see before you choose.", { live:true, dur:600 });
  }
  function stepsSeeOwn(add, R, set){
    add("data", "The data", `${R.title}. Each dot is one value. Look at the whole graph first, before you look at any one dot.`, { dur:1500, w:[dataW(R.v)] });
    add("pclus", "Mark a cluster", "A cluster is a group of values that are close together. Drag the two ends of the pink band to mark one.", { live:true });
    add("ptap", "Is any value far from the rest?", "Tap any dot that you think is an outlier. Tap it again to change your mind.", { live:true });
    add("sum", "What we can see", "Is each of these a mistake, or a real value? What could be the reason? A mistake is fixed or taken out. A real value stays.", { dur:800 });
  }

  /* ---------------- the measures, before anything changes ---------------- */
  const placeT = (n, i) => { const m = midsOf(n); return m.length === 1 ? `the ${ord(m[0] + 1)} of ${n} values` : `halfway between the ${ord(m[0] + 1)} and ${ord(m[1] + 1)} of ${n} values`; };
  const divT = s => `${vs(s.sum)} ÷ ${s.n} ${eqOf(s.mean)} ${ns(s.mean)}`;
  function beforeStep(add, R){ const B = R.B; add("before", "Measure it first", `The ruler balances at the mean, ${abt(B.mean)}${ns(B.mean)}. The median is the middle value, ${vs(B.med)}. ${B.modes.length ? `The mode${B.modes.length > 1 ? "s are" : " is"} ${modesT(B.modes)}` : "There is no mode"}, and the range is ${vs(B.range)}.`, { dur:1600, w:[SENT("before:"), press(`${divT(B)}`), SENT(`median ${NUM(vs(B.med))}, ${B.modes.length ? `mode${B.modes.length > 1 ? "s" : ""} ${NUM(modesT(B.modes))}` : "no mode"}, range ${NUM(vs(B.range))}`)] }); }
  const goT = m => m.d === "up" ? "goes up" : m.d === "down" ? "goes down" : "stays the same";
  const fromTo = m => `${m.d === "same" ? `is still ${ns(m.b)}` : `goes ${m.d} from ${ns(m.a)} to ${ns(m.b)}`}`;
  /* the mode and the range in one step */
  function restT(R, M, A){
    const B = R.B, m = M.mode, r = M.range;
    const a = !m.a.length && !m.b.length ? "There is still no mode." : m.d === "same" ? `${cap1(modesT(m.b))} still ${m.b.length > 1 ? "turn" : "turns"} up the most, so the mode${m.b.length > 1 ? "s stay" : " stays"} the same.` : m.one ? `Now ${vs(m.b[0])} turns up the most, so the mode goes ${m.d} from ${vs(m.a[0])} to ${vs(m.b[0])}.` : m.b.length ? `Now ${modesT(m.b)} ${m.b.length > 1 ? "turn" : "turns"} up the most.` : "Now every value turns up the same number of times, so there is no mode.";
    const e = !near(B.hi, A.hi) && !near(B.lo, A.lo) ? `The ends are now ${vs(A.lo)} and ${vs(A.hi)}` : !near(B.hi, A.hi) ? `The highest value is now ${vs(A.hi)}, not ${vs(B.hi)}` : `The lowest value is now ${vs(A.lo)}, not ${vs(B.lo)}`;
    return `${a} ${r.d === "same" ? near(B.hi, A.hi) ? "The two ends haven't moved, so the range stays the same." : "The range stays the same." : `${e}, so the range goes ${r.d} from ${vs(r.a)} to ${vs(r.b)}.`}`;
  }
  const measW = (A, w) => [SENT(w), press(divT(A)), SENT(`median ${NUM(vs(A.med))}, ${A.modes.length ? `mode${A.modes.length > 1 ? "s" : ""} ${NUM(modesT(A.modes))}` : "no mode"}, range ${NUM(vs(A.range))}`)];
  const listN = L => L.length === 1 ? vs(L[0]) : andJ(L.map(vs));

  /* ---------------- tab 2: several join or leave at one end ---------------- */
  function stepsGroup(add, R, set){
    const B = R.B, A = R.A, M = R.M, k = wordN(R.k), end = R.high ? "high" : "low", J = R.joins, up = M.mean.d, side = R.high ? "right" : "left", more = R.high ? "above" : "below", ex = J ? `${R.own ? "The new values are" : "They are"} ${listN(R.ch)}.` : `They are ${listN(R.ch)}.`;
    add("data", "The data", `${R.title}. Each dot is one ${R.w1}.`, { dur:1500, w:[dataW(R.v)] });
    beforeStep(add, R);
    if(set.pred) add("pmove", "What will move?", `${R.story} For each measure, will it go up, go down or stay the same?`, { live:true });
    add("join", J ? `${cap1(k)} join at the ${end} end` : `${cap1(k)} leave from the ${end} end`, `${set.pred ? "" : R.story + " "}${ex} ${J ? `That puts more on the ${side}` : `That leaves less on the ${side}`}, so the ruler doesn't balance at ${ns(B.mean)} any more.`, { dur:2000, w:[SENT(`${J ? "join" : "leave"}: ${NUM(R.ch.map(vs).join(", "))}`)] });
    add("mean", `The mean goes ${up}`, `The values that ${J ? "joined" : "left"} are all ${more} the old mean, so ${(J === R.high) ? "there is more for each one when we share out the total" : "there is less for each one when we share out the total"}. The mean goes ${up} from ${ns(B.mean)} to ${ns(A.mean)}.`, { dur:1600, dyn:"pmove", w:[SENT("after:"), press(divT(A))] });
    const lk = `${J ? "There are more values" : "There are fewer values"} on the ${side}, so the middle moves along`;
    add("med", M.med.d === "same" ? "The median stays the same" : `The median goes ${M.med.d}`, M.med.d === "same" ? `${lk}: it is ${placeT(A.n)}. The values in the middle are all ${vs(A.med)}, so the median is still ${vs(A.med)}.` : `${lk}: it is ${placeT(A.n)}. The median ${fromTo(M.med)}.`, { dur:1500, dyn:"pmove", w:[SENT(`median ${NUM(vs(A.med))}`)] });
    add("rest", "The mode and the range", restT(R, M, A), { dur:1200, dyn:"pmove", w:[SENT(`${A.modes.length ? `mode${A.modes.length > 1 ? "s" : ""} ${NUM(modesT(A.modes))}` : "no mode"}, range ${NUM(vs(A.range))}`)] });
    add("both", "What moved?", M.med.d === M.mean.d ? `Several values ${J ? "joined" : "left"} at one end, so the mean and the median both went ${up}: the mean by ${ns(M.mean.by)} and the median by ${ns(M.med.by)}.` : `Several values ${J ? "joined" : "left"} at one end, so the mean went ${up} by ${ns(M.mean.by)}. The median usually moves the same way, but it stays put when the values in the middle are equal.`, { dur:800, w:[ANSL(`mean ${NUM(`${ns(B.mean)} → ${ns(A.mean)}`)}`), ANSL(M.med.d === "same" ? `median still ${NUM(vs(A.med))}` : `median ${NUM(`${vs(B.med)} → ${vs(A.med)}`)}`)] });
    add("live", "Your turn: solve the puzzle", "Tap above a number to add a value. Tap a stack to take one off the top.", { live:true, dur:600 });
  }

  /* ---------------- tab 3: one value, far from the rest ---------------- */
  const MOREO = R => [["Only the mean and the range", 1], ["All four of them", "The median depends on the order, and the mode depends on what turns up the most. Neither of those has changed."], ["None of them", `The total ${R.high ? "gets bigger" : "gets smaller"}, so the mean has to move. So does the end of the range.`]];
  function stepsFar(add, R, set){
    const B = R.B, A = R.A, M = R.M, H = R.high, far = vs(R.far), up = M.mean.d, c = R.c;
    add("data", "The data", `${R.title}. Each dot is one ${R.w1}.`, { dur:1500, w:[dataW(R.v)] });
    beforeStep(add, R);
    if(R.own) add("pfar", "Add one made-up value", "Drag the pink dot to choose a value far from the rest. It is made up, so we take it out again at the end.", { live:true });
    if(set.pred) add("pmove", "What will move?", `${R.own ? `We are adding ${far}.` : R.story + " We checked, and it is right, so it stays."} For each measure, will it go up, go down or stay the same?`, { live:true });
    add("join", "It lands, and the ruler tips", `${set.pred || R.own ? "" : R.story + " We checked, and it is right, so it stays. "}${cap1(uv(c, R.far))} is a long way from the balance point, so it tips the ruler, just as someone sitting at the far end of a seesaw does.`, { dur:2000, w:[SENT(`one more: ${NUM(far)}`)] });
    const cn = H ? above(R, M.mean.b) : below(R, M.mean.b);
    add("mean", `The mean goes ${up}`, `The balance point has to move towards ${far}. The mean goes ${up} from ${ns(B.mean)} to ${ns(A.mean)}. ${cn === 0 ? `Now it is ${H ? "higher" : "lower"} than every one of the other values.` : `Now only ${wordN(cn)} of the other ${R.n} values ${cn === 1 ? "is" : "are"} ${H ? "above" : "below"} it.`}`, { dur:1600, dyn:"pmove", w:[SENT("after:"), press(divT(A))] });
    add("med", M.med.d === "same" ? "The median stays the same" : `The median goes ${M.med.d}${M.med.by < M.mean.by - 1e-9 ? ", but not as far" : ""}`, `There is one more value, so the middle moves half a place along: it is ${placeT(A.n)}. ${M.med.d === "same" ? `Those values are ${vs(A.med)} too, so the median is still ${vs(A.med)}.` : `The median ${fromTo(M.med)}.`} It would be the same if the new value were ${H ? "twice as far away" : "even further away"}.`, { dur:1500, dyn:"pmove", w:[SENT(`median ${NUM(vs(A.med))}`)] });
    add("rest", "The mode and the range", restT(R, M, A), { dur:1200, dyn:"pmove", w:[SENT(`${A.modes.length ? `mode${A.modes.length > 1 ? "s" : ""} ${NUM(modesT(A.modes))}` : "no mode"}, range ${NUM(vs(A.range))}`)] });
    add("both", "Which moved the most?", `The range moved by ${vs(M.range.by)}, the mean by ${ns(M.mean.by)} and the median ${M.med.d === "same" ? "not at all" : `by ${ns(M.med.by)}`}. ${M.mean.by > M.med.by + 1e-9 ? "One value far from the rest pulls the mean, but usually moves the median only a little." : "Here the middle values are spread out, so the median moved as well."}`, { dur:800, w:[ANSL(`mean ${NUM(`${ns(B.mean)} → ${ns(A.mean)}`)}`), ANSL(M.med.d === "same" ? `median still ${NUM(vs(A.med))}` : `median ${NUM(`${vs(B.med)} → ${vs(A.med)}`)}`)] });
    if(R.far2 != null){
      const M2 = R.M2; if(set.pred) add("pmore", "What if it were even further away?", `Imagine that the new value was ${vs(R.far2)}, not ${far}. Which measures would move again?`, { live:true });
      add("more", "The mean follows it, the median doesn't", `Now the value is ${vs(R.far2)}. The mean goes ${M2.mean.d} again, from ${ns(M2.mean.a)} to ${ns(M2.mean.b)}, and the range goes up to ${vs(M2.range.b)}. The median and the mode don't move, because the order and the stacks haven't changed.`, { dur:1700, dyn:"pmore", w:[press(divT(R.A2)), SENT(`median ${NUM(vs(R.A2.med))}`)] });
    }
    if(!R.own){
      if(set.pred) add("puse", "Which one says what is typical?", `${cap1(uv(c, R.far))} is a real value, so it stays in the data. Which measure of centre would you use now?`, { live:true });
      add("use", "The median is a good choice here", `The median, ${uv(c, A.med)}, is still in among the other values. The mean, ${uv(c, A.mean)}, has been pulled ${up} by one value.`, { dur:900, dyn:"puse", w:[ANSL(`typical: median ${NUM(vs(A.med))}`)] });
    } else add("back", "Take the made-up value out", `The made-up value goes, and the measures go back to where they were: the mean is ${ns(B.mean)} and the median is ${vs(B.med)}.`, { dur:1500 });
    add("live", "Your turn: move the far value", "Drag the pink dot along the ruler and watch all four measures.", { live:true, dur:600 });
  }

  /* ---------------- tab 4: which would you use? ---------------- */
  function stepsUse(add, R, set){
    const c = R.c, k = R.kind, m = uv(c, R.mean), md = R.cats ? null : uv(c, R.med), mo = R.cats ? R.cats[R.modes[0]] : R.modes.length ? andJ(R.modes.map(vs)) : "", cat = k === "cat";
    add("data", "The data", `${R.title}. Each dot is one ${R.w1}.`, { dur:1500, w:[cat ? SENT(`${R.n} answers`) : dataW(R.v)] });
    if(set.pred) add("pick", "Which measure would you use?", `${R.need} Choose the mean, the median or the mode.`, { live:true });
    if(cat) add("look", "What can we find?", `These are words, not numbers. We can't add them up or put them in order, so there is no mean and no median. The mode is ${mo}.`, { dur:1200, w:[SENT(`mode: ${htm(mo)}`)] });
    else add("look", "Look at all three", `The mean is ${abt(R.mean)}${m}, the median is ${md} and ${R.modes.length ? `the mode${R.modes.length > 1 ? "s are" : " is"} ${R.modes.length > 1 ? mo : uv(c, R.modes[0])}` : "there is no mode"}. ${k === "far" || k === "own" ? "Where is each one on the graph?" : k === "most" ? "Which one tells us what we need to know?" : k === "total" ? "Which one would help us find a total?" : "The mean and the median are close together."}`, { dur:1600, w:[press(divT(R)), SENT(`median ${NUM(vs(R.med))}`), SENT(R.modes.length ? `mode${R.modes.length > 1 ? "s" : ""} ${NUM(mo)}` : "no mode")] });
    if(R.own){ const d = r10(Math.abs(R.mean - R.med) * 1), dd = ns(Math.abs(R.mean - R.med)); add("say", "Now say why", near(R.mean, R.med) ? "The mean and the median are the same, so either of them will do. What does the graph look like?" : `The mean is ${dd} ${R.mean > R.med ? "more" : "less"} than the median. Is any value far from the rest? If so, the median may be the better choice. If not, the mean uses every value.`, { dur:800, dyn:"pick" }); return; }
    if(set.pred) add("pwhy", "Which is the best argument?", `${R.need} Choose the argument that fits.`, { live:true });
    add("say", k === "bal" ? "The mean or the median will do" : `Use the ${R.best[0] === "med" ? "median" : R.best[0]}`, sayT(R), { dur:900, dyn:"pwhy", w:k === "total" ? [press(`${ns(R.mean)} × ${c.mul} = ${vs(r10(R.mean * c.mul))}`), ANSL("use the mean")] : [ANSL(k === "bal" ? "use the mean or the median" : `use the ${R.best[0] === "med" ? "median" : R.best[0]}`)] });
    add("live", "Your turn: which would you use?", "A new question each time. Choose the measure that suits it.", { live:true, dur:600 });
  }
  function sayT(R){
    const c = R.c, k = R.kind, md = uv(c, R.med), m = uv(c, R.mean);
    if(k === "far") return `One value is far from the rest. It pulls the mean ${c.side ? "up" : "down"} to ${m}, but it hardly moves the median, which is ${md}.`;
    if(k === "total") return `We need a total. Sharing it out evenly gives ${m} for each ${c.w1}, so ${c.mul} ${c.unit} would be ${ns(R.mean)} × ${c.mul} = ${vs(r10(R.mean * c.mul))}: ${c.out(vs(Math.round(R.mean * c.mul)))}.`;
    if(k === "most") return `${c.mx(vs(R.modes[0]))}, and that is what we need to know.`;
    if(k === "cat") return `${c.mx(R.cats[R.modes[0]])}, and that is what we need to know.`;
    return `The values are balanced and nothing is far from the rest, so the mean, ${m}, and the median, ${md}, are close. Either one tells us what is typical, and the mean uses every value.`;
  }

  /* what the class chose, added to the step that answers it */
  const SAYD = { up:"go up", down:"go down", same:"stay the same", chg:"change" };
  function tipOf(s){
    const R = S.R, V = S.votes, k = s.dyn, v = k ? V[k] : null; if(!k || !S.set.pred || v == null) return s.tip;
    const add = t => s.tip + " " + t, just = "Just as we said.", opt = o => add(o[1] === 1 ? just : o[1]);
    if(k === "pclus"){ const w = R.v.filter(x => x >= v[0] - 1e-9 && x <= v[1] + 1e-9), ok = R.grp.map(g => ({ g, both:w.filter(x => x >= g.lo && x <= g.hi).length, n:w.length })).map(o => o.both / (o.g.n + o.n - o.both)); return add(Math.max(...ok) >= .999 ? just : Math.max(...ok) >= .75 ? "Our band was very close to that." : w.length ? "Our band was different." : "Our band had no values in it."); }
    if(k === "pgap"){ const a = Math.min(v[0], v[1]), ok = near(a, R.gap.a); return add(ok ? just : `We chose the space between ${vs(v[0])} and ${vs(v[1])}, which is smaller.`); }
    if(k === "pany") return opt(ANYO(R)[+v]);
    if(k === "pwhy") return R.tab === 1 ? opt(R.why[+v]) : (o => o[1] === 1 ? add(R.kind === "bal" && +v === 1 ? "That is what we said." : just) : add(`We chose the ${R.args[+v][2] === "med" ? "median" : R.args[+v][2]}. ${o[1]}`))(R.args[+v]);
    if(k === "pdo"){ const keep = R.c.act === "keep"; return add((v === "keep") === keep ? just : keep ? "We said it was a mistake, but it is right." : "We said it was a real value, but it isn't."); }
    if(k === "pmove"){ const ids = s.id === "rest" ? ["mode", "range"] : [s.id], L = ids.filter(x => v[x]); if(!L.length) return s.tip; const no = L.filter(x => v[x] !== R.M[x].d); return no.length ? add(no.map(x => `We said the ${FN[x].toLowerCase()} would ${SAYD[v[x]]}.`).join(" ")) : L.length < ids.length ? s.tip : add(just); }
    if(k === "pmore") return opt(MOREO(R)[+v]);
    if(k === "puse") return add(v === "med" ? just : v === "mode" ? `We chose the mode. It is in among the other values too, but it only tells us which value turns up the most.` : `We chose the mean. It is a fair share of the total, but ${wordN(R.high ? below(R, R.A.mean) : above(R, R.A.mean))} of the other ${R.n} values are ${R.high ? "below" : "above"} it.`);
    if(k === "pick") return add(`We chose the ${v === "med" ? "median" : v}.`);
    return s.tip;
  }
  const ANYO = R => [["No, nothing stands out", 1], ["Yes, there is a gap", "The spaces between the values are all about the same, so none of them is a big gap."], ["Yes, there is an outlier", "The values at the two ends have others close to them, so they are not far from the rest."]];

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
     THE RULER: dots sit on it, its numbers are printed on it, and it balances on a triangle at the mean.
     Each measure has a place of its own: the mean under the ruler, the median down through the dots,
     the mode on the ruler's numbers, the range across the top.
     ===================================================================== */
  const NEWC = "#db2777", CLC = "#1d4ed8", GAPC = "#475569";
  function beamGeo(A, R){
    const u = G.u, ax = R.ax, ph = u * 2.1, th = u * 1.65, y0 = A.y + A.h - ph - th - u * (G.wide ? 3.2 : 2.1), yR = A.y + u * 3.3, yM = A.y + u * 5.2, yT = A.y + u * 6.5, H = Math.max(u * 3, y0 - yT), x1 = A.x + u * .5, x2 = A.x + A.w - u * .5, pad = ax.words ? (x2 - x1) / 10 : u * 1.15, s = (x2 - x1 - pad * 2) / (ax.b - ax.a), slot = ax.st * s;
    const g = { A, ax, ph, th, y0, yR, yM, yT, H, x1, x2, pad, s, slot, X:v => x1 + pad + (v - ax.a) * s, V:x => ax.a + (x - x1 - pad) / s };
    if(!R.own) g.r = Math.min(ax.words ? u * .95 : slot * .47, u * .95, H / (2.1 * Math.max(R.rows + (R.tab === 2 ? 1 : 0), 4)));
    else { let r = u * .8; const all = R.v.concat(R.add || []); for(let i = 0; i < 40; i++){ const L = levels(all, x => g.X(x), r); g.lv = maxOf(L) + 1; if((g.lv + .3) * 2.1 * r <= H || r < u * .22) break; r *= .92; } g.r = r; }
    /* no more room above the dots than they need: the rest goes above and below the picture */
    const Hc = Math.max(u * 10.5, (g.lv || R.rows + 1) * 2.1 * g.r + u * 5), ex = H - Hc; if(ex > 0){ const d = ex * .4; g.yR += d; g.yM += d; g.yT += d; g.y0 -= ex - d; g.H = Hc; }
    return g;
  }
  /* which row each dot sits in: the lowest one where it touches nothing. The first list keeps its places when more join. */
  function levels(v, X, r, late){
    const rows = [], out = [], put = L => { L.sort((a, b) => v[a] - v[b] || a - b).forEach(i => { const x = X(v[i]); let j = 0; while((rows[j] || []).some(y => Math.abs(y - x) < r * 2 - .5)) j++; (rows[j] = rows[j] || []).push(x); out[i] = j; }); }, I = v.map((x, i) => i), n = late == null ? v.length : late;
    put(I.filter(i => i < n)); put(I.filter(i => i >= n)); return out;
  }
  const turn = (g, p, th) => { if(!th) return p; const c = Math.cos(th), s = Math.sin(th), dx = p[0] - g.pv[0], dy = p[1] - g.pv[1]; return [g.pv[0] + dx * c - dy * s, g.pv[1] + dx * s + dy * c]; };
  const dotY = (g, j) => g.y0 - g.r * (2.1 * j + 1) - 1.5;
  /* the step between the numbers on the ruler */
  function labStep(g){ const u = G.u, ax = g.ax, fs = Math.min(u * 1.12, g.ph * .56), w = Math.max(txW(vs(ax.a), fs, "mt"), txW(vs(ax.b), fs, "mt")) + fs * .55; for(const m of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000]){ const st = r10(m * ax.st); if(st * g.s >= w) return st; } return ax.b - ax.a; }
  function rulerS(sp, g, o){
    o = o || {}; const u = G.u, ax = g.ax, th = o.tilt || 0, deg = th * 180 / Math.PI, T = (x, y) => turn(g, [x, y], th), c4 = [T(g.x1, g.y0), T(g.x2, g.y0), T(g.x2, g.y0 + g.ph), T(g.x1, g.y0 + g.ph)];
    sp.push(pgS("pk", c4, { fill:"#f1f5f9", c:"#475569", sw:2.2, z:4 }));
    if(ax.words){ const fs = fitW(ax.words, g.s * .95, u * 1.08, "ui", 7); ax.words.forEach((t, i) => { const on = o.modes && o.modes.includes(i); if(on) sp.push(rcS("mk" + i, g.X(i) - g.s * .47, g.y0 + 2, g.s * .94, g.ph - 4, { rx:8, fill:MODEC, z:5 })); sp.push(uit("ax" + i, g.X(i), g.y0 + g.ph / 2 + fs * .36, t, { fs, c:on ? "#fff" : KD[i % 6], z:7, pri:9 })); }); return; }
    const st = labStep(g), fs = Math.min(u * 1.12, g.ph * .56), minor = g.slot >= 6.5, yl = g.y0 + g.ph * .5 + fs * .36 + g.ph * .1, on = o.modes || [];
    const big = v => near(Math.round(v / st) * st, v);
    for(let v = ax.a, i = 0; v <= ax.b + 1e-9; v = r10(v + ax.st), i++){ const L = big(v); if(!L && (!minor || i > 400)) continue; const p = T(g.X(v), g.y0), q = T(g.X(v), g.y0 + g.ph * (L ? .26 : .17)); sp.push(lnS("tk" + v, p, q, "#475569", { sw:L ? 1.8 : 1.1, z:5 })); }
    /* the mode is picked out on the ruler itself */
    const dx = on.length > 1 ? Math.min(...gapsIn(sortN(on))) * g.s : 1e9, w1 = Math.max(.01, ...on.map(v => txW(vs(v), 1, "mt"))), fm = Math.min(fs, (dx - 2.5) / (w1 + .84)), mw = on.map(v => [g.X(v), Math.max(2, txW(vs(v), fm, "mt") / 2 + fm * .42)]);
    if(!th) on.forEach((v, i) => { const [x, w] = mw[i]; sp.push(rcS("mk" + v, x - w, g.y0 + g.ph * .2, w * 2, g.ph * .72, { rx:Math.min(8, g.ph * .3), fill:MODEC, z:7 })); if(fm >= 6.6) sp.push(mtx("mt" + v, x, yl - (fs - fm) * .35, vs(v), { fs:fm, c:"#fff", z:9, pri:9 })); });
    for(let v = Math.ceil(ax.a / st - 1e-9) * st; v <= ax.b + 1e-9; v = r10(v + st)){ const hid = !th && (on.includes(v) || mw.some(([x, w]) => Math.abs(g.X(v) - x) < w + txW(vs(v), fs, "mt") / 2 + 1)), p = T(g.X(v), yl); sp.push(mtx("ax" + v, p[0], p[1], vs(v), { fs, z:6, pri:8, o:hid ? 0 : 1, rot:deg, rx:p[0], ry:p[1] })); }
  }
  /* the triangle under the ruler, and the pill with the mean in it */
  function meanS(sp, g, v, o){
    o = o || {}; const u = G.u, x = g.X(v), y = g.y0 + g.ph + 1, tri = (k, X, e) => sp.push(pgS(k, [[X, y], [X + u * 1.05, y + g.th], [X - u * 1.05, y + g.th]], Object.assign({ fill:MEANC, c:"#fff", sw:1, z:4 }, e)));
    if(o.was != null && Math.abs(g.X(o.was) - x) > 1.5){ const xo = g.X(o.was); tri("tg", xo, { fill:"#fdba74", o:.7, z:3 }); if(Math.abs(xo - x) > u * 3) sp.push({ t:"arw", k:"ta", x1:xo + Math.sign(x - xo) * u * 1.2, y1:y + g.th * .62, x2:x - Math.sign(x - xo) * u * 1.15, y2:y + g.th * .62, c:MEANC, o:1, z:3, dl:.5, ds:.35 }); }
    tri("tri", x); pillS(sp, "mn", x, y + g.th + u * .95, o.t || `mean ${o.was != null && !near(o.was, v) ? ns(o.was) + " → " : ""}${eqOf(v) === "≈" ? "≈ " : ""}${ns(v)}`, { c:MEANC, fs:u * 1.05 });
  }
  function medS(sp, g, v, o){
    o = o || {}; const u = G.u, x = g.X(v), y = g.yM; if(o.was != null && Math.abs(g.X(o.was) - x) > 1.5) sp.push(lnS("mdg", [g.X(o.was), y + u * .6], [g.X(o.was), g.y0], "#86efac", { sw:2.4, dash:"5 6", z:8 }));
    sp.push(lnS("mdl", [x, y + u * .5], [x, g.y0], MEDC, { sw:2.8, dash:"8 5", z:11 })); pillS(sp, "md", x, y, `median ${o.was != null && !near(o.was, v) ? vs(o.was) + " → " : ""}${vs(v)}`, { c:MEDC, fs:u * 1.05 });
  }
  function rangeS(sp, g, lo, hi, o){
    o = o || {}; const u = G.u, xa = g.X(lo), xb = g.X(hi), y = g.yR, r = r10(hi - lo); sp.push(lnS("r1", [xa, y], [xa, g.y0 - g.r], RNGC, { sw:1.8, dash:"4 6", z:2, o:.75 })); sp.push(lnS("r2", [xb, y], [xb, g.y0 - g.r], RNGC, { sw:1.8, dash:"4 6", z:2, o:.75 }));
    dbl(sp, "rg", xa, y, xb, y, RNGC); const t = `range ${o.was != null && !near(o.was, r) ? vs(o.was) + " → " : ""}${vs(r)}`, w = txW(t, u * 1.05, "ui") + u, room = xb - xa > w + u * 2.2, right = xb + u * .5 + w < g.A.x + g.A.w;
    pillS(sp, "rp", room ? (xa + xb) / 2 : right ? xb + u * .5 + w / 2 : xa - u * .5 - w / 2, y, t, { c:RNGC, fs:u * 1.05 });
  }
  /* the dots: the first list is d0, d1 …; the ones that join are n0, n1 … */
  function dotsS(sp, g, v, o){
    o = o || {}; const n = o.n0 == null ? v.length : o.n0, L = o.lev || levels(v, g.X, g.r, n), th = o.tilt || 0, at = [];
    v.forEach((x, i) => { const key = i < n ? "d" + i : "n" + (i - n), p = turn(g, [g.X(x), dotY(g, L[i])], th), e = Object.assign({ t:"dot", k:key, x:p[0], y:p[1], r:g.r, c:i < n ? HB : NEWC, o:1, z:9 }, o.f ? o.f(i, x) : null); at.push(e); sp.push(e); }); return at;
  }
  const ringDot = (key, e, c, w) => rawS(key, `<circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="${(e.r + (w || 3)).toFixed(1)}" fill="none" stroke="${c}" stroke-width="3.6"/>`, 13);

  /* ---------------- tab 1 ---------------- */
  const rankOf = v => { const o = v.map((x, i) => i).sort((a, b) => v[a] - v[b] || a - b), r = []; o.forEach((i, p) => { r[i] = p; }); return r; };
  /* a cluster, with its name under the ruler */
  function clusS(sp, g, R, grp, i, at, o){ const u = G.u, e = at.filter(d => d.val >= grp.lo - 1e-9 && d.val <= grp.hi + 1e-9 && !(R.out != null && d.val === R.out)); if(!e.length) return; const xa = g.X(grp.lo) - g.r - u * .45, xb = g.X(grp.hi) + g.r + u * .45, yt = Math.min(...e.map(d => d.y)) - g.r - u * .45; sp.push(rcS("cl" + i, xa, yt, xb - xa, g.y0 - yt - 1, Object.assign({ rx:Math.min(16, u), fill:"rgba(37,99,235,.09)", c:CLC, sw:2.6, z:3 }, o))); pillS(sp, "cp" + i, (xa + xb) / 2, g.y0 + g.ph + u * 1.3, "cluster", { c:CLC, fs:pillFs("cluster", Math.max(xb - xa, u * 4.2), u * 1.02) }); }
  function gapS(sp, g, a, b, o){ o = o || {}; const u = G.u, xa = g.X(a) + g.r + u * .8, xb = g.X(b) - g.r - u * .8, c = o.c || GAPC; if(xb - xa < 4) return; sp.push(rcS(o.k || "gp", xa, g.yT, xb - xa, g.y0 - g.yT - 2, { rx:8, fill:o.f || "rgba(100,116,139,.09)", c, sw:2, dash:"7 6", z:2 })); if(o.t !== "") pillS(sp, (o.k || "gp") + "p", (xa + xb) / 2, g.y0 + g.ph + u * 1.3, o.t || "gap", { c, fs:pillFs(o.t || "gap", Math.max(xb - xa, u * 2.6), u * 1.02) }); }
  function sc1(k){
    const live = ST[k].id === "live", R = live ? live1().R : S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes; titleS(sp, A, R.title, R.src);
    const g = beamGeo(A, R); G.bg = g; rulerS(sp, g);
    const act = R.c.act, done = id === "do" || (id === "live" && false), gone = done && act === "drop", fixed = done && act === "fix", v = fixed ? R.v.map((x, i) => i === R.outI ? R.fixV : x) : R.v;
    const showOut = ["out", "pwhy", "why", "pdo", "do"].includes(id) && R.out != null, lev = levels(v, g.X, g.r), rk = rankOf(R.v);
    const at = dotsS(sp, g, v, { lev, f:(i, x) => { const isO = i === R.outI && showOut; return Object.assign({ val:x }, isO ? { c:done && act !== "keep" ? act === "fix" ? OKC : NEWC : NEWC, z:12 } : null, isO && gone ? { o:0, y:g.yT + g.r } : null, id === "data" ? { dl:.02 + .7 * rk[i] / R.n, ds:.26 } : null); } });
    G.at = at;
    if(id === "pclus"){ const [a, b] = bandOf(R, g); const xa = bandX(g, a), xb = bandX(g, b), yb = g.y0 + g.ph + u * 1.15; sp.push(rcS("bd", xa, g.yT, xb - xa, g.y0 + g.ph - g.yT, { rx:3, fill:"rgba(219,39,119,.10)", c:"none", z:6 })); [["l", xa], ["r", xb]].forEach(([q, x]) => { sp.push(lnS("b" + q, [x, g.yT], [x, yb], PK, { sw:3, z:14 })); sp.push(Object.assign(hdlS("h" + q, [x, yb], PK), { z:15 })); }); return sp; }
    if(id === "ptap"){ (V.ptap || []).forEach(i => sp.push(ringDot("rt" + i, at[i], PK))); return sp; }
    if(id === "sum"){ const [a, b] = bandOf(R, g), w = R.v.filter(x => x >= a - 1e-9 && x <= b + 1e-9); if(w.length > 1) clusS(sp, g, R, { lo:minOf(w), hi:maxOf(w) }, 0, at.filter((d, i) => !(V.ptap || []).includes(i))); (V.ptap || []).forEach(i => { at[i].c = PK; sp.push(ringDot("rt" + i, at[i], PK)); }); return sp; }
    const cl = !["data", "pclus"].includes(id) && !live, gp = ["gap", "out", "pwhy", "why"].includes(id) && R.gap && !live;
    if(cl) R.grp.forEach((x, i) => clusS(sp, g, R, x, i, at));
    if(id === "pgap" && V.pgap) gapS(sp, g, V.pgap[0], V.pgap[1], { k:"pg", c:PK, f:"rgba(219,39,119,.08)", t:"gap?" });
    if(gp) gapS(sp, g, R.gap.a, R.gap.b);
    if(showOut && !gone){ const e = at[R.outI]; if(fixed) pillS(sp, "op", e.x, Math.min(...at.map(d => d.y)) - g.r - u * 1.7, `${vs(R.out)} → ${vs(R.fixV)}`, { c:OKC, tc:COL.ans, fs:u * 1.02 }); else { sp.push(ringDot("or", e, NEWC)); pillS(sp, "op", e.x, e.y - g.r - u * 1.4, done ? `${vs(R.out)} stays` : "outlier", { c:NEWC, fs:u * 1.02 }); } }
    if(gone) pillS(sp, "op", g.X(R.out), g.y0 - u * 1.4, `${vs(R.out)} taken out`, { c:NEWC, fs:u * 1.02 });
    if(live && live1().done){ R.grp.forEach((x, i) => clusS(sp, g, R, x, i, at)); if(R.gap) gapS(sp, g, R.gap.a, R.gap.b); if(R.out != null){ const e = at[R.outI]; e.c = NEWC; sp.push(ringDot("or", e, NEWC)); pillS(sp, "op", e.x, e.y - g.r - u * 1.4, "outlier", { c:NEWC, fs:u * 1.02 }); } }
    return sp;
  }
  /* the pink band starts in the middle of the ruler, where it doesn't mark anything yet */
  const bandX = (g, v) => clamp(g.X(v), g.x1, g.x2);
  function bandOf(R, g){ const V = S.votes; if(V.pclus) return V.pclus; const ax = R.ax, m = (ax.a + ax.b) / 2, w = Math.max(ax.st * 1.5, (ax.b - ax.a) * .05), q = x => Math.round(x / ax.st * 2) / 2 * ax.st; return [q(m - w), q(m + w)]; }
  const SEE = [["out", "A cluster and an outlier"], ["two", "Two clusters with a gap between them"], ["plain", "One cluster, with nothing far away"]];
  function live1(){ if(!S.live || S.live.tab !== 1) S.live = freshSee(null); return S.live; }
  function freshSee(L0){ const w = S.set.k1, k = w === "mix" ? pick(["out", "out", "two", "plain"]) : w, q = makeSee(w === "mix" ? k : pick(["out", "two", "plain"])) || DEFQ[1](), R = derive(q); return { tab:1, q, R, wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  /* ---------------- tabs 2 and 3: before, then after ---------------- */
  /* how far the ruler tips: more for a longer reach, and never into the ground */
  function tiltOf(g, B, ch, joins){ const T = sum(ch.map(x => x - B.mean)) * (joins ? 1 : -1), arm = Math.max(g.X(B.mean) - g.x1, g.x2 - g.X(B.mean)), mx = Math.asin(Math.min(.12, g.th * .8 / arm)); return Math.sign(T) * clamp(Math.abs(T) / (B.n * Math.max(1e-6, B.range)) * 1.2, .035, mx); }
  function four(sp, g, X, was){ meanS(sp, g, X.mean, { was:was && was.mean }); medS(sp, g, X.med, { was:was && was.med }); rangeS(sp, g, X.lo, X.hi, { was:was && was.range }); }
  function sc23(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, B = R.B, live = id === "live", J = R.joins; titleS(sp, A, R.title, R.src);
    if(live) return R.tab === 2 ? live2S(sp, A) : live3S(sp, A);
    const g = beamGeo(A, R); G.bg = g; g.pv = [g.X(B.mean), g.y0 + g.ph];
    const n0 = R.v.length, pre = ["data", "before"].includes(id), hov = id === "pmove" || id === "pfar", back = id === "back", all = R.v.concat(R.add), lev0 = levels(R.v, g.X, g.r), levA = levels(all, g.X, g.r, n0), after = !pre && !hov && !back, rk = rankOf(R.v), far2 = id === "more" || id === "puse" && false, A1 = far2 ? R.A2 : R.A;
    const tilt = id === "join" ? tiltOf(g, B, R.ch || R.add, J) : 0, modes = ["before", "pfar", "pmove", "back"].includes(id) ? B.modes : ["rest", "both", "pmore", "more", "puse", "use"].includes(id) ? A1.modes : [];
    rulerS(sp, g, { tilt, modes });
    /* dots that leave: the ones above them drop down */
    let lev2 = levA; if(R.rem.length && after){ const keep = R.v.map((x, i) => i).filter(i => !R.rem.includes(i)), L = levels(keep.map(i => R.v[i]), g.X, g.r); lev2 = lev0.slice(); keep.forEach((i, q) => { lev2[i] = L[q]; }); }
    const mids = new Set(); if(id === "med"){ const o = all.map((x, i) => i).filter(i => !R.rem.includes(i)).sort((a, b) => all[a] - all[b] || a - b); midsOf(o.length).forEach(p => mids.add(o[p])); }
    const vals = far2 ? R.v.concat([R.far2]) : pre || back ? R.v : all, lift = hov ? Math.min(...R.add.map((x, i) => dotY(g, levA[n0 + i]) - (g.yT + g.r)).concat([H0(g)])) : 0;
    const at = dotsS(sp, g, vals, { lev:pre || back ? lev0 : hov ? levA : lev2, n0, tilt, f:(i, x) => { const nw = i >= n0, rm = R.rem.includes(i); return Object.assign({}, id === "data" ? { dl:.02 + .7 * rk[i] / n0, ds:.26 } : null, nw && hov ? { y:dotY(g, levA[i]) - Math.max(0, lift), z:12 } : null, nw && !hov ? { z:12 } : null, nw && id === "join" ? { dl:0, ds:.55 } : null, rm && hov ? { c:NEWC, z:12 } : null, rm && after ? { c:NEWC, o:0, y:g.yT + g.r, x:g.X(x) } : null, mids.has(i) ? { c:MEDC, z:12 } : null); } });
    if(hov && J){ if(R.tab === 3){ const e = at[n0]; sp.push(lnS("dr", [e.x, e.y + g.r + 2], [e.x, g.y0 - 3], NEWC, { sw:2, dash:"4 6", z:3 })); if(id === "pfar"){ G.far0 = e; sp.push(ringDot("fr", e, NEWC, 4)); } pillS(sp, "np", e.x + (R.high ? -1 : 1) * (g.r + u * .5), e.y, vs(R.far), { a:R.high ? "end" : "start", c:NEWC, fs:u * 1.05 }); } else sp.push(lnS("dr", [g.X(minOf(R.add)) - g.r, g.y0 - u * .4], [g.X(minOf(R.add)) - g.r, g.y0 - u * .4], NEWC, { o:0 })); }
    if(id === "before" || id === "back") four(sp, g, B);
    if(hov) four(sp, g, B);
    if(id === "join") meanS(sp, g, B.mean, { t:`mean ${eqOf(B.mean) === "≈" ? "≈ " : ""}${ns(B.mean)} before` });
    if(id === "mean") meanS(sp, g, A1.mean, { was:B.mean });
    if(id === "med"){ meanS(sp, g, A1.mean); medS(sp, g, A1.med, { was:B.med }); const o = all.map((x, i) => i).filter(i => !R.rem.includes(i)).sort((a, b) => all[a] - all[b] || a - b), last = Math.max(...midsOf(o.length)); if(g.r * 1.05 > (G.W < 500 ? 6.5 : 8.2)) o.slice(0, last + 1).forEach((i, p) => { const e = at[i], fs = g.r * (p > 8 ? 1.05 : 1.2); sp.push(uit("ct" + i, e.x, e.y + fs * .35, String(p + 1), { fs, c:"#fff", z:13, pri:9, dl:.05 + .6 * p / (last + 1), ds:.2 })); }); }
    if(id === "rest"){ meanS(sp, g, A1.mean); medS(sp, g, A1.med); rangeS(sp, g, A1.lo, A1.hi, { was:B.range }); }
    if(id === "both") four(sp, g, A1, B);
    if(id === "pmore") four(sp, g, A1);
    if(id === "more") four(sp, g, R.A2, R.A);
    if(id === "puse" || id === "use"){ meanS(sp, g, A1.mean); medS(sp, g, A1.med); }
    return sp;
  }
  const H0 = g => g.H;
  /* tab 2, your turn: the class adds values and takes them off */
  function live2(){ if(!S.live || S.live.tab !== 2){ S.live = { tab:2, base:S.R.v.slice(), v:S.R.v.slice(), done:0, id:null }; newPuzzle(S.live); } return S.live; }
  function newPuzzle(L){ const ax = S.R.ax, C = GOALS.filter(g => g.id !== L.id && solveGoal(L.base, g, ax)); L.v = L.base.slice(); L.id = (C.length ? pick(C) : GOALS[0]).id; L.won = false; }
  const extra = L => { const m = new Map(); L.base.forEach(x => m.set(x, (m.get(x) || 0) - 1)); L.v.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [].concat(...[...m].map(([x, k]) => Array(Math.abs(k)).fill(x))); };
  function live2S(sp, A){
    const L = live2(), R = S.R, X = statsOf(L.v), B = R.B, R1 = Object.assign({}, R, { rows:Math.max(R.rows, X.top, R.own ? 0 : 6), own:R.own }), g = beamGeo(A, R1), n0 = L.v.length; G.bg = g; rulerS(sp, g, { modes:X.modes });
    const m0 = new Map(), seen = new Map(); L.base.forEach(x => m0.set(x, (m0.get(x) || 0) + 1)); const lev = levels(L.v, g.X, g.r);
    L.v.forEach((x, i) => { const j = (seen.get(x) || 0) + 1; seen.set(x, j); sp.push({ t:"dot", k:`q${x}_${j}`, x:g.X(x), y:dotY(g, lev[i]), r:g.r, c:j > (m0.get(x) || 0) ? NEWC : HB, o:1, z:9 }); }); G.lev2 = { lev, v:L.v };
    four(sp, g, X, B); return sp;
  }
  /* tab 3, your turn: the far value goes where the class puts it */
  function live3(){ if(!S.live || S.live.tab !== 3){ S.live = { tab:3, x:S.R.far, goal:null, won:false, n:0 }; S.live.goal = goalFar(S.R, S.R.A.mean, null); } return S.live; }
  function goalFar(R, now, old){ const ax = R.ax, n = R.n + 1, lo = (R.B.sum + ax.a) / n, hi = (R.B.sum + ax.b) / n, C = []; for(let t = Math.ceil(lo * 2) / 2; t <= hi + 1e-9; t += .5){ const x = r10(t * n - R.B.sum); if(near(Math.round(x / ax.st) * ax.st, x) && x >= ax.a && x <= ax.b && Math.abs(t - now) >= .4 && t !== old) C.push(t); } return C.length ? pick(C) : null; }
  function live3S(sp, A){
    const L = live3(), R = S.R, v = R.v.concat([L.x]), X = statsOf(v), g = beamGeo(A, R), n0 = R.n, D = S.drag; G.bg = g; rulerS(sp, g, { modes:X.modes });
    const at = dotsS(sp, g, v, { n0, f:i => i >= n0 ? { z:13, r:g.r * (D ? 1.15 : 1.05) } : null }); sp.push(ringDot("fr", at[n0], NEWC, 4)); G.far = at[n0]; four(sp, g, X, R.B);
    if(L.goal != null){ const x = g.X(L.goal), y = g.y0 + g.ph + 1; if(!L.won) sp.push(pgS("gt", [[x, y], [x + G.u * 1.05, y + g.th], [x - G.u * 1.05, y + g.th]], { fill:"none", c:OKC, sw:2.4, dash:"5 4", z:5 })); }
    return sp;
  }

  /* ---------------- tab 4 ---------------- */
  function sc4(k){
    const id = ST[k].id, live = id === "live", L = live ? live4() : null, R = live ? L.R : S.R, sp = [], A = plotA(), u = G.u; titleS(sp, A, R.title, R.src);
    const g = beamGeo(A, R); G.bg = g; const show = live ? L.done : !["data", "pick"].includes(id), only = live && L.done || id === "say" && !R.own ? R.best : THREE, cat = R.kind === "cat", rk = rankOf(R.v);
    rulerS(sp, g, { modes:show && only.includes("mode") || cat && show ? R.modes : [] });
    const f = !cat && show && R.kind === "far" ? (R.c.side ? maxOf(R.v) : minOf(R.v)) : null;
    dotsS(sp, g, R.v, { f:(i, x) => Object.assign({}, cat ? { c:KC[x % 6], o:show && !R.modes.includes(x) ? .45 : 1 } : x === f ? { c:NEWC } : null, id === "data" ? { dl:.02 + .7 * rk[i] / R.n, ds:.26 } : null) });
    if(show && !cat){ if(only.includes("mean")) meanS(sp, g, R.mean); if(only.includes("med")) medS(sp, g, R.med); }
    if(show && cat) pillS(sp, "mc", g.X(R.modes[0]), dotY(g, R.top - 1) - g.r - u * 1.2, `mode: ${times(R.top)}`, { c:MODEC, fs:u * 1.02 });
    return sp;
  }
  function live4(){ if(!S.live || S.live.tab !== 4) S.live = freshUse(null); return S.live; }
  function freshUse(L0){ const w = S.set.k4, was = L0 ? L0.q.ctx : S.q.ctx; let q = null; for(let i = 0; i < 12; i++){ q = makeUse(w === "mix" ? pick(MIXW[4]) : w) || DEFQ[4](); if(q.ctx !== was) break; } return { tab:4, q, R:derive(q), wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  function sceneAt(k){
    if(!S.q || k <= 0) return [];
    const t = S.q.tab, sp = t === 1 ? sc1(k) : t === 4 ? sc4(k) : sc23(k); return declutter(HOOK.scene(sp, k));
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
  const MCL = { mode:"mo", range:"ra", med:"md", mean:"mn" };
  /* one measure, before and after */
  const ARR = { up:"▲", down:"▼", same:"=", chg:"↻" }, valN = (k, x) => k === "mode" ? modesT(x) : ns(x);
  const moveRow = (k, m, now) => `<div class="${MCL[k]}${now ? " now" : ""}"><span>${FN[k]}</span><b>${m.d === "same" ? valN(k, m.b) : `${valN(k, m.a)} → ${valN(k, m.b)}`}</b><i class="d-${m.d}">${ARR[m.d]}${m.d === "same" ? "" : m.by == null ? "" : ` ${ns(m.by)}`}</i></div>`;
  const moveTab = (M, on, now) => `<div class="mvt">${FOUR.map(k => on.includes(k) ? moveRow(k, M[k], now === k) : `<div class="${MCL[k]}"><span>${FN[k]}</span><b>${valN(k, M[k].a)}</b><i></i></div>`).join("")}</div>`;
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes, u = G.u;
    if(!q || !id || !k) return out;
    const side = (html, cls) => out.push({ key:"side", place:KIND_SIDE, html:cardWrap(html, .9, cls), on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`, note = t => `<div class="ovNote">${t}</div>`, ask = t => `<div class="askQ">${t}</div>`, big = (t, c) => `<div class="ansBox${c ? " " + c : ""}">${t}</div>`, why = t => `<div class="why2">${t}</div>`;
    const stack = (key, L, ord) => `<div class="stackPick">${(ord || orderOf(L.length, key.length + key.charCodeAt(key.length - 1))).map(i => chip("vote", i, htm(L[i]), V[key] != null && String(V[key]) === String(i) ? " on" : "", ` data-key="${key}"`)).join("")}</div>`;
    const verd = (c, t) => `<div class="verdict ${c}">${t}</div>`, eqn = L => `<div class="eqn">${L.map(x => `<div>${x}</div>`).join("")}</div>`, c = R.c;
    const four = s => `<div class="four">${FOUR.map(x => `<div class="${MCL[x]}"><span>${FN[x]}</span><b>${x === "mode" ? modesT(s.modes) : x === "med" ? vs(s.med) : x === "mean" ? ns(s.mean) : vs(s.range)}</b></div>`).join("")}</div>`;
    const calc = btns(chip("calc", "", "&#9654; Check on the calculator"));
    /* tab 1 */
    if(q.tab === 1){
      const g = R.grp;
      if(id === "data") side(ask(`${R.n} values`) + why("What do you notice about the whole graph?"));
      else if(id === "pclus"){ const [a, b] = G.bg && G.bg.ax === R.ax ? bandOf(R, G.bg) : bandOf(R), w = R.v.filter(x => x >= a - 1e-9 && x <= b + 1e-9); side(ask("Mark a cluster") + big(w.length ? `${w.length} ${w.length === 1 ? "value" : "values"}, ${w.length === 1 ? `at ${vs(w[0])}` : grpT({ lo:minOf(w), hi:maxOf(w) })}` : "No values yet", "pk") + note("Drag the two ends of the band.")); }
      else if(id === "clus") side(ask(g.length > 1 ? "Two clusters" : "A cluster") + g.map(x => big(grpT(x), "cl")).join("") + why("Values close together"));
      else if(id === "pgap") side(ask("Where is the biggest gap?") + (V.pgap ? big(`Between ${vs(V.pgap[0])} and ${vs(V.pgap[1])}`, "pk") : "") + note("Tap an empty part of the line."));
      else if(id === "gap") side(ask("A gap") + big(`${vs(R.gap.a)} to ${vs(R.gap.b)}`, "gp") + why("No values in between"));
      else if(id === "pany") side(ask("Does anything stand out?") + stack("pany", ANYO(R).map(o => o[0])));
      else if(id === "none") side(ask("Nothing stands out") + why("No big gap, and no outlier."));
      else if(id === "out") side(ask("An outlier") + big(uv(c, R.out), "pk") + why("Far from the rest") + note("Chosen by eye, with a reason."));
      else if(id === "pwhy") side(ask(R.out != null ? "Why might it be there?" : "Why might there be two groups?") + stack("pwhy", R.why.map(o => o[0])));
      else if(id === "why") side(ask("A reason that fits") + big(htm(R.why[0][0]), "gd") + note("An idea to check, not a fact yet."));
      else if(id === "pdo") side(ask("What did we find out?") + `<div class="quote">${htm(R.ev)}</div>` + `<div class="stackPick">${chip("vote", "fix", "A mistake: fix it or take it out", V.pdo === "fix" ? " on" : "", ' data-key="pdo"')}${chip("vote", "keep", "A real value: it stays", V.pdo === "keep" ? " on" : "", ' data-key="pdo"')}</div>`);
      else if(id === "do") side(ask(c.act === "keep" ? "Real, so it stays" : c.act === "fix" ? "A mistake, so we fix it" : "Not one of these, so it goes") + big(c.act === "fix" ? `${vs(R.out)} → ${vs(R.fixV)}` : c.act === "keep" ? `${vs(R.out)} stays` : `${vs(R.out)} is taken out`, c.act === "keep" ? "pk" : "gd") + note(c.act === "keep" ? "Never take a value out just because it is far from the rest." : c.act === "fix" ? "Always check before you change a value." : "Always say what you took out, and why."));
      else if(id === "ptap"){ const L = V.ptap || []; side(ask("Is any value far from the rest?") + (L.length ? big(andJ(sortN(L.map(i => R.v[i])).map(vs)), "pk") : big("None marked", "pk")) + note("Tap a dot to mark it.")); }
      else if(id === "sum"){ const [a, b] = bandOf(R, G.bg), w = R.v.filter(x => x >= a - 1e-9 && x <= b + 1e-9), L = (V.ptap || []).map(i => R.v[i]), far = x => { const o = R.s.filter(y => !near(y, x)); return Math.min(...o.map(y => Math.abs(y - x))); }; side(ask("What we marked") + (w.length > 1 ? note("Cluster") + big(`${w.length} of ${R.n} values, ${grpT({ lo:minOf(w), hi:maxOf(w) })}`, "cl") : "") + note(L.length > 1 ? "Outliers" : "Outlier") + big(L.length ? sortN(uniq(L)).map(x => `${vs(x)}: ${vs(r10(far(x)))} from the next value`).join("<br>") : "None", "pk")); }
      else if(id === "live"){ const L = live1(), W = L.R; side(ask("What can you see?") + `<div class="stackPick">${SEE.map(([v, t], i) => chip("see", v, t, L.done && v === L.q.kind ? " ok" : L.wrong.includes(v) ? " no" : "")).join("")}</div>` + (L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : "") + (L.done ? btns(chip("nextSee", "", "New data", " go")) : "") + (L.n ? note(`${L.ok} of ${L.n} right first time`) : "")); }
    }
    /* tabs 2 and 3 */
    if(q.tab === 2 || q.tab === 3){
      const M = R.M, B = R.B, A = R.A, far = q.tab === 3, t = far ? `One more: ${vs(R.far)}` : `${wordN(R.k)[0].toUpperCase() + wordN(R.k).slice(1)} ${R.joins ? "more" : "fewer"}: ${R.ch.map(vs).join(", ")}`;
      if(id === "data") side(ask(`${R.n} values`) + why("What do you think is a typical value here?"));
      else if(id === "before") side(ask("Before") + four(B));
      else if(id === "pfar") side(ask("Choose a made-up value") + big(vs(R.far), "pk") + note(Math.min(...R.v.map(x => Math.abs(x - R.far))) < R.range * .5 ? "Drag it further from the rest." : "Far from the rest, and made up."));
      else if(id === "pmove"){ const P = V.pmove || {}; side(ask(t) + `<div class="sortG mv3">${FOUR.map(x => `<span>${FN[x]}</span>` + (x === "mode" && !M.mode.one ? chip("move", "mode:same", "same", P.mode === "same" ? " on" : "") + chip("move", "mode:chg", "changes", P.mode === "chg" ? " on wide" : " wide") : [["down", "down"], ["same", "same"], ["up", "up"]].map(([v, w]) => chip("move", `${x}:${v}`, w, P[x] === v ? " on" : "")).join(""))).join("")}</div>`); }
      else if(id === "join") side(ask(t) + why(`${R.joins ? "More" : "Less"} on the ${R.high ? "right" : "left"}, so the ruler tips.`));
      else if(id === "mean") side(ask("The mean") + note("Before") + eqn([divT(B)]) + note("After") + eqn([divT(A)]) + big(`${ns(B.mean)} → ${ns(A.mean)}`, "mn"));
      else if(id === "med") side(ask("The median") + big(M.med.d === "same" ? `Still ${vs(A.med)}` : `${vs(B.med)} → ${vs(A.med)}`, "md") + why(`${cap1(placeT(A.n))}`));
      else if(id === "rest") side(ask("The mode and the range") + big(`Mode ${M.mode.d === "same" ? `still ${modesT(M.mode.b)}` : `${modesT(M.mode.a)} → ${modesT(M.mode.b)}`}`, "mo") + big(`Range ${M.range.d === "same" ? `still ${vs(M.range.b)}` : `${vs(M.range.a)} → ${vs(M.range.b)}`}`, "ra"));
      else if(id === "both") side(ask("Before and after") + moveTab(M, FOUR) + calc);
      else if(id === "pmore") side(ask(`What if it was ${vs(R.far2)}, not ${vs(R.far)}?`) + note("Which measures would move again?") + stack("pmore", MOREO(R).map(o => o[0])));
      else if(id === "more") side(ask(`Now it is ${vs(R.far2)}`) + moveTab(R.M2, FOUR));
      else if(id === "puse") side(ask("Which one says what is typical?") + `<div class="stackPick">${THREE.map(x => chip("vote", x, x === "mode" ? `The mode, ${modesT(A.modes)}` : x === "med" ? `The median, ${vs(A.med)}` : `The mean, ${ns(A.mean)}`, V.puse === x ? " on" : "", ' data-key="puse"')).join("")}</div>`);
      else if(id === "use") side(ask("A typical value") + big(`Median: ${uv(c, A.med)}`, "md") + why(`The mean, ${ns(A.mean)}, was pulled ${M.mean.d} by one value.`));
      else if(id === "back") side(ask("Our own data again") + four(B));
      else if(id === "live" && far){ const L = live3(), X = statsOf(R.v.concat([L.x])), m = moves(B, X), hit = L.goal != null && near(X.mean, L.goal), hi = X.mean > B.hi + 1e-9, lo = X.mean < B.lo - 1e-9; side(ask(L.goal != null ? `Move the mean to ${ns(L.goal)}` : "Drag the pink dot") + moveTab(m, FOUR) + (hit ? verd("eq", `Yes: the mean is ${ns(L.goal)} when the value is ${vs(L.x)}.`) : hi || lo ? verd("mid", `The mean is now ${hi ? "higher" : "lower"} than all the other values.`) : note("Drag the pink dot.")) + (L.goal != null ? btns(chip("goalFar", "", "New target", hit ? " go" : "")) : "")); }
      else if(id === "live"){ const L = live2(), X = statsOf(L.v), m = moves(B, X), G0 = GOALS.find(g => g.id === L.id), ch = extra(L), won = ch.length > 0 && G0.ok(m, ch); side(ask(G0.t) + moveTab(m, FOUR) + (won ? verd("eq", "That does it. Can you find another way?") : note(ch.length ? "Not yet. Try another value." : "Tap above a number to add a value.")) + btns(chip("puz", "", "New puzzle", won ? " go" : ""), ch.length ? chip("clr2", "", "Start again") : "")); }
    }
    /* tab 4 */
    if(q.tab === 4){
      const pick3 = (key, sel) => `<div class="stackPick three">${THREE.map(x => chip("vote", x, FN[x], V[key] === x ? " on" : "", ` data-key="${key}"`)).join("")}</div>`, need = `<div class="quote">${htm(R.need)}</div>`, nm = R.cats ? "" : "", three = R.kind === "cat" ? `<div class="cans c1"><div class="y"><b>✓</b>Mode: ${htm(R.cats[R.modes[0]])}</div><div class="n"><b>✗</b>Mean</div><div class="n"><b>✗</b>Median</div></div>` : `<div class="four three">${THREE.map(x => `<div class="${MCL[x]}"><span>${FN[x]}</span><b>${x === "mode" ? modesT(R.modes) : x === "med" ? vs(R.med) : ns(R.mean)}</b></div>`).join("")}</div>`;
      if(id === "data") side(ask(`${R.n} ${R.own ? "values" : R.kind === "cat" ? "answers" : R.c.ws}`) + why("What do you notice?"));
      else if(id === "pick") side(need + ask("Which measure?") + pick3("pick"));
      else if(id === "look") side(ask(R.kind === "cat" ? "What can we find?" : "The three measures") + three + (R.kind === "far" ? note(`${cap1(wordN(R.c.side ? above(R, R.mean) : below(R, R.mean)))} of the ${R.n} ${R.c.ws} ${(R.c.side ? above(R, R.mean) : below(R, R.mean)) === 1 ? "is" : "are"} ${R.c.side ? "above" : "below"} the mean.`) : ""));
      else if(id === "pwhy") side(need + stack("pwhy", R.args.map(o => o[0])));
      else if(id === "say") side(R.own ? ask("Which would you use?") + three + note("Choose one and say why.") : need + big(R.kind === "bal" ? "The mean or the median" : R.best[0] === "med" ? `The median: ${uv(c, R.med)}` : R.best[0] === "mean" ? `The mean: ${uv(c, R.mean)}` : `The mode: ${htm(R.cats ? R.cats[R.modes[0]] : uv(c, R.modes[0]))}`, R.kind === "bal" ? "gd" : MCL[R.best[0]]) + (R.kind === "total" ? eqn([`${ns(R.mean)} × ${c.mul} = ${vs(r10(R.mean * c.mul))}`]) : "") + (R.kind === "far" ? why("One value is far from the rest.") : R.kind === "bal" ? why("Balanced, with nothing far away.") : ""));
      else if(id === "live"){ const L = live4(), W = L.R, order = THREE; side(`<div class="quote">${htm(W.need)}</div>` + `<div class="stackPick three">${order.map((x, i) => chip("use4", x, FN[x], L.done && W.best.includes(x) && (L.pick === x || W.best.length === 1) ? " ok" : L.wrong.includes(x) ? " no" : "")).join("")}</div>` + (L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : "") + (L.done ? btns(chip("next4", "", "New question", " go")) : "") + (L.n ? note(`${L.ok} of ${L.n} right first time`) : "")); }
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
      get ANSM(){ return ANSM; },
      get ANYO(){ return ANYO; },
      get ARR(){ return ARR; },
      get CAT(){ return CAT; },
      get CATI(){ return CATI; },
      get CC(){ return CC; },
      get CLC(){ return CLC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DOT(){ return DOT; },
      get DOTI(){ return DOTI; },
      get FAR(){ return FAR; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FOUR(){ return FOUR; },
      get G(){ return G; },
      get GAPC(){ return GAPC; },
      get GOALS(){ return GOALS; },
      get GRP(){ return GRP; },
      get H0(){ return H0; },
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
      get MAKER(){ return MAKER; },
      get MC(){ return MC; },
      get MCL(){ return MCL; },
      get MEANC(){ return MEANC; },
      get MEDC(){ return MEDC; },
      get MINUS(){ return MINUS; },
      get MIXW(){ return MIXW; },
      get MN(){ return MN; },
      get MODEC(){ return MODEC; },
      get MOREO(){ return MOREO; },
      get MOSTT(){ return MOSTT; },
      get MW(){ return MW; },
      get NAMEK(){ return NAMEK; },
      get NEWC(){ return NEWC; },
      get NOC(){ return NOC; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OKC(){ return OKC; },
      get OUT(){ return OUT; },
      get OVS(){ return OVS; },
      get PK(){ return PK; },
      get PLAIN(){ return PLAIN; },
      get PRESS(){ return PRESS; },
      get RNGC(){ return RNGC; },
      get S(){ return S; },
      get SAYD(){ return SAYD; },
      get SEE(){ return SEE; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get STEM(){ return STEM; },
      get STEMI(){ return STEMI; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get TABS(){ return TABS; },
      get THREE(){ return THREE; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get USE(){ return USE; },
      get WL(){ return WL; },
      get XB(){ return XB; },
      get above(){ return above; },
      get abt(){ return abt; },
      get add2(){ return add2; },
      get andJ(){ return andJ; },
      get argsOf(){ return argsOf; },
      get atS(){ return atS; },
      get badgeS(){ return badgeS; },
      get bandOf(){ return bandOf; },
      get bandX(){ return bandX; },
      get bbox(){ return bbox; },
      get beamGeo(){ return beamGeo; },
      get beforeStep(){ return beforeStep; },
      get below(){ return below; },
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
      get clump(){ return clump; },
      get clusS(){ return clusS; },
      get cnt(){ return cnt; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get cum(){ return cum; },
      get dataW(){ return dataW; },
      get dbl(){ return dbl; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dirOf(){ return dirOf; },
      get dist(){ return dist; },
      get divT(){ return divT; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get dotY(){ return dotY; },
      get dotsS(){ return dotsS; },
      get ease(){ return ease; },
      get eqOf(){ return eqOf; },
      get esc(){ return esc; },
      get evenSteps(){ return evenSteps; },
      get exact2(){ return exact2; },
      get extra(){ return extra; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get four(){ return four; },
      get frame(){ return frame; },
      get freshSee(){ return freshSee; },
      get freshUse(){ return freshUse; },
      get fromTo(){ return fromTo; },
      get gapS(){ return gapS; },
      get gapsIn(){ return gapsIn; },
      get gcd(){ return gcd; },
      get goT(){ return goT; },
      get goalFar(){ return goalFar; },
      get growS(){ return growS; },
      get grpT(){ return grpT; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get htm(){ return htm; },
      get htmT(){ return htmT; },
      get humps(){ return humps; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isT(){ return isT; },
      get keysOf(){ return keysOf; },
      get labStep(){ return labStep; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lc1(){ return lc1; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get levels(){ return levels; },
      get listN(){ return listN; },
      get listT(){ return listT; },
      get live1(){ return live1; },
      get live2(){ return live2; },
      get live2S(){ return live2S; },
      get live3(){ return live3; },
      get live3S(){ return live3S; },
      get live4(){ return live4; },
      get lnS(){ return lnS; },
      get makeCounts(){ return makeCounts; },
      get makeFar(){ return makeFar; },
      get makeGroup(){ return makeGroup; },
      get makeQ(){ return makeQ; },
      get makeSee(){ return makeSee; },
      get makeUse(){ return makeUse; },
      get maxOf(){ return maxOf; },
      get meanOf(){ return meanOf; },
      get meanS(){ return meanS; },
      get measW(){ return measW; },
      get medOf(){ return medOf; },
      get medS(){ return medS; },
      get mid(){ return mid; },
      get midT(){ return midT; },
      get midsOf(){ return midsOf; },
      get minOf(){ return minOf; },
      get modesOf(){ return modesOf; },
      get modesT(){ return modesT; },
      get moveRow(){ return moveRow; },
      get moveTab(){ return moveTab; },
      get moves(){ return moves; },
      get mtx(){ return mtx; },
      get mul2(){ return mul2; },
      get mwOf(){ return mwOf; },
      get near(){ return near; },
      get newPuzzle(){ return newPuzzle; },
      get newSeed(){ return newSeed; },
      get niceScale(){ return niceScale; },
      get norm(){ return norm; },
      get ns(){ return ns; },
      get okPair(){ return okPair; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ord(){ return ord; },
      get orderOf(){ return orderOf; },
      get ovFor(){ return ovFor; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillFs(){ return pillFs; },
      get pillS(){ return pillS; },
      get placeT(){ return placeT; },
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
      get rangeS(){ return rangeS; },
      get rankOf(){ return rankOf; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get restT(){ return restT; },
      get ringDot(){ return ringDot; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rng(){ return rng; },
      get rulerOf(){ return rulerOf; },
      get rulerS(){ return rulerS; },
      get save(){ return save; },
      get sayT(){ return sayT; },
      get sc1(){ return sc1; },
      get sc23(){ return sc23; },
      get sc4(){ return sc4; },
      get sceneAt(){ return sceneAt; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get solveGoal(){ return solveGoal; },
      get sortN(){ return sortN; },
      get statsOf(){ return statsOf; },
      get stepsFar(){ return stepsFar; },
      get stepsGroup(){ return stepsGroup; },
      get stepsSee(){ return stepsSee; },
      get stepsSeeOwn(){ return stepsSeeOwn; },
      get stepsUse(){ return stepsUse; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get sumT(){ return sumT; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tallyOf(){ return tallyOf; },
      get ticks(){ return ticks; },
      get tiltOf(){ return tiltOf; },
      get times(){ return times; },
      get tipOf(){ return tipOf; },
      get titleS(){ return titleS; },
      get tries(){ return tries; },
      get tsp(){ return tsp; },
      get turn(){ return turn; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txWmax(){ return txWmax; },
      get uit(){ return uit; },
      get uniq(){ return uniq; },
      get uv(){ return uv; },
      get valN(){ return valN; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wordN(){ return wordN; },
      get wrapT(){ return wrapT; }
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
   WHAT MOVES?   the tool: ENG.wm
   Outliers, clusters and gaps, and what they do to the mean, median, mode
   and range. Before checking, the model is this question's own data
   before anything changes, or a worked example with other data.
   ===================================================================== */
const wmMk = (f, kind, ok) => trying(() => ENG.wm[f](kind), ok, 200) || ENG.wm[f](kind);
const wmEx = (f, kind, only, no, ok) => model("wm", wmMk(f, kind, x => x.ctx !== no && (!ok || ok(x))), only, { view:"Worked example", ex:true });
const wmOwn = (q, only, o) => model("wm", q, only, Object.assign({ view:"This question" }, o || {}));
/* the title is in the question, so the picture is only the ruler and its dots */
const wmPic = (q, at, o) => ePic("wm", q, null, at || "data", Object.assign({ stepId:at || "data", W:PH() ? 380 : 440, H:240, u:PH() ? 12.5 : 14, pad:5, scn:{ skip:["gT", "gS"] } }, o || {}));
const SM = { see:["data", "clus", "gap", "out"], why:["data", "clus", "gap", "out", "why"], fin:["data", "clus", "gap", "out", "why", "do"], grp:["data", "before", "join", "mean", "med", "rest", "both"], far:["data", "before", "join", "mean", "med", "rest", "both"], use:["data", "look", "say"] };
const UDS = [["up", "▲ Up"], ["same", "Same"], ["down", "▼ Down"]];
const wmVals = L => sortA(L).map(V).join(", ");

/* ---------- what stands out: tap it ---------- */
function mSee(lv, w){
  const n = lvN(lv); w = w || pick(n === 0 ? ["out", "gap"] : ["out", "gap", "gap2"]);
  const q = w === "gap2" ? wmMk("makeSee", "two") : wmMk("makeSee", "out"), R = ENG.wm.derive(q), D = [...new Set(R.s)];
  if(w === "out"){
    const labs = D.map(V), right = [D.indexOf(R.out)], over = E1 => { const g = E1.G.bg, H = Math.max(...[...stackOf(R.v).values()]) * 2.1 * g.r + 14; return tapSVG(D.map((x, i) => ({ id:i, x:g.X(x) - Math.max(g.slot / 2, 9), y:g.y0 - H, w:Math.max(g.slot, 18), h:H + g.ph })), [], null, labs); };
    return item("wm-see", `${R.title}. Tap the value that looks like an <b>outlier</b>.`, Object.assign(tapS(right, () => `${ENG.wm.uv(R.c, R.out)} is ${V(R.away)} away from the next value. All the others are close together, from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}.`), { bad:a => `${labs[a[0]]} has other values close to it. An outlier is far from all the rest.` }), { pic:wmPic(q, "data", { over }), tapN:D.length, labs, m0:wmEx("makeSee", "out", SM.see, q.ctx), m1:wmOwn(q, SM.fin), key:"ms" + q.ctx });
  }
  /* the whole line, a part at a time: each run of values, and each space with no values in it */
  const P = []; let run = [D[0], D[0]]; D.slice(1).forEach((x, k) => { if(x - D[k] > R.st + 1e-9){ P.push({ a:run[0], b:run[1], in:true }, { a:D[k], b:x }); run = [x, x]; } else run[1] = x; }); P.push({ a:run[0], b:run[1], in:true });
  const labs = P.map(p => p.a === p.b ? V(p.a) : `${V(p.a)} to ${V(p.b)}`), right = [P.findIndex(p => !p.in && p.a === R.gap.a && p.b === R.gap.b)];
  const over = E1 => { const g = E1.G.bg, H = Math.max(...[...stackOf(R.v).values()]) * 2.1 * g.r + 14; return tapSVG(P.map((p, i) => { const x0 = g.X(p.a) + (p.in ? -1 : 1) * g.r, x1 = g.X(p.b) + (p.in ? 1 : -1) * g.r; return { id:i, x:x0, y:g.y0 - H, w:x1 - x0, h:H }; }), [], null, labs); };
  return item("wm-see", `${R.title}. Tap the biggest <b>gap</b>.`, Object.assign(tapS(right, () => `There are no values between ${V(R.gap.a)} and ${V(R.gap.b)}. ${R.grp.length > 1 ? "That leaves two clusters, with a gap between them." : `The values from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)} are close together: that is a cluster.`}`), { bad:a => P[a[0]].in ? "There are values there. A gap is a part of the line with no values in it." : `There is a space from ${labs[a[0]]}, but there is a bigger one.` }), { pic:wmPic(q, "data", { over }), tapN:P.length, labs, m0:wmEx("makeSee", R.grp.length > 1 ? "two" : "out", ["data", "clus", "gap"], q.ctx), m1:wmOwn(q, ["data", "clus", "gap"]), key:"mg" + q.ctx });
}
/* cluster, gap, outlier: which is which */
function mName(lv){
  const q = wmMk("makeSee", "out"), R = ENG.wm.derive(q), g = R.grp[0], rows = shuffle([{ h:`${V(g.lo)} to ${V(g.hi)}, where there are ${g.n} values`, a:"c" }, { h:`${V(R.gap.a)} to ${V(R.gap.b)}, where there are no values`, a:"g" }, { h:`${V(R.out)}, on its own`, a:"o" }]);
  return item("wm-name", `${R.title}. What do we call each part of these data?`, cfS(rows, [["c", "Cluster"], ["g", "Gap"], ["o", "Outlier"]], () => "A cluster is a group of values close together. A gap is a part with no values in it. An outlier is a value far from all the others.", { nudge:"Each word is used once." }), { pic:wmPic(q), m0:wmEx("makeSee", "out", SM.see, q.ctx), m1:wmOwn(q, SM.see), key:"mn" + q.ctx, wide:true });
}
/* is there an outlier? with the reason */
function mIs(lv){
  const kind = pick(["out", "two", "two", "plain"]), q = wmMk("makeSee", kind), R = ENG.wm.derive(q), is = kind === "out";
  const Rs = shuffle([["One value is far from all the others", "out"], ["There are two groups, and every value has others close to it", "two"], ["All the values are close together, with no big gap", "plain"]]);
  const A = [opt("Yes", is, "Look at the values around it. Is any one value on its own, far from all the rest?"), opt("No", !is, `Look at ${R.out == null ? "" : V(R.out)}. It is a long way from every other value.`)];
  return item("wm-is", `${R.title}. Is there an outlier?`, twoS(A, () => ({ ask:"How do you know?", opts:Rs.map(([h, k]) => opt(h, k === kind, { out:"No value is on its own like that here.", two:"Look at the whole line. Are there two groups?", plain:"Look for a big part of the line with no values in it." }[k])) }), () => kind === "out" ? `${ENG.wm.uv(R.c, R.out)} is on its own, ${V(R.away)} away from the next value.` : kind === "two" ? `One group goes from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, and the other from ${V(R.grp[1].lo)} to ${V(R.grp[1].hi)}. No value is on its own, so there is no outlier.` : `The values go from ${V(R.lo)} to ${V(R.hi)}, and each one has others close to it.`, { row:true }), { pic:wmPic(q), m0:wmEx("makeSee", kind === "out" ? "two" : "out", ["data", "clus", "gap", "out"], q.ctx), m1:wmOwn(q, ["data", "clus", "none", "gap", "out", "why"]), key:"mi" + q.ctx, wide:true });
}
/* a reason that fits */
function mWhy(lv){
  const n = lvN(lv), q = wmMk("makeSee", n === 0 ? "out" : pick(["out", "two"])), R = ENG.wm.derive(q);
  return item("wm-why", `${R.title}. ${R.out != null ? `Most of the values are from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, but one is ${ENG.wm.uv(R.c, R.out)}. Which reason could explain that?` : "The values are in two groups, with a big gap between them. Which reason could explain that?"}`, mcS(R.why.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)), () => `It is only an idea until we check. ${R.out != null ? R.ev : ""}`),
    { pic:wmPic(q), m0:wmEx("makeSee", q.kind, SM.see, q.ctx), m1:wmOwn(q, SM.why), key:"my" + q.ctx });
}
/* keep it, fix it or take it out: and why */
const DOA = { keep:["Keep it", "It is a real value, even though it is far from the rest"], fix:["Fix it", "It is a mistake, and we know the right value"], drop:["Take it out, and say so", "It doesn’t belong to the group we are asking about"] };
function mDo(lv){
  const n = lvN(lv), q = wmMk("makeSee", "out"), R = ENG.wm.derive(q), c = R.c, a = c.act, K = ["keep", "fix", "drop"], Rs = shuffle(K.map(k => [DOA[k][1], k]).concat(n >= 1 ? [["It changes the mean too much", "x"]] : []));
  const BADA = { keep:() => a === "fix" ? "We checked, and it isn’t the real value." : `We checked: ${c.doT}`, fix:() => a === "keep" ? "There is nothing to fix. We checked, and the value is right." : "There is no right value to put in its place.", drop:() => a === "keep" ? "It is real, and it belongs in these data. Being far from the rest is not a reason to take a value out." : "We know what it should be, so we can fix it and keep the value." };
  return item("wm-do", `${R.title}. One value, ${V(R.out)}, is far from the rest. ${R.ev} What should we do with it?`, twoS(K.map(k => opt(DOA[k][0], k === a, k === a ? "" : BADA[k]())), i => ({ ask:"Why?", opts:Rs.map(([h, k]) => opt(h, k === K[i], k === "x" ? "That is not a reason. If a value is real, we keep it, whatever it does to the mean." : "That reason goes with a different choice.")) }), () => `${a === "keep" ? "Some values really are far from the rest. We keep it, and we tell people it is there." : a === "fix" ? `The right value is ${V(R.fixV)}, so we put that in.` : `${c.doT} We say that we took it out, and why.`}`, { row:true }), { pic:wmPic(q), m0:wmEx("makeSee", "out", SM.fin, q.ctx, x => ENG.wm.derive(x).c.act !== a), m1:wmOwn(q, SM.fin), key:"mo" + q.ctx, wide:true });
}

/* ---------- up, down or the same ---------- */
function mMove(lv, w){
  const n = lvN(lv); w = w || (n <= 1 ? "far" : pick(["grp", "grp", "far"]));
  const kind = w === "far" ? pick(["high", "high", "low"]) : pick(n >= 3 ? ["remHi", "remLo", "addLo", "remLo"] : ["addHi", "addLo", "remHi"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => { const M = ENG.wm.derive(x).M; return M.mode.d !== "chg"; }), R = ENG.wm.derive(q), M = R.M, ks = n === 0 ? ["mean", "mode", "range"] : ["mean", "med", "mode", "range"];
  const WHY = { mean:`The mean goes ${M.mean.d}, from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}.`, med:M.med.d === "same" ? `The median is still ${V(M.med.b)}: the values in the middle are equal.` : `The median goes ${M.med.d}, from ${V(M.med.a)} to ${V(M.med.b)}.`, mode:M.mode.d === "same" ? `${V(M.mode.b[0])} still turns up the most, so the mode is the same.` : `Now ${V(M.mode.b[0])} turns up the most, so the mode goes ${M.mode.d}.`, range:M.range.d === "same" ? "The two ends haven’t moved, so the range is the same." : `The range goes ${M.range.d}, from ${V(M.range.a)} to ${V(M.range.b)}.` };
  const ex = w === "far" ? "" : ` ${cap(R.joins ? "They are" : "They were")} ${andN(R.ch)}.`;
  return item("wm-move", `${R.title}. ${R.story}${ex} What happens to each measure?`, cfS(ks.map(k => ({ h:cap(MNAME[k]), a:M[k].d })), UDS, () => ks.map(k => WHY[k]).join(" "), { nudge:w === "far" ? "The mean uses every value, the median uses the middle, the mode uses the tallest stack, and the range uses the two ends." : "Find the new middle by counting in from the end.", arrows:true }),
    { pic:wmPic(q), m0:n <= 1 ? wmEx("makeFar", kind, SM.far, q.ctx) : wmEx("makeGroup", /^rem/.test(kind) ? "addHi" : pick(["remHi", "addHi"]), SM.grp, q.ctx), m1:wmOwn(q, w === "far" ? SM.far : SM.grp), key:"mm" + kind + q.ctx });
}
/* which will move further, and why */
function mPull(lv){
  const q = wmMk("makeFar", pick(["high", "low"]), x => { const M = ENG.wm.derive(x).M; return M.mean.by > M.med.by + .3; }), R = ENG.wm.derive(q), M = R.M, Rs = shuffle([["It uses the size of every value, so one far value pulls it", "mean"], ["It only depends on which value is in the middle", "med"], ["It uses only the highest and lowest values", "x"]]);
  return item("wm-pull", `${R.title}. ${R.story} Which will move further, the mean or the median?`, twoS([opt("The mean", true), opt("The median", false, `The new value adds one more to the line, so the middle moves only half a place along.`)], i => ({ ask:"Why?", opts:Rs.map(([h, k]) => opt(h, k === (i ? "med" : "mean"), k === "x" ? ISA_R : "That is true of the other one.")) }), () => `The mean goes from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}. The median ${M.med.d === "same" ? `is still ${V(M.med.b)}` : `goes from ${V(M.med.a)} to ${V(M.med.b)}`}. One value far from the rest pulls the mean, but usually moves the median only a little.`, { row:true }),
    { pic:wmPic(q), m0:wmEx("makeFar", q.kind, SM.far, q.ctx), m1:wmOwn(q, SM.far), key:"mp" + q.ctx, wide:true });
}
const ISA_R = "That is how the range works.";
/* what if it were even further away? */
function mMore(lv){
  const q = wmMk("makeFar", pick(["high", "low"])), R = ENG.wm.derive(q), M = R.M2, L = [["Only the mean and the range", true], ["All four of them", false, "The median depends on the order, and the mode depends on which value turns up the most. Neither of those has changed."], ["Only the median", false, "The new value is still at the end of the line, so the middle is in the same place."], ["None of them", false, `The total is ${R.high ? "bigger" : "smaller"}, so the mean has to move.`]];
  return item("wm-more", `${R.title}. ${R.story} What if that value were ${V(R.far2)}, not ${V(R.far)}? Which measures would be different?`, mcS(L.map(x => opt(...x)), () => `The mean goes from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}, and the range from ${V(M.range.a)} to ${V(M.range.b)}. The order hasn’t changed, so the median is still ${V(M.med.b)}.`), { pic:wmPic(q, "both"), m0:wmEx("makeFar", q.kind, SM.far.concat("more"), q.ctx), m1:wmOwn(q, ["both", "more"]), key:"mr" + q.ctx, wide:true, sideBy:true });
}

/* ---------- the new measures ---------- */
function mNew(lv){
  const n = lvN(lv), w = n <= 1 ? "far" : n === 2 ? pick(["far", "grp"]) : "grp", kind = w === "far" ? pick(["high", "low"]) : pick(n >= 3 ? ["remHi", "remLo"] : ["addHi", "addLo"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => n > 1 || x.v.length === 9), R = ENG.wm.derive(q), M = R.M, A = R.A, B = R.B, un = unitP(R.c), ks = n === 0 ? ["range", "med"] : n === 1 ? ["mean", "range"] : ["mean", "med", "range"];
  const SL = { mean:[[B.mean, "That is the mean before the change."], [rd1(A.sum / B.n), `There are ${A.n} values now, not ${B.n}.`], [A.med, ISA.med], [R.far == null ? null : r10((B.mean + R.far) / 2), "Add every value again, or start from the old total. Don’t go halfway between the old mean and the new value."]], med:[[B.med, `That is the median before the change. Now there are ${A.n} values.`], [A.mean, ISA.mean]], range:[[B.range, "That is the range before the change. Look at the two ends again."], [A.hi, "That is the highest value. Take away the lowest."]] };
  return item("wm-new", `${R.title}: ${wmVals(R.v)}.<br>${R.story}${w === "far" ? "" : ` ${R.joins ? "They are" : "They were"} ${andN(R.ch)}.`}${ks.includes("mean") ? ` Before, the ${B.n} values added to ${V(B.sum)}.` : ""} What ${ks.length === 1 ? "is the new measure" : "are the new measures"}?`, numS(ks.map(k => ({ lab:`New ${MNAME[k]}`, unit:un, ans:A[k], slips:slipsOf(SL[k]) })), () => ks.map(k => k === "mean" ? `Mean: ${V(B.sum)} ${R.joins ? "+" : MINUS} ${R.ch ? (R.ch.length > 1 ? `(${R.ch.map(V).join(" + ")})` : V(R.ch[0])) : V(R.far)} = ${V(A.sum)}, and ${V(A.sum)} ÷ ${A.n} = ${V(A.mean)}.` : k === "med" ? `Median: there are ${A.n} values now, so the middle is ${A.n % 2 ? `the ${ordK((A.n + 1) / 2)}` : `halfway between the ${ordK(A.n / 2)} and the ${ordK(A.n / 2 + 1)}`}: ${V(A.med)}.` : `Range: ${V(A.hi)} ${MINUS} ${V(A.lo)} = ${V(A.range)}.`).join(" ")),
    { m0:wmEx(w === "far" ? "makeFar" : "makeGroup", kind, ["before", "join", "mean", "med", "rest"], q.ctx), m1:wmOwn(q, w === "far" ? SM.far : SM.grp), key:"mw" + q.ctx, calc:n > 1 });
}
const unitP = c => c.pre ? "" : c.u || "";

/* ---------- which measure would you use, and why ---------- */
function mUse(lv){
  const n = lvN(lv), kind = pick([["cat", "most", "far"], ["far", "most", "cat", "far"], ["far", "total", "most", "bal"], ["total", "far", "bal", "most"]][n]), q = wmMk("makeUse", kind), R = ENG.wm.derive(q), c = R.c, K = ["mean", "med", "mode"], G = R.args.map(([h, ok, k]) => ({ k, r:cap(h.slice(h.indexOf("because ") + 8)), ok:ok === 1, w:ok === 1 ? "" : ok })), Rs = shuffle(G.map(g => g));
  const nums = R.cats ? "" : `<span class="mbar">mean <b>${ENG.wm.uv(c, R.mean)}</b></span><span class="mbar md">median <b>${ENG.wm.uv(c, R.med)}</b></span><span class="mbar mo">mode <b>${ENG.wm.uv(c, R.modes[0])}</b></span>`;
  return item("wm-use", `${R.title}. ${R.need} Which measure would you use?${n <= 1 && nums ? `<span class="mbars">${nums}</span>` : ""}`, twoS(K.map(k => { const g = G.find(x => x.k === k); return opt(`The ${MNAME[k]}`, g.ok, g.w); }), i => ({ ask:"Why?", opts:Rs.map(g => opt(g.r, g.k === K[i], "That is a reason for a different measure.")) }), () => ENG.wm.sayT(R), { row:true }), { pic:wmPic(q), m0:wmEx("makeUse", kind === "bal" ? "far" : kind, SM.use, q.ctx), m1:wmOwn(q, SM.use), key:"mu" + q.ctx, wide:true });
}

/* ---------- add a value, and move only what you are asked to ---------- */
const GOL = {
  mUp:["The mean goes up", M => M.mean.d === "up", (M, s) => `Yours ${M.mean.d === "same" ? "leaves the mean where it was" : "moves the mean down"}. Only values above ${nsV(M.mean.a)} pull it up.`],
  mDn:["The mean goes down", M => M.mean.d === "down", (M, s) => `Yours ${M.mean.d === "same" ? "leaves the mean where it was" : "moves the mean up"}. Only values below ${nsV(M.mean.a)} pull it down.`],
  mEq:["The mean stays the same", M => M.mean.d === "same", M => `The mean was ${nsV(M.mean.a)} and now it is ${nsV(M.mean.b)}. What you add has to balance at ${nsV(M.mean.a)}.`],
  rUp:["The range gets bigger", M => M.range.d === "up", M => `The range is still ${V(M.range.b)}. It changes only when an end moves.`],
  rEq:["The range stays the same", M => M.range.d === "same", M => `The range was ${V(M.range.a)} and now it is ${V(M.range.b)}. Stay between the two ends.`],
  dEq:["The median stays the same", M => M.med.d === "same", M => `The median was ${V(M.med.a)} and now it is ${V(M.med.b)}. Count in from the end again, with yours in the line.`],
  dUp:["The median goes up", M => M.med.d === "up", M => `The median was ${V(M.med.a)} and now it is ${V(M.med.b)}. It goes up when more values join above it.`]
};
const ft = (w, m) => m.d === "same" ? `the ${w} stays at ${nsV(m.b)}` : `the ${w} goes from ${nsV(m.a)} to ${nsV(m.b)}`;
function mAdd(lv){
  const n = lvN(lv), sets = [[["mUp"], ["rUp"], ["mDn"]], [["mUp", "rEq"], ["mDn", "rEq"], ["rUp", "mUp"]], [["mUp", "dEq"], ["dUp", "rEq"], ["mEq"]], [["mUp", "dEq", "rEq"], ["mEq", "rUp"], ["mDn", "dEq"], ["dUp", "rEq", "mUp"]]][n], G = pick(sets), max = n === 0 ? 1 : 2, two = G.includes("mEq");
  const q = trying(() => { const x = ENG.wm.makeFar("high"); return x; }, x => { const s = statsOf(x.v); return Number.isInteger(s.mean) || !two; }, 300), v = q.v, B = statsOf(v), lo = Math.max(0, B.lo - 3), hi = B.hi + 4, R0 = ENG.wm.derive(q), mv = L => ENG.wm.moves(B, statsOf(v.concat(L))), fits = L => G.every(k => GOL[k][1](mv(L))) && (!two || L.length === 2);
  const xs = Array.from({ length:hi - lo + 1 }, (_, i) => lo + i), S1 = two ? [] : xs.filter(x => fits([x])).map(x => [x]), S2 = max > 1 ? [].concat(...xs.map((x, i) => xs.slice(i).filter(y => fits([x, y])).map(y => [x, y]))) : [], all = S1.concat(S2); if(!all.length || (S1.length === xs.length)) return null; const sol = pick(S1.length ? S1 : S2);
  const cl = G.map(k => ({ t:GOL[k][0], ok:a => GOL[k][1](mv(a)), fix:a => GOL[k][2](mv(a), a) })), d = { k:"bd", lo, hi, fixed:v, max, n:two ? 2 : 0, x:R0.c.title, clues:cl, sol }, M = mv(sol);
  return item("wm-add", `${two ? "Add two values" : max > 1 ? "Add one or two values" : "Add one value"} so that:`, dzS(d, () => `Adding ${andN(sol)} works: ${ft("mean", M.mean)}, ${ft("median", M.med)} and ${ft("range", M.range)}.${all.length > 1 ? " There are other ways." : ""}`), { m0:wmOwn(q, ["data", "before"], { view:"Before you add" }), m1:wmOwn(q, ["data", "before"], { view:"Before you add" }), key:"ma" + G.join(), wide:true, clued:true });
}

/* ---------- before and after: what happened? ---------- */
function mBack(lv){
  const w = pick(["far", "far", "grp"]), kind = w === "far" ? pick(["high", "low"]) : pick(["remHi", "remLo"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => { const M = ENG.wm.derive(x).M; return M.range.d !== "same" && M.range.by >= 1; }), R = ENG.wm.derive(q), M = R.M, B = R.B, A = R.A, hi = R.high;
  const T = { hi:"One value far above the rest joined", lo:"One value far below the rest joined", mid:"One value in the middle joined", rHi:"The highest values left", rLo:"The lowest values left" }, right = w === "far" ? (hi ? "hi" : "lo") : kind === "remHi" ? "rHi" : "rLo";
  const BAD = { hi:`A value far above would pull the mean up${M.range.d === "down" ? " and make the range bigger" : ""}.`, lo:`A value far below would pull the mean down${M.range.d === "down" ? " and make the range bigger" : ""}.`, mid:"A value in the middle wouldn’t change the range.", rHi:"If the highest values left, the mean would go down and the range would get smaller.", rLo:"If the lowest values left, the mean would go up and the range would get smaller." };
  const opp = { hi:["lo", "mid", "rLo"], lo:["hi", "mid", "rHi"], rHi:["rLo", "hi", "mid"], rLo:["rHi", "lo", "mid"] }[right];
  const row = (h, f) => `<tr><th>${h}</th>${["mean", "med", "range"].map(k => `<td class="v">${nsV(f[k])}</td>`).join("")}</tr>`;
  return item("wm-back", `${R.title}. The data changed. Here are three measures before and after. What happened?<div class="tabW"><table class="dTab"><tr><th></th><td><b>Mean</b></td><td><b>Median</b></td><td><b>Range</b></td></tr>${row("Before", B)}${row("After", A)}</table></div>`, mcS([opt(T[right], true)].concat(opp.map(k => opt(T[k], false, BAD[k]))), () => `The mean went ${M.mean.d} and the range ${M.range.d === "up" ? "got bigger" : "got smaller"}. ${w === "far" ? `One value of ${V(R.far)} joined, a long way from the rest.` : `The ${hi ? "highest" : "lowest"} values, ${andN(R.ch)}, left.`}`), { m0:wmEx("makeGroup", "addHi", ["before", "join", "mean", "med", "rest", "both"], q.ctx), m1:wmOwn(q, SM.far), key:"mb" + right });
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
