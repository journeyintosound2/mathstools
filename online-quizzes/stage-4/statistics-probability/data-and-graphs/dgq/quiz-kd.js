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
