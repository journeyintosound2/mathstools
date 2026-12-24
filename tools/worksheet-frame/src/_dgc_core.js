  /* =====================================================================
     CLASSIFYING AND DRAWING DATA: THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/data-graphs-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;
     the quizzes' question makers; the drawing board; then ws/common.js and ws/draw.js. Change those, then re-run build.py
     and tools/worksheet-frame/rebuild.py . classifying-and-drawing-data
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
/* does this step of the tool need its list of data beside the graph? */
const needData = () => { const q = ENG.bg && ENG.bg.S.q; return !!q && ["dot", "stem", "cls", "each"].includes(q.kind); };
  const HOOK = { $:() => null, hide:hideFor, scene:sceneFor, data:needData, redraw:() => {} };
const ENG = {};
ENG.kd = (function(HOOK){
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
     MATHS (DOM-free): kinds of variable, cards, topics and datasets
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
  const tallyN = v => { const m = {}; v.forEach(x => { m[x] = (m[x] || 0) + 1; }); return m; };
  /* classes: a ≤ value < a + w */
  function classesOf(v, w){
    const lo = Math.floor(minOf(v) / w) * w, hi = Math.floor(maxOf(v) / w) * w, out = [];
    for(let a = lo; a <= hi + 1e-9; a += w) out.push({ a, b:a + w, f:v.filter(x => x >= a && x < a + w).length });
    return out;
  }

  /* ---------------- the four kinds of variable ----------------
     num: numerical. The order nom, ord, dis, con is the ladder in the second tab: each can do what the one before can, and one thing more. */
  const KIND = {
    nom:{ n:"Nominal", num:false, full:"categorical, nominal", rule:"no order", yes:"no" },
    ord:{ n:"Ordinal", num:false, full:"categorical, ordinal", rule:"in an order", yes:"yes" },
    dis:{ n:"Discrete", num:true, full:"numerical, discrete", rule:"separate values", yes:"no" },
    con:{ n:"Continuous", num:true, full:"numerical, continuous", rule:"no gaps", yes:"yes" }
  };
  const KORD = ["nom", "ord", "dis", "con"];

  /* ---------------- cards to sort (tab 1) ----------------
     v: the variable · q: what was asked · each: what the answers belong to, one at a time · a: five answers (made up)
     numbers: u = unit after a value; z = two values to zoom in on (dis: neighbours; con: the first zoom, the second is a tenth of it)
     avg: what the average says · r1: why it is numerical or categorical (for a number that is only a label) · r2: why it is the kind it is
     cats: every category, in order if it has one · lab: what the order runs from and to · tr: a tricky one */
  const CARDS = [
    { id:"pets", k:"dis", v:"Number of pets", q:"How many pets do you have?", each:"student", a:[0, 2, 1, 3, 2], z:[1, 2], avg:"pets for each student", r2:"Pets are counted. Nobody has 1½ pets." },
    { id:"goals", k:"dis", v:"Goals in a game", q:"How many goals did we score in each game?", each:"game", a:[2, 0, 3, 1, 4], z:[2, 3], avg:"goals in each game", r2:"Goals are counted. There's no such thing as 2½ goals." },
    { id:"msgs", k:"dis", v:"Messages sent today", q:"How many messages have you sent today?", each:"student", a:[14, 32, 8, 21, 17], z:[14, 15], avg:"messages for each student", r2:"Messages are counted: 14 or 15, with nothing in between." },
    { id:"books", k:"dis", v:"Books read this term", q:"How many books have you finished this term?", each:"student", a:[3, 0, 5, 2, 4], z:[2, 3], avg:"books for each student", r2:"Finished books are counted: 2 or 3, with nothing in between." },
    { id:"letters", k:"dis", v:"Letters in your name", q:"How many letters are in your first name?", each:"student", a:[4, 7, 5, 6, 3], z:[5, 6], avg:"letters in a name", r2:"Letters are counted. No name has 5½ letters." },
    { id:"people", k:"dis", v:"People in each car", q:"How many people are in each car at the gate?", each:"car", a:[1, 2, 1, 4, 3], z:[1, 2], avg:"people in each car", r2:"People are counted: 1 or 2, with nothing in between." },
    { id:"score", k:"dis", v:"Quiz score out of 10", q:"How many questions did you get right?", each:"student", a:[7, 9, 6, 10, 8], z:[7, 8], avg:"questions right for each student", r2:"Right answers are counted: 7 or 8, with nothing in between." },
    { id:"shoe", k:"dis", v:"Shoe size", q:"What is your shoe size?", each:"student", a:[7, 8.5, 6, 9, 7.5], z:[8, 8.5], step:.5, half:true, avg:"is about the middle of the group", tr:true, r2:"Sizes go up in steps: 8, 8½, 9. There's no size between 8 and 8½. The length of your foot would be continuous." },
    { id:"steps", k:"dis", v:"Steps walked today", q:"How many steps have you walked today?", each:"student", a:[8214, 6530, 10350, 7402, 9118], z:[8214, 8215], avg:"steps for each student", tr:true, r2:"Big numbers, but steps are still counted. There's nothing between 8214 and 8215." },

    { id:"height", k:"con", v:"Height", q:"How tall are you?", each:"student", a:[158, 163, 149, 171, 155], u:" cm", z:[162, 163], avg:"tall, on average", r2:"Height is measured. Between 162 cm and 163 cm there's always another height." },
    { id:"race", k:"con", v:"Time to run 100 m", q:"How long do you take to run 100 m?", each:"student", a:[15.2, 14.8, 17.1, 16.3, 15.9], u:" s", z:[15, 16], avg:"to run it, on average", r2:"Time is measured. A better stopwatch always finds a time in between." },
    { id:"temp", k:"con", v:"Temperature at noon", q:"How warm was it at noon?", each:"day", a:[24, 27.5, 22, 19, 25], u:"°C", z:[24, 25], avg:"at noon, on average", r2:"Temperature is measured. To get from 24°C to 25°C it passes through everything in between." },
    { id:"hand", k:"con", v:"Hand span", q:"How wide is your hand span?", each:"student", a:[18.5, 20, 17.2, 19.1, 21], u:" cm", z:[18, 19], avg:"wide, on average", r2:"Length is measured. Between 18 cm and 19 cm there's always another length." },
    { id:"sleep", k:"con", v:"Hours of sleep", q:"How long did you sleep last night?", each:"student", a:[8.5, 7, 9.2, 8, 7.5], u:" h", z:[7, 8], avg:"of sleep, on average", r2:"Time is measured. You can sleep for any part of an hour." },
    { id:"jump", k:"con", v:"Length of a long jump", q:"How far did you jump?", each:"student", a:[2.8, 3.1, 2.5, 3.4, 2.9], u:" m", z:[2, 3], avg:"long, on average", r2:"Length is measured. Between 2 m and 3 m there's always another length." },
    { id:"water", k:"con", v:"Water drunk today", q:"How much water have you drunk today?", each:"student", a:[1.2, .8, 2, 1.5, 1.1], u:" L", z:[1, 2], avg:"each, on average", r2:"Volume is measured. You can stop drinking at any amount." },
    { id:"bag", k:"con", v:"Mass of your school bag", q:"How heavy is your school bag?", each:"student", a:[4.2, 6.1, 5.3, 3.8, 7], u:" kg", z:[4, 5], avg:"for each bag, on average", r2:"Mass is measured. Between 4 kg and 5 kg there's always another mass." },
    { id:"age", k:"con", nu:true, v:"Age in whole years", q:"How old are you, in years?", each:"student", a:[12, 13, 13, 12, 14], u:" years", z:[12, 13], avg:"old, on average", tr:true, r2:"You don't jump from 12 to 13: you pass 12½ on the way. Age is measured, and we round it down to whole years." },
    { id:"bus", k:"con", v:"Minutes on the bus", q:"How many minutes is your bus trip, to the nearest minute?", each:"student", a:[12, 25, 8, 17, 30], u:" min", z:[12, 13], avg:"on the bus, on average", tr:true, r2:"The answers are whole numbers only because we rounded them. A trip can take 12 minutes and 20 seconds." },

    { id:"travel", k:"nom", v:"Way to get to school", q:"How do you get to school?", each:"student", a:["Bus", "Walk", "Car", "Bus", "Bike"], cats:["Bus", "Walk", "Car", "Bike"], r2:"Bus, walk, car or bike: no way of travelling comes before another." },
    { id:"eyes", k:"nom", v:"Eye colour", q:"What colour are your eyes?", each:"student", a:["Brown", "Blue", "Green", "Brown", "Hazel"], cats:["Brown", "Blue", "Green", "Hazel"], r2:"Colours are names. No eye colour comes before another." },
    { id:"sport", k:"nom", v:"Friday sport", q:"Which sport do you do on Fridays?", each:"student", a:["Soccer", "Tennis", "Netball", "Soccer", "Cricket"], cats:["Soccer", "Tennis", "Netball", "Cricket"], r2:"Sports are names. No sport comes before another." },
    { id:"kpet", k:"nom", v:"Kind of pet", q:"What kind of pet do you have?", each:"student", a:["Dog", "Fish", "Cat", "Dog", "Rabbit"], cats:["Dog", "Fish", "Cat", "Rabbit"], r2:"Kinds of pet are names, and no kind comes before another. How many pets would be discrete." },
    { id:"music", k:"nom", v:"Music you like most", q:"What kind of music do you like most?", each:"student", a:["Pop", "Rock", "Hip hop", "Pop", "Country"], cats:["Pop", "Rock", "Hip hop", "Country"], r2:"Kinds of music are names. No kind comes before another." },
    { id:"fruit", k:"nom", v:"Fruit in your lunch box", q:"Which fruit is in your lunch box?", each:"student", a:["Apple", "Banana", "Grapes", "Apple", "Orange"], cats:["Apple", "Banana", "Grapes", "Orange"], r2:"Fruits are names. No fruit comes before another." },
    { id:"postcode", k:"nom", v:"Postcode", q:"What is your postcode?", each:"student", a:[2217, 2200, 2208, 2217, 2222], tr:true, no:"isn't anybody's postcode, and it tells us nothing.", r1:"A postcode is a label made of digits. Adding postcodes means nothing.", r2:"A larger postcode isn't more of anything. It's only a label for a place." },
    { id:"jersey", k:"nom", v:"Jersey number", q:"What number is on your jersey?", each:"player", a:[7, 23, 4, 11, 10], tr:true, no:"tells us nothing about the players.", r1:"A jersey number says who the player is, not how many or how much.", r2:"Number 23 isn't more than number 7. The numbers are only labels." },
    { id:"route", k:"nom", v:"Bus route number", q:"Which bus do you catch?", each:"student", a:[14, 302, 57, 302, 88], tr:true, no:"isn't a bus anyone can catch.", r1:"A route number is the bus's name. Adding route numbers means nothing.", r2:"Route 302 isn't more bus than route 14. The numbers are only labels." },
    { id:"locker", k:"nom", v:"Locker number", q:"What is your locker number?", each:"student", a:[12, 108, 45, 73, 9], tr:true, no:"tells us nothing about the students.", r1:"A locker number says which locker, not how many or how much.", r2:"Locker 108 isn't more than locker 9. The numbers are only labels." },

    { id:"shirt", k:"ord", v:"Shirt size", q:"What size sports shirt do you need?", each:"student", a:["M", "S", "XL", "L", "M"], cats:["S", "M", "L", "XL"], lab:["smaller", "larger"], r2:"S, M, L, XL: the sizes have an order." },
    { id:"spice", k:"ord", v:"How spicy you like it", q:"How spicy do you like your food?", each:"student", a:["Medium", "Mild", "Hot", "Mild", "Very hot"], cats:["Mild", "Medium", "Hot", "Very hot"], lab:["milder", "hotter"], r2:"Mild, medium, hot, very hot: the answers have an order." },
    { id:"hard", k:"ord", v:"How hard homework was", q:"How did you find the homework?", each:"student", a:["OK", "Hard", "Easy", "OK", "Too hard"], cats:["Easy", "OK", "Hard", "Too hard"], lab:["easier", "harder"], r2:"Easy, OK, hard, too hard: the answers have an order." },
    { id:"often", k:"ord", v:"How often you read", q:"How often do you read for fun?", each:"student", a:["Often", "Never", "Sometimes", "Daily", "Often"], cats:["Never", "Sometimes", "Often", "Daily"], lab:["less often", "more often"], r2:"Never, sometimes, often, daily: the answers have an order." },
    { id:"medal", k:"ord", v:"Medal won", q:"Which medal did you win?", each:"swimmer", a:["Silver", "Bronze", "Gold", "Bronze", "Silver"], cats:["Bronze", "Silver", "Gold"], lab:["third", "first"], r2:"Bronze, silver, gold: the medals have an order." },
    { id:"agree", k:"ord", v:"Longer lunch: agree?", q:"Should lunch be longer?", each:"student", a:["Agree", "Not sure", "Disagree", "Agree", "Agree"], cats:["Disagree", "Not sure", "Agree"], lab:["against", "for"], r2:"Disagree, not sure, agree: the answers have an order." },
    { id:"swim", k:"ord", v:"Swimming level", q:"Which swimming group are you in?", each:"student", a:["Improver", "Beginner", "Advanced", "Beginner", "Improver"], cats:["Beginner", "Improver", "Advanced"], lab:["newer", "stronger"], r2:"Beginner, improver, advanced: the groups have an order." },
    { id:"juice", k:"ord", v:"Size of juice", q:"What size juice did you buy?", each:"student", a:["Large", "Small", "Medium", "Small", "Large"], cats:["Small", "Medium", "Large"], lab:["smaller", "larger"], r2:"Small, medium, large: the sizes have an order. The volume in millilitres would be continuous." },
    { id:"place", k:"ord", v:"Place in the race", q:"Where did you finish in the race?", each:"runner", a:["3rd", "1st", "5th", "2nd", "4th"], nums:[3, 1, 5, 2, 4], cats:["1st", "2nd", "3rd", "4th", "5th"], lab:["faster", "slower"], tr:true, no:"is what you get whoever runs, fast or slow. It tells us nothing.", r1:"A place is a position in a line, not an amount. Add up the places of any five runners and you always get 15.", r2:"1st, 2nd, 3rd: the places have an order, but not how far apart the runners were." }
  ];
  const byId = L => { const o = {}; L.forEach(c => { o[c.id] = c; }); return o; };
  const CARDI = byId(CARDS);
  const numsOf = c => c.nums || (typeof c.a[0] === "number" ? c.a : null);
  /* a value as it is written on a card: 8½, 163 cm */
  const hf = x => { const w = Math.floor(x + 1e-9); return Math.abs(x - w - .5) < 1e-9 ? w + "½" : vs(x); };
  const valT = (c, x) => typeof x === "number" ? (c.half ? hf(x) : c.k === "nom" ? String(x) : vs(x)) : x;
  const meanOf = c => { const v = numsOf(c); return v ? sum(v) / v.length : null; };
  /* why, in one line, for a card dropped in the wrong place */
  const why1 = c => c.own ? (KIND[c.k].num ? "Its answers are amounts, so an average makes sense." : "Its answers are names or labels, so an average makes no sense.")
    : c.r1 || (KIND[c.k].num ? `An average makes sense: about ${meanT(c)}${c.u || ""}.` : `${c.a[0]} + ${c.a[1]} = ? There's nothing to add up.`);
  const meanT = c => { const m = Math.round(meanOf(c) * 10) / 10; return vs(m); };
  const why2 = c => c.own ? { nom:"Its answers have no order of their own.", ord:"Its answers have an order.", dis:"It can only take separate values.", con:"There is always a value in between." }[c.k] : c.r2;

  /* ---------------- one topic, four questions (tab 2) ----------------
     each kind: [question, five answers, note]; ord's note is the order; dis and con: the unit for the average */
  const TOPICS = [
    { id:"sleep", t:"Sleep", nom:["What woke you up this morning?", ["Alarm", "Parent", "Pet", "Alarm", "Sunlight"]], ord:["How well did you sleep?", ["Well", "Badly", "OK", "Well", "OK"], ["Badly", "OK", "Well"]], dis:["How many times did you wake up?", [0, 2, 1, 0, 1], " times"], con:["How long did you sleep?", [8.5, 7.2, 9.1, 8, 7.8], " h"] },
    { id:"music", t:"Music", nom:["What kind of music do you like most?", ["Pop", "Rock", "Hip hop", "Pop", "Country"]], ord:["How often do you listen to music?", ["Often", "Never", "Sometimes", "Daily", "Often"], ["Never", "Sometimes", "Often", "Daily"]], dis:["How many songs did you play today?", [6, 0, 3, 12, 9], " songs"], con:["How long did you listen today?", [22.5, 0, 10.5, 45, 34], " min"] },
    { id:"lunch", t:"Lunch", nom:["What did you have for lunch?", ["Wrap", "Sushi", "Sandwich", "Wrap", "Salad"]], ord:["How hungry were you?", ["Very", "A bit", "Not at all", "Very", "A bit"], ["Not at all", "A bit", "Very"]], dis:["How many pieces of fruit did you eat?", [1, 2, 0, 1, 3], " pieces"], con:["How much water did you drink?", [.6, .4, .9, .5, .7], " L"] },
    { id:"trip", t:"The trip to school", nom:["How do you get to school?", ["Bus", "Walk", "Car", "Bus", "Bike"]], ord:["Were you early, on time or late?", ["Early", "On time", "Late", "Early", "On time"], ["Early", "On time", "Late"]], dis:["How many traffic lights do you pass?", [4, 0, 7, 2, 5], " lights"], con:["How far is it?", [2.4, .8, 5.1, 3, 1.7], " km"] },
    { id:"reading", t:"Reading", nom:["What kind of book are you reading?", ["Fantasy", "Comic", "Sport", "Comic", "Science"]], ord:["How hard is it to read?", ["OK", "Easy", "Hard", "OK", "Easy"], ["Easy", "OK", "Hard"]], dis:["How many books have you finished this term?", [3, 0, 5, 2, 4], " books"], con:["How long did you read for last night?", [20, 0, 35.5, 12, 25], " min"] },
    { id:"sport", t:"Sport", nom:["Which sport do you play?", ["Soccer", "Tennis", "Netball", "Soccer", "Cricket"]], ord:["How tired were you after the game?", ["Very", "A bit", "Not at all", "A bit", "Very"], ["Not at all", "A bit", "Very"]], dis:["How many games have you played this season?", [6, 8, 7, 4, 9], " games"], con:["How far did you run in the game?", [4.2, 5.8, 3.1, 6.4, 5], " km"] },
    { id:"pets", t:"Pets", nom:["What kind of pet is it?", ["Dog", "Cat", "Fish", "Dog", "Rabbit"]], ord:["How big is it?", ["Large", "Medium", "Small", "Medium", "Small"], ["Small", "Medium", "Large"]], dis:["How many times do you feed it each day?", [2, 3, 1, 2, 2], " times"], con:["What is its mass?", [28.4, 4.1, .2, 12.5, 1.8], " kg"] },
    { id:"weather", t:"The weather", each:"day", nom:["Which way was the wind blowing?", ["North", "West", "South", "South", "East"]], ord:["How cloudy was it?", ["Clear", "A few clouds", "Overcast", "Clear", "Overcast"], ["Clear", "A few clouds", "Overcast"]], dis:["How many times did it start to rain?", [0, 1, 3, 0, 2], " times"], con:["How much rain fell?", [0, 2.4, 18.6, 0, 7.5], " mm"] },
    { id:"phone", t:"Phones", nom:["Which app did you open first today?", ["Messages", "Camera", "Maps", "Messages", "Music"]], ord:["How full is the battery?", ["Half full", "Full", "Nearly flat", "Full", "Half full"], ["Nearly flat", "Half full", "Full"]], dis:["How many messages did you send today?", [14, 32, 8, 21, 17], " messages"], con:["How long did you use it today?", [1.4, 2.6, .8, 3.1, 2.1], " h"] },
    { id:"trees", t:"Trees in the playground", each:"tree", nom:["What kind of tree is it?", ["Gum", "Wattle", "Fig", "Gum", "Banksia"]], ord:["How much shade does it give?", ["Lots", "None", "Lots", "Some", "Some"], ["None", "Some", "Lots"]], dis:["How many nests are in it?", [2, 0, 1, 3, 0], " nests"], con:["How tall is it?", [14.2, 3.6, 9.5, 11.8, 4.4], " m"] }
  ];
  const TOPI = byId(TOPICS);

  /* ---------------- which graph? (tab 3) ----------------
     Every dataset is made up. gs: the four graphs to choose from. ps: things somebody wants to know; ask: the question · see: "we want to …"
     g: for each graph [verdict, reason]: good · ok (it works, but) · no. A question can have more than one good graph. */
  const GN = { col:"column graph", pict:"pictogram", pie:"sector graph", bar:"divided bar graph", dot:"dot plot", stem:"stem-and-leaf plot", hist:"histogram", line:"line graph" };
  /* what each graph is good for: the reason to choose it */
  const BEC = { col:"the heights are easy to compare", pict:"the longest row stands out at a glance", pie:"each sector is a share of the whole", bar:"each part is a share of the whole bar", dot:"every value is there, one dot for each", stem:"it keeps every value, in order", hist:"the classes show where most of the values are", line:"the points are in time order, so the line shows the change" };
  const DATA = [
    { id:"travel", t:"24 students were asked how they get to school.", v:"Way of travelling", k:"nom", kr:"Bus, car, walk and bike are names, and none comes before another.", kp:"names with no order", x:"Way of travelling", y:"Number of students", of:"students", cats:["Bus", "Car", "Walk", "Bike"], f:[9, 7, 5, 3], K:2, sy:"person", src:"class survey", gs:["col", "pict", "pie", "line"],
      ps:[{ ask:"Which way is the most common?", see:"see which way is the most common", g:{ col:["good", "Heights are easy to compare, so the tallest column answers the question."], pict:["good", "The longest row answers the question at a glance."], pie:["ok", "The largest sector answers it, but 9 and 7 look close."], line:["no", "There is nothing between bus and car, so a line joining them means nothing."] } },
        { ask:"What share of the class rides a bike?", see:"see a share of the class", g:{ col:["ok", "It shows 3 students, but we have to work out the share ourselves."], pict:["ok", "It shows 3 students, but we have to work out the share ourselves."], pie:["good", "The whole circle is the class, so the sector for bike is its share."], line:["no", "There is nothing between bus and car, so a line joining them means nothing."] } }] },
    { id:"shirts", t:"25 students were asked what size sports shirt they need.", v:"Shirt size", k:"ord", kr:"S, M, L and XL are names, and they have an order.", kp:"names in an order", x:"Shirt size", y:"Number of students", of:"students", cats:["S", "M", "L", "XL"], f:[6, 10, 7, 2], src:"class survey", gs:["col", "bar", "pie", "line"],
      ps:[{ ask:"How many of each size should we order?", see:"read a number for each size", g:{ col:["good", "Read each height against the scale. The sizes stay in order along the bottom."], bar:["ok", "The sizes stay in order, but there is no scale to read a number from."], pie:["ok", "It shows shares of the class, not the numbers to order."], line:["no", "There is no size between S and M, so a line joining them means nothing."] } },
        { ask:"What share of the class needs a large or an extra large?", see:"see a share of the class", g:{ col:["ok", "We have to add two heights, then compare them with the total."], bar:["good", "The two largest sizes sit side by side at one end, so their share is easy to see."], pie:["good", "The two sectors sit side by side, so their share of the circle is easy to see."], line:["no", "There is no size between S and M, so a line joining them means nothing."] } }] },
    { id:"day", t:"Zara wrote down how she spent the 24 hours of one school day.", v:"Activity", k:"nom", kr:"Sleep, school and sport are names, and none comes before another.", kp:"names with no order", x:"Activity", y:"Hours", of:"hours", cats:["Sleep", "School", "Screens", "Sport", "Other"], f:[9, 6, 3, 2, 4], src:"Zara's diary", gs:["pie", "bar", "col", "line"],
      ps:[{ ask:"What share of the day goes on school?", see:"see a share of the day", g:{ pie:["good", "The whole circle is the day, so the sector for school is its share."], bar:["good", "The whole bar is the day, so the part for school is its share."], col:["ok", "It shows 6 hours, but not that the columns make one whole day."], line:["no", "Nothing comes between sleep and school, so a line joining them means nothing."] } },
        { ask:"Which takes longer, screens or sport?", see:"compare two amounts", g:{ pie:["ok", "The sectors for 3 hours and 2 hours look much the same size."], bar:["ok", "The two parts are side by side, but they start in different places, so they are harder to compare."], col:["good", "Both columns start at 0, so even 1 hour of difference is easy to see."], line:["no", "Nothing comes between screens and sport, so a line joining them means nothing."] } }] },
    { id:"quiz", t:"15 students did a quick quiz out of 10.", v:"Quiz score", k:"dis", kr:"Right answers are counted: 7 or 8, with nothing in between.", kp:"numbers we count", x:"Score out of 10", y:"Number of students", of:"students", num:true, val:[7, 8, 5, 7, 9, 8, 7, 2, 8, 6, 7, 9, 6, 8, 7], src:"class quiz", gs:["dot", "col", "pie", "line"],
      ps:[{ ask:"How did every student go?", see:"see every student's score", g:{ dot:["good", "Every student is a dot, and the one low score sits by itself."], col:["ok", "It shows how many got each score, but not one mark for each student."], pie:["no", "The scores have an order, and a circle hides it."], line:["no", "The scores aren't readings over time, so a line joining them means nothing."] } },
        { ask:"Which score came up most often?", see:"see which score is the most common", g:{ dot:["good", "The tallest stack of dots answers the question."], col:["good", "The tallest column answers the question."], pie:["ok", "The largest sector answers it, but the scores lose their order."], line:["no", "The scores aren't readings over time, so a line joining them means nothing."] } }] },
    { id:"marks", t:"20 students sat a science test out of 60.", v:"Test mark", k:"dis", kr:"Marks are counted: 41 or 42, with nothing in between.", kp:"numbers we count", x:"Mark out of 60", y:"Number of students", of:"students", val:[41, 35, 52, 28, 44, 39, 47, 33, 56, 42, 19, 38, 45, 31, 49, 36, 43, 25, 40, 51], w:10, src:"class test", gs:["stem", "hist", "dot", "pie"],
      ps:[{ ask:"What were the exact marks, in order?", see:"read every mark, in order", g:{ stem:["good", "Every mark can be read back, and the leaves are in order."], hist:["no", "It shows how many marks are in each class, but the exact marks are gone."], dot:["ok", "Every mark has a dot, but they are spread thinly along a long line."], pie:["no", "20 different marks make 20 thin sectors, in no useful order."] } },
        { ask:"Where are most of the marks?", see:"see where most of the marks are", g:{ stem:["good", "The longest row shows where most of the marks are, and we can still read them."], hist:["good", "The tallest column shows the class with the most marks."], dot:["ok", "Nearly every mark has one dot, so the shape is hard to see."], pie:["no", "20 different marks make 20 thin sectors, in no useful order."] } }] },
    { id:"heights", t:"30 students measured their heights.", v:"Height", k:"con", kr:"Height is measured. Between 162 cm and 163 cm there is always another height.", kp:"measurements", x:"Height (cm)", y:"Number of students", of:"students", val:[158, 163, 149, 155, 171, 160, 152, 166, 157, 161, 145, 159, 164, 168, 154, 162, 173, 151, 165, 156, 147, 167, 158, 169, 153, 161, 157, 159, 163, 155], w:5, src:"our own measurements", gs:["hist", "dot", "col", "pie"],
      ps:[{ ask:"How are the heights spread out?", see:"see how the heights are spread out", g:{ hist:["good", "Classes gather the heights together, so we can see where most of them are."], dot:["ok", "Every height is there, but the dots are spread thinly and the shape is hard to see."], col:["no", "Nearly every height is different, so nearly every column is 1 or 2 high."], pie:["no", "The heights have an order, and a circle hides it."] } },
        { ask:"Exactly how tall is the tallest student?", see:"read one exact height", g:{ hist:["no", "It says only that the tallest is somewhere from 170 cm up to 175 cm."], dot:["good", "The last dot sits at the exact height."], col:["ok", "The last column sits at the exact height, but the rest of the graph is clutter."], pie:["no", "The heights have an order, and a circle hides it."] } }] },
    { id:"temp", t:"The temperature in the playground was read every hour.", v:"Temperature", k:"con", kr:"Temperature is measured, and it passes through every value in between.", kp:"measurements taken over time", x:"Time of day", y:"Temperature (°C)", of:"°C", time:true, cats:["8 am", "9 am", "10 am", "11 am", "12 pm", "1 pm", "2 pm", "3 pm"], f:[14, 16, 20, 23, 25, 27, 26, 22], dx:"Temperature (°C)", src:"our thermometer", gs:["line", "col", "dot", "pie"],
      ps:[{ ask:"How did the temperature change during the day?", see:"see the change over time", g:{ line:["good", "The points are in time order, and the line shows the rise and the fall."], col:["ok", "It shows each reading in order, but the change between them is harder to see."], dot:["no", "It shows which temperatures came up, but not when."], pie:["no", "Adding the temperatures together means nothing, so they aren't parts of a whole."] } },
        { ask:"About how warm was it at 9:30?", see:"estimate between two readings", g:{ line:["good", "The line passes through 9:30, halfway between two readings."], col:["no", "There is no column at 9:30, and nothing between the columns."], dot:["no", "It shows which temperatures came up, but not when."], pie:["no", "Adding the temperatures together means nothing, so they aren't parts of a whole."] } }] },
    { id:"rain", t:"A farmer measured the rain that fell in each of six months.", v:"Rain that fell", k:"con", kr:"Rain is measured. Between 60 mm and 61 mm there is always another amount.", kp:"measurements taken over time", x:"Month", y:"Rain (mm)", of:"mm", time:true, cats:["Jan", "Feb", "Mar", "Apr", "May", "Jun"], f:[102, 118, 96, 75, 60, 44], src:"the farmer's rain gauge", gs:["col", "line", "pie", "bar"],
      ps:[{ ask:"Is it getting drier?", see:"see the change over time", g:{ col:["good", "The months are in order, so the columns step down from February."], line:["good", "The points are in time order, and the line goes down from February."], pie:["no", "A circle has no start and no end, so it hides the order of the months."], bar:["no", "It shows each month's share of the rain. We can't see a rise or a fall."] } },
        { ask:"How much of the rain fell in January and February?", see:"see a share of the whole", g:{ col:["ok", "We have to add two heights, then compare them with the total."], line:["no", "It shows the change from month to month, not a share of the whole."], pie:["good", "The two sectors sit side by side: a little under half of the circle."], bar:["good", "The two parts sit side by side: a little under half of the bar."] } }] },
    { id:"trees", t:"The school planted 80 trees on Tree Day.", v:"Kind of tree", k:"nom", kr:"Wattle, banksia and gum are names, and none comes before another.", kp:"names with no order", x:"Tree", y:"Number of trees", of:"trees", one:"tree", cats:["Wattle", "Banksia", "Gum"], f:[40, 25, 15], K:10, sy:"tree", src:"school records", gs:["pict", "col", "pie", "line"],
      ps:[{ ask:"A poster for Kindergarten: which tree did we plant most?", see:"show young children which tree we planted most", g:{ pict:["good", "The symbols say trees, and the longest row stands out, even for someone who can't read a scale."], col:["ok", "The tallest column is clear, but young children may not know how to read the graph."], pie:["ok", "The largest sector is clear, but young children may not know that a circle means all the trees."], line:["no", "There is nothing between wattle and banksia, so a line joining them means nothing."] } },
        { ask:"How many of each tree were planted?", see:"read a number for each tree", g:{ pict:["good", "Count the symbols and multiply by 10. Half a tree is 5."], col:["good", "Read each height against the scale."], pie:["ok", "It shows shares of the 80 trees. The numbers have to be written on."], line:["no", "There is nothing between wattle and banksia, so a line joining them means nothing."] } }] }
  ];
  const DATI = byId(DATA);

  /* ---------------- questions ---------------- */
  /* a deck of eight cards: two of each kind (or four and four), one to do together, seven to sort */
  function makeDeck(set){
    const want = set && set.k1 || "mix", tricky = !set || set.trick !== false, ks = want === "num" ? ["dis", "con"] : want === "cat" ? ["nom", "ord"] : KORD, per = 8 / ks.length, D = [];
    ks.forEach(k => { const L = CARDS.filter(c => c.k === k), T = shuffle(L.filter(c => c.tr)), P = shuffle(L.filter(c => !c.tr)); let nt = !tricky ? 0 : per === 2 ? (Math.random() < .62 ? 1 : 0) : Math.min(2, T.length); D.push(...T.slice(0, nt), ...P.slice(0, per - Math.min(nt, T.length))); });
    const plain = shuffle(D.filter(c => !c.tr)), first = plain[0], rest = shuffle(D.filter(c => c !== first));
    return { tab:1, kind:"sort", ids:[first.id].concat(rest.map(c => c.id)) };
  }
  function makeTopic(set){ const w = set && set.k2, t = w && w !== "mix" && TOPI[w] ? w : pick(TOPICS).id; let o; do { o = shuffle([0, 1, 2, 3]); } while(o.every((v, i) => v === i)); return { tab:2, kind:"four", ctx:t, order:o }; }
  function makeData(set){ const w = set && set.k3 || "mix", L = DATA.filter(d => w === "mix" ? true : w === "time" ? d.time : w === "num" ? KIND[d.k].num && !d.time : !KIND[d.k].num), d = pick(L); return { tab:3, kind:"which", ctx:d.id, p:rnd(0, d.ps.length - 1) }; }
  const MAKERS = { sort:makeDeck, four:makeTopic, which:makeData };
  const KINDS = { 1:["sort"], 2:["four"], 3:["which"] };
  const makeQ = (tab, set) => MAKERS[KINDS[tab][0]](set);
  const DEFQ = {
    1:() => ({ tab:1, kind:"sort", ids:["pets", "shirt", "height", "postcode", "travel", "age", "msgs", "spice"] }),
    2:() => ({ tab:2, kind:"four", ctx:"sleep", order:[2, 0, 3, 1] }),
    3:() => ({ tab:3, kind:"which", ctx:"travel", p:0 })
  };
  function derive(q){
    if(q.tab === 1){ const D = q.own ? q.own.map((c, i) => ({ id:"own" + i, v:c.v, k:c.k, own:true })) : q.ids.map(id => CARDI[id]); return { tab:1, kind:q.kind, D, c:D[0], own:!!q.own }; }
    if(q.tab === 2){ const t = TOPI[q.ctx], rows = KORD.map(k => { const r = t[k]; return { k, q:r[0], a:r[1], cats:k === "ord" ? r[2] : null, u:r[2] && k !== "ord" ? r[2] : "", mean:KIND[k].num ? sum(r[1]) / r[1].length : null }; }); return { tab:2, kind:q.kind, c:t, rows, order:q.order, each:t.each || "student" }; }
    const d = DATI[q.ctx], R = { tab:3, kind:q.kind, c:d, p:d.ps[q.p], pi:q.p, gs:d.gs };
    Object.assign(R, dataOf(d)); R.good = d.gs.filter(g => R.p.g[g][0] === "good"); R.bad = d.gs.find(g => R.p.g[g][0] === "no"); return R;
  }
  /* what each graph needs, from one dataset */
  function dataOf(d){
    const o = { cats:d.cats, f:d.f, v:d.val || (d.time ? d.f : null) };
    if(d.val){ const lo = minOf(d.val), hi = maxOf(d.val), m = tallyN(d.val); o.cats = []; o.f = []; for(let x = lo; x <= hi; x++){ o.cats.push(String(x)); o.f.push(m[x] || 0); } }
    o.N = sum(o.f); o.sc = niceScale(maxOf(o.f)); return o;
  }
  const okQ = () => ({ ok:true });
  const qSig = q => [q.tab, q.kind, q.ctx, (q.ids || []).join(), (q.own || []).map(c => c.v + c.k).join(), q.p, (q.order || []).join("")].join("|");


  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3];
  const S = { set:{ tab:1, k1:"mix", k2:"mix", k3:"mix", trick:true, pred:true },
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
  const lcV = c => c.own ? c.v : lc1(c.v);
  const KH = k => `<span class="kd_${k}">${KIND[k].n.toLowerCase()}</span>`;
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
    ({ 1:stepsSort, 2:stepsFour, 3:stepsWhich })[q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }
  const andL = (a, w) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + (w || "and") + " " + a[a.length - 1];

  /* ---------------- tab 1: one card together, then the rest ---------------- */
  function stepsSort(add, R, set){
    const n = R.D.length;
    if(!R.own){
      const c = R.c, K = KIND[c.k], N = numsOf(c), S5 = N && sum(N), m = N && meanT(c), Nm = N && N.map(x => c.half ? hf(x) : String(x));
      if(set.pred) add("pvar", "What can change?", `Five ${c.each}s, five answers. What can change from one ${c.each} to the next?`, { live:true });
      add("var", "Name the variable", `${c.v} can be different for each ${c.each}. Something we record that can change like this is called a variable.`, { dur:1100, dyn:"pvar", w:[SENT(`variable: ${htm(lcV(c))}`)] });
      if(set.pred) add("pk1", "Numerical or categorical?", "Would an average of these answers mean something? Drag the card along the path, or tap a box.", { live:true });
      add("k1", N ? "Try to average them" : "Is there anything to average?", K.num ? `Add them and share the total equally: ${m}${c.u || ""} ${c.avg}. That means something, so the variable is numerical.`
        : N ? `Add them and share the total equally: ${m} ${c.no} So the variable is categorical, even though the answers have digits in them.`
        : `${c.a[0]} + ${c.a[1]} + … isn't anything. The answers are names, so the variable is categorical.`, { dur:3400, dyn:"pk1", w:N ? [(t => t.length > 34 ? `${vs(S5)} ÷ 5 = ${m}` : t)(`(${N.map(x => vs(x)).join(" + ")}) ÷ 5 = ${m}`), SENT(K.num ? "the average means something: numerical" : "the average means nothing: categorical")] : [SENT("nothing to add up: categorical")] });
      if(set.pred) add("pk2", K.num ? "Discrete or continuous?" : "Ordinal or nominal?", K.num ? "Could there be a value in between? Drag the card, or tap a box." : "Do the answers have an order of their own? Drag the card, or tap a box.", { live:true });
      add("k2", K.num ? "Look in between" : "Look for an order", `${c.r2} So the variable is ${K.n.toLowerCase()}.`, { dur:4200, dyn:"pk2", w:[SENT(K.num ? (c.k === "dis" ? "nothing in between: discrete" : "always a value in between: continuous") : c.k === "ord" ? "an order of its own: ordinal" : "no order of its own: nominal"), ANSL(`${htm(lcV(c))}: ${K.full}`)] });
    }
    add("live", R.own ? "Sort our cards" : "Your turn: sort the rest", `${R.own ? n : n - 1} cards. Drag each one along the path, or tap a card and then a box.`, { live:true, dur:600 });
  }
  /* ---------------- tab 2: one topic, four questions ---------------- */
  function stepsFour(add, R, set){
    const [N, O, D, C] = R.rows, m = r => vs(Math.round(r.mean * 10) / 10) + r.u, lo = Math.floor(minOf(C.a.filter(x => x > 0))), z = lo < 1 ? [0, 1] : [lo, lo + 1];
    if(set.pred) add("match", "Match each question to its kind of data", "Read the question and its five answers. Drag a label to each row, or tap a label and then a row.", { live:true });
    add("kinds", "Same topic, four kinds of data", "Nobody and nothing has changed except the question. The question we ask decides the kind of data we get.", { dur:1500, dyn:"match", w:R.rows.map(r => SENT(`${KIND[r.k].n.toLowerCase()}: ${{ nom:"names, no order", ord:"names in an order", dis:"separate numbers", con:"any number in between" }[r.k]}`)) });
    add("t1", "Count them", "Any answers can be counted, so all four can tell us which answer came up most often.", { dur:1800, w:[] });
    add("t2", "Put them in order", `${O.cats.join(", ")}: those have an order, and so do numbers. ${andL(uniq(N.a).slice(0, 3))} don't.`, { dur:1300 });
    if(set.pred) add("pavg", "Which could we average?", "For which questions would an average mean something? Tap those rows.", { live:true });
    add("t3", "Find an average", `Numbers can be added and shared out: ${m(D)} and ${m(C)}, on average. ${O.a[0]} + ${lc1(O.a[1])} isn't anything.`, { dur:1300, dyn:"pavg" });
    add("t4", "Look in between", `${N.k ? "" : ""}Between ${z[0]}${C.u} and ${z[1]}${C.u} there is always another value. The other three have nothing in between.`, { dur:1300, w:[ANSL("each kind can do what the one above it can, and one thing more")] });
    add("live", "Your turn: choose the question", "A new topic each time. Choose the question that gives the kind of data we want.", { live:true, dur:600 });
  }
  /* ---------------- tab 3: which graph? ---------------- */
  const G1 = R => R.good[0];
  function stepsWhich(add, R, set){
    const d = R.c, p = R.p, K = KIND[d.k], g = G1(R), many = R.good.length > 1;
    if(set.pred) add("pkind", "What kind of data?", `Look at the ${lc1(d.v)}. Drag the card to a box, or tap one.`, { live:true });
    add("kind", "Name the kind of data", `${d.kr} So the data are ${K.full}.`, { dur:1500, dyn:"pkind", w:[SENT(`${htm(lc1(d.v))}: ${K.full}`)] });
    if(set.pred) add("pgr", "Which graph would you choose?", `Here are the same data four ways. ${p.ask} Tap the graph you would choose.`, { live:true });
    add("good", many ? "More than one good answer" : "One fits best", many ? `The ${andL(R.good.map(x => GN[x]))} both answer the question. We can choose either, if we can say why.` : `The ${GN[g]} answers the question best. ${p.g[g][1]}`, { dur:900, dyn:"pgr", w:[SENT(`we want to ${htm(p.see)}`)] });
    if(set.pred) add("pwhy", "Say why", `Which reason fits the ${GN[g]}?`, { live:true });
    add("why", "Justify the choice", `We chose a ${GN[g]} because ${BEC[g]}. ${p.g[g][1]}`, { dur:1300, dyn:"pwhy", w:[ANSL(`${GN[g]}: ${BEC[g]}`)] });
    if(R.bad) add("no", `Why not a ${GN[R.bad]}?`, p.g[R.bad][1], { dur:1300, w:[SENT(`not a ${GN[R.bad]}`)] });
    add("live", "Your turn: change the question", "The data stay the same. Change what we want to know, and see whether the best graph changes too.", { live:true, dur:600 });
  }

  /* what the class chose, added to the step that answers it */
  function tipOf(s){
    const R = S.R, V = S.votes, v = s.dyn ? V[s.dyn] : null; if(!s.dyn || !S.set.pred || v == null) return s.tip;
    const add = t => s.tip + " " + t, k = s.dyn, just = "Just as we said.";
    if(k === "pvar") return add(v === "0" ? just : v === "1" ? "We said the question, but everyone was asked the same one." : `We said how many ${R.c.each}s there are, but that stays at five.`);
    if(k === "pk1") return add((v === "num") === KIND[R.c.k].num ? just : `We said ${v === "num" ? "numerical" : "categorical"} first.`);
    if(k === "pk2") return add(v === R.c.k ? just : `We said ${KIND[v].n.toLowerCase()} first.`);
    if(k === "match"){ const n = KORD.filter(r => v[r] === r).length, all = KORD.filter(r => v[r]).length; return all ? add(n === 4 ? "All four, just as we said." : `We had ${n} of the 4 right.`) : s.tip; }
    if(k === "pavg"){ const ok = KORD.every(r => !!v[r] === KIND[r].num); return add(ok ? just : v.ord && !v.nom ? "We tapped the ordinal row too: its answers have an order, but no size to add." : "We chose different rows."); }
    if(k === "pkind") return add(v === R.c.k ? just : `We said ${KIND[v].n.toLowerCase()} first.`);
    if(k === "pgr"){ const x = R.p.g[v]; return add(x[0] === "good" ? `We chose the ${GN[v]}.` : `We chose the ${GN[v]}. ${x[0] === "ok" ? "It works, but… " : ""}${x[1]}`); }
    if(k === "pwhy") return add(v === "0" ? just : v === "1" ? "The reason we chose fits a different graph." : "Looking good isn't a reason: the graph has to answer the question.");
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours: nominal orange, ordinal purple, discrete blue, continuous teal; a choice still to be checked pink; right green.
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
  /* four colours, one for each kind of variable: the colour, a dark one for words, a pale one behind */
  const KK = { nom:"#ea580c", ord:"#7c3aed", dis:"#2563eb", con:"#0d9488" }, KKD = { nom:"#c2410c", ord:"#6d28d9", dis:"#1d4ed8", con:"#0f766e" }, KKF = { nom:"#fff7ed", ord:"#f5f3ff", dis:"#eff6ff", con:"#f0fdfa" };
  const OKC = "#16a34a", NOC = "#dc2626";
  /* words set in lines from the top, returning the height they take */
  function paraS(sp, key, t, x, y, w, fs, o){
    o = o || {}; const lh = o.lh || 1.22, L = [].concat(...String(t).split("\n").map(s => wrapT(s, fs, w, o.cls || "ui")));
    L.forEach((s, i) => sp.push(txS(key + i, x, y + fs * .8 + i * fs * lh, htmT(s), Object.assign({ fs, cls:"ui", a:"start", halo:false, pri:6 }, o, { lh:undefined }))));
    return L.length * fs * lh;
  }
  /* the size at which words fit a box, in no more than n lines */
  function paraFit(t, w, n, fs, lo){ let f = fs; while(f > (lo || 9) && (wrapT(t, f, w, "ui").length > n || wrapT(t, f, w, "ui").some(s => txW(s, f, "ui") > w))) f *= .95; return f; }
  const okS = (key, x, y, r, ok, o) => rawS(key, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${ok === "mid" ? "#d97706" : ok ? OKC : "#94a3b8"}"/>` + (ok === "mid" ? `<path d="M${(x - r * .42).toFixed(1)} ${y.toFixed(1)}h${(r * .84).toFixed(1)}" stroke="#fff" stroke-width="${(r * .28).toFixed(1)}" stroke-linecap="round"/>` : ok ? `<path d="M${(x - r * .45).toFixed(1)} ${(y + r * .03).toFixed(1)}l${(r * .32).toFixed(1)} ${(r * .34).toFixed(1)}l${(r * .58).toFixed(1)} ${(-r * .68).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(r * .26).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${(x - r * .34).toFixed(1)} ${(y - r * .34).toFixed(1)}l${(r * .68).toFixed(1)} ${(r * .68).toFixed(1)}m0 ${(-r * .68).toFixed(1)}l${(-r * .68).toFixed(1)} ${(r * .68).toFixed(1)}" stroke="#fff" stroke-width="${(r * .24).toFixed(1)}" stroke-linecap="round"/>`), 6, o == null ? 1 : o);

  /* ---------------- a card: the variable's name on a slip of paper ----------------
     its name keeps the same lines wherever it goes, so it only slides and changes size */
  function slipLines(t){
    const W = t.split(" "), len = L => Math.max(...L.map(s => s.length)), J = (a, b) => W.slice(a, b).join(" "); if(t.length <= 11 || W.length < 2) return [t];
    let b = null, c = null; for(let i = 1; i < W.length; i++){ const L = [J(0, i), J(i)]; if(!b || len(L) < len(b)) b = L; for(let m = i + 1; m < W.length; m++){ const L3 = [J(0, i), J(i, m), J(m)]; if(!c || len(L3) < len(c)) c = L3; } }
    return t.length > 23 && c && len(c) < len(b) * .8 ? c : b;   /* a long name of the class's own goes on three lines */
  }
  function slipS(sp, key, t, r, o){
    o = o || {}; const L = slipLines(t), u = G.u, fs = Math.min(u * .98, (r.w - u * .7) / Math.max(...L.map(s => txW(s, 1, "ui"))), (r.h - u * .3) / (L.length * 1.12)), c = o.c || COL.line, cy = r.y + r.h / 2;
    sp.push(rcS(key, r.x, r.y, r.w, r.h, { rx:Math.min(9, r.h * .3), fill:o.f || "#fff", c, sw:o.sw || 2, z:o.z || 4, dl:o.dl, ds:o.ds, dash:o.dash }));
    L.forEach((s, i) => sp.push(txS(key + "t" + i, r.x + r.w / 2, cy + fs * .35 + (i - (L.length - 1) / 2) * fs * 1.12, htmT(s), { fs, cls:"ui", c:o.tc || COL.ink, halo:false, z:(o.z || 4) + 1, pri:9, dl:o.dl, ds:o.ds })));
  }
  const slipH = () => G.u * 2.5;

  /* ---------------- the path: two questions, four boxes ---------------- */
  function pathGeo(A, cap, sd){
    const u = G.u, side = sd == null ? A.w >= 470 && A.h >= u * 19 : sd, o = { A, side, box:{}, dock:{}, slot:{} }; cap = cap || {};
    if(side){
      const rw = A.w * .205, g1 = A.w * .085, mw = A.w * .235, g2 = A.w * .085, bx = A.x + rw + g1 + mw + g2, bw = A.x + A.w - bx, gp = u * .45, rh = Math.min(u * 7.4, A.h * .44), BK = ["dis", "con", "ord", "nom"], need = BK.map(k => u * 1.9 + Math.max(1, Math.ceil((cap[k] || 0) / 2)) * u * 2.7), tot = sum(need), free = A.h - gp * 3, BH = need.map(v => free > tot ? v + (free - tot) / 4 : v * free / tot), BY = BH.map((_, i) => A.y + sum(BH.slice(0, i)) + gp * i);
      o.root = { x:A.x, y:A.y + A.h * .5 - rh / 2, w:rw, h:rh };
      ["num", "cat"].forEach((k, i) => { const a = BY[i * 2], h = BH[i * 2] + BH[i * 2 + 1] + gp, mh = Math.min(h - u * .6, u * 11); o.box[k] = { x:A.x + rw + g1, y:a + (h - mh) / 2, w:mw, h:mh }; });
      BK.forEach((k, i) => { o.box[k] = { x:bx, y:BY[i], w:bw, h:BH[i] }; });
      o.dock.root = (i, n) => ({ x:A.x, y:o.root.y + o.root.h + u * .5, w:rw + g1 * .3, h:slipH() });
      ["num", "cat"].forEach(k => { const b = o.box[k]; o.dock[k] = (i, n) => { n = Math.max(1, n); const h = Math.min(slipH(), (b.h - u * 5.2) / n - 3); return { x:b.x + u * .4, y:b.y + b.h - (n - i) * (h + 3) - u * .25, w:b.w - u * .8, h }; }; });
      KORD.forEach(k => { const b = o.box[k], n = Math.max(2, cap[k] || 0), cols = 2, rows = Math.ceil(n / 2), top = u * 1.75, h = Math.min(slipH() * 1.1, (b.h - top - u * .35) / rows - 3), w = (b.w - u * .8 - 4 * (cols - 1)) / cols; o.slot[k] = i => ({ x:b.x + u * .4 + (i % cols) * (w + 4), y:b.y + top + ((b.h - top - u * .3) - rows * (h + 3)) / 2 + Math.floor(i / cols) * (h + 3), w, h }); });
    } else {
      const low = A.w > 480 && A.h < u * 21, rh = u * (low ? 2.1 : 2.5), g1 = u * (low ? 1.4 : 1.7), rest = A.h - rh - g1 * 2, mh = low ? u * 5.8 : Math.min(u * 7.7, rest * .52), gp = u * .3, BK = ["dis", "con", "ord", "nom"], wt = BK.map(k => A.w < 480 ? 1 : (cap[k] || 0) > 2 ? 1.5 : cap.dis > 2 && !cap[k] || cap.nom > 2 && !cap[k] || cap.con > 2 && !cap[k] || cap.ord > 2 && !cap[k] ? .7 : 1), BW = wt.map(v => (A.w - gp * 3) * v / sum(wt)), BX = BW.map((_, i) => A.x + sum(BW.slice(0, i)) + gp * i), by = A.y + rh + g1 * 2 + mh, bh = A.y + A.h - by, rw = Math.min(A.w * .62, u * 20), mw = Math.min(A.w * .485, u * 19);
      o.root = { x:A.x, y:A.y, w:rw, h:rh };
      ["num", "cat"].forEach((k, i) => { o.box[k] = { x:i ? A.x + A.w - mw : A.x, y:A.y + rh + g1, w:mw, h:mh }; });
      BK.forEach((k, i) => { o.box[k] = { x:BX[i], y:by, w:BW[i], h:bh }; });
      o.dock.root = () => ({ x:A.x + rw + u * .5, y:A.y, w:A.w - rw - u * .5, h:rh });
      ["num", "cat"].forEach(k => { const b = o.box[k]; o.dock[k] = (i, n) => { n = Math.max(1, n); const wd = b.w > u * 15, cols = wd ? Math.min(n, 4) : n > 1 ? 2 : 1, rows = Math.ceil(n / cols), H = Math.min(slipH() * 1.25, b.h - u * (wd ? 3.1 : 4)), h = Math.min(slipH(), H / rows - 2, wd ? u * 2.1 : 1e3), w = (b.w - u * .6) / cols - 3, ww = Math.min(w, u * 9); return { x:b.x + u * .3 + (i % cols) * (w + 3) + (n === 1 ? (b.w - u * .6 - ww) / 2 : 0), y:b.y + b.h - (rows - Math.floor(i / cols)) * (h + 2) - u * .25, w:ww, h }; }; });
      KORD.forEach(k => { const b = o.box[k], bw = b.w, n = Math.max(2, cap[k] || 0), cols = n > 4 || bw > u * 9 ? 2 : 1, rows = Math.ceil(n / cols), top = bw > u * 9.6 ? u * 1.8 : u * 2.7, h = Math.min(slipH() * 1.25, (b.h - top - u * .3) / rows - 3), w = (b.w - u * .4 - 3 * (cols - 1)) / cols; o.slot[k] = i => ({ x:b.x + u * .2 + (i % cols) * (w + 3), y:b.y + top + Math.floor(i / cols) * (h + 3), w, h }); });
    }
    return o;
  }
  /* pg: the geometry; on: the boxes already reached (their part of the path is green); hot: the box under the finger */
  function pathS(sp, pg, on, hot, pend){
    const u = G.u, side = pg.side, R = pg.root, B = pg.box, Q = { root:"Would an average mean something?", num:"Could there be a value in between?", cat:"Do the answers have an order?" };
    const edge = (key, a, b, t, act) => {
      const p = side ? [a.x + a.w, a.y + a.h / 2] : [clamp(b.x + b.w / 2, a.x + u, a.x + a.w - u), a.y + a.h], q = side ? [b.x, b.y + b.h / 2] : [b.x + b.w / 2, b.y], m = lerp2(p, q, .5);
      sp.push(lnS("e" + key, p, q, act ? OKC : "#94a3b8", { sw:act ? 4 : 2, z:1 }));
      const w = txW(t, u * .82, "ui") + u * .6; sp.push(rcS("eb" + key, m[0] - w / 2, m[1] - u * .6, w, u * 1.2, { rx:u * .6, fill:"#fff", c:act ? OKC : "#cbd5e1", sw:1.4, z:2 })); sp.push(txS("et" + key, m[0], m[1] + u * .29, t, { fs:u * .82, cls:"ui", c:act ? "#166534" : COL.muted, halo:false, z:3, pri:7 }));
    };
    edge("num", R, B.num, "yes", on.num); edge("cat", R, B.cat, "no", on.cat);
    edge("dis", B.num, B.dis, "no", on.dis); edge("con", B.num, B.con, "yes", on.con); edge("ord", B.cat, B.ord, "yes", on.ord); edge("nom", B.cat, B.nom, "no", on.nom);
    const qBox = (key, b, title, t, act, h) => {
      sp.push(rcS("b" + key, b.x, b.y, b.w, b.h, { rx:12, fill:h ? "#fdf2f8" : "#f8fafc", c:h ? COL.unk : act ? OKC : "#cbd5e1", sw:h || act ? 2.6 : 1.6, z:2 }));
      let y = b.y + u * .45; const w = b.w - u * .9, cx = b.x + b.w / 2;
      if(title){ const f = Math.min(u * 1.12, w / txW(title, 1, "ui")); sp.push(txS("bt" + key, cx, y + f * .85, title, { fs:f, cls:"ui", c:COL.ink, halo:false, z:3, pri:8 })); y += f * 1.35; }
      const f = paraFit(t, w, title ? (side ? 3 : 2) : side ? 5 : 2, u * (title ? .82 : .92), 8.5), L = wrapT(t, f, w, "ui"), hh = L.length * f * 1.2; if(!title) y = b.y + (b.h - hh) / 2;
      paraS(sp, "bq" + key + "_", t, cx, y, w, f, { a:"middle", c:title ? COL.muted : COL.ink, z:3, lh:1.2 });
    };
    qBox("root", R, "", Q.root, on.num || on.cat, false); qBox("num", B.num, "Numerical", Q.num, on.num, hot === "num"); qBox("cat", B.cat, "Categorical", Q.cat, on.cat, hot === "cat");
    ["dis", "con", "ord", "nom"].forEach(k => {
      const b = B[k], h = hot === k, f = Math.min(u * 1.06, (b.w - u * .5) / txW(KIND[k].n, 1, "ui"));
      sp.push(rcS("b" + k, b.x, b.y, b.w, b.h, { rx:12, fill:h ? "#fdf2f8" : KKF[k], c:h ? COL.unk : on[k] ? OKC : KK[k], sw:h || on[k] ? 2.8 : 1.6, z:2 }));
      if(side){ sp.push(txS("bt" + k, b.x + u * .55, b.y + u * 1.2, KIND[k].n, { fs:f, cls:"ui", a:"start", c:KKD[k], halo:false, z:3, pri:8 })); const x = b.x + u * 1.05 + txW(KIND[k].n, f, "ui"), g = Math.min(u * .84, (b.x + b.w - u * .4 - x) / txW(KIND[k].rule, 1, "ui")); if(g > 8) sp.push(txS("br" + k, x, b.y + u * 1.2, KIND[k].rule, { fs:g, cls:"ui", a:"start", c:COL.muted, halo:false, z:3, pri:7 })); }
      else if(b.w > u * 9.6){ const g = u * .8, w1 = txW(KIND[k].n, f, "ui"), w2 = txW(KIND[k].rule, g, "ui"), ff = Math.min(1, (b.w - u * .8) / (w1 + w2 + u * .5)), x = b.x + (b.w - (w1 + w2) * ff - u * .5) / 2; sp.push(txS("bt" + k, x, b.y + u * 1.25, KIND[k].n, { fs:f * ff, cls:"ui", a:"start", c:KKD[k], halo:false, z:3, pri:8 })); sp.push(txS("br" + k, x + w1 * ff + u * .5, b.y + u * 1.25, KIND[k].rule, { fs:g * ff, cls:"ui", a:"start", c:COL.muted, halo:false, z:3, pri:7 })); }
      else { sp.push(txS("bt" + k, b.x + b.w / 2, b.y + u * 1.15, KIND[k].n, { fs:f, cls:"ui", c:KKD[k], halo:false, z:3, pri:8 })); const g = Math.min(u * .78, (b.w - u * .3) / txW(KIND[k].rule, 1, "ui")); sp.push(txS("br" + k, b.x + b.w / 2, b.y + u * 2.15, KIND[k].rule, { fs:g, cls:"ui", c:COL.muted, halo:false, z:3, pri:7 })); }
    });
  }
  const hitBoxes = pg => ["dis", "con", "ord", "nom", "num", "cat"].map(k => Object.assign({ id:k }, pg.box[k]));

  /* ---------------- tab 1 ---------------- */
  function zones1(){
    const W = G.W, H = G.H, u = G.u;
    if(W >= 800 && W > H * 1.15){ const w = W * .375; return { side:true, B:{ x:u * .9, y:u * .7, w:w - u * .9, h:H - u * 1.4 }, P:{ x:w + u * 1.5, y:u * .5, w:W - w - u * 2, h:H - u } }; }
    const h = H * (W < 500 ? .44 : .46); return { side:false, B:{ x:u * .7, y:u * .5, w:W - u * 1.4, h:h - u * .6 }, P:{ x:u * .5, y:h + u * .3, w:W - u, h:H - h - u * .6 } };
  }
  const capOf = R => { const c = {}; R.D.forEach(d => { c[d.k] = (c[d.k] || 0) + 1; }); return c; };
  /* the answers as tiles, then the space below them for the test */
  function askedS(sp, B, c){
    const u = G.u, n = c.a.length; let y = B.y;
    sp.push(txS("aw", B.x, y + u * .8, c.each === "student" ? "We asked five students:" : `Five ${c.each}s:`, { fs:u * .84, cls:"ui", a:"start", c:COL.muted, halo:false, pri:6 })); y += u * 1.35;
    const f = paraFit(c.q, B.w, 2, u * 1.22, 10); y += paraS(sp, "aq", c.q, B.x, y, B.w, f, { c:COL.ink }) + u * .5;
    const gp = u * .35, w = (B.w - gp * (n - 1)) / n, h = u * 2.05, tf = fitW(c.a.map(x => valT(c, x) + (c.nu ? "" : c.u || "")), w - u * .3, u * 1.02, "ui", 8);
    c.a.forEach((x, i) => { sp.push(rcS("at" + i, B.x + i * (w + gp), y, w, h, { rx:8, fill:"#f1f5f9", c:"#cbd5e1", sw:1.5, z:1 })); sp.push(txS("ax" + i, B.x + i * (w + gp) + w / 2, y + h / 2 + tf * .35, valT(c, x) + (c.nu ? "" : c.u || ""), { fs:tf, cls:"ui", c:COL.ink, halo:false, z:2, pri:8 })); });
    y += h + u * .8; const hh = B.y + B.h - y, dn = clamp((hh - u * 9) * .22, 0, u * 1.6); return G.T = { x:B.x, y:y + dn, w:B.w, h:hh - dn, y0:y };
  }
  /* a verdict: a tick or a cross and a few words */
  function verdS(sp, key, x, y, w, ok, t, late){
    const u = G.u, f = paraFit(t, w - u * 2.3, 3, u * 1.12, 9), L = wrapT(t, f, w - u * 2.3, "ui"), h = L.length * f * 1.22;
    sp.push(Object.assign(okS(key + "k", x + u * .75, y + Math.max(h, u * 1.5) / 2, u * .72, ok), late)); paraS(sp, key + "w", t, x + u * 1.9, y + Math.max(0, (u * 1.5 - h) / 2) + u * .13, w - u * 2.2, f, Object.assign({ c:ok ? "#166534" : "#475569" }, late)); return Math.max(h, u * 1.5);
  }
  /* would an average mean something? */
  function avgS(sp, T, c, run){
    const u = G.u, N = numsOf(c), dl = (a, b) => run ? { dl:a, ds:b || .12 } : {};
    if(!N){
      const L = c.a.slice(0, 4), t = L.join(" + ") + " + …", f = fitW([t + " = ?"], T.w, u * 1.25, "ui", 9); let x = T.x + Math.max(0, (T.w - txW(t + " = ?", f, "ui")) / 2);
      L.forEach((s, i) => { sp.push(txS("v" + i, x, T.y + u * 1.6, s, Object.assign({ fs:f, cls:"ui", a:"start", c:COL.ink, halo:false }, dl(i * .1)))); x += txW(s + " ", f, "ui"); sp.push(txS("p" + i, x, T.y + u * 1.6, i < 3 ? "+" : "+ …", Object.assign({ fs:f, cls:"ui", a:"start", c:COL.muted, halo:false }, dl(i * .1 + .05)))); x += txW(i < 3 ? "+ " : "+ … ", f, "ui"); });
      sp.push(txS("v9", x, T.y + u * 1.6, "= ?", Object.assign({ fs:f, cls:"ui", a:"start", c:COL.unk, halo:false }, dl(.5))));
      verdS(sp, "vd", T.x, T.y + u * 3, T.w, false, "There is nothing to add up. The answers are names.", dl(.68, .25)); return;
    }
    const S5 = sum(N), pl = N.map(x => c.half ? hf(x) : vs(x)), l1 = pl.join(" + ") + " = " + vs(S5), f = Math.min(fitW([l1], T.w, u * 1.4, "mt", 9), T.h / 6); let x = T.x + (T.w - txW(l1, f, "mt")) / 2; const y1 = T.y + f * 1.05, y2 = y1 + f * 1.55;
    pl.forEach((s, i) => { sp.push(txS("v" + i, x, y1, s, Object.assign({ fs:f, a:"start", halo:false }, dl(i * .07)))); x += txW(s + " ", f, "mt"); const p = i < 4 ? "+" : "="; sp.push(txS("p" + i, x, y1, p, Object.assign({ fs:f, a:"start", c:COL.muted, halo:false }, dl(i * .07 + .04)))); x += txW(p + " ", f, "mt"); });
    sp.push(txS("v9", x, y1, vs(S5), Object.assign({ fs:f, a:"start", halo:false }, dl(.4))));
    sp.push(txS("d1", T.x + T.w / 2, y2, `${vs(S5)} ÷ 5 = ${meanT(c)}`, Object.assign({ fs:f * 1.12, c:KIND[c.k].num ? COL.ans : COL.unk, halo:false }, dl(.52, .15))));
    verdS(sp, "vd", T.x, y2 + f * .75, T.w, KIND[c.k].num, `${meanT(c)}${KIND[c.k].num ? (c.u || "") : ""} ${KIND[c.k].num ? c.avg : c.no}`, dl(.72, .22));
  }
  /* a number line that zooms in, looking for a value in between */
  function zoomS(sp, T, c, e){
    const u = G.u, N = numsOf(c), con = c.k === "con", st = c.step || 1, lo0 = minOf(N), hi0 = maxOf(N), pad = (hi0 - lo0) * .12 || 1, W0 = [Math.max(0, lo0 - pad) === 0 ? -pad * .3 : lo0 - pad, hi0 + pad], z = c.z, d = z[1] - z[0], W1 = [z[0] - d * .16, z[1] + d * .16], a2 = z[0] + d * .4, W2 = [a2 - d * .016, a2 + d * .116];
    const zoom = (A, B, t) => { const w0 = A[1] - A[0], w1 = B[1] - B[0], p = (B[0] * w0 - A[0] * w1) / (w0 - w1), w = w0 * Math.pow(w1 / w0, t), q = p - (p - A[0]) * w / w0; return [q, q + w]; };
    const e1 = ease(seg(e, con ? .14 : .2, con ? .44 : .62)), e2 = con ? ease(seg(e, .56, .86)) : 0, Wn = e2 > 0 ? zoom(W1, W2, e2) : zoom(W0, W1, e1), X = v => T.x + u * .6 + (v - Wn[0]) / (Wn[1] - Wn[0]) * (T.w - u * 1.2), y = T.y + u * 3.4, px = (T.w - u * 1.2) / (Wn[1] - Wn[0]);
    sp.push(lnS("zl", [T.x, y], [T.x + T.w, y], COL.ink, { sw:2.4, z:2, own:true }));
    const big = Math.pow(10, Math.ceil(Math.log10((hi0 - lo0) || 1))), lev = []; for(let s = big; s >= (con ? d / 100 : st) - 1e-9; s /= 10){ [1, .5, .2].forEach(f => { const v = r10(s * f); if(v >= (con ? d / 100 : st) - 1e-9 && (con || isInt(v / st))) lev.push(v); }); } if(!con && !lev.includes(st)) lev.push(st);
    const seen = new Set(), pick1 = lev.filter(s => s * px >= u * .32), lab = lev.filter(s => s * px >= u * 2.7), sT = pick1.length ? pick1[pick1.length - 1] : lev[0], sL = lab.length ? lab[lab.length - 1] : lev[0];
    const tkT = v => c.half ? hf(v) : vs(v);
    for(let v = Math.ceil(Wn[0] / sT - 1e-9) * sT, n = 0; v <= Wn[1] + 1e-9 && n < 140; v += sT, n++){ const r = r10(v); if(r < 0 || seen.has(r)) continue; seen.add(r); const L = isInt(r / sL), x = X(r); if(x < T.x || x > T.x + T.w) continue; sp.push(lnS("zt" + r, [x, y - u * (L ? .45 : .25)], [x, y + u * (L ? .45 : .25)], COL.ink, { sw:L ? 2 : 1.2, z:2, own:true })); if(L && x > T.x + u * .7 && x < T.x + T.w - u * .7) sp.push(txS("zn" + r, x, y + u * 1.45, tkT(r), { fs:u * .92, halo:false, own:true, pri:5 })); }
    N.forEach((v, i) => { const x = X(v), op = x < T.x || x > T.x + T.w ? 0 : 1, st2 = N.slice(0, i).filter(w => w === v).length; if(op) sp.push({ t:"dot", k:"zd" + i, x, y:y - u * (.95 + st2 * .95), r:u * .42, c:KK[c.k], o:1, z:3, own:true }); });
    if(!con){
      const o = seg(e, .62, .78); if(o > 0){ sp.push(rcS("zg", X(z[0]) + u * .35, y - u * .8, X(z[1]) - X(z[0]) - u * .7, u * 1.6, { rx:u * .8, fill:"rgba(220,38,38,.08)", c:NOC, sw:1.8, dash:"6 5", z:3, o, own:true })); sp.push(txS("zgt", (X(z[0]) + X(z[1])) / 2, y - u * 1.3, "nothing here", { fs:u * .95, cls:"ui", c:"#991b1b", o, own:true, pri:9 })); }
      const o2 = seg(e, .8, 1); if(o2 > 0) verdS(sp, "vd", T.x, y + u * 2.3, T.w, false, `No value between ${valT(c, z[0])} and ${valT(c, z[1])}`, { o:o2, own:true });
    } else {
      const v1 = r10(a2), v2 = r10(z[0] + d * .47), o1 = seg(e, .42, .52), o2 = seg(e, .84, .92), U = c.u || "";
      const pt = (key, v, o) => { const x = X(v); if(o <= 0 || x < T.x || x > T.x + T.w) return; sp.push({ t:"dot", k:key, x, y, r:u * .45, c:COL.unk, o, z:4, own:true }); sp.push(txS(key + "t", x, y - u * 1.05, vs(v) + U, { fs:u * 1.05, c:COL.unk, o, own:true, pri:9 })); };
      pt("zp1", v1, o1 * (1 - seg(e, .84, .9) * .0)); pt("zp2", v2, o2);
      const o3 = seg(e, .9, 1); if(o3 > 0) verdS(sp, "vd", T.x, y + u * 2.3, T.w, true, `${vs(v1)}, then ${vs(v2)}: there is always another value`, { o:o3, own:true });
    }
    const zz = e < (con ? .56 : .2) ? (e1 > 0 && e1 < 1 ? 1 : 0) : (e1 < 1 || (e2 > 0 && e2 < 1)) ? 1 : 0; sp.push(txS("zz", T.x, T.y + u * .8, "Zoom in", { fs:u * .9, cls:"ui", a:"start", c:COL.muted, halo:false, o:zz * .99 + .001, own:true }));
  }
  /* do the answers have an order of their own? */
  function orderS(sp, T, c, e){
    const u = G.u, num = !c.cats, L = c.cats || uniq(numsOf(c)).sort((a, b) => a - b).map(String), n = L.length, ord = c.k === "ord", gp = u * .4, w = Math.min((T.w - gp * (n - 1)) / n, u * 6), h = u * 2.1, x0 = T.x + (T.w - n * w - (n - 1) * gp) / 2, y = T.y + u * 1.5, f = fitW(L, w - u * .4, u * 1, "ui", 8);
    const J = n === 3 ? [2, 0, 1] : n === 4 ? [2, 0, 3, 1] : [3, 0, 4, 1, 2], I = L.map((_, i) => i), J2 = J.map(j => (j + 1) % n).map((v, i, A) => A[(i + 1) % n]);
    const pos = (i, P) => P.indexOf(i); /* where the tile sits */
    let A = J, B = I, t = ease(seg(e, .08, .5)); if(!ord && !num){ if(e < .45){ A = J; B = J2; t = ease(seg(e, .05, .36)); } else { A = J2; B = I; t = ease(seg(e, .45, .76)); } }
    L.forEach((s, i) => { const p = lerp(pos(i, A), pos(i, B), t), lift = Math.sin(Math.PI * t) * u * (i % 2 ? .9 : -.9), x = x0 + p * (w + gp); sp.push(rcS("ot" + i, x, y + lift, w, h, { rx:8, fill:ord ? "#ede9fe" : "#ffedd5", c:ord ? KK.ord : KK.nom, sw:1.8, z:2 + i * .01, own:true })); sp.push(txS("ox" + i, x + w / 2, y + lift + h / 2 + f * .35, s, { fs:f, cls:"ui", c:ord ? KKD.ord : KKD.nom, halo:false, own:true, z:3, pri:8 })); });
    const o = seg(e, .52, .7), yA = y + h + u * .85;
    if(ord && o > 0){ sp.push({ t:"arw", k:"oa", x1:x0, y1:yA, x2:x0 + n * w + (n - 1) * gp, y2:yA, c:KK.ord, o, z:2, own:true }); sp.push(txS("oa0", x0, yA + u * 1.25, c.lab[0], { fs:u * .9, cls:"ui", a:"start", c:KKD.ord, o, own:true, halo:false })); sp.push(txS("oa1", x0 + n * w + (n - 1) * gp, yA + u * 1.25, c.lab[1], { fs:u * .9, cls:"ui", a:"end", c:KKD.ord, o, own:true, halo:false })); }
    const o2 = seg(e, .78, 1); if(o2 > 0) verdS(sp, "vd", T.x, y + h + u * (ord ? 3 : 1.2), T.w, ord, ord ? "One order makes sense" : num ? "We can put the digits in order, but larger isn't more of anything" : "Any order will do: none comes first", { o:o2, own:true });
  }
  function sc1(k){
    const R = S.R, sp = [], Z = zones1(), pg = pathGeo(Z.P, capOf(R), Z.side), live = isS(k, "live"), u = G.u; G.pg = pg; G.targets = hitBoxes(pg);
    if(live){ liveSort(sp, k, Z, pg); return sp; }
    if(R.own || !k){ pathS(sp, pg, {}, null); return sp; }
    const c = R.c, T = askedS(sp, Z.B, c), num = KIND[c.k].num, k1 = atS(k, "k1"), k2 = atS(k, "k2"), V = S.votes, on = {}; const now = (id, t) => atS(k, id) && !(isS(k, id) && k === S.step && S.pr < t), won1 = now("k1", .8), won2 = now("k2", .82); if(won1) on[num ? "num" : "cat"] = true; if(won2) on[c.k] = true;
    if(isS(k, "k2")) G.fo = .16;
    pathS(sp, pg, on, isS(k, "pk1") || isS(k, "pk2") ? (S.drag && S.drag.over) || null : null);
    if(k1 && !k2) avgS(sp, T, c, isS(k, "k1")); if(k2 && !(k === S.step && S.pr < .14)) zoomOrOrder(sp, T, c, k === S.step ? seg(S.pr, .16, .97) : 1);
    if(atS(k, "var")){
      let at = k2 ? "bin" : k1 ? (num ? "num" : "cat") : "root", pend = false;
      if(isS(k, "pk1") && V.pk1){ at = V.pk1; pend = true; } if(isS(k, "pk2") && V.pk2){ at = V.pk2; pend = true; }
      let r = KIND[at] ? pg.slot[at](0) : at === "bin" ? pg.slot[c.k](0) : pg.dock[at](0, 1);
      const dr = S.drag && S.drag.i === 0 ? S.drag : null; if(dr) r = { x:dr.p[0] - dr.off[0], y:dr.p[1] - dr.off[1], w:r.w, h:r.h };
      const late = isS(k, "k1") ? { dl:.78, ds:.22 } : isS(k, "k2") ? { dl:.82, ds:.18 } : {};
      slipS(sp, "s0", c.v, r, Object.assign({ c:pend || dr ? COL.unk : won2 ? KK[c.k] : COL.line, f:pend || dr ? "#fdf2f8" : "#fff", sw:2.4, z:dr ? 8 : 4 }, late)); G.slips = [Object.assign({ i:0 }, r)];
    }
    return sp;
  }
  const zoomOrOrder = (sp, T, c, e) => KIND[c.k].num ? zoomS(sp, T, c, e) : orderS(sp, T, c, e);

  /* sorting the rest: the cards wait on the left, or above the path on a narrow screen */
  function freshSort(R){ const at = {}; R.D.forEach((c, i) => { at[i] = !R.own && i === 0 ? c.k : "tray"; }); return { tab:1, at, miss:{}, sel:null, msg:null }; }
  /* where the waiting cards go, and where the space below them starts (once every card is home, the space moves up) */
  function trayGeo(){
    const R = S.R, u = G.u, Z = zones1(), L = S.live, m = R.D.length - (R.own ? 0 : 1), cols = Z.side ? 2 : Z.B.w > 480 ? 4 : m > 6 ? 3 : 2, rows = Math.ceil(m / cols), gp = u * .5, top = u * 1.6, w = (Z.B.w - gp * (cols - 1)) / cols, room = Z.B.h * (Z.side ? .62 : .64), h = Math.min(u * 2.7, (room - top) / rows - gp), home = L && L.at && R.D.every((c, i) => KIND[L.at[i]]);
    return { Z, cols, gp, top, w, h, bot:Z.B.y + top + (home ? 0 : rows * (h + gp)) };
  }
  function liveSort(sp, k, Z, pg){
    const R = S.R, u = G.u; if(!S.live || S.live.tab !== 1 || !S.live.at) S.live = freshSort(R);
    const L = S.live, D = R.D, first = R.own ? 0 : 1, dr = S.drag, { cols, gp, top, w, h } = trayGeo(), left = D.filter((c, i) => L.at[i] === "tray").length, cnt = {};
    pathS(sp, pg, {}, dr && dr.over || null);
    sp.push(txS("tt", Z.B.x, Z.B.y + u * .85, left ? `${left} card${left === 1 ? "" : "s"} to sort` : D.every((c, i) => KIND[L.at[i]]) ? "Sorted" : "Nearly there", { fs:u * .95, cls:"ui", a:"start", c:COL.muted, halo:false }));
    G.slips = [];
    D.forEach((c, i) => {
      const at = L.at[i]; let r; const nAt = D.filter((_, j) => L.at[j] === at).length, idx = cnt[at] = (cnt[at] == null ? -1 : cnt[at]) + 1;
      if(at === "tray"){ const s = i - first; r = { x:Z.B.x + (s % cols) * (w + gp), y:Z.B.y + top + Math.floor(s / cols) * (h + gp), w, h }; } else r = at === "num" || at === "cat" ? pg.dock[at](idx, nAt) : pg.slot[at](idx);
      const g = dr && dr.i === i, sel = L.sel === i; if(g) r = { x:dr.p[0] - dr.off[0], y:dr.p[1] - dr.off[1], w:r.w, h:r.h };
      slipS(sp, "s" + i, c.v, r, { c:g || sel ? COL.unk : KIND[at] ? KK[at] : COL.line, f:g || sel ? "#fdf2f8" : "#fff", sw:g || sel ? 2.8 : 2, z:g ? 9 : 4 }); if(!KIND[at]) G.slips.push(Object.assign({ i }, r));
    });
  }

  /* ---------------- tab 2: four questions about one topic ---------------- */
  const TICK = [["t1", ["Count", "them"]], ["t2", ["Put in", "order"]], ["t3", ["Find an", "average"]], ["t4", ["Look in", "between"]]], CAN = { nom:[1, 0, 0, 0], ord:[1, 1, 0, 0], dis:[1, 1, 1, 0], con:[1, 1, 1, 1] };
  function geo2(){
    const W = G.W, H = G.H, u = G.u, nar = W < 560, hh = u * 2.7, m = u * .5, tw = nar ? Math.max(118, W * .37) : clamp(W * .3, 170, 330), lw = nar ? 0 : clamp(W * .16, 100, 160), gp = u * .45, rh = (H - hh - m - gp * 3) / 4;
    return { nar, hh, m, tw, lw, gp, rh, qw:W - m * 2 - tw - lw - u * 1.2, row:i => ({ x:m, y:hh + i * (rh + gp), w:W - m * 2, h:rh }), tx:j => W - m - tw + tw / 4 * (j + .5), cw:tw / 4 };
  }
  function labR(g, r){ const u = G.u; return g.nar ? { x:r.x + u * .5, y:r.y + r.h - u * 2.2, w:Math.min(g.qw, u * 9.5), h:u * 1.8 } : { x:r.x + g.qw + u * .9, y:r.y + r.h / 2 - u * 1.05, w:g.lw - u * .6, h:u * 2.1 }; }
  function sc2(k){
    const R = S.R, u = G.u, sp = [], g = geo2(), live = isS(k, "live"), lad = atS(k, "t1"), kinds = atS(k, "kinds"), M = S.votes.match || {}, dr = S.drag; G.rows2 = []; G.labs = []; G.cells = [];
    if(live){ if(!S.live || S.live.tab !== 2) S.live = Object.assign({ tab:2, n:0, ok:0 }, freshAsk()); return sp; }
        TICK.forEach(([id, t], j) => { if(!(atS(k, id) || (id === "t3" && isS(k, "pavg")))) return; const f = t, fs = fitW(TICK[2][1].concat(TICK[3][1]), g.cw - 3, u * .95, "ui", 6.5); f.forEach((s, i) => sp.push(txS("h" + j + "_" + i, g.tx(j), g.hh - u * .55 - (f.length - 1 - i) * fs * 1.1, s, { fs, cls:"ui", c:COL.ink, halo:false }))); });
    R.rows.forEach((r, ri) => {
      const slot = lad ? ri : R.order.indexOf(ri), q = g.row(slot); if(!kinds) q.w -= g.tw;
      const hot = dr && dr.over === "r" + r.k, pv = isS(k, "pavg") && S.votes.pavg && S.votes.pavg[r.k];
      sp.push(rcS("r" + r.k, q.x, q.y, q.w, q.h, { rx:12, fill:hot || pv ? "#fdf2f8" : kinds ? KKF[r.k] : "#f8fafc", c:hot || pv ? COL.unk : kinds ? KK[r.k] : "#cbd5e1", sw:hot || pv ? 2.6 : 1.6, z:ri * 4 }));
      const f = paraFit(r.q, g.qw - u * .4, g.nar ? 3 : 2, u * 1.16, 9), ans = r.a.map(x => typeof x === "number" ? vs(x) + (r.k === "con" ? r.u : "") : x).join(", "), fa = paraFit(ans, g.qw - u * .4, 2, u * .98, 8), hq = wrapT(r.q, f, g.qw - u * .4, "ui").length * f * 1.22, ha = wrapT(ans, fa, g.qw - u * .4, "ui").length * fa * 1.22, free = q.h - (g.nar ? u * 2.3 : 0), y0 = q.y + Math.max(u * .25, (free - hq - ha - u * .25) / 2);
      paraS(sp, "q" + r.k, r.q, q.x + u * .6, y0, g.qw - u * .4, f, { c:COL.ink, z:ri * 4 + 1 }); paraS(sp, "w" + r.k, ans, q.x + u * .6, y0 + hq + u * .25, g.qw - u * .4, fa, { c:COL.muted, z:ri * 4 + 1 });
      const lr = labR(g, q); G.rows2.push(Object.assign({ id:"r" + r.k }, q));
      if(!kinds && !M[r.k]) sp.push(rcS("ls" + r.k, lr.x, lr.y, lr.w, lr.h, { rx:9, fill:"#fff", c:"#94a3b8", sw:1.6, dash:"5 4", z:ri * 4 + 1 }));
      TICK.forEach(([id], j) => { if(!atS(k, id)) return; const y = q.y + q.h / 2 - (id === "t3" && CAN[r.k][j] ? u * .45 : 0), late = isS(k, id) ? id === "t1" ? { dl:.6 + slot * .09, ds:.12 } : { dl:.1 + slot * .16, ds:.28 } : {}; sp.push(Object.assign(okS("c" + r.k + j, g.tx(j), y, Math.min(u * .85, g.cw * .36), !!CAN[r.k][j], CAN[r.k][j] ? 1 : .55), { z:20 }, late)); if(id === "t3" && CAN[r.k][j]) sp.push(txS("m" + r.k, g.tx(j), y + u * 1.75, vs(Math.round(r.mean * 10) / 10) + (r.k === "con" ? r.u : ""), Object.assign({ fs:fitW([vs(Math.round(r.mean * 10) / 10) + r.u], g.cw - 2, u * .92, "mt", 8), c:COL.ans, halo:false, z:21 }, late))); });
      if(isS(k, "pavg")){ const x = g.tx(2), y = q.y + q.h / 2; sp.push(rawS("cq" + r.k, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.min(u * .85, g.cw * .36).toFixed(1)}" fill="${pv ? "#fdf2f8" : "#fff"}" stroke="${pv ? COL.unk : "#94a3b8"}" stroke-width="2.2"${pv ? "" : ` stroke-dasharray="4 3"`}/>`, 20)); if(pv) sp.push(txS("cy" + r.k, x, y + u * .4, "yes", { fs:u * .82, cls:"ui", c:COL.unk, halo:false, z:21 })); }
    });
    if(atS(k, "t4")){ /* the staircase between what each kind can and can't do */
      const P = []; [0, 1, 2].forEach(i => { const r0 = g.row(i), y = r0.y + r0.h + g.gp / 2, xa = g.tx(i) + g.cw / 2, xb = xa + g.cw; P.push([[xa, i ? g.row(i - 1).y + g.rh + g.gp / 2 : r0.y], [xa, y]], [[xa, y], [xb, y]]); }); P.push([[g.tx(3) + g.cw / 2, g.row(2).y + g.rh + g.gp / 2], [g.tx(3) + g.cw / 2, g.row(3).y + g.rh]]); P.slice(0, 6).forEach((s, i) => sp.push(lnS("sc" + i, s[0], s[1], OKC, { sw:3, z:22, dl:isS(k, "t4") ? .5 + i * .06 : null, ds:.15 })));
    }
    /* the labels: in the tray, on a row, or where they belong */
    if(!k) return sp;
    const slotOf = r => { const ri = KORD.indexOf(r); return labR(g, g.row(lad ? ri : R.order.indexOf(ri))); }, used = {}; Object.keys(M).forEach(r => { if(M[r]) used[M[r]] = r; });
    if(!kinds) sp.push(txS("lt", G.W - g.m - g.tw / 2, g.hh - u * .55, "Labels", { fs:u * .9, cls:"ui", c:COL.muted, halo:false }));
    ["con", "nom", "dis", "ord"].forEach((lab, i) => {
      let r = kinds ? slotOf(lab) : used[lab] ? slotOf(used[lab]) : (() => { const w = Math.min(g.tw - u, u * 9), h = u * 2.1, y = g.hh + (G.H - g.hh) / 2 + (i - 1.5) * u * 3.1 - h / 2; return { x:G.W - g.m - g.tw / 2 - w / 2, y, w, h }; })();
      const d = dr && dr.i === lab, sel = S.live2 === lab && !kinds; if(d) r = { x:dr.p[0] - dr.off[0], y:dr.p[1] - dr.off[1], w:r.w, h:r.h };
      const pend = d || sel || (!kinds && used[lab]), fs = Math.min(u * 1, (r.w - u * .8) / txW("Continuous", 1, "ui"));
      sp.push(rcS("l" + lab, r.x, r.y, r.w, r.h, { rx:9, fill:pend ? "#fdf2f8" : KKF[lab] === "#fff" ? "#fff" : "#fff", c:pend ? COL.unk : KK[lab], sw:2.2, z:d ? 30 : kinds && !isS(k, "kinds") ? KORD.indexOf(lab) * 4 + 2 : 24 })); sp.push(txS("lx" + lab, r.x + r.w / 2, r.y + r.h / 2 + fs * .35, KIND[lab].n, { fs, cls:"ui", c:pend ? "#9d174d" : KKD[lab], halo:false, z:d ? 31 : kinds && !isS(k, "kinds") ? KORD.indexOf(lab) * 4 + 3 : 25, pri:9 })); if(!kinds) G.labs.push(Object.assign({ i:lab }, r));
    });
    return sp;
  }

  /* ---------------- tab 3: which graph? ---------------- */
  function zones3(){
    const W = G.W, H = G.H, u = G.u; if(G.wide){ const x = W - G.cw - u * .4; return { x:u * .5, y:u * .5, w:x - u * 1.1, h:H - u }; }
    const dh = 0; return { x:u * .4, y:u * .4, w:W - u * .8, h:H - dh - u * .8 };
  }
  /* one dataset drawn as any of the eight graphs, inside the box b; us: how large the writing is */
  function graphS(sp, K, b, d, o, kind, us){
    const u = G.u * us, n = o.cats.length, f = o.f, sc = o.sc, many = n > 12, sh = (key, x, y, t, z) => txS(K + key, x, y, t, Object.assign({ cls:"ui", halo:false, pri:5 }, z)), catC = i => d.val || d.time ? HB : KC[i % 6], catD = i => d.val || d.time ? COL.ink : KD[i % 6];
    if(kind === "pie" || kind === "bar"){
      const J = f.map((v, i) => i).filter(i => f[i] > 0), N = sum(f), C = cum(J.map(i => f[i])), few = J.length <= 8, pie = kind === "pie", r = pie ? Math.min(b.h / 2 - 2, b.w * (few ? .3 : .42)) : 0, cx = b.x + (few ? b.w * .34 : b.w / 2), cy = b.y + b.h / 2, L = b.w - u, T = Math.min(u * 6, b.h * .34);
      const g = pie ? { x:cx, y:cy - r / 2, L:Math.PI * r, T:r, th:2 * Math.PI } : { x:b.x + u * .5, y:b.y + b.h * .4, L, T, th:0 };
      J.forEach((i, j) => sp.push(Object.assign({ t:"bp", k:K + "p" + i, a:C[j] / N, b:C[j + 1] / N, fill:d.val ? KC8[j % 8] : KC[i % 6], c:"#fff", sw:few ? 2 : 1, o:1, z:1 }, g)));
      if(few) J.forEach((i, j) => { const m = (C[j] + C[j + 1]) / 2 / N, t = (d.val ? "" : "") + o.cats[i];
        if(pie){ const y = cy + (j - (J.length - 1) / 2) * Math.min(u * 1.6, b.h / J.length), x = cx + r + u * .9; sp.push(rcS(K + "k" + i, x, y - u * .42, u * .84, u * .84, { rx:3, fill:d.val ? KC8[j % 8] : KC[i % 6] })); sp.push(sh("n" + i, x + u * 1.15, y + u * .33, t, { fs:Math.min(u * .92, b.h / J.length * .7, (b.x + b.w - x - u * 1.2) / txW(t, 1, "ui")), a:"start", c:d.val ? COL.ink : KD[i % 6] })); }
        else { const w = L * f[i] / N, x = b.x + u * .5 + L * m, fs = fitW([t], w - u * .2, u * .92, "ui", 5), y = b.y + b.h * .4; if(fs >= u * .5 && fs > 6.5) sp.push(sh("n" + i, x, y + fs * .35, t, { fs, c:"#fff" })); else { sp.push(lnS(K + "l" + i, [x, y + T / 2], [x, y + T / 2 + u * (j % 2 ? 1.7 : .5)], KD[i % 6], { sw:1.2, z:1 })); sp.push(sh("n" + i, x, y + T / 2 + u * (j % 2 ? 2.6 : 1.35), t, { fs:u * .82, c:KD[i % 6] })); } } });
      return;
    }
    if(kind === "pict"){
      const rh = b.h / (n + .95), nw = txWmax(o.cats, u * .95) + u * .8, most = Math.ceil(maxOf(f) / d.K), s = Math.min(rh * .8, (b.w - nw - u) / most * .95);
      f.forEach((v, i) => { const y = b.y + rh * (i + .5); sp.push(sh("n" + i, b.x + nw - u * .5, y + u * .34, o.cats[i], { fs:u * .95, a:"end", c:COL.ink })); for(let j = 0; j < Math.ceil(v / d.K); j++) sp.push(syS(K + "s" + i + "_" + j, b.x + nw + j * s * 1.08, y - s / 2, s, s, d.sy, SYC[d.sy], Math.min(1, v / d.K - j))); });
      const t = `= ${d.K} ${d.of}`, sk = Math.min(rh * .6, u * 1.4), w = sk + u * .4 + txW(t, u * .9, "ui"), y = b.y + rh * (n + .48); sp.push(syS(K + "ks", b.x + (b.w - w) / 2, y - sk / 2, sk, sk, d.sy, SYC[d.sy])); sp.push(sh("kt", b.x + (b.w - w) / 2 + sk + u * .4, y + u * .32, t, { fs:u * .9, a:"start", c:COL.ink }));
      return;
    }
    if(kind === "stem"){
      const st = {}; d.val.forEach(v => { const s = Math.floor(v / 10); (st[s] = st[s] || []).push(v % 10); }); const ks = Object.keys(st).map(Number), lo = minOf(ks), hi = maxOf(ks), rows = hi - lo + 1, rh = Math.min(b.h / (rows + 1.6), u * 2), most = maxOf(Object.values(st).map(a => a.length)), lw = Math.min((b.w - u * 3) / most, u * 1.5), fs = Math.min(rh * .8, lw * 1.2, u * 1.25), x0 = b.x + (b.w - u * 2 - most * lw) / 2 + u * 1.6, y0 = b.y + (b.h - rh * (rows + 1.3)) / 2 + rh * .5;
      sp.push(lnS(K + "ax", [x0, y0 - rh * .5], [x0, y0 + rh * (rows - .4)], COL.ink, { sw:2, z:2 }));
      for(let s = lo; s <= hi; s++){ const y = y0 + rh * (s - lo) + fs * .3; sp.push(txS(K + "s" + s, x0 - u * .7, y, String(s), { fs, c:KD[0], halo:false, pri:5 })); sortN(st[s] || []).forEach((v, j) => sp.push(txS(K + "f" + s + "_" + j, x0 + lw * (j + .75), y, String(v), { fs, halo:false, pri:5 }))); }
      const v = d.val[0]; sp.push(sh("ky", b.x + b.w / 2, y0 + rh * (rows + .15) + u * .3, `Key: ${Math.floor(v / 10)} | ${v % 10} means ${v}`, { fs:u * .88, c:COL.line })); return;
    }
    const freq = !(d.time && (kind === "col" || kind === "line")), B = { x:b.x + u * (kind === "dot" ? .6 : 3.1), y:b.y + u * .5, w:b.w - u * (kind === "dot" ? 1.2 : 3.5), h:b.h - u * 3.4 }, y0 = B.y + B.h;
    let lo = 0, cs = o.cats, ff = f, C = null, sx;
    if(d.time && kind === "dot"){ const a = minOf(d.f), z = maxOf(d.f), m = tallyN(d.f); cs = []; ff = []; for(let v = a; v <= z; v++){ cs.push(String(v)); ff.push(m[v] || 0); } }
    if(kind === "hist"){ C = classesOf(d.val, d.w); ff = C.map(c => c.f); }
    const s2 = kind === "hist" ? niceScale(maxOf(ff)) : sc, m = kind === "hist" ? C.length + .6 : cs.length, slot = B.w / m, X = i => B.x + slot * (i + (kind === "hist" ? .8 : .5)), Y = v => y0 - v / s2.top * B.h;
    if(kind !== "dot"){ ticks(s2).forEach(v => { sp.push(lnS(K + "g" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2, z:v ? 0 : 2 })); sp.push(txS(K + "t" + v, B.x - u * .4, Y(v) + u * .28, vs(v), { fs:u * .82, a:"end", c:COL.line, pri:5, halo:false })); }); const yx = b.x + u * .7, yy = B.y + B.h / 2; sp.push(sh("y", yx, yy, d.y, { fs:fitW([d.y], B.h + u * 2.2, u * .8, "ui", 6), c:COL.line, rot:-90, rx:yx, ry:yy })); }
    else sp.push(lnS(K + "g0", [B.x, y0], [B.x + B.w, y0], COL.ink, { sw:2, z:2 }));
    if(kind === "hist") for(let i = 0; i <= C.length; i++){ const v = i < C.length ? C[i].a : C[i - 1].b, x = B.x + slot * (i + .3); sp.push(txS(K + "n" + i, x, y0 + u * 1.05, vs(v), { fs:Math.min(u * .86, slot * .5), halo:false, pri:5 })); }
    else { const num = d.val || (d.time && kind === "dot"), thin = !num && fitW(cs, slot * .95, u * .9, "ui", 3) < Math.min(7, u * .9), ev = cs.length > 12 ? (cs.length > 24 ? 5 : 2) : thin && cs.length > 5 ? 2 : 1, fs = num ? Math.min(u * .92, slot * ev * .62) : fitW(cs, slot * ev * .95, u * .9, "ui", 6); cs.forEach((t, i) => { if(ev > 1 && (num ? +t : i) % ev) return; sp.push(txS(K + "n" + i, X(i), y0 + u * 1.1, t, { fs, cls:num ? "mt" : "ui", c:num ? COL.ink : catD(i), halo:false, pri:5 })); }); }
    sp.push(sh("x", B.x + B.w / 2, y0 + u * 2.35, d.time && kind === "dot" ? d.dx || d.y : d.x, { fs:u * .82, c:COL.line }));
    if(kind === "col") f.forEach((v, i) => { if(!v) return; const cw = Math.min(slot * (many ? .7 : .64), u * 4.4); sp.push(rcS(K + "c" + i, X(i) - cw / 2, Y(v), cw, y0 - Y(v), { rx:2, fill:catC(i) })); });
    if(kind === "hist") C.forEach((c, i) => { if(c.f) sp.push(rcS(K + "c" + i, B.x + slot * (i + .3), Y(c.f), slot, y0 - Y(c.f), { rx:0, fill:"#bfdbfe", c:HBD, sw:1.6 })); });
    if(kind === "line"){ const P = f.map((v, i) => [X(i), Y(v)]); for(let i = 0; i < n - 1; i++) sp.push(lnS(K + "l" + i, P[i], P[i + 1], HB, { sw:Math.max(2, u * .16), z:2 })); P.forEach((p, i) => { if(P.length < 14) sp.push({ t:"dot", k:K + "d" + i, x:p[0], y:p[1], r:u * .34, c:HB, o:1, z:3 }); }); }
    if(kind === "dot"){ const r = Math.min(slot * .42, u * .55, B.h / Math.max(3, maxOf(ff)) / 2.2); ff.forEach((v, i) => { for(let j = 0; j < v; j++) sp.push({ t:"dot", k:K + "d" + i + "_" + j, x:X(i), y:y0 - r * 2.12 * (j + .5) - 1, r, c:HB, o:1, z:3 }); }); }
  }
  const VC = { good:OKC, ok:"#d97706", no:"#94a3b8" };
  function sc3(k){
    const R = S.R, d = R.c, u = G.u, sp = [], A = zones3(), live = isS(k, "live"), kd = atS(k, "kind"), V = S.votes; G.targets = null; G.cellsG = null; G.slips = null;
    const minis = isS(k, "pgr") || isS(k, "good") || isS(k, "pwhy"), big = isS(k, "why") ? R.good[0] : isS(k, "no") ? R.bad : null;
    if(!minis && !big && !live){
      const pg = pathGeo(A, {}), on = {}; if(kd && !(isS(k, "kind") && k === S.step && S.pr < .72)){ on[KIND[d.k].num ? "num" : "cat"] = true; on[d.k] = true; } pathS(sp, pg, on, S.drag && S.drag.over || null); G.targets = hitBoxes(pg).filter(b => KIND[b.id]);
      let at = kd ? d.k : V.pkind || "root"; if(!k) return sp; let r = at === "root" ? pg.dock.root(0, 1) : pg.slot[at](0); const dr = S.drag && S.drag.i === 0 ? S.drag : null; if(dr) r = { x:dr.p[0] - dr.off[0], y:dr.p[1] - dr.off[1], w:r.w, h:r.h };
      const pend = !kd && (V.pkind || dr); slipS(sp, "s0", d.v, r, { c:pend ? COL.unk : kd ? KK[d.k] : COL.line, f:pend ? "#fdf2f8" : "#fff", sw:2.4, z:dr ? 8 : 4 }); if(!kd) G.slips = [Object.assign({ i:0 }, r)]; return sp;
    }
    const box = (g, c, us, st) => {
      const pad = u * .5 * us, th = u * 1.6 * us; sp.push(rcS("M" + g, c.x, c.y, c.w, c.h, { rx:12, fill:"#fff", c:st.c || "#cbd5e1", sw:st.sw || 1.6, z:0, o:1 }));
      sp.push(txS("M" + g + "T", c.x + pad * 1.4, c.y + th * .78, cap1(GN[g]), { fs:u * .98 * us, cls:"ui", a:"start", c:COL.ink, halo:false, pri:8 }));
      const sub = []; graphS(sub, "M" + g + "_", { x:c.x + pad, y:c.y + th, w:c.w - pad * 2, h:c.h - th - pad }, d, R, g, us); sub.forEach(s => { if(st.dim) s.o = (s.o == null ? 1 : s.o) * st.dim; sp.push(s); });
      if(st.v) sp.push(Object.assign(okS((us === 1 ? "MV" : "M") + g + "V", c.x + c.w - u * 1.1, c.y + u * 1.05, u * .72, st.v === "good" ? true : st.v === "ok" ? "mid" : false), us === 1 && (isS(k, "why") || isS(k, "no")) ? { dl:.78, ds:.22 } : {}));
    };
    if(minis){
      const gp = u * .6, w = (A.w - gp) / 2, h = (A.h - gp) / 2, us = clamp(Math.min(w / (G.u * 21), h / (G.u * 11.5)), G.W > 500 ? .7 : .62, 1); G.cellsG = [];
      R.gs.forEach((g, i) => { const c = { x:A.x + (i % 2) * (w + gp), y:A.y + Math.floor(i / 2) * (h + gp), w, h }, v = R.p.g[g][0], shown = !isS(k, "pgr"), pick = V.pgr === g; if(isS(k, "pgr")) G.cellsG.push(Object.assign({ id:g }, c)); box(g, c, us, shown ? { v, c:VC[v], sw:v === "good" ? 3 : 1.6, dim:v === "no" ? .38 : 1 } : { c:pick ? COL.unk : "#cbd5e1", sw:pick ? 3.4 : 1.6 }); }); return sp;
    }
    if(live && (!S.live || S.live.tab !== 3)) S.live = { tab:3, p:R.pi, g:R.good[0] };
    const g = live ? S.live.g : big, p = live ? d.ps[S.live.p] : R.p, v = p.g[g][0]; box(g, A, 1, { v, c:VC[v], sw:3 }); return sp;
  }

  function sceneAt(k){
    G.fo = 0; G.targets = null; G.slips = null; G.rows2 = null; G.labs = null; G.cellsG = null;
    return S.q ? HOOK.scene(({ 1:sc1, 2:sc2, 3:sc3 })[S.q.tab](k), k) : [];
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
  const GRC = R => R.c.val ? `<div class="numList">${R.c.val.map(v => `<span class="num">${v}</span>`).join("")}</div>` : `<table class="dt"><thead><tr><th>${htm(R.c.x)}</th><th>${htm(R.c.y)}</th></tr></thead><tbody>${R.c.cats.map((t, i) => `<tr><th scope="row">${R.c.time ? htm(t) : CATH(i, t)}</th><td>${R.c.f[i]}</td></tr>`).join("")}</tbody></table>`;
  const flatT = R => R.c.val ? GRC(R) : `<table class="dt wideT"><tr>${R.c.cats.map((t, i) => `<td>${R.c.time ? htm(t) : CATH(i, t)}</td>`).join("")}</tr><tr>${R.c.f.map(v => `<td class="num">${v}</td>`).join("")}</tr></table>`;
  /* the choices in an order that doesn't give the answer away, the same every time this question is drawn */
  const seedOf = () => qSig(S.q).split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const shuf3 = (L, n) => { const P = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [1, 2, 0]][(seedOf() + n) % 4]; return P.map(i => L[i]).filter(x => x != null); };
  /* three reasons for the graph chosen: its own, one that belongs to another graph, and one that isn't a reason */
  function reasons(R){ const g = R.good[0], other = { col:"line", pict:"stem", pie:"dot", bar:"line", dot:"pie", stem:"pie", hist:"pie", line:"pie" }[g]; return [BEC[g], BEC[other], "it looks the best"]; }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes, u = G.u;
    if(!q || !id || G.card) return out;
    const side = html => out.push({ key:"side", place:KIND_SIDE, html, on:true });
    const at = (key, html, box) => out.push({ key, place:KIND_AT, html, on:true, at:box });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const vs2 = (key, ok, v) => v == null ? "" : String(key) === String(v) ? (String(key) === String(ok) ? " ok" : " no") : String(key) === String(ok) ? " ok" : "";
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`;
    const stack = (key, L, n) => `<div class="stackPick">${shuf3(L.map((t, i) => [t, i]), n).map(([t, i]) => chip("vote", i, htm(cap1(t)), vs2(i, 0, V[key]), ` data-key="${key}"`)).join("")}</div>`;
    if(q.tab === 1){
      if(id === "pvar"){ const c = R.c, T = G.T || { x:10, y:120, w:300 }; at("ask", `<div style="font-size:${Math.max(14, u * .9).toFixed(1)}px"><div class="ovNote" style="font-size:.95em">What can change?</div><div class="${T.w > 460 ? "row3" : ""}">${stack("pvar", [lcV(c), "the question", `how many ${c.each}s there are`], 1)}</div></div>`, { l:T.x, t:(T.y0 || T.y) - u * .1, w:T.w > 460 ? T.w : Math.min(T.w, 420) }); }
      if(id === "live" && S.live && S.live.at){
        const L = S.live, first = R.own ? 0 : 1, m = R.D.length - first, done = R.D.every((c, i) => KIND[L.at[i]]), ok1 = R.D.filter((c, i) => i >= first && !L.miss[i]).length, g = trayGeo(), Z = g.Z;
        let h = L.msg ? `<div class="verdict ${L.msg.ok ? "eq" : "ne"}">${L.msg.ok ? "✓ " : "✗ "}<b>${htm(L.msg.v)}</b></div><div class="why2">${htm(L.msg.t)}</div>` : `<div class="ovNote">${L.sel != null ? "Now tap a box on the path." : "Drag a card along the path, or tap it and then tap a box."}</div>`;
        if(done) h += `<div class="ovNote" style="margin-top:.5em">All sorted. ${ok1} of ${m} right first time.</div>${btns(chip("reset", "", "Start again"), chip("deck", "", "New cards"))}`;
        at("msg", cardWrap(h, .86), { l:Z.B.x, t:g.bot + u * .2, w:Z.B.w, h:Z.B.y + Z.B.h - g.bot - u * .2 });
      }
    }
    if(q.tab === 2 && id === "live" && S.live && S.live.tab === 2){
      const L = S.live, t = TOPI[L.topic], w = L.want, r = L.pick == null ? null : L.pick, ok = r === w, opt = L.order.map(j => KORD[j]);
      const say = x => { const a = t[x][1]; return x === "nom" ? `${andL(uniq(a).slice(0, 3))} are names with no order` : x === "ord" ? `${t[x][2].join(", ")}: the answers have an order` : x === "dis" ? `${uniq(a).slice(0, 4).join(", ")}: separate numbers, with nothing in between` : `${a.slice(0, 2).map(v => vs(v) + t[x][2]).join(", ")}: measured, with any value in between`; };
      const h = `<div class="askBig">Ask about <b>${htm(t.id === "trip" ? "the trip to school" : lc1(t.t))}</b> so that the data are <b class="kd_${w}">${KIND[w].full}</b>.</div><div class="stackPick">${opt.map(x => chip("ask", x, htm(t[x][0]), r == null ? "" : x === w ? " ok" : x === r ? " no" : "")).join("")}</div>`
        + (r == null ? `<div class="ovNote askScore">${L.n ? `${L.ok} of ${L.n} right first time` : "Which question would you ask?"}</div>` : `<div class="verdict ${ok ? "eq" : "ne"}">${ok ? "Yes. " : `That gives ${KIND[r].n.toLowerCase()} data. `}${htm(say(ok ? w : r))}.</div>${btns(ok || L.tries > 1 ? chip("nextask", "", "Another one", " go") : "")}<div class="ovNote askScore">${L.ok} of ${L.n} right first time</div>`);
      const wd = Math.min(G.W - u * 1.2, Math.max(560, G.W * .72)); at("ask2", cardWrap(h, 1), { l:(G.W - wd) / 2, t:u * .8, w:wd, h:G.H - u * 1.4 });
    }
    if(q.tab === 3){
      const d = R.c, p = R.p, brief = `<div class="brief">${htm(d.t)}</div>`, want = `<div class="want"><span>We want to know</span>${htm(p.ask)}</div>`, tab = G.wide ? GRC(R) : flatT(R), src = `<div class="ovNote srcN">Source: ${htm(d.src)} (made-up data)</div>`;
      if(id === "pwhy") side(cardWrap(want + `<div class="ovNote" style="margin-top:.6em">We'd choose the ${GN[R.good[0]]}, because…</div>` + stack("pwhy", reasons(R), 2)));
      else if(id === "live"){
        const L = S.live && S.live.tab === 3 ? S.live : { p:R.pi, g:R.good[0] }, pp = d.ps[L.p], v = pp.g[L.g];
        side(cardWrap(`<div class="ovNote">We want to know</div><div class="stackPick">${d.ps.map((x, i) => chip("ask3", i, htm(x.ask), i === L.p ? " on" : "")).join("")}</div><div class="ovNote" style="margin-top:.6em">The graph</div>${btns(...d.gs.map(g => chip("graph", g, cap1(GN[g]), g === L.g ? " on" : "")))}<div class="verdict ${v[0] === "good" ? "eq" : v[0] === "ok" ? "mid" : "ne"}">${v[0] === "good" ? "Good choice. " : v[0] === "ok" ? "It works, but… " : "Not for this question. "}${htm(v[1])}</div>`));
      } else side(cardWrap(brief + (atS(k, "pgr") || atS(k, "good") ? want : "") + tab + src));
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
      get BEC(){ return BEC; },
      get CAN(){ return CAN; },
      get CARDI(){ return CARDI; },
      get CARDS(){ return CARDS; },
      get CATH(){ return CATH; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DATA(){ return DATA; },
      get DATI(){ return DATI; },
      get DEFQ(){ return DEFQ; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get G1(){ return G1; },
      get GN(){ return GN; },
      get GRC(){ return GRC; },
      get HB(){ return HB; },
      get HBD(){ return HBD; },
      get HBF(){ return HBF; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KC8(){ return KC8; },
      get KD(){ return KD; },
      get KF(){ return KF; },
      get KH(){ return KH; },
      get KIND(){ return KIND; },
      get KINDS(){ return KINDS; },
      get KIND_AT(){ return KIND_AT; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KK(){ return KK; },
      get KKD(){ return KKD; },
      get KKF(){ return KKF; },
      get KORD(){ return KORD; },
      get MAKERS(){ return MAKERS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NOC(){ return NOC; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OKC(){ return OKC; },
      get OVS(){ return OVS; },
      get PRESS(){ return PRESS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get TABS(){ return TABS; },
      get TICK(){ return TICK; },
      get TOPI(){ return TOPI; },
      get TOPICS(){ return TOPICS; },
      get TW(){ return TW; },
      get VC(){ return VC; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get andJ(){ return andJ; },
      get andL(){ return andL; },
      get askedS(){ return askedS; },
      get atS(){ return atS; },
      get avgS(){ return avgS; },
      get badgeS(){ return badgeS; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byId(){ return byId; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get capOf(){ return capOf; },
      get cardWrap(){ return cardWrap; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get classesOf(){ return classesOf; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get cum(){ return cum; },
      get dataOf(){ return dataOf; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get evenSteps(){ return evenSteps; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get flatT(){ return flatT; },
      get frame(){ return frame; },
      get freshSort(){ return freshSort; },
      get gcd(){ return gcd; },
      get geo2(){ return geo2; },
      get graphS(){ return graphS; },
      get hdlS(){ return hdlS; },
      get hf(){ return hf; },
      get hitBoxes(){ return hitBoxes; },
      get hitQ(){ return hitQ; },
      get htm(){ return htm; },
      get htmT(){ return htmT; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysOf(){ return keysOf; },
      get labR(){ return labR; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lc1(){ return lc1; },
      get lcV(){ return lcV; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liveSort(){ return liveSort; },
      get lnS(){ return lnS; },
      get makeData(){ return makeData; },
      get makeDeck(){ return makeDeck; },
      get makeQ(){ return makeQ; },
      get makeTopic(){ return makeTopic; },
      get maxOf(){ return maxOf; },
      get meanOf(){ return meanOf; },
      get meanT(){ return meanT; },
      get mid(){ return mid; },
      get minOf(){ return minOf; },
      get mul2(){ return mul2; },
      get niceScale(){ return niceScale; },
      get norm(){ return norm; },
      get numsOf(){ return numsOf; },
      get okQ(){ return okQ; },
      get okS(){ return okS; },
      get oneText(){ return oneText; },
      get orderS(){ return orderS; },
      get ovFor(){ return ovFor; },
      get paraFit(){ return paraFit; },
      get paraS(){ return paraS; },
      get pathGeo(){ return pathGeo; },
      get pathS(){ return pathS; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get reasons(){ return reasons; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sceneAt(){ return sceneAt; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuf3(){ return shuf3; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get slipH(){ return slipH; },
      get slipLines(){ return slipLines; },
      get slipS(){ return slipS; },
      get sortN(){ return sortN; },
      get stepsFour(){ return stepsFour; },
      get stepsSort(){ return stepsSort; },
      get stepsWhich(){ return stepsWhich; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tallyN(){ return tallyN; },
      get ticks(){ return ticks; },
      get tipOf(){ return tipOf; },
      get trayGeo(){ return trayGeo; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txWmax(){ return txWmax; },
      get uniq(){ return uniq; },
      get valT(){ return valT; },
      get verdS(){ return verdS; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get why1(){ return why1; },
      get why2(){ return why2; },
      get wrapT(){ return wrapT; },
      get zones1(){ return zones1; },
      get zones3(){ return zones3; },
      get zoomOrOrder(){ return zoomOrOrder; },
      get zoomS(){ return zoomS; }
  };
})(HOOK);
ENG.bg = (function(HOOK){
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
     MATHS (DOM-free): datasets, scales, shares and classes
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

  /* ---------------- tab 6: a dataset, someone who needs it, and an infographic ----------------
     heads: three headlines (ok: the data support it; no: they don't; vague: a label, not a message); nums: one number to make big;
     graphs: three to choose from (best, ok, no) with the reason */
  const STORY = [
    { id:"canteen", brief:"The canteen wants to know which drinks to order more of.", who:"the canteen", ask:"100 drinks sold on Friday", x:"Drink", y:"Number of drinks", of:"drinks", cats:["Water", "Milk", "Juice", "Smoothie"], f:[36, 14, 22, 28], src:"canteen records, 100 drinks",
      heads:[["ok", "Water sells best, then smoothies", "The two biggest frequencies are water (36) and smoothies (28)."], ["no", "Nobody likes milk", "14 people bought milk, so somebody does."], ["vague", "Drinks", "That says what the data are about, not what they show."]],
      nums:[["ok", "36", "of the 100 drinks were water", "It backs up the headline."], ["no", "4", "kinds of drink", "True, but it doesn't help the canteen decide what to order."], ["no", "14", "of the 100 drinks were milk", "True, but the headline is about what sells best."]],
      graphs:[["col", "best", "Column graph", "The canteen has to compare amounts, and heights are easy to compare."], ["pie", "ok", "Sector graph", "It shows shares of the 100 drinks, but 22 and 28 are hard to tell apart."], ["line", "no", "Line graph", "The drinks aren't in time order, so a line joining them means nothing."]] },
    { id:"day", brief:"A health poster will show students where the 24 hours of a school day go.", who:"students", ask:"24 hours of Zara's school day", x:"Activity", y:"Hours", of:"hours", cats:["Sleep", "School", "Screens", "Sport", "Other"], f:[9, 6, 4, 1, 4], src:"Zara's diary, one school day",
      heads:[["ok", "Four hours on screens, one on sport", "The table says screens 4 hours and sport 1 hour."], ["no", "All students spend 4 hours a day on screens", "The data are about one student on one day."], ["vague", "A school day", "That says what the data are about, not what they show."]],
      nums:[["ok", "4 to 1", "hours on screens to hours of sport", "It backs up the headline."], ["no", "24", "hours in a day", "True of every day. It isn't news."], ["no", "9", "hours of sleep", "True, but the headline is about screens and sport."]],
      graphs:[["pie", "best", "Sector graph", "The parts make one whole, 24 hours, and the poster is about shares of the day."], ["col", "ok", "Column graph", "It compares the hours well, but it doesn't show that they make one whole day."], ["line", "no", "Line graph", "The activities aren't in time order, so a line joining them means nothing."]] },
    { id:"tank", brief:"The principal has to decide whether the school should save water.", who:"the principal", ask:"Water in the school tank, read every Monday", x:"Week", y:"Water in the tank (kL)", of:"kL", cats:["1", "2", "3", "4", "5", "6"], pre:"Week ", f:[42, 37, 33, 26, 20, 13], src:"caretaker's log, six Mondays",
      heads:[["ok", "The tank has lost 29 kL in five weeks", "It went from 42 kL to 13 kL: 42 − 13 = 29."], ["no", "The tank will be empty tomorrow", "It has been losing about 6 kL a week, and 13 kL is left."], ["vague", "Our water tank", "That says what the data are about, not what they show."]],
      nums:[["ok", "13 kL", "left in the tank", "It's the number the principal needs."], ["no", "6", "readings", "It says how the data were collected, not what they show."], ["no", "42 kL", "in week 1", "True, but it's old news."]],
      graphs:[["line", "best", "Line graph", "The readings are in time order, and the line shows the water going down."], ["col", "ok", "Column graph", "It shows each reading, but the change over time is harder to see."], ["pie", "no", "Sector graph", "The readings aren't parts of a whole. Adding them up means nothing."]] },
    { id:"path", brief:"The council is planning a bike path to the school.", who:"the council", ask:"How 24 students get to school", x:"Way of travelling", y:"Number of students", of:"students", cats:["Bus", "Car", "Walk", "Bike"], f:[9, 7, 5, 3], src:"class survey, 24 students",
      heads:[["ok", "Only 1 in 8 of our class rides to school", "3 of the 24 students ride: 3 out of 24 is 1 in 8."], ["no", "Students don't want to ride to school", "The survey asked how they travel, not what they want."], ["vague", "How we travel", "That says what the data are about, not what they show."]],
      nums:[["ok", "1 in 8", "rides a bike to school", "It backs up the headline."], ["no", "24", "students were asked", "It belongs in the small print, with the source."], ["no", "4", "ways of travelling", "True, but it isn't what the council needs."]],
      graphs:[["pie", "best", "Sector graph", "The headline is about a share of the class, and a sector shows a share."], ["col", "ok", "Column graph", "It compares the groups well, but the share of the class is harder to see."], ["line", "no", "Line graph", "The ways of travelling aren't in time order, so a line joining them means nothing."]] },
    { id:"treeday", brief:"A poster will thank everyone who came to Tree Day, from Kindergarten up.", who:"the whole school", ask:"Trees planted on Tree Day", x:"Tree", y:"Number of trees", of:"trees", one:"tree", sy:"tree", K:10, cats:["Wattle", "Banksia", "Gum"], f:[40, 25, 15], src:"school records, 80 trees",
      heads:[["ok", "We planted 80 trees!", "40 + 25 + 15 = 80."], ["no", "Wattles grow the fastest", "The data are about how many were planted, not how they grow."], ["vague", "Trees", "That says what the data are about, not what they show."]],
      nums:[["ok", "80", "trees planted in one day", "It backs up the headline."], ["no", "3", "kinds of tree", "True, but it isn't the big news."], ["no", "15", "gum trees", "True, but the headline is about all the trees."]],
      graphs:[["pict", "best", "Pictogram", "The symbols say trees at a glance, even to someone who can't read yet."], ["col", "ok", "Column graph", "It is accurate, but younger readers may not know how to read the scale."], ["line", "no", "Line graph", "The kinds of tree aren't in time order, so a line joining them means nothing."]] },
    { id:"shots", brief:"The coach wants to see how the whole squad is shooting.", who:"the coach", ask:"Goals from 10 shots, 15 players", x:"Goals from 10 shots", y:"Number of players", of:"players", num:true, v:[4, 7, 6, 8, 7, 5, 9, 7, 6, 8, 2, 7, 6, 8, 7], src:"training on Thursday, 15 players",
      heads:[["ok", "Most of the squad scored 6 or more from 10", "12 of the 15 players scored 6 or more."], ["no", "Everyone is a good shot", "One player scored 2 and one scored 4."], ["vague", "Shooting practice", "That says what the data are about, not what they show."]],
      nums:[["ok", "12 of 15", "players scored 6 or more", "It backs up the headline."], ["no", "10", "shots each", "It says how the test worked, not how it went."], ["no", "2", "goals: the lowest score", "True, but one low score isn't the whole squad."]],
      graphs:[["dot", "best", "Dot plot", "Every player is a dot, so the coach sees the whole squad and the player who needs help."], ["col", "ok", "Column graph", "It shows how many got each score, but not one mark for each player."], ["pie", "no", "Sector graph", "The scores have an order, and a circle hides it."]] }
  ];
  const STORYI = byId(STORY);

  /* ---------------- questions ---------------- */
  const KINDS = { 1:["col", "pict"], 2:["pie", "bar"], 3:["dot", "stem"], 4:["cls", "each"], 5:["even", "gap"], 6:["story"] };
  const MAKERS = { col:makeCol, pict:makePict, pie:() => makeShare("pie"), bar:() => makeShare("bar"), dot:makeDot, stem:makeStem, cls:makeCls, each:makeEach, even:() => makeTime("even"), gap:() => makeTime("gap"), story:() => ({ tab:6, kind:"story", ctx:pick(STORY).id }) };
  function makeQ(tab, set){
    const want = tab < 6 ? set["k" + tab] : "story", k = !want || want === "mix" ? pick(KINDS[tab]) : want;
    for(let i = 0; i < 12; i++){ const q = MAKERS[k](); if(q && okQ(q).ok) return q; }
    return DEFQ[tab]();
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"col", ctx:"travel", f:[9, 5, 6, 2, 3], raw:[0, 2, 0, 1, 4, 0, 2, 1, 0, 0, 3, 2, 1, 0, 4, 2, 0, 1, 2, 0, 3, 0, 2, 4, 1] }),
    2:() => ({ tab:2, kind:"pie", ctx:"sport", f:[9, 6, 3, 4, 2] }),
    3:() => ({ tab:3, kind:"dot", ctx:"quiz", v:[7, 8, 5, 7, 10, 8, 7, 4, 8, 6, 7, 8, 5, 10], gap:9 }),
    4:() => ({ tab:4, kind:"cls", ctx:"height", v:[158, 163, 149, 155, 171, 160, 152, 166, 157, 161, 145, 159, 164, 168, 154, 162, 173, 151, 160, 156, 147, 165, 158, 169, 153, 162], w:5, edge:160 }),
    5:() => ({ tab:5, kind:"even", ctx:"temp", v:[15, 17, 21, 24, 26, 27, 25, 22], miss:-1 }),
    6:() => ({ tab:6, kind:"story", ctx:"canteen" })
  };
  function ctxOf(q){
    if(q.own) return q.own;
    if(q.tab === 1) return q.kind === "pict" ? PICI[q.ctx] || CATI[q.ctx] : CATI[q.ctx] || PICI[q.ctx];
    if(q.tab === 2) return WHI[q.ctx] || CATI[q.ctx];
    if(q.tab === 3) return q.kind === "stem" ? STEMI[q.ctx] : DOTI[q.ctx];
    if(q.tab === 4) return q.kind === "each" ? DOTI[q.ctx] : CLSI[q.ctx];
    if(q.tab === 5) return TIMI[q.ctx];
    return STORYI[q.ctx];
  }
  function derive(q){
    const c = ctxOf(q), R = { tab:q.tab, kind:q.kind, c };
    if(q.tab === 1){
      Object.assign(R, { cats:c.cats.slice(0, q.f.length), f:q.f.slice(), n:q.f.length, N:sum(q.f), max:maxOf(q.f) });
      R.top = R.f.indexOf(R.max); R.ties = R.f.filter(v => v === R.max).length > 1;
      R.sc = niceScale(R.max); R.so = scaleOpts(R.f, R.sc);
      if(q.kind === "pict"){ R.K = q.K; R.keys = pictKeys(R.f, R.K); R.half = R.f.findIndex(v => !isInt(v / R.K)); R.sy = c.sy || "person"; }
      else R.raw = q.raw || rawOf(q.f);
    }
    if(q.tab === 2){
      const N = sum(q.f), n = q.f.length;
      Object.assign(R, { cats:c.cats.slice(0, n), f:q.f.slice(), n, N, cm:barCm(N) });
      R.i0 = R.f.indexOf(maxOf(R.f)); R.one = 360 / N; R.ang = R.f.map(v => v * 360 / N); R.len = R.f.map(v => v * R.cm / N);
      R.exact = R.ang.every(isInt); R.oneInt = isInt(R.one * 2);
      R.fr = [[R.f[R.i0], N], [R.f[R.i0], N - R.f[R.i0]], [1, n]];
    }
    if(q.tab === 3 && q.kind === "dot"){
      const lo = minOf(q.v), hi = maxOf(q.v); Object.assign(R, { v:q.v.slice(), n:q.v.length, lo, hi, m:tallyN(q.v) });
      R.gaps = []; for(let x = lo + 1; x < hi; x++) if(!R.m[x]) R.gaps.push(x); R.gap = q.gap != null && R.gaps.includes(q.gap) ? q.gap : R.gaps.length ? R.gaps[0] : null;
    }
    if(q.tab === 3 && q.kind === "stem"){
      const st = x => Math.floor(x / 10), lo = st(minOf(q.v)), hi = st(maxOf(q.v)); Object.assign(R, { v:q.v.slice(), n:q.v.length, lo, hi, rows:[] });
      for(let s = lo; s <= hi; s++) R.rows.push({ s, i:q.v.map((x, i) => i).filter(i => st(q.v[i]) === s) });
      R.sorted = R.rows.map(r => r.i.slice().sort((a, b) => q.v[a] - q.v[b] || a - b)); R.empty = R.rows.filter(r => !r.i.length).map(r => r.s);
      R.x0 = q.v[0]; R.dup = Object.entries(tallyN(q.v)).filter(e => e[1] > 1).map(e => +e[0])[0];
    }
    if(q.tab === 4){
      const C = q.kind === "each" ? eachOf(q.v) : classesOf(q.v, q.w); Object.assign(R, { v:q.v.slice(), n:q.v.length, C, w:q.kind === "each" ? 1 : q.w, max:maxOf(C.map(x => x.f)) });
      R.sc = niceScale(R.max); R.edge = q.edge; if(R.edge != null) R.ei = C.findIndex(x => x.a === R.edge); if(!(R.ei > 0)) R.ei = -1;
    }
    if(q.tab === 5){
      Object.assign(R, { v:q.v.slice(), n:q.v.length, labs:c.labs.slice(0, q.v.length), miss:q.miss == null ? -1 : q.miss });
      R.idx = R.v.map((x, i) => i).filter(i => i !== R.miss); R.max = maxOf(R.idx.map(i => R.v[i])); R.sc = niceScale(R.max, 8);
    }
    if(q.tab === 6){
      Object.assign(R, { cats:c.cats, f:c.f, N:c.f ? sum(c.f) : c.v.length });
      if(c.num){ const lo = minOf(c.v), hi = maxOf(c.v), m = tallyN(c.v); R.lo = lo; R.hi = hi; R.cats = []; R.f = []; for(let x = lo; x <= hi; x++){ R.cats.push(String(x)); R.f.push(m[x] || 0); } }
      R.sc = niceScale(maxOf(R.f)); ["heads", "nums", "graphs"].forEach(k => { R[k] = c[k]; });
      R.best = c.graphs.findIndex(g => g[1] === "best");
    }
    return R;
  }
  function okQ(q){
    if(q.tab === 1 || q.tab === 2){
      if(!q.f || q.f.length < 2 || q.f.length > 6) return { ok:false, msg:"Use 2 to 6 categories." };
      if(q.f.some(v => !isInt(v) || v < 0)) return { ok:false, msg:"Use whole numbers." };
      if(sum(q.f) < 2) return { ok:false, msg:"There is nothing to draw yet." };
    }
    return { ok:true };
  }
  const qSig = q => [q.tab, q.kind, q.ctx, (q.f || []).join(), (q.v || []).join(), q.miss].join("|");


  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5, 6];
  const S = { set:{ tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", poly:true, pred:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ h, ans:true });
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const htm = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* a category's name in its own colour */
  const CATH = (i, t) => `<span class="kc${i % 6}">${htm(t)}</span>`;
  const halfT = x => { const w = Math.floor(x + 1e-9), h = Math.abs(x - w - .5) < 1e-9; return h ? (w ? w : "") + "½" : vs(x); };
  /* a time in full, for a sentence: Monday, January, week 3, 11 am */
  const LONG = { Mon:"Monday", Tue:"Tuesday", Wed:"Wednesday", Thu:"Thursday", Fri:"Friday", Sat:"Saturday", Sun:"Sunday", Jan:"January", Feb:"February", Mar:"March", Apr:"April", May:"May", Jun:"June", Jul:"July", Aug:"August", Sep:"September", Oct:"October", Nov:"November", Dec:"December" };
  const sayT = (R, i) => { const t = R.labs[i]; return LONG[t] || (/^\d+$/.test(t) ? `${lc1(R.c.th || "time")} ${t}` : /^Week /.test(t) ? lc1(t) : t); };
  const DGR = v => (isInt(v) ? "" : "about ") + Math.round(v) + "°";
  /* the calculator's keys for a × b, a ÷ b (digits as the MMT-100AU names them) */
  const keysOf = s => s.split("").map(ch => ch === "×" ? "mul" : ch === "÷" ? "div" : ch === "=" ? "eq" : ch === "." ? "dot" : ch).filter(k => k !== " ");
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
    ({ col:stepsCol, pict:stepsPict, pie:stepsShare, bar:stepsShare, dot:stepsDot, stem:stepsStem, cls:stepsHist, each:stepsHist, even:stepsLine, gap:stepsLine, story:stepsStory })[q.kind](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }
  /* what a graph still needs, before it can stand on its own */
  const FIN = { col:["title", "axes", "src"], pict:["title", "key", "src"], pie:["title", "all", "src"], bar:["title", "all", "src"], dot:["title", "axes", "src"], stem:["title", "key", "src"], cls:["title", "axes", "src"], each:["title", "axes", "src"], even:["title", "axes", "src"], gap:["title", "axes", "src"] };
  const FINT = { title:"Title", axes:"Axis labels", key:"Key", src:"Source", all:"How many altogether" };
  function finSteps(add, R, set, use, extra){
    const need = FIN[R.kind];
    if(set.pred) add("fin", "What does it still need?", "Would this graph make sense to someone who wasn't here? Tap what's missing.", { live:true });
    const why = { title:"The title says what the graph is about.", axes:R.kind === "dot" ? "The label says what the numbers are." : "The labels say what each axis shows.", key:R.kind === "stem" ? "The key says how to read a stem with its leaf." : "The key says what one symbol stands for.", src:"The source says where the data came from.", all:"The total says how much the whole stands for." };
    add("words", "Finish it", need.map(k => why[k]).join(" "), { dur:900, w:[ANSL(use)] });
  }

  /* ---------------- tab 1: a column graph ---------------- */
  function stepsCol(add, R, set){
    const c = R.c, one = c.one || "answer", t = ticks(R.sc);
    if(set.pred) add("pred", "Which column will be tallest?", `Here are all ${R.N} answers, just as they came in. Which one do you think came up most often?`, { live:true });
    add("sort", "Sort the answers", `Each answer goes above its own category. Every tile is the same size and stands for one ${one}, so the stacks can be compared.${c.ord ? " These categories have an order, so keep it." : ""}`, { dur:3000, dyn:"pred", w:[SENT(`one tile = one ${one}`)] });
    add("count", "Count each stack", `Each count is a frequency: how many times that answer came up. They add to ${R.N}, so nothing has been missed.`, { dur:900, w:[`${R.f.join(" + ")} = ${R.N}`] });
    if(set.pred) add("psc", "Which scale works?", `The largest frequency is ${R.max}. Which of these would you write up the side?`, { live:true });
    add("scale", "Draw the scale", `Start at 0 and go up in equal steps. The largest frequency is ${R.max}, so 0 to ${R.sc.top} in ${R.sc.step}s fits.`, { dur:1000, dyn:"psc", w:[`scale: ${t.slice(0, 3).join(", ")}, …, ${R.sc.top}`] });
    add("cols", "Draw the columns", "Each stack becomes a column as tall as its frequency. The columns are the same width with equal gaps between them, because the categories are separate.", { dur:1300, w:[SENT("same width, equal gaps")] });
    finSteps(add, R, set, "a column graph compares categories");
    add("live", "Your turn: change the data", "Drag the top of a column up or down. What else has to change?", { live:true, dur:500 });
  }
  /* ---------------- tab 1: a pictogram ---------------- */
  function stepsPict(add, R, set){
    const c = R.c, many = c.of || "answers", one = c.one || "answer", i = R.half >= 0 ? R.half : 0, h = R.f[i] / R.K, mx = R.max / R.K;
    if(set.pred) add("pkey", "What should one symbol stand for?", `One symbol for every ${one} would mean ${R.max} symbols in the longest row. What should one symbol stand for?`, { live:true });
    add("key", "Choose the key", `One symbol stands for ${R.K} ${many}. The longest row is then ${R.max} ÷ ${R.K} = ${halfT(mx)} symbols: easy to draw and easy to count.`, { dur:900, dyn:"pkey", w:[`1 symbol = ${R.K} ${many}`] });
    add("rows", "Draw the rows", "Every symbol is the same size, and they line up under each other. That way a longer row always means more.", { dur:2200, w:R.f.map((v, j) => `${CATH(j, R.cats[j])}: ${v} ÷ ${R.K} = ${HIDE("v:s" + j, halfT(v / R.K))}`) });
    if(R.half >= 0) add("half", "Part of a symbol", `${R.cats[i]} is ${R.f[i]}: ${Math.floor(h)} whole symbols make ${Math.floor(h) * R.K}, and half a symbol is the other ${R.K / 2}.`, { dur:900, w:[SENT(`half a symbol = ${R.K / 2} ${many}`)] });
    finSteps(add, R, set, "a pictogram shows amounts at a glance");
    add("live", "Your turn: change the key", "The data stay the same. Change what one symbol stands for and see which keys are easy to read.", { live:true, dur:500 });
  }
  /* ---------------- tab 2: a divided bar, and the same bar bent round into a circle ---------------- */
  const oneOf = R => R.c.one || "answer", manyOf = R => R.c.of || "answers", allOf = R => R.c.all || `${R.N} ${manyOf(R)}`;
  function stepsShare(add, R, set){
    const i = R.i0, nm = R.cats[i], pie = R.kind === "pie", one = oneOf(R), all = allOf(R);
    if(set.pred) add("pfr", "How much of the bar?", `One bar will stand for all ${all}. What fraction of the bar should ${nm} get?`, { live:true });
    add("whole", "One bar for the whole", `The whole bar stands for all ${all}: ${R.N} equal pieces, one for each ${one}.`, { dur:1200, w:[SENT(`whole bar = ${all}`)] });
    add("parts", "Give each part its share", `${R.f[i]} of the ${R.N} pieces are for ${nm}, so ${nm} is ${R.f[i]} out of ${R.N}. The parts touch, because together they make the whole.`, { dur:1800, dyn:"pfr", w:[`${CATH(i, nm)} = ${FR(R.f[i], R.N)} of the bar`] });
    if(!pie){
      const u = R.cm / R.N;
      add("len", "Make it exact", `Draw the bar ${R.cm} cm long. Each ${one} gets ${R.cm} ÷ ${R.N} = ${vs(u)} cm, so ${nm} is ${R.f[i]} × ${vs(u)} = ${vs(R.len[i])} cm.`, { dur:1000, w:R.f.map((v, j) => `${CATH(j, R.cats[j])}: ${v} × ${vs(u)} = ${HIDE("v:l" + j, vs(R.len[j]))} cm`) });
      finSteps(add, R, set, "a divided bar graph shows parts of a whole");
    } else {
      if(set.pred) add("pbend", "Bend it round", "Now bend the bar until its two ends meet. The whole bar becomes a whole circle. How many degrees is that?", { live:true });
      add("bend", "Bend it round", "The ends meet: once round is 360°. Nothing has been added or taken away, so every part still has the same share.", { dur:3200, dyn:"pbend", w:[SENT("whole circle = 360°")] });
      add("one", `One ${one}'s share`, `Share the 360° between the ${R.N} ${manyOf(R)}: 360° ÷ ${R.N} = ${R.oneInt ? vs(R.one) : "about " + vs(R.one)}° for each ${one}.`, { dur:900, w:[`360° ÷ ${R.N} = ${HIDE("v:one", (R.oneInt ? "" : "about ") + vs(R.one) + "°")}${PRESS(`360÷${R.N}`)}`] });
      add("ang", "Find each angle", `Multiply each frequency by ${R.oneInt ? vs(R.one) + "°" : `360° ÷ ${R.N}`}. ${R.exact ? "The angles add to 360°, so nothing is missing." : "Round each angle to the nearest degree. They should add to 360°, or be a degree or so out because of the rounding."}`, { dur:1000,
        w:R.f.map((v, j) => `${CATH(j, R.cats[j])}: ${v} × ${R.oneInt ? vs(R.one) + "°" : FR("360°", R.N)} = ${HIDE("v:a" + j, DGR(R.ang[j]))}`) });
      finSteps(add, R, set, "a sector graph shows parts of a whole");
    }
    add("live", "Your turn: move a boundary", `Drag a boundary. When one part grows, the one beside it shrinks: the whole is still ${all}.`, { live:true, dur:500 });
  }
  /* ---------------- tab 3: a dot plot ---------------- */
  function stepsDot(add, R, set){
    const c = R.c, one = c.one || "value", g = R.gap;
    if(set.pred && g != null) add("pgap", `Does ${g} get a place?`, `${g} isn't in the list. Does ${g} still need a place on the number line?`, { live:true });
    add("line", "Draw the number line", `Start at the smallest value, ${R.lo}, and count up in equal spaces to the largest, ${R.hi}.${R.gaps.length ? ` ${andJ(R.gaps)} ${R.gaps.length > 1 ? "stay" : "stays"} on the line even though ${R.gaps.length > 1 ? "they have" : "it has"} no dots: a gap tells us something.` : " Every whole number gets a place."}`, { dur:1100, dyn:"pgap", w:[`from ${R.lo} to ${R.hi}`] });
    add("drop", "One dot for each value", `Go through the list and put one dot above each value. When a value comes up again, its dot goes on top of the last one.`, { dur:4200, w:[`${R.n} values, ${R.n} dots`] });
    add("read", "Look at the shape", `The dots are the same size and in line, so a taller stack means a value that came up more often.${R.gaps.length ? " The gap shows a value that never came up." : ""}`, { dur:800, w:[SENT("same-size dots, lined up")] });
    finSteps(add, R, set, "a dot plot shows every value");
    add("live", "Your turn: add and take away", "Click above a number to add a dot there. Click a dot to take it away.", { live:true, dur:500 });
  }
  /* ---------------- tab 3: a stem-and-leaf plot ---------------- */
  function stepsStem(add, R, set){
    const c = R.c, x = R.x0, a = Math.floor(x / 10), b = x % 10;
    if(set.pred) add("pleaf", "Which part is the leaf?", `Each number will be split into a stem and a leaf. In ${x}, which part is the leaf?`, { live:true });
    add("split", "Split each number", `The last digit is the leaf. What's in front of it is the stem. ${x} has the stem ${a} and the leaf ${b}.`, { dur:1300, dyn:"pleaf", w:[`${x} → ${a} | ${b}`] });
    add("stems", "Write the stems", `The numbers go from ${minOf(R.v)} to ${maxOf(R.v)}, so the stems go from ${R.lo} to ${R.hi}, with none left out${R.empty.length ? `, even though ${R.empty[0]} will have no leaves` : ""}.`, { dur:1000, w:[`stems: ${R.rows.map(r => r.s).join(", ")}`] });
    add("leaves", "Hang on the leaves", `Go through the list once. Each leaf goes beside its stem, in columns, so a longer row means more values.${R.dup != null ? ` ${R.dup} comes up twice, so its leaf is written twice.` : ""}`, { dur:4600, w:[`${R.n} values, ${R.n} leaves`] });
    add("order", "Put the leaves in order", "Write it again with the leaves in each row in order, smallest beside the stem. Now the whole list is in order.", { dur:1500, w:[SENT("leaves in order from the stem")] });
    finSteps(add, R, set, "a stem-and-leaf plot keeps every value");
    add("live", "Read it back", "Tap any leaf. Which value is it?", { live:true, dur:500 });
    add("turn", "Turn it on its side", "Turn it so the stems run along the bottom. The rows of leaves are like the columns of a histogram, but we can still read every value.", { dur:2200 });
  }
  /* ---------------- tab 4: a frequency histogram, and its polygon ---------------- */
  const clsT = (x, each) => each ? vs(x.m) : `${vs(x.a)} to <${vs(x.b)}`;
  function stepsHist(add, R, set){
    const each = R.kind === "each", c = R.c, C = R.C, u = c.u && !each ? " " + c.u : "", w = R.w, e = R.edge, mid = C[Math.min(1, C.length - 1)], who = c.who || "values";
    add("line", each ? "One place for each value" : "Put every value on a number line", each ? `Count up in equal spaces from ${C[0].m} to ${C[C.length - 1].m}, and put a dot for each of the ${R.n} values.`
      : `One dot for each of the ${R.n} ${who}. Nearly every value is different, so a column for each one would show very little.`, { dur:3200, w:[`${R.n} values`] });
    if(!each){
      add("cls", "Cut the line into classes", `Group the values into classes, all ${w}${u} wide. The first is ${vs(C[0].a)} to ${vs(C[0].b)}.`, { dur:1000, w:[`class width: ${w}${u}`] });
      if(set.pred && R.ei > 0) add("pedge", `Which class does ${vs(e)} go in?`, `${vs(e)} is exactly on a boundary. Which class should it go in?`, { live:true });
      add("gather", "Count each class", `${R.ei > 0 ? `“${htm(clsT(C[R.ei]))}” means from ${vs(e)} up to, but not including, ${vs(C[R.ei].b)}. So ${vs(e)} goes in the class it starts, and nothing is counted twice.` : "Each class starts with its first number and stops just before the next class begins, so nothing is counted twice."}`, { dur:2400, dyn:"pedge", w:[`${C.map(x => x.f).join(" + ")} = ${R.n}`] });
      add("cols", "Draw the columns", "Each column is as tall as its frequency. The columns touch, because the scale underneath has no gaps: one class ends where the next begins.", { dur:1300, w:[SENT("no gaps: the scale has none")] });
    } else {
      add("gather", "Count each value", "Stack them up. The height of each stack is the frequency of that value.", { dur:1600, w:[`${C.map(x => x.f).join(" + ")} = ${R.n}`] });
      add("cols", "Draw the columns", `Each column is centred over its value. The columns touch, because these are numbers on a scale: the column for ${C[1].m} goes from ${vs(C[1].a)} to ${vs(C[1].b)}.`, { dur:1300, w:[SENT("centred over each value, touching")] });
    }
    if(set.poly){
      add("mid", "Mark the middle of each top", each ? "Put a point in the middle of the top of each column, right above its value." : `Put a point in the middle of the top of each column. The middle of ${vs(mid.a)} to ${vs(mid.b)} is ${vs(mid.m)}.`, { dur:900, w:each ? [] : [`(${vs(mid.a)} + ${vs(mid.b)}) ÷ 2 = ${vs(mid.m)}`] });
      add("poly", "Join them: a frequency polygon", `Join the points with straight lines. At each end, come down to the axis at the middle of the next class along, which has a frequency of 0.`, { dur:2200, w:[SENT("join the middles, then down to 0")] });
    }
    finSteps(add, R, set, "a histogram shows the shape of numerical data");
    add("live", each ? "Histogram, polygon or both" : "Your turn: change the class width", each ? "Look at each on its own. They show the same frequencies." : "The data stay the same. Narrow classes show too much detail, and very wide ones hide the shape.", { live:true, dur:500 });
  }
  /* ---------------- tab 5: a line graph ---------------- */
  function stepsLine(add, R, set){
    const c = R.c, L = R.labs.map((t, i) => sayT(R, i)), m = R.miss, b = R.btw = btwOf(R), U = c.u || "";
    if(set.pred) add("pax", "Which goes along the bottom?", `The table has two columns: ${lc1(c.th || c.x)} and ${lc1(c.v)}. Which one goes along the bottom of the graph?`, { live:true });
    add("axes", "Time goes along the bottom", "Equal times get equal spaces, like a number line.", { dur:1000, dyn:"pax", w:[SENT("time along the bottom")] });
    if(m >= 0){
      if(set.pred) add("pgap", `No reading for ${L[m]}`, `There is no reading for ${L[m]}. Where should ${L[m + 1]} go: at A, straight after ${L[m - 1]}, or at B, with a space left for ${L[m]}?`, { live:true });
      add("keep", "Leave its space", `The time still passed, even though nobody took a reading. ${cap1(L[m])} keeps its place, and ${L[m + 1]} goes after it.`, { dur:800, dyn:"pgap", w:[SENT(`${cap1(L[m])}: no reading, but it keeps its place`)] });
    }
    add("scale", "Draw the scale", `The largest value is ${vs(R.max)}. A scale from 0 to ${vs(R.sc.top)} in steps of ${vs(R.sc.step)} fits, and the steps are equal.`, { dur:1000, w:[`scale: ${ticks(R.sc).slice(0, 3).map(vs).join(", ")}, …, ${vs(R.sc.top)}`] });
    add("plot", "Plot each reading", `Go across to the time, then up to the value. ${cap1(L[R.idx[0]])}: up to ${vs(R.v[R.idx[0]])}.`, { dur:3000, w:[`${R.idx.length} readings, ${R.idx.length} points`] });
    add("join", "Join the points", "Join them in order with straight lines. The line shows how the value changed from one reading to the next.", { dur:2400, w:[SENT("joined in time order")] });
    add("btw", "Between the points", `${b.say} the line is at about ${vs(b.v)}${U}. Nobody measured that: between the points, the line is only an estimate.`, { dur:1000, w:[`${b.short}: about ${vs(b.v)}${U}`] });
    finSteps(add, R, set, "a line graph shows change over time");
    add("live", "Your turn: change a reading", "Drag a point up or down. What else has to change?", { live:true, dur:500 });
  }
  /* halfway between two readings (or at the missing one) */
  function btwOf(R){
    const L = R.labs.map((t, i) => sayT(R, i)), m = R.miss;
    if(m >= 0){ const v = (R.v[m - 1] + R.v[m + 1]) / 2; return { p:m, v:Math.round(v), say:/^(week|minute|hour) |day$|^[A-Z][a-z]+$/.test(L[m]) ? `For ${L[m]},` : `At ${L[m]}`, short:cap1(L[m]) }; }
    let i = R.v.findIndex((v, j) => j && j < R.v.length - 1 && Math.abs(R.v[j + 1] - v) >= 2); if(i < 0) i = Math.min(1, R.v.length - 2);
    return { p:i + .5, v:Math.round((R.v[i] + R.v[i + 1]) * 5) / 10, say:`Halfway between ${L[i]} and ${L[i + 1]}`, short:`between ${L[i]} and ${L[i + 1]}` };
  }
  /* ---------------- tab 6: an infographic ---------------- */
  function stepsStory(add, R, set){
    const c = R.c, H = R.heads.find(h => h[0] === "ok"), N = R.nums.find(h => h[0] === "ok"), B = R.graphs[R.best];
    if(set.pred) add("phead", "Choose the headline", "A headline tells the reader what the data show. Which one do these data support?", { live:true });
    add("head", "The headline", `“${H[1]}”. ${H[2]}`, { dur:900, dyn:"phead", w:[SENT("a headline the data support")] });
    if(set.pred) add("pnum", "Choose one big number", `The reader will look at one number first. Which one helps ${c.who} most?`, { live:true });
    add("num", "One big number", `${N[1]} ${N[2]}. ${N[3]}`, { dur:900, dyn:"pnum", w:[SENT("one number that backs it up")] });
    if(set.pred) add("pgr", "Choose the graph", "Which graph shows the message best?", { live:true });
    add("graph", `The graph: ${B[2].toLowerCase()}`, B[3], { dur:1200, dyn:"pgr", w:[SENT("the graph that shows the message best")] });
    add("words", "The small print", `Say where the data came from and how much there was: ${c.src}. Then a reader can decide whether to believe it.`, { dur:900, w:[ANSL("message, number, graph, source")] });
    add("live", "Try it another way", "Swap the graph and see what happens to the message. Change the colours too.", { live:true, dur:500 });
  }

  /* what the class chose, added to the step that answers it */
  function tipOf(s){
    const R = S.R, V = S.votes, v = s.dyn ? V[s.dyn] : null; if(!s.dyn || !S.set.pred || v == null) return s.tip;
    const add = t => s.tip + " " + t, k = s.dyn;
    if(k === "pred") return add(R.ties && R.f[+v] === R.max ? "We chose one of the tallest." : +v === R.top ? "Just as we said." : `We said ${R.cats[+v]}: it's hard to tell before they are sorted.`);
    if(k === "psc") return add(v === "ok" ? "Just as we said." : v === "vals" ? "We chose the data values: their steps are different sizes, so the heights couldn't be compared." : "We chose a scale whose steps change size, so the heights couldn't be compared.");
    if(k === "pkey"){ const n = +v; return add(n === R.K ? "Just as we said." : keyWorks(R.f, n) ? `We chose ${n}: that works too.` : R.max / n > 8 ? `We chose ${n}: that would be ${halfT(R.max / n)} symbols in the longest row.` : `We chose ${n}: some rows would need awkward bits of a symbol.`); }
    if(k === "pfr") return add(v === "0" ? "Just as we said." : v === "1" ? `We chose ${R.fr[1][0]} out of ${R.fr[1][1]}: that compares ${R.cats[R.i0]} with the others, not with the whole.` : `We chose 1 out of ${R.n}: that's its share only if every part is equal.`);
    if(k === "pbend") return add(v === "360" ? "Just as we said." : v === "180" ? "We said 180°: that's half a turn, a straight line." : "We said 100: that's the percentage, not the degrees.");
    if(k === "pgap" && R.tab === 3) return add(v === "yes" ? "Just as we said." : "We said no, but the line would jump and the gap would disappear.");
    if(k === "pleaf") return add(+v === R.x0 % 10 ? "Just as we said." : +v === R.x0 ? "We chose the whole number: the leaf is only its last digit." : "We chose the stem.");
    if(k === "pedge") return add(v === "up" ? "Just as we said." : v === "both" ? "We said both: then it would be counted twice." : "We chose the class below it: that class stops just before it.");
    if(k === "pax") return add(v === "t" ? "Just as we said." : `We said ${lc1(R.c.v)}: that goes up the side, because it depends on the time.`);
    if(k === "pgap") return add(v === "B" ? "Just as we said." : "We said A, but then twice the time would look like the same time.");
    if(k === "phead" || k === "pnum"){ const o = (k === "phead" ? R.heads : R.nums)[+v]; return add(o[0] === "ok" ? "Just as we said." : `We chose “${k === "phead" ? o[1] : o[1] + " " + o[2]}”. ${o[k === "phead" ? 2 : 3]}`); }
    if(k === "pgr"){ const g = R.graphs[+v]; return add(g[1] === "best" ? "Just as we said." : `We chose the ${g[2].toLowerCase()}. ${g[3]}`); }
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours: each category keeps its own colour in every graph (blue, orange, purple, teal, brown, pink); numerical data
     blue; the polygon orange; anything still to decide, a gap or an estimate pink.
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

  /* the board in two parts: the graph on the left, the data on the right (below it on a phone). Both stay put all the way through a question. */
  function zones(k){
    const u = G.u, res = resFor(k), W = G.W, H = G.H;
    if(G.card || !HOOK.data()) return { plot:{ x:0, y:0, w:W, h:H }, data:null, top:u * 2.4 };
    if(G.wide){ const x = W - G.cw - u * .4; return { plot:{ x:0, y:0, w:x - u * .5, h:H }, data:{ x, y:u * .5, w:G.cw, h:H - u }, top:Math.max(u * 2.9, res.top) }; }
    const dh = clamp(Math.max(u * 11.5, res.bot), 0, H * .5); return { plot:{ x:0, y:0, w:W, h:H - dh }, data:{ x:8, y:H - dh + u * .2, w:W - 16, h:dh - u * .5 }, top:Math.max(u * 2.7, res.top) };
  }
  function plotBox(k, o){
    o = o || {}; const u = G.u, Z = zones(k), P = Z.plot, l = u * (o.l == null ? 4.3 : o.l), r = u * (o.r == null ? 1.2 : o.r), b = u * (o.b == null ? 4.4 : o.b);
    return Object.assign({ x:P.x + l, y:P.y + Z.top + u * (o.t || .4), w:P.w - l - r, h:P.h - Z.top - u * (o.t || .4) - b }, { Z, P });
  }
  const finOn = (k, it) => atS(k, "words") || (isS(k, "fin") && !!(S.fin && S.fin[it]));
  const fitW = (list, w, fs, cls, lo) => { const m = Math.max(...list.map(s => txW(s, 1, cls || "ui")), .01); return clamp(Math.min(fs, w / m), lo || 9.5, fs); };
  const srcT = c => c.own ? "Source: our own data" : `Source: ${c.src} (made-up data)`;
  /* the title, axis labels and source; o: x, y (labels), key */
  function words(sp, k, B, o){
    const c = S.R.c, u = G.u, P = B.P, cx = B.x + B.w / 2; o = o || {};
    if(finOn(k, "title")){ const t = c.title, fs = fitW([t], P.w - u, u * 1.2, "ui", 11); sp.push(txS("wT", clamp(cx, P.x + txW(t, fs, "ui") / 2 + 4, P.x + P.w - txW(t, fs, "ui") / 2 - 4), P.y + Math.max(u * 1.6, B.Z.top - u * .75), t, { fs, cls:"ui", pri:8, z:3 })); }
    if(finOn(k, "axes")){
      if(o.x) sp.push(txS("wX", cx, B.y + B.h + u * (o.xd || 2.75), o.x, { fs:fitW([o.x], P.w - u, u * .92, "ui"), cls:"ui", c:COL.line, pri:7 }));
      if(o.y){ const x = P.x + u * 1.15, y = B.y + B.h / 2; sp.push(txS("wY", x, y, o.y, { fs:fitW([o.y], B.h + u * 2, u * .92, "ui"), cls:"ui", c:COL.line, rot:-90, rx:x, ry:y, pri:7 })); }
    }
    if(finOn(k, "src")) sp.push(txS("wS", P.x + P.w - u * .4, P.y + P.h - u * .5, srcT(c), { fs:fitW([srcT(c)], P.w - u, u * .74, "ui", 9), a:"end", cls:"ui", c:COL.muted, pri:7 }));
  }
  /* the vertical scale: numbers, faint lines across, and the axis */
  function axisV(sp, B, sc, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, Y = v => B.y + B.h - v / sc.top * B.h, T = ticks(sc);
    const fs = Math.min(u * .9, B.h / Math.max(1, T.length - 1) * .92);
    T.forEach(v => { sp.push(lnS("gy" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2.2, z:v ? 0 : 2, o:op })); sp.push(txS("ty" + v, B.x - u * .5, Y(v) + fs * .34, HIDE("v:t" + v, vs(v)), { fs, a:"end", o:op, c:COL.line, pri:6 })); });
    sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, B.y + B.h], COL.ink, { sw:2.2, z:2, o:op }));
    return Y;
  }
  const baseS = (B, key) => lnS(key || "gy0", [B.x, B.y + B.h], [B.x + B.w, B.y + B.h], COL.ink, { sw:2.2, z:2 });
  /* the pale panel behind the raw data */
  function panelS(sp, D, t, h){
    const u = G.u; sp.push(rcS("pn", D.x, D.y, D.w, Math.min(D.h, h || D.h), { rx:14, fill:"#f8fafc", c:"#e2e8f0", sw:1.5, z:0 }));
    sp.push(txS("pnT", D.x + u * .8, D.y + u * 1.25, t, { fs:u * .78, cls:"ui", a:"start", c:COL.muted, pri:9, halo:false }));
  }
  /* cells for n things in the data zone, filled down the columns or across the rows */
  function cellsIn(D, n, cw, ch, o){
    o = o || {}; const u = G.u, x0 = D.x + u * .6, y0 = D.y + u * 1.9, w = D.w - u * 1.2, h = D.h - u * 2.4;
    let nc = Math.max(1, Math.floor(w / cw)); while(Math.ceil(n / nc) * ch * .62 > h && nc < n) nc++;
    const nr = Math.ceil(n / nc), cx = w / nc, cy = Math.min(ch, h / nr);
    return { cx, cy, h:u * 2.4 + nr * cy, at:i => ({ x:x0 + (i % nc) * cx, y:y0 + Math.floor(i / nc) * cy }) };
  }

  /* ---------------- tab 1: a column graph ---------------- */
  function scCol(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k, { t:R.max / R.sc.top > .93 ? 1.2 : .4 }), D = B.Z.data, n = R.n, live = isS(k, "live");
    if(live && (!S.live || S.live.tab !== 1)) S.live = { tab:1, f:R.f.slice(), sc:R.sc, ord:false };
    const f = live ? S.live.f : R.f, sc = live ? S.live.sc : R.sc, sorted = atS(k, "sort"), cols = atS(k, "cols"), scaled = atS(k, "scale");
    const pos = Array.from({ length:n }, (_, i) => i); if(live && S.live.ord){ const s = pos.slice().sort((a, b) => f[b] - f[a] || a - b); s.forEach((c, p) => { pos[c] = p; }); }
    const slot = B.w / n, cw = Math.min(slot * .64, u * 5.2), X = i => B.x + slot * (pos[i] + .5), Y = v => B.y + B.h - v / sc.top * B.h;
    G.lv = { B, X, Y, sc, cw, n };
    if(scaled) axisV(sp, B, sc); else sp.push(baseS(B));
    const fsN = fitW(R.cats, slot * .95, u * .98, "ui");
    for(let i = 0; i < n; i++) sp.push(txS("cn" + i, X(i), B.y + B.h + u * 1.3, htmT(R.cats[i]), { fs:fsN, cls:"ui", c:KD[i % 6], pri:7 }));
    if(!cols && R.raw && D){
      const seen = Array(n).fill(0), C = cellsIn(D, R.N, Math.max(u * 3.9, txWmax(R.cats, u * .78) + u * .9), u * 1.75), th = C.cy * .84, tw = C.cx - u * .28, fs = fitW(R.cats, tw - u * .4, u * .8, "ui", 7.5);
      const listed = !atS(k, "count"); if(listed) panelS(sp, D, "The answers, as they came in", C.h);
      R.raw.forEach((c, i) => {
        const j = seen[c]++, dl = i / R.N * .6, p = C.at(i);
        /* the list stays, greyed as each answer is used */
        if(listed) sp.push(txS("tx" + i, p.x + tw / 2, p.y + th / 2 + fs * .35, htmT(R.cats[c]), { fs, cls:"ui", c:KD[c % 6], o:sorted ? .32 : 1, halo:false, z:2, pri:2, dl:isS(k, "sort") ? dl : null, ds:.12 }));
        if(!sorted) sp.push(rcS("t" + i, p.x, p.y, tw, th, { rx:5, fill:KF[c % 6], c:KC[c % 6], z:1 }));
        else sp.push(rcS("t" + i, X(c) - cw / 2, Y(j + 1) + .8, cw, Y(0) - Y(1) - 1.6, { rx:4, fill:KF[c % 6], c:KC[c % 6], z:1, dl, ds:.38 }));
      });
    }
    if(cols) for(let i = 0; i < n; i++) sp.push(rcS("c" + i, X(i) - cw / 2, Y(f[i]), cw, Math.max(.01, Y(0) - Y(f[i])), { rx:2, fill:KC[i % 6], z:1 }));
    if(atS(k, "count")) for(let i = 0; i < n; i++) { const inn = live && Y(f[i]) - u * 2 < B.y - u * .5 && f[i] / sc.top * B.h > u * 3; sp.push(txS("n" + i, X(i), inn ? Y(f[i]) + u * 1.9 : Y(f[i]) - u * (live ? 1.25 : .42), HIDE("v:f" + i, String(f[i])), { fs:u * 1.12, c:inn ? "#fff" : KD[i % 6], halo:inn ? false : undefined, pri:8 })); }
    if(live) for(let i = 0; i < n; i++) sp.push(hdlS("h" + i, [X(i), Math.min(Y(f[i]), Y(0) - u * .45)], KC[i % 6]));
    words(sp, k, B, { x:R.c.x, y:yOf(R.c) });
    return sp;
  }
  /* a category typed by the class goes on the board as plain text */
  const htmT = s => String(s).replace(/[\[\]{}^]/g, "");
  const txWmax = (L, fs) => Math.max(...L.map(s => txW(htmT(s), fs, "ui")));

  /* ---------------- tab 1: a pictogram ---------------- */
  function scPict(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k, { l:1.2, b:4.4, t:.2 }), n = R.n, live = isS(k, "live");
    if(live && (!S.live || S.live.tab !== 1 || !S.live.K)) S.live = { tab:1, K:R.K };
    const K = live ? S.live.K : R.K, rows = atS(k, "rows"), fsN = fitW(R.cats, B.w * .24, u * 1.05, "ui"), nw = txWmax(R.cats, fsN) + u * .9, rh = B.h / n, most = Math.ceil(R.max / K - 1e-9);
    const cntW = atS(k, "half") || (rows && R.half < 0) ? u * 2.6 : u * 2.6, s = Math.min(rh * .8, u * 3.6, (B.w - nw - cntW) / most * .96), step = Math.min((B.w - nw - cntW) / most, s * 1.12), x0 = B.x + nw;
    for(let i = 0; i < n; i++){
      const y = B.y + rh * (i + .5), f = R.f[i], full = Math.floor(f / K + 1e-9), rest = f / K - full;
      sp.push(txS("cn" + i, x0 - u * .55, y + fsN * .35, htmT(R.cats[i]), { fs:fsN, cls:"ui", a:"end", c:COL.ink, pri:7 }));
      if(i && atS(k, "rows")) sp.push(lnS("rl" + i, [B.x, B.y + rh * i], [B.x + B.w, B.y + rh * i], COL.grid, { sw:1, z:0 }));
      if(rows){
        for(let j = 0; j < full + (rest > 1e-9 ? 1 : 0); j++) sp.push(syS((live ? "L" + K + "_" : "s") + i + "_" + j, x0 + j * step, y - s / 2, s, s, R.sy, SYC[R.sy], j < full ? 1 : rest, live ? {} : { dl:(i / n + j / (most + 1) / n) * .62, ds:.36 }));
        if(isS(k, "half") && i === R.half) sp.push(rcS("hf", x0 + full * step - u * .25, y - s / 2 - u * .2, s * rest + u * .5, s + u * .4, { rx:8, fill:"rgba(219,39,119,.08)", c:COL.unk, sw:2.4, z:2 }));
        if(atS(k, R.half >= 0 ? "half" : "rows")) sp.push(txS("n" + i, x0 + (full + (rest > 1e-9 ? rest : 0)) * step + u * .5, y + u * .36, HIDE("v:f" + i, String(f)), { fs:u * 1.05, a:"start", c:COL.line, pri:6 }));
      }
    }
    sp.push(lnS("ax", [x0 - u * .25, B.y], [x0 - u * .25, B.y + B.h], COL.ink, { sw:2.2, z:2 }));
    /* the key: big while it is being chosen, then under the graph */
    const kt = `= ${K} ${K === 1 ? R.c.one || "answer" : R.c.of || "answers"}`, big = isS(k, "key"), fk = big ? u * 1.5 : u * 1.05, sk = big ? u * 3 : u * 1.7, kw = sk + u * .5 + txW(kt, fk, "ui"), ky = big ? B.y + B.h / 2 : B.y + B.h + u * 1.35, kx = big ? x0 + (B.w - nw - kw) / 2 : B.x + (B.w - kw) / 2;
    if(big || (atS(k, "rows") && (finOn(k, "key") || !isS(k, "fin")))){ sp.push(syS(big ? "ksB" : "ks", kx, ky - sk / 2, sk, sk, R.sy, SYC[R.sy])); sp.push(txS(big ? "ktB" : "kt", kx + sk + u * .5, ky + fk * .35, kt, { fs:fk, cls:"ui", a:"start", pri:7 })); }
    words(sp, k, B, {});
    return sp;
  }

  /* ---------------- tab 2: a divided bar, and the same bar bent round into a circle ----------------
     One kind of sprite does both: a strip of length L and thickness T that turns through th radians. th = 0 is the bar;
     th = 2π, with T = L/π, is the full circle, starting at the top and going clockwise. */
  function shareGeo(k, m){
    const u = G.u, B = plotBox(k, { l:1.2, r:1.2, b:3, t:.2 }), pie = S.R.kind === "pie", lab = G.wide ? u * 3.4 : u * 2.6;
    const Ro = Math.max(40, Math.min((B.w - lab * 2) / 2, (B.h - u * .6) / 2)), cx = B.x + B.w / 2, cy = B.y + u * 1.15 + Ro;
    const L0 = Math.min(B.w, u * 40), T0 = Math.min(u * 4.4, B.h * .24), bar = { x:cx - L0 / 2, y:pie ? B.y + T0 / 2 + u * 2.4 : B.y + B.h * .42, L:L0, T:T0, th:0 }, circ = { x:cx, y:cy - Ro / 2, L:Math.PI * Ro, T:Ro, th:2 * Math.PI };
    const g = {}; ["x", "y", "L", "T", "th"].forEach(p => { g[p] = lerp(bar[p], circ[p], m); });
    /* half bent, it is taller than either end: keep its box on the board, a little smaller if it has to be */
    if(m > 0 && m < 1){
      const bx = [1e9, -1e9, 1e9, -1e9], s0 = { x:0, y:0, L:g.L, T:g.T, th:g.th };
      for(let q = 0; q <= 48; q++) for(const e of [-.5, .5]){ const p = stripPt(s0, q / 48, e * g.T); bx[0] = Math.min(bx[0], p[0]); bx[1] = Math.max(bx[1], p[0]); bx[2] = Math.min(bx[2], p[1]); bx[3] = Math.max(bx[3], p[1]); }
      const x0 = B.x, x1 = B.x + B.w, y0 = B.y + u * .9, y1 = B.P.y + B.P.h - u * .6, z = Math.min(1, (x1 - x0) / (bx[1] - bx[0]), (y1 - y0) / (bx[3] - bx[2])), w = (bx[1] - bx[0]) * z / 2, h = (bx[3] - bx[2]) * z / 2;
      const mx = clamp(cx, x0 + w, x1 - w), my = clamp(lerp(bar.y, cy, m), y0 + h, y1 - h);
      g.L *= z; g.T *= z; g.x = mx - z * (bx[0] + bx[1]) / 2; g.y = my - z * (bx[2] + bx[3]) / 2;
    }
    return Object.assign(g, { B, Ro, cx, cy, m });
  }
  function stripPt(s, f, off){
    const d = f * s.L, K = s.th / s.L, ph = K * d; let x, y;
    if(Math.abs(s.th) < 1e-4){ x = s.x + d; y = s.y; } else { x = s.x + Math.sin(ph) / K; y = s.y + (1 - Math.cos(ph)) / K; }
    return [x + Math.sin(ph) * off, y - Math.cos(ph) * off];
  }
  const cum = f => { const o = [0]; f.forEach(v => o.push(o[o.length - 1] + v)); return o; };
  function scShare(k){
    const R = S.R, u = G.u, sp = [], n = R.n, N = R.N, live = isS(k, "live"), pie = R.kind === "pie";
    if(live && (!S.live || S.live.tab !== 2)) S.live = { tab:2, f:R.f.slice(), m:pie ? 1 : 0 };
    const bending = isS(k, "bend"), f = live ? S.live.f : R.f, m = live ? S.live.m : pie && atS(k, "bend") ? (bending ? G.e : 1) : 0, g = shareGeo(k, m), C = cum(f), par = atS(k, "parts"), base = { t:"bp", x:g.x, y:g.y, L:g.L, T:g.T, th:g.th };
    G.lv = { g, C, N };
    if(!atS(k, "whole")) sp.push(Object.assign({ k:"wb", a:0, b:1, fill:"#f1f5f9", c:COL.soft, sw:2, o:1, z:0 }, base));
    else {
      /* the colour runs along the bar, part by part */
      const run = isS(k, "parts") ? G.e : 1;
      if(!par || run < 1) sp.push(Object.assign({ k:"gb", a:0, b:1, fill:"#e2e8f0", c:"#e2e8f0", sw:.6, o:1, z:0, own:par }, base));
      if(par) for(let i = 0; i < n; i++) sp.push(Object.assign({ k:"p" + i, a:C[i] / N, b:Math.max(C[i] / N, Math.min(C[i + 1] / N, run)), fill:KC[i % 6], c:"#fff", sw:2, o:1, z:1, own:run < 1 || bending }, base));
    }
    if(atS(k, "whole")) sp.push(Object.assign({ k:"out", a:0, b:1, fill:"none", c:COL.line, sw:1.6, o:par ? 1 - seg(m, .3, .7) : 1, z:2, own:bending }, base));
    /* one piece for each student (hour, dollar) */
    const one = isS(k, "one");
    if(atS(k, "whole") && (!par || isS(k, "parts") || isS(k, "bend") || isS(k, "pbend") || one || isS(k, "len")) && N <= 60) for(let i = 1; i < N; i++) if(!par || !C.includes(i)) sp.push(Object.assign({ k:"u" + i, a:i / N, c:par ? "rgba(255,255,255,.8)" : "#94a3b8", sw:1.3, o:1, z:2, pt:par ? .16 : .5, own:bending }, base, { t:"bl" }));
    if(one){
      sp.push(Object.assign({ k:"o1", a:0, b:1 / N, fill:"#fde047", c:COL.ink, sw:2, o:1, z:2 }, base));
      const r = g.Ro, h = 90 - 180 / N, p = [g.cx + cosD(h) * (r + u * 1.5), g.cy - sinD(h) * (r + u * 1.1)];
      sp.push(txS("oL", p[0] + u * .4, p[1] + u * .2, HIDE("v:one", (R.oneInt ? "" : "≈ ") + vs(R.one) + "°"), { fs:u * 1.35, a:"start", pri:9 }));
    }
    const placed = [], free = (x, y, w) => !placed.some(b => Math.abs(b[1] - y) < u * 1.05 && Math.abs(b[0] - x) < (b[2] + w) / 2 + u * .25);
    if(par) for(let i = 0; i < n; i++){
      if(!f[i]) continue;
      const mid = (C[i] + C[i + 1]) / 2 / N, sh = f[i] / N, val = shareVal(k, i, f), nm = htmT(R.cats[i]), a = 2 * Math.PI * mid, d = [Math.sin(a), -Math.cos(a)], r = g.Ro;
      /* inside its part when it fits (a straight part, then a sector), else outside on one line */
      const wB = sh * g.L - u * .4, wP = Math.min(r * .8, 2 * r * .62 * Math.sin(Math.min(Math.PI / 2, Math.PI * sh))) - u * .2, fB = fitW([nm], wB, u * 1.02, "ui", 5), fP = fitW([nm], wP, u * 1.02, "ui", 5), out = m < .5 ? fB < u * .66 : fP < u * .74 || sh < .1;
      const late = isS(k, "parts") ? { dl:C[i] / N * .8, ds:.2 } : { own:bending };
      if(!out){
        const fs = m < .5 ? fB : fP, p = stripPt(g, mid, .12 * g.T * m);
        sp.push(txS("nm" + i, p[0], p[1] + (val ? -u * .08 : fs * .35), nm, Object.assign({ fs, cls:"ui", c:"#fff", halo:false, pri:6 }, late)));
        if(val) sp.push(txS("vl" + i, p[0], p[1] + u * 1.1, val, Object.assign({ fs:m < .5 ? Math.min(u * 1.05, fitW([val], wB + u * .3, u * 1.05, "mt", 8)) : u * 1.08, c:"#fff", halo:false, pri:6 }, late)));
      } else {
        const T = nm + (val ? "  " + val : ""), fs = u * .92, w = txW(T, fs, "ui"), up = (1 - m) * (i % 2 ? 1.35 : 0), p = stripPt(g, mid, g.T / 2 + u * (.5 + up)), sx = (d[0] >= 0 ? 1 : -1) * w / 2 * m;
        /* on the bar, a low label keeps clear of the taller leader beside it */
        if(m < .5 && !(i % 2) && i < n - 1 && fitW([htmT(R.cats[i + 1])], f[i + 1] / N * g.L - u * .4, u * 1.02, "ui", 5) < u * .66) p[0] = Math.min(p[0], stripPt(g, (C[i + 1] + C[i + 2]) / 2 / N, 0)[0] - w / 2 - u * .35);
        else if(m < .5 && !(i % 2) && i && fitW([htmT(R.cats[i - 1])], f[i - 1] / N * g.L - u * .4, u * 1.02, "ui", 5) < u * .66) p[0] = Math.max(p[0], stripPt(g, (C[i - 1] + C[i]) / 2 / N, 0)[0] + w / 2 + u * .35);
        /* while a boundary is dragged, a label with no room is left out: the table still has it */
        if(live){
          const push = m > .5 ? u * .75 : 0, x = p[0] + sx + d[0] * push, y = p[1] + m * u * (.35 + .35 * d[1]) + d[1] * push - (1 - m) * u * .15; if(!free(x, y, w) || y < g.B.P.y + u * 2.4 || x - w / 2 < g.B.P.x || x + w / 2 > g.B.P.x + g.B.P.w) continue;
          placed.push([x, y, w]); if(push){ sp.push(txS("nm" + i, x, y, T, { fs, cls:"ui", c:KD[i % 6], pri:6 })); continue; }
        }
        if(m < .02 || bending) sp.push(lnS("ld" + i, stripPt(g, mid, g.T / 2), stripPt(g, mid, g.T / 2 + u * (.35 + up)), KD[i % 6], Object.assign({ sw:1.4, z:1, o:m < .02 ? 1 : 0 }, late)));
        sp.push(txS("nm" + i, p[0] + sx, p[1] + m * u * (.35 + .35 * d[1]) - (1 - m) * u * .15, T, Object.assign({ fs, cls:"ui", c:KD[i % 6], pri:6, alts:m > .9 ? [{ y:p[1] + u * (d[1] < 0 ? 1.3 : -.5) }, { y:p[1] - u * .8 }] : [] }, late)));
      }
    }
    if(isS(k, "len") || (atS(k, "len") && !pie && !live)){ const y = g.y + g.T / 2 + u * 1.5; sp.push({ t:"dim", k:"dm", x1:g.x, y1:y, x2:g.x + g.L, y2:y, nx:0, ny:1, h:`${R.cm} cm`, fs:u * 1.1, c:COL.line, o:1, z:2 }); }
    if(live) for(let i = 1; i < n; i++){ const p = stripPt(g, C[i] / N, m < .5 ? -g.T / 2 : g.T / 2); sp.push(hdlS("h" + i, p, COL.ink)); }
    const P = g.B.P;
    if(finOn(k, "all")){ const t = `Whole ${m < .5 ? "bar" : "circle"}: ${allOf(R)}`; sp.push(txS("wA", P.x + u * .5, P.y + P.h - u * (G.wide ? .5 : 1.6), t, { fs:u * .86, a:"start", cls:"ui", c:COL.line, pri:7 })); }
    words(sp, k, g.B, {});
    return sp;
  }
  function shareVal(k, i, f){
    const R = S.R, m = S.live && S.live.tab === 2 && isS(k, "live") ? S.live.m : 0;
    if(isS(k, "live")) return m > .5 ? HIDE("v:a" + i, Math.round(f[i] * 360 / R.N) + "°") : HIDE("v:f" + i, (R.c.money ? "$" : "") + f[i]);
    if(R.kind === "pie" && atS(k, "ang")) return HIDE("v:a" + i, (R.exact ? "" : "") + Math.round(R.ang[i]) + "°");
    if(R.kind === "bar" && atS(k, "len")) return HIDE("v:l" + i, vs(R.len[i]) + " cm");
    return isS(k, "parts") || isS(k, "pbend") || isS(k, "bend") || isS(k, "one") ? HIDE("v:f" + i, (R.c.money ? "$" : "") + f[i]) : "";
  }

  /* ---------------- tab 3: the raw numbers, in the data zone ---------------- */
  function numGrid(sp, k, v, o){
    const u = G.u, D = o.D, C = cellsIn(D, v.length, u * 2.9, u * 2.1), fs = Math.min(u * 1.2, C.cy * .72), at = i => { const p = C.at(i); return [p.x + C.cx / 2, p.y + C.cy / 2]; };
    if(o.show !== false){ panelS(sp, D, o.t || "The data", C.h); v.forEach((x, i) => { const p = at(i); sp.push(txS("v" + i, p[0], p[1] + fs * .35, String(x), { fs, c:COL.ink, o:o.used ? .24 : 1, halo:false, pri:2, dl:o.dl ? o.dl(i) : null, ds:.2 })); }); }
    return { at, fs };
  }
  /* ---------------- tab 3: a dot plot ---------------- */
  function scDot(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k, { l:1.4, r:1.4, b:4.4 }), D = B.Z.data, live = isS(k, "live");
    if(live && (!S.live || S.live.tab !== 3)) S.live = { tab:3, v:R.v.slice() };
    const v = live ? S.live.v : R.v, lo = R.lo, hi = R.hi, nx = hi - lo + 1, sx = B.w / nx, X = x => B.x + sx * (x - lo + .5), lined = atS(k, "line"), drop = atS(k, "drop"), y0 = B.y + B.h, most = Math.max(5, maxOf(Object.values(tallyN(v)).concat([0])));
    const r = Math.min(sx * .4, u * .92, B.h / most / 2.15), dy = r * 2.12, gr = numGrid(sp, k, R.v, { D, used:drop, show:!live && D && !atS(k, "fin"), dl:isS(k, "drop") ? i => i / R.n * .72 : null, t:"The data, as it was collected" });
    G.lv = { B, X, lo, hi, sx, r, dy, y0, top:B.y };
    if(lined || live){
      sp.push(lnS("gy0", [B.x - u * .3, y0], [B.x + B.w + u * .3, y0], COL.ink, { sw:2.4, z:2 }));
      const fs = Math.min(u * 1.1, sx * .62);
      for(let x = lo; x <= hi; x++){ sp.push(lnS("tk" + x, [X(x), y0], [X(x), y0 + u * .35], COL.ink, { sw:2, z:2 })); sp.push(txS("tl" + x, X(x), y0 + u * 1.45, String(x), { fs, c:isS(k, "line") && R.gaps.includes(x) ? COL.unk : COL.ink, pri:7 })); }
      if(isS(k, "line") || isS(k, "read")) R.gaps.forEach(x => sp.push(rcS("gp" + x, X(x) - sx * .44, isS(k, "read") ? y0 - dy * 2.6 : y0 - u * .5, sx * .88, isS(k, "read") ? dy * 2.6 - 3 : u * 2.35, { rx:8, fill:"rgba(219,39,119,.08)", c:COL.unk, sw:2, z:0 })));
    }
    if(!D && !live) return sp;
    const seen = {};
    v.forEach((x, i) => { const j = seen[x] = (seen[x] || 0) + 1, p = !drop && !live ? gr.at(i) : [X(x), y0 - dy * (j - .5) - 1.5]; sp.push({ t:"dot", k:"d" + i, x:p[0], y:p[1], r:drop || live ? r : u * .3, c:HB, o:drop || live ? 1 : 0, z:3, dl:isS(k, "drop") ? i / R.n * .72 : null, ds:.26 }); });
    words(sp, k, B, { x:R.c.x });
    return sp;
  }
  /* ---------------- tab 3: a stem-and-leaf plot ---------------- */
  function scStem(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k, { l:1.4, r:1.4, b:3.6 }), D = B.Z.data, nr = R.rows.length, turn = isS(k, "turn"), live = isS(k, "live"), most = maxOf(R.rows.map(r => r.i.length));
    const stems = atS(k, "stems"), leaves = atS(k, "leaves"), ord = atS(k, "order"), gr = numGrid(sp, k, R.v, { D, used:leaves, show:!live && !turn && D && !atS(k, "fin"), dl:isS(k, "leaves") ? i => i / R.n * .74 : null });
    const rh = Math.min(B.h / (nr + 1), u * 2.9), lw = Math.min(u * 2, (B.w * .7) / most), bw = u * 3 + most * lw, x0 = B.x + Math.max(u * 1.6, (B.w - bw) / 2 + u * 1.6), y0 = B.y + (B.h - rh * nr) / 2 + rh * .5, fs = Math.min(u * 1.45, rh * .62, lw * 1.05), px = x0 + u * 1.3;
    const sw = Math.min(B.w / nr, u * 5), tx0 = B.x + (B.w - sw * nr) / 2, base = B.y + B.h - u * .9, lh = Math.min((B.h - u) / most, fs * 1.18);
    const stemP = r => turn ? [tx0 + sw * (r + .5), base + fs * 1.05] : [x0, y0 + rh * r], leafP = (r, j) => turn ? [tx0 + sw * (r + .5), base - lh * (j + .55)] : [px + lw * (j + .55), y0 + rh * r];
    if(!stems && atS(k, "split")){
      const c = [B.x + B.w / 2, B.y + B.h * .42], F = u * 4.2, e = isS(k, "split") ? G.e : 1, gap = F * .62 * e, a = String(Math.floor(R.x0 / 10)), b = String(R.x0 % 10);
      sp.push(txS("sa", c[0] - gap * .5 - F * .02, c[1], a, { fs:F, a:"end", c:KD[0], own:true, halo:false })); sp.push(txS("sb", c[0] + gap * .5 + F * .02, c[1], b, { fs:F, a:"start", c:COL.unk, own:true, halo:false }));
      if(e > .2) sp.push(lnS("sl", [c[0], c[1] - F * .85], [c[0], c[1] + F * .2], COL.ink, { sw:3, own:true, o:seg(e, .2, .8) }));
      sp.push(txS("sat", c[0] - F * .52, c[1] + u * 2, "stem", { fs:u * 1.05, cls:"ui", c:KD[0], a:"middle" })); sp.push(txS("sbt", c[0] + F * .58, c[1] + u * 2, "leaf", { fs:u * 1.05, cls:"ui", c:COL.unk, a:"middle" }));
    }
    if(stems){
      sp.push(turn ? lnS("stL", [tx0, base], [tx0 + sw * nr, base], COL.ink, { sw:2.4, z:2 }) : lnS("stL", [px - u * .25, y0 - rh * .6], [px - u * .25, y0 + rh * (nr - .4)], COL.ink, { sw:2.4, z:2 }));
      R.rows.forEach((r, i) => { const p = stemP(i); sp.push(txS("st" + i, p[0], p[1] + (turn ? 0 : fs * .35), String(r.s), { fs, c:KD[0], a:"middle", pri:7 })); });
      if(!turn){ sp.push(txS("hS", x0, y0 - rh * .95 + u * .2, "Stem", { fs:u * .82, cls:"ui", c:COL.muted, pri:5 })); sp.push(txS("hL", px + u * .2, y0 - rh * .95 + u * .2, "Leaf", { fs:u * .82, cls:"ui", c:COL.muted, a:"start", pri:5 })); }
    }
    G.hits = []; if(live && (!S.live || !S.live.stem)) S.live = { tab:3, stem:true, id:null };
    if(atS(k, "split")) R.rows.forEach((r, i) => { const L = ord ? R.sorted[i] : r.i; L.forEach((id, j) => {
      const p = leaves ? leafP(i, j) : (q => [q[0] + gr.fs * .27, q[1]])(gr.at(id)), pick0 = live && S.live && S.live.id === id;
      if(live && pick0) sp.push(rcS("pk", p[0] - lw * .46, p[1] - fs * .62, lw * .92, fs * 1.24, { rx:7, fill:"#fdf2f8", c:COL.unk, sw:2.4, z:1 }));
      sp.push(txS("l" + id, p[0], p[1] + (leaves ? fs : gr.fs) * .35, String(R.v[id] % 10), { fs:leaves ? fs : gr.fs, c:pick0 ? COL.unk : COL.ink, o:leaves ? 1 : 0, halo:false, z:3, pri:6, dl:isS(k, "leaves") ? id / R.n * .74 : null, ds:.24 }));
      if(leaves) G.hits.push({ x:p[0], y:p[1], r:Math.max(lw * .55, 14), id });
    }); });
    if(finOn(k, "key") && !turn){ const a = Math.floor(R.x0 / 10), t = `Key:  ${a} | ${R.x0 % 10}  means  ${R.x0} ${R.c.u || ""}`; sp.push(txS("kt", B.x + B.w / 2, B.y + B.h + u * 1.2, t, { fs:u * 1.05, cls:"ui", pri:7 })); }
    if(turn) sp.push(txS("tn", B.x + B.w / 2, base + fs * 1.05 + u * 1.35, "Stem (tens)", { fs:u * .86, cls:"ui", c:COL.muted }));
    words(sp, k, B, {});
    return sp;
  }

  /* ---------------- tab 4: a frequency histogram and its polygon ---------------- */
  function scHist(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k), D = B.Z.data, each = R.kind === "each", live = isS(k, "live");
    if(live && (!S.live || S.live.tab !== 4)) S.live = { tab:4, w:R.w, show:S.set.poly ? "both" : "hist" };
    const w = live && !each ? S.live.w : R.w, C = w === R.w ? R.C : classesOf(R.v, w), max = maxOf(C.map(x => x.f)), sc = live ? niceScale(max) : R.sc, show = live ? S.live.show : "both";
    /* the scale along the bottom: room for one more class at each end, so the polygon can come down to 0. It keeps to the first classes, whatever the width */
    const x1 = Math.min(R.C[0].a, C[0].a) - Math.max(R.w, live ? w : 0), x2 = Math.max(R.C[R.C.length - 1].b, C[C.length - 1].b) + Math.max(R.w, live ? w : 0), X = v => B.x + (v - x1) / (x2 - x1) * B.w, px = B.w / (x2 - x1), y0 = B.y + B.h, Y = f => y0 - f / sc.top * B.h;
    const classed = each || atS(k, "cls"), gath = atS(k, "gather"), cols = atS(k, "cols"), T = tallyN(R.v);
    if(gath) axisV(sp, B, sc); else sp.push(baseS(B));
    if(cols) sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.2, z:2 }));
    /* ticks: the class boundaries, or the values themselves */
    const lineOn = atS(k, "line"), tv = []; if(each) C.forEach(c => tv.push(c.m)); else if(classed) C.forEach((c, i) => { tv.push(c.a); if(i === C.length - 1) tv.push(c.b); }); else { const st = niceScale(x2 - x1, 9).step; for(let v = Math.ceil(x1 / st) * st; v <= x2; v += st) tv.push(v); }
    const fsT = Math.min(u * .95, fitW([String(Math.round(maxOf(tv)))], (tv.length > 1 ? (tv[1] - tv[0]) * px : B.w) * .86, u * .95, "mt", 7));
    const sk = tv.length > 14 ? Math.ceil(tv.length / 11) : 1;
    if(lineOn) tv.forEach((v, i) => { sp.push(lnS("tk" + v, [X(v), y0], [X(v), y0 + u * .35], COL.ink, { sw:2, z:2 })); if(i % sk === 0) sp.push(txS("tl" + v, X(v), y0 + u * 1.35, vs(v), { fs:sk > 1 ? Math.min(u * .85, fsT * sk) : fsT, pri:7, c:classed && !each && !cols && !isS(k, "gather") ? KD[1] : COL.ink })); });
    /* the scale doesn't start at 0 here: a small zigzag in the axis says so */
    if(lineOn && x1 > 0 && !G.card){ const zx = B.x + u * .25, h = u * .32; sp.push(rawS("zz", `<path d="M${zx.toFixed(1)} ${y0.toFixed(1)}h${(u * 1).toFixed(1)}" stroke="#fff" stroke-width="5"/><path d="M${zx.toFixed(1)} ${y0.toFixed(1)}l${(u * .2).toFixed(1)} ${(-h).toFixed(1)}l${(u * .3).toFixed(1)} ${(2 * h).toFixed(1)}l${(u * .3).toFixed(1)} ${(-2 * h).toFixed(1)}l${(u * .2).toFixed(1)} ${h.toFixed(1)}" fill="none" stroke="${COL.ink}" stroke-width="2.2" stroke-linejoin="round"/>`, 3)); }
    if(classed && !each && !cols) C.forEach((c, i) => { [c.a].concat(i === C.length - 1 ? [c.b] : []).forEach(v => sp.push(lnS("bd" + v, [X(v), y0], [X(v), B.y + B.h * (gath ? 0 : .45)], KC[1], { sw:1.6, dash:"5 5", z:0 }))); });
    if(isS(k, "pedge")) sp.push(lnS("eg", [X(R.edge), y0], [X(R.edge), B.y + B.h * .3], COL.unk, { sw:3, z:2 }));
    const gr = numGrid(sp, k, R.v, { D, used:lineOn, show:!gath && D, dl:isS(k, "line") ? i => i / R.n * .72 : null, t:"The data" });
    /* each value: a dot on the line, then a tile in its class */
    const r = Math.min(u * .42, each ? u * .5 : Math.max(3, px * .48)), seen = {}, ctr = {}, cwP = w * px;
    if(!cols) R.v.forEach((x, i) => {
      const j = seen[x] = (seen[x] || 0) + 1, ci = C.findIndex(c => x >= c.a && x < c.b); let s;
      if(gath){ const h = ctr[ci] = (ctr[ci] || 0) + 1, tw = cwP * .9; s = rcS("d" + i, X(C[ci].m) - tw / 2, Y(h) + 1, tw, Y(0) - Y(1) - 2, { rx:4, fill:"#bfdbfe", c:HB, z:1 }); }
      else if(lineOn) s = rcS("d" + i, X(x) - r, y0 - 2 * r * j - 2, 2 * r, 2 * r, { rx:r, fill:HB, c:"#fff", sw:1, z:1 });
      else { const p = gr.at(i); s = rcS("d" + i, p[0] - r, p[1] - r, 2 * r, 2 * r, { rx:r, fill:HB, c:"#fff", sw:1, z:1, o:0 }); }
      if(isS(k, "line")) Object.assign(s, { dl:i / R.n * .72, ds:.26 }); if(isS(k, "gather")) Object.assign(s, { dl:i / R.n * .45, ds:.45 });
      sp.push(s);
    });
    const poly = show !== "hist" && (live ? true : atS(k, "poly")), bars = show !== "poly", mids = show !== "hist" && (live ? show !== "hist" : atS(k, "mid"));
    if(cols && bars) C.forEach((c, i) => { if(c.f) sp.push(rcS((live && w !== R.w ? "q" + w + "_" : "c") + i, X(c.a), Y(c.f), cwP, Y(0) - Y(c.f), { rx:0, fill:mids ? "#bfdbfe" : "#60a5fa", c:HBD, sw:2, z:1 })); });
    if(cols && mids){
      const P = [[C[0].m - w, 0]].concat(C.map(c => [c.m, c.f]), [[C[C.length - 1].m + w, 0]]).map(p => [X(p[0]), Y(p[1])]), e = isS(k, "poly") ? G.e : 1, own = isS(k, "poly"), pk = live && w !== R.w ? "w" + w + "_" : "";
      P.forEach((p, i) => { const end = i === 0 || i === P.length - 1; if(end && !poly) return; sp.push({ t:"dot", k:"m" + pk + i, x:p[0], y:p[1], r:u * .34, c:COL.p[1], o:end && own ? seg(e, i ? .9 : 0, i ? 1 : .1) : 1, z:3 }); });
      if(isS(k, "mid")) C.forEach((c, i) => { if(c.f) sp.push(lnS("ml" + i, [X(c.m), Y(c.f)], [X(c.m), y0], COL.p[1], { sw:1.6, dash:"4 5", z:2 })); });
      if(poly) for(let i = 0; i < P.length - 1; i++){ const p = clamp(e * (P.length - 1) - i, 0, 1); if(p > 0) sp.push(lnS("pl" + pk + i, P[i], lerp2(P[i], P[i + 1], p), COL.p[1], { sw:3.2, z:3, own })); }
    }
    if(gath && !mids) C.forEach((c, i) => { if(c.f) sp.push(txS("n" + i, X(c.m), Y(c.f) - u * .4, HIDE("v:c" + i, String(c.f)), { fs:Math.min(u * 1.05, cwP * .6), c:HBD, pri:5 })); });
    words(sp, k, B, { x:R.c.x, y:R.c.yn || `Number of ${R.c.who || "values"}` });
    return sp;
  }

  /* ---------------- tab 5: a line graph ---------------- */
  function scLine(k){
    const R = S.R, u = G.u, sp = [], B = plotBox(k, { l:4.6, r:2 }), n = R.n, live = isS(k, "live"), m = R.miss;
    if(live && (!S.live || S.live.tab !== 5)) S.live = { tab:5, v:R.v.slice(), sc:R.sc };
    const v = live ? S.live.v : R.v, sc = live ? S.live.sc : R.sc, X = i => B.x + B.w * (i + .35) / (n - .3), Y = x => B.y + B.h - x / sc.top * B.h, y0 = B.y + B.h, L = R.labs;
    G.lv = { B, X, Y, sc };
    if(atS(k, "scale")) axisV(sp, B, sc); else if(atS(k, "axes") || G.card){ sp.push(baseS(B)); sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.2, z:2 })); } else { sp.push(baseS(B)); sp.push(lnS("ay", [B.x, B.y - u * .2], [B.x, y0], COL.ink, { sw:2.2, z:2 })); }
    if(atS(k, "axes")){
      const fs = fitW(L, (X(1) - X(0)) * .96, u * .92, "ui", 8);
      L.forEach((t, i) => {
        if(i === m && !atS(k, "keep")) return;
        if(i > m && m >= 0 && isS(k, "pgap")) return;
        sp.push(lnS("tk" + i, [X(i), y0], [X(i), y0 + u * .35], COL.ink, { sw:2, z:2 })); sp.push(txS("tl" + i, X(i), y0 + u * 1.35, htmT(t), { fs, cls:"ui", c:i === m && !atS(k, "words") ? COL.unk : COL.ink, pri:7 }));
      });
      if(isS(k, "pgap")) [["A", m], ["B", m + 1]].forEach(([a, i]) => { sp.push(lnS("ab" + a, [X(i), y0], [X(i), y0 - u * 2.2], COL.unk, { sw:2.4, z:2 })); sp.push(badgeS("bb" + a, [X(i), y0 - u * 3], a, COL.unk, { size:.95 })); });
      if(isS(k, "keep")) sp.push(rcS("kp", X(m) - (X(1) - X(0)) * .46, y0 - u * .4, (X(1) - X(0)) * .92, u * 2.1, { rx:8, fill:"rgba(219,39,119,.08)", c:COL.unk, sw:2, z:0 }));
    }
    if(atS(k, "plot")){
      const I = R.idx, N = I.length;
      if(isS(k, "plot")){ const e = G.e, j = clamp(Math.floor(e * N), 0, N - 1), i = I[j], q = clamp((e * N - j) * 1.6, 0, 1); if(e < 1){ sp.push(lnS("gd1", [X(i), y0], [X(i), lerp(y0, Y(v[i]), q)], COL.unk, { sw:2, dash:"5 5", own:true, z:2 })); if(q > .5) sp.push(lnS("gd2", [B.x, Y(v[i])], [X(i), Y(v[i])], COL.unk, { sw:2, dash:"5 5", own:true, z:2 })); } }
      I.forEach((i, j) => sp.push({ t:"dot", k:"d" + i, x:X(i), y:Y(v[i]), r:u * .42, c:HB, o:1, z:3, dl:isS(k, "plot") ? (j + .55) / N * .94 : null, ds:.06 }));
      if(atS(k, "join")){ const own = isS(k, "join"), e = own ? G.e : 1; for(let j = 0; j < N - 1; j++){ const p = clamp(e * (N - 1) - j, 0, 1); if(p <= 0) continue; const a = [X(I[j]), Y(v[I[j]])], b = [X(I[j + 1]), Y(v[I[j + 1]])]; sp.push(lnS("sg" + j, a, lerp2(a, b, p), HB, { sw:3.2, z:2, own })); } }
      if(isS(k, "btw")){ const b = R.btw, p = [X(b.p), Y(b.v)]; sp.push(lnS("bt1", [p[0], y0], p, COL.unk, { sw:2.4, dash:"6 5", z:2 })); sp.push(lnS("bt2", [B.x, p[1]], p, COL.unk, { sw:2.4, dash:"6 5", z:2 })); sp.push({ t:"dot", k:"bt3", x:p[0], y:p[1], r:u * .46, c:COL.unk, o:1, z:3 }); sp.push(txS("bt4", p[0] + u * .7, p[1] + u * (R.v[Math.floor(b.p) + 1] < b.v ? -.7 : 1.5), HIDE("v:btw", `about ${vs(b.v)}`), { fs:u * 1.05, a:"start", c:COL.unk, pri:8 })); }
      if(live){ I.forEach(i => sp.push(hdlS("h" + i, [X(i), Y(v[i])], HB))); if(S.live.sel != null){ const i = S.live.sel; sp.push(txS("lv", X(i), Y(v[i]) - u * 2 < B.y - u * .4 ? Y(v[i]) + u * 2 : Y(v[i]) - u * 1.15, vs(v[i]), { fs:u * 1.1, c:HBD, pri:8 })); } }
    }
    words(sp, k, B, { x:R.c.x, y:R.c.y });
    return sp;
  }

  /* ---------------- tab 6: an infographic: a headline, one big number, a graph and the small print ---------------- */
  const THEME = [{ n:"Blue", a:"#1d4ed8", b:"#eff6ff", t:"#fff" }, { n:"Green", a:"#15803d", b:"#f0fdf4", t:"#fff" }, { n:"Purple", a:"#6d28d9", b:"#f5f3ff", t:"#fff" }, { n:"Sunny", a:"#b45309", b:"#fffbeb", t:"#fff" }];
  function wrapT(s, fs, w, cls){ const out = []; let cur = ""; String(s).split(" ").forEach(x => { const t = cur ? cur + " " + x : x; if(cur && txW(t, fs, cls) > w){ out.push(cur); cur = x; } else cur = t; }); if(cur) out.push(cur); return out; }
  function scStory(k){
    const R = S.R, u = G.u, sp = [], Z = zones(k), P = Z.plot, live = isS(k, "live"), c = R.c;
    if(live && (!S.live || S.live.tab !== 6)) S.live = { tab:6, g:R.best, th:0 };
    const th = THEME[live ? S.live.th : 0], g = live ? S.live.g : R.best, top = live || isS(k, "words") || !G.wide ? u * .6 : u * .6, pg = { x:P.x + u * .8, y:top + (S.set.pred && G.wide ? 0 : 0), w:P.w - u * 1.4, h:P.h - top - u * .6 }, hh = clamp(pg.h * .2, u * 3.2, u * 5.4), hd = atS(k, "head"), nm = atS(k, "num"), gr = atS(k, "graph"), H = R.heads.find(h => h[0] === "ok"), N = R.nums.find(h => h[0] === "ok");
    sp.push(rcS("pg", pg.x, pg.y, pg.w, pg.h, { rx:16, fill:th.b, c:"#cbd5e1", sw:1.6, z:0 }));
    const band = (key, x, y, w, h, t) => { sp.push(rcS(key, x, y, w, h, { rx:12, fill:"#fff", c:COL.soft, sw:1.8, dash:"7 6", z:0 })); sp.push(txS(key + "t", x + w / 2, y + h / 2 + u * .35, t, { fs:u * .95, cls:"ui", c:COL.soft, halo:false })); };
    if(hd){
      let fs = Math.min(u * 1.9, hh * .5), L = wrapT(H[1], fs, pg.w - u * 2, "ui"); while((L.length > 2 || L.some(t => txW(t, fs, "ui") > pg.w - u * 2) || L.length * fs * 1.12 > hh - u * .6) && fs > 11){ fs *= .94; L = wrapT(H[1], fs, pg.w - u * 2, "ui"); }
      sp.push(rcS("hb", pg.x, pg.y, pg.w, hh, { rx:16, fill:th.a, z:1 })); L.forEach((t, i) => sp.push(txS("hl" + i, pg.x + pg.w / 2, pg.y + hh / 2 + fs * (.36 + (i - (L.length - 1) / 2) * 1.12), t, { fs, cls:"ui", c:th.t, halo:false, z:2, pri:9 })));
    } else band("hb0", pg.x + u * .7, pg.y + u * .7, pg.w - u * 1.4, hh - u * .7, "the headline");
    const fh = u * 1.7, by = pg.y + hh + u * .7, bh = pg.h - hh - fh - u * .9, tall = !G.wide, nb = tall ? { x:pg.x + u * .7, y:by, w:pg.w - u * 1.4, h:bh * .26 } : { x:pg.x + u * .7, y:by, w:pg.w * .3, h:bh }, gb = tall ? { x:nb.x, y:by + nb.h + u * .5, w:nb.w, h:bh - nb.h - u * .5 } : { x:nb.x + nb.w + u * .5, y:by, w:pg.w - nb.w - u * 1.9, h:bh };
    if(nm){
      const F = fitW([N[1]], nb.w * (tall ? .42 : .94), Math.min(u * 4.6, nb.h * (tall ? .8 : .4)), "ui", 12), W2 = wrapT(N[2], u * 1.05, nb.w * (tall ? .5 : .92), "ui");
      if(tall){ sp.push(txS("nb", nb.x + nb.w * .24, nb.y + nb.h / 2 + F * .35, N[1], { fs:F, cls:"ui", c:th.a, pri:9, halo:false })); W2.forEach((t, i) => sp.push(txS("nt" + i, nb.x + nb.w * .5, nb.y + nb.h / 2 + u * (.36 + (i - (W2.length - 1) / 2) * 1.25), t, { fs:u * 1.05, cls:"ui", a:"start", c:COL.ink, pri:8, halo:false }))); }
      else { const y = nb.y + nb.h * .44; sp.push(txS("nb", nb.x + nb.w / 2, y, N[1], { fs:F, cls:"ui", c:th.a, pri:9, halo:false })); W2.forEach((t, i) => sp.push(txS("nt" + i, nb.x + nb.w / 2, y + u * (1.7 + i * 1.3), t, { fs:u * 1.05, cls:"ui", c:COL.ink, pri:8, halo:false }))); }
    } else band("nb0", nb.x, nb.y, nb.w, nb.h, "one big number");
    if(gr){ sp.push(rcS("gbx", gb.x, gb.y, gb.w, gb.h, { rx:12, fill:"#fff", c:"#e2e8f0", sw:1.4, z:0 })); miniGraph(sp, "G" + g + "_", { x:gb.x + u * .7, y:gb.y + u * .7, w:gb.w - u * 1.4, h:gb.h - u * 1.4 }, R, R.graphs[g][0]); }
    else band("gb0", gb.x, gb.y, gb.w, gb.h, "the graph");
    if(atS(k, "words")) sp.push(txS("wS", pg.x + pg.w / 2, pg.y + pg.h - u * .55, `Source: ${c.src} (made-up data)`, { fs:fitW([`Source: ${c.src} (made-up data)`], pg.w - u, u * .8, "ui", 9), cls:"ui", c:COL.muted, pri:7, halo:false }));
    return sp;
  }
  /* a finished graph in a small box: the infographic's, and later the other data tools' */
  function miniGraph(sp, K, b, R, kind){
    const u = G.u, n = R.cats.length, f = R.f, sc = R.sc, c = R.c;
    if(kind === "pie"){
      const N = sum(f), C = cum(f), r = Math.min(b.h / 2, b.w * .3), cx = b.x + b.w * (b.w > r * 3.6 ? .36 : .5), cy = b.y + b.h / 2, side = b.w > r * 3.6;
      f.forEach((v, i) => { if(v) sp.push({ t:"bp", k:K + "p" + i, x:cx, y:cy - r / 2, L:Math.PI * r, T:r, th:2 * Math.PI, a:C[i] / N, b:C[i + 1] / N, fill:KC8[i % 8], c:"#fff", sw:2, o:1, z:1 }); });
      f.forEach((v, i) => { const mid = Math.PI * (C[i] + C[i + 1]) / N, sh = v / N, nm = (c.pre || "") + R.cats[i]; if(!v) return; if(sh >= .1) sp.push(txS(K + "v" + i, cx + Math.sin(mid) * r * .64, cy - Math.cos(mid) * r * .64 + u * .35, String(v), { fs:u * 1, c:"#fff", halo:false, pri:5 }));
        if(side){ const y = cy + (i - (n - 1) / 2) * Math.min(u * 1.7, b.h / n); sp.push(rcS(K + "k" + i, cx + r + u * 1.1, y - u * .45, u * .9, u * .9, { rx:3, fill:KC8[i % 8] })); sp.push(txS(K + "n" + i, cx + r + u * 2.3, y + u * .35, nm, { fs:Math.min(u * .92, b.h / n * .6), a:"start", cls:"ui", c:KD[i % 6], pri:6, halo:false })); } });
      return;
    }
    if(kind === "pict"){
      const rh = b.h / (n + .9), nw = txWmax(R.cats, u * .95) + u * .8, most = Math.ceil(maxOf(f) / c.K), s = Math.min(rh * .8, (b.w - nw - u) / most * .95);
      f.forEach((v, i) => { const y = b.y + rh * (i + .5); sp.push(txS(K + "n" + i, b.x + nw - u * .5, y + u * .34, R.cats[i], { fs:u * .95, a:"end", cls:"ui", c:COL.ink, pri:6, halo:false })); for(let j = 0; j < Math.ceil(v / c.K); j++) sp.push(syS(K + "s" + i + "_" + j, b.x + nw + j * s * 1.08, y - s / 2, s, s, c.sy, SYC[c.sy], Math.min(1, v / c.K - j))); });
      const t = `= ${c.K} ${c.of}`, sk = Math.min(rh * .6, u * 1.4), w = sk + u * .4 + txW(t, u * .9, "ui"), y = b.y + rh * (n + .45); sp.push(syS(K + "ks", b.x + (b.w - w) / 2, y - sk / 2, sk, sk, c.sy, SYC[c.sy])); sp.push(txS(K + "kt", b.x + (b.w - w) / 2 + sk + u * .4, y + u * .32, t, { fs:u * .9, a:"start", cls:"ui", pri:6, halo:false }));
      return;
    }
    const B = { x:b.x + u * 3.2, y:b.y + u * .5, w:b.w - u * 3.4, h:b.h - u * 3.6 }, y0 = B.y + B.h, slot = B.w / n, X = i => B.x + slot * (i + .5), Y = v => y0 - v / sc.top * B.h;
    const fs = fitW(R.cats, slot * .95, u * .9, "ui", 7);
    if(kind === "dot"){ B.x = b.x + u * .5; B.w = b.w - u; }
    const XX = i => B.x + B.w / n * (i + .5);
    if(kind !== "dot"){ ticks(sc).forEach(v => { sp.push(lnS(K + "g" + v, [B.x, Y(v)], [B.x + B.w, Y(v)], v ? COL.grid2 : COL.ink, { sw:v ? 1 : 2, z:v ? 0 : 2 })); sp.push(txS(K + "t" + v, B.x - u * .4, Y(v) + u * .28, vs(v), { fs:u * .8, a:"end", c:COL.line, pri:5, halo:false })); }); const yx = b.x + u * .75, yy = B.y + B.h / 2; sp.push(txS(K + "y", yx, yy, c.y, { fs:fitW([c.y], B.h + u * 2, u * .78, "ui", 8), cls:"ui", c:COL.line, rot:-90, rx:yx, ry:yy, pri:5, halo:false })); }
    else sp.push(lnS(K + "g0", [B.x, y0], [B.x + B.w, y0], COL.ink, { sw:2, z:2 }));
    R.cats.forEach((t, i) => sp.push(txS(K + "n" + i, XX(i), y0 + u * 1.15, t, { fs:c.num ? Math.min(u, B.w / n * .6) : fs, cls:c.num ? "mt" : "ui", c:c.num ? COL.ink : KD[i % 6], pri:6, halo:false })));
    sp.push(txS(K + "x", B.x + B.w / 2, y0 + u * 2.45, c.x, { fs:u * .78, cls:"ui", c:COL.line, pri:5, halo:false }));
    if(kind === "col"){ const cw = Math.min(slot * .64, u * 4.4); f.forEach((v, i) => { if(!v) return; sp.push(rcS(K + "c" + i, X(i) - cw / 2, Y(v), cw, y0 - Y(v), { rx:2, fill:KC[(c.num ? 0 : i) % 6] })); sp.push(txS(K + "v" + i, X(i), Y(v) - u * .3, vs(v), { fs:u * .9, c:KD[(c.num ? 0 : i) % 6], pri:4, halo:false })); }); }
    if(kind === "line"){ const P = f.map((v, i) => [X(i), Y(v)]); for(let i = 0; i < n - 1; i++) sp.push(lnS(K + "l" + i, P[i], P[i + 1], HB, { sw:3, z:2 })); P.forEach((p, i) => { sp.push({ t:"dot", k:K + "d" + i, x:p[0], y:p[1], r:u * .36, c:HB, o:1, z:3 }); }); }
    if(kind === "dot"){ const s = B.w / n, r = Math.min(s * .36, u * .62, B.h / maxOf(f) / 2.2); f.forEach((v, i) => { for(let j = 0; j < v; j++) sp.push({ t:"dot", k:K + "d" + i + "_" + j, x:XX(i), y:y0 - r * 2.12 * (j + .5) - 1, r, c:HB, o:1, z:3 }); }); }
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.hits = null;
    const f = { col:scCol, pict:scPict, pie:scShare, bar:scShare, dot:scDot, stem:scStem, cls:scHist, each:scHist, even:scLine, gap:scLine, story:scStory }[q.kind];
    return declutter(HOOK.scene(f(k), k));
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
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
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
    const L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }


  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${Math.max(13.5, G.u * (fz || .86)).toFixed(1)}px">${inner}</div>`;
  /* a small data table; rows: [cells], cls for a row */
  function dTab(head, rows, foot, on){
    return `<table class="dt"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr${on === i ? ' class="on"' : ""}>${r.map((c, j) => j ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr>`).join("")}</tbody>${foot ? `<tfoot><tr>${foot.map((c, j) => j ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr></tfoot>` : ""}</table>`;
  }
  const money = (R, v) => R.c.money ? "$" + v : String(v);
  /* a share to one decimal place when it needs one, so the column adds to 100%, or very nearly */
  const pct1 = (a, b) => { const p = Math.round(a / b * 1000) / 10; return (isInt(p) ? String(Math.round(p)) : p.toFixed(1)) + "%"; };
  function sideTable(k){
    const q = S.q, R = S.R, live = isS(k, "live") ? S.live : null, w = G.wide;
    if(q.kind === "col"){ const f = live && live.f ? live.f : R.f; return dTab([htm(R.c.x), "Frequency"], f.map((v, i) => [CATH(i, R.cats[i]), HIDE("v:f" + i, v)]), ["Total", sum(f)]); }
    if(q.kind === "pict") return dTab([htm(R.c.x), htm(yOf(R.c))], R.f.map((v, i) => [htm(R.cats[i]), v]), null, isS(k, "half") ? R.half : -1);
    if(q.tab === 2){
      const f = live && live.f ? live.f : R.f, pie = live ? live.m > .5 : R.kind === "pie", N = R.N, head = [htm(R.c.x), R.c.money ? "Cost" : R.c.of === "hours" ? "Hours" : R.c.un ? "Area" : "Frequency"], cell = f.map((v, i) => [CATH(i, R.cats[i]), money(R, v) + (R.c.un || "")]), foot = ["Whole", money(R, N) + (R.c.un || "")];
      if(live){ head.push("Share"); cell.forEach((c, i) => c.push(pct1(f[i], N))); foot.push("100%"); }
      else if(atS(k, "parts") && !(atS(k, "ang") || atS(k, "len"))){ head.push("Share"); cell.forEach((c, i) => c.push(FR(f[i], N))); foot.push(FR(N, N)); }
      if(!live && atS(k, "len")){ head.push("Length"); cell.forEach((c, i) => c.push(HIDE("v:l" + i, vs(R.len[i]) + " cm"))); foot.push(vs(R.cm) + " cm"); }
      if((live && pie) || atS(k, "ang")){ head.push("Angle"); const A = f.map(v => Math.round(v * 360 / N)); cell.forEach((c, i) => c.push(HIDE("v:a" + i, A[i] + "°"))); foot.push(sum(A) === 360 ? "360°" : `${sum(A)}°*`); }
      return dTab(head, cell, foot, isS(k, "one") ? -1 : !live && isS(k, "parts") ? -1 : -1) + (foot[foot.length - 1].endsWith("*") ? `<div class="ovNote">* rounded to the nearest degree</div>` : "");
    }
    if(q.tab === 4){ if(R.C.length > 10) return ""; return dTab([R.kind === "each" ? htm(R.c.x) : "Class" + (R.c.u ? ` (${htm(R.c.u)})` : ""), "Frequency"], R.C.map((x, i) => [htm(clsT(x, R.kind === "each")), HIDE("v:c" + i, x.f)]), ["Total", R.n], isS(k, "gather") && R.ei > 0 ? R.ei : -1); }
    if(q.tab === 5){ const v = live ? live.v : R.v; return dTab([htm(R.c.th || R.c.x), htm(R.c.v) + (R.c.u ? ` (${htm(R.c.u.trim())})` : "")], R.labs.map((t, i) => [htm(t), i === R.miss ? "–" : vs(v[i])]), null, isS(k, "axes") ? -1 : isS(k, "keep") || isS(k, "pgap") ? R.miss : -1); }
    if(q.tab === 6){ if(R.c.num) return dTab([htm(R.c.x), "Players"], R.cats.map((t, i) => [t, R.f[i]])); return dTab([htm(R.c.x), htm(R.c.of === "kL" ? "Water (kL)" : R.c.y)], R.cats.map((t, i) => [CATH(i, (R.c.pre || "") + t), R.f[i]])); }
    return "";
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [], V = S.votes;
    if(!q || !id || G.card) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const vs2 = (key, ok, v) => v == null ? "" : String(key) === String(v) ? (String(key) === String(ok) ? " ok" : " no") : String(key) === String(ok) ? " ok" : "";
    const row = (ask, chips) => `<div class="ovRow askRow" style="font-size:${Math.max(15.2, G.u * .84).toFixed(1)}px"><span class="ovAsk">${ask}</span>${chips}</div>`;
    const btns = (...a) => `<div class="ovBtns">${a.join("")}</div>`;
    const again = chip("reset", "", "Start again");
    const ask = (key, ask, L, ok) => top("ask", row(ask, L.map(([v, t]) => chip("vote", v, t, vs2(v, ok, V[key]), ` data-key="${key}"`)).join("")));
    const fin = () => `<div class="finBox"><div class="ovNote">It still needs</div>${btns(...FIN[q.kind].map(x => chip("fin", x, (S.fin && S.fin[x] ? "✓ " : "+ ") + FINT[x], S.fin && S.fin[x] ? " ok" : "")))}</div>`;
    /* the data table stays beside the graph; on a phone the last questions take its place */
    const tb = () => sideTable(k), put = extra => side("tab", cardWrap((G.wide || !extra ? tb() : q.tab === 6 ? storyTab() : "") + (extra || "")));

    if(q.kind === "col"){
      if(id === "pred") ask("pred", "The tallest column will be", R.cats.map((c, i) => [i, htm(c)]), R.ties && R.f[+V.pred] === R.max ? V.pred : R.top);
      if(id === "psc") ask("psc", "Up the side", shuf3(R.so).map(o => [o.k, NUM(o.a.map(vs).join(", "))]), "ok");
      if(atS(k, "count")) put(id === "fin" ? fin() : id === "live" ? btns(R.c.ord ? "" : chip("order", "", S.live && S.live.ord ? "First order" : "Largest first"), chip("other", "pict", "As a pictogram"), again) : "");
    }
    if(q.kind === "pict"){
      if(id === "pkey") ask("pkey", "One symbol stands for", R.keys.map(v => [v, `${v} ${htm(v === 1 ? R.c.one || "answer" : R.c.of || "answers")}`]), V.pkey != null && keyWorks(R.f, +V.pkey) ? V.pkey : R.K);
      let ex = "";
      if(id === "fin") ex = fin();
      if(id === "live"){
        const K = S.live && S.live.K || R.K, L = R.max / K, ok = keyWorks(R.f, K), ks = KEYS_P.filter(v => R.max / v <= 50 && R.max / v >= 1);
        ex = `<div class="ovNote">One symbol stands for</div>${btns(...ks.map(v => chip("key", v, v, v === K ? " on" : "")))}<div class="verdict ${ok ? "eq" : "ne"}">${ok ? `Easy to read: ${halfT(L)} symbols in the longest row` : L > 8 ? `${halfT(L)} symbols in the longest row: slow to draw and count` : R.f.every(v => isInt(v / K * 2)) ? "So few symbols that the rows are hard to compare" : "Some rows need awkward bits of a symbol"}</div>`;
      }
      put(ex);
    }
    if(q.tab === 2){
      const nm = CATH(R.i0, R.cats[R.i0]);
      if(id === "pfr") ask("pfr", `${nm} gets`, order3(R).map(j => [j, FR(R.fr[j][0], R.fr[j][1])]), "0");
      if(id === "pbend") ask("pbend", "The whole circle is", [["100", "100°"], ["180", "180°"], ["360", "360°"]], "360");
      put(id === "fin" ? fin() : id === "live" ? btns(chip("bend", S.live && S.live.m > .5 ? "0" : "1", S.live && S.live.m > .5 ? "As a divided bar" : "As a sector graph"), again) : "");
    }
    if(q.kind === "dot"){
      if(id === "pgap") ask("pgap", `Does ${R.gap} need a place?`, [["yes", "Yes"], ["no", "No"]], "yes");
      if(id === "fin") side("fin", cardWrap(fin()));
      if(id === "live"){ const n = S.live ? S.live.v.length : R.n; side("fin", cardWrap(`<div class="liveBig">${n} value${n === 1 ? "" : "s"}, ${n} dot${n === 1 ? "" : "s"}</div>${btns(again)}`)); }
    }
    if(q.kind === "stem"){
      const x = R.x0, a = Math.floor(x / 10), b = x % 10;
      if(id === "pleaf") ask("pleaf", `In ${x} the leaf is`, uniq([a, b, x]).map(v => [v, NUM(v)]), b);
      if(id === "fin") side("fin", cardWrap(fin()));
      if(id === "live"){ const i = S.live && S.live.id, y = i != null ? R.v[i] : null; side("fin", cardWrap(y == null ? `<div class="ovNote">Tap a leaf to read the whole value.</div>` : `<div class="liveBig">${Math.floor(y / 10)} | ${y % 10} &rarr; <b>${y}</b> ${htm(R.c.u || "")}</div>`)); }
    }
    if(q.tab === 4){
      if(id === "pedge"){ const e = R.edge, w = R.w; ask("pedge", `${vs(e)} goes in`, [["down", `${vs(e - w)} to ${vs(e)}`], ["up", `${vs(e)} to ${vs(e + w)}`], ["both", "both classes"]], "up"); }
      if(id === "live"){
        const L = S.live && S.live.tab === 4 ? S.live : { w:R.w, show:S.set.poly ? "both" : "hist" }, ws = R.c.ws || [R.w], wi = Math.max(0, ws.indexOf(L.w)), C = L.w === R.w ? R.C : classesOf(R.v, L.w);
        const kinds = btns(...[["hist", "Histogram"], ["poly", "Polygon"], ["both", "Both"]].map(([v, t]) => chip("show", v, t, L.show === v ? " on" : "")));
        side("tab", cardWrap(R.kind === "each" ? `<div class="ovNote">Show</div>${kinds}` : `<div class="ovNote">Class width: <b data-dyn>${vs(L.w)}${R.c.u ? " " + htm(R.c.u) : ""}</b></div><input class="ovRange" id="wRange" type="range" min="0" max="${ws.length - 1}" step="1" value="${wi}" aria-label="Class width"><div class="ovLabs">${ws.map(v => `<span>${vs(v)}</span>`).join("")}</div><div class="liveBig" data-dyn>${C.length} classes</div><div class="ovNote" data-dyn>${C.length > 12 ? "So many classes that the shape is lost in the ups and downs." : C.length < 4 ? "So few classes that the shape has gone." : "Enough classes to see the shape."}</div>${kinds}`));
      } else if(atS(k, "gather")){ const t = sideTable(k); if(t || id === "fin") put(id === "fin" ? fin() : ""); }
    }
    if(q.tab === 5){
      if(id === "pax") ask("pax", "Along the bottom", [["t", htm(R.c.th || R.c.x)], ["v", htm(R.c.v)]], "t");
      if(id === "pgap") ask("pgap", `${htm(cap1(sayT(R, R.miss + 1)))} goes at`, [["A", "A"], ["B", "B"]], "B");
      put(id === "fin" ? fin() : id === "live" ? btns(again) : "");
    }
    if(q.tab === 6){
      const stack = (key, L, f) => `<div class="stackPick">${shuf3(L.map((o, i) => [o, i]), key).map(([o, i]) => chip("vote", i, f(o), V[key] == null ? "" : String(i) === String(V[key]) ? (o[0] === "ok" || o[1] === "best" ? " ok" : " no") : o[0] === "ok" || o[1] === "best" ? " ok" : "", ` data-key="${key}"`)).join("")}</div>`;
      const brief = `<div class="brief">${htm(R.c.brief)}</div>`;
      if(id === "phead") put(`<div class="ovNote">Which headline do the data support?</div>` + stack("phead", R.heads, o => htm(o[1])));
      else if(id === "pnum") put(`<div class="ovNote">Which number helps ${htm(R.c.who)} most?</div>` + stack("pnum", R.nums, o => `<b>${htm(o[1])}</b> ${htm(o[2])}`));
      else if(id === "pgr") put(`<div class="ovNote">Which graph shows the message best?</div>` + stack("pgr", R.graphs, o => htm(o[2])));
      else if(id === "live"){ const g = S.live && S.live.tab === 6 ? S.live.g : R.best, th = S.live && S.live.tab === 6 ? S.live.th : 0, o = R.graphs[g];
        side("tab", cardWrap(`<div class="ovNote">The graph</div>${btns(...R.graphs.map((x, i) => chip("graph", i, htm(x[2]), i === g ? " on" : "")))}<div class="verdict ${o[1] === "best" ? "eq" : o[1] === "ok" ? "mid" : "ne"}">${o[1] === "best" ? "Best choice. " : o[1] === "ok" ? "It works, but… " : "Not this one. "}${htm(o[3])}</div><div class="ovNote" style="margin-top:.6em">The colours</div>${btns(...THEME.map((x, i) => chip("theme", i, `<span class="sw0" style="background:${x.a}"></span>${x.n}`, i === th ? " on" : "")))}`)); }
      else side("tab", cardWrap(brief + (G.wide ? sideTable(k) : "")));
    }
    return out;
  }
  /* the choices in an order that doesn't give the answer away, the same every time this question is drawn */
  const seedOf = () => qSig(S.q).split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  function shuf3(L, key){ const s = seedOf() + (key ? key.length * 7 + key.charCodeAt(1) : 0), P = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [1, 2, 0]][s % 4]; return P.map(i => L[i]).filter(Boolean); }
  const order3 = () => [[0, 1, 2], [1, 0, 2], [2, 1, 0]][seedOf() % 3];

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
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
      /* a card taller than its room is drawn a little smaller */
      if(o.place === KIND_SIDE && el.firstElementChild){ const c = el.firstElementChild, mx = G.wide ? G.H - u * .9 : G.H * .5 - u * .5, key = o.html.length + "@" + G.H + "x" + G.W + (c.style.zoom ? 1 : 0); if(el.dataset.fit !== key){ c.style.zoom = ""; const h = el.offsetHeight, z = Math.min(1, mx / h, c.clientWidth / Math.max(1, c.scrollWidth)); if(z < .995) c.style.zoom = (z * .99).toFixed(3); el.dataset.fit = o.html.length + "@" + G.H + "x" + G.W + (c.style.zoom ? 1 : 0); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = null; },
      get $(){ return $; },
      get ANSL(){ return ANSL; },
      get BARCM(){ return BARCM; },
      get CAT(){ return CAT; },
      get CATH(){ return CATH; },
      get CATI(){ return CATI; },
      get CC(){ return CC; },
      get CLS(){ return CLS; },
      get CLSI(){ return CLSI; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DGR(){ return DGR; },
      get DOT(){ return DOT; },
      get DOTI(){ return DOTI; },
      get FIN(){ return FIN; },
      get FINT(){ return FINT; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HB(){ return HB; },
      get HBD(){ return HBD; },
      get HBF(){ return HBF; },
      get HIDE(){ return HIDE; },
      get HRS(){ return HRS; },
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KC8(){ return KC8; },
      get KD(){ return KD; },
      get KEYS_P(){ return KEYS_P; },
      get KF(){ return KF; },
      get KINDS(){ return KINDS; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LONG(){ return LONG; },
      get MAKERS(){ return MAKERS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PIC(){ return PIC; },
      get PICI(){ return PICI; },
      get PRESS(){ return PRESS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get STEM(){ return STEM; },
      get STEMI(){ return STEMI; },
      get STORY(){ return STORY; },
      get STORYI(){ return STORYI; },
      get SYC(){ return SYC; },
      get SYM(){ return SYM; },
      get TABS(){ return TABS; },
      get THEME(){ return THEME; },
      get TIM(){ return TIM; },
      get TIMI(){ return TIMI; },
      get TW(){ return TW; },
      get WHI(){ return WHI; },
      get WHOLE(){ return WHOLE; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get allOf(){ return allOf; },
      get andJ(){ return andJ; },
      get atS(){ return atS; },
      get axisV(){ return axisV; },
      get badgeS(){ return badgeS; },
      get barCm(){ return barCm; },
      get baseS(){ return baseS; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get btwOf(){ return btwOf; },
      get buildSteps(){ return buildSteps; },
      get byId(){ return byId; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardWrap(){ return cardWrap; },
      get cellsIn(){ return cellsIn; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get classesOf(){ return classesOf; },
      get clsT(){ return clsT; },
      get cosD(){ return cosD; },
      get countsOf(){ return countsOf; },
      get cross2(){ return cross2; },
      get ctxOf(){ return ctxOf; },
      get cum(){ return cum; },
      get dTab(){ return dTab; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get eachOf(){ return eachOf; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get evenSteps(){ return evenSteps; },
      get f1(){ return f1; },
      get finOn(){ return finOn; },
      get finSteps(){ return finSteps; },
      get fitTo(){ return fitTo; },
      get fitW(){ return fitW; },
      get frame(){ return frame; },
      get gcd(){ return gcd; },
      get halfT(){ return halfT; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get htm(){ return htm; },
      get htmT(){ return htmT; },
      get humps(){ return humps; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyWorks(){ return keyWorks; },
      get keysOf(){ return keysOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lc1(){ return lc1; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lnS(){ return lnS; },
      get makeCls(){ return makeCls; },
      get makeCol(){ return makeCol; },
      get makeCounts(){ return makeCounts; },
      get makeDot(){ return makeDot; },
      get makeEach(){ return makeEach; },
      get makePict(){ return makePict; },
      get makeQ(){ return makeQ; },
      get makeShare(){ return makeShare; },
      get makeStem(){ return makeStem; },
      get makeTime(){ return makeTime; },
      get manyOf(){ return manyOf; },
      get maxOf(){ return maxOf; },
      get mid(){ return mid; },
      get minOf(){ return minOf; },
      get miniGraph(){ return miniGraph; },
      get money(){ return money; },
      get mul2(){ return mul2; },
      get niceScale(){ return niceScale; },
      get norm(){ return norm; },
      get numGrid(){ return numGrid; },
      get okQ(){ return okQ; },
      get oneOf(){ return oneOf; },
      get oneText(){ return oneText; },
      get order3(){ return order3; },
      get ovFor(){ return ovFor; },
      get panelS(){ return panelS; },
      get pct1(){ return pct1; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pictKeys(){ return pictKeys; },
      get plain(){ return plain; },
      get plotBox(){ return plotBox; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r10(){ return r10; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rawOf(){ return rawOf; },
      get rawS(){ return rawS; },
      get rcS(){ return rcS; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get save(){ return save; },
      get sayT(){ return sayT; },
      get scCol(){ return scCol; },
      get scDot(){ return scDot; },
      get scHist(){ return scHist; },
      get scLine(){ return scLine; },
      get scPict(){ return scPict; },
      get scShare(){ return scShare; },
      get scStem(){ return scStem; },
      get scStory(){ return scStory; },
      get scaleOpts(){ return scaleOpts; },
      get sceneAt(){ return sceneAt; },
      get seedOf(){ return seedOf; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shareGeo(){ return shareGeo; },
      get shareVal(){ return shareVal; },
      get shuf3(){ return shuf3; },
      get shuffle(){ return shuffle; },
      get sideTable(){ return sideTable; },
      get sinD(){ return sinD; },
      get sortN(){ return sortN; },
      get srcT(){ return srcT; },
      get stepsCol(){ return stepsCol; },
      get stepsDot(){ return stepsDot; },
      get stepsHist(){ return stepsHist; },
      get stepsLine(){ return stepsLine; },
      get stepsPict(){ return stepsPict; },
      get stepsShare(){ return stepsShare; },
      get stepsStem(){ return stepsStem; },
      get stepsStory(){ return stepsStory; },
      get stripPt(){ return stripPt; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get syS(){ return syS; },
      get symSVG(){ return symSVG; },
      get tallyN(){ return tallyN; },
      get ticks(){ return ticks; },
      get tipOf(){ return tipOf; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get txWmax(){ return txWmax; },
      get uniq(){ return uniq; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get words(){ return words; },
      get wrapT(){ return wrapT; },
      get yOf(){ return yOf; },
      get zones(){ return zones; }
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
   WHAT KIND OF DATA?   the tool: ENG.kd
   The model before checking is the path (would an average mean something?
   then: a value in between, or an order?). After checking the tool walks
   this very card along it.
   ===================================================================== */
const KN = { nom:"Nominal", ord:"Ordinal", dis:"Discrete", con:"Continuous" }, KNL = { nom:"nominal", ord:"ordinal", dis:"discrete", con:"continuous" };
const KSAY = { nom:"names with no order", ord:"names with an order", dis:"numbers we count", con:"numbers we measure" };
const kdPath = id => model("kd", { tab:1, kind:"sort", ids:[id] }, [], { fig:"path", view:"The path", tip:"Would an average of the answers mean something? Then ask the next question on the path." });
const kdWalk = ids => model("kd", { tab:1, kind:"sort", ids:[].concat(ids) }, ["var", "k1", "k2"], { view:"The path" });
const kdNum = c => c.k === "dis" || c.k === "con";
/* cards already used on this paper aren't used again while there are others */
let kdUsed = new Set();
function kdCard(k, tr, no){ const C = ENG.kd.CARDS.filter(c => (!k || [].concat(k).includes(c.k)) && (tr == null || !!c.tr === tr) && !(no || []).includes(c.id)), F = C.filter(c => !kdUsed.has(c.id)), c = pick(F.length ? F : C); if(c) kdUsed.add(c.id); return c; }
const kdAns = c => c.a.map(v => ENG.kd.valT(c, v) + (typeof v === "number" && c.u ? c.u : "")).join(", ");
const cardH = c => `<div class="kCard"><b>${c.q}</b><span>${kdAns(c)}</span></div>`;
const kdWhy = c => `${kdNum(c) ? "" : c.r1 ? c.r1 + " " : ""}${c.r2} So “${c.v}” is <b>${KNL[c.k]}</b>${c.k === "nom" || c.k === "ord" ? " (categorical)" : " (numerical)"}.`;

/* the path alone */
const kdBare = () => model("kd", { tab:1, kind:"sort", ids:["pets"] }, [], { fig:"path", view:"The path", tip:"Would an average of the answers mean something? Then ask the next question on the path.", scn:{ skip:["a*", "s0*"] } });
/* two kinds and the two reasons (Sweet), then four and four */
const REAS = { nom:"The answers are names or labels, and none comes before another", ord:"The answers are names, and they have an order", dis:"The answers are counted, with nothing in between", con:"The answers are measured: there is always a value in between" };
function kKind(lv, wide){
  const n = lvN(lv);
  if(n === 0 && !wide){
    /* numerical or categorical */
    const num = Math.random() < .5, c = kdCard(num ? ["dis", "con"] : ["nom", "ord"], false), A = [["Numerical", num], ["Categorical", !num]].map(([h, ok]) => opt(h, ok));
    const R = shuffle([opt("The answers are amounts, so an average would mean something", num), opt("The answers are names, so an average would mean nothing", !num)]);
    return item("kd-kind", `Here are five answers to a question. What kind of data are they? Then choose the reason.${cardH(c)}`, twoS(A, () => ({ ask:"Why?", opts:R }), () => `${kdNum(c) ? "The answers are amounts, so an average makes sense." : "The answers are names, so there is nothing to average."} “${c.v}” is <b>${num ? "numerical" : "categorical"}</b>.`, { row:true }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kk" + c.id });
  }
  const c = n >= 3 ? kdCard(null, Math.random() < .8 ? true : null) : n === 2 ? kdCard(null, Math.random() < .35 ? true : null) : kdCard(null, false);
  const pair = kdNum(c) ? ["dis", "con"] : ["nom", "ord"], K = n <= 1 ? pair : ["nom", "ord", "dis", "con"], L = K.map(k => opt(KN[k], k === c.k));
  const extra = c.tr && !kdNum(c) ? opt("The answers are numbers, so they are counted", false, "") : null;
  const R = shuffle(K.map(k => opt(REAS[k], k === c.k)));
  if(extra && R.length < 5) R.splice(rnd(0, R.length), 0, extra);
  return item("kd-kind", `Here are five answers to a question. What kind of data are they? Then choose the reason.${cardH(c)}`, twoS(L, () => ({ ask:"Why?", opts:R }), () => kdWhy(c), { row:K.length === 2, grid:K.length === 4 }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kk" + c.id, wide:K.length === 4 });
}
/* cards to sort */
function kSort(lv){
  const n = lvN(lv), typ = n === 0 ? "nc" : n === 1 ? pick(["dc", "no"]) : "all", ks = typ === "dc" ? ["dis", "con"] : typ === "no" ? ["nom", "ord"] : ["dis", "con", "ord", "nom"];
  let L = typ === "all" ? shuffle(ks) : shuffle([ks[0], ks[1], ks[2] || ks[0], ks[3] || ks[1]]); if(n === 3) L = L.concat(pick(ks));
  const used = [], C = L.map((k, i) => { const c = kdCard(k, n === 0 || n === 1 ? false : n === 2 ? (i === 0 ? true : false) : (i < 3 ? true : null), used) || kdCard(k, null, used); used.push(c.id); return c; });
  const labs = typ === "nc" ? [["n", "Numerical"], ["c", "Categorical"]] : ks.map(k => [k, KN[k]]), rows = shuffle(C).map(c => ({ h:c.v, a:typ === "nc" ? (kdNum(c) ? "n" : "c") : c.k, c }));
  return item("kd-sort", typ === "nc" ? "Sort these variables: numerical or categorical?" : typ === "dc" ? "These variables are all numerical. Which are discrete, and which are continuous?" : typ === "no" ? "These variables are all categorical. Which are nominal, and which are ordinal?" : "Sort these variables into the four kinds.",
    cfS(rows, labs, () => rows.map(r => `<span class="sL"><b>${r.c.v}</b>: ${typ === "nc" ? (kdNum(r.c) ? "numerical" : "categorical") : KNL[r.c.k]}. ${typ === "nc" ? (kdNum(r.c) ? "The answers are amounts." : "The answers are names.") : r.c.r2}</span>`).join(""), { nudge:typ === "nc" ? "Would an average of the answers mean something?" : typ === "dc" ? "Is it counted, or measured?" : typ === "no" ? "Do the answers have an order of their own?" : "Follow the path for each one." }), { m0:kdBare(), m1:kdWalk(rows.map(r => r.c.id)), key:"ks" + typ, wide:typ === "all" });
}
/* what is the variable? */
function kVar(lv){
  const c = kdCard(null, lvN(lv) < 2 ? false : null), val = kdAns(c).split(", ")[0], who = c.each || "student", vs2 = who === "student" ? "the students" : `the ${who}s`;
  const L = [opt(c.v, true), opt(cap(vs2), false, `${cap(vs2)} are who or what we asked about. The variable is what we record for each one.`), opt(val, false, `“${val}” is one of the answers. The variable is what can change from one answer to the next.`), opt("Five", false, "Five is how many answers there are. The variable is what we record each time.")];
  return item("kd-var", `Five answers were written down. What is the variable?${cardH(c)}`, mcS(L, () => `A variable is something we record that can change from one ${who} to the next. Here it is <b>${lc1K(c.v)}</b>.`), { m0:kdPath(c.id), m1:model("kd", { tab:1, kind:"sort", ids:[c.id] }, ["var", "k1", "k2"], { view:"The path" }), key:"kv" });
}
/* what can we do with the answers? the ladder: count, order, average, in between */
function kUses(lv){
  const n = lvN(lv), t = pick(ENG.kd.TOPICS), k = n === 0 ? pick(["nom", "dis"]) : n === 3 ? pick(["ord", "dis", "con"]) : pick(["nom", "ord", "dis", "con"]), r = t[k], u = r[2] && k !== "ord" ? r[2] : "", i = ["nom", "ord", "dis", "con"].indexOf(k);
  const A = r[1].map(v => V2(v) + u).join(", "), D = ["We can count how often each answer comes up", "We can put the answers in order", "We can find an average", "There is always another value between two answers, however close they are"], Y = [true, i >= 1, i >= 2, i >= 3];
  const WH = [`Any answers can be counted.`, i >= 2 ? "Numbers have an order." : i === 1 ? `${r[2].join(", ")}: these answers have an order.` : `${[...new Set(r[1])].slice(0, 3).join(", ")}: none comes before another.`, i >= 2 ? "Numbers can be added and shared out." : "There is nothing to add up: the answers are names.", i === 3 ? "It is measured, so there is always a value in between." : i === 2 ? "It is counted, so there is nothing in between." : "Names have nothing in between."];
  const rows = D.map((h, j) => ({ h, a:Y[j] ? "y" : "n" }));
  return item("kd-uses", `Which of these are true for these answers?<div class="kCard"><b>${r[0]}</b><span>${A}</span></div>`, cfS(rows, [["y", "True"], ["n", "Not true"]], () => `The data are <b>${KNL[k]}</b>. ${WH.join(" ")}`, { nudge:"Try each one with the answers on the card." }), { m0:kdBare(), m1:model("kd", { tab:2, kind:"four", ctx:t.id, order:[0, 1, 2, 3] }, ["kinds", "t1", "t2", "t3", "t4"], { view:"What each kind can do" }), key:"ku" });
}
const V2 = v => typeof v === "number" ? V(v) : v;
/* the question we ask decides the kind of data */
function kAsk(lv){
  const n = lvN(lv), t = pick(ENG.kd.TOPICS), k = pick(["nom", "ord", "dis", "con"]), O = shuffle(["nom", "ord", "dis", "con"]), ab = x => /^[aeiou]/.test(x) ? "an" : "a";
  const L = O.map(x => opt(t[x][0], x === k, x === k ? "" : `The answers to “${t[x][0]}” are ${KSAY[x]}, so they are ${KNL[x]}.`));
  const ans = `${[...new Set(t[k][1])].slice(0, 4).map(v => V2(v) + (typeof v === "number" && t[k][2] ? t[k][2] : "")).join(", ")}`;
  return item("kd-ask", `We are collecting data about <b>${lc1K(t.t)}</b>, and we want <b>${KNL[k]}</b> data${n === 0 ? `: ${KSAY[k]}` : ""}. Which question should we ask?`, mcS(L, () => `Its answers could be ${ans}: ${KSAY[k]}, so they are <b>${KNL[k]}</b>.`), { m0:kdBare(), m1:model("kd", { tab:2, kind:"four", ctx:t.id, order:[0, 1, 2, 3] }, ["kinds", "t1", "t2", "t3", "t4"], { view:"Same topic, four kinds" }), key:"ka" + t.id });
}
/* somebody has decided: are they right? */
function kWho(lv){
  const n = lvN(lv), tr = n >= 1, c = kdCard(null, tr ? true : false), P = shuffle(NAMESP).slice(0, 2);
  const wrong = { nom:"dis", ord:c.nums ? "dis" : "nom", dis:c.k === "dis" ? "con" : "con", con:"dis" }[c.k];
  const SAY = { nom:x => `“${x}” is nominal: the answers are only names or labels.`, ord:x => `“${x}” is ordinal: the answers have an order.`, dis:x => `“${x}” is discrete: the answers are ${c.k === "con" ? "whole numbers" : c.k === "nom" || c.k === "ord" ? "numbers" : "counted"}.`, con:x => `“${x}” is continuous: ${c.k === "dis" ? "the answers are numbers with lots of values" : "it is measured"}.` };
  const two = shuffle([[c.k, true], [wrong, false]]), L = two.map(([k, ok], i) => opt(`<b>${P[i]}</b>: ${SAY[k](c.v)}`, ok, ok ? "" : k === "dis" && c.k === "con" ? "Whole numbers can still be rounded measurements." : k === "dis" ? "Numbers aren’t always amounts." : ""));
  return item("kd-who", `Who is right?${cardH(c)}`, mcS(L.concat(opt("They are both right", false, "A variable has one kind here.")), () => kdWhy(c), { keep:true }), { m0:kdPath(c.id), m1:kdWalk(c.id), key:"kw" + c.id });
}
/* three of a kind and one that isn't */
function kOdd(lv){
  const n = lvN(lv), k = pick(["nom", "ord", "dis", "con"]), oth = { nom:n < 2 ? ["dis", "con"] : ["ord"], ord:["nom"], dis:n < 2 ? ["nom", "ord"] : ["con"], con:["dis"] }[k], used = [], add = (kk, tr) => { const c = kdCard(kk, tr, used) || kdCard(kk, null, used); used.push(c.id); return c; };
  const S3 = [add(k, n >= 2 ? null : false), add(k, false), add(k, false)], o = add(pick(oth), n >= 3 ? null : false);
  return item("kd-odd", "Three of these variables are the same kind of data. Which one is different?", mcS(S3.map(c => opt(c.v, false, `“${c.v}” is ${KNL[c.k]}, like two of the others.`)).concat(opt(o.v, true)), () => `“${o.v}” is <b>${KNL[o.k]}</b>: ${lc1K(o.r2)} The other three are ${KNL[k]}.`), { m0:kdBare(), m1:kdWalk([o.id].concat(S3.map(c => c.id))), key:"ko" });
}
/* choose a graph, and the reason that goes with it */
const GBEC = { col:"The heights are easy to compare", pict:"The longest row stands out at a glance", pie:"Each sector is a share of the whole", bar:"Each part is a share of the whole bar", dot:"There is one dot for every value", stem:"It keeps every value, in order", hist:"The classes show where most of the values are", line:"The points are in time order, so the line shows the change" };
function kGraph(lv){
  const n = lvN(lv), E0 = ENG.kd, P = []; E0.DATA.forEach(d => d.ps.forEach((p, i) => P.push([d, i])));
  const ok = P.filter(([d, i]) => { const g = d.ps[i].g, good = d.gs.filter(x => g[x][0] === "good").length, no = d.gs.filter(x => g[x][0] === "no").length; return n < 1 ? good >= 1 && no >= 2 : n < 2 ? no >= 1 : true; });
  const [d, pi] = pick(ok), p = d.ps[pi]; let gs = d.gs.slice(); if(n === 0){ const g0 = gs.find(g => p.g[g][0] === "good"), nos = gs.filter(g => p.g[g][0] === "no"); gs = [g0].concat(nos.slice(0, 2)); }
  gs = shuffle(gs);
  const A = gs.map(g => opt(cap(E0.GN[g]), p.g[g][0] === "good", p.g[g][1])), R = shuffle(gs.map(g => ({ g, h:GBEC[g] }))), good = gs.filter(g => p.g[g][0] === "good");
  const data = d.cats ? freqT(d.x, d.cats, d.y, d.f) : listT(E0.vs ? d.val.map(v => V(v)) : d.val);
  return item("kd-graph", `${d.t} We want to know: <b>${p.ask}</b> Choose a graph, then the reason that goes with it.${data}`, twoS(A, i => ({ ask:`Why ${/^[aeiou]/.test(E0.GN[gs[i]]) ? "an" : "a"} ${E0.GN[gs[i]]}?`, opts:R.map(r => opt(r.h, r.g === gs[i], `That is the reason for ${/^[aeiou]/.test(E0.GN[r.g]) ? "an" : "a"} ${E0.GN[r.g]}.`)) }), () => good.map(g => `<b>${cap(E0.GN[g])}</b>: ${p.g[g][1]}`).join(" ") + (good.length > 1 ? " Either one is a good choice." : ""), { grid:A.length === 4, mustMatch:true }),
    { m0:model("kd", { tab:3, kind:"which", ctx:d.id, p:pi }, [], { fig:"path", view:"The path", tip:"What kind of data are these? That narrows down the graphs. Then ask what we want to see." }), m1:model("kd", { tab:3, kind:"which", ctx:d.id, p:pi }, ["kind", "good", "why", "no"], { view:"Which graph?" }), key:"kg" + d.id, wide:true });
}
/* =====================================================================
   BUILD THE GRAPH   the tool: ENG.bg
   Students draw on the screen. Before checking, the model is a WORKED
   EXAMPLE: the tool builds the same kind of graph from other data, all
   the way. After checking it builds this one.
   ===================================================================== */
const bEx = (tab, kind, only, no) => { const E0 = ENG.bg, mk = { col:E0.makeCol, pict:E0.makePict, dot:E0.makeDot, stem:E0.makeStem, cls:E0.makeCls, gap:() => E0.makeTime("gap"), even:() => E0.makeTime("even"), bar:() => E0.makeShare("bar"), pie:() => E0.makeShare("pie") }[kind];
  const q = trying(mk, x => x.ctx !== no && E0.okQ(x).ok, 80) || mk(); return model("bg", q, only, { view:"Worked example", ex:true }); };
const bOwn = (q, only, o) => model("bg", q, only, Object.assign({ view:"Your data" }, o || {}));
const STEPS_B = { col:["count", "scale", "cols", "words"], pict:["key", "rows", "half", "words"], dot:["line", "drop", "words"], stem:["split", "stems", "leaves", "order", "words"], cls:["cls", "gather", "cols", "words"], poly:["cols", "mid", "poly", "words"], line:["axes", "keep", "scale", "plot", "join", "words"], bar:["whole", "parts", "len", "words"], pie:["whole", "parts", "bend", "one", "ang", "words"] };
const GAPT = (st, sn) => st === sn ? "" : `The numbers on the scale go up in ${st === 1 ? "1s" : dzNum(st) + "s"}${sn * 2 === st ? `, so halfway between two lines is ${dzNum(sn)}` : sn < st ? `, and one small gap is ${dzNum(sn)}` : ""}.`;
const dz2 = (it, cat) => it;

/* a column graph from a table, from tally marks (Medium), or with a scale in 10s or 20s (Spicy) */
function bCol(lv){
  const n = lvN(lv), E0 = ENG.bg; let q, c, d;
  if(n === 3){
    q = trying(() => { const p = E0.makePict(); return p && p.K >= 10 ? p : null; }, p => { const s = E0.niceScale(Math.max(...p.f), 7); return p.f.every(v => v % (s.step / 2) === 0) && p.f.some(v => v % s.step); }, 300);
    if(!q) return null; c = E0.derive(q).c; const sc = E0.niceScale(Math.max(...q.f), 7);
    d = { k:"col", cats:c.cats.slice(0, q.f.length), f:q.f, step:sc.step, top:sc.top, snap:sc.step / 2, small:false, x:c.x, y:E0.yOf(c), title:c.title };
  } else {
    q = trying(E0.makeCol, x => { const s = E0.niceScale(Math.max(...x.f)); return n === 0 ? true : s.step === 2; }, 200); c = E0.derive(q).c; const sc = E0.niceScale(Math.max(...q.f));
    d = { k:"col", cats:c.cats, f:q.f, step:sc.step, top:sc.top, snap:1, small:n >= 2 ? false : null, x:c.x, y:E0.yOf(c), title:c.title };
  }
  if(d.small == null) delete d.small; d.gapT = GAPT(d.step, d.snap);
  return item("bg-col", `${n === 2 ? "Use the tally marks to draw" : "Draw"} the column graph. Drag each column to its height.${freqT(c.x, d.cats, cap(c.of), n === 2 ? d.f.map(tally) : d.f, { tally:n === 2 })}`,
    dzS(d, () => d.cats.map((x, i) => `${x} ${d.f[i]}`).join(", ") + `. ${d.gapT || "Each line on the scale is 1 more."}`, { show:n === 0 }),
    { m0:bEx(1, "col", STEPS_B.col, q.ctx), m1:n === 3 ? bOwn({ tab:1, kind:"col", own:c, f:d.f.slice(), raw:[] }, ["scale", "cols", "words"]) : bOwn(q, STEPS_B.col), key:"bc", wide:true });
}
/* a pictogram: whole and half symbols */
function bPict(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makePict, x => (n === 0 ? [2, 4, 10].includes(x.K) && x.f.length <= 4 : n === 1 ? x.K >= 4 : x.K >= 4) && Math.max(...x.f) / x.K <= 7, 200) || E0.makePict(); if(!q) return null;
  const c = E0.derive(q).c, d = { k:"pict", cats:c.cats.slice(0, q.f.length), f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title };
  return item("bg-pict", `Finish the pictogram. Tap the right-hand side of a place for a whole symbol, or the left-hand side for half.${freqT(c.x, d.cats, cap(c.of), d.f)}`,
    dzS(d, () => `Each symbol stands for ${q.K} ${c.of}, so half a symbol is ${q.K / 2}. ` + d.cats.map((x, i) => `${x}: ${d.f[i]} ÷ ${q.K} = ${dzNum(d.f[i] / q.K)}`).join(", ") + "."), { m0:bEx(1, "pict", STEPS_B.pict, q.ctx), m1:bOwn(q, STEPS_B.pict), key:"bp", wide:true });
}
function bDot(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeDot, x => n === 0 ? x.v.length <= 13 : n === 1 ? x.v.length <= 15 : x.v.length >= 14, 120), R = E0.derive(q), c = R.c, f = []; for(let x = R.lo; x <= R.hi; x++) f.push(R.m[x] || 0);
  const d = { k:"dot", lo:R.lo, hi:R.hi, f, x:c.x, title:c.title }, gap = R.gaps;
  return item("bg-dot", `${c.t}. Draw the dot plot: tap above a number to add a dot, and tap a dot to take it away.${listT(n === 0 ? q.v.slice().sort((a, b) => a - b) : q.v)}`,
    dzS(d, () => `There are ${q.v.length} values, so there are ${q.v.length} dots.${gap.length ? ` ${gap.length === 1 ? `${gap[0]} never comes up` : `${gap.join(" and ")} never come up`}, but ${gap.length === 1 ? "it stays" : "they stay"} on the line.` : ""}`), { m0:bEx(3, "dot", STEPS_B.dot, q.ctx), m1:bOwn(q, STEPS_B.dot), key:"bd", wide:true });
}
function bStem(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeStem, x => { const R = E0.derive(x); return n === 1 ? !R.empty.length && x.v.length <= 14 : n === 3 ? R.empty.length === 1 : true; }, 200), R = E0.derive(q), c = R.c, rows = R.rows.map(r => r.i.map(i => q.v[i] % 10).sort((a, b) => a - b));
  const kv = q.v.find(x => x >= 21 && x % 10 && x % 10 !== Math.floor(x / 10)) || q.v[0], d = { k:"stem", lo:R.lo, rows, f:null, key:`${Math.floor(kv / 10)} | ${kv % 10} stands for ${kv}`, title:c.title };
  return item("bg-stem", `${c.t}. Write the leaves, in order, beside each stem.${listT(n === 1 ? q.v.slice().sort((a, b) => a - b) : q.v)}`,
    dzS(d, () => `The leaf is the ones digit. ${R.dup != null ? `${R.dup} comes up twice, so its leaf is written twice. ` : ""}${R.empty.length ? `Nothing is ${R.empty[0] ? `in the ${R.empty[0]}0s` : "below 10"}, but the stem ${R.empty[0]} stays.` : `${q.v.length} values make ${q.v.length} leaves.`}`), { m0:bEx(3, "stem", STEPS_B.stem, q.ctx), m1:bOwn(q, STEPS_B.stem), key:"bs", wide:true });
}
const clsD = (q, R, o) => { const C = R.C, sc = ENG.bg.niceScale(R.max, 6); return Object.assign({ ed:C.map(c => c.a).concat(C[C.length - 1].b), f:C.map(c => c.f), step:sc.step, top:Math.max(sc.top, R.max + (o && o.room || 0)), snap:1, x:R.c.x, y:`Number of ${R.c.who}`, title:R.c.title }, o || {}); };
const clsN = (a, b) => `${a} to &lt;${b}`;
/* a histogram: from a table of classes, or from the values themselves */
function bHist(lv, raw){
  const n = lvN(lv), E0 = ENG.bg, fromV = raw || n === 3, q = trying(E0.makeCls, x => { const R = E0.derive(x); return n < 2 ? R.C.length <= 6 : fromV ? x.v.length <= 26 : true; }, 200), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"hist", raw:fromV });
  if(d.step > 1 && n >= 1) d.small = n === 1 ? undefined : false; if(d.small === undefined) delete d.small; d.gapT = GAPT(d.step, 1);
  const T = freqT(c.x, R.C.map(x => clsN(x.a, x.b)), cap(c.who), d.f), sv = q.v.slice().sort((a, b) => a - b), ed = q.edge;
  return item("bg-hist", fromV ? `${c.t}, in order. Count how many are in each class, then draw the histogram.${listT(sv)}` : `${c.t}. Draw the histogram: drag each column to its height.${T}`,
    dzS(d, () => fromV ? `The classes hold ${d.f.join(", ")}. ${ed != null ? `${ed} is on an edge, so it goes in the class that starts with it: ${clsN(ed, ed + q.w)}.` : ""}` : `${clsN(R.C[0].a, R.C[0].b)} means from ${R.C[0].a} up to, but not including, ${R.C[0].b}. The columns touch because the scale underneath has no gaps.`, { show:n === 0 }), { m0:bEx(4, "cls", STEPS_B.cls, q.ctx), m1:bOwn(q, STEPS_B.cls), key:"bh", wide:true });
}
/* a frequency polygon over its histogram */
function bPoly(lv){
  const n = lvN(lv), E0 = ENG.bg, q = trying(E0.makeCls, x => E0.derive(x).C.length <= (n < 3 ? 6 : 8), 200), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"poly" });
  const m = R.C[0], w = q.w;
  return item("bg-poly", `This histogram is finished. Draw its <b>frequency polygon</b>: tap to put in each point. The points join up by themselves. Tap a point to take it away.`,
    dzS(d, () => `Each point is above the middle of its class: the middle of ${clsN(m.a, m.b)} is ${V((m.a + m.b) / 2)}. At each end the line comes down to 0 in the middle of the next class along, at ${V(m.a - w / 2)} and ${V(R.C[R.C.length - 1].b + w / 2)}.`), { m0:bEx(4, "cls", STEPS_B.poly, q.ctx), m1:bOwn(q, STEPS_B.poly), key:"bo", wide:true });
}
/* a line graph; from Medium one reading is missing */
function bLine(lv){
  const n = lvN(lv), E0 = ENG.bg, q = E0.makeTime(n >= 2 ? "gap" : "even"), c = E0.derive(q).c, sc = E0.niceScale(Math.max(...q.v), 5), p = Math.pow(10, Math.floor(Math.log10(sc.step) + 1e-9)), m = Math.round(sc.step / p), g = m === 2 ? sc.step / 4 : sc.step / 5;
  const v = q.v.map(x => Math.round(x / g) * g), miss = q.miss, d = { k:"line", cats:c.labs.slice(0, v.length), f:v.map((x, i) => i === miss ? null : r10(x)), step:sc.step, top:sc.top, snap:g, x:c.x, y:c.y, title:c.title }; q.v = v.map(r10); d.gapT = GAPT(d.step, d.snap);
  return item("bg-line", `${c.t} Plot each reading: tap or drag at its time. The points join up by themselves.${n >= 2 ? " One reading is missing." : ""}${freqT(c.x, d.cats, c.y, d.f.map(x => x == null ? "?" : dzNum(x)))}`,
    dzS(d, () => n >= 2 ? `There is still a place for ${d.cats[miss]} along the bottom, but no point: nobody took a reading then. The line goes straight from one reading to the next.` : `${GAPT(d.step, d.snap)} The line shows how the value changed from one reading to the next.`, { show:n === 0 }), { m0:bEx(5, n >= 2 ? "gap" : "even", n >= 2 ? STEPS_B.line : STEPS_B.line.filter(x => x !== "keep"), q.ctx), m1:bOwn(q, STEPS_B.line), key:"bl", wide:true });
}
/* shares of a whole */
const shareQ = (kind, ok) => trying(() => ENG.bg.makeShare(kind), q => ok(q, ENG.bg.derive(q)), 400);
function bBar(lv){
  const n = lvN(lv), E0 = ENG.bg, q = shareQ("bar", (x, R) => R.len.every(l => Number.isInteger(r10(l * 2))) && (n < 1 ? R.n <= 4 : true) && R.len.every(l => l >= .9)), R = E0.derive(q), c = R.c, one = R.cm / R.N, wh = E0.derive(q);
  const d = { k:"bar", cats:R.cats, f:R.f, N:R.N, cm:R.cm, snap:n < 3 ? .5 : .1, of:c.of, one:c.one, title:c.title };
  const F = R.f.map(v => c.money ? "$" + v : v + (c.un || ""));
  return item("bg-bar", `Draw the divided bar graph: drag the lines so that each part has the right length. The whole bar is ${R.cm} cm long and stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}${n === 0 ? `, so each ${c.one} gets ${dzNum(rd(one, 2))} cm` : ""}.${freqT(c.x, d.cats, c.money ? "Cost" : c.un ? "Area" : cap(c.of), F)}`,
    dzS(d, () => `${R.cm} ÷ ${R.N} = ${dzNum(rd(one, 2))} cm for each ${c.one}. ` + d.cats.map((x, i) => `${x} ${dzNum(rd(R.len[i], 2))} cm`).join(", ") + ".", { show:n < 2 }), { m0:bEx(2, "bar", STEPS_B.bar, q.ctx), m1:bOwn(q, STEPS_B.bar), key:"bb", wide:true });
}
function bPie(lv){
  const n = lvN(lv), E0 = ENG.bg, q = shareQ("pie", (x, R) => R.ang.every(a => Number.isInteger(r10(a / 5))) && (n < 1 ? R.n <= 4 : true)), R = E0.derive(q), c = R.c, one = 360 / R.N;
  const d = { k:"pie", cats:R.cats, f:R.f, N:R.N, snap:n < 3 ? 5 : 1, of:c.of, one:c.one, title:c.title }, F = R.f.map(v => c.money ? "$" + v : v + (c.un || "")), h2 = c.money ? "Cost" : c.un ? "Area" : cap(c.of);
  const T = n === 0 ? `<div class="tabW"><table class="dTab"><tr><th>${c.x}</th>${d.cats.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${h2}</th>${F.map(x => `<td class="v">${x}</td>`).join("")}</tr><tr><th>Angle</th>${R.ang.map(x => `<td class="v">${dzNum(r10(x))}°</td>`).join("")}</tr></table></div>` : freqT(c.x, d.cats, h2, F);
  return item("bg-pie", `Draw the sector graph: drag the lines so that each sector has the right angle.${n === 1 ? ` The whole circle stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}, so each ${c.one} gets 360° ÷ ${R.N} = ${dzNum(r10(one))}°.` : n > 1 ? ` The whole circle stands for ${c.money ? "$" + R.N : R.N + (c.un || " " + c.of)}.` : ""}${T}`,
    dzS(d, () => `360° ÷ ${R.N} = ${dzNum(r10(one))}° for each ${c.one}. ` + d.cats.map((x, i) => `${x} ${dzNum(r10(R.ang[i]))}°`).join(", ") + ".", { show:n < 2 }), { m0:bEx(2, "pie", STEPS_B.pie, q.ctx), m1:bOwn(q, STEPS_B.pie), key:"bi", wide:true });
}
/* the angle or the length, or (Spicy) back from it */
function bAng(lv, kind){
  const n = lvN(lv); kind = kind || pick(["pie", "pie", "bar"]); const E0 = ENG.bg, pie = kind === "pie", q = shareQ(kind, (x, R) => (pie ? R.ang.every(a => Number.isInteger(r10(a))) : R.len.every(l => Number.isInteger(r10(l * 10))))), R = E0.derive(q), c = R.c, one = pie ? r10(360 / R.N) : r10(R.cm / R.N), U = pie ? "°" : " cm";
  const i = pick(R.f.map((v, j) => j).filter(j => R.f[j] !== 1 && R.f[j] * one !== R.f[j])), val = r10(R.f[i] * one), of = c.money ? "dollars" : c.un ? "square metres" : c.of, tot = c.money ? `$${R.N}` : R.N + (c.un || " " + c.of), pct = r10(R.f[i] * 100 / R.N);
  const part = pie ? "sector" : "part", wh = pie ? "The whole circle" : `The whole bar is ${R.cm} cm long. It`;
  if(n === 3) return item("bg-ang", `A ${pie ? "sector graph" : "divided bar graph"} is called “${c.title}”. ${pie ? "The whole circle" : `The bar is ${R.cm} cm long and`} stands for ${tot}. The ${part} for <b>${R.cats[i]}</b> is ${dzNum(val)}${U}${pie ? "" : " long"}. ${c.money ? "How much money" : c.un ? "How much area" : `How many ${c.of}`} is that?`,
    numS([{ lab:R.cats[i], pre:c.money ? "$" : "", unit:c.money ? "" : c.un || c.of, ans:R.f[i], slips:[{ x:r10(val * (pie ? 1 : 1)), msg:`${dzNum(val)}${U} is the ${pie ? "angle" : "length"}. How many ${of} is that?` }] }], () => `Each ${c.one} gets ${pie ? "360°" : R.cm + " cm"} ÷ ${R.N} = ${dzNum(one)}${U}, and ${dzNum(val)} ÷ ${dzNum(one)} = ${R.f[i]}.`), { m0:bEx(2, kind, STEPS_B[kind], q.ctx), m1:bOwn(q, STEPS_B[kind]), key:"bn", calc:true });
  const rows = []; if(n < 2) rows.push({ lab:`Each ${c.one} gets`, unit:U.trim(), ans:one, slips:[{ x:r10(R.N / (pie ? 360 : R.cm)), msg:`Share the ${pie ? "360°" : R.cm + " cm"} between the ${R.N} ${of}: divide by ${R.N}.` }] });
  rows.push({ lab:`${R.cats[i]}`, unit:U.trim(), ans:val, slips:[{ x:R.f[i], msg:`${R.f[i]} is the number of ${of}. Each one gets ${dzNum(one)}${U}.` }, { x:pct, msg:`${dzNum(pct)} is the percentage. The ${pie ? "whole circle is 360°, not 100" : `whole bar is ${R.cm} cm, not 100`}.` }, { x:one, msg:`That is what one ${c.one} gets. ${R.cats[i]} has ${R.f[i]}.` }] });
  return item("bg-ang", `These data are for a ${pie ? "sector graph" : `divided bar graph with a bar ${R.cm} cm long`}. ${n < 2 ? `What ${pie ? "angle" : "length"} does each ${c.one} get, and what does ${R.cats[i]} get?` : `What ${pie ? "angle" : "length"} does ${R.cats[i]} get?`}${freqT(c.x, R.cats, c.money ? "Cost" : c.un ? "Area" : cap(c.of), R.f.map(v => c.money ? "$" + v : v + (c.un || "")))}`,
    numS(rows, () => `${pie ? "360°" : R.cm + " cm"} ÷ ${R.N} = ${dzNum(one)}${U} for each ${c.one}, so ${R.cats[i]} gets ${R.f[i]} × ${dzNum(one)}${U} = ${dzNum(val)}${U}.`), { m0:bEx(2, kind, STEPS_B[kind], q.ctx), m1:bOwn(q, STEPS_B[kind]), key:"bn", calc:true });
}
/* which scale, or which key? */
function bScale(lv, key){
  const n = lvN(lv), E0 = ENG.bg; if(key == null) key = n >= 1 && Math.random() < .5;
  if(key){
    const q = trying(E0.makePict, x => E0.pictKeys(x.f, x.K).length === 3 && E0.pictKeys(x.f, x.K).filter(k => E0.keyWorks(x.f, k)).length === 1, 200); if(!q) return null; const R = E0.derive(q), c = R.c, mx = Math.max(...q.f), bad = k => q.f.findIndex(v => !Number.isInteger(r10(v / k * 2)));
    const L = R.keys.map(k => opt(`One symbol stands for ${k} ${k === 1 ? c.one : c.of}`, E0.keyWorks(q.f, k), E0.keyWorks(q.f, k) ? "" : mx / k > 12 ? `${mx} ÷ ${k} = ${dzNum(rd(mx / k, 1))} symbols in one row: far too many to draw or count.` : bad(k) >= 0 ? `${c.cats[bad(k)]} would need ${q.f[bad(k)]} ÷ ${k} symbols, and that isn’t a whole number or a half.` : `The longest row would have only ${dzNum(rd(mx / k, 1))} symbols, so the rows would all look alike.`));
    return item("bg-scale", `Which key works best for a pictogram of these data?${freqT(c.x, c.cats.slice(0, q.f.length), cap(c.of), q.f)}`, mcS(L, () => `With ${q.K} ${c.of} for each symbol, the longest row is ${mx} ÷ ${q.K} = ${dzNum(mx / q.K)} symbols, and every row uses whole symbols and halves.`, { keep:true }), { m0:bEx(1, "pict", ["key", "rows", "half"], q.ctx), m1:bOwn(q, ["key", "rows", "half", "words"]), key:"bk" });
  }
  const q = trying(E0.makeCol, x => E0.scaleOpts(x.f, E0.niceScale(Math.max(...x.f))).length === 3, 200), R = E0.derive(q), c = R.c, O = E0.scaleOpts(q.f, E0.niceScale(Math.max(...q.f)));
  const L = O.map(o => opt(o.a.map(V).join(", "), o.k === "ok", o.k === "vals" ? "Those are the data values. The steps between them aren’t equal, so the heights would mislead." : o.k === "un" ? "The steps aren’t equal, so equal heights would stand for different amounts." : ""));
  return item("bg-scale", `Which numbers should go up the side of a column graph of these data, one on each line?${freqT(c.x, R.cats, cap(c.of), q.f)}`, mcS(L, () => `A scale starts at 0, goes up in equal steps, and reaches at least ${R.max}.`), { m0:bEx(1, "col", ["count", "scale", "cols"], q.ctx), m1:bOwn(q, ["count", "scale", "cols", "words"]), key:"bk" });
}
/* a value on an edge */
function bEdge(lv){
  const E0 = ENG.bg, q = E0.makeCls(), R = E0.derive(q), c = R.c, e = q.edge, i = R.C.findIndex(x => x.a === e), a = R.C[i - 1], b = R.C[i], u = c.u;
  const L = [opt(clsN(a.a, a.b), false, `The sign &lt; means “less than”: ${clsN(a.a, a.b)} stops just before ${a.b}.`), opt(clsN(b.a, b.b), true), opt("Both of them", false, "Then the value would be counted twice."), opt("Neither of them", false, "Every value has to go in one class.")];
  return item("bg-edge", `${c.t}. The classes are ${q.w} ${u} wide: … ${clsN(a.a, a.b)}, ${clsN(b.a, b.b)}, … One value is exactly <b>${e} ${u}</b>. Which class does it go in?`, mcS(L, () => `${clsN(b.a, b.b)} means from ${b.a} up to, but not including, ${b.b}. So ${e} goes in the class that starts with it.`, { keep:true }), { m0:bEx(4, "cls", ["cls", "gather", "cols"], q.ctx), m1:bOwn(q, STEPS_B.cls), key:"be" });
}
/* what is missing from this graph? */
function bMiss(lv){
  const n = lvN(lv), E0 = ENG.bg, useP = Math.random() < .35, q = trying(useP ? E0.makePict : E0.makeCol, null, 60), c = E0.derive(q).c; let d, F, L;
  if(useP){
    const w = pick(["key", "title"]); d = { k:"pict", cats:c.cats.slice(0, q.f.length), f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title, noKey:w === "key" };
    F = dzSVG(d, dzAns(d), { done:true, noTitle:w === "title" });
    L = [opt("A key that says what one symbol stands for", w === "key", "The key is there, under the graph."), opt("A title that says what the graph is about", w === "title", "The title is there, at the top."), opt("The names of the rows", false, "The names are there, on the left."), opt("A scale", false, "A pictogram uses a key, not a scale.")];
    return item("bg-miss", "Something important is missing from this graph. What is it?", mcS(L, () => w === "key" ? `Without a key, nobody knows whether a symbol is 1 ${c.one}, 2 ${c.of} or ${q.K} ${c.of}.` : "Without a title, nobody knows what the graph is about."), { pic:F, m0:bEx(1, "pict", ["key", "rows", "words"], q.ctx), m1:bOwn(q, ["words"]), key:"bm", wide:true });
  }
  const sc = E0.niceScale(Math.max(...q.f)), w = pick(n === 0 ? ["title", "nums"] : ["title", "nums", "names"]); d = { k:"col", cats:c.cats, f:q.f, step:sc.step, top:sc.top, snap:sc.step, x:c.x, y:E0.yOf(c), title:c.title };
  F = dzSVG(d, dzAns(d), { done:true, noTitle:w === "title", noNums:w === "nums", noNames:w === "names" });
  L = [opt("A title that says what the graph is about", w === "title", "The title is there, at the top."), opt("The numbers on the scale", w === "nums", "The numbers are there, up the side."), opt("Labels that say what each axis shows", w === "names", "The labels are there, along the side and the bottom."), opt("The names of the columns", false, "The names are there, under the columns.")];
  return item("bg-miss", "Something important is missing from this graph. What is it?", mcS(L, () => ({ title:"Without a title, nobody knows what the graph is about.", nums:"Without numbers on the scale, nobody can tell how many each column stands for.", names:"Without labels, nobody knows what the numbers count or what the columns are." })[w]), { pic:F, m0:bEx(1, "col", ["scale", "cols", "words"], q.ctx), m1:bOwn(q, ["words"]), key:"bm", wide:true });
}
/* one part is drawn wrongly */
function bFlaw(lv){
  const n = lvN(lv), E0 = ENG.bg, typ = pick(n < 2 ? ["col", "pict"] : ["col", "hist", "poly", "hist"]);
  if(typ === "poly"){
    const q = trying(E0.makeCls, x => E0.derive(x).C.length <= 7), R = E0.derive(q), d = clsD(q, R, { k:"poly" }), a = dzAns(d), k2 = pick(["ends", "edge"]); let P = {};
    if(k2 === "ends"){ P = Object.assign({}, a); delete P[-1]; delete P[2 * d.f.length + 1]; } else { d.f.forEach((v, i) => { P[2 * i + 2] = v; }); P[0] = 0; }
    const L = [opt("The points should be above the middle of each class", k2 === "edge", "They are above the middles already."), opt("The line should come down to 0 at each end", k2 === "ends", k2 === "edge" ? "Look first at where the points are, above the columns." : ""), opt("The columns shouldn’t touch", false, "The columns of a histogram do touch: the scale has no gaps."), opt("The points shouldn’t be joined", false, "Joining the points is what makes the polygon.")];
    return item("bg-flaw", "Somebody has drawn a frequency polygon over a histogram. What is wrong with it?", mcS(L, () => k2 === "ends" ? "At each end the line comes down to 0, in the middle of the next class along." : "Each point belongs above the middle of its class, not above the edge."), { pic:dzSVG(d, P, { done:true }), m0:bEx(4, "cls", STEPS_B.poly, q.ctx), m1:bOwn(q, STEPS_B.poly), key:"bf", wide:true });
  }
  if(typ === "hist"){
    const q = trying(E0.makeCls, x => E0.derive(x).C.length <= 6), R = E0.derive(q), c = R.c, d = clsD(q, R, { k:"hist" }), i = pick(d.f.map((v, j) => j)), a = d.f.slice(), dl = pick([-2, -1, 1, 2].filter(x => a[i] + x > 0 && a[i] + x <= d.top)); a[i] += dl; d.show = 1;
    const L = shuffle(d.f.map((v, j) => j).filter(j => j !== i)).slice(0, 3).concat(i).sort((p, r) => p - r).map(j => opt(clsN(R.C[j].a, R.C[j].b), j === i, `That column is right: it stops at ${d.f[j]}.`));
    return item("bg-flaw", `One column of this histogram is the wrong height. Which class is it?${freqT(c.x, R.C.map(x => clsN(x.a, x.b)), cap(c.who), d.f)}`, mcS(L, () => `The table says ${d.f[i]} for ${clsN(R.C[i].a, R.C[i].b)}, but the column stops at ${a[i]}.`, { keep:true }), { pic:dzSVG(d, a, { done:true }), m0:bEx(4, "cls", STEPS_B.cls, q.ctx), m1:bOwn(q, STEPS_B.cls), key:"bf", wide:true });
  }
  const pict = typ === "pict", q = trying(pict ? E0.makePict : E0.makeCol, x => pict ? Math.max(...x.f) / x.K <= 7 : true, 100), c = E0.derive(q).c, cats = c.cats.slice(0, q.f.length), i = rnd(0, q.f.length - 1), sc = E0.niceScale(Math.max(...q.f));
  const d = pict ? { k:"pict", cats, f:q.f, K:q.K, sy:c.sy, of:c.of, title:c.title } : { k:"col", cats, f:q.f, step:sc.step, top:sc.top, snap:sc.step, x:c.x, y:E0.yOf(c), title:c.title }, a = dzAns(d);
  const was = a[i]; if(pict) a[i] = Number.isInteger(a[i]) ? a[i] + .5 : Math.ceil(a[i]); else a[i] = a[i] < sc.top ? a[i] + 1 : a[i] - 1;
  return item("bg-flaw", `One ${pict ? "row of this pictogram" : "column of this graph"} doesn’t match the table. Which one?${freqT(c.x, cats, cap(c.of), q.f)}`, mcS(cats.map((x, j) => opt(x, j === i, `${x} is right: ${pict ? `${q.f[j]} ÷ ${q.K} = ${dzNum(q.f[j] / q.K)} symbols` : `its column stops at ${q.f[j]}`}.`)), () => pict ? `${cats[i]} has ${q.f[i]}, and ${q.f[i]} ÷ ${q.K} = ${dzNum(was)}. The row shows ${dzNum(a[i])} symbols.` : `The table says ${q.f[i]} for ${cats[i]}, but its column stops at ${a[i]}.`, { keep:true }), { pic:dzSVG(d, a, { done:true }), m0:bEx(1, pict ? "pict" : "col", STEPS_B[typ], q.ctx), m1:bOwn(q, STEPS_B[typ]), mcRow:cats.length <= 4 && Math.max(...cats.map(x => x.length)) < 9, key:"bf", wide:true });
}
/* an infographic: the headline the data support, and a graph with the reason */
function bStory(lv){
  const E0 = ENG.bg, s = pick(E0.STORY), R = E0.derive({ tab:6, kind:"story", ctx:s.id }), T = s.num ? listT(s.v) : freqT(s.x, s.cats, s.y, s.f);
  if(Math.random() < .5) return item("bg-story", `${s.brief} An infographic needs a headline that says what the data show. Which one is best?${T}`, mcS(s.heads.map(h => opt(h[1], h[0] === "ok", h[2])), () => s.heads.find(h => h[0] === "ok")[2] + " The headline says it in one line."), { m0:null, m1:bOwn({ tab:6, kind:"story", ctx:s.id }, ["head", "num", "graph", "words"], { view:"The infographic" }), key:"by", wide:true });
  const G3 = s.graphs, RR = shuffle(G3.map((g, i) => ({ i, h:g[3] })));
  return item("bg-story", `${s.brief} Choose the best graph for the infographic, then the reason.${T}`, twoS(shuffle(G3.map((g, i) => Object.assign(opt(g[2], g[1] === "best", g[3]), { i }))), function(k){ const i = this.opts[k].i; return { ask:"Why?", opts:RR.map(r => opt(r.h, r.i === i, "That goes with another graph.")) }; }, () => `<b>${G3.find(g => g[1] === "best")[2]}</b>: ${G3.find(g => g[1] === "best")[3]}`), { m0:null, m1:bOwn({ tab:6, kind:"story", ctx:s.id }, ["head", "num", "graph", "words"], { view:"The infographic" }), key:"by", wide:true });
}
  /* =====================================================================
     THE PAPER (tools/data-graphs-quiz/ws/common.js): the two data
     worksheets. The quizzes' question makers (above) give the data, the
     answers and the reasons; this part sets them out on paper: tables,
     graphs from the teaching tools, and axes to draw on that fade from
     Sweet (only the drawing to do) to Spicy (a blank grid).
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "");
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
  /* a graph from the teaching tool; a graph to draw on */
  const gsP = (mq, R, w, o) => mmW(ePic("gs", mq, R, (o || {}).at || "fig", Object.assign({ W:430, H:300, u:13.5, pad:4 }, o || {})), w);
  const dzP = (d, w, o, a) => mmW(dzSVG(d, a, Object.assign({ paper:true }, o || {})), w);
  const dzK = (d, w, o) => dzP(d, w, Object.assign({ key:true, vals:true }, o || {}), dzAns(d));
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
     CLASSIFYING AND DRAWING DATA: the paper's sections
     (tools/data-graphs-quiz/ws/draw.js). The order of the first two data
     tools: the variable and its kind (A, B), what each kind can do (C),
     the question that gives the data (D), which graph (E); then the graphs
     to draw, each on axes that fade from Sweet to Spicy (F to J), a graph
     to check (K), and a full page to plan an infographic (L).
     ===================================================================== */
  const TICK = on => `<span class="tk${on ? " on" : ""}">${on ? "✓" : ""}</span>`;
  const KS4 = ["dis", "con", "ord", "nom"], kindW = k => KNL[k] + (k === "nom" || k === "ord" ? " (categorical)" : " (numerical)");
  /* ---------- A: the variable and its kind ---------- */
  function wVar(level, i, o, used){
    const li = LVI[level], cols = li === 0 ? [["n", "Numerical"], ["c", "Categorical"]] : KS4.map(k => [k, KN[k]]), C = []; if(i === 0) kdUsed = new Set();
    const ks = li === 0 ? shuffle(["dis", "con", "nom", "ord", pick(["dis", "nom"])]) : shuffle(KS4.concat(pick(KS4), li >= 2 ? pick(["nom", "con"]) : []));
    ks.forEach((k, j) => { const c = kdCard(k, li < 2 ? false : li === 2 ? j < 2 ? true : false : j < 4 ? true : null, C.map(x => x.id)) || kdCard(k, null, C.map(x => x.id)); C.push(c); });
    const giveV = li === 0, is = (c, k) => k === c.k || (k === "n" && kdNum(c)) || (k === "c" && !kdNum(c));
    const tbl = key => `<table class="tblP kT"><tr><th class="l">The question asked</th><th class="l">The variable</th>${cols.map(x => `<th>${x[1]}</th>`).join("")}</tr>${C.map((c, j) => `<tr><td class="l">${c.q}</td><td class="l">${giveV || j === 0 ? c.v : key ? `<b class="kA">${c.v}</b>` : ""}</td>${cols.map(x => `<td>${key ? (is(c, x[0]) ? `<b class="kA">✓</b>` : "") : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"var" + C.map(c => c.id).join() }, full:true, ask:giveV ? "Would an average of the answers mean something? Tick numerical or categorical." : "Write the variable, then tick the kind of data. The first variable is done for you.", body:() => tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:C.filter(c => c.tr).map(c => `<b>${c.v}</b>: ${!kdNum(c) && c.r1 ? c.r1 : c.r2}`).join(" ") };
  }
  /* ---------- B: what kind, and why? ---------- */
  function wKind(level, i, o, used){
    const it = freshIt(used, () => kKind(level, level === "sweet" && i % 2 === 1)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok), R = s.B(a).opts;
    return { it, ask:"What kind of data are these, and how do you know?", fig:"", body:() => it.q.slice(it.q.indexOf('<div class="kCard">')), ans:L => circ(s.opts.map(x => x.h)) + (L <= 1 ? bankHTML(R.map(x => x.h), "Reasons to choose from:") + PLINE("Reason:") + wls(1) : PLINE("Reason:") + wls(1)), key:s.opts[a].h, why:s.why() };
  }
  /* ---------- C: one topic, four kinds of data ---------- */
  function wFour(level, i, o, used){
    const T0 = ENG.kd.TOPICS.filter(t => !used.has("C:" + t.id)), t = pick(T0.length ? T0 : ENG.kd.TOPICS), li = LVI[level]; used.add("C:" + t.id);
    const O = shuffle(["nom", "ord", "dis", "con"]), show = li === 0, H = ["Count them", "Put in order", "Find an average", "A value in between"];
    const an = k => t[k][1].map(v => V2(v) + (typeof v === "number" && t[k][2] ? t[k][2] : "")).join(", "), Y = k => { const n = ["nom", "ord", "dis", "con"].indexOf(k); return [true, n >= 1, n >= 2, n >= 3]; };
    const tbl = key => `<table class="tblP kT"><tr><th class="l">The question, and five answers</th><th>Kind of data</th>${H.map(x => `<th class="nr">${x}</th>`).join("")}</tr>${O.map(k => `<tr><td class="l"><b>${t[k][0]}</b><br><span class="sm">${an(k)}</span></td><td>${show ? KNL[k] : key ? `<b class="kA">${KNL[k]}</b>` : ""}</td>${Y(k).map(y => `<td>${key ? (y ? `<b class="kA">✓</b>` : "✗") : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"four" + t.id }, full:true, ask:`The topic is <b>${lc1K(t.t)}</b>. ${show ? "What can we do with each set of answers? Put ✓ or ✗ in every box." : "Name the kind of data each question gives. Then put ✓ or ✗ to show what we can do with the answers."}`, body:() => tbl(false) + (li >= 2 ? PLINE("What do you notice about the ticks?") : ""), bodyKey:tbl(true), ans:() => "", key:"", why:"Each kind can do what the one before it can, and one thing more: nominal, ordinal, discrete, continuous." };
  }
  /* ---------- D: ask for the data you want ---------- */
  function wAsk(level, i, o, used){
    const li = LVI[level];
    if(li <= 1){ const it = freshIt(used, () => kAsk(level)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok); return { it, ask:it.q, fig:"", ans:() => mcHTML(s) + PLINE("Letter:"), key:`<b>${MCLET[a]}</b>&ensp;${s.opts[a].h}`, why:s.why() }; }
    const F = ENG.kd.TOPICS.filter(t => !used.has("D:" + t.id)), t = pick(F.length ? F : ENG.kd.TOPICS), ks = shuffle(KS4).slice(0, 2); used.add("D:" + t.id);
    return { it:{ q:"ask" + t.id }, ask:`You are collecting data about <b>${lc1K(t.t)}</b>. Write a question that gives <b>${KNL[ks[0]]}</b> data, and one that gives <b>${KNL[ks[1]]}</b> data.`, ans:() => ks.map(k => `<div class="mrow ind"><span class="wd">${cap(KNL[k])}:</span><span class="ln"></span></div>` + wls(1)).join(""), key:`For example: ${ks.map(k => `${KNL[k]}, “${t[k][0]}”`).join("; ")}`, why:ks.map(k => `${cap(KNL[k])}: ${KSAY[k]}.`).join(" ") };
  }
  /* ---------- E: which graph, and why? ---------- */
  function wGraph(level, i, o, used){
    const it = freshIt(used, () => kGraph(level)); if(!it) return null; const s = it.steps[0], G = s.opts, d = ENG.kd.DATI[it.m1.mq.ctx], good = G.filter(x => x.ok);
    const R = s.B(0).opts.map(x => x.h);
    return { it, full:G.length > 3 && it.q.includes("lst"), ask:it.q.replace("Choose a graph, then the reason that goes with it.", "Circle a graph, then say why."), fig:"", ans:L => circ(G.map(x => x.h), "Graph:") + (L <= 1 ? bankHTML(R, "Reasons to choose from:") : "") + PLINE("Because") + (L >= 1 ? wls(1) : ""), key:good.map(x => x.h).join(" or "), why:good.map(x => `<b>${x.h}</b>: ${x.why}`).join(" ") };
  }
  /* ---------- the graphs to draw: what is left for the student ---------- */
  const FADE = L => [{}, { nums:"two" }, { noNums:true, noNames:true, noTitle:true, wl:true }, { noNums:true, noNames:true, noTitle:true, noCats:true, noEdges:true, wl:true }][L];
  const SAYD = (g, L) => [`Draw the ${g}.`, `Finish the numbers on the scale, then draw the ${g}.`, `Draw a ${g}. Write the scale, the labels and a title.`, `Draw a ${g}, with everything a graph needs.`][L];
  const tabOf = it => { const a = it.q.search(/<div class="(tabW|lst)">/); return a < 0 ? "" : it.q.slice(a); };
  /* the data first, then the axes under them */
  const drawQ = (tab, f, k) => ({ fig:"", body:L => tab + `<div class="figRow">${f(L)}</div>`, bodyKey:tab + `<div class="figRow">${k()}</div>`, ans:() => "" });
  function noSm(d){ const x = Object.assign({}, d); if(x.small === undefined || x.small === false) delete x.small; return x; }
  /* ---------- F: column graphs and pictograms ---------- */
  function wCol(level, i, o, used){
    const pict = nth(used, "F") % 2 === 1, it = freshIt(used, () => (pict ? bPict : bCol)(level === "medium" && !pict ? "mild" : level)); if(!it) return null; const s = it.steps[0], w = 75;
    if(pict){ const d = Object.assign({}, s.dz, { W:400, H:64 + s.dz.f.length * 44 });
      return { it, ask:L => L >= 2 ? `Draw a pictogram. Choose a key that works, and use a simple shape for the symbol.` : `Draw the pictogram. One symbol stands for ${d.K} ${d.of}. A simple shape will do.`, ...drawQ(tabOf(it), L => dzP(L >= 2 ? Object.assign({}, d, { noKey:true }) : d, w, { slots:L === 0, noTitle:L >= 2, wl:true }), () => dzK(d, w)), ans:L => L >= 2 ? PLINE("One symbol stands for") : "", key:`Key: one symbol stands for ${d.K} ${d.of}`, why:s.why() + " Another key can work as well, if every row uses whole symbols and halves." }; }
    const d = noSm(Object.assign({}, s.dz, { W:400, H:300 }));
    return { it, ask:L => SAYD("column graph", L), ...drawQ(tabOf(it), L => dzP(d, w, FADE(L)), () => dzK(d, w)), key:"", why:`The scale starts at 0 and goes up in equal steps. The columns are the same width, with equal gaps.` };
  }
  /* ---------- G: dot plots and stem-and-leaf plots ---------- */
  const stemP = (d, L, key) => `<div class="stP"><div class="stT">${L < 2 || key ? d.title : `<span class="sm">Title:</span><span class="ln"></span>`}</div>${d.rows.map((r, j) => `<div class="stR"><span class="stS">${L < 2 || key ? d.lo + j : ""}</span><span class="stL">${key ? `<b class="kA">${r.join("&ensp;")}</b>` : ""}</span></div>`).join("")}<div class="stK">${L < 2 || key ? "Key: " + d.key : `<span class="sm">Key:</span><span class="ln"></span>`}</div></div>`;
  function wDot(level, i, o, used){
    const stem = nth(used, "G") % 2 === 1, it = freshIt(used, () => (stem ? bStem : bDot)(stem && level === "sweet" ? "mild" : level)); if(!it) return null; const s = it.steps[0], w = 75, lead = curlyP(it.q.split(". ")[0]);
    if(stem) return { it, ask:L => `${lead}. ${L < 2 ? "Write the leaves in order." : "Draw a stem-and-leaf plot, with the leaves in order, a title and a key."}`, fig:"", body:L => tabOf(it) + stemP(s.dz, L, false), bodyKey:tabOf(it) + stemP(s.dz, 0, true), ans:() => "", key:"", why:s.why() };
    const d = Object.assign({}, s.dz, { W:400, H:210 });
    return { it, ask:L => `${lead}. ${L === 0 ? "Draw a dot for each value." : L === 1 ? "Finish the numbers on the line, then draw the dot plot." : "Draw a dot plot. Write the numbers, a label and a title."}`, ...drawQ(tabOf(it), L => dzP(d, w, L === 0 ? {} : L === 1 ? { nums:"two" } : { noNums:true, noNames:true, noTitle:true, wl:true }), () => dzK(d, w)), key:"", why:s.why() };
  }
  /* ---------- H: histograms, and the polygon from Medium ---------- */
  function wHist(level, i, o, used){
    const li = LVI[level], it = freshIt(used, () => li >= 2 ? bHist(level, true) : bHist(level)); if(!it) return null; const s = it.steps[0], poly = li >= 2, d0 = Object.assign({}, s.dz, { W:430, H:300, k:poly ? "poly" : "hist" }), d = noSm(d0), lead = curlyP(it.q.split(/, in order\. |\. /)[0]), w = 98 * Math.min(1.05, SPC());
    const V0 = it.m1.mq.v.slice().sort((a, b) => a - b), tbl = key => `<table class="tblP kT cl"><tr><th>Class</th><th>Tally</th><th>Frequency</th></tr>${d.f.map((f, j) => `<tr><td>${clsN(d.ed[j], d.ed[j + 1])}</td><td>${key ? tally(f) : ""}</td><td>${key ? `<b class="kA">${f}</b>` : ""}</td></tr>`).join("")}</table>`;
    const given = `<table class="tblP kT cl"><tr><th>Class</th><th>Frequency</th></tr>${d.f.map((f, j) => `<tr><td>${clsN(d.ed[j], d.ed[j + 1])}</td><td><b>${f}</b></td></tr>`).join("")}</table>`;
    const F = L => { const f = Object.assign({}, FADE(L), { noCols:true }); if(L === 2) f.noNames = false; return f; };
    return { it, full:true, side:true, cc:"wsH", ask:L => `${lead}${poly ? ". Count the values in each class. Then draw the histogram, and its frequency polygon in another colour." : `. ${L === 0 ? "Draw the histogram." : "Finish the scale, then draw the histogram."}`}`, body:() => (poly ? listT(V0) + tbl(false) : given), bodyKey:poly ? tbl(true) : given, fig:L => dzP(d, w, F(L)), figKey:() => dzK(d, w), ans:() => "", key:"", why:`The columns touch, because the classes have no gaps between them.${poly ? " Each point of the polygon is above the middle of a class, and the line comes down to 0 half a class past each end." : ""}` };
  }
  /* ---------- I: line graphs ---------- */
  function wLine(level, i, o, used){
    const it = freshIt(used, () => bLine(level)); if(!it) return null; const s = it.steps[0], d = Object.assign({}, s.dz, { W:620, H:300 }), w = 150 * Math.min(1.1, SPC()), miss = d.f.indexOf(null), lead = curlyP(it.q.split(/ Plot each/)[0]);
    return { it, full:true, cc:"wsL", ask:L => `${lead} ${miss >= 0 ? "One reading is missing. " : ""}${SAYD("line graph", L)}`, body:() => tabOf(it), bodyKey:tabOf(it), fig:"", ans:L => `<div class="figRow ind">${dzP(d, w, FADE(L))}</div>` + (miss >= 0 ? PLINE("What can you say about the missing reading?") : ""), key:`<div class="figRow">${dzK(d, w)}</div>`, why:s.why() };
  }
  /* ---------- J: divided bars and sector graphs, at their true size ---------- */
  function wShare(level, i, o, used){
    const bar = nth(used, "J") % 2 === 0, it = freshIt(used, () => (bar ? bBar : bPie)(level)); if(!it) return null; const s = it.steps[0], d0 = s.dz, m = ENG.bg.derive(it.m1.mq), c = m.c, U = bar ? " cm" : "°", tot = bar ? d0.cm : 360, one = dzNum(rd(tot / d0.N, 2)), val = v => dzNum(rd(v * tot / d0.N, 2));
    const d = Object.assign({}, d0, bar ? { W:540, H:86, by:10 } : { W:300, H:272, cy:136 }), w = bar ? d.cm * 10 * 540 / 500 : 300 * 30 / 124, F = v => c.money ? "$" + v : v + (c.un || "");
    const tbl = (key, L) => `<table class="tblP kT cl"><tr><th class="l">${c.x}</th>${d.cats.map(x => `<td><b>${x}</b></td>`).join("")}<th>Total</th></tr><tr><th class="l">${c.money ? "Cost" : c.un ? "Area" : cap(c.of)}</th>${d.f.map(x => `<td>${F(x)}</td>`).join("")}<td>${F(d.N)}</td></tr><tr><th class="l">${bar ? "Length" : "Angle"}</th>${d.f.map((x, j) => `<td>${key ? `<b class="kA">${val(x)}${U}</b>` : L === 0 && j === 0 ? val(x) + U : ""}</td>`).join("")}<td>${key ? `<b class="kA">${tot}${U}</b>` : L <= 1 ? tot + U : ""}</td></tr></table>`;
    const oneL = (key, L) => key ? `<div class="keyAns ind">Each ${c.one}: ${tot}${U} ÷ ${d.N} = ${one}${U}</div>` : L === 0 ? `<div class="hintP ind">Each ${c.one} gets ${tot}${U} ÷ ${d.N} = ${one}${U}.</div>` : L === 1 ? `<div class="ptAns ind"><span class="wt">Each ${c.one} gets ${tot}${U} ÷</span>${BX("w")}<span>=</span>${BX("w")}<span class="wd">${U}</span></div>` : PLINE(`Each ${c.one} gets`, U);
    const pic = () => `<div class="figRow ind sh">${bar ? dzP(d, w, { noTitle:true }) : dzP(d, w, { noTitle:true })}</div>`;
    return { it, full:true, cc:"wsJ", ask:L => bar ? `Complete the table. Then draw the divided bar graph with a ruler: the bar is ${d.cm} cm long.${L >= 2 ? " Give it a title." : ""}` : `Complete the table. Then draw the sector graph with a protractor, starting from the line.${L >= 2 ? " Give it a title." : ""}`, body:L => tbl(false, L) + oneL(false, L), bodyKey:tbl(true) + oneL(true), fig:"", ans:pic, key:`<div class="figRow sh">${dzP(d, w, { key:true, show:true, noTitle:true }, dzAns(d))}</div>`, why:bar ? "The parts touch, and together they make the whole bar." : "The angles add to 360°." };
  }
  /* ---------- K: check a graph ---------- */
  function wCheck(level, i, o, used){
    const li = LVI[level], k = nxt(used, "K" + level, [["flaw", "miss", "scale"], ["flaw", "scale", "miss"], ["edge", "flaw", "scale"], ["flaw", "edge", "scale"]][li]);
    const it = freshIt(used, () => k === "miss" ? bMiss(level) : k === "scale" ? bScale(level) : k === "edge" ? bEdge(level) : bFlaw(level)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok), pic = it.pic ? mmW(it.pic, 75) : "";
    const short = k === "flaw" && s.opts.length <= 5 && s.opts.every(x => stripT(x.h).length < 14);
    return { it, ask:it.q, fig:() => pic, ans:L => (short ? circ(s.opts.map(x => x.h)) : L >= 3 && k !== "scale" && k !== "edge" ? "" : mcHTML(s) + (L < 2 ? `<div class="circ ind">Circle the letter.</div>` : "")) + (L >= 1 ? PLINE(L >= 3 && !short && k !== "scale" && k !== "edge" ? "What is wrong?" : "How do you know?") : ""), key:(short ? "" : `<b>${MCLET[a]}</b>&ensp;`) + s.opts[a].h, why:s.why() };
  }
  /* ---------- L: plan an infographic (a full page) ---------- */
  function wPlan(level, i, o, used){
    const li = LVI[level], F = ENG.bg.STORY.filter(s => !used.has("L:" + s.id)), s = pick(F.length ? F : ENG.bg.STORY), own1 = li === 3; used.add("L:" + s.id);
    const row = (n, h, inner) => `<div class="plB"><div class="plH"><span class="plN">${n}</span>${h}</div>${inner}</div>`, LN = k => `<div class="wl"></div>`.repeat(k);
    const data = own1 ? `<div class="hintP">Use data your group has collected, or data from a source you can name. Say how many, who and when.</div><table class="tblP kT plT">${[0, 1].map(() => `<tr>${"<td></td>".repeat(7)}</tr>`).join("")}</table>` : `<div class="plD">${curlyP(s.ask)}${s.num ? listT(s.v) : freqT(s.x, (s.pre ? s.cats.map(c => s.pre + c) : s.cats), s.y, s.f)}</div>`;
    const Ck = ["The headline is true for these data", "The graph suits the kind of data", "The scale starts at 0, or there is a key", "Every axis or part has a label", "The source is there, with how many", "It would be fair to somebody who disagrees"];
    const ok = s.heads.find(h => h[0] === "ok"), nu = s.nums.find(h => h[0] === "ok"), g = s.graphs.find(x => x[1] === "best");
    const page = `<div class="plan">${row(1, "Who is it for, and what do they need to know?", own1 ? LN(2) : `<div class="plD">${curlyP(s.brief)}</div>` + (li >= 1 ? LN(1) : ""))}${row(2, "The data", data)}<div class="plTwo">${row(3, "The headline: what the data show, in one line", (li === 0 ? `<div class="hintP">“${s.heads.find(h => h[0] === "vague")[1]}” is only a topic. Say what the data show.</div>` : "") + LN(1)).replace('class="plB"', 'class="plB w2"')}${row(4, "The small print: source, how many", LN(1))}</div><div class="plTwo">${row(5, "One number to make big", `<div class="plBig"></div>`)}${row(6, "Which graph, and why?", (li <= 1 ? circ(shuffle(s.graphs.map(x => x[2])), "") : "") + LN(li <= 1 ? 1 : 2)).replace('class="plB"', 'class="plB w2"')}</div>${row(7, "Sketch it: headline, big number, graph, labels", `<div class="plSk"></div>`)}${row(8, "Check it", `<div class="plC">${Ck.map(x => `<div>${TICK(false)}<span>${x}</span></div>`).join("")}</div>`)}</div>`;
    const kH = own1 ? "" : `<div class="keyAns">One way to do it</div><div class="plKey"><div><b>Headline</b> “${ok[1]}” <span class="sm">${ok[2]}</span></div><div><b>Big number</b> ${nu[1]} ${nu[2]}</div><div><b>Graph</b> ${g[2]}. <span class="sm">${g[3]}</span></div><div><b>Not</b> “${s.heads.find(h => h[0] === "no")[1]}”: ${s.heads.find(h => h[0] === "no")[2]}</div><div><b>Source</b> ${s.src} (made-up data)</div></div>`;
    return { it:{ q:"plan" + s.id + own1 }, full:true, cc:"wsPlan", ask:own1 ? "Plan an infographic for data of your own." : "Plan an infographic for these data.", fig:"", body:() => page, bodyKey:own1 ? "" : kH.replace(/^<div class="keyAns">/, '<div class="keyAns">').replace('class="plKey"', 'class="plKey"'), ans:() => "", key:own1 ? "Check it against the six points on the page." : "", why:"" };
  }
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "Name the variable, tick the kind", "Survey questions in a table. Sweet: numerical or categorical. From Mild: write the variable and tick discrete, continuous, ordinal or nominal. From Medium: the ones that fool people, such as postcodes and places in a race.", `How long did you sleep? → hours of sleep, continuous`, "Name the variable and its kind.", wVar, { max:3 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "What kind, and why?", "Five answers to a question: circle the kind of data and give the reason. A bank of reasons at Sweet and Mild.", `S, M, L, XL: ordinal, because the names have an order`, "What kind of data, and why?", wKind),
    T_("C", "#6d28d9", "#f5f3ff", 1, "One topic, four kinds of data", "The same topic asked about four ways. Tick what makes sense for each: count, put in order, average, find a value in between.", `nominal data can be counted, but not averaged`, "One topic, four kinds of data.", wFour, { max:3 }),
    T_("D", "#7c3aed", "#faf5ff", 2, "Ask for the data you want", "Choose the survey question that gives a kind of data. From Medium: write your own questions.", `ordinal: how well did you sleep? badly, OK, well`, "Which question gives the data?", wAsk),
    T_("E", "#be185d", "#fdf2f8", 2, "Which graph, and why?", "A dataset and something we want to know. Circle a graph that answers it and give the reason. Often more than one is right.", `temperature through the day: a line graph, to see the change`, "Which graph, and why?", wGraph),
    T_("F", "#c2410c", "#fff7ed", 2, "Draw a column graph or a pictogram", "Turn about. Sweet: only the drawing. Mild: finish the scale. Medium: write the scale, labels and title. Spicy: a grid and nothing else.", `8 is halfway between the lines for 6 and 10`, "Draw the graph.", wCol),
    T_("G", "#b45309", "#fffbeb", 2, "Draw a dot plot or a stem-and-leaf plot", "Turn about, from a list of values. A value that comes up twice gets two dots, or two leaves.", `4 | 1 3 3 7 : 41, 43, 43, 47`, "Draw a plot that keeps every value.", wDot),
    T_("H", "#0f766e", "#f0fdfa", 1, "Draw a histogram", "Sweet and Mild: from a table of classes. From Medium: tally the values into classes first, then draw the histogram and its frequency polygon.", `150 goes in the class 150 to &lt;160`, "Draw the histogram.", wHist, { max:3 }),
    T_("I", "#0d9488", "#f0fdfa", 1, "Draw a line graph", "Readings over time. From Medium one reading is missing: it keeps its place, but has no point.", `equal times, equal spaces`, "Draw the line graph.", wLine, { max:3 }),
    T_("J", "#15803d", "#f0fdf4", 1, "Draw a divided bar or a sector graph", "Turn about: find the lengths or the angles, then draw with a ruler or a protractor. The bar and the circle print at their true size.", `24 students: each gets 360° ÷ 24 = 15°`, "Share out the whole.", wShare, { max:4, tag:"ruler, protractor", tagCls:"extra" }),
    T_("K", "#dc2626", "#fef2f2", 2, "Check the graph", "What is missing, which part is drawn wrongly, which scale or key works, and which class a value on an edge goes in.", `the scale goes 0, 5, 20: the steps aren’t equal`, "Check the graph.", wCheck),
    T_("L", "#334155", "#f8fafc", 1, "Plan an infographic (a full page)", "The last page, if you want it: who it is for, the headline, one big number, the graph and why, a sketch, the source and six checks. The data are given up to Medium; at Spicy the group brings its own.", `“Only 1 in 8 of our class rides to school”`, "Plan an infographic.", wPlan, { max:2, off:true, tag:"full page", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const W0 = t => `<span class="w">${t}</span>`, d = { k:"col", cats:["Bus", "Car", "Walk", "Bike"], f:[9, 7, 5, 3], step:2, top:10, snap:1, x:"Way of travelling", y:"Number of students", title:"How our class gets to school", W:360, H:240 };
    return `<div class="exStrip">${dzP(d, 58, { vals:true }, d.f)}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">24 students were asked how they get to school. Which way is most common?</span></div>${[["variable", "way of travelling", ""], ["kind", "nominal", "names, and none comes before another"], ["graph", "column graph", "the heights are easy to compare"], ["draw", "scale from 0 in equal steps, labels, title, source", ""]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${r[2] ? W0(" (" + r[2] + ")") : ""}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Classifying and Drawing Data", paper:"Classifying and Drawing Data", code:"Stage 4 · MA4-DAT-C-01",
    types:TYPES, levels:LV_(["two kinds, axes ready", "four kinds, finish the scale", "tricky ones, your own scale and labels", "a blank grid, raw values"]), example,
    yourTurn:turns([
      ["ABCD", "Write four survey questions about your favourite game: one for each kind of data."],
      ["AE", "Find a graph on a cereal box, in a newspaper or in an app. What is the variable, and what kind of data is it?"],
      ["G", "Ask ten people how many screens are in their home. Draw a dot plot of the answers."],
      ["I", "Write down the temperature every hour for one school day, then draw a line graph."],
      ["ABC", "Your shoe size, your postcode, your height, your place in a race: which one makes sense to average? Why?"],
      ["FGHIJK", "Draw a graph with one mistake in it. Swap with a partner and find each other’s mistake."]
    ]),
    api:{ ePic, dzSVG, dzAns, dzP, dzK, dzGeo } });
