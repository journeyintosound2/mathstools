  /* =====================================================================
     OUTLIERS, SHAPE AND CONCLUSIONS: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/data-analysis-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;
     the quizzes' question makers; the drawing board; then ws/common.js and ws/osc.js. Change those, then re-run build.py
     and tools/worksheet-frame/rebuild.py . outliers-shape-and-conclusions
     ===================================================================== */
let MQ = null;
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
  const HOOK = { $:() => null, hide:hideFor, scene:sceneFor, redraw:() => {} };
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
ENG.wc = (function(HOOK){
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
     MATHS (DOM-free): shapes, pairs, a school to sample from, and reports with statements that are true, false or can't be told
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

  /* ---------------- the four measures, in words ---------------- */
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const FOUR = ["mean", "med", "mode", "range"], FN = { mean:"Mean", med:"Median", mode:"Mode", range:"Range" };
  const modesT = ms => ms.length ? andJ(ms.map(vs)) : "no mode";
  const uv = (c, x) => `${c.pre || ""}${ns(x)}${c.u ? " " + (x === 1 && c.u1 ? c.u1 : c.u) : ""}`;
  const midsOf = n => n % 2 ? [n >> 1] : [n / 2 - 1, n / 2];
  const isT = x => isInt(x * 10);
  const gapsIn = s => s.slice(1).map((x, i) => x - s[i]);
  const tries = (n, f) => { for(let i = 0; i < n; i++){ const q = f(); if(q) return q; } return null; };
  const abt = x => eqOf(x) === "≈" ? "about " : "";

  /* =====================================================================
     TAB 1: SHAPE. A shape is named for its tail, by looking at the graph (never by comparing the mean and the median).
     why: [the reason, 1 when it fits, or what is wrong with it]
     ===================================================================== */
  const SN = { sym:"symmetrical", pos:"positively skewed", neg:"negatively skewed" };
  const SHP = [
    { id:"wait", k:"pos", t:n => `Minutes ${n} people waited for a bus`, x:"Minutes waited", who:"people", w1:"person", src:"our own survey", lo:0, cap:14,
      why:[["The buses come often, but now and then one is late", 1], ["Everyone waited about the same time", "Then the dots would be close together, with no tail."], ["The survey was done on a Tuesday", "That is the same for everyone, so it doesn't explain the shape."]] },
    { id:"goals", k:"pos", t:n => `Goals in each of ${n} soccer games`, x:"Goals in a game", who:"games", w1:"game", src:"score sheets", lo:0, cap:12,
      why:[["Most games have only a few goals, and now and then there are lots", 1], ["Most games have lots of goals", "Then the tall part would be at the other end."], ["All the games were on the same field", "That is the same for every game, so it doesn't explain the shape."]] },
    { id:"pets", k:"pos", t:n => `Pets in each of ${n} homes`, x:"Number of pets", who:"homes", w1:"home", src:"class survey", lo:0, cap:12,
      why:[["Most homes have a few pets, and one or two have many", 1], ["Most homes have a lot of pets", "Then the tall part would be at the other end."], ["A dog is a kind of pet", "That is true, but it doesn't explain the shape."]] },
    { id:"easy", k:"neg", t:n => `Marks out of 15 for ${n} students on an easy quiz`, x:"Mark out of 15", who:"students", w1:"student", src:"class quiz", hi:15, cap:15,
      why:[["The quiz was easy, so most marks are near the top", 1], ["The quiz was very hard", "Then most of the marks would be near the bottom."], ["Every student did the same quiz", "That is the same for everyone, so it doesn't explain the shape."]] },
    { id:"days", k:"neg", t:n => `Days ${n} students were at school in the last 3 weeks`, x:"Days at school (out of 15)", who:"students", w1:"student", src:"class roll", hi:15, cap:15,
      why:[["Most students came nearly every day, and a few were sick for longer", 1], ["Most students were away for most of the time", "Then the tall part would be at the other end."], ["A school week has 5 days", "That is true, but it doesn't explain the shape."]] },
    { id:"laps", k:"neg", t:n => `Laps ${n} runners finished in a 12-lap race`, x:"Laps finished", who:"runners", w1:"runner", src:"race results", hi:12, cap:12,
      why:[["Most runners got to the end or close to it, and a few stopped early", 1], ["Most runners stopped after one or two laps", "Then the tall part would be at the other end."], ["Every lap is the same length", "That is true, but it doesn't explain the shape."]] },
    { id:"leaves", k:"sym", t:n => `Lengths of ${n} leaves from one tree (cm)`, x:"Length (cm)", who:"leaves", w1:"leaf", src:"our own measurements", lo:3, cap:20,
      why:[["Most leaves are close to the middle size, and very short and very long ones are both rare", 1], ["Most of the leaves are very short", "Then the tall part would be at the low end."], ["All the leaves are green", "That is true, but it doesn't explain the shape."]] },
    { id:"dice", k:"sym", fix:2, t:n => `Totals when two dice were rolled ${n} times`, x:"Total of the two dice", who:"rolls", w1:"roll", src:"our own experiment", lo:2, cap:12,
      why:[["There are more ways to roll a middle total, like 7, than 2 or 12", 1], ["The dice were unfair and mostly gave high numbers", "Then the tall part would be at the high end."], ["Two dice were used every time", "That is the same for every roll, so it doesn't explain the shape by itself."]] },
    { id:"seeds", k:"sym", t:n => `Heights of ${n} seedlings after two weeks (cm)`, x:"Height (cm)", who:"seedlings", w1:"seedling", src:"our own measurements", lo:2, cap:18,
      why:[["Most seedlings grew about the same, and very short and very tall ones are both rare", 1], ["Most of the seedlings hardly grew at all", "Then the tall part would be at the low end."], ["All the seedlings were planted on the same day", "That is the same for every seedling, so it doesn't explain the shape."]] }
  ];
  /* two-digit data for a stem-and-leaf plot */
  const SHS = [
    { id:"surf", k:"pos", t:n => `Ages of ${n} people at a surfing lesson`, x:"Age", u:"years", who:"people", w1:"person", src:"class list", st:1,
      why:[["The lesson is for teenagers, and a few older people joined in", 1], ["The lesson is mostly for grandparents", "Then the tall part would be at the other end."], ["Everyone had a surfboard", "That is the same for everyone, so it doesn't explain the shape."]] },
    { id:"queue", k:"pos", t:n => `Seconds ${n} cars waited at a crossing`, x:"Seconds", u:"seconds", who:"cars", w1:"car", src:"our own timing", st:1,
      why:[["Most cars crossed quickly, and a few had to wait a long time", 1], ["Every car waited a long time", "Then the tall part would be at the other end."], ["All the cars have wheels", "That is true, but it doesn't explain the shape."]] },
    { id:"test", k:"neg", t:n => `Marks out of 70 for ${n} students on an easy test`, x:"Mark", u:"marks", who:"students", w1:"student", src:"class test", st:1,
      why:[["The test was easy, so most marks are near the top", 1], ["The test was very hard", "Then most of the marks would be near the bottom."], ["Every student did the same test", "That is the same for everyone, so it doesn't explain the shape."]] },
    { id:"bowls", k:"neg", t:n => `Ages of ${n} people at a lawn bowls club`, x:"Age", u:"years", who:"people", w1:"person", src:"club list", st:3,
      why:[["Most members are older, and a few younger people have joined", 1], ["Most members are teenagers", "Then the tall part would be at the other end."], ["Everyone at the club plays bowls", "That is the same for everyone, so it doesn't explain the shape."]] },
    { id:"fish", k:"sym", t:n => `Lengths of ${n} fish caught in a lake (cm)`, x:"Length", u:"cm", who:"fish", w1:"fish", src:"our own measurements", st:1,
      why:[["Most fish are close to the middle size, and very short and very long ones are both rare", 1], ["Most of the fish are very long", "Then the tall part would be at the high end."], ["All the fish came from one lake", "That is the same for every fish, so it doesn't explain the shape."]] },
    { id:"jumps", k:"sym", t:n => `Star jumps ${n} students did in one minute`, x:"Star jumps", u:"jumps", who:"students", w1:"student", src:"our own count", st:2,
      why:[["Most students did a middling number, and very low and very high ones are both rare", 1], ["Most students did hardly any", "Then the tall part would be at the low end."], ["Everyone jumped for one minute", "That is the same for everyone, so it doesn't explain the shape."]] }
  ];
  /* how many in each place, from one end of the graph to the other */
  const POSF = [[2, 5, 6, 4, 3, 2, 1, 1, 1], [3, 6, 5, 4, 3, 1, 1, 0, 1], [4, 6, 5, 3, 2, 2, 1, 1], [2, 6, 5, 4, 2, 2, 1, 1, 0, 1], [3, 5, 5, 4, 2, 1, 1, 1]];
  const SYMF = [[1, 2, 4, 5, 4, 2, 1], [1, 2, 3, 5, 6, 5, 3, 2, 1], [1, 3, 5, 5, 3, 1], [1, 2, 4, 6, 4, 2, 1], [1, 1, 3, 4, 6, 4, 3, 1, 1]];
  const DICEF = [[1, 1, 2, 3, 5, 6, 5, 3, 2, 1, 1], [1, 2, 2, 4, 5, 6, 5, 4, 2, 2, 1]];
  const POSR = [[4, 7, 4, 2, 1], [5, 7, 3, 2, 1, 1], [3, 7, 5, 2, 2, 1], [6, 6, 3, 2, 1]], SYMR = [[2, 5, 7, 5, 2], [1, 4, 6, 4, 1], [2, 6, 6, 2], [1, 3, 6, 6, 3, 1]];
  const skewOf = v => { const m = meanOf(v), s = Math.sqrt(sum(v.map(x => (x - m) ** 2)) / v.length); return s ? sum(v.map(x => ((x - m) / s) ** 3)) / v.length : 0; };
  /* folding along f (a value, or halfway between two): how many dots have no partner on the other side */
  const cntOf = v => { const m = new Map(); v.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return m; };
  function stickOut(v, f){ const m = cntOf(v); let t = 0; m.forEach((c, x) => { const y = r10(2 * f - x), d = m.get(y) || 0; if(near(y, x)) return; if(m.has(y)){ if(x < y) t += Math.abs(c - d); } else t += c; }); return t; }
  function bestFold(v){ const lo = minOf(v), hi = maxOf(v); let b = lo, t = 1e9; for(let f = lo + .5; f <= hi - .5 + 1e-9; f += .5){ const k = stickOut(v, f); if(k < t || (k === t && Math.abs(f - (lo + hi) / 2) < Math.abs(b - (lo + hi) / 2))){ t = k; b = f; } } return { f:b, out:t }; }
  function makeShape(kind, disp){
    return tries(6000, () => {
      if(disp === "stem"){
        const c = pick(SHS.filter(x => x.k === kind)), F0 = pick(kind === "sym" ? SYMR : POSR).slice(), F = kind === "neg" ? F0.reverse() : F0, v = []; if((c.st + F.length - 1) > 9) return null; if(c.id === "test" && c.st + F.length !== 7) return null;
        F.forEach((k, i) => { for(let j = 0; j < k; j++) v.push((c.st + i) * 10 + rnd(0, 9)); }); if(c.id === "test" && maxOf(v) > 70) return null; const s = skewOf(v); if(kind === "sym" ? Math.abs(s) > .15 : Math.abs(s) < .55 || (s > 0) !== (kind === "pos")) return null; if(statsOf(v).top > 3) return null;
        return { tab:1, kind, disp, ctx:c.id, v:shuffle(v) };
      }
      const c = pick(SHP.filter(x => x.k === kind)), F0 = pick(c.fix ? DICEF : kind === "sym" ? SYMF : POSF).slice(); let F = kind === "neg" ? F0.reverse() : F0;
      if(kind === "sym" ? Math.random() < .5 : Math.random() < .6){ const i = rnd(1, F.length - 2); F[i] += Math.random() < .5 && F[i] > 1 ? -1 : 1; } if(maxOf(F) > 7) return null;
      const lo = c.hi != null ? c.hi - F.length + 1 : c.fix ? c.lo : rnd(c.lo, c.lo + 2); if(lo < 0 || lo + F.length - 1 > c.cap) return null;
      const v = [].concat(...F.map((k, i) => Array(k).fill(lo + i))), s = skewOf(v), b = bestFold(v); if(kind === "sym" ? Math.abs(s) > .15 || b.out > 2 : Math.abs(s) < .5 || (s > 0) !== (kind === "pos") || b.out < 6) return null;
      return { tab:1, kind, disp, ctx:c.id, v:shuffle(v) };
    });
  }

  /* =====================================================================
     TAB 2: COMPARE TWO. Centre first, then spread, then what it means here.
     gw: why the one with the better centre is a good choice; sw: why the steadier one is
     ===================================================================== */
  const PAIR = [
    { id:"bus", names:["Bus 12", "Bus 40"], title:"Minutes late on 10 mornings", x:"Minutes late", u:"minutes", u1:"minute", w1:"morning", src:"our own timing", lo:0, hi:20, best:"low", need:"You have to be at work on time. Which bus would you catch?", cmp:(h, l) => `${h} is usually later than ${l}`, same:(a, b) => `${a} and ${b} are usually about as late as each other`, vary:(m, l) => `${m} is less predictable than ${l}`, gw:"it is usually less late", sw:"it is more reliable" },
    { id:"goals", names:["Mia", "Noor"], title:"Goals in each of 10 netball games", x:"Goals in a game", u:"goals", u1:"goal", w1:"game", src:"score sheets", lo:3, hi:24, best:"high", need:"Which player would you pick for the final?", cmp:(h, l) => `${h} usually scores more goals than ${l}`, same:(a, b) => `${a} and ${b} usually score about the same number of goals`, vary:(m, l) => `${m} is less consistent than ${l}`, gw:"she usually scores more", sw:"she is more consistent" },
    { id:"ride", names:["River path", "Main road"], title:"Minutes to ride to school, 10 trips each way", x:"Minutes", u:"minutes", u1:"minute", w1:"trip", src:"our own timing", lo:8, hi:28, best:"low", need:"Which way would you ride to school?", cmp:(h, l) => `The ${lc1(h)} usually takes longer than the ${lc1(l)}`, same:(a, b) => `The ${lc1(a)} and the ${lc1(b)} usually take about the same time`, vary:(m, l) => `The ${lc1(m)} is less predictable than the ${lc1(l)}`, gw:"it is usually quicker", sw:"it is more predictable" },
    { id:"box", names:["Brand A", "Brand B"], title:"Sultanas in 10 small boxes of each brand", x:"Sultanas in a box", u:"sultanas", u1:"sultana", w1:"box", src:"our own count", lo:22, hi:44, best:"high", need:"Which brand would you buy?", cmp:(h, l) => `${h} usually has more in a box than ${l}`, same:(a, b) => `${a} and ${b} usually have about the same number in a box`, vary:(m, l) => `${m} is less consistent than ${l}`, gw:"it usually has more in a box", sw:"it is more consistent" },
    { id:"torch", names:["Torch A", "Torch B"], title:"Hours 10 torches of each kind ran", x:"Hours", u:"hours", u1:"hour", w1:"torch", src:"our own test", lo:6, hi:28, best:"high", need:"Which torch would you take camping?", cmp:(h, l) => `${h} usually runs longer than ${l}`, same:(a, b) => `${a} and ${b} usually run for about the same time`, vary:(m, l) => `${m} is less reliable than ${l}`, gw:"it usually runs longer", sw:"it is more reliable" }
  ];
  const PAIRS = [
    { id:"runs", names:["Ava", "Beth"], title:"Runs in each of 10 innings", x:"Runs", u:"runs", u1:"run", w1:"innings", src:"score book", lo:10, hi:69, best:"high", need:"Which batter would you send in first?", cmp:(h, l) => `${h} usually makes more runs than ${l}`, same:(a, b) => `${a} and ${b} usually make about the same number of runs`, vary:(m, l) => `${m} is less consistent than ${l}`, gw:"she usually makes more runs", sw:"she is more consistent" },
    { id:"charge", names:["Charger A", "Charger B"], title:"Minutes to charge a phone, 10 goes each", x:"Minutes", u:"minutes", u1:"minute", w1:"go", src:"our own test", lo:20, hi:89, best:"low", need:"Which charger would you buy?", cmp:(h, l) => `${h} usually takes longer than ${l}`, same:(a, b) => `${a} and ${b} usually take about the same time`, vary:(m, l) => `${m} is less reliable than ${l}`, gw:"it is usually faster", sw:"it is more reliable" },
    { id:"food", names:["Food A", "Food B"], title:"Heights of 10 tomato plants given each plant food (cm)", x:"Height", u:"cm", w1:"plant", src:"our own measurements", lo:20, hi:89, best:"high", need:"Which plant food would you buy?", cmp:(h, l) => `Plants given ${h} are usually taller than plants given ${l}`, same:(a, b) => `Plants given ${a} and ${b} are usually about the same height`, vary:(m, l) => `Heights with ${m} vary more than heights with ${l}`, gw:"its plants are usually taller", sw:"its plants are more alike" }
  ];
  function makePair(kind, disp){
    const stem = disp === "stem", B = stem ? PAIRS : PAIR, z = stem ? 4.2 : 1;
    return tries(30000, () => {
      const c = pick(B), w = c.hi - c.lo, W = stem ? [rnd(9, 13), rnd(22, 29)] : [rnd(2, 3), rnd(6, 8)], d = kind === "spread" ? 0 : (Math.random() < .5 ? -1 : 1) * (stem ? rnd(13, 22) : rnd(4, 6)), one = kind === "centre" ? [W[0] + (stem ? 3 : 1), W[0] + (stem ? 3 : 1)] : Math.random() < .5 ? [W[0], W[1]] : [W[1], W[0]], m = c.lo + w * (.35 + Math.random() * .3);
      const mk = (cc, h) => Array.from({ length:10 }, () => Math.round(cc + (Math.random() + Math.random() - 1) * h * 1.15)), a = mk(m - d / 2, one[0]), b = mk(m + d / 2, one[1]); if(minOf(a.concat(b)) < c.lo || maxOf(a.concat(b)) > c.hi) return null;
      const P = statsOf(a), Q = statsOf(b), dm = Q.med - P.med, dn = Q.mean - P.mean, rr = Math.abs(P.range - Q.range), wide = P.range > Q.range ? P : Q, slim = wide === P ? Q : P; if(P.top > 4 || Q.top > 4) return null;
      if(kind === "spread" ? Math.abs(dm) > z || Math.abs(dn) > .8 * z : Math.abs(dm) < 3 * z || Math.abs(dn) < 2.6 * z || (dm > 0) !== (dn > 0)) return null;
      if(kind === "centre" ? rr > 1 * (stem ? 4 : 1) : rr < 5 * (stem ? 3.4 : 1) || wide.range < slim.range * 1.8 || slim.range < (stem ? 10 : 3)) return null;
      if(kind === "spread" && (c.best === "high" ? wide.hi <= slim.hi || wide.lo >= slim.lo : wide.lo >= slim.lo || wide.hi <= slim.hi)) return null;
      if(kind === "both" && ((c.best === "high" ? wide.med < slim.med : wide.med > slim.med) || (c.best === "high" ? wide.lo >= slim.lo : wide.hi <= slim.hi))) return null;
      if(stem){ const r = [P, Q].map(s => maxOf([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => s.s.filter(x => Math.floor(x / 10) === t).length))); if(maxOf(r) > 5) return null; }
      return { tab:2, kind, disp:stem ? "stem" : "dot", ctx:c.id, a, b };
    });
  }

  /* =====================================================================
     TAB 3: EVERYONE OR SOME? A made-up school of 120, and samples of 10 picked from it.
     ===================================================================== */
  const POP = [
    { id:"sleep", title:"Hours of sleep on a school night", u:"hours", u1:"hour", lo:5, hi:11, mid:8.3, grp:"the swimming squad", G:"The swimming squad", who:"They get up at 5 o'clock to train.", dir:"low", g:[5, 6] },
    { id:"far", title:"Kilometres from home to school", u:"kilometres", u1:"kilometre", lo:1, hi:9, mid:4, grp:"the last ten off the long bus trip", G:"The last ten off the long bus trip", who:"They live furthest from the school.", dir:"high", g:[8, 9] },
    { id:"books", title:"Books read this term", u:"books", u1:"book", lo:0, hi:9, mid:3.6, grp:"the book club", G:"The book club", who:"They love reading.", dir:"high", g:[8, 9] },
    { id:"sport", title:"Hours of sport in a week", u:"hours", u1:"hour", lo:0, hi:9, mid:3.8, grp:"the soccer squad", G:"The soccer squad", who:"They train three times a week.", dir:"high", g:[8, 9] }
  ];
  function makeSchool(id){
    return tries(4000, () => {
      const c = id ? POP.find(p => p.id === id) : pick(POP), g = Array.from({ length:10 }, () => rnd(c.g[0], c.g[1])), rest = Array.from({ length:110 }, () => { let z; do { z = Math.round(c.mid + (Math.random() + Math.random() + Math.random() - 1.5) * (c.id === "sleep" ? 2.7 : 3.5)); } while(z < c.lo || z > c.hi); return z; });
      const pos = shuffle(Array.from({ length:120 }, (_, i) => i)), at = pos.slice(0, 10).sort((a, b) => a - b), v = Array(120); at.forEach((p, i) => { v[p] = g[i]; }); let k = 0; for(let i = 0; i < 120; i++) if(v[i] == null) v[i] = rest[k++];
      const m = meanOf(v); if(!isT(m) || Math.abs(meanOf(g) - m) < 2.3) return null; return { tab:3, kind:"school", ctx:c.id, v, grp:at, seed:newSeed() };
    });
  }
  /* the k-th sample from this group: the same every time the question is drawn */
  function sampleOf(R, k){ const g = rng(R.seed * 31 + k * 977 + 5), I = R.v.map((x, i) => i), out = []; for(let j = 0; j < R.size; j++) out.push(I.splice(g.int(0, I.length - 1), 1)[0]); return out.sort((a, b) => a - b); }
  const smMean = (R, k) => { const m = R.sm || (R.sm = []); if(m[k] == null) m[k] = Math.round(meanOf(sampleOf(R, k).map(i => R.v[i])) * 10) / 10; return m[k]; };
  /* census or sample? */
  const CS = [
    { t:"How long do this factory's batteries last?", a:"sample", why:"Testing a battery uses it up. If they tested every one, there would be none left to sell." },
    { t:"What does each of us want on the class pizzas?", a:"census", why:"The class is small, and everyone is going to eat." },
    { t:"What do all the people in Sydney think of a new TV show?", a:"sample", why:"There are millions of people. Asking everyone would take too long and cost too much." },
    { t:"Which students in our school have a food allergy?", a:"census", why:"Missing even one person could be dangerous." },
    { t:"How much juice is in the bottles a factory fills?", a:"sample", why:"Once a bottle has been opened and measured, it can't be sold." },
    { t:"How many seats do we need on the excursion bus?", a:"census", why:"Everyone who is going needs a seat, and they are easy to count." },
    { t:"How long are the fish in a very big lake?", a:"sample", why:"Nobody could catch every fish." },
    { t:"Who in our class can come to the school play?", a:"census", why:"There are only a few people to ask, and we need every answer." }
  ];
  const CSI = [
    { t:"A teacher asks every student in the class how they got to school, to find out about the class.", a:"census", why:"Everyone in the group was asked." },
    { t:"A council asks 200 of the 9000 people in a town about a new park.", a:"sample", why:"Only some of the town was asked." },
    { t:"A factory tests one light globe out of every 500 it makes.", a:"sample", why:"Only some of the globes are tested." },
    { t:"The government counts everyone living in Australia, once every five years.", a:"census", why:"It counts the whole population. It is even called the Census." },
    { t:"A scientist measures 30 frogs to find out about all the frogs in a swamp.", a:"sample", why:"The 30 frogs are part of a bigger group." },
    { t:"A coach writes down the height of every player, to find the team's mean height.", a:"census", why:"The team is the whole group, and every player was measured." },
    { t:"A shop asks every tenth customer about the service.", a:"sample", why:"Most of the customers are not asked." },
    { t:"We count the money in every class's collection tin, to find the school's total.", a:"census", why:"Every tin was counted, so nothing is left out." }
  ].concat(CS);

  /* =====================================================================
     TAB 4: DECIDE. A short report, three statements, then a decision in a sentence.
     n asked out of N (census when n = N). Statements: a is T (true), F (false) or C (can't tell from these data).
     ===================================================================== */
  const REP = [
    { id:"snack", cat:true, title:"Which new snack would you buy?", x:"Snack", cats:["Sushi", "Fruit cups", "Toasties", "Soup"], N:[480, 600], n:40, who:"students", group:"students in the school", G:"school", W:"the rest of the school", W2:"the whole school", src:"school survey", need:"Which new snack should the canteen sell?", did:o => `sell ${o.toLowerCase()}`, wrong:o => `The students who chose ${o.toLowerCase()} would buy some every day.`, wev:"The survey asked which snack they would buy, not how often." },
    { id:"club", cat:true, title:"Which new lunchtime club would you join?", x:"Club", cats:["Chess", "Drama", "Coding", "Art"], N:[360, 480], n:40, who:"students", group:"students in the school", G:"school", W:"the rest of the school", W2:"the whole school", src:"school survey", need:"Which new club should the school start?", did:o => `start ${/^[AEIOU]/.test(o) ? "an" : "a"} ${o.toLowerCase()} club`, wrong:o => `The students who chose ${o.toLowerCase()} are good at it.`, wev:"The survey asked which club they would join, not how good they are." },
    { id:"trip", cat:true, art:"the ", title:"Where should our class go?", x:"Place", cats:["Zoo", "Museum", "Beach", "Farm"], N:[30, 30], n:30, who:"students", group:"students in the class", G:"class", W:"the rest of the class", CG:"this class", src:"class vote", need:"Where should the class go?", did:o => `go to the ${o.toLowerCase()}`, wrong:o => `The students who chose the ${o.toLowerCase()} have never been to one.`, wev:"The vote asked where they want to go, not where they have been." },
    { id:"mascot", cat:true, art:"the ", title:"Which animal should be our team's mascot?", x:"Animal", cats:["Shark", "Eagle", "Koala", "Snake"], N:[28, 28], n:28, who:"players", group:"players in the club", G:"club", W:"the rest of the club", CG:"this club", src:"club vote", need:"Which animal should the club choose?", did:o => `choose the ${o.toLowerCase()}`, wrong:o => `The players who chose the ${o.toLowerCase()} would be unhappy with any other animal.`, wev:"The vote asked for one choice. It didn't ask how they feel about the others." },
    { id:"late", title:"Minutes late: 20 of last year's buses, picked at random", x:"Minutes late", u:"minutes", u1:"minute", N:[400, 400], n:20, who:"buses", w1:"bus", group:"buses last year", G:"year", W:"the rest of the year", W2:"the whole year", src:"bus company records", lo:0, hi:10, mid:[5, 7], lim:3, need:"Should the bus company change this timetable?", yes:"change the timetable", no:"leave the timetable as it is", over:x => `more than ${x} minutes late`, cause:"The buses are late because of the traffic.", cev:"The data say how late the buses were, not why.", sure:"late" },
    { id:"lunch", title:"Minutes 20 students waited for lunch on Monday", x:"Minutes waited", u:"minutes", u1:"minute", N:[20, 20], n:20, who:"students", w1:"student", group:"students who bought lunch on Monday", G:"group", W:"the rest of Monday's queue", CG:"Monday's queue", src:"canteen order times", lo:2, hi:12, mid:[7, 9], lim:5, need:"Should the canteen open a second window?", yes:"open a second window", no:"keep one window", over:x => `waited more than ${x} minutes`, cause:"The wait is long because the oven is too small.", cev:"The data say how long the wait was, not why.", sure:"slow" },
    { id:"torch", title:"Hours 20 of a factory's torches ran, picked at random", x:"Hours", u:"hours", u1:"hour", N:[2000, 2000], n:20, who:"torches", w1:"torch", group:"torches the factory made", G:"factory", W:"the rest of the torches", W2:"every torch", src:"factory test", lo:8, hi:18, mid:[13, 15], lim:10, need:"Is it fair to print “Usually runs for more than 10 hours” on the box?", yes:"print it on the box", no:"change the words on the box", over:x => `ran for more than ${x} hours`, cause:"The torches run for a long time because of the battery.", cev:"The data say how long the torches ran, not why.", sure:"long" }
  ];
  const estT = R => R.f[R.top1] * R.k;
  function makeReport(kind, id){
    const cat = kind === "cat", pool = REP.filter(r => !!r.cat === cat && (!id || r.id === id));
    return tries(8000, () => {
      const c = pick(pool); if(cat){ const f = makeCounts(4, c.n, Math.ceil(c.n * .46)); if(!f) return null; const t = f.slice().sort((a, b) => b - a); if(t[0] - t[1] < 3 || t[0] * 2 >= c.n - 1 || new Set(f).size < 4 || t[3] < 2) return null; return { tab:4, kind, ctx:c.id, f, N:pick(c.N), seed:newSeed() }; }
      const m = pick([c.mid[0], (c.mid[0] + c.mid[1]) / 2, c.mid[1]]), v = Array.from({ length:c.n }, () => Math.round(m + (Math.random() + Math.random() - 1) * 4.6)); if(minOf(v) < c.lo || maxOf(v) > c.hi) return null; const s = statsOf(v), ov = v.filter(x => x > c.lim).length; if(!isT(s.mean) || s.top > 6 || s.range < 5 || ov < 15 || ov > 19 || s.med <= c.lim + 1 || maxOf(s.s.slice(1).map((x, i) => x - s.s[i])) > 2) return null;
      return { tab:4, kind, ctx:c.id, v:shuffle(v), N:pick(c.N), seed:newSeed() };
    });
  }
  /* three statements about a report: one true, one false, one we can't tell */
  const TFC = { T:"True", F:"False", C:"Can't tell" };
  function statesOf(R, g){
    const c = R.c, n = R.n, T = [], F = [], C = [], samp = n < R.N;
    if(R.cat){
      const o = R.f.map((x, i) => i).sort((a, b) => R.f[b] - R.f[a]), [a, b, d, e] = o, nm = i => c.cats[i], lw = i => (c.art || "") + nm(i).toLowerCase(), f = R.f, half = n / 2;
      T.push({ t:`More ${c.who} chose ${lw(a)} than any other ${c.x.toLowerCase()}.`, ev:`The ${nm(a)} column is the tallest: ${f[a]}.`, m:[a] });
      if(f[a] + f[b] > half) T.push({ t:`More than half of the ${c.who} asked chose ${lw(a)} or ${lw(b)}.`, ev:`${f[a]} + ${f[b]} = ${f[a] + f[b]}, and half of ${n} is ${vs(half)}.`, m:[a, b] });
      if(samp) T.push({ t:`A good estimate is that about ${f[a] * R.k} of the ${R.N} ${c.who} in the ${c.G} would choose ${lw(a)}.`, ev:`The ${c.G} is ${R.k} times as big as the sample, and ${R.k} × ${f[a]} = ${f[a] * R.k}. It is only an estimate.`, m:[a] });
      F.push({ t:`More than half of the ${c.who} asked chose ${lw(a)}.`, ev:`Half of ${n} is ${vs(half)}, and ${f[a]} chose ${lw(a)}. That is the most, but it isn't more than half.`, m:[a] });
      F.push({ t:`${f[b] + f[e] + (f[b] + f[e] === f[a] ? 1 : 0)} ${c.who} chose ${lw(b)}.`, ev:`Read the top of its column: ${f[b]}.`, m:[b] });
      if(f[d] < f[b]) F.push({ t:`More ${c.who} chose ${lw(d)} than ${lw(b)}.`, ev:`${f[d]} chose ${lw(d)} and ${f[b]} chose ${lw(b)}.`, m:[d, b] });
      C.push({ t:c.wrong(nm(a)), ev:c.wev, m:[a] });
      if(samp) C.push({ t:`Exactly ${f[a] * R.k} ${c.who} in the ${c.G} would choose ${lw(a)}.`, ev:`We asked only ${n} of the ${R.N}. A sample gives an estimate, not an exact number for the whole ${c.G}.`, m:[a] });
      else C.push({ t:`Every other ${c.G} would choose ${lw(a)} too.`, ev:`We asked everyone in this ${c.G}, but nobody in any other ${c.G}.`, m:[a] });
    } else {
      const L = c.lim, ov = R.v.filter(x => x > L).length, un = x => uv(c, x), over = c.over(L), pl = k => k === 1 ? c.w1 : c.who;
      T.push({ t:`${ov} of the ${n} ${c.who} ${c.id === "late" ? "were" : ""} ${over}.`.replace(/  /g, " "), ev:`Count the dots to the right of ${L}: ${ov}.`, over:L });
      T.push({ t:`At least half of the ${c.who} ${c.id === "late" ? "were" : c.id === "lunch" ? "waited" : "ran for"} ${vs(R.med)} ${c.u} or more${c.id === "late" ? " late" : ""}.`, ev:`The median is ${vs(R.med)}, so at least half of the values are ${vs(R.med)} or more.`, med:true });
      F.push({ t:`Every one of the ${c.who} ${c.id === "late" ? "was" : ""} ${over}.`.replace(/  /g, " "), ev:`${n - ov} ${n - ov === 1 ? "dot is" : "dots are"} not to the right of ${L}.`, over:L, inv:true });
      if(Math.abs(R.range - R.med) >= 2 && Math.abs(R.range - R.mean) >= 2) F.push({ t:`The range shows that a typical ${c.w1} ${c.id === "late" ? `was ${un(R.range)} late` : c.id === "lunch" ? `waited ${un(R.range)}` : `ran for ${un(R.range)}`}.`, ev:`The range, ${vs(R.range)}, says how spread out the values are. The mean, ${ns(R.mean)}, and the median, ${vs(R.med)}, say what is typical.`, rng:true });
      C.push({ t:c.cause, ev:c.cev });
      C.push(samp ? { t:`None of the other ${vs(R.N - n)} ${c.group} ${c.id === "late" ? `was more than ${maxOf(R.v)} minutes late` : `ran for more than ${maxOf(R.v)} hours`}.`, ev:`They are not in the sample, so we can't be sure about them.`, hi:true } : { t:"The wait was just as long on every other day.", ev:"We have data for Monday only.", hi:false });
    }
    const p = L => L[g.int(0, L.length - 1)]; return g.shuf([Object.assign({ a:"T" }, p(T)), Object.assign({ a:"F" }, p(F)), Object.assign({ a:"C" }, p(C))]);
  }
  /* the decision, a part at a time: [the words, 1 when it is a sound choice, or what is wrong with it] */
  function decideOf(R, g){
    const c = R.c, n = R.n, samp = n < R.N; let a, b;
    if(R.cat){
      const o = R.f.map((x, i) => i).sort((x, y) => R.f[y] - R.f[x]), nm = c.cats;
      a = [[c.did(nm[o[0]]), 1], [c.did(nm[o[1]]), `${nm[o[1]]} came second: ${R.f[o[1]]}, not ${R.f[o[0]]}.`], [c.did(nm[o[3]]), `Only ${R.f[o[3]]} of the ${n} ${c.who} chose that.`]];
      b = [[`more ${c.who} chose it than any other (${R.f[o[0]]} of ${n})`, 1], ["more than half of them chose it", `Half of ${n} is ${vs(n / 2)}, and it was chosen by ${R.f[o[0]]}.`], ["we think it is the best one", "That is an opinion. Use the data."]];
    } else {
      const L = c.lim, ov = R.v.filter(x => x > L).length;
      a = [[c.yes, 1], [c.no, `${ov} of the ${n} ${c.who} ${c.id === "late" ? "were" : ""} ${c.over(L)}, so the data point the other way.`.replace(/  /g, " ")]];
      b = [[`${ov} of the ${n} ${c.who} ${c.id === "late" ? "were" : ""} ${c.over(L)}`.replace(/  /g, " "), 1], [`the range is ${uv(c, R.range)}`, "The range says how spread out the values are. It doesn't answer this question."], [`all of them ${c.id === "late" ? "were" : ""} ${c.over(L)}`.replace(/  /g, " "), `Not all of them: ${n - ov} ${c.id !== "late" ? "didn't" : n - ov === 1 ? "wasn't" : "weren't"}.`]];
    }
    const e = samp ? [[`It was a sample of ${n}, so ${c.W} could be a little different`, 1], [`It was a census, so we can be sure about ${c.W2}`, `Only ${n} of the ${vs(R.N)} ${R.cat ? c.who : c.group} were in the data. That is a sample.`]] : [[`It was a census of ${c.CG}, so nobody was left out`, 1], [`It was a sample, so ${c.W} could be different`, `All ${n} ${c.group} are in the data. That is a census.`]];
    return [a, b, e].map(L => ({ L, ord:g.shuf(L.map((x, i) => i)) }));
  }

  /* ---------------- the question of each tab ---------------- */
  const TT = { dotS:byId(SHP), stemS:byId(SHS), dotP:byId(PAIR), stemP:byId(PAIRS), 3:byId(POP), 4:byId(REP) };
  const KINDS = { 1:["sym", "pos", "neg"], 2:["centre", "spread", "both"], 3:["sleep", "far", "books", "sport"], 4:["cat", "num"] };
  const MIXW = { 1:["sym", "pos", "neg"], 2:["centre", "spread", "both"], 3:KINDS[3], 4:["cat", "cat", "num"] };
  const dispOf = (t, set) => { const w = set && set.k5; if(t === 1) return w && w !== "mix" ? w : pick(["dot", "dot", "col", "stem"]); return w === "stem" ? "stem" : w === "dot" || w === "col" ? "dot" : pick(["dot", "dot", "stem"]); };
  function makeQ(t, set){ const w = set && set["k" + t], k = w && w !== "mix" && KINDS[t].includes(w) ? w : pick(MIXW[t]); return (t === 1 ? makeShape(k, dispOf(1, set)) : t === 2 ? makePair(k, dispOf(2, set)) : t === 3 ? makeSchool(k) : makeReport(k)) || DEFQ[t](); }
  const DEFQ = {
    1:() => ({ tab:1, kind:"pos", disp:"dot", ctx:"wait", v:[].concat(...[3, 6, 5, 4, 3, 1, 1, 0, 1, 1].map((k, i) => Array(k).fill(i + 1))) }),
    2:() => ({ tab:2, kind:"both", disp:"dot", ctx:"bus", a:[2, 0, 5, 1, 11, 3, 4, 2, 6, 8], b:[7, 8, 7, 9, 6, 8, 7, 8, 9, 7] }),
    3:() => makeSchool("sleep"),
    4:() => ({ tab:4, kind:"cat", ctx:"snack", f:[15, 8, 12, 5], N:480, seed:7 })
  };
  const okQ = q => { try { derive(q); return { ok:true }; } catch(e){ return { ok:false, e:e.message }; } };
  const qSig = q => [q.tab, q.kind, q.disp || "", q.ctx || "own", (q.v || q.f || []).join(","), (q.a || []).join(","), (q.b || []).join(","), q.seed || ""].join("/");
  /* back-to-back or single stem-and-leaf rows */
  const rowsOf = (s, t0, k) => Array.from({ length:k }, (_, i) => s.filter(x => Math.floor(x / 10) === t0 + i));
  function derive(q){
    if(q.tab === 1){
      const c = q.own || TT[q.disp === "stem" ? "stemS" : "dotS"][q.ctx], s = statsOf(q.v), R = Object.assign({ tab:1, shape:q.kind, kind:q.disp, c, v:q.v.slice(), own:!!q.own }, s); R.title = c.t ? c.t(s.n) : c.title; R.src = c.src; R.w1 = c.w1 || "value"; R.why = c.why || null;
      if(q.disp === "stem"){ R.st0 = Math.floor(s.lo / 10); R.rows = rowsOf(s.s, R.st0, Math.floor(s.hi / 10) - R.st0 + 1); R.pl = R.rows.map((r, i) => R.st0 + i); R.pc = R.rows.map(r => r.length); }
      else { R.xs = Array.from({ length:s.hi - s.lo + 1 }, (_, i) => s.lo + i); R.pl = R.xs; R.pc = R.xs.map(x => s.tally.get(x) || 0); const b = bestFold(q.v); R.fold = b.f; R.out = b.out; }
      R.top1 = R.pc.indexOf(maxOf(R.pc)); return R;
    }
    if(q.tab === 2){
      const c = q.own || TT[q.disp === "stem" ? "stemP" : "dotP"][q.ctx], P = statsOf(q.a), Q = statsOf(q.b), R = { tab:2, kind:q.kind, disp:q.disp, c, own:!!q.own, title:c.title, src:c.src, names:c.names, need:c.need, P:[Object.assign({ v:q.a.slice() }, P), Object.assign({ v:q.b.slice() }, Q)], w1:c.w1 || "value", n:P.n + Q.n };
      R.lo = Math.min(P.lo, Q.lo); R.hi = Math.max(P.hi, Q.hi); const tol = (R.hi - R.lo) * .08;
      R.hiC = Math.abs(P.med - Q.med) <= Math.max(tol, 1e-9) ? -1 : P.med > Q.med ? 0 : 1; R.wide = Math.abs(P.range - Q.range) <= Math.max(tol, 1e-9) ? -1 : P.range > Q.range ? 0 : 1;
      if(!R.own){ const g = R.kind === "centre" ? 1 : 0; R.hiC = R.kind === "spread" ? -1 : R.hiC; R.wide = R.kind === "centre" ? -1 : R.wide; }
      if(q.disp === "stem"){ R.st0 = Math.floor(R.lo / 10); R.nr = Math.floor(R.hi / 10) - R.st0 + 1; R.P.forEach(p => { p.rows = rowsOf(p.s, R.st0, R.nr); }); } else R.ax = q.ax || { a:R.lo, b:R.hi, st:1 };
      if(!R.own) R.args = pickArgs(R); return R;
    }
    if(q.tab === 3){
      const c = q.own || TT[3][q.ctx], s = statsOf(q.v), R = Object.assign({ tab:3, kind:q.kind, c, v:q.v.slice(), own:!!q.own, seed:q.seed, grp:q.grp || null }, s); R.size = q.own ? 5 : 10; R.tol = q.own ? Math.max(.2, r10(Math.ceil(s.range * 1.2) / 10)) : c.id === "sleep" ? .5 : 1; R.title = c.title; R.src = q.own ? "our own data" : "a school survey"; R.unit = x => uv(c, x);
      R.lo0 = q.own ? s.lo : c.lo; R.hi0 = q.own ? s.hi : c.hi; const g = rng(q.seed + 77), cen = g.shuf(CS.filter(x => x.a === "census")).slice(0, 2), sam = g.shuf(CS.filter(x => x.a === "sample")).slice(0, 2); R.when = g.shuf(cen.concat(sam)); if(R.grp) R.gm = Math.round(meanOf(R.grp.map(i => R.v[i])) * 10) / 10; return R;
    }
    const c = TT[4][q.ctx], g = rng(q.seed), R = { tab:4, kind:q.kind, c, cat:!!c.cat, title:c.title, src:c.src, need:c.need, N:q.N };
    if(c.cat){ R.f = q.f.slice(); R.n = sum(q.f); R.top = maxOf(q.f); R.top1 = q.f.indexOf(R.top); R.k = q.N / R.n; } else { Object.assign(R, statsOf(q.v)); R.v = q.v.slice(); R.xs = Array.from({ length:R.hi - R.lo + 1 }, (_, i) => R.lo + i); }
    R.samp = R.n < R.N; R.how = R.samp ? `A sample: ${R.n} of the ${vs(R.N)} ${c.group}, picked at random.` : `A census: all ${R.n} ${c.group}.`; R.st = statesOf(R, g); R.dec = decideOf(R, g); return R;
  }
  /* which one to choose: [the words, 1 when it is right (or why it isn't)] */
  function pickArgs(R){
    const c = R.c, N = R.names, [P, Q] = R.P, k = R.kind, hi = c.best === "high", bc = P.med === Q.med ? -1 : (P.med > Q.med) === hi ? 0 : 1, st = P.range < Q.range ? 0 : 1, wl = 1 - st, T = s => `${s}, `;
    const medT = `The medians are ${vs(P.med)} and ${vs(Q.med)}`, rT = `The ranges are ${vs(P.range)} and ${vs(Q.range)}`;
    if(k === "centre") return [[`${N[bc]}, because ${c.gw}`, 1], [`${N[1 - bc]}, because ${c.sw}`, `${rT}, so they vary by about the same amount.`], ["Either one, because they are about the same", `They vary by about the same amount, but look at the centres. ${medT}.`]];
    if(k === "spread") return [[`${N[st]}, because ${c.sw}`, 1], [`${N[wl]}, because it has the best single result`, `It has the best result, but it has the worst one too. You couldn't rely on it.`.replace(/^It has/, `${N[wl]} has`)], ["Either one, because the medians are about the same", `The centres are about the same, but look at the spread. ${rT}.`]];
    return [[`${N[bc]}, because ${c.gw}`, 1], [`${N[st]}, because ${c.sw}`, 1], ["Either one, because they are about the same", `They are different in both ways. ${medT}. ${rT}.`]];
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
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
    ({ 1:stepsShape, 2:stepsPair, 3:stepsSchool, 4:stepsReport })[q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }
  const divT = s => `${vs(s.sum)} ÷ ${s.n} ${eqOf(s.mean)} ${ns(s.mean)}`;

  /* ---------------- tab 1: what shape? ---------------- */
  const GKN = { dot:"dot plot", col:"column graph", stem:"stem-and-leaf plot" };
  const SHO = [["sym", "Symmetrical: the two sides match"], ["pos", "Positively skewed: a tail of larger values"], ["neg", "Negatively skewed: a tail of smaller values"]];
  const foldT = f => isInt(f) ? `at ${vs(f)}` : `between ${vs(f - .5)} and ${vs(f + .5)}`;
  function stepsShape(add, R, set){
    const k = R.kind, stem = k === "stem", sh = R.shape, sym = sh === "sym", own = R.own;
    add("data", "The data", `${R.title}, shown as a ${GKN[k]}. ${stem ? `Each leaf is one ${R.w1}.` : k === "dot" ? `Each dot is one ${R.w1}.` : `A column's height is how many times that value turns up.`} Look at the whole graph, not at single values.`, { dur:1400, w:[SENT(`${R.n} values, from ${NUM(vs(R.lo))} to ${NUM(vs(R.hi))}`)] });
    if(stem) add("turn", "Turn it on its side", "Turned like this, each row stands up like a column, with the small values on the left. Now we can see the shape.", { dur:1800 });
    else {
      if(set.pred) add("pfold", "Where would you fold it?", "Drag the pink line to where the two sides would match best if we folded the graph there.", { live:true });
      add("fold", own ? "Fold it and look" : sym ? "Fold it: the two sides match" : "Fold it: the two sides don't match", `Folded ${foldT(R.fold)}, ${R.out === 0 ? `every ${k === "dot" ? "dot" : "block"} has a partner on the other side.` : `${wordN(R.out)} ${R.out === 1 ? "value has" : "values have"} no partner on the other side${R.out > 2 ? ". There is no better place to fold it" : ""}.`}${sym && R.out ? " Real data are hardly ever a perfect match, so we say it is roughly symmetrical." : ""}`, { dur:2000, dyn:"pfold", w:[SENT(`fold ${foldT(R.fold)}: ${R.out} left over`)] });
    }
    if(set.pred || own) add("pshape", "What shape is it?", "Look for a tail: a long, low part that stretches out to one side.", { live:true });
    if(own){ add("say", "What does the shape tell us?", "Why might our data have this shape? Is there a reason for a tail, or for the two sides being about the same?", { dur:900 }); return; }
    add("shape", sym ? "Symmetrical" : cap1(SN[sh]), sym ? "The tall part is in the middle, and the two sides are about the same. There is no tail on one side only." : `The tail stretches out to the ${sh === "pos" ? "right, towards the larger values. That is the positive direction, so the shape is positively skewed" : "left, towards the smaller values. That is the negative direction, so the shape is negatively skewed"}. The shape is named for its tail, not for its tall part.`, { dur:1300, dyn:"pshape", w:[ANSL(SN[sh])] });
    if(set.pred) add("pwhy", "Why might it have this shape?", "Choose the reason that fits these data.", { live:true });
    add("why", "A reason that fits", `${R.why[0][0]}.`, { dur:700, dyn:"pwhy", w:[SENT(sym ? "no tail" : `tail of ${sh === "pos" ? "larger" : "smaller"} values`)] });
    add("live", "Your turn: name the shape", "New data each time. Look for the tail first.", { live:true, dur:600 });
  }

  /* ---------------- tab 2: compare two ---------------- */
  const theN = (R, i) => R.names[i];
  const spreadT = R => R.wide < 0 ? `The ranges are ${vs(R.P[0].range)} and ${vs(R.P[1].range)}, so they vary by about the same amount.` : `The ranges are ${vs(R.P[0].range)} and ${vs(R.P[1].range)}. ${R.own ? `${theN(R, R.wide)} is more spread out than ${theN(R, 1 - R.wide)}` : R.c.vary(theN(R, R.wide), theN(R, 1 - R.wide))}.`;
  const centreT = R => `${R.hiC < 0 ? R.own ? "The centres are about the same" : R.c.same(R.names[0], R.names[1]) : R.own ? `${theN(R, R.hiC)} is usually higher than ${theN(R, 1 - R.hiC)}` : R.c.cmp(theN(R, R.hiC), theN(R, 1 - R.hiC))}.`;
  function stepsPair(add, R, set){
    const [P, Q] = R.P, N = R.names, c = R.c, stem = R.disp === "stem";
    add("data", "The data", `${R.title}. ${stem ? `One stem in the middle serves both: ${N[0]} on the left and ${N[1]} on the right.` : "Both are on the same scale, so we can compare them fairly."}`, { dur:1500, w:[SENT(`${htm(N[0])}: ${listT(P.s, 12)}`), SENT(`${htm(N[1])}: ${listT(Q.s, 12)}`)] });
    if(set.pred) add("pcentre", "First, the centre", "Which one is usually higher? Look at where the values are, not at the highest one.", { live:true });
    add("centre", "Compare the centres", `The medians are ${vs(P.med)} and ${vs(Q.med)}, and the means are ${abt(P.mean)}${ns(P.mean)} and ${abt(Q.mean)}${ns(Q.mean)}. ${centreT(R)}`, { dur:1300, dyn:"pcentre", w:[SENT(`medians: ${NUM(vs(P.med))} and ${NUM(vs(Q.med))}`), press(divT(P)), press(divT(Q))] });
    if(set.pred) add("pspread", "Next, the spread", "Which one varies more?", { live:true });
    add("spread", "Compare the spreads", spreadT(R), { dur:1300, dyn:"pspread", w:[`${vs(P.hi)} ${MINUS} ${vs(P.lo)} = ${vs(P.range)}`, `${vs(Q.hi)} ${MINUS} ${vs(Q.lo)} = ${vs(Q.range)}`] });
    add("four", "All four, side by side", `${R.hiC < 0 ? "The centres are about the same" : "The centres are different"}, ${R.wide < 0 ? (R.hiC < 0 ? "and so are the spreads" : "but the spreads are about the same") : R.hiC < 0 ? "but the spreads are not" : "and so are the spreads"}. To compare two datasets, we need to talk about both.`, { dur:900, w:[SENT(`ranges: ${NUM(vs(P.range))} and ${NUM(vs(Q.range))}`)] });
    if(R.own){ add("say", "Say it in a sentence", `${centreT(R)} ${spreadT(R)} What could explain that?`, { dur:800, w:[ANSL(htm(centreT(R).replace(/\.$/, "")))] }); return; }
    if(set.pred) add("pick", "Which would you choose?", `${R.need} Choose the best argument.`, { live:true });
    const rt = R.args.filter(a => a[1] === 1).map(a => a[0]);
    add("say", R.kind === "both" ? "It depends on what matters more" : "What we conclude", R.kind === "both" ? `There are two good arguments. ${rt[0]}. Or ${rt[1]}. Say which matters more to you, and use the data to back it up.` : `${rt[0]}. ${R.kind === "centre" ? "The spreads are about the same, so the centre decides it." : "The centres are about the same, so the spread decides it."}`, { dur:800, dyn:"pick", w:rt.map(t => ANSL(htm(t))) });
    add("live", "Your turn: compare two", "New data each time. Centre first, then spread.", { live:true, dur:600 });
  }

  /* ---------------- tab 3: everyone or some? ---------------- */
  const NEARO = [["Close, but probably not exactly the same", 1], ["Exactly the same", "Different people are picked each time, so the mean of a sample moves about."], ["It could be anything at all", "They were picked at random, so most samples are a fair mix."]];
  const WHOO = R => [["Too low", R.gm < R.mean ? 1 : `They are higher than most of the school, so it is too high.`], ["About right", `Ten is the same size as before, but these ten are not a fair mix of the school.`], ["Too high", R.gm > R.mean ? 1 : `They are lower than most of the school, so it is too low.`]];
  const GN = 20;
  const smStats = (R, n) => { const L = Array.from({ length:n }, (_, k) => smMean(R, k)); return { L, lo:minOf(L), hi:maxOf(L), near:L.filter(x => Math.abs(x - R.mean) <= R.tol + 1e-9).length }; };
  function stepsSchool(add, R, set){
    const c = R.c, own = R.own, sz = R.size, m = `${abt(R.mean)}${ns(R.mean)}`, s0 = smMean(R, 0), d = r10(Math.abs(s0 - R.mean)), G20 = smStats(R, GN), all = own ? `all ${R.n} values` : "all 120 students", one = own ? "value" : "student", W = own ? "our own data" : "the school";
    add("school", own ? "The whole group" : "The population: the whole school", own ? `${R.title}. Here our ${R.n} values are the whole group we want to know about. That is called the population.` : `A made-up school has 120 students, and we want to know about this: ${lc1(c.title)}. The whole group we want to know about is called the population.`, { dur:1200, w:[SENT(`population: ${R.n}`)] });
    add("census", "A census: ask everyone", `${own ? "Use every value" : "Ask every student"}, and we get the true mean: ${m}${c.u ? " " + c.u : ""}. ${own ? "" : "But asking 120 people takes a long time. "}A census collects data from everyone in the population.`, { dur:2600, w:[SENT("census: everyone"), press(divT(R))] });
    add("sample", `A sample: ask ${sz}`, `Pick ${sz} at random, so that every ${one} has the same chance. A sample is part of the population. The mean of this sample is ${ns(s0)}.`, { dur:2200, w:[SENT(`sample: ${sz} of ${R.n}`), SENT(`sample mean: ${NUM(ns(s0))}`)] });
    if(set.pred) add("pnear", "What about the next sample?", `If we pick another ${sz}, how will its mean compare with the true mean, ${m}?`, { live:true });
    add("more", "Take more samples", `This sample was ${d < .05 ? "right on the true mean, but the next one may not be" : `${ns(d)} too ${s0 > R.mean ? "high" : "low"}`}. Pick more samples of ${sz}, and watch where their means land.`, { live:true, dur:900, dyn:"pnear" });
    add("gather", "They gather around the true mean", `Here are ${GN} samples. Their means go from ${ns(G20.lo)} to ${ns(G20.hi)}, and ${G20.near} of the ${GN} are within ${ns(R.tol)} of the true mean. One sample gives a good estimate, but not an exact answer.`, { dur:1600, w:[SENT(`${GN} samples: ${NUM(ns(G20.lo))} to ${NUM(ns(G20.hi))}`), ANSL("a sample gives an estimate")] });
    if(!own){
      if(set.pred) add("pwho", "What if we asked only one group?", `Suppose the ten we ask are ${c.id === "far" ? "" : "all from "}${c.grp}. ${c.who} How will their mean compare with the true mean?`, { live:true });
      add("who", "Who we ask matters", `The mean of these ten is ${ns(R.gm)}, but the true mean is ${m}. They are not a fair mix of the school. A sample has to be picked fairly, so that everyone has the same chance.`, { dur:1700, dyn:"pwho", w:[SENT(`one group only: ${NUM(ns(R.gm))}`)] });
      if(set.pred) add("pwhen", "Census or sample?", "Which would you use for each of these? Think about how many there are, and what we need to know.", { live:true });
      add("when", "When to use each one", "Use a census when the group is small, or when every single answer matters. Use a sample when the group is too big, when asking everyone would cost too much, or when testing uses things up.", { dur:900, dyn:"pwhen", w:[SENT("census: small, or every answer matters"), SENT("sample: too many, too costly, or used up")] });
    }
    add("live", own ? "Your turn: keep sampling" : "Your turn: census or sample?", own ? "Take as many samples as you like. How far from the true mean do they get?" : "Read each one carefully. Who do we want to know about, and who was asked?", { live:true, dur:600 });
  }

  /* ---------------- tab 4: decide ---------------- */
  const ANST = { T:"True", F:"False", C:"We can't tell" };
  function stepsReport(add, R, set){
    const c = R.c;
    add("data", "The report", `${R.need} Here are the data. ${R.how}`, { dur:1400, w:[SENT(R.samp ? `sample: ${R.n} of ${vs(R.N)}` : `census: all ${R.n}`), ...(R.cat ? [] : [press(divT(R)), SENT(`median ${NUM(vs(R.med))}, range ${NUM(vs(R.range))}`)])] });
    R.st.forEach((s, i) => { if(set.pred) add("ps" + i, `Statement ${i + 1}`, "Is it true, is it false, or can't we tell from these data?", { live:true }); add("s" + i, ANST[s.a], `“${s.t}” ${s.ev}`, { dur:900, dyn:"ps" + i, w:[SENT(`${i + 1}. ${ANST[s.a].toLowerCase()}`)] }); });
    if(set.pred) add("pdec", "Write our decision", `${R.need} Build the sentence one part at a time.`, { live:true });
    add("dec", "What we decide", `${decT(R, [0, 0, 0])}`, { dur:900, dyn:"pdec", w:[ANSL(htm(`we should ${R.dec[0].L[0][0]}`))] });
    add("live", "Your turn: can we say that?", "New reports each time. Use only what the data tell us.", { live:true, dur:600 });
  }
  const decT = (R, p) => `We should ${R.dec[0].L[p[0]][0]}, because ${R.dec[1].L[p[1]][0]}. ${R.dec[2].L[p[2]][0]}.`;

  /* what the class chose, added to the step that answers it */
  function tipOf(s){
    const R = S.R, V = S.votes, k = s.dyn, v = k ? V[k] : null; if(!k || v == null || (!S.set.pred && !R.own)) return s.tip;
    const add = t => s.tip + " " + t, just = "Just as we said.", opt = o => add(o[1] === 1 ? just : o[1]);
    if(k === "pfold"){ const d = Math.abs(v - R.fold); return add(near(v, R.fold) || stickOut(R.v, v) === R.out ? "That is where we put the line." : `We put the line ${foldT(v)}, and that would leave ${wordN(stickOut(R.v, v))} without a partner.`); }
    if(k === "pshape") return add(v === R.shape ? just : `We said ${SN[v]}. ${R.shape === "sym" ? "Look again: neither side has a long tail." : v === "sym" ? "Look again at the long, low part on one side." : "Follow the tail, not the tall part."}`);
    if(k === "pwhy") return opt(R.why[+v]);
    if(k === "pcentre" || k === "pspread"){ const r = k === "pcentre" ? R.hiC : R.wide; return add(+v === r ? just : +v < 0 ? "We said they were about the same." : `We said ${R.names[+v]}.`); }
    if(k === "pick") return opt(R.args[+v]);
    if(k === "pnear") return opt(NEARO[+v]);
    if(k === "pwho") return opt(WHOO(R)[+v]);
    if(k === "pwhen"){ const L = R.when.map((x, i) => i).filter(i => v[i]), no = L.filter(i => v[i] !== R.when[i].a); return !L.length ? s.tip : add(no.length ? `We had ${no.length === 1 ? "one of them" : `${wordN(no.length)} of them`} the other way round.` : L.length < 4 ? "Ours were right so far." : just); }
    if(/^ps\d$/.test(k)){ const a = R.st[+k[2]].a; return add(v === a ? just : `We said ${v === "C" ? "we can't tell" : TFC[v].toLowerCase()}.`); }
    if(k === "pdec"){ if(v.some(x => x == null)) return s.tip; const no = [0, 1, 2].filter(i => +v[i] !== 0); return add(no.length ? no.map(i => R.dec[i].L[+v[i]][1]).join(" ") : just); }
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
  function axisS(sp, B, xs, o){
    o = o || {}; const u = G.u, m = xs.length, slot = B.w / m, X = v => B.x + slot * (v - xs[0] + .5), fs = Math.min(u * 1.12, slot * .62);
    sp.push(lnS("gy0", [B.x, B.y0], [B.x + B.w, B.y0], COL.ink, { sw:2.6, z:5 }));
    const ev = Math.max(1, Math.ceil(txWmax(xs.map(vs), fs) * 1.15 / slot)); if(!o.words) xs.forEach((v, i) => { if(i % ev) return; sp.push(lnS("tk" + v, [X(v), B.y0], [X(v), B.y0 + u * .3], COL.ink, { sw:1.6, z:5 })); sp.push(mtx("ax" + v, X(v), B.y0 + u * 1.45, vs(v), { fs, pri:8 })); });
    return { X, slot, xs, y0:B.y0, B };
  }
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

  /* which row each dot sits in: the lowest one where it touches nothing. The first list keeps its places when more join. */
  function levels(v, X, r, late){
    const rows = [], out = [], put = L => { L.sort((a, b) => v[a] - v[b] || a - b).forEach(i => { const x = X(v[i]); let j = 0; while((rows[j] || []).some(y => Math.abs(y - x) < r * 2 - .5)) j++; (rows[j] = rows[j] || []).push(x); out[i] = j; }); }, I = v.map((x, i) => i), n = late == null ? v.length : late;
    put(I.filter(i => i < n)); put(I.filter(i => i >= n)); return out;
  }
  const turn = (g, p, th) => { if(!th) return p; const c = Math.cos(th), s = Math.sin(th), dx = p[0] - g.pv[0], dy = p[1] - g.pv[1]; return [g.pv[0] + dx * c - dy * s, g.pv[1] + dx * s + dy * c]; };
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

  const GA = ["#2563eb", "#a16207"], GD = ["#1d4ed8", "#854d0e"], GF = ["#dbeafe", "#fef3c7"], OUTC = "#db2777";

  /* =====================================================================
     TAB 1: the shape. Fold it, or turn a stem-and-leaf plot on its side.
     ===================================================================== */
  /* a stem-and-leaf plot that can be turned: th goes from 0 to a quarter turn to the left */
  function stemS(sp, A, R, th, own){
    const u = G.u, n = R.rows.length, most = maxOf(R.pc), top = A.y + u * 3, bot = A.y + A.h - u * 2.6, H = bot - top, W = A.w - u * 2, sw = u * 2.6, rh = Math.min(H / n, W / n, u * 3.1), lw = Math.min((W - sw) / (most + .6), (H - sw) / (most + .6), u * 1.7), fs = Math.min(rh * .7, lw * 1.15, u * 1.5), cx = A.x + A.w / 2, cy = (top + bot) / 2, w0 = sw + most * lw, h0 = rh * n;
    const c = Math.cos(th), s = Math.sin(th), T = (x, y) => { const dx = x - w0 / 2, dy = y - h0 / 2; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }, deg = th * 180 / Math.PI, g = { k:"stem", at:[], th, T, w0, h0, sw, lw, rh, n, cx, cy };
    const tx = (k, x, y, t, o) => { const p = T(x, y); sp.push(mtx(k, p[0], p[1] + fs * .35, t, Object.assign({ fs, rot:deg, rx:p[0], ry:p[1], own, pri:8 }, o))); return p; };
    const a = T(sw, 0), b = T(sw, h0); sp.push(lnS("ay", a, b, COL.ink, { sw:2.6, z:5, own }));
    let p = 0; R.rows.forEach((row, i) => { const y = rh * (i + .5); tx("st" + i, sw - u * 1.05, y, String(R.st0 + i), { c:KD[0] }); row.forEach((v, j) => { const q = tx("d" + p, sw + lw * (j + .6), y, String(v % 10), { c:COL.ink, z:7 }); g.at.push({ x:q[0], y:q[1], r:fs * .6 }); p++; }); });
    const e0 = R.s[Math.min(2, R.n - 1)], kt = `Key: ${Math.floor(e0 / 10)} | ${e0 % 10} means ${e0}${R.c.u ? " " + (e0 === 1 ? R.c.u.replace(/s$/, "") : R.c.u) : ""}`; sp.push(uit("kt", A.x + A.w / 2, A.y + A.h - u * 1.25, kt, { fs:fitW([kt], A.w * .5, u, "ui", 7), c:COL.line, own, o:own ? Math.max(0, Math.abs(1 - 2 * clamp(th / (-Math.PI / 2), 0, 1)) * 4 - 3) : 1 })); return g;
  }
  /* the outline: a smooth curve just above the tops */
  function outlineS(sp, pts, y0){
    const n = pts.length; if(n < 2) return; const dx = pts[1][0] - pts[0][0], h = pts.map(p => y0 - p[1]), raw = x => { let s = 0, w = 0; for(let j = -2; j < n + 2; j++){ const k = Math.exp(-(((x - pts[0][0] - dx * j) / dx) ** 2) / .95); w += k; s += k * (j >= 0 && j < n ? h[j] : 0); } return s / w; };
    const pk = h.indexOf(maxOf(h)), f = h[pk] / raw(pts[pk][0]), X0 = pts[0][0] - dx * .72, X1 = pts[n - 1][0] + dx * .72, P = []; for(let i = 0; i <= 72; i++){ const x = X0 + (X1 - X0) * i / 72, t = Math.min(1, (x - X0) / (dx * .8), (X1 - x) / (dx * .8)); P.push([x, y0 - (raw(x) * f + G.u * .55) * Math.sin(t * Math.PI / 2)]); }
    const d = "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L"); sp.push(rawS("cv", `<path d="${d}Z" fill="rgba(14,116,144,.10)"/><path d="${d}" fill="none" stroke="#0e7490" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`, 12)); return P;
  }
  function sc1(k){
    const live = ST[k].id === "live", L = live ? live1() : null, R = live ? L.R : S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u, V = S.votes, sh = R.shape; titleS(sp, A, R.title, R.src);
    const named = id === "shape" || id === "pwhy" || id === "why" || (live && L.done);
    if(R.kind === "stem"){
      const q = -Math.PI / 2, th = id === "data" ? 0 : id === "turn" ? q * G.e : q, g = stemS(sp, A, R, th, id === "turn"); G.tg = g;
      if(named){ const y0 = g.T(g.sw, 0)[1] - 1, pts = R.pc.map((c, i) => [g.T(g.sw, g.rh * (i + .5))[0], g.T(g.sw + g.lw * (c ? c + .1 : 0), 0)[1]]); tailS(sp, A, R, pts, y0, outlineS(sp, pts, y0)); }
      return sp;
    }
    const g = graphS(sp, A, R, { cells:true }), f = R.fold, lo = R.lo, hi = R.hi; G.tg = g; const top = A.y + u * 4.6;
    if(id === "data"){ let p = 0; sp.forEach(s => { if(/^d\d/.test(s.k)){ s.dl = .02 + .7 * p / R.n; s.ds = .28; p++; } }); }
    if(id === "pfold"){ const v = V.pfold == null ? lo : +V.pfold, x = g.X(v); sp.push(lnS("fl", [x, top], [x, g.y0], PK, { sw:3.2, dash:"9 6", z:14 })); sp.push(Object.assign(hdlS("fh", [x, top], PK), { z:15 })); }
    if(id === "fold"){
      /* the shorter side goes over the longer one */
      const left = f - lo <= hi - f, m = new Map(); R.xs.forEach(x => m.set(x, R.tally.get(x) || 0)); const seen = {}, x = g.X(f); let p = 0;
      sp.push(lnS("fm", [x, top], [x, g.y0], COL.ink, { sw:2.6, dash:"9 6", z:14, dl:0, ds:.2 })); pillS(sp, "fp", x, top - u * .2, "fold", { c:COL.line, tc:COL.ink, fs:u });
      R.s.forEach(v => { const j = seen[v] = (seen[v] || 0) + 1, y = r10(2 * f - v), mate = near(y, v) || (m.get(y) || 0) >= j, mv = left ? v < f - 1e-9 : v > f + 1e-9, s = sp.find(z => z.k === "d" + p); p++; const c = G.e < .8 ? HB : mate ? OKC : OUTC; if(s.t === "dot"){ s.c = c; if(mv){ s.x = g.X(y); s.z = 5; } } else { s.fill = c; if(mv){ s.x += g.X(y) - g.X(v); s.z = 2; } } if(mv){ s.dl = .15; s.ds = .65; } });
      return sp;
    }
    if(named){ const pts = R.xs.map(x => [g.X(x), g.topOf(x)]); tailS(sp, A, R, pts, g.y0, outlineS(sp, pts, g.y0)); }
    return sp;
  }
  /* the tail, or the two matching sides */
  function tailS(sp, A, R, pts, y0, P){
    const u = G.u, sh = R.shape, n = pts.length, t1 = R.top1, y = A.y + u * 3.1; if(sh === "sym"){ const x = (pts[0][0] + pts[n - 1][0]) / 2; sp.push(lnS("ml", [x, y + u * .6], [x, y0], "#0e7490", { sw:2, dash:"6 6", z:11 })); pillS(sp, "tp", x, y, "about the same on both sides", { c:"#0e7490", fs:fitW(["about the same on both sides"], A.w * .8, u * 1.05, "ui", 7.5) }); return; }
    const a = pts[t1], e = sh === "pos" ? pts[n - 1] : pts[0], x1 = a[0] + (e[0] - a[0]) * .46, yy = Math.min(...P.filter(p => sh === "pos" ? p[0] >= x1 : p[0] <= x1).map(p => p[1])) - u * 1.1; sp.push({ t:"arw", k:"ta", x1, y1:yy, x2:e[0], y2:yy, c:"#0e7490", o:1, z:13, dl:.4, ds:.4 }); pillS(sp, "tp", (x1 + e[0]) / 2, yy - u * 1.3, "tail", { c:"#0e7490", fs:u * 1.1, dl:.4, ds:.4 });
  }
  function live1(){ if(!S.live || S.live.tab !== 1) S.live = freshShape(null); return S.live; }
  function freshShape(L0){ const w = S.set.k5, d = w === "mix" ? pick(["dot", "col", "stem"]) : w, q = makeShape(pick(["sym", "pos", "neg"]), d) || DEFQ[1](); return { tab:1, q, R:derive(q), wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  /* =====================================================================
     TAB 2: two plots on one scale, or a back-to-back stem-and-leaf plot
     ===================================================================== */
  function pairS(sp, A, R, m){
    const u = G.u, ax = R.ax, y1 = A.y + A.h - u * (G.wide ? 3.3 : 2.4), top = A.y + u * 2.4, Hr = (y1 - top) / 2, x1 = A.x + u * .8, x2 = A.x + A.w - u * .8, sl = (x2 - x1) / ((ax.b - ax.a) / ax.st + 1), X = v => x1 + sl * ((v - ax.a) / ax.st + .5), below = u * 1.9, over = u * 2.1, dh = Hr - below - over, all = R.P.map(p => p.v);
    let r = Math.min(u * .85, R.own ? 99 : sl * .46); for(let i = 0; i < 40; i++){ const lv = all.map(v => maxOf(levels(v, X, r)) + 1); if(maxOf(lv) * 2.1 * r <= dh || r < 2.4) break; r *= .93; }
    const g = { X, r, sl, rows:[], x1, x2 }, span = ax.b - ax.a, step = [1, 2, 5, 10, 20, 50, 100, 200].map(q => r10(q * ax.st)).find(q => q / ax.st * sl >= txW(vs(ax.b), u * 1.1, "mt") + u * .5) || span;
    for(let v = Math.ceil(ax.a / step - 1e-9) * step; v <= ax.b + 1e-9; v = r10(v + step)){ sp.push(lnS("gl" + v, [X(v), top + over * .5], [X(v), y1], "#e2e8f0", { sw:1.2, z:0 })); sp.push(mtx("ax" + v, X(v), y1 + u * 1.35, vs(v), { fs:u * 1.08, pri:8 })); }
    R.P.forEach((p, i) => { const yb = top + Hr * (i + 1) - below, lv = levels(p.v, X, r), at = []; sp.push(lnS("bl" + i, [x1, yb], [x2, yb], COL.ink, { sw:2.4, z:4 })); const nm = R.names[i], nf = fitW([nm], A.w * .36, u * 1.08, "ui", 7.5); 
      p.v.forEach((x, j) => { const e = { t:"dot", k:`p${i}_${j}`, x:X(x), y:yb - r * (2.1 * lv[j] + 1) - 1.5, r, c:GA[i], o:1, z:8 }; at.push(e); sp.push(e); }); g.rows.push({ yb, at, top:yb - dh - over * .5, i, nm, nf }); sp.push(lnS("sp" + i, [x1, yb + below], [x2, yb + below], i ? COL.ink : "#cbd5e1", { sw:i ? 0 : 1.4, dash:i ? null : "3 5", z:0, o:i ? 0 : 1 })); });
    /* the names sit on the side with more room */
    g.rows.forEach((w, i) => { const p = R.P[i], left = p.lo - ax.a >= ax.b - p.hi, wd = txW(w.nm, w.nf, "ui"); const x = left ? x1 : x2; sp.push(uit("nm" + i, x, w.top + u * .35, w.nm, { fs:w.nf, a:left ? "start" : "end", c:GD[i], pri:9 })); w.nx = left ? [x1, x1 + wd] : [x2 - wd, x2]; });
    if(m && m.centre) g.rows.forEach((w, i) => { const p = R.P[i], x = X(p.med), t = `median ${vs(p.med)}`, fs = u * 1.02, hw = txW(t, fs, "ui") / 2 + u * .6; let px = clamp(x, x1 + hw, x2 - hw); if(px - hw < w.nx[1] && px + hw > w.nx[0]) px = w.nx[0] <= x1 + 1 ? w.nx[1] + hw + u * .3 : w.nx[0] - hw - u * .3; sp.push(lnS("md" + i, [x, w.top + u * .7], [x, w.yb], MEDC, { sw:2.8, dash:"8 5", z:11 })); pillS(sp, "mp" + i, px, w.top, t, { c:MEDC, fs }); if(m.mean){ const q = X(p.mean), y = w.yb + 1.5; sp.push(pgS("tr" + i, [[q, y], [q + u * .62, y + u * .95], [q - u * .62, y + u * .95]], { fill:MEANC, c:"#fff", sw:1, z:7 })); pillS(sp, "mt" + i, q + (q > (x1 + x2) / 2 ? -1 : 1) * u * .95, y + u * .92, `mean ${eqOf(p.mean) === "≈" ? "≈ " : ""}${ns(p.mean)}`, { a:q > (x1 + x2) / 2 ? "end" : "start", c:MEANC, fs:u * .92 }); } });
    if(m && m.spread) g.rows.forEach((w, i) => { const p = R.P[i], a = X(p.lo), b = X(p.hi), y = w.yb + u * .95, t = `range ${vs(p.range)}`, fs = u * .98, tw = txW(t, fs, "ui") + u; dbl(sp, "rg" + i, a, y, b, y, RNGC); const room = b - a > tw + u * 2, right = b + u * .5 + tw < A.x + A.w; pillS(sp, "rp" + i, room ? (a + b) / 2 : right ? b + u * .5 + tw / 2 : a - u * .5 - tw / 2, y, t, { c:RNGC, fs }); });
    return g;
  }
  function backS(sp, A, R, m){
    const u = G.u, n = R.nr, most = maxOf(R.P.map(p => maxOf(p.rows.map(r => r.length)))), top = A.y + u * 5.6, bot = A.y + A.h - u * 2.6, rh = Math.min((bot - top) / n, u * 2.7), sw = u * 3, lw = Math.min((A.w / 2 - sw / 2 - u * .6) / (most + .5), u * 1.7), fs = Math.min(rh * .74, lw * 1.12, u * 1.45), cx = A.x + A.w / 2, y0 = top + ((bot - top) - rh * n) / 2, g = { rows:[] };
    [-1, 1].forEach((s, i) => sp.push(lnS("sl" + i, [cx + s * sw / 2, y0 - u * .2], [cx + s * sw / 2, y0 + rh * n + u * .2], COL.ink, { sw:2.4, z:5 }))); for(let i = 0; i < n; i++) sp.push(mtx("st" + i, cx, y0 + rh * (i + .5) + fs * .35, String(R.st0 + i), { fs, c:COL.ink, pri:9 }));
    R.P.forEach((p, q) => { const s = q ? 1 : -1, at = []; let j = 0; p.rows.forEach((row, i) => row.forEach((v, z) => { const x = cx + s * (sw / 2 + lw * (z + .62)), y = y0 + rh * (i + .5); at.push({ x, y }); sp.push(mtx(`p${q}_${j}`, x, y + fs * .35, String(v % 10), { fs, c:GD[q], z:8, pri:8 })); j++; })); const hx = cx + s * (A.w / 4 + sw / 4); sp.push(uit("nm" + q, hx, A.y + u * 3, R.names[q], { fs:fitW([R.names[q]], A.w * .42, u * 1.1, "ui", 7.5), c:GD[q], pri:9 }));
      const ring = (i, c) => { const e = at[i]; sp.push(rcS(`r${q}_${i}`, e.x - fs * .52, e.y - fs * .62, fs * 1.04, fs * 1.24, { rx:fs * .3, fill:c === MEDC ? "rgba(34,197,94,.16)" : "rgba(124,58,237,.12)", c, sw:2.6, z:7 })); }; const L = [];
      if(m && m.centre){ midsOf(p.n).forEach(i => ring(i, MEDC)); L.push([`median ${vs(p.med)}`, MEDC]); if(m.mean) L.push([`mean ${eqOf(p.mean) === "≈" ? "≈ " : ""}${ns(p.mean)}`, MEANC]); } if(m && m.spread){ ring(0, RNGC); ring(p.n - 1, RNGC); L.push([`range ${vs(p.range)}`, RNGC]); }
      const pf = Math.min(u * .98, (A.w * .46) / Math.max(.01, sum(L.map(l => txW(l[0], 1, "ui") + 1.3)))), ww = L.map(l => txW(l[0], pf, "ui") + pf * .9), tot = sum(ww) + pf * .4 * (L.length - 1); let x = hx - tot / 2; L.forEach((l, i) => { pillS(sp, `hp${q}${l[1] === MEDC ? "d" : l[1] === MEANC ? "n" : "r"}`, x + ww[i] / 2, A.y + u * 4.6, l[0], { c:l[1], fs:pf }); x += ww[i] + pf * .4; }); g.rows.push({ at }); });
    const e0 = R.P[1].s[0], kt = `Key: ${Math.floor(e0 / 10)} | ${e0 % 10} means ${e0}${R.c.u ? " " + R.c.u : ""}`; sp.push(uit("kt", G.wide ? A.x + A.w * .22 : cx, A.y + A.h - u * 1.1, kt, { fs:fitW([kt], A.w * .42, u * .95, "ui", 7), c:COL.line })); return g;
  }
  function sc2(k){
    const live = ST[k].id === "live", L = live ? live2() : null, R = live ? L.R : S.R, id = ST[k].id, sp = [], A = plotA(); titleS(sp, A, R.title, R.src);
    const m = live ? { centre:L.stage > 0, mean:false, spread:L.stage > 1 } : { centre:["centre", "four", "pick", "say"].includes(id), mean:id === "centre", spread:["spread", "four", "pick", "say"].includes(id) };
    G.pg = (R.disp === "stem" ? backS : pairS)(sp, A, R, m); if(id === "data") sp.forEach(s => { const q = /^p(\d)_(\d+)$/.exec(s.k); if(q){ s.dl = .02 + .35 * q[1] + .35 * q[2] / R.P[+q[1]].n; s.ds = .28; } }); return sp;
  }
  function live2(){ if(!S.live || S.live.tab !== 2) S.live = freshPair(null); return S.live; }
  function freshPair(L0){ const q = makePair(pick(["centre", "spread", "both"]), dispOf(2, S.set)) || DEFQ[2](); return { tab:2, q, R:derive(q), stage:0, wrong:[], msg:"", bad:0, n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  /* =====================================================================
     TAB 3: the population at the top, what we found out below it on a ruler
     ===================================================================== */
  function popGeo(A, R){
    const u = G.u, own = R.own, ph = u * 2, th = u * 1.5, y0 = A.y + A.h - ph - th - u * (G.wide ? 3.1 : 2), gt = A.y + u * 2.1, gh = (y0 - gt) * (own ? .34 : .47), cols = own ? Math.min(R.n, Math.max(8, Math.ceil(R.n / 2))) : [15, 20, 24, 30].sort((a, b) => Math.min((A.w - u) / b, gh / (120 / b)) - Math.min((A.w - u) / a, gh / (120 / a)))[0], nr = Math.ceil(R.n / cols), cell = Math.min((A.w - u) / cols, gh / nr, own ? u * 3.2 : 99), gx = A.x + A.w / 2 - cell * cols / 2;
    const st = own ? (R.v.every(isInt) ? 1 : .1) : 1, ax = { a:own ? r10(Math.max(0, R.lo - Math.max(st, Math.ceil(R.range * .05 / st) * st))) : R.lo0, b:own ? r10(R.hi + Math.max(st, Math.ceil(R.range * .05 / st) * st)) : R.hi0, st }, x1 = A.x + u * .5, x2 = A.x + A.w - u * .5, cnt = (ax.b - ax.a) / st + 1, pad = own ? u * 1.1 : (x2 - x1) / cnt / 2, s = (x2 - x1 - pad * 2) / (ax.b - ax.a), gb = gt + cell * nr, yT = gb + u * 2.6, H = Math.max(u * 3, y0 - yT);
    const g = { A, ax, ph, th, y0, x1, x2, pad, s, slot:st * s, X:v => x1 + pad + (v - ax.a) * s, cell, cols, gx, gt, gb, yT, H, P:i => [gx + cell * (i % cols + .5), gt + cell * (Math.floor(i / cols) + .5)] };
    if(own){ let r = Math.min(u * .7, cell * .3); for(let i = 0; i < 40; i++){ if((maxOf(levels(R.v, g.X, r)) + 1) * 2.1 * r <= H || r < 2.2) break; r *= .92; } g.r = r; } else { const mx = Math.max(...R.tally.values()); let r = u * .62; for(let i = 0; i < 60; i++){ const m = Math.max(1, Math.floor(g.slot * .92 / (2.1 * r))); if(Math.ceil(mx / m) * 2.1 * r <= H || r < 1.6) break; r *= .95; } g.r = r; g.m = Math.max(1, Math.floor(g.slot * .92 / (2.1 * r))); }
    return g;
  }
  /* where the dots of these people land */
  function pile(g, R, I){ const out = {}; if(R.own){ const L = levels(I.map(i => R.v[i]), g.X, g.r); I.forEach((i, k) => { out[i] = [g.X(R.v[i]), g.y0 - g.r * (2.1 * L[k] + 1) - 1.5]; }); return out; } const seen = {}, tot = {}; I.forEach(i => { tot[R.v[i]] = (tot[R.v[i]] || 0) + 1; }); I.forEach(i => { const x = R.v[i], j = seen[x] = (seen[x] || 0) + 1, row = Math.floor((j - 1) / g.m), c = (j - 1) % g.m, inRow = Math.min(g.m, tot[x] - row * g.m); out[i] = [g.X(x) + (c - (inRow - 1) / 2) * g.r * 2.1, g.y0 - g.r * (2.1 * row + 1) - 1.5]; }); return out; }
  function peopleS(sp, g, R, col, num){
    const s = g.cell; if(R.own){ R.v.forEach((x, i) => { const [px, py] = g.P(i), c = col(i), fs = Math.min(s * .42, s * .8 / txW(vs(x), 1, "mt")); sp.push(rcS("ti" + i, px - s * .45, py - s * .42, s * .9, s * .84, { rx:6, fill:c ? c : "#f1f5f9", c:c || "#94a3b8", sw:1.6, z:4 })); sp.push(mtx("tn" + i, px, py + fs * .35, vs(x), { fs, c:c ? "#fff" : COL.line, z:5, pri:4 })); }); return; }
    let h = ""; const f = v => v.toFixed(1), nt = s >= 21; for(let i = 0; i < R.n; i++){ const [px, py] = g.P(i), c = col(i) || "#cbd5e1", hr = s * .17; h += `<circle cx="${f(px)}" cy="${f(py - s * .27)}" r="${f(hr)}" fill="${c}"/><path d="M${f(px - s * .34)} ${f(py + s * .45)}V${f(py + s * .16)}Q${f(px - s * .34)} ${f(py - s * .06)} ${f(px)} ${f(py - s * .06)}Q${f(px + s * .34)} ${f(py - s * .06)} ${f(px + s * .34)} ${f(py + s * .16)}V${f(py + s * .45)}Z" fill="${c}"/>${nt && num && num(i) ? `<text x="${f(px)}" y="${f(py + s * .37)}" font-size="${f(s * .4)}" text-anchor="middle" class="mt" fill="#fff" font-weight="700">${R.v[i]}</text>` : ""}`; } sp.push(rawS("ppl", h, 4));
  }
  /* the mean of a sample, from above */
  function smpS(sp, g, v, t, o){ o = o || {}; const u = G.u, x = g.X(v); sp.push(lnS("sml", [x, g.gb + u * 1.6], [x, g.y0], PK, { sw:2.8, dash:"8 5", z:12, dl:o.dl, ds:o.ds })); pillS(sp, "smp", x, g.gb + u * 1.2, t, { c:PK, fs:fitW([t], g.A.w * .7, u * 1.05, "ui", 7.5), dl:o.dl, ds:o.ds }); }
  const nSamp = () => (S.votes.samp || 1);
  function sc3(k){
    const R = S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u; const words = id === "pwhen" || id === "when" || (id === "live" && !R.own); titleS(sp, A, words ? "Census or sample?" : R.title, words ? null : R.src); if(words) return sp;
    const g = popGeo(A, R), I = R.v.map((x, i) => i), one = id === "who" || id === "pwho", many = id === "more" || id === "gather" || id === "live", n = id === "gather" ? Math.max(GN, nSamp()) : nSamp(), cur = one ? R.grp : id === "sample" || id === "pnear" ? sampleOf(R, 0) : many ? sampleOf(R, n - 1) : null, on = new Set(cur || (id === "census" ? I : [])); G.sg = g;
    peopleS(sp, g, R, i => !on.has(i) ? null : cur ? PK : HB, i => on.has(i)); rulerS(sp, g, {});
    if(id !== "school") meanTS(sp, g, R.mean, "true mean");
    /* the dots wait behind the people they belong to */
    const show = id === "census" ? I : one && id === "who" ? R.grp : !many && cur && id !== "pwho" ? cur : [], at = pile(g, R, show), set = new Set(show); I.forEach(i => { const p = set.has(i) ? at[i] : g.P(i), z = show.indexOf(i); sp.push(Object.assign({ t:"dot", k:"d" + i, x:p[0], y:p[1], r:g.r, c:cur && set.has(i) ? PK : HB, o:set.has(i) ? 1 : 0, z:9 }, set.has(i) ? { dl:.04 + .55 * z / show.length, ds:.36 } : null)); });
    if(id === "sample" || id === "pnear") smpS(sp, g, smMean(R, 0), `sample mean ${ns(smMean(R, 0))}`, { dl:.6, ds:.35 }); if(id === "who") smpS(sp, g, R.gm, `mean of these ten ${ns(R.gm)}`, { dl:.6, ds:.35 });
    if(many){ const L = Array.from({ length:n }, (_, j) => smMean(R, j)), rr = Math.min(Math.max(3.7, u * .36), g.H / 2.1 / 6); let r = rr, lv = levels(L, g.X, r); while((maxOf(lv) + 1) * 2.1 * r > g.H && r > 1.7){ r *= .93; lv = levels(L, g.X, r); } L.forEach((x, j) => sp.push(Object.assign({ t:"dot", k:"m" + j, x:g.X(x), y:g.y0 - r * (2.1 * lv[j] + 1) - 1.5, r, c:j === n - 1 && id !== "gather" ? PK : "#9d174d", o:1, z:10 }, id === "gather" ? { dl:.05 + .7 * j / n, ds:.25 } : null)));
      if(id !== "gather") smpS(sp, g, L[n - 1], `sample ${n}: mean ${ns(L[n - 1])}`); else { const a = g.X(R.mean - R.tol), b = g.X(R.mean + R.tol); sp.push(rcS("bd", a, g.yT - u * .4, b - a, g.y0 - g.yT + u * .4, { rx:6, fill:"rgba(234,88,12,.10)", c:"none", z:2 })); pillS(sp, "bp", g.X(R.mean), g.gb + u * 1.2, `the means of ${n} samples`, { c:"#9d174d", fs:u * 1.02 }); } }
    return sp;
  }
  function meanTS(sp, g, v, w){ meanS(sp, g, v, { t:`${w} ${eqOf(v) === "≈" ? "≈ " : ""}${ns(v)}` }); }
  function live3(){ if(!S.live || S.live.tab !== 3) S.live = freshCS(null); return S.live; }
  function freshCS(L0){ const was = L0 ? L0.used : [], pool = CSI.map((x, i) => i).filter(i => !was.includes(i)), i = pick(pool.length ? pool : CSI.map((x, j) => j)); return { tab:3, i, used:pool.length ? was.concat(i) : [i], wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  /* =====================================================================
     TAB 4: the report
     ===================================================================== */
  function catS(sp, A, R, on){
    const u = G.u, m = R.f.length, l = u * 3.6, B = { x:A.x + l, w:A.w - l - u * .8, y0:A.y + A.h - u * 3.6 }, top = A.y + u * 3.6, sl = B.w / m, sc = niceScale(R.top, 7), uh = (B.y0 - top) / Math.max(sc.top, R.top), cw = Math.min(sl * .66, u * 5.6), Y = v => B.y0 - v * uh, fs = fitW(R.c.cats, sl * .94, u * 1.1, "ui", 7);
    ticks(sc).forEach(v => { if(!isInt(v)) return; sp.push(lnS("gl" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2.4, z:v ? 0 : 5 })); sp.push(mtx("gy" + v, B.x - u * .5, Y(v) + u * .32, vs(v), { fs:Math.min(u * .95, uh * sc.step * .9), a:"end", c:COL.line })); }); const t = `Number of ${R.c.who}`, yy = (B.y0 + top) / 2; sp.push(uit("gY", A.x + u * .9, yy, t, { fs:fitW([t], B.y0 - top, u * .9, "ui", 7), rot:-90, rx:A.x + u * .9, ry:yy, c:COL.line })); sp.push(lnS("ay", [B.x, top - u * .2], [B.x, B.y0], COL.ink, { sw:2.2, z:5 }));
    R.f.forEach((v, i) => { const x = B.x + sl * (i + .5), hit = on && on.includes(i); sp.push(rcS("c" + i, x - cw / 2, Y(v), cw, B.y0 - Y(v), { rx:2, fill:KC[i % 6], c:hit ? COL.ink : "none", sw:hit ? 3 : 0, o:on && !hit ? .35 : 1, z:3 })); sp.push(uit("cn" + i, x, B.y0 + u * 1.35, R.c.cats[i], { fs, c:KD[i % 6], pri:9 })); if(hit) pillS(sp, "cv" + i, x, Y(v) - u * 1.05, String(v), { c:KD[i % 6], fs:u * 1.05 }); });
    sp.push(uit("gX", B.x + B.w / 2, B.y0 + u * 2.7, R.c.x, { fs:u * .92, c:COL.line }));
  }
  function sc4(k){
    const live = ST[k].id === "live", L = live ? live4() : null, R = live ? L.R : S.R, id = ST[k].id, sp = [], A = plotA(), u = G.u; titleS(sp, A, R.title, R.src); const s = live ? L.done ? R.st[L.i] : null : /^s\d$/.test(id) ? R.st[+id[1]] : null, dec = id === "dec";
    if(R.cat){ catS(sp, A, R, s ? s.m : dec ? [R.top1] : null); return sp; }
    const D = Object.assign({}, R, { kind:"dot" }), ov = s && s.over != null || dec ? (dec ? R.c.lim : s.over) : null, on = ov != null ? new Set(R.s.map((x, p) => p).filter(p => (R.s[p] > ov) !== !!(s && s.inv))) : null, g = graphS(sp, A, D, { on });
    if(id === "data"){ let p = 0; sp.forEach(z => { if(/^d\d/.test(z.k)){ z.dl = .02 + .7 * p / R.n; z.ds = .28; p++; } }); }
    if(ov != null){ const x = (g.X(ov) + g.X(ov + 1)) / 2; sp.push(lnS("lim", [x, g.bandY + u * .6], [x, g.y0], COL.ink, { sw:2.6, dash:"8 6", z:12 })); const N = on.size, t = s && s.inv ? `${N} ${N === 1 ? "is" : "are"} ${ov} or less` : `${N} ${N === 1 ? "is" : "are"} more than ${ov}`; pillS(sp, "lp", x + (s && s.inv ? 0 : u * .4), g.bandY, t, { a:s && s.inv ? "middle" : "start", c:COL.line, tc:COL.ink, fs:u * 1.02 }); }
    if(s && s.med){ const x = g.X(R.med); sp.push(lnS("mdl", [x, g.bandY + u * .5], [x, g.y0], MEDC, { sw:2.8, dash:"8 5", z:12 })); pillS(sp, "md", x, g.bandY, `median ${vs(R.med)}`, { c:MEDC, fs:u * 1.05 }); }
    if(s && s.rng){ const xa = g.X(R.lo), xb = g.X(R.hi), y = g.bandY + u * .3; sp.push(lnS("r1", [xa, y], [xa, g.topOf(R.lo) - 2], RNGC, { sw:2, dash:"5 5", z:4 })); sp.push(lnS("r2", [xb, y], [xb, g.topOf(R.hi) - 2], RNGC, { sw:2, dash:"5 5", z:4 })); dbl(sp, "rg", xa, y, xb, y, RNGC); pillS(sp, "rp", (xa + xb) / 2, y, `range ${vs(R.range)}`, { c:RNGC, fs:u * 1.05 }); }
    return sp;
  }
  function live4(){ if(!S.live || S.live.tab !== 4) S.live = freshRep(null); return S.live; }
  function freshRep(L0){ const w = S.set.k4, was = L0 ? L0.q.ctx : S.q.ctx; let q = null; for(let i = 0; i < 12; i++){ q = makeReport(w === "mix" ? pick(MIXW[4]) : w) || DEFQ[4](); if(q.ctx !== was) break; } const R = derive(q); return { tab:4, q, R, i:rnd(0, 2), wrong:[], done:false, msg:"", n:L0 ? L0.n : 0, ok:L0 ? L0.ok : 0 }; }

  function sceneAt(k){ if(!S.q || k <= 0 || !ST[k]) return []; const t = S.q.tab, sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : sc4(k); return declutter(HOOK.scene(sp, k)); }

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
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes, u = G.u;
    if(!q || !id || !k) return out;
    const side = (html, cls) => out.push({ key:"side", place:KIND_SIDE, html:cardWrap(html, .9, cls), on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`, note = t => `<div class="ovNote">${t}</div>`, ask = t => `<div class="askQ">${t}</div>`, big = (t, c) => `<div class="ansBox${c ? " " + c : ""}">${t}</div>`, why = t => `<div class="why2">${t}</div>`;
    const stack = (key, L, ord) => `<div class="stackPick">${(ord || orderOf(L.length, key.length + key.charCodeAt(key.length - 1))).map(i => chip("vote", i, htm(L[i]), V[key] != null && String(V[key]) === String(i) ? " on" : "", ` data-key="${key}"`)).join("")}</div>`;
    const verd = (c, t) => `<div class="verdict ${c}">${t}</div>`, eqn = L => `<div class="eqn">${L.map(x => `<div>${x}</div>`).join("")}</div>`, c = R.c, quote = t => `<div class="quote">${htm(t)}</div>`, score = L => L.n ? note(`${L.ok} of ${L.n} right first time`) : "";
    /* where a wide card can go, in place of the graph */
    const at = html => { const so = OVS.side && OVS.side.offsetHeight, A = G.wide ? plotA0() : { x:u * .3, y:u * .3, w:G.W - u * .6, h:G.H - clamp(so ? so + u * .6 : u * 9, 0, G.H * .5) - u * .5 }; out.push({ key:"at", place:KIND_AT, at:{ l:A.x + u * .3, t:A.y + u * 2.3, w:A.w - u * .6, h:A.h - u * 2.6 }, html, on:true }); };
    /* tab 1 */
    if(q.tab === 1){
      const names = (v, L) => `<div class="stackPick">${SHO.map(([k2, t]) => L ? chip("shape", k2, t.replace(/^([^:]+):/, "<b>$1</b>:"), L.done && k2 === L.q.kind ? " ok" : L.wrong.includes(k2) ? " no" : "") : chip("vote", k2, t.replace(/^([^:]+):/, "<b>$1</b>:"), v === k2 ? " on" : "", ' data-key="pshape"')).join("")}</div>`;
      if(id === "data") side(ask(`${R.n} values`) + why("Where is the tall part? Does it stretch out to one side?"));
      else if(id === "turn") side(ask("On its side") + why("Small values on the left, large values on the right."));
      else if(id === "pfold"){ const v = V.pfold; side(ask("Where would you fold it?") + (v != null ? big(cap1(foldT(+v)), "pk") : "") + note("Drag the pink line.")); }
      else if(id === "fold") side(ask(`Folded ${foldT(R.fold)}`) + `<div class="facts2"><div class="y"><b>${R.n - R.out}</b>match</div><div class="n"><b>${R.out}</b>left over</div></div>`);
      else if(id === "pshape") side(ask("What shape is it?") + names(V.pshape));
      else if(id === "shape") side(ask("The shape") + big(cap1(SN[R.shape]), "tl") + why(R.shape === "sym" ? "The two sides are about the same." : `The tail points to the ${R.shape === "pos" ? "larger values: the positive direction" : "smaller values: the negative direction"}.`) + note(R.shape === "sym" ? "No tail on one side only." : "Named for its tail."));
      else if(id === "pwhy") side(ask("Why might it have this shape?") + stack("pwhy", R.why.map(o => o[0])));
      else if(id === "why") side(ask("A reason that fits") + big(htm(R.why[0][0]), "gd") + note("An idea to check, not a fact yet."));
      else if(id === "say") side(ask("The shape of our data") + (V.pshape ? big(cap1(SN[V.pshape]), "pk") + note("That is what we said.") : note("Look for a tail.")));
      else if(id === "live"){ const L = live1(); side(ask("What shape is it?") + names(null, L) + (L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : "") + (L.done ? btns(chip("nextShape", "", "New data", " go")) : "") + score(L)); }
    }
    /* tab 2 */
    if(q.tab === 2){
      const [P, Q] = R.P, N = R.names, three = (key, L, same) => `<div class="stackPick">${[0, 1, -1].map(i => chip(L ? "cmp" : "vote", i, i < 0 ? same : htm(L ? L.R.names[i] : N[i]), !L && V[key] != null && +V[key] === i ? " on" : L && L.wrong.includes(i) ? " no" : "", L ? "" : ` data-key="${key}"`)).join("")}</div>`;
      const table = W => `<table class="dt cmpT"><thead><tr><th></th>${W.names.map((t, i) => `<th class="g${i}">${htm(t)}</th>`).join("")}</tr></thead><tbody>${FOUR.map(f => `<tr class="${{ mean:"mn", med:"md", mode:"mo", range:"ra" }[f]}"><th scope="row">${FN[f]}</th>${W.P.map(p => `<td>${f === "mode" ? p.modes.length > 2 ? `${p.modes.length} modes` : p.modes.length ? p.modes.map(vs).join(", ") : "none" : f === "med" ? vs(p.med) : f === "mean" ? ns(p.mean) : vs(p.range)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      if(id === "data") side(ask(R.own ? "Two lists" : htm(R.need)) + why(R.own ? `${P.n} values and ${Q.n} values` : "What do you notice first?"));
      else if(id === "pcentre") side(ask("Which one is usually higher?") + three("pcentre", null, "About the same"));
      else if(id === "centre") side(ask("The centres") + `<div class="cmp2">${[P, Q].map((p, i) => `<div class="g${i}"><span>${htm(N[i])}</span><p>median<b>${vs(p.med)}</b></p><p>mean<b>${ns(p.mean)}</b></p></div>`).join("")}</div>` + why(htm(centreT(R))));
      else if(id === "pspread") side(ask("Which one varies more?") + three("pspread", null, "About the same"));
      else if(id === "spread") side(ask("The spreads") + `<div class="cmp2">${[P, Q].map((p, i) => `<div class="g${i}"><span>${htm(N[i])}</span><p>range<b>${vs(p.range)}</b></p></div>`).join("")}</div>` + why(R.wide < 0 ? "They vary by about the same amount." : htm(R.own ? `${N[R.wide]} is more spread out.` : `${c.vary(N[R.wide], N[1 - R.wide])}.`)));
      else if(id === "four") side(ask("Side by side") + table(R));
      else if(id === "pick") side(quote(R.need) + stack("pick", R.args.map(a => a[0])));
      else if(id === "say") side(R.own ? ask("In a sentence") + big(htm(centreT(R)), "gd") + why(htm(R.wide < 0 ? "They vary by about the same amount." : `${N[R.wide]} is more spread out.`)) : quote(R.need) + R.args.filter(a => a[1] === 1).map(a => big(htm(a[0]), "gd")).join(R.kind === "both" ? `<div class="orT">or</div>` : "") + (R.kind === "both" ? note("Both can be backed up with these data.") : ""));
      else if(id === "live"){ const L = live2(), W = L.R; side(ask(L.stage === 0 ? "Which one is usually higher?" : L.stage === 1 ? "Which one varies more?" : "Compared") + (L.stage < 2 ? three("", L, "About the same") : table(W)) + (L.msg ? verd(L.stage > 1 || L.good ? "eq" : "ne", htm(L.msg)) : "") + (L.stage > 1 ? btns(chip("nextPair", "", "New data", " go")) : "") + score(L)); }
    }
    /* tab 3 */
    if(q.tab === 3){
      const m = `${eqOf(R.mean) === "≈" ? "≈ " : ""}${ns(R.mean)}`, sz = R.size, defs = `<div class="defs"><div><b>Census</b>data from everyone in the population</div><div><b>Sample</b>data from part of the population</div></div>`;
      if(id === "school") side(ask("The population") + big(R.own ? `${R.n} values` : "120 students", "gp") + why("Everyone we want to know about"));
      else if(id === "census") side(ask("A census") + big(`True mean: ${m}`, "mn") + why("Data from everyone in the population"));
      else if(id === "sample") side(ask(`A sample of ${sz}`) + big(`Sample mean: ${ns(smMean(R, 0))}`, "pk") + why("Data from part of the population, picked at random"));
      else if(id === "pnear") side(ask(`Pick another ${sz}. Its mean will be…`) + stack("pnear", NEARO.map(o => o[0])));
      else if(id === "more" || (id === "live" && R.own)){ const n = nSamp(), s = smStats(R, n); side(ask(`${n} ${n === 1 ? "sample" : "samples"}`) + (n > 1 ? why(`Means from ${ns(s.lo)} to ${ns(s.hi)}`) + note(`${s.near} of ${n} within ${ns(R.tol)} of the true mean, ${m}`) : why(`Its mean is ${ns(s.lo)}. The true mean is ${m}.`)) + (n < 60 ? btns(chip("samp", 1, `Pick another ${sz}`, " go"), chip("samp", 10, "Do it 10 times")) : note("That is plenty of samples.")) + (n > 1 ? btns(chip("samp", 0, "Start again")) : "")); }
      else if(id === "gather"){ const n = Math.max(GN, nSamp()), s = smStats(R, n); side(ask(`${n} samples`) + big(`${s.near} of ${n} within ${ns(R.tol)}`, "mn") + why("Close to the true mean, but not often exactly on it")); }
      else if(id === "pwho") side(ask(`Ask only ${htm(c.grp)}. Their mean will be…`) + stack("pwho", WHOO(R).map(o => o[0]), [0, 1, 2]));
      else if(id === "who") side(ask("Not a fair sample") + big(`These ten: ${ns(R.gm)}`, "pk") + big(`True mean: ${m}`, "mn") + note("Pick at random, so everyone has the same chance."));
      else if(id === "pwhen" || id === "when"){ const D = id === "when", W = V.pwhen || {}; at(`<div class="csT" style="font-size:${clamp(u * 1.02, 12.5, 23).toFixed(1)}px">${R.when.map((x, i) => `<div class="csR"><div class="q">${htm(x.t)}${D ? `<i>${htm(x.why)}</i>` : ""}</div>${D ? `<b class="${x.a}">${cap1(x.a)}</b>` : `<div class="two">${["census", "sample"].map(a => chip("when", `${i}:${a}`, cap1(a), W[i] === a ? " on" : "")).join("")}</div>`}</div>`).join("")}</div>`); side(ask(D ? "When to use each one" : "What do they mean?") + (D ? why("Census: a small group, or every answer matters.") + why("Sample: too many, too costly, or testing uses them up.") : defs)); }
      else if(id === "live"){ const L = live3(), x = CSI[L.i]; at(`<div class="csB" style="font-size:${clamp(u * 1.25, 14, 28).toFixed(1)}px"><div class="q">${htm(x.t)}</div><div class="two">${["census", "sample"].map(a => chip("cs", a, cap1(a), L.done && a === x.a ? " ok" : L.wrong.includes(a) ? " no" : "")).join("")}</div>${L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : ""}${L.done ? btns(chip("nextCs", "", "Next one", " go")) : ""}</div>`); side(ask("What do they mean?") + defs + score(L)); }
    }
    /* tab 4 */
    if(q.tab === 4){
      const tfc = (key, L) => `<div class="tfc">${["T", "F", "C"].map(a => L ? chip("tf", a, TFC[a], L.done && a === L.R.st[L.i].a ? " ok" : L.wrong.includes(a) ? " no" : "") : chip("vote", a, TFC[a], V[key] === a ? " on" : "", ` data-key="${key}"`)).join("")}</div>`, how = W => note(htm(W.how)), box = a => ({ T:"gd", F:"vF", C:"vC" }[a]);
      if(id === "data") side(quote(R.need) + why(htm(R.how)) + (R.cat ? `<table class="dt repT"><tbody>${R.f.map((f, i) => `<tr><th scope="row">${htm(c.cats[i])}</th><td>${f}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Total</th><td>${R.n}</td></tr></tfoot></table>` : `<table class="dt repT"><tbody><tr><th scope="row">Mean</th><td>${ns(R.mean)}</td></tr><tr><th scope="row">Median</th><td>${vs(R.med)}</td></tr><tr><th scope="row">Range</th><td>${vs(R.range)}</td></tr></tbody></table>`));
      else if(/^ps\d$/.test(id)){ const s = R.st[+id[2]]; side(quote(s.t) + tfc(id) + how(R)); }
      else if(/^s\d$/.test(id)){ const s = R.st[+id[1]]; side(quote(s.t) + big(ANST[s.a], box(s.a)) + why(htm(s.ev))); }
      else if(id === "pdec"){ const P = V.pdec || [null, null, null], at0 = P.findIndex(x => x == null), w = i => P[i] == null ? null : R.dec[i].L[+P[i]][0], gap = i => `<span class="${P[i] == null ? "gapW" : "putW"}">${P[i] == null ? "&nbsp;?&nbsp;" : htm(w(i))}</span>`;
        side(`<div class="quote sent">We should ${gap(0)}, because ${gap(1)}. ${gap(2)}${P[2] == null ? "" : "."}</div>` + (at0 < 0 ? why("That is our decision.") : `<div class="decH">${["What should we do?", "Which reason backs it up?", "How sure can we be?"][at0]}</div><div class="stackPick">${R.dec[at0].ord.map(j => chip("dec", `${at0}:${j}`, htm(R.dec[at0].L[j][0]), "")).join("")}</div>`) + (P[0] != null ? btns(chip("undoDec", "", "Change the last part")) : "")); }
      else if(id === "dec") side(quote(R.need) + big(htm(decT(R, [0, 0, 0])), "gd") + (V.pdec && V.pdec.every(x => x != null) && V.pdec.some(x => +x) ? note("Ours: " + htm(decT(R, V.pdec))) : ""));
      else if(id === "live"){ const L = live4(), W = L.R, s = W.st[L.i]; side(quote(s.t) + tfc("", L) + (L.msg ? verd(L.done ? "eq" : "ne", htm(L.msg)) : how(W)) + (L.done ? btns(chip("nextRep", "", "New report", " go")) : "") + score(L)); }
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
      get ANST(){ return ANST; },
      get CAT(){ return CAT; },
      get CATI(){ return CATI; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CS(){ return CS; },
      get CSI(){ return CSI; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DICEF(){ return DICEF; },
      get DOT(){ return DOT; },
      get DOTI(){ return DOTI; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FOUR(){ return FOUR; },
      get G(){ return G; },
      get GA(){ return GA; },
      get GD(){ return GD; },
      get GF(){ return GF; },
      get GKN(){ return GKN; },
      get GN(){ return GN; },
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
      get MC(){ return MC; },
      get MEANC(){ return MEANC; },
      get MEDC(){ return MEDC; },
      get MINUS(){ return MINUS; },
      get MIXW(){ return MIXW; },
      get MN(){ return MN; },
      get MODEC(){ return MODEC; },
      get MW(){ return MW; },
      get NEARO(){ return NEARO; },
      get NOC(){ return NOC; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OKC(){ return OKC; },
      get OUTC(){ return OUTC; },
      get OVS(){ return OVS; },
      get PAIR(){ return PAIR; },
      get PAIRS(){ return PAIRS; },
      get PK(){ return PK; },
      get POP(){ return POP; },
      get POSF(){ return POSF; },
      get POSR(){ return POSR; },
      get PRESS(){ return PRESS; },
      get REP(){ return REP; },
      get RNGC(){ return RNGC; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SHO(){ return SHO; },
      get SHP(){ return SHP; },
      get SHS(){ return SHS; },
      get SN(){ return SN; },
      get ST(){ return ST; },
      get STEM(){ return STEM; },
      get STEMI(){ return STEMI; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get SYMF(){ return SYMF; },
      get SYMR(){ return SYMR; },
      get TABS(){ return TABS; },
      get TFC(){ return TFC; },
      get TT(){ return TT; },
      get TW(){ return TW; },
      get WHOO(){ return WHOO; },
      get WL(){ return WL; },
      get XB(){ return XB; },
      get abt(){ return abt; },
      get add2(){ return add2; },
      get andJ(){ return andJ; },
      get atS(){ return atS; },
      get axisS(){ return axisS; },
      get backS(){ return backS; },
      get badgeS(){ return badgeS; },
      get bbox(){ return bbox; },
      get bestFold(){ return bestFold; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byId(){ return byId; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardWrap(){ return cardWrap; },
      get catS(){ return catS; },
      get centreT(){ return centreT; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get cnt(){ return cnt; },
      get cntOf(){ return cntOf; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get cum(){ return cum; },
      get dbl(){ return dbl; },
      get decT(){ return decT; },
      get decideOf(){ return decideOf; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dispOf(){ return dispOf; },
      get dist(){ return dist; },
      get divT(){ return divT; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get eqOf(){ return eqOf; },
      get esc(){ return esc; },
      get estT(){ return estT; },
      get evenSteps(){ return evenSteps; },
      get exact2(){ return exact2; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get foldT(){ return foldT; },
      get frame(){ return frame; },
      get freshCS(){ return freshCS; },
      get freshPair(){ return freshPair; },
      get freshRep(){ return freshRep; },
      get freshShape(){ return freshShape; },
      get gapsIn(){ return gapsIn; },
      get gcd(){ return gcd; },
      get graphS(){ return graphS; },
      get growS(){ return growS; },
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
      get listT(){ return listT; },
      get live1(){ return live1; },
      get live2(){ return live2; },
      get live3(){ return live3; },
      get live4(){ return live4; },
      get lnS(){ return lnS; },
      get makeCounts(){ return makeCounts; },
      get makePair(){ return makePair; },
      get makeQ(){ return makeQ; },
      get makeReport(){ return makeReport; },
      get makeSchool(){ return makeSchool; },
      get makeShape(){ return makeShape; },
      get maxOf(){ return maxOf; },
      get meanOf(){ return meanOf; },
      get meanS(){ return meanS; },
      get meanTS(){ return meanTS; },
      get medOf(){ return medOf; },
      get mid(){ return mid; },
      get midsOf(){ return midsOf; },
      get minOf(){ return minOf; },
      get modesOf(){ return modesOf; },
      get modesT(){ return modesT; },
      get mtx(){ return mtx; },
      get mul2(){ return mul2; },
      get mwOf(){ return mwOf; },
      get nSamp(){ return nSamp; },
      get near(){ return near; },
      get newSeed(){ return newSeed; },
      get niceScale(){ return niceScale; },
      get norm(){ return norm; },
      get ns(){ return ns; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ord(){ return ord; },
      get orderOf(){ return orderOf; },
      get outlineS(){ return outlineS; },
      get ovFor(){ return ovFor; },
      get pairS(){ return pairS; },
      get peopleS(){ return peopleS; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickArgs(){ return pickArgs; },
      get pile(){ return pile; },
      get pillFs(){ return pillFs; },
      get pillS(){ return pillS; },
      get plain(){ return plain; },
      get plotA(){ return plotA; },
      get plotA0(){ return plotA0; },
      get popGeo(){ return popGeo; },
      get prK(){ return prK; },
      get press(){ return press; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rangeOf(){ return rangeOf; },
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
      get rowsOf(){ return rowsOf; },
      get rulerS(){ return rulerS; },
      get sampleOf(){ return sampleOf; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sceneAt(){ return sceneAt; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get skewOf(){ return skewOf; },
      get smMean(){ return smMean; },
      get smStats(){ return smStats; },
      get smpS(){ return smpS; },
      get sortN(){ return sortN; },
      get spreadT(){ return spreadT; },
      get statesOf(){ return statesOf; },
      get statsOf(){ return statsOf; },
      get stemS(){ return stemS; },
      get stepsPair(){ return stepsPair; },
      get stepsReport(){ return stepsReport; },
      get stepsSchool(){ return stepsSchool; },
      get stepsShape(){ return stepsShape; },
      get stickOut(){ return stickOut; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get sumT(){ return sumT; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tailS(){ return tailS; },
      get tallyOf(){ return tallyOf; },
      get theN(){ return theN; },
      get ticks(){ return ticks; },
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
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wordN(){ return wordN; },
      get wrapT(){ return wrapT; }
  };
})(HOOK);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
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
   WHAT CAN WE CONCLUDE?   the tool: ENG.wc
   Shape, two sets of data side by side, census and sample, and what a
   report does and doesn't tell us. A choice needs its reason, and true,
   false or can't tell needs its evidence.
   ===================================================================== */
const wcMk = (f, a, ok, b) => trying(() => ENG.wc[f](a, b), ok, 120) || ENG.wc[f](a, b);
const wcEx = (f, a, only, no, b, ok) => model("wc", wcMk(f, a, x => x.ctx !== no && (!ok || ok(x)), b), only, { view:"Worked example", ex:true });
const wcOwn = (q, only, o) => model("wc", q, only, Object.assign({ view:"This question" }, o || {}));
const wcPic = (q, at, o) => ePic("wc", q, null, at || "data", Object.assign({ stepId:at || "data", W:PH() ? 390 : 440, H:PH() ? 260 : 280, u:PH() ? 12.5 : 14, pad:5 }, o || {}));
const SCH = ["sym", "pos", "neg"], SCN = { sym:"Symmetrical", pos:"Positively skewed", neg:"Negatively skewed" };
const SCR = { sym:"The two sides are about the same", pos:"There is a tail of larger values, on the right", neg:"There is a tail of smaller values, on the left" };
const SC = { shape:["data", "fold", "turn", "shape"], pair:["data", "centre", "spread", "four"], sch:["school", "census", "sample", "gather", "who"], rep:["data", "s0", "s1", "s2"] };
const SHWHY = { sym:"The two sides match, or nearly match, and there is no long tail on one side.", pos:"The tail stretches out to the right, towards the larger values, so it is positively skewed. A shape is named for its tail, not for its tall part.", neg:"The tail stretches out to the left, towards the smaller values, so it is negatively skewed. A shape is named for its tail, not for its tall part." };

/* ---------- shape ---------- */
function cShape(lv){
  const n = lvN(lv), k = pick(SCH), disp = ["dot", pick(["dot", "col"]), pick(["col", "stem"]), "stem"][n], q = wcMk("makeShape", k, null, disp), R = ENG.wc.derive(q), Rs = shuffle(SCH);
  return item("wc-shape", `What shape are these data${n >= 2 ? "" : ", roughly"}?`, twoS(SCH.map(s => opt(SCN[s], s === k, k === "sym" ? "Neither side has a long tail." : s === "sym" ? "Look again: one side has a long, low tail." : "The tail goes the other way. Follow the long, low part, not the tall part.")), i => ({ ask:"How do you know?", opts:Rs.map(s => opt(disp === "stem" ? SCR[s].replace(", on the right", "").replace(", on the left", "") : SCR[s], s === SCH[i], "That reason goes with a different shape.")) }), () => (disp === "stem" ? "Turn it on its side, so the small stems are on the left. " : "") + SHWHY[k], { row:true, names:true }),
    { pic:wcPic(q), m0:wcEx("makeShape", pick(SCH.filter(x => x !== k)), SC.shape, q.ctx, disp), m1:wcOwn(q, SC.shape.concat("why")), key:"cs" + k, wide:true, sideBy:true });
}
/* three small graphs: which one? */
function cWhich(lv){
  const k = pick(SCH), O = shuffle(SCH).map(s => ({ s, q:wcMk("makeShape", s, null, "dot") })), W = { sym:"symmetrical", pos:"positively skewed", neg:"negatively skewed" };
  return item("wc-which", `Which graph is <b>${W[k]}</b>?`, mcS(O.map(o => opt(ePic("wc", o.q, null, "data", { stepId:"data", W:400, H:215, u:12.5, pad:3, scn:{ skip:["gT", "gX", "gS"] }, aria:`A dot plot that is ${o.s === k ? "one of the three" : "another shape"}` }), o.s === k, `This one is ${W[o.s]}. ${o.s === "sym" ? "Its two sides nearly match." : `Its tail goes to the ${o.s === "pos" ? "right" : "left"}.`}`)), () => SHWHY[k], { keep:true, pics:true }),
    { m0:wcEx("makeShape", pick(SCH.filter(x => x !== k)), SC.shape, null, "dot"), m1:wcOwn(O.find(o => o.s === k).q, SC.shape), key:"cw" + k, wide:true });
}
/* a reason that fits the shape */
function cWhy(lv){
  const n = lvN(lv), q = wcMk("makeShape", pick(SCH), null, n < 2 ? pick(["dot", "col"]) : pick(["stem", "dot"])), R = ENG.wc.derive(q);
  return item("wc-why", `These data are ${{ sym:"symmetrical", pos:"positively skewed", neg:"negatively skewed" }[R.shape]}. Which reason fits?`, mcS(R.why.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)), () => SHWHY[R.shape]), { pic:wcPic(q), m0:wcEx("makeShape", R.shape, SC.shape.concat("why"), q.ctx, "dot"), m1:wcOwn(q, SC.shape.concat("why")), key:"cy" + q.ctx });
}

/* ---------- compare two ---------- */
const pairH = R => `<div class="tabW"><table class="dTab"><tr><th></th><td><b>Median</b></td><td><b>Range</b></td></tr>${R.P.map((p, i) => `<tr><th>${R.names[i]}</th><td class="v">${V(p.med)}</td><td class="v">${V(p.range)}</td></tr>`).join("")}</table></div>`;
function cComp(lv){
  const n = lvN(lv), kind = pick(["centre", "spread", "both"]), q = wcMk("makePair", kind, null, n < 2 ? "dot" : pick(["dot", "stem"])), R = ENG.wc.derive(q), c = R.c, [a, b] = R.names, [P, Q] = R.P;
  const mT = `The medians are ${V(P.med)} and ${V(Q.med)}`, rT = `The ranges are ${V(P.range)} and ${V(Q.range)}`, mW = R.hiC < 0 ? `${mT}. That is about the same.` : `${mT}. That is a real difference on this scale.`, rW = R.wide < 0 ? `${rT}. That is about the same.` : `${rT}. The bigger range is more spread out.`;
  const r1 = [opt(c.cmp(a, b), R.hiC === 0, mW), opt(c.cmp(b, a), R.hiC === 1, mW), opt(c.same(a, b), R.hiC < 0, mW)], r2 = [opt(c.vary(a, b), R.wide === 0, rW), opt(c.vary(b, a), R.wide === 1, rW), opt("They vary by about the same amount", R.wide < 0, rW)];
  return item("wc-comp", `Compare them. Choose one sentence about the <b>centre</b> and one about the <b>spread</b>.`, gpS([{ pre:"Centre", opts:r1 }, { pre:"Spread", opts:r2 }], () => `${ENG.wc.centreT(R)} ${ENG.wc.spreadT(R)}`, { stack:true }), { pic:wcPic(q), m0:wcEx("makePair", pick(["centre", "spread", "both"]), SC.pair, q.ctx, q.disp), m1:wcOwn(q, SC.pair.concat("say")), key:"cc" + q.ctx, wide:true, sideBy:true });
}
function cMeas(lv){
  const n = lvN(lv), q = wcMk("makePair", pick(["centre", "spread", "both"]), null, n >= 3 ? "stem" : "dot"), R = ENG.wc.derive(q), [P, Q] = R.P, N = R.names, un = R.c.u;
  const row = (p, nm) => [{ lab:`${nm}: median`, unit:un, ans:p.med, slips:slipsOf([[p.mean, "That is the mean. The median is halfway between the 5th and the 6th values."], [p.s[4], `There are 10 values, so go halfway between the 5th and the 6th: ${V(p.s[4])} and ${V(p.s[5])}.`], [p.s[5], `There are 10 values, so go halfway between the 5th and the 6th: ${V(p.s[4])} and ${V(p.s[5])}.`]].filter(x => x[0] !== p.med)) }, { lab:`${nm}: range`, unit:un, ans:p.range, slips:slipsOf([[p.hi, "That is the highest value. Take away the lowest."]]) }];
  return item("wc-meas", "Find the median and the range of each one. There are 10 values in each.", numS(row(P, N[0]).concat(row(Q, N[1])), () => `${N[0]}: the 5th and 6th values are ${V(P.s[4])} and ${V(P.s[5])}, so the median is ${V(P.med)}. The range is ${V(P.hi)} ${MINUS} ${V(P.lo)} = ${V(P.range)}. ${N[1]}: the 5th and 6th are ${V(Q.s[4])} and ${V(Q.s[5])}, so the median is ${V(Q.med)}. The range is ${V(Q.hi)} ${MINUS} ${V(Q.lo)} = ${V(Q.range)}.`), { pic:wcPic(q), m0:wcEx("makePair", "both", ["data", "centre", "spread"], q.ctx, q.disp), m1:wcOwn(q, SC.pair), key:"cm" + q.ctx, calc:n > 1, grid:true, wide:true, sideBy:true });
}
/* which would you choose, and why. When both centre and spread differ there are two good arguments */
function cPick(lv){
  const n = lvN(lv), kind = n === 0 ? pick(["centre", "spread"]) : n >= 3 ? pick(["both", "both", "spread"]) : pick(["centre", "spread", "both"]), q = wcMk("makePair", kind, null, n < 2 ? "dot" : pick(["dot", "stem"])), R = ENG.wc.derive(q), c = R.c, N = R.names, [P, Q] = R.P, good = R.args.filter(x => x[1] === 1).map(x => x[0]);
  const nmT = i => c.id === "ride" ? `the ${lc1K(N[i])}` : N[i];
  const Rs = shuffle([[cap(c.gw), "g"], [cap(c.sw), "s"], ["It has the best single result", "b"]]), okP = (i, r) => r === "g" ? good.includes(`${N[i]}, because ${c.gw}`) : r === "s" ? good.includes(`${N[i]}, because ${c.sw}`) : false;
  const A = N.map((nm, i) => opt(nm, ["g", "s"].some(r => okP(i, r)), kind === "centre" ? `They vary by about the same amount, so look at the medians: ${V(P.med)} and ${V(Q.med)}.` : `The medians are about the same, so look at the ranges: ${V(P.range)} and ${V(Q.range)}.`));
  const wrongR = (i, r) => r === "b" ? "One result doesn’t tell us what usually happens." : r === "g" ? `The medians are ${V(P.med)} and ${V(Q.med)}, so that isn’t true of ${nmT(i)}.` : `The ranges are ${V(P.range)} and ${V(Q.range)}, so that isn’t true of ${nmT(i)}.`;
  return item("wc-pick", `${c.need}${n <= 1 ? pairH(R) : ""}`, twoS(A, i => ({ ask:"Why?", opts:Rs.map(([h, r]) => opt(h, okP(i, r), wrongR(i, r))) }), () => `${kind === "both" ? `There are two good arguments: ${good.map(g => g.replace(/^(.*?), because/, "<b>$1</b>, because")).join("; or ")}. It depends on what matters more.` : `${good[0].replace(/^(.*?), because/, "<b>$1</b>, because")}. ${kind === "centre" ? `The spreads are about the same (${V(P.range)} and ${V(Q.range)}), so the centre decides it.` : `The centres are about the same (${V(P.med)} and ${V(Q.med)}), so the spread decides it.`}`}`, { row:true, mustMatch:true }),
    { pic:wcPic(q), m0:wcEx("makePair", kind, SC.pair, q.ctx, q.disp), m1:wcOwn(q, SC.pair.concat("say")), key:"cp" + q.ctx + kind, wide:true, sideBy:true });
}

/* ---------- census or sample ---------- */
const RSN = [["The group is small, so it is easy to ask everyone", "small"], ["Every single answer matters, so nobody can be left out", "every"], ["The group is far too big to reach everyone", "big"], ["Testing uses things up, so there would be none left", "used"]];
const csK = t => /batteries|bottles/.test(t) ? "used" : /Sydney|fish/.test(t) ? "big" : /allergy/.test(t) ? "every" : /pizzas/.test(t) ? "small" : /seats/.test(t) ? "every" : "small";
const mSch = no => { const q = wcMk("makeSchool", null, x => x.ctx !== no); return model("wc", q, SC.sch, { view:"A made-up school" }); };
function cCs(lv, w){
  const n = lvN(lv), id = (w || (n === 0 ? "id" : "use")) === "id", E0 = ENG.wc, B = id ? E0.CSI.filter(x => !/\?$/.test(x.t)) : E0.CS, r = Math.random() < .5 ? 2 : 1, cen = shuffle(B.filter(x => x.a === "census")).slice(0, r), sam = shuffle(B.filter(x => x.a === "sample")).slice(0, 4 - r), L = shuffle(cen.concat(sam)).slice(0, 4);
  return item("wc-cs", id ? "Is each one a census or a sample?" : "Would you use a census or a sample for each of these?", cfS(L.map(x => ({ h:x.t, a:x.a, x })), [["census", "Census"], ["sample", "Sample"]], () => L.map(x => `<span class="sL"><b>${cap(x.a)}</b>: ${x.why}</span>`).join(""), { nudge:id ? "Who do they want to know about? Was everyone in that group asked?" : "How big is the group? Does every answer matter? Does testing use things up?" }), { m0:mSch(), m1:mSch(), key:"cu" + (id ? "i" : "u"), wide:true });
}
function cCsWhy(lv){
  const x = pick(ENG.wc.CS), k = csK(x.t), Rs = shuffle(RSN.filter(r => k === "small" || k === "every" ? r[1] !== (k === "small" ? "every" : "small") : true));
  return item("wc-cswhy", `We want to know: <b>${x.t}</b> Would you use a census or a sample?`, twoS([opt("Census", x.a === "census", x.why), opt("Sample", x.a === "sample", x.why)], i => ({ ask:"Why?", opts:Rs.map(([h, r]) => opt(h, r === k && (i === 0) === (x.a === "census"), "That is a good reason for something else, but it doesn’t fit this one.")) }), () => x.why, { row:true }), { m0:mSch(), m1:mSch(), key:"cq" + x.t });
}
/* the population and the sample */
const POPB = [
  ["A council wants to know what the people in a town think of a new park. It asks 200 of the 9000 people who live there.", "All 9000 people in the town", "The 200 people who were asked", "The new park", "The park is what they are asked about."],
  ["A scientist wants to know about the frogs in a swamp. She catches and measures 30 of them.", "All the frogs in the swamp", "The 30 frogs she measured", "The lengths of the frogs", "The lengths are the data."],
  ["A school has 600 students. The canteen asks 50 of them what they like to eat.", "All 600 students at the school", "The 50 students who were asked", "The food they like", "The food is what they are asked about."],
  ["A factory makes 5000 torches in a week. It tests 20 of them to see how long they run.", "All 5000 torches made that week", "The 20 torches that were tested", "The hours they ran", "The hours are the data."],
  ["A farmer wants to know how big his apples are. He picks 40 apples from the orchard and weighs them.", "All the apples in the orchard", "The 40 apples he weighed", "The weights of the apples", "The weights are the data."]
];
function cPop(lv){
  const x = pick(POPB), rows = shuffle([{ h:x[1], a:"p" }, { h:x[2], a:"s" }, { h:x[3], a:"d" }]);
  return item("wc-pop", `${x[0]} Which is the population, and which is the sample?`, cfS(rows, [["p", "Population"], ["s", "Sample"], ["d", "Neither"]], () => `The population is the whole group we want to know about: ${lc1K(x[1])}. The sample is the part that was asked or measured: ${lc1K(x[2])}. ${x[4]}`, { nudge:"The population is the whole group they want to know about." }), { m0:mSch(), m1:mSch(), key:"co" + x[1], wide:true });
}
/* an estimate for the whole group */
function cEst(lv){
  const n = lvN(lv), q = wcMk("makeReport", "cat", x => { const R = ENG.wc.derive(x); return R.samp && (n > 1 || R.k <= 12); }), R = ENG.wc.derive(q), c = R.c, o = R.f.map((x, i) => i).sort((a, b) => R.f[b] - R.f[a]), i = n === 0 ? o[0] : pick(o.slice(0, 3)), f = R.f[i], nm = c.cats[i].toLowerCase(), ans = f * R.k;
  return item("wc-est", `${R.n} of the ${V(R.N)} students in a school were picked at random and asked: “${c.title}” How many of the <b>whole school</b> would you expect to choose ${nm}?`, numS([{ lab:"About", unit:"students", ans, slips:slipsOf([[f, `That is how many chose ${nm} in the sample. The school is ${V(R.N)} ÷ ${R.n} = ${V(R.k)} times as big.`], [R.N / 4, "They were not all chosen equally often. Use the graph."], [r10(R.N / f), `The school is ${V(R.k)} times as big as the sample, so multiply ${f} by ${V(R.k)}.`], [R.N - R.n + f, "The rest of the school wouldn’t all choose the same thing."]]) }],
    () => `The school is ${V(R.N)} ÷ ${R.n} = ${V(R.k)} times as big as the sample, and ${f} × ${V(R.k)} = ${V(ans)}. It is only an estimate: a different sample would give a slightly different answer.`), { pic:wcPic(q), m0:wcEx("makeReport", "cat", SC.rep, q.ctx, null, x => ENG.wc.derive(x).st.some(s => /good estimate/.test(s.t))), m1:wcOwn(q, ["data"]), key:"ce" + q.ctx, calc:n > 1 });
}
/* one of these samples was not picked fairly */
function cBias(lv){
  const n = lvN(lv), q = wcMk("makeSchool", null, x => { const R = ENG.wc.derive(x), S = [0, 1, 2].map(k => ENG.wc.smMean(R, k)); return S.every(m => Math.abs(m - R.mean) <= R.tol + 1e-9) && new Set(S).size === 3; }), R = ENG.wc.derive(q), c = R.c, at = rnd(0, 3), S3 = [0, 1, 2].map(k => ENG.wc.smMean(R, k)); S3.splice(at, 0, R.gm); const L = "ABCD", dir = R.gm > R.mean ? "higher" : "lower";
  const Rs = shuffle([[`They are not a fair mix: ${lc1K(c.who)}`, 1], ["Ten people are never enough for a sample", "The other three samples are also ten people, and they are close."], ["The mean of a sample is always exactly the true mean", "The other three aren’t exact either. They are close."]]);
  return item("wc-bias", `${c.title}, at a made-up school of 120. The true mean is <b>${nsV(R.mean)}</b>. Four samples of 10 were taken. Three were picked at random. One was ${c.id === "far" ? c.grp : `just ${c.grp}`}. Which one?<div class="tabW"><table class="dTab"><tr><th>Sample</th>${[...L].map(x => `<td><b>${x}</b></td>`).join("")}</tr><tr><th>Mean</th>${S3.map(m => `<td class="v">${m.toFixed(1)}</td>`).join("")}</tr></table></div>`, twoS(S3.map((m, i) => opt(L[i], i === at, `Its mean, ${m.toFixed(1)}, is close to the true mean.`)), () => ({ ask:"Why is its mean so far out?", opts:Rs.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)) }), () => `The mean of sample ${L[at]} is much ${dir} than the true mean. ${c.who} A sample has to be picked fairly, so that everyone has the same chance.`, { row:true }), { m0:mSch(q.ctx), m1:model("wc", q, SC.sch, { view:"This school" }), key:"cb" + q.ctx });
}
/* what can a sample tell us? */
function cSmp(lv){
  const q = wcMk("makeSchool", null, x => { const R = ENG.wc.derive(x), G = ENG.wc.smStats(R, 20); return G.near >= 13 && G.lo < R.mean && G.hi > R.mean; }), R = ENG.wc.derive(q), G = ENG.wc.smStats(R, 20), c = R.c;
  return item("wc-smp", `${c.title}, at a made-up school of 120. The class took 20 samples of 10 and marked the mean of each one. What do they show?`, mcS([opt("Most samples give a good estimate of the true mean, but not the exact answer", true), opt("The samples are wrong, because they are not all the same", false, "Different people are picked each time, so the means move about. That is not a mistake."), opt("A sample tells us nothing about the whole school", false, `${G.near} of the 20 are within ${V(R.tol)} of the true mean. That is a useful estimate.`), opt("Every sample gives the true mean exactly", false, `They go from ${nsV(G.lo)} to ${nsV(G.hi)}, and the true mean is ${nsV(R.mean)}.`)], () => `The means go from ${nsV(G.lo)} to ${nsV(G.hi)}, and ${G.near} of the 20 are within ${V(R.tol)} of the true mean, ${nsV(R.mean)}.`), { pic:wcPic(q, "gather", { H:330, scn:{ skip:["gT", "gS", "ppl"] } }), m0:mSch(q.ctx), m1:model("wc", q, SC.sch, { view:"This school" }), key:"cz" + q.ctx, wide:true, sideBy:true });
}

/* ---------- true, false or can't tell, with the evidence ---------- */
const reportH = R => `<span class="howL">${R.how}</span>`;
function cTfc(lv, v0){
  const n = lvN(lv), kind = n === 0 ? "cat" : pick(["cat", "num"]), q = wcMk("makeReport", kind), R = ENG.wc.derive(q), v = v0 || pick(n === 0 ? ["T", "F", "C"] : ["T", "F", "C", "C"]), s = R.st.find(x => x.a === v), D = ["T", "F", "C"], W = ["True", "False", "Can’t tell"], Rs = shuffle(R.st.map(x => [x.ev, x.a]).concat([["It sounds likely", "x"]]));
  const BA = { T:"The data do show this.", F:"The data show that this isn’t so.", C:"Look at what was asked or measured. Do these data tell us that?" };
  return item("wc-tfc", `${reportH(R)}<span class="claim">${s.t}</span>`, twoS(D.map((d, i) => opt(W[i], d === v, BA[v])), i => ({ ask:"What is the evidence?", opts:Rs.map(([h, a]) => opt(h, a === v && D[i] === v, a === "x" ? "That is a feeling, not evidence. Use the data." : "That is true, but it is about something else.")) }), () => s.ev, { row:true, ev:true }), { pic:wcPic(q), m0:wcEx("makeReport", kind, SC.rep, q.ctx), m1:wcOwn(q, SC.rep), key:"ct" + q.ctx + v, wide:true, sideBy:true });
}
/* the decision, a part at a time */
function cDec(lv){
  const n = lvN(lv), q = wcMk("makeReport", n === 0 ? "cat" : pick(["cat", "num"])), R = ENG.wc.derive(q);
  return item("wc-dec", `${reportH(R)} ${R.need} Build the decision.`, gpS(R.dec.map((d, i) => ({ pre:["We should", "because", "How sure?"][i], opts:d.ord.map(j => opt(d.L[j][0], d.L[j][1] === 1, d.L[j][1] === 1 ? "" : d.L[j][1])) })), () => ENG.wc.decT(R, [0, 0, 0]), { stack:true }), { pic:wcPic(q), m0:wcEx("makeReport", q.kind, SC.rep.concat("dec"), q.ctx), m1:wcOwn(q, SC.rep.concat("dec")), key:"cd" + q.ctx, wide:true, sideBy:true });
}
  /* =====================================================================
     THE PAPER (tools/data-analysis-quiz/ws/common.js): the two data
     analysis worksheets. The quizzes' question makers (above) give the
     data, the answers and the reasons; this part sets them out on paper,
     with frames that fade from Sweet (boxes to fill) to Spicy (lines).
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "") + (it.steps[0].dz ? "|" + dzSig(it.steps[0].dz) : "");
  const dzSig = d => JSON.stringify([(d.clues || []).map(c => stripT(c.t)), d.v || "", d.sol || "", d.ans == null ? "" : d.ans]);
  function freshIt(used, make){
    let last = null;
    for(let t = 0; t < 40; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      last = it;
      if(t < 12 && it.key && used.has("k:" + it.key)) continue;
      used.add(k); if(it.key) used.add("k:" + it.key); return it;
    }
    if(last){ used.add(sigOfIt(last)); return last; }
    return null;
  }
  /* the screen's words, for paper */
const paperText = s => curlyP(String(s || ""));
  const curlyP = h => String(h).replace(/([A-Za-z])\'(?=[a-z])/g, "$1’").replace(/s\' /g, "s’ ");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture printed so many mm wide */
  const mmW = (h, w) => String(h || "").replace(/viewBox="([-\d. ]+)"/, (m, vb) => { const v = vb.trim().split(/\s+/).map(Number); return `viewBox="${vb}" width="${w.toFixed(1)}mm" height="${(w * v[3] / v[2]).toFixed(1)}mm"`; });
  const SPC = () => OPTS.density === "roomy" ? 1.08 : OPTS.density === "tight" ? .88 : 1;
  /* a picture from a teaching tool; a number line, a set of towers or a balance to work on. t: leave the title off */
  const picP = (en, mq, R, w, o) => { o = Object.assign({ W:430, H:270, u:13.5, pad:4 }, o || {}); const h = ePic(en, mq, R, o.at || "fig", Object.assign({ stepId:o.at || null, scn:{ skip:(o.t ? ["gT", "gS"] : ["gS"]).concat(o.skip || []) } }, o)), m = h.match(/data-vw="([\d.]+)"/);
    /* the words are the same size in every picture: a narrow one takes less room */
    return mmW(h, w * (m ? Math.min(1, +m[1] / o.W) : 1)); };
  const dzP = (d, w, o, a) => mmW(dzSVG(d, a == null && d.k !== "bd" ? dzNew(d) : a, Object.assign({ paper:true }, o || {})), w);
  const dzK = (d, w, o) => dzP(d, w, Object.assign({ key:true, ok:true }, o || {}), dzAns(d));
  /* one of a tool's questions in a context this paper hasn't used yet */
  /* (when every context has been used, the one used least, and never the same data twice; a paper of thirty must not hang) */
  const cnt = (used, id) => { let c = 0; while(used.has(id + "#" + c)) c++; return c; };
  function freshQ(used, k, make){
    const full = used.has("full:" + k); let best = null, bn = 1e9;
    for(let t = 0; t < (full ? 5 : 24); t++){
      const q = make(); if(!q) continue; const s = "d:" + k + q.ctx + JSON.stringify([q.v, q.a, q.b, q.f, q.far, q.add, q.rem]); if(used.has(s)) continue;
      const n = cnt(used, "c:" + k + q.ctx); if(n < bn){ bn = n; best = q; best.sg = s; } if(!n) break;
    }
    if(bn > 0) used.add("full:" + k); const q = best || make(); if(q.sg){ used.add(q.sg); delete q.sg; } used.add("c:" + k + q.ctx + "#" + cnt(used, "c:" + k + q.ctx)); return q;
  }
  const cells = n => `<span class="bxs">${'<span class="bx"></span>'.repeat(n)}</span>`;
  const eqL = (...p) => `<div class="ptAns ind">${p.map(x => x === "#" ? BX() : x === "##" ? BX("w") : `<span class="wt">${x}</span>`).join("")}</div>`;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^([A-Za-z]|<span class="chW")/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* across the page: several steps, a card with no partner beside it, and everything in large print */
  const isFull = q0 => !!q0.full || !!q0.lone || OPTS.density === "roomy";
  /* a figure is drawn when the card is (its scale follows the spacing), once for each scale */
  const drawn = (q0, k, L) => { const f = q0[k]; if(typeof f !== "function") return f || ""; const c = q0.pics || (q0.pics = {}), id = k + OPTS.density + (f.length ? L : ""); return c[id] != null ? c[id] : (c[id] = f(L)); };
  /* a shuffled bank stays in the order it was measured in: the paper is measured, then drawn */
  const once = (q, k, f) => { const M = q.anMemo || (q.anMemo = {}); return k in M ? M[k] : (M[k] = f()); };
  function card(q0, n, o, key){
    OPTS = o;
    const L = lvl(q0), full = isFull(q0);
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? once(q0, L + (o.space || ""), () => q0.ans(L)) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? drawn(q0, "figKey", L) : drawn(q0, "fig", L);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && (q0.side || full)) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 40) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  const bankHTML = (list, head) => `<div class="rBank ind"><span class="rbH">${head || "Reasons to choose from:"}</span> ${list.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
  const circ = (list, head) => `<div class="ptAns ind cw0"><span class="wt">${head || "Circle one:"}</span> ${list.map(t => `<span class="cw">${t}</span>`).join(" ")}</div>`;
  const lvAt = (level, L) => L[LVI[level]];
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  const nxt = (used, key, list) => list[nth(used, key) % list.length];
  const span9 = q => isFull(q) ? 9 : 1;
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .rBank, .tblP, .dTab").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 14 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .93) + "px";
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
    const $ = id => document.getElementById(id);
    const setTypes = ts => c.types.forEach(T => { const on = ts.includes(T.k); $("k" + T.k).checked = on; $("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt($("n" + T.k).value, 10) > 0)) $("n" + T.k).value = T.n; });
    /* the sections of one lesson: the buttons above the problem types */
    document.querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => { setTypes(b.dataset.set ? b.dataset.set.split(",") : c.types.filter(T => !T.off).map(T => T.k)); PAGE.refreshNA(); PAGE.generate(true); }));
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { $("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ setTypes(URLP.get("types").split(",")); ch = true; }
      if(URLP.get("key") === "1"){ $("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => { let sec = []; return (level, i, n, opts, used) => {
    OPTS = opts; if(i === 0) sec = [];
    const q = fn(level, i, opts, used); if(q){ q.level = q.level || level; sec.push(q); }
    /* a half-width card left on its own goes across the page */
    if(i === n - 1){ const h = sec.filter(x => !x.full); if(h.length % 2) h[h.length - 1].lone = true; }
    return q; }; };
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:mk(make), card }, x || {});
  /* "Your turn" follows the sections that are ticked */
  const onT = ks => [...ks].some(k => { const e = document.getElementById("k" + k); return !!(e && e.checked); });
  const turns = L => n => { const F = L.filter(x => onT(x[0])), U = F.length ? F : L; return U[n % U.length][1]; };
  /* =====================================================================
     OUTLIERS, SHAPE AND CONCLUSIONS: the paper's sections
     (tools/data-analysis-quiz/ws/osc.js). The order of the two tools:
     what stands out (A), keep it or not (B), up, down or the same (C),
     before and after (D), which measure (E), shape (F), compare two (G),
     census or sample (H), estimate (I), true, false or can't tell and the
     decision (J), and the class's own samples from a school of 120 (K).
     ===================================================================== */
  const LETS = "abcdef", gW = w => w * Math.min(1.08, SPC());
  const uvM = (c, x) => curlyP(ENG.wm.uv(c, x));
  const TICKP = on => `<span class="tk${on ? " on" : ""}">${on ? "✓" : ""}</span>`;
  /* ---------- A: what stands out? ---------- */
  function wSee(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "A" + level, [["out", "two"], ["two", "out"], ["out", "plain", "two"], ["plain", "two", "out"]][li]), q = freshQ(used, "A", () => wmMk("makeSee", kind)), R = ENG.wm.derive(q), g = R.grp, out = R.out != null;
    return { it:{ q:"see" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. Draw a bracket under each cluster. Shade the biggest gap, if there is one. Circle any outlier.`, fig:() => picP("wm", q, R, gW(82), { at:"data", t:1, W:440, H:220 }), figKey:() => picP("wm", q, R, gW(82), { at:kind === "out" ? "out" : kind === "two" ? "gap" : "none", t:1, W:440, H:230 }),
      ans:L => L <= 1 ? PLINE("Clusters, from … to …:") + PLINE("Biggest gap, from … to …:") + PLINE("Outlier, or “none”:") : PLINE("What I can see:") + wls(1) + (L >= 3 ? PLINE("How I know:") : ""), key:`${g.length > 1 ? `two clusters, ${V(g[0].lo)} to ${V(g[0].hi)} and ${V(g[1].lo)} to ${V(g[1].hi)}` : `one cluster, ${V(g[0].lo)} to ${V(g[0].hi)}`}; ${R.gap ? `a gap from ${V(R.gap.a)} to ${V(R.gap.b)}` : "no big gap"}; ${out ? `outlier ${V(R.out)}` : "no outlier"}`, why:kind === "two" ? "Every value has others close to it, so none of them is an outlier." : kind === "plain" ? "The values are all close together." : "" };
  }
  /* ---------- B: why, and what to do ---------- */
  function wDo(level, i, o, used){
    const li = LVI[level], act = nxt(used, "B" + level, shuffle(["keep", "fix", "drop"])), q = freshQ(used, "B", () => wmMk("makeSee", "out", x => ENG.wm.derive(x).c.act === act)), R = ENG.wm.derive(q), O = shuffle(R.why.map(([h, w]) => opt(curlyP(h), w === 1))), a = O.findIndex(x => x.ok);
    return { it:{ q:"do" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. Most are from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, but one is ${uvM(R.c, R.out)}. ${li <= 1 ? "Which reason could explain that?" : "Write a reason that could explain that."}`, ans:L => (L <= 1 ? mcHTML({ opts:O }) : PLINE("It could be because") + wls(1)) + `<div class="ind evP">${curlyP(R.ev)}</div>` + circ(["keep it", "fix it", "take it out"], "What should we do?") + PLINE("Because") + (L >= 2 ? wls(1) : ""), key:`${li <= 1 ? `<b>${MCLET[a]}</b>&ensp;` : ""}${O[a].h}. Then ${act === "drop" ? "take it out, and say so" : act + " it"}.`, why:act === "keep" ? "It is a real value. Being far from the rest is no reason to take it out." : act === "fix" ? `The right value is ${V(R.fixV)}.` : curlyP(R.c.doT) };
  }
  /* ---------- C: up, down or the same? ---------- */
  const chQ = (used, level, sec) => { const li = LVI[level], far = li <= 1 || (li === 2 && nth(used, sec + "f" + level) % 2 === 1), kind = nxt(used, sec + level + far, far ? ["high", "low"] : li === 2 ? ["addHi", "addLo"] : ["remHi", "addLo", "remLo"]); const q = freshQ(used, "CD", () => wmMk(far ? "makeFar" : "makeGroup", kind, x => ENG.wm.derive(x).M.mode.d !== "chg")); return { q, R:ENG.wm.derive(q), far }; };
  const storyP = (R, far) => `${curlyP(R.title)}. ${curlyP(R.story)}${far ? "" : ` ${R.joins ? "They are" : "They were"} ${andN(R.ch)}.`}`, ARW = { up:"up", same:"same", down:"down" };
  function wMove(level, i, o, used){
    const { q, R, far } = chQ(used, level, "C"), M = R.M, ks = LVI[level] === 0 ? ["mean", "mode", "range"] : ["mean", "med", "mode", "range"];
    const tab = key => `<table class="tblP kT mv">${ks.map(k => `<tr><td class="l">${cap(MNAME[k])}</td>${["up", "same", "down"].map(d => `<td><span class="cw${key && M[k].d === d ? " hit" : ""}">${d === "up" ? "▲ up" : d === "down" ? "▼ down" : "same"}</span></td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"move" + q.ctx + q.v.join() }, ask:`${storyP(R, far)} What happens to each measure? Circle one in each row.`, fig:() => picP("wm", q, R, gW(82), { at:"data", t:1, W:440, H:215 }), body:() => tab(false), bodyKey:tab(true), ans:L => L >= 1 ? PLINE("Which was the hardest to decide, and why?") : "", key:"", why:`Mean ${nsV(M.mean.a)} to ${nsV(M.mean.b)}. ${M.med.d === "same" ? `Median still ${V(M.med.b)}.` : `Median ${V(M.med.a)} to ${V(M.med.b)}.`} ${M.mode.d === "same" ? `Mode still ${V(M.mode.b[0])}.` : `Mode ${V(M.mode.a[0])} to ${V(M.mode.b[0])}.`} ${M.range.d === "same" ? `Range still ${V(M.range.b)}.` : `Range ${V(M.range.a)} to ${V(M.range.b)}.`}` };
  }
  /* ---------- D: before and after ---------- */
  function wTab(level, i, o, used){
    const li = LVI[level], { q, R, far } = chQ(used, level, "D"), M = R.M, B = R.B, A = R.A, K3 = [["Mean", M.mean, nsV], ["Median", M.med, V], ["Range", M.range, V]];
    const tab = (key, L) => `<table class="tblP kT ba"><tr><th></th><th>Before</th><th>After</th><th>Moved by</th></tr>${K3.map(([h, m, f]) => `<tr><td class="l">${h}</td><td>${L <= 1 && !key ? f(m.a) : key ? `<span class="kA">${f(m.a)}</span>` : ""}</td><td>${key ? `<span class="kA">${f(m.b)}</span>` : ""}</td><td>${key ? `<span class="kA">${f(m.by)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"tab" + q.ctx + q.v.join() }, ask:`${storyP(R, far)} Finish the table.`, body:L => listT(sortA(R.v).map(V)) + (li <= 1 ? `<div class="hintP">Before, the ${B.n} values add to ${V(B.sum)}.</div>` : "") + tab(false, typeof L === "number" ? L : li), bodyKey:listT(sortA(R.v).map(V)) + tab(true, 0), ans:L => PLINE(far ? "Which measure of centre moved further? Why?" : "What do you notice?") + wls(L >= 1 ? 1 : 0), key:"", why:`Mean: ${V(A.sum)} ÷ ${A.n} = ${nsV(A.mean)}. ${far ? "One value far from the rest pulls the mean, but usually moves the median only a little." : "Several values moved at one end, so the mean moves, and the median usually moves the same way."}` };
  }
  /* ---------- E: which would you use? ---------- */
  function wUse(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "E" + level, [["cat", "far"], ["far", "most"], ["total", "far", "most"], ["bal", "total", "far"]][li]), q = freshQ(used, "E", () => wmMk("makeUse", kind)), R = ENG.wm.derive(q), c = R.c, good = R.args.filter(x => x[1] === 1), RB = R.args.map(x => curlyP(cap(x[0].slice(x[0].indexOf("because ") + 8))));
    const ms = R.cats ? "" : `<div class="ptAns ind"><span class="wt">mean ${uvM(c, R.mean)}</span><span class="wt">median ${uvM(c, R.med)}</span><span class="wt">mode ${uvM(c, R.modes[0])}</span></div>`;
    return { it:{ q:"use" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. ${curlyP(c.need)} Which measure would you use, and why?`, fig:() => picP("wm", q, R, gW(80), { at:"data", t:1, W:440, H:215 }), body:() => ms, ans:L => circ(["mean", "median", "mode"], "Use the") + (L <= 1 ? bankHTML(once({}, "b", () => shuffle(RB))) : "") + PLINE("Because") + wls(1), key:good.map(x => ({ mean:"the mean", med:"the median", mode:"the mode" })[x[2]]).join(" or "), why:curlyP(ENG.wm.sayT(R)) };
  }
  /* ---------- F: shape ---------- */
  function wShape(level, i, o, used){
    const li = LVI[level], k = nxt(used, "F", shuffle(SCH)), disp = nxt(used, "Fd" + level, [["dot"], ["dot", "col"], ["col", "stem"], ["stem", "dot"]][li]), q = freshQ(used, "F" + disp, () => wcMk("makeShape", k, null, disp)), R = ENG.wc.derive(q);
    return { it:{ q:"shape" + q.ctx + q.v.join() }, ask:disp === "stem" ? "Turn the page on its side to see the shape. What shape is it?" : "Draw a smooth outline over the graph. If there is a tail, put an arrow along it. What shape is it?", fig:() => picP("wc", q, R, gW(78), { at:"data", W:430, H:disp === "stem" ? 270 : 240 }), figKey:() => picP("wc", q, R, gW(78), { at:"shape", W:430, H:disp === "stem" ? 270 : 240 }),
      ans:L => (L <= 2 ? circ(["symmetrical", "positively skewed", "negatively skewed"]) : PLINE("Shape:")) + PLINE("How do you know?") + (L >= 2 ? PLINE("Why might it have that shape?") + wls(1) : ""), key:{ sym:"symmetrical (roughly)", pos:"positively skewed", neg:"negatively skewed" }[k], why:`${SCR[k].replace(", on the right", "").replace(", on the left", "")}. ${li >= 2 ? curlyP(R.why[0][0]) + "." : ""}` };
  }
  /* ---------- G: compare two ---------- */
  function wComp(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "G" + level, [["centre", "spread"], ["spread", "centre"], ["both", "centre"], ["both", "both"]][li]), disp = li < 2 ? "dot" : li === 2 ? nxt(used, "Gd", ["dot", "stem"]) : "stem", q = freshQ(used, "G" + disp, () => wcMk("makePair", kind, null, disp)), R = ENG.wc.derive(q), c = R.c, good = R.args.filter(x => x[1] === 1).map(x => curlyP(x[0]));
    const tab = key => `<table class="tblP kT cp"><tr><th></th><th>Median</th><th>Range</th></tr>${R.P.map((p, j) => `<tr><td class="l">${R.names[j]}</td><td>${key ? `<span class="kA">${V(p.med)}</span>` : ""}</td><td>${key ? `<span class="kA">${V(p.range)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"comp" + q.ctx + q.a.join() }, full:true, side:true, cc:"wsR", ask:`${curlyP(R.title)}. There are 10 values in each. Find the medians and the ranges, then compare.`, fig:() => picP("wc", q, R, gW(86), { at:"data", W:440, H:disp === "stem" ? 290 : 270 }), body:L => tab(false) + (L <= 1 ? circ([R.names[0], R.names[1], "about the same"], "Higher centre:") + circ([R.names[0], R.names[1], "about the same"], "More spread out:") : PLINE("The centres:") + PLINE("The spreads:")) + `<div class="ptAns ind"><span class="wt">${curlyP(c.need)}</span></div>` + PLINE("I would choose") + PLINE("because"), bodyKey:tab(true) + `<div class="kA">${good.join(". Or ")}.</div>`, ans:() => "", key:"", why:`${curlyP(ENG.wc.centreT(R))} ${curlyP(ENG.wc.spreadT(R))}` };
  }
  /* ---------- H: census or sample? ---------- */
  function wCs(level, i, o, used){
    const li = LVI[level], id = li === 0, B = id ? ENG.wc.CSI.filter(x => !/\?$/.test(x.t)) : ENG.wc.CS, key0 = "H" + (id ? "i" : "u"), av = B.filter(x => !used.has(key0 + x.t)), P = av.length >= 4 ? av : B, cen = shuffle(P.filter(x => x.a === "census")).slice(0, 2), L4 = shuffle(cen.concat(shuffle(P.filter(x => x.a === "sample")).slice(0, 4 - cen.length))); L4.forEach(x => used.add(key0 + x.t));
    const T4 = key => `<table class="tblP kT cs"><tr><th></th><th>Census</th><th>Sample</th><th class="l">${id ? "How do you know?" : "Why?"}</th></tr>${L4.map(x => `<tr><td class="l">${curlyP(x.t)}</td><td>${TICKP(key && x.a === "census")}</td><td>${TICKP(key && x.a === "sample")}</td><td class="l wy">${key ? `<span class="kw">${curlyP(x.why)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"cs" + L4.map(x => x.t).join() }, full:true, ask:id ? "Is each one a census or a sample? Tick one and say how you know." : "Would you use a census or a sample? Tick one and say why.", body:L => (L <= 1 && !id ? bankHTML(once({}, "b", () => shuffle(["the group is small", "every answer matters", "the group is too big", "testing uses them up"])), "Reasons to use:") : "") + T4(false), bodyKey:T4(true), ans:() => "", key:"", why:"" };
  }
  /* ---------- I: estimate from a sample ---------- */
  function wEst(level, i, o, used){
    const li = LVI[level], q = freshQ(used, "I", () => wcMk("makeReport", "cat", x => { const R = ENG.wc.derive(x); return R.samp && (li > 1 || R.k <= 12); })), R = ENG.wc.derive(q), c = R.c, od = R.f.map((x, j) => j).sort((a, b) => R.f[b] - R.f[a]), j0 = li <= 1 ? od[0] : od[1], nm = c.cats[j0].toLowerCase(), f = R.f[j0], ans = f * R.k;
    return { it:{ q:"est" + q.ctx + q.f.join() }, ask:`${R.n} of the ${V(R.N)} students in a school were picked at random and asked this. About how many of the whole school would choose ${nm}?`, fig:() => picP("wc", q, R, gW(74), { at:"data", W:420, H:240 }), ans:L => (L === 0 ? eqL("The school is", "#", "÷", "#", "=", "#", "times as big.") + eqL("Estimate:", "#", "×", "#", "=", "##") : L === 1 ? eqL("Estimate:", "##", "×", "#", "=", "##") : PLINE("Estimate:") + wls(1)) + PLINE("Is that exact? Why, or why not?"), key:`about ${V(ans)}`, why:`${V(R.N)} ÷ ${R.n} = ${V(R.k)}, and ${f} × ${V(R.k)} = ${V(ans)}. It isn’t exact: it comes from a sample, and a different sample would give a slightly different answer.` };
  }
  /* ---------- J: true, false or can't tell, then decide ---------- */
  function wRep(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "J" + level, li === 0 ? ["cat"] : ["num", "cat"]), q = freshQ(used, "J", () => wcMk("makeReport", kind)), R = ENG.wc.derive(q), W3 = { T:"true", F:"false", C:"can’t tell" }, D = ENG.wc.decT(R, [0, 0, 0]);
    const row = (s, j, key) => `<div class="rdQ"><div class="rdA"><span class="dL">${LETS[j]})</span> ${curlyP(s.t)}</div>${key ? `<div class="kA">${W3[s.a]}. <span class="kw">${curlyP(s.ev)}</span></div>` : `<div class="tfc">${["true", "false", "can’t tell"].map(x => `<span class="cw">${x}</span>`).join("")}<span class="wd">${j === 0 ? "Evidence:" : ""}</span><span class="ln"></span></div>`}</div>`;
    const dec = L => `<div class="rdQ"><div class="rdA"><span class="dL">d)</span> ${curlyP(R.need)} ${L === 0 ? "" : "Write your decision, your reason, and how sure you are."}</div></div>` + (L === 0 ? PLINE("We should") + PLINE("because") + PLINE("How sure are we?") : wls(3));
    return { it:{ q:"rep" + q.ctx + (q.f || q.v).join() }, full:true, side:true, cc:"wsR", ask:`${curlyP(R.how)} True, false, or can’t we tell from these data? Circle one and write the evidence.`, fig:() => picP("wc", q, R, gW(82), { at:"data", W:430, H:270 }), body:L => R.st.map((s, j) => row(s, j, false)).join("") + dec(L), bodyKey:R.st.map((s, j) => row(s, j, true)).join("") + `<div class="rdQ"><div class="rdA"><span class="dL">d)</span> ${curlyP(R.need)}</div><div class="kA">${curlyP(D)}</div></div>`, ans:() => "", key:"", why:"" };
  }
  /* ---------- K: take your own sample (two pages, the same data) ---------- */
  let SCHOOL = null;
  function newSchool(){
    const q = ENG.wc.makeSchool(), R = ENG.wc.derive(q), rows = Array.from({ length:30 }, () => { const I = Array.from({ length:120 }, (_, j) => j), out = []; for(let k = 0; k < 10; k++) out.push(I.splice(Math.floor(Math.random() * I.length), 1)[0]); return out.sort((a, b) => a - b); });
    return { q, R, rows, ms:rows.map(r => Math.round(r.reduce((s, j) => s + R.v[j], 0) / 10 * 10) / 10) };
  }
  function axisOf(X, key){
    const R = X.R, all = X.ms.concat([R.mean, R.gm]), a = Math.floor(Math.min(...all)), b = Math.ceil(Math.max(...all)), W = 680, H = 205, x0 = 22, x1 = W - 22, y0 = H - 38, s = (x1 - x0) / (b - a), r = Math.min(4.2, s * .1 * .47), PX = v => x0 + (v - a) * s; let h = dzL(x0 - 8, y0, x1 + 8, y0, DZINK, 2);
    for(let k = 0; k <= (b - a) * 10; k++){ const x = x0 + k * s / 10; h += dzL(x, y0, x, y0 + (k % 10 === 0 ? 9 : k % 5 === 0 ? 7 : 4), DZINK, k % 10 ? .8 : 1.6); if(k % 10 === 0) h += dzT(x, y0 + 23, a + k / 10, { fs:13.5 }); }
    h += dzT(W / 2, H - 2, `Mean of a sample of 10 (${R.c.u})`, { fs:12, c:"#334155" });
    if(key){ const m = {}; X.ms.forEach(v => { m[v] = (m[v] || 0) + 1; h += dzC(PX(v), y0 - 5 - r - (m[v] - 1) * r * 2.15, r, DZB); }); [[R.mean, "census mean " + nsV(R.mean), "#c2410c"], [R.gm, "shaded ten " + nsV(R.gm), "#be185d"]].forEach(([v, t, c], j) => { h += dzL(PX(v), 26 + (j ? 0 : 0), PX(v), y0, c, 2, ' stroke-dasharray="6 4"') + dzT(clamp(PX(v), 70, W - 70), 18, t, { c, fs:13, w:850 }); }); }
    return `<svg class="dz" viewBox="0 0 ${W} ${H}">${h}</svg>`;
  }
  function wOwnS(level, i, o, used){
    if(i === 0 || !SCHOOL) SCHOOL = newSchool(); const X = SCHOOL, R = X.R, c = R.c, sq = c.id === "far" ? "the last ten off the long bus trip" : c.grp, G = new Set(R.grp);
    if(i % 2 === 0){
      const cell = j => `<td class="${G.has(j) ? "sh" : ""}"><i>${j + 1}</i><b>${R.v[j]}</b></td>`, sch = `<table class="sch120">${Array.from({ length:8 }, (_, r) => `<tr>${Array.from({ length:15 }, (_, k) => cell(r * 15 + k)).join("")}</tr>`).join("")}</table>`;
      const half = a => `<table class="rnd">${X.rows.slice(a, a + 15).map((r, j) => `<tr><th>${a + j + 1}</th>${r.map(z => `<td>${z + 1}</td>`).join("")}</tr>`).join("")}</table>`, halfK = a => `<table class="rnd k">${X.rows.slice(a, a + 10).map((r, j) => `<tr><th>${a + j + 1}</th><td><span class="kA">${X.ms[a + j].toFixed(1)}</span></td></tr>`).join("")}</table>`;
      return { it:{ q:"school1" + X.q.seed }, full:true, cc:"wsS", ask:`Here is a made-up school of 120 students. The large number is <b>${lc1K(curlyP(c.title))}</b>. The small one is the student’s number.`, body:() => sch + `<div class="hintP sn">The shaded students are ${curlyP(sq)}. Leave them for question d.</div><div class="stepsP"><span><b>1</b> Find your row below: use your place on the roll.</span><span><b>2</b> Its ten numbers are your ten students. They were picked at random.</span><span><b>3</b> Find each one in the school, and copy the large number onto the next page.</span></div><div class="rndW">${half(0)}${half(15)}</div>`, bodyKey:`<div class="keyAns">The mean of each row’s ten students</div><div class="rndW">${halfK(0)}${halfK(10)}${halfK(20)}</div>`, ans:() => "", key:"", why:`The mean of all 120 (the census) is ${nsV(R.mean)} ${c.u}.` };
    }
    const Q4 = [["Look at the class’s dot plot. Where do most of the means gather?", `Close to the true mean, ${nsV(R.mean)}, on both sides of it.`], ["Your teacher has the mean of all 120 students: a census. Mark it on the dot plot. How far is your mean from it?", `The census mean is ${nsV(R.mean)}. The rows’ means go from ${Math.min(...X.ms).toFixed(1)} to ${Math.max(...X.ms).toFixed(1)}.`], [`Now find the mean of the ten shaded students, ${curlyP(sq)}. Why isn’t that a fair sample?`, `Their mean is ${nsV(R.gm)}. ${curlyP(c.who)} They are not a fair mix of the school.`], ["“Our sample gave a different answer, so somebody must have made a mistake.” What would you say?", "Different students are picked each time, so the means move about. A sample gives an estimate, not the exact answer."]];
    const qs = key => Q4.map((x, j) => `<div class="rdQ"><div class="rdA"><span class="dL">${"bcde"[j]})</span> ${x[0]}</div>${key ? `<div class="kA">${x[1]}</div>` : `<div class="wl"></div><div class="wl"></div>`}</div>`).join("");
    return { it:{ q:"school2" + X.q.seed }, full:true, cc:"wsS", ask:"Find the mean of your sample, then put it on the class’s dot plot with everybody else’s.", body:() => `<div class="rdA"><span class="dL">a)</span> My ten numbers:</div><div class="ptAns ind">${cells(10)}</div>` + eqL("total", "##", "", "mean = total ÷ 10 =", "##") + `<div class="cl30">${axisOf(X, false)}</div>` + qs(false), bodyKey:`<div class="cl30">${axisOf(X, true)}</div>` + qs(true), ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "What stands out?", "Clusters, gaps and outliers on a dot plot, judged by eye. Some have two clusters and no outlier, and from Medium some have nothing that stands out.", `a cluster from 6 to 12, a gap, and an outlier at 28`, "What stands out?", wSee),
    T_("B", "#db2777", "#fdf2f8", 2, "Keep it, fix it or take it out", "A reason that could explain an outlier, then what to do once it has been checked. Real values stay.", `27 hours of sleep: a typing mistake, so fix it`, "Why is it there, and what should we do?", wDo),
    T_("C", "#c2410c", "#fff7ed", 2, "Up, down or the same?", "Sweet and Mild: one value far from the rest joins. From Medium: several values join or leave at one end. Predict each measure.", `one large value joins: the mean goes up`, "Up, down or the same?", wMove),
    T_("D", "#ea580c", "#fff7ed", 2, "Before and after", "The mean, median and range before and after, and how far each one moved.", `the mean moved by 2, the median by 0.5`, "Find the measures before and after.", wTab),
    T_("E", "#15803d", "#f0fdf4", 2, "Which measure would you use?", "A question that needs an answer: choose the mean, the median or the mode, and say why. A bank of reasons at Sweet and Mild.", `one shoe size to order: the mode`, "Which measure, and why?", wUse),
    T_("F", "#6d28d9", "#f5f3ff", 2, "What shape?", "Draw the outline, mark the tail, name the shape: symmetrical, positively skewed or negatively skewed. Stem-and-leaf plots are turned on their side.", `a tail of larger values: positively skewed`, "What shape is it?", wShape),
    T_("G", "#0369a1", "#f0f9ff", 1, "Compare two", "Two dot plots on one scale, or a back-to-back stem-and-leaf plot. The medians, the ranges, then a decision. At Spicy there are two good arguments.", `Bus 40 is usually later, but more reliable`, "Compare the centre and the spread.", wComp, { max:4 }),
    T_("H", "#0f766e", "#f0fdfa", 1, "Census or sample?", "Four situations in a table. Sweet: which one was it? From Mild: which one would you use, and why?", `testing batteries: a sample`, "Census or sample?", wCs, { max:4 }),
    T_("I", "#0d9488", "#f0fdfa", 2, "Estimate from a sample", "Scale a sample up to the whole school, and say why it isn’t exact.", `12 of 40, in a school of 480: about 144`, "Estimate for the whole school.", wEst),
    T_("J", "#dc2626", "#fef2f2", 1, "True, false, or can’t tell? Then decide", "A short report with three statements, each with its evidence, then a decision in a sentence with how sure we are.", `“they will buy it every day”: can’t tell`, "What can we conclude?", wRep, { max:4 }),
    T_("K", "#334155", "#f8fafc", 2, "Take your own sample (two pages)", "The last two pages: a made-up school of 120, and thirty rows of random numbers, one for each student in your class. Everyone finds the mean of their own ten, and the class plots them all. Keep “how many” at 2: the second page goes with the first.", `30 samples gather around the true mean`, "Take your own sample.", wOwnS, { max:2, tag:"class activity", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const q = { tab:3, kind:"high", ctx:"reads", v:[2, 3, 3, 4, 5, 6, 8, 8, 6], far:25, far2:30 }, R = ENG.wm.derive(q), M = R.M, W0 = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${picP("wm", q, R, 62, { at:"join", t:1, W:360, H:190, u:11.5 })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">nine students read 2 to 8 books. Then Tui joins, who has read 25.</span></div>${[["mean", `${nsV(M.mean.a)} to ${nsV(M.mean.b)}`, "it uses every value, so 25 pulls it up"], ["median", `${V(M.med.a)} to ${V(M.med.b)}`, "the middle moves half a place"], ["range", `${V(M.range.a)} to ${V(M.range.b)}`, "one end has moved a long way"], ["typical?", "use the median", "it is still in among the others"]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${W0(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Outliers, Shape and Conclusions", paper:"Outliers, Shape and Conclusions", code:"Stage 4 · MA4-DAT-C-02",
    types:TYPES, levels:LV_(["dot plots, choices to circle", "all four measures, a bank of reasons", "several values move, more kinds of graph", "two good arguments, statements that sound true"]), example,
    yourTurn:turns([
      ["AB", "Make up ten values with one outlier. Write a reason why it could be there."],
      ["CD", "Write six numbers. Add one more so that the mean goes up but the range stays the same."],
      ["EF", "Think of something at school that would be negatively skewed. Sketch its shape."],
      ["G", "Time ten goes at two different tasks. Which one are you more consistent at?"],
      ["HIJK", "Find a headline that says what “people think”. How many people were asked, and how were they picked?"],
      ["CDE", "When would you want to know the mean, even though there is an outlier?"]
    ]),
    api:{ ePic, dzSVG, newSchool, get SCHOOL(){ return SCHOOL; } } });
