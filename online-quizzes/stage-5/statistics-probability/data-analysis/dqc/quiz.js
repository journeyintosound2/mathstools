/* =====================================================================
   DATA ANALYSIS C — STUDENT QUIZZES (2026-12-17)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/data-c-quiz/parts/*.js + pics.js + the teaching tool's
   engine (tools/tool-shell/src/samples-and-surveys.html), wrapped in a
   factory of its own by tools/data-c-quiz/build.py. Fix the engine in
   the tool, then re-run build.py.

   Three pages, one engine (window.DQC.scope): Samples and Sampling ·
   Surveys and Reports · Mixed (both in turn). Each runs Sweet to Spicy,
   ten questions, MA5-DAT-P-01 (Path).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question
   (Wattleford, its samples, the 100 surveys, the survey question, the
   report or the decision), with Show me ▸ / ◀. Before checking it stops
   short of the answer; after checking it unlocks, and a wrong first
   answer plays it to the end. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: no model at all.

   Answers: a choice, a number (a percentage, a share, a count), or a
   sentence with gaps to choose. Only the FIRST check scores; an empty
   or unfinished check, or a nudge, is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"data-c-mixed-student-quiz", title:"Data Analysis C: Mixed", short:"Mixed", mastery:"data-c-mixed" }, window.DQC || {});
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
const HOOK = { $:id => document.getElementById(id), hide:hideFor, noGrow:true, noAgain:true, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.ss = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";
  /* =====================================================================
     MATHS (DOM-free): a made-up town, its opinions, ways to choose a sample, wording, reports and decisions.
     The Data series' fifth tool (claude/data-series-plan.md), MA5-DAT-P-01 (Path).
     Everything here is made up: the town, its suburbs, its people, the news outlets and the companies.
     ===================================================================== */
  const sum = a => a.reduce((s, x) => s + x, 0);
  const r10 = x => Math.round(x * 1e9) / 1e9;
  const pct = (a, b) => r10(a / b * 100);
  /* a percentage as written: at most 2 decimal places, no trailing zeros */
  const pcS = v => String(Math.round(v * 100) / 100).replace("-", MINUS) + "%";
  const pcEq = (y, n) => { const v = y / n * 100, r = Math.round(v * 100) / 100; return (Math.abs(v - r) < 1e-9 ? "= " : "≈ ") + pcS(v); };
  const pc1 = v => String(Math.round(v * 10) / 10).replace("-", MINUS) + "%";
  const ptsS = v => String(Math.round(Math.abs(v) * 100) / 100);
  const thou = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  /* a seeded random, so a town and its samples can be made again exactly */
  function rng(seed){
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const newSeed = () => 1 + Math.floor(Math.random() * 2e9);

  /* ---------------- the town ---------------- */
  const TOWN = "Wattleford";
  const SUBS = [
    { n:"Creekside", size:110, mix:[.38, .48, .14], ico:"tree" },
    { n:"Old Town", size:100, mix:[.25, .5, .25], ico:"shop" },
    { n:"Hilltop", size:100, mix:[.2, .55, .25], ico:"house" },
    { n:"Seaview", size:90, mix:[.1, .35, .55], ico:"wave" }
  ];
  const NPOP = 400;
  const AGEW = ["12–24", "25–59", "60+"];
  const AGEL = ["12 to 24", "25 to 59", "60 and over"];
  const COLS = 10;
  /* every person: suburb, age group, place on their street (house order), and fixed random numbers for their answers */
  function makeTown(seed){
    const R = rng(seed), people = [], ages = [0, 0, 0];
    SUBS.forEach((sb, s) => {
      const j = () => Math.floor(R() * 7) - 3;
      let y = clamp(Math.round(sb.size * sb.mix[0]) + j(), 5, sb.size - 30);
      let o = clamp(Math.round(sb.size * sb.mix[2]) + j(), 5, sb.size - y - 20);
      const a = sb.size - y - o, list = [].concat(Array(y).fill(0), Array(a).fill(1), Array(o).fill(2));
      for(let i = list.length - 1; i > 0; i--){ const k = Math.floor(R() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
      list.forEach((ag, h) => { people.push({ i:people.length, sb:s, ag, h, u:R(), u2:R(), k1:R() }); ages[ag]++; });
    });
    const ageCount = SUBS.map((_, s) => [0, 1, 2].map(a => people.filter(p => p.sb === s && p.ag === a).length));
    /* the place of each person when the suburb is sorted into age groups */
    SUBS.forEach((_, s) => { [0, 1, 2].forEach(a => { people.filter(p => p.sb === s && p.ag === a).forEach((p, j) => { p.sj = j; }); }); });
    return { seed, people, ages, ageCount, n:people.length };
  }

  /* ---------------- the questions the council asks (all made up) ----------------
     age, sub: the chance of a yes by age group and suburb. site: where a convenience sample is taken (weights by
     suburb, by age group, and for people who would say yes). poll: who answers a self-selected poll (keen side k times
     as likely). Wordings for "What did you ask?": [[…]] marks the words that push. */
  const CTX = [
    { id:"skate", short:"a skate park", q:"Should the council build a skate park in Wattleford?",
      age:[.84, .45, .2], sub:[.06, 0, 0, -.08],
      site:{ t:"outside the skate shop in Creekside on a Saturday morning", short:"the skate shop", sb:0, w:{ sb:[6, 1, .7, .4], ag:[7, 1.2, .4], yes:1.8 } },
      poll:{ t:"an online poll on the council's website", short:"the council's online poll", keen:"no", k:4 },
      lead:"[[Don't you agree]] that Wattleford needs a skate park, [[so young people have somewhere safe to go]]?",
      load:"Should the council spend [[ratepayers' money]] on a [[noisy]] skate park?",
      dbl:"Should the council build a skate park [[and a large car park next to it]]?", dblP:[.4, .55, .6],
      opts:{ ask:"How much do you support the skate park?", c:["Strongly support", "Support", "Somewhat support"] },
      fairOpts:"Do you support a skate park? Yes or no.", nr:"no" },
    { id:"library", short:"later library hours", q:"Should the library stay open until 8 pm on weeknights?",
      age:[.66, .64, .26], sub:[0, .04, .02, -.06],
      site:{ t:"inside the library on a Tuesday morning", short:"the library on a weekday morning", sb:1, w:{ sb:[.8, 3, 1, 1.4], ag:[.3, .6, 6], yes:.6 } },
      poll:{ t:"a reply slip in the library newsletter", short:"the newsletter reply slip", keen:"yes", k:4 },
      lead:"[[Wouldn't later hours help]] students and workers [[who can't come in during the day]]?",
      load:"Should the library [[waste money]] on staff for [[empty]] evening hours?",
      dbl:"Should the library stay open until 8 pm [[and start charging to borrow books]]?", dblP:[.15, .2, .25],
      opts:{ ask:"How useful would later opening hours be?", c:["Very useful", "Useful", "A little useful"] },
      fairOpts:"Would you like the library to stay open until 8 pm? Yes or no.", nr:"yes" },
    { id:"dogs", short:"dogs off the lead on the beach", q:"Should dogs be allowed off the lead on Seaview Beach before 9 am?",
      age:[.5, .6, .38], sub:[0, 0, .04, .1],
      site:{ t:"on Seaview Beach at 7 am", short:"the beach at 7 am", sb:3, w:{ sb:[.6, .8, 1, 6], ag:[.7, 1.4, 1.4], yes:4 } },
      poll:{ t:"a phone-in on the local radio station", short:"the radio phone-in", keen:"no", k:4 },
      lead:"[[Don't dogs deserve]] [[somewhere to run free]], like Seaview Beach before 9 am?",
      load:"Should [[dangerous dogs]] be [[let loose]] on Seaview Beach before 9 am?",
      dbl:"Should dogs be allowed off the lead on the beach before 9 am [[and in the town park all day]]?", dblP:[.3, .3, .2],
      opts:{ ask:"How happy would you be with dogs off the lead on the beach before 9 am?", c:["Very happy", "Happy", "Fairly happy"] },
      fairOpts:"Should dogs be allowed off the lead on the beach before 9 am? Yes or no.", nr:"no" },
    { id:"bus", short:"a free weekend bus", q:"Should the council run a free bus on weekends?",
      age:[.8, .5, .66], sub:[.04, .06, -.08, 0],
      site:{ t:"at the bus stop in Old Town on a Saturday", short:"the bus stop", sb:1, w:{ sb:[1, 6, .6, 1], ag:[3, .8, 2.4], yes:3 } },
      poll:{ t:"a survey run by a local car club", short:"the car club's survey", keen:"no", k:5 },
      lead:"[[Shouldn't Wattleford have]] a free weekend bus, [[like other towns]]?",
      load:"Should ratepayers be [[forced to pay]] for an [[empty]] weekend bus?",
      dbl:"Should the council run a free bus on weekends [[and raise rates to pay for it]]?", dblP:[.3, .25, .2],
      opts:{ ask:"How helpful would a free weekend bus be?", c:["Very helpful", "Helpful", "A bit helpful"] },
      fairOpts:"Should the council run a free bus on weekends? Yes or no.", nr:"yes" },
    { id:"pool", short:"a heated pool", q:"Should the town pool be heated so it can open all winter?",
      age:[.7, .5, .48], sub:[.06, 0, .02, -.06],
      site:{ t:"at the pool on a hot summer afternoon", short:"the pool in summer", sb:0, w:{ sb:[3, 1, 1, .6], ag:[4, 1.2, .5], yes:3 } },
      poll:{ t:"an online poll in a ratepayers' newsletter", short:"the ratepayers' poll", keen:"no", k:4 },
      lead:"[[Wouldn't a heated pool]] [[keep Wattleford healthy]] all year round?",
      load:"Should the council [[pour money into]] heating a pool [[hardly anyone uses]] in winter?",
      dbl:"Should the pool be heated [[and close an hour earlier each day]]?", dblP:[.25, .3, .35],
      opts:{ ask:"How much would you like a heated pool?", c:["A lot", "Quite a bit", "A little"] },
      fairOpts:"Should the town pool be heated so it can open all winter? Yes or no.", nr:"no" },
    { id:"park", short:"two-hour parking", q:"Should parking in the main street be limited to two hours?",
      age:[.36, .44, .6], sub:[0, -.1, .04, .08],
      site:{ t:"outside the shops in the main street", short:"the main-street shops", sb:1, w:{ sb:[.6, 6, .8, .8], ag:[.8, 3, 1], yes:.35 } },
      poll:{ t:"a poll on a residents' group website", short:"the residents' group poll", keen:"yes", k:4 },
      lead:"[[Don't you think]] two-hour parking [[would make it easier to find a park]]?",
      load:"Should the council [[punish shoppers]] with [[strict]] two-hour parking?",
      dbl:"Should parking be limited to two hours [[and cost $3 an hour]]?", dblP:[.15, .15, .2],
      opts:{ ask:"How much do you like two-hour parking?", c:["Love it", "Like it", "Quite like it"] },
      fairOpts:"Should parking in the main street be limited to two hours? Yes or no.", nr:"yes" }
  ];
  const ctxOf = id => CTX.find(c => c.id === id) || CTX[0];
  const plainW = s => String(s).replace(/\[\[|\]\]/g, "");

  /* ---------------- answers ---------------- */
  const pYes = (c, p) => clamp(c.age[p.ag] + c.sub[p.sb], .04, .96);
  /* the same person answers every wording: their fixed random number u is compared with a chance that the words push */
  function says(c, p, how){
    let q = pYes(c, p);
    if(how === "lead") q = q + .42 * (1 - q);
    else if(how === "load") q = q * .5;
    else if(how === "dbl") return p.u < q && p.u2 < c.dblP[p.ag];
    return p.u < q;
  }
  function countYes(T, c, idx, how){ let y = 0; idx.forEach(i => { if(says(c, T.people[i], how || "fair")) y++; }); return y; }
  function townTruth(T, c){ const y = T.people.filter(p => says(c, p, "fair")).length; return { y, n:T.n, pc:pct(y, T.n) }; }

  /* ---------------- choosing a sample ---------------- */
  const METH = {
    random:{ n:"Simple random", t:"a simple random sample", fair:true, how:"a computer picks people at random: everyone has the same chance" },
    system:{ n:"Systematic", t:"a systematic sample", fair:true, how:"every kth person on the council's list, from a random start" },
    strat:{ n:"Stratified", t:"a stratified sample", fair:true, how:"each age group gets its share, chosen at random inside the group" },
    conv:{ n:"Convenience", t:"a convenience sample", fair:false, how:"the people who are easiest to reach" },
    self:{ n:"Self-selected", t:"a self-selected sample", fair:false, how:"the people who choose to answer" }
  };
  const METHS = ["random", "system", "strat", "conv", "self"];
  /* shares in proportion, rounded so they add up (the biggest remainders get the extra ones) */
  function allocate(n, sizes){
    const N = sum(sizes), raw = sizes.map(s => r10(n * s / N)), out = raw.map(Math.floor);
    const left = n - sum(out), ord = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for(let j = 0; j < left; j++) out[ord[j][1]]++;
    return { raw, out };
  }
  const wConv = (c, p) => c.site.w.sb[p.sb] * c.site.w.ag[p.ag] * (says(c, p, "fair") ? c.site.w.yes : 1);
  const wSelf = (c, p) => (says(c, p, "fair") === (c.poll.keen === "yes")) ? c.poll.k : 1;
  /* a sample of n from the town: the people (in the order they were chosen) and what the method needs to show */
  function sampleOf(T, c, meth, n, seed){
    const R = rng(seed), P = T.people;
    if(meth === "random"){
      const idx = P.map(p => p.i);
      for(let i = 0; i < n; i++){ const j = i + Math.floor(R() * (idx.length - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      return { idx:idx.slice(0, n), nums:idx.slice(0, n).map(i => i + 1) };
    }
    if(meth === "system"){
      const k = T.n / n, start = 1 + Math.floor(R() * k), idx = [];
      for(let j = 0; j < n; j++) idx.push(start - 1 + j * k);
      return { idx, k, start };
    }
    if(meth === "strat"){
      const A = allocate(n, T.ages), idx = [], per = [];
      [0, 1, 2].forEach(a => {
        const g = P.filter(p => p.ag === a).map(p => p.i);
        for(let i = 0; i < A.out[a]; i++){ const j = i + Math.floor(R() * (g.length - i)); [g[i], g[j]] = [g[j], g[i]]; }
        per.push(g.slice(0, A.out[a])); idx.push(...g.slice(0, A.out[a]));
      });
      return { idx, alloc:A, per };
    }
    /* convenience and self-selected: the first n to walk past, or to answer (weighted, without replacement) */
    const wf = meth === "conv" ? p => wConv(c, p) : p => wSelf(c, p);
    const keys = P.map(p => [Math.pow(R(), 1 / wf(p)), p.i]).sort((a, b) => b[0] - a[0]);
    return { idx:keys.slice(0, n).map(x => x[1]) };
  }
  /* many samples at once (How many?): the percentage who said yes in each */
  function sims(T, c, meth, n, count, seed){
    const R = rng(seed), P = T.people, yes = P.map(p => says(c, p, "fair") ? 1 : 0), out = [];
    if(meth === "random"){
      const idx = P.map(p => p.i);
      for(let s = 0; s < count; s++){
        let y = 0;
        for(let i = 0; i < n; i++){ const j = i + Math.floor(R() * (idx.length - i)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; y += yes[idx[i]]; }
        out.push(pct(y, n));
      }
      return out;
    }
    const W = P.map(p => meth === "conv" ? wConv(c, p) : wSelf(c, p));
    for(let s = 0; s < count; s++){
      const keys = W.map((w, i) => [Math.pow(R(), 1 / w), i]).sort((a, b) => b[0] - a[0]);
      let y = 0; for(let i = 0; i < n; i++) y += yes[keys[i][1]];
      out.push(pct(y, n));
    }
    return out;
  }
  /* the middle 90 of 100 values */
  function mid90(vals){ const v = vals.slice().sort((a, b) => a - b), lo = Math.floor(v.length * .05), hi = v.length - 1 - lo; return [v[lo], v[hi]]; }
  /* the age mix of a sample */
  const ageMix = (T, idx) => [0, 1, 2].map(a => idx.filter(i => T.people[i].ag === a).length);

  /* ---------------- non-response: a letter to 100 homes ---------------- */
  function nonResponse(T, c, seed){
    const R = rng(seed), idx = T.people.map(p => p.i);
    for(let i = 0; i < 100; i++){ const j = i + Math.floor(R() * (idx.length - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const inv = idx.slice(0, 100), keen = c.nr === "yes";
    const rep = inv.filter(i => { const p = T.people[i], s = says(c, p, "fair"); return p.k1 < (s === keen ? .52 : .15); });
    return { inv, rep };
  }

  /* ---------------- census or sample? (situations to sort; made up) ---------------- */
  const SITS = [
    { t:"A teacher asks every student in a class of 26 how they get to school.", a:"census", why:"26 people: quick and easy to ask everyone." },
    { t:"A factory checks how long its batteries last. Testing a battery uses it up.", a:"sample", why:"Testing destroys the battery: test some, or there would be none left to sell." },
    { t:"The council wants to know what 40,000 residents think about a new pool, by Friday.", a:"sample", why:"Far too many people to ask in time." },
    { t:"The national census counts every person in Australia every five years.", a:"census", why:"It is meant to count everyone, so it asks everyone." },
    { t:"A café owner wants to know if customers like the new menu.", a:"sample", why:"Ask some customers: asking every one is slow and the answer would hardly change." },
    { t:"A school checks that every student going on an excursion has a signed note.", a:"census", why:"Every note matters: one missing note is a problem." },
    { t:"A biscuit company checks that its biscuits taste right.", a:"sample", why:"Tasting uses the biscuit up." },
    { t:"A sports club asks all 18 committee members which night suits them for meetings.", a:"census", why:"Only 18 people, and every one of them must be able to come." },
    { t:"A doctor checks a patient's blood for iron.", a:"sample", why:"A small sample of blood tells the doctor about all of it." },
    { t:"A TV network estimates how many households watched a show.", a:"sample", why:"Millions of households: a sample of them is used." },
    { t:"A car maker crash-tests its new model to see how safe it is.", a:"sample", why:"A crash test wrecks the car: test a few, or there would be none to sell." },
    { t:"A teacher marks every student's test paper.", a:"census", why:"Every student's mark matters, so every paper is marked." },
    { t:"Lifeguards test the water at a beach for bacteria.", a:"sample", why:"Nobody can test all the water: a few bottles from different spots tell them about all of it." },
    { t:"A school marks the roll to see who is away today.", a:"census", why:"Every student must be accounted for, so every name is checked." },
    { t:"A polling company estimates how a whole state will vote at the next election.", a:"sample", why:"Millions of voters: a few thousand, chosen carefully, are asked." },
    { t:"An orchard checks how sweet its apples are before picking.", a:"sample", why:"Checking an apple means cutting it open: check some, and sell the rest." },
    { t:"A council counts the trees in a small park that have a disease.", a:"census", why:"Only a few dozen trees, and every sick tree needs treating: check them all." }
  ];
  const NAMES = [
    { t:"A school asks 30 of its 600 students about the canteen.", pop:"the 600 students at the school", smp:"the 30 students asked", other:"the canteen" },
    { t:"A council phones 200 of the town's 9,000 households about bin collection.", pop:"the 9,000 households in the town", smp:"the 200 households phoned", other:"the bin collection" },
    { t:"A farmer weighs 25 of the 480 lambs born this spring.", pop:"the 480 lambs born this spring", smp:"the 25 lambs weighed", other:"the farmer" },
    { t:"A gym asks 50 of its 1,200 members about opening hours.", pop:"the 1,200 members of the gym", smp:"the 50 members asked", other:"the opening hours" },
    { t:"A library asks 80 of its 2,500 borrowers about late fees.", pop:"the 2,500 borrowers of the library", smp:"the 80 borrowers asked", other:"the late fees" },
    { t:"A cricket club asks 15 of its 140 juniors about training times.", pop:"the 140 juniors at the club", smp:"the 15 juniors asked", other:"the training times" },
    { t:"A scientist measures 40 of the 1,500 turtles that nest on a beach.", pop:"the 1,500 turtles that nest there", smp:"the 40 turtles measured", other:"the beach" },
    { t:"A bakery weighs 20 of the 960 loaves it baked today.", pop:"the 960 loaves baked today", smp:"the 20 loaves weighed", other:"the bakery" }
  ];

  /* ---------------- reports in the media (all made up) ----------------
     body: [key:text] marks the part of the report the checklist looks at. */
  const CHECK = [["who", "Who was asked?"], ["many", "How many?"], ["how", "How were they chosen?"], ["ask", "What exactly was asked?"], ["paid", "Who paid for it?"], ["graph", "Does the graph mislead?"], ["head", "Does the headline match the numbers?"]];
  const CSTEP = { c1:["who", "many"], c2:["how"], c3:["ask", "paid"], c4:["graph", "head"] };
  const REPORTS = {
    poll:{ outlet:"The Wattleford Weekly", tag:"Online poll", head:"Town says NO to skate park!",
      body:"[who:Readers of our website] voted in [how:our online poll] last week, and [num:78% voted against] the skate park. [many:312 people voted.] [ask:The poll asked: “Should the council waste money on a skate park?”]",
      graph:{ type:"bar", cats:["Against", "For"], vals:[78, 22], unit:"% of votes", y0:0 },
      check:{ who:["bad", "Readers who chose to vote: not the people of Wattleford."], many:["ok", "312 is plenty of answers, but more answers can't fix a biased way of choosing."],
        how:["bad", "Self-selected: people with strong views vote, and some may vote twice."], ask:["bad", "Loaded words: “waste money”."],
        paid:["ok", "The newspaper ran it; it isn't selling anything."], graph:["ok", "The bars start at 0."], head:["bad", "“Town says” claims the whole town, but only voters answered."] },
      fix:{ head:"Online voters mostly against skate park", note:"Say who answered and how. A self-selected poll with a loaded question can't tell us what the town thinks." },
      flaw:"the people chose themselves" },
    axis:{ outlet:"Coastline News", tag:"Police figures", head:"Burglaries SOAR in Wattleford!",
      body:"Police figures show [num:56 burglaries in 2025, up from 52 in 2024]. [who:The figures count every burglary reported to police] in the town.",
      graph:{ type:"bar", cats:["2024", "2025"], vals:[52, 56], unit:"burglaries reported", y0:50 },
      check:{ who:["ok", "Every reported burglary: police records, not a survey."], many:["ok", "All of them were counted."], how:["ok", "Records of reports (burglaries nobody reported aren't in them)."],
        ask:["unk", "No question was asked: these are records."], paid:["ok", "Police figures."], graph:["bad", "The scale starts at 50, so the 2025 bar looks three times as tall."], head:["bad", "“Soar”: 52 to 56 is a rise of 4, about 8%."] },
      fix:{ head:"Burglaries up slightly: 56, up from 52", y0:0, note:"From 52 to 56 is an increase of 4, about 8%. Drawn from 0, the bars are nearly the same height." },
      flaw:"the graph's scale doesn't start at 0" },
    pict:{ outlet:"Harbour FM news", tag:"Wharf records", head:"Fish catch DOUBLES at Wattleford wharf!",
      body:"Fishing boats landed [num:20 tonnes of fish this year, up from 10 tonnes] last year. [who:Every boat's catch is weighed at the wharf.]",
      graph:{ type:"pict", cats:["Last year", "This year"], vals:[10, 20], unit:"tonnes" },
      check:{ who:["ok", "Every boat's catch: records, not a survey."], many:["ok", "All of the catch was weighed."], how:["ok", "Weighed at the wharf."],
        ask:["unk", "No question was asked."], paid:["ok", "No one is selling anything."], graph:["bad", "The fish is twice as tall AND twice as wide, so it looks four times as big."], head:["ok", "10 to 20 tonnes really is double."] },
      fix:{ head:"Fish catch doubles at the wharf", bars:true, note:"The headline is right; the picture isn't. Bars (or two fish the same size, one for each 10 tonnes) show double honestly." },
      flaw:"the picture makes the change look bigger" },
    head:{ outlet:"The Wattleford Weekly", tag:"Survey", head:"MOST of the town wants a free bus!",
      body:"[how:A random sample] of [many:200 residents] was asked [ask:“Should the council run a free bus on weekends?”] [num:52% said yes and 48% said no].",
      graph:{ type:"bar", cats:["Yes", "No"], vals:[52, 48], unit:"% of residents asked", y0:0 },
      check:{ who:["ok", "Residents of the town."], many:["ok", "200 people: a good-sized sample."], how:["ok", "A random sample: everyone had the same chance."],
        ask:["ok", "A fair question."], paid:["unk", "The report doesn't say who paid for the survey."], graph:["ok", "The bars start at 0."],
        head:["bad", "52% is only just over half, and a sample of 200 can easily be a few points out: the town could be split."] },
      fix:{ head:"Town split on a free weekend bus: 52% for, 48% against", note:"A random sample of 200 can be a few percentage points out either way, so 52% doesn't show that most of the town wants it." },
      flaw:"the headline says more than the numbers" },
    paid:{ outlet:"Daily Byte", tag:"Online", head:"9 out of 10 dogs prefer Chompy Chow!",
      body:"[who:Dogs at a Chompy Chow open day] were offered two bowls, and [num:9 of the] [many:10 dogs] went to the Chompy Chow bowl first. [how:Owners brought their dogs along on the day.] [paid:The test was run by Chompy Chow.]",
      graph:{ type:"bar", cats:["Chompy Chow", "Other food"], vals:[9, 1], unit:"dogs", y0:0 },
      check:{ who:["bad", "Dogs at the company's own open day: not dogs in general."], many:["bad", "Only 10 dogs: one dog changes the result by 10 percentage points."],
        how:["bad", "A convenience sample: whoever came along."], ask:["unk", "We don't know which bowl was nearer, or what was in the other one."],
        paid:["bad", "The company that sells the food ran the test."], graph:["ok", "The bars start at 0."], head:["bad", "“9 out of 10 dogs” sounds like dogs in general, not 9 dogs at an open day."] },
      fix:{ head:"9 of 10 dogs at a company open day chose its food first", note:"A small convenience sample, run by the company that sells the food: it doesn't tell us what dogs in general prefer." },
      flaw:"the company that sells it ran the test" }
  };
  const FLAWS = ["the people chose themselves", "the graph's scale doesn't start at 0", "the picture makes the change look bigger", "the headline says more than the numbers", "the company that sells it ran the test"];

  /* ---------------- deciding with data (governments and companies; all made up) ---------------- */
  const DECIDE = {
    cross:{ t:"Where should the crossing go?", s:"A council decides with data", ask:"The council can afford one new pedestrian crossing. Which road is the most dangerous?",
      cols:["Road", "Crashes in 5 years", "Cars a day"], rows:[["A: Main Street", "12", "12,000"], ["B: School Road", "7", "3,500"], ["C: Beach Road", "5", "2,000"]],
      newCol:"Crashes for every 1,000 cars a day", vals:["1", "2", "2.5"], cats:["A", "B", "C"], cA:{ t:"Crashes in 5 years", v:[12, 7, 5] }, cB:{ t:"Crashes for every 1,000 cars a day", v:[1, 2, 2.5] }, opts:["A", "B", "C"], ok:"C", okRow:2,
      work:[["A: 12 ÷ 12 = 1", "crash for each 1,000 cars a day"], ["B: 7 ÷ 3.5 = 2", ""], ["C: 5 ÷ 2 = 2.5", "the highest"]],
      tipWork:"Main Street has the most crashes, but it also has the most cars. Compare crashes for every 1,000 cars a day: Beach Road is 2.5, Main Street only 1.",
      decide:"Beach Road: the most crashes for each car. Counts favour busy roads; rates compare fairly. The council would also count how many people cross each road, and when.",
      sent:{ pre:"Compare the", opts:["counts", "rates"], ok:"rates", post:": the road with the most crashes is not always the most dangerous." } },
    insure:{ t:"Who should pay the most?", s:"A company decides with data", ask:"An insurer sets a yearly price for each age group of drivers. Which group must pay the most, just to cover the claims?",
      cols:["Drivers", "Claims each year (per 100 drivers)", "Average claim"], rows:[["17–24", "18", "$5,000"], ["25–59", "6", "$4,000"], ["60+", "8", "$3,500"]],
      newCol:"Expected cost for each driver", vals:["$900", "$240", "$280"], cats:["17–24", "25–59", "60+"], cA:{ t:"Claims each year, per 100 drivers", v:[18, 6, 8] }, cB:{ t:"Expected cost for each driver", v:[900, 240, 280], pre:"$" }, opts:["17–24", "25–59", "60+"], ok:"17–24", okRow:0,
      work:[["17–24: 0.18 × $5,000 = $900", "a year for each driver"], ["25–59: 0.06 × $4,000 = $240", ""], ["60+: 0.08 × $3,500 = $280", ""]],
      tipWork:"18 claims for every 100 drivers is a chance of 0.18 of a claim in a year. Chance × average claim = the cost the insurer expects for each driver: $900 for drivers aged 17 to 24.",
      decide:"Drivers aged 17 to 24: at least $900 a year each, just to pay the claims (the insurer adds its costs). These are averages: a careful young driver still pays for the group's risk.",
      sent:{ pre:"The price follows the", opts:["expected cost", "number of drivers"], ok:"expected cost", post:": the chance of a claim × the average claim." } },
    rain:{ t:"Hire the hall?", s:"A school decides with a forecast", ask:"The forecast says a 70% chance of rain on the day of the school fete. Hire the hall for $300, or stay outdoors and risk losing $1,000 of food and rides if it rains?",
      cols:["Choice", "If it rains", "If it's fine"], rows:[["Hire the hall", "$300", "$300"], ["Stay outdoors", "$1,000", "$0"]],
      newCol:"Expected cost", vals:["$300", "$700"], cats:["Hall", "Outdoors"], cB:{ t:"Expected cost", v:[300, 700], pre:"$" }, opts:["Hire the hall", "Stay outdoors"], ok:"Hire the hall", okRow:0,
      work:[["70% chance:", "on days like this, it rained about 7 times in 10"], ["Outdoors: 0.7 × $1,000 = $700", "expected loss"], ["Hall: $300", "for certain"]],
      tipWork:"A 70% chance means that on days with forecasts like this, it rained about 7 times in 10. Outdoors, the expected loss is 0.7 × $1,000 = $700: more than the $300 hall.",
      decide:"Hire the hall. It might stay fine (a 30% chance), and then the $300 wasn't needed; but fete after fete, hiring the hall costs less.",
      sent:{ pre:"$700 is more than $300, so", opts:["hire the hall", "stay outdoors"], ok:"hire the hall", post:"." } },
    recall:{ t:"Recall the helmets?", s:"A company decides from a sample", ask:"A company made 20,000 bike helmets. It tested 50 of them, and 2 failed the safety test. What should it do?",
      cols:["Batch", "Tested", "Failed"], rows:[["20,000 helmets", "50", "2"]],
      newCol:"Estimate for the batch", vals:["about 800 faulty"], cats:["1%", "4%", "13%"], cB:{ t:"Unsafe helmets in the batch, if the real rate is …", v:[200, 800, 2600] }, opts:["Recall them all", "Test more first", "Do nothing"], ok:"Recall them all", okRow:0,
      work:[["2 of 50 = 4%", "failed"], ["4% of 20,000 = 800", "helmets, about"], ["Small sample:", "the real rate could be from about 1% to 13%"], ["1% of 20,000 = 200", "even then, 200 unsafe helmets"]],
      tipWork:"2 of 50 is 4%, and 4% of 20,000 is about 800 helmets. A sample of 50 wobbles: the real rate could be anywhere from about 1% to 13%. Even at 1%, that is 200 unsafe helmets.",
      decide:"Recall them. Testing more would make the estimate better, but people are wearing the helmets now, and even the smallest likely number is 200 unsafe helmets.",
      sent:{ pre:"Even the smallest likely rate gives", opts:["about 200 unsafe helmets", "no unsafe helmets"], ok:"about 200 unsafe helmets", post:", so recall them." } }
  };

  /* ---------------- questions ---------------- */
  const KINDS = {
    1:[["mix", "Mixed"], ["town", "Ask the town: census and sample"], ["which", "Census or sample? Population and sample"]],
    2:[["mix", "Mixed"], ["random", "Simple random"], ["system", "Systematic"], ["strat", "Stratified"], ["conv", "Convenience"], ["self", "Self-selected (a poll)"]],
    3:[["mix", "Mixed"], ["conv", "Random, then a convenience sample"], ["self", "Random, then a self-selected poll"], ["random", "Random samples only"]],
    4:[["mix", "Mixed"], ["lead", "A leading question"], ["load", "Loaded words"], ["dbl", "Two questions in one"], ["opts", "Missing choices"], ["nr", "Who didn't answer"]],
    5:[["mix", "Mixed"], ["poll", "An online poll"], ["axis", "A graph's scale"], ["pict", "A picture graph"], ["head", "The headline"], ["paid", "Who paid?"], ["decide", "Deciding with data"]]
  };
  function makeQ(tab, kind, o){
    o = o || {};
    const list = KINDS[tab].map(k => k[0]).filter(k => k !== "mix");
    let k = kind === "mix" || !list.includes(kind) ? pick(list) : kind;
    const q = { tab, kind:k, seed:o.seed || newSeed(), ss:o.ss || newSeed(), n:o.n || 40, ctx:o.ctx && o.ctx !== "mix" ? o.ctx : pick(CTX).id };
    if(tab === 1 && k === "which"){ q.sits = shuffle(SITS.map((_, i) => i)).slice(0, 5); q.name = Math.floor(Math.random() * NAMES.length); }
    if(tab === 2) q.meth = k;
    if(tab === 4 && k === "opts") q.n = Math.max(40, q.n);
    if(tab === 5){ if(k === "decide") q.dec = o.dec || pick(Object.keys(DECIDE)); else q.rep = k; }
    return q;
  }
  function derive(q){
    const R = { q };
    if(q.tab === 5){
      if(q.kind === "decide") R.D = DECIDE[q.dec]; else R.rp = REPORTS[q.rep];
      return R;
    }
    if(q.tab === 1 && q.kind === "which"){ R.sits = q.sits.map(i => SITS[i]); R.nm = NAMES[q.name]; return R; }
    const T = makeTown(q.seed), c = ctxOf(q.ctx);
    R.T = T; R.c = c; R.tr = townTruth(T, c); R.n = q.n;
    if(q.tab === 1){ R.S = sampleOf(T, c, "random", q.n, q.ss); R.y = countYes(T, c, R.S.idx); R.pc = pct(R.y, q.n); }
    if(q.tab === 2){
      R.S = sampleOf(T, c, q.meth, q.n, q.ss); R.y = countYes(T, c, R.S.idx); R.pc = pct(R.y, q.n);
      R.mix = ageMix(T, R.S.idx); R.off = r10(R.pc - R.tr.pc);
    }
    if(q.tab === 3){
      R.sizes = [10, 40, 160];
      R.runs = R.sizes.map((n, j) => sims(T, c, "random", n, 100, q.ss + j * 7919));
      R.first = R.sizes.map((n, j) => sampleOf(T, c, "random", n, q.ss + 31 + j));
      /* the first dot in each row is the sample drawn on the little town */
      R.first.forEach((F, j) => { R.runs[j][0] = pct(countYes(T, c, F.idx), R.sizes[j]); });
      R.m90 = R.runs.map(mid90);
      R.bias = q.kind === "random" ? null : q.kind;
      if(R.bias){ R.brun = sims(T, c, R.bias, 160, 100, q.ss + 4999); R.bfirst = sampleOf(T, c, R.bias, 160, q.ss + 77); R.brun[0] = pct(countYes(T, c, R.bfirst.idx), 160); R.bm90 = mid90(R.brun); }
    }
    if(q.tab === 4){
      if(q.kind === "nr"){
        R.NR = nonResponse(T, c, q.ss);
        R.ry = countYes(T, c, R.NR.rep); R.rpc = pct(R.ry, R.NR.rep.length);
        R.ay = countYes(T, c, R.NR.inv); R.apc = pct(R.ay, 100);
      } else {
        R.S = sampleOf(T, c, "random", q.n, q.ss);
        R.fy = countYes(T, c, R.S.idx); R.fpc = pct(R.fy, q.n);
        if(q.kind === "opts"){ R.by = q.n; R.bpc = 100; }
        else { R.by = countYes(T, c, R.S.idx, q.kind); R.bpc = pct(R.by, q.n); }
        R.wording = q.kind === "opts" ? c.opts.ask : c[q.kind];
      }
    }
    return R;
  }
  /* a question is kept only if it teaches what it is for */
  function okQ(q){
    if(q.tab === 5 || (q.tab === 1 && q.kind === "which")) return { ok:true };
    const R = derive(q);
    if(q.tab === 1){ if(R.tr.pc < 25 || R.tr.pc > 75) return { ok:false, why:"the town is too one-sided" }; if(Math.abs(R.pc - R.tr.pc) > 9) return { ok:false, why:"the first sample is unusually far off" }; }
    if(q.tab === 2){
      if(R.tr.pc < 25 || R.tr.pc > 75) return { ok:false, why:"the town is too one-sided" };
      if(!METH[q.meth].fair && Math.abs(R.off) < 15) return { ok:false, why:"this biased sample happens to be close" };
    }
    if(q.tab === 3){
      if(R.tr.pc < 25 || R.tr.pc > 75) return { ok:false, why:"the town is too one-sided" };
      if(R.bias && Math.abs((R.bm90[0] + R.bm90[1]) / 2 - R.tr.pc) < 16) return { ok:false, why:"the biased method is too close" };
    }
    if(q.tab === 4){
      if(R.tr.pc < 25 || R.tr.pc > 75) return { ok:false, why:"the town is too one-sided" };
      if(q.kind === "nr"){ if(Math.abs(R.rpc - R.apc) < 12 || R.NR.rep.length < 22 || R.NR.rep.length > 45) return { ok:false, why:"the replies happen to match" }; }
      else if(q.kind !== "opts" && Math.abs(R.bpc - R.fpc) < 12) return { ok:false, why:"the wording made too little difference" };
    }
    return { ok:true };
  }
  const qSig = q => [q.tab, q.kind, q.ctx, q.meth, q.rep, q.dec, (q.sits || []).join(".")].join("|");

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", ctx:"mix", size:40, pred:true, cost:true, early:false, sent:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, picks:[], tv:[], hist:{}, chip:null, rev:0 };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  let qKey = 0;
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- words ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (a, b) => `<span class="fr sm"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const mins = m => m < 120 ? `${m} minutes` : `about ${Math.round(m / 60)} hours`;
  const PART = { 20:"a twentieth", 40:"a tenth", 80:"a fifth" };
  const markW = (s, on) => String(s).replace(/\[\[(.*?)\]\]/g, (m, a) => on ? `<mark>${a}</mark>` : a);
  const marksOf = s => (String(s).match(/\[\[(.*?)\]\]/g) || []).map(m => m.slice(2, -2));
  const qt = s => `“${s}”`;
  const andList = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const histKey = () => S.q ? `${S.q.seed}|${S.q.ctx}|${S.q.n}` : "";
  const WRONG = {
    lead:["A leading question", m => `${qt(m[0])} tells people which answer is wanted, and ${qt(m[1] || m[0])} gives a reason for one side only.`],
    load:["Loaded words", m => `${andList(m.map(qt))} make a yes sound bad before anyone answers.`],
    dbl:["Two questions in one", (m, c) => `It asks about two things. Someone who wants ${c.short} but not ${m[0].replace(/^and /, "")} can't answer it honestly.`],
    opts:["Missing choices", (m, c) => `${andList(c.opts.c.map(qt))}: every choice means yes. There is no way to say no.`]
  };
  const CONC = { lead:"A leading question pushes people towards yes.", load:"Loaded words push people towards no.", dbl:"Two questions in one: nobody can tell what a yes or a no meant.", opts:"With no way to say no, the result tells us nothing." };
  /* a guess for the whole town (tab 1) */
  const GBAND = [["a", "Under 30%", 0, 30], ["b", "30% to 50%", 30, 50], ["c", "50% to 70%", 50, 70], ["d", "Over 70%", 70, 101]];

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], pred = S.set.pred;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", q.tab === 5 ? (q.kind === "decide" ? "The decision" : "The report") : "The question", "");
    /* ---------- tab 5 ---------- */
    if(q.tab === 5 && q.kind === "decide"){
      const D = R.D;
      add("data", "The data", "Read the table. What does each column tell us?", { dur:900 });
      if(pred) add("guess", "Predict first", "What would you decide? Choose one.", { live:true });
      add("work", "Work it out", D.tipWork, { dur:1400, dyn:"dwork", w:[].concat(...D.work.map(([a, b]) => [{ h:NUM(a) }].concat(b ? [{ note:b }] : []))) });
      add("decide", "The decision", D.decide, { dur:1000, w:[{ note:`decision: ${D.ok}` }] });
      if(S.set.sent) sayStep(add, "Data helps a decision; say what the numbers can't tell us too.");
      return finish(st);
    }
    if(q.tab === 5){
      const rp = R.rp;
      add("rep", "The report", `${rp.outlet}: read the headline, the report and the graph.`, { dur:1000 });
      if(pred) add("guess", "Predict first", "Do you trust this report?", { live:true });
      const cs = (id, t) => {
        const keys = CSTEP[id];
        add(id, t, keys.map(k2 => rp.check[k2][1]).join(" "), { dur:900, dyn:id, w:keys.map(k2 => ({ chk:k2 })) });
      };
      cs("c1", "Who, and how many?"); cs("c2", "How were they chosen?"); cs("c3", "What was asked? Who paid?"); cs("c4", "The graph and the headline");
      add("fix", "A fairer report", rp.fix.note, { dur:1300, w:[{ note:`a fairer headline: ${rp.fix.head}` }] });
      if(S.set.sent) sayStep(add, "Always ask: who, how many, how chosen, what was asked, who paid.");
      return finish(st);
    }
    /* ---------- tab 1: census or sample? (sorting) ---------- */
    if(q.tab === 1 && q.kind === "which"){
      const nm = R.nm;
      add("sort", "Census or sample?", "For each one: ask everyone (a census) or just some (a sample)? Click to choose.", { live:true });
      add("check", "Check each one", "Why each one is a census or a sample.", { dur:900, dyn:"check", w:R.sits.map((s2, j) => ({ note:`${j + 1}. ${s2.a}: ${s2.why}` })) });
      add("name", "Population and sample", `${nm.t} Click each gap to choose.`, { live:true });
      add("named", "The population and the sample", `The population is everyone the question is about: ${nm.pop}. The sample is the people who were actually asked: ${nm.smp}.`,
        { dur:900, dyn:"named", w:[{ note:`population: ${nm.pop}` }, { note:`sample: ${nm.smp}` }] });
      return finish(st);
    }
    const T = R.T, c = R.c, tr = R.tr, n = R.n;
    const popW = { note:`population: the ${NPOP} people of ${TOWN} aged 12 and over` };
    /* ---------- tab 1: ask the town ---------- */
    if(q.tab === 1){
      add("pop", "The population", `Everyone in ${TOWN} aged 12 and over: ${NPOP} people in four suburbs. Each icon is one person.`, { dur:1700, w:[popW] });
      if(pred) add("guess", "Predict first", `What percentage of the town will say yes to ${c.short}?`, { live:true });
      add("census", "Ask everyone: a census", `All ${NPOP} answer: ${HIDE("v:ty", tr.y)} say yes, ${HIDE("v:tp", pcS(tr.pc))}. That is the exact answer for the town` + (S.set.cost ? `, but it took ${mins(NPOP * 5)} of asking.` : "."),
        { dur:3400, dyn:"census", w:[{ h:`<span class="wt">census</span>${NUM(`${tr.y} of ${NPOP} ${pcEq(tr.y, NPOP)}`)}` }].concat(S.set.cost ? [{ note:`${NPOP} × 5 minutes: ${mins(NPOP * 5)}` }] : []) });
      add("sample", "Ask some: a sample", `A random sample of ${n}: ${HIDE("v:sy", R.y)} say yes, ${HIDE("v:sp", pcS(R.pc))}.` + (S.set.cost ? ` That took ${mins(n * 5)}.` : ""),
        { dur:2300, w:[{ h:`<span class="wt">sample</span>${NUM(`${R.y} of ${n} ${pcEq(R.y, n)}`)}` }].concat(S.set.cost ? [{ note:`${n} × 5 minutes: ${mins(n * 5)}` }] : []) });
      const d = R.pc - tr.pc;
      add("close", "Close enough?", `The sample is off by ${ptsS(d)} percentage points, for ${PART[n]} of the work. A sample gives an estimate; a census gives the exact answer.`,
        { dur:1100, w:[{ note:`off by ${ptsS(d)} percentage points` }] });
      if(S.set.sent) sayStep(add, "A sample is quicker and cheaper; a census is exact.");
      return finish(st);
    }
    /* ---------- tab 2: how to choose ---------- */
    if(q.tab === 2){
      const m = q.meth, M = METH[m], Q = R.S;
      add("town", "The town", `${NPOP} people in four suburbs; each icon is one person. The council can only ask ${n} of them.`, { dur:1500, w:[popW] });
      if(pred) add("guess", "Predict first", `Choosing them by ${M.t.replace(/^a /, "")}: will the sample's answer be close to the town's?`, { live:true });
      if(m === "random"){
        const ns = Q.nums.slice(0, 4).join(", ");
        add("draw", "Pick at random", `A computer picks ${n} different numbers from 1 to ${NPOP}: ${ns}, … Every person has the same chance of being chosen.`,
          { dur:2600, w:[{ note:"simple random: everyone has the same chance" }, { h:NUM(`${n} numbers from 1 to ${NPOP}`) }] });
      }
      if(m === "system"){
        const k = Q.k, s0 = Q.start, last = s0 + (n - 1) * k;
        add("list", "The council's list", `Everyone is on the council's list, street by street: number 1 to ${NPOP}.`, { dur:1300, w:[{ note:"systematic: every kth person on a list" }] });
        add("every", `Every ${k}th person`, `${NPOP} ÷ ${n} = ${k}, so take every ${k}th person on the list, from a random start between 1 and ${k}: ${s0}.`,
          { dur:1300, w:[{ h:NUM(`k = ${NPOP} ÷ ${n} = ${k}`) }, { h:`<span class="wt">start</span>${NUM(s0)} <span class="un">(at random, 1 to ${k})</span>` }] });
        add("down", "Down the list", `Numbers ${s0}, ${s0 + k}, ${s0 + 2 * k}, … ${last}: ${n} people, spread right through the list.`,
          { dur:2300, w:[{ h:NUM(`${s0}, ${s0 + k}, ${s0 + 2 * k}, …, ${last}`) }] });
      }
      if(m === "strat"){
        const A = Q.alloc, rounded = A.raw.some(v => Math.abs(v - Math.round(v)) > 1e-9);
        add("ages", "Age groups", `Sort the town into its age groups: ${AGEL[0]}: ${T.ages[0]}, ${AGEL[1]}: ${T.ages[1]}, ${AGEL[2]}: ${T.ages[2]}.`,
          { dur:1900, w:[{ note:"stratified: each group gets its share" }, { h:NUM(`${AGEW[0]}: ${T.ages[0]} · ${AGEW[1]}: ${T.ages[1]} · ${AGEW[2]}: ${T.ages[2]}`) }] });
        add("share", "A fair share for each group", `Each group gets its share of the ${n}: ${n} × (the group ÷ ${NPOP})` + (rounded ? `, rounded so the shares add to ${n}.` : "."),
          { dur:1200, w:[0, 1, 2].map(a => ({ h:`<span class="wt">${AGEW[a]}</span>${NUM(`${n} × `)}${FR(T.ages[a], NPOP)}${NUM(` = ${String(A.raw[a]).replace(/(\.\d{2})\d+$/, "$1")}` + (Math.abs(A.raw[a] - A.out[a]) > 1e-9 ? ` → ${A.out[a]}` : ""))}` }))
            .concat(rounded ? [{ note:`rounded so they add to ${n}` }] : []) });
        add("pickT", "Random in each group", `Pick ${A.out[0]}, ${A.out[1]} and ${A.out[2]} people at random from the three groups.`,
          { dur:2200, w:[{ h:NUM(`${A.out[0]} + ${A.out[1]} + ${A.out[2]} = ${n}`) }] });
      }
      if(m === "conv"){
        add("site", cap(c.site.short), `The surveyor stands ${c.site.t} and asks the first ${n} people who come past.`, { dur:1400, w:[{ note:"convenience: the people who are easy to reach" }] });
        add("pickC", `The first ${n}`, `${n} people asked: most of them were near ${c.site.short}.`, { dur:2300 });
      }
      if(m === "self"){
        add("poll", cap(c.poll.short), `Anyone in ${TOWN} can answer ${c.poll.t}. Who bothers?`, { dur:1300, w:[{ note:"self-selected: people choose whether to answer" }] });
        add("pickP", `The first ${n} replies`, `The first ${n} people to answer. People who feel strongly are the ones who reply.`, { dur:2300 });
      }
      add("ask", "Ask them", `${HIDE("v:sy", R.y)} of the ${n} say yes: ${HIDE("v:sp", pcS(R.pc))}.`, { dur:2000, w:[{ h:`<span class="wt">sample</span>${NUM(`${R.y} of ${n} ${pcEq(R.y, n)}`)}` }] });
      const off = R.off, close = Math.abs(off) < 5;
      add("compare", "Compare with the town", `A census of the whole town found ${tr.y} of ${NPOP}: ${HIDE("v:tp", pcS(tr.pc))}. This sample is ` +
        (close ? `close: off by ${ptsS(off)} percentage points.` : `${off > 0 ? "too high" : "too low"} by ${ptsS(off)} percentage points.`),
        { dur:1500, dyn:"compare", w:[{ h:`<span class="wt">town</span>${NUM(`${tr.y} of ${NPOP} ${pcEq(tr.y, NPOP)}`)}` }, { note:`off by ${ptsS(off)} percentage points` }, { hist:true }] });
      add("why", M.fair ? "Why is it fair?" : "Why is it biased?", whyTip(), { dur:1700, w:[{ h:mixLine() }] });
      if(S.set.sent) sayStep(add, M.fair ? "A fair method can still miss by chance: take another sample and see." : "A biased method is pushed one way.");
      return finish(st);
    }
    /* ---------- tab 3: how many? ---------- */
    if(q.tab === 3){
      if(pred) add("guess", "Predict first", "100 surveys of each size, chosen at random: which size will give answers closest together?", { live:true });
      R.sizes.forEach((sz, j) => {
        const F = R.first[j], y = countYes(T, c, F.idx);
        add("s" + sz, `Samples of ${sz}`, (j === 0 ? `One survey of ${sz} random people: ${y} say yes, ${pc1(pct(y, sz))}. That is one dot. Then 99 more surveys of ${sz}.` :
          j === 1 ? `One survey of ${sz}: ${pc1(pct(y, sz))}. Then 99 more: the dots are closer together.` : `100 surveys of ${sz}: closer still.`),
          { dur:j === 0 ? 3400 : 2800, w:j === 0 ? [{ note:"each dot: one survey, chosen at random" }] : [] });
      });
      const M9 = R.m90, wd = M9.map(([a, b]) => r10(b - a));
      add("spread", "The middle 90", `The middle 90 of the 100 dots in each row. Four times as many people: about half the spread, or less.`,
        { dur:1500, w:R.sizes.map((sz, j) => ({ h:`<span class="wt">${sz}</span>${NUM(`${pc1(M9[j][0])} to ${pc1(M9[j][1])}`)} <span class="un">(${Math.round(wd[j] * 10) / 10} points wide)</span>` })) });
      add("truth", "The town's answer", `A census found ${HIDE("v:tp", pcS(tr.pc))}. Random samples of every size are centred on it: they wobble, but they aren't pushed one way.`,
        { dur:1300, w:[{ h:`<span class="wt">town</span>${NUM(pcS(tr.pc))}` }] });
      if(R.bias){
        const where = R.bias === "conv" ? c.site.short : c.poll.short, mid = (R.bm90[0] + R.bm90[1]) / 2;
        add("bias", `A biased method: ${R.bias === "conv" ? "convenience" : "self-selected"}`, `100 surveys of 160 from ${where}: close together, but centred near ${pcS(Math.round(mid))}, far from the town. Bias moves the target; a small sample wobbles.`,
          { dur:3000, w:[{ h:`<span class="wt">${R.bias === "conv" ? "convenience" : "self-selected"}, 160</span>${NUM(`${pc1(R.bm90[0])} to ${pc1(R.bm90[1])}`)}` }, { note:"a bigger biased sample is still biased" }] });
      }
      if(S.set.sent) sayStep(add, R.bias ? "Bias moves the target; a small sample wobbles." : "A bigger sample wobbles less.");
      return finish(st);
    }
    /* ---------- tab 4: what did you ask? ---------- */
    if(q.tab === 4 && q.kind === "nr"){
      const NR = R.NR, keenW = c.nr === "no" ? "against" : "for";
      add("invite", "The invitation", `The council posts the survey to 100 homes chosen at random. A fair start: everyone had the same chance of being asked.`, { dur:1900, w:[popW, { note:"invited: 100, chosen at random" }] });
      if(pred) add("guess", "Predict first", "Will the replies be like the town?", { live:true });
      add("reply", "Who replied?", `${NR.rep.length} of the 100 sent it back: ${HIDE("v:ry", R.ry)} said yes, ${HIDE("v:rp", pcS(R.rpc))}.`,
        { dur:2300, w:[{ h:`<span class="wt">replies</span>${NUM(`${R.ry} of ${NR.rep.length} ${pcEq(R.ry, NR.rep.length)}`)}` }] });
      add("all", "If everyone had answered", `All 100 people asked would have given ${pcS(R.apc)} (${R.ay} of 100). The silent ones mostly said ${c.nr === "no" ? "yes" : "no"}.`,
        { dur:1500, w:[{ h:`<span class="wt">all 100</span>${NUM(`${R.ay} of 100 = ${pcS(R.apc)}`)}` }] });
      add("compare", "Compare with the town", `The town: ${pcS(tr.pc)}. The 100 people asked were like the town, but the ones who replied weren't: people ${keenW} it were far more likely to reply.`,
        { dur:1200, w:[{ h:`<span class="wt">town</span>${NUM(`${tr.y} of ${NPOP} ${pcEq(tr.y, NPOP)}`)}` }, { note:"non-response: the people who reply aren't like the rest" }] });
      if(S.set.sent) sayStep(add, "A random sample can still be biased if many people don't answer.");
      return finish(st);
    }
    if(q.tab === 4){
      const kd = q.kind, mk = marksOf(R.wording && kd !== "opts" ? c[kd] : ""), fairQ = kd === "opts" ? c.fairOpts : c.q;
      add("read", "The question", `A survey of ${n} people chosen at random asks this. Read it carefully.`, { dur:1200 });
      if(pred) add("guess", "Predict first", "Is it a fair question? If not, what's wrong with it?", { live:true });
      add("wrong", WRONG[kd][0], WRONG[kd][1](mk, c), { dur:1200, dyn:"wrong", w:[{ note:`${WRONG[kd][0].toLowerCase()}` }] });
      add("ask", "Ask it", kd === "opts" ? `Every one of the ${n} picks a choice, and every choice counts as support: 100% support!` : `${HIDE("v:by", R.by)} of the ${n} say yes: ${HIDE("v:bp", pcS(R.bpc))}.`,
        { dur:2300, w:[{ h:`<span class="wt">their question</span>${NUM(kd === "opts" ? `${n} of ${n} = 100%` : `${R.by} of ${n} ${pcEq(R.by, n)}`)}` }] });
      add("fair", "Ask it fairly", `The same ${n} people, asked ${qt(fairQ)}: ${HIDE("v:fy", R.fy)} say yes, ${HIDE("v:fp", pcS(R.fpc))}.`,
        { dur:2300, w:[{ h:`<span class="wt">a fair question</span>${NUM(`${R.fy} of ${n} ${pcEq(R.fy, n)}`)}` }] });
      add("diff", "Only the words changed", `The same people, different words: ${ptsS(R.bpc - R.fpc)} percentage points apart. ${CONC[kd]}`,
        { dur:1100, w:[{ note:`${ptsS(R.bpc - R.fpc)} percentage points apart, from the words alone` }] });
      if(S.set.sent) sayStep(add, "The words of a question can change the answers.");
      return finish(st);
    }
    return finish(st);
  }
  function sayStep(add, tip){
    if(!sentenceParts().blanks.length) return;
    add("say", "Say it in a sentence", "Click each gap to choose the word that fits.", { live:true });
    add("sent", "The sentence", tip, { dur:900, dyn:"sent", w:[{ sentence:true }] });
  }
  /* tab 2: why the method is fair or biased, from the sample's ages */
  function whyTip(){
    const R = S.R, q = S.q, T = R.T, c = R.c, n = R.n, mix = R.mix, m = q.meth;
    const share = a => pcS(Math.round(pct(T.ages[a], NPOP))), sShare = a => `${mix[a]} of the ${n}`;
    if(m === "random") return `Everyone had the same chance, so the sample's ages are roughly the town's: ${sShare(0)} were ${AGEL[0]} (in the town, ${share(0)}). A random sample can still miss by chance, but it isn't pushed one way.`;
    if(m === "system") return `Every ${R.S.k}th person, right through the list, so every suburb gets its share. Like a random sample it can miss by chance, but it isn't pushed one way (unless the list has a pattern every ${R.S.k}th place).`;
    if(m === "strat") return `Each age group got its share: ${sShare(0)} were ${AGEL[0]}, ${sShare(1)} ${AGEL[1]} and ${sShare(2)} ${AGEL[2]}, just like the town. Opinions differ with age, so this keeps the sample like the town.`;
    if(m === "conv"){
      const S2 = R.S.idx.map(i => T.people[i]), bySb = SUBS.map((_, s) => S2.filter(p => p.sb === s).length), top = bySb.indexOf(Math.max(...bySb));
      const a = mix.indexOf(Math.max(...mix));
      return `${bySb[top]} of the ${n} were from ${SUBS[top].n}, and ${mix[a]} were ${AGEL[a]}. The people who are easiest to reach aren't like the whole town: the sample is biased.`;
    }
    const keen = c.poll.keen, k = R.S.idx.filter(i => says(c, T.people[i], "fair") === (keen === "yes")).length;
    return `People ${keen === "no" ? "against" : "for"} it were far more likely to answer: ${k} of the ${n} replies said ${keen}. People who choose to answer aren't like the whole town: the sample is biased.`;
  }
  function mixLine(){
    const R = S.R, T = R.T, n = R.n;
    return `<span class="wt">ages</span>${NUM(`${AGEW[0]}: ${R.mix[0]} of ${n}`)} <span class="un">(town ${pcS(Math.round(pct(T.ages[0], NPOP)))})</span>`;
  }
  function finish(st){
    ST = st; IDX = {}; ST.forEach((s2, i) => { IDX[s2.id] = i; });
    WL = [];
    ST.forEach((s2, i) => s2.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : h.note ? { h:h.note, s:i, cls:"noteL" } : h.hist ? { hist:true, s:i, cls:"noteL" }
      : h.chk ? { chk:h.chk, s:i, cls:"noteL" } : h.h ? { h:h.h, s:i } : { sentence:true, s:i })));
  }
  /* the tips that depend on what the class did */
  function tipOf(s2){
    const R = S.R, q = S.q, v = S.vote, pre = S.set.pred && v != null;
    if(s2.dyn === "census" && pre){ const b = GBAND.find(g => g[0] === v); return s2.tip + (R.tr.pc >= b[2] && R.tr.pc < b[3] ? " Our prediction was right." : " Compare with our prediction."); }
    if(s2.dyn === "compare" && pre && q.tab === 2){ const ok = Math.abs(R.off) < 5 ? "close" : R.off > 0 ? "high" : "low"; return s2.tip + (v === ok ? " Our prediction was right." : " Compare with our prediction."); }
    if(s2.dyn === "check" && S.tv.some(x => x)){ const n = R.sits.filter((s3, j) => S.tv[j] === s3.a).length; return s2.tip + ` We got ${n} of ${R.sits.length}.`; }
    if(s2.dyn === "named"){ const P = sentenceParts(), got = P.blanks.filter((b, j) => S.picks[j] != null && b.opts[S.picks[j]] === b.ok).length; if(S.picks.some(x => x != null)) return s2.tip + ` We got ${got} of 2.`; }
    if(s2.dyn === "wrong" && pre) return s2.tip + (v === q.kind ? " We spotted it." : v === "fair" ? " We thought it was fair: read it again." : " Compare with our prediction.");
    if(s2.dyn === "c1" && pre) return s2.tip;
    if(s2.dyn === "dwork" && pre) return s2.tip + (v === R.D.ok ? " Our prediction was right." : " Compare with our prediction.");
    if(s2.dyn === "sent"){
      const P = sentenceParts(), got = P.blanks.filter((b, j) => S.picks[j] != null && b.opts[S.picks[j]] === b.ok).length, tried = P.blanks.filter((b, j) => S.picks[j] != null).length;
      if(tried) return (got === P.blanks.length ? "We filled every gap correctly. " : `We got ${got} of ${P.blanks.length} gaps right. `) + s2.tip;
    }
    return s2.tip;
  }

  /* ---------------- the sentence (and tab 1's population and sample) ---------------- */
  function sentenceParts(){
    const q = S.q, R = S.R, blanks = [];
    if(q.tab === 1 && q.kind === "which"){ const nm = R.nm; const o = [nm.pop, nm.smp, nm.other].sort(); blanks.push({ opts:o, ok:nm.pop }); blanks.push({ opts:o, ok:nm.smp }); return { blanks, kind:"name" }; }
    if(q.tab === 1){ blanks.push({ opts:["everyone", "some people"], ok:"everyone" }); blanks.push({ opts:["quicker", "slower"], ok:"quicker" }); blanks.push({ opts:["an estimate", "the exact answer"], ok:"an estimate" }); return { blanks, kind:"census" }; }
    if(q.tab === 2){
      const m = q.meth, M = METH[m], RS = ["everyone has the same chance", "each age group gets its share", "it asks the people who are easy to reach", "people choose whether to answer"];
      blanks.push({ opts:["fair", "biased"], ok:M.fair ? "fair" : "biased" });
      blanks.push({ opts:RS, ok:RS[{ random:0, system:0, strat:1, conv:2, self:3 }[m]] });
      return { blanks, kind:"method" };
    }
    if(q.tab === 3){
      blanks.push({ opts:["wobbles less", "wobbles more"], ok:"wobbles less" });
      if(R.bias) blanks.push({ opts:["gets closer", "still misses"], ok:"still misses" });
      else blanks.push({ opts:["centred on", "pushed away from"], ok:"centred on" });
      return { blanks, kind:R.bias ? "size+bias" : "size" };
    }
    if(q.tab === 4 && q.kind === "nr"){ blanks.push({ opts:["like", "not like"], ok:"not like" }); blanks.push({ opts:["mild", "strong"], ok:"strong" }); return { blanks, kind:"nr" }; }
    if(q.tab === 4){
      const d = ptsS(R.bpc - R.fpc);
      blanks.push({ opts:["people", "words"], ok:"words" }); blanks.push({ opts:["0", d], ok:d }); blanks.push({ opts:["biased", "fair"], ok:"biased" });
      return { blanks, kind:"words" };
    }
    if(q.tab === 5 && q.kind === "decide"){ const D = R.D.sent; blanks.push({ opts:D.opts.slice(), ok:D.ok }); return { blanks, kind:"decide" }; }
    if(q.tab === 5){
      const rp = R.rp, others = FLAWS.filter(f => f !== rp.flaw), keep = shuffleSeeded(others, q.rep).slice(0, 2).concat([rp.flaw]);
      blanks.push({ opts:["can", "can't"], ok:"can't" }); blanks.push({ opts:FLAWS.filter(f => keep.includes(f)), ok:rp.flaw });
      return { blanks, kind:"report" };
    }
    return { blanks, kind:"none" };
  }
  /* the same distractors each time a report is shown */
  function shuffleSeeded(a, key){ let h = 0; for(const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const R = rng(h || 1), b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function sentenceHTML(filled){
    const q = S.q, R = S.R, P = sentenceParts(), picks = S.picks || [];
    let j = 0;
    const bl = () => {
      const k = j++, b = P.blanks[k];
      if(filled) return `<span class="bl ok">${b.ok}</span>`;
      const p = picks[k], st = p == null ? "" : " pick";
      return `<button type="button" class="bl${st}" data-act="bl" data-j="${k}" aria-label="Choose${p == null ? "" : ", now " + b.opts[p]}">${p == null ? "&nbsp;?&nbsp;" : b.opts[p]}</button>`;
    };
    switch(P.kind){
      case "name": return `${R.nm.t}<br>The population is ${bl()}, and the sample is ${bl()}.`;
      case "census": return `A census asks ${bl()} in the population. A sample is ${bl()}, but its answer is only ${bl()}.`;
      case "method": return `${METH[q.meth].n} sampling is ${bl()}: ${bl()}.`;
      case "size": return `A bigger sample ${bl()}. Random samples are ${bl()} the town's answer.`;
      case "size+bias": return `A bigger sample ${bl()}. A biased method ${bl()}, however big the sample is.`;
      case "nr": return `The people who replied were ${bl()} the town: people with ${bl()} views are more likely to reply.`;
      case "words": return `Only the ${bl()} changed, and the answer moved by ${bl()} percentage points: the question was ${bl()}.`;
      case "decide": return `${R.D.sent.pre} ${bl()}${R.D.sent.post}`;
      case "report": return `This report ${bl()} be fully trusted: ${bl()}.`;
    }
    return "";
  }
  const sentenceText = () => sentenceHTML(true).replace(/<span class="bl ok">([^<]*)<\/span>/g, "<b>$1</b>");

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="7" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="12" cy="15" r="2"/><circle cx="18" cy="15" r="2"/><path d="M3 20h18"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="5" cy="13" r="1.6"/><circle cx="12" cy="13" r="2.6"/><circle cx="19" cy="13" r="1.6"/><circle cx="8.5" cy="19.5" r="2.6"/><circle cx="17" cy="19.5" r="1.6"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><circle cx="12" cy="17" r="1.4"/><circle cx="12" cy="13.5" r="1.4"/><circle cx="9" cy="17" r="1.4"/><circle cx="15" cy="17" r="1.4"/><circle cx="6" cy="17" r="1.4"/><path d="M5 9h14M5 7v4M19 7v4"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v10H9l-5 4z"/><path d="M10 8.5a2 2 0 1 1 2.8 1.8c-.6.3-.8.7-.8 1.2"/><circle cx="12" cy="13" r=".3"/></svg>`,
    5:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h4M7 16h4"/><path d="M14 16v-3M16.5 16v-5"/></svg>`
  };
  const TAG = { 1:"Census or sample", 2:"How to choose", 3:"How many?", 4:"What did you ask?", 5:"Read the report" };
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 5 && q.kind === "decide") return { t:R.D.t, s:R.D.s, slot:R.D.ask, word:true, note:"Every company, council and school here is made up." };
    if(q.tab === 5) return { t:"Can we trust it?", s:"A report in the media", slot:`<span class="qOut">${R.rp.outlet}</span>${qt(R.rp.head)}`, word:true, note:"Who was asked? How many? How were they chosen? What was asked? Who paid?" };
    if(q.tab === 1 && q.kind === "which") return { t:"Census or sample?", s:"Populations and samples", slot:"When should we ask everyone, and when is it better to ask just some?", word:true, note:"A census asks everyone; a sample asks some." };
    const c = R.c, town = `<span class="qOut">${TOWN} council asks</span>${qt(c.q)}`;
    if(q.tab === 1) return { t:"Who should the council ask?", s:"Census or sample", slot:town, word:true, note:`${TOWN} is a made-up town of ${NPOP} people aged 12 and over.` };
    if(q.tab === 2) return { t:METH[q.meth].n, s:"Choosing a sample", slot:town, word:true, note:`It can ask only ${R.n} people. It chooses them this way: ${METH[q.meth].how}.` };
    if(q.tab === 3) return { t:"How many people?", s:"Sample size and bias", slot:town, word:true, note:"If 100 different surveys each asked 10, 40 or 160 random people, how different would their answers be?" };
    if(q.kind === "nr") return { t:"Who didn't answer?", s:"Non-response", slot:town, word:true, note:"The council posts the survey to 100 homes chosen at random. Not everyone sends it back." };
    return { t:"What did you ask?", s:"The wording of a survey question", slot:`<span class="qOut">A survey asks</span>${qt(plainW(R.wording))}`, word:true, note:"Is it a fair question?" };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (and change colour), new ones
     fade in and old ones fade out, so Back plays every move in reverse. Each person is one sprite ("p" + number), so a
     person keeps their place when the town is sorted into age groups, and keeps their colour when they answer.
     ===================================================================== */
  const G = { W:800, H:500, u:16, ovH:{} };
  const COL = { pp:"#7d8ca3", dim:"#dbe3ec", smp:"#1e3a8a", yes:"#0d9488", no:"#ea580c", bias:"#db2777", town:"#15803d", spr:"#7c3aed",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", line:"#334155", grid:"#e2e8f0", blk:"#f8fafc", blkS:"#dbe3ec",
    band:["#e0f7fb", "#efe9fe", "#fdf3dc"], bandS:["#0891b2", "#7c3aed", "#b45309"], track:"#eef2f7", hot:"#fdf2f8" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    if(W !== G.W || H !== G.H || fz !== G.fz) S.rev++;
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 50, H / 28), 10.5, 22) * fz;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }

  /* ---------------- text: [o]…[/] colours (see CC), ^{…} index ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { y:COL.yes, n:COL.no, s:COL.smp, b:COL.bias, g:COL.town, p:COL.spr, m:COL.muted, k:COL.ink };
  function tsp(src){
    let out = "", i = 0, col = null, buf = "";
    const emit = txt => { if(!txt) return; out += `<tspan${col ? ` fill="${CC[col]}"` : ""}>${esc(txt)}</tspan>`; };
    while(i < src.length){
      const c = src[i];
      if(c === "[" && /^\[[ynsbgpmk]\]/.test(src.slice(i, i + 3))){ emit(buf); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf);
    return out;
  }
  const visLen = s => String(s).replace(/\[[ynsbgpmk/]\]/g, "").length;
  const txW = (s, fs) => visLen(s) * fs * .56;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  const inS = (k, ids) => ids.some(id => isS(k, id));
  /* the space a top overlay (a vote, a card) takes, measured when it was drawn */
  const topPad = (k, base) => { const has = ovFor(k); return has && has.top ? Math.max(base, (G.ovH[has.key] || G.u * 2.6) + G.u * .35) : base; };

  /* ---------------- the town: four suburbs, ten people to a row ---------------- */
  function townGeo(box, T, small, needSort){
    const u = G.u, hh = small ? clamp(u * .82, 9, 14) : clamp(u * 1.3, 16, 28), gap = small ? u * .3 : u * .55;
    const wide = box.w / Math.max(1, box.h) > (small ? 1.35 : 1.5);
    const nx = wide ? 4 : 2, ny = wide ? 1 : 2;
    const bw = (box.w - gap * (nx - 1)) / nx, bh = (box.h - gap * (ny - 1)) / ny;
    const rowsSorted = s => [0, 1, 2].reduce((a, ag) => a + Math.ceil(T.ageCount[s][ag] / COLS), 0) + 1;
    const maxRows = Math.max(...(needSort ? SUBS.map((_, s) => rowsSorted(s)) : [0]), ...SUBS.map(sb => Math.ceil(sb.size / COLS)));
    const pad = small ? 1.5 : u * .3;
    const cs = Math.max(2, Math.min((bw - pad * 2) / COLS, (bh - hh - pad * 2) / maxRows));
    /* each block only as tall as its people need; the town sits in the middle of its space */
    const bh2 = Math.min(bh, hh + pad * 2 + maxRows * cs), dy = Math.max(0, (box.h - (bh2 * ny + gap * (ny - 1))) / 2);
    const blocks = SUBS.map((sb, s) => {
      const ix = s % nx, iy = Math.floor(s / nx), x = box.x + ix * (bw + gap), y = box.y + dy + iy * (bh2 + gap);
      return { x, y, w:bw, h:bh2, gx:x + (bw - COLS * cs) / 2, gy:y + hh + pad, cs, hh };
    });
    return { blocks, cs, small, hh };
  }
  function personXY(L, T, p, sorted){
    const B = L.blocks[p.sb], cs = B.cs;
    let r, c;
    if(!sorted){ r = Math.floor(p.h / COLS); c = p.h % COLS; }
    else { let off = 0; for(let a = 0; a < p.ag; a++) off += Math.ceil(T.ageCount[p.sb][a] / COLS) + .5; r = off + Math.floor(p.sj / COLS); c = p.sj % COLS; }
    return [B.gx + (c + .5) * cs, B.gy + (r + .5) * cs];
  }
  /* o: { sorted, col(p) colour, ring(p) colour or null, op(p), win(p) [a,b] (when its colour changes), fin(p), hot (a suburb to ring), names } */
  function townSp(T, box, o){
    const L = townGeo(box, T, o.small, o.needSort), sp = [], u = G.u, pre = o.key || "";
    L.blocks.forEach((B, s) => {
      const hot = o.hot === s;
      sp.push({ t:"rc", k:pre + "blk" + s, x:B.x, y:B.y, w:B.w, h:B.h, rx:o.small ? 6 : 10, f:hot ? COL.hot : COL.blk, st:hot ? COL.bias : COL.blkS, sw:hot ? 2.2 : 1.2, z:0, fin:o.fin ? [.0, .3] : null });
      /* the suburb's name fits its block: drop the count, then the icon, then shrink */
      let fs = o.small ? clamp(u * .62, 8, 12) : clamp(u * .78, 11, 16), nm = SUBS[s].n + (o.small ? "" : ` · ${SUBS[s].size}`), ico = !o.small;
      const pad = o.small ? 5 : u * .55, room = () => B.w - pad - (ico ? u * 1.6 : 4);
      if(txW(nm, fs) > room()) nm = SUBS[s].n;
      if(txW(nm, fs) > room()) ico = false;
      while(txW(nm, fs) > room() && fs > 7.5) fs -= .5;
      sp.push({ t:"tx", k:pre + "bnm" + s, x:B.x + pad, y:B.y + B.hh * .68, fs, h:nm, a:"start", c:COL.line, cls:"ui", z:1, fin:o.fin ? [.05, .35] : null });
      if(ico) sp.push({ t:"ic", k:pre + "bic" + s, x:B.x + B.w - u * .9, y:B.y + B.hh * .5, s:u * .95, c:COL.soft, name:SUBS[s].ico, z:1, fin:o.fin ? [.05, .35] : null });
      if(o.sorted){
        let off = 0;
        [0, 1, 2].forEach(a => {
          const rows = Math.ceil(T.ageCount[s][a] / COLS), y0 = B.gy + off * B.cs - B.cs * .2, hgt = rows * B.cs + B.cs * .4;
          sp.push({ t:"rc", k:pre + "band" + s + a, x:B.gx - B.cs * .2, y:y0, w:COLS * B.cs + B.cs * .4, h:hgt, rx:5, f:COL.band[a], st:"none", sw:0, z:0, fin:[.15, .7] });
          off += rows + .5;
        });
      }
    });
    T.people.forEach(p => {
      const [x, y] = personXY(L, T, p, o.sorted), ring = o.ring ? o.ring(p) : null;
      const s1 = { t:"pp", k:pre + "p" + p.i, x, y, s:L.cs * (o.small ? .92 : .84), c:o.col ? o.col(p) : COL.pp, o:o.op ? o.op(p) : 1, z:2 };
      if(ring){ s1.ring = ring; s1.rw = o.small ? 1.1 : clamp(L.cs * .09, 1.2, 2.4); }
      if(o.win){ const w = o.win(p); if(w) s1.win = w; }
      if(o.pfin){ const w = o.pfin(p); if(w) s1.fin = w; }
      sp.push(s1);
    });
    return { sp, L };
  }
  /* the people who were asked, on their own and bigger (tab 4): idx in the order they were chosen */
  function panelSp(box, T, idx, o){
    const u = G.u, sp = [], n = idx.length, capF = clamp(u * .8, 11, 16);
    /* the arrangement that draws the people biggest: 10, 20 or 25 to a row */
    let cols = 10, cs = 0;
    [10, 20, 25].filter(c => n % c === 0 || c === 10).forEach(c => { const r = Math.ceil(n / c), z = Math.min(box.w * .92 / c, (box.h - capF * 2.2) / r, u * 3.6); if(z > cs + .5){ cs = z; cols = c; } });
    const rows = Math.ceil(n / cols);
    const gw = cols * cs, gx = box.x + (box.w - gw) / 2, gy = box.y + capF * 2 + Math.max(0, (box.h - capF * 2.2 - rows * cs) / 2);
    sp.push({ t:"rc", k:"pnl", x:gx - cs * .3, y:gy - cs * .25, w:gw + cs * .6, h:rows * cs + cs * .5, rx:12, f:COL.blk, st:COL.blkS, sw:1.2, z:0, fin:[0, .4] });
    sp.push({ t:"tx", k:"pnlc", x:box.x + box.w / 2, y:gy - cs * .25 - capF * .55, fs:capF, h:o.cap, a:"middle", c:COL.line, cls:"ui", z:1, fin:[0, .4] });
    idx.forEach((i, j) => {
      const p = T.people[i], x = gx + (j % cols + .5) * cs, y = gy + (Math.floor(j / cols) + .5) * cs, ring = o.ring ? o.ring(p) : null;
      const s1 = { t:"pp", k:"p" + i, x, y, s:cs * .8, c:o.col(p), z:2 };
      if(ring){ s1.ring = ring; s1.rw = clamp(cs * .07, 1.4, 3); }
      if(o.win){ const w = o.win(p); if(w) s1.win = w; }
      if(o.pfin) s1.fin = o.pfin(j);
      sp.push(s1);
    });
    return sp;
  }

  /* the age-group key under the town */
  /* keys wrap onto more lines when the board is narrow; each item is [swatch width, text] */
  const KEY_FS = () => clamp(G.u * .74, 10.5, 15);
  function keyRows(ws, avail){
    const rows = [[]]; let x = 0;
    ws.forEach((w, i) => { if(rows[rows.length - 1].length && x + w > avail){ rows.push([]); x = 0; } rows[rows.length - 1].push(i); x += w; });
    return rows;
  }
  function keyLayout(box, sw, texts){
    const u = G.u, fs = KEY_FS(), gap = u * 1.3, ws = texts.map(t => sw + u * .3 + txW(t, fs) + gap);
    const rows = keyRows(ws, box.w - u * .3 + gap), lh = fs * 1.55, top = box.y + Math.max(0, (box.h - rows.length * lh) / 2);
    const pos = [];
    rows.forEach((r, ri) => { let x = box.x + u * .3; r.forEach(i => { pos[i] = { x, y:top + lh * ri + lh * .68 }; x += ws[i]; }); });
    return { fs, pos, lines:rows.length, lh };
  }
  function keyHeight(w, sw, texts){
    const L = keyLayout({ x:0, y:0, w, h:0 }, sw, texts);
    return L.lines * L.lh + 4;
  }
  function ageKeySp(box, T, o){
    const sp = [], texts = [0, 1, 2].map(a => o.text ? o.text(a) : `${AGEW[a]}: ${T.ages[a]}`);
    const L = keyLayout(box, KEY_FS() * 1.5, texts), fs = L.fs;
    texts.forEach((t, a) => {
      const { x, y } = L.pos[a];
      sp.push({ t:"rc", k:"key" + a, x, y:y - fs * .78, w:fs * 1.1, h:fs * 1.1, rx:3, f:COL.band[a], st:COL.bandS[a], sw:1.2, z:1, fin:[.2, .7] });
      sp.push({ t:"tx", k:"keyt" + a, x:x + fs * 1.5, y, fs, h:t, a:"start", c:COL.line, cls:"ui", z:1, fin:[.2, .7] });
    });
    return sp;
  }

  /* the colours key under the town: [{ c, ring, t }] */
  function legendSp(box, items){
    const u = G.u, sp = [], s = KEY_FS() * 1.35, L = keyLayout(box, s, items.map(it => it.t)), fs = L.fs;
    items.forEach((it, j) => {
      const { x, y } = L.pos[j];
      const p = { t:"pp", k:"lgp" + j, x:x + s / 2, y:y - fs * .32, s, c:it.c, z:2, fin:[.2, .7] };
      if(it.ring){ p.ring = it.ring; p.rw = 1.6; }
      sp.push(p);
      sp.push({ t:"tx", k:"lgt" + j, x:x + s + u * .3, y, fs, h:it.t, a:"start", c:COL.line, cls:"ui", z:2, fin:[.2, .7] });
    });
    return sp;
  }
  const LG = { yes:{ c:COL.yes, t:"said yes" }, no:{ c:COL.no, t:"said no" }, asked:{ c:COL.smp, ring:COL.smp, t:"in the sample" }, not:{ c:COL.dim, t:"not asked" } };

  /* ---------------- the result strip: the percentage who said yes ---------------- */
  const stripRowH = () => clamp(G.u * 1.7, 20, 40);
  function stripGeo(box){
    const u = G.u, labW = clamp(Math.min(box.w * .3, u * 9.5), 70, 210);
    return { x0:box.x + labW, x1:box.x + box.w - clamp(u * 4.6, 46, 96), rh:stripRowH(), y0:box.y + clamp(u * .76, 10.5, 16) * 1.25, labW };
  }
  /* rows: [{ key, lab, val, c, fin }]; truth: { val, fin } */
  function stripSp(box, rows, truth, o){
    o = o || {};
    if(!rows.length && !truth) return [];
    const u = G.u, g = stripGeo(box), sp = [], fs = clamp(u * .76, 10.5, 16), X = v => g.x0 + (g.x1 - g.x0) * v / 100, nR = o.nRows || rows.length;
    const yAxis = g.y0 + nR * g.rh + u * .25;
    sp.push({ t:"ln", k:"ax", x1:g.x0, y1:yAxis, x2:g.x1, y2:yAxis, c:COL.soft, w:1.3, z:1, fin:[0, .4] });
    [0, 25, 50, 75, 100].forEach(v => {
      sp.push({ t:"ln", k:"axt" + v, x1:X(v), y1:yAxis, x2:X(v), y2:yAxis + u * .3, c:COL.soft, w:1.2, z:1, fin:[0, .4] });
      sp.push({ t:"tx", k:"axl" + v, x:X(v), y:yAxis + u * .3 + fs * .95, fs:fs * .9, h:v + "%", a:"middle", c:COL.muted, cls:"mt", z:1, fin:[0, .4] });
    });
    sp.push({ t:"tx", k:"axn", x:g.x0 - u * 1.1, y:yAxis + u * .3 + fs * .95, fs:fs * .86, h:"said yes", a:"end", c:COL.muted, cls:"ui", z:1, fin:[0, .4] });
    rows.forEach((r, j) => {
      const y = g.y0 + j * g.rh, bh = g.rh * .52, yc = y + g.rh * .5, vt = HIDE("strip:" + r.key, pcS(r.val)), hid = vt === "?";
      sp.push({ t:"rc", k:"tr" + r.key, x:g.x0, y:yc - bh / 2, w:g.x1 - g.x0, h:bh, rx:bh / 2, f:COL.track, st:"none", sw:0, z:1, fin:r.fin });
      if(!hid) sp.push({ t:"rc", k:"br" + r.key, x:g.x0, y:yc - bh / 2, w:Math.max(bh, X(r.val) - g.x0), h:bh, rx:bh / 2, f:r.c, st:"none", sw:0, z:2, fin:r.fin });
      sp.push({ t:"tx", k:"bl" + r.key, x:g.x0 - u * .45, y:yc + fs * .35, fs, h:r.lab, a:"end", c:COL.line, cls:"ui", z:2, fin:r.fin });
      sp.push({ t:"tx", k:"bv" + r.key, x:hid ? g.x0 + u * .5 : X(r.val) + u * .4, y:yc + fs * .38, fs:fs * 1.06, h:vt, a:"start", c:r.c, cls:"mt", wt:800, z:3, fin:r.fin ? [r.fin[1] - .1, Math.min(1, r.fin[1] + .1)] : null, halo:true });
    });
    if(truth){
      const x = X(truth.val), yTop = g.y0 - u * .1;
      const tvt = HIDE("strip:town", pcS(truth.val));
      if(tvt !== "?") sp.push({ t:"ln", k:"truth", x1:x, y1:yTop, x2:x, y2:yAxis, c:COL.town, w:2.4, dash:"6 4", z:3, fin:truth.fin || [.3, .8] });
      sp.push({ t:"tx", k:"trutht", x:tvt === "?" ? (g.x0 + g.x1) / 2 : x, y:yTop - u * .2, fs:fs * .92, h:`the town: ${tvt}`, a:tvt === "?" ? "middle" : x > g.x1 - u * 6 ? "end" : x < g.x0 + u * 6 ? "start" : "middle", c:COL.town, cls:"ui", wt:900, z:3, fin:truth.fin || [.3, .8], halo:true });
    }
    if(o.gap){
      const [a, b, j] = o.gap, y = g.y0 + j * g.rh + g.rh * .9;
      sp.push({ t:"ln", k:"gap", x1:X(Math.min(a, b)), y1:y, x2:X(Math.max(a, b)), y2:y, c:COL.spr, w:2.6, z:3, cap:"bar", fin:[.2, .7] });
    }
    return sp;
  }

  /* ---------------- the council's list (systematic) ---------------- */
  function listSp(box, T, Q, k){
    const u = G.u, fs = clamp(u * .66, 9.5, 13), sp = [], x0 = box.x + u * 2.2, x1 = box.x + box.w - u * 2.2, cw = (x1 - x0) / NPOP, y = box.y + fs * 1.45, h = Math.max(8, box.h - fs * 2.75);
    let at = 0;
    SUBS.forEach((sb, s) => {
      sp.push({ t:"rc", k:"ls" + s, x:x0 + at * cw, y, w:sb.size * cw, h, rx:2, f:s % 2 ? "#eef2f7" : "#f8fafc", st:COL.blkS, sw:.8, z:1, fin:[0, .4] });
      sp.push({ t:"tx", k:"lsn" + s, x:x0 + (at + sb.size / 2) * cw, y:y + h + fs * 1.1, fs, h:sb.n, a:"middle", c:COL.muted, cls:"ui", z:1, fin:[0, .4] });
      at += sb.size;
    });
    sp.push({ t:"tx", k:"ls1", x:x0 - u * .3, y:y + h * .72, fs, h:"1", a:"end", c:COL.muted, cls:"mt", z:1, fin:[0, .4] });
    sp.push({ t:"tx", k:"ls400", x:x1 + u * .3, y:y + h * .72, fs, h:String(NPOP), a:"start", c:COL.muted, cls:"mt", z:1, fin:[0, .4] });
    if(atS(k, "every")){
      const s0 = Q.start - 1;
      sp.push({ t:"rc", k:"lsc0", x:x0 + s0 * cw - .5, y:y - 2, w:Math.max(2, cw + 1), h:h + 4, rx:1, f:COL.smp, st:"none", sw:0, z:2 });
      sp.push({ t:"ln", k:"lsk", x1:x0 + s0 * cw, y1:y - fs * .45, x2:x0 + (s0 + Q.k) * cw, y2:y - fs * .45, c:COL.spr, w:2, z:2, cap:"bar", fin:[.3, .8] });
      sp.push({ t:"tx", k:"lskt", x:x0 + (s0 + Q.k) * cw + u * .4, y:y - fs * .2, fs, h:`every ${Q.k}th, from ${Q.start}`, a:"start", c:COL.spr, cls:"ui", wt:900, z:2, fin:[.3, .8], halo:true });
    }
    if(atS(k, "down")){
      Q.idx.forEach((i, j) => { if(j) sp.push({ t:"rc", k:"lsc" + j, x:x0 + i * cw - .5, y:y - 2, w:Math.max(2, cw + 1), h:h + 4, rx:1, f:COL.smp, st:"none", sw:0, z:2, fin:[.1 + .8 * j / Q.idx.length, .14 + .8 * j / Q.idx.length] }); });
    }
    return sp;
  }

  /* ---------------- 100 surveys of each size (tab 3) ---------------- */
  function plotGeo(k){
    const u = G.u, W = G.W, H = G.H, tp = topPad(k, u * .4), narrow = W < 680;
    const thumb = narrow ? { x:u * .4, y:tp, w:W - u * .8, h:(H - tp) * .3 } : { x:u * .4, y:tp + u * .3, w:W * .29, h:Math.min(H - tp - u * .7, W * .29 * .95) };
    const plot = narrow ? { x:u * .4, y:thumb.y + thumb.h + u * 1.6, w:W - u * .8, h:H - (thumb.y + thumb.h + u * 1.6) - u * .2 }
      : { x:W * .29 + u * 1.2, y:tp, w:W - W * .29 - u * 1.6, h:H - tp - u * .2 };
    return { thumb, plot, narrow };
  }
  function plotsSp(k, box){
    const R = S.R, u = G.u, sp = [], nRows = R.bias ? 4 : 3, fs = clamp(u * .76, 10.5, 16);
    const labH = fs * 1.5, axisH = fs * 2.6, rh = (box.h - axisH) / nRows;
    const x0 = box.x + u * .5, x1 = box.x + box.w - u * .8, X = v => x0 + (x1 - x0) * v / 100, base = j => box.y + (j + 1) * rh - u * .1;
    /* a shared dot size: the biggest that lets every row's stacks fit */
    const rowsData = R.runs.map((vals, j) => ({ vals, bin:[10, 2.5, 2.5][j], c:COL.pp })).concat(R.bias ? [{ vals:R.brun, bin:2.5, c:COL.bias }] : []);
    let d = 11;
    const fits = dd => rowsData.every(r => { const binPx = (x1 - x0) * r.bin / 100, cpb = clamp(Math.floor(binPx * .92 / dd), 1, 3), cnt = {}; let mx = 0; r.vals.forEach(v => { const b = Math.round(v / r.bin); cnt[b] = (cnt[b] || 0) + 1; mx = Math.max(mx, cnt[b]); }); return Math.ceil(mx / cpb) * dd <= rh - labH - 2; });
    while(d > 2.4 && !fits(d)) d -= .25;
    const yAx = box.y + nRows * rh + u * .1;
    sp.push({ t:"ln", k:"pax", x1:x0, y1:yAx, x2:x1, y2:yAx, c:COL.line, w:1.4, z:1, fin:[0, .4] });
    for(let v = 0; v <= 100; v += 10){
      sp.push({ t:"ln", k:"paxt" + v, x1:X(v), y1:yAx, x2:X(v), y2:yAx + u * .28, c:COL.line, w:1.1, z:1, fin:[0, .4] });
      if(v % 20 === 0 || (x1 - x0) > 520) sp.push({ t:"tx", k:"paxl" + v, x:X(v), y:yAx + u * .28 + fs, fs:fs * .9, h:v + "%", a:"middle", c:COL.muted, cls:"mt", z:1, fin:[0, .4] });
    }
    sp.push({ t:"tx", k:"paxn", x:x1, y:yAx + u * .28 + fs * 2.15, fs:fs * .84, h:"said yes, in each survey", a:"end", c:COL.muted, cls:"ui", z:1, fin:[0, .4] });
    const show = j => j < 3 ? atS(k, "s" + R.sizes[j]) : atS(k, "bias");
    rowsData.forEach((r, j) => {
      if(!show(j)) return;
      const live = j < 3 ? isS(k, "s" + R.sizes[j]) : isS(k, "bias"), y0 = base(j), cnt = {};
      const binPx = (x1 - x0) * r.bin / 100, cpb = clamp(Math.floor(binPx * .92 / d), 1, 3);
      sp.push({ t:"ln", k:"rb" + j, x1:x0, y1:y0 + d * .55, x2:x1, y2:y0 + d * .55, c:COL.grid, w:1, z:1, fin:[0, .3] });
      sp.push({ t:"tx", k:"rl" + j, x:x0, y:y0 - rh + labH * .72, fs, h:j < 3 ? `Samples of ${R.sizes[j]}` : `[b]${R.bias === "conv" ? "Convenience" : "Self-selected"}[/], 160`, a:"start", c:COL.ink, cls:"ui", wt:900, z:2, fin:[0, .3] });
      r.vals.forEach((v, i) => {
        const b = Math.round(v / r.bin), c0 = cnt[b] || 0; cnt[b] = c0 + 1;
        const col = c0 % cpb, row = Math.floor(c0 / cpb), x = X(b * r.bin) + (col - (cpb - 1) / 2) * d, y = y0 - row * d;
        const f0 = i === 0 ? .12 : .34 + .6 * i / r.vals.length;
        sp.push({ t:"dt", k:`dd${j}_${i}`, x, y, r:d * .43, c:j < 3 ? "#2563eb" : COL.bias, z:2, fin:live ? [f0, f0 + .07] : null });
        if(i === 0 && live){
          const t = `one survey: ${pc1(v)}`, tw = txW(t, fs * .9), lx = clamp(x, x0 + tw / 2, x1 - tw / 2);
          sp.push({ t:"tx", k:"call", x:lx, y:y0 - rh + labH * .72 + fs * 1.15, fs:fs * .9, h:t, a:"middle", c:j < 3 ? COL.smp : COL.bias, cls:"ui", wt:850, z:3, fin:[.1, .25], halo:true });
        }
      });
      if(atS(k, j < 3 ? "spread" : "bias")){
        const [lo, hi] = j < 3 ? R.m90[j] : R.bm90, yb = y0 - rh + labH * .5;
        const fin = j < 3 ? (isS(k, "spread") ? [.2 + j * .2, .45 + j * .2] : null) : (live ? [.85, 1] : null);
        sp.push({ t:"ln", k:"m9" + j, x1:X(lo), y1:yb + fs * .9, x2:X(hi), y2:yb + fs * .9, c:COL.spr, w:2.6, z:3, cap:"bar", fin });
        const t = `middle 90: ${pc1(lo)} to ${pc1(hi)}`, tw = txW(t, fs * .86), cx = clamp((X(lo) + X(hi)) / 2, x0 + tw / 2 + txW(j < 3 ? `Samples of ${R.sizes[j]}` : "Self-selected, 160", fs) + u, x1 - tw / 2);
        sp.push({ t:"tx", k:"m9t" + j, x:cx, y:yb + fs * .55, fs:fs * .86, h:t, a:"middle", c:COL.spr, cls:"ui", wt:850, z:3, fin, halo:true });
      }
    });
    if(atS(k, "truth") || (S.set.early && atS(k, "s10"))){
      const x = X(S.R.tr.pc), fin = isS(k, "truth") ? [.2, .7] : S.set.early && isS(k, "s10") ? [0, .3] : null;
      sp.push({ t:"ln", k:"ptruth", x1:x, y1:box.y + u * .1, x2:x, y2:yAx, c:COL.town, w:2.4, dash:"6 4", z:1, fin });
      sp.push({ t:"tx", k:"ptrutht", x, y:yAx - u * .25, fs:fs * .9, h:`town: ${pcS(S.R.tr.pc)}`, a:"middle", c:COL.town, cls:"ui", wt:900, z:3, fin, halo:true });
    }
    return sp;
  }

  /* ---------------- the scene at each step ---------------- */
  function scene(k){
    const q = S.q, R = S.R, u = G.u;
    if(!q || !R) return [];
    if(q.tab === 5 || (q.tab === 1 && q.kind === "which")) return [];
    const T = R.T, c = R.c, id = idAt(k);
    if(q.tab === 3){
      const g = plotGeo(k), sp = [];
      const j = atS(k, "bias") ? 3 : atS(k, "s160") ? 2 : atS(k, "s40") ? 1 : atS(k, "s10") ? 0 : -1;
      const F = j === 3 ? R.bfirst : j >= 0 ? R.first[j] : null, set = F ? new Set(F.idx) : null;
      const tw = townSp(T, g.thumb, { small:true, key:"t",
        col:p => !set ? COL.pp : set.has(p.i) ? (says(c, p, "fair") ? COL.yes : COL.no) : COL.dim,
        ring:p => set && set.has(p.i) ? (j === 3 ? COL.bias : COL.smp) : null });
      sp.push(...tw.sp);
      if(F){ const t = `${j === 3 ? "a biased" : "one random"} survey of ${F.idx.length}`; sp.push({ t:"tx", k:"thcap", x:g.thumb.x + g.thumb.w / 2, y:g.thumb.y + g.thumb.h + u * .9, fs:clamp(u * .72, 10, 14), h:t, a:"middle", c:j === 3 ? COL.bias : COL.smp, cls:"ui", wt:850, z:3 }); }
      sp.push(...plotsSp(k, g.plot));
      return sp;
    }
    /* the town tabs: town, then (tab 2) the key and the list, then the strip */
    const tp = topPad(k, u * .4), nStrip = q.tab === 2 ? 1 : 2, stripH = nStrip * stripRowH() + u * 2.3 + clamp(u * .76, 10.5, 16) * 1.25;
    let keyH = clamp(u * 1.5, 18, 30);
    if(q.tab === 2 && R.mix) keyH = Math.max(keyH, keyHeight(G.W - u * .9, KEY_FS() * 1.5, [0, 1, 2].map(a => `${AGEW[a]}: ${R.mix[a]} of ${R.n} in the sample (town ${pcS(Math.round(pct(R.T.ages[a], NPOP)))})`)));
    if(q.tab === 1 || q.tab === 4) keyH = Math.max(keyH, keyHeight(G.W - u * .9, KEY_FS() * 1.35, q.tab === 1 ? ["said yes", "said no", "in the sample", "not asked"] : ["said yes", "said no", "changed their answer (40)"]));
    const listH = q.tab === 2 && q.meth === "system" ? clamp(u * 3.3, 42, 66) : 0;
    const town = { x:u * .45, y:tp, w:G.W - u * .9, h:Math.max(60, G.H - tp - stripH - keyH - listH - u * .3) };
    const keyB = { x:u * .45, y:town.y + town.h, w:G.W - u * .9, h:keyH }, listB = { x:u * .45, y:keyB.y + keyH, w:G.W - u * .9, h:listH };
    const stripB = { x:u * .45, y:listB.y + listH + u * .2, w:G.W - u * .9, h:stripH };
    const sp = [];
    const yesC = (p, how) => says(c, p, how || "fair") ? COL.yes : COL.no;
    const stag = (order, a0, span, w) => { const pos = new Map(); order.forEach((i, j) => pos.set(i, j)); return p => pos.has(p.i) ? [a0 + span * pos.get(p.i) / order.length, a0 + span * pos.get(p.i) / order.length + (w || .1)] : null; };
    const allOrder = T.people.map(p => p.i);
    if(q.tab === 1){
      const set = new Set(R.S.idx), cen = atS(k, "census"), smp = atS(k, "sample");
      const t = townSp(T, town, {
        col:p => smp ? (set.has(p.i) ? yesC(p) : COL.dim) : cen ? yesC(p) : COL.pp,
        ring:p => smp && set.has(p.i) ? COL.smp : null,
        win:p => isS(k, "census") ? stag(allOrder, .05, .78, .1)(p) : isS(k, "sample") ? (set.has(p.i) ? stag(R.S.idx, .15, .55, .12)(p) : [.05, .3]) : null,
        fin:isS(k, "pop"), pfin:p => isS(k, "pop") ? [.15 + .55 * p.sb / 4 + .1 * p.h / 110, .3 + .55 * p.sb / 4 + .1 * p.h / 110] : null });
      sp.push(...t.sp);
      if(cen) sp.push(...legendSp(keyB, smp ? [LG.yes, LG.no, LG.asked, LG.not] : [LG.yes, LG.no]));
      const rows = [];
      if(cen) rows.push({ key:"cen", lab:`Everyone (${NPOP})`, val:R.tr.pc, c:COL.town, fin:isS(k, "census") ? [.82, .95] : null });
      if(smp) rows.push({ key:"smp", lab:`Sample of ${R.n}`, val:R.pc, c:COL.smp, fin:isS(k, "sample") ? [.7, .9] : null });
      sp.push(...stripSp(stripB, rows, null, { nRows:2, gap:atS(k, "close") ? [R.pc, R.tr.pc, 1] : null }));
      return sp;
    }
    if(q.tab === 2){
      const m = q.meth, Q = R.S, set = new Set(Q.idx), fair = METH[m].fair;
      const picked = atS(k, { random:"draw", system:"down", strat:"pickT", conv:"pickC", self:"pickP" }[m]);
      const pickStep = isS(k, { random:"draw", system:"down", strat:"pickT", conv:"pickC", self:"pickP" }[m]);
      const asked = atS(k, "ask"), why = atS(k, "why"), sorted = (m === "strat" && atS(k, "ages")) || why;
      const ringC = why && !fair ? COL.bias : COL.smp;
      const t = townSp(T, town, { sorted, needSort:true,
        hot:(m === "conv" && atS(k, "site")) ? c.site.sb : null,
        col:p => !picked ? COL.pp : set.has(p.i) ? (asked ? yesC(p) : COL.smp) : (asked ? COL.dim : COL.pp),
        ring:p => picked && set.has(p.i) ? ringC : null,
        win:p => pickStep ? stag(Q.idx, .08, .78, .1)(p) : isS(k, "ask") ? (set.has(p.i) ? stag(Q.idx, .1, .65, .12)(p) : [.05, .35]) : null });
      sp.push(...t.sp);
      /* the pin where a convenience sample is taken, or the poll */
      if(m === "conv" && atS(k, "site")){ const B = t.L.blocks[c.site.sb]; sp.push({ t:"pin", k:"pin", x:B.x + B.w - u * 2.4, y:B.y + B.hh * .62, s:u * 1.25, c:COL.bias, z:3, fin:[.2, .6] }); }
      if(keyH){
        if(!sorted && asked) sp.push(...legendSp(keyB, [LG.yes, LG.no, LG.asked]));
        else if(!sorted && picked) sp.push(...legendSp(keyB, [LG.asked]));
        if(sorted){
          const txt = why ? (a => `${AGEW[a]}: ${R.mix[a]} of ${R.n} in the sample (town ${pcS(Math.round(pct(T.ages[a], NPOP)))})`)
            : atS(k, "share") ? (a => `${AGEW[a]}: ${T.ages[a]} → ${Q.alloc.out[a]}`) : (a => `${AGEW[a]}: ${T.ages[a]} people`);
          sp.push(...ageKeySp(keyB, T, { text:txt }));
        }
      }
      if(listH) sp.push(...listSp(listB, T, Q, k));
      const rows = asked ? [{ key:"smp", lab:`Sample of ${R.n}`, val:R.pc, c:why && !fair ? COL.bias : COL.smp, fin:isS(k, "ask") ? [.7, .92] : null }] : [];
      const showT = atS(k, "compare") || (S.set.early && atS(k, "town"));
      sp.push(...stripSp(stripB, rows, showT ? { val:R.tr.pc, fin:isS(k, "compare") ? [.15, .6] : S.set.early && isS(k, "town") ? [.3, .7] : null } : null, { nRows:1 }));
      return sp;
    }
    if(q.tab === 4 && q.kind === "nr"){
      const NR = R.NR, rep = new Set(NR.rep), replied = atS(k, "reply"), all = atS(k, "all");
      sp.push(...panelSp(town, T, NR.inv, { cap:`100 homes, chosen at random from the town's ${NPOP} people`,
        col:p => (rep.has(p.i) && replied) || all ? yesC(p) : replied ? "#cfd8e3" : COL.smp,
        ring:p => rep.has(p.i) || !replied ? COL.smp : all ? COL.soft : "#94a3b8",
        win:p => isS(k, "reply") ? (rep.has(p.i) ? stag(NR.rep, .15, .6, .1)(p) : [.05, .4]) : isS(k, "all") && !rep.has(p.i) ? [.15, .6] : null,
        pfin:j => isS(k, "invite") ? [.1 + .7 * j / 100, .2 + .7 * j / 100] : null }));
      sp.push(...legendSp(keyB, all ? [LG.yes, LG.no, { c:COL.smp, ring:COL.smp, t:"asked (100)" }] : replied ? [LG.yes, LG.no, { c:"#cfd8e3", ring:"#94a3b8", t:"didn't reply" }] : [{ c:COL.smp, ring:COL.smp, t:"sent a survey" }]));
      const rows = [];
      if(replied) rows.push({ key:"rep", lab:`Replies (${NR.rep.length})`, val:R.rpc, c:COL.bias, fin:isS(k, "reply") ? [.7, .9] : null });
      if(all) rows.push({ key:"all", lab:"All 100 asked", val:R.apc, c:COL.smp, fin:isS(k, "all") ? [.5, .8] : null });
      sp.push(...stripSp(stripB, rows, atS(k, "compare") ? { val:R.tr.pc, fin:isS(k, "compare") ? [.2, .7] : null } : null, { nRows:2 }));
      return sp;
    }
    if(q.tab === 4){
      const asked = atS(k, "ask"), fairA = atS(k, "fair"), diff = atS(k, "diff"), kd = q.kind;
      const bAns = p => kd === "opts" ? true : says(c, p, kd), fAns = p => says(c, p, "fair");
      sp.push(...panelSp(town, T, R.S.idx, { cap:`${R.n} people, chosen at random from the town's ${NPOP}`,
        col:p => fairA ? (fAns(p) ? COL.yes : COL.no) : asked ? (bAns(p) ? COL.yes : COL.no) : COL.smp,
        ring:p => diff && bAns(p) !== fAns(p) ? COL.bias : COL.smp,
        win:p => isS(k, "ask") || isS(k, "fair") ? stag(R.S.idx, .1, .6, .12)(p) : null,
        pfin:j => isS(k, "read") ? [.15 + .6 * j / R.n, .25 + .6 * j / R.n] : null }));
      const changed = R.S.idx.filter(i => bAns(T.people[i]) !== fAns(T.people[i])).length;
      sp.push(...legendSp(keyB, diff ? [LG.yes, LG.no, { c:COL.yes, ring:COL.bias, t:`changed their answer (${changed})` }] : asked ? [LG.yes, LG.no] : [{ c:COL.smp, ring:COL.smp, t:"in the survey" }]));
      const rows = [];
      if(asked) rows.push({ key:"b", lab:"Their question", val:R.bpc, c:COL.bias, fin:isS(k, "ask") ? [.7, .9] : null });
      if(fairA) rows.push({ key:"f", lab:"A fair question", val:R.fpc, c:COL.smp, fin:isS(k, "fair") ? [.7, .9] : null });
      sp.push(...stripSp(stripB, rows, null, { nRows:2, gap:diff ? [R.bpc, R.fpc, 1] : null }));
      return sp;
    }
    return sp;
  }
  /* scenes are cached: a frame between two steps blends two of them */
  const SC = { key:"", m:{} };
  function sceneAt(k){
    const key = qKey + "/" + S.rev + "/" + G.W + "x" + G.H + "/" + G.u.toFixed(2) + "/" + JSON.stringify(G.ovH);
    if(SC.key !== key){ SC.key = key; SC.m = {}; }
    if(!SC.m[k]) SC.m[k] = scene(k);
    return SC.m[k];
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "s", "w", "h", "x1", "y1", "x2", "y2", "r", "fs", "rx", "sw", "rw"];
  const hexRGB = h => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const mixC = (a, b, t) => { if(a === b || !a || !b || a[0] !== "#" || b[0] !== "#") return t < .5 ? a : b; const A = hexRGB(a), B = hexRGB(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
  function blend(A, B, e){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * (1 - seg(e, 0, .4)), fin:null })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a){
        const f = b.fin ? seg(e, b.fin[0], b.fin[1]) : seg(e, .35, 1);
        const m = Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * f });
        if((b.t === "dt" || b.t === "pp") && b.fin){ if(b.t === "dt") m.r = b.r * (.3 + .7 * ease(f)); else m.s = b.s * (.5 + .5 * ease(f)); }
        out.push(m); return;
      }
      const t = b.win ? ease(seg(e, b.win[0], b.win[1])) : e;
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number" && isFinite(a[p]) && isFinite(b[p])) m[p] = lerp(a[p], b[p], e); });
      if(a.o == null && typeof b.o === "number") m.o = lerp(1, b.o, t);
      if(typeof a.o === "number" && b.o == null) m.o = lerp(a.o, 1, t);
      if(typeof a.o === "number" && typeof b.o === "number") m.o = lerp(a.o, b.o, t);
      ["c", "f", "st"].forEach(p => { if(a[p] && b[p] && a[p] !== b[p]) m[p] = mixC(a[p], b[p], t); });
      if(a.ring !== b.ring){ if(!b.ring){ m.ring = a.ring; m.rw = a.rw; m.ro = 1 - t; } else if(!a.ring){ m.ro = t; } else m.ring = mixC(a.ring, b.ring, t); }
      if(b.t === "pp" && b.win){ const pop = Math.sin(Math.PI * seg(e, b.win[0], b.win[1])); m.s = m.s * (1 + .28 * pop); }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step, B = sceneAt(k);
    if(k === 0 || S.pr >= 1) return B;
    return blend(sceneAt(k - 1), B, S.pr);
  }

  /* ---------------- drawing ---------------- */
  const ICON = {
    tree:"M0 -7 L5 1 H2 L6 6 H-6 L-2 1 H-5 Z M-1 6 V9 H1 V6",
    shop:"M-7 -2 H7 V8 H-7 Z M-8 -2 L-6 -7 H6 L8 -2 M-2 8 V3 H2 V8",
    house:"M-7 0 L0 -7 L7 0 V8 H-7 Z M-2 8 V3 H2 V8",
    wave:"M-8 -1 Q-6 -4 -4 -1 T0 -1 T4 -1 T8 -1 M-8 4 Q-6 1 -4 4 T0 4 T4 4 T8 4"
  };
  function oneText(s){
    const op = s.o == null ? 1 : s.o;
    return `<text x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" font-size="${s.fs.toFixed(1)}" text-anchor="${s.a || "start"}" class="${s.cls || "ui"}${s.halo ? " halo" : ""}" fill="${s.c}" opacity="${op.toFixed(3)}"${s.wt ? ` font-weight="${s.wt}"` : ""}>${tsp(s.h)}</text>`;
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), layers = [[], [], [], [], []];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o;
      if(o <= .002) return;
      let h = "";
      if(s.t === "pp"){
        const sz = s.s, x = s.x - sz / 2, y = s.y - sz / 2;
        if(s.ring){ const ro = (s.ro == null ? 1 : s.ro) * o; if(ro > .01) h += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${(sz * .64).toFixed(1)}" fill="none" stroke="${s.ring}" stroke-width="${(s.rw || 1.6).toFixed(2)}" opacity="${ro.toFixed(3)}"/>`; }
        h += `<use href="#pp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" fill="${s.c}"${o < 1 ? ` opacity="${o.toFixed(3)}"` : ""}/>`;
      }
      else if(s.t === "rc") h = `<rect x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${Math.max(0, s.w).toFixed(1)}" height="${Math.max(0, s.h).toFixed(1)}" rx="${(s.rx || 0).toFixed(1)}" fill="${s.f}" stroke="${s.st || "none"}" stroke-width="${(s.sw || 0).toFixed(2)}" opacity="${o.toFixed(3)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
      else if(s.t === "ln"){
        h = `<line x1="${s.x1.toFixed(1)}" y1="${s.y1.toFixed(1)}" x2="${s.x2.toFixed(1)}" y2="${s.y2.toFixed(1)}" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" opacity="${o.toFixed(3)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
        if(s.cap === "bar"){ const t = 5; h += `<path d="M${s.x1.toFixed(1)} ${(s.y1 - t).toFixed(1)}V${(s.y1 + t).toFixed(1)}M${s.x2.toFixed(1)} ${(s.y2 - t).toFixed(1)}V${(s.y2 + t).toFixed(1)}" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" opacity="${o.toFixed(3)}"/>`; }
      }
      else if(s.t === "tx") h = oneText(s);
      else if(s.t === "dt") h = `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${Math.max(.3, s.r).toFixed(2)}" fill="${s.c}" opacity="${o.toFixed(3)}"/>`;
      else if(s.t === "ic") h = `<path d="${ICON[s.name]}" transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${(s.s / 18).toFixed(3)})" fill="none" stroke="${s.c}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" opacity="${o.toFixed(3)}"/>`;
      else if(s.t === "pin") h = `<g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${(s.s / 20).toFixed(3)})" opacity="${o.toFixed(3)}"><path d="M0 9 C-6 1 -8 -2 -8 -6 A8 8 0 1 1 8 -6 C8 -2 6 1 0 9 Z" fill="${s.c}"/><circle cx="0" cy="-6" r="3.2" fill="#fff"/></g>`;
      layers[clamp(s.z == null ? 1 : s.z, 0, 3) + 1].push(h);
    });
    const defs = `<defs><symbol id="pp" viewBox="-10 -10 20 20"><circle cx="0" cy="-4.4" r="3.9"/><path d="M-7 9.6 C-7 2.3 -3.9 .4 0 .4 C3.9 .4 7 2.3 7 9.6 Z"/></symbol></defs>`;
    const out = defs + layers.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
  }

  /* ---------------- on top of the board ---------------- */
  function voteHTML(ask, opts){
    const v = S.vote;
    return `<div class="ovRow"><span class="ovAsk">${ask}</span>` + opts.map(([key, t]) => `<button type="button" class="ovChip${v === key ? " pick" : ""}" data-act="vote" data-v="${key}">${t}</button>`).join("") + `</div>`;
  }
  function msgHTML(h, cls){ return `<div class="ovRow"><span class="ovMsg${cls ? " " + cls : ""}">${h}</span></div>`; }
  function sortHTML(mode){
    const R = S.R;
    return `<div class="ovCard ovSt" style="--sf:${Math.max(13, G.u * .8).toFixed(1)}px">` + R.sits.map((o, j) => {
      const pick = S.tv[j];
      let btns;
      if(mode === "sort") btns = [["census", "Census"], ["sample", "Sample"]].map(([v, t]) => `<button type="button" class="stB${pick === v ? " pick" : ""}" data-act="tv" data-j="${j}" data-v="${v}">${t}</button>`).join("");
      else btns = [["census", "Census"], ["sample", "Sample"]].map(([v, t]) => `<span class="stB${v === o.a ? " ok" : pick === v ? " no" : " dim"}">${t}</span>`).join("");
      return `<div class="stRow"><span class="stTx"><b>${j + 1}.</b> ${o.t}${mode === "check" ? `<small>${o.why}</small>` : ""}</span><span class="stBtns">${btns}</span></div>`;
    }).join("") + `</div>`;
  }
  /* the survey question (tab 4), its pushy words marked once they are named */
  function questionHTML(k){
    const R = S.R, q = S.q, c = R.c, kd = q.kind, on = atS(k, "wrong");
    let h;
    const opts = kd === "opts" ? `<span class="qOpts"><span class="qoL">Choices:</span>${c.opts.c.map(x => `<span class="qo${on ? " mk" : ""}">${x}</span>`).join("")}</span>` : "";
    h = kd === "opts" ? c.opts.ask : markW(c[kd], on);
    let out = `<div class="ovCard ovQ" style="--qf:${Math.max(14, G.u * .96).toFixed(1)}px"><span class="qLab">The survey asks</span><span class="qTxt">“${h}”</span>${opts}`;
    if(atS(k, "fair")) out += `<span class="qLab fairL">A fair question</span><span class="qTxt fair">“${kd === "opts" ? c.fairOpts : c.q}”</span>`;
    out += `</div>`;
    if(isS(k, "guess")) out += voteHTML("Is it fair?", [["fair", "Fair"], ["lead", "Leading"], ["load", "Loaded words"], ["dbl", "Two questions in one"], ["opts", "Missing choices"]]);
    if(isS(k, "wrong")) out += msgHTML(`<b>${WRONG[kd][0]}</b>`, "bad");
    return out;
  }
  /* a report's graph: bars from y0 (honest = from 0), or a picture graph */
  function graphSVG(g, fix){
    const W = 300, H = 170, L = 40, B = 34, T = 14, Rt = 10, pw = W - L - Rt, ph = H - T - B;
    const bars = g.type === "bar" || (fix && fix.bars), y0 = fix && fix.y0 != null ? fix.y0 : g.y0 || 0;
    const mx = Math.max(...g.vals), top = mx <= 10 ? 10 : mx <= 25 ? 25 : mx <= 60 ? 60 : 100, n = g.vals.length;
    let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph: ${g.unit}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    if(bars){
      const Y = v => T + ph - (v - y0) / (top - y0) * ph, step = top - y0 <= 10 ? (top - y0 <= 6 ? 1 : 2) : top - y0 <= 25 ? 5 : top - y0 <= 60 ? 10 : 20;
      for(let v = y0; v <= top + 1e-9; v += step){ h += `<line x1="${L}" x2="${W - Rt}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e2e8f0"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#64748b">${v}</text>`; }
      const bw = pw / n * .5;
      g.vals.forEach((v, i) => { const cx = L + pw * (i + .5) / n; h += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(y0) - Y(v)).toFixed(1)}" fill="${i ? "#94a3b8" : "#2563eb"}" rx="2"/><text x="${cx.toFixed(1)}" y="${(H - B + 16).toFixed(1)}" font-size="12" text-anchor="middle" fill="#334155" font-weight="700">${g.cats[i]}</text>`; });
      h += `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}" stroke="#334155"/><line x1="${L}" x2="${W - Rt}" y1="${T + ph}" y2="${T + ph}" stroke="#334155"/>`;
      if(y0 > 0) h += `<path d="M${L - 5} ${T + ph - 3} l5 -4 l5 4" fill="none" stroke="#334155" class="brk"/>`;
    } else {
      /* the picture graph: a fish twice as tall AND twice as wide */
      const fish = (cx, cy, s, op) => `<g transform="translate(${cx} ${cy}) scale(${s})" opacity="${op}"><path d="M-12 0 C-6 -8 8 -8 12 0 C8 8 -6 8 -12 0 Z M12 0 L19 -6 L19 6 Z" fill="#0891b2"/><circle cx="-6" cy="-1.5" r="1.4" fill="#fff"/></g>`;
      h += fish(L + pw * .27, T + ph * .62, 1.25, 1) + fish(L + pw * .7, T + ph * .5, 2.5, 1);
      g.cats.forEach((cat, i) => { h += `<text x="${(L + pw * (i ? .7 : .27)).toFixed(1)}" y="${(H - B + 16).toFixed(1)}" font-size="12" text-anchor="middle" fill="#334155" font-weight="700">${cat}: ${g.vals[i]} t</text>`; });
    }
    h += `<text x="${W / 2}" y="${H - 4}" font-size="10.5" text-anchor="middle" fill="#64748b">${g.unit}</text></svg>`;
    return h;
  }
  function reportHTML(k){
    const R = S.R, rp = R.rp, fixed = atS(k, "fix");
    const vOf = key => rp.check[key] ? rp.check[key][0] : "unk";
    const shown = key => Object.keys(CSTEP).some(id => atS(k, id) && CSTEP[id].includes(key)) || (key === "num" && atS(k, "c4"));
    const nowStep = Object.keys(CSTEP).find(id => isS(k, id));
    const fresh = key => nowStep && (CSTEP[nowStep].includes(key) || (key === "num" && nowStep === "c4"));
    const hl = (key, txt) => `<span class="hl${shown(key) ? " on " + (key === "num" ? vOf("head") : vOf(key)) : ""}${fresh(key) ? " new" : ""}">${txt}</span>`;
    const body = rp.body.replace(/\[(\w+):([^\]]*)\]/g, (m, key, txt) => hl(key, txt));
    const head = fixed ? `<span class="fixL">A fairer headline</span>${rp.fix.head}` : hl("head", rp.head);
    const gFix = fixed && (rp.fix.y0 != null || rp.fix.bars) ? { y0:rp.fix.y0, bars:rp.fix.bars } : null;
    const rep = `<article class="rep"><div class="repTop"><b>${rp.outlet}</b><span>${rp.tag}</span></div><h3 class="repH">${head}</h3>` +
      `<p class="repB">${body}</p><figure class="repG ${shown("graph") && !fixed ? "on " + vOf("graph") : ""}${fresh("graph") ? " new" : ""}">${graphSVG(rp.graph, gFix)}${gFix ? `<figcaption class="fixL">Drawn fairly</figcaption>` : ""}</figure></article>`;
    const rows = CHECK.map(([key, t]) => {
      const on = shown(key), v = vOf(key), ico = !on ? "" : v === "ok" ? "✓" : v === "bad" ? "✗" : "?";
      return `<div class="chkRow${on ? " on " + v : ""}${fresh(key) ? " new" : ""}"><span class="chkI">${ico}</span><span class="chkT"><b>${t}</b>${on ? `<small>${rp.check[key][1]}</small>` : ""}</span></div>`;
    }).join("");
    let extra = "";
    if(isS(k, "guess")) extra = voteHTML("Do you trust it?", [["yes", "Trust it"], ["unsure", "Not sure"], ["no", "Don't trust it"]]);
    return `<div class="repWrap">${rep}<div class="chk"><div class="chkH">The checklist</div>${rows}</div></div>${extra}`;
  }
  function decideHTML(k){
    const D = S.R.D, worked = atS(k, "work"), dec = atS(k, "decide");
    const head = `<tr>${D.cols.map(c2 => `<th>${c2}</th>`).join("")}${worked ? `<th class="nc${isS(k, "work") ? " new" : ""}">${D.newCol}</th>` : ""}</tr>`;
    const rows = D.rows.map((r, i) => `<tr class="${dec && i === D.okRow ? "okR" : ""}">${r.map(c2 => `<td>${c2}</td>`).join("")}${worked ? `<td class="nc${isS(k, "work") ? " new" : ""}">${D.vals[i]}</td>` : ""}</tr>`).join("");
    const charts = (D.cA ? hbars(D.cA, D.cats, "#94a3b8", -1, false) : "") + (worked ? hbars(D.cB, D.cats, "#7c3aed", dec ? D.okRow : -1, isS(k, "work")) : "");
    let out = `<div class="ovCard dCard" style="--rf:${Math.max(14, G.u * 1.02).toFixed(1)}px"><div class="dAsk">${D.ask}</div><table class="dTab">${head}${rows}</table>${charts ? `<div class="dCharts">${charts}</div>` : ""}</div>`;
    if(isS(k, "guess")) out += voteHTML("We would:", D.opts.map(o => [o, o]));
    if(dec) out += msgHTML(`<b>Decision:</b> ${D.ok}`, "good");
    return out;
  }
  /* a small bar chart for a decision: the counts, then what they mean */
  function hbars(C, cats, col, hi, fresh){
    const W = 300, rh = 24, L = 70, R = 64, H = cats.length * rh + 26, mx = Math.max(...C.v);
    const fmt = v => (C.pre || "") + thou(v);
    let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${C.t}"><text x="0" y="13" font-size="12" font-weight="900" fill="#334155">${C.t}</text>`;
    C.v.forEach((v, i) => { const y = 22 + i * rh, w = (W - L - R) * v / mx; h += `<text x="${L - 6}" y="${y + 15}" font-size="12" font-weight="800" text-anchor="end" fill="#334155">${cats[i]}</text><rect x="${L}" y="${y + 3}" width="${w.toFixed(1)}" height="${rh - 8}" rx="4" fill="${i === hi ? "#16a34a" : col}"/><text x="${(L + w + 5).toFixed(1)}" y="${y + 15}" font-size="12" font-weight="800" fill="#0f172a">${fmt(v)}</text>`; });
    return `<figure class="dCh${fresh ? " new" : ""}">${h}</svg></figure>`;
  }
  /* the population, with the sample inside it */
  function popSampleSVG(named){
    const nm = S.R.nm, pl = named ? nm.pop : "?", sl = named ? nm.smp : "?";
    return `<svg class="psD" viewBox="0 0 640 236" role="img" aria-label="The sample is part of the population"><ellipse cx="320" cy="118" rx="310" ry="108" fill="#eef2ff" stroke="#1e3a8a" stroke-width="2"/>` +
      `<text x="320" y="44" font-size="15" font-weight="950" letter-spacing="1.2" text-anchor="middle" fill="#1e3a8a">POPULATION</text><text x="320" y="66" font-size="17" font-weight="800" text-anchor="middle" fill="#1e3a8a">${pl}</text>` +
      `<ellipse cx="320" cy="150" rx="190" ry="58" fill="#fdf2f8" stroke="#db2777" stroke-width="2"/><text x="320" y="142" font-size="15" font-weight="950" letter-spacing="1.2" text-anchor="middle" fill="#9d174d">SAMPLE</text><text x="320" y="166" font-size="17" font-weight="800" text-anchor="middle" fill="#9d174d">${sl}</text></svg>`;
  }
  function againHTML(){
    const q = S.q, m = q.meth;
    return `<div class="ovRow"><button type="button" class="ovChip go" data-act="again" title="The same town and the same method, a new random sample (A)">Take another sample</button>` +
      `<span class="ovAsk sm">Same town, another way:</span>` + METHS.filter(x => x !== m).map(x => `<button type="button" class="ovChip" data-act="meth" data-v="${x}">${METH[x].n}</button>`).join("") + `</div>`;
  }
  function ovFor(k){
    const q = S.q, R = S.R, id = idAt(k), u = G.u;
    if(!q || !R) return null;
    const topStyle = w => `left:50%;top:${(u * .3).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 14, w || 980)}px;`;
    if(q.tab === 5 && k >= 1){
      const say = id === "say" || id === "sent", sent = say ? `<div class="ovCard ovSent" style="--sf:${Math.max(14, u * .9).toFixed(1)}px">${sentenceHTML(id === "sent")}</div>` : "";
      if(q.kind === "decide") return { key:"dec", top:true, mid:true, html:decideHTML(k) + sent, style:topStyle(Math.min(G.W - 14, u * 58)), on:isS(k, "guess") || id === "say", fit:true };
      return { key:"rep", top:true, mid:true, html:`<div style="--rf:${Math.max(13, G.u * .95).toFixed(1)}px">${reportHTML(k)}</div>` + sent, style:topStyle(G.W - 14), on:isS(k, "guess") || id === "say", fit:true };
    }
    if(q.tab === 1 && q.kind === "which"){
      if(id === "sort" || id === "check") return { key:"sort" + id, top:true, mid:true, html:sortHTML(id).replace(/--sf:[\d.]+px/, `--sf:${Math.max(14, u * 1.02).toFixed(1)}px`), style:topStyle(Math.min(G.W - 14, u * 56)), on:id === "sort" };
      if(id === "name" || id === "named") return { key:"name", top:true, mid:true, html:`<div class="ovCard ovSent" style="--sf:${Math.max(15, u * 1.05).toFixed(1)}px">${sentenceHTML(id === "named")}</div>${popSampleSVG(id === "named")}`, style:topStyle(Math.min(G.W - 14, u * 52)), on:id === "name" };
      return null;
    }
    if(id === "say" || id === "sent"){
      const filled = id === "sent", more = q.tab === 2 && filled && !HOOK.noAgain ? `<div style="margin-top:8px">${againHTML()}</div>` : "";
      return { key:"sent", top:true, html:`<div class="ovCard ovSent" style="--sf:${Math.max(14, u * .92).toFixed(1)}px">${sentenceHTML(filled)}</div>${more}`, style:topStyle(Math.min(G.W - 14, u * 52)), on:!filled || !!more };
    }
    if(q.tab === 4 && q.kind !== "nr" && k >= 1) return { key:"q4", top:true, html:questionHTML(k), style:topStyle(Math.min(G.W - 14, u * 52)), on:isS(k, "guess") };
    if(id === "guess"){
      let ask, opts;
      if(q.tab === 1){ ask = "The town:"; opts = GBAND.map(g => [g[0], g[1]]); }
      else if(q.tab === 2){ ask = "The sample will be:"; opts = [["close", "Close"], ["high", "Too high"], ["low", "Too low"]]; }
      else if(q.tab === 3){ ask = "Closest together:"; opts = [["10", "Samples of 10"], ["40", "Samples of 40"], ["160", "Samples of 160"], ["same", "All the same"]]; }
      else { ask = "The replies will be:"; opts = [["like", "Like the town"], ["not", "Not like the town"]]; }
      return { key:"vote" + q.tab, top:true, html:voteHTML(ask, opts), style:topStyle(), on:true };
    }
    if(q.tab === 2){
      const m = q.meth, Q = R.S;
      if(id === "draw") return { key:"m", top:true, html:msgHTML(`Random numbers: <span class="num">${Q.nums.slice(0, 8).join(", ")}, …</span>`), style:topStyle(), on:false };
      if(id === "site" || id === "pickC") return { key:"m", top:true, html:msgHTML(`The surveyor: ${R.c.site.t}`), style:topStyle(), on:false };
      if(id === "poll" || id === "pickP") return { key:"m", top:true, html:msgHTML(`${cap(R.c.poll.t)}: anyone can answer`), style:topStyle(), on:false };
      if(atS(k, "compare") && !HOOK.noAgain) return { key:"again", top:true, html:againHTML(), style:topStyle(), on:true };
    }
    if(q.tab === 4 && q.kind === "nr" && (id === "invite" || id === "reply")) return { key:"m", top:true, html:msgHTML(id === "invite" ? "100 letters, to homes chosen at random" : `${R.NR.rep.length} replies came back`), style:topStyle(), on:false };
    return null;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), want = [], B = ovFor(k);
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    if(B) want.push([B, seg(prog, .3, 1)]);
    if(S.pr < 1 && k > 0){ const A = ovFor(k - 1); if(A && (!B || A.key !== B.key)) want.push([A, 1 - seg(prog, 0, .45)]); }
    if(B && want.length === 1 && S.pr < 1 && k > 0){ const A = ovFor(k - 1); if(A && A.key === B.key) want[0][1] = 1; }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; el.dataset.fit = ""; }
      el.style.cssText = o.style + `opacity:${op.toFixed(3)};` + (el.dataset.sc ? `--sc:${el.dataset.sc};` : "");
      el.classList.toggle("on", !!o.on && op > .6);
      if(o.fit) fitOv(el, o.key);
      if(o.mid && window.innerWidth > 700){ const t = Math.max(G.u * .3, (G.H - el.offsetHeight) / 2); el.style.top = t.toFixed(0) + "px"; }
      if(o.top){ const hh = el.offsetTop + el.offsetHeight; if(Math.abs(hh - (G.ovH[o.key] || 0)) > 2){ G.ovH[o.key] = hh; lastSvg = ""; requestAnimationFrame(() => draw()); } }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
    growForOverlay(B);
  }
  /* a report or a decision must fit the board: shrink its type until it does (not below 70%) */
  function fitOv(el, key){
    const sig = G.W + "x" + G.H + "|" + el.dataset.sig.length;
    if(el.dataset.fit === sig) return;
    el.style.setProperty("--sc", "1");
    let sc = 1;
    const room = (window.innerWidth <= 700 ? 9999 : G.H - G.u * .8);
    for(let i = 0; i < 8 && el.offsetHeight + el.offsetTop > room && sc > .7; i++){ sc -= .05; el.style.setProperty("--sc", sc.toFixed(2)); }
    el.dataset.sc = sc.toFixed(2); el.dataset.fit = sig;
  }
  /* on a phone the board is a fixed height: a tall card would cover the town, so the board grows */
  function growForOverlay(B){
    if(HOOK.noGrow && window.innerWidth > 700) return;
    const w = $("boardWrap");
    if(!(window.innerWidth <= 700) || !B || !B.top || !G.ovH[B.key]){ if(w.style.height){ w.style.height = ""; } return; }
    const q = S.q, extra = q.tab === 5 || (q.tab === 1 && q.kind === "which") ? G.u * 1.5 : G.u * 16;
    const need = Math.round(G.ovH[B.key] + extra);
    const base = Math.min(620, Math.max(380, window.innerWidth * 1.2));
    const h = Math.max(base, need) + "px";
    if(w.style.height !== h) w.style.height = h;
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get AGEL(){ return AGEL; },
      get AGEW(){ return AGEW; },
      get CC(){ return CC; },
      get CHECK(){ return CHECK; },
      get COL(){ return COL; },
      get COLS(){ return COLS; },
      get CONC(){ return CONC; },
      get CSTEP(){ return CSTEP; },
      get CTX(){ return CTX; },
      get DECIDE(){ return DECIDE; },
      get FLAWS(){ return FLAWS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GBAND(){ return GBAND; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get ICON(){ return ICON; },
      get IDX(){ return IDX; },
      get KEY_FS(){ return KEY_FS; },
      get KINDS(){ return KINDS; },
      get LG(){ return LG; },
      get METH(){ return METH; },
      get METHS(){ return METHS; },
      get MINUS(){ return MINUS; },
      get NAMES(){ return NAMES; },
      get NPOP(){ return NPOP; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PART(){ return PART; },
      get REPORTS(){ return REPORTS; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SITS(){ return SITS; },
      get ST(){ return ST; },
      get SUBS(){ return SUBS; },
      get TAG(){ return TAG; },
      get TOWN(){ return TOWN; },
      get WL(){ return WL; },
      get WRONG(){ return WRONG; },
      get againHTML(){ return againHTML; },
      get ageKeySp(){ return ageKeySp; },
      get ageMix(){ return ageMix; },
      get allocate(){ return allocate; },
      get andList(){ return andList; },
      get atS(){ return atS; },
      get blend(){ return blend; },
      get buildSteps(){ return buildSteps; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get clamp(){ return clamp; },
      get countYes(){ return countYes; },
      get ctxOf(){ return ctxOf; },
      get decideHTML(){ return decideHTML; },
      get derive(){ return derive; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get finish(){ return finish; },
      get fitOv(){ return fitOv; },
      get frame(){ return frame; },
      get graphSVG(){ return graphSVG; },
      get growForOverlay(){ return growForOverlay; },
      get hbars(){ return hbars; },
      get hexRGB(){ return hexRGB; },
      get histKey(){ return histKey; },
      get idAt(){ return idAt; },
      get inS(){ return inS; },
      get isS(){ return isS; },
      get keyHeight(){ return keyHeight; },
      get keyLayout(){ return keyLayout; },
      get keyRows(){ return keyRows; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get legendSp(){ return legendSp; },
      get lerp(){ return lerp; },
      get listSp(){ return listSp; },
      get makeQ(){ return makeQ; },
      get makeTown(){ return makeTown; },
      get markW(){ return markW; },
      get marksOf(){ return marksOf; },
      get mid90(){ return mid90; },
      get mins(){ return mins; },
      get mixC(){ return mixC; },
      get mixLine(){ return mixLine; },
      get msgHTML(){ return msgHTML; },
      get newSeed(){ return newSeed; },
      get nonResponse(){ return nonResponse; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ovFor(){ return ovFor; },
      get pYes(){ return pYes; },
      get panelSp(){ return panelSp; },
      get pc1(){ return pc1; },
      get pcEq(){ return pcEq; },
      get pcS(){ return pcS; },
      get pct(){ return pct; },
      get personXY(){ return personXY; },
      get pick(){ return pick; },
      get plainW(){ return plainW; },
      get plotGeo(){ return plotGeo; },
      get plotsSp(){ return plotsSp; },
      get popSampleSVG(){ return popSampleSVG; },
      get ptsS(){ return ptsS; },
      get qKey(){ return qKey; },
      get qSig(){ return qSig; },
      get qt(){ return qt; },
      get questionHTML(){ return questionHTML; },
      get r10(){ return r10; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get reportHTML(){ return reportHTML; },
      get rng(){ return rng; },
      get sampleOf(){ return sampleOf; },
      get save(){ return save; },
      get sayStep(){ return sayStep; },
      get says(){ return says; },
      get scene(){ return scene; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get sentenceHTML(){ return sentenceHTML; },
      get sentenceParts(){ return sentenceParts; },
      get sentenceText(){ return sentenceText; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get shuffleSeeded(){ return shuffleSeeded; },
      get sims(){ return sims; },
      get sortHTML(){ return sortHTML; },
      get stripGeo(){ return stripGeo; },
      get stripRowH(){ return stripRowH; },
      get stripSp(){ return stripSp; },
      get sum(){ return sum; },
      get thou(){ return thou; },
      get tipOf(){ return tipOf; },
      get topPad(){ return topPad; },
      get townGeo(){ return townGeo; },
      get townSp(){ return townSp; },
      get townTruth(){ return townTruth; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get voteHTML(){ return voteHTML; },
      get wConv(){ return wConv; },
      get wSelf(){ return wSelf; },
      get whyTip(){ return whyTip; }
  };
})(HOOK);

/* =====================================================================
   PICTURES ON THE CARD (tools/data-c-quiz/pics.js; shared with the
   worksheet): 100 surveys of each size as dot plots, a report as the
   tool draws it, a graph, a table. A picture marked data-same is the
   model's own first view: beside the model the card points to it
   instead of drawing it twice.
   ===================================================================== */
const PC = (() => {
  const SAME = (on, what) => on ? ` data-same="1" data-what="${what}"` : "";
  const BIN = [10, 2.5, 2.5];
  /* R: the tool's derive of a tab 3 question. o: { same, order:[row indexes], labels:[…], m90 (brackets), mm (paper width) } */
  function dots(R, o){
    o = o || {};
    const order = o.order || [0, 1, 2], W = 560, L = o.labels ? 58 : 128, Rt = 16, rh = 62, top = 8, axH = 40, H = top + order.length * rh + axH;
    const X = v => L + (W - L - Rt) * v / 100;
    const counts = order.map(j => { const c = {}; R.runs[j].forEach(v => { const b = Math.round(v / BIN[j]); c[b] = (c[b] || 0) + 1; }); return c; });
    let d = 10;
    const fits = dd => order.every((j, r) => { const binPx = (W - L - Rt) * BIN[j] / 100, cpb = Math.max(1, Math.min(3, Math.floor(binPx * .92 / dd))); return Math.ceil(Math.max(...Object.values(counts[r])) / cpb) * dd <= rh - 14; });
    while(d > 2.2 && !fits(d)) d -= .2;
    const size = o.mm ? ` width="${o.mm}mm" height="${(o.mm * H / W).toFixed(1)}mm"` : "";
    let h = `<svg class="pcPic pcFit pcDots" viewBox="0 0 ${W} ${H}"${size}${SAME(o.same, "The dot plot")} role="img" aria-label="Dot plots: 100 surveys of each size, the percentage saying yes in each">`;
    order.forEach((j, r) => {
      const y0 = top + (r + 1) * rh - 6, binPx = (W - L - Rt) * BIN[j] / 100, cpb = Math.max(1, Math.min(3, Math.floor(binPx * .92 / d))), cnt = {};
      h += `<line x1="${L}" x2="${W - Rt}" y1="${y0 + d * .55}" y2="${y0 + d * .55}" stroke="#e2e8f0"/>`;
      const lab = o.labels ? o.labels[r] : `Samples of ${R.sizes[j]}`;
      h += `<text x="${o.labels ? 18 : 6}" y="${(y0 - rh / 2 + 10).toFixed(1)}" font-size="${o.labels ? 22 : 14}" font-weight="900" fill="#0f172a">${lab}</text>`;
      R.runs[j].forEach(v => {
        const b = Math.round(v / BIN[j]), c0 = cnt[b] || 0; cnt[b] = c0 + 1;
        const col = c0 % cpb, row = Math.floor(c0 / cpb), x = X(b * BIN[j]) + (col - (cpb - 1) / 2) * d, y = y0 - row * d;
        h += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(d * .42).toFixed(2)}" fill="#2563eb"/>`;
      });
      if(o.m90){
        const [a, b] = R.m90[j], yb = y0 - rh + 20;
        h += `<line x1="${X(a).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="${yb}" y2="${yb}" stroke="#7c3aed" stroke-width="2.4"/><line x1="${X(a).toFixed(1)}" x2="${X(a).toFixed(1)}" y1="${yb - 5}" y2="${yb + 5}" stroke="#7c3aed" stroke-width="2"/><line x1="${X(b).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="${yb - 5}" y2="${yb + 5}" stroke="#7c3aed" stroke-width="2"/>`;
      }
    });
    const yAx = top + order.length * rh + 4;
    h += `<line x1="${L}" x2="${W - Rt}" y1="${yAx}" y2="${yAx}" stroke="#334155" stroke-width="1.4"/>`;
    for(let v = 0; v <= 100; v += 10) h += `<line x1="${X(v)}" x2="${X(v)}" y1="${yAx}" y2="${yAx + 5}" stroke="#334155"/>` + (v % 20 === 0 ? `<text x="${X(v)}" y="${yAx + 19}" font-size="12.5" text-anchor="middle" fill="#475569">${v}%</text>` : "");
    h += `<text x="${W - Rt}" y="${yAx + 35}" font-size="12" text-anchor="end" fill="#64748b">said yes, in each survey (one dot = one survey)</text></svg>`;
    return h;
  }
  /* a report as the tool draws it, before it is checked */
  function report(rp, o){
    o = o || {};
    const body = rp.body.replace(/\[(\w+):([^\]]*)\]/g, "$2");
    return `<div class="pcRep"${SAME(o.same, "The report")}><article class="rep"><div class="repTop"><b>${rp.outlet}</b><span>${rp.tag}</span></div><h3 class="repH">${rp.head}</h3>`
      + `<p class="repB">${body}</p><figure class="repG">${SS.graphSVG(rp.graph, null)}</figure></article></div>`;
  }
  /* a bar graph from y0 (any size of numbers): nice steps of 1, 2 or 5 of something, a break mark when y0 isn't 0 */
  function barsSVG(g){
    const W = 300, H = 170, L = 46, B = 34, T = 14, Rt = 10, pw = W - L - Rt, ph = H - T - B, y0 = g.y0 || 0, mx = Math.max(...g.vals), n = g.vals.length;
    const span = mx - y0, raw = span / 5, p10 = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 5, 10].map(k => k * p10).find(v => v >= raw) || 10 * p10;
    const top = y0 + Math.ceil(span * 1.08 / step) * step, Y = v => T + ph - (v - y0) / (top - y0) * ph;
    let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph: ${g.unit}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    for(let v = y0; v <= top + 1e-9; v += step) h += `<line x1="${L}" x2="${W - Rt}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e2e8f0"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#64748b">${thou(v)}</text>`;
    const bw = pw / n * .5;
    g.vals.forEach((v, i) => { const cx = L + pw * (i + .5) / n; h += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(y0) - Y(v)).toFixed(1)}" fill="${i ? "#94a3b8" : "#2563eb"}" rx="2"/><text x="${cx.toFixed(1)}" y="${(H - B + 16).toFixed(1)}" font-size="12" text-anchor="middle" fill="#334155" font-weight="700">${g.cats[i]}</text>`; });
    h += `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}" stroke="#334155"/><line x1="${L}" x2="${W - Rt}" y1="${T + ph}" y2="${T + ph}" stroke="#334155"/>`;
    if(y0 > 0) h += `<path d="M${L - 5} ${T + ph - 3} l5 -4 l5 4" fill="none" stroke="#334155"/>`;
    return h + `<text x="${W / 2}" y="${H - 4}" font-size="10.5" text-anchor="middle" fill="#64748b">${g.unit}</text></svg>`;
  }
  function graph(g, o){
    o = o || {};
    const svg = g.type === "bar" && Math.max(...g.vals) > 100 ? barsSVG(g) : SS.graphSVG(g, null);
    return `<figure class="pcGraph"${SAME(o.same, "The graph")}>${o.title ? `<figcaption>${o.title}</figcaption>` : ""}${svg}</figure>`;
  }
  function table(cols, rows, o){
    o = o || {};
    return `<div class="pcTab"${SAME(o.same, "The table")}>${o.ask ? `<p class="pcAsk">${o.ask}</p>` : ""}<table class="dTab"><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
  }
  return { dots, report, graph, table, barsSVG };
})();

const SS = ENG.ss;
const { pct, pcS, pc1, ptsS, thou, CTX, ctxOf, plainW, marksOf, says, countYes, townTruth, METH, METHS, allocate, sampleOf, sims, mid90, ageMix,
  SITS, NAMES, CHECK, REPORTS, FLAWS, DECIDE, makeTown, NPOP, AGEW, AGEL, SUBS, TOWN, graphSVG, WRONG } = SS;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const unitAfter = u => !u ? "" : u === "$" ? "" : u;
const unitBefore = u => u === "$" ? "$" : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily"];
const qt = s => `“${s}”`;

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
   QUESTIONS — the data comes from the teaching tool's own makeQ and
   derive (the same town, the same samples, the same reports), so the
   answer and the model agree. An item: { cat, eng, mq (the tool's
   question, or null), R (the tool's derive of it), stop (the step the
   model stops at before checking), start (the step it opens on), set
   (the tool's settings for the model), mask (values hidden until the
   question is checked), q (the question), pic (a picture or table on the
   card; data-same when it is the model's own first view), lines (the
   answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "ss" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "" };
}
/* one box: { ans, dp (null = exactly), tol, slips:[{ x, msg }], unit, pre, post } */
function ONE(o){
  const tol = o.tol || 0;
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > tol + 1e-9);
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keep(o.slips), alt:[], int:!!o.int, pct:!!o.pct };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre.trim()}</span> ` : ""}${unitBefore(u)}@F0@${UNIT(o.post != null ? o.post : unitAfter(u))}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:o.dp == null ? null : o.dp, tol:null, slips:keep((o.slips || [])[i], a), alt:[], int:!!o.int, pct:!!o.pct }));
  const post = i => UNIT((o.units || [])[i] || "");
  const total = o.labs.join("").length;
  const lines = o.rows || total > 26 || o.ans.length > 2 ? o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`)
    : [o.labs.map((l, i) => `<span class="ansW${i ? " sep" : ""}">${l}</span> @F${i}@${post(i)}`).join(" ")];
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk, sum:o.sum }));
  /* on paper every answer has a row of its own */
  it.plines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* a sentence with gaps: o.tpl has @G0@, @G1@…; o.gaps = [{ opts, ok }] (the choices stay in the order given) */
function GAPS(o){
  return itemOf(o, [], stepOf(o.cat, "gaps", { gaps:o.gaps, tpl:o.tpl, why:o.why }));
}
/* make a tool question that passes the tool's own check and the test: { q, R } */
function gen(tab, kind, test, opt){
  for(let t = 0; t < 160; t++){
    const q = SS.makeQ(tab, kind, opt || {});
    if(!q || !SS.okQ(q).ok) continue;
    const R = SS.derive(q);
    if(test && !test(q, R)) continue;
    return { q, R };
  }
  return null;
}
/* the tool's settings for the model: no votes (they need the class), the sentence at the end */
const ssSet = (tab, o) => Object.assign({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", ctx:"mix", size:40, pred:false, cost:true, early:false, sent:true }, o || {});
const MW = m => METH[m].n.toLowerCase();
const methName = m => ({ random:"simple random", system:"systematic", strat:"stratified", conv:"convenience", self:"self-selected" })[m];
/* a percentage typed: 57.5 or 57.5% (the % is read as a unit) */
const PCT = { unit:"%", post:"%" };
/* the usual slips with a percentage: the count itself, or the wrong total */
const pcSlips = (y, n, extra) => [{ x:y, msg:`That's how many said yes. As a percentage: ${y} ÷ ${n} × 100.` }, { x:r10(n - y), msg:"That's how many said no." }, { x:r10(100 - pct(y, n)), msg:"That's the percentage who said no." }].concat(extra || []);

/* =====================================================================
   SAMPLES AND SAMPLING — census or sample, the population and the sample,
   the percentage in a sample and what it says about the town, the five
   ways to choose, systematic and stratified samples, sample size and bias.
   ===================================================================== */
const pickN = (a, n) => shuffle(a).slice(0, n);
const CEN_A = { census:"A census", sample:"A sample" };
const CEN_GEN = { census:"Asking everyone is always more accurate, so a census is always best.", sample:"A sample is always quicker, so a sample is always best." };
/* the tool's "which" question, with five worked situations that are not the ones asked about */
function whichQ(not, nameIx){
  const q = SS.makeQ(1, "which", {});
  q.sits = shuffle(SITS.map((_, i) => i).filter(i => !not.includes(i))).slice(0, 5);
  if(nameIx != null) q.name = nameIx;
  return { q, R:SS.derive(q) };
}
/* ---------- census or sample? ---------- */
function samCen(level){
  const cat = "dc-cen";
  if(level === "sweet" || level === "mild"){
    const si = Math.floor(Math.random() * SITS.length), s = SITS[si], m = whichQ([si]);
    const opp = s.a === "census" ? "sample" : "census";
    const base = { cat, mq:m.q, R:m.R, set:ssSet(1), stop:"check", ctx:"sit" + si };
    if(level === "sweet") return MC(Object.assign(base, { q:`${s.t} Should this be a <b>census</b> (ask or check every one) or a <b>sample</b> (just some)?`,
      opts:[CEN_A.census, CEN_A.sample], right:s.a === "census" ? 0 : 1, keep:true, row:true, why:() => `${CEN_A[s.a]}. ${s.why}` }));
    const other = SITS.filter((x, j) => j !== si && x.a === opp && x.why !== s.why);
    return MC(Object.assign(base, { q:`${s.t} Which is the best reason?`,
      opts:[`${CEN_A[s.a]}: ${lc(s.why)}`, `${CEN_A[opp]}: ${lc(CEN_GEN[opp])}`, `${CEN_A[opp]}: ${lc(pick(other).why)}`], why:() => `${CEN_A[s.a]}. ${s.why}` }));
  }
  /* Medium and Spicy: which one of three (or four) should be the other kind? */
  const want = pick(["census", "sample"]), k = level === "spicy" ? 4 : 3;
  const ri = pick(SITS.map((x, j) => j).filter(j => SITS[j].a === want)), rest = pickN(SITS.map((x, j) => j).filter(j => SITS[j].a !== want), k - 1);
  const m = whichQ([ri].concat(rest));
  return MC({ cat, mq:m.q, R:m.R, set:ssSet(1), stop:"check", ctx:"sit" + ri,
    q:`Which of these should be a <b>${want}</b>${want === "census" ? " (ask or check every one)" : " (just some)"}?`, opts:[SITS[ri].t].concat(rest.map(j => SITS[j].t)),
    why:() => `${SITS[ri].t.replace(/\.$/, "")}: ${lc(SITS[ri].why)} The others are ${want === "census" ? "samples" : "censuses"}.` });
}
/* ---------- the population and the sample ---------- */
function samPop(level){
  const cat = "dc-pop", ni = Math.floor(Math.random() * NAMES.length), nm = NAMES[ni], m = whichQ([], ni);
  const base = { cat, mq:m.q, R:m.R, set:ssSet(1), start:"name", stop:"name", ctx:"name" + ni };
  const why = () => `The population is everyone (or everything) the question is about: ${nm.pop}. The sample is the ones actually asked or measured: ${nm.smp}.`;
  if(level === "sweet") return MC(Object.assign(base, { q:`${nm.t} What is the <b>population</b>?`, opts:[cap(nm.pop), cap(nm.smp), cap(nm.other)], why }));
  if(level === "mild") return MC(Object.assign(base, { q:`${nm.t} What is the <b>sample</b>?`, opts:[cap(nm.smp), cap(nm.pop), cap(nm.other)], why }));
  const opts = shuffle([nm.pop, nm.smp, nm.other]);
  return GAPS(Object.assign(base, { q:`${nm.t} Choose a word for each gap.`, tpl:"The population is @G0@. The sample is @G1@.",
    gaps:[{ opts, ok:nm.pop }, { opts, ok:nm.smp }], why }));
}
/* ---------- the percentage of a sample ---------- */
const sizeFor = level => level === "sweet" ? pick([20, 40]) : level === "mild" ? 40 : 80;
function samPc(level){
  const n = sizeFor(level), g = gen(1, "town", (q, R) => R.y > 2 && R.y < n - 2, { n });
  if(!g) return null;
  const { q, R } = g, c = R.c, y = R.y, p = R.pc;
  return ONE({ cat:"dc-pc", mq:q, R, set:ssSet(1), stop:"sample", mask:{ v:{ sp:"?" }, strip:{ smp:"?" } }, ctx:c.id,
    q:`The council asks ${qt(c.q)} A random sample of ${n} people: <b>${y}</b> say yes. What percentage of the sample said yes?`,
    ans:p, dp:2, post:"%", slips:pcSlips(y, n), why:() => `${y} ÷ ${n} × 100 = ${V(p)}%.` });
}
/* ---------- from the sample to the town ---------- */
function samScale(level){
  const n = level === "mild" ? 40 : level === "medium" ? pick([20, 80]) : 80, g = gen(1, "town", (q, R) => R.y > 2 && R.y < n - 2, { n });
  if(!g) return null;
  const { q, R } = g, c = R.c, y = R.y, p = R.pc, est = r10(y * NPOP / n);
  return ONE({ cat:"dc-scale", mq:q, R, set:ssSet(1), stop:"sample", mask:{ v:{ ty:"?", tp:"?" }, strip:{ cen:"?", town:"?" } }, ctx:c.id,
    q:`A random sample of ${n} of the ${NPOP} people in ${TOWN}: <b>${y}</b> say yes to ${c.short}. Estimate how many of the ${NPOP} would say yes.`,
    ans:est, int:true, post:"people", slips:[{ x:p, msg:`That's the percentage of the sample. Now find ${pcS(p)} of ${NPOP}.` }, { x:y, msg:`That's the sample. Scale it up to all ${NPOP}.` }],
    why:() => `${y} of ${n} is ${pcS(p)}, and ${pcS(p)} of ${NPOP} is ${est} (or ${y} × ${NPOP / n}). A census found ${R.tr.y}: an estimate is close, not exact.` });
}
/* ---------- how close was the sample? ---------- */
function samClose(level){
  const g = gen(1, "town", (q, R) => Math.abs(R.pc - R.tr.pc) >= .5, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, d = r10(Math.abs(R.pc - R.tr.pc));
  return ONE({ cat:"dc-close", mq:q, R, set:ssSet(1), stop:"sample", ctx:c.id,
    q:`About ${c.short}: a census of all ${NPOP} people found <b>${pcS(R.tr.pc)}</b> say yes. A random sample of 40 found <b>${pcS(R.pc)}</b>. How many percentage points apart are they?`,
    ans:d, dp:2, post:"percentage points", why:() => `${V(Math.max(R.pc, R.tr.pc))} − ${V(Math.min(R.pc, R.tr.pc))} = ${V(d)} percentage points: close, for a tenth of the work.` });
}
/* ---------- which way of choosing? (descriptions, made up) ---------- */
const MDESC = {
  random:["A computer picks 50 student ID numbers at random from the school's 1,200.", "The names of all 300 club members go in a hat, and 30 are drawn out.",
    "Each of the 2,000 households is numbered, and a random number generator picks 100 of them.", "A teacher numbers the 28 students in her class and rolls dice to choose 6."],
  system:["Every 10th name on the school roll is chosen, starting from the 4th.", "A factory tests every 50th bottle that comes off the line, from a random start.",
    "A librarian checks every 25th book in the catalogue, starting at book 9.", "A council takes every 20th house on its list of houses, from house 13."],
  strat:["A school picks 10 students at random from each of its six year groups, which are all the same size.", "A council works out each suburb's share of the town, then picks that many people at random from each suburb.",
    "A gym picks members at random from its morning, afternoon and evening groups, in proportion to the size of each group.", "A club picks juniors and seniors at random, in proportion to how many of each it has."],
  conv:["A student asks the first 30 people she meets at the bus stop.", "A reporter asks people in the shopping centre on a Tuesday morning.",
    "A teacher asks the students who sit in the front two rows.", "A council officer asks people walking past the town hall at lunchtime."],
  self:["A radio station asks listeners to phone in and vote.", "A website puts up a poll that anyone can answer.",
    "A council leaves feedback forms at the library for anyone to fill in.", "A TV show asks viewers to text YES or NO."]
};
const MSAMPLE = { random:"A simple random sample", system:"A systematic sample", strat:"A stratified sample", conv:"A convenience sample", self:"A self-selected sample" };
const MWHY = {
  random:"Everyone has the same chance of being chosen, like names from a hat.", system:"Every kth one from a list (or a line), starting at a random place.",
  strat:"The population is split into groups, and each group gets its share, chosen at random inside the group.",
  conv:"The people who are easiest to reach: whoever is there.", self:"The people who choose to answer: usually the ones who feel strongly."
};
function samMeth(level){
  const pool = level === "sweet" ? ["random", "conv", "self"] : METHS;
  const m = pick(pool), d = pick(MDESC[m]), others = pickN(pool.filter(x => x !== m), level === "sweet" ? 2 : 3);
  return MC({ cat:"dc-meth", q:`${d} What kind of sample is this?`, opts:[MSAMPLE[m]].concat(others.map(x => MSAMPLE[x])), two:level !== "sweet",
    why:() => `${MSAMPLE[m]}: ${lc(MWHY[m])}`, ctx:"desc" + m });
}
/* ---------- fair or biased? ---------- */
const FAIRR = {
  random:"Fair: everyone has the same chance of being chosen.", system:"Fair: it goes right through the list, so everyone has the same chance (unless the list has a pattern).",
  strat:"Fair: every group gets its share, chosen at random.", conv:"Biased: the people easiest to reach aren't like everyone else.", self:"Biased: the people who choose to answer usually feel strongly."
};
function samFair(level){
  const pool = level === "sweet" ? ["random", "conv", "self"] : METHS, m = pick(pool), d = pick(MDESC[m]), fair = METH[m].fair;
  if(level === "sweet") return MC({ cat:"dc-fair", q:`${d} Is this way of choosing likely to be fair, or biased?`, opts:["Likely to be fair", "Likely to be biased"], right:fair ? 0 : 1, keep:true, row:true,
    why:() => FAIRR[m], ctx:"fair" + m });
  const wrong = fair ? ["Biased: it doesn't ask everyone.", "Biased: the sample is too small to be fair.", "Fair: it doesn't matter how they are chosen, only how many."]
    : ["Fair: anyone could have been chosen.", "Fair: enough people answered.", "Biased: it doesn't ask everyone."];
  return MC({ cat:"dc-fair", q:`${d} Is this likely to be fair? Why?`, opts:[FAIRR[m]].concat(pickN(wrong, 3)), two:false, why:() => FAIRR[m], ctx:"fair" + m });
}
/* ---------- systematic: every kth ---------- */
function samSys(level){
  const cat = "dc-sys";
  if(level === "sweet" || level === "mild"){
    const n = level === "sweet" ? pick([40, 80]) : 40, g = gen(2, "system", null, { n });
    if(!g) return null;
    const { q, R } = g, Q = R.S, k = Q.k;
    if(level === "sweet") return ONE({ cat, mq:q, R, set:ssSet(2), stop:"list", ctx:"sys" + n,
      q:`The council's list has all ${NPOP} people, numbered 1 to ${NPOP}. It wants a systematic sample of ${n}. It should take every ___th person. What number goes in the gap?`,
      ans:k, int:true, slips:[{ x:n, msg:"That's how many people. Share the list out: 400 ÷ the number of people." }], why:() => `${NPOP} ÷ ${n} = ${k}: every ${k}th person, right through the list.` });
    const j = pick([4, 5, 6]), ans = Q.start + (j - 1) * k;
    return ONE({ cat, mq:q, R, set:ssSet(2), stop:"every", ctx:"sys" + n,
      q:`A systematic sample of ${n} from the council's list of ${NPOP}: every ${k}th person, starting at number <b>${Q.start}</b>. What is the number of the ${["", "first", "second", "third", "fourth", "fifth", "sixth"][j]} person chosen?`,
      ans, int:true, slips:[{ x:Q.start + j * k, msg:`Count the start as the first person: ${Q.start} is the first.` }],
      why:() => `${Array.from({ length:j }, (_, i) => Q.start + i * k).join(", ")}: add ${k} each time.` });
  }
  /* Medium and Spicy: other lists */
  const L = pick([[600, 30], [900, 45], [1200, 40], [750, 25], [480, 24], [1500, 60]]), k = L[0] / L[1], s = 1 + Math.floor(Math.random() * k), j = level === "spicy" ? pick([10, 12, 20]) : 3;
  if(level === "medium" && Math.random() < .5) return ONE({ cat, q:`A school wants a systematic sample of ${L[1]} of its ${thou(L[0])} students from the roll. Every how many-th student should it take?`,
    ans:k, int:true, slips:[{ x:L[1], msg:"That's how many students. Share the roll out: students ÷ sample size." }], why:() => `${thou(L[0])} ÷ ${L[1]} = ${k}: every ${k}th student, from a random start between 1 and ${k}.` });
  const ord = j === 3 ? "third" : `${j}th`, ans = s + (j - 1) * k;
  return ONE({ cat, q:`A systematic sample of ${L[1]} from a list of ${thou(L[0])}: every ${k}th, starting at number <b>${s}</b>. What is the number of the ${ord} one chosen?`,
    ans, int:true, slips:[{ x:s + j * k, msg:`Count the start as the first: ${s} is the first one chosen.` }, { x:j * k, msg:`Start at ${s}, not at 0.` }],
    why:() => `${s} + ${j - 1} × ${k} = ${ans}: the first is ${s}, and each one after it is ${k} further on.` });
}
/* a list with a pattern (Spicy) */
const SYSPAT = [
  { t:"A block of flats lists its 200 flats floor by floor, 4 flats on each floor, and the 4th flat on every floor is the big corner flat. A survey takes every 4th flat, starting at flat 4.",
    ok:"Every flat it chooses is a big corner flat: the list has a pattern every 4th place.", w:["Every 4th is too few flats.", "It should have started at flat 1.", "Nothing: a systematic sample is always fair."] },
  { t:"A factory machine has 6 moulds, and the bottles come off the line in order 1 to 6, over and over. Quality control tests every 6th bottle.",
    ok:"Every bottle tested comes from the same mould, so a fault in the other five would be missed.", w:["Every 6th bottle is too many to test.", "It should test every bottle.", "Nothing: every bottle had the same chance."] },
  { t:"A street lists its houses in order, and every 10th house is on a corner, next to a busy road. A survey about traffic noise asks every 10th house, starting at a corner.",
    ok:"It only asks the corner houses on the busy road: the list repeats every 10th place.", w:["It should ask every 5th house.", "Corner houses are easier to reach.", "Nothing: it goes right down the street."] }
];
function samSysPat(level){
  const s = pick(SYSPAT);
  return MC({ cat:"dc-sys", q:`${s.t} What is the problem?`, opts:[s.ok].concat(s.w), why:() => `${s.ok} A systematic sample is fair unless the list has a pattern that repeats every kth place.`, ctx:"pat" + SYSPAT.indexOf(s) });
}
/* ---------- stratified: each group's share ---------- */
function samStrat(level){
  const cat = "dc-strat";
  if(level === "mild" || level === "medium"){
    const n = 40, g = gen(2, "strat", (q, R) => { const A = R.S.alloc; return A.raw.every((v, a) => Math.round(v) === A.out[a] && Math.abs(v - Math.round(v)) < .4) && (level === "mild" || A.raw.some(v => Math.abs(v - Math.round(v)) > .05)); }, { n });
    if(!g) return null;
    const { q, R } = g, T = R.T, A = R.S.alloc, ages = T.ages;
    const intro = `${TOWN}'s ${NPOP} people by age: ${AGEW[0]}: <b>${ages[0]}</b>, ${AGEW[1]}: <b>${ages[1]}</b>, 60 and over: <b>${ages[2]}</b>. A stratified sample of ${n}, by age group.`;
    if(level === "mild"){
      const a = Math.floor(Math.random() * 3);
      return ONE({ cat, mq:q, R, set:ssSet(2), stop:"ages", ctx:"strat",
        q:`${intro} How many people aged ${AGEL[a]} should be in the sample? (to the nearest whole number)`, ans:A.out[a], int:true, post:"people",
        slips:[{ x:Math.round(n / 3), msg:"Not the same number from each group: each group gets its share, in proportion to its size." }, { x:ages[a], msg:`That's the whole group. Its share of ${n}: ${n} × ${ages[a]} ÷ ${NPOP}.` }],
        why:() => `${n} × ${ages[a]} ÷ ${NPOP} = ${V(rd(A.raw[a], 2))}, about ${A.out[a]}. Each group gets its share of the ${n}.` });
    }
    return MULTI({ cat, mq:q, R, set:ssSet(2), stop:"ages", ctx:"strat", sum:n,
      q:`${intro} How many from each age group? (whole numbers that add up to ${n})`, labs:AGEW.map(w => w + ":"), ans:A.out, int:true, rows:false,
      slips:A.out.map(() => [{ x:Math.round(n / 3), msg:"Not the same number from each group: each group gets its share, in proportion to its size." }]),
      why:() => `Each group's share: ${n} × (group ÷ ${NPOP}) = ${A.raw.map(v => V(rd(v, 2))).join(", ")}, so ${A.out.join(", ")} (they add to ${n}).` });
  }
  /* Spicy: a school's year groups, four of them */
  for(let t = 0; t < 200; t++){
    const N = pick([480, 600, 720, 800]), n = pick([30, 40, 50]), sz = [0, 0, 0, 0];
    let left = N; for(let i = 0; i < 3; i++){ sz[i] = Math.round(N / 4 * (.8 + Math.random() * .4)); left -= sz[i]; } sz[3] = left;
    if(sz.some(v => v < N / 6)) continue;
    const A = allocate(n, sz);
    if(A.raw.every(v => Math.abs(v - Math.round(v)) < 1e-9)) continue;
    if(A.out.some((v, i) => v !== Math.round(A.raw[i]))) continue;
    const yrs = ["Year 7", "Year 8", "Year 9", "Year 10"];
    return MULTI({ cat, sum:n, ctx:"stratS", q:`A school has ${yrs.map((y, i) => `${y}: <b>${sz[i]}</b>`).join(", ")} (${thou(N)} students). It wants a stratified sample of ${n} by year group. How many from each year? (whole numbers that add up to ${n})`,
      labs:yrs.map(y => y + ":"), ans:A.out, int:true, rows:false, slips:A.out.map(() => [{ x:Math.round(n / 4), msg:"Not the same number from each year: each year gets its share, in proportion to its size." }]),
      why:() => `${n} × (year ÷ ${thou(N)}): ${A.raw.map(v => V(rd(v, 2))).join(", ")}, so ${A.out.join(", ")} (they add to ${n}).` });
  }
  return null;
}
/* ---------- how many? 100 surveys of each size ---------- */
const NEUTRAL_TIPS = { s10:"One survey of 10 random people is one dot. Then 99 more surveys of 10.", s40:"100 surveys of 40 random people: one dot each.", s160:"100 surveys of 160 random people: one dot each." };
function samSize(level){
  const g = gen(3, "random"); if(!g) return null;
  const { q, R } = g;
  if(level === "sweet") return MC({ cat:"dc-size", mq:q, R, set:ssSet(3), stop:"s160", mask:{ tip:NEUTRAL_TIPS }, pic:PC.dots(R, { same:true }), ctx:"size",
    q:`100 surveys of each size, every one chosen at random from ${TOWN}. Each dot is one survey's percentage. Which size gives answers closest together?`,
    opts:["Samples of 10", "Samples of 40", "Samples of 160", "All about the same"], right:2, keep:true, two:true,
    why:() => `Samples of 160: the bigger the sample, the less the answers wobble. (Four times as many people roughly halves the spread.)` });
  /* Mild: which row is which? */
  const ord = shuffle([0, 1, 2]), j = pick([0, 2]), lab = ["A", "B", "C"];
  return MC({ cat:"dc-size", pic:PC.dots(R, { order:ord, labels:lab }), ctx:"size",
    q:`These dot plots show 100 random surveys of 10, of 40 and of 160 people, in a jumbled order. Which one shows the surveys of <b>${R.sizes[j]}</b> people?`,
    opts:lab.map(l => `Dot plot ${l}`), right:ord.indexOf(j), keep:true, row:true,
    why:() => `Dot plot ${lab[ord.indexOf(j)]}: ${j === 0 ? "surveys of 10 wobble the most, so their dots are the most spread out" : "surveys of 160 wobble the least, so their dots are the closest together"}.` });
}
function samWidth(level){
  const g = gen(3, "random"); if(!g) return null;
  /* the widths come from the bounds as printed (to one decimal place), so the student's subtraction is the answer */
  const { q, R } = g, M = R.m90, w = M.map(([a, b]) => r10(rd(b, 1) - rd(a, 1)));
  if(level === "spicy"){
    return MC({ cat:"dc-width", ctx:"width", q:`In ${TOWN}, the middle 90 of 100 random surveys of 40 people was about ${V(Math.round(w[1]))} percentage points wide; for surveys of 160, about ${V(Math.round(w[2]))} points wide. About how many people would each survey need for the middle 90 to be about ${V(Math.round(w[2] / 2))} points wide?`,
      opts:["640", "320", "2,560", "1,000"], why:() => `Four times as many people roughly halves the spread: 40 → 160 halved it, so 160 × 4 = 640 halves it again.` });
  }
  return MULTI({ cat:"dc-width", mq:q, R, set:ssSet(3), stop:"spread", ctx:"width", pic:PC.dots(R, { same:true, m90:true }),
    q:`100 random surveys of 40 people: the middle 90 runs from <b>${pc1(M[1][0])}</b> to <b>${pc1(M[1][1])}</b>. Of 160 people: from <b>${pc1(M[2][0])}</b> to <b>${pc1(M[2][1])}</b>. How wide is each, in percentage points?`,
    labs:["Surveys of 40:", "Surveys of 160:"], ans:[rd(w[1], 1), rd(w[2], 1)], dp:1, units:["points", "points"],
    why:() => `${pc1(M[1][1])} − ${pc1(M[1][0])} = ${V(rd(w[1], 1))} and ${pc1(M[2][1])} − ${pc1(M[2][0])} = ${V(rd(w[2], 1))}: four times as many people, about half the width.` });
}
/* ---------- a biased sample against the town ---------- */
function samBias(level){
  const m = pick(["conv", "self"]), g = gen(2, m, (q, R) => Math.abs(R.off) >= 15, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, off = R.off, where = m === "conv" ? c.site.t : c.poll.t;
  const intro = `About ${c.short}: ${METH[m].t}, ${m === "conv" ? "asked" : "answered by the first 40 people to reply to"} ${where}. <b>${pcS(R.pc)}</b> said yes. A census of the whole town found <b>${pcS(R.tr.pc)}</b>.`;
  const base = { mq:q, R, set:ssSet(2), stop:"ask", ctx:c.id + m };
  if(level === "sweet") return MC(Object.assign(base, { cat:"dc-bias", q:`${intro} Was the sample's answer too high, too low, or about right?`,
    opts:["Too high", "Too low", "About right"], right:off > 0 ? 0 : 1, keep:true, row:true, why:() => `Too ${off > 0 ? "high" : "low"}, by ${ptsS(off)} percentage points. ${cap(MWHY[m])}` }));
  return ONE(Object.assign(base, { cat:"dc-bias", q:`${intro} By how many percentage points was the sample too ${off > 0 ? "high" : "low"}?`, ans:r10(Math.abs(off)), dp:2, post:"percentage points",
    why:() => `${V(Math.max(R.pc, R.tr.pc))} − ${V(Math.min(R.pc, R.tr.pc))} = ${ptsS(off)}. ${cap(MWHY[m])}` }));
}
/* which way will a biased sample go? (from who is reached) */
function samDir(level){
  const m = level === "spicy" ? pick(["conv", "self"]) : "conv", g = gen(2, m, (q, R) => Math.abs(R.off) >= 15, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, hi = R.off > 0;
  const who = m === "conv" ? `the people found ${c.site.t}` : `the people who choose to answer ${c.poll.t}`;
  const q0 = m === "conv" ? `The council wants to know what ${TOWN} thinks about ${c.short}. Its surveyor asks the first 40 people ${c.site.t}.`
    : `The council wants to know what ${TOWN} thinks about ${c.short}. It uses the first 40 replies to ${c.poll.t}.`;
  const why = () => m === "conv" ? `Too ${hi ? "high" : "low"} (${pcS(R.pc)} against the town's ${pcS(R.tr.pc)}): ${who} are not like the whole town, and they are ${hi ? "more" : "less"} likely to want ${c.short}.`
    : `Too ${hi ? "high" : "low"} (${pcS(R.pc)} against the town's ${pcS(R.tr.pc)}): people ${c.poll.keen === "yes" ? "for" : "against"} it are far more likely to bother answering.`;
  return MC({ cat:"dc-dir", mq:q, R, set:ssSet(2), stop:m === "conv" ? "pickC" : "pickP", ctx:c.id + m,
    q:`${q0} Will the sample's answer be too high, too low, or about right?`,
    opts:[`Too high: ${who} are more likely to want it`, `Too low: ${who} are less likely to want it`, "About right: 40 people is enough"], right:hi ? 0 : 1, keep:true, why });
}
/* ---------- does a bigger biased sample fix it? ---------- */
function samBigger(level){
  const m = pick(["conv", "self"]), g = gen(3, m); if(!g) return null;
  const { q, R } = g, c = R.c, where = m === "conv" ? c.site.short : c.poll.short;
  return MC({ cat:"dc-bigger", mq:q, R, set:ssSet(3), stop:"truth", mask:{ tip:NEUTRAL_TIPS }, ctx:c.id + m,
    q:`A ${m === "conv" ? "convenience" : "self-selected"} sample from ${where} was far from the town's answer. Would asking 160 people there, instead of 40, fix the problem?`,
    opts:["No: a bigger sample chosen the same way is still biased", "Yes: more people always gives a better answer", "Yes: 160 is enough to be fair"],
    why:() => `No. A bigger sample wobbles less, but a biased way of choosing is pushed the same way however many are asked: bias moves the target; a small sample wobbles.` });
}
/* ---------- spot the mistake ---------- */
const SAMMIS = [
  { who:"Mia", say:"My survey asked 500 people outside the gym, so it must be accurate.", ok:"Gym-goers aren't like everyone: a big sample from one place is still biased.",
    w:["500 is too few to be accurate.", "Nothing: 500 people is plenty.", "She should have asked 1,000 people outside the gym."] },
  { who:"Leo", say:"A census is always better than a sample.", ok:"A census can be impossible, too slow or too costly, and testing everything can destroy it.",
    w:["Nothing: a census is always better.", "A sample is always better than a census.", "A census only works with fewer than 100 people."] },
  { who:"Ava", say:"A random sample of 40 found 55%, so exactly 55% of the town agrees.", ok:"A sample gives an estimate: another random sample would give a slightly different answer.",
    w:["Nothing: a random sample gives the exact answer.", "40 is too many for a sample.", "She should round 55% to 50%."] },
  { who:"Kai", say:"Taking every 10th person on a list isn't random, so a systematic sample is always biased.", ok:"It goes right through the list, so it is fair unless the list has a pattern every 10th place.",
    w:["Nothing: it is always biased.", "Every 5th person would make it fair.", "Systematic samples must start at person 1."] },
  { who:"Zara", say:"To be fair, a stratified sample takes the same number from each group.", ok:"Each group gets its share in proportion to its size, so a big group gets more.",
    w:["Nothing: the same number from each group is fair.", "A stratified sample only takes one group.", "Each group should give 10 people."] },
  { who:"Noah", say:"The survey was random, so it doesn't matter that only 20 of the 100 people sent it back.", ok:"The 20 who replied may not be like the 80 who didn't: non-response can bias a random sample.",
    w:["Nothing: it was random, so it is fair.", "20 replies is always enough.", "The survey should have gone to 200 people."] }
];
function samMis(level){
  const s = pick(SAMMIS);
  return MC({ cat:"dc-mis", ctx:"mis" + s.who, q:`${s.who} says: “${s.say}” What is wrong with this?`, opts:[s.ok].concat(pickN(s.w, level === "spicy" ? 3 : 2)), why:() => s.ok });
}
/* ---------- the best way to choose ---------- */
const BEST = [
  { t:"A school wants 60 students' views, with every year group represented in proportion to its size.", m:"strat" },
  { t:"A council has a numbered list of all 8,000 ratepayers. It wants a fair sample that it can pick quickly by working down the list.", m:"system" },
  { t:"A club wants 20 of its 250 members, each with exactly the same chance of being chosen, and has their names in a spreadsheet.", m:"random" },
  { t:"A town's opinions differ a lot between suburbs. The council wants each suburb represented by its share of the people.", m:"strat" }
];
function samBest(level){
  const b = pick(BEST), others = pickN(METHS.filter(x => x !== b.m && !(b.m === "random" && x === "system") && !(b.m === "system" && x === "random")), 3);
  return MC({ cat:"dc-best", ctx:"best" + BEST.indexOf(b), q:`${b.t} Which way of choosing fits best?`, opts:[MSAMPLE[b.m]].concat(others.map(x => MSAMPLE[x])), two:true,
    why:() => `${MSAMPLE[b.m]}: ${lc(MWHY[b.m])}` });
}

/* =====================================================================
   SURVEYS AND REPORTS — the words of a question, who didn't answer,
   reading a report against the checklist, misleading graphs, headlines,
   and decisions made with data (governments and companies).
   ===================================================================== */
const WKIND = { lead:"A leading question", load:"Loaded words", dbl:"Two questions in one", opts:"Missing choices", fair:"A fair question" };
const CONCW = { lead:"A leading question pushes people towards one answer.", load:"Loaded words make one answer sound bad (or good) before anyone answers.",
  dbl:"Two questions in one: a yes or a no can't tell you which part people meant.", opts:"With no way to say no, every answer looks like support." };
/* the wording as the survey asks it (choices included) */
function wordingOf(c, kd){
  if(kd === "fair") return `${qt(c.q)}`;
  if(kd === "opts") return `${qt(c.opts.ask)} <span class="qChoices">Choices: ${c.opts.c.join(" · ")}</span>`;
  return qt(plainW(c[kd]));
}
function wordQ(kd, n){ return gen(4, kd, null, { n:n || 40 }); }
/* ---------- what's wrong with the question? ---------- */
function repWord(level){
  const cat = "dc-word";
  if(level === "sweet"){
    const kd = pick(["lead", "load", "fair"]), c = pick(CTX);
    const g = kd === "fair" ? null : wordQ(kd), cc = g ? g.R.c : c;
    const push = kd === "lead" ? 0 : kd === "load" ? 1 : 2;
    return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(4), stop:"read", ctx:cc.id + kd,
      q:`A survey asks: ${wordingOf(cc, kd)} Is this a fair question?`,
      opts:["No: it pushes people towards yes", "No: it pushes people towards no", "Yes: it is fair"], right:push, keep:true,
      why:() => kd === "fair" ? "It asks about one thing, with no words that push either way." : `${CONCW[kd]} ${kd === "lead" ? WRONG.lead[1](marksOf(cc.lead), cc) : WRONG.load[1](marksOf(cc.load), cc)}` });
  }
  const pool = level === "mild" ? ["lead", "load", "dbl", "opts"] : level === "medium" ? ["dbl", "opts", "lead", "load"] : ["lead", "load", "dbl", "opts", "fair"];
  const kd = level === "medium" ? pick(["dbl", "opts"]) : pick(pool), c = pick(CTX);
  const g = kd === "fair" ? null : wordQ(kd), cc = g ? g.R.c : c;
  const others = pickN(["lead", "load", "dbl", "opts", "fair"].filter(x => x !== kd), 3);
  const why = () => kd === "fair" ? "A fair question: it asks about one thing, gives every answer a fair chance, and has no words that push." : `${WKIND[kd]}. ${WRONG[kd][1](marksOf(kd === "opts" ? "" : cc[kd]), cc)}`;
  return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(4), stop:"read", ctx:cc.id + kd,
    q:`A survey asks: ${wordingOf(cc, kd)} What, if anything, is wrong with it?`, opts:[WKIND[kd]].concat(others.map(x => WKIND[x])), two:true, why });
}
/* ---------- which words push? ---------- */
function repWords(level){
  const kd = pick(["lead", "load"]), g = wordQ(kd); if(!g) return null;
  const c = g.R.c, mk = marksOf(c[kd]), right = mk[0];
  const plain = plainW(c[kd]);
  /* plain parts of the question, not inside a marked phrase */
  const cand = [c.short.replace(/^(a|an|the) /, ""), "the council", TOWN, "Should", "the library", "the beach", "weekends", "the main street", "the pool"]
    .filter(w => plain.toLowerCase().includes(w.toLowerCase()) && !mk.some(m => m.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(m.toLowerCase())));
  const wrong = distinct(cand).slice(0, level === "sweet" ? 2 : 3);
  if(wrong.length < 2) return null;
  return MC({ cat:"dc-words", mq:g.q, R:g.R, set:ssSet(4), stop:"read", ctx:c.id + kd,
    q:`A survey asks: ${qt(plain)} Which words push people towards an answer?`, opts:[qt(right)].concat(wrong.map(w => qt(w))), row:false,
    why:() => `${qt(right)}${mk.length > 1 ? ` (and ${mk.slice(1).map(qt).join(", ")})` : ""}: ${lc(CONCW[kd])}` });
}
/* ---------- how much did the words change? ---------- */
function repWpc(level){
  const kd = pick(["lead", "load", "dbl"]), n = level === "medium" ? pick([40, 80]) : 40, g = wordQ(kd, n); if(!g) return null;
  const R = g.R, c = R.c, d = r10(Math.abs(R.bpc - R.fpc));
  return ONE({ cat:"dc-wpc", mq:g.q, R, set:ssSet(4), stop:"fair", ctx:c.id + kd,
    q:`The same ${n} people, chosen at random. Asked ${qt(c.q)}, <b>${R.fy}</b> said yes. Asked ${qt(plainW(c[kd]))}, <b>${R.by}</b> said yes. How many percentage points apart are the two results?`,
    ans:d, dp:2, post:"percentage points", slips:[{ x:Math.abs(R.by - R.fy), msg:`That's how many more (or fewer) people. As percentage points: compare ${R.by} ÷ ${n} and ${R.fy} ÷ ${n} as percentages.` }],
    why:() => `${R.by} of ${n} = ${pcS(R.bpc)}; ${R.fy} of ${n} = ${pcS(R.fpc)}; ${V(Math.max(R.bpc, R.fpc))} − ${V(Math.min(R.bpc, R.fpc))} = ${V(d)}. The same people: only the words changed.` });
}
/* ---------- which question is fair? ---------- */
function repFairQ(level){
  const c = pick(CTX), opts = [qt(c.q), qt(plainW(c.lead)), qt(plainW(c.load)), qt(plainW(c.dbl))];
  return MC({ cat:"dc-fairq", ctx:c.id + "fq", q:`The council wants to know what people think about ${c.short}. Which is the fairest question to ask?`, opts,
    why:() => `${qt(c.q)}: one thing, no words that push. The others: a leading question, loaded words, and two questions in one.` });
}
/* ---------- who didn't answer? ---------- */
function repNr(level){
  const g = gen(4, "nr"); if(!g) return null;
  const R = g.R, c = R.c, NR = R.NR, r = NR.rep.length, y = R.ry, p = R.rpc, base = { mq:g.q, R, set:ssSet(4), stop:"reply", ctx:c.id + "nr" };
  const intro = `The council posts a survey about ${c.short} to 100 people chosen at random. <b>${r}</b> send it back, and <b>${y}</b> of them say yes.`;
  if(level === "sweet") return ONE(Object.assign(base, { cat:"dc-nr", mask:{ v:{ rp:"?" }, strip:{ rep:"?" } },
    q:`${intro} What percentage of the replies said yes? (to one decimal place)`, ans:rd(p, 1), dp:1, post:"%", slips:pcSlips(y, r, [{ x:y, msg:`${y} of the 100 sent: but only ${r} replied. Use the replies: ${y} ÷ ${r} × 100.` }]),
    why:() => `${y} ÷ ${r} × 100 ≈ ${V(rd(p, 1))}%.` }));
  if(level === "mild") return MC(Object.assign(base, { cat:"dc-nr", q:`${intro} That is ${pc1(p)} of the replies. Can the council say about ${Math.round(p)}% of the town says yes?`,
    opts:[`No: the ${r} who replied may not be like the ${100 - r} who didn't`, "Yes: the 100 were chosen at random", `Yes: ${r} replies is plenty`],
    why:() => `No. The 100 were chosen fairly, but the ones who reply are often the ones who feel strongly. If everyone had replied, ${R.ay} of the 100 would have said yes: ${pcS(R.apc)}.` }));
  const lo = y, hi = y + (100 - r);
  if(level === "medium"){
    const which = pick(["no", "yes"]);
    return ONE(Object.assign(base, { cat:"dc-nrb", q:`${intro} If all ${100 - r} who didn't reply would have said <b>${which}</b>, what percentage of the 100 would have said yes?`,
      ans:which === "no" ? lo : hi, int:true, post:"%", slips:[{ x:rd(p, 1), msg:"That's the percentage of the replies. Work it out of all 100." }, { x:which === "no" ? hi : lo, msg:`That's if they had all said ${which === "no" ? "yes" : "no"}.` }],
      why:() => which === "no" ? `${y} yes out of 100: ${lo}%.` : `${y} + ${100 - r} = ${hi} yes out of 100: ${hi}%.` }));
  }
  return MULTI(Object.assign(base, { cat:"dc-nrb", q:`${intro} The other ${100 - r} could have said anything. Out of all 100, what are the lowest and highest possible percentages saying yes?`,
    labs:["Lowest:", "Highest:"], ans:[lo, hi], int:true, units:["%", "%"], slips:[[{ x:rd(p, 1), msg:"That's the replies only." }], [{ x:rd(p, 1), msg:"That's the replies only." }]],
    why:() => `Lowest: all ${100 - r} say no, so ${y} of 100 = ${lo}%. Highest: all ${100 - r} say yes, so ${y} + ${100 - r} = ${hi}%. With so many missing, the true answer could be anywhere from ${lo}% to ${hi}%.` }));
}
/* ---------- a report against the checklist ---------- */
const CHKQ = {
  who:{ q:"Who was asked (or counted)? Are they the people the report is about?", o:["No: they aren't like the people the report is about", "Yes: they are the people (or things) the report is about", "The report doesn't say"] },
  many:{ q:"How many? Is it enough to rely on?", o:["No: too few to rely on", "Enough (though more can't fix a biased way of choosing)", "The report doesn't say"] },
  how:{ q:"How were they chosen?", o:["In a biased way", "Fairly, or every one was counted", "The report doesn't say"] },
  ask:{ q:"What exactly was asked?", o:["A question that pushes one way", "A fair question", "Can't tell, or no question was asked"] },
  paid:{ q:"Who paid for it?", o:["Someone who gains from the result", "No one who gains from the result", "The report doesn't say"] },
  graph:{ q:"Does the graph mislead?", o:["Yes: it makes the difference look bigger", "No: it is drawn fairly"] },
  head:{ q:"Does the headline match the numbers?", o:["No: it says more than the numbers show", "Yes: it matches the numbers"] }
};
const VIDX = { bad:0, ok:1, unk:2 };
function repCheck(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const keys = Object.keys(CHKQ).filter(k => rp.check[k] && (level !== "sweet" || rp.check[k][0] !== "unk")), k = pick(keys), v = rp.check[k][0];
  const Q0 = CHKQ[k];
  if(VIDX[v] >= Q0.o.length) return null;
  return MC({ cat:"dc-check", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key + k,
    q:`Read the report. <b>${Q0.q}</b>`, opts:Q0.o, right:VIDX[v], keep:true, why:() => rp.check[k][1] });
}
/* ---------- the biggest problem ---------- */
function repFlaw(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const others = pickN(FLAWS.filter(f => f !== rp.flaw), level === "mild" ? 2 : 3);
  return MC({ cat:"dc-flaw", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key,
    q:`Read the report. What is its biggest problem?`, opts:[cap(rp.flaw)].concat(others.map(cap)), why:() => `${cap(rp.flaw)}. ${rp.fix.note}` });
}
/* ---------- a fairer headline ---------- */
const HEADX = {
  poll:["Wattleford backs the skate park", "Most of the town wants the skate park scrapped"],
  axis:["Burglaries double in a year", "Burglaries fall in Wattleford"],
  pict:["Fish catch four times bigger this year", "Fish catch stays the same at the wharf"],
  head:["Nearly everyone wants a free bus", "Town says no to a free bus"],
  paid:["Dogs prefer Chompy Chow, study finds", "Every dog loves Chompy Chow"]
};
function repHead(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const opts = distinct([rp.fix.head, rp.head.replace(/!$/, "")].concat(HEADX[key])).slice(0, level === "mild" ? 3 : 4);
  return MC({ cat:"dc-head", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key,
    q:`Read the report. Which is the fairest headline for it?`, opts, why:() => `${qt(rp.fix.head)}. ${rp.fix.note}` });
}
/* ---------- a graph's scale that doesn't start at 0 ---------- */
const AXCTX = [["Visitors to the museum", "visitors", ["2024", "2025"]], ["Phones sold", "phones sold", ["March", "April"]], ["Students at the school", "students", ["2025", "2026"]], ["Cars through the toll gate (thousands)", "thousand cars", ["Before", "After"]]];
function repAxis(level){
  const cat = "dc-axis";
  if(level === "sweet" || level === "mild"){
    const rp = REPORTS.axis, gr = rp.graph, g = gen(5, "axis"); if(!g) return null;
    const a = gr.vals[0], b = gr.vals[1], y0 = gr.y0, t = r10((b - y0) / (a - y0));
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"axis",
      q:`The graph's scale starts at ${y0}, not 0. The bars show ${a} and ${b} burglaries. How many times as tall as the ${gr.cats[0]} bar does the ${gr.cats[1]} bar look?`,
      ans:t, dp:2, post:"times", slips:[{ x:r10(b / a), msg:`That's how many times as big the numbers really are. On this graph the bars start at ${y0}: their heights are ${b - y0} and ${a - y0}.` }],
      why:() => `From ${y0}, the bars are ${b - y0} and ${a - y0} tall: ${b - y0} ÷ ${a - y0} = ${V(t)} times as tall. The numbers only went from ${a} to ${b}.` });
  }
  for(let tt = 0; tt < 200; tt++){
    const C = pick(AXCTX), y0 = pick([100, 200, 400, 500, 1000]), step = pick([5, 10, 20, 25]), da = pick([1, 2, 3, 4]), times = pick([2, 3, 4, 5]);
    const a = y0 + da * step, b = y0 + da * step * times;
    if(b > y0 * 1.5) continue;
    const pc = r10((b - a) / a * 100), pcr = rd(pc, 1);
    const gr = { type:"bar", cats:C[2], vals:[a, b], unit:C[1], y0 };
    const pic = PC.graph(gr, { title:C[0] });
    const base = { cat, pic, ctx:"axis" + C[1], q:`${C[0]}: ${a} in ${C[2][0]}, ${b} in ${C[2][1]}. The graph's scale starts at ${y0}.` };
    if(level === "medium") return ONE(Object.assign(base, { q:base.q + ` How many times as tall as the ${C[2][0]} bar does the ${C[2][1]} bar look?`, ans:times, dp:2, post:"times",
      slips:[{ x:r10(b / a), msg:`That's how much bigger the numbers really are. From ${y0}, the bars are ${b - y0} and ${a - y0} tall.` }],
      why:() => `From ${y0}: ${b - y0} ÷ ${a - y0} = ${times} times as tall. The real increase is only ${b - a}, or ${V(pcr)}%.` }));
    return MULTI(Object.assign(base, { q:base.q + ` How many times as tall does the ${C[2][1]} bar look, and what is the real percentage increase? (one decimal place)`,
      labs:["Looks:", "Real increase:"], ans:[times, pcr], dp:1, units:["times as tall", "%"],
      why:() => `Looks: (${b} − ${y0}) ÷ (${a} − ${y0}) = ${times} times as tall. Really: (${b} − ${a}) ÷ ${a} × 100 ≈ ${V(pcr)}%.` }));
  }
  return null;
}
/* ---------- a picture graph that grows in both directions ---------- */
function repPict(level){
  const cat = "dc-pict";
  if(level === "sweet" || level === "mild"){
    const rp = REPORTS.pict, g = gen(5, "pict"); if(!g) return null;
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"pict",
      q:`The catch went from 10 to 20 tonnes, so the second fish is drawn twice as tall <b>and</b> twice as wide. How many times as big does the second fish look?`,
      ans:4, int:true, post:"times", slips:[{ x:2, msg:"The catch doubled, but the fish is twice as tall AND twice as wide: what does that do to its area?" }],
      why:() => `2 × 2 = 4: twice as tall and twice as wide covers four times the area, so it looks four times as big. The catch only doubled.` });
  }
  const k = level === "medium" ? pick([3, 1.5]) : pick([2.5, 3, 4]), thing = pick(["house prices", "the number of cars", "the price of a coffee", "the town's population"]);
  return ONE({ cat, ctx:"pict" + k, q:`A picture graph shows ${thing} going up ${V(k)} times. The second picture is drawn ${V(k)} times as tall <b>and</b> ${V(k)} times as wide as the first. How many times as big does it look?`,
    ans:r10(k * k), dp:2, post:"times", slips:[{ x:k, msg:`That's how much it really went up. The picture is ${V(k)} times as tall AND as wide: multiply.` }],
    why:() => `${V(k)} × ${V(k)} = ${V(r10(k * k))}: the picture's area grows ${V(r10(k * k))} times, so it looks ${V(r10(k * k))} times as big, but ${thing} only went up ${V(k)} times.` });
}
/* ---------- a headline and its numbers ---------- */
function repHeadNum(level){
  const cat = "dc-headn", topic = pick(["a free weekend bus", "later library hours", "a heated pool", "two-hour parking", "a skate park"]);
  if(level === "spicy"){
    const n = pick([400, 600, 1000]), moe = { 400:5, 600:4, 1000:3 }[n], p = pick([51, 52, 53]);
    return MC({ cat, ctx:"hn" + p, q:`A random sample of ${thou(n)} residents: ${p}% want ${topic}. A random sample this size is usually within about ${moe} percentage points of the whole town. The headline says <b>“MOST of the town wants ${topic}!”</b> Is that fair?`,
      opts:[`No: the town could be anywhere from about ${p - moe}% to ${p + moe}%, so it might not be most`, `Yes: ${p}% is more than half`, `Yes: ${thou(n)} people is a big sample`, "No: the sample should have been 10,000 people"],
      why:() => `No. ${p}% ± ${moe} is about ${p - moe}% to ${p + moe}%: the town could be under half. Say “Town split” instead.` });
  }
  const close = Math.random() < .5, p = close ? pick([51, 52, 53]) : pick([72, 76, 80]);
  const g = close && p === 52 && topic === "a free weekend bus" && level === "sweet" ? gen(5, "head") : null;
  return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(5), stop:"rep", pic:g ? PC.report(REPORTS.head, { same:true }) : "", ctx:"hn" + p,
    q:`A random sample of 200 residents: <b>${p}%</b> want ${topic}. The headline says <b>“MOST of the town wants ${topic}!”</b> Does the headline match the numbers?`,
    opts:close ? [`Not really: ${p}% is only just over half, and a sample can be a few points out`, `Yes: ${p}% is more than half`] : [`Yes: ${p}% is well over half`, `No: you can never say “most” from a sample`],
    keep:true, why:() => close ? `${p}% is only just over half, and a random sample of 200 can easily be a few percentage points out: the town could be split.` : `${p}% is well over half: even a few points either way, it is still most of the town.` });
}
/* ---------- deciding with data ---------- */
const DLAB = { cross:"The crossing", insure:"The insurer", rain:"The fete", recall:"The recall" };
function repDec(level, which){
  const cat = "dc-dec";
  if(level === "sweet"){
    const D = DECIDE.rain, g = gen(5, "decide", null, { dec:"rain" }); if(!g) return null;
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"data", pic:PC.table(D.cols, D.rows, { same:true, ask:D.ask }), ctx:"dec-rain",
      q:`A 70% chance of rain on the day of the fete. Staying outdoors, the school loses $1,000 if it rains (and nothing if it's fine). What is the expected cost of staying outdoors?`,
      ans:700, int:true, unit:"$", slips:[{ x:1000, msg:"That's the cost if it rains. It only rains about 7 times in 10: 0.7 × $1,000." }, { x:300, msg:"That's the hall. Work out the outdoors cost: 0.7 × $1,000." }],
      why:() => `0.7 × $1,000 = $700: on days like this it rains about 7 times in 10. That's more than the $300 hall, so hire the hall.` });
  }
  if(level === "mild"){
    const D = DECIDE.cross, g = gen(5, "decide", null, { dec:"cross" }); if(!g) return null;
    const r = pick([0, 1, 2]), crashes = [12, 7, 5][r], cars = [12, 3.5, 2][r], ans = [1, 2, 2.5][r];
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"data", pic:PC.table(D.cols, D.rows, { same:true, ask:D.ask }), ctx:"dec-cross",
      q:`${D.rows[r][0]}: ${crashes} crashes in 5 years, with ${D.rows[r][2]} cars a day. How many crashes is that for every 1,000 cars a day?`,
      ans, dp:2, post:"crashes", slips:[{ x:crashes, msg:`That's the count. Share it by the thousands of cars: ${crashes} ÷ ${V(cars)}.` }],
      why:() => `${crashes} ÷ ${V(cars)} = ${V(ans)}. Main Street has the most crashes but also the most cars; per 1,000 cars, Beach Road (2.5) is the most dangerous.` });
  }
  const kind = which || (level === "medium" ? "insure" : pick(["recall", "cross", "insure"]));
  if(kind === "insure"){
    const r = pick([4, 6, 8, 12, 15, 18, 20]), amt = pick([2000, 2500, 3000, 4000, 5000, 6000]), ans = r10(r / 100 * amt), grp = pick(["drivers aged 17 to 24", "drivers aged 60 and over", "new drivers"]);
    return ONE({ cat, ctx:"ins" + r + amt, q:`An insurer's records: out of every 100 ${grp}, ${r} make a claim each year, and the average claim is $${thou(amt)}. What is the expected cost of claims for each driver each year?`,
      ans, int:true, unit:"$", slips:[{ x:amt, msg:`That's one claim. Only ${r} in 100 drivers claim: ${r10(r / 100)} × $${thou(amt)}.` }, { x:r10(r * amt), msg:`That's for all 100 drivers. Share it among the 100.` }],
      why:() => `${r10(r / 100)} × $${thou(amt)} = $${thou(ans)} a year for each driver, just to cover the claims. The insurer adds its own costs on top.` });
  }
  if(kind === "recall"){
    const batch = pick([10000, 12000, 20000, 24000, 30000]), tested = pick([40, 50, 60, 80]), fail = pick([1, 2, 3, 4]), est = r10(fail / tested * batch);
    if(!Number.isInteger(est)) return repDec(level, "insure");
    const item = pick(["phone chargers", "bike helmets", "smoke alarms", "car seats"]);
    return ONE({ cat, ctx:"rec" + batch + tested + fail, q:`A company made ${thou(batch)} ${item}. It tested ${tested} of them at random, and ${fail} failed the safety test. Estimate how many in the whole batch would fail.`,
      ans:est, int:true, post:item, slips:[{ x:fail, msg:`That's the sample. ${fail} of ${tested} is ${V(rd(fail / tested * 100, 2))}%: find that share of ${thou(batch)}.` }],
      why:() => `${fail} of ${tested} = ${V(rd(fail / tested * 100, 2))}%, and ${V(rd(fail / tested * 100, 2))}% of ${thou(batch)} ≈ ${thou(est)}. A small sample wobbles, so the real number could be quite different: for safety, a recall (or a much bigger test) is the careful choice.` });
  }
  /* cross, with new numbers: which road has the most crashes for each 1,000 cars a day? */
  for(let t = 0; t < 100; t++){
    const rows = ["A: High Street", "B: River Road", "C: Park Lane"].map(nm => { const cars = pick([2, 3, 4, 5, 6, 8, 10, 12]), rate = pick([.5, 1, 1.5, 2, 2.5, 3]); return { nm, cars, cr:r10(cars * rate), rate }; });
    const rates = rows.map(x => x.rate), mx = Math.max(...rates);
    if(rates.filter(r => r === mx).length > 1) continue;
    const crs = rows.map(x => x.cr), mostCount = crs.indexOf(Math.max(...crs)), best = rates.indexOf(mx);
    if(mostCount === best || !rows.every(x => Number.isInteger(x.cr))) continue;
    return MC({ cat, ctx:"cr" + rows.map(x => x.cr).join(), pic:PC.table(["Road", "Crashes in 5 years", "Cars a day"], rows.map(x => [x.nm, String(x.cr), thou(x.cars * 1000)])),
      q:`A council can afford one new crossing. Which road has the most crashes for every 1,000 cars a day?`, opts:rows.map(x => x.nm), right:best, keep:true,
      why:() => rows.map(x => `${x.nm.slice(0, 1)}: ${x.cr} ÷ ${x.cars} = ${V(x.rate)}`).join("; ") + `. ${rows[best].nm.slice(3)} is the most dangerous for each car, even though ${rows[mostCount].nm.slice(3)} has the most crashes.` });
  }
  return null;
}
/* ---------- spot the mistake ---------- */
const REPMIS = [
  { who:"Sam", say:"The online poll had 312 votes, so it shows what the town thinks.", ok:"The voters chose themselves: a big number can't fix a self-selected sample.",
    w:["Nothing: 312 votes is plenty.", "It needed 1,000 votes.", "Online polls are always fair."] },
  { who:"Mia", say:"The 2025 bar is three times as tall, so burglaries tripled.", ok:"The scale starts at 50: the numbers only went from 52 to 56.",
    w:["Nothing: taller bars mean more.", "Burglaries went up four times.", "The bars should be wider."] },
  { who:"Leo", say:"The test was paid for by the company, but numbers don't lie.", ok:"Who paid matters: the company chose how to test and what to report.",
    w:["Nothing: numbers can't be biased.", "The test should have used 9 dogs.", "Companies must never run tests."] },
  { who:"Ava", say:"Only 30 of the 100 sent the survey back, but they were chosen at random, so the result is fair.", ok:"The 30 who replied may not be like the 70 who didn't: non-response can bias it.",
    w:["Nothing: random means fair.", "30 replies is too many.", "It should have been posted to 30 people."] },
  { who:"Kai", say:"52% said yes in our sample, so most of the town wants it.", ok:"52% is only just over half, and a sample can be a few points out: the town could be split.",
    w:["Nothing: 52% is more than half.", "It needed 100% to say “most”.", "Samples always undercount."] },
  { who:"Zara", say:"The fish is twice as tall, so the picture shows the catch doubled, fair and square.", ok:"It is also twice as wide, so it looks four times as big.",
    w:["Nothing: twice as tall is double.", "The fish should be three times as tall.", "Pictures can't mislead."] }
];
function repMis(level){
  const s = pick(REPMIS);
  return MC({ cat:"dc-rmis", ctx:"rmis" + s.who, q:`${s.who} says: “${s.say}” What is wrong with this?`, opts:[s.ok].concat(pickN(s.w, level === "spicy" ? 3 : 2)), why:() => s.ok });
}

/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium judges and works with new numbers,
   the model on request; Spicy has no model, and works with bounds,
   rounding, patterns in a list and spotting mistakes. Within a paper no
   two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sam:{
    sweet:[() => samCen("sweet"), () => samPop("sweet"), () => samPc("sweet"), () => samMeth("sweet"), () => samFair("sweet"),
      () => samSys("sweet"), () => samSize("sweet"), () => samClose("sweet"), () => samBias("sweet"), () => samBigger("sweet")],
    mild:[() => samCen("mild"), () => samPop("mild"), () => samPc("mild"), () => samScale("mild"), () => samMeth("mild"),
      () => samSys("mild"), () => samStrat("mild"), () => samSize("mild"), () => samBias("mild"), () => samBigger("mild")],
    medium:[() => samCen("medium"), () => samPop("medium"), () => samScale("medium"), () => samStrat("medium"), () => samWidth("medium"),
      () => samDir("medium"), () => samFair("medium"), () => samMeth("medium"), () => samMis("medium"), () => samBest("medium")],
    spicy:[() => samStrat("spicy"), () => samSys("spicy"), () => samSysPat("spicy"), () => samWidth("spicy"), () => samDir("spicy"),
      () => samMis("spicy"), () => samMis("spicy"), () => samBest("spicy"), () => samCen("spicy"), () => samScale("spicy")]
  },
  rep:{
    sweet:[() => repWord("sweet"), () => repWord("sweet"), () => repWords("sweet"), () => repNr("sweet"), () => repCheck("sweet"),
      () => repCheck("sweet"), () => repPict("sweet"), () => repAxis("sweet"), () => repHeadNum("sweet"), () => repDec("sweet")],
    mild:[() => repWord("mild"), () => repWords("mild"), () => repWpc("mild"), () => repNr("mild"), () => repCheck("mild"),
      () => repFlaw("mild"), () => repHead("mild"), () => repAxis("mild"), () => repDec("mild"), () => repFairQ("mild")],
    medium:[() => repWord("medium"), () => repWpc("medium"), () => repNr("medium"), () => repFairQ("medium"), () => repCheck("medium"),
      () => repFlaw("medium"), () => repAxis("medium"), () => repPict("medium"), () => repDec("medium"), () => repMis("medium")],
    spicy:[() => repNr("spicy"), () => repAxis("spicy"), () => repDec("spicy", "recall"), () => repDec("spicy", "cross"), () => repHeadNum("spicy"),
      () => repMis("spicy"), () => repMis("spicy"), () => repFlaw("spicy"), () => repWord("spicy"), () => repHead("spicy")]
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
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "");
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["sam", "rep"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 2]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__DQC_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine, its steps, its board, and
   the cards it puts on top of the board (the situations, the survey
   question, the report, the decision, the sentence)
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
  if(q.tab === 1) return q.kind === "which" ? (it.start === "name" ? "The population and the sample" : "Census or sample") : "Asking the town";
  if(q.tab === 2) return "Choosing the sample";
  if(q.tab === 3) return "100 surveys of each size";
  if(q.tab === 4) return q.kind === "nr" ? "Who replied" : "The survey question";
  return q.kind === "decide" ? "The decision" : "The report";
}
/* steps that need the class (a vote, sorting, filling the gaps) aren't part of the model */
const DROP = new Set(["guess", "say", "sort"]);
function dropSteps(){
  const st = E.ST, keep = st.filter(s => !DROP.has(s.id));
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  if(MQ === it && !force) return;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, { vote:null, picks:[], tv:[], chip:null, tw:null });
  E.buildSteps(); dropSteps(); if(E.reset) E.reset();
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  /* the tool caches its scenes by question and revision: a new question, or the answers unlocking, is a new revision */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; E.S.rev++; }
  E.layoutBoard(); E.renderBoard();
  try{ E.renderOverlay(); } catch(e){ if(window.__DQB_DEBUG__) console.error(e); }
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const tipText = s => { try{ return E.tipOf ? E.tipOf(s) : s.tip; } catch(e){ return s.tip; } };
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${tipText(s) || ""}${i >= lim && lim < lastStepM() && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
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
  MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked. A nudge and an unreadable or unfinished answer are free;
   a slip that matches a known mistake says so. Shares that must add up
   (a stratified sample) are nudged if they don't.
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
function markStep(it, s){
  const f = s.fields && s.fields[0];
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
    if(s.sum != null){ const tot = s.fields.reduce((t, f2) => t + (readNum(s.vals[f2.base]).x || 0), 0); if(Math.abs(tot - s.sum) > 1e-9 && !res.every(r => r.ok)) return { nudge:`Your shares add up to ${V(tot)}, not ${s.sum}: the shares must add up to the whole sample.` }; }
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
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "gaps") return gapsHTML(s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(s.fields.some(f => f.int)) h += `<div class="typeHint">Type a whole number.</div>`;
  else if(f0.tol != null) h += `<div class="typeHint">Read it from the graph: anything within a small square is fine.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else if(s.sum != null) h += `<div class="typeHint">Type a whole number in each box: they must add up to ${s.sum}.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box.</div>`;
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
  const onPic = false;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${qLen > 130 ? " long" : ""}${onPic ? " onPic" : ""}${it.mcPics ? " hasPics" : ""}${it.pic || onPic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic){
    const same = /data-same/.test(it.pic);
    h += `<div class="qPic${same ? " same" : ""}">${it.pic}</div>`;
    if(same) h += `<div class="sameNote"><span aria-hidden="true">→</span> ${(it.pic.match(/data-what="([^"]+)"/) || [])[1] || "It"} is in the model on the right.</div>`;
  }
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  const rep = [...card.querySelectorAll(".qPic .pcRep, .qPic .pcTab")].find(e => e.getClientRects().length);
  if(rep) rep.style.removeProperty("--rf");
  if(window.innerWidth <= 980) return;
  /* a report or a table shrinks its type first (down to 11px): the graph inside a report shrinks with it */
  if(rep) for(let f = 14; f >= 11 && document.documentElement.scrollHeight - window.innerHeight > 2; f--) rep.style.setProperty("--rf", f + "px");
  /* the cards stretch to the same row height, so what counts is what is inside them: both must end where the page allows */
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 2) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(150, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(260, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && body0.classList.contains("isMC") && pic && pic.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 2){ body0.classList.add("side"); fitPic(true); return; }
  /* still a few pixels over (long choices on a plain card): tighter type, then tighter again */
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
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
const CALC_KEY = "mmt.dataCQuiz.calc";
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
  "dc-cen":"Census or sample?", "dc-pop":"Population and sample", "dc-pc":"The percentage in a sample", "dc-scale":"From the sample to the town", "dc-close":"How close was the sample?",
  "dc-meth":"Ways of choosing a sample", "dc-fair":"Fair or biased?", "dc-sys":"Systematic samples", "dc-strat":"Stratified samples", "dc-size":"Sample size", "dc-width":"The middle 90",
  "dc-bias":"A biased sample against the town", "dc-dir":"Which way will it be biased?", "dc-bigger":"Does a bigger sample fix bias?", "dc-best":"The best way to choose", "dc-mis":"Spot the mistake (sampling)",
  "dc-word":"What's wrong with the question?", "dc-words":"Words that push", "dc-wpc":"How much the words changed", "dc-fairq":"The fairest question", "dc-nr":"Who didn't answer?", "dc-nrb":"Who didn't answer: the limits",
  "dc-check":"The report checklist", "dc-flaw":"A report's biggest problem", "dc-head":"A fairer headline", "dc-headn":"Headlines and numbers", "dc-axis":"A scale that doesn't start at 0",
  "dc-pict":"Picture graphs", "dc-dec":"Deciding with data", "dc-rmis":"Spot the mistake (reports)"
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
  sam:{ sweet:`Census or sample, the population, the percentage in a sample, which way of choosing, fair or biased, every kth on a list, which sample size wobbles least, a biased sample against the town. The model beside.`,
    mild:`Reasons for a census or a sample, the sample, from the sample to the town, all five ways of choosing, a stratified share, which dot plot is which, how far off a biased sample is. The model beside.`,
    medium:`Which situation needs a census, the population and the sample in a sentence, every group's share, the middle 90, which way a biased sample goes and why, the best way to choose, spot the mistake. The model on request.`,
    spicy:`Year groups' shares that add up, a list with a pattern, how many people halve the spread, bias from a poll, spot the mistake. No model.` },
  rep:{ sweet:`Is the question fair, the words that push, the percentage of the replies, a report against the checklist, a picture graph and a scale that starts high, a headline, the expected cost of a decision. The model beside.`,
    mild:`What's wrong with a question, how much the words changed the answers, who didn't answer, a report's biggest problem, a fairer headline, crashes for every 1,000 cars, the fairest question. The model beside.`,
    medium:`Two questions in one and missing choices, the limits when people don't reply, graphs with new numbers, an insurer's expected cost, spot the mistake. The model on request.`,
    spicy:`The lowest and highest possible answers, how big a graph makes a change look and how big it really is, a recall from a sample, the safest road, a headline and a sample's margin. No model.` },
  mix:{ sweet:`Samples and sampling, surveys and reports: five of each. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`Both, with more judging and new numbers. The models on request.`, spicy:`The hardest of both. No model.` }
};
const SUB = { sam:"Ten questions on samples: census or sample, the population, ways of choosing, sample size and bias.", rep:"Ten questions on surveys and reports: the words of a question, who didn't answer, misleading reports and graphs, and decisions made with data.", mix:"Ten questions on samples, surveys and reports." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Everything in the quiz is made up.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d"><span class="lvTag path">Path</span> ${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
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
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__DQC__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PC, rd, startIdx,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
